<?php

namespace Modules\CloudPlanner\Domain\Data;

/**
 * A single datastore component. Mirrors one entry of `state.databases`.
 */
final class Database
{
    public function __construct(
        public readonly string $name = 'Primary database',
        public readonly string $engine = 'postgresql',
        public readonly string $mode = 'managed',     // managed | self | serverless
        public readonly float $size = 500.0,           // GB
        public readonly string $tier = 'ssd',          // ssd | iops | hdd
        public readonly float $iops = 3000.0,
        public readonly bool $ha = true,
        public readonly bool $replicas = false,
        public readonly float $share = 100.0,          // % of RPS routed here
    ) {}

    public static function fromArray(array $a): self
    {
        return new self(
            name: (string) ($a['name'] ?? 'Primary database'),
            engine: (string) ($a['engine'] ?? 'postgresql'),
            mode: (string) ($a['mode'] ?? 'managed'),
            size: (float) ($a['size'] ?? 500),
            tier: (string) ($a['tier'] ?? 'ssd'),
            iops: (float) ($a['iops'] ?? 3000),
            ha: (bool) ($a['ha'] ?? true),
            replicas: (bool) ($a['replicas'] ?? false),
            share: (float) ($a['share'] ?? 100),
        );
    }
}
