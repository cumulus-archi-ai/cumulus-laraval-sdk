<?php

use Illuminate\Support\Facades\Route;
use Modules\CloudPlanner\Http\Controllers\Admin\AuthController;
use Modules\CloudPlanner\Http\Controllers\Admin\RateController;
use Modules\CloudPlanner\Http\Controllers\DocsController;
use Modules\CloudPlanner\Http\Controllers\PlannerController;

/*
|--------------------------------------------------------------------------
| CloudPlanner Web Routes
|--------------------------------------------------------------------------
| Public: the planner UI and its static assets.
| Admin:  session-authenticated rate controls under /cloud-planner/admin.
*/

Route::prefix('cloud-planner')->name('cloud-planner.')->group(function () {
    // --- public planner ---
    Route::get('/', [PlannerController::class, 'index'])->name('index');
    Route::get('planner.css', [PlannerController::class, 'css'])->name('css');
    Route::get('planner.js', [PlannerController::class, 'js'])->name('js');

    // --- API docs (Swagger UI + OpenAPI spec) — admin only ---
    Route::middleware('cloudplanner.admin')->group(function () {
        Route::get('api/docs', [DocsController::class, 'ui'])->name('api.docs');
        Route::get('api/openapi.yaml', [DocsController::class, 'spec'])->name('api.spec');
    });

    // --- admin ---
    Route::prefix('admin')->name('admin.')->group(function () {
        Route::get('login', [AuthController::class, 'showLogin'])->name('login');
        Route::post('login', [AuthController::class, 'login'])->name('login.attempt');
        Route::post('logout', [AuthController::class, 'logout'])->name('logout');

        Route::middleware('cloudplanner.admin')->group(function () {
            Route::get('/', [RateController::class, 'index'])->name('rates.index');
            Route::get('rates', [RateController::class, 'index'])->name('rates.index.alias');
            Route::post('rates', [RateController::class, 'update'])->name('rates.update');
            Route::post('rates/reset', [RateController::class, 'reset'])->name('rates.reset');
        });
    });
});
