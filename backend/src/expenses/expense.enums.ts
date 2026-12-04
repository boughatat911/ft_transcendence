export enum PaymentStatus {
  PAID = 'paid',
  UNPAID = 'unpaid',
}

export enum PaymentMethod {
  CASH = 'cash',
  CARD = 'card',
  TRANSFER = 'transfer',
  CHECK = 'check',
}

export enum CostBehavior {
  FIXED = 'fixed',
  VARIABLE = 'variable',
}

export enum ChargeType {
  DIRECT = 'direct',
  INDIRECT = 'indirect',
  EXCLUDED = 'excluded',
}
