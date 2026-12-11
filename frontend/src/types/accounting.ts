export type AccountingSection = {
  id: string;
  title: string;
  description: string;
  href: string;
  image: string;
  imageAlt: string;
};

export type SelectOption = {
  value: string;
  label: string;
};

export type JournalLine = {
  accountCode: string;
  accountName: string;
  debit: number;
  credit: number;
};

export type JournalEntry = {
  id: string;
  date: string;
  reference: string;
  label: string;
  lines: JournalLine[];
};

export type LedgerLine = {
  id: string;
  date: string;
  reference: string;
  label: string;
  debit: number;
  credit: number;
  balance: number;
};

export type LedgerAccount = {
  accountCode: string;
  accountName: string;
  lines: LedgerLine[];
  totalDebit: number;
  totalCredit: number;
  balance: number;
};

export type FixedAsset = {
  id: string;
  name: string;
  accountCode: string;
  purchaseDate: string;
  cost: number;
  usefulLifeYears: number;
  depreciationRate: number;
  yearlyDepreciation: number;
  thisYearDepreciation: number;
  accumulatedDepreciation: number;
  netValue: number;
};

export type Activity = {
  id: string;
  name: string;
};

export type CostLine = {
  id: string;
  date: string;
  label: string;
  accountCode: string;
  accountName: string;
  activityId: string;
  activityName: string;
  kind: string;
  behavior: string;
  source: string;
  amount: number;
};

export type ExcludedCharge = {
  id: string;
  date: string;
  label: string;
  accountCode: string;
  amount: number;
};

export type DistributionRow = {
  id: string;
  kind: string;
  accountCode: string;
  accountName: string;
  amounts: Record<string, number>;
  total: number;
};

export type ActivityTotal = {
  id: string;
  name: string;
  direct: number;
  indirect: number;
  fixed: number;
  variable: number;
  total: number;
  share: number;
  lines: CostLine[];
};

export type Reconciliation = {
  generalCharges: number;
  excluded: number;
  generalDepreciation: number;
  spreadDepreciation: number;
  expectedCost: number;
  costTotal: number;
  isMatching: boolean;
};

export type Debt = {
  id: string;
  supplier: string;
  label: string;
  invoiceDate: string;
  dueDate: string;
  amount: number;
  daysLeft: number;
  status: string;
};

export type SupplierDebt = {
  supplier: string;
  total: number;
  count: number;
};

export type CashPayment = {
  id: string;
  date: string;
  label: string;
  method: string;
  amount: number;
};

export type PaymentMethodTotal = {
  method: string;
  label: string;
  amount: number;
};

export type MonthlyCashOut = {
  month: string;
  label: string;
  paid: number;
  planned: number;
};

export type CostGroup = {
  accountCode: string;
  accountName: string;
  amount: number;
};

export type OpeningBalance = {
  id: number;
  legalForm: "sole_owner" | "company";
  startDate: string;
  cashAmount: number;
  bankAmount: number;
};

export type Receipt = {
  id: string;
  date: string;
  reference: string;
  label: string;
  method: string;
  amount: number;
};

export type FinancialSummary = {
  receipts: Receipt[];
  customersOwe: number;
  debts: Debt[];
  supplierDebts: SupplierDebt[];
  payments: CashPayment[];
  monthlyCashOut: MonthlyCashOut[];
};

export type CostSummary = {
  costLines: CostLine[];
  excludedCharges: ExcludedCharge[];
};

export type StockCount = {
  id: number;
  countDate: string;
  stockValue: number;
};

export type InventoryValue = {
  date: string;
  productCount: number;
  value: number;
};

export type ReportLine = {
  code: string;
  label: string;
  amount: number;
};

export type CpcReport = {
  year: number;
  isProvisional: boolean;
  stockNote: string;
  operatingIncome: ReportLine[];
  operatingIncomeTotal: number;
  operatingExpenses: ReportLine[];
  operatingExpensesTotal: number;
  operatingResult: number;
  financialIncome: number;
  financialExpenses: number;
  financialResult: number;
  nonCurrentIncome: number;
  nonCurrentExpenses: number;
  nonCurrentResult: number;
  netResult: number;
};

export type BilanFixedAsset = {
  code: string;
  label: string;
  gross: number;
  depreciation: number;
  net: number;
};

export type BilanReport = {
  year: number;
  date: string;
  isProvisional: boolean;
  stockNote: string;
  fixedAssets: BilanFixedAsset[];
  fixedAssetsTotal: number;
  currentAssets: ReportLine[];
  currentAssetsTotal: number;
  cashAssets: ReportLine[];
  cashAssetsTotal: number;
  assetsTotal: number;
  equity: ReportLine[];
  equityTotal: number;
  currentLiabilities: ReportLine[];
  currentLiabilitiesTotal: number;
  cashLiabilities: ReportLine[];
  cashLiabilitiesTotal: number;
  liabilitiesTotal: number;
  isBalanced: boolean;
};

export type BreakEven = {
  period: string;
  sales: number;
  goodsPurchases: number;
  stockChange: number;
  variableExpenses: number;
  variableCosts: number;
  margin: number;
  marginRate: number;
  fixedCosts: number;
  breakEvenSales: number;
  isReached: boolean;
};

// One monthly VAT declaration (from GET /expenses/accounting/vat).
export type VatMonth = {
  period: string;
  isClosed: boolean;
  vatCharged: number;
  vatRecoverableOnAssets: number;
  vatRecoverableOnExpenses: number;
  creditFromLastMonth: number;
  vatDue: number;
  creditToNextMonth: number;
};
