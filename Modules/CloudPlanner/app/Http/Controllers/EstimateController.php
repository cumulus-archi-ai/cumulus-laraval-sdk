<?php

namespace Modules\CloudPlanner\Http\Controllers;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Cache;
use Modules\CloudPlanner\Domain\Data\PlannerInput;
use Modules\CloudPlanner\Http\Requests\EstimateRequest;
use Modules\CloudPlanner\Http\Resources\EstimateResource;
use Modules\CloudPlanner\Services\EstimateService;
use Modules\CloudPlanner\Services\PlannerValidator;
use Modules\CloudPlanner\Support\RateCard;

/**
 * JSON API for the cost engine. This is the server-side mirror of what the
 * browser's render() used to compute inline: the same workload payload goes
 * in, the same structured estimate comes back. Having it here means the engine
 * is reusable headless (CLI, scheduled reports, other services) and unit
 * testable independent of the UI.
 */
class EstimateController extends Controller
{
    public function __construct(
        private readonly EstimateService $estimates,
        private readonly PlannerValidator $validator,
        private readonly RateCard $rc,
    ) {}

    /**
     * POST /cloud-planner/api/estimate
     *
     * Accepts the planner payload, validates the workload for internal
     * consistency (the analogue of the client-side validate()), runs the full
     * pipeline and returns the estimate with any validation notices attached.
     */
    public function estimate(EstimateRequest $request): EstimateResource
    {
        $input = PlannerInput::fromArray($request->validated());

        $horizon = $request->integer('horizon_months')
            ?: (int) config('cloudplanner.default_horizon_months', 12);

        $result = $this->estimates->estimate($input, $horizon);

        // Attach workload-consistency notices alongside the numbers, so a
        // client gets both "here is the cost" and "…but these inputs conflict"
        // in a single round trip.
        $result['validation'] = $this->validator->check($input);

        return new EstimateResource($result);
    }

    /**
     * GET /cloud-planner/api/catalog
     *
     * Exposes the pricing catalog the UI needs to build its selectors
     * (models, database engines, regions, support plans, compliance regimes).
     * Reads straight from the RateCard so the front end and the engine can
     * never drift out of sync.
     */
    public function catalog(): JsonResponse
    {
        // The catalog is a pure reflection of static pricing config, so it is
        // safe to cache. Bump the key (or clear the cache) when rates.php
        // changes; deploys that run `config:cache` should also clear this.
        $payload = Cache::remember('cloudplanner:catalog:v1', now()->addHour(), fn () => [
            'currency' => config('cloudplanner.base_currency', 'USD'),
            'rate' => $this->rc->group('rate'),
            'models' => $this->rc->group('models'),
            'databases' => $this->rc->group('db_catalog'),
            'db_modes' => $this->rc->group('db_mode'),
            'cache_engines' => $this->rc->group('cache_engine'),
            'storage_tiers' => $this->rc->group('storage_tier'),
            'dr_strategies' => $this->rc->group('dr_strategy'),
            'backup_frequencies' => $this->rc->group('backup_freq'),
            'support_plans' => $this->rc->group('support'),
            'compliance' => $this->rc->group('compliance'),
            'sla' => $this->rc->group('sla'),
            'regions' => $this->rc->group('regions'),
            'app_profiles' => $this->rc->group('app_default'),
            'stacks' => $this->rc->group('stack'),
            'categories' => $this->rc->categories(),
        ]);

        return response()->json($payload);
    }
}
