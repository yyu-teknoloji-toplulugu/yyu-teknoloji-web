import * as assert from "node:assert/strict";
import { ForbiddenException } from "@nestjs/common";
import { describe, it } from "node:test";
import { BlogPostStatus, Role } from "@prisma/client";
import type { AuthenticatedUser } from "../common/decorators/current-user.decorator";
import type { PrismaService } from "../prisma/prisma.service";
import { AdminService } from "./admin.service";
import type { MailService } from "../mail/mail.service";

const mockMailService = {
  getWebAppUrl: () => "http://localhost:3000",
  sendTemplatedEmail: async () => ({ deliveryId: "del-1", status: "SKIPPED" }),
} as unknown as MailService;

function makeUser(role: Role, id = "user-1"): AuthenticatedUser {
  return {
    id,
    email: "test@yyu.edu.tr",
    fullName: "Test User",
    role,
  };
}

function createPrismaMock() {
  let auditFindManyCalls = 0;
  let lastApplicationsWhere: unknown = null;

  const prisma = {
    event: { count: async () => 2 },
    application: {
      count: async () => 1,
      findMany: async (args: { where?: unknown }) => {
        lastApplicationsWhere = args.where ?? null;
        return [
          {
            id: "app-1",
            type: "COMMITTEE",
            fullName: "Ayşe Kaya",
            email: "ayse.kaya@yyu.edu.tr",
            phone: "05551234567",
            studentNumber: "240101099",
            department: "Bilgisayar Mühendisliği",
            grade: "1. Sınıf",
            motivation: "Yazılım komitesine katılmak istiyorum.",
            status: "PENDING",
            reviewNote: null,
            createdAt: new Date("2026-12-16T00:00:00Z"),
            committee: { id: "com-1", name: "Yazılım" },
          },
        ];
      },
    },
    blogPost: {
      count: async () => 3,
      findUnique: async () => ({
        id: "post-1",
        authorId: "author-other",
        status: BlogPostStatus.DRAFT,
      }),
    },
    announcement: { count: async () => 1 },
    user: { count: async () => 10 },
    auditLog: {
      findMany: async () => {
        auditFindManyCalls += 1;
        return [{ id: "log-1", action: "EVENT_CREATE" }];
      },
    },
  };

  return {
    prisma: prisma as unknown as PrismaService,
    getAuditFindManyCalls: () => auditFindManyCalls,
    getLastApplicationsWhere: () => lastApplicationsWhere,
  };
}

describe("AdminService RBAC & KVKK", () => {
  it("hides recentAuditLogs and skips audit query for EDITOR and COMMITTEE_LEAD on dashboard", async () => {
    for (const role of [Role.EDITOR, Role.COMMITTEE_LEAD]) {
      const mock = createPrismaMock();
      const service = new AdminService(mock.prisma, mockMailService);
      const result = await service.getDashboardSummary(makeUser(role));

      assert.equal(mock.getAuditFindManyCalls(), 0);
      assert.deepEqual(result.recentAuditLogs, []);
    }
  });

  it("returns recentAuditLogs for SUPER_ADMIN and BOARD_MEMBER on dashboard", async () => {
    for (const role of [Role.SUPER_ADMIN, Role.BOARD_MEMBER]) {
      const mock = createPrismaMock();
      const service = new AdminService(mock.prisma, mockMailService);
      const result = await service.getDashboardSummary(makeUser(role));

      assert.equal(mock.getAuditFindManyCalls(), 1);
      assert.equal(result.recentAuditLogs.length, 1);
    }
  });

  it("scopes and masks applications for COMMITTEE_LEAD (KVKK)", async () => {
    const mock = createPrismaMock();
    const service = new AdminService(mock.prisma, mockMailService);
    const result = await service.listApplications(
      makeUser(Role.COMMITTEE_LEAD, "lead-42"),
      { page: 1, limit: 10 },
    );

    assert.deepEqual(mock.getLastApplicationsWhere(), {
      committee: { leadId: "lead-42" },
    });
    assert.equal(result.data[0].email, "ay***@yyu.edu.tr");
    assert.equal(result.data[0].phone, "05*******67");
    assert.equal(result.data[0].studentNumber, "240****99");
  });

  it("prevents EDITOR from editing another user's blog post (IDOR)", async () => {
    const mock = createPrismaMock();
    const service = new AdminService(mock.prisma, mockMailService);

    await assert.rejects(
      () =>
        service.updateBlogPost(
          makeUser(Role.EDITOR, "editor-1"),
          "post-1",
          { title: "Yeni Başlık" },
          null,
        ),
      ForbiddenException,
    );
  });

  it("prevents EDITOR from reading another user's blog post detail (IDOR)", async () => {
    const mock = createPrismaMock();
    const service = new AdminService(mock.prisma, mockMailService);

    await assert.rejects(
      () =>
        service.getBlogPostById(makeUser(Role.EDITOR, "editor-1"), "post-1"),
      ForbiddenException,
    );
  });
});
