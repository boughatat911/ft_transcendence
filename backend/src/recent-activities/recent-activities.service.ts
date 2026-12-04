import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Activity } from './entities/recent-activity.entity.js';
import { User } from '../users/user.Entity.js'; // Adjust path if needed

@Injectable()
export class RecentActivitiesService {
  constructor(
    @InjectRepository(Activity)
    private readonly activityRepository: Repository<Activity>,

    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) { }

  async create(data: {
    organization_id: number;
    user_id?: number | null;
    type: string;
    description: string;
    metadata?: Record<string, unknown> | null;
  }) {
    const activity = this.activityRepository.create(data);
    return this.activityRepository.save(activity);
  }

  async findRecent(userId: number) {
    const user = await this.userRepository.findOne({
      where: { id: userId },
      select: { 'id': true, 'organization_id': true, },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (!user.organization_id) {
      return [];
    }

    return this.activityRepository.find({
      where: {
        organization_id: user.organization_id,
      },
      relations: {
        user: true,
      },
      select: {
        id: true,
        organization_id: true,
        user_id: true,
        type: true,
        description: true,
        metadata: true,
        created_at: true,
        user: {
          id: true,
          FullName: true,
        },
      },
      order: {
        created_at: 'DESC',
      },
      take: 10,
    });

  }
}