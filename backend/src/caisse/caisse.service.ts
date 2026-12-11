
import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { QueryFailedError, Repository } from 'typeorm';
import { CaisseSession } from './entities/caisse-session.entity.js';
import { OpenCaisseSessionDto } from './dto/open-caisse-session.dto.js';
import { CloseCaisseSessionDto } from './dto/close-caisse-session.dto.js';
import { Activity } from '../recent-activities/entities/recent-activity.entity.js';

@Injectable()
export class CaisseService {
  constructor(
    @InjectRepository(CaisseSession)
    private readonly caisseSessionRepository: Repository<CaisseSession>,
    @InjectRepository(Activity)
    private readonly activityRepo: Repository<Activity>,
  ) { }

  async createCaisseSession(
    dto: OpenCaisseSessionDto,
    organizationId: number,
    userId: number,
  ) {
    const newSession = this.caisseSessionRepository.create({
      organization_id: organizationId,
      user_id: userId,
      opening_balance: dto.opening_balance,
      expected_balance: dto.opening_balance,
    });

    try {
      const savedSession = await this.caisseSessionRepository.save(newSession);

      await this.activityRepo.save(
        this.activityRepo.create({
          organization_id: organizationId,
          user_id: userId,
          type: 'caisse_opened',
          description: `Caisse session opened with ${Number(savedSession.opening_balance).toFixed(2)} MAD`,
          metadata: {
            sessionId: savedSession.id,
            openingBalance: savedSession.opening_balance,
          },
        }),
      );

      return savedSession;
    } catch (error) {
      if (
        error instanceof QueryFailedError &&
        error.driverError.constraint === 'one_open_caisse_per_organization'
      ) {
        throw new ConflictException('A caisse session is already active');
      }

      throw error;
    }
  }
  //   where: {id, organization_id: organizationId,},

  async getActiveCaisseSession(organizationId: number) {
    return this.caisseSessionRepository.findOne({
      where: {
        organization_id: organizationId,
        is_active: true,
      },
      order: { id: 'DESC' },
    });
  }

  async getCaisseSessionById(id: number, organizationId: number) {
    const session = await this.caisseSessionRepository.findOne({
      where: { id, organization_id: organizationId },
    });

    if (!session) {
      throw new NotFoundException('Caisse session not found');
    }

    return session;
  }

  async closeCaisseSession(
    id: number,
    dto: CloseCaisseSessionDto,
    organizationId: number,
    userId: number,
  ) {
    return this.caisseSessionRepository.manager.transaction(async (manager) => {
      const session = await manager.findOne(CaisseSession, {
        where: { id, organization_id: organizationId },
        lock: { mode: 'pessimistic_write' },
      });

      if (!session) throw new NotFoundException('Caisse session not found');

      if (!session.is_active) {
        throw new ConflictException('Caisse session is already closed');
      }

      session.closing_balance = dto.closing_balance;
      session.difference =
        dto.closing_balance - Number(session.expected_balance);
      session.close_time = new Date();
      session.is_active = false;

      const savedSession = await manager.save(session);

      await manager.getRepository(Activity).save(
        manager.getRepository(Activity).create({
          organization_id: organizationId,
          user_id: userId,
          type: 'caisse_closed',
          description: `Caisse session closed with a difference of ${Number(savedSession.difference).toFixed(2)} MAD`,
          metadata: {
            sessionId: savedSession.id,
            openingBalance: savedSession.opening_balance,
            expectedBalance: savedSession.expected_balance,
            closingBalance: savedSession.closing_balance,
            difference: savedSession.difference,
          },
        }),
      );

      return savedSession;
    });
  }
}
