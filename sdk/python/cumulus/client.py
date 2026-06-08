"""
Cumulus Cloud Cost & Architecture Planner — Python client.

Dependency-free: uses only the standard library (urllib), so it runs anywhere
with no install footprint beyond this package.
"""

from __future__ import annotations

import json
import time
import urllib.error
import urllib.request
from typing import Any, Mapping, Optional

from .errors import (
    CumulusAPIError,
    CumulusNetworkError,
    CumulusRateLimitError,
    CumulusValidationError,
)

__all__ = ["CumulusClient"]


class CumulusClient:
    """
    Client for the Cumulus planner API.

    Example::

        from cumulus import CumulusClient

        client = CumulusClient(base_url="https://cumulus.example.com")
        estimate = client.estimate({
            "fields": {"registered": 1_000_000, "mau": 400_000, "dau": 120_000, "region": "use1"},
            "components": [{"type": "api", "proc": 40, "ram": 4}],
            "databases": [{"engine": "postgresql", "size": 500}],
            "horizon_months": 12,
        })
        print(estimate["summary"]["monthly_net"])
    """

    def __init__(
        self,
        base_url: str,
        *,
        base_path: str = "/cloud-planner/api",
        headers: Optional[Mapping[str, str]] = None,
        timeout: float = 30.0,
        retries: int = 0,
    ) -> None:
        if not base_url:
            raise ValueError("base_url is required")
        self.base_url = base_url.rstrip("/")
        self.base_path = "/" + base_path.strip("/")
        self.headers = dict(headers or {})
        self.timeout = timeout
        self.retries = max(0, retries)

    # -- public API ----------------------------------------------------------

    def estimate(self, payload: Mapping[str, Any], *, horizon_months: Optional[int] = None) -> dict[str, Any]:
        """Price a workload. Returns the structured estimate (the ``data`` payload)."""
        body = dict(payload)
        if horizon_months is not None:
            body["horizon_months"] = horizon_months
        result = self._request("POST", "/estimate", body=body)
        return result.get("data", result)

    def catalog(self) -> dict[str, Any]:
        """Fetch the pricing catalog used to build selectors."""
        return self._request("GET", "/catalog")

    # -- internals -----------------------------------------------------------

    def _request(self, method: str, path: str, *, body: Optional[Mapping[str, Any]] = None) -> dict[str, Any]:
        url = f"{self.base_url}{self.base_path}{path}"
        data = json.dumps(body).encode("utf-8") if body is not None else None

        headers = {"Accept": "application/json", **self.headers}
        if data is not None:
            headers["Content-Type"] = "application/json"

        attempt = 0
        while True:
            req = urllib.request.Request(url, data=data, headers=headers, method=method)
            try:
                with urllib.request.urlopen(req, timeout=self.timeout) as resp:
                    return self._parse(resp.read())
            except urllib.error.HTTPError as exc:  # non-2xx
                raw = exc.read()
                status = exc.code
                if status in (429,) or status >= 500:
                    if attempt < self.retries:
                        self._backoff(attempt, exc.headers.get("Retry-After"))
                        attempt += 1
                        continue
                raise self._to_error(status, raw, exc.headers.get("Retry-After"), url)
            except urllib.error.URLError as exc:  # transport
                if attempt < self.retries:
                    self._backoff(attempt, None)
                    attempt += 1
                    continue
                raise CumulusNetworkError(f"Request to {url} failed: {exc.reason}", exc) from exc

    @staticmethod
    def _parse(raw: bytes) -> dict[str, Any]:
        if not raw:
            return {}
        return json.loads(raw.decode("utf-8"))

    def _backoff(self, attempt: int, retry_after: Optional[str]) -> None:
        delay = self._retry_after_seconds(retry_after)
        if delay is None:
            delay = min(2 ** attempt, 8)
        time.sleep(delay)

    @staticmethod
    def _retry_after_seconds(retry_after: Optional[str]) -> Optional[float]:
        if not retry_after:
            return None
        try:
            return float(retry_after)
        except (TypeError, ValueError):
            return None

    def _to_error(self, status: int, raw: bytes, retry_after: Optional[str], url: str):
        try:
            body: Any = json.loads(raw.decode("utf-8")) if raw else None
        except ValueError:
            body = raw.decode("utf-8", "replace")

        message = body.get("message") if isinstance(body, dict) else None
        message = message or f"Cumulus API error {status} for {url}"

        if status == 422:
            errors = body.get("errors", {}) if isinstance(body, dict) else {}
            return CumulusValidationError(message, status, body, errors)
        if status == 429:
            return CumulusRateLimitError(message, status, body, self._retry_after_seconds(retry_after))
        return CumulusAPIError(message, status, body)
