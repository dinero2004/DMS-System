# DealerOps Command DMS

DealerOps Command DMS is a modular dealership management system for sales, service, inventory, customers, vehicles, finance, invoices, and calendar planning. It is designed for dealership employees who need clear actions and fast information retrieval without becoming power users.

The product remains **module-based**. Sales, Service, Inventory, Calendar, Clients & Cars, Finance, and Administration are independent work areas. The five deal stages are shown only inside a sales contract where they provide useful context; they do not replace the main navigation.

## Start the complete system

Requirements: Docker Desktop with Docker Compose.

```bash
cd dealer-management-systems/dealerops-command-dms
docker compose up -d --build
```

Open:

- Web application: `http://localhost:15174`
- Backend health: `http://localhost:18081/actuator/health`
- Demo login: `demo` / `demo`

Check or stop the stack:

```bash
docker compose ps
docker compose down
```

The named PostgreSQL volume preserves data between normal restarts. Run `docker compose down -v` only when the database should be deleted.

## Main product improvements

- Fixed the calendar one-day shift by treating appointment dates as local calendar dates instead of UTC timestamps.
- Added interactive Day, Week, Month, and Year calendar views with appointment editing, confirmed deletion, visible mouse-drag controls, and overlap-safe event layout.
- Added a dedicated inventory page and structured vehicle entry mask.
- Added search, filters, sorting, result counts, and pagination to inventory and other high-volume modules.
- Added transaction-safe sales completion: a vehicle is reserved when contracted and moves from dealer stock to the customer only after the sales invoice is paid.
- Added startup reconciliation for historical paid sales invoices.
- Added contract readiness checks, contextual five-stage deal progress, and one-click invoice creation for contracts without invoices.
- Added a reviewable financing Deal Desk with editable values, payment estimates, and an internal margin summary.
- Combined Lead, Create Contract, Finance/Leasing, Sales Pipeline, and Contracts into one five-tab Sales navigation that renders one task mask at a time.
- Reworked Workshop alignment and job cards, constrained non-inventory workspaces on ultra-wide monitors, and standardized compact buttons.
- Improved responsive alignment, compact navigation, theme-matched form controls, contrast, field grouping, and quick-clear actions.
- Updated English, German, French, and Italian interface text.

See [the 2026-08-19 release report](docs/DEALEROPS_RELEASE_2026-08-19.md) for the complete change summary, validation results, usability score, and remaining limitations.

## Architecture

- Frontend: React 19, TypeScript, Vite, i18next, Recharts
- Backend: Java 21, Spring Boot 4, Spring Security, Spring Data JPA
- Database: PostgreSQL 16 with Flyway migrations
- Documents: OpenPDF
- Runtime: Docker Compose with Nginx as the frontend server and API proxy

The backend is the source of truth for sales and vehicle ownership rules. The frontend owns presentation state such as active filters and calendar interaction.

## Development and validation

Frontend:

```bash
cd frontend
npm install
npm run lint
npm run build
```

Backend:

```bash
cd backend
./mvnw test
```

For local non-Docker development, start PostgreSQL with `backend/compose.yml`, run the Spring Boot backend on port `8080`, and run the Vite frontend on its default development port. Vite proxies `/api` and `/actuator` to the backend.

## Data lifecycle rule

1. Creating a sales contract reserves the selected dealer-stock vehicle.
2. The vehicle remains dealer inventory while the invoice is open.
3. Marking the related sales-contract invoice as paid assigns the vehicle to the contract customer and changes its role to `CUSTOMER_OWNED`.
4. The invoice and ownership transfer are saved in one transaction.

This prevents premature stock removal and keeps inventory, contracts, invoices, and customer vehicles consistent.

## Demo and production boundary

This repository is a development/demo system. The default credentials, permissive local setup, client-side list processing, and seed data are not a production security or scaling design. Review the limitations in the release report before a production rollout.
