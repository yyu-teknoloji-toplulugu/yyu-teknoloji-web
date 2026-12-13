import { Controller, Get, Param } from "@nestjs/common";
import { ApiOperation, ApiTags } from "@nestjs/swagger";
import { CommitteesService } from "./committees.service";

@ApiTags("Committees")
@Controller("committees")
export class CommitteesController {
  constructor(private readonly committeesService: CommitteesService) {}

  @Get()
  @ApiOperation({ summary: "Aktif topluluk komitelerini listele" })
  findAll() {
    return this.committeesService.findAll();
  }

  @Get(":slug")
  @ApiOperation({ summary: "Slug ile komite detayı" })
  findBySlug(@Param("slug") slug: string) {
    return this.committeesService.findBySlug(slug);
  }
}
