<?php

namespace Modules\CloudPlanner\Models;

use Illuminate\Database\Eloquent\Model;

/**
 * A single admin-set override for one rate-catalog entry, keyed by a dotted
 * path into the catalog (e.g. "rate.vcpu"). Absence of a row means "use the
 * config default", which is how a reset-to-default is represented.
 *
 * @property string $path
 * @property string $value
 */
class RateOverride extends Model
{
    protected $table = 'cloud_planner_rate_overrides';

    protected $fillable = ['path', 'value'];
}
