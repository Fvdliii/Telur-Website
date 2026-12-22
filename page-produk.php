<?php
/** Template: produk */
get_header();
?>

<main id="main-content">
    <section class="page-banner">
      <div class="container">
        <nav class="breadcrumb" aria-label="Breadcrumb">
          <a href="<?php echo esc_url(telurqu_url('beranda')); ?>">Beranda</a>
          <span aria-hidden="true">/</span>
          <a href="<?php echo esc_url(telurqu_url('katalog')); ?>">Katalog Telur</a>
          <span aria-hidden="true">/</span>
          <span id="breadcrumb-product-name" aria-current="page">Detail Produk</span>
        </nav>
      </div>
    </section>

    <section class="section">
      <div class="container" id="product-detail-container" aria-live="polite">
        <!-- Skeleton awal saat memuat data produk -->
        <div class="detail-grid" aria-hidden="true">
          <div class="skeleton" style="width:100%;aspect-ratio:4/3;border-radius:var(--radius-lg);"></div>
          <div class="panel-card" style="display:flex;flex-direction:column;gap:0.9rem;">
            <div class="skeleton skeleton-line short"></div>
            <div class="skeleton skeleton-line" style="height:28px;"></div>
            <div class="skeleton skeleton-line"></div>
            <div class="skeleton skeleton-line"></div>
            <div class="skeleton skeleton-line short" style="height:44px;"></div>
          </div>
        </div>
      </div>
    </section>

    <section id="related-section" class="section section-cream" hidden aria-labelledby="heading-related">
      <div class="container">
        <div class="section-header">
          <h2 id="heading-related">Produk Terkait Lainnya</h2>
          <p>Pilihan telur lain dalam kategori yang sama.</p>
        </div>
        <div id="related-products-grid" class="product-grid"></div>
      </div>
    </section>
  </main>

<?php get_footer();
