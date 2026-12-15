import { ApiProperty } from "@nestjs/swagger";
import { IsString, MaxLength, MinLength } from "class-validator";

export class CheckInDto {
  @ApiProperty({
    description:
      "QR bilet kodu (ham token veya YYU-EVT:<eventId>:<qrToken> formatı)",
    example: "YYU-EVT:uuid:48-char-hex-token",
  })
  @IsString()
  @MinLength(16, { message: "Geçersiz QR bilet formatı." })
  @MaxLength(200)
  qrToken: string;
}
