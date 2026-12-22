<?php
/** Template: keranjang */
get_header();
?>

<main id="main-content">
    <section class="page-banner">
      <div class="container">
        <nav class="breadcrumb" aria-label="Breadcrumb">
          <a href="<?php echo esc_url(telurqu_url('beranda')); ?>">Beranda</a>
          <span aria-hidden="true">/</span>
          <span aria-current="page">Keranjang &amp; Checkout</span>
        </nav>
        <h1>Keranjang Belanja</h1>
        <p style="color:var(--text-secondary);margin:0;">Periksa pesanan Anda. Pembelian jumlah grosir akan langsung mendapatkan potongan harga.</p>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <!-- Tampilan keranjang kosong -->
        <div id="cart-empty-state" class="state-box" hidden>
          <div class="state-emoji" aria-hidden="true">🛒</div>
          <h2>Keranjang Belanja Masih Kosong</h2>
          <p>Yuk pilih berbagai telur segar di katalog kami untuk kebutuhan rumah tangga maupun usaha Anda.</p>
          <a href="<?php echo esc_url(telurqu_url('katalog')); ?>" class="btn btn-primary">Mulai Belanja Telur</a>
        </div>

        <!-- Tampilan utama keranjang & form checkout -->
        <div id="cart-main-layout" class="cart-layout" hidden>
          <div class="panel-card">
            <div class="section-header-row" style="margin-bottom:1rem;">
              <h2 style="font-size:1.25rem;margin:0;">Daftar Item Pesanan</h2>
              <button type="button" id="btn-clear-cart" class="btn btn-outline btn-sm">Kosongkan Keranjang</button>
            </div>
            <div id="cart-items-container" class="cart-list"></div>
          </div>

          <aside class="panel-card" aria-labelledby="heading-ringkasan">
            <h2 id="heading-ringkasan" style="font-size:1.25rem;">Ringkasan &amp; Checkout</h2>

            <!-- Kode Voucher -->
            <div class="field-group" style="margin-top:0.85rem;">
              <label for="voucher-input">Kode Voucher</label>
              <div class="voucher-row">
                <input
                  type="text"
                  id="voucher-input"
                  class="input-control"
                  placeholder="Contoh: TELURHEMAT10"
                />
                <button type="button" id="btn-apply-voucher" class="btn btn-secondary btn-sm">Pakai</button>
                <button type="button" id="btn-remove-voucher" class="btn btn-outline btn-sm" hidden>Hapus</button>
              </div>
              <div id="voucher-feedback" style="font-size:0.82rem;font-weight:700;" aria-live="polite"></div>
              <div class="voucher-chips" id="voucher-chips" aria-label="Voucher tersedia"></div>
            </div>

            <!-- Pilihan Ongkir -->
            <div class="field-group" style="margin-top:1rem;">
              <span style="font-size:0.85rem;font-weight:700;color:var(--text-secondary);">Metode Pengiriman / Pengambilan</span>
              <div id="shipping-options-list" class="shipping-list"></div>
            </div>

            <!-- Ringkasan Harga -->
            <div id="cart-summary-rows" class="summary-rows"></div>

            <!-- Form Data Pembeli -->
            <form id="checkout-form" class="checkout-form" novalidate>
              <h3 style="font-size:1.05rem;margin-bottom:0.15rem;">Data Pembeli</h3>

              <div class="field-group">
                <label for="checkout-nama">Nama Lengkap *</label>
                <input
                  type="text"
                  id="checkout-nama"
                  class="input-control"
                  placeholder="Contoh: Budi Santoso"
                  required
                />
                <span class="field-error" id="err-nama" role="alert"></span>
              </div>

              <div class="field-group">
                <label for="checkout-hp">Nomor HP / WhatsApp *</label>
                <input
                  type="tel"
                  id="checkout-hp"
                  class="input-control"
                  placeholder="Contoh: 081234567890"
                  required
                />
                <span class="field-error" id="err-hp" role="alert"></span>
              </div>

              <div class="field-group">
                <label for="checkout-alamat" id="label-alamat">Alamat Pengiriman *</label>
                <textarea
                  id="checkout-alamat"
                  class="input-control"
                  rows="3"
                  placeholder="Jalan, nomor rumah, RT/RW, kelurahan, kecamatan, kota"
                ></textarea>
                <span class="field-error" id="err-alamat" role="alert"></span>
              </div>

              <div class="field-group">
                <label for="checkout-catatan">Catatan Pesanan (Opsional)</label>
                <input
                  type="text"
                  id="checkout-catatan"
                  class="input-control"
                  placeholder="Misal: kirim pagi hari, atau minta packing peti kayu"
                />
              </div>

              <div class="field-group">
                <span style="font-size:0.85rem;font-weight:700;color:var(--text-secondary);">Metode Pembayaran</span>
                <div id="payment-options" class="shipping-list"></div>
                <div id="qris-panel" class="qris-panel" hidden></div>
              </div>

              <button type="submit" class="btn btn-wa btn-block" style="margin-top:0.35rem;">
                💬 Pesan via WhatsApp Sekarang
              </button>
            </form>
          </aside>
        </div>
      </div>
    </section>
  </main>

<?php get_footer();
