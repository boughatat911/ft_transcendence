import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Expense } from './entities/expense.entity.js';
import { CreateExpenseDto } from './dto/create-expense.dto.js';
import { ChargeType, CostBehavior, PaymentStatus } from './expense.enums.js';

type AllocationToSave = {
  costCenterName: string;
  percentage: number;
  amount: number;
};

@Injectable()
export class ExpensesService {
  constructor(
    @InjectRepository(Expense)
    private readonly expensesRepository: Repository<Expense>,
  ) {}

  create(dto: CreateExpenseDto, organizationId: number) {
    const vatAmount = Math.round(dto.amountHT * dto.vatRate) / 100;
    const amountTTC = Math.round((dto.amountHT + vatAmount) * 100) / 100;
    const costAmount = dto.vatDeductible ? dto.amountHT : amountTTC;
    const isUnpaid = dto.paymentStatus === PaymentStatus.UNPAID;
    const dueDate = isUnpaid ? dto.dueDate : null;
    const costBehavior = dto.isEquipment ? CostBehavior.FIXED : dto.costBehavior;
    const allocations = this.buildAllocations(dto, costAmount);

    const expense = this.expensesRepository.create({
      organizationId: organizationId,
      date: dto.date,
      receiptNumber: dto.receiptNumber || null,
      supplier: dto.supplier || null,
      note: dto.note || null,
      categoryName: dto.categoryName,
      accountCode: dto.accountCode,
      isEquipment: dto.isEquipment,
      usefulLifeYears: dto.usefulLifeYears,
      amountHT: dto.amountHT,
      vatRate: dto.vatRate,
      vatAmount: vatAmount,
      amountTTC: amountTTC,
      vatDeductible: dto.vatDeductible,
      costAmount: costAmount,
      paymentStatus: dto.paymentStatus,
      paymentMethod: dto.paymentMethod,
      dueDate: dueDate,
      costBehavior: costBehavior,
      chargeType: dto.chargeType,
      allocations: allocations,
    });

    return this.expensesRepository.save(expense);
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

    const names = allocations.map((allocation) => allocation.costCenterName.trim().toLowerCase());
    if (new Set(names).size !== names.length) {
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
        costCenterName: allocations[i].costCenterName.trim(),
        percentage: allocations[i].percentage,
        amount: amountCents / 100,
      });
    }

    return result;
  }
}
