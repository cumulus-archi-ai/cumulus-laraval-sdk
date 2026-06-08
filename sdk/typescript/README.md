# Cumulus SDK — TypeScript / JavaScript

Typed client for the **Cumulus Cloud Cost & Architecture Planner** API. Works in
Node 18+ and the browser, ships ESM + CommonJS + type declarations, and has
**zero runtime dependencies**.

- Package: `cumulus-planner-sdk`
- Wraps: `POST /cloud-planner/api/estimate` and `GET /cloud-planner/api/catalog`
- Features: full TypeScript types, typed errors, timeouts, automatic retries
  (429 / 5xx with backoff), injectable `fetch`, request cancellation.

---

## Contents
1. [Requirements](#1-requirements)
2. [Setup / installation](#2-setup--installation)
3. [Usage](#3-usage)
4. [API reference](#4-api-reference)
5. [Building from source](#5-building-from-source)
6. [Publishing to npm](#6-publishing-to-npm)
7. [Releasing new versions](#7-releasing-new-versions)
8. [Troubleshooting](#8-troubleshooting)

---

## 1. Requirements

- **Node 18+** (has a global `fetch`). On older Node, inject a `fetch` (see below).
- Or any modern browser.
- A running Cumulus server to point at (`baseUrl`).

---

## 2. Setup / installation

### Once it's published to npm
```bash
npm install cumulus-planner-sdk
# or: pnpm add cumulus-planner-sdk   /   yarn add cumulus-planner-sdk
```

### Before it's published (install from source)
```bash
# from a local checkout
npm install /path/to/cumulus-laravel/sdk/typescript

# from a tarball you produced with `npm pack`
npm install ./cumulus-planner-sdk-1.0.0.tgz

# straight from a git repo
npm install "git+https://github.com/<you>/cumulus-sdk.git"
```

---

## 3. Usage

### Quick start (TypeScript / ESM)
```ts
import { CumulusClient } from "cumulus-planner-sdk";

const cumulus = new CumulusClient({ baseUrl: "https://cumulus.example.com" }); // or http://127.0.0.1:8000

const estimate = await cumulus.estimate({
  fields: { registered: 1_000_000, mau: 400_000, dau: 120_000, region: "use1" },
  components: [{ type: "api", proc: 40, ram: 4, stack: "node" }],
  databases: [{ engine: "postgresql", size: 500, mode: "managed" }],
}, { horizonMonths: 12 });

console.log(estimate.summary.monthly_net); // number
console.log(estimate.projection.monthly);  // number[]

const catalog = await cumulus.catalog();
console.log(catalog.rate.vcpu, catalog.regions.use1.m);
```

### CommonJS
```js
const { CumulusClient } = require("cumulus-planner-sdk");
const cumulus = new CumulusClient({ baseUrl: "https://cumulus.example.com" });
cumulus.catalog().then((c) => console.log(c.rate.vcpu));
```

### Error handling
```ts
import {
  CumulusValidationError,
  CumulusRateLimitError,
  CumulusApiError,
  CumulusNetworkError,
} from "cumulus-planner-sdk";

try {
  await cumulus.estimate(input);
} catch (e) {
  if (e instanceof CumulusValidationError) console.error(e.errors); // { components: ["..."] }
  else if (e instanceof CumulusRateLimitError) console.warn("retry after", e.retryAfter, "s");
  else if (e instanceof CumulusApiError) console.error("HTTP", e.status, e.body);
  else if (e instanceof CumulusNetworkError) console.error("transport", e.cause);
  else throw e;
}
```

### Options, retries, timeout, auth header
```ts
const cumulus = new CumulusClient({
  baseUrl: "https://cumulus.example.com",
  basePath: "/cloud-planner/api",          // default
  headers: { Authorization: "Bearer ..." }, // sent on every request
  timeoutMs: 30_000,                        // default
  retries: 2,                               // backoff on 429/5xx, honors Retry-After
});
```

### Older Node / custom fetch
```ts
import fetch from "node-fetch";
const cumulus = new CumulusClient({ baseUrl: "...", fetch: fetch as any });
```

### Cancellation
```ts
const ac = new AbortController();
const p = cumulus.estimate(input, { signal: ac.signal });
ac.abort(); // rejects with a CumulusNetworkError
```

### Browser note
Calls go to your server, so the **Cumulus app must send CORS headers** allowing
the page's origin. The API currently has no CORS config — add it server-side if
you need browser consumers.

---

## 4. API reference

**`new CumulusClient(options)`**

| Option | Type | Default | Notes |
|---|---|---|---|
| `baseUrl` | `string` | — (required) | server origin |
| `basePath` | `string` | `/cloud-planner/api` | API prefix |
| `fetch` | `FetchLike` | global `fetch` | inject on Node < 18 |
| `headers` | `Record<string,string>` | `{}` | per-request headers |
| `timeoutMs` | `number` | `30000` | per-request timeout |
| `retries` | `number` | `0` | retries on 429/5xx |

**`estimate(input, options?)`** → `Promise<Estimate>` — `options`: `{ horizonMonths?, signal? }`.
Returns the `data` payload (summary, breakdown, projection, validation, …).

**`catalog(options?)`** → `Promise<Catalog>` — `options`: `{ signal? }`.

**Errors:** `CumulusError` (base) → `CumulusApiError` (`.status`, `.body`) →
`CumulusValidationError` (`.errors`), `CumulusRateLimitError` (`.retryAfter`);
`CumulusNetworkError` (`.cause`).

All input/response types are exported (`PlannerInput`, `Estimate`, `Catalog`, …).

---

## 5. Building from source
```bash
cd sdk/typescript
npm install
npm run typecheck     # tsc --noEmit
npm run build         # tsup → dist/index.js (ESM) + index.cjs (CJS) + index.d.ts
```
Only `dist/` + `README.md` are published (`src/` is excluded via `.npmignore`).

---

## 6. Publishing to npm

> A `prepublishOnly` script runs `npm run build` automatically, so `dist/` is
> always fresh on publish.

1. **Account + login**
   ```bash
   npm login          # opens browser; verify with: npm whoami
   ```
2. **Check the name is free** (or use a scope you own)
   ```bash
   npm view cumulus-planner-sdk      # 404 = available
   ```
   To scope it, set `"name": "@<you>/cumulus-planner-sdk"` in `package.json`.
3. **2FA is required to publish.** Enable it at npmjs.com → Account → Two-Factor
   Authentication, then publish with a one-time code:
   ```bash
   npm publish --otp=123456
   # scoped/private-by-default names need:  npm publish --access public --otp=123456
   ```
   For CI, instead create a **granular access token** with *Read and write* and
   *Bypass 2FA*, and publish non-interactively:
   ```bash
   npm publish --//registry.npmjs.org/:_authToken=$NPM_TOKEN
   ```
4. **Verify**
   ```bash
   npm view cumulus-planner-sdk version
   ```

---

## 7. Releasing new versions

A published version is immutable. To ship changes, bump and re-publish:
```bash
npm version patch      # 1.0.0 -> 1.0.1 (or minor / major)
npm publish --otp=123456
```

---

## 8. Troubleshooting

| Symptom | Fix |
|---|---|
| `ENEEDAUTH` | `npm login` first. |
| `E403 ... Two-factor authentication ... required` | publish with `--otp=<code>` or a bypass-2FA token. |
| `E403 ... not permitted` / name taken | the name is owned; use `@<you>/cumulus-planner-sdk` + `--access public`. |
| `no fetch available` at runtime | Node < 18; pass `fetch` in options. |
| Browser CORS errors | add CORS headers on the Cumulus server. |
| `You cannot publish over the previously published versions` | bump the version (`npm version patch`). |