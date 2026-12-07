export type CaisseSession = {
    id: number;
    opening_balance: string | number;
    expected_balance: string | number;
    is_active: boolean;
    closing_balance: string | number | null;
    difference: string | number | null;
};
export type Product = {
    id: number;
    name: string;
    selling_price: string | number;
    stock_quantity: number;
};

export type ProductPage = {
    data: Product[];
    meta: {
        page: number;
        limit: number;
        total: number;
        total_pages: number;
    };
};

export type CartItem = {
    product: Product;
    quantity: number;
};
export type PaymentMethod = 'cash' | 'tpe';

export type CreateSaleInput = {
    request_id?: string;
    caisse_session_id: number;
    items: {
        product_id: number;
        quantity: number;
    }[];
    discount: number;
    payment_method: PaymentMethod;
    payment_amount: number;
    customer_name?: string;
};

export type SaleResult = {
    id: number;
    receipt_number: string;
    subtotal: number;
    discount: number;
    total: number;
    payment_method: PaymentMethod;
    payment_amount: number;
    change: number;
};
