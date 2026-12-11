*This project has been created as part of the 42 curriculum by nbougrin, yael-maa, sbaghdad, oufarah, ayameur.*

# SellerFlow - ft_transcendence

A retail management application with a Next.js frontend, a NestJS backend, and a PostgreSQL database.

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

**SellerFlow** helps retailers manage sales, inventory, and business records in one application. Business owners and employees can:

- Process sales and issue refunds from a point-of-sale (caisse) interface
- Track inventory and stock movements
- Manage expenses, suppliers, and purchases
- View analytics dashboards with charts and financial summaries
- Assign roles (admin, manager, cashier, accountant) with granular permissions
- Get AI-powered business insights through an integrated assistant
- Manage organizations with employee invitations and onboarding

The application uses organization membership and role permissions to control access to business data.

---

## Team Information

> Team identities are confirmed. Responsibility assignments and individual contributions are being reviewed with the team; the remaining interviews must be completed before these credits are finalized.

| Member | Intra login | GitHub username | Role(s) | Responsibilities |
|--------|-------------|-----------------|---------|------------------|
| Naoufal Bougrine | **nbougrin** | `boughatat` | Product Owner / Developer | Product vision, backend architecture, permissions system, security (Vault + WAF), sales/refund logic, CI/DevOps |
| Yahya El Maachi | **yael-maa** | `ym-2cali` | Tech Lead / Developer | Frontend architecture, dashboard, UI components, charts, settings, responsive design |
| Soufiane Baghdadi | **sbaghdad** | `lboghdadyy` | Project Manager / Developer | Expense management, purchasing module, supplier management, accounting, project coordination |
| Oussama Farah | **oufarah** | `oussama-fa` | Developer | Inventory management, stock movements, product CRUD, categories, landing page |
| Ayoub Ameur | **ayameur** | `aameur` | Developer | Employee management, authentication (email + Google OAuth), AI assistant, help/contact system, super-admin panel |

---

## Project Management

- **Development workflow:** Team members worked on separate Git branches and integrated changes through GitHub pull requests into `main`.
- **Repository automation:** A GitHub Actions workflow sends pull-request notifications to Discord.
- **To confirm with the team:** Task assignment, meeting frequency, communication practices, and review responsibilities will be documented after the contribution interviews.

---

## Technical Stack

| Layer | Technology | Justification |
|-------|-----------|---------------|
| **Frontend** | Next.js 16 (React 19) | Full-stack React framework with App Router, server components, and built-in routing |
| **Backend** | NestJS 12 | TypeScript framework with dependency injection and modules for organizing backend features |
| **Database** | PostgreSQL 16 | Robust relational database with strong ACID compliance, ideal for financial data |
| **ORM** | TypeORM | TypeScript-first ORM with decorator-based entity definitions and migration support |
| **Styling** | Tailwind CSS + shadcn/ui + MUI Charts | Utility classes, reusable UI components, and chart rendering |
| **Authentication** | Passport.js + JWT + bcrypt | Password hashing, OAuth integration, and token-based sessions |
| **AI** | Groq SDK (LLM) | Provider SDK for the AI business assistant |
| **Email** | Nodemailer + EJS templates | Transactional emails for invitations, password reset |
| **File Storage** | Cloudinary | Cloud-based storage for profile avatars |
| **Security** | HashiCorp Vault + ModSecurity WAF | Secrets management and web application firewall for hardened production deployment |
| **Containerization** | Docker Compose | Single-command deployment of all services |

---

## Database Schema

The database uses PostgreSQL. The following is a conceptual overview of the main business areas; entity definitions in `backend/src` specify the exact columns and relations:

```
users ──────────┐
  │              │
  ├── organizations ──── inventory ──── products ──── categories
  │       │                                  │
  │       ├── invitations                   ├── sales_items ──── sales ──── refunds
  │       │                                  │
  │       ├── role_permission               ├── purchase_items ──── purchases ──── suppliers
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
- A **user** may belong to an **organization** through nullable `users.organization_id`; organization ownership is recorded separately by `organizations.ownerUserId`. An **inventory** is scoped to an organization.
- **Products** belong to an inventory and are linked to **categories**
- **Sales** contain **sales_items** referencing products; **payments** and **refunds** reference sales
- **Purchases** contain **purchase_items** and reference **suppliers**
- **Role permissions** are scoped per organization, role, and section (caisse, sales, inventory, expenses, accounting)
- **Stock movements** track every stock change (sale, return, adjustment, purchase)
- **Caisse sessions** track cash drawer open/close with expected vs. actual balances

**Key fields and types:** Integer IDs link records; `users.email` is a nullable unique `varchar`, and `users.role` is an enum. Product prices use `decimal(10,2)`, stock quantities use integers, and sale/payment amounts use `decimal(12,2)`. Checkout retry data uses a UUID `request_id` and a JSONB `checkout_result`. Timestamps record creation, updates, and session opening/closing.

---

## Features List

| Feature | Description | Implemented by |
|---------|-------------|----------------|
| **Authentication** | Email/password signup and login with bcrypt hashing, JWT tokens, password reset via email | ayameur |
| **Google OAuth** | Sign in with Google as an alternative authentication method | ayameur |
| **Organization System** | Create organizations, invite employees by email, assign roles | nbougrin, ayameur |
| **Role-Based Permissions** | Granular permission matrix (view/create/edit/delete) per section per role | nbougrin |
| **Dashboard** | Overview with sales stats, charts (MUI/Recharts), recent activity | yael-maa |
| **Point of Sale (Caisse)** | Open/close cash sessions, process sales, track expected vs. actual drawer balance | nbougrin, yael-maa |
| **Sales Management** | Create sales, partial/full refunds, order history with filters | nbougrin |
| **Inventory Management** | Product CRUD, stock quantities, and stock adjustments | oufarah |
| **Stock Movements** | Automatic tracking of sale, return, purchase, and adjustment movements | oufarah, nbougrin |
| **Categories** | Organization-scoped product categories | oufarah |
| **Purchases** | Purchase orders, supplier management, purchase-to-stock flow | sbaghdad |
| **Expenses** | Expense tracking, allocations, categories, cost centers | sbaghdad |
| **Accounting** | General accounting, financial statements, opening balances, stock counts | sbaghdad |
| **AI Business Assistant** | LLM-powered assistant for business queries using Groq | ayameur |
| **Employee Management** | Invite, accept, remove employees with role assignment | ayameur |
| **Settings** | Business profile, organization settings, language preferences | yael-maa |
| **Super Admin Panel** | Platform-wide administration: users, organizations, tickets, messaging | ayameur |
| **Help & Support** | Contact form, support tickets, help center | ayameur |
| **Landing Page** | Public marketing page showcasing features | oufarah |
| **Privacy Policy & Terms** | Legal pages accessible from the footer | nbougrin |
| **Activity Logging** | Records business activity such as sales, refunds, stock changes, and expenses | nbougrin |
| **Health Check** | Backend health endpoint for monitoring | nbougrin |
| **Security Hardening** | HashiCorp Vault for secrets, ModSecurity/OWASP WAF, HTTPS via Nginx | nbougrin |
| **Responsive Design** | Mobile and tablet friendly layouts across all pages | yael-maa |

---

## Modules

### Module Points Summary

The table lists the selected modules and their nominal points, not an evaluation result. Each module must satisfy all of its subject requirements and be demonstrated during correction. Incomplete or non-functional modules receive zero points.

| # | Module | Category | Type | Pts | Status |
|---|--------|----------|------|-----|--------|
| 1 | Use a framework (frontend + backend) | Web | Major | 2 | To demonstrate |
| 2 | Use an ORM (TypeORM) | Web | Minor | 1 | To demonstrate |
| 3 | A complete notification system | Web | Minor | 1 | To demonstrate |
| 4 | Advanced search with filters, sorting, and pagination | Web | Minor | 1 | To demonstrate |
| 5 | Standard user management and authentication | User Management | Major | 2 | To demonstrate |
| 6 | OAuth 2.0 (Google) | User Management | Minor | 1 | To demonstrate |
| 7 | Advanced permissions system | User Management | Major | 2 | To demonstrate |
| 8 | Organization system | User Management | Major | 2 | To demonstrate |
| 9 | WAF/ModSecurity + HashiCorp Vault | Cybersecurity | Major | 2 | To demonstrate |
| 10 | Advanced analytics dashboard | Data & Analytics | Major | 2 | To demonstrate |
| 11 | Support for multiple languages (EN, FR, ES) | Accessibility & i18n | Minor | 1 | To demonstrate |
| | | | **Total** | **17** | |

> **17 potential points** from the modules listed above. Passing requires at least **14 validated points** and completion of the mandatory requirements. This README does not certify that the modules have passed evaluation.

### Module Justifications

Module contributor assignments will be finalized after the team interviews. HTTPS, responsive styling, Privacy Policy, and Terms of Service are mandatory requirements, not additional module points.

#### 1. Use a Framework (Frontend + Backend) - Major (2 pts)
- **Frontend:** Next.js 16 with React 19 — App Router, server components, file-based routing.
- **Backend:** NestJS 12 — decorators, modules, dependency injection, guards, pipes, interceptors.
- Both are full frameworks per the subject definition.

#### 2. Use an ORM - Minor (1 pt)
- TypeORM with decorator-based entities, relations (`@OneToMany`, `@ManyToOne`), query builders, transactions with pessimistic locking, and repository pattern.

#### 3. Complete Notification System - Minor (1 pt)
- The implementation includes activity records and a recent-activities feed.
- **Required demonstration:** Notifications for all creation, update, and deletion actions. A log or a few email notifications alone do not establish full module coverage.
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
- **Required demonstration:** Profile editing, avatar upload with a default avatar, adding users as friends, and visibility of their online status. Employee membership alone does not establish a friends system.

#### 6. OAuth 2.0 (Google) - Minor (1 pt)
- Google sign-in via `passport-google-oauth20`.
- Google callback integration with the application account and session flow.
- Callback handling with JWT token issuance.

#### 7. Advanced Permissions System - Major (2 pts)
- Role-based access control: admin, manager, cashier, accountant.
- Permission matrix: per-role, per-section (caisse, sales, inventory, expenses, accounting), per-action (view, create, edit, delete).
- Backend routes use authentication and permission guards.
- **Required demonstration:** User CRUD, role management, and enforcement of allowed views and actions, including direct API access.
- Allowed sections and actions depend on the organization's configured permission matrix.

#### 8. Organization System - Major (2 pts)
- Organization creation and deletion, employee invitations, invitation acceptance, and employee removal.
- **Required demonstration:** Organization create/edit/delete, user addition/removal, and organization-scoped create/read/update actions. The presence of a route alone does not establish that its operation is implemented.

#### 9. WAF/ModSecurity + HashiCorp Vault - Major (2 pts)
- **ModSecurity WAF** with OWASP Core Rule Set, custom rules, and an Nginx reverse proxy, configured through `docker-compose.security.yml`.
- **Required demonstration:** Strict WAF configuration and encrypted, isolated secret management with Vault.
- **HashiCorp Vault** uses initialization/unseal scripts, AppRole authentication, TLS, and a backend access policy for application secrets.
- The browser-facing production entry point uses HTTPS on port 8443; a Compose initialization service generates the self-signed certificate.

#### 10. Advanced Analytics Dashboard - Major (2 pts)
- Interactive charts (MUI X Charts, Recharts): sales over time, purchases vs. sales, circular graphs.
- Backend aggregation endpoints provide dashboard data.
- **Required demonstration:** Interactive charts, real-time data updates, export functionality, and customizable date ranges and filters.
- Date range filters (today, this week, this month, all time).
- Financial summaries: total sales, refunded amounts, expense breakdowns, profit/loss.
- General accounting and financial statements pages.

#### 11. Support for Multiple Languages - Minor (1 pt)
- **3 languages:** English, French, and Spanish.
- Language switcher in the UI (Settings page).
- English, French, and Spanish message dictionaries are managed through a translation context.
- **Required demonstration:** Three complete translations and translatable user-facing text throughout the application.

---

## Instructions

### Prerequisites

- Docker and Docker Compose v2 with support for the `!override` and `!reset` tags used by the security overlay
- Git
- A `.env` file (copy from `.env.example`)

### Quick Start

```bash
# 1. Clone the repository
git clone https://github.com/boughatat911/ft_transcendence.git ft_transcendence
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

### Naoufal Bougrine (nbougrin) - Product Owner / Developer
- Designed and implemented the backend architecture with NestJS
- Built the sales and refund system with multi-step refund support
- Implemented the role-based permissions system (PermissionsGuard, permission matrix)
- Set up HashiCorp Vault for secrets management and ModSecurity WAF
- Configured Docker Compose for production deployment with HTTPS
- Implemented activity logging across all services
- Built the caisse (point-of-sale) session management
- **Challenge:** Designing the permission system to be flexible enough for different business roles while keeping it secure. Solved with a section/action matrix evaluated by guards.

### Yahya El Maachi (yael-maa) - Tech Lead / Developer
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

### Oussama Farah (oufarah) - Developer
- Built the inventory management system (product CRUD, stock tracking)
- Implemented stock movements with automatic quantity updates
- Created the category system for product organization
- Built the landing page with feature showcases
- Implemented product image upload via Cloudinary
- **Challenge:** Ensuring stock quantities stay consistent across concurrent sales and adjustments. Solved with pessimistic locking in TypeORM transactions.

### Ayoub Ameur (ayameur) - Developer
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
