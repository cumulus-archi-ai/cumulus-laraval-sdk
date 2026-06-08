@extends('cloudplanner::admin.layout')

@section('title', 'Rate catalog · Cumulus Admin')

@section('content')
    <div class="card">
        <h1>Rate catalog</h1>
        <p class="sub">
            Every price and multiplier the planner and API use. Changes save as
            overrides on top of the built-in defaults and go live immediately;
            visitors can still adjust rates for their own session on the planner.
            @if ($overrideCount > 0)
                <span class="pill">{{ $overrideCount }} overridden</span>
            @endif
        </p>

        <form action="{{ route('cloud-planner.admin.rates.update') }}" method="POST">
            @csrf

            @foreach ($sections as $section)
                <details class="section" @if ($loop->first) open @endif>
                    <summary>{{ $section['title'] }} <span class="count">{{ count($section['items']) }}</span></summary>
                    <div class="grid">
                        @foreach ($section['items'] as $item)
                            @php($fid = 'f-' . $item['token'])
                            <div class="rate-field @if ($item['overridden']) is-over @endif">
                                <label for="{{ $fid }}">
                                    {{ $item['label'] }}
                                    @if ($item['overridden'])<span class="dot" title="overridden"></span>@endif
                                </label>
                                <input type="number" step="any" min="0"
                                       id="{{ $fid }}"
                                       name="o[{{ $item['token'] }}]"
                                       value="{{ old('o.' . $item['token'], $item['value']) }}">
                                <span class="def">default {{ $item['default'] ?? '—' }}</span>
                            </div>
                        @endforeach
                    </div>
                </details>
            @endforeach

            <div class="toolbar">
                <button type="submit">Save all rates</button>
                <span class="muted">Saving clears the catalog cache so the planner reflects new prices.</span>
            </div>
        </form>
    </div>

    <form action="{{ route('cloud-planner.admin.rates.reset') }}" method="POST" style="margin-top:16px;"
          onsubmit="return confirm('Reset every rate to its built-in default? This removes all overrides.');">
        @csrf
        <button type="submit" class="secondary">Reset all to defaults</button>
    </form>

    <style>
        details.section { border:1px solid var(--line); border-radius:10px; margin-bottom:12px; background:#fdfcfa; }
        details.section > summary { cursor:pointer; padding:12px 16px; font-weight:600; font-size:14px; list-style:none; display:flex; align-items:center; gap:10px; }
        details.section > summary::-webkit-details-marker { display:none; }
        details.section > summary::before { content:'\25B8'; color:var(--acc); }
        details.section[open] > summary::before { content:'\25BE'; }
        details.section .count { margin-left:auto; font-weight:400; color:var(--mut); font-size:12px; background:#f0e6d6; border-radius:999px; padding:1px 9px; }
        details.section .grid { padding:6px 16px 16px; }
        .rate-field label { display:flex; align-items:center; gap:6px; }
        .rate-field .def { display:block; margin-top:3px; font-size:11px; color:var(--mut); }
        .rate-field .dot { width:7px; height:7px; border-radius:50%; background:var(--acc); display:inline-block; }
        .rate-field.is-over input { border-color:var(--acc); }
    </style>
@endsection
