import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { JwtService } from "@nestjs/jwt";
import {
  ApplicationStatus,
  EmailTemplateType,
  MembershipStatus,
  Role,
} from "@prisma/client";
import * as bcrypt from "bcryptjs";
import {
  generateOneTimeToken,
  hashOneTimeToken,
  maskEmail,
} from "../common/utils/token.util";
import { MailService } from "../mail/mail.service";
import { PrismaService } from "../prisma/prisma.service";
import { CompleteActivationDto } from "./dto/activation.dto";
import { LoginDto } from "./dto/login.dto";
import { ResetPasswordDto } from "./dto/password-reset.dto";
import { RegisterDto } from "./dto/register.dto";

const SALT_ROUNDS = 12;

export interface AuthTokensResponse {
  accessToken: string;
  refreshToken: string;
  user: {
    id: string;
    email: string;
    fullName: string;
    role: Role;
  };
}

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
    private readonly mailService: MailService,
  ) {}

  async register(dto: RegisterDto): Promise<AuthTokensResponse> {
    const normalizedEmail = dto.email.trim().toLowerCase();
    const existing = await this.prisma.user.findUnique({
      where: { email: normalizedEmail },
      select: { id: true },
    });

    if (existing) {
      throw new ConflictException("Bu e-posta adresi zaten kayıtlı.");
    }

    const passwordHash = await bcrypt.hash(dto.password, SALT_ROUNDS);
    const user = await this.prisma.user.create({
      data: {
        email: normalizedEmail,
        passwordHash,
        fullName: dto.fullName.trim(),
        department: dto.department?.trim(),
        studentNumber: dto.studentNumber?.trim(),
        role: Role.MEMBER,
      },
      select: {
        id: true,
        email: true,
        fullName: true,
        role: true,
      },
    });

    return this.issueTokens(user);
  }

  async login(dto: LoginDto): Promise<AuthTokensResponse> {
    const normalizedEmail = dto.email.trim().toLowerCase();
    const user = await this.prisma.user.findUnique({
      where: { email: normalizedEmail },
      select: {
        id: true,
        email: true,
        fullName: true,
        role: true,
        passwordHash: true,
        isActive: true,
      },
    });

    if (!user || !user.isActive) {
      throw new UnauthorizedException("E-posta veya parola hatalı.");
    }

    const isPasswordValid = await bcrypt.compare(dto.password, user.passwordHash);
    if (!isPasswordValid) {
      throw new UnauthorizedException("E-posta veya parola hatalı.");
    }

    return this.issueTokens({
      id: user.id,
      email: user.email,
      fullName: user.fullName,
      role: user.role,
    });
  }

  async refresh(refreshToken: string): Promise<AuthTokensResponse> {
    const refreshSecret = this.getRefreshSecret();
    let payload: { sub: string; type?: string };

    try {
      payload = await this.jwtService.verifyAsync(refreshToken, {
        secret: refreshSecret,
      });
    } catch {
      throw new UnauthorizedException("Refresh token geçersiz veya süresi dolmuş.");
    }

    if (payload.type !== "refresh") {
      throw new UnauthorizedException("Geçersiz token tipi.");
    }

    const user = await this.prisma.user.findUnique({
      where: { id: payload.sub },
      select: {
        id: true,
        email: true,
        fullName: true,
        role: true,
        isActive: true,
        refreshTokenHash: true,
      },
    });

    if (!user || !user.isActive || !user.refreshTokenHash) {
      throw new UnauthorizedException("Oturum yenilenemedi.");
    }

    const isTokenMatch = await bcrypt.compare(
      refreshToken,
      user.refreshTokenHash,
    );
    if (!isTokenMatch) {
      throw new UnauthorizedException("Oturum yenilenemedi.");
    }

    return this.issueTokens({
      id: user.id,
      email: user.email,
      fullName: user.fullName,
      role: user.role,
    });
  }

  async logout(userId: string): Promise<{ loggedOut: true }> {
    await this.prisma.user.update({
      where: { id: userId },
      data: { refreshTokenHash: null },
    });
    return { loggedOut: true };
  }

  async getMe(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        fullName: true,
        department: true,
        studentNumber: true,
        avatarUrl: true,
        role: true,
        createdAt: true,
        membership: {
          select: {
            status: true,
          },
        },
      },
    });
    if (!user) return null;
    const { membership, ...rest } = user;
    return {
      ...rest,
      membershipStatus: membership?.status ?? null,
    };
  }

  async verifyActivation(rawToken: string) {
    const tokenHash = hashOneTimeToken(rawToken);
    const tokenRecord = await this.prisma.accountActivationToken.findUnique({
      where: { tokenHash },
      include: {
        membership: {
          include: {
            application: { select: { status: true } },
          },
        },
      },
    });

    if (!tokenRecord) {
      throw new BadRequestException("Aktivasyon bağlantısı geçersiz.");
    }
    if (tokenRecord.usedAt) {
      throw new BadRequestException(
        "Bu aktivasyon bağlantısı daha önce kullanılmıştır.",
      );
    }
    if (tokenRecord.revokedAt) {
      throw new BadRequestException(
        "Bu aktivasyon bağlantısı geçersiz kılınmıştır.",
      );
    }
    if (tokenRecord.expiresAt <= new Date()) {
      throw new BadRequestException(
        "Aktivasyon bağlantısının süresi dolmuştur. Lütfen yeni bağlantı talep edin.",
      );
    }

    const { membership } = tokenRecord;
    if (
      membership.status === MembershipStatus.REVOKED ||
      membership.status === MembershipStatus.SUSPENDED ||
      membership.application?.status === ApplicationStatus.REJECTED
    ) {
      throw new ForbiddenException(
        "Üyelik başvurusu veya üyelik durumu aktivasyon için uygun değil.",
      );
    }

    if (membership.status === MembershipStatus.ACTIVE && membership.userId) {
      throw new BadRequestException("Bu üyelik hesabı zaten etkinleştirilmiştir.");
    }

    const existingUser = await this.prisma.user.findUnique({
      where: { email: membership.email },
      select: { id: true },
    });

    return {
      valid: true,
      fullName: membership.fullName,
      emailMasked: maskEmail(membership.email),
      department: membership.department,
      existingAccount: Boolean(existingUser),
      expiresAt: tokenRecord.expiresAt,
    };
  }

  async completeActivation(dto: CompleteActivationDto, ipHash: string | null) {
    const tokenHash = hashOneTimeToken(dto.token);
    const now = new Date();

    const result = await this.prisma.$transaction(async (tx) => {
      const tokenRecord = await tx.accountActivationToken.findUnique({
        where: { tokenHash },
        include: {
          membership: {
            include: { application: { select: { status: true } } },
          },
        },
      });

      if (!tokenRecord) {
        throw new BadRequestException("Aktivasyon bağlantısı geçersiz.");
      }
      if (tokenRecord.usedAt) {
        throw new BadRequestException(
          "Bu aktivasyon bağlantısı daha önce kullanılmıştır.",
        );
      }
      if (tokenRecord.revokedAt) {
        throw new BadRequestException(
          "Bu aktivasyon bağlantısı geçersiz kılınmıştır.",
        );
      }
      if (tokenRecord.expiresAt <= now) {
        throw new BadRequestException(
          "Aktivasyon bağlantısının süresi dolmuştur.",
        );
      }

      const { membership } = tokenRecord;
      if (
        membership.status === MembershipStatus.REVOKED ||
        membership.status === MembershipStatus.SUSPENDED ||
        membership.application?.status === ApplicationStatus.REJECTED
      ) {
        throw new ForbiddenException(
          "Üyelik başvurusu veya üyelik durumu aktivasyon için uygun değil.",
        );
      }

      if (membership.status === MembershipStatus.ACTIVE && membership.userId) {
        throw new BadRequestException(
          "Bu üyelik hesabı zaten etkinleştirilmiştir.",
        );
      }

      const consumed = await tx.accountActivationToken.updateMany({
        where: {
          id: tokenRecord.id,
          usedAt: null,
          revokedAt: null,
          expiresAt: { gt: now },
        },
        data: { usedAt: now },
      });
      if (consumed.count !== 1) {
        throw new BadRequestException(
          "Bu aktivasyon bağlantısı artık geçerli değil.",
        );
      }

      const existingUser = await tx.user.findUnique({
        where: { email: membership.email },
        select: {
          id: true,
          email: true,
          fullName: true,
          passwordHash: true,
          isActive: true,
          role: true,
        },
      });

      let targetUserId: string;
      if (existingUser) {
        if (!existingUser.isActive) {
          throw new ForbiddenException("Mevcut kullanıcı hesabı pasif durumda.");
        }
        if (!dto.currentPassword) {
          throw new BadRequestException(
            "Bu e-posta ile mevcut bir hesabınız bulunuyor. Hesap sahipliğini doğrulamak için mevcut parolanızı girin.",
          );
        }
        const ok = await bcrypt.compare(
          dto.currentPassword,
          existingUser.passwordHash,
        );
        if (!ok) {
          throw new UnauthorizedException(
            "Mevcut parola doğrulanamadı. Hesap ilişkilendirilemedi.",
          );
        }
        targetUserId = existingUser.id;
      } else {
        if (!dto.password) {
          throw new BadRequestException(
            "Hesabınızı etkinleştirmek için güçlü bir parola belirlemelisiniz.",
          );
        }
        const passwordHash = await bcrypt.hash(dto.password, SALT_ROUNDS);
        const created = await tx.user.create({
          data: {
            email: membership.email,
            passwordHash,
            fullName: membership.fullName,
            department: membership.department,
            studentNumber: membership.studentNumber,
            role: Role.MEMBER,
            kvkkConsentAt: now,
          },
          select: { id: true },
        });
        targetUserId = created.id;
      }

      await tx.membership.update({
        where: { id: membership.id },
        data: {
          userId: targetUserId,
          status: MembershipStatus.ACTIVE,
          activatedAt: now,
        },
      });

      await tx.accountActivationToken.updateMany({
        where: {
          membershipId: membership.id,
          id: { not: tokenRecord.id },
          usedAt: null,
          revokedAt: null,
        },
        data: { revokedAt: now },
      });

      await tx.auditLog.create({
        data: {
          actorId: targetUserId,
          action: "MEMBERSHIP_ACTIVATED",
          entityType: "membership",
          entityId: membership.id,
          ipHash,
          metadata: { existingAccountLinked: Boolean(existingUser) },
        },
      });

      return {
        email: membership.email,
        fullName: membership.fullName,
        membershipId: membership.id,
      };
    });

    await this.mailService
      .sendTemplatedEmail({
        templateType: EmailTemplateType.MEMBERSHIP_ACTIVATED,
        recipientEmail: result.email,
        fullName: result.fullName,
        dedupeKey: `membership-activated:${result.membershipId}`,
        entityType: "membership",
        entityId: result.membershipId,
      })
      .catch(() => undefined);

    return {
      activated: true,
      message: "Hesabınız başarıyla etkinleştirildi.",
    };
  }

  async resendActivation(emailInput: string) {
    const email = emailInput.trim().toLowerCase();
    const genericResponse = {
      accepted: true,
      message:
        "Eğer onaylı ve aktivasyon bekleyen bir başvurunuz varsa yeni aktivasyon bağlantısı e-posta adresinize gönderilecektir.",
    };

    const membership = await this.prisma.membership.findUnique({
      where: { email },
      include: { application: { select: { status: true } } },
    });

    if (
      !membership ||
      (membership.status !== MembershipStatus.APPROVED &&
        membership.status !== MembershipStatus.ACTIVATION_PENDING) ||
      membership.application?.status === ApplicationStatus.REJECTED
    ) {
      return genericResponse;
    }

    const { rawToken, tokenHash } = generateOneTimeToken();
    const now = new Date();
    const expiresAt = new Date(now.getTime() + 24 * 60 * 60 * 1000);

    await this.prisma.$transaction(async (tx) => {
      await tx.accountActivationToken.updateMany({
        where: {
          membershipId: membership.id,
          usedAt: null,
          revokedAt: null,
        },
        data: { revokedAt: now },
      });

      await tx.accountActivationToken.create({
        data: {
          membershipId: membership.id,
          tokenHash,
          expiresAt,
        },
      });

      await tx.membership.update({
        where: { id: membership.id },
        data: { status: MembershipStatus.ACTIVATION_PENDING },
      });
    });

    const activationUrl = `${this.mailService.getWebAppUrl()}/hesap-aktivasyonu?token=${encodeURIComponent(rawToken)}`;
    await this.mailService
      .sendTemplatedEmail({
        templateType: EmailTemplateType.ACTIVATION_RESEND,
        recipientEmail: membership.email,
        fullName: membership.fullName,
        actionUrl: activationUrl,
        entityType: "membership",
        entityId: membership.id,
      })
      .catch(() => undefined);

    return genericResponse;
  }

  async forgotPassword(emailInput: string, ipHash: string | null) {
    const email = emailInput.trim().toLowerCase();
    const genericResponse = {
      accepted: true,
      message:
        "Bu e-posta adresiyle eşleşen bir hesap varsa parola sıfırlama bağlantısı gönderilecektir.",
    };

    const user = await this.prisma.user.findUnique({
      where: { email },
      select: { id: true, email: true, fullName: true, isActive: true },
    });

    if (!user || !user.isActive) {
      return genericResponse;
    }

    const { rawToken, tokenHash } = generateOneTimeToken();
    const now = new Date();
    const expiresAt = new Date(now.getTime() + 30 * 60 * 1000);

    await this.prisma.$transaction(async (tx) => {
      await tx.passwordResetToken.updateMany({
        where: {
          userId: user.id,
          usedAt: null,
          revokedAt: null,
        },
        data: { revokedAt: now },
      });

      await tx.passwordResetToken.create({
        data: {
          userId: user.id,
          tokenHash,
          expiresAt,
          requestedIpHash: ipHash,
        },
      });
    });

    const resetUrl = `${this.mailService.getWebAppUrl()}/sifre-sifirla?token=${encodeURIComponent(rawToken)}`;
    await this.mailService
      .sendTemplatedEmail({
        templateType: EmailTemplateType.PASSWORD_RESET,
        recipientEmail: user.email,
        fullName: user.fullName,
        actionUrl: resetUrl,
        entityType: "user",
        entityId: user.id,
      })
      .catch(() => undefined);

    return genericResponse;
  }

  async resetPassword(dto: ResetPasswordDto, ipHash: string | null) {
    const tokenHash = hashOneTimeToken(dto.token);
    const now = new Date();

    const userInfo = await this.prisma.$transaction(async (tx) => {
      const tokenRecord = await tx.passwordResetToken.findUnique({
        where: { tokenHash },
        include: {
          user: {
            select: { id: true, email: true, fullName: true, isActive: true },
          },
        },
      });

      if (!tokenRecord) {
        throw new BadRequestException("Parola sıfırlama bağlantısı geçersiz.");
      }
      if (tokenRecord.usedAt) {
        throw new BadRequestException(
          "Bu parola sıfırlama bağlantısı daha önce kullanılmıştır.",
        );
      }
      if (tokenRecord.revokedAt) {
        throw new BadRequestException(
          "Bu parola sıfırlama bağlantısı geçersiz kılınmıştır.",
        );
      }
      if (tokenRecord.expiresAt <= now) {
        throw new BadRequestException(
          "Parola sıfırlama bağlantısının süresi dolmuştur.",
        );
      }
      if (!tokenRecord.user.isActive) {
        throw new ForbiddenException("Kullanıcı hesabı pasif durumdadır.");
      }

      const consumed = await tx.passwordResetToken.updateMany({
        where: {
          id: tokenRecord.id,
          usedAt: null,
          revokedAt: null,
          expiresAt: { gt: now },
        },
        data: { usedAt: now },
      });
      if (consumed.count !== 1) {
        throw new BadRequestException(
          "Bu parola sıfırlama bağlantısı artık geçerli değil.",
        );
      }

      const passwordHash = await bcrypt.hash(dto.newPassword, SALT_ROUNDS);
      await tx.user.update({
        where: { id: tokenRecord.userId },
        data: {
          passwordHash,
          refreshTokenHash: null,
        },
      });

      await tx.passwordResetToken.updateMany({
        where: {
          userId: tokenRecord.userId,
          id: { not: tokenRecord.id },
          usedAt: null,
          revokedAt: null,
        },
        data: { revokedAt: now },
      });

      await tx.auditLog.create({
        data: {
          actorId: tokenRecord.userId,
          action: "PASSWORD_RESET",
          entityType: "user",
          entityId: tokenRecord.userId,
          ipHash,
        },
      });

      return tokenRecord.user;
    });

    await this.mailService
      .sendTemplatedEmail({
        templateType: EmailTemplateType.PASSWORD_CHANGED,
        recipientEmail: userInfo.email,
        fullName: userInfo.fullName,
        entityType: "user",
        entityId: userInfo.id,
      })
      .catch(() => undefined);

    return {
      reset: true,
      message: "Parolanız başarıyla güncellendi.",
    };
  }

  private async issueTokens(user: {
    id: string;
    email: string;
    fullName: string;
    role: Role;
  }): Promise<AuthTokensResponse> {
    const accessSecret = this.configService.getOrThrow<string>("JWT_SECRET");
    const refreshSecret = this.getRefreshSecret();

    const [accessToken, refreshToken] = await Promise.all([
      this.jwtService.signAsync(
        { sub: user.id, email: user.email, role: user.role },
        { secret: accessSecret, expiresIn: "15m" },
      ),
      this.jwtService.signAsync(
        { sub: user.id, type: "refresh" },
        { secret: refreshSecret, expiresIn: "7d" },
      ),
    ]);

    const refreshTokenHash = await bcrypt.hash(refreshToken, SALT_ROUNDS);
    await this.prisma.user.update({
      where: { id: user.id },
      data: { refreshTokenHash },
    });

    return { accessToken, refreshToken, user };
  }

  private getRefreshSecret(): string {
    return (
      this.configService.get<string>("JWT_REFRESH_SECRET") ??
      `${this.configService.getOrThrow<string>("JWT_SECRET")}:refresh`
    );
  }
}
