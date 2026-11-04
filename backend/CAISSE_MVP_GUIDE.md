# Caisse MVP Backend Guide

This guide is the backend starting point for the Caisse page shown in
`sellerflow.html`. It focuses on the smallest usable checkout flow and follows
the requirements in `caisse_checklist`.

## MVP target

The first backend version should support:

- one active caisse session per organization;
- product search by name or SKU;
- stock-aware checkout;
- cash, card, transfer, and other payments;
- optional fixed discount;
- sale creation with sale items and payment details;
- stock decrease and sale stock movement in the same transaction;
- session balance updates;
- closing a session with expected amount and difference.

Reports, refunds, receipt delivery, customer history, role restrictions, and
exports should come after this flow is stable.

## Current backend status

Already available:

- `CaisseModule`, `CaisseController`, and `CaisseService`;
- open, active, read, and close session endpoints;
- product search and pagination;
- product stock quantities and stock movements;
- database design entries for sales, sale items, payments, refunds, and caisse
  sessions.

Before implementing checkout, resolve these existing inconsistencies:

1. The TypeORM caisse entity uses `initial_amount`, `final_amount`,
   `start_time`, `end_time`, and `is_active`.
2. The database diagram uses `opening_balance`, `closing_balance`,
   `expected_balance`, `difference`, `opened_at`, `closed_at`, and `status`.
3. The current caisse service creates sessions with `user_id: null`, while the
   diagram requires the cashier user.
4. The current service uses a hardcoded organization ID of `1`.

Choose one naming model and use it consistently in the entity, DTOs, service,
frontend API types, and database migrations. For the MVP, prefer the diagram
names because they support session reconciliation.

## Recommended implementation order

### 1. Stabilize caisse sessions

Update the session model and service to provide:

| Action | Endpoint | Required result |
|---|---|---|
| Open session | `POST /caisse/sessions` | Reject if another session is open |
| Get active session | `GET /caisse/sessions/active` | Return cashier, opening balance, current balance, and status |
| Get session | `GET /caisse/sessions/:id` | Return session totals and timestamps |
| Close session | `PATCH /caisse/sessions/:id/close` | Calculate expected balance and difference before closing |

Rules:

- only one open session per organization;
- opening balance must be zero or a positive amount;
- a closed session cannot be edited;
- closing amount must be zero or a positive amount;
- closing should fail if there are incomplete sales;
- the authenticated user must be stored as the cashier.

### 2. Add the sale domain

Create the missing NestJS sale module using the entities already described in
`dbdiagram`:

| Entity | Purpose |
|---|---|
| Sale | Header, cashier, session, customer, totals, status, payment method |
| SaleItem | Product snapshot, quantity, and unit price |
| Payment | Amount and payment method for the sale |

Important fields:

- organization;
- cashier user;
- caisse session;
- status;
- subtotal;
- discount;
- total;
- payment method;
- creation timestamp.

Store the unit selling price on each sale item. Do not recalculate historical
sales from the current product price.

### 3. Add one checkout endpoint

Recommended endpoint:

`POST /sales`

The request should contain:

- active caisse session ID;
- product IDs and requested quantities;
- discount amount;
- payment method;
- payment amount;
- optional customer ID.

The response should contain:

- generated sale ID and receipt number;
- subtotal, discount, and total;
- payment method and amount;
- cash change when payment is cash;
- sale items;
- updated caisse session balance.

Do not accept subtotal or total as trusted values from the frontend. Calculate
all monetary values on the backend from current product prices.

## Checkout transaction

The complete sale must run inside one database transaction:

1. Load and lock the active caisse session.
2. Validate that the session belongs to the organization and is open.
3. Load and lock every requested product.
4. Reject missing products, invalid quantities, or insufficient stock.
5. Calculate line totals, subtotal, discount, and final total.
6. Validate the payment amount.
7. Create the sale.
8. Create sale items with price snapshots.
9. Create the payment record.
10. Decrease product stock.
11. Create one `sale` stock movement per product.
12. Update the caisse session balance.
13. Commit only after every operation succeeds.

If any step fails, roll back the entire sale. The cart must remain available to
the frontend for retry.

## Validation rules

### Products and quantities

- product must belong to the current organization or inventory;
- quantity must be an integer greater than zero;
- duplicate product lines should be merged or rejected;
- stock must be checked while holding a row lock;
- zero-stock products cannot be sold;
- stock must never become negative.

### Discount

- discount must be zero or positive;
- discount cannot exceed the subtotal;
- store the final accepted discount on the sale;
- do not allow the frontend to change the final total directly.

### Payments

| Method | MVP validation |
|---|---|
| Cash | Amount must be at least the total; return calculated change |
| Card | Amount must equal the total |
| Transfer | Amount must equal the total |
| Other | Amount must equal the total |

Reject zero, negative, missing, or excessive payment amounts according to the
selected method.

## Caisse balance calculation

For the MVP, use this definition:

- expected balance = opening balance + cash payments from completed sales;
- current balance = expected balance while the session is open;
- closing difference = counted closing amount - expected balance.

Card, transfer, and other payments must not increase physical cash balance.
Refunds can be excluded until the refund workflow is implemented, but this
decision must be documented in the final reporting behavior.

## Minimum API surface for the frontend

The frontend caisse page should need only these backend operations:

| Operation | Endpoint |
|---|---|
| Load catalog | Existing product listing endpoint with search and category filters |
| Load active session | `GET /caisse/sessions/active` |
| Open session | `POST /caisse/sessions` |
| Complete sale | `POST /sales` |
| Close session | `PATCH /caisse/sessions/:id/close` |
| Load receipt | `GET /sales/:id` |

Return explicit HTTP errors:

- `400` for invalid quantities, discounts, or payment values;
- `404` for missing products, sessions, or customers;
- `409` for closed sessions, duplicate active sessions, insufficient stock, or
  concurrent checkout conflicts.

## Testing plan

Implement tests before connecting the full frontend:

1. Opening a second active session is rejected.
2. A sale with one product decreases stock correctly.
3. A sale with multiple products creates all sale items and movements.
4. Insufficient stock rolls back the sale and leaves stock unchanged.
5. Insufficient cash payment is rejected.
6. Card, transfer, and other payments require the exact total.
7. A discount larger than the subtotal is rejected or capped by the chosen
   contract.
8. A failed sale does not change the caisse balance.
9. Two concurrent sales cannot oversell the same product.
10. Closing calculates expected balance and difference correctly.

## Definition of MVP complete

The MVP is ready when a cashier can:

1. open a session;
2. search products;
3. add products within available stock;
4. choose a payment method;
5. complete a valid sale;
6. see stock and caisse balance updated;
7. receive a sale/receipt response;
8. close the session and see the cash difference.

After that, implement receipts/printing, customers, refunds, daily reports,
role authorization, audit history, and export functionality.
