<?php
$res = @include_once '../../../main.inc.php';
if (!$res) {
    die('No se pudo cargar el entorno de Dolibarr.');
}

require_once DOL_DOCUMENT_ROOT . '/core/lib/admin.lib.php';
require_once DOL_DOCUMENT_ROOT . '/custom/corecost/lib/corecost.lib.php';

$langs->loadLangs(['admin', 'corecost@corecost']);

if (!$user->admin) {
    accessforbidden();
}

$title = $langs->trans('CorecostSetup');
llxHeader('', $title);

$linkback = '<a href="' . DOL_URL_ROOT . '/admin/modules.php?restore_lastsearch_values=1">'
    . $langs->trans('BackToModuleList') . '</a>';

print load_fiche_titre($title, $linkback, 'fa-calculator');

print '<div class="info">';
print $langs->trans('Module500101Desc');
print '</div>';

llxFooter();
