# Cumulus SDK — Python

Dependency-free Python client for the **Cumulus Cloud Cost & Architecture
Planner** API. Uses only the standard library (`urllib`), so it runs anywhere
with no install footprint beyond this package.

- Install name: `cumulus-planner-sdk` · Import name: `cumulus`
- Python 3.9+
- Wraps: `POST /cloud-planner/api/estimate` and `GET /cloud-planner/api/catalog`
- Features: typed errors, timeouts, automatic retries (429 / 5xx with backoff).

---

## Contents
1. [Requirements](#1-requirements)
2. [Setup / installation](#2-setup--installation)
3. [Usage](#3-usage)
4. [API reference](#4-api-reference)
5. [Building from source](#5-building-from-source)
6. [Publishing to PyPI](#6-publishing-to-pypi)
7. [Releasing new versions](#7-releasing-new-versions)
8. [Troubleshooting](#8-troubleshooting)

---

## 1. Requirements

- **Python 3.9+** (no third-party runtime dependencies).
- A running Cumulus server to point at (`base_url`).

---

## 2. Setup / installation

### Once it's published to PyPI
```bash
pip install cumulus-planner-sdk
```

### Before it's published (install from source)
```bash
cd sdk/python
pip install .          # normal install
pip install -e .       # editable: code changes apply without reinstalling
```

---

## 3. Usage

### Quick start
```python
from cumulus import CumulusClient

client = CumulusClient(base_url="https://cumulus.example.com")  # or http://127.0.0.1:8000

estimate = client.estimate({
    "fields": {"registered": 1_000_000, "mau": 400_000, "dau": 120_000, "region": "use1"},
    "components": [{"type": "api", "proc": 40, "ram": 4, "stack": "node"}],
    "databases": [{"engine": "postgresql", "size": 500, "mode": "managed"}],
}, horizon_months=12)

print(estimate["summary"]["monthly_net"])
print(estimate["projection"]["monthly"])

catalog = client.catalog()
print(catalog["rate"]["vcpu"], catalog["regions"]["use1"]["m"])
```

### Error handling
```python
from cumulus import (
    CumulusValidationError,
    CumulusRateLimitError,
    CumulusAPIError,
    CumulusNetworkError,
)

try:
    client.estimate(payload)
except CumulusValidationError as e:
    print(e.errors)          # {"components": ["..."]}
except CumulusRateLimitError as e:
    print("retry after", e.retry_after, "s")
except CumulusAPIError as e:
    print("HTTP", e.status, e.body)
except CumulusNetworkError as e:
    print("transport failure:", e)
```

### Options (timeout, retries, auth header)
```python
client = CumulusClient(
    base_url="https://cumulus.example.com",
    base_path="/cloud-planner/api",        # default
    headers={"Authorization": "Bearer ..."},
    timeout=30.0,                          # seconds
    retries=2,                             # backoff on 429/5xx, honors Retry-After
)
```

Responses are returned as plain dicts matching the API JSON (the shape in the
OpenAPI spec at `/cloud-planner/api/openapi.yaml`).

---

## 4. API reference

**`CumulusClient(base_url, *, base_path="/cloud-planner/api", headers=None, timeout=30.0, retries=0)`**

**`estimate(payload, *, horizon_months=None) -> dict`** — prices a workload;
returns the `data` payload (summary, breakdown, projection, validation, …).

**`catalog() -> dict`** — returns the effective pricing catalog.

**Errors:** `CumulusError` (base) → `CumulusAPIError` (`.status`, `.body`) →
`CumulusValidationError` (`.errors`), `CumulusRateLimitError` (`.retry_after`);
`CumulusNetworkError`.

---

## 5. Building from source
```bash
cd sdk/python
python -m pip install --upgrade build twine
rm -rf dist build *.egg-info        # always start clean
python -m build                     # -> dist/*.whl and dist/*.tar.gz
python -m twine check dist/*        # both should say PASSED
```

---

## 6. Publishing to PyPI

PyPI no longer accepts password uploads — you authenticate with an **API token**,
and the account needs **2FA** (required to create tokens).

1. **Create accounts** at https://pypi.org/account/register/ and (recommended for
   a dry run) https://test.pypi.org/account/register/. Enable **2FA** on each.
2. **Create an API token:** https://pypi.org/manage/account/token/ → *Add API
   token*. For the first upload, make it account-wide (you can scope it to the
   project afterwards). It looks like `pypi-AgEI...`.
3. **Build** (see section 5).
4. **(Recommended) Upload to TestPyPI first**
   ```bash
   python -m twine upload --repository testpypi dist/*
   # username: __token__   password: <TestPyPI token>
   pip install --index-url https://test.pypi.org/simple/ cumulus-planner-sdk
   ```
5. **Upload to PyPI**
   ```bash
   python -m twine upload dist/*
   # username: __token__   password: pypi-AgEI...
   ```
   Non-interactive / CI:
   ```bash
   export TWINE_USERNAME=__token__
   export TWINE_PASSWORD=pypi-AgEI...
   python -m twine upload dist/*
   ```
6. **Verify**
   ```bash
   pip index versions cumulus-planner-sdk
   ```

> The name `cumulus-planner-sdk` must be free on PyPI (check
> https://pypi.org/project/cumulus-planner-sdk/). If taken, rename `[project] name`
> in `pyproject.toml` (e.g. `<you>-cumulus-sdk`).

---

## 7. Releasing new versions

A version can only be uploaded once. To ship changes:
1. Bump `version` in `pyproject.toml` (`1.0.0` → `1.0.1`).
2. `rm -rf dist build *.egg-info && python -m build`
3. `python -m twine upload dist/*`

---

## 8. Troubleshooting

| Symptom | Fix |
|---|---|
| `403 Invalid or non-existent authentication` | username must be literally `__token__`; password is the `pypi-...` token. |
| `400 File already exists` | version already uploaded; bump `version` and rebuild. |
| Uploading a stale build | you forgot `rm -rf dist build *.egg-info` before `python -m build`. |
| `The name 'cumulus-planner-sdk' is too similar / already in use` | rename in `pyproject.toml`. |
| `import cumulus` fails after install | install name is `cumulus-planner-sdk`, import name is `cumulus` — that's expected. |