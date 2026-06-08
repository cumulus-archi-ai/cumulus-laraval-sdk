<?php $__env->startSection('title', 'Admin sign in · Cumulus'); ?>

<?php $__env->startSection('content'); ?>
    <div class="card" style="max-width:380px;margin:40px auto;">
        <h1>Sign in</h1>
        <p class="sub">Admin access to the pricing controls.</p>

        <form action="<?php echo e(route('cloud-planner.admin.login')); ?>" method="POST">
            <?php echo csrf_field(); ?>
            <div style="margin-bottom:14px;">
                <label for="email">Email</label>
                <input type="email" id="email" name="email" value="<?php echo e(old('email')); ?>" autofocus required>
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
<?php $__env->stopSection(); ?>

<?php echo $__env->make('cloudplanner::admin.layout', array_diff_key(get_defined_vars(), ['__data' => 1, '__path' => 1]))->render(); ?><?php /**PATH /Users/jarotball/Setups/cumulus-laravel-sdk/Modules/CloudPlanner/resources/views/admin/login.blade.php ENDPATH**/ ?>