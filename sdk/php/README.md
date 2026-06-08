# Cumulus SDK — PHP

PHP client for the **Cumulus Cloud Cost & Architecture Planner** API. PHP 8.1+,
uses `ext-curl` — **no Composer HTTP dependency**.

- Composer package: `cumulus/planner-sdk` · PHP namespace: `Cumulus\`
- Wraps: `POST /cloud-planner/api/estimate` and `GET /cloud-planner/api/catalog`
- Features: typed exceptions, timeouts, automatic retries (429 / 5xx with
  backoff), and an injectable transport for testing / PSR-18.

---

## Contents
1. [Requirements](#1-requirements)
2. [Setup / installation](#2-setup--installation)
3. [Usage](#3-usage)
4. [API reference](#4-api-reference)
5. [Local development](#5-local-development)
6. [Publishing to Packagist](#6-publishing-to-packagist)
7. [Releasing new versions](#7-releasing-new-versions)
8. [Troubleshooting](#8-troubleshooting)

---

## 1. Requirements

- **PHP 8.1+** with `ext-curl` and `ext-json`.
- Composer 2.
- A running Cumulus server to point at (`baseUrl`).

---

## 2. Setup / installation

How you install depends on where the package lives. Packagist serves a package
from its **own Git repo** and reads `composer.json` from the **repo root** — so a
package sitting in `sdk/php` inside a monorepo is consumed locally (A/B) until
you split it into its own repo and register it on Packagist (C).

### A) Local path (works now, no registry)
In the consumer's `composer.json`:
```jsonc
{
  "repositories": [
    { "type": "path", "url": "../cumulus-laravel/sdk/php" }
  ],
  "require": { "cumulus/planner-sdk": "*" }
}
```
```bash
composer require cumulus/planner-sdk
```

### B) From a Git repo (private, no Packagist)
```jsonc
{
  "repositories": [
    { "type": "vcs", "url": "https://github.com/<you>/cumulus-php-sdk.git" }
  ],
  "require": { "cumulus/planner-sdk": "^1.0" }
}
```

### C) Once published on Packagist
```bash
composer require cumulus/planner-sdk
```

---

## 3. Usage

### Quick start
```php
require 'vendor/autoload.php';

use Cumulus\CumulusClient;

$cumulus = new CumulusClient(baseUrl: 'https://cumulus.example.com'); // or http://127.0.0.1:8000

$estimate = $cumulus->estimate([
    'fields'     => ['registered' => 1_000_000, 'mau' => 400_000, 'dau' => 120_000, 'region' => 'use1'],
    'components' => [['type' => 'api', 'proc' => 40, 'ram' => 4, 'stack' => 'node']],
    'databases'  => [['engine' => 'postgresql', 'size' => 500, 'mode' => 'managed']],
], horizonMonths: 12);

echo $estimate['summary']['monthly_net'];
print_r($estimate['projection']['monthly']);

$catalog = $cumulus->catalog();
echo $catalog['rate']['vcpu'], $catalog['regions']['use1']['m'];
```

### Error handling
```php
use Cumulus\Exception\{ValidationException, RateLimitException, ApiException, NetworkException};

try {
    $cumulus->estimate($payload);
} catch (ValidationException $e) {
    print_r($e->errors);              // ['components' => ['...']]
} catch (RateLimitException $e) {
    echo "retry after {$e->retryAfter}s";
} catch (ApiException $e) {
    echo "HTTP {$e->status}";
    var_dump($e->body);
} catch (NetworkException $e) {
    echo "transport failed: {$e->getMessage()}";
}
```

### Options (timeout, retries, auth header)
```php
$cumulus = new CumulusClient(
    baseUrl: 'https://cumulus.example.com',
    basePath: '/cloud-planner/api',           // default
    headers: ['Authorization' => 'Bearer ...'],
    timeout: 30.0,                            // seconds
    retries: 2,                               // backoff on 429/5xx, honors Retry-After
);
```

### Custom transport (testing / PSR-18)
Inject a callable to avoid cURL (great for unit tests):
```php
$cumulus = new CumulusClient(
    baseUrl: 'https://demo.test',
    transport: function (string $method, string $url, array $headers, ?string $body): array {
        return ['status' => 200, 'headers' => [], 'body' => '{"data":{"summary":{"monthly_net":1234}}}'];
    },
);
```

Responses are associative arrays matching the API JSON (the shape in the OpenAPI
spec at `/cloud-planner/api/openapi.yaml`).

---

## 4. API reference

**`new CumulusClient(string $baseUrl, string $basePath = '/cloud-planner/api', array $headers = [], float $timeout = 30.0, int $retries = 0, ?callable $transport = null)`**

**`estimate(array $payload, ?int $horizonMonths = null): array`** — prices a
workload; returns the `data` payload (summary, breakdown, projection, validation, …).

**`catalog(): array`** — returns the effective pricing catalog.

**Exceptions** (namespace `Cumulus\Exception`): `CumulusException` (base) →
`ApiException` (`->status`, `->body`) → `ValidationException` (`->errors`),
`RateLimitException` (`->retryAfter`); `NetworkException`.

---

## 5. Local development
```bash
cd sdk/php
composer install
php -l src/CumulusClient.php
for f in src/Exception/*.php; do php -l "$f"; done
composer validate
```

---

## 6. Publishing to Packagist

Unlike npm/PyPI, you don't upload a build — Packagist pulls from your **public
Git repo** and uses **Git tags as versions**. Two prerequisites bite people:

- The package needs its **own repo** with `composer.json` at the **root** (split
  it out of the monorepo).
- The **vendor prefix is first-come.** Use a vendor you own — e.g. set
  `"name": "<you>/cumulus-planner-sdk"` in `composer.json`. (The PHP namespace
  stays `Cumulus\` regardless.)

**Step by step:**

1. **Split the SDK into its own public repo** (composer.json at the root)
   ```bash
   mkdir cumulus-php-sdk && cp -r sdk/php/* cumulus-php-sdk/
   cd cumulus-php-sdk
   git init && git add . && git commit -m "Cumulus PHP SDK 1.0.0"
   git branch -M main
   git remote add origin https://github.com/<you>/cumulus-php-sdk.git
   git push -u origin main
   ```
2. **Tag the release** (the tag *is* the version)
   ```bash
   git tag v1.0.0 && git push origin v1.0.0
   ```
3. **Create a Packagist account** at https://packagist.org and enable **2FA**.
   (Packagist authenticates to your VCS — there's no upload token like npm/PyPI.)
4. **Submit the package:** https://packagist.org/packages/submit → paste the
   repo URL → *Check* → *Submit*. Packagist reads `composer.json`, registers
   `<you>/cumulus-planner-sdk`, and discovers versions from your tags.
5. **Enable auto-updates:** accept the prompt to install the GitHub webhook /
   integration so new tags publish automatically (otherwise click *Update*).
6. **Verify:** `composer require <you>/cumulus-planner-sdk` from a clean project.

---

## 7. Releasing new versions

A tag/version is immutable. To ship changes: commit, then
```bash
git tag v1.0.1 && git push origin v1.0.1
```
The webhook updates Packagist automatically.

---

## 8. Troubleshooting

| Symptom | Fix |
|---|---|
| Packagist can't find `composer.json` | it must be at the **repo root**, not in a subdirectory — split the SDK into its own repo. |
| No versions show on Packagist | you haven't pushed a semver **tag** (`git tag v1.0.0 && git push origin v1.0.0`). |
| "vendor already exists" / can't claim name | use a vendor you own: `<you>/cumulus-planner-sdk`. |
| New tag not appearing | install the GitHub webhook, or click *Update* on the Packagist page. |
| `ext-curl` missing | install/enable the cURL extension, or inject a custom `transport`. |