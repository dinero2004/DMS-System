# DMS System

This repository contains the DealerOps dealership-management core and the Veloce Cockpit user interface. Veloce is the recommended role-focused entry point for sales, service reception, workshop, inventory, customer, agenda, and finance work.

## Required dependencies

### Recommended: Docker setup

Install these tools on the workstation:

- Git 2.x or newer.
- Docker Desktop, or Docker Engine with the Docker Compose plugin.
- Docker Compose 2.20 or newer. The root [`docker-compose.yml`](docker-compose.yml) uses the Compose `include` feature.
- A current web browser.

Java, Maven, Node.js, and PostgreSQL do **not** need to be installed separately for the Docker workflow. The project images provide:

| Component | Version used by the project |
| --- | --- |
| Java runtime | Eclipse Temurin 21 |
| Maven build image | Maven 3.9.9 with Temurin 21 |
| Veloce Node runtime | Node.js 22 Alpine |
| Database | PostgreSQL 16 Alpine |

Confirm the required workstation tools are available:

```bash
git --version
docker --version
docker compose version
```

### Optional: native development setup

Install these only when running services outside Docker:

- JDK 21 for the DealerOps backend.
- Maven 3.9.x, or use the included `backend/mvnw` wrapper.
- Node.js 22 or newer and npm for Veloce.
- PostgreSQL 16, or run only PostgreSQL with `backend/compose.yml`.

Veloce currently uses only Node.js built-in modules, so it has no third-party npm runtime dependencies.

## Start Veloce

From the repository root:

```bash
docker compose up -d --build veloce-web
```

Compose starts PostgreSQL, the DealerOps API, and Veloce in dependency order.
On a new database, Flyway creates and aligns the customer/vehicle and operational schemas before the demo seed is loaded.

Open:

- Veloce Cockpit: `http://localhost:15175`
- Veloce health check: `http://localhost:15175/health`
- DealerOps API: `http://localhost:18081`

Demo credentials:

```text
username: demo
password: demo
```

Check or stop the stack:

```bash
docker compose ps
docker compose logs --tail=100 veloce-web dealerops-api
docker compose down
```

If another local DealerOps stack already uses port `18081`, choose a free diagnostics port. Veloce continues to reach DealerOps through the internal Docker network:

```bash
DEALEROPS_API_PORT=18082 docker compose up -d --build veloce-web
```

## Run Veloce natively

Start PostgreSQL and the DealerOps backend first:

```bash
docker compose -f backend/compose.yml up -d
cd backend
./mvnw spring-boot:run
```

In a second terminal, start Veloce:

```bash
cd dealer-management-systems/veloce-dms
DMS_BACKEND_URL=http://localhost:8080 npm start
```

The native Veloce server listens on port `8080` unless `PORT` is set.

## Documentation

- [Veloce delivery and product scope](VELOCE_COCKPIT.md)
- [Veloce architecture, workflows, configuration, and validation](dealer-management-systems/veloce-dms/README.md)
- [DMS workspace overview](dealer-management-systems/README.md)
