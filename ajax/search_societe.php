<?php
/**
 * Endpoint AJAX: busca terceros (clientes) por nombre
 * GET /custom/corecost/ajax/search_societe.php?q=texto
 * Devuelve JSON: [{id, name, town}, ...]
 */

/**
 * @var DoliDB $db
 * @var User $user
 */

$res = @include_once '../../../main.inc.php';
if (!$res) {
    http_response_code(500);
    echo json_encode([]);
    exit;
}

header('Content-Type: application/json; charset=utf-8');

if (empty($user->id)) {
    http_response_code(401);
    echo json_encode([]);
    exit;
}

if (!$user->hasRight('corecost', 'quote', 'read')) {
    http_response_code(403);
    echo json_encode([]);
    exit;
}

$q = trim(GETPOST('q', 'alphanohtml'));

if (strlen($q) < 2) {
    echo json_encode([]);
    exit;
}

$sql  = "SELECT rowid, nom, town";
$sql .= " FROM " . MAIN_DB_PREFIX . "societe";
$sql .= " WHERE client > 0";
$sql .= " AND entity IN (" . getEntity('societe') . ")";
$sql .= " AND nom LIKE '%" . $db->escape($q) . "%'";
$sql .= " ORDER BY nom ASC";
$sql .= " LIMIT 12";

$resql = $db->query($sql);
$results = [];

if ($resql) {
    while ($obj = $db->fetch_object($resql)) {
        $results[] = [
            'id'   => (int) $obj->rowid,
            'name' => $obj->nom,
            'town' => $obj->town,
        ];
    }
    $db->free($resql);
}

echo json_encode($results, JSON_UNESCAPED_UNICODE);
