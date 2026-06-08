<?php

namespace Modules\CloudPlanner\Tests\Feature;

use App\Models\User;
use Tests\TestCase;

class ApiDocsTest extends TestCase
{
    private function admin(): User
    {
        // Not persisted — the admin gate only inspects the authenticated
        // user's is_admin flag, so no database is required here.
        return new User(['name' => 'Admin', 'email' => 'admin@test.dev', 'is_admin' => true]);
    }

    public function test_docs_require_admin_authentication(): void
    {
        $this->get('/cloud-planner/api/docs')
            ->assertRedirect(route('cloud-planner.admin.login'));

        $this->get('/cloud-planner/api/openapi.yaml')
            ->assertRedirect(route('cloud-planner.admin.login'));
    }

    public function test_non_admins_are_forbidden(): void
    {
        $user = new User(['name' => 'Plain', 'email' => 'plain@test.dev', 'is_admin' => false]);

        $this->actingAs($user)->get('/cloud-planner/api/docs')->assertForbidden();
    }

    public function test_admin_can_view_swagger_ui(): void
    {
        $res = $this->actingAs($this->admin())->get('/cloud-planner/api/docs');

        $res->assertOk();
        $this->assertStringContainsString('text/html', $res->headers->get('Content-Type'));
        $body = $res->getContent();
        $this->assertStringContainsString('swagger-ui', $body);
        $this->assertStringContainsString('/cloud-planner/api/openapi.yaml', $body);
    }

    public function test_admin_can_fetch_the_openapi_spec(): void
    {
        $res = $this->actingAs($this->admin())->get('/cloud-planner/api/openapi.yaml');

        $res->assertOk();
        $this->assertStringContainsString('yaml', $res->headers->get('Content-Type'));
        $this->assertStringContainsString('openapi: 3.0.3', $res->streamedContent());
    }
}
