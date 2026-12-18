import {
  Body,
  Controller,
  Get,
  Header,
  Post,
  Req,
  UseGuards,
} from "@nestjs/common";
import { ApiBearerAuth, ApiOperation, ApiTags } from "@nestjs/swagger";
import { Throttle } from "@nestjs/throttler";
import type { Request } from "express";
import {
  AuthenticatedUser,
  CurrentUser,
} from "../common/decorators/current-user.decorator";
import { JwtAuthGuard } from "../common/guards/jwt-auth.guard";
import { hashIp } from "../common/utils/slug.util";
import { AuthService } from "./auth.service";
import {
  CompleteActivationDto,
  ResendActivationDto,
  VerifyActivationDto,
} from "./dto/activation.dto";
import { LoginDto } from "./dto/login.dto";
import {
  ForgotPasswordDto,
  ResetPasswordDto,
} from "./dto/password-reset.dto";
import { RefreshTokenDto } from "./dto/refresh-token.dto";
import { RegisterDto } from "./dto/register.dto";

@ApiTags("Auth")
@Controller("auth")
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post("register")
  @Throttle({ default: { limit: 10, ttl: 60000 } })
  @ApiOperation({ summary: "Yeni topluluk üyesi kaydı" })
  register(@Body() dto: RegisterDto) {
    return this.authService.register(dto);
  }

  @Post("login")
  @Throttle({ default: { limit: 10, ttl: 60000 } })
  @ApiOperation({ summary: "E-posta ve parola ile giriş" })
  login(@Body() dto: LoginDto) {
    return this.authService.login(dto);
  }

  @Post("refresh")
  @Throttle({ default: { limit: 20, ttl: 60000 } })
  @ApiOperation({ summary: "Refresh token ile yeni oturum anahtarı al" })
  refresh(@Body() dto: RefreshTokenDto) {
    return this.authService.refresh(dto.refreshToken);
  }

  @Post("logout")
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: "Çıkış yap ve refresh token'ı iptal et" })
  logout(@CurrentUser() user: AuthenticatedUser) {
    return this.authService.logout(user.id);
  }

  @Get("me")
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: "Oturum açmış kullanıcı profili" })
  me(@CurrentUser() user: AuthenticatedUser) {
    return this.authService.getMe(user.id);
  }

  @Post("activation/verify")
  @Header("Cache-Control", "no-store")
  @Throttle({ default: { limit: 15, ttl: 60000 } })
  @ApiOperation({ summary: "Hesap aktivasyon bağlantısını doğrula" })
  verifyActivation(@Body() dto: VerifyActivationDto) {
    return this.authService.verifyActivation(dto.token);
  }

  @Post("activation/complete")
  @Header("Cache-Control", "no-store")
  @Throttle({ default: { limit: 10, ttl: 60000 } })
  @ApiOperation({
    summary: "Parola belirleyerek veya mevcut hesabı bağlayarak üyeliği etkinleştir",
  })
  completeActivation(
    @Body() dto: CompleteActivationDto,
    @Req() request: Request,
  ) {
    return this.authService.completeActivation(dto, hashIp(request.ip));
  }

  @Post("activation/resend")
  @Header("Cache-Control", "no-store")
  @Throttle({ default: { limit: 5, ttl: 60000 } })
  @ApiOperation({ summary: "Aktivasyon bağlantısını yeniden gönder" })
  resendActivation(@Body() dto: ResendActivationDto) {
    return this.authService.resendActivation(dto.email);
  }

  @Post("forgot-password")
  @Header("Cache-Control", "no-store")
  @Throttle({ default: { limit: 5, ttl: 60000 } })
  @ApiOperation({ summary: "Parola sıfırlama bağlantısı talep et" })
  forgotPassword(@Body() dto: ForgotPasswordDto, @Req() request: Request) {
    return this.authService.forgotPassword(dto.email, hashIp(request.ip));
  }

  @Post("reset-password")
  @Header("Cache-Control", "no-store")
  @Throttle({ default: { limit: 10, ttl: 60000 } })
  @ApiOperation({ summary: "Tek kullanımlık token ile parolayı sıfırla" })
  resetPassword(@Body() dto: ResetPasswordDto, @Req() request: Request) {
    return this.authService.resetPassword(dto, hashIp(request.ip));
  }
}
