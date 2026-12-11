import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Expense } from './entities/expense.entity.js';
import { ExpenseAllocation } from './entities/expense-allocation.entity.js';
import { ChargeType, CostBehavior } from './expense.enums.js';
import {
  depreciationExpenseAccount,
  findChartAccount,
} from './chart-of-accounts.js';
import { toDay } from './journal.js';
import { getYearlyDepreciation } from './depreciation.js';

// Cost accounting: each cost is split between the shop's activities (cost centres)
// using the percentages chosen on the expense. Equipment is spread month by month.

type CostLine = {
  id: string;
  date: string;
  label: string;
  accountCode: string;
  accountName: string;
  activityId: string;
  activityName: string;
  kind: string;
  behavior: string;
  source: string;
  amount: number;
};

function roundMoney(value: number): number {
  return Math.round(value * 100) / 100;
}

function getLabel(expense: Expense): string {
  if (expense.note) {
    return expense.note;
  }
  return expense.categoryName;
}

function getAccountName(expense: Expense): string {
  const account = findChartAccount(expense.accountCode);
  if (account.name === 'Unknown account') {
    return expense.categoryName;
  }
  return account.name;
}

// Splits an amount by percentages. The last activity gets what is left,
// so the parts always add up to the exact amount (no lost cents).
function splitAmount(
  amount: number,
  allocations: ExpenseAllocation[],
): number[] {
  const parts: number[] = [];
  let given = 0;

  for (let i = 0; i < allocations.length; i++) {
    const isLast = i === allocations.length - 1;
    let part = roundMoney((amount * allocations[i].percentage) / 100);
    if (isLast) {
      part = roundMoney(amount - given);
    }
    parts.push(part);
    given = roundMoney(given + part);
  }

  return parts;
}

@Injectable()
export class AccountingCostService {
  constructor(
    @InjectRepository(Expense)
    private readonly expensesRepository: Repository<Expense>,
  ) {}

  async findCostSummary(organizationId: number) {
    const expenses = await this.expensesRepository.find({
      where: { organizationId: organizationId },
      relations: { allocations: true },
      order: { allocations: { id: 'ASC' } },
    });
    const today = new Date().toISOString().slice(0, 10);

    const costLines: CostLine[] = [];
    for (const expense of expenses) {
      if (expense.chargeType === ChargeType.EXCLUDED) {
        continue;
      }
      if (expense.isEquipment) {
        costLines.push(...this.buildMonthlyDepreciationLines(expense, today));
      } else {
        costLines.push(...this.buildExpenseLines(expense));
      }
    }
    costLines.sort((a, b) => a.date.localeCompare(b.date));

    return {
      costLines: costLines,
      excludedCharges: this.buildExcludedCharges(expenses),
    };
  }

  private buildExpenseLines(expense: Expense): CostLine[] {
    const parts = splitAmount(expense.costAmount, expense.allocations);
    const lines: CostLine[] = [];

    for (let i = 0; i < expense.allocations.length; i++) {
      const allocation = expense.allocations[i];
      lines.push({
        id: `${expense.id}-${allocation.costCenterId}`,
        date: toDay(expense.date),
        label: getLabel(expense),
        accountCode: expense.accountCode,
        accountName: getAccountName(expense),
        activityId: String(allocation.costCenterId),
        activityName: allocation.costCenterName,
        kind: expense.chargeType,
        behavior: expense.costBehavior,
        source: 'expense',
        amount: parts[i],
      });
    }

    return lines;
  }

  // Equipment: (yearly depreciation ÷ 12) each month, from the purchase month up to this month,
  // until the whole cost is depreciated (the last month takes the rest).
  // Depreciation is always a fixed cost.
  private buildMonthlyDepreciationLines(
    expense: Expense,
    today: string,
  ): CostLine[] {
    const fullMonthlyAmount = roundMoney(getYearlyDepreciation(expense) / 12);
    if (fullMonthlyAmount <= 0) {
      return [];
    }

    let remaining = expense.costAmount;
    const currentMonth = today.slice(0, 7);
    const purchaseDate = toDay(expense.date);
    let year = Number(purchaseDate.slice(0, 4));
    let month = Number(purchaseDate.slice(5, 7));
    const lines: CostLine[] = [];

    while (remaining > 0) {
      const monthText = `${year}-${String(month).padStart(2, '0')}`;
      if (monthText > currentMonth) {
        break;
      }

      let monthlyAmount = fullMonthlyAmount;
      if (monthlyAmount > remaining) {
        monthlyAmount = remaining;
      }
      remaining = roundMoney(remaining - monthlyAmount);

      const parts = splitAmount(monthlyAmount, expense.allocations);
      for (let i = 0; i < expense.allocations.length; i++) {
        const allocation = expense.allocations[i];
        lines.push({
          id: `${expense.id}-depreciation-${monthText}-${allocation.costCenterId}`,
          date: `${monthText}-01`,
          label: `Depreciation   ${getLabel(expense)}`,
          accountCode: depreciationExpenseAccount.code,
          accountName: depreciationExpenseAccount.name,
          activityId: String(allocation.costCenterId),
          activityName: allocation.costCenterName,
          kind: expense.chargeType,
          behavior: CostBehavior.FIXED,
          source: 'depreciation',
          amount: parts[i],
        });
      }

      month = month + 1;
      if (month > 12) {
        month = 1;
        year = year + 1;
      }
    }

    return lines;
  }

  // Charges kept out of cost accounting (for example: fines, owner's personal costs).
  private buildExcludedCharges(expenses: Expense[]) {
    const excluded = expenses.filter(
      (expense) =>
        expense.chargeType === ChargeType.EXCLUDED && !expense.isEquipment,
    );
    return excluded.map((expense) => ({
      id: String(expense.id),
      date: toDay(expense.date),
      label: getLabel(expense),
      accountCode: expense.accountCode,
      amount: expense.costAmount,
    }));
  }
}
