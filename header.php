<!DOCTYPE html>
<html <?php language_attributes(); ?>>
<head>
  <meta charset="<?php bloginfo('charset'); ?>" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <?php wp_head(); ?>
</head>
<body <?php body_class(); ?> data-page="<?php echo esc_attr(telurqu_current_page()); ?>">
<?php wp_body_open(); ?>
  <a class="skip-link" href="#main-content">Lewati ke konten utama</a>

  <header id="site-header" class="site-header"></header>
