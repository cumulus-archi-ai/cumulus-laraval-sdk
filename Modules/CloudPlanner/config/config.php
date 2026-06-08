<?php

return [
    'name' => 'CloudPlanner',

    // Currency the API normalises its money output to. The UI may still
    // display any FX currency; this only controls server-side rounding base.
    'base_currency' => env('CLOUD_PLANNER_BASE_CURRENCY', 'USD'),

    // Default planning horizon (months) used by the projection service when
    // the request does not specify one.
    'default_horizon_months' => 12,
];
