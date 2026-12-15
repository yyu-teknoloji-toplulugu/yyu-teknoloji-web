import { Controller, Get } from "@nestjs/common";
import { ApiOperation, ApiTags } from "@nestjs/swagger";
import { SponsorsService } from "./sponsors.service";

@ApiTags("Sponsors")
@Controller("sponsors")
export class SponsorsController {
  constructor(private readonly sponsorsService: SponsorsService) {}

  @Get()
  @ApiOperation({ summary: "Aktif sponsor ve paydaşları listele" })
  findAll() {
    return this.sponsorsService.findAll();
  }
}
