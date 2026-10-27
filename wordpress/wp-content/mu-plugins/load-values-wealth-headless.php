<?php
/**
 * Plugin must-use: activa Values Wealth Headless sin paso manual.
 *
 * @package ValuesWealth
 */

declare(strict_types=1);

$plugin = WP_CONTENT_DIR . '/plugins/values-wealth-headless/values-wealth-headless.php';
if (is_readable($plugin)) {
	require_once $plugin;
}
