<?php
// Webhook appelé par Payload CMS pour relancer le build Astro.
// Le secret n'est PAS dans ce fichier (il est public dans le dépôt) : il est lu,
// dans l'ordre, depuis la variable d'environnement WEBHOOK_SECRET ou depuis
// un fichier hors du dossier web (voir O2SWITCH_DEPLOYMENT.md).
$secret_file = '/home/fongkhan/.webhook_secret';
$log_file    = '/home/fongkhan/build_astro_webhook.log';
$script_path = '/home/fongkhan/build_astro.sh';

$secret = getenv('WEBHOOK_SECRET') ?: (is_readable($secret_file) ? trim(file_get_contents($secret_file)) : '');

if ($secret === '') {
    http_response_code(500);
    die('Webhook non configuré.');
}

// Token transmis en en-tête (recommandé) ou en paramètre ?token= (compatibilité)
$provided = $_SERVER['HTTP_X_WEBHOOK_TOKEN'] ?? ($_GET['token'] ?? '');

if (!is_string($provided) || !hash_equals($secret, $provided)) {
    http_response_code(403);
    die('Accès refusé.');
}

file_put_contents($log_file, "[" . date('Y-m-d H:i:s') . "] Webhook déclenché par Payload CMS.\n", FILE_APPEND);

if (!file_exists($script_path)) {
    http_response_code(500);
    die('Script de build introuvable.');
}

// Lancement en arrière-plan, stdout/stderr dans le log
shell_exec('bash ' . escapeshellarg($script_path) . ' >> ' . escapeshellarg($log_file) . ' 2>&1 &');

http_response_code(200);
echo 'Build lancé en arrière-plan.';
