<?php
/** Template: beranda */
get_header();
?>

<main id="main-content">
    <!-- Hero Section -->
    <section class="hero">
      <div class="container">
        <div class="hero-grid">
          <div>
            <span class="hero-pill">🥚 Panen Pagi Hari • Ecer &amp; Grosir</span>
            <h1>
              Telur Segar dari Peternak di <span data-store-name>TelurQu Nusantara</span>
            </h1>
            <p class="hero-desc">
              Pilihan lengkap mulai dari telur ayam ras, kampung asli, bebek, puyuh, telur asin,
              omega-3, organik, hingga telur curah peti kayu untuk warung dan usaha kuliner Anda.
            </p>
            <div class="hero-cta">
              <a href="<?php echo esc_url(telurqu_url('katalog')); ?>" class="btn btn-primary">Belanja di Katalog</a>
              <a id="hero-wa-btn" href="https://wa.me/6285342910776" target="_blank" rel="noopener noreferrer" class="btn btn-wa">
                💬 Pesan via WhatsApp
              </a>
            </div>
            <div class="hero-stats">
              <div class="hero-stat">
                <strong><span data-count="16">16</span>+ Jenis</strong>
                <span>Pilihan Telur Lengkap</span>
              </div>
              <div class="hero-stat">
                <strong>Segar Harian</strong>
                <span>Panen Langsung Kandang</span>
              </div>
              <div class="hero-stat">
                <strong>Harga Grosir</strong>
                <span>Otomatis Turun di Keranjang</span>
              </div>
            </div>
          </div>

          <div class="hero-visual">
            <div class="hero-float">
              <div class="hero-photo">
                <img
                  src="<?php echo esc_url(telurqu_asset('images/hero-telur.jpg')); ?>"
                  alt="Aneka telur segar: ayam ras cokelat dan putih, telur bebek, telur kampung, telur puyuh, dan telur rebus terbelah"
                  width="960"
                  height="720"
                  fetchpriority="high"
                />
                <span class="hero-photo-shine" aria-hidden="true"></span>
                <span class="hero-chip chip-1">🌅 Panen Pagi Ini</span>
                <span class="hero-chip chip-2">★ 4.9 Rating Pelanggan</span>
                <span class="hero-chip chip-3">🚚 Antar Hari Ini</span>
              </div>
            </div>
            <div class="hero-promo-tag">
              🎟️ Gunakan kode voucher <strong>TELURHEMAT10</strong> di halaman keranjang untuk diskon 10%!
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Kategori Jenis Telur -->
    <section class="section" aria-labelledby="heading-kategori">
      <div class="container">
        <div class="section-header">
          <h2 id="heading-kategori">Pilih Kategori Telur</h2>
          <p>Klik kategori di bawah ini untuk langsung menyaring jenis telur sesuai kebutuhan dapur atau bisnis Anda.</p>
        </div>

        <div class="category-grid">
          <a href="<?php echo esc_url(telurqu_url('katalog', 'kategori=Ayam%20Ras')); ?>" class="category-card">
            <div class="category-emoji" aria-hidden="true">🥚</div>
            <h3>Ayam Ras</h3>
            <span>Putih &amp; Cokelat</span>
          </a>
          <a href="<?php echo esc_url(telurqu_url('katalog', 'kategori=Ayam%20Kampung')); ?>" class="category-card">
            <div class="category-emoji" aria-hidden="true">🐓</div>
            <h3>Ayam Kampung</h3>
            <span>Asli &amp; Arab</span>
          </a>
          <a href="<?php echo esc_url(telurqu_url('katalog', 'kategori=Bebek%20%26%20Puyuh')); ?>" class="category-card">
            <div class="category-emoji" aria-hidden="true">🦆</div>
            <h3>Bebek &amp; Puyuh</h3>
            <span>Segar Angon</span>
          </a>
          <a href="<?php echo esc_url(telurqu_url('katalog', 'kategori=Olahan')); ?>" class="category-card">
            <div class="category-emoji" aria-hidden="true">🧂</div>
            <h3>Telur Olahan</h3>
            <span>Asin &amp; Pindang</span>
          </a>
          <a href="<?php echo esc_url(telurqu_url('katalog', 'kategori=Omega-3%20%26%20Organik')); ?>" class="category-card">
            <div class="category-emoji" aria-hidden="true">🌿</div>
            <h3>Omega-3 &amp; Organik</h3>
            <span>Sehat &amp; Alami</span>
          </a>
          <a href="<?php echo esc_url(telurqu_url('katalog', 'kategori=Grosir%20%26%20Curah')); ?>" class="category-card">
            <div class="category-emoji" aria-hidden="true">📦</div>
            <h3>Grosir &amp; Curah</h3>
            <span>Warung &amp; Bakery</span>
          </a>
        </div>
      </div>
    </section>

    <!-- Produk Terlaris -->
    <section class="section section-cream" aria-labelledby="heading-terlaris">
      <div class="container">
        <div class="section-header-row">
          <div>
            <h2 id="heading-terlaris">Produk Telur Terlaris</h2>
            <p style="margin:0;color:var(--text-secondary);">Pilihan favorit ibu rumah tangga, warung sembako, hingga pemilik usaha kuliner.</p>
          </div>
          <a href="<?php echo esc_url(telurqu_url('katalog')); ?>" class="btn btn-secondary">Lihat Semua Produk →</a>
        </div>

        <div id="best-sellers-grid" class="product-grid" aria-live="polite"></div>
      </div>
    </section>

    <!-- Keunggulan Toko -->
    <section class="section" aria-labelledby="heading-keunggulan">
      <div class="container">
        <div class="section-header">
          <h2 id="heading-keunggulan">Mengapa Belanja di <span data-store-name>TelurQu Nusantara</span>?</h2>
          <p>Kami menjaga rantai pasok singkat agar kesegaran, kebersihan cangkang, dan harga tetap bersahabat.</p>
        </div>

        <div class="features-grid">
          <article class="feature-card">
            <div class="feature-icon" aria-hidden="true">🌅</div>
            <h3>Segar Dipanen Harian</h3>
            <p>Telur disortir setiap pagi dari kandang mitra terpercaya sehingga kesegaran putih dan kuning telur terjaga.</p>
          </article>
          <article class="feature-card">
            <div class="feature-icon" aria-hidden="true">🤝</div>
            <h3>Langsung dari Peternak</h3>
            <p>Bermitra langsung dengan peternak rakyat di Jawa Barat dan Jawa Tengah tanpa rantai tengkulak panjang.</p>
          </article>
          <article class="feature-card">
            <div class="feature-icon" aria-hidden="true">💰</div>
            <h3>Harga Grosir Otomatis</h3>
            <p>Beli lebih banyak untuk stok warung atau katering, sistem keranjang otomatis menurunkan harga per satuan.</p>
          </article>
          <article class="feature-card">
            <div class="feature-icon" aria-hidden="true">🛡️</div>
            <h3>Kemasan Aman Anti Pecah</h3>
            <p>Pengiriman memakai egg tray tebal dan peti kayu khusus agar telur tiba utuh hingga ke tangan Anda.</p>
          </article>
        </div>
      </div>
    </section>

    <!-- Testimoni -->
    <section class="section section-cream" aria-labelledby="heading-testimoni">
      <div class="container">
        <div class="section-header">
          <h2 id="heading-testimoni">Kata Pelanggan Kami</h2>
          <p>Dipercaya oleh keluarga, warung kelontong, hingga pelaku UMKM makanan.</p>
        </div>

        <div class="testimonials-grid">
          <article class="testimonial-card">
            <p class="testimonial-quote">
              "Telur ayam ras dan omega-3 nya selalu segar, kuning telurnya cerah dan tidak amis. Pengiriman dalam kota cepat banget dan tidak ada yang retak."
            </p>
            <div class="testimonial-author">
              <div class="author-avatar" aria-hidden="true">SR</div>
              <div>
                <strong>Ibu Sari Rahmawati</strong>
                <span>Pelanggan Rumah Tangga • Depok</span>
              </div>
            </div>
          </article>

          <article class="testimonial-card">
            <p class="testimonial-quote">
              "Setiap minggu saya ambil telur curah peti kayu untuk warung sembako. Dapat potongan harga grosir otomatis dan ukurannya konsisten."
            </p>
            <div class="testimonial-author">
              <div class="author-avatar" aria-hidden="true">HS</div>
              <div>
                <strong>Pak Hendra Susanto</strong>
                <span>Pemilik Warung Sembako • Bogor</span>
              </div>
            </div>
          </article>

          <article class="testimonial-card">
            <p class="testimonial-quote">
              "Untuk usaha martabak dan kue kering, telur bebek angon serta telur putihnya sangat bagus kualitasnya. Pesan via WhatsApp juga praktis."
            </p>
            <div class="testimonial-author">
              <div class="author-avatar" aria-hidden="true">DN</div>
              <div>
                <strong>Mbak Dina Nurhayati</strong>
                <span>Usaha Kue &amp; Katering • Jakarta</span>
              </div>
            </div>
          </article>
        </div>
      </div>
    </section>
  </main>

<?php get_footer();
