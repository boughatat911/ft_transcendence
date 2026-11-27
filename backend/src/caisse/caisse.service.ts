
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

@Injectable()
export class CaisseService {
  constructor(
    @InjectRepository(CaisseSession)
    private readonly caisseSessionRepository: Repository<CaisseSession>,
  ) {}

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
      return await this.caisseSessionRepository.save(newSession);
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

      return manager.save(session);
    });
  }
}
