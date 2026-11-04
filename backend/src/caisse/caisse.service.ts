import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CaisseSession } from './entities/caisse-session.entity.js';
import { OpenCaisseSessionDto } from './dto/open-caisse-session.dto.js';
import { CloseCaisseSessionDto } from './dto/close-caisse-session.dto.js';

@Injectable()
export class CaisseService {
  private static readonly ORGANIZATION_ID = 1;

	constructor(
		@InjectRepository(CaisseSession)
		private readonly caisseSessionRepository: Repository<CaisseSession>,
		
	){}
  async createCaisseSession(dto: OpenCaisseSessionDto) {
    const activeSession = await this.getActiveCaisseSession();

    if (activeSession) {
      throw new ConflictException('A caisse session is already active');
    }

    const newSession = this.caisseSessionRepository.create({
      organization_id: CaisseService.ORGANIZATION_ID,
      user_id: null,
      opening_balance: dto.opening_balance,
    });

    return this.caisseSessionRepository.save(newSession);
  }

  async getActiveCaisseSession() {
    return this.caisseSessionRepository.findOne({
      where: {
        organization_id: CaisseService.ORGANIZATION_ID,
        is_active: true,
      },
      order: { id: 'DESC' },
    });
  }

  async getCaisseSessionById(id: number) {
    const session = await this.caisseSessionRepository.findOne({
      where: { id },
    });

    if (!session) {
      throw new NotFoundException('Caisse session not found');
    }

    return session;
  }

  async closeCaisseSession(id: number, dto: CloseCaisseSessionDto) {
    const session = await this.getCaisseSessionById(id);

    if (!session.is_active) {
      throw new ConflictException('Caisse session is already closed');
    }

    session.closing_balance = dto.closing_balance;
    session.close_time = new Date();
    session.is_active = false;

    return this.caisseSessionRepository.save(session);
  }

}
