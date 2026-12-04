import type { Expense } from "@/types/expense";
import type {
  CashPayment,
  CostGroup,
  CostLine,
  Debt,
  MonthlyCashOut,
  PaymentMethodTotal,
  SupplierDebt,
} from "@/types/accounting";
import { paymentMethodOptions } from "@/data/expenseOptions";
import { getPaymentDate, roundMoney } from "@/lib/expenseHelpers";
import { getMonthLabel } from "@/lib/generalAccounting";

function getLabel(expense: Expense): string {
  return expense.note !== "" ? expense.note : expense.categoryName;
}

function toDayNumber(date: string): number {
  const year = Number(date.slice(0, 4));
  const month = Number(date.slice(5, 7));
  const day = Number(date.slice(8, 10));
  return Date.UTC(year, month - 1, day) / 86400000;
}

export function getDaysBetween(from: string, to: string): number {
  return toDayNumber(to) - toDayNumber(from);
}

function getDebtStatus(daysLeft: number): string {
  if (daysLeft < 0) {
    return "overdue";
  }
  if (daysLeft <= 7) {
    return "week";
  }
  if (daysLeft <= 30) {
    return "month";
  }
  return "later";
}

export function buildDebts(expenses: Expense[], today: string): Debt[] {
  const unpaid = expenses.filter((expense) => expense.paymentStatus === "unpaid");

  const debts = unpaid.map((expense) => {
    const daysLeft = getDaysBetween(today, expense.dueDate);
    return {
      id: expense.id,
      supplier: expense.supplier !== "" ? expense.supplier : "Unknown supplier",
      label: getLabel(expense),
      invoiceDate: expense.date,
      dueDate: expense.dueDate,
      amount: expense.amountTTC,
      daysLeft: daysLeft,
      status: getDebtStatus(daysLeft),
    };
  });

  debts.sort((a, b) => a.dueDate.localeCompare(b.dueDate));
  return debts;
}

export function sumDebts(debts: Debt[]): number {
  let total = 0;
  for (const debt of debts) {
    total = total + debt.amount;
  }
  return roundMoney(total);
}

export function getSupplierDebts(debts: Debt[]): SupplierDebt[] {
  const suppliers: SupplierDebt[] = [];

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

export function buildPayments(expenses: Expense[]): CashPayment[] {
  const paid = expenses.filter((expense) => expense.paymentStatus === "paid");
  return paid.map((expense) => ({
    id: expense.id,
    date: getPaymentDate(expense),
    label: getLabel(expense),
    method: expense.paymentMethod,
    amount: expense.amountTTC,
  }));
}

export function sumPayments(payments: CashPayment[]): number {
  let total = 0;
  for (const payment of payments) {
    total = total + payment.amount;
  }
  return roundMoney(total);
}

export function getPaymentMethodTotals(payments: CashPayment[]): PaymentMethodTotal[] {
  const totals = paymentMethodOptions.map((option) => {
    const methodPayments = payments.filter((payment) => payment.method === option.value);
    return {
      method: option.value,
      label: option.label,
      amount: sumPayments(methodPayments),
    };
  });
  return totals.filter((total) => total.amount > 0);
}

export function buildMonthlyCashOut(expenses: Expense[]): MonthlyCashOut[] {
  const months: MonthlyCashOut[] = [];

  for (const expense of expenses) {
    const isPaid = expense.paymentStatus === "paid";
    const month = isPaid ? getPaymentDate(expense).slice(0, 7) : expense.dueDate.slice(0, 7);

    let row = months.find((item) => item.month === month);
    if (!row) {
      row = { month: month, label: getMonthLabel(month), paid: 0, planned: 0 };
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

export function groupCostsByAccount(lines: CostLine[], behavior: string): CostGroup[] {
  const groups: CostGroup[] = [];

  for (const line of lines) {
    if (line.behavior !== behavior) {
      continue;
    }
    let group = groups.find((item) => item.accountCode === line.accountCode);
    if (!group) {
      group = { accountCode: line.accountCode, accountName: line.accountName, amount: 0 };
      groups.push(group);
    }
    group.amount = roundMoney(group.amount + line.amount);
  }

  groups.sort((a, b) => b.amount - a.amount);
  return groups;
}

export function getBreakEvenSales(fixedCosts: number, marginRate: number): number {
  if (marginRate <= 0) {
    return 0;
  }
  return roundMoney(fixedCosts / (marginRate / 100));
}
