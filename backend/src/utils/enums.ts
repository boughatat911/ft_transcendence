
export enum userType {
    ADMIN = 'admin',
    MANAGER = 'manager',
    CACHIER = 'cachier',
    ACCOUNTANT = 'accountant'
}

export enum SaleStatus {
    PENDING = 'pending',
    PAID = 'paid',
    REFUNDED = 'refunded',
    CANCELLED = 'cancelled',
}

export enum PaymentMethod {
    CASH = 'cash',
    CARD = 'card',
    TRANSFER = 'transfer',
    OTHER = 'other',
}

export enum PurchaseStatus {
    PENDING = 'pending',
    PAID = 'paid',
    CANCELLED = 'cancelled',
}
