import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { DevicePlatform } from "@prisma/client";
import { IsEnum, IsNotEmpty, IsOptional, IsString, MaxLength, MinLength } from "class-validator";

export class RegisterDeviceTokenDto {
  @ApiProperty({ description: "Firebase Cloud Messaging (FCM) cihaz token'ı" })
  @IsString()
  @IsNotEmpty()
  @MinLength(10)
  @MaxLength(512)
  token: string;

  @ApiProperty({ enum: DevicePlatform, example: DevicePlatform.ANDROID })
  @IsEnum(DevicePlatform)
  platform: DevicePlatform;
}

export class DeactivateDeviceTokenDto {
  @ApiPropertyOptional({
    description: "Pasifleştirilecek FCM token (boş bırakılırsa kullanıcının tüm cihazları pasifleştirilir)",
  })
  @IsOptional()
  @IsString()
  @MinLength(10)
  @MaxLength(512)
  token?: string;
}
