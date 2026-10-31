# Inventory Backend Checklist

## Current product and inventory foundation

- [x] Product entity includes `name`.
- [x] Product entity includes `sku`.
- [x] Product entity includes `category_id`.
- [x] Product entity includes `description`.
- [x] Product entity includes `purchase_price`.
- [x] Product entity includes `selling_price`.
- [x] Product entity includes `stock_quantity`.
- [x] Product entity includes `minimum_stock`.
- [x] Product entity includes `created_at`.
- [x] Product entity includes `updated_at`.
- [x] Product belongs to an inventory through `inventory_id`.
- [x] Product has a unique `(inventory_id, sku)` constraint.
- [x] Inventory entity includes `organization_id`.
- [x] Inventory entity includes `name`.
- [x] Inventory entity includes `city`.
- [x] Inventory entity includes timestamps.
- [x] Organization entity has been created.

## 1. Category management

- [x] Create the `Category` entity.
- [x] Add `id`.
- [x] Add `organization_id`.
- [x] Add `name`.
- [x] Add `created_at`.
- [x] Add `updated_at`.
- [x] Add the `Category` → `Organization` relation.
- [x] Add the `Category` → `Product` relation.
- [x] Add a unique `(organization_id, name)` constraint.
- [x] Create `CategoryModule`.
- [x] Create `CategoryController`.
- [x] Create `CategoryService`.
- [x] Add `GET /categories`.
- [x] Add `GET /categories/:id`.
- [x] Add `POST /categories`.
- [x] Add `PATCH /categories/:id`.
- [x] Add `DELETE /categories/:id`.
- [x] Add the nullable `Product` → `Category` relation with `ON DELETE SET NULL`.

## 2. Product listing, filtering, and pagination

- [x] Add product query DTOs.
- [x] Scope product queries by inventory.
- [x] Scope product queries by organization.
- [x] Add search by product name.
- [x] Add search by SKU.
- [x] Add category filtering.
- [x] Add stock-status filtering.
- [x] Support `in_stock` filtering.
- [x] Support `low_stock` filtering.
- [x] Support `out_of_stock` filtering.
- [x] Add sorting by name.
- [x] Add sorting by stock quantity.
- [x] Add sorting by purchase price.
- [x] Add sorting by selling price.
- [x] Add sorting by update date.
- [x] Add pagination with `page` and `limit`.
- [x] Return pagination metadata.
- [x] Add an endpoint such as `GET /product?inventory_id=1`.

Example query:

```text
GET /product?inventory_id=1&search=argan&category_id=2&status=low_stock&sort=name&order=asc&page=1&limit=20
```

## 3. Inventory dashboard statistics

- [x] Add `GET /inventory/:id/stats`.
- [x] Calculate total product count.
- [x] Calculate total stock value using purchase price.
- [x] Calculate low-stock product count.
- [x] Calculate out-of-stock product count.
- [x] Calculate category count.
- [x] Scope statistics by organization.
- [x] Return database-calculated values instead of hardcoded values.

Required calculations:

```text
Total stock value = SUM(stock_quantity * purchase_price)
Low stock = stock_quantity > 0 AND stock_quantity <= minimum_stock
Out of stock = stock_quantity = 0
Total products = COUNT(products.id)
```

## 4. Product update and deletion

- [x] Add `UpdateProductDto`.
- [x] Add `PATCH /product/:id`.
- [x] Add `DELETE /product/:id`.
- [x] Allow updating the product name.
- [x] Allow updating the SKU.
- [x] Allow updating the category.
- [x] Allow updating the description.
- [x] Allow updating the purchase price.
- [x] Allow updating the selling price.
- [x] Allow updating the minimum stock.
- [x] Allow moving a product to another inventory when authorized.
- [x] Validate duplicate `(inventory_id, sku)` values.
- [x] Return `404` when the product does not exist.
- [x] Prevent updates across organizations.

## 5. Stock movement history and stock adjustments

- [x] Create the `StockMovement` entity.
- [x] Add `id`.
- [x] Add `product_id`.
- [x] Add `user_id`.
- [x] Add movement `type`.
- [x] Add `quantity`.
- [x] Add `reference_id`.
- [x] Add `note`.
- [x] Add `created_at`.
- [x] Add the `StockMovement` → `Product` relation.
- [ ] Add the `StockMovement` → `User` relation.
- [x] Support `purchase` movements.
- [x] Support `sale` movements.
- [x] Support `adjustment` movements.
- [x] Support `return` movements.
- [x] Add `GET /product/:id/stock-movements`.
- [x] Add `POST /product/:id/stock-movements`.
- [x] Update product stock in the same transaction as the movement insert.
- [x] Reject negative stock unless negative stock is intentionally supported.
- [x] Store the user responsible for each adjustment.
- [x] Store an optional reference ID.
- [x] Store an optional note.
- [ ] Display movement history in product details.

## 6. Supplier and purchase workflow

- [x] Create the `Supplier` entity.
- [x] Create the `Purchase` entity.
- [x] Create the `PurchaseItem` entity.
- [x] Add supplier list and detail endpoints.
- [x] Add `GET /suppliers`.
- [x] Add `GET /suppliers/:id`.
- [x] Add `POST /suppliers`.
- [x] Add purchase creation.
- [x] Add purchase listing.
- [x] Add purchase details.
- [x] Add purchase item creation.
- [x] Add `POST /purchases`.
- [x] Add `GET /purchases`.
- [x] Add `GET /purchases/:id`.
- [x] Add `POST /purchases/:id/items`.
- [x] Validate supplier ownership by organization.
- [x] Increase stock when a purchase is received.
- [x] Create a positive stock movement when a purchase is received.
- [ ] Show the supplier in product details.
- [ ] Support the “New purchase order” action.

## 7. Import and export

- [ ] Add `POST /product/import`.
- [ ] Add `GET /product/export`.
- [ ] Support CSV import.
- [ ] Support CSV export.
- [ ] Validate required import fields.
- [ ] Validate numeric prices.
- [ ] Validate non-negative stock values.
- [ ] Validate inventory IDs.
- [ ] Validate category IDs.
- [ ] Validate duplicate SKUs.
- [ ] Include product name in exports.
- [ ] Include SKU in exports.
- [ ] Include category in exports.
- [ ] Include purchase price in exports.
- [ ] Include selling price in exports.
- [ ] Include stock quantity in exports.
- [ ] Include minimum stock in exports.
- [ ] Include calculated stock status in exports.

## 8. Bulk product editing

- [x] Add `PATCH /product/bulk`.
- [x] Accept a list of product IDs.
- [x] Accept editable product fields.
- [x] Support bulk category changes.
- [x] Support bulk minimum-stock changes.
- [x] Validate every product belongs to the current organization.
- [x] Run bulk updates inside a transaction.
- [x] Return the updated product count.
- [x] Connect the endpoint to the “Bulk edit” UI action.

Example body:

```json
{
  "product_ids": [1, 2, 3],
  "changes": {
    "category_id": 4,
    "minimum_stock": 10
  }
}
```

## 9. Inventory management

- [ ] Add `CreateInventoryDto`.
- [ ] Add `UpdateInventoryDto`.
- [ ] Validate `organization_id`.
- [ ] Validate inventory name.
- [ ] Validate inventory city.
- [ ] Add `PATCH /inventory/:id`.
- [ ] Add `DELETE /inventory/:id`.
- [ ] Return `404` for missing inventories.
- [ ] Prevent access to inventories from another organization.
- [ ] Enforce the `Inventory` → `Organization` foreign key.
- [ ] Decide whether deleting an inventory should cascade-delete products.
- [ ] Handle existing orphan products before enabling the foreign key.

Example DTO fields:

```text
organization_id: integer
name: string
city: string
```

## 10. Organization and authorization

- [ ] Add the `Organization` relation to `Inventory`.
- [ ] Add organization relations to categories.
- [ ] Add organization relations to suppliers.
- [ ] Add organization relations to purchases.
- [ ] Add organization-based query scoping to inventory endpoints.
- [ ] Add organization-based query scoping to product endpoints.
- [ ] Add organization-based query scoping to category endpoints.
- [ ] Prevent users from reading another organization’s products.
- [ ] Prevent users from modifying another organization’s products.
- [ ] Prevent users from deleting another organization’s products.
- [ ] Add authentication context to determine the current organization.

## 11. Validation and API quality

- [ ] Replace `any` request bodies with DTOs.
- [ ] Enable global `ValidationPipe` with transformation.
- [ ] Validate positive IDs.
- [ ] Validate non-negative prices.
- [ ] Validate non-negative stock values.
- [ ] Validate required product names.
- [ ] Validate required SKUs.
- [ ] Validate SKU length.
- [ ] Validate maximum description length.
- [ ] Return clear validation errors.
- [ ] Return clear foreign-key errors.
- [ ] Handle duplicate SKU errors explicitly.
- [ ] Add consistent response formats.

## 12. Database and migration safety

- [ ] Remove orphan products before applying the inventory foreign key.
- [ ] Check that every `products.inventory_id` exists in `inventory.id`.
- [ ] Check that every `products.category_id` exists in `categories.id` when not null.
- [ ] Check that every `inventory.organization_id` exists in `organizations.id`.
- [ ] Create proper migrations instead of relying on `synchronize` in production.
- [ ] Disable `synchronize` in production.
- [ ] Add indexes for frequent product filters.
- [ ] Add an index on `products.category_id`.
- [ ] Add an index on `products.stock_quantity`.
- [ ] Add an index on `products.updated_at`.

## Recommended implementation order

- [x] 1. Finish the Category entity, module, service, and controller.
- [x] 2. Add product update and delete endpoints.
- [x] 3. Add product filtering, sorting, and pagination.
- [x] 4. Add inventory statistics.
- [x] 5. Add the StockMovement entity and transactional stock adjustments.
- [ ] 6. Add suppliers and the purchase workflow.
- [x] 7. Add bulk product editing.
- [ ] 8. Add CSV import and export.
- [ ] 9. Add organization-based authorization and query scoping.
- [ ] 10. Add migrations and production database safeguards.
