<?php

namespace Modules\CloudPlanner\Tests\Unit;

use Modules\CloudPlanner\Domain\Data\PlannerInput;
use Modules\CloudPlanner\Services\EstimateService;
use Tests\TestCase;

/**
 * Exercises the ported cost engine through the EstimateService. Rather than
 * pinning brittle magic numbers, these assert the structural contract and the
 * directional invariants the original engine guaranteed (more work => more
 * cost; aggressive scenario => not cheaper than base).
 */
class CostModelServiceTest extends TestCase
{
    /** A modest but complete workload the engine can price end to end. */
    private function payload(array $overrides = []): array
    {
        $base = [
            'fields' => [
                'registered' => 1_000_000,
                'mau' => 400_000,
                'dau' => 120_000,
                'concurrent' => 5_000,
                'rpm' => 30,
                'util' => 60,
                'readpct' => 80,
                'peakfactor' => 3,
                'sessionlen' => 12,
                'sessions' => 4,
                'region' => 'use1',
                'egress' => 2_000,
                'objstore' => 5_000,
                'cache' => 64,
            ],
            'components' => [
                ['name' => 'API', 'type' => 'api', 'share' => 100, 'proc' => 40, 'ram' => 4, 'stack' => 'node', 'arch' => 'x86'],
            ],
            'databases' => [
                ['name' => 'Primary', 'engine' => 'postgresql', 'mode' => 'managed', 'size' => 500, 'tier' => 'ssd', 'ha' => true],
            ],
            'flags' => [],
            'ai' => [],
            'compliance' => [],
            'environments' => [],
            'scenario' => 1.0,
            'autoConc' => true,
        ];

        // shallow-merge the fields sub-array when overriding
        if (isset($overrides['fields'])) {
            $base['fields'] = array_merge($base['fields'], $overrides['fields']);
            unset($overrides['fields']);
        }

        return array_merge($base, $overrides);
    }

    public function test_estimate_returns_the_expected_structure(): void
    {
        $svc = app(EstimateService::class);
        $out = $svc->estimate(PlannerInput::fromArray($this->payload()), 12);

        foreach ([
            'currency', 'monthly_net', 'annual_net', 'gross_monthly',
            'scenario', 'scenario_label', 'per_unit', 'categories',
            'breakdown', 'line_items', 'commercial', 'capacity',
            'components', 'databases', 'ai_breakdown', 'projection',
        ] as $key) {
            $this->assertArrayHasKey($key, $out, "estimate() missing key: {$key}");
        }

        $this->assertGreaterThan(0, $out['monthly_net']);
        $this->assertEqualsWithDelta($out['monthly_net'] * 12, $out['annual_net'], 0.01);
        $this->assertSame(12, $out['projection']['months']);
        $this->assertCount(12, $out['projection']['monthly']);
        $this->assertCount(12, $out['projection']['cumulative']);
        $this->assertSame('Base', $out['scenario_label']);
    }

    public function test_heavier_compute_costs_more(): void
    {
        $svc = app(EstimateService::class);

        $light = $svc->estimate(PlannerInput::fromArray($this->payload([
            'components' => [['type' => 'api', 'share' => 100, 'proc' => 20, 'ram' => 2]],
        ])), 1);

        $heavy = $svc->estimate(PlannerInput::fromArray($this->payload([
            'components' => [['type' => 'api', 'share' => 100, 'proc' => 200, 'ram' => 16]],
        ])), 1);

        $this->assertGreaterThan(
            $light['categories']['compute'] ?? 0,
            $heavy['categories']['compute'] ?? 0,
            'A heavier compute component should raise the compute category cost.'
        );
    }

    public function test_aggressive_scenario_is_not_cheaper_than_base(): void
    {
        $svc = app(EstimateService::class);

        $base = $svc->estimate(PlannerInput::fromArray($this->payload(['scenario' => 1.0])), 1);
        $aggressive = $svc->estimate(PlannerInput::fromArray($this->payload(['scenario' => 1.5])), 1);

        $this->assertGreaterThanOrEqual($base['monthly_net'], $aggressive['monthly_net']);
        $this->assertSame('Aggressive', $aggressive['scenario_label']);
    }
}
