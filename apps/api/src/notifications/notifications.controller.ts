import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  Req,
  UseGuards,
} from "@nestjs/common";
import { ApiBearerAuth, ApiOperation, ApiTags } from "@nestjs/swagger";
import { Throttle } from "@nestjs/throttler";
import { Role } from "@prisma/client";
import type { Request } from "express";
import {
  AuthenticatedUser,
  CurrentUser,
} from "../common/decorators/current-user.decorator";
import { Roles } from "../common/decorators/roles.decorator";
import { JwtAuthGuard } from "../common/guards/jwt-auth.guard";
import { RolesGuard } from "../common/guards/roles.guard";
import { hashIp } from "../common/utils/slug.util";
import { DeactivateDeviceTokenDto, RegisterDeviceTokenDto } from "./dto/device-token.dto";
import { BroadcastNotificationDto, NotificationsQueryDto } from "./dto/notification.dto";
import { NotificationsService } from "./notifications.service";

@ApiTags("Notifications & FCM")
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller()
export class NotificationsController {
  constructor(private readonly notificationsService: NotificationsService) {}

  @Post("me/device-tokens")
  @Throttle({ default: { limit: 20, ttl: 60000 } })
  @ApiOperation({ summary: "Mobil cihaz FCM push token'ını kaydet veya güncelle" })
  registerDeviceToken(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: RegisterDeviceTokenDto,
  ) {
    return this.notificationsService.registerDeviceToken(user.id, dto);
  }

  @Delete("me/device-tokens")
  @ApiOperation({ summary: "Çıkışta cihaz FCM push token'ını pasifleştir" })
  deactivateDeviceToken(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: DeactivateDeviceTokenDto,
  ) {
    return this.notificationsService.deactivateDeviceToken(user.id, dto);
  }

  @Get("me/notifications")
  @ApiOperation({ summary: "Üyenin uygulama içi bildirimlerini listele" })
  getMyNotifications(
    @CurrentUser() user: AuthenticatedUser,
    @Query() query: NotificationsQueryDto,
  ) {
    return this.notificationsService.getMyNotifications(user.id, query);
  }

  @Patch("me/notifications/read-all")
  @ApiOperation({ summary: "Üyenin tüm bildirimlerini okundu olarak işaretle" })
  markAllAsRead(@CurrentUser() user: AuthenticatedUser) {
    return this.notificationsService.markAllAsRead(user.id);
  }

  @Patch("me/notifications/:id/read")
  @ApiOperation({ summary: "Tek bir bildirimi okundu olarak işaretle" })
  markAsRead(
    @CurrentUser() user: AuthenticatedUser,
    @Param("id", ParseUUIDPipe) notificationId: string,
  ) {
    return this.notificationsService.markAsRead(user.id, notificationId);
  }

  @Get("admin/notifications/campaigns")
  @UseGuards(RolesGuard)
  @Roles(Role.SUPER_ADMIN, Role.BOARD_MEMBER)
  @ApiOperation({ summary: "Tek Admin Paneli push bildirim kampanyalarını listele" })
  listCampaigns(@Query() query: NotificationsQueryDto) {
    return this.notificationsService.listCampaigns(query);
  }

  @Post("admin/notifications/broadcast")
  @UseGuards(RolesGuard)
  @Roles(Role.SUPER_ADMIN, Role.BOARD_MEMBER)
  @Throttle({ default: { limit: 10, ttl: 60000 } })
  @ApiOperation({
    summary: "Tek Admin Panelinden tüm üyelere uygulama içi ve FCM push bildirimi gönder",
  })
  broadcast(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: BroadcastNotificationDto,
    @Req() request: Request,
  ) {
    return this.notificationsService.broadcastCampaign(
      user.id,
      dto,
      hashIp(request.ip),
    );
  }
}
