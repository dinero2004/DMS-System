# Veloce Cockpit

Veloce Cockpit is the focused, role-oriented front door to the DealerOps Command DMS. It keeps the original Veloce visual language while using the DealerOps Spring Boot API and PostgreSQL database as its system of record.

Veloce no longer reads or writes a bundled JSON export. Customer, vehicle, workshop, sales, contract, financing, and invoice data comes from DealerOps through a same-origin backend-for-frontend (BFF).

The cockpit is now designed as a search-first workplace for less experienced dealership users. A user can start with a plate, VIN, customer name, address, Stammnummer, or workflow keyword, then move directly into the correct customer, vehicle, appointment, sales, or workshop action. The UI supports English and German through an in-app `EN / DE` switch.

## Current workflows

### Priority task workflow

1. Open `Tasks` / `Aufgaben` to see work that needs action across agenda, workshop, sales, and finance.
2. Review overdue appointments first, followed by repair orders in progress, sales negotiations, and posted invoices.
3. Perform the next action directly from the queue, such as starting workshop work, advancing a lead, posting an invoice, or completing an agenda item.

### Search-first intake workflow

1. Search before creating a record to reduce duplicate customers and vehicle mismatches.
2. Review owner, address, plate, VIN, Stammnummer, type approval, power, and price in labeled result blocks.
3. Open the vehicle mask, add an appointment, start a sales lead, or create a workshop job from the result card.
4. Use exact identifier ranking when a plate, VIN, Stammnummer, or type approval is known.

### Customer and vehicle record workflow

1. Use `Intake` / `Erfassen` for focused creation of customers, vehicles, leads, and repair orders.
2. Use `Record checks` / `Datenprüfung` to compare customer-owned vehicles with vehicles for sale and identify missing mandatory data.
3. Expand one customer row at a time to review linked vehicles without rendering every vehicle in the list.
4. Create or edit vehicle records through the DealerOps API; owner validation prevents customer-owned or consignment vehicles without a customer.
5. Filter inventory by dealer stock or consignment, choose the sort order, and page through larger lists.

### Agenda calendar workflow

1. Open `Agenda` / `Kalender` from the navigation.
2. Switch between day, week, month, and year planning views.
3. Move through the selected period or jump back to today.
4. Select a day and create a new appointment with that date prefilled.
5. Link the appointment to a customer and optionally a vehicle.
6. Mark agenda items as done when the front-desk task is finished.

### Workshop-first workflow

1. Create a repair order for an existing customer vehicle.
2. Add the first billable labor or part item.
3. Move the job from `OPEN` to `IN_PROGRESS` and then `DONE`.
4. Create a draft workshop invoice.
5. Post the invoice and record payment.

### Sales workflow

1. Create a customer if the person is not already in DealerOps.
2. Create a lead and optionally connect it to a retail-stock vehicle.
3. Move the lead through `NEW`, `CONTACTED`, `NEGOTIATION`, and `WON` or `LOST`.
4. Create a sales contract for a won lead.

## Architecture

```text
Browser :15175
    |
    v
Veloce Cockpit (Node BFF)
    |  authenticated same-origin proxy + user agenda store
    v
DealerOps Spring Boot API
    |
    v
DealerOps PostgreSQL
```

The BFF exposes only an allowlisted subset of DealerOps routes. DealerOps owns authentication, sessions, validation, business records, PDFs, and persistence. Veloce owns a small per-user agenda endpoint for cockpit scheduling; each agenda entry is linked to the signed-in DealerOps user and can reference DealerOps customer and vehicle IDs.

## Run

### Dependencies

The recommended Docker workflow requires:

- Git 2.x or newer.
- Docker Desktop, or Docker Engine plus Docker Compose 2.20 or newer.
- A current web browser.

Docker supplies Node.js 22 for Veloce. The DealerOps API and PostgreSQL system of record must also be running, either from the repository's `main` / `dms/dealerops-command-dms` branch or at another URL supplied through `DMS_BACKEND_URL`.

From this project branch:

```bash
docker compose up -d --build
```

By default, the container connects to DealerOps at `http://host.docker.internal:18081`. Override it when the API runs elsewhere:

```bash
DMS_BACKEND_URL=http://host.docker.internal:18082 docker compose up -d --build
```

Open:

- Cockpit: `http://localhost:15175`
- Health: `http://localhost:15175/health`
- DealerOps API for diagnostics: `http://localhost:18081`

The full monorepo compose configuration can start Veloce, DealerOps, and PostgreSQL together. This project-only branch intentionally keeps the Veloce application isolated and connects to an existing DealerOps deployment.

Demo login:

```text
username: demo
password: demo
```

## Configuration

| Variable | Default | Purpose |
| --- | --- | --- |
| `PORT` | `8080` | Veloce container port |
| `DMS_BACKEND_URL` | `http://dealerops-api:8080` | DealerOps API base URL |
| `DMS_BACKEND_TIMEOUT_MS` | `8000` | Upstream request timeout |
| `VELOCE_AGENDA_FILE` | `/tmp/veloce-agenda.json` | Local agenda store used by the BFF |

## API surface

- `GET /health`: Veloce and DealerOps health summary.
- `GET /api/cockpit`: authenticated aggregate for cockpit screens and KPIs.
- `GET /api/agenda`: agenda entries for the signed-in user.
- `POST /api/agenda`: create a user agenda entry.
- `DELETE /api/agenda/:id`: mark an agenda entry as done.
- `/api/core/...`: restricted same-origin proxy for approved DealerOps workflow routes.

The old unauthenticated `/api/data` export endpoint has been removed.

## Usability and language notes

- The default entry view is `Find`, so a new worker does not need to understand the full dealership process before locating a record.
- Search ranking favors exact identifiers over broad text matches. Short tokens are filtered so queries such as `Golf BE 801002` do not match every address in Bern.
- Customer and vehicle result cards use labeled data blocks instead of dense text lines. This keeps owner, address, identifiers, and technical information visible without text overlap.
- German mode translates the primary user journey: navigation, search, agenda, customer creation, and the vehicle mask.
- The agenda calendar uses fixed grid cells and responsive behavior so month, selected-day, upcoming, and past-item sections stack cleanly on mobile.

## Validation

Run the Node tests:

```bash
npm test
```

The tests cover KPI scoping and the DealerOps proxy allowlist. Production acceptance should also include DealerOps backend tests and end-to-end browser coverage for each role.

The KPI test includes both dealer-owned retail stock and consignment vehicles. The allowlist test covers authenticated vehicle updates while continuing to reject broad or destructive proxy access.

The latest UI pass was additionally checked with headless browser screenshots at desktop and mobile widths:

- German search result view: exact vehicle match by plate.
- German agenda calendar view: desktop and mobile.
- Agenda dialog opening from a selected day.
- Automated layout checks: `overflowX: 0`, no detected text-overflow offenders, and no framework error overlay.

Local verification screenshots may be generated in the monorepo QA workspace when browser checks are run.

## Product direction

Veloce is intentionally a cockpit, not a second DMS core. New user experiences should reuse DealerOps domain records and APIs. Near-term priorities are server-side indexed search for larger datasets, shared team calendars, duplicate-resolution flows, digital inspections, technician time/dispatch, parts requests, estimate approval, test drives, trade-ins, financing, and delivery checklists.
