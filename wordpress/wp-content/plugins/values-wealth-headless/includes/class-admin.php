<?php
/**
 * Panel wp-admin estilo WordPress para editar secciones Wealth.
 *
 * @package ValuesWealth
 */

declare(strict_types=1);

namespace ValuesWealth;

final class Admin {
	private const PAGE_SLUG = 'values-wealth-landing';
	private const NONCE     = 'values_wealth_save';

	public static function register(): void {
		add_action('admin_menu', [self::class, 'menu']);
		add_action('admin_init', [self::class, 'handle_save']);
		add_action('admin_enqueue_scripts', [self::class, 'assets']);
	}

	public static function menu(): void {
		add_menu_page(
			'Wealth Landing',
			'Wealth Landing',
			'edit_pages',
			self::PAGE_SLUG,
			[self::class, 'render'],
			'dashicons-building',
			30
		);
	}

	public static function assets(string $hook): void {
		if ($hook !== 'toplevel_page_' . self::PAGE_SLUG) {
			return;
		}
		wp_enqueue_style(
			'values-wealth-admin',
			VALUES_WEALTH_PLUGIN_URL . 'assets/admin.css',
			[],
			VALUES_WEALTH_VERSION
		);
	}

	public static function handle_save(): void {
		if (! isset($_POST['values_wealth_action']) || $_POST['values_wealth_action'] !== 'save') {
			return;
		}
		if (! current_user_can('edit_pages')) {
			return;
		}
		check_admin_referer(self::NONCE);

		$tab     = isset($_POST['tab']) ? sanitize_key((string) $_POST['tab']) : 'hero';
		$content = Content_Store::get();
		$raw     = isset($_POST['wealth']) && is_array($_POST['wealth']) ? wp_unslash($_POST['wealth']) : [];

		$content = self::merge_tab($content, $tab, $raw);
		Content_Store::save($content);

		wp_safe_redirect(
			add_query_arg(
				[
					'page'    => self::PAGE_SLUG,
					'tab'     => $tab,
					'updated' => '1',
				],
				admin_url('admin.php')
			)
		);
		exit;
	}

	/**
	 * @param array<string, mixed> $content
	 * @param array<string, mixed> $raw
	 * @return array<string, mixed>
	 */
	private static function merge_tab(array $content, string $tab, array $raw): array {
		switch ($tab) {
			case 'seo':
				$content['seo']['title']       = sanitize_text_field($raw['seo']['title'] ?? '');
				$content['seo']['description'] = sanitize_textarea_field($raw['seo']['description'] ?? '');
				$content['seo']['canonical']   = esc_url_raw($raw['seo']['canonical'] ?? '');
				$content['seo']['ogImage']     = sanitize_text_field($raw['seo']['ogImage'] ?? '');
				break;
			case 'utility':
				$content['utility']['officesLabel']      = sanitize_text_field($raw['utility']['officesLabel'] ?? '');
				$content['utility']['clientAccessLabel'] = sanitize_text_field($raw['utility']['clientAccessLabel'] ?? '');
				$content['utility']['languageLabel']     = sanitize_text_field($raw['utility']['languageLabel'] ?? '');
				break;
			case 'nav':
				$content['nav']['brandAria'] = sanitize_text_field($raw['nav']['brandAria'] ?? '');
				$content['nav']['logoSrc']   = sanitize_text_field($raw['nav']['logoSrc'] ?? '');
				$content['nav']['ctaLabel']  = sanitize_text_field($raw['nav']['ctaLabel'] ?? '');
				if (isset($raw['nav']['links']) && is_array($raw['nav']['links'])) {
					foreach ($raw['nav']['links'] as $i => $link) {
						if (! is_array($link)) {
							continue;
						}
						$content['nav']['links'][ $i ]['label'] = sanitize_text_field($link['label'] ?? '');
						$content['nav']['links'][ $i ]['href']   = sanitize_text_field($link['href'] ?? '');
					}
				}
				break;
			case 'hero':
				$content['hero']['kicker']   = sanitize_text_field($raw['hero']['kicker'] ?? '');
				$content['hero']['title']    = sanitize_text_field($raw['hero']['title'] ?? '');
				if (isset($raw['hero']['titleLines']) && is_array($raw['hero']['titleLines'])) {
					$content['hero']['titleLines'] = array_values(
						array_map(
							static fn($line) => sanitize_text_field((string) $line),
							$raw['hero']['titleLines']
						)
					);
				}
				$content['hero']['highlight']['countTarget'] = isset($raw['hero']['highlight']['countTarget'])
					? (int) $raw['hero']['highlight']['countTarget']
					: (int) ( $content['hero']['highlight']['countTarget'] ?? 0 );
				$content['hero']['highlight']['suffix'] = sanitize_text_field($raw['hero']['highlight']['suffix'] ?? '');
				$content['hero']['highlight']['label']  = sanitize_text_field($raw['hero']['highlight']['label'] ?? '');
				$content['hero']['subtitle'] = sanitize_textarea_field($raw['hero']['subtitle'] ?? '');
				$content['hero']['primaryCta']['label']   = sanitize_text_field($raw['hero']['primaryCta']['label'] ?? '');
				$content['hero']['primaryCta']['href']    = sanitize_text_field($raw['hero']['primaryCta']['href'] ?? '');
				$content['hero']['secondaryCta']['label'] = sanitize_text_field($raw['hero']['secondaryCta']['label'] ?? '');
				$content['hero']['secondaryCta']['href']  = sanitize_text_field($raw['hero']['secondaryCta']['href'] ?? '');
				$content['hero']['taglines'][0]           = sanitize_text_field($raw['hero']['taglines'][0] ?? '');
				$content['hero']['taglines'][1]           = sanitize_text_field($raw['hero']['taglines'][1] ?? '');
				$content['hero']['videoMp4']               = sanitize_text_field($raw['hero']['videoMp4'] ?? '');
				$content['hero']['videoMp4Fallback']       = sanitize_text_field($raw['hero']['videoMp4Fallback'] ?? '');
				break;
			case 'gestion':
				$content['sections']['gestion']['kicker'] = sanitize_text_field($raw['sections']['gestion']['kicker'] ?? '');
				$content['sections']['gestion']['title']  = sanitize_text_field($raw['sections']['gestion']['title'] ?? '');
				$content['sections']['gestion']['intro']  = sanitize_textarea_field($raw['sections']['gestion']['intro'] ?? '');
				if (isset($raw['sections']['gestion']['cards']) && is_array($raw['sections']['gestion']['cards'])) {
					foreach ($raw['sections']['gestion']['cards'] as $i => $card) {
						if (! is_array($card)) {
							continue;
						}
						$content['sections']['gestion']['cards'][ $i ]['title']    = sanitize_text_field($card['title'] ?? '');
						$content['sections']['gestion']['cards'][ $i ]['image']     = sanitize_text_field($card['image'] ?? '');
						$content['sections']['gestion']['cards'][ $i ]['backText']  = sanitize_textarea_field($card['backText'] ?? '');
					}
				}
				break;
			case 'contacto':
				$content['sections']['contacto']['title']       = sanitize_text_field($raw['sections']['contacto']['title'] ?? '');
				$content['sections']['contacto']['intro']       = sanitize_textarea_field($raw['sections']['contacto']['intro'] ?? '');
				$content['sections']['contacto']['submitLabel'] = sanitize_text_field($raw['sections']['contacto']['submitLabel'] ?? '');
				break;
		}
		return $content;
	}

	public static function render(): void {
		if (! current_user_can('edit_pages')) {
			wp_die(esc_html__('No tienes permiso para editar esta landing.', 'values-wealth'));
		}

		$tab     = isset($_GET['tab']) ? sanitize_key((string) $_GET['tab']) : 'hero';
		$tabs    = [
			'hero'     => 'Hero',
			'gestion'  => 'A quién acompañamos',
			'contacto' => 'Contacto',
			'nav'      => 'Navegación',
			'utility'  => 'Barra superior',
			'seo'      => 'SEO',
		];
		if (! isset($tabs[ $tab ])) {
			$tab = 'hero';
		}

		$c = Content_Store::get();
		$updated = isset($_GET['updated']) && $_GET['updated'] === '1';
		$rest_url = rest_url('values/v1/wealth');
		?>
		<div class="wrap values-wealth-admin">
			<h1><?php esc_html_e('Wealth Landing (headless)', 'values-wealth'); ?></h1>
			<p class="description">
				<?php esc_html_e('El sitio público es Angular. Los cambios se publican al guardar y el front los lee vía REST.', 'values-wealth'); ?>
				<code><?php echo esc_html($rest_url); ?></code>
			</p>
			<?php if ($updated) : ?>
				<div class="notice notice-success is-dismissible"><p><?php esc_html_e('Contenido actualizado.', 'values-wealth'); ?></p></div>
			<?php endif; ?>

			<nav class="nav-tab-wrapper">
				<?php foreach ($tabs as $id => $label) : ?>
					<a href="<?php echo esc_url(add_query_arg(['page' => self::PAGE_SLUG, 'tab' => $id], admin_url('admin.php'))); ?>"
						class="nav-tab <?php echo $tab === $id ? 'nav-tab-active' : ''; ?>">
						<?php echo esc_html($label); ?>
					</a>
				<?php endforeach; ?>
			</nav>

			<form method="post" class="values-wealth-form">
				<?php wp_nonce_field(self::NONCE); ?>
				<input type="hidden" name="values_wealth_action" value="save" />
				<input type="hidden" name="tab" value="<?php echo esc_attr($tab); ?>" />

				<?php if ($tab === 'hero') : ?>
					<table class="form-table" role="presentation">
						<tr><th scope="row"><label for="hero_kicker">Kicker</label></th>
							<td><input name="wealth[hero][kicker]" id="hero_kicker" type="text" class="regular-text" value="<?php echo esc_attr($c['hero']['kicker'] ?? ''); ?>" /></td></tr>
						<tr><th scope="row"><label for="hero_title">Título</label></th>
							<td><input name="wealth[hero][title]" id="hero_title" type="text" class="large-text" value="<?php echo esc_attr($c['hero']['title'] ?? ''); ?>" /></td></tr>
						<tr><th scope="row">Título (líneas)</th>
							<td>
								<input name="wealth[hero][titleLines][0]" type="text" class="large-text" value="<?php echo esc_attr($c['hero']['titleLines'][0] ?? ''); ?>" /><br />
								<input name="wealth[hero][titleLines][1]" type="text" class="large-text" value="<?php echo esc_attr($c['hero']['titleLines'][1] ?? ''); ?>" />
							</td></tr>
						<tr><th scope="row">Tarjeta hero</th>
							<td>
								<input name="wealth[hero][highlight][countTarget]" type="number" min="0" step="1" value="<?php echo esc_attr((string) ( $c['hero']['highlight']['countTarget'] ?? '' )); ?>" />
								<input name="wealth[hero][highlight][suffix]" type="text" placeholder=" min" value="<?php echo esc_attr($c['hero']['highlight']['suffix'] ?? ''); ?>" />
								<input name="wealth[hero][highlight][label]" type="text" class="large-text" placeholder="Etiqueta" value="<?php echo esc_attr($c['hero']['highlight']['label'] ?? ''); ?>" />
							</td></tr>
						<tr><th scope="row"><label for="hero_sub">Subtítulo</label></th>
							<td><textarea name="wealth[hero][subtitle]" id="hero_sub" class="large-text" rows="3"><?php echo esc_textarea($c['hero']['subtitle'] ?? ''); ?></textarea></td></tr>
						<tr><th scope="row">CTA principal</th>
							<td>
								<input name="wealth[hero][primaryCta][label]" type="text" placeholder="Etiqueta" value="<?php echo esc_attr($c['hero']['primaryCta']['label'] ?? ''); ?>" />
								<input name="wealth[hero][primaryCta][href]" type="text" placeholder="#contacto" class="regular-text" value="<?php echo esc_attr($c['hero']['primaryCta']['href'] ?? ''); ?>" />
							</td></tr>
						<tr><th scope="row">CTA secundario</th>
							<td>
								<input name="wealth[hero][secondaryCta][label]" type="text" value="<?php echo esc_attr($c['hero']['secondaryCta']['label'] ?? ''); ?>" />
								<input name="wealth[hero][secondaryCta][href]" type="text" class="regular-text" value="<?php echo esc_attr($c['hero']['secondaryCta']['href'] ?? ''); ?>" />
							</td></tr>
						<tr><th scope="row">Taglines</th>
							<td>
								<input name="wealth[hero][taglines][0]" type="text" class="large-text" value="<?php echo esc_attr($c['hero']['taglines'][0] ?? ''); ?>" /><br />
								<input name="wealth[hero][taglines][1]" type="text" class="large-text" value="<?php echo esc_attr($c['hero']['taglines'][1] ?? ''); ?>" />
							</td></tr>
						<tr><th scope="row">Video MP4</th>
							<td><input name="wealth[hero][videoMp4]" type="text" class="large-text" value="<?php echo esc_attr($c['hero']['videoMp4'] ?? ''); ?>" /></td></tr>
						<tr><th scope="row">Video respaldo</th>
							<td><input name="wealth[hero][videoMp4Fallback]" type="text" class="large-text" value="<?php echo esc_attr($c['hero']['videoMp4Fallback'] ?? ''); ?>" /></td></tr>
					</table>
				<?php elseif ($tab === 'gestion') : ?>
					<table class="form-table" role="presentation">
						<tr><th scope="row">Kicker</th><td><input name="wealth[sections][gestion][kicker]" type="text" class="regular-text" value="<?php echo esc_attr($c['sections']['gestion']['kicker'] ?? ''); ?>" /></td></tr>
						<tr><th scope="row">Título</th><td><input name="wealth[sections][gestion][title]" type="text" class="large-text" value="<?php echo esc_attr($c['sections']['gestion']['title'] ?? ''); ?>" /></td></tr>
						<tr><th scope="row">Intro</th><td><textarea name="wealth[sections][gestion][intro]" class="large-text" rows="3"><?php echo esc_textarea($c['sections']['gestion']['intro'] ?? ''); ?></textarea></td></tr>
					</table>
					<?php foreach ($c['sections']['gestion']['cards'] ?? [] as $i => $card) : ?>
						<h2 class="title"><?php echo esc_html($card['title'] ?? ('Tarjeta ' . ( $i + 1 ))); ?></h2>
						<table class="form-table" role="presentation">
							<tr><th scope="row">Título</th><td><input name="wealth[sections][gestion][cards][<?php echo (int) $i; ?>][title]" type="text" class="regular-text" value="<?php echo esc_attr($card['title'] ?? ''); ?>" /></td></tr>
							<tr><th scope="row">Imagen (URL)</th><td><input name="wealth[sections][gestion][cards][<?php echo (int) $i; ?>][image]" type="text" class="large-text" value="<?php echo esc_attr($card['image'] ?? ''); ?>" /></td></tr>
							<tr><th scope="row">Texto al girar</th><td><textarea name="wealth[sections][gestion][cards][<?php echo (int) $i; ?>][backText]" class="large-text" rows="3"><?php echo esc_textarea($card['backText'] ?? ''); ?></textarea></td></tr>
						</table>
					<?php endforeach; ?>
				<?php elseif ($tab === 'contacto') : ?>
					<table class="form-table" role="presentation">
						<tr><th scope="row">Título</th><td><input name="wealth[sections][contacto][title]" type="text" class="large-text" value="<?php echo esc_attr($c['sections']['contacto']['title'] ?? ''); ?>" /></td></tr>
						<tr><th scope="row">Intro</th><td><textarea name="wealth[sections][contacto][intro]" class="large-text" rows="3"><?php echo esc_textarea($c['sections']['contacto']['intro'] ?? ''); ?></textarea></td></tr>
						<tr><th scope="row">Botón</th><td><input name="wealth[sections][contacto][submitLabel]" type="text" class="regular-text" value="<?php echo esc_attr($c['sections']['contacto']['submitLabel'] ?? ''); ?>" /></td></tr>
					</table>
				<?php elseif ($tab === 'nav') : ?>
					<table class="form-table" role="presentation">
						<tr><th scope="row">Aria logo</th><td><input name="wealth[nav][brandAria]" type="text" class="large-text" value="<?php echo esc_attr($c['nav']['brandAria'] ?? ''); ?>" /></td></tr>
						<tr><th scope="row">Logo URL</th><td><input name="wealth[nav][logoSrc]" type="text" class="large-text" value="<?php echo esc_attr($c['nav']['logoSrc'] ?? ''); ?>" /></td></tr>
						<tr><th scope="row">CTA header</th><td><input name="wealth[nav][ctaLabel]" type="text" class="regular-text" value="<?php echo esc_attr($c['nav']['ctaLabel'] ?? ''); ?>" /></td></tr>
					</table>
					<?php foreach ($c['nav']['links'] ?? [] as $i => $link) : ?>
						<h2 class="title"><?php echo esc_html(sprintf(__('Enlace %d', 'values-wealth'), $i + 1)); ?></h2>
						<table class="form-table" role="presentation">
							<tr><th scope="row">Texto</th><td><input name="wealth[nav][links][<?php echo (int) $i; ?>][label]" type="text" value="<?php echo esc_attr($link['label'] ?? ''); ?>" /></td></tr>
							<tr><th scope="row">Ancla</th><td><input name="wealth[nav][links][<?php echo (int) $i; ?>][href]" type="text" value="<?php echo esc_attr($link['href'] ?? ''); ?>" /></td></tr>
						</table>
					<?php endforeach; ?>
				<?php elseif ($tab === 'utility') : ?>
					<table class="form-table" role="presentation">
						<tr><th scope="row">Oficinas</th><td><input name="wealth[utility][officesLabel]" type="text" value="<?php echo esc_attr($c['utility']['officesLabel'] ?? ''); ?>" /></td></tr>
						<tr><th scope="row">Acceso clientes</th><td><input name="wealth[utility][clientAccessLabel]" type="text" value="<?php echo esc_attr($c['utility']['clientAccessLabel'] ?? ''); ?>" /></td></tr>
						<tr><th scope="row">Idioma</th><td><input name="wealth[utility][languageLabel]" type="text" value="<?php echo esc_attr($c['utility']['languageLabel'] ?? ''); ?>" /></td></tr>
					</table>
				<?php elseif ($tab === 'seo') : ?>
					<table class="form-table" role="presentation">
						<tr><th scope="row">Title</th><td><input name="wealth[seo][title]" type="text" class="large-text" value="<?php echo esc_attr($c['seo']['title'] ?? ''); ?>" /></td></tr>
						<tr><th scope="row">Meta description</th><td><textarea name="wealth[seo][description]" class="large-text" rows="3"><?php echo esc_textarea($c['seo']['description'] ?? ''); ?></textarea></td></tr>
						<tr><th scope="row">Canonical</th><td><input name="wealth[seo][canonical]" type="url" class="large-text" value="<?php echo esc_attr($c['seo']['canonical'] ?? ''); ?>" /></td></tr>
						<tr><th scope="row">OG image</th><td><input name="wealth[seo][ogImage]" type="text" class="large-text" value="<?php echo esc_attr($c['seo']['ogImage'] ?? ''); ?>" /></td></tr>
					</table>
				<?php endif; ?>

				<p class="submit">
					<button type="submit" class="button button-primary button-large"><?php esc_html_e('Actualizar', 'values-wealth'); ?></button>
				</p>
			</form>

			<hr />
			<p>
				<?php esc_html_e('Medios: sube imágenes en Medios y pega la URL en los campos de imagen. Próximo paso: selector nativo de biblioteca.', 'values-wealth'); ?>
			</p>
		</div>
		<?php
	}
}
