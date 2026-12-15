import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import {
  IsEmail,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from "class-validator";

export class RegisterDto {
  @ApiProperty({ example: "Ahmet Yılmaz" })
  @IsString()
  @MinLength(2)
  @MaxLength(80)
  fullName: string;

  @ApiProperty({ example: "ahmet@yyu.edu.tr" })
  @IsEmail({}, { message: "Geçerli bir e-posta adresi giriniz." })
  email: string;

  @ApiProperty({ minLength: 8 })
  @IsString()
  @MinLength(8, { message: "Parola en az 8 karakter olmalıdır." })
  @MaxLength(72)
  password: string;

  @ApiPropertyOptional({ example: "Bilgisayar Mühendisliği" })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  department?: string;

  @ApiPropertyOptional({ example: "240101001" })
  @IsOptional()
  @IsString()
  @MaxLength(30)
  studentNumber?: string;
}
