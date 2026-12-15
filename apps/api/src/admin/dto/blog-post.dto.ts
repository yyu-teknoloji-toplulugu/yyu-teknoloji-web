import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { BlogPostStatus, ContentType } from "@prisma/client";
import {
  ArrayMaxSize,
  IsArray,
  IsEnum,
  IsOptional,
  IsString,
  IsUrl,
  IsUUID,
  MaxLength,
  MinLength,
} from "class-validator";

export class CreateBlogPostDto {
  @ApiProperty({ example: "Next.js 15 App Router ile SEO Dostu Mimari" })
  @IsString()
  @MinLength(5)
  @MaxLength(160)
  title: string;

  @ApiProperty({ example: "Modern web uygulamalarında SSR ve metadata yönetimi." })
  @IsString()
  @MinLength(10)
  @MaxLength(400)
  excerpt: string;

  @ApiProperty({ description: "Markdown içerik" })
  @IsString()
  @MinLength(20)
  contentMd: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUrl({ protocols: ["http", "https"], require_protocol: true })
  coverImageUrl?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  categoryId?: string;

  @ApiPropertyOptional({ type: [String] })
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(10)
  @IsUUID("4", { each: true })
  tagIds?: string[];

  @ApiPropertyOptional({ enum: BlogPostStatus, default: BlogPostStatus.DRAFT })
  @IsOptional()
  @IsEnum(BlogPostStatus)
  status?: BlogPostStatus;

  @ApiPropertyOptional({ enum: ContentType, default: ContentType.BLOG })
  @IsOptional()
  @IsEnum(ContentType)
  contentType?: ContentType;
}

export class UpdateBlogPostDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MinLength(5)
  @MaxLength(160)
  title?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MinLength(10)
  @MaxLength(400)
  excerpt?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MinLength(20)
  contentMd?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUrl({ protocols: ["http", "https"], require_protocol: true })
  coverImageUrl?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  categoryId?: string;

  @ApiPropertyOptional({ enum: BlogPostStatus })
  @IsOptional()
  @IsEnum(BlogPostStatus)
  status?: BlogPostStatus;

  @ApiPropertyOptional({ enum: ContentType })
  @IsOptional()
  @IsEnum(ContentType)
  contentType?: ContentType;
}
