# FinSight

FinSight is a multi-tenant payments reporting application. It includes a React dashboard and an Express API for authentication, merchant lookup, and asynchronous CSV report generation.

## Architecture

```mermaid
flowchart LR
    Browser[React + Vite dashboard] -->|HTTP / JWT + tenant ID| API[Express API]
    API -->|queries and report metadata| DB[(PostgreSQL)]
    API -->|enqueue report job| Redis[(Redis + BullMQ)]
    Redis --> Worker[Report worker]
    Worker -->|stream transactions| DB
    Worker -->|upload CSV| Store[(RustFS / S3-compatible storage)]
    API -->|authorized report download| Store
```

PostgreSQL stores tenants, memberships, merchants, transactions, and report job state. The API scopes protected requests to the authenticated tenant. Report generation runs in a separate worker: jobs are queued in Redis, transaction rows are streamed into CSV, and finished files are stored in RustFS.

## Requirements

- Node.js 22.12 or newer and npm
- Docker Compose
- `psql` (PostgreSQL client), for applying the database migrations and seeds

## Local setup

1. Create local environment files from the safe templates:

   ```powershell
   Copy-Item .\.env.example .\infrastructure\.env
   Copy-Item .\backend\.env.example .\backend\.env
   Copy-Item .\frontend\.env.example .\frontend\.env
   ```

   Replace the placeholder values. Use the same PostgreSQL password and RustFS credentials in `infrastructure\.env` and `backend\.env`; set a unique random `JWT_SECRET` in the backend file. These local `.env` files are ignored by Git.

2. Start PostgreSQL, Redis, and RustFS:

   ```powershell
   docker compose --env-file .\infrastructure\.env -f .\infrastructure\docker-compose.yml up -d
   ```

   The services are bound to loopback ports 5433, 6380, and 9000/9001.

3. Apply the SQL migration files in filename order, then load the demo tenant and merchant data:

   ```powershell
   Get-ChildItem .\backend\database\migrations\*.sql | Sort-Object Name | ForEach-Object {
     psql -h 127.0.0.1 -p 5433 -U finsight -d finsight_db -f $_.FullName
   }
   psql -h 127.0.0.1 -p 5433 -U finsight -d finsight_db -f .\backend\database\seeds\001_seed_tenants_and_merchants.sql
   ```

   The transaction seed accepts a `transaction_count` psql variable, for example:

   ```powershell
   psql -h 127.0.0.1 -p 5433 -U finsight -d finsight_db -v transaction_count=1000 -f .\backend\database\seeds\002_seed_transactions.sql
   ```

   `psql` prompts for the PostgreSQL password if it is not configured in your environment.

4. Set `BOOTSTRAP_TENANT_ID`, `BOOTSTRAP_ADMIN_EMAIL`, and `BOOTSTRAP_ADMIN_PASSWORD` in `backend\.env`. Choose an existing active tenant ID (inspect with `SELECT id, slug FROM tenants;`). Then install backend dependencies and create the administrator:

   ```powershell
   Set-Location .\backend
   npm ci
   npm run bootstrap:admin
   ```

5. In separate terminals, start the API, report worker, and frontend:

   ```powershell
   # API
   Set-Location .\backend
   npm start
   ```

   ```powershell
   # Report worker
   Set-Location .\backend
   npm run worker
   ```

   ```powershell
   # Frontend
   Set-Location .\frontend
   npm ci
   npm run dev
   ```

   The dashboard is served at `http://localhost:5173`; the API health check is at `http://localhost:5000/health`. Configure a different API origin with `VITE_API_BASE_URL` in `frontend\.env`.

## Project layout

- `frontend/` — React, TypeScript, Vite dashboard and client-side API/auth state
- `backend/` — Express API, authentication and tenant middleware, report queue/worker, SQL migrations and seeds
- `infrastructure/` — local PostgreSQL, Redis, and RustFS Docker Compose services

See [frontend/README.md](frontend/README.md) for client-specific details and [backend/README.md](backend/README.md) for API, worker, and data setup.
