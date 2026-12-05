import type {
  Activity,
  ActivityTotal,
  CostLine,
  DistributionRow,
  ExcludedCharge,
  JournalEntry,
  Reconciliation,
} from "@/types/accounting";
import { roundMoney } from "@/lib/expenseHelpers";
import { sumAccounts } from "@/lib/generalAccounting";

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
