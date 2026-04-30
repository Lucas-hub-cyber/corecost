<?php
/**
 * Module descriptor for CoreCost - Motor de cotizaciones de estructura metálica
 */

include_once DOL_DOCUMENT_ROOT . '/core/modules/DolibarrModules.class.php';

class modCorecost extends DolibarrModules
{
    public function __construct($db)
    {
        parent::__construct($db);

        $this->numero            = 500101;
        $this->rights_class      = 'corecost';
        $this->family            = 'crm';
        $this->module_position   = 500;
        $this->name              = preg_replace('/^mod/i', '', get_class($this));
        $this->description       = 'Motor de generación de cotizaciones para proyectos de estructura metálica';
        $this->version           = '1.0.0';
        $this->const_name        = 'MAIN_MODULE_' . strtoupper($this->name);
        $this->picto             = 'fa-calculator';
        $this->editor_name       = 'SOCI Technology';

        $this->module_parts      = [];
        $this->dirs              = [];
        $this->config_page_url   = ['setup.php@corecost'];
        $this->langfiles         = ['corecost@corecost'];
        $this->depends           = ['modSociete', 'modPropale', 'modProjet'];
        $this->requiredby        = [];

        // Permisos
        $this->rights = [];
        $r = 0;

        $this->rights[$r][0] = $this->numero . sprintf('%02d', $r + 1);
        $this->rights[$r][1] = 'Usar el motor de cotización CoreCost';
        $this->rights[$r][4] = 'quote';
        $this->rights[$r][5] = 'read';
        $r++;

        $this->rights[$r][0] = $this->numero . sprintf('%02d', $r + 1);
        $this->rights[$r][1] = 'Guardar cotizaciones CoreCost en SOCI';
        $this->rights[$r][4] = 'quote';
        $this->rights[$r][5] = 'write';
        $r++;

        // Menú
        $this->menu = [];
        $r = 0;

        $this->menu[$r++] = [
            'fk_menu'  => 'fk_mainmenu=commercial',
            'type'     => 'left',
            'titre'    => 'Motor de Cotización',
            'mainmenu' => 'commercial',
            'leftmenu' => 'corecost',
            'url'      => '/custom/corecost/index.php',
            'langs'    => 'corecost@corecost',
            'position' => 1200,
            'enabled'  => 'isModEnabled("corecost")',
            'perms'    => '$user->hasRight("corecost", "quote", "read")',
            'target'   => '',
            'user'     => 2,
        ];
    }

    public function init($options = '')
    {
        return $this->_init([], $options);
    }

    public function remove($options = '')
    {
        return $this->_remove([], $options);
    }
}
