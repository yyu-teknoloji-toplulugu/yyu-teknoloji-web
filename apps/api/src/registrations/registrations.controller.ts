import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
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
import { CheckInDto } from "./dto/check-in.dto";
import { RegistrationsService } from "./registrations.service";

@ApiTags("Registrations & QR Check-in")
@Controller()
export class RegistrationsController {
  constructor(private readonly registrationsService: RegistrationsService) {}

  @Post("events/:id/register")
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @Throttle({ default: { limit: 15, ttl: 60000 } })
  @ApiOperation({ summary: "Etkinliğe kayıt ol ve QR bilet kodu üret" })
  registerForEvent(
    @Param("id", ParseUUIDPipe) eventId: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.registrationsService.registerForEvent(eventId, user.id);
  }

  @Get("me/registrations")
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({
    summary: "Üyenin kayıtlı etkinlikleri ve QR biletleri (Web & Mobil ortak)",
  })
  getMyRegistrations(@CurrentUser() user: AuthenticatedUser) {
    return this.registrationsService.getMyRegistrations(user.id);
  }

  @Post("admin/events/:id/check-in")
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.SUPER_ADMIN, Role.BOARD_MEMBER, Role.COMMITTEE_LEAD)
  @ApiBearerAuth()
  @Throttle({ default: { limit: 60, ttl: 60000 } })
  @ApiOperation({
    summary: "Etkinlik kapısında QR bilet doğrulama ve yoklama (Check-in)",
  })
  checkIn(
    @Param("id", ParseUUIDPipe) eventId: string,
    @Body() dto: CheckInDto,
    @CurrentUser() user: AuthenticatedUser,
    @Req() request: Request,
  ) {
    return this.registrationsService.checkInByQr(
      eventId,
      dto.qrToken,
      user.id,
      hashIp(request.ip),
    );
  }
}
