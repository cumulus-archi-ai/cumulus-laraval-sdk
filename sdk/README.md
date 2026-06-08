# Cumulus SDKs

Official client libraries for the **Cumulus Cloud Cost & Architecture Planner**
API. Both wrap the same two JSON endpoints and map cleanly onto the OpenAPI
contract served at `/<your-site>/cloud-planner/api/openapi.yaml`:

| Endpoint | Purpose |
|---|---|
| `POST /cloud-planner/api/estimate` | Price a workload → structured estimate |
| `GET  /cloud-planner/api/catalog`  | Current pricing catalog (models, regions, rates, …) |

These endpoints are public (no CSRF), so the SDKs talk to them directly. If you
later put the API behind auth, pass a bearer token via the client's `headers`
option.

## Libraries

| Language | Folder | Install | Runtime deps |
|---|---|---|---|
| TypeScript / JavaScript | [`typescript/`](./typescript) | `npm install cumulus-planner-sdk` | none (Node 18+ / browser) |
| Python | [`python/`](./python) | `pip install cumulus-planner-sdk` | none (stdlib only, 3.9+) |
| PHP | [`php/`](./php) | `composer require cumulus/planner-sdk` | ext-curl, ext-json (PHP 8.1+) |

Both expose the same surface:

- `estimate(input, …)` — price a workload, returns the estimate payload.
- `catalog()` — fetch the pricing catalog.
- A typed error hierarchy: validation (422), rate-limit (429), generic API,
  and network/transport errors.
- Configurable `baseUrl`, `headers`, `timeout`, and `retries` (429/5xx backoff).

See each folder's README for language-specific usage.

## Versioning

SDK `1.0.0` targets API `1.0.0`. The response shapes mirror the OpenAPI spec; if
you change the API contract, regenerate/adjust the SDK types to match.

## Publishing notes

These live in the app repo for convenience. To publish, you can split each
folder into its own package/repo, or publish in place:

- **npm:** `cd typescript && npm run build && npm publish`
- **PyPI:** `cd python && python -m build && twine upload dist/*`
- **Packagist:** tag the `php/` folder (or split it out) and submit the repo.
