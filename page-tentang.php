<?php
/** Template: tentang */
get_header();
?>

<main id="main-content">
    <section class="page-banner">
      <div class="container">
        <nav class="breadcrumb" aria-label="Breadcrumb">
          <a href="<?php echo esc_url(telurqu_url('beranda')); ?>">Beranda</a>
          <span aria-hidden="true">/</span>
          <span aria-current="page">Tentang &amp; Tips</span>
        </nav>
        <h1>Tentang <span data-store-name>TelurQu Nusantara</span></h1>
        <p style="color:var(--text-secondary);margin:0;">Profil usaha UKM telur lokal, panduan penyimpanan telur, serta jawaban pertanyaan pelanggan.</p>
      </div>
    </section>

    <!-- Profil UKM & Kontak -->
    <section class="section">
      <div class="container">
        <div class="about-grid">
          <article class="panel-card">
            <h2>Kisah &amp; Komitmen UKM Kami</h2>
            <p>
              <strong data-store-name>TelurQu Nusantara</strong> lahir dari keinginan sederhana untuk mempertemukan
              peternak telur lokal Indonesia dengan keluarga dan pelaku usaha makanan secara langsung tanpa rantai distribusi yang panjang.
            </p>
            <p>
              Setiap pagi, mitra peternak kami memanen telur ayam ras, kampung, bebek, hingga telur omega-3 dan organik,
              lalu melalui proses penyortiran cangkang dan penimbangan agar kualitas yang sampai ke dapur maupun warung Anda selalu seragam.
            </p>
            <p style="margin-bottom:0;">
              Kami melayani pembelian eceran rumah tangga mulai dari satuan butir/kilogram, hingga suplai rutin mingguan dalam kemasan tray dan peti kayu bagi reseller, warung sembako, bakery, dan usaha katering.
            </p>
          </article>

          <aside class="panel-card" aria-labelledby="heading-kontak-kami">
            <h2 id="heading-kontak-kami">Kontak &amp; Lokasi Toko</h2>
            <div id="tentang-kontak">
              <p>Memuat informasi kontak toko...</p>
            </div>
          </aside>
        </div>
      </div>
    </section>

    <!-- Tips Menyimpan Telur -->
    <section class="section section-cream" aria-labelledby="heading-tips">
      <div class="container">
        <div class="section-header">
          <h2 id="heading-tips">Tips Menyimpan Telur Agar Awet &amp; Segar</h2>
          <p>Ikuti panduan sederhana berikut untuk menjaga kualitas kuning dan putih telur hingga berminggu-minggu.</p>
        </div>

        <div class="tips-grid">
          <article class="feature-card">
            <div class="feature-icon" aria-hidden="true">❄️</div>
            <h3>1. Jangan Dicuci Sebelum Disimpan</h3>
            <p>Cangkang telur memiliki lapisan pelindung alami (bloom) yang menahan bakteri. Cukup lap kering bila kotor dan cuci sesaat sebelum dimasak.</p>
          </article>

          <article class="feature-card">
            <div class="feature-icon" aria-hidden="true">⬇️</div>
            <h3>2. Posisikan Ujung Lancip di Bawah</h3>
            <p>Simpan telur dengan bagian tumpul menghadap ke atas agar kantong udara tetap berada di atas dan kuning telur tidak bergeser.</p>
          </article>

          <article class="feature-card">
            <div class="feature-icon" aria-hidden="true">🧊</div>
            <h3>3. Hindari Pintu Kulkas</h3>
            <p>Simpan telur di rak bagian dalam kulkas (suhu stabil 4°C) bukan di rak pintu kulkas yang suhunya sering berubah saat dibuka-tutup.</p>
          </article>
        </div>
      </div>
    </section>

    <!-- FAQ -->
    <section class="section" aria-labelledby="heading-faq">
      <div class="container">
        <div class="section-header">
          <h2 id="heading-faq">Pertanyaan yang Sering Diajukan (FAQ)</h2>
          <p>Informasi seputar pemesanan, harga grosir, dan jaminan pengiriman.</p>
        </div>

        <div id="faq-list" class="faq-list">
          <div class="faq-item is-open">
            <button type="button" class="faq-question" aria-expanded="true">
              <span>Bagaimana cara mendapatkan harga grosir untuk warung atau usaha kue?</span>
              <span class="faq-icon" aria-hidden="true">+</span>
            </button>
            <div class="faq-answer">
              Harga grosir otomatis aktif saat Anda membeli mencapai jumlah minimal masing-masing produk (misalnya minimal 3 atau 5 tray/kg/peti). Potongan harga langsung terlihat di halaman produk maupun keranjang belanja.
            </div>
          </div>

          <div class="faq-item">
            <button type="button" class="faq-question" aria-expanded="false">
              <span>Bagaimana jika ada telur yang pecah saat pengiriman kurir?</span>
              <span class="faq-icon" aria-hidden="true">+</span>
            </button>
            <div class="faq-answer">
              Kami selalu mengemas telur menggunakan tray tebal dan peti kayu untuk pengiriman kargo. Bila ada telur yang pecah saat diterima, cukup kirimkan foto/video unboxing via WhatsApp di hari yang sama untuk penggantian atau potongan di pesanan berikutnya.
            </div>
          </div>

          <div class="faq-item">
            <button type="button" class="faq-question" aria-expanded="false">
              <span>Apakah bisa memesan dulu lalu mengambil langsung di toko?</span>
              <span class="faq-icon" aria-hidden="true">+</span>
            </button>
            <div class="faq-answer">
              Bisa! Pada halaman Keranjang &amp; Checkout, pilih metode pengiriman <strong>"Ambil di Toko (Self Pickup)"</strong> dengan biaya Rp 0. Pesanan Anda akan kami siapkan dalam waktu sekitar 1 jam.
            </div>
          </div>

          <div class="faq-item">
            <button type="button" class="faq-question" aria-expanded="false">
              <span>Apakah melayani pengiriman luar kota?</span>
              <span class="faq-icon" aria-hidden="true">+</span>
            </button>
            <div class="faq-answer">
              Ya, kami melayani pengiriman luar kota khususnya area Jabodetabek dan Pulau Jawa menggunakan kargo peti kayu aman dengan estimasi tiba 1–3 hari kerja.
            </div>
          </div>
        </div>
      </div>
    </section>
  </main>

<?php get_footer();
