import { BadRequestException, ConflictException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { StockCount } from './entities/stock-count.entity.js';
import { Product } from '../product/entities/product.entity.js';
import { LegalForm, OpeningBalance } from './entities/opening-balance.entity.js';
import { CreateStockCountDto } from './dto/create-stock-count.dto.js';
import { capitalAccounts, stockAccounts } from './chart-of-accounts.js';
import { credit, debit, toDay } from './journal.js';
import type { JournalEntry, JournalLine } from './journal.js';
import { Activity } from '../recent-activities/entities/recent-activity.entity.js';

// Stock is counted, not followed line by line (CGNC "inventaire intermittent"):
// - a count on the start date is the opening stock: D 3111 / C capital
// - a count on 31 Dec closes the year: the old stock is cancelled (D 6114 / C 3111)
//   and the new one recorded (D 3111 / C 6114)
// - a count on any other day is not written in the journal; it is only used
//   for provisional statements during the year.

function isYearEnd(date: string): boolean {
  return date.slice(5) === '12-31';
}

@Injectable()
export class StockCountService {
  constructor(
    @InjectRepository(StockCount)
    private readonly stockCountsRepository: Repository<StockCount>,
    @InjectRepository(OpeningBalance)
    private readonly openingBalancesRepository: Repository<OpeningBalance>,
    @InjectRepository(Product)
    private readonly productsRepository: Repository<Product>,
    @InjectRepository(Activity)
    private readonly activityRepo: Repository<Activity>,
  ) {}

  // Reads the inventory module (read only): units left × purchase price, for every product of the shop.
  // Inventory only knows today's stock, so this value is a suggestion for a count dated today.
  async findInventoryValue(organizationId: number) {
    const products = await this.productsRepository.find({
      where: { inventory: { organization_id: organizationId } },
    });

    let value = 0;
    for (const product of products) {
      value = value + product.stock_quantity * Number(product.purchase_price);
    }

    return {
      date: new Date().toISOString().slice(0, 10),
      productCount: products.length,
      value: Math.round(value * 100) / 100,
    };
  }

  findAll(organizationId: number) {
    return this.stockCountsRepository.find({
      where: { organizationId: organizationId },
      order: { countDate: 'ASC' },
    });
  }

  // Saved once per day, like the starting balances: accounting entries are not rewritten.
  async create(dto: CreateStockCountDto, organizationId: number, userId?: number) {
    const openingBalance = await this.openingBalancesRepository.findOneBy({ organizationId: organizationId });
    if (openingBalance === null) {
      throw new BadRequestException('Set your starting balances first');
    }
    if (dto.countDate < toDay(openingBalance.startDate)) {
      throw new BadRequestException('This date is before your start date');
    }
    const today = new Date().toISOString().slice(0, 10);
    if (dto.countDate > today) {
      throw new BadRequestException('You cannot count stock in the future');
    }

    const existing = await this.stockCountsRepository.findOneBy({
      organizationId: organizationId,
      countDate: dto.countDate,
    });
    if (existing !== null) {
      throw new ConflictException('A stock count already exists for this day');
    }

    const stockCount = this.stockCountsRepository.create({
      organizationId: organizationId,
      countDate: dto.countDate,
      stockValue: dto.stockValue,
    });
    const saved = await this.stockCountsRepository.save(stockCount);

    await this.activityRepo.save(
      this.activityRepo.create({
        organization_id: organizationId,
        user_id: userId ?? null,
        type: 'stock_count_created',
        description: `recorded stock count of ${dto.stockValue} for ${dto.countDate}`,
        metadata: { stockCountId: saved.id, countDate: dto.countDate, stockValue: dto.stockValue },
      }),
    );

    return saved;
  }

  async findStockEntries(organizationId: number): Promise<JournalEntry[]> {
    const openingBalance = await this.openingBalancesRepository.findOneBy({ organizationId: organizationId });
    if (openingBalance === null) {
      return [];
    }
    const startDate = toDay(openingBalance.startDate);
    let capitalAccount = capitalAccounts.soleOwner;
    if (openingBalance.legalForm === LegalForm.COMPANY) {
      capitalAccount = capitalAccounts.company;
    }

    const counts = await this.findAll(organizationId);
    const entries: JournalEntry[] = [];
    let recordedStock = 0;

    for (const count of counts) {
      const date = toDay(count.countDate);

      if (date === startDate) {
        if (count.stockValue > 0) {
          entries.push({
            id: `stock-${count.id}`,
            date: date,
            reference: '',
            label: 'Opening stock',
            lines: [debit(stockAccounts.goodsInStock, count.stockValue), credit(capitalAccount, count.stockValue)],
          });
        }
        recordedStock = count.stockValue;
        continue;
      }

      if (!isYearEnd(date)) {
        continue;
      }

      const lines: JournalLine[] = [];
      if (recordedStock > 0) {
        lines.push(debit(stockAccounts.changeInStock, recordedStock));
        lines.push(credit(stockAccounts.goodsInStock, recordedStock));
      }
      if (count.stockValue > 0) {
        lines.push(debit(stockAccounts.goodsInStock, count.stockValue));
        lines.push(credit(stockAccounts.changeInStock, count.stockValue));
      }
      if (lines.length > 0) {
        entries.push({
          id: `stock-${count.id}`,
          date: date,
          reference: '',
          label: `Stock count ${date.slice(0, 4)}`,
          lines: lines,
        });
      }
      recordedStock = count.stockValue;
    }

    return entries;
  }
}
