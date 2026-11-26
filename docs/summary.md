# Catálogo de Módulo SOCI — corecost

## 1. Identificación

| Campo | Valor |
|---|---|
| Módulo | `corecost` |
| Ruta | `custom/corecost` |
| Nombre descriptor | `Corecost` (derivado de clase `modCorecost`) |
| Descripción descriptor | Motor de generación de cotizaciones para proyectos de estructura metálica |
| Familia | `crm` |
| Número interno | `500101` |
| Versión | `1.0.0` |
| Rights class | `corecost` |
| Nivel de confianza | **Alto** |

---

## 2. Propósito funcional inferido

Motor de cotizaciones especializado para proyectos de estructura metálica. Provee una interfaz de cotización estructurada que permite calcular costos de proyectos metálicos y guardar los resultados como propuestas/cotizaciones en Dolibarr.

El módulo es deliberadamente minimalista (solo 6 archivos PHP): tiene una página principal (`index.php`) con lógica de cotización, endpoints AJAX para búsqueda de terceros y guardado de cotizaciones, y una página de configuración administrativa.

Se integra con el menú comercial de Dolibarr agregando una entrada "Motor de Cotización" bajo el menú principal `commercial`.

---

## 3. Archivos clave detectados

### Descriptores
- `core/modules/modCorecost.class.php`

### Clases
- No hay clases adicionales

### Hooks
- No aplica. El descriptor tiene `$this->module_parts = []` (array vacío), sin registro de hooks. El módulo no implementa hooks.

### Triggers
- No aplica. El descriptor tiene `$this->module_parts = []` (array vacío), sin registro de triggers. El módulo no implementa triggers.

### SQL
- No aplica. El módulo no crea tablas propias. Opera exclusivamente sobre tablas estándar de Dolibarr (`llx_propal`, `llx_propaldet`, `llx_projet`).

### Admin / Configuración
- `admin/setup.php` — Configuración del módulo

### Páginas
- `index.php` — Motor de cotización principal
- `ajax/save_quote.php` — Guardar cotización como propuesta en Dolibarr
- `ajax/search_societe.php` — Búsqueda de terceros/clientes
- `lib/corecost.lib.php` — Librería de funciones

---

## 4. Pantallas o páginas posibles

- `index.php` — Interfaz principal de cotización de estructura metálica
- `admin/setup.php` — Configuración

---

## 5. Tablas detectadas

No crea tablas propias. Utiliza tablas estándar de Dolibarr:
- `llx_propal` — Propuestas (guarda cotizaciones)
- `llx_propaldet` — Líneas de propuestas
- `llx_projet` — Proyectos (vincula cotizaciones a proyectos)

---

## 6. Hooks detectados

No aplica. El descriptor tiene `module_parts` vacío (`[]`); no registra contextos de hooks ni existe archivo `actions_corecost.class.php`.

---

## 7. Triggers detectados

No aplica. El descriptor tiene `module_parts` vacío (`[]`); no registra triggers ni existe archivo `interface_*`.

---

## 8. Permisos detectados

- `corecost->quote->read`: Usar el motor de cotización CoreCost (ver)
- `corecost->quote->write`: Guardar cotizaciones CoreCost en SOCI (crear propuestas)

---

## 9. Menús detectados

- **Menú izquierdo** (tipo `left`): bajo `commercial` → "Motor de Cotización" → `/custom/corecost/index.php`
  - Requiere permiso `corecost->quote->read`
  - Solo visible para usuarios internos (user: 2)

---

## 10. Dependencias funcionales inferidas

Dependencias declaradas en `$this->depends`:
- `modSociete` — Módulo de terceros (clientes)
- `modPropale` — Módulo de propuestas/cotizaciones
- `modProjet` — Módulo de proyectos

---

## 11. Riesgos funcionales potenciales

- Cambios en la API AJAX de guardado (`ajax/save_quote.php`) afectan directamente la creación de propuestas en Dolibarr.
- Sin tablas propias: toda la data se guarda en tablas estándar de Dolibarr.

---

## 12. Preguntas sugeridas para levantamiento de requerimientos

1. ¿Qué usuario o rol ejecuta el proceso?
2. ¿Cuál es el flujo actual de cotización?
3. ¿Cuál es la estructura de costos que se calcula?
4. ¿Qué datos se guardan en la propuesta resultante?
5. ¿El cambio afecta permisos?
6. ¿El cambio afecta reportes o exportaciones?
7. ¿Hay impacto en módulo de proyectos?
8. ¿Existen reglas de negocio específicas de estructura metálica?
9. ¿Debe probarse en Staging con datos reales o simulados?

---

## 13. Observaciones para SOCI

Módulo documentado en memoria del proyecto SOCI (project_corecost_module.md). Ficha actualizada con información real extraída del código fuente.
