<?php

use Illuminate\Support\Facades\Route;
use Modules\CloudPlanner\Http\Controllers\EstimateController;

/*
|--------------------------------------------------------------------------
| CloudPlanner API Routes
|--------------------------------------------------------------------------
| JSON surface for the cost engine. These are the headless entry points: the
| planner UI calls them, but so could a CLI command, a scheduled report, or
| another service. Same engine, no UI required.
|
| Rate limits: `estimate` runs the full engine plus a per-month projection
| loop, so it is the expensive endpoint and is throttled hardest. `catalog`
| is a cached static read and can be hit more freely. Tune the limits to your
| traffic; if you put these behind auth, switch the throttle key to the user.
*/

Route::prefix('cloud-planner/api')->name('cloud-planner.api.')->group(function () {
    Route::post('estimate', [EstimateController::class, 'estimate'])
        ->middleware('throttle:30,1')
        ->name('estimate');

    Route::get('catalog', [EstimateController::class, 'catalog'])
        ->middleware('throttle:120,1')
        ->name('catalog');
});
