# FinSight backend

The backend is a Node.js/Express API with PostgreSQL persistence, tenant-aware authorization, and an asynchronous report pipeline powered by BullMQ and Redis. A separate worker streams transaction rows into CSV files and uploads them to RustFS through its S3-compatible API.

## Configuration

Copy `.env.example` to `.env` and set local values. The backend `.env` is ignored by Git.

- PostgreSQL: `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`
- Redis: `REDIS_HOST`, `REDIS_PORT`
- Authentication: `JWT_SECRET`, `JWT_EXPIRES_IN`, `REFRESH_TOKEN_DAYS`
- Report storage: `RUSTFS_ENDPOINT`, `RUSTFS_ACCESS_KEY`, `RUSTFS_SECRET_KEY`, `RUSTFS_BUCKET`
- Initial administrator (bootstrap only): `BOOTSTRAP_TENANT_ID`, `BOOTSTRAP_ADMIN_EMAIL`, `BOOTSTRAP_ADMIN_PASSWORD`

For the local Docker Compose ports and shared credentials, see the [root setup guide](../README.md#local-setup).

## Install and run

```powershell
npm ci
npm start
```

The API listens on port 5000 by default; `GET /health` is its health check. Run the report worker in another terminal:

```powershell
npm run worker
```

Create an initial administrator only after migrations and tenant seeds have been applied and the bootstrap variables are configured:

```powershell
npm run bootstrap:admin
```

## API areas

- `POST /api/auth/login` — authenticate and return the user’s tenant memberships
- `/api/merchants` — list merchants for the authorized tenant
- `/api/reports` — create reports and retrieve tenant-scoped report history/details
- `/api/reports/:id/download` — download a completed report

Report and merchant routes use authentication and tenant authorization middleware. Report routes additionally require the `ADMIN` or `ANALYST` role.

## Report flow

```mermaid
sequenceDiagram
    participant UI as Dashboard
    participant API as Express API
    participant DB as PostgreSQL
    participant Q as Redis / BullMQ
    participant W as Report worker
    participant S as RustFS

    UI->>API: Request report (JWT + tenant ID)
    API->>DB: Insert tenant-scoped report job
    API->>Q: Enqueue report generation
    W->>DB: Claim job and stream matching transactions
    W->>S: Upload generated CSV
    W->>DB: Mark job completed with file metadata
    UI->>API: Poll report status / request download
    API->>DB: Verify report belongs to tenant
    API->>S: Retrieve report file
    API-->>UI: CSV download
```

SQL migrations and demo seeds are in `database/migrations/` and `database/seeds/`; apply migrations in filename order before running the API.
