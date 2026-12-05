import type {
  CashPayment,
  CostGroup,
  CostLine,
  Debt,
  PaymentMethodTotal,
} from "@/types/accounting";
import { paymentMethodOptions } from "@/data/expenseOptions";
import { roundMoney } from "@/lib/expenseHelpers";

export function sumDebts(debts: Debt[]): number {
  let total = 0;
  for (const debt of debts) {
    total = total + debt.amount;
  }
  return roundMoney(total);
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
