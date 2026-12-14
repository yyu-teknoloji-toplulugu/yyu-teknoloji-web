import { ApiProperty } from "@nestjs/swagger";
import { IsEmail, IsString, MinLength } from "class-validator";

export class LoginDto {
  @ApiProperty({ example: "uye@yyu.edu.tr" })
  @IsEmail({}, { message: "Geçerli bir e-posta adresi giriniz." })
  email: string;

  @ApiProperty({ minLength: 8 })
  @IsString()
  @MinLength(8, { message: "Parola en az 8 karakter olmalıdır." })
  password: string;
}
