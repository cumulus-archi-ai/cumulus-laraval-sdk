<?php

namespace Modules\CloudPlanner\Http\Controllers;

use App\Http\Controllers\Controller;
use Illuminate\Http\Response;
use Modules\CloudPlanner\Support\RateCard;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

/**
 * Serves the interactive planner UI and its static assets.
 *
 * The planner is the original Cumulus single-page app, split into a markup
 * shell (planner.html), styles (planner.css) and the cost engine (planner.js).
 * The CSS/JS are served verbatim as raw files — the JS embeds `<?xml ...?>`
 * literals (its XLSX export) that a PHP layer would mis-parse as short tags.
 *
 * The HTML shell is served with the *current* unit-price rates injected as
 * window.CUMULUS_RATES. The page hydrates its in-memory RATE table from that,
 * so admin-edited prices are reflected immediately; visitors can still adjust
 * rates for their own session on top.
 */
class PlannerController extends Controller
{
    private const VIEW_DIR = 'resources/views';

    public function index(): Response
    {
        $path = module_path('CloudPlanner', self::VIEW_DIR.'/planner.html');
        $html = (string) file_get_contents($path);

        $rates = app(RateCard::class)->all();
        $inject = '<script>window.CUMULUS_RATES = '
            .json_encode($rates, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE)
            .';</script>'."\n";

        // Place the rates immediately before the engine loads so they are
        // available when planner.js evaluates.
        $needle = '<script src="/cloud-planner/planner.js"></script>';
        $html = str_replace($needle, $inject.$needle, $html);

        return response($html, 200, ['Content-Type' => 'text/html; charset=UTF-8']);
    }

    public function css(): BinaryFileResponse
    {
        return $this->serveAsset('planner.css', 'text/css; charset=UTF-8');
    }

    public function js(): BinaryFileResponse
    {
        return $this->serveAsset('planner.js', 'application/javascript; charset=UTF-8');
    }

    private function serveAsset(string $file, string $contentType): BinaryFileResponse
    {
        $path = module_path('CloudPlanner', self::VIEW_DIR.'/'.$file);

        $response = response()->file($path, ['Content-Type' => $contentType]);
        $response->setMaxAge(86400);
        $response->setPublic();

        return $response;
    }
}
