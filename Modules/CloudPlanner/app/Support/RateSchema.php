<?php

namespace Modules\CloudPlanner\Support;

/**
 * Describes which parts of the rate catalog are admin-editable and how to
 * present them. The catalog is heterogeneous (flat number maps, a list of
 * model objects, region objects, support [rate, min] pairs…), so rather than
 * hand-listing ~150 fields this walks the catalog and treats every *numeric
 * leaf* in a curated set of groups as editable — names, symbols, colours and
 * other strings are skipped automatically.
 *
 * Paths are addressed by "/"-separated segments (no catalog key contains "/"),
 * which — unlike Laravel's dot paths — safely handles keys that themselves
 * contain dots, e.g. the SLA targets "99.9" / "99.99". The same path string is
 * what RateOverrideRepository stores, so editing, saving and merging share one
 * address space. For HTML form names the path is base64url-encoded into a
 * dot-free token so request validation behaves.
 */
class RateSchema
{
    /**
     * Curated, ordered groups with display titles. Groups not listed here
     * (gpu_name, app_name, stack_name, categories, region_eu) are label-only
     * and intentionally not editable.
     *
     * @var array<string, string>
     */
    private const GROUPS = [
        'rate' => 'Unit prices (USD / month unless noted)',
        'models' => 'LLM token prices (USD per 1M tokens)',
        'regions' => 'Region price indices (relative to US-East = 1.00)',
        'gpu_rate' => 'GPU on-demand ($/hr)',
        'gpu_mem' => 'GPU memory (GB VRAM)',
        'plan_rate' => 'Commitment plan rates (fraction of on-demand)',
        'upfront' => 'Upfront payment factors',
        'spot_rate' => 'Spot discount (fraction of on-demand)',
        'support' => 'Support plans [rate on spend, monthly minimum]',
        'db_catalog' => 'Datastore group cost multipliers',
        'db_mode' => 'Database operating-model premium',
        'cache_engine' => 'Cache engine multipliers',
        'storage_tier' => 'Storage tier multipliers',
        'dr_strategy' => 'DR standby fraction of prod compute',
        'backup_freq' => 'Backup frequency multipliers',
        'compliance' => 'Compliance framework cost (amortised monthly)',
        'sla' => 'SLA target multipliers',
        'app_default' => 'Application archetype defaults',
        'stack' => 'Runtime efficiency factors',
        'fx' => 'FX rates (vs USD)',
    ];

    /** Friendly labels for known leaf sub-fields. */
    private const SUBLABELS = [
        'in' => 'input / 1M',
        'out' => 'output / 1M',
        'cost' => 'monthly cost',
        'm' => 'multiplier',
        'comp' => 'compute multiplier',
        'lb' => 'load-balancer multiplier',
        'rate' => 'rate',
        'proc' => 'CPU-ms / req',
        'ram' => 'GB RAM',
        '0' => 'rate on spend',
        '1' => 'monthly minimum',
    ];

    /**
     * Every editable "/"-path in the catalog, in curated group order.
     *
     * @param  array<string, mixed>  $catalog
     * @return string[]
     */
    public static function editablePaths(array $catalog): array
    {
        $paths = [];
        foreach (array_keys(self::GROUPS) as $group) {
            if (! array_key_exists($group, $catalog)) {
                continue;
            }
            self::collect([$group], $catalog[$group], $paths);
        }

        return $paths;
    }

    /**
     * Build the UI model: one section per group, each with labelled rows that
     * carry the current effective value, the config default and an override flag.
     *
     * @param  array<string, mixed>  $catalog  config defaults
     * @param  array<string, mixed>  $effective  merged (config + overrides)
     * @return array<int, array{group:string, title:string, items:array}>
     */
    public static function build(array $catalog, array $effective): array
    {
        $sections = [];

        foreach (self::GROUPS as $group => $title) {
            if (! array_key_exists($group, $catalog)) {
                continue;
            }

            $paths = [];
            self::collect([$group], $catalog[$group], $paths);
            if ($paths === []) {
                continue;
            }

            $items = [];
            foreach ($paths as $path) {
                $segments = explode('/', $path);
                $default = self::get($catalog, $segments);
                $value = self::get($effective, $segments) ?? $default;
                $items[] = [
                    'path' => $path,
                    'token' => self::token($path),
                    'label' => self::label($catalog, $segments),
                    'default' => $default,
                    'value' => $value,
                    'overridden' => $default === null
                        ? $value !== null
                        : (float) $value !== (float) $default,
                ];
            }

            $sections[] = ['group' => $group, 'title' => $title, 'items' => $items];
        }

        return $sections;
    }

    /** Encode a "/"-path into a dot-free, URL-safe form token. */
    public static function token(string $path): string
    {
        return rtrim(strtr(base64_encode($path), '+/', '-_'), '=');
    }

    /** Decode a form token back into a "/"-path (null if malformed). */
    public static function decode(string $token): ?string
    {
        $decoded = base64_decode(strtr($token, '-_', '+/'), true);

        return $decoded === false ? null : $decoded;
    }

    /**
     * Read a value at a segment path. Safe for keys containing dots.
     *
     * @param  array<string, mixed>  $root
     * @param  string[]  $segments
     */
    public static function get(array $root, array $segments): mixed
    {
        $node = $root;
        foreach ($segments as $seg) {
            if (! is_array($node) || ! array_key_exists($seg, $node)) {
                return null;
            }
            $node = $node[$seg];
        }

        return $node;
    }

    /**
     * Set a value at a segment path, creating intermediate arrays as needed.
     *
     * @param  array<string, mixed>  $root
     * @param  string[]  $segments
     */
    public static function set(array &$root, array $segments, mixed $value): void
    {
        $node = &$root;
        foreach ($segments as $i => $seg) {
            if ($i === array_key_last($segments)) {
                $node[$seg] = $value;

                return;
            }
            if (! isset($node[$seg]) || ! is_array($node[$seg])) {
                $node[$seg] = [];
            }
            $node = &$node[$seg];
        }
    }

    /**
     * Recursively collect "/"-paths to numeric leaves under $prefix.
     *
     * @param  string[]  $prefix
     * @param  string[]  $out
     */
    private static function collect(array $prefix, mixed $node, array &$out): void
    {
        if (is_numeric($node)) {
            $out[] = implode('/', $prefix);

            return;
        }

        if (is_array($node)) {
            foreach ($node as $key => $child) {
                self::collect([...$prefix, (string) $key], $child, $out);
            }
        }
        // strings / null are not editable — skipped
    }

    /**
     * Human label for a leaf, using sibling name/slug/group fields.
     *
     * @param  array<string, mixed>  $catalog
     * @param  string[]  $segments
     */
    private static function label(array $catalog, array $segments): string
    {
        // group/key  (flat map / scalar)
        if (count($segments) <= 2) {
            return $segments[1] ?? $segments[0];
        }

        // group/a/b  (list item or object map entry)
        [$group, $a, $b] = [$segments[0], $segments[1], $segments[2]];
        $parent = self::get($catalog, [$group, $a]);
        $name = is_array($parent)
            ? ($parent['name'] ?? $parent['n'] ?? $parent['g'] ?? $parent['slug'] ?? $a)
            : $a;

        $sub = self::SUBLABELS[$b] ?? $b;

        return "$name · $sub";
    }
}
