import { BadRequestException, Injectable } from '@nestjs/common';
import { DashboardQueryDto } from './dto/create-dashboard.dto.js';
import { UpdateDashboardDto } from './dto/update-dashboard.dto.js';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { User } from '../users/user.Entity.js';
import { Sale } from '../sales/entities/sale.entity.js';
import { Expense } from '../expenses/entities/expense.entity.js';
import { StockMovement } from '../stock-movement/entities/stock-movement.entity.js';
import { statSync } from 'fs';
import { Product } from '../product/entities/product.entity.js';
import { SaleItem } from '../sales/entities/sale-item.entity.js';
import { Inventory } from '../inventory/entities/inventory.entity.js';
import { ExpenseCategoryOverview, SaleTyppe } from '../utils/types.js';

export type stockT = {
  id: number;
  product_id: number;
  user_id: number | null;
  type: StockMovementType;
  quantity: number;
  reference_id: string | null;
  note: string | null;
  created_at: Date;
};

export type StockMovementType =
  | 'purchase'
  | 'sale'
  | 'adjustment'
  | 'return';


@Injectable()
export class DashboardService {
  // @InjectRepository(User) private readonly userRepo: Repository<User>;
  @InjectRepository(Sale) private readonly salesRepo: Repository<Sale>;
  @InjectRepository(SaleItem) private readonly saleItemRepo: Repository<SaleItem>;
  // @InjectRepository(Expense) private readonly expenseRepo: Repository<Expense>;
  @InjectRepository(Product) private readonly productRepo: Repository<Product>;
  @InjectRepository(StockMovement) private readonly stockRepo: Repository<StockMovement>;
  @InjectRepository(Inventory) private readonly inventoryRepo: Repository<Inventory>;
  constructor(
    private readonly dataSource: DataSource,
  ) { }



  async handlePeriods(value: string, id: string, orgId: string) {
    const organizationId = Number(orgId);
    const days = this.getPeriodDays(value);

    const sales = await this.getSalesStats(organizationId, value);
    const productsStock = await this.getLowStock(organizationId);
    const totalProfit = await this.getProfit(organizationId, value);
    const chartData = await this.getProfitChart(organizationId, value);
    const totalProduct = await this.getTotalProducts(organizationId, value);
    const bestSellingProducts = await this.getBestSellingProduct(
      organizationId,
      value,
    );

    const expensesOverview = await this.getExpensesOverview(
      organizationId,
      value,
    );

    const expensesByCategory = await this.getExpensesByCategory(
      organizationId,
      value,
    );



    return {
      value: value,
      sales: sales,
      lowStock: productsStock,
      totalProfit: totalProfit,
      profitchart: chartData,
      totalProducts: totalProduct,
      bestSellingProducts: bestSellingProducts,
      expensesOverview: expensesOverview,
      expensesByCategory: expensesByCategory,
      salesTransactions: await this.salesRepo
        .createQueryBuilder('sales')
        .where('sales.organization_id = :organizationId', { organizationId })
        .andWhere('sales.status = :status', { status: 'paid' })
        .andWhere('sales.created_at >= CURRENT_DATE - (:days - 1)', {
          days,
        })
        .andWhere("sales.created_at < CURRENT_DATE + INTERVAL '1 day'")
        .getCount(),
    };
  }

  private async getTotalProducts(orgId: number, value: string) {
    const result = await this.productRepo
      .createQueryBuilder("product")
      .innerJoin("product.inventory", "inventory")
      .where("inventory.organization_id = :orgId", { orgId })
      .getCount();

    return result;
  }

  private async getSalesStats(organizationId: number, period: string) {
    const days = this.getPeriodDays(period);

    const result = await this.salesRepo
      .createQueryBuilder('sales')
      .select('COALESCE(SUM(sales.total), 0)', 'totalSales')
      .where('sales.organization_id = :organizationId', { organizationId })
      .andWhere('sales.status = :status', { status: 'paid' })
      .andWhere(
        'sales.created_at >= CURRENT_DATE - (:days::int - 1)',
        { days },
      )
      .andWhere("sales.created_at < CURRENT_DATE + INTERVAL '1 day'")
      .getRawOne();

    return {
      totalSales: Number(result.totalSales),
    };
  }



  private async getLowStock(organizationId: number) {
    const result = await this.productRepo
      .createQueryBuilder('product')
      .innerJoin('product.inventory', 'inventory')
      .where('inventory.organization_id = :organizationId', {
        organizationId,
      })
      .andWhere('product.stock_quantity <= product.minimum_stock')
      .getMany();

    return {
      total: result.length,
      array: result,
    };
  }

  private async getProfitChart(organizationId: number, stats: string) {
    const periods: Record<string, number> = {
      week: 7,
      month: 30,
      "3-months": 90,
      year: 365,
    };

    const days = periods[stats] ?? 7;

    return this.dataSource.query(
      `
    WITH dates AS (
      SELECT generate_series(
        CURRENT_DATE - ($2::int - 1),
        CURRENT_DATE,
        INTERVAL '1 day'
      )::date AS date
    ),

    daily_stats AS (
      SELECT
        s.created_at::date AS date,
        SUM(s.total) AS revenue,
        SUM(s.total - costs.cogs) AS profit
      FROM sales s
      INNER JOIN (
        SELECT
          si.sale_id,
          SUM(p.purchase_price * si.quantity) AS cogs
        FROM sales_items si
        INNER JOIN products p ON p.id = si.product_id
        GROUP BY si.sale_id
      ) costs ON costs.sale_id = s.id
      WHERE s.organization_id = $1
        AND s.status = 'paid'
        AND s.created_at >= CURRENT_DATE - ($2::int - 1)
        AND s.created_at < CURRENT_DATE + INTERVAL '1 day'
      GROUP BY s.created_at::date
    )

    SELECT
      TO_CHAR(d.date, 'YYYY-MM-DD') AS date,
      COALESCE(ds.revenue, 0) AS revenue,
      COALESCE(ds.profit, 0) AS profit
    FROM dates d
    LEFT JOIN daily_stats ds ON ds.date = d.date
    ORDER BY d.date;
    `,
      [organizationId, days],
    );
  }

  private getPeriodDays(stats: string): number {
    const periods: Record<string, number> = {
      week: 7,
      month: 30,
      "3-months": 90,
      year: 365,
    };

    return periods[stats] ?? 7;
  }

  async getBestSellingProduct(orgId: number, period: string) {
    const days = this.getPeriodDays(period);

    const inventories = await this.inventoryRepo.find({
      where: { organization_id: orgId },
      select: { id: true },
    });

    const inventoryIds = inventories.map((inventory) => inventory.id);

    if (!inventoryIds.length) return [];

    return this.saleItemRepo
      .createQueryBuilder('item')
      .innerJoin('item.sale', 'sale')
      .leftJoin('item.product', 'product')
      .select('item.product_id', 'productId')
      .addSelect(
        "COALESCE(product.name, item.product_name_cache, 'Deleted product')",
        'productName',
      )
      .addSelect('SUM(item.quantity)', 'quantitySold')
      .addSelect('SUM(item.quantity * item.unit_price)', 'revenue')
      .where('sale.organization_id = :orgId', { orgId })
      .andWhere('sale.status = :status', { status: 'paid' })
      .andWhere('sale.created_at >= CURRENT_DATE - (:days::int - 1)', {
        days,
      })
      .andWhere("sale.created_at < CURRENT_DATE + INTERVAL '1 day'")
      .andWhere('product.inventory_id IN (:...inventoryIds)', {
        inventoryIds,
      })
      .groupBy('item.product_id')
      .addGroupBy(
        "COALESCE(product.name, item.product_name_cache, 'Deleted product')",
      )
      .orderBy('SUM(item.quantity)', 'DESC')
      .getRawMany();
  }

  private async getProfit(organizationId: number, period: string) {
    const days = this.getPeriodDays(period);

    const result = await this.dataSource.query(
      `
    SELECT
      COALESCE(SUM(s.total - costs.cogs), 0) AS "grossProfit"
    FROM sales s
    INNER JOIN (
      SELECT
        si.sale_id,
        SUM(p.purchase_price * si.quantity) AS cogs
      FROM sales_items si
      INNER JOIN products p ON p.id = si.product_id
      GROUP BY si.sale_id
    ) costs ON costs.sale_id = s.id
    WHERE s.organization_id = $1
      AND s.status = 'paid'
      AND s.created_at >= CURRENT_DATE - ($2::int - 1)
      AND s.created_at < CURRENT_DATE + INTERVAL '1 day'
    `,
      [organizationId, days],
    );

    return {
      profit: Number(result[0].grossProfit),
    };
  }



  async getRecentSales(organizationId: number, limit = 5) {
    const sales = await this.dataSource.query(
      `
    SELECT
      s.id,
      s.order_number AS "orderNumber",
      COALESCE(
        NULLIF(BTRIM(s.customer_name_cache), ''),
        c.name,
        'Guest'
      ) AS "customerName",
      s.created_at AS date,
      s.total AS total,
      s.status AS status,
      s.payment_method AS "paymentMethod"
    FROM sales s
    LEFT JOIN customers c
      ON c.id = s.customer_id
    WHERE s.organization_id = $1
    ORDER BY s.created_at DESC, s.id DESC
    LIMIT $2
    `,
      [organizationId, limit],
    );

    return sales.map((sale: SaleTyppe) => ({
      ...sale,
      total: Number(sale.total),
    }));
  }

  private async getExpensesOverview(
    organizationId: number,
    period: string,
  ) {
    const days = this.getPeriodDays(period);
    console.log("Expenses overview:", {
      organizationId,
      period,
      days,
    });

    const result = await this.dataSource.query(
      `
        SELECT
            COALESCE(SUM(cost_amount), 0) AS "totalExpenses",

            COALESCE(
                SUM(cost_amount) FILTER (
                    WHERE payment_status = 'paid'
                ), 0
            ) AS "paidExpenses",

            COALESCE(
                SUM(cost_amount) FILTER (
                    WHERE payment_status = 'unpaid'
                ), 0
            ) AS "unpaidExpenses",

            COUNT(*) AS "expenseCount"

        FROM expenses
        WHERE organization_id = $1
          AND date >= CURRENT_DATE - ($2::int - 1)
          AND date <= CURRENT_DATE
        `,
      [organizationId, days],
    );

    return {
      totalExpenses: Number(result[0].totalExpenses),
      paidExpenses: Number(result[0].paidExpenses),
      unpaidExpenses: Number(result[0].unpaidExpenses),
      expenseCount: Number(result[0].expenseCount),
    };
  }

  private async getExpensesByCategory(
    organizationId: number,
    period: string,
  ): Promise<ExpenseCategoryOverview[]> {
    const days = this.getPeriodDays(period);

    const result = await this.dataSource.query(
      `
        SELECT
            category_name AS "categoryName",
            COALESCE(SUM(cost_amount), 0) AS amount,
            COUNT(*) AS count
        FROM expenses
        WHERE organization_id = $1
          AND date >= CURRENT_DATE - ($2::int - 1)
          AND date <= CURRENT_DATE
        GROUP BY category_name
        ORDER BY SUM(cost_amount) DESC
        `,
      [organizationId, days],
    );

    return result.map((item: ExpenseCategoryOverview) => ({
      categoryName: item.categoryName,
      amount: Number(item.amount),
      count: Number(item.count),
    }));
  }

}
