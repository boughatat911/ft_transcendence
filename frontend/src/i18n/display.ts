// Helpers that translate values the backend sends as English text.
// The backend is unchanged: these functions recognise its English output
// and rebuild it with t(), so rows already in the database are translated too.
// Anything not recognised is shown as it came.

type T = (key: string, params?: Record<string, string | number>) => string;

const has = (t: T, key: string) => t(key) !== key;

export function translateRole(role: string | undefined | null, t: T): string {
  if (!role) return "";
  const key = `activityLog.roles.${role.toLowerCase()}`;
  return has(t, key) ? t(key) : role;
}

const WALK_IN = "walk-in customer";

export function translateCustomer(name: string | undefined | null, t: T): string {
  if (!name || name.trim().toLowerCase() === WALK_IN) return t("activityLog.walkInCustomer");
  return name;
}

export function translatePayment(method: string | undefined | null, t: T): string {
  if (!method) return "";
  switch (method.trim().toLowerCase()) {
    case "cash":
      return t("sales.cash");
    case "tpe":
      return t("caisseSales.tpe");
    case "card":
      return t("sales.card");
    case "bank":
      return t("extra.dashboard.bank");
    case "check":
      return t("sales.check");
    default:
      return method;
  }
}

function purchaseStatus(status: string, t: T): string {
  const key = `activityLog.purchaseStatus.${status.toLowerCase()}`;
  return has(t, key) ? t(key) : status;
}

type Pattern = {
  re: RegExp;
  params: (m: RegExpMatchArray, t: T) => Record<string, string | number>;
};

// One entry per activity type, matching the sentence written by the backend services.
const PATTERNS: Record<string, Pattern> = {
  caisse_opened: { re: /^Caisse session opened with (.+) MAD$/, params: (m) => ({ amount: m[1] }) },
  caisse_closed: { re: /^Caisse session closed with a difference of (.+) MAD$/, params: (m) => ({ amount: m[1] }) },
  category_created: { re: /^created category "(.*)"$/, params: (m) => ({ name: m[1] }) },
  category_updated: { re: /^updated category "(.*)"$/, params: (m) => ({ name: m[1] }) },
  category_deleted: { re: /^deleted category "(.*)"$/, params: (m) => ({ name: m[1] }) },
  employee_invited: { re: /^invited (\S+) as (\S+)$/, params: (m, t) => ({ email: m[1], role: translateRole(m[2], t) }) },
  employee_joined: {
    re: /^(.*) accepted (?:Google )?invitation and joined as (\S+)$/,
    params: (m, t) => ({ name: m[1], role: translateRole(m[2], t) }),
  },
  employee_removed: { re: /^removed employee "(.*)"$/, params: (m) => ({ name: m[1] }) },
  expense_category_created: { re: /^created expense category "(.*)"$/, params: (m) => ({ name: m[1] }) },
  expense_cost_center_created: { re: /^created cost center "(.*)"$/, params: (m) => ({ name: m[1] }) },
  expense_created: { re: /^created expense "(.*)" for (.*)$/, params: (m) => ({ name: m[1], amount: m[2] }) },
  expense_updated: { re: /^updated expense "(.*)" \((.*)\)$/, params: (m) => ({ name: m[1], amount: m[2] }) },
  expense_deleted: { re: /^deleted expense "(.*)" \((.*)\)$/, params: (m) => ({ name: m[1], amount: m[2] }) },
  expense_paid: { re: /^marked expense "(.*)" as paid$/, params: (m) => ({ name: m[1] }) },
  opening_balance_created: {
    re: /^set opening balances \(cash: (.*), bank: (.*)\)$/,
    params: (m) => ({ cash: m[1], bank: m[2] }),
  },
  stock_count_created: { re: /^recorded stock count of (.*) for (.*)$/, params: (m) => ({ value: m[1], date: m[2] }) },
  organization_created: { re: /^created organization "(.*)"$/, params: (m) => ({ name: m[1] }) },
  permissions_updated: { re: /^updated permissions for role "(.*)"$/, params: (m, t) => ({ role: translateRole(m[1], t) }) },
  product_created: { re: /^created product "(.*)"$/, params: (m) => ({ name: m[1] }) },
  product_update: { re: /^updated product "(.*)"$/, params: (m) => ({ name: m[1] }) },
  product_deleted: { re: /^deleted product "(.*)"$/, params: (m) => ({ name: m[1] }) },
  product_imported: { re: /^imported (\d+) products$/, params: (m) => ({ count: m[1] }) },
  product_bulk_updated: { re: /^bulk updated (\d+) products$/, params: (m) => ({ count: m[1] }) },
  supplier_added: { re: /^added a supplier with name "(.*)"$/, params: (m) => ({ name: m[1] }) },
  purchase_created: {
    re: /^created a purchase for the product "(.*)" from supplier "(.*)"$/,
    params: (m) => ({ product: m[1], supplier: m[2] }),
  },
  purchase_status_updated: {
    re: /^updated status of purchase order "(.*)" to "(.*)"$/,
    params: (m, t) => ({ order: m[1], status: purchaseStatus(m[2], t) }),
  },
  sale: { re: /^Sold (.*) for (\S+) (\S+)$/, params: (m) => ({ products: m[1], total: m[2], currency: m[3] }) },
  sale_refunded: {
    re: /^Refunded (\S+) (\S+) for sale (.*)$/,
    params: (m) => ({ amount: m[1], currency: m[2], order: m[3] }),
  },
  settings_updated: { re: /^updated organization settings$/, params: () => ({}) },
  account_updated: { re: /^updated account profile$/, params: () => ({}) },
  password_changed: { re: /^changed account password$/, params: () => ({}) },
  stock_adjusted: {
    re: /^Adjusted stock for (.*) from (-?[\d.]+) to (-?[\d.]+)$/,
    params: (m) => ({ name: m[1], from: m[2], to: m[3] }),
  },
};

export function translateActivity(type: string | undefined | null, description: string | undefined | null, t: T): string {
  const text = description ?? "";
  const pattern = type ? PATTERNS[type] : undefined;
  if (!pattern) return text;
  const m = text.match(pattern.re);
  if (!m) return text;
  return t(`activityLog.${type}`, pattern.params(m, t));
}

export function translateActivityType(type: string | undefined | null, t: T): string {
  if (!type) return "";
  const key = `activityLog.types.${type.toLowerCase()}`;
  return has(t, key) ? t(key) : type.replaceAll("_", " ");
}

// Sales statistic cards: the backend sends English titles and footers.
const STAT_TITLES: Record<string, string> = {
  "total sales": "extra.salesStats.totalSales",
  "paid orders": "extra.salesStats.paidOrders",
  refunded: "extra.salesStats.refunded",
  conversion: "extra.salesStats.conversion",
};

export function translateStatTitle(title: string, t: T): string {
  const key = STAT_TITLES[title.trim().toLowerCase()];
  return key ? t(key) : title;
}

export function translateStatFoot(foot: string | undefined, t: T): string | undefined {
  if (!foot) return foot;
  let m = foot.match(/^(\d+) paid orders \(([\d.]+)%\)$/);
  if (m) return t("extra.salesStats.paidOrdersFoot", { count: m[1], percent: m[2] });
  m = foot.match(/^(\d+) refunded orders$/);
  if (m) return t("extra.salesStats.refundedFoot", { count: m[1] });
  if (foot.trim() === "Paid / Total orders") return t("extra.salesStats.conversionFoot");
  return foot;
}
