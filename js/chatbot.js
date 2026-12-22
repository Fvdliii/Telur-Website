/**
 * js/chatbot.js - Asisten chat TelurQu (berbasis aturan, berjalan di browser).
 * Menjawab pertanyaan umum dari data toko (data/config.json & data/produk.json)
 * lalu mengarahkan ke WhatsApp penjual bila pertanyaan di luar kemampuannya.
 * Tidak mengirim data apa pun ke server pihak ketiga.
 */
(function () {
  "use strict";

  const T = () => window.TelurQu;
  const WP = window.TELURQU_WP || {};
  let config = null;
  let produk = [];
  let terakhirTanya = "";
  let dibuka = false;
  let sudahSapa = false;

  const rupiah = (n) => "Rp " + Math.round(Number(n) || 0).toLocaleString("id-ID");
  const norm = (s) => String(s || "").toLowerCase().replace(/[^a-z0-9\s]/g, " ").replace(/\s+/g, " ").trim();
  const STOP = new Set(["telur", "yang", "dan", "atau", "apa", "ada", "dong", "ya", "kak", "min", "mau", "ingin", "tanya", "tolong", "untuk", "dengan", "di", "ke", "itu", "ini", "berapa", "harga", "harganya", "jual", "beli", "saya", "aku", "gak", "tidak", "bisa", "nya", "nih", "sih"]);

  /* ----------------------------------------------------------- DOM */
  const el = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  };

  /** Teks dengan **tebal** yang aman (tanpa innerHTML) */
  function isiTeks(node, teks) {
    String(teks).split(/(\*\*[^*]+\*\*)/g).forEach((bag) => {
      if (/^\*\*[^*]+\*\*$/.test(bag)) node.appendChild(el("strong", "", bag.slice(2, -2)));
      else if (bag) node.appendChild(document.createTextNode(bag));
    });
  }

  let ui = {};

  function bangunUI() {
    const launcher = el("button", "cb-launcher");
    launcher.type = "button";
    launcher.setAttribute("aria-label", "Buka asisten chat");
    launcher.setAttribute("aria-expanded", "false");
    launcher.setAttribute("aria-controls", "cb-panel");
    launcher.innerHTML = '<span class="cb-launcher-icon" aria-hidden="true">💬</span><span class="cb-launcher-text">Tanya Kami</span>';

    const panel = el("section", "cb-panel");
    panel.id = "cb-panel";
    panel.hidden = true;
    panel.setAttribute("role", "dialog");
    panel.setAttribute("aria-label", "Asisten chat TelurQu");

    const head = el("header", "cb-head");
    const avatar = el("span", "cb-avatar", "🥚");
    avatar.setAttribute("aria-hidden", "true");
    const info = el("div", "cb-head-info");
    info.appendChild(el("strong", "", "Asisten TelurQu"));
    info.appendChild(el("span", "", "Jawaban otomatis • siap membantu"));
    const tutup = el("button", "cb-close", "✕");
    tutup.type = "button";
    tutup.setAttribute("aria-label", "Tutup asisten chat");
    head.append(avatar, info, tutup);

    const log = el("div", "cb-log");
    log.setAttribute("role", "log");
    log.setAttribute("aria-live", "polite");

    const chips = el("div", "cb-chips");

    const form = el("form", "cb-form");
    form.autocomplete = "off";
    const input = el("input", "cb-input");
    input.type = "text";
    input.placeholder = "Tulis pertanyaan Anda…";
    input.maxLength = 200;
    input.setAttribute("aria-label", "Tulis pertanyaan");
    const kirim = el("button", "cb-send", "➤");
    kirim.type = "submit";
    kirim.setAttribute("aria-label", "Kirim");
    form.append(input, kirim);

    const note = el("p", "cb-note", "Asisten otomatis. Untuk pesanan & hal khusus, hubungi penjual via WhatsApp.");

    panel.append(head, log, chips, form, note);
    document.body.append(launcher, panel);
    ui = { launcher, panel, log, chips, form, input, tutup };

    launcher.addEventListener("click", () => (dibuka ? tutupPanel() : bukaPanel()));
    tutup.addEventListener("click", tutupPanel);
    panel.addEventListener("keydown", (e) => { if (e.key === "Escape") { tutupPanel(); launcher.focus(); } });
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const q = input.value.trim();
      if (!q) return;
      input.value = "";
      tanya(q);
    });
  }

  function bukaPanel() {
    dibuka = true;
    ui.panel.hidden = false;
    ui.launcher.setAttribute("aria-expanded", "true");
    ui.launcher.classList.add("is-open");
    requestAnimationFrame(() => ui.panel.classList.add("is-open"));
    if (!sudahSapa) { sudahSapa = true; sapa(); }
    setTimeout(() => ui.input.focus(), 250);
  }

  function tutupPanel() {
    dibuka = false;
    ui.panel.classList.remove("is-open");
    ui.launcher.setAttribute("aria-expanded", "false");
    ui.launcher.classList.remove("is-open");
    setTimeout(() => { if (!dibuka) ui.panel.hidden = true; }, 260);
  }

  function gulir() { ui.log.scrollTop = ui.log.scrollHeight; }

  function pesanBot(teks, extra) {
    const row = el("div", "cb-msg cb-bot");
    const bub = el("div", "cb-bubble");
    String(teks).split("\n").forEach((baris, i) => {
      const p = el("p");
      isiTeks(p, baris);
      if (baris) bub.appendChild(p);
    });
    if (extra) extra(bub);
    row.appendChild(bub);
    ui.log.appendChild(row);
    gulir();
  }

  function pesanUser(teks) {
    const row = el("div", "cb-msg cb-user");
    row.appendChild(el("div", "cb-bubble", teks));
    ui.log.appendChild(row);
    gulir();
  }

  function tautan(label, href, ext) {
    const a = el("a", "cb-link", label);
    a.href = href;
    if (ext) { a.target = "_blank"; a.rel = "noopener noreferrer"; }
    return a;
  }

  function linkWA(teks) {
    const nomor = config ? config.nomor_wa : "";
    return "https://wa.me/" + encodeURIComponent(nomor) + (teks ? "?text=" + encodeURIComponent(teks) : "");
  }

  function setChips(daftar) {
    ui.chips.textContent = "";
    daftar.forEach((c) => {
      const b = el("button", "cb-chip", c);
      b.type = "button";
      b.addEventListener("click", () => tanya(c));
      ui.chips.appendChild(b);
    });
  }

  const CHIPS_AWAL = ["Harga telur", "Cara pesan", "Harga grosir", "Ongkir & pengiriman", "Cara bayar", "Voucher", "Jam buka"];

  function sapa() {
    const nama = WP.user && WP.user.masuk && WP.user.nama ? " " + WP.user.nama.split(" ")[0] : "";
    pesanBot("Halo" + nama + "! 👋 Saya asisten **" + (config ? config.nama_toko : "TelurQu") + "**.\nSaya bisa bantu soal harga, cara pesan, grosir, ongkir, dan pembayaran. Silakan pilih topik atau ketik pertanyaan Anda.");
    setChips(CHIPS_AWAL);
  }

  /* ----------------------------------------------------- jawaban */
  const INTENT = [
    { id: "salam", kata: ["halo", "hai", "hallo", "hi", "pagi", "siang", "sore", "malam", "assalamualaikum", "permisi"] },
    { id: "terima_kasih", kata: ["makasih", "terima kasih", "thanks", "thx", "terimakasih"] },
    { id: "grosir", kata: ["grosir", "curah", "partai", "peti", "banyak", "reseller", "warung", "katering", "tray", "bulk"] },
    { id: "ongkir", kata: ["ongkir", "kirim", "antar", "pengiriman", "kurir", "ekspedisi", "luar kota", "ambil", "pickup", "gratis ongkir", "ongkos"] },
    { id: "bayar", kata: ["bayar", "pembayaran", "qris", "transfer", "cod", "dana", "gopay", "ovo", "shopeepay", "rekening", "tunai"] },
    { id: "voucher", kata: ["voucher", "kode", "promo", "diskon", "potongan", "kupon"] },
    { id: "jam", kata: ["jam", "buka", "tutup", "operasional", "alamat", "lokasi", "dimana", "di mana", "toko"] },
    { id: "cara", kata: ["cara", "pesan", "order", "checkout", "beli", "gimana", "bagaimana", "langkah"] },
    { id: "stok", kata: ["stok", "ready", "tersedia", "habis", "kosong"] },
    { id: "simpan", kata: ["simpan", "awet", "tahan", "kulkas", "kedaluwarsa", "expired", "segar", "tips"] },
    { id: "kontak", kata: ["kontak", "hubungi", "wa", "whatsapp", "admin", "penjual", "telepon", "telpon", "cs", "manusia", "orang"] },
    { id: "harga", kata: ["harga", "berapa", "murah", "mahal", "daftar", "list", "katalog", "produk", "jenis"] }
  ];

  function cocok(q, kata) {
    const padded = " " + q + " ";
    return kata.reduce((skor, k) => skor + (padded.indexOf(" " + k + " ") !== -1 || (k.length > 4 && q.indexOf(k) !== -1) ? 1 : 0), 0);
  }

  function cariProduk(q) {
    const token = q.split(" ").filter((t) => t.length >= 3 && !STOP.has(t));
    if (!token.length) return [];
    const hasil = produk
      .map((p) => {
        const nama = norm(p.nama), kat = norm(p.kategori), desk = norm(p.deskripsi);
        let skor = 0;
        token.forEach((t) => {
          if (nama.indexOf(t) !== -1) skor += 3;
          else if (kat.indexOf(t) !== -1) skor += 2;
          else if (desk.indexOf(t) !== -1) skor += 0.5;
        });
        return { p, skor };
      })
      .filter((x) => x.skor >= 2)
      .sort((a, b) => b.skor - a.skor || (b.p.terjual || 0) - (a.p.terjual || 0));
    return hasil.slice(0, 3).map((x) => x.p);
  }

  function kartuProduk(p) {
    return (bub) => {
      const box = el("div", "cb-products");
      p.forEach((item) => {
        const row = el("a", "cb-product");
        row.href = T().urlHalaman("produk", "id=" + encodeURIComponent(item.id));
        const img = el("img");
        img.src = T().aset(item.gambar);
        img.alt = "";
        img.loading = "lazy";
        const info = el("span", "cb-product-info");
        info.appendChild(el("strong", "", item.nama));
        const g = item.grosir && item.grosir.min_qty ? " • grosir ≥ " + item.grosir.min_qty + " hemat " + item.grosir.diskon_persen + "%" : "";
        info.appendChild(el("span", "", rupiah(item.harga) + " / " + item.satuan + g));
        row.append(img, info);
        box.appendChild(row);
      });
      bub.appendChild(box);
    };
  }

  function jawab(q) {
    const nq = norm(q);
    // 1) produk spesifik
    const prod = cariProduk(nq);
    const skorIntent = INTENT.map((i) => ({ id: i.id, s: cocok(nq, i.kata) })).filter((x) => x.s > 0).sort((a, b) => b.s - a.s);
    const utama = skorIntent.length ? skorIntent[0].id : null;

    if (prod.length && !["ongkir", "bayar", "voucher", "jam", "cara", "kontak"].includes(utama)) {
      const ada = prod.filter((p) => p.tersedia !== false);
      pesanBot("Ini yang paling cocok untuk **\"" + q + "\"**:", kartuProduk(prod));
      if (utama === "stok") {
        pesanBot(ada.length ? "Semua produk di atas tersedia saat ini. Stok bisa berubah cepat, jadi segera pesan ya." : "Mohon maaf, produk tersebut sedang kosong.");
      }
      setChips(["Harga grosir", "Ongkir & pengiriman", "Cara pesan"]);
      return;
    }

    switch (utama) {
      case "salam":
        pesanBot("Halo! 👋 Ada yang bisa saya bantu? Pilih topik di bawah atau ketik pertanyaan Anda.");
        setChips(CHIPS_AWAL);
        return;
      case "terima_kasih":
        pesanBot("Sama-sama! 😊 Kalau ada pertanyaan lain, tanya saja ya.");
        setChips(["Cara pesan", "Hubungi penjual"]);
        return;
      case "harga":
      case "stok": {
        const kat = {};
        produk.forEach((p) => { (kat[p.kategori] = kat[p.kategori] || []).push(p.harga); });
        const baris = Object.keys(kat).map((k) => "• **" + k + "**: mulai " + rupiah(Math.min.apply(null, kat[k])));
        pesanBot("Berikut kisaran harga per butir/satuan terkecil kami:\n" + baris.join("\n") + "\nSebut jenis telurnya (misalnya \"telur puyuh\" atau \"telur asin\") untuk melihat detail.", (b) => b.appendChild(tautan("Lihat semua di Katalog", T().urlHalaman("katalog"))));
        setChips(["Telur ayam ras", "Telur bebek", "Telur puyuh", "Telur asin", "Harga grosir"]);
        return;
      }
      case "grosir": {
        const contoh = produk.filter((p) => p.grosir && p.grosir.min_qty).slice(0, 3).map((p) => "• " + p.nama + ": beli ≥ " + p.grosir.min_qty + " → hemat " + p.grosir.diskon_persen + "%");
        pesanBot("Harga grosir **otomatis** berlaku di keranjang saat jumlah beli mencapai batas tiap produk. Contoh:\n" + contoh.join("\n") + "\nUntuk kebutuhan warung/katering dalam jumlah besar, tersedia juga telur curah per peti. Hubungi penjual bila ingin harga khusus.", (b) => {
          b.appendChild(tautan("Telur curah di Katalog", T().urlHalaman("katalog", "kategori=" + encodeURIComponent("Grosir & Curah"))));
        });
        setChips(["Ongkir & pengiriman", "Voucher", "Hubungi penjual"]);
        return;
      }
      case "ongkir": {
        const o = (config.ongkir || []).map((x) => "• **" + x.nama + "**: " + (x.biaya ? rupiah(x.biaya) : "Gratis") + " — " + x.estimasi);
        pesanBot("Pilihan pengiriman:\n" + o.join("\n") + "\n🎁 **Gratis ongkir** untuk belanja minimal " + rupiah(config.gratis_ongkir_min) + ".\nPilihan ini muncul saat checkout di halaman Keranjang.", (b) => b.appendChild(tautan("Buka Keranjang", T().urlHalaman("keranjang"))));
        setChips(["Cara bayar", "Voucher", "Cara pesan"]);
        return;
      }
      case "bayar": {
        const qris = config.qris && config.qris.aktif;
        pesanBot("Metode pembayaran:\n• **Bayar via WhatsApp / di tempat** — pesanan dikonfirmasi penjual lewat WhatsApp" + (qris ? "\n• **QRIS** — scan dengan DANA, GoPay, OVO, ShopeePay, atau m-banking, lalu kirim bukti bayar ke WhatsApp" : "") + "\nPilih metodenya di bagian checkout pada halaman Keranjang.", (b) => b.appendChild(tautan("Buka Keranjang", T().urlHalaman("keranjang"))));
        setChips(["Ongkir & pengiriman", "Voucher", "Cara pesan"]);
        return;
      }
      case "voucher": {
        const v = (config.voucher || []).map((x) => "• **" + x.kode + "** — " + x.keterangan);
        pesanBot(v.length ? "Voucher yang tersedia:\n" + v.join("\n") + "\nMasukkan kodenya di kolom Kode Voucher pada halaman Keranjang." : "Saat ini belum ada voucher aktif.", (b) => b.appendChild(tautan("Buka Keranjang", T().urlHalaman("keranjang"))));
        setChips(["Harga grosir", "Cara pesan"]);
        return;
      }
      case "jam": {
        const j = (config.jam_buka || []).map((x) => "• " + x.hari + ": " + x.jam);
        pesanBot("**Jam buka:**\n" + j.join("\n") + "\n**Alamat:** " + config.alamat);
        setChips(["Ongkir & pengiriman", "Hubungi penjual"]);
        return;
      }
      case "cara":
        pesanBot("Cara pesan sangat mudah:\n1. Buka **Katalog** lalu pilih telur & varian/satuan.\n2. Tekan **+ Keranjang**.\n3. Di **Keranjang**, isi data pembeli, pilih pengiriman, lalu pilih pembayaran.\n4. Tekan tombol pesan — Anda diarahkan ke **WhatsApp** dengan rincian pesanan yang sudah terisi.", (b) => b.appendChild(tautan("Mulai belanja", T().urlHalaman("katalog"))));
        setChips(["Ongkir & pengiriman", "Cara bayar", "Voucher"]);
        return;
      case "simpan":
        pesanBot("Tips menyimpan dan memilih telur ada di halaman **Tentang & Tips**.", (b) => b.appendChild(tautan("Buka Tentang & Tips", T().urlHalaman("tentang"))));
        setChips(CHIPS_AWAL.slice(0, 4));
        return;
      case "kontak":
        pesanBot("Tentu, silakan hubungi penjual langsung di WhatsApp: **" + (config.nomor_wa_tampil || config.nomor_wa) + "**.", (b) => {
          b.appendChild(tautan("💬 Chat WhatsApp", linkWA("Halo " + config.nama_toko + ", saya ingin bertanya."), true));
        });
        setChips(CHIPS_AWAL.slice(0, 4));
        return;
      default:
        pesanBot("Maaf, saya belum menemukan jawaban untuk itu. 🙏 Coba pilih topik di bawah, atau tanyakan langsung ke penjual lewat WhatsApp.", (b) => {
          b.appendChild(tautan("💬 Tanya via WhatsApp", linkWA("Halo " + config.nama_toko + ", saya ingin bertanya: " + terakhirTanya), true));
        });
        setChips(CHIPS_AWAL);
    }
  }

  function tanya(q) {
    terakhirTanya = q;
    pesanUser(q);
    ui.chips.textContent = "";
    const ketik = el("div", "cb-msg cb-bot cb-typing");
    ketik.innerHTML = '<div class="cb-bubble" aria-label="Asisten sedang mengetik"><i></i><i></i><i></i></div>';
    ui.log.appendChild(ketik);
    gulir();
    setTimeout(() => {
      ketik.remove();
      if (/hubungi penjual/i.test(q)) jawab("hubungi penjual whatsapp");
      else jawab(q);
    }, 550);
  }

  async function init() {
    if (!window.TelurQu) return;
    try {
      [config, produk] = await Promise.all([T().muatConfig(), T().muatProduk()]);
    } catch (e) {
      return;
    }
    bangunUI();
  }

  document.addEventListener("DOMContentLoaded", init);
})();
