# DealerOps usability and data-integrity release

Release date: 2026-08-19

## Outcome

This iteration improves everyday use for dealership staff with limited system experience while preserving DealerOps as a module-based DMS. The most serious correctness issue—the calendar saving the day after the selected date—was fixed. Large record lists are now searchable, sortable, filterable, and paginated. Inventory has its own page and entry mask, and paid sales now transfer vehicles from dealer stock to the correct customer.

## Changes delivered

### Calendar date correctness

- Introduced local-date utilities that serialize a selected day as `YYYY-MM-DD` without converting it through UTC.
- Applied the same handling to calendar selection, appointment storage, and date display.
- Verified that selecting 19 August produces `2026-08-19`, not 20 August.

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
- Matched native dropdown colors to each theme and maintained readable contrast across all six themes.
- Prevented page-level horizontal overflow in checked desktop and compact layouts.
- Updated English, German, French, and Italian copy for the new controls and business states.

## Usability assessment

Review perspective: a car salesperson with little system experience, limited time, and no expectation of learning advanced shortcuts.

| Aspect | Score | Assessment |
| --- | ---: | --- |
| Overall fit | **7.9/10** | Useful and substantially easier to navigate; production-scale backend pagination and several operational workflows are still missing. |
| Dealership usefulness | 8.2/10 | Core sales, stock, customer, workshop, calendar, invoice, and document areas are present. |
| Information findability | 8.1/10 | Search, filters, sorting, counts, and pagination remove most record-hunting friction. |
| Ease for occasional users | 7.7/10 | Clear modules, readiness feedback, grouped masks, and direct actions reduce training needs. |
| Data integrity and feedback | 8.4/10 | Paid-sale ownership transfer and reconciliation close an important cross-module consistency gap. |
| Visual hierarchy and contrast | 8.3/10 | Controls align better and remain legible across themes and viewport sizes. |
| Feature discoverability | 7.8/10 | High-value actions are contextual and visible; further guided empty states would help first-time users. |
| Production-scale readiness | 6.8/10 | Client-side list processing, demo authentication, and bundle/dependency work remain. |

Baseline before this iteration: **6.4/10**. The largest gains came from correct dates, record findability, dedicated inventory, consistent vehicle ownership, and clearer contract actions.

## Validation performed

- Frontend production build completed successfully.
- Modified frontend source passed ESLint checks.
- Backend test suite completed with four tests and no failures.
- Docker images built and the DealerOps database, API, and web containers started successfully.
- Live browser checks covered the calendar date, inventory, contracts, desktop layout, compact layout, all six theme dropdown colors, and console errors.
- The paid-invoice reconciler was observed moving a sold Porsche out of stock and assigning it to the correct customer in the seeded data.

## Known limitations and recommended next iterations

- Move search, filtering, sorting, and pagination into backend endpoints for datasets around 1,500 records and above.
- Complete persistent workflows for OCR/VIN intake, trade-in appraisal, driving-license/test-drive records, document signatures, and handover checklists.
- Add role-based authorization and replace demo credentials before production use.
- Split the large frontend bundle; the current build reports a JavaScript chunk above Vite's 500 kB advisory threshold.
- Review and remediate the npm dependency audit findings before production deployment.
- Add end-to-end automated browser tests for calendar dates and the contract-to-paid-invoice ownership transfer.
