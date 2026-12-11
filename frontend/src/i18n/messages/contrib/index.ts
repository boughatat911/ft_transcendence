import type { ContribLocaleMessages } from './types';
import { messages as accountingMessages } from './accounting';
import { messages as inventoryMessages } from './inventory';
import { messages as purchasesMessages } from './purchases';
import { messages as superAdminMessages } from './superAdmin';
import { messages as caisseSalesMessages } from './caisseSales';
import { messages as publicLegalMessages } from './publicLegal';
import { messages as employeesExpensesMessages } from './employeesExpenses';
import { messages as miscProtectedMessages } from './miscProtected';
import { messages as activityMessages } from './activity';

function simpleMerge(
  target: ContribLocaleMessages,
  source: ContribLocaleMessages
): ContribLocaleMessages {
  return {
    en: { ...target.en, ...source.en },
    fr: { ...target.fr, ...source.fr },
    es: { ...target.es, ...source.es },
  };
}

const empty: ContribLocaleMessages = { en: {}, fr: {}, es: {} };

const withAccounting = simpleMerge(empty, accountingMessages);
const withInventory = simpleMerge(withAccounting, inventoryMessages);
const withPurchases = simpleMerge(withInventory, purchasesMessages);
const withSuperAdmin = simpleMerge(withPurchases, superAdminMessages);
const withCaisseSales = simpleMerge(withSuperAdmin, caisseSalesMessages);

export const contribMessages: ContribLocaleMessages = simpleMerge(
  simpleMerge(
    simpleMerge(
      simpleMerge(withCaisseSales, publicLegalMessages),
      employeesExpensesMessages
    ),
    miscProtectedMessages
  ),
  activityMessages
);