/**
 * js/animations.js
 * Lapisan animasi TelurQu Nusantara. Berdiri sendiri: tidak mengubah logika toko,
 * hanya "mengamati" DOM yang dibuat js/app.js, katalog.js, produk.js, dan keranjang.js.
 *
 * Fitur: reveal saat scroll (stagger), hitung naik angka, tilt foto hero,
 * efek terbang ke keranjang, badge keranjang melompat, toast keluar halus,
 * gambar muncul saat selesai dimuat, riak tombol, progress scroll, tombol kembali
 * ke atas, transisi antarhalaman, dan animasi hapus item keranjang.
 */
(function () {
  "use strict";

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const root = document.documentElement;

  /* ------------------------------------------------------------------ util */
  function rafThrottle(fn) {
    let ticking = false;
    return function () {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        ticking = false;
        fn();
      });
    };
  }

  /* ------------------------------------------------------- hitung naik angka */
  function jalankanHitungNaik(el) {
    const target = parseInt(el.getAttribute("data-count"), 10);
    if (isNaN(target)) return;
    if (reduceMotion) {
      el.textContent = String(target);
      return;
    }
    const durasi = 1500;
    const mulai = performance.now();
    function frame(now) {
      const p = Math.min(1, (now - mulai) / durasi);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = String(Math.round(target * eased));
      if (p < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  /* ----------------------------------------------------------- reveal scroll */
  const REVEAL_RULES = [
    { sel: ".section-header, .section-header-row", cls: "" },
    { sel: ".page-banner .container > *", cls: "reveal-fast" },
    { sel: ".category-card", cls: "reveal-zoom" },
    { sel: ".product-card", cls: "reveal-zoom" },
    { sel: ".feature-card", cls: "reveal-zoom" },
    { sel: ".testimonial-card", cls: "" },
    { sel: ".panel-card", cls: "" },
    { sel: ".faq-item", cls: "reveal-fast" },
    { sel: ".filters-panel, .catalog-toolbar", cls: "reveal-fast" },
    { sel: ".detail-image-wrap", cls: "reveal-left" },
    { sel: ".detail-info-card", cls: "" },
    { sel: ".cart-item", cls: "reveal-fast" },
    { sel: ".state-box", cls: "reveal-zoom" }
  ];
  const REVEAL_SELECTOR = REVEAL_RULES.map((r) => r.sel).join(",");

  let revealObserver = null;
  let cartAnimated = false;

  if (!reduceMotion && "IntersectionObserver" in window) {
    revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          revealObserver.unobserve(el);
          el.classList.add("is-visible");
          if (el.classList.contains("section-header")) el.classList.add("in-view");
          const delay = parseInt(el.style.getPropertyValue("--rd"), 10) || 0;
          // Lepas kelas reveal setelah selesai agar transisi hover bawaan kembali normal
          setTimeout(() => {
            el.classList.remove("reveal", "reveal-zoom", "reveal-left", "reveal-fast", "is-visible");
            el.style.removeProperty("--rd");
            el.style.willChange = "";
          }, 900 + delay);
        });
      },
      { threshold: 0.1, rootMargin: "0px 0px -5% 0px" }
    );
  }

  function pasangReveal(root) {
    if (!revealObserver) {
      // Tanpa animasi: pastikan hitung angka tetap menampilkan nilai akhir
      root.querySelectorAll?.("[data-count]").forEach(jalankanHitungNaik);
      return;
    }
    const kandidat = [];
    if (root.matches && root.matches(REVEAL_SELECTOR)) kandidat.push(root);
    if (root.querySelectorAll) root.querySelectorAll(REVEAL_SELECTOR).forEach((n) => kandidat.push(n));

    // Kelompokkan per induk agar stagger dihitung antar saudara
    const grupInduk = new Map();
    kandidat.forEach((el) => {
      if (el.dataset.revealed === "1") return;
      el.dataset.revealed = "1";

      // Item keranjang hanya beranimasi pada render pertama (agar tidak berkedip tiap ubah qty)
      if (el.classList.contains("cart-item") && cartAnimated) return;

      const rule = REVEAL_RULES.find((r) => el.matches(r.sel));
      el.classList.add("reveal");
      if (rule && rule.cls) el.classList.add(rule.cls);
      const induk = el.parentElement;
      const n = grupInduk.get(induk) || 0;
      grupInduk.set(induk, n + 1);
      el.style.setProperty("--rd", Math.min(n, 8) * 70 + "ms");
      revealObserver.observe(el);
    });
    if (grupInduk.size && root.querySelector?.(".cart-item")) {
      setTimeout(() => (cartAnimated = true), 700);
    }

    root.querySelectorAll?.("[data-count]").forEach((el) => {
      if (el.dataset.countBound === "1") return;
      el.dataset.countBound = "1";
      const io = new IntersectionObserver(
        (es) => {
          if (es[0].isIntersecting) {
            io.disconnect();
            jalankanHitungNaik(el);
          }
        },
        { threshold: 0.6 }
      );
      io.observe(el);
    });
  }

  /* ---------------------------------------------------------- gambar muncul */
  function pasangGambar(root) {
    const imgs = [];
    if (root.matches && root.matches("img")) imgs.push(root);
    if (root.querySelectorAll) {
      root.querySelectorAll(".product-thumb img, .detail-image-wrap img, .cart-item-img").forEach((i) => imgs.push(i));
    }
    imgs.forEach((img) => {
      if (reduceMotion || img.dataset.imgFx === "1") return;
      if (!img.matches(".product-thumb img, .detail-image-wrap img, .cart-item-img")) return;
      img.dataset.imgFx = "1";
      const tampil = () => img.classList.add("is-loaded");
      if (img.complete && img.naturalWidth > 0) {
        // Sudah di cache: tetap beri efek halus satu frame
        img.classList.add("img-fx");
        requestAnimationFrame(() => requestAnimationFrame(tampil));
      } else {
        img.classList.add("img-fx");
        img.addEventListener("load", tampil, { once: true });
        img.addEventListener("error", tampil, { once: true });
        setTimeout(tampil, 4000); // pengaman
      }
    });
  }

  /* ---------------------------------------------------------- pengamat DOM */
  function tanganiNodeBaru(node) {
    if (node.nodeType !== 1) return;
    if (node.classList.contains("toast")) {
      setTimeout(() => node.classList.add("is-leaving"), 2800);
    }
    pasangReveal(node);
    pasangGambar(node);
  }

  const lastBadge = new WeakMap();
  function periksaBadge(target) {
    const badge = target.nodeType === 1 ? target : target.parentElement;
    if (!badge || !badge.matches || !badge.matches("[data-cart-badge]")) return;
    const sekarang = badge.textContent;
    const sebelum = lastBadge.get(badge);
    lastBadge.set(badge, sekarang);
    if (sebelum === undefined || sebelum === sekarang) return;
    badge.classList.remove("bump");
    void badge.offsetWidth;
    badge.classList.add("bump");
    badge.addEventListener("animationend", () => badge.classList.remove("bump"), { once: true });
    const btn = badge.closest(".icon-btn");
    if (btn) {
      btn.classList.remove("cart-wiggle");
      void btn.offsetWidth;
      btn.classList.add("cart-wiggle");
      setTimeout(() => btn.classList.remove("cart-wiggle"), 700);
    }
  }

  function mulaiPengamat() {
    const mo = new MutationObserver((records) => {
      records.forEach((rec) => {
        rec.addedNodes.forEach(tanganiNodeBaru);
        if (rec.type === "childList" || rec.type === "characterData") periksaBadge(rec.target);
      });
    });
    mo.observe(document.body, { childList: true, subtree: true, characterData: true });
    tanganiNodeBaru(document.body);
    document.querySelectorAll("[data-cart-badge]").forEach((b) => lastBadge.set(b, b.textContent));
  }

  /* --------------------------------------------- header, progress, ke atas */
  function pasangScroll() {
    const header = () => document.getElementById("site-header");
    const bar = document.createElement("div");
    bar.className = "scroll-progress";
    bar.setAttribute("aria-hidden", "true");
    document.body.appendChild(bar);

    const toTop = document.createElement("button");
    toTop.type = "button";
    toTop.className = "to-top";
    toTop.setAttribute("aria-label", "Kembali ke atas halaman");
    toTop.innerHTML = "↑";
    toTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" }));
    document.body.appendChild(toTop);

    const hero = document.querySelector(".hero");

    const onScroll = rafThrottle(() => {
      const y = window.scrollY || 0;
      const maks = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.setProperty("--p", maks > 0 ? Math.min(1, y / maks).toFixed(4) : 0);
      const h = header();
      if (h) h.classList.toggle("is-scrolled", y > 8);
      toTop.classList.toggle("is-shown", y > 640);
      if (hero && !reduceMotion && y < 900) hero.style.setProperty("--py", (y * 0.14).toFixed(1) + "px");
    });
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    onScroll();
  }

  /* -------------------------------------------------------------- tilt hero */
  function pasangTilt() {
    if (reduceMotion || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const foto = document.querySelector(".hero-photo");
    const area = document.querySelector(".hero-visual");
    if (!foto || !area) return;
    area.addEventListener("pointermove", (e) => {
      const r = foto.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      foto.style.setProperty("--ry", (px * 9).toFixed(2) + "deg");
      foto.style.setProperty("--rx", (-py * 7).toFixed(2) + "deg");
    });
    area.addEventListener("pointerleave", () => {
      foto.style.setProperty("--ry", "0deg");
      foto.style.setProperty("--rx", "0deg");
    });
  }

  /* ------------------------------------------------- terbang ke keranjang */
  function terbangKeKeranjang(sumberImg) {
    if (reduceMotion || !sumberImg || !sumberImg.getBoundingClientRect) return;
    const tujuan = document.querySelector("[data-cart-badge]")?.closest(".icon-btn");
    if (!tujuan || typeof sumberImg.animate !== "function") return;
    const a = sumberImg.getBoundingClientRect();
    const b = tujuan.getBoundingClientRect();
    if (!a.width || !b.width) return;

    const w = 96, h = 72;
    const clone = document.createElement("img");
    clone.src = sumberImg.currentSrc || sumberImg.src;
    clone.alt = "";
    clone.className = "fly-img";
    clone.style.width = w + "px";
    clone.style.height = h + "px";
    const startX = a.left + a.width / 2 - w / 2;
    const startY = a.top + a.height / 2 - h / 2;
    clone.style.left = startX + "px";
    clone.style.top = startY + "px";
    document.body.appendChild(clone);

    const dx = b.left + b.width / 2 - (startX + w / 2);
    const dy = b.top + b.height / 2 - (startY + h / 2);
    const anim = clone.animate(
      [
        { transform: "translate(0,0) scale(1) rotate(0deg)", opacity: 1 },
        { transform: `translate(${dx * 0.45}px, ${dy * 0.45 - 110}px) scale(0.72) rotate(-8deg)`, opacity: 1, offset: 0.5 },
        { transform: `translate(${dx}px, ${dy}px) scale(0.12) rotate(14deg)`, opacity: 0.35 }
      ],
      { duration: 820, easing: "cubic-bezier(0.55, 0, 0.45, 1)" }
    );
    const bersih = () => clone.remove();
    anim.onfinish = bersih;
    anim.oncancel = bersih;
  }

  function umpanBalikTombol(btn) {
    if (!btn || btn.classList.contains("is-added")) return;
    const asli = btn.innerHTML;
    btn.classList.add("is-added");
    btn.innerHTML = "✓ Ditambahkan";
    setTimeout(() => {
      btn.classList.remove("is-added");
      btn.innerHTML = asli;
    }, 1300);
  }

  function pasangAksiKeranjang() {
    document.addEventListener(
      "click",
      (e) => {
        const quick = e.target.closest("[data-quick-add]");
        const detail = e.target.closest("#btn-add-cart");
        const btn = quick || detail;
        if (!btn || btn.disabled) return;
        const img = quick
          ? btn.closest(".product-card")?.querySelector(".product-thumb img")
          : document.querySelector(".detail-image-wrap img");
        terbangKeKeranjang(img);
        umpanBalikTombol(btn);
      },
      true // fase capture: berjalan sebelum handler asli, tidak menghalanginya
    );
  }

  /* ------------------------------------- hapus item keranjang beranimasi */
  function pasangHapusKeranjang() {
    if (reduceMotion) return;
    document.addEventListener(
      "click",
      (e) => {
        const btn = e.target.closest("[data-remove-key]");
        if (!btn) return;
        if (btn.dataset.animDone === "1") {
          delete btn.dataset.animDone;
          return; // lanjutkan ke handler asli
        }
        const item = btn.closest(".cart-item");
        if (!item) return;
        e.stopPropagation();
        e.preventDefault();
        item.classList.add("is-removing");
        setTimeout(() => {
          btn.dataset.animDone = "1";
          btn.click();
        }, 320);
      },
      true
    );
  }

  /* ------------------------------------------------- riak tombol & tema */
  function pasangRiakDanTema() {
    document.addEventListener("pointerdown", (e) => {
      const btn = e.target.closest(".btn");
      if (!btn || btn.disabled || reduceMotion) return;
      const r = btn.getBoundingClientRect();
      const d = Math.max(r.width, r.height) * 2;
      const rip = document.createElement("span");
      rip.className = "ripple";
      rip.style.width = rip.style.height = d + "px";
      rip.style.left = e.clientX - r.left - d / 2 + "px";
      rip.style.top = e.clientY - r.top - d / 2 + "px";
      btn.appendChild(rip);
      setTimeout(() => rip.remove(), 700);
    });

    document.addEventListener(
      "click",
      (e) => {
        const t = e.target.closest("[data-theme-toggle]");
        if (!t || reduceMotion) return;
        t.classList.remove("spin");
        void t.offsetWidth;
        t.classList.add("spin");
        setTimeout(() => t.classList.remove("spin"), 600);
      },
      true
    );
  }

  /* ------------------------------------------------------ transisi halaman */
  function pasangTransisiHalaman() {
    if (reduceMotion) return;
    window.addEventListener("pageshow", (e) => {
      if (e.persisted) document.body.classList.remove("is-leaving");
    });
    document.addEventListener("click", (e) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = e.target.closest("a[href]");
      if (!a || a.target === "_blank" || a.hasAttribute("download")) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin) return;
      if (url.pathname === location.pathname && url.search === location.search) return; // anchor / halaman sama
      e.preventDefault();
      document.body.classList.add("is-leaving");
      setTimeout(() => {
        window.location.href = a.href;
      }, 190);
    });
  }

  /* --------------------------------------------------------------- mulai */
  function init() {
    if (!reduceMotion) root.classList.add("js-anim");
    mulaiPengamat();
    pasangScroll();
    pasangTilt();
    pasangAksiKeranjang();
    pasangHapusKeranjang();
    pasangRiakDanTema();
    pasangTransisiHalaman();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
