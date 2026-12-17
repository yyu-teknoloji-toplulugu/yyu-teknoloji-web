import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import {
  IsEmail,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  MinLength,
} from "class-validator";

export class VerifyActivationDto {
  @ApiProperty({ description: "Tek kullanımlık hesap aktivasyon tokenı" })
  @IsString()
  @MinLength(20, { message: "Geçersiz aktivasyon bağlantısı." })
  @MaxLength(200)
  token: string;
}

export class CompleteActivationDto {
  @ApiProperty({ description: "Tek kullanımlık hesap aktivasyon tokenı" })
  @IsString()
  @MinLength(20, { message: "Geçersiz aktivasyon bağlantısı." })
  @MaxLength(200)
  token: string;

  @ApiPropertyOptional({
    description:
      "Yeni hesap için parola (en az 8 karakter, büyük/küçük harf ve rakam)",
  })
  @IsOptional()
  @IsString()
  @MinLength(8, { message: "Parola en az 8 karakter olmalıdır." })
  @MaxLength(128)
  @Matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).+$/, {
    message:
      "Parola en az bir büyük harf, bir küçük harf ve bir rakam içermelidir.",
  })
  password?: string;

  @ApiPropertyOptional({
    description:
      "Aynı e-posta ile mevcut bir hesap varsa hesap sahipliğini doğrulamak için mevcut parola",
  })
  @IsOptional()
  @IsString()
  @MinLength(1)
  @MaxLength(128)
  currentPassword?: string;
}

export class ResendActivationDto {
  @ApiProperty({ example: "uye@yyu.edu.tr" })
  @IsEmail({}, { message: "Geçerli bir e-posta adresi giriniz." })
  @MaxLength(255)
  email: string;
}
