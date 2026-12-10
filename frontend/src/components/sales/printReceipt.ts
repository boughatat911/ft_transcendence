import type { Order } from './types';

function esc(str: string): string {
    return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function fmt(n: number): string {
    return n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export default function printReceipt(order: Order) {
    const currency = order.currency ?? 'MAD';
    const items = order.items ?? [];
    const subtotal = order.subtotal ?? order.total;
    const discount = order.discount ?? 0;
    const isRefunded = order.status === 'refunded';
    const dateStr = new Date(order.date).toLocaleString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });

    const itemRows = items
        .map(
            (item, i) => `
    <tr>
      <td class="cell">${i + 1}</td>
      <td class="cell">${esc(item.productName)}</td>
      <td class="cell-right">${item.quantity}</td>
      <td class="cell-right">${fmt(item.unitPrice)}</td>
      <td class="cell-right">${fmt(item.lineTotal)}</td>
    </tr>`
        )
        .join('');

    const journalRows = `
    <tr>
      <td class="jcell jdate">${dateStr}</td>
      <td class="jcell jref">${esc(order.id)}</td>
      <td class="jcell">${esc(order.customer)}</td>
      <td class="jcell">
        <span class="account-code">5161</span> Caisse
      </td>
      <td class="jcell-right">${fmt(order.total)}</td>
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
        <span class="account-code">7119</span> RRR accordés
      </td>
      <td class="jcell-right">${fmt(discount)}</td>
      <td class="jcell-right"></td>
    </tr>`
            : ''
    }
    <tr>
      <td class="jcell"></td>
      <td class="jcell"></td>
      <td class="jcell"></td>
      <td class="jcell indent">
        <span class="account-code">7111</span> Ventes de marchandises
      </td>
      <td class="jcell-right"></td>
      <td class="jcell-right">${fmt(subtotal)}</td>
    </tr>`;

    const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>Receipt ${esc(order.id)}</title>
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
      <div class="receipt-label">Sales Receipt</div>
    </div>
    <div class="header-right">
      <div style="font-size:12px;font-weight:600;color:#1e293b;">${esc(order.id)}</div>
      <div>${dateStr}</div>
      <div><span class="status-badge ${isRefunded ? 'status-refunded' : 'status-paid'}">${
        isRefunded ? 'Refunded' : 'Paid'
    }</span></div>
    </div>
  </div>

  <div class="meta-grid">
    <div><div class="meta-label">Customer</div><div class="meta-value">${esc(order.customer)}</div></div>
    <div><div class="meta-label">Payment Method</div><div class="meta-value">${esc(order.payment)}</div></div>
    <div><div class="meta-label">Cashier</div><div class="meta-value">${esc(order.employee.name)}</div></div>
    <div><div class="meta-label">Currency</div><div class="meta-value">${esc(currency)}</div></div>
  </div>

  ${
      items.length > 0
          ? `
  <div class="section-title">Items Detail</div>
  <table class="items">
    <thead>
      <tr>
        <th style="width:30px">#</th>
        <th>Product</th>
        <th class="right">Qty</th>
        <th class="right">Unit Price</th>
        <th class="right">Amount</th>
      </tr>
    </thead>
    <tbody>${itemRows}</tbody>
  </table>`
          : ''
  }

  <div class="totals">
    <div class="totals-row"><span>Subtotal</span><span>${fmt(subtotal)} ${esc(currency)}</span></div>
    ${
        discount > 0
            ? `<div class="totals-row"><span>Discount</span><span>−${fmt(discount)} ${esc(currency)}</span></div>`
            : ''
    }
    <div class="totals-row grand ${isRefunded ? 'refund' : ''}"><span>Total</span><span>${isRefunded ? '−' : ''}${fmt(
        order.total
    )} ${esc(currency)}</span></div>
  </div>

  <div class="journal-wrap">
    <div class="section-title">Journal Entry   Écriture comptable</div>
    <table class="journal">
      <thead>
        <tr>
          <th>Date</th>
          <th>Ref.</th>
          <th>Label</th>
          <th>Account</th>
          <th class="right">Debit</th>
          <th class="right">Credit</th>
        </tr>
      </thead>
      <tbody>${journalRows}</tbody>
      <tfoot>
        <tr class="journal-total">
          <td colspan="4">Total</td>
          <td class="jcell-right" style="font-weight:600">${fmt(subtotal)}</td>
          <td class="jcell-right" style="font-weight:600">${fmt(subtotal)}</td>
        </tr>
      </tfoot>
    </table>
  </div>

  <div class="footer">
    <span>Generated by SellerFlow   ${new Date().toLocaleDateString('en-GB')}</span>
    <span>Comptabilité analytique</span>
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
