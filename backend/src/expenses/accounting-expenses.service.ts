import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Expense } from './entities/expense.entity.js';
import { PaymentMethod, PaymentStatus } from './expense.enums.js';
import {
  ChartAccount,
  accumulatedDepreciationAccounts,
  depreciationExpenseAccount,
  expenseJournalAccounts,
  findChartAccount,
  tradeAccounts,
} from './chart-of-accounts.js';
import { JournalEntry, JournalLine, credit, debit, toDay } from './journal.js';
import { getYearlyDepreciation } from './depreciation.js';

// Who the expense is owed to:
// equipment → 4481 Fixed asset suppliers, staff costs (617) → 4432 Salaries payable, else → 4411 Suppliers.
function getDebtAccount(expense: Expense): ChartAccount {
  if (expense.isEquipment) {
    return expenseJournalAccounts.assetSuppliers;
  }
  if (expense.accountCode.startsWith('617')) {
    return expenseJournalAccounts.salariesPayable;
  }
  return tradeAccounts.suppliers;
}

function getVatAccount(expense: Expense): ChartAccount {
  if (expense.isEquipment) {
    return expenseJournalAccounts.vatRecoverableOnAssets;
  }
  return tradeAccounts.vatRecoverable;
}

function getMoneyAccount(expense: Expense): ChartAccount {
  if (expense.paymentMethod === PaymentMethod.CASH) {
    return tradeAccounts.cash;
  }
  return tradeAccounts.bank;
}

function getLabel(expense: Expense): string {
  if (expense.note) {
    return expense.note;
  }
  return expense.categoryName;
}

function roundMoney(value: number): number {
  return Math.round(value * 100) / 100;
}

// Straight-line depreciation, counted from the purchase month (prorata temporis).
// Example: 12,000 over 5 years bought in October → 2026: 600 (3 months), then 2,400 per year, last year the rest.
// With a rate: 85,000 at 15 % bought in September → 4,250 (4 months), then 12,750 per year, last year the rest.
function getDepreciationSchedule(
  expense: Expense,
): { year: number; amount: number }[] {
  const yearlyAmount = getYearlyDepreciation(expense);
  if (yearlyAmount <= 0) {
    return [];
  }

  const purchaseDate = toDay(expense.date);
  const purchaseYear = Number(purchaseDate.slice(0, 4));
  const purchaseMonth = Number(purchaseDate.slice(5, 7));
  const firstYearMonths = 12 - purchaseMonth + 1;

  const schedule: { year: number; amount: number }[] = [];
  let remaining = expense.costAmount;
  let year = purchaseYear;

  while (remaining > 0) {
    let amount = yearlyAmount;
    if (year === purchaseYear) {
      amount = (yearlyAmount * firstYearMonths) / 12;
    }
    if (amount > remaining) {
      amount = remaining;
    }
    amount = roundMoney(amount);
    if (amount <= 0) {
      break;
    }
    schedule.push({ year: year, amount: amount });
    remaining = roundMoney(remaining - amount);
    year = year + 1;
  }

  return schedule;
}

@Injectable()
export class AccountingExpensesService {
  constructor(
    @InjectRepository(Expense)
    private readonly expensesRepository: Repository<Expense>,
  ) {}

  async findExpenseEntries(organizationId: number): Promise<JournalEntry[]> {
    const expenses = await this.expensesRepository.find({
      where: { organizationId: organizationId },
    });

    const today = new Date().toISOString().slice(0, 10);
    const entries: JournalEntry[] = [];
    for (const expense of expenses) {
      entries.push(this.buildPurchaseEntry(expense));
      if (expense.paymentStatus === PaymentStatus.PAID) {
        entries.push(this.buildPaymentEntry(expense));
      }
      entries.push(...this.buildDepreciationEntries(expense, today));
    }

    entries.sort((a, b) => a.date.localeCompare(b.date));
    return entries;
  }

  // The fixed-assets table: each equipment with its depreciation up to today.
  async findFixedAssets(organizationId: number) {
    const equipment = await this.expensesRepository.find({
      where: { organizationId: organizationId, isEquipment: true },
      order: { date: 'ASC' },
    });

    const today = new Date().toISOString().slice(0, 10);
    const currentYear = Number(today.slice(0, 4));

    return equipment.map((expense) => {
      const schedule = getDepreciationSchedule(expense);

      let thisYearDepreciation = 0;
      let accumulated = 0;
      for (const item of schedule) {
        if (item.year === currentYear) {
          thisYearDepreciation = item.amount;
        }
        if (`${item.year}-12-31` <= today) {
          accumulated = accumulated + item.amount;
        }
      }

      return {
        id: String(expense.id),
        name: getLabel(expense),
        accountCode: expense.accountCode,
        purchaseDate: toDay(expense.date),
        cost: expense.costAmount,
        usefulLifeYears: expense.usefulLifeYears,
        depreciationRate: expense.depreciationRate,
        yearlyDepreciation: roundMoney(getYearlyDepreciation(expense)),
        thisYearDepreciation: thisYearDepreciation,
        accumulatedDepreciation: roundMoney(accumulated),
        netValue: roundMoney(expense.costAmount - accumulated),
      };
    });
  }

  // Expense: D expense or equipment account (cost) / D VAT recoverable (if deductible) / C debt account (TTC).
  private buildPurchaseEntry(expense: Expense): JournalEntry {
    const lines: JournalLine[] = [
      debit(findChartAccount(expense.accountCode), expense.costAmount),
    ];
    if (expense.vatDeductible && expense.vatAmount > 0) {
      lines.push(debit(getVatAccount(expense), expense.vatAmount));
    }
    lines.push(credit(getDebtAccount(expense), expense.amountTTC));

    return {
      id: `expense-${expense.id}`,
      date: toDay(expense.date),
      reference: expense.receiptNumber || '',
      label: getLabel(expense),
      lines: lines,
    };
  }

  // Payment, on the real payment date: D debt account / C 5161 Cash or 5141 Bank.
  private buildPaymentEntry(expense: Expense): JournalEntry {
    let paymentDate = toDay(expense.date);
    if (expense.paidAt) {
      paymentDate = toDay(expense.paidAt);
    }

    return {
      id: `expense-${expense.id}-payment`,
      date: paymentDate,
      reference: expense.receiptNumber || '',
      label: `Payment   ${getLabel(expense)}`,
      lines: [
        debit(getDebtAccount(expense), expense.amountTTC),
        credit(getMoneyAccount(expense), expense.amountTTC),
      ],
    };
  }

  // Each 31 December already reached: D 6193 Depreciation expense / C 28xxx Accumulated depreciation.
  private buildDepreciationEntries(
    expense: Expense,
    today: string,
  ): JournalEntry[] {
    const entries: JournalEntry[] = [];
    const accumulatedAccount =
      accumulatedDepreciationAccounts[expense.accountCode];
    if (!accumulatedAccount) {
      return entries;
    }

    for (const item of getDepreciationSchedule(expense)) {
      const date = `${item.year}-12-31`;
      if (date <= today) {
        entries.push({
          id: `expense-${expense.id}-depreciation-${item.year}`,
          date: date,
          reference: '',
          label: `Depreciation ${item.year}   ${getLabel(expense)}`,
          lines: [
            debit(depreciationExpenseAccount, item.amount),
            credit(accumulatedAccount, item.amount),
          ],
        });
      }
    }

    return entries;
  }
}
