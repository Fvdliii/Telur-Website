/**
 * js/produk.js
 * Mengelola halaman detail produk (produk.html?id=...):
 * menampilkan detail, pilihan varian/satuan, kalkulasi harga grosir real-time,
 * tambah ke keranjang, serta produk terkait.
 */
(function () {
  "use strict";

  const {
    formatRupiah,
    escapeHtml,
    muatProduk,
    hitungHargaSatuan,
    tambahKeKeranjang,
    renderKartuProduk,
    pasangAksiKartuProduk,
    renderErrorState
  } = window.TelurQu;

  function renderProdukTidakDitemukan(container) {
    container.innerHTML = `
      <div class="state-box">
        <div class="state-emoji" aria-hidden="true">🔍</div>
        <h2>Produk Tidak Ditemukan</h2>
        <p>Produk yang Anda cari tidak tersedia atau tautan produk sudah berubah.</p>
        <a href="${window.TelurQu.urlHalaman("katalog")}" class="btn btn-primary">Kembali ke Katalog Telur</a>
      </div>
    `;
  }

  function renderDetailProduk(container, produk) {
    const tersedia = Boolean(produk.tersedia) && Number(produk.stok) > 0;
    const daftarVarian = Array.isArray(produk.varian) ? produk.varian : [];
    let varianAktif = daftarVarian.length > 0 ? daftarVarian[0] : null;
    let jumlah = 1;

    const badgeHtml = produk.badge
      ? `<span class="badge ${
          produk.badge === "Organik"
            ? "badge-organik"
            : produk.badge === "Grosir"
            ? "badge-grosir"
            : ""
        }" style="background-color:var(--primary);color:#fff;">${escapeHtml(produk.badge)}</span>`
      : "";

    const statusBadge = tersedia
      ? `<span class="badge" style="background-color:var(--success-bg);color:var(--success);">✓ Stok Tersedia (${produk.stok})</span>`
      : `<span class="badge" style="background-color:var(--danger-bg);color:var(--danger);">✕ Stok Habis</span>`;

    const varianHtml =
      daftarVarian.length > 0
        ? `
          <div>
            <strong style="font-size:0.92rem;">Pilih Varian / Satuan:</strong>
            <div class="variant-list" id="variant-list" role="radiogroup" aria-label="Pilihan varian produk">
              ${daftarVarian
                .map(
                  (v, idx) => `
                <button
                  type="button"
                  class="variant-btn ${idx === 0 ? "is-selected" : ""}"
                  data-variant-idx="${idx}"
                  aria-pressed="${idx === 0 ? "true" : "false"}"
                >
                  ${escapeHtml(v.nama)} — ${formatRupiah(v.harga)}
                </button>`
                )
                .join("")}
            </div>
          </div>
        `
        : "";

    const infoGrosirHtml =
      produk.grosir && produk.grosir.min_qty
        ? `<div class="grosir-banner" id="grosir-info-banner">
            💡 Beli minimal <strong>${produk.grosir.min_qty}</strong> unit untuk otomatis mendapatkan <strong>Harga Grosir (hemat ${produk.grosir.diskon_persen}%)</strong>!
          </div>`
        : "";

    container.innerHTML = `
      <div class="detail-grid">
        <div class="detail-image-wrap">
          <img
            src="${escapeHtml(window.TelurQu.aset(produk.gambar))}"
            alt="${escapeHtml(produk.nama)}"
            onerror="window.TelurQu.onImgError(this)"
          />
          ${!tersedia ? `<div class="badge-out"><span>Stok Habis</span></div>` : ""}
        </div>

        <div class="detail-info-card">
          <div class="detail-badges">
            ${badgeHtml}
            ${statusBadge}
            <span class="badge" style="background-color:var(--bg-muted);color:var(--text-secondary);">
              ★ ${Number(produk.rating).toFixed(1)} (${produk.terjual || 0} terjual)
            </span>
          </div>

          <p style="font-size:0.85rem;font-weight:700;color:var(--primary);margin-bottom:0.25rem;">
            ${escapeHtml(produk.kategori)}
          </p>
          <h1>${escapeHtml(produk.nama)}</h1>
          <p style="color:var(--text-secondary);">${escapeHtml(produk.deskripsi)}</p>

          <div class="detail-price-box">
            <div id="detail-price-display"></div>
            <div id="detail-subtotal-display" style="font-size:0.9rem;color:var(--text-secondary);margin-top:0.25rem;"></div>
          </div>

          <div class="spec-pills" id="spec-pills"></div>

          ${varianHtml}
          ${infoGrosirHtml}

          <div class="qty-row">
            <div>
              <label for="detail-qty" style="display:block;font-size:0.85rem;font-weight:700;margin-bottom:0.3rem;">Jumlah Pembelian:</label>
              <div class="qty-control">
                <button type="button" id="qty-minus" aria-label="Kurangi jumlah" ${tersedia ? "" : "disabled"}>−</button>
                <input
                  type="number"
                  id="detail-qty"
                  value="1"
                  min="1"
                  max="${Math.max(1, Number(produk.stok) || 1)}"
                  aria-label="Jumlah pembelian"
                  ${tersedia ? "" : "disabled"}
                />
                <button type="button" id="qty-plus" aria-label="Tambah jumlah" ${tersedia ? "" : "disabled"}>+</button>
              </div>
            </div>
          </div>

          <div style="display:flex;flex-wrap:wrap;gap:0.75rem;">
            <button type="button" class="btn btn-primary" id="btn-add-cart" style="flex:1;" ${tersedia ? "" : "disabled"}>
              ${tersedia ? "🛒 Tambah ke Keranjang" : "Stok Habis"}
            </button>
            <a href="${window.TelurQu.urlHalaman("katalog")}" class="btn btn-outline">Lihat Produk Lain</a>
          </div>
        </div>
      </div>
    `;

    const priceDisplay = document.getElementById("detail-price-display");
    const subtotalDisplay = document.getElementById("detail-subtotal-display");
    const specPills = document.getElementById("spec-pills");
    const grosirBanner = document.getElementById("grosir-info-banner");
    const qtyInput = document.getElementById("detail-qty");

    function perbaruiTampilanHarga() {
      const hargaDasar = varianAktif ? varianAktif.harga : produk.harga;
      const satuan = varianAktif ? varianAktif.satuan : produk.satuan;
      const isi = varianAktif ? varianAktif.isi : produk.isi_per_satuan;
      const berat = varianAktif ? varianAktif.berat_gram : produk.berat_gram;

      const calc = hitungHargaSatuan(hargaDasar, produk.grosir, jumlah);
      const total = calc.hargaAktif * jumlah;

      priceDisplay.innerHTML = calc.isGrosir
        ? `<span class="price-strike">${formatRupiah(calc.hargaNormal)}</span>
           <span class="price-now">${formatRupiah(calc.hargaAktif)}</span>
           <span style="font-size:0.9rem;color:var(--text-muted);"> / ${escapeHtml(satuan)}</span>`
        : `<span class="price-now">${formatRupiah(calc.hargaAktif)}</span>
           <span style="font-size:0.9rem;color:var(--text-muted);"> / ${escapeHtml(satuan)}</span>`;

      subtotalDisplay.innerHTML = `Estimasi total (${jumlah} ${escapeHtml(satuan)}): <strong>${formatRupiah(total)}</strong>`;

      specPills.innerHTML = `
        <span class="spec-pill">📦 Isi: ±${isi} butir</span>
        <span class="spec-pill">⚖️ Berat: ${berat >= 1000 ? (berat / 1000).toFixed(1) + " kg" : berat + " gram"}</span>
        <span class="spec-pill">📋 Satuan: ${escapeHtml(satuan)}</span>
      `;

      if (grosirBanner && produk.grosir) {
        if (calc.isGrosir) {
          grosirBanner.innerHTML = `✅ <strong>Harga Grosir Aktif!</strong> Anda hemat ${calc.diskonPersen}% (${formatRupiah(
            (calc.hargaNormal - calc.hargaAktif) * jumlah
          )} lebih murah).`;
        } else {
          const kurang = produk.grosir.min_qty - jumlah;
          grosirBanner.innerHTML = `💡 Beli <strong>${kurang}</strong> lagi (min. ${produk.grosir.min_qty} ${escapeHtml(
            satuan
          )}) untuk otomatis dapat <strong>Harga Grosir hemat ${produk.grosir.diskon_persen}%</strong>!`;
        }
      }
    }

    perbaruiTampilanHarga();

    // Pilih varian
    const variantList = document.getElementById("variant-list");
    if (variantList) {
      variantList.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-variant-idx]");
        if (!btn) return;
        const idx = Number(btn.getAttribute("data-variant-idx"));
        varianAktif = daftarVarian[idx] || null;
        variantList.querySelectorAll(".variant-btn").forEach((el) => {
          el.classList.remove("is-selected");
          el.setAttribute("aria-pressed", "false");
        });
        btn.classList.add("is-selected");
        btn.setAttribute("aria-pressed", "true");
        perbaruiTampilanHarga();
      });
    }

    // Kontrol jumlah
    const maxStok = Math.max(1, Number(produk.stok) || 1);
    document.getElementById("qty-minus")?.addEventListener("click", () => {
      jumlah = Math.max(1, jumlah - 1);
      qtyInput.value = String(jumlah);
      perbaruiTampilanHarga();
    });

    document.getElementById("qty-plus")?.addEventListener("click", () => {
      jumlah = Math.min(maxStok, jumlah + 1);
      qtyInput.value = String(jumlah);
      perbaruiTampilanHarga();
    });

    qtyInput?.addEventListener("input", () => {
      let val = parseInt(qtyInput.value, 10);
      if (isNaN(val) || val < 1) val = 1;
      if (val > maxStok) val = maxStok;
      jumlah = val;
      qtyInput.value = String(jumlah);
      perbaruiTampilanHarga();
    });

    // Tombol tambah ke keranjang
    document.getElementById("btn-add-cart")?.addEventListener("click", () => {
      tambahKeKeranjang(produk, varianAktif, jumlah);
    });
  }

  async function initDetailProduk() {
    const detailContainer = document.getElementById("product-detail-container");
    const relatedSection = document.getElementById("related-section");
    const relatedGrid = document.getElementById("related-products-grid");
    const breadcrumbCurrent = document.getElementById("breadcrumb-product-name");

    if (!detailContainer) return;

    const params = new URLSearchParams(window.location.search);
    const idParam = params.get("id");

    if (!idParam) {
      renderProdukTidakDitemukan(detailContainer);
      return;
    }

    try {
      const daftarProduk = await muatProduk();
      const produk = daftarProduk.find(
        (p) => String(p.id) === String(idParam) || p.slug === idParam
      );

      if (!produk) {
        renderProdukTidakDitemukan(detailContainer);
        return;
      }

      document.title = `${produk.nama} - ${document.title.split(" - ").pop()}`;
      if (breadcrumbCurrent) breadcrumbCurrent.textContent = produk.nama;

      renderDetailProduk(detailContainer, produk);

      // Produk terkait berdasarkan kategori yang sama
      const terkait = daftarProduk
        .filter((p) => p.kategori === produk.kategori && String(p.id) !== String(produk.id))
        .slice(0, 4);

      if (terkait.length > 0 && relatedSection && relatedGrid) {
        relatedSection.hidden = false;
        relatedGrid.innerHTML = terkait.map(renderKartuProduk).join("");
        pasangAksiKartuProduk(relatedGrid, daftarProduk);
      }
    } catch (err) {
      renderErrorState(detailContainer, err.message);
    }
  }

  document.addEventListener("DOMContentLoaded", initDetailProduk);
})();
