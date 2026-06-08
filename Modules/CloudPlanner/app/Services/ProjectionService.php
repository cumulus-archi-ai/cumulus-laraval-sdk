<?php

namespace Modules\CloudPlanner\Services;

use Modules\CloudPlanner\Domain\Data\PlannerInput;
use Modules\CloudPlanner\Support\RateCard;

/**
 * Multi-month net-cost projection. Port of renderProjection(): user base
 * compounds monthly at the growth rate, DB storage grows linearly, and each
 * month is re-costed end-to-end and run through the commercial layer.
 */
class ProjectionService
{
    public function __construct(
        private readonly CostModelService $model,
        private readonly CommercialService $commercial,
        private readonly RateCard $rc,
    ) {}

    /**
     * @return array{months:int, monthly:float[], cumulative:float[]}
     */
    public function project(PlannerInput $in, ?int $months = null): array
    {
        $months = $months ?? (int) config('cloudplanner.default_horizon_months', 12);
        $months = max(1, min(240, $months));

        $dbGrowth = $in->num('dbgrowth');     // extra DB GB / month
        $g = $in->num('growth') / 100;        // monthly user-base growth

        $pts = [];
        $cum = [];
        $cumulative = 0.0;

        for ($i = 0; $i < $months; $i++) {
            $demand = $in->scenario * (1 + $g) ** $i;
            $mm = $this->model->model($in, $dbGrowth * $i, $demand);

            $base = 0;
            foreach ($this->rc->categories() as $c) {
                $base += $mm->prod[$c['key']] ?? 0;
            }
            $infra = ($mm->prod['compute'] ?? 0) + ($mm->prod['database'] ?? 0)
                + ($mm->prod['cache'] ?? 0) + ($mm->prod['monitor'] ?? 0);
            $grossM = $base + $infra * $in->envMultiplier();

            $net = $this->commercial->commercial($mm, $in, $grossM)['net'];
            $pts[] = $net;
            $cumulative += $net;
            $cum[] = $cumulative;
        }

        return ['months' => $months, 'monthly' => $pts, 'cumulative' => $cum];
    }
}
