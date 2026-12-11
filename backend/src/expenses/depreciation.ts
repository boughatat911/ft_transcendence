import { Expense } from './entities/expense.entity.js';

// Straight-line depreciation for one full year.
// - with a rate (e.g. 15 %): cost × 15 ÷ 100
// - otherwise: cost ÷ useful life in years
// Returns 0 when the expense is not depreciable.
export function getYearlyDepreciation(expense: Expense): number {
  if (!expense.isEquipment) {
    return 0;
  }
  if (expense.depreciationRate > 0) {
    return (expense.costAmount * expense.depreciationRate) / 100;
  }
  if (expense.usefulLifeYears > 0) {
    return expense.costAmount / expense.usefulLifeYears;
  }
  return 0;
}
