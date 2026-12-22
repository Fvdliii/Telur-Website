/**
 * js/app.js
 * Modul utama: konfigurasi toko, helper Rupiah, keranjang (localStorage),
 * mode gelap/terang, navbar, footer, kartu produk, dan inisialisasi Beranda/Tentang.
 */
(function () {
  "use strict";

  // Pengaturan URL: di WordPress diisi oleh tema (window.TELURQU_WP); mode statis memakai nilai bawaan.
  const WP = window.TELURQU_WP || {};
  const HALAMAN = Object.assign(
    { beranda: "index.html", katalog: "katalog.html", produk: "produk.html", keranjang: "keranjang.html", tentang: "tentang.html" },
    WP.halaman || {}
  );
  const DATA_BASE = WP.dataUrl || "data/";
  const ASET_BASE = WP.assetUrl || "";

  /** URL halaman toko, opsional dengan query string (mis. "id=7") */
  function urlHalaman(nama, query) {
    const dasar = HALAMAN[nama] || "#";
    if (!query) return dasar;
    return dasar + (dasar.indexOf("?") === -1 ? "?" : "&") + query;
  }

  /** URL aset (gambar) relatif terhadap folder tema/situs */
  function aset(path) {
    if (!path || /^(https?:)?\/\//.test(path) || path.indexOf("data:") === 0 || path.charAt(0) === "/") return path;
    return ASET_BASE + path;
  }

  const STORAGE_CART_KEY = "telurqu_cart";
  const STORAGE_THEME_KEY = "telurqu_theme";

  // Config cadangan jika config.json gagal dimuat
  const DEFAULT_CONFIG = {
    nama_toko: "TelurQu Nusantara",
    tagline: "Segar dari Peternak Lokal ke Meja Anda",
    deskripsi_singkat:
      "Pusat penjualan telur segar berkualitas untuk rumah tangga, warung, dan usaha kuliner.",
    nomor_wa: "6285342910776",
    nomor_wa_tampil: "+62 853-4291-0776",
    email: "halo@telurqunusantara.id",
    alamat: "Jl. Raya Peternakan No. 48, Depok, Jawa Barat",
    jam_buka: [
      { hari: "Senin - Sabtu", jam: "06.00 - 20.00 WIB" },
      { hari: "Minggu & Hari Libur", jam: "07.00 - 17.00 WIB" }
    ],
    sosmed: {},
    ongkir: [
      {
        id: "ambil_toko",
        nama: "Ambil di Toko (Self Pickup)",
        estimasi: "Siap diambil dalam 1 jam",
        biaya: 0,
        butuh_alamat: false
      }
    ],
    gratis_ongkir_min: 350000,
    voucher: []
  };

  let cachedConfig = null;
  let cachedProducts = null;

  /** Format angka menjadi Rupiah, contoh: "Rp 28.500" */
  function formatRupiah(angka) {
    const nilai = Math.round(Number(angka) || 0);
    return "Rp " + nilai.toLocaleString("id-ID");
  }

  /** Melindungi HTML dari karakter berbahaya */
  function escapeHtml(teks) {
    return String(teks ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  /** Membuat gambar SVG fallback jika URL placeholder tidak dapat diakses offline */
  function buatFallbackSvg(judul) {
    const label = escapeHtml((judul || "Telur Segar").slice(0, 28));
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="480" viewBox="0 0 640 480">
      <rect width="640" height="480" fill="#FDF3DC"/>
      <ellipse cx="320" cy="215" rx="76" ry="98" fill="#F59E0B" opacity="0.22"/>
      <path d="M320 120c-44 0-76 62-76 112 0 46 34 78 76 78s76-32 76-78c0-50-32-112-76-112z" fill="#FDE68A" stroke="#D97706" stroke-width="6"/>
      <ellipse cx="300" cy="185" rx="14" ry="24" transform="rotate(-18 300 185)" fill="#FFFBEB" opacity="0.75"/>
      <text x="320" y="370" text-anchor="middle" font-family="sans-serif" font-size="24" font-weight="700" fill="#452410">${label}</text>
    </svg>`;
    return "data:image/svg+xml;charset=UTF-8," + encodeURIComponent(svg);
  }

  /** Handler error gambar agar selalu tampil rapi */
  function onImgError(imgEl, judul) {
    if (!imgEl || imgEl.dataset.fallbackApplied === "1") return;
    imgEl.dataset.fallbackApplied = "1";
    imgEl.src = buatFallbackSvg(judul || imgEl.alt || "Telur Segar");
  }

  /** Mengambil data konfigurasi dari data/config.json */
  async function muatConfig() {
    if (cachedConfig) return cachedConfig;
    try {
      const res = await fetch(DATA_BASE + "config.json");
      if (!res.ok) throw new Error("Status HTTP " + res.status);
      const data = await res.json();
      cachedConfig = Object.assign({}, DEFAULT_CONFIG, data);
      return cachedConfig;
    } catch (err) {
      console.warn("Gagal memuat config.json, memakai konfigurasi bawaan:", err);
      cachedConfig = DEFAULT_CONFIG;
      return cachedConfig;
    }
  }

  /** Mengambil daftar produk dari data/produk.json */
  async function muatProduk() {
    if (cachedProducts) return cachedProducts;
    const res = await fetch(DATA_BASE + "produk.json");
    if (!res.ok) {
      throw new Error("Gagal mengambil data produk (HTTP " + res.status + ").");
    }
    const data = await res.json();
    if (!Array.isArray(data)) {
      throw new Error("Format data produk tidak valid.");
    }
    cachedProducts = data;
    return cachedProducts;
  }

  /** Menghitung harga satuan aktif dengan mempertimbangkan aturan harga grosir */
  function hitungHargaSatuan(hargaDasar, grosir, qty) {
    const normal = Number(hargaDasar) || 0;
    const jumlah = Math.max(1, Number(qty) || 1);
    if (
      grosir &&
      Number(grosir.min_qty) > 0 &&
      jumlah >= Number(grosir.min_qty) &&
      Number(grosir.diskon_persen) > 0
    ) {
      const diskon = Number(grosir.diskon_persen);
      const hargaAktif = Math.round(normal * (1 - diskon / 100));
      return {
        hargaNormal: normal,
        hargaAktif: hargaAktif,
        isGrosir: true,
        diskonPersen: diskon
      };
    }
    return {
      hargaNormal: normal,
      hargaAktif: normal,
      isGrosir: false,
      diskonPersen: 0
    };
  }

  /** Mengambil isi keranjang dari localStorage */
  function ambilKeranjang() {
    try {
      const raw = localStorage.getItem(STORAGE_CART_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      return [];
    }
  }

  /** Menyimpan keranjang ke localStorage dan memperbarui badge navbar */
  function simpanKeranjang(items) {
    localStorage.setItem(STORAGE_CART_KEY, JSON.stringify(items));
    perbaruiBadgeKeranjang();
  }

  /** Menghitung total qty item di keranjang dan memperbarui badge navbar */
  function perbaruiBadgeKeranjang() {
    const items = ambilKeranjang();
    const totalQty = items.reduce((sum, item) => sum + (Number(item.qty) || 0), 0);
    document.querySelectorAll("[data-cart-badge]").forEach((badge) => {
      badge.textContent = totalQty > 99 ? "99+" : String(totalQty);
      badge.classList.toggle("is-empty", totalQty === 0);
    });
  }

  /** Menambahkan produk/varian ke keranjang */
  function tambahKeKeranjang(produk, varian, qty) {
    if (!produk || !produk.tersedia) {
      tampilkanToast("Maaf, stok produk ini sedang habis.");
      return false;
    }

    const jumlahTambah = Math.max(1, Number(qty) || 1);
    const varianNama = varian ? varian.nama : produk.satuan;
    const satuan = varian ? varian.satuan : produk.satuan;
    const hargaDasar = varian ? Number(varian.harga) : Number(produk.harga);
    const beratGram = varian ? Number(varian.berat_gram) : Number(produk.berat_gram);
    const key = `${produk.id}::${varianNama}`;

    const keranjang = ambilKeranjang();
    const existing = keranjang.find((item) => item.key === key);
    const maxStok = Math.max(1, Number(produk.stok) || 1);

    if (existing) {
      const qtyBaru = Math.min(maxStok, Number(existing.qty) + jumlahTambah);
      existing.qty = qtyBaru;
      existing.hargaDasar = hargaDasar;
      existing.grosir = produk.grosir || null;
      existing.stok = maxStok;
    } else {
      keranjang.push({
        key: key,
        id: produk.id,
        nama: produk.nama,
        gambar: produk.gambar,
        varianNama: varianNama,
        satuan: satuan,
        hargaDasar: hargaDasar,
        beratGram: beratGram,
        grosir: produk.grosir || null,
        stok: maxStok,
        qty: Math.min(maxStok, jumlahTambah)
      });
    }

    simpanKeranjang(keranjang);
    tampilkanToast(
      `<strong>${escapeHtml(produk.nama)}</strong> masuk keranjang.`,
      "Lihat Keranjang",
      urlHalaman("keranjang")
    );
    return true;
  }

  /** Menampilkan notifikasi toast di bagian bawah layar */
  function tampilkanToast(htmlPesan, linkTeks, linkHref) {
    let container = document.getElementById("toast-container");
    if (!container) {
      container = document.createElement("div");
      container.id = "toast-container";
      container.className = "toast-container";
      container.setAttribute("aria-live", "polite");
      document.body.appendChild(container);
    }

    const toast = document.createElement("div");
    toast.className = "toast";
    toast.innerHTML = `<span>${htmlPesan}</span>${
      linkTeks && linkHref ? `<a href="${escapeHtml(linkHref)}">${escapeHtml(linkTeks)}</a>` : ""
    }`;
    container.appendChild(toast);

    setTimeout(() => {
      toast.remove();
    }, 3200);
  }

  /** Mengatur tema gelap/terang dan menyimpannya di localStorage */
  function inisialisasiTema() {
    const tersimpan = localStorage.getItem(STORAGE_THEME_KEY);
    const temaAwal = tersimpan === "dark" ? "dark" : "light";
    terapkanTema(temaAwal);
  }

  function terapkanTema(tema) {
    document.documentElement.setAttribute("data-theme", tema);
    localStorage.setItem(STORAGE_THEME_KEY, tema);
    document.querySelectorAll("[data-theme-toggle]").forEach((btn) => {
      const isDark = tema === "dark";
      btn.setAttribute("aria-pressed", String(isDark));
      btn.setAttribute("aria-label", isDark ? "Ganti ke mode terang" : "Ganti ke mode gelap");
      btn.innerHTML = isDark ? "☀️" : "🌙";
      btn.title = isDark ? "Mode Terang" : "Mode Gelap";
    });
  }

  function toggleTema() {
    const saatIni = document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
    terapkanTema(saatIni === "dark" ? "light" : "dark");
  }

  /** Merender Navbar Sticky & Menu Mobile */
  function renderNavbar(activePage, config) {
    const header = document.getElementById("site-header");
    if (!header) return;

    const menuItems = [
      { id: "beranda", label: "Beranda", href: urlHalaman("beranda") },
      { id: "katalog", label: "Katalog Telur", href: urlHalaman("katalog") },
      { id: "tentang", label: "Tentang & Tips", href: urlHalaman("tentang") },
      { id: "keranjang", label: "Keranjang", href: urlHalaman("keranjang") }
    ];

    const linksHtml = menuItems
      .map(
        (item) =>
          `<a href="${item.href}" class="nav-link ${
            activePage === item.id ? "is-active" : ""
          }" ${activePage === item.id ? 'aria-current="page"' : ""}>${item.label}</a>`
      )
      .join("");

    // Tombol Masuk / avatar akun (hanya ada di versi WordPress)
    const user = WP.user;
    let akunHtml = "";
    if (user) {
      akunHtml = user.masuk
        ? `<a href="${escapeHtml(user.akun)}" class="icon-btn account-avatar" aria-label="Akun saya: ${escapeHtml(user.nama)}">${escapeHtml((user.nama || "?").trim().charAt(0).toUpperCase())}</a>`
        : `<a href="${escapeHtml(user.masukUrl)}" class="btn btn-outline btn-sm nav-login"><span aria-hidden="true">👤</span><span class="nav-login-text">Masuk</span></a>`;
    }

    header.innerHTML = `
      <div class="container">
        <nav class="navbar" aria-label="Navigasi Utama">
          <a href="${urlHalaman("beranda")}" class="brand">
            <span class="brand-icon" aria-hidden="true">🥚</span>
            <span>
              <span data-store-name>${escapeHtml(config.nama_toko)}</span>
              <span class="brand-sub">UKM Telur Segar Indonesia</span>
            </span>
          </a>

          <div class="nav-menu" id="primary-nav-menu">
            ${linksHtml}
          </div>

          <div class="nav-actions">
            <button type="button" class="icon-btn" data-theme-toggle aria-label="Ganti ke mode gelap" aria-pressed="false">🌙</button>
            ${akunHtml}
            <a href="${urlHalaman("keranjang")}" class="icon-btn" aria-label="Buka keranjang belanja">
              <span aria-hidden="true">🛒</span>
              <span class="cart-badge is-empty" data-cart-badge>0</span>
            </a>
            <button type="button" class="icon-btn hamburger-btn" id="hamburger-btn" aria-label="Buka menu navigasi" aria-expanded="false" aria-controls="primary-nav-menu">
              ☰
            </button>
          </div>
        </nav>
      </div>
    `;

    // Pasang event toggle tema
    header.querySelectorAll("[data-theme-toggle]").forEach((btn) => {
      btn.addEventListener("click", toggleTema);
    });
    terapkanTema(localStorage.getItem(STORAGE_THEME_KEY) === "dark" ? "dark" : "light");

    // Pasang event menu hamburger HP
    const hamburger = document.getElementById("hamburger-btn");
    const navMenu = document.getElementById("primary-nav-menu");
    if (hamburger && navMenu) {
      hamburger.addEventListener("click", () => {
        const opened = navMenu.classList.toggle("is-open");
        hamburger.setAttribute("aria-expanded", String(opened));
        hamburger.textContent = opened ? "✕" : "☰";
      });
    }

    perbaruiBadgeKeranjang();
  }

  /** Merender Footer dengan Kontak & Jam Buka dari config.json */
  function renderFooter(config) {
    const footer = document.getElementById("site-footer");
    if (!footer) return;

    const jamHtml = (config.jam_buka || [])
      .map(
        (j) =>
          `<li><strong>${escapeHtml(j.hari)}:</strong> ${escapeHtml(j.jam)}</li>`
      )
      .join("");

    const sosmedList = [];
    if (config.sosmed?.instagram) {
      sosmedList.push(`<a class="social-pill" href="${escapeHtml(config.sosmed.instagram)}" target="_blank" rel="noopener noreferrer">Instagram</a>`);
    }
    if (config.sosmed?.facebook) {
      sosmedList.push(`<a class="social-pill" href="${escapeHtml(config.sosmed.facebook)}" target="_blank" rel="noopener noreferrer">Facebook</a>`);
    }
    if (config.sosmed?.tiktok) {
      sosmedList.push(`<a class="social-pill" href="${escapeHtml(config.sosmed.tiktok)}" target="_blank" rel="noopener noreferrer">TikTok</a>`);
    }

    const tahun = new Date().getFullYear();
    footer.innerHTML = `
      <div class="container">
        <div class="footer-grid">
          <div class="footer-col">
            <a href="${urlHalaman("beranda")}" class="brand" style="margin-bottom: 0.75rem;">
              <span class="brand-icon" aria-hidden="true">🥚</span>
              <span>${escapeHtml(config.nama_toko)}</span>
            </a>
            <p class="footer-info">${escapeHtml(config.deskripsi_singkat)}</p>
            <div class="social-links">${sosmedList.join("")}</div>
          </div>

          <div class="footer-col">
            <h3>Navigasi</h3>
            <ul class="footer-links">
              <li><a href="${urlHalaman("beranda")}">Beranda</a></li>
              <li><a href="${urlHalaman("katalog")}">Katalog Produk</a></li>
              <li><a href="${urlHalaman("keranjang")}">Keranjang & Checkout</a></li>
              <li><a href="${urlHalaman("tentang")}">Tentang UKM & Tips</a></li>
            </ul>
          </div>

          <div class="footer-col">
            <h3>Kontak Kami</h3>
            <ul class="footer-links footer-info">
              <li>📍 ${escapeHtml(config.alamat)}</li>
              <li>📱 <a href="https://wa.me/${encodeURIComponent(config.nomor_wa)}" target="_blank" rel="noopener noreferrer">${escapeHtml(config.nomor_wa_tampil || config.nomor_wa)}</a></li>
              <li>✉️ <a href="mailto:${escapeHtml(config.email)}">${escapeHtml(config.email)}</a></li>
            </ul>
          </div>

          <div class="footer-col">
            <h3>Jam Operasional</h3>
            <ul class="footer-links footer-info">
              ${jamHtml}
            </ul>
          </div>
        </div>
      </div>
      <div class="footer-bottom">
        <div class="container">
          &copy; ${tahun} ${escapeHtml(config.nama_toko)}. Dukung peternak telur lokal Indonesia.
        </div>
      </div>
    `;
  }

  /** Merender Tombol WhatsApp Melayang di pojok kanan bawah */
  function renderFloatingWA(config) {
    if (document.querySelector(".floating-wa")) return;
    const pesan = encodeURIComponent(
      `Halo ${config.nama_toko}, saya ingin bertanya atau memesan telur segar.`
    );
    const link = document.createElement("a");
    link.href = `https://wa.me/${encodeURIComponent(config.nomor_wa)}?text=${pesan}`;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.className = "floating-wa";
    link.setAttribute("aria-label", `Chat WhatsApp ${config.nama_toko}`);
    link.innerHTML = `<span aria-hidden="true" style="display:inline;font-size:1.2rem;">💬</span><span>Chat WhatsApp</span>`;
    document.body.appendChild(link);
  }

  /** Merender kartu produk HTML yang dipakai ulang di Beranda, Katalog, dan Produk Terkait */
  function renderKartuProduk(produk) {
    const tersedia = Boolean(produk.tersedia) && Number(produk.stok) > 0;
    const badgeClass =
      produk.badge === "Organik"
        ? "badge-organik"
        : produk.badge === "Grosir"
        ? "badge-grosir"
        : "";

    const badgeHtml = produk.badge
      ? `<span class="badge badge-floating ${badgeClass}">${escapeHtml(produk.badge)}</span>`
      : "";

    const outHtml = !tersedia
      ? `<div class="badge-out"><span>Stok Habis</span></div>`
      : "";

    const grosirHtml =
      produk.grosir && produk.grosir.min_qty
        ? `<div class="product-grosir-info">Grosir ≥ ${produk.grosir.min_qty} ${escapeHtml(
            produk.satuan
          )} hemat ${produk.grosir.diskon_persen}%</div>`
        : "";

    return `
      <article class="product-card ${tersedia ? "" : "is-out"}">
        <a href="${urlHalaman("produk", "id=" + encodeURIComponent(produk.id))}" class="product-thumb">
          <img
            src="${escapeHtml(aset(produk.gambar))}"
            alt="${escapeHtml(produk.nama)}"
            loading="lazy"
            onerror="window.TelurQu.onImgError(this)"
          />
          ${badgeHtml}
          ${outHtml}
        </a>
        <div class="product-body">
          <div class="product-meta">
            <span class="product-cat">${escapeHtml(produk.kategori)}</span>
            <span aria-label="Rating ${produk.rating} dari 5">★ ${Number(produk.rating).toFixed(1)}</span>
          </div>
          <h3 class="product-title">
            <a href="${urlHalaman("produk", "id=" + encodeURIComponent(produk.id))}">${escapeHtml(produk.nama)}</a>
          </h3>
          <p class="product-desc-short">${escapeHtml(produk.deskripsi)}</p>
          ${grosirHtml}
          <div class="product-footer">
            <div class="product-price">
              <strong>${formatRupiah(produk.harga)}</strong>
              <span>${
                Number(produk.isi_per_satuan) === 1
                  ? `per ${escapeHtml(produk.satuan)}`
                  : `per ${escapeHtml(produk.satuan)} (${produk.isi_per_satuan} butir)`
              }</span>
            </div>
            ${
              tersedia
                ? `<button type="button" class="btn btn-primary btn-sm" data-quick-add="${produk.id}">+ Keranjang</button>`
                : `<button type="button" class="btn btn-outline btn-sm" disabled>Stok Habis</button>`
            }
          </div>
        </div>
      </article>
    `;
  }

  /** Memasang event listener tombol "+ Keranjang" pada daftar produk */
  function pasangAksiKartuProduk(container, daftarProduk) {
    if (!container) return;
    container.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-quick-add]");
      if (!btn) return;
      const id = btn.getAttribute("data-quick-add");
      const produk = daftarProduk.find((p) => String(p.id) === String(id));
      if (!produk) return;
      const varianDefault =
        Array.isArray(produk.varian) && produk.varian.length > 0 ? produk.varian[0] : null;
      tambahKeKeranjang(produk, varianDefault, 1);
    });
  }

  /** Merender skeleton loading sebelum data JSON selesai dimuat */
  function renderSkeletonCards(container, jumlah) {
    if (!container) return;
    const items = [];
    for (let i = 0; i < (jumlah || 4); i++) {
      items.push(`
        <div class="skeleton-card" aria-hidden="true">
          <div class="skeleton skeleton-img"></div>
          <div class="skeleton skeleton-line short"></div>
          <div class="skeleton skeleton-line"></div>
          <div class="skeleton skeleton-line short"></div>
        </div>
      `);
    }
    container.innerHTML = items.join("");
  }

  /** Merender tampilan error ramah ketika fetch JSON gagal */
  function renderErrorState(container, pesan) {
    if (!container) return;
    container.classList.remove("product-grid");
    const pesanRamah =
      window.location.protocol === "file:"
        ? "File dibuka langsung lewat file:// sehingga browser memblokir pembacaan data JSON. Jalankan melalui server lokal (VS Code Live Server, php -S localhost:8000, atau python -m http.server), lalu buka http://localhost:8000."
        : pesan ||
          "Terjadi gangguan saat memuat data produk. Silakan muat ulang halaman.";
    container.innerHTML = `
      <div class="state-box" role="alert">
        <div class="state-emoji" aria-hidden="true">⚠️</div>
        <h3>Data Produk Belum Dapat Dimuat</h3>
        <p>${escapeHtml(pesanRamah)}</p>
        <button type="button" class="btn btn-primary" onclick="window.location.reload()">Muat Ulang Halaman</button>
      </div>
    `;
  }

  /** Inisialisasi khusus halaman Beranda (index.html) */
  async function initBeranda(config) {
    const heroWaBtn = document.getElementById("hero-wa-btn");
    if (heroWaBtn) {
      const pesan = encodeURIComponent(
        `Halo ${config.nama_toko}, saya mau pesan telur segar.`
      );
      heroWaBtn.href = `https://wa.me/${encodeURIComponent(config.nomor_wa)}?text=${pesan}`;
    }

    const grid = document.getElementById("best-sellers-grid");
    if (!grid) return;

    renderSkeletonCards(grid, 4);
    try {
      const produk = await muatProduk();
      const terlaris = produk
        .filter((p) => p.tersedia)
        .sort((a, b) => (Number(b.terjual) || 0) - (Number(a.terjual) || 0))
        .slice(0, 4);

      grid.innerHTML = terlaris.map(renderKartuProduk).join("");
      pasangAksiKartuProduk(grid, produk);
    } catch (err) {
      renderErrorState(grid, err.message);
    }
  }

  /** Inisialisasi khusus halaman Tentang & Tips (tentang.html) */
  function initTentang(config) {
    const kontakBox = document.getElementById("tentang-kontak");
    if (kontakBox) {
      const jamHtml = (config.jam_buka || [])
        .map((j) => `<li><strong>${escapeHtml(j.hari)}:</strong> ${escapeHtml(j.jam)}</li>`)
        .join("");

      kontakBox.innerHTML = `
        <p><strong>📍 Alamat Toko & Gudang:</strong><br>${escapeHtml(config.alamat)}</p>
        <p><strong>📱 WhatsApp Pemesanan:</strong><br>
          <a href="https://wa.me/${encodeURIComponent(config.nomor_wa)}" target="_blank" rel="noopener noreferrer" style="color:var(--primary);font-weight:700;">
            ${escapeHtml(config.nomor_wa_tampil || config.nomor_wa)}
          </a>
        </p>
        <p><strong>✉️ Email:</strong><br>${escapeHtml(config.email)}</p>
        <p><strong>🕒 Jam Buka:</strong></p>
        <ul class="footer-links">${jamHtml}</ul>
      `;
    }

    const faqList = document.getElementById("faq-list");
    if (faqList) {
      faqList.addEventListener("click", (e) => {
        const btn = e.target.closest(".faq-question");
        if (!btn) return;
        const item = btn.closest(".faq-item");
        const isOpen = item.classList.toggle("is-open");
        btn.setAttribute("aria-expanded", String(isOpen));
      });
    }
  }

  /** Mengganti nama toko pada tag title dan elemen bertanda [data-store-name] */
  function terapkanNamaToko(config) {
    if (config.nama_toko && document.title.includes("TelurQu Nusantara")) {
      document.title = document.title.replace("TelurQu Nusantara", config.nama_toko);
    }
    document.querySelectorAll("[data-store-name]").forEach((el) => {
      el.textContent = config.nama_toko;
    });
  }

  /** Inisialisasi umum di setiap halaman */
  async function initUmum() {
    inisialisasiTema();
    const activePage = document.body.dataset.page || "";
    const config = await muatConfig();
    terapkanNamaToko(config);
    renderNavbar(activePage, config);
    renderFooter(config);
    renderFloatingWA(config);

    // Pelanggan yang sudah masuk: isi nama pada form checkout
    const kolomNama = document.getElementById("checkout-nama");
    if (kolomNama && WP.user && WP.user.masuk && WP.user.nama && !kolomNama.value) {
      kolomNama.value = WP.user.nama;
    }

    if (activePage === "beranda") {
      initBeranda(config);
    } else if (activePage === "tentang") {
      initTentang(config);
    }
  }

  // Ekspos API global agar dipakai oleh katalog.js, produk.js, dan keranjang.js
  window.TelurQu = {
    formatRupiah,
    escapeHtml,
    onImgError,
    urlHalaman,
    aset,
    muatConfig,
    muatProduk,
    hitungHargaSatuan,
    ambilKeranjang,
    simpanKeranjang,
    perbaruiBadgeKeranjang,
    tambahKeKeranjang,
    tampilkanToast,
    renderKartuProduk,
    pasangAksiKartuProduk,
    renderSkeletonCards,
    renderErrorState
  };

  document.addEventListener("DOMContentLoaded", initUmum);
})();
