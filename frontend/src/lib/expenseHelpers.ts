import type { Allocation, CostCenter, SplitPercentages } from "@/types/expense";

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

export function buildAllocations(
  chargeType: string,
  directCenterId: string,
  percentages: SplitPercentages,
  centers: CostCenter[],
  costAmount: number
): Allocation[] {
  if (chargeType === "direct") {
    const center = centers.find((item) => item.id === directCenterId);
    if (!center) {
      return [];
    }
    return [
      { costCenterId: center.id, costCenterName: center.name, percentage: 100, amount: costAmount },
    ];
  }

  if (chargeType === "indirect") {
    const usedCenters = centers.filter((center) => getPercent(percentages, center.id) > 0);
    return usedCenters.map((center) => {
      const percentage = getPercent(percentages, center.id);
      return {
        costCenterId: center.id,
        costCenterName: center.name,
        percentage: percentage,
        amount: roundMoney((costAmount * percentage) / 100),
      };
    });
  }

  return [];
}
