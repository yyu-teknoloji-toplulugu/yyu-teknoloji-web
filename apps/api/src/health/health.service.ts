import { Injectable } from "@nestjs/common";

export interface HealthStatusResponse {
  status: "ok";
  service: string;
  timestamp: string;
}

@Injectable()
export class HealthService {
  getStatus(): HealthStatusResponse {
    return {
      status: "ok",
      service: "yyu-teknoloji-api",
      timestamp: new Date().toISOString(),
    };
  }
}
