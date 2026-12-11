import type { ChoiceOption, CostCenter, ExpenseCategory } from "@/types/expense";

export const defaultCategories: ExpenseCategory[] = [
  { id: "rent", name: "Rent", icon: "🏠", accountCode: "6131", defaultVatRate: 0, defaultBehavior: "fixed" },
  { id: "electricity", name: "Electricity & water", icon: "⚡", accountCode: "6125", defaultVatRate: 14, defaultBehavior: "fixed" },
  { id: "internet", name: "Internet & phone", icon: "📶", accountCode: "6145", defaultVatRate: 20, defaultBehavior: "fixed" },
  { id: "delivery", name: "Delivery", icon: "🚚", accountCode: "6142", defaultVatRate: 14, defaultBehavior: "variable" },
  { id: "ads", name: "Advertising", icon: "📢", accountCode: "6144", defaultVatRate: 20, defaultBehavior: "variable" },
  { id: "repairs", name: "Repairs", icon: "🔧", accountCode: "6133", defaultVatRate: 20, defaultBehavior: "variable" },
  { id: "bank", name: "Bank fees", icon: "🏦", accountCode: "6147", defaultVatRate: 10, defaultBehavior: "variable" },
  { id: "salaries", name: "Salaries", icon: "👤", accountCode: "617", defaultVatRate: 0, defaultBehavior: "fixed" },
  { id: "insurance", name: "Insurance", icon: "🛡️", accountCode: "6134", defaultVatRate: 0, defaultBehavior: "fixed" },
  { id: "other", name: "Other", icon: "📦", accountCode: "618", defaultVatRate: 20, defaultBehavior: "variable" },
];

export const defaultCostCenters: CostCenter[] = [
  { id: "store", name: "Store" },
  { id: "online", name: "Online sales" },
];

export const expenseAccountOptions: ChoiceOption[] = [
  { value: "6131", label: "Rent" },
  { value: "6125", label: "Water & electricity" },
  { value: "6121", label: "Raw materials" },
  { value: "6122", label: "Consumable supplies" },
  { value: "6123", label: "Packaging" },
  { value: "6145", label: "Phone & internet" },
  { value: "6142", label: "Transport & delivery" },
  { value: "6144", label: "Advertising" },
  { value: "6133", label: "Repairs & maintenance" },
  { value: "6134", label: "Insurance" },
  { value: "6147", label: "Bank fees" },
  { value: "617", label: "Staff" },
  { value: "6583", label: "Fines & penalties" },
  { value: "618", label: "Other" },
];

export const purchaseKindOptions: ChoiceOption[] = [
  { value: "expense", label: "An expense (rent, bills, services...)" },
  { value: "equipment", label: "Equipment (kept more than 1 year)" },
];

export const equipmentTypeOptions: ChoiceOption[] = [
  { value: "2355", label: "Computer & IT" },
  { value: "2351", label: "Furniture" },
  { value: "2352", label: "Office equipment" },
  { value: "2332", label: "Tools & machines" },
  { value: "2340", label: "Vehicle" },
  { value: "2356", label: "Shop fittings" },
];

export const vatRateOptions: ChoiceOption[] = [
  { value: "0", label: "0%" },
  { value: "7", label: "7%" },
  { value: "10", label: "10%" },
  { value: "14", label: "14%" },
  { value: "20", label: "20%" },
];

export const yesNoOptions: ChoiceOption[] = [
  { value: "yes", label: "Yes" },
  { value: "no", label: "No" },
];

export const paymentStatusOptions: ChoiceOption[] = [
  { value: "paid", label: "Yes, paid" },
  { value: "unpaid", label: "Not yet" },
];

export const paymentMethodOptions: ChoiceOption[] = [
  { value: "cash", label: "Cash" },
  { value: "card", label: "Card" },
  { value: "transfer", label: "Transfer" },
  { value: "check", label: "Check" },
];

export const costBehaviorOptions: ChoiceOption[] = [
  { value: "fixed", label: "Fixed (same every month)" },
  { value: "variable", label: "Variable (changes with activity)" },
];

export const chargeTypeOptions: ChoiceOption[] = [
  { value: "direct", label: "One activity only" },
  { value: "indirect", label: "Shared between activities" },
  { value: "excluded", label: "Not a business cost (e.g. fines)" },
];
