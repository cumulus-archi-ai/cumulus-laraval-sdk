<?php

namespace Modules\CloudPlanner\Domain\Data;

/**
 * A single workload component (web app, API, worker, AI service, ...).
 * Mirrors one entry of the original `state.components` array.
 */
final class Component
{
    public function __construct(
        public readonly string $name = 'service',
        public readonly string $type = 'web',
        public readonly float $share = 100.0,   // % of total RPS this component sees
        public readonly float $proc = 40.0,     // ms CPU per request
        public readonly float $ram = 4.0,        // GB RAM per vCPU
        public readonly string $stack = 'node',
        public readonly string $arch = 'x86',    // x86 | arm
        public readonly float $hit = 0.0,        // upstream cache-hit %
        public readonly float $async = 0.0,      // async amplification %
        public readonly float $respsize = 50.0,  // KB response size
    ) {}

    public static function fromArray(array $a): self
    {
        return new self(
            name: (string) ($a['name'] ?? 'service'),
            type: (string) ($a['type'] ?? 'web'),
            share: (float) ($a['share'] ?? 100),
            proc: (float) ($a['proc'] ?? 40),
            ram: (float) ($a['ram'] ?? 4),
            stack: (string) ($a['stack'] ?? 'node'),
            arch: (string) ($a['arch'] ?? 'x86'),
            hit: (float) ($a['hit'] ?? 0),
            async: (float) ($a['async'] ?? 0),
            respsize: (float) ($a['respsize'] ?? 50),
        );
    }
}
