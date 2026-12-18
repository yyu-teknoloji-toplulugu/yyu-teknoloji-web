import { ApiProperty } from "@nestjs/swagger";
import {
  IsEmail,
  IsString,
  Matches,
  MaxLength,
  MinLength,
} from "class-validator";

export class ForgotPasswordDto {
  @ApiProperty({ example: "uye@yyu.edu.tr" })
  @IsEmail({}, { message: "Geçerli bir e-posta adresi giriniz." })
  @MaxLength(255)
  email: string;
}

export class ResetPasswordDto {
  @ApiProperty({ description: "Tek kullanımlık parola sıfırlama tokenı" })
  @IsString()
  @MinLength(20, { message: "Geçersiz sıfırlama bağlantısı." })
  @MaxLength(200)
  token: string;

  @ApiProperty({
    description:
      "Yeni parola (en az 8 karakter, büyük/küçük harf ve rakam içermelidir)",
  })
  @IsString()
  @MinLength(8, { message: "Parola en az 8 karakter olmalıdır." })
  @MaxLength(128)
  @Matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).+$/, {
    message:
      "Parola en az bir büyük harf, bir küçük harf ve bir rakam içermelidir.",
  })
  newPassword: string;
}
