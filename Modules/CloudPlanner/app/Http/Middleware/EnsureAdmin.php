<?php

namespace Modules\CloudPlanner\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Symfony\Component\HttpFoundation\Response;

/**
 * Gate for the rate-admin panel: must be logged in and flagged is_admin.
 * Unauthenticated users are sent to the admin login; authenticated non-admins
 * get a 403 (they are known, just not allowed).
 */
class EnsureAdmin
{
    public function handle(Request $request, Closure $next): Response
    {
        if (! Auth::check()) {
            return redirect()->route('cloud-planner.admin.login');
        }

        abort_unless(Auth::user()->is_admin, 403, 'Admin access required.');

        return $next($request);
    }
}
