<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title><?php echo $__env->yieldContent('title', 'Cumulus Admin'); ?></title>
    <style>
        :root { --ink:#1c1a17; --mut:#6b6358; --line:#e2dccf; --acc:#8a5a2b; --card:#fff; --ok:#2f7d4f; }
        * { box-sizing: border-box; }
        body { margin:0; font-family: system-ui, -apple-system, Segoe UI, Roboto, sans-serif; color:var(--ink); background:#efeae1; }
        header { background:var(--ink); color:#f4efe6; padding:14px 22px; display:flex; align-items:center; justify-content:space-between; }
        header .brand { font-weight:700; letter-spacing:.3px; }
        header a { color:#d8c7ad; text-decoration:none; font-size:14px; }
        main { max-width:1040px; margin:26px auto; padding:0 18px; }
        .card { background:var(--card); border:1px solid var(--line); border-radius:12px; padding:22px; box-shadow:0 1px 2px rgba(0,0,0,.04); }
        h1 { font-size:20px; margin:0 0 4px; }
        .sub { color:var(--mut); font-size:14px; margin:0 0 18px; }
        .flash { background:#e7f3ec; border:1px solid #bfe0cc; color:var(--ok); padding:10px 14px; border-radius:8px; margin-bottom:18px; font-size:14px; }
        .err { background:#fbeceb; border:1px solid #f0c5c0; color:#b0382c; padding:10px 14px; border-radius:8px; margin-bottom:14px; font-size:14px; }
        label { display:block; font-size:13px; color:var(--mut); margin-bottom:5px; }
        input[type=text], input[type=email], input[type=password], input[type=number] {
            width:100%; padding:9px 11px; border:1px solid var(--line); border-radius:8px; font-size:14px; background:#fdfcfa;
        }
        button, .btn { background:var(--acc); color:#fff; border:0; padding:10px 18px; border-radius:8px; font-size:14px; cursor:pointer; font-weight:600; }
        button.secondary { background:#fff; color:var(--ink); border:1px solid var(--line); }
        .muted { color:var(--mut); font-size:12px; }
        table { width:100%; border-collapse:collapse; font-size:14px; }
        th, td { text-align:left; padding:8px 10px; border-bottom:1px solid var(--line); vertical-align:middle; }
        th { font-size:12px; text-transform:uppercase; letter-spacing:.4px; color:var(--mut); }
        td.num input { max-width:140px; text-align:right; }
        .pill { font-size:11px; padding:2px 8px; border-radius:999px; background:#f0e6d6; color:var(--acc); }
        .toolbar { display:flex; gap:10px; align-items:center; margin-top:20px; }
        .grid { display:grid; grid-template-columns: 1fr 1fr; gap:14px 22px; }
        @media (max-width:720px){ .grid { grid-template-columns:1fr; } }
    </style>
</head>
<body>
    <header>
        <span class="brand">Cumulus · Admin</span>
        <nav>
            <?php if(auth()->guard()->check()): ?>
                <span class="muted" style="color:#a99b85;margin-right:14px;"><?php echo e(auth()->user()->email); ?></span>
                <a href="<?php echo e(route('cloud-planner.api.docs')); ?>" style="margin-right:14px;">API docs ↗</a>
                <a href="<?php echo e(route('cloud-planner.index')); ?>">View planner ↗</a>
                <form action="<?php echo e(route('cloud-planner.admin.logout')); ?>" method="POST" style="display:inline;margin-left:14px;">
                    <?php echo csrf_field(); ?>
                    <button class="secondary" style="padding:5px 12px;font-size:13px;">Log out</button>
                </form>
            <?php endif; ?>
        </nav>
    </header>
    <main>
        <?php if(session('status')): ?>
            <div class="flash"><?php echo e(session('status')); ?></div>
        <?php endif; ?>
        <?php if($errors->any()): ?>
            <div class="err"><?php echo e($errors->first()); ?></div>
        <?php endif; ?>
        <?php echo $__env->yieldContent('content'); ?>
    </main>
</body>
</html>
<?php /**PATH /Users/jarotball/Setups/cumulus-laravel-sdk/Modules/CloudPlanner/resources/views/admin/layout.blade.php ENDPATH**/ ?>