import { Controller, Get, Param, Query } from "@nestjs/common";
import { ApiOperation, ApiTags } from "@nestjs/swagger";
import { EventsQueryDto } from "./dto/events-query.dto";
import { EventsService } from "./events.service";

@ApiTags("Events")
@Controller("events")
export class EventsController {
  constructor(private readonly eventsService: EventsService) {}

  @Get()
  @ApiOperation({ summary: "Etkinlikleri listele ve filtrele" })
  findAll(@Query() query: EventsQueryDto) {
    return this.eventsService.findAll(query);
  }

  @Get(":slug")
  @ApiOperation({ summary: "Slug ile etkinlik detayı" })
  findBySlug(@Param("slug") slug: string) {
    return this.eventsService.findBySlug(slug);
  }
}
