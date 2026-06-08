"""Error hierarchy for the Cumulus SDK."""

from __future__ import annotations

from typing import Any


class CumulusError(Exception):
    """Base class for every error raised by the SDK."""


class CumulusAPIError(CumulusError):
    """A non-2xx response from the API."""

    def __init__(self, message: str, status: int, body: Any = None) -> None:
        super().__init__(message)
        self.status = status
        self.body = body


class CumulusValidationError(CumulusAPIError):
    """A 422 — the workload payload failed validation."""

    def __init__(self, message: str, status: int, body: Any, errors: dict[str, list[str]] | None = None) -> None:
        super().__init__(message, status, body)
        self.errors = errors or {}


class CumulusRateLimitError(CumulusAPIError):
    """A 429 — rate limit exceeded."""

    def __init__(self, message: str, status: int, body: Any, retry_after: float | None = None) -> None:
        super().__init__(message, status, body)
        self.retry_after = retry_after


class CumulusNetworkError(CumulusError):
    """A transport-level failure (network down, timeout)."""

    def __init__(self, message: str, cause: Exception | None = None) -> None:
        super().__init__(message)
        self.cause = cause
