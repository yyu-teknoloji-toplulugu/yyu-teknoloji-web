import { Controller, Get } from "@nestjs/common";
import { ApiOkResponse, ApiOperation, ApiTags } from "@nestjs/swagger";
import { HealthService, type HealthStatusResponse } from "./health.service";

@ApiTags("health")
@Controller("health")
export class HealthController {
  constructor(private readonly healthService: HealthService) {}

  @Get()
  @ApiOperation({ summary: "API servis sağlık durumunu döndürür" })
  @ApiOkResponse({ description: "Servis çalışıyor" })
  getHealth(): HealthStatusResponse {
    return this.healthService.getStatus();
  }
}
