<?php

namespace Modules\CloudPlanner\Providers;

use Illuminate\Support\ServiceProvider;
use Modules\CloudPlanner\Http\Middleware\EnsureAdmin;
use Modules\CloudPlanner\Services\CommercialService;
use Modules\CloudPlanner\Services\CostModelService;
use Modules\CloudPlanner\Services\EstimateService;
use Modules\CloudPlanner\Services\PlannerValidator;
use Modules\CloudPlanner\Services\ProjectionService;
use Modules\CloudPlanner\Support\RateCard;
use Modules\CloudPlanner\Support\RateOverrideRepository;

/**
 * Composition root for the CloudPlanner module.
 *
 * This wires up everything the module owns without the host application
 * needing to know any of its internals: the pricing catalog config, the
 * RateCard, the cost-engine services, routes, and views. Drop the module
 * folder in (and flip it on in modules_statuses.json) and the whole cost
 * engine plus its HTTP surface becomes available — that is the point of the
 * modular-monolith layout.
 */
class CloudPlannerServiceProvider extends ServiceProvider
{
    protected string $moduleName = 'CloudPlanner';

    protected string $moduleNameLower = 'cloudplanner';

    public function register(): void
    {
        // Pricing catalog + module settings, namespaced so they never collide
        // with the host app's config keys.
        $this->mergeConfigFrom(
            module_path($this->moduleName, 'config/rates.php'),
            'cloudplanner-rates'
        );
        $this->mergeConfigFrom(
            module_path($this->moduleName, 'config/config.php'),
            'cloudplanner'
        );

        // The RateCard is effectively immutable for a request lifecycle, so a
        // singleton built from the merged catalog is the right scope. The merge
        // layers admin-set overrides (DB) on top of the config defaults, so the
        // engine, the API catalog and the planner page all read one truth.
        $this->app->singleton(RateCard::class, function ($app) {
            $base = config('cloudplanner-rates');
            $merged = $app->make(RateOverrideRepository::class)->applyTo($base);

            return new RateCard($merged);
        });

        // Stateless domain services — also singletons since they hold no
        // per-request state beyond their injected collaborators.
        $this->app->singleton(RateOverrideRepository::class);
        $this->app->singleton(CostModelService::class);
        $this->app->singleton(CommercialService::class);
        $this->app->singleton(ProjectionService::class);
        $this->app->singleton(PlannerValidator::class);
        $this->app->singleton(EstimateService::class);

        $this->app->register(RouteServiceProvider::class);
    }

    public function boot(): void
    {
        $this->registerConfigPublishing();
        $this->registerViews();
        $this->registerMigrations();

        // Route-usable alias for the admin gate.
        $this->app['router']->aliasMiddleware('cloudplanner.admin', EnsureAdmin::class);
    }

    protected function registerConfigPublishing(): void
    {
        $this->publishes([
            module_path($this->moduleName, 'config/rates.php') => config_path('cloudplanner-rates.php'),
            module_path($this->moduleName, 'config/config.php') => config_path('cloudplanner.php'),
        ], 'cloudplanner-config');
    }

    protected function registerViews(): void
    {
        $viewPath = module_path($this->moduleName, 'resources/views');

        $this->loadViewsFrom($viewPath, $this->moduleNameLower);

        $this->publishes([
            $viewPath => resource_path('views/modules/'.$this->moduleNameLower),
        ], 'cloudplanner-views');
    }

    protected function registerMigrations(): void
    {
        $this->loadMigrationsFrom(module_path($this->moduleName, 'database/migrations'));
    }

    /**
     * @return array<int, class-string>
     */
    public function provides(): array
    {
        return [
            RateCard::class,
            CostModelService::class,
            CommercialService::class,
            ProjectionService::class,
            PlannerValidator::class,
            EstimateService::class,
        ];
    }
}
