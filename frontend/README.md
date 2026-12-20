# FinSight frontend

The frontend is a React 19 and TypeScript single-page application built with Vite. It provides the public landing page, login flow, tenant-aware dashboard, merchant/report views, and a sandbox page.

## Local development

```powershell
Copy-Item .env.example .env
npm ci
npm run dev
```

By default, the client sends API requests to `http://localhost:5000`. Set `VITE_API_BASE_URL` in `.env` to override the API origin. The local `.env` file is ignored by Git.

## Available scripts

- `npm run dev` — start the Vite development server
- `npm run build` — create the production bundle
- `npm run lint` — run ESLint
- `npm run preview` — preview the production bundle locally

## Client architecture

```mermaid
flowchart TD
    Router[React Router] --> Pages[Landing, login, reports, sandbox pages]
    Pages --> Context[Auth and tenant providers]
    Pages --> Features[Auth, merchant, and report services]
    Features --> API[Shared API client]
    API -->|JWT + X-Tenant-Id| Backend[FinSight backend]
    Context --> Session[Browser sessionStorage]
```

The shared API client adds the access token and, for tenant-scoped requests, the active tenant ID. Authentication and tenant state are held in React providers and persisted for the current browser session.
