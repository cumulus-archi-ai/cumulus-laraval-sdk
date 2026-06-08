<?php

namespace Modules\CloudPlanner\Http\Controllers;

use App\Http\Controllers\Controller;
use Illuminate\Http\Response;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

/**
 * Serves interactive API docs: Swagger UI (assets from CDN) pointed at the
 * static OpenAPI spec shipped with the module. No build step or extra package —
 * the spec is hand-maintained YAML and the UI lets you exercise the JSON API
 * directly via "Try it out".
 */
class DocsController extends Controller
{
    public function spec(): BinaryFileResponse
    {
        $path = module_path('CloudPlanner', 'resources/openapi.yaml');

        return response()->file($path, ['Content-Type' => 'application/yaml; charset=UTF-8']);
    }

    public function ui(): Response
    {
        $specUrl = url('/cloud-planner/api/openapi.yaml');
        $cdn = 'https://cdnjs.cloudflare.com/ajax/libs/swagger-ui/5.17.14';

        $html = <<<HTML
        <!DOCTYPE html>
        <html lang="en">
        <head>
          <meta charset="UTF-8">
          <meta name="viewport" content="width=device-width, initial-scale=1">
          <title>Cumulus API — Swagger UI</title>
          <link rel="stylesheet" href="{$cdn}/swagger-ui.min.css">
          <style>body{margin:0;background:#fff} .topbar{display:none}</style>
        </head>
        <body>
          <div id="swagger-ui"></div>
          <script src="{$cdn}/swagger-ui-bundle.min.js"></script>
          <script src="{$cdn}/swagger-ui-standalone-preset.min.js"></script>
          <script>
            window.ui = SwaggerUIBundle({
              url: "{$specUrl}",
              dom_id: "#swagger-ui",
              deepLinking: true,
              presets: [SwaggerUIBundle.presets.apis, SwaggerUIStandalonePreset],
              layout: "StandaloneLayout",
              tryItOutEnabled: true
            });
          </script>
        </body>
        </html>
        HTML;

        return response($html, 200, ['Content-Type' => 'text/html; charset=UTF-8']);
    }
}
