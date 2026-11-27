import { UseGuards } from '@nestjs/common';
import { AuthGuard } from '../users/Guards/auth.guards.js';
import { CurrentUser } from '../users/Decorator/current-user.decorator.js';
import { UsersService } from '../users/users.service.js';
import type { JWTpayloadtypes } from '../utils/types.js';
import { UsersModule } from '../users/users.module.js';
import {
  BadRequestException,
  Body,
  ConflictException,
  Controller,
  Get,
  Injectable,
  Module,
  Post,
} from '@nestjs/common';
import { InjectRepository, TypeOrmModule } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Expense } from './expense.entity.js';
import { CreateExpenseDto } from './create-expense.dto.js';

@Injectable()
export class ExpensesService {
  constructor(
    @InjectRepository(Expense) private readonly expenses: Repository<Expense>,
  ) {}

  async findAll(organizationId: number) {
    const rows = await this.expenses.find({
      where: { organization_id: organizationId },
      order: { created_at: 'DESC', id: 'DESC' },
    });
    return rows.map((row) => row.data);
  }

  async create(dto: CreateExpenseDto, organizationId: number) {
    const cents = (amount: number) => Math.round(amount * 100);
    const amountHT = cents(dto.amountHT);
    const vat = Math.round((amountHT * dto.vatRate) / 100);
    const total = amountHT + vat;
    const cost = dto.vatDeductible ? amountHT : total;
    if (
      cents(dto.vatAmount) !== vat ||
      cents(dto.amountTTC) !== total ||
      cents(dto.costAmount) !== cost
    ) {
      throw new BadRequestException(
        'Expense totals do not match the amount and VAT rate',
      );
    }
    if (dto.isEquipment && dto.usefulLifeYears < 1)
      throw new BadRequestException('Equipment requires a useful life');
    const percentage = dto.allocations.reduce(
      (sum, allocation) => sum + allocation.percentage,
      0,
    );
    const uniqueCenters = new Set(
      dto.allocations.map((allocation) => allocation.costCenterId),
    );
    if (
      uniqueCenters.size !== dto.allocations.length ||
      (dto.chargeType === 'excluded'
        ? dto.allocations.length !== 0
        : Math.round(percentage * 100) !== 10000) ||
      (dto.chargeType === 'direct' && dto.allocations.length !== 1)
    ) {
      throw new BadRequestException('Invalid cost allocation');
    }
    for (const allocation of dto.allocations) {
      if (
        cents(allocation.amount) !==
        Math.round((cost * allocation.percentage) / 100)
      ) {
        throw new BadRequestException(
          'Allocation amount does not match its percentage',
        );
      }
    }
    const data = JSON.parse(JSON.stringify(dto)) as Record<string, unknown>;
    // A retry with the same ID inserts once. Changed payloads require a new ID.
    await this.expenses
      .createQueryBuilder()
      .insert()
      .values({
        organization_id: organizationId,
        id: dto.id,
        data: () => 'CAST(:data AS jsonb)',
      })
      .setParameter('data', JSON.stringify(data))
      .orIgnore()
      .execute();
    const saved = await this.expenses.findOneByOrFail({
      organization_id: organizationId,
      id: dto.id,
    });
    const same = await this.expenses
      .createQueryBuilder('expense')
      .where('expense.organization_id = :org AND expense.id = :id', {
        org: organizationId,
        id: dto.id,
      })
      .andWhere('expense.data = CAST(:data AS jsonb)', {
        data: JSON.stringify(data),
      })
      .getExists();
    if (!same)
      throw new ConflictException(
        'Expense ID was already used with different details',
      );
    return saved.data;
  }
}

@UseGuards(AuthGuard)
@Controller('expenses')
export class ExpensesController {
  constructor(
    private readonly service: ExpensesService,
    private readonly usersService: UsersService,
  ) {}
  @Get()
  async findAll(@CurrentUser() payload: JWTpayloadtypes) {
    const organizationId = await this.usersService.getOrganizationId(
      payload.id,
    );
    return this.service.findAll(organizationId);
  }
  @Post()
  async create(
    @Body() dto: CreateExpenseDto,
    @CurrentUser() payload: JWTpayloadtypes,
  ) {
    const organizationId = await this.usersService.getOrganizationId(
      payload.id,
    );
    return this.service.create(dto, organizationId);
  }
}

@Module({
  imports: [UsersModule, TypeOrmModule.forFeature([Expense])],
  controllers: [ExpensesController],
  providers: [ExpensesService],
})
export class ExpensesModule {}
