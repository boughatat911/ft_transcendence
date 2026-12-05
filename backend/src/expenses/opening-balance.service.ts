import { ConflictException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { OpeningBalance } from './entities/opening-balance.entity.js';
import { CreateOpeningBalanceDto } from './dto/create-opening-balance.dto.js';

@Injectable()
export class OpeningBalanceService {
  constructor(
    @InjectRepository(OpeningBalance)
    private readonly openingBalancesRepository: Repository<OpeningBalance>,
  ) {}

  // Returns the shop's starting balances, or null if not entered yet.
  findOne(organizationId: number) {
    return this.openingBalancesRepository.findOneBy({ organizationId: organizationId });
  }

  // Saved once. Accounting entries must not be rewritten afterwards.
  async create(dto: CreateOpeningBalanceDto, organizationId: number) {
    const existing = await this.findOne(organizationId);
    if (existing !== null) {
      throw new ConflictException('Starting balances are already set');
    }

    const openingBalance = this.openingBalancesRepository.create({
      organizationId: organizationId,
      legalForm: dto.legalForm,
      startDate: dto.startDate,
      cashAmount: dto.cashAmount,
      bankAmount: dto.bankAmount,
    });
    return this.openingBalancesRepository.save(openingBalance);
  }
}
