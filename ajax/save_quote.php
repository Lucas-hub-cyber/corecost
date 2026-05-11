<?php

/**
 * Endpoint AJAX: guarda una cotización CoreCost como tercero + proyecto + proforma en Dolibarr
 * POST /custom/corecost/ajax/save_quote.php
 */

/**
 * @var DoliDB $db
 * @var User $user
 */

// ajax/save_quote.php → custom/corecost/ajax → custom/corecost → custom → htdocs
$res = @include_once '../../../main.inc.php';
if (!$res)
{
    http_response_code(500);
    echo json_encode(['success' => false, 'error' => 'No se pudo cargar el entorno de Dolibarr.']);
    exit;
}

header('Content-Type: application/json; charset=utf-8');

// Solo POST
if ($_SERVER['REQUEST_METHOD'] !== 'POST')
{
    http_response_code(405);
    echo json_encode(['success' => false, 'error' => 'Método no permitido.']);
    exit;
}

// Autenticación
if (empty($user->id))
{
    http_response_code(401);
    echo json_encode(['success' => false, 'error' => 'No autenticado.']);
    exit;
}

// Permiso de escritura
if (!$user->hasRight('corecost', 'quote', 'write'))
{
    http_response_code(403);
    echo json_encode(['success' => false, 'error' => 'Sin permiso para guardar cotizaciones.']);
    exit;
}

// Verificar token CSRF
/* if (!checkToken('', '', false)) {
    http_response_code(403);
    echo json_encode(['success' => false, 'error' => 'Token de seguridad inválido.']);
    exit;
} */

// Leer body JSON
$rawBody = file_get_contents('php://input');
$data    = json_decode($rawBody, true);

if (json_last_error() !== JSON_ERROR_NONE || !is_array($data))
{
    http_response_code(400);
    echo json_encode(['success' => false, 'error' => 'Datos inválidos.']);
    exit;
}

// Campos requeridos
$nombreCliente        = trim($data['nombreCliente'] ?? '');
$nombreProyecto       = trim($data['nombreProyecto'] ?? '');
$tipoProyecto         = trim($data['tipoProyecto'] ?? '');
$tipoAlcance          = trim($data['tipoAlcance'] ?? '');
$areaM2               = (float) ($data['areaM2'] ?? 0);
$precioPorM2          = (float) ($data['precioPorM2'] ?? 0);
$precioObjetivoTotal  = (float) ($data['precioObjetivoTotal'] ?? 0);
$precioMinimoTotal    = (float) ($data['precioMinimoTotal'] ?? 0);
$costoEstimadoTotal   = (float) ($data['costoEstimadoTotal'] ?? 0);
$margenObjetivoPct    = (float) ($data['margenObjetivoPct'] ?? 0);
$margenMinimoPct      = (float) ($data['margenMinimoPct'] ?? 0);
$nivelRiesgo          = trim($data['nivelRiesgo'] ?? '');
$reservaTecnica       = (float) ($data['reservaTecnica'] ?? 3);
$complejidad          = trim($data['complejidad'] ?? '');
$riesgoCliente        = trim($data['riesgoCliente'] ?? '');
$condicionProyecto    = trim($data['condicionProyecto'] ?? '');
$condicionNegociacion = trim($data['condicionNegociacion'] ?? '');
$socidExistente       = (int) ($data['socidExistente'] ?? 0);

if (empty($nombreCliente) || empty($nombreProyecto) || $areaM2 <= 0 || $precioObjetivoTotal <= 0)
{
    http_response_code(400);
    echo json_encode(['success' => false, 'error' => 'Faltan campos obligatorios (cliente, proyecto, área, precio).']);
    exit;
}

// Cargar clases de Dolibarr
require_once DOL_DOCUMENT_ROOT . '/societe/class/societe.class.php';
require_once DOL_DOCUMENT_ROOT . '/projet/class/project.class.php';
require_once DOL_DOCUMENT_ROOT . '/comm/propal/class/propal.class.php';

$db->begin();

// ─── 1. Tercero: usar existente o crear nuevo ────────────────────────────────
$societe = new Societe($db);

if ($socidExistente > 0) {
    $fetchResult = $societe->fetch($socidExistente);
    if ($fetchResult <= 0) {
        $db->rollback();
        echo json_encode(['success' => false, 'error' => 'No se encontró el tercero seleccionado (id=' . $socidExistente . ').']);
        exit;
    }
} else {
    $societe->name       = $nombreCliente;
    $societe->get_codeclient($societe);
    $societe->client     = 1;
    $societe->fournisseur = 0;
    $societe->status     = 1;
    $societe->country_id = $mysoc->country_id;

    $socResult = $societe->create($user);
    if ($socResult <= 0) {
        $db->rollback();
        echo json_encode(['success' => false, 'error' => 'No se pudo crear el tercero: ' . $societe->error]);
        exit;
    }
}
$socid = $societe->id;

// ─── 2. Crear Proyecto (iniciativa) ─────────────────────────────────────────
$project = new Project($db);

$defaultref = '';
$modele = empty($conf->global->PROJECT_ADDON) ? 'mod_project_simple' : $conf->global->PROJECT_ADDON;

// Search template files
$file = '';
$classname = '';
$filefound = 0;
$dirmodels = array_merge(array('/'), (array) $conf->modules_parts['models']);
foreach ($dirmodels as $reldir)
{
    $file = dol_buildpath($reldir . "core/modules/project/" . $modele . '.php', 0);
    if (file_exists($file))
    {
        $filefound = 1;
        $classname = $modele;
        break;
    }
}

if ($filefound)
{
    $result = dol_include_once($reldir . "core/modules/project/" . $modele . '.php');
    $modProject = new $classname;

    $defaultref = $modProject->getNextValue($societe, $project);
}

$project->ref               = $defaultref;
$project->title             = $nombreProyecto;
$project->socid             = $socid;
$project->statut            = Project::STATUS_VALIDATED;
$project->usage_opportunity = 1;
$project->opp_status        = 1; // En curso
$project->opp_amount        = $precioObjetivoTotal;
$project->date_start        = dol_now();
$project->description       = 'Cotización CoreCost — ' . $tipoProyecto . ' / ' . $tipoAlcance
    . ' — ' . number_format($areaM2, 0, ',', '.') . ' m²';

$projResult = $project->create($user);
if ($projResult <= 0)
{
    $db->rollback();
    echo json_encode(['success' => false, 'error' => 'No se pudo crear el proyecto: ' . $project->error]);
    exit;
}
$projectid = $project->id;

// ─── 3. Crear Proforma ───────────────────────────────────────────────────────
$propal             = new Propal($db);
$propal->socid      = $socid;
$propal->fk_project  = $projectid;
$propal->date       = dol_now();
$propal->duree_validite = 30; // días de validez
$propal->note_private = json_encode([
    'motor'               => 'corecost-m2-v2.0.0',
    'tipoProyecto'        => $tipoProyecto,
    'tipoAlcance'         => $tipoAlcance,
    'areaM2'              => $areaM2,
    'reservaTecnicaPct'   => $reservaTecnica,
    'complejidad'         => $complejidad,
    'riesgoCliente'       => $riesgoCliente,
    'condicionProyecto'   => $condicionProyecto,
    'condicionNegociacion' => $condicionNegociacion,
    'margenObjetivoPct'   => $margenObjetivoPct,
    'margenMinimoPct'     => $margenMinimoPct,
    'nivelRiesgo'         => $nivelRiesgo,
    'costoEstimadoTotal'  => $costoEstimadoTotal,
    'precioMinimoTotal'   => $precioMinimoTotal,
    'precioObjetivoTotal' => $precioObjetivoTotal,
], JSON_UNESCAPED_UNICODE);
$propal->note_public = 'Cotización generada con motor CoreCost para el proyecto ' . $nombreProyecto . '.';

$propalResult = $propal->create($user);
if ($propalResult <= 0)
{
    $db->rollback();
    echo json_encode(['success' => false, 'error' => 'No se pudo crear la proforma: ' . $propal->error]);
    exit;
}
$propalid = $propal->id;

// ─── 4. Agregar línea a la proforma ─────────────────────────────────────────
$etiquetasProyecto = [
    'BODEGA' => 'Bodega',
    'EDIFICIO' => 'Edificio',
    'CASA' => 'Casa',
    'CUBIERTA' => 'Cubierta',
    'MEZZANINE' => 'Mezzanine',
    'FACHADA' => 'Fachada',
    'REFUERZO' => 'Refuerzo',
];
$etiquetasAlcance = [
    'PUNTUAL' => 'Trabajo puntual',
    'ESTANDAR' => 'Proyecto estándar',
    'ESPECIAL' => 'Proyecto especial',
];

$etiquetaTipo   = $etiquetasProyecto[$tipoProyecto] ?? $tipoProyecto;
$etiquetaAlcance = $etiquetasAlcance[$tipoAlcance] ?? $tipoAlcance;

$descripcionLinea = 'Estructura metálica — ' . $etiquetaTipo . ' / ' . $etiquetaAlcance . "\n"
    . 'Área: ' . number_format($areaM2, 0, ',', '.') . ' m²'
    . ' | Reserva técnica: ' . number_format($reservaTecnica, 1) . '%'
    . ' | Riesgo: ' . ucfirst(strtolower($nivelRiesgo)) . "\n"
    . 'Margen objetivo: ' . number_format($margenObjetivoPct, 2) . '%'
    . ' | Margen mínimo: ' . number_format($margenMinimoPct, 2) . '%' . "\n"
    . 'Precio mínimo: $' . number_format($precioMinimoTotal, 0, ',', '.');

$costoM2 = round($costoEstimadoTotal / $areaM2, 2);
    
$lineResult = $propal->addline(
    $descripcionLinea,   // description
    $precioPorM2,        // pu_ht (precio unitario HT = precio/m²)
    $areaM2,             // qty (cantidad = área m²)
    0,                   // tva_tx (IVA 0%)
    0,                   // localtax1_tx
    0,                   // localtax2_tx
    0,                   // fk_product (sin producto)
    0,                   // remise_percent
    'HT',                // price_base_type
    0,                   // pu_ttc
    0,                   // info_bits
    1,                   // type: 1=service
    -1,                  // rang
    0,                   // special_code
    0,
    0,
    $costoM2
);

if ($lineResult < 0)
{
    $db->rollback();
    echo json_encode(['success' => false, 'error' => 'No se pudo agregar la línea a la proforma: ' . $propal->error]);
    exit;
}

$db->commit();

// Construir URLs de retorno
$urlBase  = DOL_URL_ROOT;
echo json_encode([
    'success'    => true,
    'socid'      => $socid,
    'projectid'  => $projectid,
    'propalid'   => $propalid,
    'propalRef'  => $propal->ref,
    'projectRef' => $project->ref,
    'urls'       => [
        'tercero'  => $urlBase . '/societe/card.php?id=' . $socid,
        'proyecto' => $urlBase . '/projet/card.php?id=' . $projectid,
        'proforma' => $urlBase . '/comm/propal/card.php?id=' . $propalid,
    ],
]);
