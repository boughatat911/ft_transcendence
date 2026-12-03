import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Expense } from './entities/expense.entity.js';
import { CreateExpenseDto } from './dto/create-expense.dto.js';

@Injectable()
export class ExpensesService {
  constructor(
    @InjectRepository(Expense)
    private readonly expensesRepository: Repository<Expense>,
  ) {}

  create(dto: CreateExpenseDto, organizationId: number) {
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
    });

    return this.expensesRepository.save(expense);
  }
}
