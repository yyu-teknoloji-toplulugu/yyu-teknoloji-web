import { Controller, Get, Query } from "@nestjs/common";
import { ApiOperation, ApiTags } from "@nestjs/swagger";
import { PaginationQueryDto } from "../common/dto/pagination-query.dto";
import { AnnouncementsService } from "./announcements.service";

@ApiTags("Announcements")
@Controller("announcements")
export class AnnouncementsController {
  constructor(private readonly announcementsService: AnnouncementsService) {}

  @Get()
  @ApiOperation({ summary: "Topluluk duyurularını listele" })
  findAll(@Query() query: PaginationQueryDto) {
    return this.announcementsService.findAll(query);
  }
}
