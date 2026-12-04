<?php
/**
 * Fragmento para wp-config.php en producción (W-15).
 * Copiar las constantes al wp-config del App Service / contenedor.
 */

// Sin edición de archivos desde el panel (salvo que lo necesites explícitamente).
define('DISALLOW_FILE_EDIT', true);

// Sin instalación de plugins/temas en prod vía UI (despliegue vía repo/imagen).
define('DISALLOW_FILE_MODS', true);

// Forzar HTTPS en cookies cuando el sitio corre detrás de TLS.
define('FORCE_SSL_ADMIN', true);

// Limitar revisiones.
define('WP_POST_REVISIONS', 5);

// Debug off en producción.
define('WP_DEBUG', false);
define('WP_DEBUG_DISPLAY', false);
define('WP_DEBUG_LOG', false);
