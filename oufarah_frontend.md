# Frontend Implementation Overview: SellerFlow Pro (Complete State)

This document describes the complete architecture and implementation details of every page in the SellerFlow Pro frontend, detailing the components used, logic concepts, modular file structure, and hardening measures.

---

## 1. Dashboard / Home (`app/page.tsx`)
- **Route**: `/`
- **Purpose**: Acts as the root entry point for the application. Currently configured with a clean server-side redirect (`redirect("/help")`) to route users smoothly into the core application workflow.

---

## 2. Help & Support (`help/page.tsx` & `components/help/`)
- **Route**: `/help`
- **Purpose**: Provides users with knowledge base resources, interactive guides, FAQs, and a direct line to support.
- **Structure & Parts**:
  - **Header**: Uses `PageHead` to display the title and a "Contact support" button triggering `SupportDialog`.
  - **Knowledge Base**: Contains the `Guides` component displaying interactive cards (`GuideCard`) for "Getting Started", "Caisse Handbook", and "AI Assistant".
  - **FAQs**: An accordion-style `FAQSection` (`FAQSection.tsx`) for quick answers.
  - **Support Dialog**: (`SupportDialog.tsx`) A modal form allowing users to submit support tickets with subject, priority selection, and message body.

---

## 3. Settings (`settings/page.tsx` & `components/settings/`)
- **Route**: `/settings`
- **Purpose**: Centralized hub for store configuration and preferences.
- **Structure & Parts**:
  - **Navigation**: `SettingsNav.tsx` provides a vertical sidebar for switching between settings categories.
  - **Dynamic Sub-Views**:
    - **Business Profile**: `BusinessProfileForm.tsx` (business name, type, phone, currency, address) with validation (`validateSettings`).
    - **Language & Region**: `LanguageRegionForm.tsx` (language, RTL toggle, date format).
    - **Notifications**: `NotificationSettings.tsx` (low stock, daily caisse, refunds, weekly digest toggles).
    - **Account Details**: `AccountSettings.tsx`.
    - **Employees & Permissions**: `TeamSettings.tsx`.
    - **Caisse & Register**: `CaisseSettings.tsx`.
    - **Security & Access**: `SecuritySettings.tsx`.
    - **Subscription & Billing**: `BillingSettings.tsx`.

---

## 4. Sales & Orders (`sales/page.tsx` & `components/sales/`)
- **Route**: `/sales`
- **Purpose**: Comprehensive transaction tracking, payment statuses, and refunds ledger.
- **Structure & Parts**:
  - **KPI Summary**: `SalesStats.tsx` rendering four `StatisticCard` metrics (Total Sales, Paid Orders, Unpaid Orders, Refunded).
  - **Filters & Search**: `SalesFilters.tsx` incorporating instant search, employee filter dropdown, payment method dropdown, and status filter tabs (`FilterTabs.tsx`).
  - **Data Table**: `Table.tsx` displaying paginated order records with status badges (`StatusBadge.tsx`) and employee avatars (`EmployeeAvatar.tsx`).
  - **Order Details**: `OrderDetailsDialog.tsx` showing receipt details and print capabilities.
  - **New Sale**: `NewSaleDialog.tsx` modal enabling cashiers to record new transactions with robust input validation.

---

## 5. Purchases (`purchases/page.tsx` & `components/purchases/`)
- **Route**: `/purchases`
- **Purpose**: Supplier order tracking, procurement analytics, and outstanding payment management.
- **Structure & Parts**:
  - **Metrics**: `PurchaseStats.tsx` displaying procurement KPI cards.
  - **Purchase History**: `PurchaseTable.tsx` featuring supplier filters, payment status filters, and pagination.
  - **Suppliers Management**: `SuppliersDialog.tsx` allowing viewing and adding active supplier partners.
  - **New Purchase Order**: `NewPurchaseDialog.tsx` modal for logging new purchase orders with validated item counts and totals.
  - **Analytics**: `PurchasesVsSalesChart.tsx` and `TopSuppliers.tsx` showing top spend vendors.
  - **Details Modal**: `PurchaseDetailsDialog.tsx` showing purchase breakdown.

---

## Input Validation & Injection Hardening
All user input fields across dialogs and forms (`NewSaleDialog`, `NewPurchaseDialog`, `SuppliersDialog`, `SupportDialog`, and settings validators) incorporate:
1. **Sanitization & Trim**: Stripping whitespace and rejecting empty or malformed strings.
2. **Type & Bounds Safety**: Ensuring numeric inputs (totals, items) are valid finite numbers > 0, preventing NaN, negative overflows, or injection vectors.
3. **Length Restrictions**: Enforcing strict `maxLength` constraints on all text inputs.
