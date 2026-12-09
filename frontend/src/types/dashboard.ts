import { LucideIcon } from "lucide-react";


export type LowStockProduct = {
    id: number;
    name: string;
    stock_quantity: number;
    minimum_stock: number;
};

export type ProfitChartItem = {
    date: string;
    revenue: number;
    profit: number;
};

export interface bestSellingProduct {
    productId: number;
    productName: string;
    quantitySold: number | string;
    revenue: number | string;
}

export type Data = {
    value: string;
    sales: {
        totalSales: string;
    };
    lowStock: {
        total: number;
        array: LowStockProduct[];
    };
    totalProfit: {
        profit: string;
    };
    profitchart: ProfitChartItem[];
    totalProducts: number;
    bestSellingProducts: bestSellingProduct[];
    salesTransactions: number;
    expensesOverview: ExpensesOverview;
    expensesByCategory: ExpenseCategoryOverview[];
};

export interface PieActiveArcProps {
    datapassed: bestSellingProduct[];
}


export interface EmptyStateProps {
    icon: LucideIcon;
    title: string;
    description: string;
    actionLabel?: string;
    href?: string;
}

export type Activity = {
    id: number;
    organization_id: number;
    user_id: number | null;
    user: {
        id: number;
        FullName: string;
    } | null;
    type: string;
    description: string;
    metadata: {
        saleId?: number;
        orderNumber?: string;
        total?: number;
        paymentMethod?: string;
        customerId?: number | null;
    } | null;
    created_at: string;
};


export type RecentSale = {
    id: number;
    orderNumber: string;
    customerName: string;
    date: string;
    total: number;
    status: string;
    paymentMethod: string;
};

export type ExpenseCategoryOverview = {
    categoryName: string;
    amount: number;
    count: number;
};

export type ExpensesOverview = {
    totalExpenses: number;
    paidExpenses: number;
    unpaidExpenses: number;
    expenseCount: number;
};