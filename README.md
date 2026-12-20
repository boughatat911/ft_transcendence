_This project has been created as part of the 42 curriculum by nbougrin, yael-maa, sbaghdad, oufarah, ayameur._

# SellerFlow - ft_transcendence

A retail management application with a Next.js frontend, a NestJS backend, and a PostgreSQL database.

![Next.js](https://img.shields.io/badge/Next.js-000000?logo=nextdotjs&logoColor=white) ![NestJS](https://img.shields.io/badge/NestJS-E0234E?logo=nestjs&logoColor=white) ![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white) ![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?logo=postgresql&logoColor=white) ![Docker](https://img.shields.io/badge/Docker-2496ED?logo=docker&logoColor=white) ![1337](https://img.shields.io/badge/1337-42%20Network-000000?logo=42&logoColor=white)

[Launch presentation](https://sellerflow-presentation.vercel.app) · [Source of the presentation](https://github.com/boughatat911/presentation)

## Screenshots

Screens shown with sample data.

| Point of sale | Inventory |
| --- | --- |
| ![Point of sale screen with an open cash session and cart](docs/images/caisse.webp) | ![Inventory screen with stock totals and product list](docs/images/inventory.webp) |

![Sales history with payment method and refund status](docs/images/sales.webp)

## Architecture

```mermaid
flowchart LR
    B[Browser] -- HTTPS 8443 --> W[WAF: NGINX + ModSecurity]
    W -- / --> F[Next.js frontend]
    W -- /api --> A[NestJS backend]
    A --> D[(PostgreSQL)]
    A -. secrets .-> V[HashiCorp Vault]
    K[pg-backup] --> D
```

Checkout is safe under concurrency: each sale commits in one database transaction, row locks stop two cashiers selling the same last unit, and a request ID makes a retried payment count once.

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

-   Process sales and issue refunds from a point-of-sale (caisse) interface
-   Track inventory and stock movements
-   Manage expenses, suppliers, and purchases
-   View analytics dashboards with charts and financial summaries
-   Assign roles (admin, manager, cashier, accountant) with granular permissions
-   Get AI-powered business insights through an integrated assistant
-   Manage organizations with employee invitations and onboarding

The application uses organization membership and role permissions to control access to business data.

---

## Team Information

| Member            | Intra login  | GitHub username | Role(s)                     | Responsibilities                                                                                                                                                                                           |
| ----------------- | ------------ | --------------- | --------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Yahya El Maachi   | **yael-maa** | `ym-2cali`      | Product Owner / Developer   | Product vision, Expenses and Accounting (frontend + backend), security (Vault + WAF/HTTPS)                                                                                                                 |
| Soufiane Baghdadi | **sbaghdad** | `lboghdadyy`    | Tech Lead / Developer       | Technical decisions, AI assistant, image recognition, help/contact system, super-admin panel, advanced analytics dashboar with interactive charts and data visualization                                   |
| Oussama Farah     | **oufarah**  | `oussama-fa`    | Project Manager / Developer | Project coordination, settings page, sales and orders, help and support, purchases (frontend + backend), super-admin panel (health check / status), Docker, backups and restore, translations (EN, FR, ES) |
| Naoufal Bougrine  | **nbougrin** | `boughatat`     | Developer                   | Caisse, inventory, stock movements, payment methods and sales/refunds (frontend + backend), backend architecture, permissions system, CI                                                                   |
| Ayoub Ameur       | **ayameur**  | `ayoub.amr1`    | Developer                   | Authentication (email/password, Google OAuth, password reset), employee management (invite, onboarding, removal), permission matrix integration                                                            |

---

## Project Management

-   **Development workflow:** Team members worked on separate Git branches and integrated changes through GitHub pull requests into `main`.
-   **Repository automation:** A GitHub Actions workflow sends pull-request notifications to Discord.

---

## Technical Stack

| Layer                | Technology                            | Justification                                                                              |
| -------------------- | ------------------------------------- | ------------------------------------------------------------------------------------------ |
| **Frontend**         | Next.js 16 (React 19)                 | Full-stack React framework with App Router, server components, and built-in routing        |
| **Backend**          | NestJS 12                             | TypeScript framework with dependency injection and modules for organizing backend features |
| **Database**         | PostgreSQL 16                         | Robust relational database with strong ACID compliance, ideal for financial data           |
| **ORM**              | TypeORM                               | TypeScript-first ORM with decorator-based entity definitions and migration support         |
| **Styling**          | Tailwind CSS + shadcn/ui + MUI Charts | Utility classes, reusable UI components, and chart rendering                               |
| **Authentication**   | Passport.js + JWT + bcrypt            | Password hashing, OAuth integration, and token-based sessions                              |
| **AI**               | Groq SDK (LLM)                        | Provider SDK for the AI business assistant                                                 |
| **Email**            | Nodemailer + EJS templates            | Transactional emails for invitations, password reset                                       |
| **File Storage**     | Cloudinary                            | Cloud-based storage for profile avatars                                                    |
| **Security**         | HashiCorp Vault + ModSecurity WAF     | Secrets management and web application firewall for hardened production deployment         |
| **Containerization** | Docker Compose                        | Single-command deployment of all services                                                  |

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

-   A **user** may belong to an **organization** through nullable `users.organization_id`; organization ownership is recorded separately by `organizations.ownerUserId`. An **inventory** is scoped to an organization.
-   **Products** belong to an inventory and are linked to **categories**
-   **Sales** contain **sales_items** referencing products; **payments** and **refunds** reference sales
-   **Purchases** contain **purchase_items** and reference **suppliers**
-   **Role permissions** are scoped per organization, role, and section (caisse, sales, inventory, expenses, accounting)
-   **Stock movements** track every stock change (sale, return, adjustment, purchase)
-   **Caisse sessions** track cash drawer open/close with expected vs. actual balances

**Key fields and types:** Integer IDs link records; `users.email` is a nullable unique `varchar`, and `users.role` is an enum. Product prices use `decimal(10,2)`, stock quantities use integers, and sale/payment amounts use `decimal(12,2)`. Checkout retry data uses a UUID `request_id` and a JSONB `checkout_result`. Timestamps record creation, updates, and session opening/closing.

---

## Features List

| Feature                         | Description                                                                                                    | Implemented by              |
| ------------------------------- | -------------------------------------------------------------------------------------------------------------- | --------------------------- |
| **Authentication**              | Email/password signup and login with bcrypt hashing, JWT tokens, password reset via email                      | ayameur                     |
| **Google OAuth**                | Sign in with Google as an alternative authentication method                                                    | ayameur                     |
| **Organization System**         | Create organizations, invite employees by email, assign roles                                                  | nbougrin, ayameur           |
| **Role-Based Permissions**      | Granular permission matrix (view/create/edit/delete) per section per role                                      | nbougrin                    |
| **Dashboard**                   | Overview with sales stats, charts (MUI/Recharts), recent activity                                              | sbaghdad                    |
| **Point of Sale (Caisse)**      | Open/close cash sessions, process sales, track expected vs. actual drawer balance, payment methods (cash, TPE) | nbougrin, oufarah, yael-maa |
| **Sales Management**            | Create sales, partial/full refunds, order history with filters                                                 | nbougrin, oufarah, yael-maa |
| **Inventory Management**        | Product CRUD, stock quantities, and stock adjustments                                                          | nbougrin, oufarah, yael-maa |
| **Stock Movements**             | Automatic tracking of sale, return, purchase, and adjustment movements                                         | oufarah, nbougrin           |
| **Categories**                  | Organization-scoped product categories                                                                         | nbougrin                    |
| **Purchases**                   | Purchase orders, supplier management, purchase-to-stock flow                                                   | oufarah                     |
| **Expenses**                    | Expense tracking, allocations, categories, cost centers                                                        | yael-maa                    |
| **Accounting**                  | General accounting, financial statements, opening balances, stock counts                                       | yael-maa                    |
| **AI Business Assistant**       | LLM-powered assistant for business queries using Groq                                                          | sbaghdad                    |
| **Image Recognition & Tagging** | Image analysis with automatic descriptive tags in the AI assistant                                             | sbaghdad                    |
| **Employee Management**         | Invite, accept, remove employees with role assignment                                                          | ayameur                     |
| **Settings**                    | Business profile, organization settings, language preferences                                                  | oufarah                     |
| **Super Admin Panel**           | Platform-wide administration: users, organizations, tickets, messaging                                         | oufarah, sbaghdad           |
| **Help & Support**              | Contact form, support tickets, help center                                                                     | oufarah                     |
| **Multi-language (i18n)**       | English, French and Spanish translations with a language switcher                                              | oufarah                     |
| **Landing Page**                | Public marketing page showcasing features                                                                      | sbaghdad                    |
| **Privacy Policy & Terms**      | Legal pages accessible from the footer                                                                         | oufarah, sbaghdad           |
| **Activity Logging**            | Records business activity such as sales, refunds, stock changes, and expenses                                  | sbaghdad                    |
| **Health Check & Backups**      | Health endpoint, status page, automated database backups and restore                                           | oufarah                     |
| **Security Hardening**          | HashiCorp Vault for secrets, ModSecurity/OWASP WAF, HTTPS via Nginx                                            | yael-maa                    |
| **Responsive Design**           | Mobile and tablet friendly layouts across all pages                                                            | sbaghdad                    |

---

## Modules

### Module Points Summary

| #   | Module                                                             | Category                | Type      | Pts    | Status |
| --- | ------------------------------------------------------------------ | ----------------------- | --------- | ------ | ------ |
| 1   | Use a framework (frontend + backend)                               | Web                     | Major     | 2      | Done   |
| 2   | Use an ORM (TypeORM)                                               | Web                     | Minor     | 1      | Done   |
| 3   | A complete notification system                                     | Web                     | Minor     | 1      | Done   |
| 4   | Advanced search with filters, sorting, and pagination              | Web                     | Minor     | 1      | Done   |
| 5   | Standard user management and authentication                        | User Management         | Major     | 2      | Done   |
| 6   | OAuth 2.0 (Google)                                                 | User Management         | Minor     | 1      | Done   |
| 7   | Advanced permissions system                                        | User Management         | Major     | 2      | Done   |
| 8   | Organization system                                                | User Management         | Major     | 2      | Done   |
| 9   | WAF/ModSecurity + HashiCorp Vault                                  | Cybersecurity           | Major     | 2      | Done   |
| 10  | Advanced analytics dashboard                                       | Data & Analytics        | Major     | 2      | Done   |
| 11  | Support for multiple languages (EN, FR, ES)                        | Accessibility & i18n    | Minor     | 1      | Done   |
| 12  | Support for additional browsers (Firefox, Safari, Chrome, Brave)   | Accessibility & i18n    | Minor     | 1      | Done   |
| 13  | Complete LLM system interface                                      | Artificial Intelligence | Major     | 2      | Done   |
| 14  | Image recognition and tagging system                               | Artificial Intelligence | Minor     | 1      | Done   |
| 15  | Health check, status page, automated backups and disaster recovery | DevOps                  | Minor     | 1      | Done   |
| 16  | Data export and import                                             | Data & Analytics        | Minor     | 1      | Done   |
| 17  | Custom module: Moroccan Accounting & Financial Management Engine   | Modules of Choice       | Major     | 2      | Done   |
| 18  | Custom module: Integrated Retail Operations Workflow               | Modules of Choice       | Minor     | 1      | Done   |
|     |                                                                    |                         | **Total** | **26** |        |

### Modules Overview

We chose modules that a real shop needs every day, so that each one supports the same goal: running a small business from one application.

-   **Web:** Next.js and NestJS give the project a clear structure, and TypeORM manages the PostgreSQL data. Users can search, filter and sort their records, and follow business activity through a feed and email messages.
-   **User management:** Owners create an organization, invite employees and decide what each role can see or do. Users sign in with email and password or with Google, and manage their own profile and avatar.
-   **Accessibility and languages:** The interface is available in English, French and Spanish, and supports Firefox, Safari and Brave in addition to Chrome.
-   **Artificial intelligence:** An assistant answers questions about the business with streamed responses, and describes and tags uploaded images.
-   **Cybersecurity:** A ModSecurity WAF filters incoming traffic over HTTPS, and HashiCorp Vault stores the application secrets.
-   **DevOps:** Health checks, a status page, automated database backups and a [recovery procedure](docs/BACKUP_RECOVERY.md) help keep the service available.
-   **Data and analytics:** Dashboards show sales and expenses with charts and date ranges. Products can be imported from JSON or CSV, and dashboard data can be exported as CSV.

### Modules of Choice

#### Moroccan Accounting & Financial Management Engine - Major (2 pts)

-   **Why we chose it:** Many small Moroccan shops know what they sold, but not whether they made a profit or how much VAT they owe.
-   **Technical challenges:** Sales, refunds, purchases and expenses become balanced double-entry records based on the Moroccan chart of accounts (CGNC). The engine also handles opening capital, several VAT rates, monthly VAT credits, depreciation, cost accounting and year-end stock.
-   **Value to the project:** Owners get their journal, VAT position, break-even point, **CPC** and **Bilan** from data they already enter. It supports an accountant's work and does not replace official tax filing.
-   **Why Major:** It is a complete accounting engine that combines many linked rules and uses data from several parts of the application.

#### Integrated Retail Operations Workflow - Minor (1 pt)

-   **Why we chose it:** In a small shop, purchases, stock, sales and refunds happen on the same day, often with different employees. Recording them separately quickly creates stock and cash errors.
-   **Technical challenges:** Each checkout saves the sale, payment, stock and cash changes in one transaction. Locks prevent two cashiers from selling the same last unit, and retrying a payment after a network failure does not charge twice.
-   **Value to the project:** Employees follow one flow, from supplier purchase to stock, caisse checkout, payment, sales history and refund, with stock updated automatically.
-   **Why Minor:** It connects existing business steps safely, with a smaller scope than the accounting engine.

---

## Instructions

### Prerequisites

-   Docker and Docker Compose.
-   Git
-   A `.env` file (copy from `.env.example`)
-   A `.env.backend` file (copy from `.env.backend.example`)

### Quick Start

```bash
# 1. Clone the repository
git clone https://github.com/boughatat911/ft_transcendence.git
cd ft_transcendence

# 2. Create environment file
cp .env.example .env
cp .env.backend.example .env.backend
# Edit .env with your credentials (DB password, JWT secret, SMTP, etc.)

# 3. Build and start all services
make up

# 4. Access the application
# Open https://localhost:8443 in your browser
```

### Environment Variables

| Variable            | Description                      |
| ------------------- | -------------------------------- |
| `POSTGRES_USER`     | PostgreSQL username              |
| `POSTGRES_PASSWORD` | PostgreSQL password              |
| `POSTGRES_DB`       | Database name                    |
| `DB_PORT`           | Database port (default: 5432)    |
| `JWT_SECRET`        | Secret key for JWT token signing |
| `JWT_EXPIRE_IN`     | Token expiration (e.g., `1d`)    |
| `SMTP_HOST`         | Email provider SMTP host         |
| `SMTP_PORT`         | SMTP port                        |
| `SMTP_USERNAME`     | SMTP username                    |
| `SMTP_PASSWORD`     | SMTP password                    |
| `FRONTEND_ORIGIN`   | Frontend URL for CORS            |
| `DOMAIN`            | Backend URL                      |

### Available Commands

| Command                 | Description                          |
| ----------------------- | ------------------------------------ |
| `make up`               | Build and start all Docker services  |
| `make down`             | Stop all services                    |
| `make logs`             | Follow service logs                  |
| `make ps`               | Show service status                  |
| `make psql`             | Open PostgreSQL shell                |
| `make dev`              | Start PostgreSQL + local dev servers |
| `make backend`          | Start backend in watch mode          |
| `make frontend`         | Start frontend dev server            |
| `make build`            | Build Docker images                  |
| `make lint`             | Lint backend and frontend            |
| `make backup`           | Run a database backup                |
| `make restore F=<file>` | Restore from a backup                |

---

## Individual Contributions

### Yahya El Maachi (yael-maa) - Product Owner / Developer

- **Moroccan Accounting & Financial Management Engine (full stack):** expenses, categories, cost centers and allocations; journal, ledger, VAT, depreciation, break-even, CPC and Bilan based on the Moroccan CGNC.
- **Cybersecurity:** HashiCorp Vault for secrets management and ModSecurity WAF with HTTPS, custom security rules and rate limiting.
- **Integrated Retail Operations (shared):** connected accounting operations with sales, purchases and inventory to maintain consistent financial records.
- **Shared work:** contributed to the overall architecture and coordination of the project.

### Soufiane Baghdadi (sbaghdad) - Tech Lead / Developer

- **AI Assistant (full stack):** LLM-powered assistant with streamed responses, conversation history, image analysis and rate limiting.
- **Advanced Analytics Dashboard (full stack):** business statistics, interactive charts and data visualization, customizable period filters, CSV export and recent activity feed.
- **Platform:** landing page, contact form, user profiles and avatar upload.
- **Super-Admin Panel (shared):** platform-level administration and management features.
- **Shared work:** technical decisions, activity logging across backend services, password creation after Google sign-in and integration of platform features.

### Oussama Farah (oufarah) - Project Manager / Developer

- **Purchases, Settings and Help (full stack):** purchase orders, supplier management, business and account settings, and support ticket system.
- **Sales and Orders (shared with nbougrin):** sales history, advanced filters, refunds and receipt generation.
- **Internationalization:** English, French and Spanish translations.
- **User Experience:** shared toast notification system, reusable dialogs, Privacy Policy and Terms pages.
- **DevOps:** health check, system status page, database backup and restore.
- **Super-Admin Panel (shared):** platform administration features.

### Naoufal Bougrine (nbougrin) - Developer

- **Inventory Management (full stack):** products, categories, stock movements, JSON/CSV import and export, advanced filtering and bulk updates.
- **Caisse and Sales (full stack):** cash sessions, shopping cart, checkout, cash and TPE payments, and refunds that automatically update inventory and cash balances.
- **Integrated Retail Operations (shared):** integration between inventory, caisse, sales and purchases.
- **Shared work:** permission checks on inventory, caisse, sales and purchases routes, organization deletion, Docker Compose configuration and Discord notifications for pull requests.

### Ayoub Ameur (ayameur) - Developer

- **Authentication (full stack):** sign up, sign in, email verification, password reset, Google OAuth 2.0 and logout.
- **Employee Management (full stack):** employee list, email invitations, onboarding, employee removal and online status.
- **Advanced Permissions System:** role-permission management, permission assignment and `PermissionsGuard` for enforcing access control.
- **Organization System:** organization creation and management, user association and organization-based access control.

### Shared Team Contributions

- **Complete Notification System:** application notifications, reusable toast messages and Discord pull-request notifications.
- **Advanced Search:** filtering, sorting and pagination across relevant management modules.
- **Cross-Browser Compatibility:** support and testing for Chrome, Firefox, Safari and Brave.
- **Integrated Retail Workflow:** coordination between sales, purchases, inventory, caisse and accounting.
- **Platform Administration:** shared implementation of the super-admin panel.

---

## Resources

### Documentation & Tutorials

-   [Next.js Documentation](https://nextjs.org/docs)
-   [NestJS Documentation](https://docs.nestjs.com)
-   [TypeORM Documentation](https://typeorm.io)
-   [Tailwind CSS Documentation](https://tailwindcss.com/docs)
-   [HashiCorp Vault Documentation](https://developer.hashicorp.com/vault/docs)
-   [ModSecurity Reference Manual](https://www.modsecurity.org)
-   [OWASP Core Rule Set](https://coreruleset.org)

### AI Usage Disclosure

AI tools were used throughout development to assist the team with:

-   **Debugging:** Identifying bugs, critical issues, logical errors, and edge cases.
-   **Security and reliability:** Identifying potential vulnerabilities and improving application stability.
-   **Architecture and design:** Exploring architectural solutions, design patterns, and UI/UX improvements.
-   **Code assistance:** Generating boilerplate code, reviewing code quality, and suggesting optimizations.
-   **Technical problem-solving:** Understanding complex integrations and framework behavior.
-   **Documentation:** Improving technical documentation and its organization.
-   **Translation:** Helping translate the interface text into English, French and Spanish.

AI served as a supporting tool throughout the development process. The team remains responsible for implementation, technical decisions, code review, testing, and validation.
