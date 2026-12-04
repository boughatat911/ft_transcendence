import type { Expense } from "@/types/expense";
import type {
  DepreciationYear,
  FixedAsset,
  JournalEntry,
  JournalLine,
  LedgerAccount,
  SelectOption,
} from "@/types/accounting";
import { chartOfAccounts, depreciationLinks } from "@/data/chartOfAccounts";
import { getPaymentDate, roundMoney } from "@/lib/expenseHelpers";

export function getAccountName(code: string): string {
  const account = chartOfAccounts.find((item) => item.code === code);
  return account ? account.name : "Unknown account";
}

function getDepreciationAccount(assetCode: string): string {
  const link = depreciationLinks.find((item) => item.assetCode === assetCode);
  return link ? link.depreciationCode : "28";
}

function getDebtAccount(expense: Expense): string {
  if (expense.isEquipment) {
    return "4481";
  }
  if (expense.accountCode.startsWith("617")) {
    return "4432";
  }
  return "4411";
}

function getVatAccount(expense: Expense): string {
  return expense.isEquipment ? "34551" : "34552";
}

function getCashAccount(expense: Expense): string {
  return expense.paymentMethod === "cash" ? "5161" : "5141";
}

function makeLine(accountCode: string, debit: number, credit: number): JournalLine {
  return { accountCode: accountCode, accountName: getAccountName(accountCode), debit: debit, credit: credit };
}

function getEntryLabel(expense: Expense): string {
  return expense.note !== "" ? expense.note : expense.categoryName;
}

function buildPurchaseEntry(expense: Expense): JournalEntry {
  const lines: JournalLine[] = [makeLine(expense.accountCode, expense.costAmount, 0)];

  if (expense.vatDeductible && expense.vatAmount > 0) {
    lines.push(makeLine(getVatAccount(expense), expense.vatAmount, 0));
  }

  lines.push(makeLine(getDebtAccount(expense), 0, expense.amountTTC));

  return {
    id: `${expense.id}-purchase`,
    date: expense.date,
    reference: expense.receiptNumber,
    label: getEntryLabel(expense),
    lines: lines,
  };
}

function buildPaymentEntry(expense: Expense): JournalEntry {
  return {
    id: `${expense.id}-payment`,
    date: getPaymentDate(expense),
    reference: expense.receiptNumber,
    label: `Payment — ${getEntryLabel(expense)}`,
    lines: [
      makeLine(getDebtAccount(expense), expense.amountTTC, 0),
      makeLine(getCashAccount(expense), 0, expense.amountTTC),
    ],
  };
}

export function getDepreciationSchedule(expense: Expense): DepreciationYear[] {
  if (!expense.isEquipment || expense.usefulLifeYears <= 0) {
    return [];
  }

  const yearlyAmount = expense.costAmount / expense.usefulLifeYears;
  const purchaseYear = Number(expense.date.slice(0, 4));
  const purchaseMonth = Number(expense.date.slice(5, 7));
  const firstYearMonths = 12 - purchaseMonth + 1;

  const schedule: DepreciationYear[] = [];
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

function buildDepreciationEntries(expense: Expense, today: string): JournalEntry[] {
  const entries: JournalEntry[] = [];
  const depreciationAccount = getDepreciationAccount(expense.accountCode);

  for (const item of getDepreciationSchedule(expense)) {
    const date = `${item.year}-12-31`;
    if (date <= today) {
      entries.push({
        id: `${expense.id}-depreciation-${item.year}`,
        date: date,
        reference: "",
        label: `Depreciation ${item.year} — ${getEntryLabel(expense)}`,
        lines: [makeLine("6193", item.amount, 0), makeLine(depreciationAccount, 0, item.amount)],
      });
    }
  }

  return entries;
}

export function buildJournalEntries(expenses: Expense[], today: string): JournalEntry[] {
  const entries: JournalEntry[] = [];

  for (const expense of expenses) {
    entries.push(buildPurchaseEntry(expense));
    if (expense.paymentStatus === "paid") {
      entries.push(buildPaymentEntry(expense));
    }
    entries.push(...buildDepreciationEntries(expense, today));
  }

  entries.sort((a, b) => a.date.localeCompare(b.date));
  return entries;
}

export type JournalTotals = {
  debit: number;
  credit: number;
};

export function getJournalTotals(entries: JournalEntry[]): JournalTotals {
  let debit = 0;
  let credit = 0;
  for (const entry of entries) {
    for (const line of entry.lines) {
      debit = debit + line.debit;
      credit = credit + line.credit;
    }
  }
  return { debit: roundMoney(debit), credit: roundMoney(credit) };
}

export function buildLedger(entries: JournalEntry[]): LedgerAccount[] {
  const accounts: LedgerAccount[] = [];

  for (const entry of entries) {
    for (const line of entry.lines) {
      let account = accounts.find((item) => item.accountCode === line.accountCode);
      if (!account) {
        account = {
          accountCode: line.accountCode,
          accountName: line.accountName,
          lines: [],
          totalDebit: 0,
          totalCredit: 0,
          balance: 0,
        };
        accounts.push(account);
      }

      account.totalDebit = roundMoney(account.totalDebit + line.debit);
      account.totalCredit = roundMoney(account.totalCredit + line.credit);
      account.balance = roundMoney(account.totalDebit - account.totalCredit);
      account.lines.push({
        id: `${entry.id}-${line.accountCode}`,
        date: entry.date,
        reference: entry.reference,
        label: entry.label,
        debit: line.debit,
        credit: line.credit,
        balance: account.balance,
      });
    }
  }

  accounts.sort((a, b) => a.accountCode.localeCompare(b.accountCode));
  return accounts;
}

export type TrialBalanceTotals = {
  debit: number;
  credit: number;
  debitBalance: number;
  creditBalance: number;
};

export function getTrialBalanceTotals(accounts: LedgerAccount[]): TrialBalanceTotals {
  let debit = 0;
  let credit = 0;
  let debitBalance = 0;
  let creditBalance = 0;
  for (const account of accounts) {
    debit = debit + account.totalDebit;
    credit = credit + account.totalCredit;
    if (account.balance > 0) {
      debitBalance = debitBalance + account.balance;
    } else {
      creditBalance = creditBalance - account.balance;
    }
  }
  return {
    debit: roundMoney(debit),
    credit: roundMoney(credit),
    debitBalance: roundMoney(debitBalance),
    creditBalance: roundMoney(creditBalance),
  };
}

export function sumAccounts(entries: JournalEntry[], prefix: string): number {
  let total = 0;
  for (const entry of entries) {
    for (const line of entry.lines) {
      if (line.accountCode.startsWith(prefix)) {
        total = total + line.debit - line.credit;
      }
    }
  }
  return roundMoney(total);
}

export function getAmountOwed(entries: JournalEntry[]): number {
  const total =
    sumAccounts(entries, "4411") + sumAccounts(entries, "4481") + sumAccounts(entries, "4432");
  return roundMoney(-total);
}

export function getChargeAccounts(ledger: LedgerAccount[]): LedgerAccount[] {
  const charges = ledger.filter((account) => account.accountCode.startsWith("6") && account.balance > 0);
  charges.sort((a, b) => b.balance - a.balance);
  return charges;
}

export function buildFixedAssets(expenses: Expense[], today: string): FixedAsset[] {
  const currentYear = Number(today.slice(0, 4));
  const equipment = expenses.filter((expense) => expense.isEquipment);

  return equipment.map((expense) => {
    const schedule = getDepreciationSchedule(expense);
    const thisYear = schedule.find((item) => item.year === currentYear);

    let accumulated = 0;
    for (const item of schedule) {
      if (`${item.year}-12-31` <= today) {
        accumulated = accumulated + item.amount;
      }
    }

    return {
      id: expense.id,
      name: getEntryLabel(expense),
      accountCode: expense.accountCode,
      purchaseDate: expense.date,
      cost: expense.costAmount,
      usefulLifeYears: expense.usefulLifeYears,
      yearlyDepreciation: roundMoney(expense.costAmount / expense.usefulLifeYears),
      thisYearDepreciation: thisYear ? thisYear.amount : 0,
      accumulatedDepreciation: roundMoney(accumulated),
      netValue: roundMoney(expense.costAmount - accumulated),
    };
  });
}

export function isInPeriod(date: string, period: string): boolean {
  return date.startsWith(period);
}

export function isUpToPeriodEnd(date: string, period: string): boolean {
  return date.slice(0, period.length) <= period;
}

const monthFormatter = new Intl.DateTimeFormat("en-US", { month: "long", year: "numeric" });

export function getMonthLabel(month: string): string {
  const year = Number(month.slice(0, 4));
  const monthNumber = Number(month.slice(5, 7));
  return monthFormatter.format(new Date(year, monthNumber - 1, 1));
}

export function getPeriodOptions(dates: string[]): SelectOption[] {
  const months: string[] = [];
  const years: string[] = [];

  for (const date of dates) {
    const month = date.slice(0, 7);
    const year = date.slice(0, 4);
    if (!months.includes(month)) {
      months.push(month);
    }
    if (!years.includes(year)) {
      years.push(year);
    }
  }

  months.sort().reverse();
  years.sort().reverse();

  const monthOptions = months.map((month) => ({ value: month, label: getMonthLabel(month) }));
  const yearOptions = years.map((year) => ({ value: year, label: `Year ${year}` }));
  return [...monthOptions, ...yearOptions, { value: "", label: "All time" }];
}

export function getDefaultPeriod(options: SelectOption[], today: string): string {
  const currentMonth = today.slice(0, 7);
  const current = options.find((option) => option.value === currentMonth);
  if (current) {
    return current.value;
  }
  return options[0].value;
}
