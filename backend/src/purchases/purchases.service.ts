import { Injectable, NotFoundException, ForbiddenException, BadRequestException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository, DataSource, EntityManager, ILike } from "typeorm";
import { Purchase } from "./entities/purchase.entity.js";
import { PurchaseItem } from "./entities/purchase-item.entity.js";
import { Supplier } from "../inventory/entities/supplier.entity.js";
import { User } from "../users/user.Entity.js";
import { Sale } from "../sales/entities/sale.entity.js";
import { QueryPurchasesDto, CreateSupplierDto } from "./dto/query-purchases.dto.js";
import { CreatePurchaseDto } from "./dto/create-purchase.dto.js";
import { PurchaseStatus, SaleStatus } from "../utils/enums.js";
import { Organization } from "../organization/entities/organization.entity.js";
import { Product } from "../product/entities/product.entity.js";
import { StockMovement, StockMovementType } from "../stock-movement/entities/stock-movement.entity.js";
import { Activity } from "../recent-activities/entities/recent-activity.entity.js";

import { InventoryService } from "../inventory/inventory.service.js";
import { Inventory } from "../inventory/entities/inventory.entity.js";

@Injectable()
export class PurchasesService {
    constructor(
        @InjectRepository(Purchase)
        private readonly purchaseRepo: Repository<Purchase>,
        @InjectRepository(Supplier)
        private readonly supplierRepo: Repository<Supplier>,
        @InjectRepository(Activity)
        private readonly activityRepo: Repository<Activity>,
        @InjectRepository(User)
        private readonly userRepo: Repository<User>,
        @InjectRepository(Sale)
        private readonly saleRepo: Repository<Sale>,
        private readonly dataSource: DataSource,
    ) { }
        private readonly inventoryService: InventoryService,
    ) {}

    private async getUserWithOrg(userId: number): Promise<{ user: User; orgId: number; org: Organization }> {
        const user = await this.userRepo.findOne({ where: { id: userId } });
        if (!user || !user.organization_id) {
            throw new ForbiddenException("Organization not found for this user");
        }
        const org = await this.dataSource.getRepository(Organization).findOne({ where: { id: user.organization_id } });
        if (!org) {
            throw new NotFoundException("Organization not found");
        }
        return { user, orgId: user.organization_id as number, org };
    }

    private getSupplierInitials(name: string): string {
        if (!name) return "SU";
        const parts = name.split(" ").filter(Boolean);
        if (parts.length >= 2) {
            return (parts[0][0] + parts[1][0]).toUpperCase();
        }
        return name.slice(0, 2).toUpperCase();
    }

    private formatDate(date: Date): string {
        return new Intl.DateTimeFormat("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
        }).format(new Date(date));
    }

    async getPurchases(query: QueryPurchasesDto, userId: number) {
        const { orgId, org } = await this.getUserWithOrg(userId);

        const qb = this.purchaseRepo
            .createQueryBuilder("p")
            .leftJoinAndSelect("p.supplier", "supplier")
            .where("p.organization_id = :orgId", { orgId });

        // Status filter (cast enum to text for lowercase comparison in Postgres)
        if (query.status && query.status.toLowerCase() !== "all") {
            qb.andWhere("LOWER(p.status::text) = :st", { st: query.status.toLowerCase() });
        }

        // Supplier filter
        if (query.supplier && query.supplier.toLowerCase() !== "all suppliers" && query.supplier.toLowerCase() !== "all") {
            qb.andWhere("(LOWER(supplier.name) = :sup OR LOWER(p.supplier_name_cache) = :sup)", {
                sup: query.supplier.toLowerCase(),
            });
        }

        // Search query
        if (query.search && query.search.trim()) {
            const s = `%${query.search.trim().toLowerCase()}%`;
            qb.andWhere(
                "(LOWER(p.purchase_order_number) LIKE :s OR LOWER(supplier.name) LIKE :s OR LOWER(p.supplier_name_cache) LIKE :s)",
                { s },
            );
        }

        qb.orderBy("p.created_at", "DESC");

        const page = Math.max(1, query.page || 1);
        const pageSize = Math.max(1, query.pageSize || 4);
        qb.skip((page - 1) * pageSize).take(pageSize);

        const [records, totalPurchases] = await qb.getManyAndCount();

        const formatted = records.map((p) => {
            const supName = p.supplier?.name || p.supplier_name_cache || "Supplier";
            const initials = this.getSupplierInitials(supName);
            const statusCapitalized =
                p.status.charAt(0).toUpperCase() + p.status.slice(1).toLowerCase();

            return {
                id: p.purchase_order_number,
                dbId: p.id,
                supplier: supName,
                product: p.product,
                initials,
                date: this.formatDate(p.created_at),
                items: p.items_count,
                total: Number(p.total),
                currency: org.currency || "MAD",
                status: statusCapitalized as "Paid" | "Pending" | "Partial",
            };
        });

        const totalPages = Math.max(1, Math.ceil(totalPurchases / pageSize));

        return {
            purchases: formatted,
            totalPurchases,
            currentPage: page,
            totalPages,
            pageSize,
        };
    }

    async getStats(userId: number) {
        const { orgId, org } = await this.getUserWithOrg(userId);
        const currency = org.currency || "MAD";

        const now = new Date();
        const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1, 0, 0, 0);

        // Total purchases this month
        const rawTotalMonth = await this.purchaseRepo
            .createQueryBuilder("p")
            .select("SUM(p.total)", "sum")
            .where("p.organization_id = :orgId", { orgId })
            .andWhere("p.created_at >= :startOfMonth", { startOfMonth })
            .getRawOne();
        const totalPurchasesMonth = Number(rawTotalMonth?.sum || 0);

        // Pending payments
        const rawPending = await this.purchaseRepo
            .createQueryBuilder("p")
            .select("SUM(p.total)", "sum")
            .addSelect("COUNT(DISTINCT p.supplier_id)", "supCount")
            .where("p.organization_id = :orgId", { orgId })
            .andWhere("p.status = :st", { st: PurchaseStatus.PENDING })
            .getRawOne();
        const pendingTotal = Number(rawPending?.sum || 0);
        const pendingSuppliers = Number(rawPending?.supCount || 0);

        // Paid this month
        const rawPaid = await this.purchaseRepo
            .createQueryBuilder("p")
            .select("SUM(p.total)", "sum")
            .addSelect("COUNT(p.id)", "count")
            .where("p.organization_id = :orgId", { orgId })
            .andWhere("p.status = :st", { st: PurchaseStatus.PAID })
            .andWhere("p.created_at >= :startOfMonth", { startOfMonth })
            .getRawOne();
        const paidThisMonthTotal = Number(rawPaid?.sum || 0);
        const paidOrdersCount = Number(rawPaid?.count || 0);

        // Active suppliers count
        const activeSuppliersCount = await this.supplierRepo.count({
            where: { organization_id: orgId },
        });

        return [
            {
                title: "Total Purchases",
                value: totalPurchasesMonth,
                currency,
                tone: "indigo",
                foot: "This month",
            },
            {
                title: "Pending Payments",
                value: pendingTotal,
                currency,
                tone: "amber",
                foot: `${pendingSuppliers} suppliers waiting`,
            },
            {
                title: "Paid This Month",
                value: paidThisMonthTotal,
                currency,
                tone: "green",
                foot: `${paidOrdersCount} purchase orders`,
            },
            {
                title: "Active Suppliers",
                value: Math.max(1, activeSuppliersCount),
                tone: "sky",
                foot: "Registered partners",
            },
        ];
    }

    async getChart(userId: number) {
        const { orgId } = await this.getUserWithOrg(userId);

        const months: string[] = [];
        const sales: number[] = [];
        const purchases: number[] = [];

        const now = new Date();
        const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

        for (let i = 5; i >= 0; i--) {
            const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
            const start = new Date(d.getFullYear(), d.getMonth(), 1, 0, 0, 0);
            const end = new Date(d.getFullYear(), d.getMonth() + 1, 0, 23, 59, 59, 999);

            months.push(monthNames[d.getMonth()]);

            const salesMonth = await this.saleRepo
                .createQueryBuilder("s")
                .select("SUM(s.total)", "sum")
                .where("s.organization_id = :orgId", { orgId })
                .andWhere("s.status = :st", { st: SaleStatus.PAID })
                .andWhere("s.created_at BETWEEN :start AND :end", { start, end })
                .getRawOne();
            sales.push(Number(salesMonth?.sum || 0));

            const purchasesMonth = await this.purchaseRepo
                .createQueryBuilder("p")
                .select("SUM(p.total)", "sum")
                .where("p.organization_id = :orgId", { orgId })
                .andWhere("p.created_at BETWEEN :start AND :end", { start, end })
                .getRawOne();
            purchases.push(Number(purchasesMonth?.sum || 0));
        }

        return { months, sales, purchases };
    }

    async getTopSuppliers(userId: number) {
        const { orgId } = await this.getUserWithOrg(userId);

        const raw = await this.purchaseRepo
            .createQueryBuilder("p")
            .select("COALESCE(supplier.name, p.supplier_name_cache, 'Supplier')", "name")
            .addSelect("SUM(p.total)", "totalSpend")
            .leftJoin("p.supplier", "supplier")
            .where("p.organization_id = :orgId", { orgId })
            .groupBy("COALESCE(supplier.name, p.supplier_name_cache, 'Supplier')")
            .orderBy('"totalSpend"', "DESC")
            .limit(5)
            .getRawMany();

        if (raw.length === 0) {
            return [];
        }

        const maxSpend = Math.max(...raw.map((r) => Number(r.totalSpend || 0)), 1);

        return raw.map((r) => {
            const val = Number(r.totalSpend || 0);
            const pct = Math.round((val / maxSpend) * 100);
            return {
                name: r.name,
                value: `${val.toLocaleString("en-US")} MAD`,
                pct,
            };
        });
    }

    async getSuppliers(userId: number) {
        const { orgId } = await this.getUserWithOrg(userId);

        const suppliers = await this.supplierRepo.find({
            where: { organization_id: orgId },
            order: { name: "ASC" },
        });

        const names = suppliers.map((s) => s.name);
        return ["All suppliers", ...names];
    }

    async addSupplier(dto: CreateSupplierDto, userId: number) {
        const { orgId } = await this.getUserWithOrg(userId);

        const name = dto.name.trim();
        const existing = await this.supplierRepo.findOne({
            where: { name, organization_id: orgId },
        });

        if (existing) {
            throw new BadRequestException("A supplier with this name already exists");
        }

        const supplier = this.supplierRepo.create({
            name,
            phone: dto.phone?.trim() || null,
            email: dto.email?.trim() || null,
            organization_id: orgId,
        });

        const saved = await this.supplierRepo.save(supplier);
        await this.activityRepo.save(
            this.activityRepo.create({
                organization_id: orgId,
                user_id: userId,
                type: "supplier_added",
                description: `added a supplier with name "${name}"`,
                metadata: { supplierId: saved.id },
            }),
        );
        return { message: `Supplier "${name}" added successfully`, supplier: saved };
    }

    async getProducts(userId: number) {
        const { orgId } = await this.getUserWithOrg(userId);
        const products = await this.dataSource.getRepository(Product).find({
            where: { inventory: { organization_id: orgId } },
            order: { name: "ASC" },
        });
        return products.map((p) => ({ id: p.id, name: p.name, stock: p.stock_quantity }));
    }

    private getUnitCost(dto: CreatePurchaseDto) {
        const total = Number(dto.total);
        const rate = dto.vatRate ?? 20;
        const cost = dto.vatDeductible === false ? total : (total * 100) / (100 + rate);
        return Math.round((cost / dto.items) * 100) / 100;
    }

    private async addPurchaseStock(manager: EntityManager, purchase: Purchase, stale: Product, quantity: number, unitCost: number, userId: number) {
        const product = await manager.getRepository(Product).findOneOrFail({
            where: { id: stale.id },
            lock: { mode: "pessimistic_write" },
        });
        const oldQuantity = Math.max(product.stock_quantity, 0);
        const oldValue = oldQuantity * Number(product.purchase_price);
        const averageCost = (oldValue + quantity * unitCost) / (oldQuantity + quantity);
        product.purchase_price = String(Math.round(averageCost * 100) / 100);
        product.stock_quantity = product.stock_quantity + quantity;
        await manager.getRepository(Product).save(product);
        await manager.getRepository(StockMovement).save(
            manager.getRepository(StockMovement).create({
                product_id: product.id,
                user_id: userId,
                type: StockMovementType.PURCHASE,
                quantity: quantity,
                reference_id: String(purchase.id),
                note: `Purchase ${purchase.purchase_order_number}`,
            }),
        );
    }

    private async removePurchaseStock(manager: EntityManager, purchase: Purchase, userId: number) {
        const lines = await manager.getRepository(PurchaseItem).find({ where: { purchase_id: purchase.id } });
        for (const line of lines) {
            if (!line.product_id) continue;
            const product = await manager.getRepository(Product).findOne({
                where: { id: line.product_id },
                lock: { mode: "pessimistic_write" },
            });
            if (!product) continue;
            if (product.stock_quantity < line.quantity) {
                throw new BadRequestException(`Cannot cancel: some units of ${product.name} were already sold`);
            }
            product.stock_quantity = product.stock_quantity - line.quantity;
            await manager.getRepository(Product).save(product);
            await manager.getRepository(StockMovement).save(
                manager.getRepository(StockMovement).create({
                    product_id: product.id,
                    user_id: userId,
                    type: StockMovementType.ADJUSTMENT,
                    quantity: -line.quantity,
                    reference_id: String(purchase.id),
                    note: `Purchase ${purchase.purchase_order_number} cancelled`,
                }),
            );
        }
    }

    private async readdPurchaseStock(manager: EntityManager, purchase: Purchase, userId: number) {
        const lines = await manager.getRepository(PurchaseItem).find({ where: { purchase_id: purchase.id } });
        for (const line of lines) {
            if (!line.product_id) continue;
            const product = await manager.getRepository(Product).findOne({ where: { id: line.product_id } });
            if (!product) continue;
            await this.addPurchaseStock(manager, purchase, product, line.quantity, Number(line.unit_cost), userId);
        }
    }

    private findProductByName(manager: EntityManager, name: string, orgId: number) {
        return manager.getRepository(Product).findOne({
            where: { name: ILike(name.replace(/[\\%_]/g, "\\$&")), inventory: { organization_id: orgId } },
        });
    }

    async createPurchase(dto: CreatePurchaseDto, userId: number) {
        const { user, orgId } = await this.getUserWithOrg(userId);

        let stockProduct: Product | null = null;
        if (dto.productId !== undefined) {
            stockProduct = await this.dataSource.getRepository(Product).findOne({
                where: { id: dto.productId, inventory: { organization_id: orgId } },
            });
            if (!stockProduct) throw new NotFoundException("Product not found in your inventory");
        }

        let newProductName: string | null = null;
        let newProductInventoryId: number | null = null;
        if (!stockProduct && dto.product !== undefined) {
            const name = dto.product.trim();
            if (name.length < 2 || name.length > 100) {
                throw new BadRequestException("Product name must be between 2 and 100 characters");
            }
            stockProduct = await this.findProductByName(this.dataSource.manager, name, orgId);
            if (!stockProduct) {
                if (!/^[A-Za-z0-9 ]+$/.test(name)) {
                    throw new BadRequestException("New product names can only use letters, numbers and spaces");
                }
                if (dto.sellingPrice === undefined) {
                    throw new BadRequestException("Selling price is required for a new product");
                }
                newProductName = name;
                newProductInventoryId = (await this.inventoryService.getCurrent(orgId)).id;
            }
        }

        const supName = dto.supplier.trim();
        let supplier = await this.supplierRepo.findOne({
            where: { name: supName, organization_id: orgId },
        });

        if (!supplier) {
            supplier = this.supplierRepo.create({
                name: supName,
                organization_id: orgId,
            });
            supplier = await this.supplierRepo.save(supplier);
        }

        const poNumber = `#PO-${orgId}-${Date.now().toString().slice(-6)}${Math.floor(100 + Math.random() * 900)}`;

        const purchase = this.purchaseRepo.create({
            purchase_order_number: poNumber,
            organization_id: orgId,
            supplier_id: supplier.id,
            supplier_name_cache: supplier.name,
            user_id: user.id,
            product: stockProduct ? stockProduct.name : newProductName,
            status: dto.status || PurchaseStatus.PENDING,
            subtotal: dto.total,
            total: dto.total,
            items_count: dto.items,
            due_date: dto.dueDate ? new Date(dto.dueDate) : null,
            vat_rate: dto.vatRate ?? null,
            vat_deductible: dto.vatDeductible ?? null,
            payment_method: dto.paymentMethod ?? null,
            paid_at: dto.status === PurchaseStatus.PAID ? new Date() : null,
        });

        const saved = await this.dataSource.transaction(async (manager) => {
            if (newProductName !== null && newProductInventoryId !== null) {
                // Lock the inventory so two purchases typing the same new name cannot both create it.
                await manager.getRepository(Inventory).findOne({
                    where: { id: newProductInventoryId },
                    lock: { mode: "pessimistic_write" },
                });
                stockProduct = await this.findProductByName(manager, newProductName, orgId);
            }
            if (!stockProduct && newProductName !== null && newProductInventoryId !== null) {
                stockProduct = await manager.getRepository(Product).save(
                    manager.getRepository(Product).create({
                        inventory_id: newProductInventoryId,
                        name: newProductName,
                        purchase_price: "0",
                        selling_price: String(dto.sellingPrice),
                        vat_rate: dto.vatRate ?? 20,
                        stock_quantity: 0,
                    }),
                );
            }
            if (stockProduct) purchase.product = stockProduct.name;
            const savedPurchase = await manager.getRepository(Purchase).save(purchase);
            if (stockProduct) {
                // Lock the product before the purchase line references it, so concurrent purchases queue instead of deadlocking.
                stockProduct = await manager.getRepository(Product).findOneOrFail({
                    where: { id: stockProduct.id },
                    lock: { mode: "pessimistic_write" },
                });
                const unitCost = this.getUnitCost(dto);
                await manager.getRepository(PurchaseItem).save(
                    manager.getRepository(PurchaseItem).create({
                        purchase_id: savedPurchase.id,
                        product_id: stockProduct.id,
                        product_name_cache: stockProduct.name,
                        quantity: dto.items,
                        unit_cost: unitCost,
                    }),
                );
                if (savedPurchase.status !== PurchaseStatus.CANCELLED) {
                    await this.addPurchaseStock(manager, savedPurchase, stockProduct, dto.items, unitCost, user.id);
                }
            }
            return savedPurchase;
        });
        await this.activityRepo.save(
            this.activityRepo.create({
                organization_id: orgId,
                user_id: userId,
                type: "purchase_created",
                description: `created a purchase for the product "${purchase.product || "N/A"}" from supplier "${supplier.name}"`,
                metadata: { purchaseId: saved.id },
            }),
        );
        return {
            id: saved.purchase_order_number,
            dbId: saved.id,
            supplier: supplier.name,
            product: saved.product,
            initials: this.getSupplierInitials(supplier.name),
            date: this.formatDate(saved.created_at),
            items: saved.items_count,
            total: Number(saved.total),
            status: saved.status.charAt(0).toUpperCase() + saved.status.slice(1).toLowerCase(),
            message: "Purchase order created successfully",
        };
    }

    async updateStatus(orderIdentifier: string, status: PurchaseStatus, userId: number) {
        const { orgId } = await this.getUserWithOrg(userId);

        const isNumeric = /^\d+$/.test(orderIdentifier);
        const purchase = await this.purchaseRepo.findOne({
            where: isNumeric
                ? [{ id: Number(orderIdentifier), organization_id: orgId }, { purchase_order_number: orderIdentifier, organization_id: orgId }]
                : [{ purchase_order_number: orderIdentifier, organization_id: orgId }],
        });

        if (!purchase) throw new NotFoundException(`Purchase order ${orderIdentifier} not found`);

        const oldStatus = purchase.status;
        purchase.status = status;
        if (status === PurchaseStatus.PAID && !purchase.paid_at) {
            purchase.paid_at = new Date();
        }
        if (status !== PurchaseStatus.PAID) {
            purchase.paid_at = null;
        }
        await this.dataSource.transaction(async (manager) => {
            if (status === PurchaseStatus.CANCELLED && oldStatus !== PurchaseStatus.CANCELLED) {
                await this.removePurchaseStock(manager, purchase, userId);
            }
            if (oldStatus === PurchaseStatus.CANCELLED && status !== PurchaseStatus.CANCELLED) {
                await this.readdPurchaseStock(manager, purchase, userId);
            }
            await manager.getRepository(Purchase).save(purchase);
        });

        await this.activityRepo.save(
            this.activityRepo.create({
                organization_id: orgId,
                user_id: userId,
                type: "purchase_status_updated",
                description: `updated status of purchase order "${purchase.purchase_order_number}" to "${status}"`,
                metadata: { purchaseId: purchase.id, newStatus: status },
            }),
        );
        return {
            message: `Purchase order marked as ${status}`,
            purchase,
        };
    }
}
