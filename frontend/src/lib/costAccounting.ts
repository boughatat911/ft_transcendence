import type { Allocation, Expense } from "@/types/expense";
import type {
  Activity,
  ActivityTotal,
  CostLine,
  DistributionRow,
  ExcludedCharge,
  JournalEntry,
  Reconciliation,
} from "@/types/accounting";
import { chartOfAccounts } from "@/data/chartOfAccounts";
import { roundMoney } from "@/lib/expenseHelpers";
import { sumAccounts } from "@/lib/generalAccounting";

export function splitAmount(amount: number, allocations: Allocation[]): number[] {
  const parts: number[] = [];
  let given = 0;

  for (let i = 0; i < allocations.length; i++) {
    const isLast = i === allocations.length - 1;
    let part = roundMoney((amount * allocations[i].percentage) / 100);
    if (isLast) {
      part = roundMoney(amount - given);
    }
    parts.push(part);
    given = roundMoney(given + part);
  }

  return parts;
}

function getCostAccountName(expense: Expense, accountCode: string): string {
  const account = chartOfAccounts.find((item) => item.code === accountCode);
  return account ? account.name : expense.categoryName;
}

function getLabel(expense: Expense): string {
  return expense.note !== "" ? expense.note : expense.categoryName;
}

function buildExpenseLines(expense: Expense): CostLine[] {
  const parts = splitAmount(expense.costAmount, expense.allocations);
  const lines: CostLine[] = [];

  for (let i = 0; i < expense.allocations.length; i++) {
    const allocation = expense.allocations[i];
    lines.push({
      id: `${expense.id}-${allocation.costCenterId}`,
      date: expense.date,
      label: getLabel(expense),
      accountCode: expense.accountCode,
      accountName: getCostAccountName(expense, expense.accountCode),
      activityId: allocation.costCenterId,
      activityName: allocation.costCenterName,
      kind: expense.chargeType,
      behavior: expense.costBehavior,
      source: "expense",
      amount: parts[i],
    });
  }

  return lines;
}

function buildMonthlyDepreciationLines(expense: Expense, today: string): CostLine[] {
  const totalMonths = expense.usefulLifeYears * 12;
  if (totalMonths <= 0) {
    return [];
  }

  const monthlyAmount = roundMoney(expense.costAmount / totalMonths);
  const currentMonth = today.slice(0, 7);
  const lines: CostLine[] = [];
  let year = Number(expense.date.slice(0, 4));
  let month = Number(expense.date.slice(5, 7));

  for (let count = 0; count < totalMonths; count++) {
    const monthText = `${year}-${String(month).padStart(2, "0")}`;
    if (monthText > currentMonth) {
      break;
    }

    const parts = splitAmount(monthlyAmount, expense.allocations);
    for (let i = 0; i < expense.allocations.length; i++) {
      const allocation = expense.allocations[i];
      lines.push({
        id: `${expense.id}-depreciation-${monthText}-${allocation.costCenterId}`,
        date: `${monthText}-01`,
        label: `Depreciation — ${getLabel(expense)}`,
        accountCode: "6193",
        accountName: "Depreciation expense",
        activityId: allocation.costCenterId,
        activityName: allocation.costCenterName,
        kind: expense.chargeType,
        behavior: "fixed",
        source: "depreciation",
        amount: parts[i],
      });
    }

    month = month + 1;
    if (month > 12) {
      month = 1;
      year = year + 1;
    }
  }

  return lines;
}

export function buildCostLines(expenses: Expense[], today: string): CostLine[] {
  const lines: CostLine[] = [];

  for (const expense of expenses) {
    if (expense.chargeType === "excluded") {
      continue;
    }
    if (expense.isEquipment) {
      lines.push(...buildMonthlyDepreciationLines(expense, today));
    } else {
      lines.push(...buildExpenseLines(expense));
    }
  }

  lines.sort((a, b) => a.date.localeCompare(b.date));
  return lines;
}

export function buildExcludedCharges(expenses: Expense[]): ExcludedCharge[] {
  const excluded = expenses.filter(
    (expense) => expense.chargeType === "excluded" && !expense.isEquipment
  );
  return excluded.map((expense) => ({
    id: expense.id,
    date: expense.date,
    label: getLabel(expense),
    accountCode: expense.accountCode,
    amount: expense.costAmount,
  }));
}

export function sumCostLines(lines: CostLine[]): number {
  let total = 0;
  for (const line of lines) {
    total = total + line.amount;
  }
  return roundMoney(total);
}

export function sumExcluded(charges: ExcludedCharge[]): number {
  let total = 0;
  for (const charge of charges) {
    total = total + charge.amount;
  }
  return roundMoney(total);
}

export function getActivities(lines: CostLine[]): Activity[] {
  const activities: Activity[] = [];
  for (const line of lines) {
    const known = activities.find((activity) => activity.id === line.activityId);
    if (!known) {
      activities.push({ id: line.activityId, name: line.activityName });
    }
  }
  activities.sort((a, b) => a.name.localeCompare(b.name));
  return activities;
}

export function getActivityTotals(lines: CostLine[], activities: Activity[]): ActivityTotal[] {
  const grandTotal = sumCostLines(lines);

  const totals = activities.map((activity) => {
    const activityLines = lines.filter((line) => line.activityId === activity.id);
    const total = sumCostLines(activityLines);
    return {
      id: activity.id,
      name: activity.name,
      direct: sumCostLines(activityLines.filter((line) => line.kind === "direct")),
      indirect: sumCostLines(activityLines.filter((line) => line.kind === "indirect")),
      fixed: sumCostLines(activityLines.filter((line) => line.behavior === "fixed")),
      variable: sumCostLines(activityLines.filter((line) => line.behavior === "variable")),
      total: total,
      share: grandTotal > 0 ? roundMoney((total / grandTotal) * 100) : 0,
      lines: activityLines,
    };
  });

  totals.sort((a, b) => b.total - a.total);
  return totals;
}

export function buildDistributionTable(lines: CostLine[]): DistributionRow[] {
  const rows: DistributionRow[] = [];

  for (const line of lines) {
    const rowId = `${line.kind}-${line.accountCode}`;
    let row = rows.find((item) => item.id === rowId);
    if (!row) {
      row = {
        id: rowId,
        kind: line.kind,
        accountCode: line.accountCode,
        accountName: line.accountName,
        amounts: {},
        total: 0,
      };
      rows.push(row);
    }

    const previous = row.amounts[line.activityId] || 0;
    row.amounts[line.activityId] = roundMoney(previous + line.amount);
    row.total = roundMoney(row.total + line.amount);
  }

  rows.sort((a, b) => {
    if (a.kind !== b.kind) {
      return a.kind === "direct" ? -1 : 1;
    }
    return a.accountCode.localeCompare(b.accountCode);
  });
  return rows;
}

export function getRowAmount(row: DistributionRow, activityId: string): number {
  const amount = row.amounts[activityId];
  if (amount === undefined) {
    return 0;
  }
  return amount;
}

export function getReconciliation(
  periodEntries: JournalEntry[],
  periodLines: CostLine[],
  periodExcluded: ExcludedCharge[]
): Reconciliation {
  const generalCharges = sumAccounts(periodEntries, "6");
  const excluded = sumExcluded(periodExcluded);
  const generalDepreciation = sumAccounts(periodEntries, "6193");
  const spreadDepreciation = sumCostLines(periodLines.filter((line) => line.source === "depreciation"));
  const expectedCost = roundMoney(generalCharges - excluded - generalDepreciation + spreadDepreciation);
  const costTotal = sumCostLines(periodLines);

  return {
    generalCharges: generalCharges,
    excluded: excluded,
    generalDepreciation: generalDepreciation,
    spreadDepreciation: spreadDepreciation,
    expectedCost: expectedCost,
    costTotal: costTotal,
    isMatching: expectedCost === costTotal,
  };
}
