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
  { value: "6131", label: "Rent", labelKey: "empExp.accRent" },
  { value: "6125", label: "Water & electricity", labelKey: "empExp.accWaterElectricity" },
  { value: "6121", label: "Raw materials", labelKey: "empExp.accRawMaterials" },
  { value: "6122", label: "Consumable supplies", labelKey: "empExp.accConsumableSupplies" },
  { value: "6123", label: "Packaging", labelKey: "empExp.accPackaging" },
  { value: "6145", label: "Phone & internet", labelKey: "empExp.accPhoneInternet" },
  { value: "6142", label: "Transport & delivery", labelKey: "empExp.accTransportDelivery" },
  { value: "6144", label: "Advertising", labelKey: "empExp.accAdvertising" },
  { value: "6133", label: "Repairs & maintenance", labelKey: "empExp.accRepairsMaintenance" },
  { value: "6134", label: "Insurance", labelKey: "empExp.accInsurance" },
  { value: "6147", label: "Bank fees", labelKey: "empExp.accBankFees" },
  { value: "617", label: "Staff", labelKey: "empExp.accStaff" },
  { value: "6583", label: "Fines & penalties", labelKey: "empExp.accFinesPenalties" },
  { value: "618", label: "Other", labelKey: "empExp.accOther" },
];

export const purchaseKindOptions: ChoiceOption[] = [
  { value: "expense", label: "An expense (rent, bills, services...)", labelKey: "empExp.kindExpense" },
  { value: "equipment", label: "Equipment (kept more than 1 year)", labelKey: "empExp.kindEquipment" },
];

export const equipmentTypeOptions: ChoiceOption[] = [
  { value: "2355", label: "Computer & IT", labelKey: "empExp.equipComputerIT" },
  { value: "2351", label: "Furniture", labelKey: "empExp.equipFurniture" },
  { value: "2352", label: "Office equipment", labelKey: "empExp.equipOfficeEquipment" },
  { value: "2332", label: "Tools & machines", labelKey: "empExp.equipToolsMachines" },
  { value: "2340", label: "Vehicle", labelKey: "empExp.equipVehicle" },
  { value: "2356", label: "Shop fittings", labelKey: "empExp.equipShopFittings" },
];

export const vatRateOptions: ChoiceOption[] = [
  { value: "0", label: "0%" },
  { value: "7", label: "7%" },
  { value: "10", label: "10%" },
  { value: "14", label: "14%" },
  { value: "20", label: "20%" },
];

export const yesNoOptions: ChoiceOption[] = [
  { value: "yes", label: "Yes", labelKey: "empExp.yes" },
  { value: "no", label: "No", labelKey: "empExp.no" },
];

export const paymentStatusOptions: ChoiceOption[] = [
  { value: "paid", label: "Yes, paid", labelKey: "empExp.statusPaid" },
  { value: "unpaid", label: "Not yet", labelKey: "empExp.statusUnpaid" },
];

export const paymentMethodOptions: ChoiceOption[] = [
  { value: "cash", label: "Cash", labelKey: "empExp.methodCash" },
  { value: "card", label: "Card", labelKey: "empExp.methodCard" },
  { value: "transfer", label: "Transfer", labelKey: "empExp.methodTransfer" },
  { value: "check", label: "Check", labelKey: "empExp.methodCheck" },
];

export const costBehaviorOptions: ChoiceOption[] = [
  { value: "fixed", label: "Fixed (same every month)", labelKey: "empExp.behaviorFixed" },
  { value: "variable", label: "Variable (changes with activity)", labelKey: "empExp.behaviorVariable" },
];

export const chargeTypeOptions: ChoiceOption[] = [
  { value: "direct", label: "One activity only", labelKey: "empExp.chargeDirect" },
  { value: "indirect", label: "Shared between activities", labelKey: "empExp.chargeIndirect" },
  { value: "excluded", label: "Not a business cost (e.g. fines)", labelKey: "empExp.chargeExcluded" },
];
