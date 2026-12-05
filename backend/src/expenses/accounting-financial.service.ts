import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Expense } from './entities/expense.entity.js';
import { PaymentStatus } from './expense.enums.js';
import { toDay } from './journal.js';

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
  ) {}

  async findFinancialSummary(organizationId: number) {
    const expenses = await this.expensesRepository.find({
      where: { organizationId: organizationId },
    });
    const today = new Date().toISOString().slice(0, 10);

    const debts = this.buildDebts(expenses, today);
    return {
      debts: debts,
      supplierDebts: this.buildSupplierDebts(debts),
      payments: this.buildPayments(expenses),
      monthlyCashOut: this.buildMonthlyCashOut(expenses),
    };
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
