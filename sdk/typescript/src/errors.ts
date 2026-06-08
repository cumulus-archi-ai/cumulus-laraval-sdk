/** Error hierarchy for the Cumulus SDK. */

/** Base class for every error thrown by the SDK. */
export class CumulusError extends Error {
  constructor(message: string) {
    super(message);
    this.name = new.target.name;
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

/** A non-2xx response from the API. */
export class CumulusApiError extends CumulusError {
  constructor(
    message: string,
    /** HTTP status code. */
    public readonly status: number,
    /** Parsed response body, if any. */
    public readonly body: unknown = undefined,
  ) {
    super(message);
  }
}

/** A 422 — the workload payload failed validation. */
export class CumulusValidationError extends CumulusApiError {
  constructor(
    message: string,
    status: number,
    body: unknown,
    /** Field-keyed validation messages, as returned by Laravel. */
    public readonly errors: Record<string, string[]> = {},
  ) {
    super(message, status, body);
  }
}

/** A 429 — rate limit exceeded. */
export class CumulusRateLimitError extends CumulusApiError {
  constructor(
    message: string,
    status: number,
    body: unknown,
    /** Seconds to wait before retrying, from the Retry-After header. */
    public readonly retryAfter?: number,
  ) {
    super(message, status, body);
  }
}

/** A transport-level failure (network down, timeout, aborted). */
export class CumulusNetworkError extends CumulusError {
  constructor(message: string, public readonly cause?: unknown) {
    super(message);
  }
}
