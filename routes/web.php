<?php

use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| Application Web Routes
|--------------------------------------------------------------------------
|
| The planner itself lives inside the CloudPlanner module (see
| Modules/CloudPlanner/routes/web.php). The application root simply forwards
| visitors to the module's entry point so the modular boundary stays clean.
|
*/

Route::redirect('/', '/cloud-planner');
