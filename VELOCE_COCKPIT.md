# Veloce Cockpit delivery

Veloce Cockpit is the role-focused interface for the existing DealerOps DMS core in this repository.

## Start the integrated system

Required workstation dependencies are Git, Docker, and Docker Compose 2.20 or newer. The complete Docker and optional native-development dependency list is maintained in the repository [README](README.md).

```bash
docker compose up -d --build veloce-web
```

Open `http://localhost:15175` and sign in with `demo` / `demo` for the seeded workspace.

The root Compose stack starts:

- `postgres`: DealerOps PostgreSQL system of record
- `dealerops-api`: Spring Boot domain API on `http://localhost:18081`
- `veloce-web`: Veloce Node BFF and web interface on `http://localhost:15175`

The root backend includes the complete Flyway migration chain required for a clean PostgreSQL installation.
Set `DEALEROPS_API_PORT` when port `18081` is already occupied; the Veloce-to-DealerOps container connection does not change.

For architecture, workflows, configuration, and validation details, see [`dealer-management-systems/veloce-dms/README.md`](dealer-management-systems/veloce-dms/README.md).

## Implemented product direction

1. Veloce is branded as a cockpit rather than a second DMS core.
2. The existing visual language is retained and made mobile-friendly.
3. DealerOps Spring Boot and PostgreSQL own operational data.
4. Veloce uses authenticated, allowlisted same-origin API access.
5. Workshop-first and sales workflows now operate on DealerOps records.
6. The default task queue combines due agenda items, active repair orders, sales follow-ups, and unpaid invoices.
7. Intake is separated from vehicle/customer record checks to keep new-user forms focused.
8. Inventory includes both dealer stock and consignment vehicles, with filtering, sorting, pagination, and configurable columns.
9. Customers, workshop jobs, and agenda entries use focused list controls that remain usable with larger demo datasets.
10. Agenda planning supports day, week, month, and year views in English and German.

## Next increments

- Digital vehicle inspections with photos and customer approval
- Technician dispatch, bay planning, and time recording
- Parts requests, availability, and purchasing
- Test-drive, trade-in, financing, and delivery checklists
- Production identity, MFA, granular roles, and branch-level permissions
