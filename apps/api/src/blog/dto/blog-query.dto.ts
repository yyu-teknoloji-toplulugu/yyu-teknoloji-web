import { ApiPropertyOptional } from "@nestjs/swagger";
import { ContentType } from "@prisma/client";
import { IsEnum, IsOptional, IsString, MaxLength } from "class-validator";
import { PaginationQueryDto } from "../../common/dto/pagination-query.dto";

export class BlogQueryDto extends PaginationQueryDto {
  @ApiPropertyOptional({ description: "Kategori slug filtresi" })
  @IsOptional()
  @IsString()
  @MaxLength(80)
  category?: string;

  @ApiPropertyOptional({ description: "Etiket slug filtresi" })
  @IsOptional()
  @IsString()
  @MaxLength(80)
  tag?: string;

  @ApiPropertyOptional({ enum: ContentType, description: "İçerik türü (BLOG | TECHNICAL_ARTICLE | NEWS)" })
  @IsOptional()
  @IsEnum(ContentType)
  contentType?: ContentType;
}
