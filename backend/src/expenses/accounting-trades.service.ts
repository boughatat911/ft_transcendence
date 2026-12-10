import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Sale } from '../sales/entities/sale.entity.js';
import { Refund } from '../sales/entities/refund.entity.js';
import { Purchase } from '../purchases/entities/purchase.entity.js';
import { PurchaseStatus } from '../utils/enums.js';
import { ChartAccount, tradeAccounts } from './chart-of-accounts.js';
import { JournalEntry, credit, debit, toDay } from './journal.js';

// Sales: each sale line keeps the VAT rate of its product (copied at checkout).
// A discount on the whole sale is spread over the lines in proportion to their amounts.
// Older sale lines saved without a rate use 20%. A sale is paid at the cash register,
// so it is paid on its sale date.
// Purchases now store their VAT rate, payment method and payment date. For older purchases
// saved without them, the same fallbacks are used: 20% VAT (recoverable), paid by bank, on the purchase date.
// If the purchase VAT is not recoverable, it is part of the cost: 6111 gets the amount with VAT.
const ASSUMED_VAT_RATE = 20;

function splitTTC(amountTTC: number, vatRate: number = ASSUMED_VAT_RATE) {
  const amountHT =
    Math.round(((amountTTC * 100) / (100 + vatRate)) * 100) / 100;
  const vatAmount = Math.round((amountTTC - amountHT) * 100) / 100;
  return { amountHT: amountHT, vatAmount: vatAmount, amountTTC: amountTTC };
}

// Splits a sale total (with VAT, after discount) into amount without VAT + VAT, line by line.
function splitSale(sale: Sale) {
  const total = Number(sale.total);
  const items = sale.items || [];
  let gross = 0;
  for (const item of items) {
    gross = gross + Number(item.unit_price) * item.quantity;
  }
  if (gross <= 0) {
    return splitTTC(total);
  }

  const discountFactor = total / gross;
  let amountHT = 0;
  for (const item of items) {
    const lineTTC = Number(item.unit_price) * item.quantity * discountFactor;
    const rate = item.vat_rate ?? ASSUMED_VAT_RATE;
    amountHT = amountHT + (lineTTC * 100) / (100 + rate);
  }
  amountHT = Math.round(amountHT * 100) / 100;
  const vatAmount = Math.round((total - amountHT) * 100) / 100;
  return { amountHT: amountHT, vatAmount: vatAmount, amountTTC: total };
}

// A refund takes back the same share of VAT as the sale it comes from.
function splitRefund(refund: Refund) {
  const refundTTC = Number(refund.amount);
  const saleAmounts = splitSale(refund.sale);
  if (saleAmounts.amountTTC <= 0) {
    return splitTTC(refundTTC);
  }
  const share = refundTTC / saleAmounts.amountTTC;
  const amountHT = Math.round(saleAmounts.amountHT * share * 100) / 100;
  const vatAmount = Math.round((refundTTC - amountHT) * 100) / 100;
  return { amountHT: amountHT, vatAmount: vatAmount, amountTTC: refundTTC };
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
      relations: { items: true },
    });
    for (const sale of sales) {
      entries.push(...this.buildSaleEntries(sale));
    }

    const refunds = await this.refundsRepository.find({
      where: { sale: { organization_id: organizationId } },
      relations: { sale: { items: true } },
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
    const amounts = splitSale(sale);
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
        ].filter((line) => line.debit > 0 || line.credit > 0),
      },
      {
        id: `sale-${sale.id}-payment`,
        date: date,
        reference: sale.order_number,
        label: 'Sale   payment received',
        lines: [
          debit(moneyAccount, amounts.amountTTC),
          credit(tradeAccounts.customers, amounts.amountTTC),
        ],
      },
    ];
  }

  // Refund: D 7111 Sales (HT) / D 4455 VAT charged / C 5161 Cash or 5141 Bank (TTC).
  private buildRefundEntry(refund: Refund): JournalEntry {
    const amounts = splitRefund(refund);

    return {
      id: `refund-${refund.id}`,
      date: toDay(refund.created_at),
      reference: refund.sale.order_number,
      label: 'Refund to customer',
      lines: [
        debit(tradeAccounts.salesOfGoods, amounts.amountHT),
        debit(tradeAccounts.vatCharged, amounts.vatAmount),
        credit(getMoneyAccount(refund.sale.payment_method), amounts.amountTTC),
      ].filter((line) => line.debit > 0 || line.credit > 0),
    };
  }

  // Purchase: D 6111 Purchases of goods (HT) / D 34552 Recoverable VAT / C 4411 Suppliers (TTC).
  // Payment: D 4411 Suppliers / C 5141 Bank.
  private buildPurchaseLines(
    amounts: { amountHT: number; vatAmount: number; amountTTC: number },
    isDeductible: boolean,
  ) {
    if (!isDeductible) {
      return [
        debit(tradeAccounts.purchasesOfGoods, amounts.amountTTC),
        credit(tradeAccounts.suppliers, amounts.amountTTC),
      ];
    }
    const lines = [
      debit(tradeAccounts.purchasesOfGoods, amounts.amountHT),
      debit(tradeAccounts.vatRecoverable, amounts.vatAmount),
      credit(tradeAccounts.suppliers, amounts.amountTTC),
    ];
    return lines.filter((line) => line.debit > 0 || line.credit > 0);
  }

  private buildPurchaseEntries(purchase: Purchase): JournalEntry[] {
    const vatRate = purchase.vat_rate ?? ASSUMED_VAT_RATE;
    const amounts = splitTTC(Number(purchase.total), vatRate);
    const date = toDay(purchase.created_at);
    const paymentDate = purchase.paid_at ? toDay(purchase.paid_at) : date;
    const moneyAccount = getMoneyAccount(purchase.payment_method ?? 'transfer');
    const supplierName =
      purchase.supplier?.name ||
      purchase.supplier_name_cache ||
      'Unknown supplier';

    const entries: JournalEntry[] = [
      {
        id: `purchase-${purchase.id}`,
        date: date,
        reference: purchase.purchase_order_number,
        label: `Purchase of goods   ${supplierName}`,
        lines: this.buildPurchaseLines(
          amounts,
          purchase.vat_deductible !== false,
        ),
      },
    ];

    if (purchase.status === PurchaseStatus.PAID) {
      entries.push({
        id: `purchase-${purchase.id}-payment`,
        date: paymentDate,
        reference: purchase.purchase_order_number,
        label: `Payment   ${supplierName}`,
        lines: [
          debit(tradeAccounts.suppliers, amounts.amountTTC),
          credit(moneyAccount, amounts.amountTTC),
        ],
      });
    }

    return entries;
  }
}
