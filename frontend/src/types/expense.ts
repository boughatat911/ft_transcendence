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
  labelKey?: string;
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
  supplierId?: string;
  supplier: string;
  note: string;

  isEquipment: boolean;
  usefulLifeYears: number;
  depreciationRate?: number;
  categoryId?: string;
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

export type ApiSupplier = {
  id: number;
  name: string;
};

export type Supplier = {
  id: string;
  name: string;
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
  supplierId: number | null;
  supplier: string | null;
  note: string | null;
  isEquipment: boolean;
  usefulLifeYears: number;
  depreciationRate: number;
  categoryId: number | null;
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

export type ExpenseFormValues = {
  purchaseKind: string;
  categoryId: string;
  equipmentType: string;
  usefulLife: string;
  depreciationRate: string;
  amountHT: string;
  vatRate: string;
  vatDeductible: string;
  date: string;
  paymentStatus: string;
  paymentMethod: string;
  dueDate: string;
  costBehavior: string;
  chargeType: string;
  directCenterId: string;
  percentages: SplitPercentages;
  receiptNumber: string;
  supplierId: string;
  note: string;
};
