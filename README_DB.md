# SellerFlow Database

## 1. Overview

SellerFlow is a business management application for managing:

-   Organizations and users
-   Products and inventory
-   Product categories
-   Customers and suppliers
-   Purchases
-   Sales and orders
-   Payments and refunds
-   Cash register sessions
-   Expenses
-   Stock movements
-   Notifications

The database is designed around the idea that an organization owns its
business data. Users, products, customers, suppliers, sales, purchases,
and expenses are connected to an organization.

------------------------------------------------------------------------

# 2. Database Architecture

The main business flow is:

``` text
Organization
    |
    +---- Users
    |
    +---- Inventory
    |       |
    |       +---- Products
    |               |
    |               +---- Categories
    |               |
    |               +---- Stock Movements
    |
    +---- Customers
    |       |
    |       +---- Sales
    |               |
    |               +---- Sales Items
    |               +---- Payments
    |               +---- Refunds
    |               +---- Caisse Session
    |
    +---- Suppliers
    |       |
    |       +---- Purchases
    |               |
    |               +---- Purchase Items
    |
    +---- Expenses
    |
    +---- Notifications
```

------------------------------------------------------------------------

# 3. Tables

## 3.1 `organizations`

### Purpose

`organizations` represents a business/company using SellerFlow.

It is the main tenant of the application. Most business data belongs to
an organization.

### Important columns

  Column            Description
  ----------------- ----------------------------------
  `id`              Unique ID of the organization
  `name`            Business name
  `business_type`   Type of business
  `phone`           Business phone
  `city`            Business city
  `address`         Business address
  `currency`        Currency used by the business
  `language`        Application language
  `date_format`     Date format used by the business
  `created_at`      Creation date
  `updated_at`      Last update

### Example

``` text
Organization
-------------------------
id: 1
name: Tech Store
business_type: Electronics
currency: MAD
city: Khouribga
```

### Relationships

One organization can have:

-   Many users
-   Many warehouses/inventory locations
-   Many categories
-   Many customers
-   Many suppliers
-   Many sales
-   Many purchases
-   Many expenses

------------------------------------------------------------------------

## 3.2 `users`

### Purpose

`users` stores the people who use SellerFlow.

A user belongs to one organization.

### Important columns

  Column              Description
  ------------------- -----------------------------------
  `id`                Unique user ID
  `organization_id`   Organization where the user works
  `first_name`        First name
  `last_name`         Last name
  `phone`             Phone number
  `email`             Login/email address
  `password_hash`     Hashed password
  `role`              User role
  `created_at`        Creation date
  `updated_at`        Last update

### Roles

``` text
admin
member
```

### Example

``` text
Ahmed
role: admin

Youssef
role: member
```

### Relationships

A user can:

-   Create sales
-   Create purchases
-   Open/close caisse sessions
-   Create expenses
-   Perform stock adjustments
-   Create refunds
-   Receive notifications

------------------------------------------------------------------------

## 3.3 `notifications`

### Purpose

`notifications` stores notifications sent to users.

Examples:

-   Low stock
-   Refund notification
-   Caisse summary
-   Other system notifications

### Important columns

  Column         Description
  -------------- -----------------------------------
  `id`           Notification ID
  `user_id`      User receiving the notification
  `title`        Notification title
  `context`      Notification content
  `is_read`      Whether the notification was read
  `created_at`   Creation date
  `updated_at`   Last update

### Example

``` text
title: Low Stock
context: iPhone 15 stock is below minimum
is_read: false
```

### Relationship

``` text
users 1 ---- N notifications
```

------------------------------------------------------------------------

## 3.4 `inventory`

### Purpose

`inventory` represents a physical stock location or warehouse.

A business can have multiple inventory locations.

### Important columns

  Column              Description
  ------------------- ------------------------
  `id`                Inventory/warehouse ID
  `organization_id`   Owner organization
  `name`              Warehouse name
  `city`              Warehouse city
  `created_at`        Creation date
  `updated_at`        Last update

### Example

``` text
Main Warehouse
city: Khouribga
```

### Relationship

``` text
organization 1 ---- N inventory
inventory 1 ---- N products
```

------------------------------------------------------------------------

## 3.5 `categories`

### Purpose

`categories` groups products.

Examples:

``` text
Phones
Laptops
Accessories
Clothes
```

### Important columns

  Column              Description
  ------------------- --------------------
  `id`                Category ID
  `organization_id`   Owner organization
  `name`              Category name
  `created_at`        Creation date
  `updated_at`        Last update

### Relationship

``` text
category 1 ---- N products
```

A category can contain many products.

------------------------------------------------------------------------

## 3.6 `products`

### Purpose

`products` contains the products sold by the business.

This is one of the most important tables in the database.

### Important columns

  Column             Description
  ------------------ -------------------------------------
  `id`               Product ID
  `inventory_id`     Warehouse containing the product
  `category_id`      Product category
  `name`             Product name
  `sku`              Unique product code
  `description`      Product description
  `purchase_price`   Price paid when buying the product
  `selling_price`    Price used when selling the product
  `stock_quantity`   Current stock
  `minimum_stock`    Minimum acceptable stock
  `created_at`       Creation date
  `updated_at`       Last update

### Example

``` text
Product: iPhone 15
SKU: IPH15-001

Purchase price: 7000 MAD
Selling price: 8500 MAD

Stock: 10
Minimum stock: 3
```

### Important logic

If:

``` text
stock_quantity <= minimum_stock
```

the application can show a low-stock warning.

### Relationships

A product belongs to:

-   One inventory
-   One optional category

A product can appear in:

-   Many purchase items
-   Many sales items
-   Many stock movements

------------------------------------------------------------------------

## 3.7 `customers`

### Purpose

`customers` stores business customers.

### Important columns

  Column              Description
  ------------------- --------------------
  `id`                Customer ID
  `organization_id`   Owner organization
  `name`              Customer name
  `phone`             Customer phone
  `email`             Customer email
  `created_at`        Creation date
  `updated_at`        Last update

### Example

``` text
name: Mohamed
phone: 06xxxxxxxx
email: mohamed@example.com
```

### Relationship

One customer can have many sales.

``` text
customer 1 ---- N sales
```

The `customer_id` in `sales` can be NULL because SellerFlow supports
walk-in customers.

------------------------------------------------------------------------

## 3.8 `suppliers`

### Purpose

`suppliers` stores the companies or people from whom the business buys
products.

### Important columns

  Column              Description
  ------------------- --------------------
  `id`                Supplier ID
  `organization_id`   Owner organization
  `name`              Supplier name
  `phone`             Supplier phone
  `email`             Supplier email
  `created_at`        Creation date
  `updated_at`        Last update

### Example

``` text
Tech Supplier SARL
phone: 06xxxxxxxx
```

### Relationship

One supplier can have many purchases.

``` text
supplier 1 ---- N purchases
```

------------------------------------------------------------------------

# 4. Purchase System

## 4.1 `purchases`

### Purpose

`purchases` represents a complete purchase made from a supplier.

For example:

``` text
Purchase #100

Supplier: Tech Supplier
Total: 280000 MAD
Status: pending
```

### Important columns

  Column              Description
  ------------------- --------------------------------
  `id`                Purchase ID
  `organization_id`   Owner organization
  `supplier_id`       Supplier
  `user_id`           User who created the purchase
  `status`            Purchase status
  `subtotal`          Total before other adjustments
  `total`             Final purchase total
  `due_date`          Payment due date
  `created_at`        Creation date
  `updated_at`        Last update

### Purchase statuses

``` text
pending
paid
cancelled
```

### Relationship

``` text
supplier 1 ---- N purchases
purchase 1 ---- N purchase_items
```

------------------------------------------------------------------------

## 4.2 `purchase_items`

### Purpose

`purchase_items` contains the individual products inside a purchase.

A purchase is the header.

Purchase items are the lines.

Example:

``` text
Purchase #100

iPhone 15    x 10
MacBook      x 2
Mouse        x 20
```

Each line is stored in `purchase_items`.

### Important columns

  Column          Description
  --------------- --------------------
  `id`            Purchase item ID
  `purchase_id`   Parent purchase
  `product_id`    Purchased product
  `quantity`      Quantity purchased
  `unit_cost`     Cost of one unit
  `created_at`    Creation date
  `updated_at`    Last update

### Relationship

``` text
purchase 1 ---- N purchase_items
product 1 ---- N purchase_items
```

------------------------------------------------------------------------

# 5. Caisse System

## 5.1 `caisse_sessions`

### Purpose

`caisse_sessions` represents a cashier session.

A cashier opens a caisse, performs sales, then closes it.

### Example

At the beginning:

``` text
Opening balance: 500 MAD
```

At the end:

``` text
Expected balance: 3500 MAD
Actual closing balance: 3450 MAD
Difference: -50 MAD
```

### Important columns

  Column               Description
  -------------------- ----------------------------------------
  `id`                 Session ID
  `organization_id`    Owner organization
  `user_id`            Cashier
  `opening_balance`    Money at opening
  `closing_balance`    Money counted at closing
  `expected_balance`   Amount expected by the system
  `difference`         Difference between expected and actual
  `status`             Session status
  `opened_at`          Opening time
  `closed_at`          Closing time
  `created_at`         Creation date
  `updated_at`         Last update

### Status

``` text
open
closed
```

### Relationship

``` text
user 1 ---- N caisse_sessions
caisse_session 1 ---- N sales
```

------------------------------------------------------------------------

# 6. Sales System

## 6.1 `sales`

### Purpose

`sales` represents one complete customer order/sale.

Example:

``` text
Sale #500

Customer: Ahmed
Employee: Youssef
Payment: cash

Subtotal: 1000 MAD
Discount: 100 MAD
Total: 900 MAD
Status: paid
```

### Important columns

  Column                Description
  --------------------- ------------------------------------------
  `id`                  Sale ID
  `organization_id`     Owner organization
  `customer_id`         Customer, nullable for walk-in customers
  `user_id`             Employee who created the sale
  `caisse_session_id`   Caisse session
  `status`              Sale status
  `payment_method`      Payment method
  `subtotal`            Amount before discount
  `discount`            Discount amount
  `total`               Final amount
  `created_at`          Sale date
  `updated_at`          Last update

### Sale statuses

``` text
pending
paid
refunded
cancelled
```

### Payment methods

``` text
cash
card
transfer
other
```

### Relationships

A sale belongs to:

-   One organization
-   One user
-   Optional customer
-   Optional caisse session

A sale has:

-   Many sales items
-   Payments
-   Refunds

------------------------------------------------------------------------

## 6.2 `sales_items`

### Purpose

`sales_items` stores the products inside a sale.

Example:

``` text
Sale #500

iPhone 15   x 1
Mouse       x 2
Keyboard    x 1
```

### Important columns

  Column         Description
  -------------- ------------------------
  `id`           Sales item ID
  `sale_id`      Parent sale
  `product_id`   Product sold
  `quantity`     Quantity sold
  `unit_price`   Selling price per unit
  `created_at`   Creation date
  `updated_at`   Last update

### Relationship

``` text
sale 1 ---- N sales_items
product 1 ---- N sales_items
```

------------------------------------------------------------------------

# 7. Payment System

## 7.1 `payments`

### Purpose

`payments` stores payment operations associated with a sale.

It is useful when one sale can have multiple payments.

Example:

``` text
Sale #500

500 MAD cash
400 MAD card
```

### Important columns

  Column         Description
  -------------- -----------------
  `id`           Payment ID
  `sale_id`      Sale being paid
  `method`       Payment method
  `amount`       Amount paid
  `created_at`   Payment date
  `updated_at`   Last update

### Relationship

``` text
sale 1 ---- N payments
```

------------------------------------------------------------------------

## 7.2 `refunds`

### Purpose

`refunds` stores money returned to customers.

Example:

``` text
Sale #500
Refund: 1000 MAD
Reason: Product returned
```

### Important columns

  Column         Description
  -------------- -------------------------------
  `id`           Refund ID
  `sale_id`      Original sale
  `user_id`      User who processed the refund
  `amount`       Refunded amount
  `reason`       Refund reason
  `created_at`   Refund date

### Relationship

``` text
sale 1 ---- N refunds
user 1 ---- N refunds
```

------------------------------------------------------------------------

# 8. `stock_movements`

### Purpose

`stock_movements` keeps the history of every change to product stock.

This is important because `products.stock_quantity` only tells us the
current stock.

`stock_movements` tells us **how we arrived at that stock**.

### Example

``` text
Purchase: +40
Sale:     -2
Sale:     -3
Return:   +1
```

### Important columns

  Column           Description
  ---------------- ----------------------------------
  `id`             Movement ID
  `product_id`     Product affected
  `user_id`        User who caused the movement
  `type`           Movement type
  `quantity`       Quantity changed
  `reference_id`   ID of related business operation
  `note`           Optional explanation
  `created_at`     Movement date

### Movement types

``` text
purchase
sale
adjustment
return
```

### Example

If stock is:

``` text
10
```

and customer buys 2:

``` text
10 - 2 = 8
```

The database can store:

``` text
type: sale
quantity: -2
```

The product now has:

``` text
stock_quantity: 8
```

------------------------------------------------------------------------

# 9. `expenses`

### Purpose

`expenses` stores business expenses.

Examples:

``` text
Rent
Internet
Electricity
Transport
Maintenance
```

### Important columns

  Column              Description
  ------------------- ------------------------------
  `id`                Expense ID
  `organization_id`   Owner organization
  `created_by`        User who created the expense
  `description`       Expense description
  `category`          Expense category
  `amount`            Expense amount
  `payment_method`    How it was paid
  `expense_date`      Date of expense
  `created_at`        Creation date
  `updated_at`        Last update

### Example

``` text
Description: Internet
Category: Utilities
Amount: 300 MAD
Payment: cash
```

Expenses can be used in dashboard calculations such as:

``` text
Revenue
- Expenses
= Profit
```

------------------------------------------------------------------------

# 10. Enums

Enums are predefined values that prevent invalid values from being
inserted into the database.

## `user_role`

``` text
admin
member
```

------------------------------------------------------------------------

## `sale_status`

``` text
pending
paid
refunded
cancelled
```

------------------------------------------------------------------------

## `payment_method`

``` text
cash
card
transfer
other
```

------------------------------------------------------------------------

## `purchase_status`

``` text
pending
paid
cancelled
```

------------------------------------------------------------------------

## `stock_movement_type`

``` text
purchase
sale
adjustment
return
```

------------------------------------------------------------------------

## `caisse_status`

``` text
open
closed
```

------------------------------------------------------------------------

# 11. Main Relationships

## Organization -\> Users

``` text
organization 1 ---- N users
```

One organization can have many users.

------------------------------------------------------------------------

## Organization -\> Products

Products are connected to an organization's inventory.

``` text
organization
    |
    +---- inventory
            |
            +---- products
```

------------------------------------------------------------------------

## Category -\> Products

``` text
category 1 ---- N products
```

One category can contain many products.

------------------------------------------------------------------------

## Supplier -\> Purchases

``` text
supplier 1 ---- N purchases
```

One supplier can be used for many purchases.

------------------------------------------------------------------------

## Purchase -\> Purchase Items

``` text
purchase 1 ---- N purchase_items
```

One purchase contains many product lines.

------------------------------------------------------------------------

## Customer -\> Sales

``` text
customer 1 ---- N sales
```

One customer can make many purchases.

`customer_id` can be NULL for a walk-in customer.

------------------------------------------------------------------------

## Sale -\> Sales Items

``` text
sale 1 ---- N sales_items
```

One sale can contain multiple products.

------------------------------------------------------------------------

## Product -\> Sales Items

``` text
product 1 ---- N sales_items
```

The same product can be sold in many different sales.

------------------------------------------------------------------------

## Product -\> Stock Movements

``` text
product 1 ---- N stock_movements
```

A product can have many stock changes.

------------------------------------------------------------------------

## User -\> Caisse Sessions

``` text
user 1 ---- N caisse_sessions
```

A user can open multiple caisse sessions over time.

------------------------------------------------------------------------

## Caisse Session -\> Sales

``` text
caisse_session 1 ---- N sales
```

Many sales can happen during one caisse session.

------------------------------------------------------------------------

# 12. Complete Business Flow

## Step 1: Create organization

``` text
organizations
```

Example:

``` text
Tech Store
```

------------------------------------------------------------------------

## Step 2: Create users

``` text
users
```

Example:

``` text
Ahmed -> admin
Youssef -> member
```

------------------------------------------------------------------------

## Step 3: Create inventory

``` text
inventory
```

Example:

``` text
Main Warehouse
```

------------------------------------------------------------------------

## Step 4: Create categories

``` text
categories
```

Example:

``` text
Phones
Accessories
```

------------------------------------------------------------------------

## Step 5: Create products

``` text
products
```

Example:

``` text
iPhone 15
purchase_price: 7000
selling_price: 8500
stock: 0
```

------------------------------------------------------------------------

## Step 6: Buy products from supplier

Create:

``` text
suppliers
purchases
purchase_items
```

Example:

``` text
Buy 20 iPhones
```

Stock becomes:

``` text
0 + 20 = 20
```

And a stock movement is created:

``` text
purchase +20
```

------------------------------------------------------------------------

## Step 7: Open caisse

Create:

``` text
caisse_sessions
```

Example:

``` text
opening_balance = 500 MAD
status = open
```

------------------------------------------------------------------------

## Step 8: Make a sale

Create:

``` text
sales
sales_items
payments
```

Example:

``` text
iPhone x 2
```

Stock becomes:

``` text
20 - 2 = 18
```

And:

``` text
stock_movements
sale -2
```

------------------------------------------------------------------------

## Step 9: Close caisse

Update:

``` text
caisse_sessions
```

Example:

``` text
status = closed
closing_balance = 7400
```

------------------------------------------------------------------------

## Step 10: Record expenses

Create:

``` text
expenses
```

Example:

``` text
Internet = 300 MAD
```

------------------------------------------------------------------------

## Step 11: Refund

If a customer returns a product:

``` text
refunds
```

and stock can receive a movement:

``` text
return +1
```

------------------------------------------------------------------------

# 13. Important Database Concepts Used

## Primary Key

Every table has an `id`.

Example:

``` text
products.id
```

This uniquely identifies one product.

------------------------------------------------------------------------

## Foreign Key

A foreign key connects one table to another.

Example:

``` text
products.category_id
```

points to:

``` text
categories.id
```

So the database knows which category a product belongs to.

------------------------------------------------------------------------

## One-to-Many

Example:

``` text
supplier 1 ---- N purchases
```

One supplier can have many purchases.

------------------------------------------------------------------------

## Nullable Foreign Key

Example:

``` text
sales.customer_id
```

is nullable because the UI supports:

``` text
Walk-in customer
```

The sale can exist without a registered customer.

------------------------------------------------------------------------

# 14. Database Design Rules

## Keep current stock in `products`

``` text
products.stock_quantity
```

This makes it fast to display current stock.

## Keep stock history in `stock_movements`

``` text
stock_movements
```

This gives the application a history of what happened.

## Keep sale header separate from sale lines

``` text
sales
sales_items
```

`Sales` describes the order.

`Sales_items` describes the products inside the order.

The same design is used for purchases:

``` text
purchases
purchase_items
```

------------------------------------------------------------------------

# 15. SellerFlow Data Flow

The core flow can be summarized as:

``` text
SUPPLIER
   |
   | purchase
   v
PURCHASE
   |
   v
PURCHASE_ITEMS
   |
   v
PRODUCT STOCK
   |
   v
STOCK_MOVEMENTS
   |
   | customer buys
   v
SALE
   |
   v
SALES_ITEMS
   |
   +---- PAYMENT
   |
   +---- REFUND
   |
   v
CAISSE_SESSION
```

And business expenses are handled separately:

``` text
ORGANIZATION
      |
      v
   EXPENSES
```

Notifications are connected to users:

``` text
USER
 |
 +---- NOTIFICATIONS
```

------------------------------------------------------------------------

# 16. Summary

The database can be divided into six main areas:

### Identity

``` text
organizations
users
notifications
```

### Inventory

``` text
inventory
categories
products
stock_movements
```

### Purchasing

``` text
suppliers
purchases
purchase_items
```

### Sales

``` text
customers
sales
sales_items
payments
refunds
```

### Caisse

``` text
caisse_sessions
```

### Financial

``` text
expenses
```

The most important idea is:

``` text
Purchase
   -> increases stock
   -> creates stock movement

Sale
   -> decreases stock
   -> creates stock movement
   -> creates payment
   -> can belong to a caisse session

Refund
   -> returns money
   -> can increase stock again

Expense
   -> decreases business profit
```

This structure gives SellerFlow the foundation needed for inventory
management, POS/caisse, sales, purchases, suppliers, customers,
expenses, and dashboard reporting.
