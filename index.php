<?php
/** Cadangan untuk halaman/tulisan WordPress biasa (di luar halaman toko). */
get_header();
?>
<main id="main-content">
  <section class="section">
    <div class="container" style="max-width:820px;">
      <?php if (have_posts()) : while (have_posts()) : the_post(); ?>
        <article <?php post_class('panel-card'); ?> style="margin-bottom:1.25rem;">
          <h1 style="font-size:1.6rem;"><?php the_title(); ?></h1>
          <div><?php the_content(); ?></div>
        </article>
      <?php endwhile; else : ?>
        <div class="state-box"><h3>Halaman tidak ditemukan</h3>
          <p>Konten yang Anda cari tidak tersedia.</p>
          <a class="btn btn-primary" href="<?php echo esc_url(telurqu_url('katalog')); ?>">Lihat Katalog Telur</a></div>
      <?php endif; ?>
    </div>
  </section>
</main>
<?php get_footer();
