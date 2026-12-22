<?php
/** Template: katalog */
get_header();
?>

<main id="main-content">
    <section class="page-banner">
      <div class="container">
        <nav class="breadcrumb" aria-label="Breadcrumb">
          <a href="<?php echo esc_url(telurqu_url('beranda')); ?>">Beranda</a>
          <span aria-hidden="true">/</span>
          <span aria-current="page">Katalog Telur</span>
        </nav>
        <h1>Katalog Produk Telur Segar</h1>
        <p style="color:var(--text-secondary);margin:0;">Temukan berbagai jenis telur pilihan dengan harga eceran maupun grosir.</p>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="filters-panel" role="search" aria-label="Filter dan Pencarian Produk">
          <div class="filters-grid">
            <div class="field-group">
              <label for="filter-search">Cari Produk Telur</label>
              <input
                type="search"
                id="filter-search"
                class="input-control"
                placeholder="Cari misalnya: kampung, asin, omega, peti..."
              />
            </div>

            <div class="field-group">
              <label for="filter-category">Kategori</label>
              <select id="filter-category" class="input-control">
                <option value="semua">Semua Kategori</option>
              </select>
            </div>

            <div class="field-group">
              <label for="filter-price">Rentang Harga</label>
              <select id="filter-price" class="input-control">
                <option value="semua">Semua Harga</option>
                <option value="bawah-30">Di bawah Rp 30.000</option>
                <option value="30-75">Rp 30.000 – Rp 75.000</option>
                <option value="atas-75">Di atas Rp 75.000</option>
              </select>
            </div>

            <div class="field-group">
              <label for="filter-sort">Urutkan</label>
              <select id="filter-sort" class="input-control">
                <option value="terlaris">Terlaris</option>
                <option value="termurah">Harga Termurah</option>
                <option value="termahal">Harga Termahal</option>
                <option value="az">Nama A – Z</option>
              </select>
            </div>
          </div>
        </div>

        <div class="catalog-toolbar">
          <span id="catalog-count" aria-live="polite">Memuat produk...</span>
          <button type="button" id="btn-reset-toolbar" class="btn btn-outline btn-sm">Reset Filter</button>
        </div>

        <div id="catalog-grid" class="product-grid" aria-live="polite"></div>
      </div>
    </section>
  </main>

<?php get_footer();
