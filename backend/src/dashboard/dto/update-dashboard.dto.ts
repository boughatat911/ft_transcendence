import { PartialType } from '@nestjs/mapped-types';
import { DashboardQueryDto } from './create-dashboard.dto.js';

export class UpdateDashboardDto extends PartialType(DashboardQueryDto) { }
