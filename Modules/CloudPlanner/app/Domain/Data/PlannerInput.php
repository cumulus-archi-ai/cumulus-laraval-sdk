<?php

namespace Modules\CloudPlanner\Domain\Data;

/**
 * Immutable snapshot of every input the cost model reads.
 *
 * The original calculator read scalars with num('id') and selects with
 * $('id').value straight off the DOM. To keep the PHP port a faithful,
 * line-by-line translation, this DTO exposes the same shape:
 *
 *   $in->num('vcpu')       // numeric field, 0 when absent
 *   $in->str('region')     // select value, '' when absent
 *   $in->bool flags via    $in->flag('waf') / $in->ai('rag')
 *
 * Collections (components, databases, compliance, environments) are exposed
 * as typed arrays.
 */
final class PlannerInput
{
    /**
     * @param  array<string,mixed>  $fields  scalar inputs keyed by id
     * @param  Component[]  $components
     * @param  Database[]  $databases
     * @param  array<string,bool>  $flags  security/AI feature flags
     * @param  array<string,bool>  $ai  AI capability toggles
     * @param  array<string,bool>  $compliance  selected framework slugs
     * @param  float[]  $environments  non-prod env factors that are enabled
     */
    public function __construct(
        public readonly array $fields = [],
        public readonly array $components = [],
        public readonly array $databases = [],
        public readonly array $flags = [],
        public readonly array $ai = [],
        public readonly array $compliance = [],
        public readonly array $environments = [],
        public readonly float $scenario = 1.0,
        public readonly bool $autoConc = true,
    ) {}

    /** Numeric field — analogue of the JS num('id'). */
    public function num(string $key, float $default = 0.0): float
    {
        $v = $this->fields[$key] ?? null;

        return is_numeric($v) ? (float) $v : $default;
    }

    /** Select / string field — analogue of $('id').value. */
    public function str(string $key, string $default = ''): string
    {
        $v = $this->fields[$key] ?? null;

        return ($v === null || $v === '') ? $default : (string) $v;
    }

    /** Whether a field was supplied (analogue of the $('id') existence gate). */
    public function has(string $key): bool
    {
        return array_key_exists($key, $this->fields);
    }

    public function flag(string $key): bool
    {
        return (bool) ($this->flags[$key] ?? false);
    }

    public function ai(string $key): bool
    {
        return (bool) ($this->ai[$key] ?? false);
    }

    /** Selected compliance framework slugs (truthy entries). */
    public function selectedCompliance(): array
    {
        return array_values(array_keys(array_filter($this->compliance)));
    }

    /** Sum of enabled non-prod environment factors (envMultiplier in JS). */
    public function envMultiplier(): float
    {
        return array_sum($this->environments);
    }

    /**
     * Build from a validated HTTP payload.
     *
     * @param  array<string,mixed>  $data
     */
    public static function fromArray(array $data): self
    {
        $components = array_map(
            fn ($c) => Component::fromArray((array) $c),
            $data['components'] ?? []
        );
        $databases = array_map(
            fn ($d) => Database::fromArray((array) $d),
            $data['databases'] ?? []
        );

        // environments: accept either a list of factors or {dev:0.4, staging:0.7}
        $environments = [];
        foreach (($data['environments'] ?? []) as $k => $v) {
            if (is_array($v)) {
                if (! empty($v['on'])) {
                    $environments[] = (float) ($v['factor'] ?? 0);
                }
            } elseif (is_numeric($v)) {
                $environments[] = (float) $v;
            }
        }

        return new self(
            fields: $data['fields'] ?? [],
            components: $components,
            databases: $databases,
            flags: $data['flags'] ?? [],
            ai: $data['ai'] ?? [],
            compliance: $data['compliance'] ?? [],
            environments: $environments,
            scenario: (float) ($data['scenario'] ?? 1.0),
            autoConc: (bool) ($data['autoConc'] ?? true),
        );
    }
}
