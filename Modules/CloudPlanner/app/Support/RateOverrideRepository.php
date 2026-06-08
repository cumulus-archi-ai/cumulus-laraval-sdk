<?php

namespace Modules\CloudPlanner\Support;

use Illuminate\Support\Facades\Schema;
use Modules\CloudPlanner\Models\RateOverride;
use Throwable;

/**
 * Resolves the effective rate catalog by layering admin-set overrides (from the
 * database) on top of the static config defaults (config/rates.php).
 *
 * This is the single merge point that makes admin edits flow everywhere: the
 * RateCard is built from the merged array, so the cost engine, the API catalog
 * and the values injected into the planner page all see the same numbers.
 *
 * It is deliberately defensive — before the table exists (fresh checkout, mid
 * migration) it simply returns the config defaults rather than throwing.
 */
class RateOverrideRepository
{
    /**
     * Override rows as a flat dotted map: ['rate.vcpu' => 24.0, ...].
     *
     * @return array<string, float|string>
     */
    public function all(): array
    {
        if (! $this->tableReady()) {
            return [];
        }

        return RateOverride::query()
            ->pluck('value', 'path')
            ->map(fn ($v) => is_numeric($v) ? (float) $v : $v)
            ->all();
    }

    /**
     * Return $base with every override applied at its "/"-path.
     *
     * @param  array<string, mixed>  $base
     * @return array<string, mixed>
     */
    public function applyTo(array $base): array
    {
        foreach ($this->all() as $path => $value) {
            RateSchema::set($base, explode('/', $path), $value);
        }

        return $base;
    }

    /**
     * Persist a set of overrides keyed by "/"-path. A value equal to the
     * catalog default is removed (so it falls back to default), keeping the
     * table to only genuinely changed entries.
     *
     * @param  array<string, mixed>  $pathValues  e.g. ['rate/vcpu' => 26, 'regions/use1/m' => 1.05]
     * @param  array<string, mixed>  $catalog  config defaults to compare against
     */
    public function save(array $pathValues, array $catalog): void
    {
        foreach ($pathValues as $path => $value) {
            if ($value === '' || $value === null || ! is_numeric($value)) {
                continue;
            }

            $default = RateSchema::get($catalog, explode('/', $path));

            // A non-null default that matches the submitted value => no override.
            if ($default !== null && (float) $value === (float) $default) {
                RateOverride::query()->where('path', $path)->delete();

                continue;
            }

            RateOverride::query()->updateOrCreate(
                ['path' => $path],
                ['value' => (string) $value],
            );
        }
    }

    /** Remove every override (reset the whole catalog to its config defaults). */
    public function clear(): void
    {
        if ($this->tableReady()) {
            RateOverride::query()->delete();
        }
    }

    private function tableReady(): bool
    {
        try {
            return Schema::hasTable('cloud_planner_rate_overrides');
        } catch (Throwable) {
            return false;
        }
    }
}
