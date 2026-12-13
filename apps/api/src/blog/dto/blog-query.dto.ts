import { ApiPropertyOptional } from "@nestjs/swagger";
import { IsOptional, IsString, MaxLength } from "class-validator";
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
}
