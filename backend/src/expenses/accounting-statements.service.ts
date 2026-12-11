import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { OpeningBalance } from './entities/opening-balance.entity.js';
import { StockCount } from './entities/stock-count.entity.js';
import { OpeningBalanceService } from './opening-balance.service.js';
import { StockCountService } from './stock-count.service.js';
import { AccountingExpensesService } from './accounting-expenses.service.js';
import { AccountingTradesService } from './accounting-trades.service.js';
import { AccountingVatService } from './accounting-vat.service.js';
import { stockAccounts } from './chart-of-accounts.js';
import { toDay } from './journal.js';
import type { JournalEntry } from './journal.js';

// The two official year-end statements of the CGNC, built only from the journal:
// - CPC (Compte de Produits et Charges): income − expenses of the year = net result
// - Bilan: what the shop has (assets) = where it came from (equity + debts), on 31 Dec
// In the CGNC the first digits of an account say where it goes, so both are sums by prefix.

type ReportLine = {
  code: string;
  label: string;
  amount: number;
};

type FixedAssetLine = {
  code: string;
  label: string;
  gross: number;
  depreciation: number;
  net: number;
};

// account code → debit − credit
type Balances = Map<string, number>;

// CPC groups (CGNC headings). The order here is the order on the page.
const operatingIncomeGroups = [
  { prefix: '711', label: 'Sales of goods' },
  { prefix: '712', label: 'Sales of goods and services produced' },
  { prefix: '71', label: 'Other operating income' },
];

const operatingExpenseGroups = [
  { prefix: '611', label: 'Cost of goods sold (purchases ± change in stock)' },
  { prefix: '612', label: 'Materials and supplies consumed' },
  { prefix: '613', label: 'Other external expenses' },
  { prefix: '614', label: 'Other external expenses' },
  { prefix: '616', label: 'Taxes and duties' },
  { prefix: '617', label: 'Staff costs' },
  { prefix: '618', label: 'Other operating expenses' },
  { prefix: '619', label: 'Depreciation and provisions' },
];

function roundMoney(value: number): number {
  return Math.round(value * 100) / 100;
}

function addToBalance(balances: Balances, code: string, amount: number) {
  const current = balances.get(code) || 0;
  balances.set(code, roundMoney(current + amount));
}

// Sums debit − credit per account for the entries kept by the filter.
function buildBalances(entries: JournalEntry[], keep: (date: string) => boolean): Balances {
  const balances: Balances = new Map();
  for (const entry of entries) {
    if (!keep(entry.date)) {
      continue;
    }
    for (const line of entry.lines) {
      addToBalance(balances, line.accountCode, line.debit - line.credit);
    }
  }
  return balances;
}

// debit − credit of all accounts that start with the prefix
function sumPrefix(balances: Balances, prefix: string): number {
  let total = 0;
  for (const [code, amount] of balances) {
    if (code.startsWith(prefix)) {
      total = total + amount;
    }
  }
  return roundMoney(total);
}

// Groups 6x/7x accounts under the CGNC headings. Each account goes into the first heading
// whose prefix matches, so "711" is taken before the wider "71".
function buildGroupLines(
  balances: Balances,
  groups: { prefix: string; label: string }[],
  classPrefix: string,
  sign: number,
): ReportLine[] {
  const lines: ReportLine[] = [];
  const used = new Set<string>();

  for (const group of groups) {
    let amount = 0;
    for (const [code, balance] of balances) {
      if (code.startsWith(classPrefix) && code.startsWith(group.prefix) && !used.has(code)) {
        amount = amount + balance * sign;
        used.add(code);
      }
    }
    amount = roundMoney(amount);
    if (amount === 0) {
      continue;
    }
    const sameLabel = lines.find((line) => line.label === group.label);
    if (sameLabel) {
      sameLabel.amount = roundMoney(sameLabel.amount + amount);
    } else {
      lines.push({ code: group.prefix, label: group.label, amount: amount });
    }
  }

  return lines;
}

function sumLines(lines: { amount: number }[]): number {
  let total = 0;
  for (const line of lines) {
    total = total + line.amount;
  }
  return roundMoney(total);
}

@Injectable()
export class AccountingStatementsService {
  constructor(
    @InjectRepository(OpeningBalance)
    private readonly openingBalancesRepository: Repository<OpeningBalance>,
    @InjectRepository(StockCount)
    private readonly stockCountsRepository: Repository<StockCount>,
    private readonly openingBalanceService: OpeningBalanceService,
    private readonly stockCountService: StockCountService,
    private readonly accountingExpensesService: AccountingExpensesService,
    private readonly accountingTradesService: AccountingTradesService,
    private readonly accountingVatService: AccountingVatService,
  ) {}

  // The years that can be shown: from the start year to this year.
  async findYears(organizationId: number): Promise<number[]> {
    const openingBalance = await this.openingBalancesRepository.findOneBy({ organizationId: organizationId });
    if (openingBalance === null) {
      return [];
    }
    const startYear = Number(toDay(openingBalance.startDate).slice(0, 4));
    const currentYear = new Date().getFullYear();
    const years: number[] = [];
    for (let year = currentYear; year >= startYear; year--) {
      years.push(year);
    }
    return years;
  }

  async findCpc(organizationId: number, year: number) {
    await this.checkYear(organizationId, year);
    const entries = await this.findAllEntries(organizationId);
    const balances = buildBalances(entries, (date) => date.startsWith(`${year}-`));
    const allUntilYearEnd = buildBalances(entries, (date) => date <= `${year}-12-31`);
    const stock = await this.findStockChange(organizationId, year, allUntilYearEnd);
    addToBalance(balances, stockAccounts.changeInStock.code, -stock.change);

    // Income has a credit balance, so its amount is credit − debit (sign −1).
    const operatingIncome = buildGroupLines(balances, operatingIncomeGroups, '71', -1);
    const operatingExpenses = buildGroupLines(balances, operatingExpenseGroups, '61', 1);
    const operatingResult = roundMoney(sumLines(operatingIncome) - sumLines(operatingExpenses));

    const financialIncome = roundMoney(-sumPrefix(balances, '73'));
    const financialExpenses = sumPrefix(balances, '63');
    const financialResult = roundMoney(financialIncome - financialExpenses);

    const nonCurrentIncome = roundMoney(-sumPrefix(balances, '75'));
    const nonCurrentExpenses = sumPrefix(balances, '65');
    const nonCurrentResult = roundMoney(nonCurrentIncome - nonCurrentExpenses);

    return {
      year: year,
      isProvisional: stock.isProvisional,
      stockNote: stock.note,
      operatingIncome: operatingIncome,
      operatingIncomeTotal: sumLines(operatingIncome),
      operatingExpenses: operatingExpenses,
      operatingExpensesTotal: sumLines(operatingExpenses),
      operatingResult: operatingResult,
      financialIncome: financialIncome,
      financialExpenses: financialExpenses,
      financialResult: financialResult,
      nonCurrentIncome: nonCurrentIncome,
      nonCurrentExpenses: nonCurrentExpenses,
      nonCurrentResult: nonCurrentResult,
      netResult: roundMoney(operatingResult + financialResult + nonCurrentResult),
    };
  }

  async findBilan(organizationId: number, year: number) {
    await this.checkYear(organizationId, year);
    const entries = await this.findAllEntries(organizationId);
    const yearEnd = `${year}-12-31`;
    const balances = buildBalances(entries, (date) => date <= yearEnd);
    const stock = await this.findStockChange(organizationId, year, balances);
    addToBalance(balances, stockAccounts.goodsInStock.code, stock.change);
    addToBalance(balances, stockAccounts.changeInStock.code, -stock.change);
    const names = this.findAccountNames(entries);

    // Result of this year = income − expenses of this year; earlier years go to retained earnings.
    const yearBalances = buildBalances(entries, (date) => date.startsWith(`${year}-`));
    addToBalance(yearBalances, stockAccounts.changeInStock.code, -stock.change);
    const netResult = roundMoney(-(sumPrefix(yearBalances, '6') + sumPrefix(yearBalances, '7')));
    const allResults = roundMoney(-(sumPrefix(balances, '6') + sumPrefix(balances, '7')));
    const retainedEarnings = roundMoney(allResults - netResult);

    // Fixed assets (class 2): gross value − accumulated depreciation (28xxx) = net value.
    const fixedAssets: FixedAssetLine[] = [];
    for (const [code, amount] of balances) {
      if (!code.startsWith('2') || code.startsWith('28') || amount === 0) {
        continue;
      }
      const depreciation = roundMoney(-(balances.get(`28${code.slice(1)}`) || 0));
      fixedAssets.push({
        code: code,
        label: names.get(code) || code,
        gross: amount,
        depreciation: depreciation,
        net: roundMoney(amount - depreciation),
      });
    }

    // Classes 3, 4 and 5 go by the side of their balance: debit = asset, credit = liability.
    const currentAssets: ReportLine[] = [];
    const cashAssets: ReportLine[] = [];
    const currentLiabilities: ReportLine[] = [];
    const cashLiabilities: ReportLine[] = [];
    const sortedCodes = [...balances.keys()].sort();
    for (const code of sortedCodes) {
      const amount = balances.get(code) || 0;
      if (amount === 0) {
        continue;
      }
      const line = { code: code, label: names.get(code) || code, amount: Math.abs(amount) };
      const isClass3or4 = code.startsWith('3') || code.startsWith('4');
      if (isClass3or4 && amount > 0) {
        currentAssets.push(line);
      }
      if (isClass3or4 && amount < 0) {
        currentLiabilities.push(line);
      }
      if (code.startsWith('5') && amount > 0) {
        cashAssets.push(line);
      }
      if (code.startsWith('5') && amount < 0) {
        cashLiabilities.push(line);
      }
    }

    // Equity (class 1): capital and other class-1 accounts, then the results.
    const equity: ReportLine[] = [];
    for (const code of sortedCodes) {
      const amount = balances.get(code) || 0;
      if (code.startsWith('1') && amount !== 0) {
        equity.push({ code: code, label: names.get(code) || code, amount: roundMoney(-amount) });
      }
    }
    if (retainedEarnings !== 0) {
      equity.push({ code: '116', label: 'Retained earnings (earlier years)', amount: retainedEarnings });
    }
    equity.push({ code: '119', label: 'Net result of the year', amount: netResult });

    const fixedAssetsTotal = sumLines(fixedAssets.map((asset) => ({ amount: asset.net })));
    const assetsTotal = roundMoney(fixedAssetsTotal + sumLines(currentAssets) + sumLines(cashAssets));
    const liabilitiesTotal = roundMoney(
      sumLines(equity) + sumLines(currentLiabilities) + sumLines(cashLiabilities),
    );

    return {
      year: year,
      date: yearEnd,
      isProvisional: stock.isProvisional,
      stockNote: stock.note,
      fixedAssets: fixedAssets,
      fixedAssetsTotal: fixedAssetsTotal,
      currentAssets: currentAssets,
      currentAssetsTotal: sumLines(currentAssets),
      cashAssets: cashAssets,
      cashAssetsTotal: sumLines(cashAssets),
      assetsTotal: assetsTotal,
      equity: equity,
      equityTotal: sumLines(equity),
      currentLiabilities: currentLiabilities,
      currentLiabilitiesTotal: sumLines(currentLiabilities),
      cashLiabilities: cashLiabilities,
      cashLiabilitiesTotal: sumLines(cashLiabilities),
      liabilitiesTotal: liabilitiesTotal,
      isBalanced: Math.abs(assetsTotal - liabilitiesTotal) < 0.005,
    };
  }

  private async checkYear(organizationId: number, year: number) {
    const years = await this.findYears(organizationId);
    if (!years.includes(year)) {
      throw new BadRequestException('No accounting for this year');
    }
  }

  // Every journal entry of the shop, from all the places that build them.
  private async findAllEntries(organizationId: number): Promise<JournalEntry[]> {
    const opening = await this.openingBalanceService.findOpeningEntries(organizationId);
    const stock = await this.stockCountService.findStockEntries(organizationId);
    const expenses = await this.accountingExpensesService.findExpenseEntries(organizationId);
    const trades = await this.accountingTradesService.findTradeEntries(organizationId);
    const vat = await this.accountingVatService.findVatEntries(organizationId);
    return [...opening, ...stock, ...expenses, ...trades, ...vat];
  }

  private findAccountNames(entries: JournalEntry[]): Map<string, string> {
    const names = new Map<string, string>();
    // The provisional stock change is not a journal line, so these names are added here.
    names.set(stockAccounts.goodsInStock.code, stockAccounts.goodsInStock.name);
    names.set(stockAccounts.changeInStock.code, stockAccounts.changeInStock.name);
    for (const entry of entries) {
      for (const line of entry.lines) {
        names.set(line.accountCode, line.accountName);
      }
    }
    return names;
  }

  // If the year is not closed by a 31 Dec count, the latest count of the year is used instead
  // (provisional): the stock in 3111 is moved to that value, against 6114. No count = no change.
  // `balances` must hold everything up to 31 Dec, so 3111 is the stock recorded so far.
  private async findStockChange(organizationId: number, year: number, balances: Balances) {
    const yearEnd = `${year}-12-31`;
    const counts = await this.stockCountsRepository.find({
      where: { organizationId: organizationId },
      order: { countDate: 'ASC' },
    });
    const countsOfYear = counts.filter((count) => toDay(count.countDate).startsWith(`${year}-`));

    const official = countsOfYear.find((count) => toDay(count.countDate) === yearEnd);
    if (official) {
      return { isProvisional: false, note: `Stock counted on ${yearEnd}.`, change: 0 };
    }

    if (countsOfYear.length === 0) {
      return {
        isProvisional: true,
        note: 'Provisional: no stock count this year (stock kept as last recorded).',
        change: 0,
      };
    }

    const latest = countsOfYear[countsOfYear.length - 1];
    const recordedStock = balances.get(stockAccounts.goodsInStock.code) || 0;
    const change = roundMoney(latest.stockValue - recordedStock);
    return {
      isProvisional: true,
      change: change,
      note: `Provisional: uses the stock count of ${toDay(latest.countDate)}. Count your stock on ${yearEnd} to close the year.`,
    };
  }
}
