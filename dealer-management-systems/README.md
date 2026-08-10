# Dealer Management Systems Workspace

This folder groups three DMS project options under clear product names, plus a shared product and learning portal. Each project has isolated Docker service names, networks, volumes, and host ports, so they can run side by side.

## Product Portal

Open `http://localhost:15172` for the Apex DMS website. It provides product comparisons, direct launch links for all three systems, guided tutorials, and a questions-and-answers section.

For the full run/edit/stop guide, read [DMS_DOCKER_GUIDE.md](/Users/lazarminkov/Documents/dealer-management-systems/DMS_DOCKER_GUIDE.md).

## Projects

| Project name | Folder | Purpose | Main URL |
| --- | --- | --- | --- |
| Apex DMS Portal | `portal` | Product showcase, e-learning, and Q&A website. | `http://localhost:15172` |
| ValuPilot DMS | `valupilot-dms` | Spring Boot + React MVP focused on explainable vehicle valuation. | `http://localhost:15173` |
| DealerOps Command DMS | `dealerops-command-dms` | Larger Spring Boot + React operations suite for clients, inventory, workshop, sales, finance, and PDFs. | `http://localhost:15174` |
| Veloce Cockpit | `veloce-dms` | Search-first sales, workshop, inventory, and agenda cockpit powered by the DealerOps system of record. | `http://localhost:15175` |

The original source folders in `~/Documents` were preserved. This workspace contains clean source copies without generated folders such as `node_modules`, `target`, and `dist`.

## Run One Project

If your shell says `docker: command not found`, Docker Desktop is installed but its CLI is not on your PATH yet. Use this binary directly:

```bash
/Applications/Docker.app/Contents/Resources/bin/docker compose ps
```

Or add a normal symlink later:

```bash
sudo ln -sf /Applications/Docker.app/Contents/Resources/bin/docker /usr/local/bin/docker
```

```bash
cd ~/Documents/dealer-management-systems
docker compose up -d valupilot-web
```

```bash
cd ~/Documents/dealer-management-systems
docker compose up -d dealerops-web
```

```bash
cd ~/Documents/dealer-management-systems
docker compose up -d veloce-web
```

Docker Compose will start each service's database and backend dependencies automatically.

## Run All Three

```bash
cd ~/Documents/dealer-management-systems
docker compose up -d
```

Open all three systems at once:

```bash
cd ~/Documents/dealer-management-systems
./scripts/open-all.sh
```

## Ports

| Project | Web/API | Database |
| --- | --- | --- |
| ValuPilot DMS | Web `15173`, API `18080` | Postgres `55432` |
| DealerOps Command DMS | Web `15174`, API `18081` | Postgres `55433` |
| Veloce Cockpit | Web/BFF `15175`, DealerOps API `18081` | DealerOps PostgreSQL `55433` |

## Veloce Usability Scope

Veloce is the most role-oriented prototype in this workspace. It now opens with a search-first workflow, supports English and German, shows customer and vehicle data in labeled blocks, and includes a calendar-based agenda for front-desk planning.

The agenda is intentionally lightweight: it is stored by the Veloce BFF per signed-in DealerOps user and can reference DealerOps customer and vehicle records. This keeps the prototype easy to run while still showing how a dealership user can search a car, confirm the customer relation, and schedule the next action.

Recent browser checks covered desktop and mobile layouts for German search and agenda screens. The checked views reported no horizontal overflow and no detected text-overflow offenders.

## Check Status

```bash
cd ~/Documents/dealer-management-systems
docker compose ps
```

## Stop

```bash
docker compose down
```

To remove Docker volumes too:

```bash
docker compose down -v
```
