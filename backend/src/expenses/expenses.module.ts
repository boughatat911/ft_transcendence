import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Expense } from './entities/expense.entity.js';
import { ExpenseAllocation } from './entities/expense-allocation.entity.js';
import { ExpenseCategory } from './entities/expense-category.entity.js';
import { CostCenter } from './entities/cost-center.entity.js';
import { Supplier } from '../inventory/entities/supplier.entity.js';
import { Sale } from '../sales/entities/sale.entity.js';
import { Product } from '../product/entities/product.entity.js';
import { Refund } from '../sales/entities/refund.entity.js';
import { Purchase } from '../purchases/entities/purchase.entity.js';
import { OpeningBalance } from './entities/opening-balance.entity.js';
import { StockCount } from './entities/stock-count.entity.js';
import { Activity } from '../recent-activities/entities/recent-activity.entity.js';
import { ExpensesService } from './expenses.service.js';
import { ExpensesController } from './expenses.controller.js';
import { AccountingTradesService } from './accounting-trades.service.js';
import { AccountingExpensesService } from './accounting-expenses.service.js';
import { OpeningBalanceService } from './opening-balance.service.js';
import { AccountingFinancialService } from './accounting-financial.service.js';
import { AccountingCostService } from './accounting-cost.service.js';
import { StockCountService } from './stock-count.service.js';
import { AccountingStatementsService } from './accounting-statements.service.js';
import { AccountingVatService } from './accounting-vat.service.js';
import { PermissionsModule } from '../permissions/permissions.module.js';

@Module({
  imports: [TypeOrmModule.forFeature([Expense, ExpenseAllocation, ExpenseCategory, CostCenter, Supplier, Sale, Refund, Purchase, OpeningBalance, StockCount, Product, Activity]), PermissionsModule],
  controllers: [ExpensesController],
  providers: [ExpensesService, AccountingTradesService, AccountingExpensesService, OpeningBalanceService, AccountingFinancialService, AccountingCostService, StockCountService, AccountingStatementsService, AccountingVatService],
})

export class ExpensesModule {}
