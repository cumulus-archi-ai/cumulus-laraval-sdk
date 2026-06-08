<?php

namespace Modules\CloudPlanner\Support;

/**
 * Typed, memoised accessor over config('cloudplanner-rates').
 *
 * It also derives the flattened lookup maps that the original JavaScript
 * computed at load time (DBMULT, DB_KV, ENGINE_NAME, MODEL_PRICE, ...),
 * keeping the cost model free of catalog-walking boilerplate.
 */
class RateCard
{
    /** @var array<string,mixed> */
    private array $c;

    private array $derived = [];

    public function __construct(?array $config = null)
    {
        $this->c = $config ?? config('cloudplanner-rates');
    }

    /** Raw rate, e.g. rate('vcpu'). */
    public function rate(string $key): float
    {
        return (float) ($this->c['rate'][$key] ?? 0);
    }

    /** Whole sub-array, e.g. group('plan_rate'). */
    public function group(string $key): array
    {
        return $this->c[$key] ?? [];
    }

    /** The entire merged catalog (config + admin overrides). */
    public function all(): array
    {
        return $this->c;
    }

    public function planRate(string $key): float
    {
        return (float) ($this->c['plan_rate'][$key] ?? 1.0);
    }

    public function upfront(string $key): float
    {
        return (float) ($this->c['upfront'][$key] ?? 1.0);
    }

    public function spotRate(): float
    {
        return (float) $this->c['spot_rate'];
    }

    /** @return array{0:float,1:float} [rate, minimum] */
    public function support(string $key): array
    {
        return $this->c['support'][$key] ?? [0, 0];
    }

    public function sla(string $key): array
    {
        return $this->c['sla'][$key] ?? ['comp' => 1, 'lb' => 1];
    }

    public function stack(string $key): float
    {
        return (float) ($this->c['stack'][$key] ?? 1.0);
    }

    public function dbMode(string $key): float
    {
        return (float) ($this->c['db_mode'][$key] ?? 1.4);
    }

    public function storageTier(string $key): float
    {
        return (float) ($this->c['storage_tier'][$key] ?? 1.0);
    }

    public function cacheEngine(string $key): float
    {
        return (float) ($this->c['cache_engine'][$key] ?? 1.0);
    }

    public function drStrategy(string $key): float
    {
        return (float) ($this->c['dr_strategy'][$key] ?? 0.0);
    }

    public function backupFreq(string $key): float
    {
        return (float) ($this->c['backup_freq'][$key] ?? 1.0);
    }

    public function gpuRate(string $key): float
    {
        return (float) ($this->c['gpu_rate'][$key] ?? 2.5);
    }

    public function gpuMem(string $key): float
    {
        return (float) ($this->c['gpu_mem'][$key] ?? 40);
    }

    public function region(string $key): array
    {
        return $this->c['regions'][$key] ?? ['n' => $key, 'm' => 1.0];
    }

    public function categories(): array
    {
        return $this->c['categories'];
    }

    public function fx(string $code): array
    {
        return $this->c['fx'][$code] ?? ['sym' => '$', 'rate' => 1];
    }

    // ---- derived lookup maps (computed once, mirrors the JS) ------------

    /** Engine slug => cost multiplier (DBMULT). */
    public function dbMultiplier(string $slug): float
    {
        return (float) ($this->derivedDb()['mult'][$slug] ?? 1.0);
    }

    /** Engine slug => display name (ENGINE_NAME). */
    public function engineName(string $slug): string
    {
        return $this->derivedDb()['name'][$slug] ?? $slug;
    }

    /** Is this engine a key-value / in-memory store? (DB_KV) */
    public function isKeyValueEngine(string $slug): bool
    {
        return in_array($slug, $this->derivedDb()['kv'], true);
    }

    /** Model slug => [inPrice, outPrice] (MODEL_PRICE). */
    public function modelPrice(string $slug): array
    {
        return $this->derivedModels()['price'][$slug] ?? [0, 0];
    }

    public function complianceCost(string $slug): float
    {
        return (float) ($this->derivedCompliance()['cost'][$slug] ?? 0);
    }

    public function complianceName(string $slug): string
    {
        return $this->derivedCompliance()['name'][$slug] ?? $slug;
    }

    public static function slugify(string $s): string
    {
        return trim(preg_replace('/[^a-z0-9]+/', '-', strtolower($s)), '-');
    }

    private function derivedDb(): array
    {
        return $this->derived['db'] ??= (function () {
            $mult = $name = [];
            $kv = [];
            foreach ($this->c['db_catalog'] as $grp) {
                $isKv = (bool) preg_match('/key-value|in-memory/i', $grp['g']);
                foreach ($grp['items'] as $item) {
                    $slug = self::slugify($item);
                    $mult[$slug] = $grp['m'];
                    $name[$slug] = $item;
                    if ($isKv) {
                        $kv[] = $slug;
                    }
                }
            }

            return ['mult' => $mult, 'name' => $name, 'kv' => $kv];
        })();
    }

    private function derivedModels(): array
    {
        return $this->derived['models'] ??= (function () {
            $price = $name = [];
            foreach ($this->c['models'] as $m) {
                $price[$m['slug']] = [$m['in'], $m['out']];
                $name[$m['slug']] = $m['name'];
            }

            return ['price' => $price, 'name' => $name];
        })();
    }

    private function derivedCompliance(): array
    {
        return $this->derived['compliance'] ??= (function () {
            $cost = $name = [];
            foreach ($this->c['compliance'] as $row) {
                $cost[$row['slug']] = $row['cost'];
                $name[$row['slug']] = $row['name'];
            }

            return ['cost' => $cost, 'name' => $name];
        })();
    }
}
