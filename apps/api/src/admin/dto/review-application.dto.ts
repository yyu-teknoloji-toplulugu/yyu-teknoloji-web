import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { ApplicationStatus } from "@prisma/client";
import { IsEnum, IsOptional, IsString, MaxLength } from "class-validator";

export class ReviewApplicationDto {
  @ApiProperty({ enum: [ApplicationStatus.APPROVED, ApplicationStatus.REJECTED] })
  @IsEnum(ApplicationStatus)
  status: ApplicationStatus;

  @ApiPropertyOptional({ example: "Yazılım komitesi mülakatı için davet edildi." })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  reviewNote?: string;
}
