<?php
/**
 * Plugin Name: Values Wealth Headless
 * Description: CMS WordPress para la landing A&G Wealth (headless). Expone REST para Angular.
 * Version: 0.1.0
 * Author: Values Corp
 * Requires at least: 6.4
 * Requires PHP: 8.1
 *
 * @package ValuesWealth
 */

declare(strict_types=1);

if (! defined('ABSPATH')) {
	exit;
}

define('VALUES_WEALTH_VERSION', '0.1.0');
define('VALUES_WEALTH_PLUGIN_DIR', plugin_dir_path(__FILE__));
define('VALUES_WEALTH_PLUGIN_URL', plugin_dir_url(__FILE__));

require_once VALUES_WEALTH_PLUGIN_DIR . 'includes/class-content-store.php';
require_once VALUES_WEALTH_PLUGIN_DIR . 'includes/class-rest-api.php';
require_once VALUES_WEALTH_PLUGIN_DIR . 'includes/class-admin.php';

register_activation_hook(__FILE__, static function (): void {
	ValuesWealth\Content_Store::maybe_seed();
});

add_action('init', static function (): void {
	ValuesWealth\Content_Store::maybe_seed();
});

add_action('rest_api_init', [ValuesWealth\Rest_Api::class, 'register']);

if (is_admin()) {
	ValuesWealth\Admin::register();
}

add_action('rest_pre_serve_request', static function ($value, $result, $request) {
	if (! $request instanceof WP_REST_Request) {
		return $value;
	}
	if (str_starts_with($request->get_route(), '/values/v1/')) {
		header('Access-Control-Allow-Origin: *');
		header('Access-Control-Allow-Methods: GET, OPTIONS');
	}
	return $value;
}, 10, 3);
