---
name: finsight-reporting-dashboard-mvp
description: Implement the FinSight Reporting Dashboard MVP incrementally on top of the existing React 19 + TypeScript + Tailwind CSS v4 Vite frontend—preserving the Landing Page and Sandbox routes while adding live multi-tenant authentication, report creation, smart polling, and authenticated CSV downloads.
---

# FinSight — Reporting Dashboard MVP Implementation Skill (`skills-2.md`)

## 1. Existing Frontend Baseline & Alignment Rules

The frontend is already built with **React 19, TypeScript (`strict: true`), Tailwind CSS v4 (`@tailwindcss/vite`), Lucide React, and Vite**. All new dashboard MVP features must build directly on top of this foundation without breaking existing routes, styling tokens, or landing components.

### Current Implementation Snapshot (Must Preserve)
- **Entry & Styling:** `src/main.tsx` mounts `src/App.tsx` with `src/index.css` (Tailwind v4, `Inter` sans, `JetBrains Mono` monospace, `tabular-nums` utilities, Slate-50/White surfaces, Blue-900 trust accents, and hairline borders).
- **Existing Routing (`src/App.tsx`):** Currently uses lightweight `window.location.pathname` + `pushState` / `popstate` handling to render:
  - `/` -> `src/pages/LandingPage.tsx` (9-section marketing & architecture showcase with `onLaunchSandbox` CTA callbacks).
  - `/dashboard` -> Currently a lightweight, pre-authenticated simulated sandbox view.
- **Landing Components (`src/components/landing/*`):** Complete and self-contained (`BrandMark`, `Navbar`, `HeroSection`, `TechTrustStrip`, `ProblemContrast`, `ArchitectureStepper`, `FeaturesBento`, `SecurityStrip`, `BottomCta`, `Footer`, `types.ts`). **Do not alter or break these components.**

### Alignment Decisions for the Dashboard MVP
1. **Strict TypeScript Throughout:** Because `tsconfig.json` enforces strict TypeScript (`react-jsx`), write all new files in `.ts` and `.tsx` with explicit interfaces (matching `src/components/landing/types.ts`).
2. **Preserve Both Sandbox & Live Dashboard Flows:**
   - Keep `/` rendering `LandingPage.tsx`.
   - Keep `/sandbox` (or an explicit `"Simulated Sandbox"` mode toggle) available if needed for unauthenticated visitors, while upgrading `/dashboard` into the **live API-connected Reporting Dashboard** guarded by authentication (with `/login` as the sign-in entry point).
   - Ensure `onLaunchSandbox` in `LandingPage.tsx` continues to work seamlessly (either navigating to `/sandbox` for instant simulated preview or `/login` -> `/dashboard` for live API access).
3. **Zero Style Drift:** Reuse `BrandMark.tsx`, `Inter` + `JetBrains Mono` (`tabular-nums`), Slate-50/White cards, hairline borders (`border-slate-200`), and Blue-900 primary actions so the live dashboard feels like a direct continuation of the landing page.

---

## 2. Frontend Scope (6 Core Areas)

### 2.1 Application Layout
- **Sidebar Navigation (`Sidebar.tsx`):** Compact collapsible sidebar featuring `BrandMark`, active navigation links (`Reports`, plus optional `Live Sandbox` / `Landing Page` back-link), active tenant summary, user role pill (`ADMIN` / `ANALYST`), and `Logout` action.
- **Top Navigation Bar (`Topbar.tsx`):** Displays current section title, **Active Tenant Selector** dropdown (populated from authenticated user memberships), logged-in user email/name, and mobile drawer toggle.
- **Responsive Shell (`DashboardLayout.tsx`):** Fixed sidebar on desktop (`>= 1024px`), compact rail on tablet (`768px–1023px`), and slide-over drawer on mobile (`< 768px`).

### 2.2 Report Generation Panel
- **Report Catalogue:** Fetched from `GET /api/reports/catalog` (defaults to `TRANSACTIONS`, format `CSV`).
- **Merchant Dropdown:** Fetched per active tenant from `GET /api/merchants` (includes an `"All Merchants"` option where `merchantId` is omitted).
- **Transaction Status Filter:** Optional select (`ALL`, `INITIATED`, `PENDING`, `SUCCESS`, `FAILED`, `CANCELLED`).
- **Payment Method Filter:** Optional select (`ALL`, `UPI`, `CARD`, `NET_BANKING`, `WALLET`, `BANK_TRANSFER`).
- **Date Range:** Optional `from` and `to` ISO date inputs (`from <= to` validated before submission).
- **Generate Report Action:** Submits `POST /api/reports`, surfaces immediate `202 Accepted` feedback, and triggers history refresh + polling.

### 2.3 Report History Table
- Displays latest tenant-scoped report jobs (`GET /api/reports`, up to 20 entries).
- **Required Columns (styled with `JetBrains Mono` + `tabular-nums` for IDs, timestamps, counts, and sizes):**
  - **Report ID & Type** (e.g., `#104 · TRANSACTIONS`)
  - **Merchant / Scope** (Merchant name or `All Merchants` + active filter chips)
  - **Created At** (Formatted timestamp)
  - **Status** (`StatusBadge`: `QUEUED`, `PROCESSING`, `COMPLETED`, `FAILED`, `CANCELLED`)
  - **Total Records** (Formatted integer, `—` until completed)
  - **File Size** (Human-readable KB/MB, `—` until completed)
  - **Action** (`Download CSV` button enabled strictly when `status === 'COMPLETED'`, or inline error disclosure when `status === 'FAILED'`).

### 2.4 Report Status Tracking & Smart Polling
- Tracks lifecycle states: `QUEUED`, `PROCESSING`, `COMPLETED`, `FAILED`, `CANCELLED`.
- **Conditional Polling Hook (`useReportPolling.ts`):**
  - Polls `GET /api/reports` every **3000ms** *only* while at least one job in state is `QUEUED` or `PROCESSING`.
  - Automatically clears the interval once all jobs reach a terminal state (`COMPLETED`, `FAILED`, `CANCELLED`), on tenant switch, or on component unmount.
- **Error Visibility:** Renders backend failure reasons clearly on `FAILED` report rows.

### 2.5 Authentication & Multi-Tenant Session Handling
- **Login Page (`/login`):** Institutional Slate-50/White card with `BrandMark`, email & password inputs calling `POST /api/auth/login`, inline error feedback, and a quick link back to `/` or `/sandbox`.
- **Token Handling:** Store `accessToken` in React state (`AuthContext`) with `sessionStorage` sync so browser reloads within the tab preserve the session without treating `localStorage` as a permanent token vault.
- **Tenant Membership Selection:** Automatically selects the first membership returned by login; changing the active tenant in `Topbar` updates `TenantContext`, resets tenant-scoped state (merchants, filters, report list), and triggers fresh API fetches.
- **Unauthorized Session Handling:** Global `401 Unauthorized` handler in `src/services/api.ts` clears auth/tenant state and redirects cleanly to `/login`.

### 2.6 Responsive Design
- Desktop (`>= 1024px`): Fixed sidebar + two-tier workspace (Report Builder card on top, Report History table below).
- Tablet (`768px–1023px`): Collapsible sidebar + 2-column filter grid + horizontally scrollable report table.
- Mobile (`< 768px`): Slide-over drawer navigation + single-column filter stack + compact responsive report rows.

---

## 3. Target TypeScript Directory Structure

```text
frontend/
└── src/
    ├── app/
    │   ├── router.tsx             # Route definitions: '/', '/sandbox', '/login', '/dashboard'
    │   └── providers.tsx          # Composes AuthProvider & TenantProvider
    │
    ├── components/
    │   ├── landing/               # EXISTING — Keep untouched (BrandMark, Navbar, etc.)
    │   ├── layout/
    │   │   ├── Sidebar.tsx        # Reuses BrandMark, navigation links, logout
    │   │   ├── Topbar.tsx         # Active tenant dropdown, user info, mobile menu button
    │   │   └── DashboardLayout.tsx
    │   └── ui/
    │       ├── Button.tsx
    │       ├── Select.tsx
    │       ├── StatusBadge.tsx    # Semantic pills for QUEUED/PROCESSING/COMPLETED/FAILED
    │       └── Loader.tsx
    │
    ├── context/
    │   ├── AuthContext.tsx        # user, accessToken, memberships, login(), logout()
    │   └── TenantContext.tsx      # activeTenant, setActiveTenant(), tenantRole
    │
    ├── features/
    │   ├── auth/
    │   │   ├── LoginPage.tsx
    │   │   └── auth.service.ts
    │   ├── reports/
    │   │   ├── ReportsPage.tsx    # Main /dashboard workspace (ReportForm + ReportHistory)
    │   │   ├── ReportForm.tsx     # Catalogue + dynamic filters + submit
    │   │   ├── ReportHistory.tsx  # Polling table + failure messages + CSV download
    │   │   ├── ReportFilters.tsx  # Merchant, status, paymentMethod, date range inputs
    │   │   └── report.service.ts
    │   ├── merchants/
    │   │   └── merchant.service.ts
    │   └── sandbox/
    │       └── SandboxPage.tsx    # Extracted existing simulated sandbox for /sandbox route
    │
    ├── hooks/
    │   └── useReportPolling.ts    # Cleanup-safe interval active only while jobs are pending
    │
    ├── pages/
    │   └── LandingPage.tsx        # EXISTING — Keep untouched
    │
    ├── services/
    │   └── api.ts                 # Typed Fetch wrapper injecting Authorization & X-Tenant-Id
    │
    ├── types/
    │   └── api.types.ts           # Shared interfaces (User, TenantMembership, Merchant, ReportJob)
    │
    ├── App.tsx                    # Mounts Providers + Router
    ├── index.css                  # EXISTING — Tailwind v4 + Inter/JetBrains Mono tokens
    └── main.tsx                   # EXISTING — Entry point
```

---

## 4. API Integration Contract

### Environment Configuration
Create `frontend/.env` (and `.env.example`):
```env
VITE_API_BASE_URL=http://localhost:5000
```

### Mandatory Headers on Protected Endpoints
Every request outside `/api/auth/login` must send:
```http
Authorization: Bearer <accessToken>
X-Tenant-Id: <selectedTenantId>
```

### Endpoint Matrix

| Method | Endpoint | Access | Payload / Params | Frontend Handling |
| :--- | :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/login` | Public | `{ email, password }` | Returns `{ accessToken, refreshToken, user, memberships }`. Save session & default tenant. |
| `GET` | `/api/merchants` | Bearer + Tenant | — | Returns tenant's merchants (`{ id, name }[]`). Populate Merchant filter dropdown. |
| `GET` | `/api/reports/catalog` | Bearer + Tenant | — | Returns available report types (`TRANSACTIONS`, `CSV`, allowed filters). |
| `POST` | `/api/reports` | Bearer + Tenant | `{ type: "TRANSACTIONS", format: "CSV", filters: { merchantId?, status?, paymentMethod?, from?, to? } }` | Returns `202 Accepted` with new `QUEUED` report job. Refresh history & start polling. |
| `GET` | `/api/reports` | Bearer + Tenant | — | Returns latest report jobs (max 20) for active tenant. |
| `GET` | `/api/reports/:id` | Bearer + Tenant | — | Returns single report status, row count, file size, and error message. |
| `GET` | `/api/reports/:id/download` | Bearer + Tenant | — | Streams `text/csv` (`200 OK`) or returns `409 Conflict` if not `COMPLETED`. Download via `Blob`. |

### Authenticated CSV Blob Download Specification
Standard `<a href>` links cannot attach `Authorization` or `X-Tenant-Id` headers. Implement `downloadReportCsv(reportId: number)` in `report.service.ts`:
1. Execute `fetch(`${VITE_API_BASE_URL}/api/reports/${reportId}/download`, { headers })`.
2. If `!response.ok`, parse error JSON (e.g., `409 Conflict` if not completed) and throw a descriptive error.
3. Read filename from `Content-Disposition` header if present, else fallback to `finsight-transactions-${reportId}.csv`.
4. Convert `const blob = await response.blob()`, create `const url = URL.createObjectURL(blob)`, trigger a hidden anchor download, and immediately call `URL.revokeObjectURL(url)`.

---

## 5. Seven-Phase Incremental Implementation Plan

### Phase 1 — Foundation, Routing & Typed API Client
- **Tasks:**
  - Install `react-router-dom` (or upgrade `src/App.tsx` cleanly to React Router while preserving `/`, `/sandbox`, `/login`, and `/dashboard`).
  - Extract the current simulated dashboard code from `App.tsx` into `src/features/sandbox/SandboxPage.tsx` so nothing existing is lost.
  - Create `src/types/api.types.ts` and `src/services/api.ts` (typed Fetch client injecting `Authorization` + `X-Tenant-Id` and handling `401` redirects).
  - Build reusable UI primitives (`Button.tsx`, `Select.tsx`, `StatusBadge.tsx`, `Loader.tsx`) matching `index.css` tokens.
- **Deliverable:** Clean TypeScript foundation with routing (`/`, `/sandbox`, `/login`, `/dashboard`) and typed Fetch client.

### Phase 2 — Authentication & Tenant Context
- **Tasks:**
  - Implement `AuthContext.tsx` and `TenantContext.tsx` composed inside `src/app/providers.tsx`.
  - Implement `auth.service.ts` (`POST /api/auth/login`) and `LoginPage.tsx` (reusing `BrandMark.tsx`).
  - Protect `/dashboard` with a `ProtectedRoute` guard that redirects unauthenticated users to `/login`.
  - Update `LandingPage.tsx` CTA flow if needed so `"Launch Live Sandbox"` can open `/sandbox` (instant simulated demo) and `"Dashboard / Sign In"` opens `/login` -> `/dashboard`.
- **Deliverable:** Users can log in with backend credentials, receive tenant memberships, and access `/dashboard`.

### Phase 3 — Dashboard Layout & Tenant Switcher
- **Tasks:**
  - Build `Sidebar.tsx`, `Topbar.tsx`, and `DashboardLayout.tsx`.
  - Wire the Topbar tenant dropdown to `TenantContext` so switching tenants resets tenant-scoped queries immediately.
  - Display active user email, active tenant name, and tenant role (`ADMIN`, `ANALYST`, `VIEWER`).
- **Deliverable:** Responsive, institutional-grade dashboard shell with live tenant switching.

### Phase 4 — Report Generation Form
- **Tasks:**
  - Implement `merchant.service.ts` (`GET /api/merchants`) and `report.service.ts` (`getCatalog`, `createReport`).
  - Build `ReportForm.tsx` and `ReportFilters.tsx` (Report Type, Merchant dropdown, Status filter, Payment Method filter, From/To dates).
  - Re-fetch merchants automatically whenever `activeTenant.id` changes.
  - Validate `from <= to` and omit empty/ALL filter keys before submitting `POST /api/reports`.
- **Deliverable:** Users can configure filters and enqueue asynchronous CSV report jobs (`202 Accepted`).

### Phase 5 — Report History Table
- **Tasks:**
  - Implement `getReports` (`GET /api/reports`) and `ReportHistory.tsx`.
  - Render Report ID, type, merchant scope, formatted timestamp, `StatusBadge`, total records, and formatted file size (`tabular-nums`).
  - Handle loading skeletons and empty state (`"No reports generated yet for this tenant"`).
- **Deliverable:** Users see real-time tenant-scoped report history.

### Phase 6 — Smart Polling & Authenticated CSV Downloads
- **Tasks:**
  - Implement `useReportPolling.ts` (`3000ms` interval active only when at least one job is `QUEUED` or `PROCESSING`).
  - Implement `downloadReportCsv` using authenticated Fetch + `Blob` download with per-row loading state.
  - Surface backend error messages clearly on `FAILED` jobs and download errors.
- **Deliverable:** Complete asynchronous reporting workflow from job creation to local CSV download.

### Phase 7 — Verification & Polish
- **Tasks:**
  - Verify `npm run build` (`tsc` + `vite build`) passes with zero TypeScript or ESLint errors.
  - Test tenant switching (confirms merchants and history immediately update to the new tenant).
  - Test invalid login, `401` token expiration redirect, failed report error display, empty history, and large CSV downloads.
  - Verify responsive behavior across mobile (`375px`), tablet (`768px`), and desktop (`1280px`).
- **Deliverable:** Production-ready Reporting Dashboard MVP aligned seamlessly with the existing FinSight landing page.

---

## 6. Definition of Done Checklist

- [ ] Existing `/` Landing Page (9 sections) and `/sandbox` simulated preview continue to work without regressions.
- [ ] User can log in at `/login` via `POST /api/auth/login`.
- [ ] User can switch between authorized tenants in `Topbar` and see only that tenant's merchants (`GET /api/merchants`).
- [ ] User can generate a transaction CSV report (`POST /api/reports`) with optional filters.
- [ ] Report status transitions (`QUEUED` -> `PROCESSING` -> `COMPLETED` / `FAILED`) update automatically via `useReportPolling`.
- [ ] Completed reports display record count and file size in `tabular-nums` and download via authenticated `Blob` fetch (`GET /api/reports/:id/download`).
- [ ] Failed reports display their backend error message.
- [ ] User can log out cleanly and `401` responses redirect to `/login`.
- [ ] `npm run lint` and `npm run build` pass cleanly under strict TypeScript.
