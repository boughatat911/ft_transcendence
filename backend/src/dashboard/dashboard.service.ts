import { Injectable } from '@nestjs/common';
import { DashboardQueryDto } from './dto/create-dashboard.dto.js';
import { UpdateDashboardDto } from './dto/update-dashboard.dto.js';

@Injectable()
export class DashboardService {
  handlePeriods(value: string) {
    switch (value) {
      case "week":
        return ({
          period: "week"
        });
      case "month":
        return ({
          period: "month"
        });
      case "3-months":
        return ({
          period: "3-months"
        });
      case "year":
        return ({
          period: "year"
        });
    }
  }
}
