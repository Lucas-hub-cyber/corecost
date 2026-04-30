<?php
// Cargar entorno Dolibarr (custom/corecost/ → htdocs/ = 2 niveles arriba)
$res = @include_once '../../main.inc.php';
if (!$res) {
    die('No se pudo cargar el entorno de Dolibarr.');
}

// Verificar autenticación
if (empty($user->id)) {
    header('Location: ' . DOL_URL_ROOT . '/index.php');
    exit;
}

// Verificar que el módulo está activo
if (!isModEnabled('corecost')) {
    accessforbidden('Módulo CoreCost no habilitado');
}

// Verificar permiso
if (!$user->hasRight('corecost', 'quote', 'read')) {
    accessforbidden();
}

// Inyectar token CSRF y URL base para que el JS pueda usarlos
echo '<script>window._DOLTOKEN=' . json_encode(newToken()) . ';window._DOLIBARR_ROOT=' . json_encode(DOL_URL_ROOT) . ';</script>';

// Servir el motor de cotización (SPA estática)
include dirname(__FILE__) . '/index.html';
