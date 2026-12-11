*This project has been created as part of the 42 curriculum by boughatat, ym-2cali, sbaghdad, ofarah, aameur.*

# SellerFlow - ft_transcendence

A full-stack business management platform built for small and medium retailers. SellerFlow provides a unified dashboard covering point-of-sale operations, inventory tracking, expense management, purchasing, accounting, role-based access control, and AI-powered business assistance.

---

## Table of Contents

1. [Description](#description)
2. [Team Information](#team-information)
3. [Project Management](#project-management)
4. [Technical Stack](#technical-stack)
5. [Database Schema](#database-schema)
6. [Features List](#features-list)
7. [Modules](#modules)
8. [Instructions](#instructions)
9. [Individual Contributions](#individual-contributions)
10. [Resources](#resources)

---

## Description

**SellerFlow** is a comprehensive retail management web application. It replaces spreadsheets and disconnected tools with a single platform where business owners and their employees can:

- Process sales and issue refunds from a point-of-sale (caisse) interface
- Track inventory with real-time stock movements
- Manage expenses, suppliers, and purchases
- View analytics dashboards with charts and financial summaries
- Assign roles (admin, manager, cashier, accountant) with granular permissions
- Get AI-powered business insights through an integrated assistant
- Manage organizations with employee invitations and onboarding

The application supports multiple simultaneous users, each seeing only what their permissions allow.

---

## Team Information

| Member | Login | Role(s) | Responsibilities |
|--------|-------|---------|------------------|
| Naoufal Bougrine | **boughatat** | Product Owner / Developer | Product vision, backend architecture, permissions system, security (Vault + WAF), sales/refund logic, CI/DevOps |
| Yahya El Maachi | **ym-2cali** | Tech Lead / Developer | Frontend architecture, dashboard, UI components, charts, settings, responsive design |
| Soufiane Baghdadi | **sbaghdad** | Project Manager / Developer | Expense management, purchasing module, supplier management, accounting, project coordination |
| Oussama Farah | **ofarah** | Developer | Inventory management, stock movements, product CRUD, categories, landing page |
| Ayoub Ameur | **aameur** | Developer | Employee management, authentication (email + Google OAuth), AI assistant, help/contact system, super-admin panel |

---

## Project Management

- **Task distribution:** Work was organized through GitHub Issues and pull requests. Each feature was assigned to a specific team member and tracked through feature branches.
- **Communication:** The team used Discord for daily communication and weekly video calls for sprint planning and progress reviews.
- **Code reviews:** All pull requests required at least one review before merging into main.
- **Tools:** GitHub Issues for task tracking, Discord for real-time communication, and Figma for design mockups.

---

## Technical Stack

| Layer | Technology | Justification |
|-------|-----------|---------------|
| **Frontend** | Next.js 16 (React 19) | Full-stack React framework with App Router, server components, and built-in routing |
| **Backend** | NestJS 12 | Enterprise-grade Node.js framework with TypeScript, decorators, dependency injection, and modular architecture |
| **Database** | PostgreSQL 16 | Robust relational database with strong ACID compliance, ideal for financial data |
| **ORM** | TypeORM | TypeScript-first ORM with decorator-based entity definitions and migration support |
| **Styling** | Tailwind CSS + shadcn/ui + MUI Charts | Utility-first CSS framework with a reusable component library and professional charting |
| **Authentication** | Passport.js + JWT + bcrypt | Industry-standard authentication with hashed/salted passwords and token-based sessions |
| **AI** | Groq SDK (LLM) | Fast inference for the AI business assistant |
| **Email** | Nodemailer + EJS templates | Transactional emails for invitations, password reset |
| **File Storage** | Cloudinary | Cloud-based image/file management for product images and avatars |
| **Security** | HashiCorp Vault + ModSecurity WAF | Secrets management and web application firewall for hardened production deployment |
| **Containerization** | Docker Compose | Single-command deployment of all services |

---

## Database Schema

The database uses PostgreSQL with the following main tables and relationships:

```
users ──────────┐
  │              │
  ├── organizations ──── inventories ──── products ──── categories
  │       │                                  │
  │       ├── employees (invitations)        ├── sale_items ──── sales ──── refunds
  │       │                                  │
  │       ├── role_permissions               ├── purchase_items ──── purchases ──── suppliers
  │       │                                  │
  │       ├── caisse_sessions                └── stock_movements
  │       │
  │       ├── expenses ──── expense_allocations ──── expense_categories
  │       │                                         cost_centers
  │       ├── opening_balances
  │       │
  │       └── recent_activities
  │
  ├── payments
  ├── customers
  ├── conversations ──── messages (AI)
  ├── contact_messages
  └── support_tickets
```

**Key relationships:**
- A **user** owns one **organization** and has one **inventory**
- **Products** belong to an inventory and are linked to **categories**
- **Sales** contain **sale_items** referencing products; **refunds** reference sales
- **Purchases** contain **purchase_items** and reference **suppliers**
- **Role permissions** are scoped per organization, role, and section (caisse, sales, inventory, expenses, accounting)
- **Stock movements** track every stock change (sale, return, adjustment, purchase)
- **Caisse sessions** track cash drawer open/close with expected vs. actual balances

---

## Features List

| Feature | Description | Implemented by |
|---------|-------------|----------------|
| **Authentication** | Email/password signup and login with bcrypt hashing, JWT tokens, password reset via email | aameur |
| **Google OAuth** | Sign in with Google as an alternative authentication method | aameur |
| **Organization System** | Create organizations, invite employees by email, assign roles | boughatat, aameur |
| **Role-Based Permissions** | Granular permission matrix (view/create/edit/delete) per section per role | boughatat |
| **Dashboard** | Overview with sales stats, charts (MUI/Recharts), recent activity | ym-2cali |
| **Point of Sale (Caisse)** | Open/close cash sessions, process sales, track expected vs. actual drawer balance | boughatat, ym-2cali |
| **Sales Management** | Create sales, partial/full refunds, order history with filters | boughatat |
| **Inventory Management** | Product CRUD, stock quantities, stock adjustments, barcode support | ofarah |
| **Stock Movements** | Automatic tracking of sale, return, purchase, and adjustment movements | ofarah, boughatat |
| **Categories** | Product categorization with tree structure | ofarah |
| **Purchases** | Purchase orders, supplier management, purchase-to-stock flow | sbaghdad |
| **Expenses** | Expense tracking, allocations, categories, cost centers | sbaghdad |
| **Accounting** | General accounting, financial statements, opening balances, stock counts | sbaghdad |
| **AI Business Assistant** | LLM-powered assistant for business queries using Groq | aameur |
| **Employee Management** | Invite, accept, remove employees with role assignment | aameur |
| **Settings** | Business profile, organization settings, language preferences | ym-2cali |
| **Super Admin Panel** | Platform-wide administration: users, organizations, tickets, messaging | aameur |
| **Help & Support** | Contact form, support tickets, help center | aameur |
| **Landing Page** | Public marketing page showcasing features | ofarah |
| **Privacy Policy & Terms** | Legal pages accessible from the footer | boughatat |
| **Activity Logging** | Tracks all business actions (sales, refunds, stock changes, expenses) | boughatat |
| **Health Check** | Backend health endpoint for monitoring | boughatat |
| **Security Hardening** | HashiCorp Vault for secrets, ModSecurity/OWASP WAF, HTTPS via Nginx | boughatat |
| **Responsive Design** | Mobile and tablet friendly layouts across all pages | ym-2cali |

---

## Modules

### Module Points Summary

| # | Module | Category | Type | Pts | Status |
|---|--------|----------|------|-----|--------|
| 1 | Use a framework (frontend + backend) | Web | Major | 2 | Done |
| 2 | Use an ORM (TypeORM) | Web | Minor | 1 | Done |
| 3 | A complete notification system | Web | Minor | 1 | Done |
| 4 | Advanced search with filters, sorting, and pagination | Web | Minor | 1 | Done |
| 5 | Standard user management and authentication | User Management | Major | 2 | Done |
| 6 | OAuth 2.0 (Google) | User Management | Minor | 1 | Done |
| 7 | Advanced permissions system | User Management | Major | 2 | Done |
| 8 | Organization system | User Management | Major | 2 | Done |
| 9 | WAF/ModSecurity + HashiCorp Vault | Cybersecurity | Major | 2 | Done |
| 10 | Advanced analytics dashboard | Data & Analytics | Major | 2 | Done |
| 11 | Support for multiple languages (EN, FR, ES) | Accessibility & i18n | Minor | 1 | Done |
| | | | **Total** | **17** | |

> **17 points** (minimum required: 14)

### Module Justifications

#### 1. Use a Framework (Frontend + Backend) - Major (2 pts)
- **Frontend:** Next.js 16 with React 19 — App Router, server components, file-based routing.
- **Backend:** NestJS 12 — decorators, modules, dependency injection, guards, pipes, interceptors.
- Both are full frameworks per the subject definition.

#### 2. Use an ORM - Minor (1 pt)
- TypeORM with decorator-based entities, relations (`@OneToMany`, `@ManyToOne`), query builders, transactions with pessimistic locking, and repository pattern.

#### 3. Complete Notification System - Minor (1 pt)
- Activity logging across all services (sales, refunds, expenses, stock, permissions).
- Recent activities feed visible on the dashboard.
- Email notifications for invitations, password reset, and contact form submissions.

#### 4. Advanced Search - Minor (1 pt)
- Sales page: search by order ID or customer, filter by employee, payment method, and status (All/Paid/Refunded), date range.
- Inventory: search products, filter by category, sort by name/stock/price, pagination.
- Expenses and purchases: multi-filter search with date ranges.

#### 5. Standard User Management and Authentication - Major (2 pts)
- Email/password registration and login.
- Passwords hashed with bcrypt (salt rounds).
- JWT-based authentication with configurable expiration.
- Profile page with editable information and avatar upload.

#### 6. OAuth 2.0 (Google) - Minor (1 pt)
- Google sign-in via `passport-google-oauth20`.
- Automatic account linking when email matches.
- Callback handling with JWT token issuance.

#### 7. Advanced Permissions System - Major (2 pts)
- Role-based access control: admin, manager, cashier, accountant.
- Permission matrix: per-role, per-section (caisse, sales, inventory, expenses, accounting), per-action (view, create, edit, delete).
- `PermissionsGuard` enforced on every protected route.
- Different views and actions based on user role (cashier sees only sales/caisse, accountant sees only expenses/accounting).

#### 8. Organization System - Major (2 pts)
- Create, edit, and delete organizations.
- Invite users to organizations via email with role assignment.
- Accept/decline invitations with password creation flow.
- Remove employees from organizations.
- Organization-scoped data isolation (each org sees only its own data).

#### 9. WAF/ModSecurity + HashiCorp Vault - Major (2 pts)
- **ModSecurity WAF** with OWASP Core Rule Set, configured via `docker-compose.security.yml` and Nginx reverse proxy. Blocks SQL injection, XSS, and other OWASP top-10 attacks.
- **HashiCorp Vault** for secrets management: auto-unsealing, AppRole authentication, TLS certificates, and policies for backend access. Stores DB credentials, JWT secrets, and API keys.
- Production deployment runs entirely over HTTPS via self-signed TLS certificates generated at build time.

#### 10. Advanced Analytics Dashboard - Major (2 pts)
- Interactive charts (MUI X Charts, Recharts): sales over time, purchases vs. sales, circular graphs.
- Real-time data from backend aggregation endpoints.
- Date range filters (today, this week, this month, all time).
- Financial summaries: total sales, refunded amounts, expense breakdowns, profit/loss.
- General accounting and financial statements pages.

#### 11. Support for Multiple Languages - Minor (1 pt)
- **3 languages:** English, French, and Spanish.
- Language switcher in the UI (Settings page).
- All user-facing text is translatable.
- Locale-aware formatting for dates and currencies (MAD).

---

## Instructions

### Prerequisites

- Docker and Docker Compose (v2+)
- Git
- A `.env` file (copy from `.env.example`)

### Quick Start

```bash
# 1. Clone the repository
git clone <repository-url> ft_transcendence
cd ft_transcendence

# 2. Create environment file
cp .env.example .env
# Edit .env with your credentials (DB password, JWT secret, SMTP, etc.)

# 3. Build and start all services
make up

# 4. Access the application
# Open https://localhost:8443 in Google Chrome
```

### Environment Variables

| Variable | Description |
|----------|-------------|
| `POSTGRES_USER` | PostgreSQL username |
| `POSTGRES_PASSWORD` | PostgreSQL password |
| `POSTGRES_DB` | Database name |
| `DB_PORT` | Database port (default: 5432) |
| `JWT_SECRET` | Secret key for JWT token signing |
| `JWT_EXPIRE_IN` | Token expiration (e.g., `1d`) |
| `SMTP_HOST` | Email provider SMTP host |
| `SMTP_PORT` | SMTP port |
| `SMTP_USERNAME` | SMTP username |
| `SMTP_PASSWORD` | SMTP password |
| `FRONTEND_ORIGIN` | Frontend URL for CORS |
| `DOMAIN` | Backend URL |

### Available Commands

| Command | Description |
|---------|-------------|
| `make up` | Build and start all Docker services |
| `make down` | Stop all services |
| `make logs` | Follow service logs |
| `make ps` | Show service status |
| `make psql` | Open PostgreSQL shell |
| `make dev` | Start PostgreSQL + local dev servers |
| `make backend` | Start backend in watch mode |
| `make frontend` | Start frontend dev server |
| `make build` | Build Docker images |
| `make lint` | Lint backend and frontend |
| `make backup` | Run a database backup |
| `make restore F=<file>` | Restore from a backup |

---

## Individual Contributions

### Naoufal Bougrine (boughatat) - Product Owner / Developer
- Designed and implemented the backend architecture with NestJS
- Built the sales and refund system with multi-step refund support
- Implemented the role-based permissions system (PermissionsGuard, permission matrix)
- Set up HashiCorp Vault for secrets management and ModSecurity WAF
- Configured Docker Compose for production deployment with HTTPS
- Implemented activity logging across all services
- Built the caisse (point-of-sale) session management
- **Challenge:** Designing the permission system to be flexible enough for different business roles while keeping it secure. Solved with a section/action matrix evaluated by guards.

### Yahya El Maachi (ym-2cali) - Tech Lead / Developer
- Architected the frontend with Next.js App Router and server components
- Built the dashboard with interactive charts (MUI X Charts, Recharts)
- Implemented responsive layouts for all pages (mobile, tablet, desktop)
- Created the settings page with business profile management
- Designed the UI component system with shadcn/ui and Tailwind CSS
- Built the caisse frontend interface
- **Challenge:** Making the dashboard performant with real-time chart updates. Used client-side rendering for charts with server-fetched data.

### Soufiane Baghdadi (sbaghdad) - Project Manager / Developer
- Coordinated sprint planning and task distribution
- Built the expense management system (expenses, allocations, categories, cost centers)
- Implemented the purchasing module with supplier management
- Developed the accounting pages (general accounting, financial statements)
- Implemented opening balances and stock counts
- **Challenge:** Modeling financial data accurately with double-entry accounting concepts while keeping the UI accessible to non-accountants.

### Oussama Farah (ofarah) - Developer
- Built the inventory management system (product CRUD, stock tracking)
- Implemented stock movements with automatic quantity updates
- Created the category system for product organization
- Built the landing page with feature showcases
- Implemented product image upload via Cloudinary
- **Challenge:** Ensuring stock quantities stay consistent across concurrent sales and adjustments. Solved with pessimistic locking in TypeORM transactions.

### Ayoub Ameur (aameur) - Developer
- Implemented authentication (email/password + Google OAuth)
- Built the employee management system (invitations, onboarding)
- Developed the AI business assistant using Groq LLM
- Created the super-admin panel for platform administration
- Built the help center and contact/support ticket system
- **Challenge:** Integrating Google OAuth with the existing JWT-based auth flow while handling edge cases like email collisions.

---

## Resources

### Documentation & Tutorials
- [Next.js Documentation](https://nextjs.org/docs)
- [NestJS Documentation](https://docs.nestjs.com)
- [TypeORM Documentation](https://typeorm.io)
- [Tailwind CSS Documentation](https://tailwindcss.com/docs)
- [HashiCorp Vault Documentation](https://developer.hashicorp.com/vault/docs)
- [ModSecurity Reference Manual](https://www.modsecurity.org)
- [OWASP Core Rule Set](https://coreruleset.org)

### AI Usage Disclosure
AI tools were used throughout development to assist the team with:

- **Debugging:** Identifying bugs, critical issues, logical errors, and edge cases.
- **Security and reliability:** Identifying potential vulnerabilities and improving application stability.
- **Architecture and design:** Exploring architectural solutions, design patterns, and UI/UX improvements.
- **Code assistance:** Generating boilerplate code, reviewing code quality, and suggesting optimizations.
- **Technical problem-solving:** Understanding complex integrations and framework behavior.
- **Documentation:** Improving technical documentation and its organization.

AI served as a supporting tool throughout the development process. The team remains responsible for implementation, technical decisions, code review, testing, and validation.
