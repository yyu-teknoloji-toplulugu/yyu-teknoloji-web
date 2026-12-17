import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { APP_GUARD } from "@nestjs/core";
import { ThrottlerGuard, ThrottlerModule } from "@nestjs/throttler";
import { AdminModule } from "./admin/admin.module";
import { AnnouncementsModule } from "./announcements/announcements.module";
import { ApplicationsModule } from "./applications/applications.module";
import { AuthModule } from "./auth/auth.module";
import { BlogModule } from "./blog/blog.module";
import { CommitteesModule } from "./committees/committees.module";
import { EventsModule } from "./events/events.module";
import { HealthModule } from "./health/health.module";
import { MailModule } from "./mail/mail.module";
import { NotificationsModule } from "./notifications/notifications.module";
import { PrismaModule } from "./prisma/prisma.module";
import { RegistrationsModule } from "./registrations/registrations.module";
import { SponsorsModule } from "./sponsors/sponsors.module";

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: [".env", "../../.env"],
    }),
    ThrottlerModule.forRoot([
      {
        ttl: 60000,
        limit: 120,
      },
    ]),
    PrismaModule,
    MailModule,
    HealthModule,
    AuthModule,
    CommitteesModule,
    EventsModule,
    AnnouncementsModule,
    ApplicationsModule,
    SponsorsModule,
    BlogModule,
    AdminModule,
    RegistrationsModule,
    NotificationsModule,
  ],
  providers: [
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
  ],
})
export class AppModule {}
