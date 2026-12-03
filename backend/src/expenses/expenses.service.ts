import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Expense } from './entities/expense.entity.js';
import { CreateExpenseDto } from './dto/create-expense.dto.js';
import { CostBehavior, PaymentStatus } from './expense.enums.js';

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
    });

    return this.expensesRepository.save(expense);
  }
}
