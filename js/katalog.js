/**
 * js/katalog.js
 * Mengelola halaman katalog: fetch produk, pencarian teks, filter kategori,
 * filter rentang harga, pengurutan, status stok habis, dan tampilan kosong.
 */
(function () {
  "use strict";

  const {
    escapeHtml,
    muatProduk,
    renderKartuProduk,
    pasangAksiKartuProduk,
    renderSkeletonCards,
    renderErrorState
  } = window.TelurQu;

  let semuaProduk = [];

  function ambilFilterDariUrl() {
    const params = new URLSearchParams(window.location.search);
    return {
      kategori: params.get("kategori") || "semua",
      cari: params.get("q") || ""
    };
  }

  function isiOpsiKategori(selectEl, produk, selectedKategori) {
    if (!selectEl) return;
    const daftarKategori = Array.from(new Set(produk.map((p) => p.kategori))).sort();
    selectEl.innerHTML =
      `<option value="semua">Semua Kategori</option>` +
      daftarKategori
        .map(
          (kat) =>
            `<option value="${escapeHtml(kat)}" ${
              kat === selectedKategori ? "selected" : ""
            }>${escapeHtml(kat)}</option>`
        )
        .join("");
  }

  function cocokRentangHarga(harga, rentang) {
    const nilai = Number(harga) || 0;
    if (rentang === "bawah-30") return nilai < 30000;
    if (rentang === "30-75") return nilai >= 30000 && nilai <= 75000;
    if (rentang === "atas-75") return nilai > 75000;
    return true;
  }

  function urutkanProduk(daftar, mode) {
    const hasil = daftar.slice();
    if (mode === "termurah") {
      hasil.sort((a, b) => Number(a.harga) - Number(b.harga));
    } else if (mode === "termahal") {
      hasil.sort((a, b) => Number(b.harga) - Number(a.harga));
    } else if (mode === "az") {
      hasil.sort((a, b) => a.nama.localeCompare(b.nama, "id"));
    } else {
      // Default: terlaris
      hasil.sort((a, b) => (Number(b.terjual) || 0) - (Number(a.terjual) || 0));
    }
    return hasil;
  }

  function renderDaftarKatalog() {
    const grid = document.getElementById("catalog-grid");
    const countEl = document.getElementById("catalog-count");
    const inputCari = document.getElementById("filter-search");
    const selectKategori = document.getElementById("filter-category");
    const selectHarga = document.getElementById("filter-price");
    const selectUrut = document.getElementById("filter-sort");

    if (!grid) return;

    const kataKunci = (inputCari?.value || "").trim().toLowerCase();
    const kategori = selectKategori?.value || "semua";
    const rentangHarga = selectHarga?.value || "semua";
    const urutan = selectUrut?.value || "terlaris";

    const tersaring = semuaProduk.filter((item) => {
      const cocokTeks =
        !kataKunci ||
        item.nama.toLowerCase().includes(kataKunci) ||
        item.deskripsi.toLowerCase().includes(kataKunci) ||
        item.kategori.toLowerCase().includes(kataKunci);

      const cocokKategori = kategori === "semua" || item.kategori === kategori;
      const cocokHarga = cocokRentangHarga(item.harga, rentangHarga);

      return cocokTeks && cocokKategori && cocokHarga;
    });

    const terurut = urutkanProduk(tersaring, urutan);

    if (countEl) {
      countEl.textContent = `Menampilkan ${terurut.length} dari ${semuaProduk.length} produk telur`;
    }

    if (terurut.length === 0) {
      grid.className = "";
      grid.innerHTML = `
        <div class="state-box">
          <div class="state-emoji" aria-hidden="true">🥚</div>
          <h3>Produk Tidak Ditemukan</h3>
          <p>Maaf, tidak ada produk telur yang sesuai dengan kata kunci atau filter yang Anda pilih.</p>
          <button type="button" class="btn btn-primary" id="btn-reset-filter">Reset Semua Filter</button>
        </div>
      `;
      const btnReset = document.getElementById("btn-reset-filter");
      if (btnReset) {
        btnReset.addEventListener("click", () => {
          if (inputCari) inputCari.value = "";
          if (selectKategori) selectKategori.value = "semua";
          if (selectHarga) selectHarga.value = "semua";
          if (selectUrut) selectUrut.value = "terlaris";
          renderDaftarKatalog();
        });
      }
      return;
    }

    grid.className = "product-grid";
    grid.innerHTML = terurut.map(renderKartuProduk).join("");
  }

  async function initKatalog() {
    const grid = document.getElementById("catalog-grid");
    if (!grid) return;

    const inputCari = document.getElementById("filter-search");
    const selectKategori = document.getElementById("filter-category");
    const selectHarga = document.getElementById("filter-price");
    const selectUrut = document.getElementById("filter-sort");
    const btnResetToolbar = document.getElementById("btn-reset-toolbar");

    renderSkeletonCards(grid, 8);

    try {
      semuaProduk = await muatProduk();
      const awal = ambilFilterDariUrl();
      isiOpsiKategori(selectKategori, semuaProduk, awal.kategori);
      if (inputCari && awal.cari) inputCari.value = awal.cari;

      renderDaftarKatalog();
      pasangAksiKartuProduk(grid, semuaProduk);

      [inputCari, selectKategori, selectHarga, selectUrut].forEach((el) => {
        if (!el) return;
        const eventName = el.tagName === "INPUT" ? "input" : "change";
        el.addEventListener(eventName, renderDaftarKatalog);
      });

      if (btnResetToolbar) {
        btnResetToolbar.addEventListener("click", () => {
          if (inputCari) inputCari.value = "";
          if (selectKategori) selectKategori.value = "semua";
          if (selectHarga) selectHarga.value = "semua";
          if (selectUrut) selectUrut.value = "terlaris";
          renderDaftarKatalog();
        });
      }
    } catch (err) {
      grid.className = "";
      renderErrorState(grid, err.message);
    }
  }

  document.addEventListener("DOMContentLoaded", initKatalog);
})();
