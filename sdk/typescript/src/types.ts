/**
 * Types for the Cumulus Cloud Cost & Architecture Planner API.
 * These mirror the OpenAPI schema served at /cloud-planner/api/openapi.yaml.
 */

export type AppArchetype = "web" | "api" | "data" | "rt" | "ai";
export type Stack = "node" | "python" | "java" | "dotnet" | "go" | "ruby" | "other";
export type CpuArch = "x86" | "arm";
export type DbMode = "managed" | "self" | "serverless";
export type StorageTier = "ssd" | "iops" | "hdd";

/** One service in the compute fleet. */
export interface Component {
  name?: string;
  type?: AppArchetype;
  /** Percent of total request traffic. */
  share?: number;
  /** CPU-ms per request. */
  proc?: number;
  /** GB RAM per vCPU. */
  ram?: number;
  stack?: Stack;
  arch?: CpuArch;
  /** Cache hit-rate percent. */
  hit?: number;
  /** Async / offloaded share percent. */
  async?: number;
  /** Average response size (KB). */
  respsize?: number;
}

/** One datastore in the data tier. */
export interface Database {
  name?: string;
  engine?: string;
  mode?: DbMode;
  /** Stored size in GB. */
  size?: number;
  tier?: StorageTier;
  iops?: number;
  ha?: boolean;
  replicas?: boolean;
  share?: number;
}

/**
 * A workload to be priced. `fields` carries the scalar inputs by id; common
 * keys include registered, mau, dau, concurrent, rpm, util, readpct, region,
 * egress, objstore, cache, growth, dbgrowth, plus the AI/DB field ids.
 */
export interface PlannerInput {
  fields?: Record<string, number>;
  components?: Component[];
  databases?: Database[];
  /** Security / feature toggles, e.g. { waf: true }. */
  flags?: Record<string, boolean>;
  /** AI capability toggles, e.g. { rag: true }. */
  ai?: Record<string, boolean>;
  /** Selected compliance framework slugs, e.g. { soc2: true }. */
  compliance?: Record<string, boolean>;
  /** Enabled non-prod environment factors, e.g. [0.4, 0.7]. */
  environments?: number[];
  /** Demand multiplier — <1 conservative, 1 base, >1 aggressive (0–10). */
  scenario?: number;
  /** Auto-derive peak concurrency from the funnel. */
  autoConc?: boolean;
  /** Projection horizon in months (1–240). */
  horizon_months?: number;
}

export interface PerUnit {
  per_dau: number;
  per_registered: number;
  per_1k_requests: number;
}

export interface Segment {
  key: string;
  name: string;
  color: string;
  val: number;
  pct: number;
}

export interface ValidationNotice {
  level: "error" | "warning";
  fields: string[];
  message: string;
}

export interface Projection {
  months: number;
  /** Net monthly cost for each month of the horizon. */
  monthly: number[];
  cumulative: number[];
}

export interface EstimateSummary {
  monthly_net: number;
  annual_net: number;
  gross_monthly: number;
  scenario: number;
  scenario_label: "Conservative" | "Base" | "Aggressive";
  per_unit: PerUnit;
}

export interface Capacity {
  rps: number;
  vcpu_provisioned: number;
  ram_gb: number;
  db_size_gb: number;
  log_gb: number;
  region: string;
  region_factor: number;
}

/** The structured estimate returned by POST /estimate (the `data` payload). */
export interface Estimate {
  currency: string;
  summary: EstimateSummary;
  /** Per-category monthly cost (compute, database, cache, …). */
  categories: Record<string, number>;
  /** Cost segments, largest first. */
  breakdown: Segment[];
  line_items: Record<string, unknown>;
  commercial: Record<string, unknown>;
  capacity: Capacity;
  components: Array<Record<string, unknown>>;
  databases: Array<Record<string, unknown>>;
  ai_breakdown: Record<string, unknown>;
  projection: Projection;
  validation: ValidationNotice[];
}

export interface Model {
  slug: string;
  name: string;
  /** USD per 1M input tokens (null for custom/manual). */
  in: number | null;
  /** USD per 1M output tokens (null for custom/manual). */
  out: number | null;
}

export interface Region {
  n: string;
  m: number;
}

/** The pricing catalog returned by GET /catalog. */
export interface Catalog {
  currency: string;
  rate: Record<string, number>;
  models: Model[];
  databases: Array<Record<string, unknown>>;
  db_modes: Record<string, number>;
  cache_engines: Record<string, number>;
  storage_tiers: Record<string, number>;
  dr_strategies: Record<string, number>;
  backup_frequencies: Record<string, number>;
  support_plans: Record<string, unknown>;
  compliance: Array<Record<string, unknown>>;
  sla: Record<string, unknown>;
  regions: Record<string, Region>;
  app_profiles: Record<string, unknown>;
  stacks: Record<string, number>;
  categories: Array<Record<string, unknown>>;
}
