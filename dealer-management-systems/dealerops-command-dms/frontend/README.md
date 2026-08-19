# DealerOps frontend

React and TypeScript single-page interface for DealerOps Command DMS.

```bash
npm install
npm run dev
```

The Vite development server proxies `/api` and `/actuator` to `http://localhost:8080` by default. Override the target with `VITE_BACKEND_URL` when needed.

Quality checks:

```bash
npm run lint
npm run build
```

Production images are built by the project-level Docker Compose stack. Nginx serves the compiled application and proxies API requests to the `dealerops-api` service.

See the [project README](../README.md) for startup instructions, business rules, and the current release summary.
