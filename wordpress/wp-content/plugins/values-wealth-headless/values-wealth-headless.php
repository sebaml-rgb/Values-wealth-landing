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

// Carga must-use (mu-plugins): sin activation hook — semilla idempotente en init.
add_action('init', static function (): void {
	ValuesWealth\Content_Store::maybe_seed();
});

add_action('rest_api_init', [ValuesWealth\Rest_Api::class, 'register']);

if (is_admin()) {
	ValuesWealth\Admin::register();
}

add_filter(
	'rest_pre_serve_request',
	static function ($served, $result, $request, $server) {
		if (! $request instanceof WP_REST_Request) {
			return $served;
		}
		if (! str_starts_with($request->get_route(), '/values/v1/')) {
			return $served;
		}
		$allowed = array_filter(
			array_map(
				'trim',
				explode(
					',',
					getenv('VALUES_WEALTH_CORS_ORIGINS') ?: 'http://localhost:4200,https://valuescorp.cl,https://www.valuescorp.cl'
				)
			)
		);
		$origin = isset($_SERVER['HTTP_ORIGIN']) ? sanitize_text_field(wp_unslash($_SERVER['HTTP_ORIGIN'])) : '';
		if ($origin !== '' && in_array($origin, $allowed, true)) {
			header('Access-Control-Allow-Origin: ' . $origin);
			header('Vary: Origin', false);
			header('Access-Control-Allow-Methods: GET, OPTIONS');
			header('Access-Control-Allow-Headers: Authorization, Content-Type');
		}
		return $served;
	},
	15,
	4
);
