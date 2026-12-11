import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Expense } from './entities/expense.entity.js';
import { PaymentStatus } from './expense.enums.js';
import { toDay } from './journal.js';
import type { JournalEntry } from './journal.js';
import { AccountingCostService } from './accounting-cost.service.js';
import { AccountingTradesService } from './accounting-trades.service.js';
import { StockCountService } from './stock-count.service.js';
import { stockAccounts, tradeAccounts } from './chart-of-accounts.js';

// The Financial page: what the shop still owes (debts) and the money already paid out.
// Built from expenses only for now; sales and purchases come in a later step.

function getLabel(expense: Expense): string {
  if (expense.note) {
    return expense.note;
  }
  return expense.categoryName;
}

function roundMoney(value: number): number {
  return Math.round(value * 100) / 100;
}

function getPaymentDate(expense: Expense): string {
  if (expense.paidAt) {
    return toDay(expense.paidAt);
  }
  return toDay(expense.date);
}

function getDueDate(expense: Expense): string {
  if (expense.dueDate) {
    return toDay(expense.dueDate);
  }
  return toDay(expense.date);
}

function getDaysBetween(from: string, to: string): number {
  const oneDay = 24 * 60 * 60 * 1000;
  return Math.round((Date.parse(to) - Date.parse(from)) / oneDay);
}

// overdue = late, week = within 7 days, month = within 30 days, later = after that.
function getDebtStatus(daysLeft: number): string {
  if (daysLeft < 0) {
    return 'overdue';
  }
  if (daysLeft <= 7) {
    return 'week';
  }
  if (daysLeft <= 30) {
    return 'month';
  }
  return 'later';
}

@Injectable()
export class AccountingFinancialService {
  constructor(
    @InjectRepository(Expense)
    private readonly expensesRepository: Repository<Expense>,
    private readonly accountingCostService: AccountingCostService,
    private readonly accountingTradesService: AccountingTradesService,
    private readonly stockCountService: StockCountService,
  ) {}

  // Break-even point for a period ("2026-12" = a month, "2026" = a year, "" = all time):
  // - sales: sales of goods without VAT (account 7111, refunds already taken off)
  // - variable costs: cost of the goods sold (purchases 6111 + change in stock 6114) + expenses marked "variable"
  //   (goods still on the shelf at the end were bought but not sold, so they are not a cost of these sales)
  // - fixed costs: expenses marked "fixed" + monthly depreciation of equipment
  // - margin rate = (sales − variable costs) ÷ sales
  // - break-even sales = fixed costs ÷ margin rate
  async findBreakEven(organizationId: number, period: string) {
    if (!/^(\d{4}(-\d{2})?)?$/.test(period)) {
      throw new BadRequestException('The period must look like 2026-12, 2026, or be empty');
    }

    let sales = 0;
    let goodsPurchases = 0;
    const tradeEntries = await this.accountingTradesService.findTradeEntries(organizationId);
    for (const entry of tradeEntries) {
      if (!entry.date.startsWith(period)) {
        continue;
      }
      for (const line of entry.lines) {
        if (line.accountCode === tradeAccounts.salesOfGoods.code) {
          sales = sales + line.credit - line.debit;
        }
        if (line.accountCode === tradeAccounts.purchasesOfGoods.code) {
          goodsPurchases = goodsPurchases + line.debit - line.credit;
        }
      }
    }

    // Change in stock (6114) from the stock counts: opening stock − closing stock.
    // Example: stock 30,000 → 45,000 gives −15,000 (15,000 of the purchases were not sold).
    let stockChange = 0;
    const stockEntries = await this.stockCountService.findStockEntries(organizationId);
    for (const entry of stockEntries) {
      if (!entry.date.startsWith(period)) {
        continue;
      }
      for (const line of entry.lines) {
        if (line.accountCode === stockAccounts.changeInStock.code) {
          stockChange = stockChange + line.debit - line.credit;
        }
      }
    }

    let fixedCosts = 0;
    let variableExpenses = 0;
    const costSummary = await this.accountingCostService.findCostSummary(organizationId);
    for (const line of costSummary.costLines) {
      if (!line.date.startsWith(period)) {
        continue;
      }
      if (line.behavior === 'fixed') {
        fixedCosts = fixedCosts + line.amount;
      } else {
        variableExpenses = variableExpenses + line.amount;
      }
    }

    sales = roundMoney(sales);
    const variableCosts = roundMoney(goodsPurchases + stockChange + variableExpenses);
    const margin = roundMoney(sales - variableCosts);

    // No sales, or variable costs eat all the sales: there is no break-even to compute.
    let marginRate = 0;
    let breakEvenSales = 0;
    if (sales > 0 && margin > 0) {
      marginRate = Math.round((margin / sales) * 1000) / 10;
      breakEvenSales = roundMoney(fixedCosts / (margin / sales));
    }

    return {
      period: period,
      sales: sales,
      goodsPurchases: roundMoney(goodsPurchases),
      stockChange: roundMoney(stockChange),
      variableExpenses: roundMoney(variableExpenses),
      variableCosts: variableCosts,
      margin: margin,
      marginRate: marginRate,
      fixedCosts: roundMoney(fixedCosts),
      breakEvenSales: breakEvenSales,
      isReached: marginRate > 0 && sales >= breakEvenSales,
    };
  }

  async findFinancialSummary(organizationId: number) {
    const expenses = await this.expensesRepository.find({
      where: { organizationId: organizationId },
    });
    const today = new Date().toISOString().slice(0, 10);

    const debts = this.buildDebts(expenses, today);
    const tradeEntries = await this.accountingTradesService.findTradeEntries(organizationId);
    return {
      debts: debts,
      supplierDebts: this.buildSupplierDebts(debts),
      payments: this.buildPayments(expenses),
      monthlyCashOut: this.buildMonthlyCashOut(expenses),
      receipts: this.buildReceipts(tradeEntries),
      customersOwe: this.sumCustomerDebts(tradeEntries),
    };
  }

  // Money in from sales: each "payment received" puts money in cash (5161) or bank (5141);
  // each refund takes it back out (shown as a negative amount).
  private buildReceipts(tradeEntries: JournalEntry[]) {
    const receipts: { id: string; date: string; reference: string; label: string; method: string; amount: number }[] =
      [];

    for (const entry of tradeEntries) {
      const isSalePayment = entry.id.startsWith('sale-') && entry.id.endsWith('-payment');
      const isRefund = entry.id.startsWith('refund-');
      if (!isSalePayment && !isRefund) {
        continue;
      }
      for (const line of entry.lines) {
        const isCash = line.accountCode === tradeAccounts.cash.code;
        const isBank = line.accountCode === tradeAccounts.bank.code;
        if (!isCash && !isBank) {
          continue;
        }
        receipts.push({
          id: entry.id,
          date: entry.date,
          reference: entry.reference,
          label: entry.label,
          method: isCash ? 'cash' : 'bank',
          amount: roundMoney(line.debit - line.credit),
        });
      }
    }

    receipts.sort((a, b) => a.date.localeCompare(b.date));
    return receipts;
  }

  // What customers still owe: the balance of account 3421 (sales not paid yet).
  private sumCustomerDebts(tradeEntries: JournalEntry[]): number {
    let total = 0;
    for (const entry of tradeEntries) {
      for (const line of entry.lines) {
        if (line.accountCode === tradeAccounts.customers.code) {
          total = total + line.debit - line.credit;
        }
      }
    }
    return roundMoney(total);
  }

  private buildDebts(expenses: Expense[], today: string) {
    const unpaid = expenses.filter((expense) => expense.paymentStatus === PaymentStatus.UNPAID);

    const debts = unpaid.map((expense) => {
      const dueDate = getDueDate(expense);
      const daysLeft = getDaysBetween(today, dueDate);
      return {
        id: String(expense.id),
        supplier: expense.supplier ? expense.supplier : 'Unknown supplier',
        label: getLabel(expense),
        invoiceDate: toDay(expense.date),
        dueDate: dueDate,
        amount: expense.amountTTC,
        daysLeft: daysLeft,
        status: getDebtStatus(daysLeft),
      };
    });

    debts.sort((a, b) => a.dueDate.localeCompare(b.dueDate));
    return debts;
  }

  private buildSupplierDebts(debts: { supplier: string; amount: number }[]) {
    const suppliers: { supplier: string; total: number; count: number }[] = [];

    for (const debt of debts) {
      let supplier = suppliers.find((item) => item.supplier === debt.supplier);
      if (!supplier) {
        supplier = { supplier: debt.supplier, total: 0, count: 0 };
        suppliers.push(supplier);
      }
      supplier.total = roundMoney(supplier.total + debt.amount);
      supplier.count = supplier.count + 1;
    }

    suppliers.sort((a, b) => b.total - a.total);
    return suppliers;
  }

  private buildPayments(expenses: Expense[]) {
    const paid = expenses.filter((expense) => expense.paymentStatus === PaymentStatus.PAID);

    const payments = paid.map((expense) => ({
      id: String(expense.id),
      date: getPaymentDate(expense),
      label: getLabel(expense),
      method: expense.paymentMethod,
      amount: expense.amountTTC,
    }));

    payments.sort((a, b) => a.date.localeCompare(b.date));
    return payments;
  }

  // Paid expenses count in the month they were paid; unpaid ones in the month they are due.
  private buildMonthlyCashOut(expenses: Expense[]) {
    const months: { month: string; paid: number; planned: number }[] = [];

    for (const expense of expenses) {
      const isPaid = expense.paymentStatus === PaymentStatus.PAID;
      let month = getDueDate(expense).slice(0, 7);
      if (isPaid) {
        month = getPaymentDate(expense).slice(0, 7);
      }

      let row = months.find((item) => item.month === month);
      if (!row) {
        row = { month: month, paid: 0, planned: 0 };
        months.push(row);
      }
      if (isPaid) {
        row.paid = roundMoney(row.paid + expense.amountTTC);
      } else {
        row.planned = roundMoney(row.planned + expense.amountTTC);
      }
    }

    months.sort((a, b) => a.month.localeCompare(b.month));
    return months;
  }
}
