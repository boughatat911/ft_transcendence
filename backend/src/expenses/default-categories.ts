import { CostBehavior } from './expense.enums.js';

type DefaultCategory = {
  name: string;
  accountCode: string;
  defaultVatRate: number;
  defaultBehavior: CostBehavior;
};

export const defaultCategories: DefaultCategory[] = [
  { name: 'Rent', accountCode: '6131', defaultVatRate: 0, defaultBehavior: CostBehavior.FIXED },
  { name: 'Electricity & water', accountCode: '6125', defaultVatRate: 14, defaultBehavior: CostBehavior.FIXED },
  { name: 'Internet & phone', accountCode: '6145', defaultVatRate: 20, defaultBehavior: CostBehavior.FIXED },
  { name: 'Delivery', accountCode: '6142', defaultVatRate: 14, defaultBehavior: CostBehavior.VARIABLE },
  { name: 'Advertising', accountCode: '6144', defaultVatRate: 20, defaultBehavior: CostBehavior.VARIABLE },
  { name: 'Repairs', accountCode: '6133', defaultVatRate: 20, defaultBehavior: CostBehavior.VARIABLE },
  { name: 'Bank fees', accountCode: '6147', defaultVatRate: 10, defaultBehavior: CostBehavior.VARIABLE },
  { name: 'Salaries', accountCode: '617', defaultVatRate: 0, defaultBehavior: CostBehavior.FIXED },
  { name: 'Insurance', accountCode: '6134', defaultVatRate: 0, defaultBehavior: CostBehavior.FIXED },
  { name: 'Other', accountCode: '618', defaultVatRate: 20, defaultBehavior: CostBehavior.VARIABLE },
];
