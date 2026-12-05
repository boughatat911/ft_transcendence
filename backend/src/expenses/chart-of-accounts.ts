export type ChartAccount = {
  code: string;
  name: string;
};

export const expenseAccounts: ChartAccount[] = [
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
