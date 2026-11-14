export type CaisseSession = {
    id: number;
    opening_balance: string | number;
    expected_balance: string | number;
    is_active: boolean;
    closing_balance: string | number;
    difference: string | number;
};
//   const session: CaisseSession = {
// 	id: 5,
// 	opening_balance: "100.00",
// 	expected_balance: "180.00",
// 	is_active: true,
// };
export type Product = {
    id: number;
    name: string;
    sku: string;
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
    caisse_session_id: number;
    items: {
        product_id: number;
        quantity: number;
    }[];
    discount: number;
    payment_method: PaymentMethod;
    payment_amount: number;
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
