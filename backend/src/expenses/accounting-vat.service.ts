import { Injectable } from '@nestjs/common';
import { AccountingExpensesService } from './accounting-expenses.service.js';
import { AccountingTradesService } from './accounting-trades.service.js';
import { expenseJournalAccounts, tradeAccounts, vatSettlementAccounts } from './chart-of-accounts.js';
import type { ChartAccount } from './chart-of-accounts.js';
import type { JournalEntry, JournalLine } from './journal.js';

// What the VAT declaration of one month says.
export type VatMonth = {
  period: string; // "2026-09"
  isClosed: boolean; // the month is over: its settlement entry is in the journal
  vatCharged: number; // 4455: VAT on sales (minus refunds)
  vatRecoverableOnAssets: number; // 34551: VAT on equipment
  vatRecoverableOnExpenses: number; // 34552: VAT on expenses and purchases of goods
  creditFromLastMonth: number; // 3456: credit carried from the month before
  vatDue: number; // 4456: to pay to the State (0 if there is a credit)
  creditToNextMonth: number; // 3456: credit carried to the next month (0 if VAT is due)
};

function roundMoney(value: number): number {
  return Math.round(value * 100) / 100;
}

// A signed amount on the debit side: positive → debit, negative → credit.
function debitSide(account: ChartAccount, amount: number): JournalLine {
  if (amount >= 0) {
    return { accountCode: account.code, accountName: account.name, debit: amount, credit: 0 };
  }
  return { accountCode: account.code, accountName: account.name, debit: 0, credit: -amount };
}

// A signed amount on the credit side: positive → credit, negative → debit.
function creditSide(account: ChartAccount, amount: number): JournalLine {
  if (amount >= 0) {
    return { accountCode: account.code, accountName: account.name, debit: 0, credit: amount };
  }
  return { accountCode: account.code, accountName: account.name, debit: -amount, credit: 0 };
}

function getLastDayOfMonth(period: string): string {
  const year = Number(period.slice(0, 4));
  const month = Number(period.slice(5, 7));
  // Day 0 of the next month = the last day of this month.
  const lastDay = new Date(Date.UTC(year, month, 0)).getUTCDate();
  return `${period}-${String(lastDay).padStart(2, '0')}`;
}

function getNextMonth(period: string): string {
  let year = Number(period.slice(0, 4));
  let month = Number(period.slice(5, 7)) + 1;
  if (month > 12) {
    month = 1;
    year = year + 1;
  }
  return `${year}-${String(month).padStart(2, '0')}`;
}

// Monthly VAT settlement (CGNC), built from the VAT lines already in the journal:
//   D 4455 VAT charged / C 34551 + 34552 VAT recoverable / C 3456 credit of last month
//   then the rest: C 4456 VAT due (to pay), or D 3456 VAT credit (carried to next month).
// Only finished months get an entry (dated the last day of the month).
@Injectable()
export class AccountingVatService {
  constructor(
    private readonly accountingExpensesService: AccountingExpensesService,
    private readonly accountingTradesService: AccountingTradesService,
  ) {}

  async findVatMonths(organizationId: number): Promise<VatMonth[]> {
    const expenseEntries = await this.accountingExpensesService.findExpenseEntries(organizationId);
    const tradeEntries = await this.accountingTradesService.findTradeEntries(organizationId);
    const entries = [...expenseEntries, ...tradeEntries];

    // Add up the VAT lines of each month.
    const totals = new Map<string, { charged: number; onAssets: number; onExpenses: number }>();
    for (const entry of entries) {
      const period = entry.date.slice(0, 7);
      for (const line of entry.lines) {
        const isVatLine =
          line.accountCode === tradeAccounts.vatCharged.code ||
          line.accountCode === expenseJournalAccounts.vatRecoverableOnAssets.code ||
          line.accountCode === tradeAccounts.vatRecoverable.code;
        if (!isVatLine) {
          continue;
        }
        let total = totals.get(period);
        if (total === undefined) {
          total = { charged: 0, onAssets: 0, onExpenses: 0 };
          totals.set(period, total);
        }
        if (line.accountCode === tradeAccounts.vatCharged.code) {
          total.charged = total.charged + line.credit - line.debit;
        } else if (line.accountCode === expenseJournalAccounts.vatRecoverableOnAssets.code) {
          total.onAssets = total.onAssets + line.debit - line.credit;
        } else {
          total.onExpenses = total.onExpenses + line.debit - line.credit;
        }
      }
    }
    if (totals.size === 0) {
      return [];
    }

    // Walk every month from the first one with VAT up to this month, so a credit is carried
    // even through months without any VAT.
    const today = new Date().toISOString().slice(0, 10);
    const currentMonth = today.slice(0, 7);
    const sortedPeriods = [...totals.keys()].sort();
    let lastPeriod = sortedPeriods[sortedPeriods.length - 1];
    if (currentMonth > lastPeriod) {
      lastPeriod = currentMonth;
    }

    const months: VatMonth[] = [];
    let credit = 0;
    let period = sortedPeriods[0];
    while (period <= lastPeriod) {
      const total = totals.get(period) || { charged: 0, onAssets: 0, onExpenses: 0 };
      const charged = roundMoney(total.charged);
      const onAssets = roundMoney(total.onAssets);
      const onExpenses = roundMoney(total.onExpenses);
      const balance = roundMoney(charged - onAssets - onExpenses - credit);

      let vatDue = 0;
      let creditToNextMonth = 0;
      if (balance > 0) {
        vatDue = balance;
      } else {
        creditToNextMonth = -balance;
      }

      months.push({
        period: period,
        isClosed: getLastDayOfMonth(period) < today,
        vatCharged: charged,
        vatRecoverableOnAssets: onAssets,
        vatRecoverableOnExpenses: onExpenses,
        creditFromLastMonth: credit,
        vatDue: vatDue,
        creditToNextMonth: creditToNextMonth,
      });
      credit = creditToNextMonth;
      period = getNextMonth(period);
    }
    return months;
  }

  // The settlement entries of the finished months.
  async findVatEntries(organizationId: number): Promise<JournalEntry[]> {
    const months = await this.findVatMonths(organizationId);
    const entries: JournalEntry[] = [];
    for (const month of months) {
      if (!month.isClosed) {
        continue;
      }
      const lines: JournalLine[] = [];
      if (month.vatCharged !== 0) {
        lines.push(debitSide(tradeAccounts.vatCharged, month.vatCharged));
      }
      if (month.vatRecoverableOnAssets !== 0) {
        lines.push(creditSide(expenseJournalAccounts.vatRecoverableOnAssets, month.vatRecoverableOnAssets));
      }
      if (month.vatRecoverableOnExpenses !== 0) {
        lines.push(creditSide(tradeAccounts.vatRecoverable, month.vatRecoverableOnExpenses));
      }
      if (month.creditFromLastMonth > 0) {
        lines.push(creditSide(vatSettlementAccounts.vatCredit, month.creditFromLastMonth));
      }
      if (month.vatDue > 0) {
        lines.push(creditSide(vatSettlementAccounts.vatDue, month.vatDue));
      }
      if (month.creditToNextMonth > 0) {
        lines.push(debitSide(vatSettlementAccounts.vatCredit, month.creditToNextMonth));
      }
      // A month whose credit just passes through with no VAT has nothing to write.
      const hasVat = month.vatCharged !== 0 || month.vatRecoverableOnAssets !== 0 || month.vatRecoverableOnExpenses !== 0;
      if (!hasVat) {
        continue;
      }
      entries.push({
        id: `vat-${month.period}`,
        date: getLastDayOfMonth(month.period),
        reference: `VAT ${month.period}`,
        label: `VAT settlement ${month.period}`,
        lines: lines,
      });
    }
    return entries;
  }
}
