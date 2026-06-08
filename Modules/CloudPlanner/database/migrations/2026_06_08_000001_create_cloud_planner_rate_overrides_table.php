<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('cloud_planner_rate_overrides', function (Blueprint $table) {
            $table->id();
            // Dotted path into the rate catalog, e.g. "rate.vcpu".
            $table->string('path')->unique();
            // Stored as string to preserve exact numeric input; cast on read.
            $table->string('value');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('cloud_planner_rate_overrides');
    }
};
