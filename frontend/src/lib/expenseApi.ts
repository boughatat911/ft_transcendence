import type { ApiExpense, Expense } from '@/types/expense';
import type {
    BilanReport,
    BreakEven,
    CostSummary,
    CpcReport,
    FinancialSummary,
    FixedAsset,
    InventoryValue,
    JournalEntry,
    OpeningBalance,
    StockCount,
    VatMonth
} from '@/types/accounting';
import { getApiBase } from '@/utils/api';
import { toExpense } from '@/lib/expenseHelpers';

export const EXPENSES_PAGE_SIZE = 20;

// Error message used when the owner has not given this role the right to see Expenses / Accounting.
export const ACCESS_DENIED = 'access-denied';

export async function fetchExpensePage(month: string, unpaidOnly: boolean, page: number): Promise<Expense[]> {
    let url = `${getApiBase()}/expenses?page=${page}`;
    if (month !== '') {
        url = url + `&month=${month}`;
    }
    if (unpaidOnly) {
        url = url + '&status=unpaid';
    }

    const response = await fetch(url, { credentials: 'include' });
    if (response.status === 403) {
        throw new Error(ACCESS_DENIED);
    }
    if (!response.ok) {
        throw new Error('Could not load your expenses.');
    }
    const data: ApiExpense[] = await response.json();
    return data.map(toExpense);
}

export async function fetchAllExpenses(): Promise<Expense[]> {
    const response = await fetch(`${getApiBase()}/expenses`, { credentials: 'include' });
    if (!response.ok) {
        throw new Error('Could not load your expenses.');
    }
    const data: ApiExpense[] = await response.json();
    return data.map(toExpense);
}

export async function fetchTradeEntries(): Promise<JournalEntry[]> {
    const response = await fetch(`${getApiBase()}/expenses/accounting/trade-entries`, { credentials: 'include' });
    if (!response.ok) {
        throw new Error('Could not load your sales and purchases.');
    }
    const data: JournalEntry[] = await response.json();
    return data;
}

export async function fetchVatEntries(): Promise<JournalEntry[]> {
    const response = await fetch(`${getApiBase()}/expenses/accounting/vat-entries`, { credentials: 'include' });
    if (!response.ok) {
        throw new Error('Could not load your VAT entries.');
    }
    const data: JournalEntry[] = await response.json();
    return data;
}

export async function fetchVatMonths(): Promise<VatMonth[]> {
    const response = await fetch(`${getApiBase()}/expenses/accounting/vat`, { credentials: 'include' });
    if (!response.ok) {
        throw new Error('Could not load your VAT declarations.');
    }
    const data: VatMonth[] = await response.json();
    return data;
}

export async function fetchExpenseEntries(): Promise<JournalEntry[]> {
    const response = await fetch(`${getApiBase()}/expenses/accounting/expense-entries`, { credentials: 'include' });
    if (!response.ok) {
        throw new Error('Could not load your accounting entries.');
    }
    const data: JournalEntry[] = await response.json();
    return data;
}

export async function fetchFixedAssets(): Promise<FixedAsset[]> {
    const response = await fetch(`${getApiBase()}/expenses/accounting/fixed-assets`, { credentials: 'include' });
    if (!response.ok) {
        throw new Error('Could not load your equipment.');
    }
    const data: FixedAsset[] = await response.json();
    return data;
}

// Returns null when the shop has not entered its starting balances yet.
export async function fetchOpeningBalance(): Promise<OpeningBalance | null> {
    const response = await fetch(`${getApiBase()}/expenses/accounting/opening-balance`, { credentials: 'include' });
    if (response.status === 403) {
        throw new Error(ACCESS_DENIED);
    }
    if (!response.ok) {
        throw new Error('Could not load your starting balances.');
    }
    // NEW CONCEPT: response.text()   reads the raw answer; the server sends an empty body when there is no row yet.
    const text = await response.text();
    if (text === '') {
        return null;
    }
    const data: OpeningBalance = JSON.parse(text);
    return data;
}

export async function fetchOpeningEntries(): Promise<JournalEntry[]> {
    const response = await fetch(`${getApiBase()}/expenses/accounting/opening-entries`, { credentials: 'include' });
    if (!response.ok) {
        throw new Error('Could not load your opening entry.');
    }
    const data: JournalEntry[] = await response.json();
    return data;
}

// The server only sends the month ("2026-12"); the readable label is added on the page.
export async function fetchFinancialSummary(): Promise<FinancialSummary> {
    const response = await fetch(`${getApiBase()}/expenses/accounting/financial-summary`, { credentials: 'include' });
    if (!response.ok) {
        throw new Error('Could not load your financial summary.');
    }
    const data: FinancialSummary = await response.json();
    return data;
}

export async function fetchCostSummary(): Promise<CostSummary> {
    const response = await fetch(`${getApiBase()}/expenses/accounting/cost-summary`, { credentials: 'include' });
    if (!response.ok) {
        throw new Error('Could not load your cost summary.');
    }
    const data: CostSummary = await response.json();
    return data;
}

export async function fetchStockCounts(): Promise<StockCount[]> {
    const response = await fetch(`${getApiBase()}/expenses/accounting/stock-counts`, { credentials: 'include' });
    if (!response.ok) {
        throw new Error('Could not load your stock counts.');
    }
    const data: StockCount[] = await response.json();
    return data;
}

export async function fetchStockEntries(): Promise<JournalEntry[]> {
    const response = await fetch(`${getApiBase()}/expenses/accounting/stock-entries`, { credentials: 'include' });
    if (!response.ok) {
        throw new Error('Could not load your stock entries.');
    }
    const data: JournalEntry[] = await response.json();
    return data;
}

// Today's stock value from the inventory module (units left × purchase price).
export async function fetchInventoryValue(): Promise<InventoryValue> {
    const response = await fetch(`${getApiBase()}/expenses/accounting/inventory-value`, { credentials: 'include' });
    if (!response.ok) {
        throw new Error('Could not load your inventory value.');
    }
    const data: InventoryValue = await response.json();
    return data;
}

export async function fetchStatementYears(): Promise<number[]> {
    const response = await fetch(`${getApiBase()}/expenses/accounting/statement-years`, { credentials: 'include' });
    if (!response.ok) {
        throw new Error('Could not load your accounting years.');
    }
    const data: number[] = await response.json();
    return data;
}

export async function fetchCpc(year: number): Promise<CpcReport> {
    const response = await fetch(`${getApiBase()}/expenses/accounting/cpc?year=${year}`, { credentials: 'include' });
    if (!response.ok) {
        throw new Error('Could not load the CPC.');
    }
    const data: CpcReport = await response.json();
    return data;
}

export async function fetchBilan(year: number): Promise<BilanReport> {
    const response = await fetch(`${getApiBase()}/expenses/accounting/bilan?year=${year}`, { credentials: 'include' });
    if (!response.ok) {
        throw new Error('Could not load the Bilan.');
    }
    const data: BilanReport = await response.json();
    return data;
}

// period: "2026-12" (a month), "2026" (a year) or "" (all time)
export async function fetchBreakEven(period: string): Promise<BreakEven> {
    const response = await fetch(`${getApiBase()}/expenses/accounting/break-even?period=${period}`, {
        credentials: 'include'
    });
    if (!response.ok) {
        throw new Error('Could not load the break-even point.');
    }
    const data: BreakEven = await response.json();
    return data;
}
