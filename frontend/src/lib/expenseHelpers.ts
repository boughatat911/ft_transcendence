import type { AllocationInput, ApiExpense, CostCenter, Expense, SplitPercentages } from "@/types/expense";

export function roundMoney(value: number): number {
  return Math.round(value * 100) / 100;
}

export function getVatAmount(amountHT: number, vatRate: number): number {
  return roundMoney((amountHT * vatRate) / 100);
}

export function getToday(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function getPercent(percentages: SplitPercentages, centerId: string): number {
  const value = percentages[centerId];
  if (value === undefined) {
    return 0;
  }
  return Number(value);
}

export function getSplitTotal(percentages: SplitPercentages, centers: CostCenter[]): number {
  const total = centers.reduce(
    (sum, center) => sum + getPercent(percentages, center.id),
    0
  );
  return roundMoney(total);
}

export function buildAllocationInputs(
  chargeType: string,
  directCenterId: string,
  percentages: SplitPercentages,
  centers: CostCenter[]
): AllocationInput[] {
  if (chargeType === "direct") {
    return [{ costCenterId: Number(directCenterId), percentage: 100 }];
  }

  if (chargeType === "indirect") {
    const usedCenters = centers.filter((center) => getPercent(percentages, center.id) > 0);
    return usedCenters.map((center) => ({
      costCenterId: Number(center.id),
      percentage: getPercent(percentages, center.id),
    }));
  }

  return [];
}

export function toExpense(saved: ApiExpense): Expense {
  return {
    ...saved,
    id: String(saved.id),
    receiptNumber: saved.receiptNumber || "",
    supplier: saved.supplier || "",
    note: saved.note || "",
    dueDate: saved.dueDate || saved.date,
    paidAt: saved.paidAt || "",
    allocations: saved.allocations.map((allocation) => ({
      ...allocation,
      costCenterId: String(allocation.costCenterId),
    })),
  };
}
