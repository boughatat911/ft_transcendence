import type { Order } from './types';

function esc(str: string): string {
    return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function fmt(n: number, locale: string): string {
    return n.toLocaleString(locale, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

type TranslationFn = (key: string, params?: Record<string, string | number>) => string;

export default function printReceipt(order: Order, t?: TranslationFn) {
    const currency = order.currency ?? 'MAD';
    const items = order.items ?? [];
    const subtotal = order.subtotal ?? order.total;
    const discount = order.discount ?? 0;
    const isRefunded = order.status === 'refunded';

    // Determine locale from t function or default to en-US
    const locale = t ? (t('__locale__') || 'en-US') : 'en-US';
    const dateStr = new Date(order.date).toLocaleString(locale, {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });

    const tr = (key: string, params?: Record<string, string | number>) => t ? t(key, params) : key;

    const itemRows = items
        .map(
            (item, i) => `
    <tr>
      <td class="cell">${i + 1}</td>
      <td class="cell">${esc(item.productName)}</td>
      <td class="cell-right">${item.quantity}</td>
      <td class="cell-right">${fmt(item.unitPrice, locale)}</td>
      <td class="cell-right">${fmt(item.lineTotal, locale)}</td>
    </tr>`
        )
        .join('');

    const journalRows = `
    <tr>
      <td class="jcell jdate">${dateStr}</td>
      <td class="jcell jref">${esc(order.id)}</td>
      <td class="jcell">${esc(order.customer)}</td>
      <td class="jcell">
        <span class="account-code">5161</span> ${tr('caisseSales.caisseAccount')}
      </td>
      <td class="jcell-right">${fmt(order.total, locale)}</td>
      <td class="jcell-right"></td>
    </tr>
    ${
        discount > 0
            ? `
    <tr>
      <td class="jcell"></td>
      <td class="jcell"></td>
      <td class="jcell"></td>
      <td class="jcell indent">
        <span class="account-code">7119</span> ${tr('caisseSales.rrrAccordes')}
      </td>
      <td class="jcell-right">${fmt(discount, locale)}</td>
      <td class="jcell-right"></td>
    </tr>`
            : ''
    }
    <tr>
      <td class="jcell"></td>
      <td class="jcell"></td>
      <td class="jcell"></td>
      <td class="jcell indent">
        <span class="account-code">7111</span> ${tr('caisseSales.ventesDeMarchandises')}
      </td>
      <td class="jcell-right"></td>
      <td class="jcell-right">${fmt(subtotal, locale)}</td>
    </tr>`;

    const html = `<!DOCTYPE html>
<html lang="${locale.startsWith('fr') ? 'fr' : locale.startsWith('es') ? 'es' : 'en'}">
<head>
<meta charset="utf-8" />
<title>${tr('caisseSales.receiptTitle')} ${esc(order.id)}</title>
<style>
  @page { size: A4; margin: 18mm 15mm; }
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body { font-family: -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; font-size: 11px; color: #1e293b; line-height: 1.5; }

  .header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 20px; padding-bottom: 14px; border-bottom: 2px solid #1e293b; }
  .brand { font-size: 18px; font-weight: 700; color: #4f46e5; letter-spacing: -0.3px; }
  .receipt-label { font-size: 12px; font-weight: 600; color: #64748b; margin-top: 2px; }
  .header-right { text-align: right; font-size: 10px; color: #64748b; }

  .meta-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px 32px; margin-bottom: 20px; padding: 10px 14px; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 6px; }
  .meta-label { font-size: 9px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.5px; color: #94a3b8; }
  .meta-value { font-size: 11px; font-weight: 500; color: #1e293b; }

  .section-title { font-size: 11px; font-weight: 700; color: #334155; margin-bottom: 6px; text-transform: uppercase; letter-spacing: 0.4px; }

  /* Items table */
  table.items { width: 100%; border-collapse: collapse; margin-bottom: 16px; font-size: 10.5px; }
  table.items thead { background: #f1f5f9; }
  table.items th { padding: 6px 10px; text-align: left; font-weight: 600; font-size: 9px; text-transform: uppercase; letter-spacing: 0.4px; color: #64748b; border-bottom: 1px solid #cbd5e1; }
  table.items th.right { text-align: right; }
  .cell { padding: 5px 10px; border-bottom: 1px solid #f1f5f9; color: #334155; }
  .cell-right { padding: 5px 10px; text-align: right; border-bottom: 1px solid #f1f5f9; color: #1e293b; font-variant-numeric: tabular-nums; }

  /* Totals */
  .totals { width: 260px; margin-left: auto; margin-bottom: 22px; }
  .totals-row { display: flex; justify-content: space-between; padding: 3px 0; font-size: 10.5px; color: #475569; }
  .totals-row.grand { padding: 7px 0; margin-top: 4px; border-top: 2px solid #1e293b; font-size: 13px; font-weight: 700; color: #1e293b; }
  .totals-row.refund { color: #dc2626; }

  /* Journal entry */
  .journal-wrap { margin-top: 24px; padding-top: 16px; border-top: 1px dashed #cbd5e1; }
  table.journal { width: 100%; border-collapse: collapse; font-size: 10.5px; }
  table.journal thead { background: #f1f5f9; }
  table.journal th { padding: 6px 10px; text-align: left; font-weight: 600; font-size: 9px; text-transform: uppercase; letter-spacing: 0.4px; color: #64748b; border-bottom: 1px solid #cbd5e1; }
  table.journal th.right { text-align: right; }
  .jcell { padding: 4px 10px; border-bottom: 1px solid #f1f5f9; color: #334155; }
  .jcell-right { padding: 4px 10px; text-align: right; border-bottom: 1px solid #f1f5f9; color: #1e293b; font-variant-numeric: tabular-nums; }
  .jdate { white-space: nowrap; }
  .jref { color: #64748b; }
  .indent { padding-left: 32px; }
  .account-code { display: inline-block; margin-right: 6px; font-family: "SF Mono", "Cascadia Code", Consolas, monospace; font-size: 9.5px; color: #64748b; }
  .journal-total { border-top: 2px solid #cbd5e1; background: #f8fafc; font-weight: 600; }
  .journal-total td { padding: 6px 10px; }

  .footer { margin-top: 28px; padding-top: 12px; border-top: 1px solid #e2e8f0; display: flex; justify-content: space-between; font-size: 9px; color: #94a3b8; }

  .status-badge { display: inline-block; padding: 2px 8px; border-radius: 4px; font-size: 9px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.3px; }
  .status-paid { background: #dcfce7; color: #166534; }
  .status-refunded { background: #fee2e2; color: #991b1b; }
</style>
</head>
<body>
  <div class="header">
    <div>
      <div class="brand">SellerFlow</div>
      <div class="receipt-label">${tr('caisseSales.receiptLabel')}</div>
    </div>
    <div class="header-right">
      <div style="font-size:12px;font-weight:600;color:#1e293b;">${esc(order.id)}</div>
      <div>${dateStr}</div>
      <div><span class="status-badge ${isRefunded ? 'status-refunded' : 'status-paid'}">${isRefunded ? tr('caisseSales.statusRefunded') : tr('caisseSales.statusPaid')}</span></div>
    </div>
  </div>

  <div class="meta-grid">
    <div><div class="meta-label">${tr('caisseSales.customer')}</div><div class="meta-value">${esc(order.customer)}</div></div>
    <div><div class="meta-label">${tr('caisseSales.paymentMethod')}</div><div class="meta-value">${esc(order.payment)}</div></div>
    <div><div class="meta-label">${tr('caisseSales.cashier')}</div><div class="meta-value">${esc(order.employee.name)}</div></div>
    <div><div class="meta-label">${tr('caisseSales.currency')}</div><div class="meta-value">${esc(currency)}</div></div>
  </div>

  ${
      items.length > 0
          ? `
  <div class="section-title">${tr('caisseSales.itemsDetail')}</div>
  <table class="items">
    <thead>
      <tr>
        <th style="width:30px">#</th>
        <th>${tr('caisseSales.product')}</th>
        <th class="right">${tr('caisseSales.qty')}</th>
        <th class="right">${tr('caisseSales.unitPrice')}</th>
        <th class="right">${tr('caisseSales.amount')}</th>
      </tr>
    </thead>
    <tbody>${itemRows}</tbody>
  </table>`
          : ''
  }

  <div class="totals">
    <div class="totals-row"><span>${tr('caisseSales.subtotal')}</span><span>${fmt(subtotal, locale)} ${esc(currency)}</span></div>
    ${
        discount > 0
            ? `<div class="totals-row"><span>${tr('caisseSales.discount')}</span><span>−${fmt(discount, locale)} ${esc(currency)}</span></div>`
            : ''
    }
    <div class="totals-row grand ${isRefunded ? 'refund' : ''}"><span>${tr('caisseSales.total')}</span><span>${isRefunded ? '−' : ''}${fmt(
        order.total,
        locale
    )} ${esc(currency)}</span></div>
  </div>

  <div class="journal-wrap">
    <div class="section-title">${tr('caisseSales.journalEntry')}</div>
    <table class="journal">
      <thead>
        <tr>
          <th>${tr('caisseSales.date')}</th>
          <th>${tr('caisseSales.ref')}</th>
          <th>${tr('caisseSales.label')}</th>
          <th>${tr('caisseSales.account')}</th>
          <th class="right">${tr('caisseSales.debit')}</th>
          <th class="right">${tr('caisseSales.credit')}</th>
        </tr>
      </thead>
      <tbody>${journalRows}</tbody>
      <tfoot>
        <tr class="journal-total">
          <td colspan="4">${tr('common.total')}</td>
          <td class="jcell-right" style="font-weight:600">${fmt(subtotal, locale)}</td>
          <td class="jcell-right" style="font-weight:600">${fmt(subtotal, locale)}</td>
        </tr>
      </tfoot>
    </table>
  </div>

  <div class="footer">
    <span>${tr('caisseSales.generatedBy')}   ${new Date().toLocaleDateString(locale)}</span>
    <span>${tr('caisseSales.analyticAccounting')}</span>
  </div>

  <script>window.onload=function(){window.print();}<\/script>
</body>
</html>`;

    const win = window.open('', '_blank');
    if (win) {
        win.document.write(html);
        win.document.close();
    }
}
