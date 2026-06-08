<?php

namespace Modules\CloudPlanner\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Contracts\View\View;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Modules\CloudPlanner\Support\RateCard;
use Modules\CloudPlanner\Support\RateOverrideRepository;
use Modules\CloudPlanner\Support\RateSchema;

/**
 * The rate-admin panel. Presents every editable numeric leaf of the catalog —
 * unit prices, LLM token prices, region multipliers, GPU rates, plan/spot
 * discounts, support tiers, compliance costs, SLA/FX/app defaults — grouped
 * into sections, and persists changes as path-addressed overrides.
 *
 * Saving clears the catalog cache so changes are visible immediately on the
 * API and — via window.CUMULUS_RATES injection — on the planner page.
 */
class RateController extends Controller
{
    public function __construct(
        private readonly RateOverrideRepository $overrides,
    ) {}

    public function index(): View
    {
        $catalog = (array) config('cloudplanner-rates');
        $effective = app(RateCard::class)->all();

        $sections = RateSchema::build($catalog, $effective);

        return view('cloudplanner::admin.rates', [
            'sections' => $sections,
            'overrideCount' => collect($sections)
                ->flatMap(fn ($s) => $s['items'])
                ->where('overridden', true)
                ->count(),
        ]);
    }

    public function update(Request $request): RedirectResponse
    {
        // Form fields are o[<token>] where token is a dot-free encoding of the
        // path, so wildcard validation behaves regardless of catalog key names.
        $request->validate([
            'o' => ['array'],
            'o.*' => ['nullable', 'numeric', 'min:0'],
        ]);

        $catalog = (array) config('cloudplanner-rates');
        $allowed = array_flip(RateSchema::editablePaths($catalog));

        // token => value  →  path => value, keeping only known editable paths.
        $pathValues = [];
        foreach ($request->input('o', []) as $token => $value) {
            $path = RateSchema::decode((string) $token);
            if ($path !== null && isset($allowed[$path])) {
                $pathValues[$path] = $value;
            }
        }

        $this->overrides->save($pathValues, $catalog);

        Cache::forget('cloudplanner:catalog:v1');

        return redirect()
            ->route('cloud-planner.admin.rates.index')
            ->with('status', 'Rates saved. Changes are now live on the planner and API.');
    }

    public function reset(): RedirectResponse
    {
        $this->overrides->clear();

        Cache::forget('cloudplanner:catalog:v1');

        return redirect()
            ->route('cloud-planner.admin.rates.index')
            ->with('status', 'All rates reset to their built-in defaults.');
    }
}
