<?php

namespace Modules\CloudPlanner\Services;

use Modules\CloudPlanner\Domain\Data\PlannerInput;

/**
 * Server-side conflict & sanity checks. Port of the hard-conflict and key
 * sanity branches of validate(): logically impossible funnels, out-of-range
 * utilisation, etc. Returns a flat list of {level, fields, message}.
 */
class PlannerValidator
{
    /**
     * @return array<int, array{level:string, fields:string[], message:string}>
     */
    public function check(PlannerInput $in): array
    {
        $v = [];
        $n = fn ($x) => number_format((float) $x);

        $reg = $in->num('registered');
        $mau = $in->num('mau');
        $dau = $in->num('dau');
        $peak = round($in->num('concurrent'));
        $slen = $in->num('sessionlen');
        $pf = $in->num('peakfactor');
        $rp = $in->num('readpct');
        $rpm = $in->num('rpm');
        $util = $in->num('util');
        $sess = $in->num('sessions');
        $sticky = $mau ? $dau / $mau : 0;
        $maxProc = 0;
        foreach ($in->components as $c) {
            $maxProc = max($maxProc, $c->proc);
        }

        // --- hard conflicts (logically impossible) ---
        foreach ([['registered', $reg], ['mau', $mau], ['dau', $dau], ['concurrent', $peak], ['rpm', $rpm], ['egress', $in->num('egress')]] as [$id, $val]) {
            if ($val < 0) {
                $v[] = ['level' => 'error', 'fields' => [$id], 'message' => "Value can't be negative."];
            }
        }
        if ($mau > $reg) {
            $v[] = ['level' => 'error', 'fields' => ['mau', 'registered'], 'message' => "Monthly active users ({$n($mau)}) exceed registered users ({$n($reg)}) — a user must be registered to be active."];
        }
        if ($dau > $mau) {
            $v[] = ['level' => 'error', 'fields' => ['dau', 'mau'], 'message' => "Daily active ({$n($dau)}) exceeds monthly active ({$n($mau)}) — DAU is a subset of MAU."];
        } elseif ($dau > $reg) {
            $v[] = ['level' => 'error', 'fields' => ['dau', 'registered'], 'message' => 'Daily active users exceed registered users — impossible.'];
        }
        if ($peak > $dau) {
            $v[] = ['level' => 'error', 'fields' => ['concurrent', 'dau'], 'message' => "Peak concurrent ({$n($peak)}) exceeds daily active users ({$n($dau)})."];
        }
        if ($pf < 1 && $pf > 0) {
            $v[] = ['level' => 'error', 'fields' => ['peakfactor'], 'message' => 'Peak-to-average factor below 1 means peak load is lower than the average — not possible.'];
        }
        if ($rp < 0 || $rp > 100) {
            $v[] = ['level' => 'error', 'fields' => ['readpct'], 'message' => 'Read mix must be between 0 and 100%.'];
        }
        if ($slen > 1440) {
            $v[] = ['level' => 'error', 'fields' => ['sessionlen'], 'message' => "Session length above 1440 min (24h) isn't possible."];
        }
        if ($util > 100 || $util <= 0) {
            $v[] = ['level' => 'error', 'fields' => ['util'], 'message' => 'Target utilisation must be between 1 and 100%.'];
        }

        // --- sanity checks (possible, but worth a second look) ---
        if ($peak <= $dau && $dau > 0 && $peak / $dau > 0.5) {
            $v[] = ['level' => 'warning', 'fields' => ['concurrent', 'dau'], 'message' => 'Peak concurrent is '.number_format($peak / $dau * 100).'% of DAU — very concentrated.'];
        }
        if ($rpm / 60 > 3) {
            $v[] = ['level' => 'warning', 'fields' => ['rpm'], 'message' => number_format($rpm / 60, 1).' requests/sec per user is heavy for a typical app.'];
        }
        if ($sticky > 0.8) {
            $v[] = ['level' => 'warning', 'fields' => ['dau', 'mau'], 'message' => 'Stickiness (DAU/MAU) is '.number_format($sticky * 100).'% — extremely high.'];
        }
        if ($maxProc > 1000) {
            $v[] = ['level' => 'warning', 'fields' => [], 'message' => "A component uses {$n($maxProc)} ms CPU per request — very heavy."];
        }
        if ($util > 85 && $util <= 100) {
            $v[] = ['level' => 'warning', 'fields' => ['util'], 'message' => "Utilisation {$util}% leaves little headroom."];
        } elseif ($util < 30 && $util > 0) {
            $v[] = ['level' => 'warning', 'fields' => ['util'], 'message' => "Utilisation {$util}% is low — possible over-provisioning."];
        }
        if ($sess > 30) {
            $v[] = ['level' => 'warning', 'fields' => ['sessions'], 'message' => "{$sess} sessions/user/day is unusually high."];
        }
        if ($reg > 0 && $mau === 0.0) {
            $v[] = ['level' => 'warning', 'fields' => ['mau'], 'message' => 'MAU is 0 — set it for a realistic funnel.'];
        }

        return $v;
    }
}
