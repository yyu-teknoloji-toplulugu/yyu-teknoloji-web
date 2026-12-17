import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { MembershipStatus } from "@prisma/client";
import { IsEnum, IsOptional, IsString, MaxLength } from "class-validator";
import { PaginationQueryDto } from "../../common/dto/pagination-query.dto";

export class ListMembersQueryDto extends PaginationQueryDto {
  @ApiPropertyOptional({ description: "Ad soyad veya e-posta arama" })
  @IsOptional()
  @IsString()
  @MaxLength(120)
  q?: string;

  @ApiPropertyOptional({ enum: MembershipStatus })
  @IsOptional()
  @IsEnum(MembershipStatus)
  status?: MembershipStatus;
}

export class UpdateMembershipStatusDto {
  @ApiProperty({
    enum: [
      MembershipStatus.ACTIVE,
      MembershipStatus.SUSPENDED,
      MembershipStatus.REVOKED,
    ],
  })
  @IsEnum(MembershipStatus)
  status: MembershipStatus;

  @ApiPropertyOptional({ maxLength: 400 })
  @IsOptional()
  @IsString()
  @MaxLength(400)
  reason?: string;
}
