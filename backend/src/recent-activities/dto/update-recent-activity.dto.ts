import { PartialType } from '@nestjs/mapped-types';
import { CreateRecentActivityDto } from './create-recent-activity.dto.js';

export class UpdateRecentActivityDto extends PartialType(CreateRecentActivityDto) {}
