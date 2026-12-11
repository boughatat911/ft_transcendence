import { ConflictException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { LegalForm, OpeningBalance } from './entities/opening-balance.entity.js';
import { capitalAccounts, tradeAccounts } from './chart-of-accounts.js';
import { credit, debit, toDay } from './journal.js';
import type { JournalEntry, JournalLine } from './journal.js';
import { CreateOpeningBalanceDto } from './dto/create-opening-balance.dto.js';
import { Activity } from '../recent-activities/entities/recent-activity.entity.js';

@Injectable()
export class OpeningBalanceService {
  constructor(
    @InjectRepository(OpeningBalance)
    private readonly openingBalancesRepository: Repository<OpeningBalance>,
    @InjectRepository(Activity)
    private readonly activityRepo: Repository<Activity>,
  ) {}

  // Returns the shop's starting balances, or null if not entered yet.
  findOne(organizationId: number) {
    return this.openingBalancesRepository.findOneBy({ organizationId: organizationId });
  }

  // Opening entry (CGNC): D 5161 Cash + D 5141 Bank / C 1117 (sole owner) or 1111 (company).
  async findOpeningEntries(organizationId: number): Promise<JournalEntry[]> {
    const openingBalance = await this.findOne(organizationId);
    if (openingBalance === null) {
      return [];
    }

    const total = openingBalance.cashAmount + openingBalance.bankAmount;
    if (total === 0) {
      return [];
    }

    const lines: JournalLine[] = [];
    if (openingBalance.cashAmount > 0) {
      lines.push(debit(tradeAccounts.cash, openingBalance.cashAmount));
    }
    if (openingBalance.bankAmount > 0) {
      lines.push(debit(tradeAccounts.bank, openingBalance.bankAmount));
    }

    let capitalAccount = capitalAccounts.soleOwner;
    if (openingBalance.legalForm === LegalForm.COMPANY) {
      capitalAccount = capitalAccounts.company;
    }
    lines.push(credit(capitalAccount, Math.round(total * 100) / 100));

    return [
      {
        id: 'opening-balance',
        date: toDay(openingBalance.startDate),
        reference: '',
        label: 'Opening balance',
        lines: lines,
      },
    ];
  }

  // Saved once. Accounting entries must not be rewritten afterwards.
  async create(dto: CreateOpeningBalanceDto, organizationId: number, userId?: number) {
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
    const saved = await this.openingBalancesRepository.save(openingBalance);

    await this.activityRepo.save(
      this.activityRepo.create({
        organization_id: organizationId,
        user_id: userId ?? null,
        type: 'opening_balance_created',
        description: `set opening balances (cash: ${dto.cashAmount}, bank: ${dto.bankAmount})`,
        metadata: {
          openingBalanceId: saved.id,
          legalForm: dto.legalForm,
          startDate: dto.startDate,
          cashAmount: dto.cashAmount,
          bankAmount: dto.bankAmount,
        },
      }),
    );

    return saved;
  }
}
