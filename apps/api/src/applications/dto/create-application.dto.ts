import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { ApplicationType } from "@prisma/client";
import {
  IsEmail,
  IsEnum,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
  MinLength,
} from "class-validator";

export class CreateApplicationDto {
  @ApiProperty({ enum: ApplicationType, default: ApplicationType.COMMITTEE })
  @IsEnum(ApplicationType)
  type: ApplicationType;

  @ApiProperty({ example: "Zeynep Demir" })
  @IsString()
  @MinLength(2)
  @MaxLength(80)
  fullName: string;

  @ApiProperty({ example: "zeynep@yyu.edu.tr" })
  @IsEmail({}, { message: "Geçerli bir e-posta adresi giriniz." })
  email: string;

  @ApiPropertyOptional({ example: "05551112233" })
  @IsOptional()
  @IsString()
  @MaxLength(20)
  phone?: string;

  @ApiPropertyOptional({ example: "240101010" })
  @IsOptional()
  @IsString()
  @MaxLength(30)
  studentNumber?: string;

  @ApiProperty({ example: "Bilgisayar Mühendisliği" })
  @IsString()
  @MinLength(2)
  @MaxLength(100)
  department: string;

  @ApiProperty({ example: "1. Sınıf" })
  @IsString()
  @MinLength(1)
  @MaxLength(30)
  grade: string;

  @ApiProperty({ example: "Yazılım komitesinde aktif rol almak istiyorum." })
  @IsString()
  @MinLength(10, { message: "Motivasyon metni en az 10 karakter olmalıdır." })
  @MaxLength(2000)
  motivation: string;

  @ApiPropertyOptional({ description: "Komite başvurusu ise komite ID" })
  @IsOptional()
  @IsUUID()
  committeeId?: string;
}
