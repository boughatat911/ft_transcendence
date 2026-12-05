import { ChartAccount } from './chart-of-accounts.js';

export type JournalLine = {
  accountCode: string;
  accountName: string;
  debit: number;
  credit: number;
};

export type JournalEntry = {
  id: string;
  date: string;
  reference: string;
  label: string;
  lines: JournalLine[];
};

export function debit(account: ChartAccount, amount: number): JournalLine {
  return { accountCode: account.code, accountName: account.name, debit: amount, credit: 0 };
}

export function credit(account: ChartAccount, amount: number): JournalLine {
  return { accountCode: account.code, accountName: account.name, debit: 0, credit: amount };
}

export function toDay(value: Date | string): string {
  if (value instanceof Date) {
    return value.toISOString().slice(0, 10);
  }
  return String(value).slice(0, 10);
}
