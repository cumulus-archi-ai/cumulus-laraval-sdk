@extends('cloudplanner::admin.layout')

@section('title', 'Admin sign in · Cumulus')

@section('content')
    <div class="card" style="max-width:380px;margin:40px auto;">
        <h1>Sign in</h1>
        <p class="sub">Admin access to the pricing controls.</p>

        <form action="{{ route('cloud-planner.admin.login') }}" method="POST">
            @csrf
            <div style="margin-bottom:14px;">
                <label for="email">Email</label>
                <input type="email" id="email" name="email" value="{{ old('email') }}" autofocus required>
            </div>
            <div style="margin-bottom:14px;">
                <label for="password">Password</label>
                <input type="password" id="password" name="password" required>
            </div>
            <label style="display:flex;align-items:center;gap:8px;margin-bottom:18px;font-size:13px;">
                <input type="checkbox" name="remember" value="1" style="width:auto;"> Remember me
            </label>
            <button type="submit" style="width:100%;">Sign in</button>
        </form>
    </div>
@endsection
