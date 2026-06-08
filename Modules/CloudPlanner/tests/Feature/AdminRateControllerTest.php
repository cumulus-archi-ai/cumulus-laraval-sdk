<?php

namespace Modules\CloudPlanner\Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Cache;
use Modules\CloudPlanner\Support\RateSchema;
use Tests\TestCase;

/**
 * Exercises the admin rate panel end to end across multiple catalog groups:
 * the gate keeps non-admins out, and saved overrides for a unit price, an LLM
 * token price and a region multiplier all persist and reflect on the public
 * API catalog and the injected planner page.
 */
class AdminRateControllerTest extends TestCase
{
    use RefreshDatabase;

    private function admin(): User
    {
        return User::create([
            'name' => 'Admin',
            'email' => 'admin@test.dev',
            'password' => bcrypt('secret-pass'),
            'is_admin' => true,
        ]);
    }

    /** token => value, mirroring the o[<token>] form fields. */
    private function form(array $pathValues): array
    {
        $o = [];
        foreach ($pathValues as $path => $value) {
            $o[RateSchema::token($path)] = $value;
        }

        return ['o' => $o];
    }

    public function test_guests_are_redirected_to_login(): void
    {
        $this->get('/cloud-planner/admin')
            ->assertRedirect(route('cloud-planner.admin.login'));
    }

    public function test_non_admins_are_forbidden(): void
    {
        $user = User::create([
            'name' => 'Plain',
            'email' => 'plain@test.dev',
            'password' => bcrypt('secret-pass'),
            'is_admin' => false,
        ]);

        $this->actingAs($user)->get('/cloud-planner/admin')->assertForbidden();
    }

    public function test_admin_can_view_the_rate_panel(): void
    {
        $this->actingAs($this->admin())
            ->get('/cloud-planner/admin')
            ->assertOk()
            ->assertSee('Rate catalog');
    }

    public function test_unit_price_override_reflects_on_catalog_and_page(): void
    {
        Cache::flush();

        $this->actingAs($this->admin())
            ->post('/cloud-planner/admin/rates', $this->form(['rate/vcpu' => 26.5]))
            ->assertRedirect(route('cloud-planner.admin.rates.index'));

        $this->assertDatabaseHas('cloud_planner_rate_overrides', [
            'path' => 'rate/vcpu',
            'value' => '26.5',
        ]);

        $this->getJson('/cloud-planner/api/catalog')
            ->assertOk()
            ->assertJsonPath('rate.vcpu', 26.5);

        $body = $this->get('/cloud-planner')->getContent();
        $this->assertStringContainsString('window.CUMULUS_RATES', $body);
        $this->assertStringContainsString('"vcpu":26.5', $body);
    }

    public function test_model_token_price_override_reflects(): void
    {
        $this->actingAs($this->admin())
            ->post('/cloud-planner/admin/rates', $this->form(['models/0/in' => 0.25]));

        $this->getJson('/cloud-planner/api/catalog')
            ->assertOk()
            ->assertJsonPath('models.0.in', 0.25);
    }

    public function test_region_multiplier_override_reflects(): void
    {
        $this->actingAs($this->admin())
            ->post('/cloud-planner/admin/rates', $this->form(['regions/use1/m' => 1.07]));

        $this->getJson('/cloud-planner/api/catalog')
            ->assertOk()
            ->assertJsonPath('regions.use1.m', 1.07);
    }

    public function test_setting_a_rate_back_to_default_removes_the_override(): void
    {
        $default = (float) config('cloudplanner-rates.rate.vcpu');
        $admin = $this->admin();

        $this->actingAs($admin)->post('/cloud-planner/admin/rates', $this->form(['rate/vcpu' => $default + 5]));
        $this->assertDatabaseCount('cloud_planner_rate_overrides', 1);

        $this->actingAs($admin)->post('/cloud-planner/admin/rates', $this->form(['rate/vcpu' => $default]));
        $this->assertDatabaseCount('cloud_planner_rate_overrides', 0);
    }

    public function test_reset_clears_all_overrides(): void
    {
        $admin = $this->admin();
        $this->actingAs($admin)->post('/cloud-planner/admin/rates', $this->form([
            'rate/vcpu' => 99,
            'regions/use1/m' => 1.5,
        ]));
        $this->assertDatabaseCount('cloud_planner_rate_overrides', 2);

        $this->actingAs($admin)->post('/cloud-planner/admin/rates/reset')
            ->assertRedirect(route('cloud-planner.admin.rates.index'));
        $this->assertDatabaseCount('cloud_planner_rate_overrides', 0);
    }
}
