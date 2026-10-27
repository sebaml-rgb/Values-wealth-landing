<?php
/**
 * Almacén de contenido Wealth (opción WP + defaults).
 *
 * @package ValuesWealth
 */

declare(strict_types=1);

namespace ValuesWealth;

final class Content_Store {
	public const OPTION_KEY = 'values_wealth_landing_content';

	public static function defaults(): array {
		$path = VALUES_WEALTH_PLUGIN_DIR . 'default-content.json';
		if (! is_readable($path)) {
			return [];
		}
		$json = file_get_contents($path);
		if ($json === false) {
			return [];
		}
		$data = json_decode($json, true);
		return is_array($data) ? $data : [];
	}

	public static function get(): array {
		$defaults = self::defaults();
		$stored   = get_option(self::OPTION_KEY);
		if (! is_array($stored) || $stored === []) {
			return $defaults;
		}
		return array_replace_recursive($defaults, $stored);
	}

	public static function save(array $content): void {
		update_option(self::OPTION_KEY, $content, false);
	}

	public static function maybe_seed(): void {
		if (get_option(self::OPTION_KEY) !== false) {
			return;
		}
		self::save(self::defaults());
	}
}
