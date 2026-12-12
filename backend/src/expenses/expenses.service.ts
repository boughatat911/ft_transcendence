import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Between, QueryFailedError, Repository } from 'typeorm';
import type { FindOptionsWhere } from 'typeorm';
import { Expense } from './entities/expense.entity.js';
import { ExpenseCategory } from './entities/expense-category.entity.js';
import { CostCenter } from './entities/cost-center.entity.js';
import { Supplier } from '../inventory/entities/supplier.entity.js';
import { CreateExpenseDto } from './dto/create-expense.dto.js';
import { CreateCategoryDto } from './dto/create-category.dto.js';
import { CreateCostCenterDto } from './dto/create-cost-center.dto.js';
import { PayExpenseDto } from './dto/pay-expense.dto.js';
import { ListExpensesQueryDto } from './dto/list-expenses-query.dto.js';
import { ChargeType, CostBehavior, PaymentStatus } from './expense.enums.js';
import { defaultCategories } from './default-categories.js';
import { equipmentAccounts, expenseAccounts } from './chart-of-accounts.js';
import { defaultCostCenterNames } from './default-cost-centers.js';
import { Activity } from '../recent-activities/entities/recent-activity.entity.js';

type PostgresError = {
  code: string;
};

const UNIQUE_VIOLATION = '23505';
const EXPENSES_PAGE_SIZE = 20;

type AllocationToSave = {
  costCenterId: number;
  costCenterName: string;
  percentage: number;
  amount: number;
};

@Injectable()
export class ExpensesService {
  constructor(
    @InjectRepository(Expense)
    private readonly expensesRepository: Repository<Expense>,
    @InjectRepository(ExpenseCategory)
    private readonly categoriesRepository: Repository<ExpenseCategory>,
    @InjectRepository(CostCenter)
    private readonly costCentersRepository: Repository<CostCenter>,
    @InjectRepository(Supplier)
    private readonly suppliersRepository: Repository<Supplier>,
    @InjectRepository(Activity)
    private readonly activityRepo: Repository<Activity>,
  ) {}

  async findCategories(organizationId: number) {
    const count = await this.categoriesRepository.count({
      where: { organizationId: organizationId },
    });

    if (count === 0) {
      const rows = defaultCategories.map((category) => ({
        ...category,
        organizationId: organizationId,
      }));
      await this.categoriesRepository.createQueryBuilder().insert().values(rows).orIgnore().execute();
    }

    return this.categoriesRepository.find({
      where: { organizationId: organizationId },
      order: { id: 'ASC' },
    });
  }

  async createCategory(dto: CreateCategoryDto, organizationId: number, userId?: number) {
    const isInChart = expenseAccounts.some((account) => account.code === dto.accountCode);
    if (!isInChart) {
      throw new BadRequestException('This account is not an expense account of the chart of accounts');
    }

    const name = dto.name.trim();
    const nameTaken = await this.categoriesRepository
      .createQueryBuilder('category')
      .where('category.organizationId = :organizationId', { organizationId: organizationId })
      .andWhere('LOWER(category.name) = LOWER(:name)', { name: name })
      .getExists();
    if (nameTaken) {
      throw new ConflictException('This category already exists');
    }

    const category = this.categoriesRepository.create({
      organizationId: organizationId,
      name: name,
      accountCode: dto.accountCode,
      defaultVatRate: dto.defaultVatRate,
      defaultBehavior: dto.defaultBehavior,
    });

    try {
      const saved = await this.categoriesRepository.save(category);
      await this.activityRepo.save(
        this.activityRepo.create({
          organization_id: organizationId,
          user_id: userId ?? null,
          type: 'expense_category_created',
          description: `created expense category "${saved.name}"`,
          metadata: { categoryId: saved.id, accountCode: saved.accountCode },
        }),
      );
      return saved;
    } catch (error) {
      if (this.isDuplicate(error)) {
        throw new ConflictException('This category already exists');
      }
      throw error;
    }
  }

  async findCostCenters(organizationId: number) {
    const count = await this.costCentersRepository.count({
      where: { organizationId: organizationId },
    });

    if (count === 0) {
      const rows = defaultCostCenterNames.map((name) => ({
        organizationId: organizationId,
        name: name,
      }));
      await this.costCentersRepository
        .createQueryBuilder()
        .insert()
        .values(rows)
        .orIgnore()
        .execute();
    }

    return this.costCentersRepository.find({
      where: { organizationId: organizationId },
      order: { id: 'ASC' },
    });
  }

  async createCostCenter(dto: CreateCostCenterDto, organizationId: number, userId?: number) {
    const name = dto.name.trim();
    const nameTaken = await this.costCentersRepository
      .createQueryBuilder('center')
      .where('center.organizationId = :organizationId', { organizationId: organizationId })
      .andWhere('LOWER(center.name) = LOWER(:name)', { name: name })
      .getExists();
    if (nameTaken) {
      throw new ConflictException('This activity already exists');
    }

    const costCenter = this.costCentersRepository.create({
      organizationId: organizationId,
      name: name,
    });

    try {
      const saved = await this.costCentersRepository.save(costCenter);
      await this.activityRepo.save(
        this.activityRepo.create({
          organization_id: organizationId,
          user_id: userId ?? null,
          type: 'expense_cost_center_created',
          description: `created cost center "${saved.name}"`,
          metadata: { costCenterId: saved.id },
        }),
      );
      return saved;
    } catch (error) {
      if (this.isDuplicate(error)) {
        throw new ConflictException('This activity already exists');
      }
      throw error;
    }
  }

  private assertOpenMonth(date: string): void {
    const currentMonth = new Date().toISOString().slice(0, 7);
    if (date.slice(0, 7) !== currentMonth) {
      throw new ConflictException('This expense belongs to a closed month');
    }
  }

  findSuppliers(organizationId: number) {
    return this.suppliersRepository.find({
      select: { id: true, name: true },
      where: { organization_id: organizationId },
      order: { name: 'ASC' },
    });
  }

  private isDuplicate(error: unknown): boolean {
    return (
      error instanceof QueryFailedError &&
      (error.driverError as PostgresError).code === UNIQUE_VIOLATION
    );
  }

  findAll(organizationId: number, query: ListExpensesQueryDto) {
    const where: FindOptionsWhere<Expense> = { organizationId: organizationId };

    if (query.month) {
      const year = Number(query.month.slice(0, 4));
      const month = Number(query.month.slice(5, 7));
      const lastDay = new Date(Date.UTC(year, month, 0)).getUTCDate();
      where.date = Between(`${query.month}-01`, `${query.month}-${String(lastDay).padStart(2, '0')}`);
    }

    if (query.status === 'unpaid') {
      where.paymentStatus = PaymentStatus.UNPAID;
    }

    let take: number | undefined = undefined;
    let skip: number | undefined = undefined;
    if (query.page) {
      take = EXPENSES_PAGE_SIZE;
      skip = (query.page - 1) * EXPENSES_PAGE_SIZE;
    }

    return this.expensesRepository.find({
      where: where,
      relations: { allocations: true },
      order: { date: 'DESC', id: 'DESC' },
      take: take,
      skip: skip,
    });
  }

  async remove(id: number, organizationId: number, userId?: number) {
    const expense = await this.expensesRepository.findOneBy({
      id: id,
      organizationId: organizationId,
    });
    if (expense === null) {
      throw new NotFoundException('This expense does not exist');
    }
    this.assertOpenMonth(expense.date);

    const expenseDescription = expense.categoryName || 'expense';
    const expenseAmount = expense.amountTTC;
    await this.expensesRepository.remove(expense);

    await this.activityRepo.save(
      this.activityRepo.create({
        organization_id: organizationId,
        user_id: userId ?? null,
        type: 'expense_deleted',
        description: `deleted expense "${expenseDescription}" (${expenseAmount})`,
        metadata: { expenseId: id, category: expenseDescription, amount: expenseAmount },
      }),
    );
  }

  async markAsPaid(id: number, dto: PayExpenseDto, organizationId: number, userId?: number) {
    const expense = await this.expensesRepository.findOne({
      where: { id: id, organizationId: organizationId },
      relations: { allocations: true },
    });
    if (expense === null) {
      throw new NotFoundException('This expense does not exist');
    }
    if (expense.paymentStatus === PaymentStatus.PAID) {
      throw new ConflictException('This expense is already paid');
    }
    if (dto.paidAt < expense.date) {
      throw new BadRequestException('The payment date cannot be before the expense date');
    }

    expense.paymentStatus = PaymentStatus.PAID;
    expense.paymentMethod = dto.paymentMethod;
    expense.paidAt = dto.paidAt;

    const saved = await this.expensesRepository.save(expense);

    await this.activityRepo.save(
      this.activityRepo.create({
        organization_id: organizationId,
        user_id: userId ?? null,
        type: 'expense_paid',
        description: `marked expense "${expense.categoryName || 'expense'}" as paid`,
        metadata: { expenseId: id, amount: expense.amountTTC, paymentMethod: dto.paymentMethod },
      }),
    );

    return saved;
  }

  async create(dto: CreateExpenseDto, organizationId: number, userId?: number) {
    this.assertOpenMonth(dto.date);
    const fields = await this.buildExpenseFields(dto, organizationId);

    const expense = this.expensesRepository.create({
      ...fields,
      organizationId: organizationId,
    });

    const saved = await this.expensesRepository.save(expense);

    await this.activityRepo.save(
      this.activityRepo.create({
        organization_id: organizationId,
        user_id: userId ?? null,
        type: 'expense_created',
        description: `created expense "${fields.categoryName}" for ${fields.amountTTC}`,
        metadata: { expenseId: saved.id, category: fields.categoryName, amount: fields.amountTTC },
      }),
    );

    return saved;
  }

  async update(id: number, dto: CreateExpenseDto, organizationId: number, userId?: number) {
    const existing = await this.expensesRepository.findOneBy({
      id: id,
      organizationId: organizationId,
    });
    if (existing === null) {
      throw new NotFoundException('This expense does not exist');
    }
    this.assertOpenMonth(existing.date);
    this.assertOpenMonth(dto.date);

    const fields = await this.buildExpenseFields(dto, organizationId);

    const wasPaid = existing.paymentStatus === PaymentStatus.PAID;
    const keepOldPaidAt = wasPaid && fields.paidAt !== null && existing.paidAt !== null && existing.paidAt >= dto.date;
    if (keepOldPaidAt) {
      fields.paidAt = existing.paidAt;
    }

    const expense = this.expensesRepository.create({
      ...fields,
      id: existing.id,
      organizationId: organizationId,
    });

    await this.expensesRepository.save(expense);

    await this.activityRepo.save(
      this.activityRepo.create({
        organization_id: organizationId,
        user_id: userId ?? null,
        type: 'expense_updated',
        description: `updated expense "${fields.categoryName}" (${fields.amountTTC})`,
        metadata: { expenseId: existing.id, category: fields.categoryName, amount: fields.amountTTC },
      }),
    );

    return this.expensesRepository.findOne({
      where: { id: existing.id },
      relations: { allocations: true },
    });
  }

  private async buildExpenseFields(dto: CreateExpenseDto, organizationId: number) {
    let categoryId: number | null = null;
    let categoryName = '';
    let accountCode = '';

    if (dto.isEquipment) {
      const hasRate = (dto.depreciationRate ?? 0) > 0;
      if (!hasRate && dto.usefulLifeYears < 1) {
        throw new BadRequestException('Equipment needs a useful life (years) or a depreciation rate (%)');
      }
      for (const account of equipmentAccounts) {
        if (account.code === dto.equipmentAccountCode) {
          categoryName = account.name;
          accountCode = account.code;
        }
      }
    } else {
      const category = await this.categoriesRepository.findOneBy({
        id: dto.categoryId,
        organizationId: organizationId,
      });
      if (category === null) {
        throw new BadRequestException('This category does not exist');
      }
      categoryId = category.id;
      categoryName = category.name;
      accountCode = category.accountCode;
    }

    let supplierId: number | null = null;
    let supplierName: string | null = null;
    if (dto.supplierId) {
      const supplier = await this.suppliersRepository.findOneBy({
        id: dto.supplierId,
        organization_id: organizationId,
      });
      if (supplier === null) {
        throw new BadRequestException('This supplier does not exist');
      }
      supplierId = supplier.id;
      supplierName = supplier.name;
    }

    const vatAmount = Math.round(dto.amountHT * dto.vatRate) / 100;
    const amountTTC = Math.round((dto.amountHT + vatAmount) * 100) / 100;
    const costAmount = dto.vatDeductible ? dto.amountHT : amountTTC;
    const isUnpaid = dto.paymentStatus === PaymentStatus.UNPAID;
    const dueDate = isUnpaid ? dto.dueDate : null;
    let paidAt: string | null = null;
    if (!isUnpaid) {
      paidAt = dto.date;
    }
    const costBehavior = dto.isEquipment ? CostBehavior.FIXED : dto.costBehavior;
    const allocations = this.buildAllocations(dto, costAmount);

    for (const allocation of allocations) {
      const costCenter = await this.costCentersRepository.findOneBy({
        id: allocation.costCenterId,
        organizationId: organizationId,
      });
      if (costCenter === null) {
        throw new BadRequestException('This activity does not exist');
      }
      allocation.costCenterName = costCenter.name;
    }

    return {
      date: dto.date,
      receiptNumber: dto.receiptNumber || null,
      supplierId: supplierId,
      supplier: supplierName,
      note: dto.note || null,
      categoryId: categoryId,
      categoryName: categoryName,
      accountCode: accountCode,
      isEquipment: dto.isEquipment,
      usefulLifeYears: dto.usefulLifeYears,
      depreciationRate: dto.isEquipment ? dto.depreciationRate ?? 0 : 0,
      amountHT: dto.amountHT,
      vatRate: dto.vatRate,
      vatAmount: vatAmount,
      amountTTC: amountTTC,
      vatDeductible: dto.vatDeductible,
      costAmount: costAmount,
      paymentStatus: dto.paymentStatus,
      paymentMethod: dto.paymentMethod,
      dueDate: dueDate,
      paidAt: paidAt,
      costBehavior: costBehavior,
      chargeType: dto.chargeType,
      allocations: allocations,
    };
  }

  private buildAllocations(dto: CreateExpenseDto, costAmount: number): AllocationToSave[] {
    const allocations = dto.allocations;

    if (dto.chargeType === ChargeType.EXCLUDED) {
      if (allocations.length > 0) {
        throw new BadRequestException('An excluded expense has no activities');
      }
      return [];
    }

    if (dto.chargeType === ChargeType.DIRECT && allocations.length !== 1) {
      throw new BadRequestException('A direct expense goes to exactly one activity');
    }

    if (allocations.length === 0) {
      throw new BadRequestException('A shared expense needs at least one activity');
    }

    const ids = allocations.map((allocation) => allocation.costCenterId);
    if (new Set(ids).size !== ids.length) {
      throw new BadRequestException('The same activity appears twice');
    }

    let totalPercent = 0;
    for (const allocation of allocations) {
      totalPercent = totalPercent + allocation.percentage;
    }
    if (Math.round(totalPercent * 100) !== 10000) {
      throw new BadRequestException('The percentages must total 100%');
    }

    const costCents = Math.round(costAmount * 100);
    let usedCents = 0;
    const result: AllocationToSave[] = [];

    for (let i = 0; i < allocations.length; i++) {
      const isLast = i === allocations.length - 1;
      let amountCents = Math.round((costCents * allocations[i].percentage) / 100);
      if (isLast) {
        amountCents = costCents - usedCents;
      }
      usedCents = usedCents + amountCents;

      result.push({
        costCenterId: allocations[i].costCenterId,
        costCenterName: '',
        percentage: allocations[i].percentage,
        amount: amountCents / 100,
      });
    }

    return result;
  }
}
