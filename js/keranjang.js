/**
 * js/keranjang.js
 * Mengelola halaman keranjang & checkout: ubah jumlah, hapus item, harga grosir otomatis,
 * kode voucher dari config.json, pilihan ongkir, validasi form, dan checkout via WhatsApp.
 */
(function () {
  "use strict";

  const {
    formatRupiah,
    escapeHtml,
    muatConfig,
    hitungHargaSatuan,
    ambilKeranjang,
    simpanKeranjang,
    tampilkanToast
  } = window.TelurQu;

  let configToko = null;
  let voucherAktif = null;
  let ongkirTerpilihId = null;

  function hitungDiskonVoucher(subtotal, voucher) {
    if (!voucher) return 0;
    if (subtotal < Number(voucher.min_belanja || 0)) return 0;
    if (voucher.tipe === "persen") {
      return Math.round((subtotal * Number(voucher.nilai)) / 100);
    }
    return Math.min(subtotal, Number(voucher.nilai) || 0);
  }

  function ambilOpsiOngkirAktif() {
    const daftar = configToko?.ongkir || [];
    if (daftar.length === 0) {
      return { id: "ambil_toko", nama: "Ambil di Toko", biaya: 0, butuh_alamat: false };
    }
    return daftar.find((o) => o.id === ongkirTerpilihId) || daftar[0];
  }

  function hitungRingkasan(items) {
    let subtotal = 0;
    let hematGrosir = 0;

    items.forEach((item) => {
      const calc = hitungHargaSatuan(item.hargaDasar, item.grosir, item.qty);
      subtotal += calc.hargaAktif * item.qty;
      if (calc.isGrosir) {
        hematGrosir += (calc.hargaNormal - calc.hargaAktif) * item.qty;
      }
    });

    // Validasi ulang minimal belanja voucher saat subtotal berubah
    let diskonVoucher = 0;
    let pesanVoucherAuto = "";
    if (voucherAktif) {
      if (subtotal >= Number(voucherAktif.min_belanja || 0)) {
        diskonVoucher = hitungDiskonVoucher(subtotal, voucherAktif);
      } else {
        pesanVoucherAuto = `Voucher ${voucherAktif.kode} butuh min. belanja ${formatRupiah(
          voucherAktif.min_belanja
        )}.`;
      }
    }

    const opsiOngkir = ambilOpsiOngkirAktif();
    const minGratisOngkir = Number(configToko?.gratis_ongkir_min) || 0;
    const dapatGratisOngkir = minGratisOngkir > 0 && subtotal >= minGratisOngkir;
    const biayaOngkir = dapatGratisOngkir ? 0 : Number(opsiOngkir.biaya) || 0;

    const totalAkhir = Math.max(0, subtotal - diskonVoucher + biayaOngkir);

    return {
      subtotal,
      hematGrosir,
      diskonVoucher,
      pesanVoucherAuto,
      opsiOngkir,
      dapatGratisOngkir,
      biayaOngkir,
      totalAkhir
    };
  }

  function renderDaftarItem(items) {
    const listEl = document.getElementById("cart-items-container");
    const emptyEl = document.getElementById("cart-empty-state");
    const contentEl = document.getElementById("cart-main-layout");

    if (!listEl || !emptyEl || !contentEl) return;

    if (items.length === 0) {
      contentEl.hidden = true;
      emptyEl.hidden = false;
      return;
    }

    contentEl.hidden = false;
    emptyEl.hidden = true;

    listEl.innerHTML = items
      .map((item) => {
        const calc = hitungHargaSatuan(item.hargaDasar, item.grosir, item.qty);
        const subtotalItem = calc.hargaAktif * item.qty;
        const hargaHtml = calc.isGrosir
          ? `<span class="price-strike" style="font-size:0.85rem;">${formatRupiah(
              calc.hargaNormal
            )}</span>
             <strong style="color:var(--primary);">${formatRupiah(calc.hargaAktif)}</strong>
             <span class="badge" style="background-color:var(--success-bg);color:var(--success);margin-left:0.35rem;">Grosir -${calc.diskonPersen}%</span>`
          : `<strong style="color:var(--primary);">${formatRupiah(calc.hargaAktif)}</strong>`;

        const infoGrosirKurang =
          !calc.isGrosir && item.grosir && item.grosir.min_qty
            ? `<div style="font-size:0.78rem;color:var(--text-muted);margin-top:0.2rem;">
                 Tambah ${item.grosir.min_qty - item.qty} lagi untuk harga grosir (-${
                item.grosir.diskon_persen
              }%)
               </div>`
            : "";

        return `
          <article class="cart-item" data-item-key="${escapeHtml(item.key)}">
            <img
              src="${escapeHtml(window.TelurQu.aset(item.gambar))}"
              alt="${escapeHtml(item.nama)}"
              class="cart-item-img"
              onerror="window.TelurQu.onImgError(this)"
            />
            <div>
              <div class="cart-item-head">
                <div>
                  <h3 style="font-size:1rem;margin-bottom:0.15rem;">
                    <a href="${window.TelurQu.urlHalaman("produk", "id=" + encodeURIComponent(item.id))}">${escapeHtml(
          item.nama
        )}</a>
                  </h3>
                  <div style="font-size:0.84rem;color:var(--text-muted);">
                    Varian: ${escapeHtml(item.varianNama)}
                  </div>
                  <div style="margin-top:0.25rem;font-size:0.9rem;">
                    ${hargaHtml} <span style="color:var(--text-muted);font-size:0.82rem;">/ ${escapeHtml(
          item.satuan
        )}</span>
                  </div>
                  ${infoGrosirKurang}
                </div>
                <button
                  type="button"
                  class="btn btn-outline btn-sm"
                  data-remove-key="${escapeHtml(item.key)}"
                  aria-label="Hapus ${escapeHtml(item.nama)} dari keranjang"
                  style="color:var(--danger);border-color:var(--border-color);"
                >
                  Hapus
                </button>
              </div>

              <div class="cart-item-controls">
                <div class="qty-control">
                  <button type="button" data-qty-delta="-1" data-key="${escapeHtml(
                    item.key
                  )}" aria-label="Kurangi jumlah ${escapeHtml(item.nama)}">−</button>
                  <input
                    type="number"
                    value="${item.qty}"
                    min="1"
                    max="${item.stok || 999}"
                    data-qty-input="${escapeHtml(item.key)}"
                    aria-label="Jumlah ${escapeHtml(item.nama)}"
                  />
                  <button type="button" data-qty-delta="1" data-key="${escapeHtml(
                    item.key
                  )}" aria-label="Tambah jumlah ${escapeHtml(item.nama)}">+</button>
                </div>
                <strong style="font-family:var(--font-heading);font-size:1rem;">
                  ${formatRupiah(subtotalItem)}
                </strong>
              </div>
            </div>
          </article>
        `;
      })
      .join("");
  }

  function renderOpsiPengiriman() {
    const container = document.getElementById("shipping-options-list");
    if (!container) return;

    const daftar = configToko?.ongkir || [];
    if (!ongkirTerpilihId && daftar.length > 0) {
      ongkirTerpilihId = daftar[0].id;
    }

    container.innerHTML = daftar
      .map((opsi) => {
        const checked = opsi.id === ongkirTerpilihId ? "checked" : "";
        const biayaText = opsi.biaya === 0 ? "Gratis" : formatRupiah(opsi.biaya);
        return `
          <label class="shipping-option">
            <input type="radio" name="metode_ongkir" value="${escapeHtml(opsi.id)}" ${checked} />
            <div class="shipping-option-info">
              <strong>${escapeHtml(opsi.nama)} — ${biayaText}</strong>
              <span>${escapeHtml(opsi.estimasi || "")}</span>
            </div>
          </label>
        `;
      })
      .join("");

    perbaruiKebutuhanAlamat();
  }

  function perbaruiKebutuhanAlamat() {
    const opsi = ambilOpsiOngkirAktif();
    const labelAlamat = document.getElementById("label-alamat");
    const inputAlamat = document.getElementById("checkout-alamat");
    if (!labelAlamat || !inputAlamat) return;

    if (opsi.butuh_alamat) {
      labelAlamat.textContent = "Alamat Pengiriman Lengkap *";
      inputAlamat.placeholder = "Jalan, nomor rumah, RT/RW, kelurahan, kecamatan, kota";
    } else {
      labelAlamat.textContent = "Alamat / Keterangan (Opsional untuk Ambil di Toko)";
      inputAlamat.placeholder = "Ambil langsung di toko (boleh dikosongkan)";
    }
  }

  function renderChipsVoucher() {
    const chipsContainer = document.getElementById("voucher-chips");
    if (!chipsContainer) return;
    const daftar = configToko?.voucher || [];
    chipsContainer.innerHTML = daftar
      .map(
        (v) =>
          `<button type="button" class="voucher-chip" data-voucher-code="${escapeHtml(
            v.kode
          )}" title="${escapeHtml(v.keterangan)}">${escapeHtml(v.kode)}</button>`
      )
      .join("");
  }

  function renderRingkasan(items) {
    const summaryEl = document.getElementById("cart-summary-rows");
    const voucherMsgEl = document.getElementById("voucher-feedback");
    if (!summaryEl) return;

    const r = hitungRingkasan(items);
    window.TelurQuQris?.setTotal(r.totalAkhir);

    if (voucherMsgEl && r.pesanVoucherAuto) {
      voucherMsgEl.textContent = r.pesanVoucherAuto;
      voucherMsgEl.style.color = "var(--danger)";
    }

    const hematRow =
      r.hematGrosir > 0
        ? `<div class="summary-row" style="color:var(--success);">
             <span>Hemat Harga Grosir</span>
             <strong>− ${formatRupiah(r.hematGrosir)}</strong>
           </div>`
        : "";

    const voucherRow =
      r.diskonVoucher > 0 && voucherAktif
        ? `<div class="summary-row" style="color:var(--success);">
             <span>Diskon Voucher (${escapeHtml(voucherAktif.kode)})</span>
             <strong>− ${formatRupiah(r.diskonVoucher)}</strong>
           </div>`
        : "";

    const ongkirText =
      r.biayaOngkir === 0
        ? r.dapatGratisOngkir && r.opsiOngkir.biaya > 0
          ? "Gratis (Promo Min. Belanja)"
          : "Gratis"
        : formatRupiah(r.biayaOngkir);

    summaryEl.innerHTML = `
      <div class="summary-row">
        <span>Subtotal Produk</span>
        <strong>${formatRupiah(r.subtotal)}</strong>
      </div>
      ${hematRow}
      ${voucherRow}
      <div class="summary-row">
        <span>Ongkos Kirim (${escapeHtml(r.opsiOngkir.nama)})</span>
        <strong>${ongkirText}</strong>
      </div>
      <div class="summary-row summary-total" style="padding-top:0.5rem;border-top:1px dashed var(--border-color);">
        <span>Total Pembayaran</span>
        <span>${formatRupiah(r.totalAkhir)}</span>
      </div>
    `;
  }

  function renderSemua() {
    const items = ambilKeranjang();
    renderDaftarItem(items);
    renderRingkasan(items);
  }

  function ubahQtyItem(key, qtyBaru) {
    const items = ambilKeranjang();
    const target = items.find((i) => i.key === key);
    if (!target) return;
    const maxStok = Math.max(1, Number(target.stok) || 999);
    target.qty = Math.min(maxStok, Math.max(1, Number(qtyBaru) || 1));
    simpanKeranjang(items);
    renderSemua();
  }

  function hapusItem(key) {
    const items = ambilKeranjang().filter((i) => i.key !== key);
    simpanKeranjang(items);
    renderSemua();
    tampilkanToast("Produk dihapus dari keranjang.");
  }

  function terapkanVoucher(kodeInput) {
    const kode = String(kodeInput || "").trim().toUpperCase();
    const feedback = document.getElementById("voucher-feedback");
    const btnHapus = document.getElementById("btn-remove-voucher");

    if (!kode) {
      if (feedback) {
        feedback.textContent = "Masukkan kode voucher terlebih dahulu.";
        feedback.style.color = "var(--danger)";
      }
      return;
    }

    const daftar = configToko?.voucher || [];
    const ketemu = daftar.find((v) => v.kode.toUpperCase() === kode);
    if (!ketemu) {
      voucherAktif = null;
      if (feedback) {
        feedback.textContent = `Kode voucher "${kode}" tidak ditemukan.`;
        feedback.style.color = "var(--danger)";
      }
      if (btnHapus) btnHapus.hidden = true;
      renderSemua();
      return;
    }

    const items = ambilKeranjang();
    const subtotal = items.reduce((acc, item) => {
      const calc = hitungHargaSatuan(item.hargaDasar, item.grosir, item.qty);
      return acc + calc.hargaAktif * item.qty;
    }, 0);

    if (subtotal < Number(ketemu.min_belanja || 0)) {
      voucherAktif = null;
      if (feedback) {
        feedback.textContent = `Voucher ${ketemu.kode} berlaku untuk min. belanja ${formatRupiah(
          ketemu.min_belanja
        )}.`;
        feedback.style.color = "var(--danger)";
      }
      if (btnHapus) btnHapus.hidden = true;
      renderSemua();
      return;
    }

    voucherAktif = ketemu;
    if (feedback) {
      feedback.textContent = `✓ Voucher ${ketemu.kode} aktif: ${ketemu.keterangan}`;
      feedback.style.color = "var(--success)";
    }
    if (btnHapus) btnHapus.hidden = false;
    renderSemua();
  }

  function setErrorField(inputId, errorId, pesan) {
    const input = document.getElementById(inputId);
    const err = document.getElementById(errorId);
    if (input) input.classList.toggle("is-invalid", Boolean(pesan));
    if (input) input.setAttribute("aria-invalid", pesan ? "true" : "false");
    if (err) err.textContent = pesan || "";
  }

  function validasiCheckout() {
    const nama = (document.getElementById("checkout-nama")?.value || "").trim();
    const hpRaw = (document.getElementById("checkout-hp")?.value || "").trim();
    const alamat = (document.getElementById("checkout-alamat")?.value || "").trim();
    const opsiOngkir = ambilOpsiOngkirAktif();

    let valid = true;
    let firstInvalidId = null;

    if (nama.length < 3) {
      setErrorField("checkout-nama", "err-nama", "Nama lengkap minimal 3 karakter.");
      valid = false;
      firstInvalidId = firstInvalidId || "checkout-nama";
    } else {
      setErrorField("checkout-nama", "err-nama", "");
    }

    const hpClean = hpRaw.replace(/[\s\-().]/g, "");
    const regexHp = /^(\+62|62|0)8[1-9][0-9]{7,11}$/;
    if (!regexHp.test(hpClean)) {
      setErrorField(
        "checkout-hp",
        "err-hp",
        "Masukkan nomor HP/WhatsApp Indonesia yang valid (contoh: 081234567890)."
      );
      valid = false;
      firstInvalidId = firstInvalidId || "checkout-hp";
    } else {
      setErrorField("checkout-hp", "err-hp", "");
    }

    if (opsiOngkir.butuh_alamat && alamat.length < 10) {
      setErrorField(
        "checkout-alamat",
        "err-alamat",
        "Mohon isi alamat pengiriman lengkap minimal 10 karakter."
      );
      valid = false;
      firstInvalidId = firstInvalidId || "checkout-alamat";
    } else {
      setErrorField("checkout-alamat", "err-alamat", "");
    }

    if (!valid && firstInvalidId) {
      document.getElementById(firstInvalidId)?.focus();
    }

    return valid;
  }

  function kirimPesananWhatsApp(e) {
    e.preventDefault();
    const items = ambilKeranjang();
    if (items.length === 0) {
      tampilkanToast("Keranjang belanja masih kosong.");
      return;
    }

    if (!validasiCheckout()) return;

    const nama = document.getElementById("checkout-nama").value.trim();
    const hp = document.getElementById("checkout-hp").value.trim();
    const alamat = document.getElementById("checkout-alamat").value.trim();
    const catatan = (document.getElementById("checkout-catatan")?.value || "").trim();

    const r = hitungRingkasan(items);

    const daftarItemTeks = items
      .map((item, idx) => {
        const calc = hitungHargaSatuan(item.hargaDasar, item.grosir, item.qty);
        const grosirTag = calc.isGrosir ? " [Harga Grosir]" : "";
        return `${idx + 1}. ${item.nama} (${item.varianNama}) x ${item.qty} @ ${formatRupiah(
          calc.hargaAktif
        )}${grosirTag} = *${formatRupiah(calc.hargaAktif * item.qty)}*`;
      })
      .join("\n");

    const barisDiskon =
      r.diskonVoucher > 0 && voucherAktif
        ? `Diskon Voucher (${voucherAktif.kode}): -${formatRupiah(r.diskonVoucher)}\n`
        : "";

    const teksOngkir =
      r.biayaOngkir === 0
        ? r.dapatGratisOngkir && r.opsiOngkir.biaya > 0
          ? "Gratis (Promo Min. Belanja)"
          : "Gratis"
        : formatRupiah(r.biayaOngkir);

    const alamatFinal = r.opsiOngkir.butuh_alamat
      ? alamat
      : alamat || "Ambil sendiri di toko";

    const pesan = [
      `Halo *${configToko.nama_toko}*, saya ingin memesan telur:`,
      "",
      "*Daftar Pesanan:*",
      daftarItemTeks,
      "",
      `Subtotal: ${formatRupiah(r.subtotal)}`,
      barisDiskon + `Pengiriman (${r.opsiOngkir.nama}): ${teksOngkir}`,
      `*Total Pembayaran: ${formatRupiah(r.totalAkhir)}*`,
      window.TelurQuQris ? window.TelurQuQris.teksMetode() : null,
      "",
      "*Data Pembeli:*",
      `Nama: ${nama}`,
      `No. HP: ${hp}`,
      `Alamat: ${alamatFinal}`,
      catatan ? `Catatan: ${catatan}` : null
    ]
      .filter((baris) => baris !== null)
      .join("\n");

    const urlWa = `https://wa.me/${encodeURIComponent(
      configToko.nomor_wa
    )}?text=${encodeURIComponent(pesan)}`;
    window.open(urlWa, "_blank", "noopener,noreferrer");
  }

  async function initKeranjang() {
    if (!document.getElementById("cart-items-container")) return;

    configToko = await muatConfig();
    renderOpsiPengiriman();
    renderChipsVoucher();
    renderSemua();

    const listEl = document.getElementById("cart-items-container");
    listEl.addEventListener("click", (e) => {
      const btnHapus = e.target.closest("[data-remove-key]");
      if (btnHapus) {
        hapusItem(btnHapus.getAttribute("data-remove-key"));
        return;
      }
      const btnDelta = e.target.closest("[data-qty-delta]");
      if (btnDelta) {
        const key = btnDelta.getAttribute("data-key");
        const delta = Number(btnDelta.getAttribute("data-qty-delta"));
        const target = ambilKeranjang().find((i) => i.key === key);
        if (target) ubahQtyItem(key, Number(target.qty) + delta);
      }
    });

    listEl.addEventListener("change", (e) => {
      const input = e.target.closest("[data-qty-input]");
      if (!input) return;
      ubahQtyItem(input.getAttribute("data-qty-input"), input.value);
    });

    document.getElementById("btn-clear-cart")?.addEventListener("click", () => {
      simpanKeranjang([]);
      voucherAktif = null;
      renderSemua();
      tampilkanToast("Keranjang dikosongkan.");
    });

    document.getElementById("shipping-options-list")?.addEventListener("change", (e) => {
      if (e.target.name === "metode_ongkir") {
        ongkirTerpilihId = e.target.value;
        perbaruiKebutuhanAlamat();
        renderRingkasan(ambilKeranjang());
      }
    });

    const inputVoucher = document.getElementById("voucher-input");
    document.getElementById("btn-apply-voucher")?.addEventListener("click", () => {
      terapkanVoucher(inputVoucher?.value);
    });

    document.getElementById("voucher-chips")?.addEventListener("click", (e) => {
      const chip = e.target.closest("[data-voucher-code]");
      if (!chip || !inputVoucher) return;
      const kode = chip.getAttribute("data-voucher-code");
      inputVoucher.value = kode;
      terapkanVoucher(kode);
    });

    document.getElementById("btn-remove-voucher")?.addEventListener("click", () => {
      voucherAktif = null;
      if (inputVoucher) inputVoucher.value = "";
      const feedback = document.getElementById("voucher-feedback");
      if (feedback) feedback.textContent = "";
      document.getElementById("btn-remove-voucher").hidden = true;
      renderSemua();
    });

    document
      .getElementById("checkout-form")
      ?.addEventListener("submit", kirimPesananWhatsApp);
  }

  document.addEventListener("DOMContentLoaded", initKeranjang);
})();
