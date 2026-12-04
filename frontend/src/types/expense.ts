export type ExpenseCategory = {
  id: string;
  name: string;
  icon: string;
  accountCode: string;
  defaultVatRate: number;
  defaultBehavior: string;
};

export type ApiExpenseCategory = {
  id: number;
  name: string;
  accountCode: string;
  defaultVatRate: number;
  defaultBehavior: string;
};

export type ChoiceOption = {
  value: string;
  label: string;
};

export type CostCenter = {
  id: string;
  name: string;
};

export type Allocation = {
  costCenterId: string;
  costCenterName: string;
  percentage: number;
  amount: number;
};

export type SplitPercentages = Record<string, string>;

export type Expense = {
  id: string;
  date: string;
  receiptNumber: string;
  supplier: string;
  note: string;

  isEquipment: boolean;
  usefulLifeYears: number;
  categoryName: string;
  accountCode: string;

  amountHT: number;
  vatRate: number;
  vatAmount: number;
  amountTTC: number;
  vatDeductible: boolean;
  costAmount: number;

  paymentStatus: string;
  paymentMethod: string;
  dueDate: string;
  paidAt?: string;
  costBehavior: string;

  chargeType: string;
  allocations: Allocation[];
};

export type ApiCostCenter = {
  id: number;
  name: string;
};

export type ApiAllocation = {
  costCenterId: number;
  costCenterName: string;
  percentage: number;
  amount: number;
};

export type ApiExpense = {
  id: number;
  date: string;
  receiptNumber: string | null;
  supplier: string | null;
  note: string | null;
  isEquipment: boolean;
  usefulLifeYears: number;
  categoryName: string;
  accountCode: string;
  amountHT: number;
  vatRate: number;
  vatAmount: number;
  amountTTC: number;
  vatDeductible: boolean;
  costAmount: number;
  paymentStatus: string;
  paymentMethod: string;
  dueDate: string | null;
  paidAt: string | null;
  costBehavior: string;
  chargeType: string;
  allocations: ApiAllocation[];
};

export type AllocationInput = {
  costCenterId: number;
  percentage: number;
};
