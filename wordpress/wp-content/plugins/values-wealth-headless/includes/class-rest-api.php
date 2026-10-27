<?php
/**
 * REST API para Angular (headless).
 *
 * @package ValuesWealth
 */

declare(strict_types=1);

namespace ValuesWealth;

use WP_REST_Request;
use WP_REST_Response;

final class Rest_Api {
	public static function register(): void {
		register_rest_route(
			'values/v1',
			'/wealth',
			[
				'methods'             => 'GET',
				'callback'            => [self::class, 'get_wealth'],
				'permission_callback' => '__return_true',
			]
		);
	}

	public static function get_wealth(WP_REST_Request $request): WP_REST_Response {
		$data = Content_Store::get();
		return new WP_REST_Response(
			[
				'ok'   => true,
				'data' => $data,
			],
			200
		);
	}
}
