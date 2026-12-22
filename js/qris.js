/**
 * js/qris.js
 * Pilihan metode pembayaran + panel QRIS di halaman keranjang.
 * Gambar QRIS merchant diatur di data/config.json (bagian "qris").
 */
(function () {
  "use strict";
  let total = 0;
  let cfg = null;
  let metode = "wa";

  const rupiah = (n) => "Rp " + Math.round(Number(n) || 0).toLocaleString("id-ID");
  const esc = (t) => String(t ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  function renderPanel() {
    const panel = document.getElementById("qris-panel");
    if (!panel || !cfg) return;
    const tampil = metode === "qris";
    panel.hidden = !tampil;
    if (!tampil) return;
    panel.innerHTML = `
      <div class="qris-head">
        <span class="qris-logo" aria-hidden="true">QRIS</span>
        <div><strong>${esc(cfg.nama_merchant)}</strong>${cfg.nmid ? `<span>NMID: ${esc(cfg.nmid)}</span>` : ""}</div>
      </div>
      <div class="qris-frame">
        <img src="${esc(cfg.gambar)}" alt="Kode QRIS ${esc(cfg.nama_merchant)}" class="qris-img" />
        <div class="qris-missing" hidden>
          <strong>Gambar QRIS belum dipasang</strong>
          <span>Letakkan file QRIS merchant di <code>${esc(cfg.gambar)}</code></span>
        </div>
      </div>
      <div class="qris-total">Total yang dibayar<strong id="qris-total-value">${rupiah(total)}</strong></div>
      <ol class="qris-steps">
        <li>${esc(cfg.petunjuk)}</li>
        <li>Masukkan nominal sesuai total di atas.</li>
        <li>Tekan tombol pesan di bawah, lalu kirim <strong>bukti pembayaran</strong> lewat WhatsApp.</li>
      </ol>
      <a class="btn btn-outline btn-sm" href="${esc(cfg.gambar)}" download="QRIS-${esc(cfg.nama_merchant)}.png">⬇️ Simpan Gambar QRIS</a>
    `;
    const img = panel.querySelector(".qris-img");
    const miss = panel.querySelector(".qris-missing");
    img.addEventListener("error", () => {
      img.hidden = true;
      miss.hidden = false;
    });
  }

  function renderOpsi() {
    const box = document.getElementById("payment-options");
    if (!box) return;
    const opsi = [{ id: "wa", nama: "Bayar via WhatsApp / di tempat", ket: "Transfer atau tunai, dikonfirmasi penjual lewat WhatsApp" }];
    if (cfg && cfg.aktif) opsi.push({ id: "qris", nama: "QRIS", ket: "Scan dengan e-wallet atau m-banking apa pun" });
    box.innerHTML = opsi
      .map(
        (o) => `
      <label class="shipping-option">
        <input type="radio" name="metode_bayar" value="${o.id}" ${o.id === metode ? "checked" : ""} />
        <div class="shipping-option-info"><strong>${esc(o.nama)}</strong><span>${esc(o.ket)}</span></div>
      </label>`
      )
      .join("");
    box.addEventListener("change", (e) => {
      if (e.target.name !== "metode_bayar") return;
      metode = e.target.value;
      renderPanel();
    });
  }

  window.TelurQuQris = {
    setTotal(t) {
      total = t;
      const el = document.getElementById("qris-total-value");
      if (el) {
        el.textContent = rupiah(total);
        el.classList.remove("is-flash");
        void el.offsetWidth;
        el.classList.add("is-flash");
      }
    },
    teksMetode() {
      return metode === "qris"
        ? "Metode Pembayaran: *QRIS* (bukti bayar saya kirim setelah ini)"
        : "Metode Pembayaran: Bayar via WhatsApp / di tempat";
    }
  };

  async function init() {
    if (!document.getElementById("payment-options")) return;
    const config = await window.TelurQu.muatConfig();
    cfg = config.qris || null;
    if (cfg) cfg = Object.assign({}, cfg, { gambar: window.TelurQu.aset(cfg.gambar) });
    renderOpsi();
    renderPanel();
  }
  document.addEventListener("DOMContentLoaded", init);
})();
