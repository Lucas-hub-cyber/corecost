<?php
/**
 * Funciones de librería para el módulo CoreCost
 */

/**
 * Retorna el array de tabs para el header de páginas del módulo
 */
function corecost_prepare_head()
{
    global $langs;
    $langs->load('corecost@corecost');

    $h   = 0;
    $head = [];

    $head[$h][0] = DOL_URL_ROOT . '/custom/corecost/index.php';
    $head[$h][1] = $langs->trans('MenuCorecost');
    $head[$h][2] = 'corecost';
    $h++;

    complete_head_from_modules([], null, $head, $h, 'corecost');

    return $head;
}
