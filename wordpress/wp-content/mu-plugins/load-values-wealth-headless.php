<?php
/**
 * Plugin must-use: activa Values Wealth Headless sin paso manual.
 * El ciclo de vida oficial es MU + seed idempotente en init (sin activation hook).
 *
 * @package ValuesWealth
 */

declare(strict_types=1);

$plugin = WP_CONTENT_DIR . '/plugins/values-wealth-headless/values-wealth-headless.php';
if (is_readable($plugin)) {
	require_once $plugin;
}
