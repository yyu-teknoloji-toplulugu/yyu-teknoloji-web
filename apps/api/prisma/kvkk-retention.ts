/**
 * Van YYÜ Teknoloji Topluluğu — KVKK m.7 Otomatik Anonimleştirme ve Token Temizlik Betiği
 *
 * Kullanım:
 *   Dry-run (varsayılan, veritabanında değişiklik yapmaz):
 *     npm run prisma:kvkk-retention --workspace=@yyu/api
 *   Uygulama modu (atomik anonimleştirme & temizlik + AuditLog özeti):
 *     npm run prisma:kvkk-retention --workspace=@yyu/api -- --apply
 *
 * Güvenlik & KVKK Kuralları:
 *   - Yalnızca Prisma ORM parametreli sorguları kullanılır; ham SQL birleştirme yoktur.
 *   - Konsola ve audit_logs.metadata alanına hiçbir kişisel veri (ad, e-posta, telefon,
 *     öğrenci numarası, token) yazdırılmaz; yalnızca toplam kayıt sayıları raporlanır.
 *   - İdempotenttir: aynı tarih aralığında art arda çalıştırıldığında ikinci çalışmada
 *     ek kayıt etkilemez.
 */

import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import {
  ApplicationStatus,
  MembershipStatus,
  PrismaClient,
  Role,
} from "@prisma/client";

const ANON_EMAIL_DOMAIN = "@anon.local";
const DAY_MS = 24 * 60 * 60 * 1000;

function loadEnvFileIfPresent(): void {
  const candidates = [
    resolve(process.cwd(), ".env"),
    resolve(process.cwd(), "../../.env"),
  ];

  for (const envPath of candidates) {
    if (!existsSync(envPath)) {
      continue;
    }

    const lines = readFileSync(envPath, "utf8").split(/\r?\n/);
    for (const rawLine of lines) {
      const line = rawLine.trim();
      if (!line || line.startsWith("#")) {
        continue;
      }

      const separatorIndex = line.indexOf("=");
      if (separatorIndex <= 0) {
        continue;
      }

      const key = line.slice(0, separatorIndex).trim();
      let value = line.slice(separatorIndex + 1).trim();
      if (
        (value.startsWith('"') && value.endsWith('"')) ||
        (value.startsWith("'") && value.endsWith("'"))
      ) {
        value = value.slice(1, -1);
      }

      if (!(key in process.env)) {
        process.env[key] = value;
      }
    }
    break;
  }
}

function parsePositiveIntEnv(name: string, fallback: number): number {
  const raw = process.env[name];
  if (!raw) {
    return fallback;
  }
  const parsed = Number.parseInt(raw, 10);
  if (!Number.isFinite(parsed) || parsed <= 0) {
    throw new Error(`${name} pozitif tamsayı olmalıdır.`);
  }
  return parsed;
}

function daysAgo(now: Date, days: number): Date {
  return new Date(now.getTime() - days * DAY_MS);
}

interface RetentionSummary {
  mode: "dry-run" | "apply";
  executedAt: string;
  cutoffs: {
    rejectedApplicationsBefore: string;
    approvedApplicationsBefore: string;
    inactiveUsersBefore: string;
    expiredTokensBefore: string;
    emailDeliveriesBefore: string;
  };
  counts: {
    rejectedApplicationsAnonymized: number;
    approvedApplicationsAnonymized: number;
    inactiveUsersAnonymized: number;
    revokedStandaloneMembershipsAnonymized: number;
    deviceTokensDeactivated: number;
    activationTokensDeleted: number;
    passwordResetTokensDeleted: number;
    emailDeliveriesDeleted: number;
  };
}

async function main(): Promise<void> {
  loadEnvFileIfPresent();

  const applyMode = process.argv.includes("--apply");
  if (
    applyMode &&
    process.env.NODE_ENV === "production" &&
    process.env.ALLOW_KVKK_RETENTION_EXECUTION !== "true"
  ) {
    throw new Error(
      "Üretim ortamında --apply çalıştırmak için ALLOW_KVKK_RETENTION_EXECUTION=true tanımlanmalıdır.",
    );
  }

  const now = new Date();
  const rejectedAppCutoff = daysAgo(
    now,
    parsePositiveIntEnv("KVKK_REJECTED_APP_DAYS", 180),
  );
  const approvedAppCutoff = daysAgo(
    now,
    parsePositiveIntEnv("KVKK_APPROVED_APP_DAYS", 365),
  );
  const inactiveUserCutoff = daysAgo(
    now,
    parsePositiveIntEnv("KVKK_INACTIVE_USER_DAYS", 365),
  );
  const expiredTokenCutoff = daysAgo(
    now,
    parsePositiveIntEnv("KVKK_EXPIRED_TOKEN_DAYS", 30),
  );
  const emailLogCutoff = daysAgo(
    now,
    parsePositiveIntEnv("KVKK_EMAIL_LOG_DAYS", 180),
  );

  const prisma = new PrismaClient();

  try {
    // 1. Aday kayıtları tespit et (salt okunur)
    const rejectedApps = await prisma.application.findMany({
      where: {
        status: ApplicationStatus.REJECTED,
        anonymizedAt: null,
        createdAt: { lt: rejectedAppCutoff },
      },
      select: { id: true },
    });

    const approvedApps = await prisma.application.findMany({
      where: {
        status: ApplicationStatus.APPROVED,
        anonymizedAt: null,
        createdAt: { lt: approvedAppCutoff },
      },
      select: { id: true },
    });

    const inactiveUsers = await prisma.user.findMany({
      where: {
        anonymizedAt: null,
        role: { not: Role.SUPER_ADMIN },
        OR: [
          {
            isActive: false,
            updatedAt: { lt: inactiveUserCutoff },
          },
          {
            membership: {
              status: MembershipStatus.REVOKED,
              revokedAt: { lt: inactiveUserCutoff },
            },
          },
        ],
      },
      select: {
        id: true,
        membership: { select: { id: true } },
      },
    });

    const revokedStandaloneMemberships = await prisma.membership.findMany({
      where: {
        userId: null,
        status: MembershipStatus.REVOKED,
        revokedAt: { lt: inactiveUserCutoff },
        NOT: {
          email: { endsWith: ANON_EMAIL_DOMAIN },
        },
      },
      select: { id: true },
    });

    const expiredActivationTokenFilter = {
      OR: [
        { expiresAt: { lt: expiredTokenCutoff } },
        { usedAt: { lt: expiredTokenCutoff } },
        { revokedAt: { lt: expiredTokenCutoff } },
      ],
    };

    const expiredResetTokenFilter = {
      OR: [
        { expiresAt: { lt: expiredTokenCutoff } },
        { usedAt: { lt: expiredTokenCutoff } },
        { revokedAt: { lt: expiredTokenCutoff } },
      ],
    };

    const oldEmailDeliveryFilter = {
      createdAt: { lt: emailLogCutoff },
    };

    const inactiveUserIds = inactiveUsers.map((user) => user.id);

    const summary: RetentionSummary = {
      mode: applyMode ? "apply" : "dry-run",
      executedAt: now.toISOString(),
      cutoffs: {
        rejectedApplicationsBefore: rejectedAppCutoff.toISOString(),
        approvedApplicationsBefore: approvedAppCutoff.toISOString(),
        inactiveUsersBefore: inactiveUserCutoff.toISOString(),
        expiredTokensBefore: expiredTokenCutoff.toISOString(),
        emailDeliveriesBefore: emailLogCutoff.toISOString(),
      },
      counts: {
        rejectedApplicationsAnonymized: rejectedApps.length,
        approvedApplicationsAnonymized: approvedApps.length,
        inactiveUsersAnonymized: inactiveUsers.length,
        revokedStandaloneMembershipsAnonymized:
          revokedStandaloneMemberships.length,
        deviceTokensDeactivated: 0,
        activationTokensDeleted: 0,
        passwordResetTokensDeleted: 0,
        emailDeliveriesDeleted: 0,
      },
    };

    if (!applyMode) {
      summary.counts.deviceTokensDeactivated =
        inactiveUserIds.length > 0
          ? await prisma.deviceToken.count({
              where: {
                userId: { in: inactiveUserIds },
                isActive: true,
              },
            })
          : 0;
      summary.counts.activationTokensDeleted =
        await prisma.accountActivationToken.count({
          where: expiredActivationTokenFilter,
        });
      summary.counts.passwordResetTokensDeleted =
        await prisma.passwordResetToken.count({
          where: expiredResetTokenFilter,
        });
      summary.counts.emailDeliveriesDeleted = await prisma.emailDelivery.count({
        where: oldEmailDeliveryFilter,
      });

      console.log(JSON.stringify(summary, null, 2));
      return;
    }

    // 2. Atomik anonimleştirme ve temizlik (--apply)
    await prisma.$transaction(async (tx) => {
      for (const app of rejectedApps) {
        await tx.application.update({
          where: { id: app.id },
          data: {
            fullName: "Anonim Aday",
            email: `anon-app-${app.id}${ANON_EMAIL_DOMAIN}`,
            phone: null,
            studentNumber: null,
            motivation: "[KVKK m.7 kapsamında anonimleştirildi]",
            reviewNote: null,
            anonymizedAt: now,
          },
        });
      }

      for (const app of approvedApps) {
        await tx.application.update({
          where: { id: app.id },
          data: {
            fullName: "Anonim Başvuru",
            email: `anon-app-${app.id}${ANON_EMAIL_DOMAIN}`,
            phone: null,
            studentNumber: null,
            motivation: "[KVKK m.7 kapsamında anonimleştirildi]",
            anonymizedAt: now,
          },
        });
      }

      for (const user of inactiveUsers) {
        const anonEmail = `deleted-${user.id}${ANON_EMAIL_DOMAIN}`;
        await tx.user.update({
          where: { id: user.id },
          data: {
            fullName: "Anonim Üye",
            email: anonEmail,
            phone: null,
            studentNumber: null,
            avatarUrl: null,
            refreshTokenHash: null,
            isActive: false,
            anonymizedAt: now,
          },
        });

        if (user.membership) {
          await tx.membership.update({
            where: { id: user.membership.id },
            data: {
              fullName: "Anonim Üye",
              email: anonEmail,
              studentNumber: null,
              status: MembershipStatus.REVOKED,
              revokedAt: now,
            },
          });
        }
      }

      if (inactiveUserIds.length > 0) {
        const deactivated = await tx.deviceToken.updateMany({
          where: {
            userId: { in: inactiveUserIds },
            isActive: true,
          },
          data: { isActive: false },
        });
        summary.counts.deviceTokensDeactivated = deactivated.count;
      }

      for (const membership of revokedStandaloneMemberships) {
        await tx.membership.update({
          where: { id: membership.id },
          data: {
            fullName: "Anonim Üye",
            email: `deleted-membership-${membership.id}${ANON_EMAIL_DOMAIN}`,
            studentNumber: null,
          },
        });
      }

      const deletedActivationTokens =
        await tx.accountActivationToken.deleteMany({
          where: expiredActivationTokenFilter,
        });
      summary.counts.activationTokensDeleted = deletedActivationTokens.count;

      const deletedResetTokens = await tx.passwordResetToken.deleteMany({
        where: expiredResetTokenFilter,
      });
      summary.counts.passwordResetTokensDeleted = deletedResetTokens.count;

      const deletedEmailDeliveries = await tx.emailDelivery.deleteMany({
        where: oldEmailDeliveryFilter,
      });
      summary.counts.emailDeliveriesDeleted = deletedEmailDeliveries.count;

      const totalAffected = Object.values(summary.counts).reduce(
        (acc, count) => acc + count,
        0,
      );

      if (totalAffected > 0) {
        await tx.auditLog.create({
          data: {
            action: "KVKK_RETENTION_CLEANUP_EXECUTED",
            entityType: "System",
            entityId: "kvkk-retention",
            metadata: {
              executedAt: summary.executedAt,
              cutoffs: summary.cutoffs,
              counts: summary.counts,
            },
          },
        });
      }
    });

    console.log(JSON.stringify(summary, null, 2));
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error: unknown) => {
  console.error("KVKK retention betiği başarısız oldu:", error);
  process.exit(1);
});
