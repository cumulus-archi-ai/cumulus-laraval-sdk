<?php

namespace Modules\CloudPlanner\Services;

use Modules\CloudPlanner\Domain\Data\PlannerInput;
use Modules\CloudPlanner\Support\RateCard;

/**
 * Application service that runs the full estimate pipeline for one input set,
 * returning a single structured payload (the server-side analogue of what
 * render() assembled in the browser). This is what the HTTP/API layer calls.
 */
class EstimateService
{
    public function __construct(
        private readonly CostModelService $model,
        private readonly CommercialService $commercial,
        private readonly ProjectionService $projection,
        private readonly RateCard $rc,
    ) {}

    /**
     * @return array<string,mixed>
     */
    public function estimate(PlannerInput $in, ?int $horizonMonths = null): array
    {
        $result = $this->model->model($in);
        $totals = $this->commercial->totals($result, $in);
        $gross = $totals['monthly'];
        $comm = $this->commercial->commercial($result, $in, $gross);
        $monthly = $comm['net'];

        // per-unit economics (render(): perdau / perreg / perreq)
        $dau = $result->meta['dau'] ?: 1;
        $reg = $result->meta['registered'] ?: 1;
        $reqK = ($result->meta['reqMonth'] / 1000) ?: 1;

        // breakdown segments, largest first (render(): segs)
        $segs = [];
        foreach ($this->rc->categories() as $c) {
            $val = $result->prod[$c['key']] ?? 0;
            if ($val > 0.5) {
                $segs[] = ['key' => $c['key'], 'name' => $c['name'], 'color' => $c['color'], 'val' => $val];
            }
        }
        if ($totals['extra'] > 0.5) {
            $segs[] = ['key' => 'nonprod', 'name' => 'Non-prod environments', 'color' => '#64748b', 'val' => $totals['extra']];
        }
        usort($segs, fn ($a, $b) => $b['val'] <=> $a['val']);
        $sum = array_sum(array_column($segs, 'val')) ?: 1;
        foreach ($segs as &$s) {
            $s['pct'] = $s['val'] / $sum * 100;
        }
        unset($s);

        $projection = $this->projection->project($in, $horizonMonths);

        $scenarioLabel = $in->scenario < 1 ? 'Conservative' : ($in->scenario > 1 ? 'Aggressive' : 'Base');

        return [
            'currency' => config('cloudplanner.base_currency', 'USD'),
            'monthly_net' => $monthly,
            'annual_net' => $monthly * 12,
            'gross_monthly' => $gross,
            'scenario' => $in->scenario,
            'scenario_label' => $scenarioLabel,
            'per_unit' => [
                'per_dau' => $monthly / $dau,
                'per_registered' => $monthly / $reg,
                'per_1k_requests' => $monthly / $reqK,
            ],
            'categories' => $result->prod,
            'breakdown' => $segs,
            'line_items' => $result->meta['lines'],
            'commercial' => $comm,
            'capacity' => [
                'rps' => $result->meta['rps'],
                'vcpu_provisioned' => $result->meta['prov'],
                'ram_gb' => $result->meta['ram'],
                'db_size_gb' => $result->meta['dbSize'],
                'log_gb' => $result->meta['logGB'],
                'region' => $result->meta['region'],
                'region_factor' => $result->meta['regionFactor'],
            ],
            'components' => $result->meta['components'],
            'databases' => $result->meta['databases'],
            'ai_breakdown' => $result->meta['aiBreak'],
            'projection' => $projection,
        ];
    }
}
