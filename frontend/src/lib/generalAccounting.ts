import type {
  JournalEntry,
  LedgerAccount,
  SelectOption,
} from "@/types/accounting";
import { roundMoney } from "@/lib/expenseHelpers";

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

// The monthly VAT settlement entries (id "vat-2026-09") clear 3455 and 4455.
// Leaving them out gives the VAT paid or charged during the period itself.
export function withoutVatSettlements(entries: JournalEntry[]): JournalEntry[] {
  // NEW CONCEPT: .filter() — keeps only the entries whose id does not start with "vat-".
  return entries.filter((entry) => !entry.id.startsWith("vat-"));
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

export function isInPeriod(date: string, period: string): boolean {
  return date.startsWith(period);
}

export function isUpToPeriodEnd(date: string, period: string): boolean {
  return date.slice(0, period.length) <= period;
}

const intlLocale = (locale: string) => (locale === "fr" ? "fr-FR" : locale === "es" ? "es-ES" : "en-US");

export function getMonthLabel(month: string, locale: string = "en"): string {
  const year = Number(month.slice(0, 4));
  const monthNumber = Number(month.slice(5, 7));
  return new Intl.DateTimeFormat(intlLocale(locale), { month: "long", year: "numeric" }).format(
    new Date(year, monthNumber - 1, 1),
  );
}

type TranslateFn = (key: string, params?: Record<string, string | number>) => string;

export function getPeriodOptions(dates: string[], locale: string = "en", t?: TranslateFn): SelectOption[] {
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

  const monthOptions = months.map((month) => ({ value: month, label: getMonthLabel(month, locale) }));
  const yearOptions = years.map((year) => ({
    value: year,
    label: t ? t("acct.yearOption", { year }) : `Year ${year}`,
  }));
  return [...monthOptions, ...yearOptions, { value: "", label: t ? t("acct.allTime") : "All time" }];
}

export function getDefaultPeriod(options: SelectOption[], today: string): string {
  const currentMonth = today.slice(0, 7);
  const current = options.find((option) => option.value === currentMonth);
  if (current) {
    return current.value;
  }
  return options[0].value;
}
