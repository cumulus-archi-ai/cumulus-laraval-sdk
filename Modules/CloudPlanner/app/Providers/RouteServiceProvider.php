<?php

namespace Modules\CloudPlanner\Providers;

use Illuminate\Foundation\Support\Providers\RouteServiceProvider as ServiceProvider;
use Illuminate\Support\Facades\Route;

/**
 * Registers the module's own route files. Keeping this inside the module means
 * the host app's routes/web.php and routes/api.php stay untouched; the module
 * is responsible for its own URL surface under the /cloud-planner prefix.
 */
class RouteServiceProvider extends ServiceProvider
{
    protected string $moduleName = 'CloudPlanner';

    public function boot(): void
    {
        parent::boot();
    }

    public function map(): void
    {
        $this->mapWebRoutes();
        $this->mapApiRoutes();
    }

    protected function mapWebRoutes(): void
    {
        Route::middleware('web')
            ->group(module_path($this->moduleName, 'routes/web.php'));
    }

    protected function mapApiRoutes(): void
    {
        Route::middleware('api')
            ->prefix('')
            ->group(module_path($this->moduleName, 'routes/api.php'));
    }
}
