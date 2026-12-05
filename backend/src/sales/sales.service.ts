import { Injectable, NotFoundException, BadRequestException, ForbiddenException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository, DataSource, DeepPartial } from "typeorm";
import { Sale } from "./entities/sale.entity.js";
import { SaleItem } from "./entities/sale-item.entity.js";
import { Payment } from "./entities/payment.entity.js";
import { Refund } from "./entities/refund.entity.js";
import { User } from "../users/user.Entity.js";
import { Customer } from "../inventory/entities/customer.entity.js";
import { Product } from "../product/entities/product.entity.js";
import { CaisseSession } from "../caisse/entities/caisse-session.entity.js";
import { QuerySalesDto } from "./dto/query-sales.dto.js";
import { CreateSaleDto, RefundSaleDto } from "./dto/create-sale.dto.js";
import { SaleStatus } from "../utils/enums.js";
import { PaymentMethod } from "./payment-method.js";
import { Organization } from "../organization/entities/organization.entity.js";
import { ConflictException } from "@nestjs/common";
import { StockMovement, StockMovementType, } from '../stock-movement/entities/stock-movement.entity.js';
import { createHash } from 'node:crypto';
import { Activity } from '../recent-activities/entities/recent-activity.entity.js'; // Import the Activity entity

const AVATAR_COLORS = ["green", "sky", "amber", "indigo"] as const;

@Injectable()
export class SalesService {
    constructor(
        @InjectRepository(Sale)
        private readonly saleRepo: Repository<Sale>,
        @InjectRepository(SaleItem)
        private readonly saleItemRepo: Repository<SaleItem>,
        @InjectRepository(Payment)
        private readonly paymentRepo: Repository<Payment>,
        @InjectRepository(Refund)
        private readonly refundRepo: Repository<Refund>,
        @InjectRepository(User)
        private readonly userRepo: Repository<User>,
        @InjectRepository(Customer)
        private readonly customerRepo: Repository<Customer>,
        @InjectRepository(Product)
        private readonly productRepo: Repository<Product>,
        @InjectRepository(Activity)
        private readonly activityRepo: Repository<Activity>,
        private readonly dataSource: DataSource,
    ) { }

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

    private getEmployeeVisuals(name: string, id: number) {
        const initials = name
            ? name
                .split(" ")
                .filter(Boolean)
                .slice(0, 2)
                .map((n) => n[0].toUpperCase())
                .join("")
            : "ST";
        const color = AVATAR_COLORS[id % AVATAR_COLORS.length];
        return { initials, color };
    }

    async getSales(query: QuerySalesDto, userId: number) {
        const { orgId, org } = await this.getUserWithOrg(userId);
        const currency = org.currency || "MAD";

        const qb = this.saleRepo
            .createQueryBuilder("sale")
            .leftJoinAndSelect("sale.customer", "customer")
            .leftJoinAndSelect("sale.user", "user")
            .leftJoinAndSelect("sale.items", "items")
            .where("sale.organization_id = :orgId", { orgId });

        // Date range filter
        const now = new Date();
        const range = query.dateRange?.toLowerCase();
        if (range === "today") {
            const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0);
            const endOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);
            qb.andWhere("sale.created_at BETWEEN :startOfDay AND :endOfDay", { startOfDay, endOfDay });
        } else if (range === "thismonth") {
            const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1, 0, 0, 0);
            qb.andWhere("sale.created_at >= :startOfMonth", { startOfMonth });
        }

        // Search filter (Order ID or Customer name)
        if (query.search && query.search.trim()) {
            const s = `%${query.search.trim().toLowerCase()}%`;
            qb.andWhere(
                "(LOWER(sale.order_number) LIKE :s OR LOWER(customer.name) LIKE :s OR LOWER(sale.customer_name_cache) LIKE :s)",
                { s },
            );
        }

        // Employee filter
        if (query.employee && query.employee.toLowerCase() !== "all") {
            qb.andWhere("(LOWER(user.FullName) = :emp OR user.id = :empId)", {
                emp: query.employee.toLowerCase(),
                empId: isNaN(Number(query.employee)) ? -1 : Number(query.employee),
            });
        }

        // Payment method filter (cast enum to text for lowercase comparison in Postgres)
        if (query.payment && query.payment.toLowerCase() !== "all") {
            qb.andWhere("LOWER(sale.payment_method::text) = :pm", { pm: query.payment.toLowerCase() });
        }

        // Status filter (cast enum to text for lowercase comparison in Postgres)
        if (query.status && query.status.toLowerCase() !== "all") {
            const status = query.status.toLowerCase();
            // Only allow valid statuses: paid, refunded
            if (status === "paid" || status === "refunded") {
                qb.andWhere("LOWER(sale.status::text) = :st", { st: status });
            }
        }

        qb.orderBy("sale.created_at", "DESC");

        const page = Math.max(1, query.page || 1);
        const pageSize = Math.max(1, query.pageSize || 10);
        qb.skip((page - 1) * pageSize).take(pageSize);

        const [records, totalOrders] = await qb.getManyAndCount();

        const formattedOrders = records.map((order) => {
            const staffName = order.user?.FullName || "Staff";
            const visuals = this.getEmployeeVisuals(staffName, order.user?.id || 1);
            const custName = order.customer?.name || order.customer_name_cache || "Walk-in customer";

            return {
                id: order.order_number,
                dbId: order.id,
                customer: custName,
                date: order.created_at.toISOString(),
                employee: {
                    id: order.user?.id,
                    name: staffName,
                    initials: visuals.initials,
                    color: visuals.color,
                },
                payment: order.payment_method.charAt(0).toUpperCase() + order.payment_method.slice(1),
                total: Number(order.total),
                subtotal: Number(order.subtotal),
                discount: Number(order.discount),
                status: order.status,
                currency,
                itemsCount: order.items?.length || 0,
            };
        });

        const totalPages = Math.max(1, Math.ceil(totalOrders / pageSize));

        return {
            orders: formattedOrders,
            totalOrders,
            currentPage: page,
            totalPages,
            pageSize,
        };
    }

    async getStats(userId: number) {
        const { orgId, org } = await this.getUserWithOrg(userId);
        const currency = "MAD";

        const totalCount = await this.saleRepo.count({ where: { organization_id: orgId } });

        const rawTotalSales = await this.saleRepo
            .createQueryBuilder("sale")
            .select("SUM(sale.total)", "sum")
            .where("sale.organization_id = :orgId", { orgId })
            .andWhere("sale.status = :status", { status: SaleStatus.PAID })
            .getRawOne();
        const totalSalesAmount = Number(rawTotalSales?.sum || 0);

        const paidCount = await this.saleRepo.count({
            where: { organization_id: orgId, status: SaleStatus.PAID },
        });

        const refundedSales = await this.saleRepo
            .createQueryBuilder("sale")
            .select("COUNT(sale.id)", "count")
            .addSelect("SUM(sale.total)", "sum")
            .where("sale.organization_id = :orgId", { orgId })
            .andWhere("sale.status = :status", { status: SaleStatus.REFUNDED })
            .getRawOne();
        const refundedCount = Number(refundedSales?.count || 0);
        const refundedSum = Number(refundedSales?.sum || 0);

        const paidPct = totalCount > 0 ? ((paidCount / totalCount) * 100).toFixed(1) : "0";

        return [
            {
                title: "Total Sales",
                value: totalSalesAmount.toLocaleString("en-US"),
                currency,
                tone: "indigo",
                foot: `${paidCount} paid orders (${paidPct}%)`,
            },
            {
                title: "Refunded",
                value: refundedSum.toLocaleString("en-US"),
                currency,
                tone: "red",
                foot: `${refundedCount} refunded orders`,
            },
            {
                title: "Conversion",
                value: paidPct,
                tone: "green",
                foot: "Paid / Total orders",
            },
        ];
    }

    async getSaleDetails(orderIdentifier: string, userId: number) {
        const { orgId, org } = await this.getUserWithOrg(userId);

        const isNumeric = /^\d+$/.test(orderIdentifier);
        const sale = await this.saleRepo.findOne({
            where: isNumeric
                ? [{ id: Number(orderIdentifier), organization_id: orgId }, { order_number: orderIdentifier, organization_id: orgId }]
                : [{ order_number: orderIdentifier, organization_id: orgId }],
            relations: { items: true, payments: true, customer: true, user: true },
        });

        if (!sale) {
            throw new NotFoundException(`Sale ${orderIdentifier} not found`);
        }

        const staffName = sale.user?.FullName || "Staff";
        const visuals = this.getEmployeeVisuals(staffName, sale.user?.id || 1);
        const custName = sale.customer?.name || sale.customer_name_cache || "Walk-in customer";

        return {
            id: sale.order_number,
            dbId: sale.id,
            customer: custName,
            date: sale.created_at.toISOString(),
            employee: {
                id: sale.user?.id,
                name: staffName,
                initials: visuals.initials,
                color: visuals.color,
            },
            payment: sale.payment_method.charAt(0).toUpperCase() + sale.payment_method.slice(1),
            total: Number(sale.total),
            subtotal: Number(sale.subtotal),
            discount: Number(sale.discount),
            status: sale.status,
            currency: org.currency || "MAD",
            items: sale.items?.map((item) => ({
                id: item.id,
                productName: item.product_name_cache || `Product ${item.product_id}`,
                quantity: item.quantity,
                unitPrice: Number(item.unit_price),
                lineTotal: Number(item.unit_price) * item.quantity,
            })) || [],
            payments: sale.payments?.map((p) => ({
                method: p.method,
                amount: Number(p.amount),
            })) || [],
        };
    }

    async createSale(dto: CreateSaleDto, userId: number) {
        const { user, orgId, org } = await this.getUserWithOrg(userId);
        return this.dataSource.transaction(async (manager) => {
            const saleRepo = manager.getRepository(Sale);
            const saleItemRepo = manager.getRepository(SaleItem);
            const paymentRepo = manager.getRepository(Payment);
            const productRepo = manager.getRepository(Product);
            const customerRepo = manager.getRepository(Customer);
            const sessionRepo = manager.getRepository(CaisseSession);
            const stockMovementRepo = manager.getRepository(StockMovement);

            const items = dto.items || [];
            if (items.length === 0) {
                throw new BadRequestException("At least one item is required");
            }
            const productIds = new Set<number>();

            for (const item of items) {
                if (productIds.has(item.product_id)) {
                    throw new BadRequestException(
                        `Product ${item.product_id} appears more than once`,
                    );
                }
                productIds.add(item.product_id);
            }
            const requestId = dto.request_id.toLowerCase();

            const requestFingerprint = createHash('sha256')
                .update(
                    JSON.stringify({
                        user_id: user.id,
                        caisse_session_id: dto.caisse_session_id,
                        customer_id: dto.customer_id ?? null,
                        payment_method: dto.payment_method,
                        payment_amount_cents: Math.round(dto.payment_amount * 100),
                        discount_cents: Math.round((dto.discount ?? 0) * 100),
                        items: [...items]
                            .sort((a, b) => a.product_id - b.product_id)
                            .map((item) => ({
                                product_id: item.product_id,
                                quantity: item.quantity,
                            })),
                    }),
                )
                .digest('hex');

            // Previously checkout continued directly to customer/session validation.
            // Retry lookup must happen first, including after the session has closed.
            if (requestId) {
                await manager.query(
                    'SELECT pg_advisory_xact_lock(hashtext($1), hashtext($2))',
                    ['sellerflow:checkout', `${orgId}:${requestId}`],
                );

                const existingSale = await saleRepo.findOne({
                    where: {
                        organization_id: orgId,
                        request_id: requestId,
                    },
                });

                if (existingSale) {
                    if (existingSale.request_fingerprint !== requestFingerprint) {
                        throw new ConflictException(
                            'This request ID was already used for a different payment',
                        );
                    }

                    if (!existingSale.checkout_result) {
                        throw new Error('Saved checkout result is missing');
                    }

                    return existingSale.checkout_result;
                }
            }

            let customerId: number | null = null;
            let customerNameCache = "Walk-in customer";

            if (dto.customer_id) {
                const customer = await customerRepo.findOne({
                    where: { id: dto.customer_id, organization_id: orgId },
                });
                if (customer) {
                    customerId = customer.id;
                    customerNameCache = customer.name;
                }
            }

            const caisseSessionId = dto.caisse_session_id;
            // const session = await this.dataSource
            // .getRepository(CaisseSession)
            // .findOne({
            // 	where: {
            // 	id: caisseSessionId,
            // 	organization_id: orgId,
            // 	},
            // });
            const session = await sessionRepo.findOne({
                where: {
                    id: caisseSessionId,
                    organization_id: orgId,
                },
                lock: { mode: 'pessimistic_write' },
            });

            if (!session) {
                throw new NotFoundException("Caisse session not found");
            }

            if (!session.is_active) {
                throw new ConflictException("Caisse session is closed");
            }
            const paymentMethod = dto.payment_method;
            const status = SaleStatus.PAID;
            const discount = dto.discount || 0;
            let subtotal = 0;
            const saleItemsData = [];
            const sortedItems = [...items].sort(
                (a, b) => a.product_id - b.product_id,
            );

            let productsName: string = "";
            for (const item of sortedItems) {
                const product = await productRepo
                    .createQueryBuilder('product')
                    .innerJoin('product.inventory', 'inventory')
                    .where('product.id = :productId', {
                        productId: item.product_id,
                    })
                    .andWhere('inventory.organization_id = :orgId', {
                        orgId,
                    })
                    .setLock('pessimistic_write', undefined, ['product'])
                    .getOne();

                if (!product) {
                    throw new BadRequestException(
                        `Product ${item.product_id} not found`,
                    );
                }

                productsName += product.name + ", ";
                if (product.stock_quantity < item.quantity) {
                    throw new BadRequestException(
                        `Insufficient stock for ${product.name}`,
                    );
                }
                const unitPrice = Number(product.selling_price);
                subtotal += unitPrice * item.quantity;

                saleItemsData.push({
                    product_id: product.id,
                    product_name_cache: product.name,
                    quantity: item.quantity,
                    unit_price: unitPrice,
                    vat_rate: product.vat_rate,
                });
            }

            // const total = Number((subtotal - discount).toFixed(2));
            const subtotalCents = Math.round(subtotal * 100);
            const discountCents = Math.round(discount * 100);

            if (discountCents > subtotalCents) {
                throw new BadRequestException(
                    'Discount cannot exceed subtotal',
                );
            }

            const total = (subtotalCents - discountCents) / 100;
            const paymentAmount = Number(dto.payment_amount.toFixed(2));

            if (paymentMethod === PaymentMethod.CASH && paymentAmount < total) {
                throw new BadRequestException('Cash payment is less than the total');
            }
            if (paymentMethod === PaymentMethod.TPE && paymentAmount !== total) {
                throw new BadRequestException('TPE payment must equal the total');
            }

            const orderNumber = `SO-${orgId}-${Date.now().toString().slice(-6)}${Math.floor(100 + Math.random() * 900)}`;

            const sale = saleRepo.create({
                request_id: requestId,
                request_fingerprint: requestFingerprint,
                order_number: orderNumber,
                organization_id: orgId,
                user_id: user.id,
                customer_id: customerId,
                customer_name_cache: customerNameCache,
                caisse_session_id: caisseSessionId,
                status,
                payment_method: paymentMethod,
                subtotal: subtotal.toFixed(2),
                discount: discount.toFixed(2),
                total: total.toFixed(2),
            } as DeepPartial<Sale>);

            const saved = await saleRepo.save(sale);
            const savedSale = Array.isArray(saved) ? saved[0] : saved;

            const saleItems = saleItemsData.map((item) =>
                saleItemRepo.create({
                    sale_id: savedSale.id,
                    ...item,
                }),
            );
            await saleItemRepo.save(saleItems);

            await paymentRepo.save(
                paymentRepo.create({
                    sale_id: savedSale.id,
                    method: paymentMethod,
                    amount: paymentAmount,
                }),
            );

            // Update product stock quantities
            for (const item of saleItemsData) {
                const product = await productRepo.findOne({
                    where: {
                        id: item.product_id,
                        inventory: {
                            organization_id: orgId,
                        },
                    },
                });
                // if (product) {
                //     product.stock_quantity -= item.quantity;
                //     await productRepo.save(product);
                // }
                if (!product) {
                    throw new NotFoundException(
                        `Product ${item.product_id} not found`,
                    );
                }

                product.stock_quantity -= item.quantity;
                await productRepo.save(product);

                const movement = stockMovementRepo.create({
                    product_id: product.id,
                    user_id: user.id,
                    type: StockMovementType.SALE,
                    quantity: item.quantity,
                    reference_id: String(savedSale.id),
                    note: `Sale ${savedSale.order_number}`,
                });

                await stockMovementRepo.save(movement);
            }

            // Update caisse session balance for cash payments
            // if (paymentMethod === PaymentMethod.CASH) {
            //     const session = await sessionRepo.findOne({
            // 		where: {
            // 		  id: caisseSessionId,
            // 		  organization_id: orgId,
            // 		},
            // 		lock: { mode: 'pessimistic_write' },
            // 	  });
            //     if (session) {
            //         session.expected_balance = Number(session.expected_balance) + total;
            //         await sessionRepo.save(session);
            //     }
            // }
            // Update caisse session balance for cash payments
            if (paymentMethod === PaymentMethod.CASH) {
                session.expected_balance =
                    Number(session.expected_balance) + total;

                await sessionRepo.save(session);
            }

            // Old direct return: return {
            // Keep the response until it is saved in the same checkout transaction.
            const checkoutResult = {
                // id: savedSale.order_number,
                // dbId: savedSale.id,
                id: savedSale.id,
                dbId: savedSale.id,
                receipt_number: savedSale.order_number,
                payment_method: paymentMethod,
                payment_amount: paymentAmount,
                change:
                    paymentMethod === PaymentMethod.CASH
                        ? (Math.round(paymentAmount * 100) - Math.round(total * 100)) / 100
                        : 0,
                customer: customerNameCache,
                date: savedSale.created_at.toISOString(),
                employee: {
                    id: user.id,
                    name: user.FullName,
                    initials: this.getEmployeeVisuals(user.FullName || "Staff", user.id).initials,
                    color: this.getEmployeeVisuals(user.FullName || "Staff", user.id).color,
                },
                payment: paymentMethod.charAt(0).toUpperCase() + paymentMethod.slice(1),
                total,
                subtotal,
                discount,
                status: savedSale.status,
                currency: org.currency || "MAD",
                itemsCount: items.length,
            };

            savedSale.checkout_result = checkoutResult;
            await saleRepo.save(savedSale);
            await this.activityRepo.save(
                this.activityRepo.create({
                    organization_id: orgId,
                    user_id: user.id,
                    type: 'sale',
                    description: `Sold ${productsName.slice(0, -2)} for ${total.toFixed(2)} ${org.currency || "MAD"}`,
                    metadata: {
                        saleId: savedSale.id,
                        orderNumber: savedSale.order_number,
                        total: savedSale.total,
                        paymentMethod: savedSale.payment_method,
                        customerId: savedSale.customer_id,
                    },
                }),
            );

            return checkoutResult;
        });
    }


    /**
     * Refund a sale.
     *
     * - A full refund (no `amount`, or the whole total) puts every item back in
     *   stock and records a `return` stock movement for each one.
     * - A partial refund is money only: stock is never touched, because the
     *   request does not say which items came back. The sum of all refunds can
     *   never exceed the sale total, and the sale is marked refunded only when
     *   the whole total has been paid back.
     * - Refunding a cash sale takes the money out of the open caisse session, so
     *   one must be open. Card (TPE) refunds do not touch the drawer.
     * - Everything runs in one transaction with the sale row locked, so two
     *   refunds of the same sale cannot both succeed.
     */
    async refundSale(orderIdentifier: string, dto: RefundSaleDto, userId: number) {
        const { user, orgId } = await this.getUserWithOrg(userId);
        const isNumeric = /^\d+$/.test(orderIdentifier);

        return this.dataSource.transaction(async (manager) => {
            const saleRepo = manager.getRepository(Sale);
            const refundRepo = manager.getRepository(Refund);

            const sale = await saleRepo.findOne({
                where: isNumeric
                    ? [
                        { id: Number(orderIdentifier), organization_id: orgId },
                        { order_number: orderIdentifier, organization_id: orgId },
                    ]
                    : [{ order_number: orderIdentifier, organization_id: orgId }],
                lock: { mode: 'pessimistic_write' },
            });

            if (!sale) {
                throw new NotFoundException(`Sale ${orderIdentifier} not found`);
            }

            if (sale.status === SaleStatus.REFUNDED) {
                throw new BadRequestException("Sale is already fully refunded");
            }

            const totalCents = Math.round(Number(sale.total) * 100);
            const freeSale = totalCents === 0;

            const refunded = await refundRepo
                .createQueryBuilder('refund')
                .select('COALESCE(SUM(refund.amount), 0)', 'sum')
                .where('refund.sale_id = :saleId', { saleId: sale.id })
                .getRawOne<{ sum: string }>();
            const alreadyCents = Math.round(Number(refunded?.sum ?? 0) * 100);
            const remainingCents = totalCents - alreadyCents;

            const requestedCents =
                freeSale
                    ? 0
                    : dto.amount === undefined
                        ? remainingCents
                        : Math.round(dto.amount * 100);

            const minCents = freeSale ? 0 : 1;
            if (requestedCents < minCents || requestedCents > remainingCents) {
                throw new BadRequestException(
                    `Refund amount must be between ${(minCents / 100).toFixed(2)} and ${(remainingCents / 100).toFixed(2)} MAD`,
                );
            }

            // Only a refund of the whole sale returns the goods to stock.
            const restoresStock = alreadyCents === 0 && requestedCents === (freeSale ? 0 : totalCents);
            const completesRefund = requestedCents === remainingCents;

            let cashReturnedCents = 0;
            if (sale.payment_method === PaymentMethod.CASH && requestedCents > 0) {
                const sessionRepo = manager.getRepository(CaisseSession);
                const session = await sessionRepo.findOne({
                    where: { organization_id: orgId, is_active: true },
                    lock: { mode: 'pessimistic_write' },
                });
                if (!session) {
                    throw new ConflictException(
                        'Open a caisse session before refunding a cash sale: the money leaves the drawer.',
                    );
                }
                session.expected_balance =
                    (Math.round(Number(session.expected_balance) * 100) - requestedCents) / 100;
                await sessionRepo.save(session);
                cashReturnedCents = requestedCents;
            }

            if (restoresStock) {
                const items = await manager.getRepository(SaleItem).find({
                    where: { sale_id: sale.id },
                    order: { product_id: 'ASC' },
                });
                const productRepo = manager.getRepository(Product);
                const movementRepo = manager.getRepository(StockMovement);
                for (const item of items) {
                    // The product may have been deleted since the sale.
                    if (item.product_id === null) continue;
                    const product = await productRepo
                        .createQueryBuilder('product')
                        .innerJoin('product.inventory', 'inventory')
                        .where('product.id = :productId', { productId: item.product_id })
                        .andWhere('inventory.organization_id = :orgId', { orgId })
                        .setLock('pessimistic_write', undefined, ['product'])
                        .getOne();
                    if (!product) continue;

                    product.stock_quantity += item.quantity;
                    await productRepo.save(product);
                    await movementRepo.save(
                        movementRepo.create({
                            product_id: product.id,
                            user_id: user.id,
                            type: StockMovementType.RETURN,
                            quantity: item.quantity,
                            reference_id: String(sale.id),
                            note: `Refund ${sale.order_number}`,
                        }),
                    );
                }
            }

            const reason = dto.reason || "Customer return";
            await refundRepo.save(
                refundRepo.create({
                    sale_id: sale.id,
                    amount: requestedCents / 100,
                    reason,
                    processed_by: userId,
                }),
            );

            if (completesRefund) {
                sale.status = SaleStatus.REFUNDED;
                await saleRepo.save(sale);
            }

            return {
                message: `Sale ${orderIdentifier} refunded successfully`,
                refund: {
                    amount: requestedCents / 100,
                    reason,
                },
                sale_status: sale.status,
                remaining_refundable: (remainingCents - requestedCents) / 100,
                stock_restored: restoresStock,
                cash_returned: cashReturnedCents / 100,
            };
        });
    }
}
