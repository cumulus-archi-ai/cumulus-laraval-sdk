# Cumulus — Cloud Cost & Architecture Planner

A modular **Laravel 12** application that prices cloud architectures. It began
as a single 5,300-line `calculator.html` and was refactored into a clean modular
monolith: a self-contained cost-engine module, a JSON API, an interactive
planner UI, an admin panel for the full pricing catalog, OpenAPI/Swagger docs,
and client SDKs (TypeScript, Python, PHP).

---

## Table of contents

1. [Features](#1-features)
2. [Architecture](#2-architecture)
3. [Requirements](#3-requirements)
4. [Quick start (step by step)](#4-quick-start-step-by-step)
5. [Using the planner](#5-using-the-planner)
6. [Admin panel — editable rate catalog](#6-admin-panel--editable-rate-catalog)
7. [The JSON API](#7-the-json-api)
8. [Interactive API docs (Swagger)](#8-interactive-api-docs-swagger)
9. [Client SDKs](#9-client-sdks)
10. [Testing & verification](#10-testing--verification)
11. [Configuration reference](#11-configuration-reference)
12. [Production hardening](#12-production-hardening)
13. [Troubleshooting](#13-troubleshooting)
14. [Project layout](#14-project-layout)
15. [Notes & trade-offs](#15-notes--trade-offs)

---

## 1. Features

- **Modular monolith** via [`nwidart/laravel-modules`](https://nwidart.com/laravel-modules) — all cost logic isolated in `Modules/CloudPlanner/`.
- **Cost engine** ported 1:1 from the original JS: per-category costs, commercial adjustments, multi-month projection, input validation.
- **Interactive planner UI** — the original single-page app, preserved and split into shell/CSS/JS.
- **JSON API** — `POST /estimate` and `GET /catalog`, rate-limited and input-bounded.
- **Admin panel** — edit the entire pricing catalog (unit prices, LLM token prices, region multipliers, GPU rates, discounts, support tiers, compliance, SLA, FX, …); changes reflect everywhere instantly.
- **OpenAPI 3 spec + Swagger UI** (admin-only) for exploring/testing the API.
- **Client SDKs** for TypeScript/JavaScript, Python and PHP.
- **Tests** (PHPUnit) + **CI** (GitHub Actions) + SDK smoke tests.

---

## 2. Architecture

All cost-planning logic lives in one module under `Modules/CloudPlanner/`; the
host app just boots it.

### How the original JavaScript maps to PHP

| Original (`calculator.html`)        | Now (PHP)                                       |
|-------------------------------------|-------------------------------------------------|
| `model(extraDbGB, scenario)`        | `CostModelService::model()`                     |
| `totalsFrom(prod)` / `commercial()` | `CommercialService::totals()` / `commercial()`  |
| `renderProjection()`                | `ProjectionService::project()`                  |
| `validate(m, comm)`                 | `PlannerValidator::check()`                     |
| `render()` orchestration            | `EstimateService::estimate()`                   |
| `RATE`, `MODELS`, `DB_CATALOG`, …   | `config/rates.php` via `RateCard`               |
| `num('id')`, `$('id').value`        | `PlannerInput::num()` / `str()`                 |

### Where admin rate edits flow

```
admin form  →  cloud_planner_rate_overrides table
            →  merged over config/rates.php inside RateCard
            →  cost engine + /catalog API + window.CUMULUS_RATES injected into the page
```

`RateCard` is the single merge point, so the engine, the API and the UI can
never disagree about prices.

---

## 3. Requirements

- **PHP 8.2+** with extensions: `mbstring`, `dom`, `fileinfo`, `curl`, `json`, `sqlite3` (or your DB driver of choice).
- **Composer 2**.
- **SQLite** (default, zero-config) or MySQL/PostgreSQL.
- For the SDKs (optional): **Node 18+** (TypeScript SDK), **Python 3.9+** (Python SDK).

---

## 4. Quick start (step by step)

```bash
# 0. unzip / clone, then cd into the project
cd cumulus-laravel

# 1. install PHP dependencies (Laravel + nwidart/laravel-modules)
composer install

# 2. environment
cp .env.example .env
php artisan key:generate

# 3. database — sqlite by default (no server needed)
touch database/database.sqlite
php artisan migrate --seed          # --seed creates the default admin user

# 4. confirm the module is discovered and enabled
php artisan module:list             # CloudPlanner should be "Enabled"

# 5. run the app
php artisan serve
```

Open <http://127.0.0.1:8000> — `/` redirects to **`/cloud-planner`** (the planner).

### Default admin login

`php artisan db:seed` creates an admin from env (defaults shown):

```
email:    admin@example.com      # ADMIN_EMAIL
password: password               # ADMIN_PASSWORD
```

> **Change these before any real deployment.** Set `ADMIN_EMAIL` / `ADMIN_PASSWORD`
> in `.env` before seeding, or update the user afterwards.

Admin panel: **`/cloud-planner/admin`** (login at `/cloud-planner/admin/login`).

---

## 5. Using the planner

The planner at `/cloud-planner` is the full interactive calculator: describe a
workload (users, components, databases, AI usage, compliance, regions, …) and it
shows monthly/annual cost, a category breakdown, a multi-month projection and
input-consistency warnings — all client-side, instantly.

It is served as three files (shell `planner.html`, `planner.css`, `planner.js`)
with the **current pricing catalog injected** as `window.CUMULUS_RATES`, so it
always reflects the latest admin-edited rates. Visitors can still tweak rates for
their own session; "reset" returns to the admin-configured values.

---

## 6. Admin panel — editable rate catalog

Edit **every** numeric price/multiplier in the catalog from `/cloud-planner/admin`,
grouped into collapsible sections:

- Unit prices (vCPU, RAM, storage, egress, …)
- **LLM token prices** (`in` / `out` per model)
- **Region price multipliers**
- GPU on-demand rates & VRAM, commitment-plan & spot discounts
- Support tiers `[rate, monthly min]`, datastore group multipliers
- DB / cache / storage / DR / backup multipliers
- Compliance costs, SLA multipliers, FX rates, app archetype defaults

Names, symbols and colours are intentionally not editable.

- **Storage model:** only values that differ from the built-in default are saved
  (as rows in `cloud_planner_rate_overrides`). Setting a field back to its
  default removes the override; **Reset all** clears everything.
- **Addressing:** each field is a `/`-separated path — e.g. `rate/vcpu`,
  `models/4/in`, `regions/use1/m`, `sla/99.9/comp` (`/` is used instead of `.`
  because some catalog keys contain dots). Only schema-known paths are accepted.
- **Reflection:** saving clears the catalog cache; the engine, the `/catalog`
  API and the injected `window.CUMULUS_RATES` all pick up the change immediately.

---

## 7. The JSON API

Base path: `/cloud-planner/api`. These routes use the `api` middleware (no CSRF),
so they're callable directly.

### `POST /cloud-planner/api/estimate`

```bash
curl -X POST http://127.0.0.1:8000/cloud-planner/api/estimate \
  -H "Content-Type: application/json" \
  -H "Accept: application/json" \
  -d '{
    "fields": {
      "registered": 1000000, "mau": 400000, "dau": 120000,
      "concurrent": 5000, "rpm": 30, "util": 60, "readpct": 80,
      "region": "use1", "egress": 2000, "objstore": 5000
    },
    "components": [
      { "type": "api", "share": 100, "proc": 40, "ram": 4, "stack": "node", "arch": "x86" }
    ],
    "databases": [
      { "engine": "postgresql", "mode": "managed", "size": 500, "tier": "ssd", "ha": true }
    ],
    "scenario": 1.0,
    "horizon_months": 12
  }'
```

Returns (under `data`): monthly/annual net, gross, per-unit economics,
per-category costs, a sorted breakdown, line items, commercial adjustments,
capacity figures, a `{months, monthly[], cumulative[]}` projection, and any
`validation` notices.

**Limits:** 30 req/min; ≤50 components, ≤25 databases, `horizon_months` 1–240
(violations → `422`).

### `GET /cloud-planner/api/catalog`

Returns the effective pricing catalog (config defaults + admin overrides):
`rate`, `models`, `regions`, support plans, compliance, SLA, FX, etc. 120 req/min,
cached 1h (cleared on admin save).

---

## 8. Interactive API docs (Swagger)

- **Swagger UI:** `/cloud-planner/api/docs` — **admin-only** (behind the same
  login as the rate panel; linked from the admin header as "API docs").
- **OpenAPI spec:** `/cloud-planner/api/openapi.yaml`.

The estimate/catalog endpoints are directly executable from "Try it out". The
admin form routes are documented but need a session + CSRF token, so they aren't
fully exercisable from Swagger.

> Swagger UI assets load from a CDN. On an air-gapped deployment, vendor the
> `swagger-ui-dist` files locally instead.

---

## 9. Client SDKs

Typed clients live in [`sdk/`](./sdk). All three wrap the `estimate` and
`catalog` endpoints with configurable `baseUrl` / `headers` / `timeout` /
`retries` (429 + 5xx backoff) and a typed error hierarchy
(validation / rate-limit / API / network).

| Language | Folder | Install | Runtime deps |
|---|---|---|---|
| TypeScript / JS | [`sdk/typescript`](./sdk/typescript) | `npm install cumulus-planner-sdk` | none (Node 18+ / browser) |
| Python | [`sdk/python`](./sdk/python) | `pip install cumulus-planner-sdk` | none (stdlib, 3.9+) |
| PHP | [`sdk/php`](./sdk/php) | `composer require cumulus/planner-sdk` | ext-curl, ext-json (8.1+) |

### TypeScript

```ts
import { CumulusClient } from "cumulus-planner-sdk";
const cumulus = new CumulusClient({ baseUrl: "http://127.0.0.1:8000" });
const est = await cumulus.estimate({
  fields: { registered: 1_000_000, mau: 400_000, dau: 120_000, region: "use1" },
  components: [{ type: "api", proc: 40, ram: 4 }],
  databases: [{ engine: "postgresql", size: 500 }],
}, { horizonMonths: 12 });
console.log(est.summary.monthly_net);
```

### Python

```python
from cumulus import CumulusClient
client = CumulusClient(base_url="http://127.0.0.1:8000")
est = client.estimate({
    "fields": {"registered": 1_000_000, "mau": 400_000, "dau": 120_000, "region": "use1"},
    "components": [{"type": "api", "proc": 40, "ram": 4}],
    "databases": [{"engine": "postgresql", "size": 500}],
}, horizon_months=12)
print(est["summary"]["monthly_net"])
```

### PHP

```php
use Cumulus\CumulusClient;
$cumulus = new CumulusClient(baseUrl: 'http://127.0.0.1:8000');
$est = $cumulus->estimate([
    'fields'     => ['registered' => 1_000_000, 'mau' => 400_000, 'dau' => 120_000, 'region' => 'use1'],
    'components' => [['type' => 'api', 'proc' => 40, 'ram' => 4]],
    'databases'  => [['engine' => 'postgresql', 'size' => 500]],
], horizonMonths: 12);
echo $est['summary']['monthly_net'];
```

---

## 10. Testing & verification

Run everything below from the project root unless noted.

### 10.1 Application test suite (PHPUnit)

```bash
php artisan test
```

Expected: **24 passing** across these suites —

| Suite | File | Cases | Covers |
|---|---|---|---|
| Unit | `Modules/CloudPlanner/tests/Unit/CostModelServiceTest.php` | 3 | engine contract + directional invariants |
| Feature | `Modules/CloudPlanner/tests/Feature/EstimateApiTest.php` | 4 | estimate/catalog, validation, input caps |
| Feature | `Modules/CloudPlanner/tests/Feature/PlannerPageTest.php` | 3 | UI shell + split CSS/JS assets |
| Feature | `Modules/CloudPlanner/tests/Feature/AdminRateControllerTest.php` | 8 | auth gate + rate overrides reflecting on API/page |
| Feature | `Modules/CloudPlanner/tests/Feature/ApiDocsTest.php` | 4 | docs admin gate + spec served |
| — | `tests/Unit/ExampleTest.php`, `tests/Feature/ExampleTest.php` | 2 | smoke / root redirect |

Run a single suite or file:

```bash
php artisan test --testsuite=Modules
php artisan test Modules/CloudPlanner/tests/Feature/AdminRateControllerTest.php
```

### 10.2 Code style (Pint)

```bash
./vendor/bin/pint --test     # check only
./vendor/bin/pint            # auto-fix
```

### 10.3 PHP SDK — lint & install

```bash
php -l sdk/php/src/CumulusClient.php
for f in sdk/php/src/Exception/*.php; do php -l "$f"; done
cd sdk/php && composer install && cd -
```

### 10.4 TypeScript SDK — typecheck, build, run

```bash
cd sdk/typescript
npm install
npm run typecheck            # tsc --noEmit
npm run build                # dist/index.js (ESM) + index.cjs (CJS) + index.d.ts
cd -
```

### 10.5 Python SDK — install & import

```bash
cd sdk/python
python -m pip install .
python -c "import cumulus; print(cumulus.__version__)"
cd -
```

### 10.6 OpenAPI spec — validate it parses

```bash
python -c "import yaml; yaml.safe_load(open('Modules/CloudPlanner/resources/openapi.yaml')); print('OpenAPI OK')"
```

### 10.7 CI

`.github/workflows/ci.yml` runs `pint --test` + `php artisan test` on every
push/PR (PHP 8.3, SQLite).

---

## 11. Configuration reference

### Environment (`.env`)

| Variable | Default | Purpose |
|---|---|---|
| `APP_ENV` / `APP_DEBUG` | `local` / `true` | set to `production` / `false` in prod |
| `DB_CONNECTION` | `sqlite` | database driver |
| `CLOUD_PLANNER_BASE_CURRENCY` | `USD` | currency the API normalises money to |
| `ADMIN_EMAIL` | `admin@example.com` | seeded admin email |
| `ADMIN_PASSWORD` | `password` | seeded admin password |

### Pricing catalog

`Modules/CloudPlanner/config/rates.php` holds the built-in defaults. Edit it for
permanent baseline changes, or use the admin panel for live overrides. Publish a
copy to the app's `config/` with:

```bash
php artisan vendor:publish --tag=cloudplanner-config
```

---

## 12. Production hardening

**Already wired in:**

- **Rate limiting** — `estimate` 30/min, `catalog` 120/min (`Modules/CloudPlanner/routes/api.php`).
- **Bounded input** — `EstimateRequest` caps collections + horizon → clean `422`.
- **Catalog caching** — `/catalog` cached 1h, cleared on admin save.
- **Admin auth** — session login gated on `users.is_admin`; docs are admin-only.
- **CI** — tests + Pint on every push.

**Do at deploy time:**

- `APP_ENV=production`, `APP_DEBUG=false`, real `APP_KEY`, real database.
- Change the admin password.
- Bake caches: `php artisan config:cache route:cache event:cache`; enable OPcache.
  (Clear the `cloudplanner:catalog` cache when prices change.)
- If the API isn't public, add token auth (e.g. Sanctum) on the estimate/catalog
  routes and switch the throttle key to the user.
- Add an error tracker (e.g. Sentry) + structured logging.
- Serve `planner.html/.css/.js` from `public/` or a CDN with cache headers
  rather than through PHP on every hit.

---

## 13. Troubleshooting

| Symptom | Cause / fix |
|---|---|
| `Cannot redeclare class …Test` on `php artisan test` | A test file exists in **both** `tests/` and `Modules/CloudPlanner/tests/`. Keep only the module copy. |
| Planner page shows raw `@verbatim` / `<?xml` text | The UI must be served by Laravel (`php artisan serve` → `/cloud-planner`), not opened as a file. It's served raw on purpose (the JS contains `<?xml` from the spreadsheet export). |
| `php artisan module:list` doesn't show CloudPlanner | Ensure `modules_statuses.json` has `{"CloudPlanner": true}` and run `composer dump-autoload`. |
| `projection` looks like 3 items | `projection` is `{months, monthly[], cumulative[]}` — the per-month series is in `projection.monthly`. |
| Swagger UI blank / assets fail | CDN blocked. Vendor `swagger-ui-dist` locally, or allow the CDN. |
| Admin login fails after seeding | Confirm `php artisan migrate --seed` ran and `ADMIN_EMAIL`/`ADMIN_PASSWORD` match. |
| SDK build: "no fetch" (Node < 18) | Pass a `fetch` implementation into `CumulusClient` options. |

---

## 14. Project layout

```
cumulus-laravel/
├── app/                                 # host app (User model, base controller, providers)
├── bootstrap/ config/ public/ routes/   # standard Laravel 12 skeleton
├── database/
│   ├── migrations/                      # users + is_admin + framework tables
│   └── seeders/DatabaseSeeder.php       # default admin
├── Modules/CloudPlanner/
│   ├── module.json  composer.json
│   ├── config/{rates.php, config.php}   # pricing catalog + module settings
│   ├── app/
│   │   ├── Providers/                   # service + route providers
│   │   ├── Support/                     # RateCard, RateSchema, RateOverrideRepository
│   │   ├── Domain/Data/                 # PlannerInput, Component, Database, CostResult
│   │   ├── Services/                    # CostModel, Commercial, Projection, Validator, Estimate
│   │   ├── Models/RateOverride.php
│   │   └── Http/
│   │       ├── Controllers/             # Planner, Estimate, Docs + Admin/{Auth,Rate}
│   │       ├── Middleware/EnsureAdmin.php
│   │       ├── Requests/  Resources/
│   ├── resources/
│   │   ├── views/{planner.html,planner.css,planner.js}
│   │   ├── views/admin/{layout,login,rates}.blade.php
│   │   └── openapi.yaml                  # OpenAPI 3 spec
│   ├── routes/{web.php, api.php}
│   └── tests/{Unit, Feature}
├── sdk/
│   ├── typescript/   # npm package (src + dist + tests config)
│   ├── python/       # pip package (cumulus/)
│   └── php/          # composer package (src/)
├── .github/workflows/ci.yml
└── README.md
```

---

## 15. Notes & trade-offs

- **The original UI is preserved, not rewritten.** The 540 KB single file was
  split into `planner.html` / `planner.css` / `planner.js` and served as raw
  files (the JS embeds `<?xml ...?>` from its spreadsheet export, which a
  PHP-compiled Blade view would mis-parse as short-open tags).
- **Pricing is data, not code.** Defaults in `config/rates.php`, live overrides
  in the DB, merged in `RateCard`.
- **The module is portable.** Disable it in `modules_statuses.json` and the whole
  cost surface disappears cleanly; drop the folder into another Laravel 12 app
  and it works there too.
- **Honest testing status.** The PHP test suite is comprehensive and consistent
  with the code, and the TypeScript/Python SDKs ship with passing smoke tests.
  Always run section&nbsp;10 locally after pulling to confirm your environment.