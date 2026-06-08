<?php

namespace Modules\CloudPlanner\Tests\Feature;

use Tests\TestCase;

/**
 * Drives the HTTP surface the planner UI (and any headless caller) relies on.
 */
class EstimateApiTest extends TestCase
{
    private function payload(array $fieldOverrides = []): array
    {
        return [
            'fields' => array_merge([
                'registered' => 1_000_000,
                'mau' => 400_000,
                'dau' => 120_000,
                'concurrent' => 5_000,
                'rpm' => 30,
                'util' => 60,
                'readpct' => 80,
                'peakfactor' => 3,
                'region' => 'use1',
                'egress' => 2_000,
                'objstore' => 5_000,
            ], $fieldOverrides),
            'components' => [
                ['type' => 'api', 'share' => 100, 'proc' => 40, 'ram' => 4, 'stack' => 'node', 'arch' => 'x86'],
            ],
            'databases' => [
                ['engine' => 'postgresql', 'mode' => 'managed', 'size' => 500, 'tier' => 'ssd', 'ha' => true],
            ],
            'scenario' => 1.0,
            'horizon_months' => 6,
        ];
    }

    public function test_estimate_endpoint_returns_a_structured_payload(): void
    {
        $res = $this->postJson('/cloud-planner/api/estimate', $this->payload());

        $res->assertOk()
            ->assertJsonStructure([
                'data' => [
                    'currency',
                    'summary' => ['monthly_net', 'annual_net', 'gross_monthly', 'scenario', 'scenario_label', 'per_unit'],
                    'categories',
                    'breakdown',
                    'line_items',
                    'commercial',
                    'capacity',
                    'projection' => ['months', 'monthly', 'cumulative'],
                    'validation',
                ],
            ]);

        $this->assertGreaterThan(0, $res->json('data.summary.monthly_net'));
        $this->assertSame(6, $res->json('data.projection.months'));
        $this->assertCount(6, $res->json('data.projection.monthly'));
    }

    public function test_estimate_flags_logically_impossible_inputs(): void
    {
        // mau greater than registered is impossible — validator should object.
        $res = $this->postJson('/cloud-planner/api/estimate', $this->payload([
            'registered' => 100,
            'mau' => 500,
            'dau' => 50,
        ]));

        $res->assertOk();
        $errors = collect($res->json('data.validation'))->where('level', 'error');
        $this->assertNotEmpty($errors, 'Expected a hard-conflict validation error for mau > registered.');
    }

    public function test_catalog_endpoint_exposes_pricing_selectors(): void
    {
        $res = $this->getJson('/cloud-planner/api/catalog');

        $res->assertOk()
            ->assertJsonStructure(['currency', 'models', 'databases', 'regions', 'support_plans', 'compliance', 'categories']);

        $this->assertNotEmpty($res->json('models'));
        $this->assertNotEmpty($res->json('regions'));
    }

    public function test_oversized_component_collections_are_rejected(): void
    {
        $payload = $this->payload();
        $payload['components'] = array_fill(0, 51, ['type' => 'api', 'proc' => 40, 'ram' => 4]);

        $this->postJson('/cloud-planner/api/estimate', $payload)
            ->assertStatus(422)
            ->assertJsonValidationErrors('components');
    }
}
