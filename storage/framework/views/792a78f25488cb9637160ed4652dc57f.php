<?php $__env->startSection('title', 'Rate catalog · Cumulus Admin'); ?>

<?php $__env->startSection('content'); ?>
    <div class="card">
        <h1>Rate catalog</h1>
        <p class="sub">
            Every price and multiplier the planner and API use. Changes save as
            overrides on top of the built-in defaults and go live immediately;
            visitors can still adjust rates for their own session on the planner.
            <?php if($overrideCount > 0): ?>
                <span class="pill"><?php echo e($overrideCount); ?> overridden</span>
            <?php endif; ?>
        </p>

        <form action="<?php echo e(route('cloud-planner.admin.rates.update')); ?>" method="POST">
            <?php echo csrf_field(); ?>

            <?php $__currentLoopData = $sections; $__env->addLoop($__currentLoopData); foreach($__currentLoopData as $section): $__env->incrementLoopIndices(); $loop = $__env->getLastLoop(); ?>
                <details class="section" <?php if($loop->first): ?> open <?php endif; ?>>
                    <summary><?php echo e($section['title']); ?> <span class="count"><?php echo e(count($section['items'])); ?></span></summary>
                    <div class="grid">
                        <?php $__currentLoopData = $section['items']; $__env->addLoop($__currentLoopData); foreach($__currentLoopData as $item): $__env->incrementLoopIndices(); $loop = $__env->getLastLoop(); ?>
                            <?php ($fid = 'f-' . $item['token']); ?>
                            <div class="rate-field <?php if($item['overridden']): ?> is-over <?php endif; ?>">
                                <label for="<?php echo e($fid); ?>">
                                    <?php echo e($item['label']); ?>

                                    <?php if($item['overridden']): ?><span class="dot" title="overridden"></span><?php endif; ?>
                                </label>
                                <input type="number" step="any" min="0"
                                       id="<?php echo e($fid); ?>"
                                       name="o[<?php echo e($item['token']); ?>]"
                                       value="<?php echo e(old('o.' . $item['token'], $item['value'])); ?>">
                                <span class="def">default <?php echo e($item['default'] ?? '—'); ?></span>
                            </div>
                        <?php endforeach; $__env->popLoop(); $loop = $__env->getLastLoop(); ?>
                    </div>
                </details>
            <?php endforeach; $__env->popLoop(); $loop = $__env->getLastLoop(); ?>

            <div class="toolbar">
                <button type="submit">Save all rates</button>
                <span class="muted">Saving clears the catalog cache so the planner reflects new prices.</span>
            </div>
        </form>
    </div>

    <form action="<?php echo e(route('cloud-planner.admin.rates.reset')); ?>" method="POST" style="margin-top:16px;"
          onsubmit="return confirm('Reset every rate to its built-in default? This removes all overrides.');">
        <?php echo csrf_field(); ?>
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
<?php $__env->stopSection(); ?>

<?php echo $__env->make('cloudplanner::admin.layout', array_diff_key(get_defined_vars(), ['__data' => 1, '__path' => 1]))->render(); ?><?php /**PATH /Users/jarotball/Setups/cumulus-laravel-sdk/Modules/CloudPlanner/resources/views/admin/rates.blade.php ENDPATH**/ ?>