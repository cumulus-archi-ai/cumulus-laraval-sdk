<?php

namespace Modules\CloudPlanner\Domain\Data;

/**
 * Structured output of one model() evaluation: the per-category production
 * costs, the derived meta (capacity, breakdown line items), and — once the
 * commercial layer has run — the gross/net monthly figures.
 */
final class CostResult
{
    public function __construct(
        /** @var array<string,float> category key => monthly cost */
        public readonly array $prod,
        /** @var array<string,mixed> capacity + itemised lines + AI breakdown */
        public readonly array $meta,
        public readonly float $base = 0.0,
        public readonly float $envExtra = 0.0,
        public readonly float $gross = 0.0,
        /** @var array<string,float> commercial adjustments */
        public readonly array $commercial = [],
        public readonly float $net = 0.0,
    ) {}

    public function with(array $overrides): self
    {
        return new self(
            prod: $overrides['prod'] ?? $this->prod,
            meta: $overrides['meta'] ?? $this->meta,
            base: $overrides['base'] ?? $this->base,
            envExtra: $overrides['envExtra'] ?? $this->envExtra,
            gross: $overrides['gross'] ?? $this->gross,
            commercial: $overrides['commercial'] ?? $this->commercial,
            net: $overrides['net'] ?? $this->net,
        );
    }

    public function toArray(): array
    {
        return [
            'prod' => $this->prod,
            'base' => $this->base,
            'env_extra' => $this->envExtra,
            'gross' => $this->gross,
            'commercial' => $this->commercial,
            'net' => $this->net,
            'meta' => $this->meta,
        ];
    }
}
