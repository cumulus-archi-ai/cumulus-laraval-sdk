<?php

namespace Modules\CloudPlanner\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * Thin pass-through resource. The EstimateService already returns a clean,
 * serialisable array; this wraps it under a stable top-level shape and rounds
 * money to whole base-currency units.
 *
 * @property array $resource
 */
class EstimateResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $d = $this->resource;

        return [
            'currency' => $d['currency'],
            'summary' => [
                'monthly_net' => round($d['monthly_net']),
                'annual_net' => round($d['annual_net']),
                'gross_monthly' => round($d['gross_monthly']),
                'scenario' => $d['scenario'],
                'scenario_label' => $d['scenario_label'],
                'per_unit' => $d['per_unit'],
            ],
            'categories' => $d['categories'],
            'breakdown' => $d['breakdown'],
            'line_items' => $d['line_items'],
            'commercial' => $d['commercial'],
            'capacity' => $d['capacity'],
            'components' => $d['components'],
            'databases' => $d['databases'],
            'ai_breakdown' => $d['ai_breakdown'],
            'projection' => $d['projection'],
            'validation' => $d['validation'] ?? [],
        ];
    }
}
