<?php
/* Demo site head tags: meta description and favicon (no SEO plugin needed for one page). */
add_action( 'wp_head', function () {
	$desc = get_option( 'demo_meta_description' );
	if ( $desc ) {
		echo '<meta name="description" content="' . esc_attr( $desc ) . '">' . "\n";
	}
	$icon = get_option( 'demo_favicon_svg' );
	if ( $icon ) {
		echo '<link rel="icon" href="data:image/svg+xml,' . rawurlencode( $icon ) . '">' . "\n";
	}
}, 1 );
