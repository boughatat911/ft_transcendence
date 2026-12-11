export type ChartAccount = {
  code: string;
  name: string;
};

export const expenseAccounts: ChartAccount[] = [
  { code: '6121', name: 'Raw materials purchased' },
  { code: '6122', name: 'Consumable materials and supplies purchased' },
  { code: '6123', name: 'Packaging purchased' },
  { code: '6125', name: 'Non-stored supplies (water, electricity)' },
  { code: '6131', name: 'Rent' },
  { code: '6133', name: 'Maintenance and repairs' },
  { code: '6134', name: 'Insurance' },
  { code: '6142', name: 'Transport and delivery' },
  { code: '6144', name: 'Advertising' },
  { code: '6145', name: 'Postage and telecommunications' },
  { code: '6147', name: 'Bank charges' },
  { code: '617', name: 'Staff costs' },
  { code: '618', name: 'Other operating expenses' },
  { code: '6583', name: 'Fines and penalties' },
];

export const equipmentAccounts: ChartAccount[] = [
  { code: '2332', name: 'Tools and equipment' },
  { code: '2340', name: 'Vehicles' },
  { code: '2351', name: 'Office furniture' },
  { code: '2352', name: 'Office equipment' },
  { code: '2355', name: 'IT equipment' },
  { code: '2356', name: 'Fixtures and fittings' },
];

// CGNC accounts used by the journal for sales, purchases of goods and payments.
// Fixed by law: never chosen by the user.
export const tradeAccounts = {
  customers: { code: '3421', name: 'Customers' },
  vatRecoverable: { code: '34552', name: 'Recoverable VAT on expenses' },
  suppliers: { code: '4411', name: 'Suppliers' },
  vatCharged: { code: '4455', name: 'VAT charged on sales' },
  bank: { code: '5141', name: 'Bank' },
  cash: { code: '5161', name: 'Cash' },
  purchasesOfGoods: { code: '6111', name: 'Purchases of goods for resale' },
  salesOfGoods: { code: '7111', name: 'Sales of goods in Morocco' },
};

// CGNC accounts of the monthly VAT settlement (déclaration de TVA).
export const vatSettlementAccounts = {
  vatCredit: { code: '3456', name: 'VAT credit' },
  vatDue: { code: '4456', name: 'VAT due' },
};

// CGNC capital accounts: the owner's money put into the shop at the start.
export const capitalAccounts = {
  soleOwner: { code: '1117', name: 'Individual capital' },
  company: { code: '1111', name: 'Share capital' },
};

// CGNC stock accounts (inventaire intermittent: stock is counted, then recorded).
export const stockAccounts = {
  goodsInStock: { code: '3111', name: 'Goods in stock' },
  changeInStock: { code: '6114', name: 'Change in stock of goods' },
};

// CGNC accounts used by the journal for expenses and equipment.
export const expenseJournalAccounts = {
  vatRecoverableOnAssets: { code: '34551', name: 'Recoverable VAT on fixed assets' },
  salariesPayable: { code: '4432', name: 'Salaries payable' },
  assetSuppliers: { code: '4481', name: 'Fixed asset suppliers' },
};

export function findChartAccount(code: string): ChartAccount {
  const all = [...expenseAccounts, ...equipmentAccounts];
  const found = all.find((account) => account.code === code);
  if (found) {
    return found;
  }
  return { code: code, name: 'Unknown account' };
}

// Depreciation: D 6193 each year / C the 28xxx account linked to the asset.
export const depreciationExpenseAccount: ChartAccount = { code: '6193', name: 'Depreciation expense' };

export const accumulatedDepreciationAccounts: Record<string, ChartAccount> = {
  '2332': { code: '28332', name: 'Accumulated depreciation – tools and equipment' },
  '2340': { code: '28340', name: 'Accumulated depreciation – vehicles' },
  '2351': { code: '28351', name: 'Accumulated depreciation – office furniture' },
  '2352': { code: '28352', name: 'Accumulated depreciation – office equipment' },
  '2355': { code: '28355', name: 'Accumulated depreciation – IT equipment' },
  '2356': { code: '28356', name: 'Accumulated depreciation – fixtures and fittings' },
};
