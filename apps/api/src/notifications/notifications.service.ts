import { Injectable, Logger, NotFoundException } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import {
  DevicePlatform,
  NotificationCampaignStatus,
  NotificationType,
  Prisma,
} from "@prisma/client";
import { createSign } from "node:crypto";
import { PrismaService } from "../prisma/prisma.service";
import { DeactivateDeviceTokenDto, RegisterDeviceTokenDto } from "./dto/device-token.dto";
import { BroadcastNotificationDto, NotificationsQueryDto } from "./dto/notification.dto";

@Injectable()
export class NotificationsService {
  private readonly logger = new Logger(NotificationsService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly configService: ConfigService,
  ) {}

  async registerDeviceToken(userId: string, dto: RegisterDeviceTokenDto) {
    const token = dto.token.trim();
    const record = await this.prisma.deviceToken.upsert({
      where: { token },
      update: {
        userId,
        platform: dto.platform,
        isActive: true,
        lastUsedAt: new Date(),
      },
      create: {
        userId,
        token,
        platform: dto.platform,
        isActive: true,
        lastUsedAt: new Date(),
      },
      select: {
        id: true,
        platform: true,
        isActive: true,
        lastUsedAt: true,
      },
    });

    return {
      message: "Cihaz bildirim token'ı kaydedildi.",
      device: record,
    };
  }

  async deactivateDeviceToken(userId: string, dto: DeactivateDeviceTokenDto) {
    const where: Prisma.DeviceTokenWhereInput = {
      userId,
      isActive: true,
      ...(dto.token ? { token: dto.token.trim() } : {}),
    };

    const result = await this.prisma.deviceToken.updateMany({
      where,
      data: { isActive: false },
    });

    return {
      message: "Cihaz bildirim token'ı pasifleştirildi.",
      deactivatedCount: result.count,
    };
  }

  async getMyNotifications(userId: string, query: NotificationsQueryDto) {
    const skip = (query.page - 1) * query.limit;
    const where: Prisma.NotificationWhereInput = {
      userId,
      ...(query.unreadOnly ? { isRead: false } : {}),
    };

    const [items, total, unreadCount] = await Promise.all([
      this.prisma.notification.findMany({
        where,
        skip,
        take: query.limit,
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          title: true,
          body: true,
          type: true,
          targetId: true,
          isRead: true,
          readAt: true,
          createdAt: true,
        },
      }),
      this.prisma.notification.count({ where }),
      this.prisma.notification.count({ where: { userId, isRead: false } }),
    ]);

    return {
      data: items,
      meta: {
        page: query.page,
        limit: query.limit,
        total,
        totalPages: Math.ceil(total / query.limit),
        unreadCount,
      },
    };
  }

  async markAsRead(userId: string, notificationId: string) {
    const existing = await this.prisma.notification.findFirst({
      where: { id: notificationId, userId },
      select: { id: true, isRead: true, readAt: true },
    });

    if (!existing) {
      throw new NotFoundException("Bildirim bulunamadı.");
    }

    if (existing.isRead) {
      return existing;
    }

    return this.prisma.notification.update({
      where: { id: notificationId },
      data: {
        isRead: true,
        readAt: new Date(),
      },
      select: {
        id: true,
        isRead: true,
        readAt: true,
      },
    });
  }

  async markAllAsRead(userId: string) {
    const result = await this.prisma.notification.updateMany({
      where: { userId, isRead: false },
      data: {
        isRead: true,
        readAt: new Date(),
      },
    });

    return {
      message: "Tüm bildirimler okundu olarak işaretlendi.",
      updatedCount: result.count,
    };
  }

  async listCampaigns(query: NotificationsQueryDto) {
    const skip = (query.page - 1) * query.limit;
    const [items, total] = await Promise.all([
      this.prisma.notificationCampaign.findMany({
        skip,
        take: query.limit,
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          title: true,
          body: true,
          type: true,
          targetId: true,
          status: true,
          sentCount: true,
          failedCount: true,
          sentAt: true,
          createdAt: true,
          createdBy: {
            select: { id: true, fullName: true },
          },
        },
      }),
      this.prisma.notificationCampaign.count(),
    ]);

    return {
      data: items,
      meta: {
        page: query.page,
        limit: query.limit,
        total,
        totalPages: Math.ceil(total / query.limit),
      },
    };
  }

  async broadcastCampaign(
    actorId: string,
    dto: BroadcastNotificationDto,
    ipHash: string | null,
  ) {
    const [activeUsers, activeTokens] = await Promise.all([
      this.prisma.user.findMany({
        where: { isActive: true },
        select: { id: true },
      }),
      this.prisma.deviceToken.findMany({
        where: { isActive: true },
        select: { id: true, token: true, platform: true },
      }),
    ]);

    const campaign = await this.prisma.notificationCampaign.create({
      data: {
        title: dto.title.trim(),
        body: dto.body.trim(),
        type: dto.type,
        targetId: dto.targetId ?? null,
        status: NotificationCampaignStatus.SCHEDULED,
        createdById: actorId,
      },
    });

    if (activeUsers.length > 0) {
      await this.prisma.notification.createMany({
        data: activeUsers.map((user) => ({
          userId: user.id,
          campaignId: campaign.id,
          title: campaign.title,
          body: campaign.body,
          type: campaign.type,
          targetId: campaign.targetId,
        })),
      });
    }

    const pushResult = await this.dispatchFcmMessages(
      activeTokens,
      campaign.title,
      campaign.body,
      campaign.type,
      campaign.targetId,
    );

    const updatedCampaign = await this.prisma.notificationCampaign.update({
      where: { id: campaign.id },
      data: {
        status:
          pushResult.failedCount > 0 && pushResult.sentCount === 0
            ? NotificationCampaignStatus.FAILED
            : NotificationCampaignStatus.SENT,
        sentCount: pushResult.sentCount,
        failedCount: pushResult.failedCount,
        sentAt: new Date(),
      },
    });

    await this.prisma.auditLog.create({
      data: {
        actorId,
        action: "NOTIFICATION_BROADCAST",
        entityType: "notification_campaigns",
        entityId: campaign.id,
        ipHash,
        metadata: {
          type: dto.type,
          targetId: dto.targetId ?? null,
          inAppRecipients: activeUsers.length,
          pushTokens: activeTokens.length,
          sentCount: pushResult.sentCount,
          failedCount: pushResult.failedCount,
          fcmConfigured: pushResult.fcmConfigured,
        },
      },
    });

    return {
      campaign: updatedCampaign,
      inAppRecipients: activeUsers.length,
      fcmConfigured: pushResult.fcmConfigured,
    };
  }

  private async dispatchFcmMessages(
    tokens: Array<{ id: string; token: string; platform: DevicePlatform }>,
    title: string,
    body: string,
    type: NotificationType,
    targetId: string | null,
  ): Promise<{ sentCount: number; failedCount: number; fcmConfigured: boolean }> {
    if (tokens.length === 0) {
      return { sentCount: 0, failedCount: 0, fcmConfigured: this.hasFcmConfig() };
    }

    const accessToken = await this.getFirebaseAccessToken();
    const projectId = this.configService.get<string>("FIREBASE_PROJECT_ID")?.trim();

    if (!accessToken || !projectId) {
      this.logger.warn(
        "FIREBASE_* ortam değişkenleri tanımlı değil; yalnızca uygulama içi bildirim kaydı oluşturuldu.",
      );
      return { sentCount: 0, failedCount: 0, fcmConfigured: false };
    }

    let sentCount = 0;
    let failedCount = 0;
    const invalidTokenIds: string[] = [];

    for (const device of tokens) {
      try {
        const response = await fetch(
          `https://fcm.googleapis.com/v1/projects/${projectId}/messages:send`,
          {
            method: "POST",
            headers: {
              Authorization: `Bearer ${accessToken}`,
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              message: {
                token: device.token,
                notification: { title, body },
                data: {
                  type,
                  targetId: targetId ?? "",
                },
              },
            }),
          },
        );

        if (response.ok) {
          sentCount += 1;
        } else {
          failedCount += 1;
          if (response.status === 404 || response.status === 410) {
            invalidTokenIds.push(device.id);
          }
        }
      } catch {
        failedCount += 1;
      }
    }

    if (invalidTokenIds.length > 0) {
      await this.prisma.deviceToken.updateMany({
        where: { id: { in: invalidTokenIds } },
        data: { isActive: false },
      });
    }

    return { sentCount, failedCount, fcmConfigured: true };
  }

  private hasFcmConfig(): boolean {
    return Boolean(
      this.configService.get<string>("FIREBASE_PROJECT_ID")?.trim() &&
        this.configService.get<string>("FIREBASE_CLIENT_EMAIL")?.trim() &&
        this.configService.get<string>("FIREBASE_PRIVATE_KEY")?.trim(),
    );
  }

  private async getFirebaseAccessToken(): Promise<string | null> {
    const clientEmail = this.configService.get<string>("FIREBASE_CLIENT_EMAIL")?.trim();
    const rawPrivateKey = this.configService.get<string>("FIREBASE_PRIVATE_KEY")?.trim();
    if (!clientEmail || !rawPrivateKey) {
      return null;
    }

    const privateKey = rawPrivateKey.replace(/\\n/g, "\n");
    const now = Math.floor(Date.now() / 1000);
    const header = Buffer.from(JSON.stringify({ alg: "RS256", typ: "JWT" })).toString("base64url");
    const claimSet = Buffer.from(
      JSON.stringify({
        iss: clientEmail,
        scope: "https://www.googleapis.com/auth/firebase.messaging",
        aud: "https://oauth2.googleapis.com/token",
        iat: now,
        exp: now + 3600,
      }),
    ).toString("base64url");

    const signer = createSign("RSA-SHA256");
    signer.update(`${header}.${claimSet}`);
    const signature = signer.sign(privateKey, "base64url");
    const assertion = `${header}.${claimSet}.${signature}`;

    try {
      const response = await fetch("https://oauth2.googleapis.com/token", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({
          grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
          assertion,
        }),
      });
      if (!response.ok) {
        return null;
      }
      const data = (await response.json()) as { access_token?: string };
      return data.access_token ?? null;
    } catch {
      return null;
    }
  }
}
