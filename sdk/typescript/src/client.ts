import {
  CumulusApiError,
  CumulusNetworkError,
  CumulusRateLimitError,
  CumulusValidationError,
} from "./errors";
import type { Catalog, Estimate, PlannerInput } from "./types";

/** A fetch-compatible function (the global `fetch`, or one you inject). */
export type FetchLike = (
  input: string,
  init?: RequestInit,
) => Promise<Response>;

export interface CumulusClientOptions {
  /** Site origin, e.g. "https://cumulus.example.com" or "http://localhost:8000". */
  baseUrl: string;
  /** API path prefix. Defaults to "/cloud-planner/api". */
  basePath?: string;
  /** Custom fetch (needed on Node < 18 or for instrumentation). Defaults to global fetch. */
  fetch?: FetchLike;
  /** Extra headers sent on every request (e.g. an Authorization bearer). */
  headers?: Record<string, string>;
  /** Per-request timeout in ms. Defaults to 30000. */
  timeoutMs?: number;
  /** Automatic retries on 429 / 5xx with exponential backoff. Defaults to 0. */
  retries?: number;
}

export interface RequestOptions {
  /** Abort the request from your own controller. */
  signal?: AbortSignal;
}

export interface EstimateOptions extends RequestOptions {
  /** Convenience override for `horizon_months` (also settable on the input). */
  horizonMonths?: number;
}

/**
 * Client for the Cumulus Cloud Cost & Architecture Planner API.
 *
 * ```ts
 * const cumulus = new CumulusClient({ baseUrl: "https://cumulus.example.com" });
 * const estimate = await cumulus.estimate({
 *   fields: { registered: 1_000_000, mau: 400_000, dau: 120_000, region: "use1" },
 *   components: [{ type: "api", proc: 40, ram: 4 }],
 *   databases: [{ engine: "postgresql", size: 500 }],
 *   horizon_months: 12,
 * });
 * console.log(estimate.summary.monthly_net);
 * ```
 */
export class CumulusClient {
  private readonly baseUrl: string;
  private readonly basePath: string;
  private readonly fetchImpl: FetchLike;
  private readonly headers: Record<string, string>;
  private readonly timeoutMs: number;
  private readonly retries: number;

  constructor(options: CumulusClientOptions) {
    if (!options?.baseUrl) {
      throw new Error("CumulusClient: `baseUrl` is required.");
    }
    const f = options.fetch ?? (globalThis as { fetch?: FetchLike }).fetch;
    if (!f) {
      throw new Error(
        "CumulusClient: no fetch available. Pass `fetch` in options (e.g. node-fetch) on older runtimes.",
      );
    }

    this.baseUrl = options.baseUrl.replace(/\/+$/, "");
    this.basePath = (options.basePath ?? "/cloud-planner/api").replace(/\/+$/, "");
    this.fetchImpl = f;
    this.headers = options.headers ?? {};
    this.timeoutMs = options.timeoutMs ?? 30_000;
    this.retries = Math.max(0, options.retries ?? 0);
  }

  /** Price a workload. Returns the structured estimate (the `data` payload). */
  async estimate(input: PlannerInput, options: EstimateOptions = {}): Promise<Estimate> {
    const body: PlannerInput = { ...input };
    if (options.horizonMonths !== undefined) {
      body.horizon_months = options.horizonMonths;
    }

    const json = await this.request<{ data: Estimate }>("POST", "/estimate", {
      body,
      signal: options.signal,
    });
    return json.data;
  }

  /** Fetch the pricing catalog used to build selectors. */
  async catalog(options: RequestOptions = {}): Promise<Catalog> {
    return this.request<Catalog>("GET", "/catalog", { signal: options.signal });
  }

  private async request<T>(
    method: "GET" | "POST",
    path: string,
    opts: { body?: unknown; signal?: AbortSignal },
  ): Promise<T> {
    const url = `${this.baseUrl}${this.basePath}${path}`;
    let attempt = 0;

    // eslint-disable-next-line no-constant-condition
    while (true) {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), this.timeoutMs);

      // Forward a caller-provided signal to our controller.
      if (opts.signal) {
        if (opts.signal.aborted) controller.abort();
        else opts.signal.addEventListener("abort", () => controller.abort(), { once: true });
      }

      let response: Response;
      try {
        response = await this.fetchImpl(url, {
          method,
          headers: {
            Accept: "application/json",
            ...(opts.body !== undefined ? { "Content-Type": "application/json" } : {}),
            ...this.headers,
          },
          body: opts.body !== undefined ? JSON.stringify(opts.body) : undefined,
          signal: controller.signal,
        });
      } catch (err) {
        clearTimeout(timer);
        if (this.shouldRetry(attempt) && !opts.signal?.aborted) {
          await this.backoff(attempt++);
          continue;
        }
        throw new CumulusNetworkError(
          `Request to ${url} failed: ${(err as Error)?.message ?? err}`,
          err,
        );
      }
      clearTimeout(timer);

      if (response.ok) {
        return (await this.parseJson(response)) as T;
      }

      // Retry transient failures if configured.
      if ((response.status === 429 || response.status >= 500) && this.shouldRetry(attempt)) {
        await this.backoff(attempt++, response);
        continue;
      }

      throw await this.toError(response, url);
    }
  }

  private shouldRetry(attempt: number): boolean {
    return attempt < this.retries;
  }

  private async backoff(attempt: number, response?: Response): Promise<void> {
    const retryAfter = response ? this.retryAfterMs(response) : undefined;
    const delay = retryAfter ?? Math.min(1000 * 2 ** attempt, 8000);
    await new Promise((r) => setTimeout(r, delay));
  }

  private retryAfterMs(response: Response): number | undefined {
    const h = response.headers.get("Retry-After");
    if (!h) return undefined;
    const seconds = Number(h);
    return Number.isFinite(seconds) ? seconds * 1000 : undefined;
  }

  private async parseJson(response: Response): Promise<unknown> {
    const text = await response.text();
    if (!text) return undefined;
    try {
      return JSON.parse(text);
    } catch {
      throw new CumulusApiError("Failed to parse JSON response.", response.status, text);
    }
  }

  private async toError(response: Response, url: string): Promise<Error> {
    const body = await this.parseJson(response).catch(() => undefined);
    const message =
      (body as { message?: string })?.message ??
      `Cumulus API error ${response.status} for ${url}`;

    if (response.status === 422) {
      const errors = (body as { errors?: Record<string, string[]> })?.errors ?? {};
      return new CumulusValidationError(message, response.status, body, errors);
    }
    if (response.status === 429) {
      return new CumulusRateLimitError(
        message,
        response.status,
        body,
        this.retryAfterMs(response) ? this.retryAfterMs(response)! / 1000 : undefined,
      );
    }
    return new CumulusApiError(message, response.status, body);
  }
}
