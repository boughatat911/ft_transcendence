import type {
  AllocationInput,
  ApiExpense,
  CostCenter,
  Expense,
  ExpenseFormValues,
  SplitPercentages,
} from "@/types/expense";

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
    supplierId: saved.supplierId === null ? "" : String(saved.supplierId),
    supplier: saved.supplier || "",
    note: saved.note || "",
    categoryId: saved.categoryId === null ? "" : String(saved.categoryId),
    dueDate: saved.dueDate || saved.date,
    paidAt: saved.paidAt || "",
    allocations: saved.allocations.map((allocation) => ({
      ...allocation,
      costCenterId: String(allocation.costCenterId),
    })),
  };
}

export function getEmptyFormValues(): ExpenseFormValues {
  return {
    purchaseKind: "expense",
    categoryId: "",
    equipmentType: "2355",
    usefulLife: "5",
    amountHT: "",
    vatRate: "20",
    vatDeductible: "",
    date: getToday(),
    paymentStatus: "paid",
    paymentMethod: "cash",
    dueDate: "",
    costBehavior: "variable",
    chargeType: "direct",
    directCenterId: "",
    percentages: {},
    receiptNumber: "",
    supplierId: "",
    note: "",
  };
}

export function getFormValuesFromExpense(expense: Expense): ExpenseFormValues {
  const percentages: SplitPercentages = {};
  for (const allocation of expense.allocations) {
    percentages[allocation.costCenterId] = String(allocation.percentage);
  }

  let directCenterId = "";
  if (expense.chargeType === "direct" && expense.allocations.length > 0) {
    directCenterId = expense.allocations[0].costCenterId;
  }

  return {
    purchaseKind: expense.isEquipment ? "equipment" : "expense",
    categoryId: expense.categoryId || "",
    equipmentType: expense.isEquipment ? expense.accountCode : "2355",
    usefulLife: expense.isEquipment ? String(expense.usefulLifeYears) : "5",
    amountHT: String(expense.amountHT),
    vatRate: String(expense.vatRate),
    vatDeductible: expense.vatDeductible ? "yes" : "no",
    date: expense.date,
    paymentStatus: expense.paymentStatus,
    paymentMethod: expense.paymentMethod,
    dueDate: expense.paymentStatus === "unpaid" ? expense.dueDate : "",
    costBehavior: expense.costBehavior,
    chargeType: expense.chargeType,
    directCenterId: directCenterId,
    percentages: expense.chargeType === "indirect" ? percentages : {},
    receiptNumber: expense.receiptNumber,
    supplierId: expense.supplierId || "",
    note: expense.note,
  };
}

export function getPaymentDate(expense: Expense): string {
  if (expense.paidAt) {
    return expense.paidAt;
  }
  return expense.date;
}
