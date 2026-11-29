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
        private readonly dataSource: DataSource,
    ) {}

    private async getUserWithOrg(userId: number): Promise<{ user: User; orgId: number; org: Organization }> {
        const user = await this.userRepo.findOne({ where: { id: userId } });
        if (!user || !user.organization_id) {
            throw new ForbiddenException("Organization not found for this user");
        }
        const org = await this.dataSource.getRepository(Organization).findOne({ where: { id: user.organization_id } });
        return { user, orgId: user.organization_id as number, org: org || ({} as Organization) };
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

        const items = dto.items || [];
        if (items.length === 0) {
            throw new BadRequestException("At least one item is required");
        }

        let customerId: number | null = null;
        let customerNameCache = "Walk-in customer";

        if (dto.customer_id) {
            const customer = await this.customerRepo.findOne({
                where: { id: dto.customer_id, organization_id: orgId },
            });
            if (customer) {
                customerId = customer.id;
                customerNameCache = customer.name;
            }
        }

        const caisseSessionId = dto.caisse_session_id;

        const paymentMethod = dto.payment_method;
        const status = SaleStatus.PAID;
        const discount = dto.discount || 0;

        let subtotal = 0;
        const saleItemsData = [];

        for (const item of items) {
            const product = await this.productRepo.findOne({
                where: { id: item.product_id },
            });
            if (!product) {
                throw new BadRequestException(`Product ${item.product_id} not found`);
            }
            if (product.stock_quantity < item.quantity) {
                throw new BadRequestException(`Insufficient stock for ${product.name}`);
            }
            const unitPrice = Number(product.selling_price);
            subtotal += unitPrice * item.quantity;

            saleItemsData.push({
                product_id: product.id,
                product_name_cache: product.name,
                quantity: item.quantity,
                unit_price: unitPrice,
            });
        }

        const total = Number((subtotal - discount).toFixed(2));
        const paymentAmount = Number(dto.payment_amount.toFixed(2));

        if (paymentMethod === PaymentMethod.CASH && paymentAmount < total) {
            throw new BadRequestException('Cash payment is less than the total');
        }
        if (paymentMethod === PaymentMethod.TPE && paymentAmount !== total) {
            throw new BadRequestException('TPE payment must equal the total');
        }

        const orderNumber = `SO-${orgId}-${Date.now().toString().slice(-6)}${Math.floor(100 + Math.random() * 900)}`;

        const sale = this.saleRepo.create({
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

        const saved = await this.saleRepo.save(sale);
        const savedSale = Array.isArray(saved) ? saved[0] : saved;

        const saleItems = saleItemsData.map((item) =>
            this.saleItemRepo.create({
                sale_id: savedSale.id,
                ...item,
            }),
        );
        await this.saleItemRepo.save(saleItems);

        await this.paymentRepo.save(
            this.paymentRepo.create({
                sale_id: savedSale.id,
                method: paymentMethod,
                amount: paymentAmount,
            }),
        );

        // Update product stock quantities
        for (const item of saleItemsData) {
            const product = await this.productRepo.findOne({
                where: { id: item.product_id },
            });
            if (product) {
                product.stock_quantity -= item.quantity;
                await this.productRepo.save(product);
            }
        }

        // Update caisse session balance for cash payments
        if (paymentMethod === PaymentMethod.CASH) {
            const session = await this.dataSource.getRepository(CaisseSession).findOne({ where: { id: caisseSessionId } });
            if (session) {
                session.expected_balance = Number(session.expected_balance) + paymentAmount;
                await this.dataSource.getRepository(CaisseSession).save(session);
            }
        }

        return {
            id: savedSale.order_number,
            dbId: savedSale.id,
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
    }

    async refundSale(orderIdentifier: string, dto: RefundSaleDto, userId: number) {
        const { orgId } = await this.getUserWithOrg(userId);

        const isNumeric = /^\d+$/.test(orderIdentifier);
        const sale = await this.saleRepo.findOne({
            where: isNumeric
                ? [{ id: Number(orderIdentifier), organization_id: orgId }, { order_number: orderIdentifier, organization_id: orgId }]
                : [{ order_number: orderIdentifier, organization_id: orgId }],
        });

        if (!sale) {
            throw new NotFoundException(`Sale ${orderIdentifier} not found`);
        }

        if (sale.status === SaleStatus.REFUNDED) {
            throw new BadRequestException("Sale is already fully refunded");
        }

        const refundAmount = dto.amount || Number(sale.total);

        const refund = this.refundRepo.create({
            sale_id: sale.id,
            amount: refundAmount,
            reason: dto.reason || "Customer return",
            processed_by: userId,
        });
        await this.refundRepo.save(refund);

        sale.status = SaleStatus.REFUNDED;
        await this.saleRepo.save(sale);

        return {
            message: `Sale ${orderIdentifier} refunded successfully`,
            refund: {
                amount: refundAmount,
                reason: dto.reason || "Customer return",
            },
        };
    }
}