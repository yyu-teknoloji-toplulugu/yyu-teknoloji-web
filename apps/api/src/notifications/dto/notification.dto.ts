import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { NotificationType } from "@prisma/client";
import { Transform } from "class-transformer";
import {
  IsBoolean,
  IsEnum,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
  MinLength,
} from "class-validator";
import { PaginationQueryDto } from "../../common/dto/pagination-query.dto";

export class NotificationsQueryDto extends PaginationQueryDto {
  @ApiPropertyOptional({ description: "Yalnızca okunmamış bildirimleri getir" })
  @IsOptional()
  @Transform(({ value }) => value === "true" || value === true)
  @IsBoolean()
  unreadOnly?: boolean;
}

export class BroadcastNotificationDto {
  @ApiProperty({ example: "Yeni Hackathon Başvuruları Açıldı!" })
  @IsString()
  @MinLength(3)
  @MaxLength(120)
  title: string;

  @ApiProperty({ example: "Van YYÜ Yapay Zeka Hackathonu için kayıtlar başladı. Detaylar uygulamada!" })
  @IsString()
  @MinLength(5)
  @MaxLength(500)
  body: string;

  @ApiProperty({ enum: NotificationType, example: NotificationType.EVENT })
  @IsEnum(NotificationType)
  type: NotificationType;

  @ApiPropertyOptional({ description: "İlgili etkinlik, blog/haber veya başvuru UUID" })
  @IsOptional()
  @IsUUID()
  targetId?: string;
}
