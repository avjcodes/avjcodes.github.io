<?php
/**
 * Local-only build importer for the Elementor demo sites.
 * Reads _build/site.json and writes pages through Elementor's own document API,
 * so the result opens and edits normally in the Elementor editor.
 * Deleted before any export. Never deploy this file.
 */
if ( ( $_GET['k'] ?? '' ) !== 'local-build' ) { http_response_code( 403 ); exit; }
define( 'WP_ADMIN', false );
require __DIR__ . '/wp-load.php';
header( 'Content-Type: application/json' );

$spec = json_decode( file_get_contents( __DIR__ . '/_build/site.json' ), true );
if ( ! $spec ) { echo json_encode( [ 'error' => 'bad json' ] ); exit; }
wp_set_current_user( 1 );
update_user_meta( 1, 'show_admin_bar_front', 'false' );
$out = [];
$el  = \Elementor\Plugin::$instance;

foreach ( ( $spec['options'] ?? [] ) as $k => $v ) { update_option( $k, $v ); }

if ( ! empty( $spec['kit'] ) ) {
	$kit = $el->kits_manager->get_active_kit();
	$current = $kit->get_settings();
	$kit->save( [ 'settings' => array_merge( is_array( $current ) ? $current : [], $spec['kit'] ) ] );
	$out['kit'] = $kit->get_id();
}

if ( isset( $spec['custom_css'] ) ) {
	$r = wp_update_custom_css_post( $spec['custom_css'] );
	$out['css'] = is_wp_error( $r ) ? $r->get_error_message() : 'ok';
}

foreach ( $spec['pages'] as $p ) {
	$existing = get_page_by_path( $p['slug'], OBJECT, 'page' );
	$id = $existing ? $existing->ID : wp_insert_post( [
		'post_type'   => 'page',
		'post_status' => 'publish',
		'post_title'  => $p['title'],
		'post_name'   => $p['slug'],
	] );
	wp_update_post( [ 'ID' => $id, 'post_title' => $p['title'] ] );
	update_post_meta( $id, '_wp_page_template', $p['template'] ?? 'elementor_canvas' );
	$doc = $el->documents->get( $id, false );
	$doc->set_is_built_with_elementor( true );
	$ok  = $doc->save( [ 'elements' => $p['elements'], 'settings' => $p['settings'] ?? [] ] );
	if ( ! empty( $p['front'] ) ) {
		update_option( 'show_on_front', 'page' );
		update_option( 'page_on_front', $id );
	}
	$out['pages'][ $p['slug'] ] = [ 'id' => $id, 'saved' => (bool) $ok ];
}

$el->files_manager->clear_cache();
echo json_encode( $out );
