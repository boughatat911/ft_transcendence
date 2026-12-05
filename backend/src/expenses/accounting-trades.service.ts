import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Sale } from '../sales/entities/sale.entity.js';
import { Refund } from '../sales/entities/refund.entity.js';
import { Purchase } from '../purchases/entities/purchase.entity.js';
import { PurchaseStatus } from '../utils/enums.js';
import { ChartAccount, tradeAccounts } from './chart-of-accounts.js';

// TEMPORARY RULES until sales and purchases store VAT, payment method and payment date:
// 1. Prices include 20% VAT.
// 2. A sale is paid on its sale date.
// 3. A paid purchase is paid on its purchase date.
// 4. A purchase is paid by bank transfer.
const ASSUMED_VAT_RATE = 20;

type JournalLine = {
  accountCode: string;
  accountName: string;
  debit: number;
  credit: number;
};

type JournalEntry = {
  id: string;
  date: string;
  reference: string;
  label: string;
  lines: JournalLine[];
};

function toDay(value: Date | string): string {
  if (value instanceof Date) {
    return value.toISOString().slice(0, 10);
  }
  return String(value).slice(0, 10);
}

function splitTTC(amountTTC: number) {
  const amountHT = Math.round(((amountTTC * 100) / (100 + ASSUMED_VAT_RATE)) * 100) / 100;
  const vatAmount = Math.round((amountTTC - amountHT) * 100) / 100;
  return { amountHT: amountHT, vatAmount: vatAmount, amountTTC: amountTTC };
}

function debit(account: ChartAccount, amount: number): JournalLine {
  return { accountCode: account.code, accountName: account.name, debit: amount, credit: 0 };
}

function credit(account: ChartAccount, amount: number): JournalLine {
  return { accountCode: account.code, accountName: account.name, debit: 0, credit: amount };
}

function getMoneyAccount(salePaymentMethod: string): ChartAccount {
  if (salePaymentMethod === 'cash') {
    return tradeAccounts.cash;
  }
  return tradeAccounts.bank;
}

@Injectable()
export class AccountingTradesService {
  constructor(
    @InjectRepository(Sale)
    private readonly salesRepository: Repository<Sale>,
    @InjectRepository(Refund)
    private readonly refundsRepository: Repository<Refund>,
    @InjectRepository(Purchase)
    private readonly purchasesRepository: Repository<Purchase>,
  ) {}

  async findTradeEntries(organizationId: number): Promise<JournalEntry[]> {
    const entries: JournalEntry[] = [];

    const sales = await this.salesRepository.find({
      where: { organization_id: organizationId },
    });
    for (const sale of sales) {
      entries.push(...this.buildSaleEntries(sale));
    }

    const refunds = await this.refundsRepository.find({
      where: { sale: { organization_id: organizationId } },
      relations: { sale: true },
    });
    for (const refund of refunds) {
      entries.push(this.buildRefundEntry(refund));
    }

    const purchases = await this.purchasesRepository.find({
      where: { organization_id: organizationId },
      relations: { supplier: true },
    });
    for (const purchase of purchases) {
      // A cancelled purchase never happened for accounting.
      if (purchase.status !== PurchaseStatus.CANCELLED) {
        entries.push(...this.buildPurchaseEntries(purchase));
      }
    }

    entries.sort((a, b) => a.date.localeCompare(b.date));
    return entries;
  }

  // Sale: D 3421 Customers (TTC) / C 7111 Sales (HT) / C 4455 VAT charged.
  // Payment received: D 5161 Cash or 5141 Bank / C 3421 Customers.
  private buildSaleEntries(sale: Sale): JournalEntry[] {
    const amounts = splitTTC(Number(sale.total));
    const date = toDay(sale.created_at);
    const moneyAccount = getMoneyAccount(sale.payment_method);

    return [
      {
        id: `sale-${sale.id}`,
        date: date,
        reference: sale.order_number,
        label: 'Sale',
        lines: [
          debit(tradeAccounts.customers, amounts.amountTTC),
          credit(tradeAccounts.salesOfGoods, amounts.amountHT),
          credit(tradeAccounts.vatCharged, amounts.vatAmount),
        ],
      },
      {
        id: `sale-${sale.id}-payment`,
        date: date,
        reference: sale.order_number,
        label: 'Sale — payment received',
        lines: [
          debit(moneyAccount, amounts.amountTTC),
          credit(tradeAccounts.customers, amounts.amountTTC),
        ],
      },
    ];
  }

  // Refund: D 7111 Sales (HT) / D 4455 VAT charged / C 5161 Cash or 5141 Bank (TTC).
  private buildRefundEntry(refund: Refund): JournalEntry {
    const amounts = splitTTC(Number(refund.amount));

    return {
      id: `refund-${refund.id}`,
      date: toDay(refund.created_at),
      reference: refund.sale.order_number,
      label: 'Refund to customer',
      lines: [
        debit(tradeAccounts.salesOfGoods, amounts.amountHT),
        debit(tradeAccounts.vatCharged, amounts.vatAmount),
        credit(getMoneyAccount(refund.sale.payment_method), amounts.amountTTC),
      ],
    };
  }

  // Purchase: D 6111 Purchases of goods (HT) / D 34552 Recoverable VAT / C 4411 Suppliers (TTC).
  // Payment: D 4411 Suppliers / C 5141 Bank.
  private buildPurchaseEntries(purchase: Purchase): JournalEntry[] {
    const amounts = splitTTC(Number(purchase.total));
    const date = toDay(purchase.created_at);
    const supplierName = purchase.supplier?.name || purchase.supplier_name_cache || 'Unknown supplier';

    const entries: JournalEntry[] = [
      {
        id: `purchase-${purchase.id}`,
        date: date,
        reference: purchase.purchase_order_number,
        label: `Purchase of goods — ${supplierName}`,
        lines: [
          debit(tradeAccounts.purchasesOfGoods, amounts.amountHT),
          debit(tradeAccounts.vatRecoverable, amounts.vatAmount),
          credit(tradeAccounts.suppliers, amounts.amountTTC),
        ],
      },
    ];

    if (purchase.status === PurchaseStatus.PAID) {
      entries.push({
        id: `purchase-${purchase.id}-payment`,
        date: date,
        reference: purchase.purchase_order_number,
        label: `Payment — ${supplierName}`,
        lines: [
          debit(tradeAccounts.suppliers, amounts.amountTTC),
          credit(tradeAccounts.bank, amounts.amountTTC),
        ],
      });
    }

    return entries;
  }
}
