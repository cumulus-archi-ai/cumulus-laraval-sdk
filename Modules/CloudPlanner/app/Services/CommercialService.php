<?php

namespace Modules\CloudPlanner\Services;

use Modules\CloudPlanner\Domain\Data\CostResult;
use Modules\CloudPlanner\Domain\Data\PlannerInput;
use Modules\CloudPlanner\Support\RateCard;

/**
 * Turns raw production category costs into the gross monthly figure (adding
 * non-prod environment extras) and then into the net payable after commercial
 * adjustments. Port of totalsFrom() + commercial().
 */
class CommercialService
{
    public function __construct(private readonly RateCard $rc) {}

    /**
     * @return array{monthly:float, base:float, extra:float}
     */
    public function totals(CostResult $r, PlannerInput $in): array
    {
        $prod = $r->prod;
        $base = 0;
        foreach ($this->rc->categories() as $c) {
            $base += $prod[$c['key']] ?? 0;
        }
        // env extras apply to the infra subset only
        $infraSubset = ($prod['compute'] ?? 0) + ($prod['database'] ?? 0) + ($prod['cache'] ?? 0) + ($prod['monitor'] ?? 0);
        $extra = $infraSubset * $in->envMultiplier();

        return ['monthly' => $base + $extra, 'base' => $base, 'extra' => $extra];
    }

    /**
     * Commercial adjustments applied to the gross monthly.
     *
     * @return array<string,float>
     */
    public function commercial(CostResult $r, PlannerInput $in, float $gross): array
    {
        $ai = $r->prod['ai'] ?? 0;                  // third-party tokens — not discountable
        $comp = $r->meta['compliance'] ?? 0;        // external audit/tooling fees
        $cloud = max(0, $gross - $ai - $comp);

        $ent = min(0.6, max(0, $in->num('entdiscount') / 100));
        $discount = $cloud * $ent;
        $cloudNet = $cloud - $discount;

        [$sr, $smin] = $this->rc->support($in->str('support', 'none'));
        $support = $sr > 0 ? max($smin, $cloudNet * $sr) : 0;

        $credits = max(0, $in->num('credits'));
        $taxr = max(0, $in->num('taxrate') / 100);

        $thirdParty = max(0, $in->num('thirdparty'));
        $oneTime = max(0, $in->num('onetime'));
        $amortMonths = max(1, (int) ($in->num('amortize', 12) ?: 12));
        $amortOneTime = $oneTime / $amortMonths;

        $preTax = max(0, $gross - $discount + $support - $credits + $thirdParty + $amortOneTime);
        $tax = $preTax * $taxr;

        return [
            'gross' => $gross,
            'discount' => $discount,
            'support' => $support,
            'credits' => $credits,
            'tax' => $tax,
            'ent' => $ent,
            'thirdParty' => $thirdParty,
            'amortOneTime' => $amortOneTime,
            'oneTime' => $oneTime,
            'amortMonths' => (float) $amortMonths,
            'net' => $preTax + $tax,
        ];
    }
}
