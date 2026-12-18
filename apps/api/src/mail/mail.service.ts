import { Injectable, Logger } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { EmailDeliveryStatus, EmailTemplateType } from "@prisma/client";
import * as nodemailer from "nodemailer";
import type { Transporter } from "nodemailer";
import { PrismaService } from "../prisma/prisma.service";
import { renderEmailTemplate } from "./mail.templates";

export interface SendTemplatedEmailInput {
  templateType: EmailTemplateType;
  recipientEmail: string;
  fullName: string;
  actionUrl?: string;
  dedupeKey?: string;
  entityType?: string;
  entityId?: string;
}

export interface EmailSendResult {
  deliveryId: string;
  status: EmailDeliveryStatus;
  errorMessage?: string;
}

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);
  private transporter: Transporter | null = null;

  constructor(
    private readonly configService: ConfigService,
    private readonly prisma: PrismaService,
  ) {}

  getWebAppUrl(): string {
    const raw =
      this.configService.get<string>("WEB_APP_URL") ?? "http://localhost:3000";
    return raw.replace(/\/+$/, "");
  }

  private isMailEnabled(): boolean {
    return (
      (this.configService.get<string>("MAIL_ENABLED") ?? "false")
        .trim()
        .toLowerCase() === "true"
    );
  }

  private getTransporter(): Transporter | null {
    if (this.transporter) return this.transporter;
    const host = this.configService.get<string>("MAIL_HOST")?.trim();
    if (!host) return null;

    const port = Number(this.configService.get<string>("MAIL_PORT") ?? 1025);
    const secure =
      (this.configService.get<string>("MAIL_SECURE") ?? "false")
        .trim()
        .toLowerCase() === "true";
    const user = this.configService.get<string>("MAIL_USER")?.trim();
    const pass = this.configService.get<string>("MAIL_PASSWORD")?.trim();

    this.transporter = nodemailer.createTransport({
      host,
      port: Number.isFinite(port) ? port : 1025,
      secure,
      auth: user && pass ? { user, pass } : undefined,
      connectionTimeout: 5000,
      greetingTimeout: 5000,
      socketTimeout: 10000,
    });
    return this.transporter;
  }

  async sendTemplatedEmail(
    input: SendTemplatedEmailInput,
  ): Promise<EmailSendResult> {
    const recipientEmail = input.recipientEmail.trim().toLowerCase();
    const webAppUrl = this.getWebAppUrl();
    const rendered = renderEmailTemplate(input.templateType, {
      fullName: input.fullName,
      actionUrl: input.actionUrl,
      webAppUrl,
    });

    if (input.dedupeKey) {
      const existing = await this.prisma.emailDelivery.findUnique({
        where: { dedupeKey: input.dedupeKey },
        select: { id: true, status: true },
      });
      if (existing && existing.status === EmailDeliveryStatus.SENT) {
        return { deliveryId: existing.id, status: existing.status };
      }
    }

    const delivery = input.dedupeKey
      ? await this.prisma.emailDelivery.upsert({
          where: { dedupeKey: input.dedupeKey },
          create: {
            templateType: input.templateType,
            recipientEmail,
            subject: rendered.subject,
            status: EmailDeliveryStatus.PENDING,
            dedupeKey: input.dedupeKey,
            entityType: input.entityType,
            entityId: input.entityId,
          },
          update: {
            subject: rendered.subject,
            status: EmailDeliveryStatus.PENDING,
            lastError: null,
          },
        })
      : await this.prisma.emailDelivery.create({
          data: {
            templateType: input.templateType,
            recipientEmail,
            subject: rendered.subject,
            status: EmailDeliveryStatus.PENDING,
            entityType: input.entityType,
            entityId: input.entityId,
          },
        });

    const nodeEnv = this.configService.get<string>("NODE_ENV") ?? "development";
    const enabled = this.isMailEnabled();
    const transporter = enabled ? this.getTransporter() : null;

    if (!enabled || !transporter) {
      const isProd = nodeEnv === "production";
      const status = isProd
        ? EmailDeliveryStatus.FAILED
        : EmailDeliveryStatus.SKIPPED;
      const reason = isProd
        ? "Production ortamında SMTP yapılandırması etkin değil."
        : "MAIL_ENABLED=false veya SMTP sunucusu yapılandırılmadı (yerel önizleme modu).";

      await this.prisma.emailDelivery.update({
        where: { id: delivery.id },
        data: { status, lastError: reason },
      });

      this.logger.warn(
        `E-posta gönderimi ${status}: template=${input.templateType}, recipient=${recipientEmail}, deliveryId=${delivery.id}`,
      );
      return { deliveryId: delivery.id, status, errorMessage: reason };
    }

    const from =
      this.configService.get<string>("MAIL_FROM")?.trim() ||
      "YYÜ Teknoloji Topluluğu <noreply@yyuteknoloji.org>";

    let lastError = "Bilinmeyen SMTP hatası";
    for (let attempt = 1; attempt <= 2; attempt++) {
      try {
        const info = await transporter.sendMail({
          from,
          to: recipientEmail,
          subject: rendered.subject,
          html: rendered.html,
          text: rendered.text,
        });

        await this.prisma.emailDelivery.update({
          where: { id: delivery.id },
          data: {
            status: EmailDeliveryStatus.SENT,
            attempts: attempt,
            messageId: info.messageId ?? null,
            lastError: null,
            sentAt: new Date(),
          },
        });

        this.logger.log(
          `E-posta gönderildi: template=${input.templateType}, recipient=${recipientEmail}, deliveryId=${delivery.id}`,
        );
        return { deliveryId: delivery.id, status: EmailDeliveryStatus.SENT };
      } catch (err) {
        lastError = err instanceof Error ? err.message : String(err);
      }
    }

    await this.prisma.emailDelivery.update({
      where: { id: delivery.id },
      data: {
        status: EmailDeliveryStatus.FAILED,
        attempts: 2,
        lastError: lastError.slice(0, 500),
      },
    });

    this.logger.error(
      `E-posta gönderimi başarısız: template=${input.templateType}, recipient=${recipientEmail}, deliveryId=${delivery.id}, error=${lastError}`,
    );
    return {
      deliveryId: delivery.id,
      status: EmailDeliveryStatus.FAILED,
      errorMessage: "E-posta gönderimi başarısız oldu.",
    };
  }
}
