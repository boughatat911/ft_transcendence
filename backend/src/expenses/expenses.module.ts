import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Expense } from './entities/expense.entity.js';
import { ExpenseAllocation } from './entities/expense-allocation.entity.js';
import { ExpenseCategory } from './entities/expense-category.entity.js';
import { CostCenter } from './entities/cost-center.entity.js';
import { Supplier } from '../inventory/entities/supplier.entity.js';
import { ExpensesService } from './expenses.service.js';
import { ExpensesController } from './expenses.controller.js';

@Module({
  imports: [TypeOrmModule.forFeature([Expense, ExpenseAllocation, ExpenseCategory, CostCenter, Supplier])],
  controllers: [ExpensesController],
  providers: [ExpensesService],
})

export class ExpensesModule {}
