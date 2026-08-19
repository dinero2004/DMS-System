# DealerOps usability and data-integrity release

Release date: 2026-08-19

## Outcome

This iteration improves everyday use for dealership staff with limited system experience while preserving DealerOps as a module-based DMS. The most serious correctness issue—the calendar saving the day after the selected date—was fixed. The calendar is now an interactive planning surface, Sales uses five mutually exclusive task masks, and the workshop layout is easier to scan. Large record lists are searchable, sortable, filterable, and paginated. Inventory has its own page and entry mask, and paid sales transfer vehicles from dealer stock to the correct customer.

## Changes delivered

### Calendar date correctness and appointment management

- Introduced local-date utilities that serialize a selected day as `YYYY-MM-DD` without converting it through UTC.
- Applied the same handling to calendar selection, appointment storage, and date display.
- Verified that selecting 19 August produces `2026-08-19`, not 20 August.
- Added Day, Week, Month, and Year calendar views with a visible, compact New Appointment action.
- User-created appointments can be opened to edit every field, saved, or deleted through a confirmation dialog.
- User-created appointments expose a visible mouse-drag handle and can be moved to another day or time in the Day, Week, and Month views.
- Overlapping timed appointments are laid out in parallel columns instead of covering one another.
- System-derived milestones such as contracts, invoices, leads, workshop jobs, and stock arrivals remain read-only so calendar actions cannot corrupt their source records.

Root cause: date-only values were passing through UTC-oriented ISO conversion, which can move the displayed calendar day when the browser timezone is applied.

### Dedicated inventory module

- Added a separate Inventory page and navigation item.
- Added stock indicators for total, available, reserved, selling value, and invested value.
- Added a structured vehicle entry mask with grouped fields and responsive grid alignment.
- Added search across make, model, plate, VIN, Stammnummer, color, and date.
- Added make, fuel, availability, year, and maximum-price filters.
- Added arrival-date, name, price, and mileage sorting.
- Added 25, 50, and 100-row page sizes with pagination.

### Findability in large datasets

Shared list controls were added so staff no longer need to scan or scroll through every record:

- Customers: search, alphabetical sorting, result counts, pagination.
- Workshop: search, active-status focus, status filter, sorting, pagination, consistent dates.
- Sales leads and contracts: visible tabs, search, status filter, sorting, pagination, invoice-status visibility.
- Finance invoices: search, status and type filters, sorting, pagination, consistent dates.
- One-click clearing is available where a search or filter hides the expected record.

The current implementation processes fetched records in the client. This is a major improvement for the demo dataset, but server-side query pagination remains the correct next step for production datasets containing many thousands of records.

### Contract, invoice, and vehicle ownership integrity

- Contract creation reserves the vehicle but does not transfer ownership.
- Duplicate sales contracts for the same stock vehicle are rejected.
- Only a paid invoice linked to a sales contract transfers the vehicle to the contract customer.
- Invoice state and vehicle ownership are persisted in one transaction.
- A startup reconciler repairs historical paid sales invoices whose vehicle ownership was not previously updated.
- Added backend tests for paid transfer behavior and non-transfer cases.

### Sales usability

- Replaced the split action-and-record layout with one five-item Sales navigation: Lead, Create Contract, Finance/Leasing, Sales Pipeline, and Contracts.
- Only the selected Sales mask is rendered. Staff no longer need to scroll past a long form to find the pipeline or contract list.
- Sales Pipeline is the default Sales view, keeping the next commercial action immediately visible.
- Added a pre-contract readiness validator for customer completeness, stock availability, and valid pricing.
- Missing required data uses a red state; complete checks use green; actions remain disabled until required conditions are met.
- Added a contextual stage bar inside contract records: Intake, Test Drive, Quote, Contract, Handover.
- Test Drive and unpaid Handover states remain visibly pending rather than claiming completion.
- Added one-click invoice creation to contracts that do not yet have an invoice.
- Added a financing Deal Desk with a stock-vehicle selector, editable vehicle value, down-payment slider and input, payment estimate, financed amount, internal margin, and an explicit draft-review state.

### Layout, responsiveness, and visual consistency

- Preserved the independent Sales, Service, Inventory, Calendar, Clients & Cars, Finance, and Administration modules.
- Improved form and filter alignment with a responsive 12-column grid approach.
- Changed compact navigation into a horizontal module rail on narrow screens.
- Improved typography, spacing, and label hierarchy for quick scanning.
- Rebuilt the workshop board around aligned status controls and structured Customer, Vehicle, and Item panels.
- Reworked workshop entry into a responsive 12-column form with compact add and submit controls.
- Capped non-inventory workspaces on very wide monitors so forms and controls do not stretch across the entire display.
- Standardized primary, secondary, destructive, and icon button treatments across Calendar, Sales, and Workshop.
- Matched native dropdown colors to each theme and maintained readable contrast across all six themes.
- Prevented page-level horizontal overflow in checked desktop and compact layouts.
- Updated English, German, French, and Italian copy for the new controls and business states.

## Usability assessment

Review perspective: a car salesperson with little system experience, limited time, and no expectation of learning advanced shortcuts.

| Aspect | Score | Assessment |
| --- | ---: | --- |
| Overall fit | **8.4/10** | Useful, coherent, and significantly easier to navigate; production-scale backend pagination and several operational workflows are still missing. |
| Dealership usefulness | 8.2/10 | Core sales, stock, customer, workshop, calendar, invoice, and document areas are present. |
| Information findability | 8.6/10 | Search, filters, sorting, counts, pagination, and single-mask Sales navigation remove most record-hunting friction. |
| Ease for occasional users | 8.3/10 | Clear modules, explicit calendar controls, grouped masks, and direct actions reduce training needs. |
| Data integrity and feedback | 8.4/10 | Paid-sale ownership transfer and reconciliation close an important cross-module consistency gap. |
| Visual hierarchy and contrast | 8.7/10 | Controls align consistently, wide-screen stretching is constrained, and themes retain readable contrast. |
| Feature discoverability | 8.6/10 | Calendar management and all five Sales tasks are presented directly; further guided empty states would still help first-time users. |
| Production-scale readiness | 6.8/10 | Client-side list processing, demo authentication, and bundle/dependency work remain. |

Baseline before this iteration: **6.4/10**. The largest gains came from correct dates, record findability, dedicated inventory, consistent vehicle ownership, and clearer contract actions.

## Validation performed

- Frontend production build completed successfully.
- Modified frontend source passed ESLint checks.
- Backend test suite completed with four tests and no failures.
- Docker images built and the DealerOps database, API, and web containers started successfully.
- Live browser checks covered the calendar date, inventory, contracts, desktop layout, compact layout, all six theme dropdown colors, and console errors.
- Responsive checks covered Calendar and Workshop at narrow, normal desktop, and ultra-wide viewport sizes without page-level horizontal overflow.
- The paid-invoice reconciler was observed moving a sold Porsche out of stock and assigning it to the correct customer in the seeded data.

## Known limitations and recommended next iterations

- Move search, filtering, sorting, and pagination into backend endpoints for datasets around 1,500 records and above.
- Persist user-created calendar appointments in the backend for shared, multi-user scheduling; the demo currently stores them in the browser.
- Complete persistent workflows for OCR/VIN intake, trade-in appraisal, driving-license/test-drive records, document signatures, and handover checklists.
- Add role-based authorization and replace demo credentials before production use.
- Split the large frontend bundle; the current build reports a JavaScript chunk above Vite's 500 kB advisory threshold.
- Review and remediate the npm dependency audit findings before production deployment.
- Add end-to-end automated browser tests for calendar dates and the contract-to-paid-invoice ownership transfer.
