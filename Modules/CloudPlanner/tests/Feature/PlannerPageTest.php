<?php

namespace Modules\CloudPlanner\Tests\Feature;

use Tests\TestCase;

/**
 * Covers the planner UI shell and its now-separate static assets, and guards
 * the invariant that the HTML carries no `<?xml`/`<style>` that a PHP layer
 * could choke on (those live in the JS/CSS files, served raw).
 */
class PlannerPageTest extends TestCase
{
    public function test_planner_page_is_served_as_html_referencing_split_assets(): void
    {
        $res = $this->get('/cloud-planner');

        $res->assertOk();
        $this->assertStringContainsString('text/html', $res->headers->get('Content-Type'));

        $body = $res->getContent();
        $this->assertStringContainsString('/cloud-planner/planner.css', $body);
        $this->assertStringContainsString('/cloud-planner/planner.js', $body);
        // styles/scripts have been extracted out of the shell
        $this->assertStringNotContainsString('<style', $body);
        $this->assertStringNotContainsString('<?xml', $body);
    }

    public function test_stylesheet_is_served_as_css(): void
    {
        $res = $this->get('/cloud-planner/planner.css');

        $res->assertOk();
        $this->assertStringContainsString('text/css', $res->headers->get('Content-Type'));
    }

    public function test_script_is_served_as_javascript(): void
    {
        $res = $this->get('/cloud-planner/planner.js');

        $res->assertOk();
        $this->assertStringContainsString('javascript', $res->headers->get('Content-Type'));
    }
}
