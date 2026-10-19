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

- [ ] Create the `Category` entity.
- [ ] Add `id`.
- [ ] Add `organization_id`.
- [ ] Add `name`.
- [ ] Add `created_at`.
- [ ] Add `updated_at`.
- [ ] Add the `Category` → `Organization` relation.
- [ ] Add the `Category` → `Product` relation.
- [ ] Add a unique `(organization_id, name)` constraint.
- [ ] Create `CategoryModule`.
- [ ] Create `CategoryController`.
- [ ] Create `CategoryService`.
- [ ] Add `GET /categories`.
- [ ] Add `GET /categories/:id`.
- [ ] Add `POST /categories`.
- [ ] Add `PATCH /categories/:id`.
- [ ] Add `DELETE /categories/:id`.
- [ ] Add the nullable `Product` → `Category` relation with `ON DELETE SET NULL`.

## 2. Product listing, filtering, and pagination

- [ ] Add product query DTOs.
- [ ] Scope product queries by inventory.
- [ ] Scope product queries by organization.
- [ ] Add search by product name.
- [ ] Add search by SKU.
- [ ] Add category filtering.
- [ ] Add stock-status filtering.
- [ ] Support `in_stock` filtering.
- [ ] Support `low_stock` filtering.
- [ ] Support `out_of_stock` filtering.
- [ ] Add sorting by name.
- [ ] Add sorting by stock quantity.
- [ ] Add sorting by purchase price.
- [ ] Add sorting by selling price.
- [ ] Add sorting by update date.
- [ ] Add pagination with `page` and `limit`.
- [ ] Return pagination metadata.
- [ ] Add an endpoint such as `GET /product?inventory_id=1`.

Example query:

```text
GET /product?inventory_id=1&search=argan&category_id=2&status=low_stock&sort=name&order=asc&page=1&limit=20
```

## 3. Inventory dashboard statistics

- [ ] Add `GET /inventory/:id/stats`.
- [ ] Calculate total product count.
- [ ] Calculate total stock value using purchase price.
- [ ] Calculate low-stock product count.
- [ ] Calculate out-of-stock product count.
- [ ] Calculate category count.
- [ ] Scope statistics by organization.
- [ ] Return database-calculated values instead of hardcoded values.

Required calculations:

```text
Total stock value = SUM(stock_quantity * purchase_price)
Low stock = stock_quantity > 0 AND stock_quantity <= minimum_stock
Out of stock = stock_quantity = 0
Total products = COUNT(products.id)
```

## 4. Product update and deletion

- [ ] Add `UpdateProductDto`.
- [ ] Add `PATCH /product/:id`.
- [ ] Add `DELETE /product/:id`.
- [ ] Allow updating the product name.
- [ ] Allow updating the SKU.
- [ ] Allow updating the category.
- [ ] Allow updating the description.
- [ ] Allow updating the purchase price.
- [ ] Allow updating the selling price.
- [ ] Allow updating the minimum stock.
- [ ] Allow moving a product to another inventory when authorized.
- [ ] Validate duplicate `(inventory_id, sku)` values.
- [ ] Return `404` when the product does not exist.
- [ ] Prevent updates across organizations.

## 5. Stock movement history and stock adjustments

- [ ] Create the `StockMovement` entity.
- [ ] Add `id`.
- [ ] Add `product_id`.
- [ ] Add `user_id`.
- [ ] Add movement `type`.
- [ ] Add `quantity`.
- [ ] Add `reference_id`.
- [ ] Add `note`.
- [ ] Add `created_at`.
- [ ] Add the `StockMovement` → `Product` relation.
- [ ] Add the `StockMovement` → `User` relation.
- [ ] Support `purchase` movements.
- [ ] Support `sale` movements.
- [ ] Support `adjustment` movements.
- [ ] Support `return` movements.
- [ ] Add `GET /product/:id/stock-movements`.
- [ ] Add `POST /product/:id/stock-movements`.
- [ ] Update product stock in the same transaction as the movement insert.
- [ ] Reject negative stock unless negative stock is intentionally supported.
- [ ] Store the user responsible for each adjustment.
- [ ] Store an optional reference ID.
- [ ] Store an optional note.
- [ ] Display movement history in product details.

## 6. Supplier and purchase workflow

- [ ] Create the `Supplier` entity.
- [ ] Create the `Purchase` entity.
- [ ] Create the `PurchaseItem` entity.
- [ ] Add supplier list and detail endpoints.
- [ ] Add `GET /suppliers`.
- [ ] Add `GET /suppliers/:id`.
- [ ] Add `POST /suppliers`.
- [ ] Add purchase creation.
- [ ] Add purchase listing.
- [ ] Add purchase details.
- [ ] Add purchase item creation.
- [ ] Add `POST /purchases`.
- [ ] Add `GET /purchases`.
- [ ] Add `GET /purchases/:id`.
- [ ] Add `POST /purchases/:id/items`.
- [ ] Validate supplier ownership by organization.
- [ ] Increase stock when a purchase is received.
- [ ] Create a positive stock movement when a purchase is received.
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

- [ ] Add `PATCH /product/bulk`.
- [ ] Accept a list of product IDs.
- [ ] Accept editable product fields.
- [ ] Support bulk category changes.
- [ ] Support bulk minimum-stock changes.
- [ ] Validate every product belongs to the current organization.
- [ ] Run bulk updates inside a transaction.
- [ ] Return the updated product count.
- [ ] Connect the endpoint to the “Bulk edit” UI action.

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

- [ ] 1. Finish the Category entity, module, service, and controller.
- [ ] 2. Add product update and delete endpoints.
- [ ] 3. Add product filtering, sorting, and pagination.
- [ ] 4. Add inventory statistics.
- [ ] 5. Add the StockMovement entity and transactional stock adjustments.
- [ ] 6. Add suppliers and the purchase workflow.
- [ ] 7. Add bulk product editing.
- [ ] 8. Add CSV import and export.
- [ ] 9. Add organization-based authorization and query scoping.
- [ ] 10. Add migrations and production database safeguards.
