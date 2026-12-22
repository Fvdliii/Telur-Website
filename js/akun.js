/** Tab Masuk/Daftar, tampilkan kata sandi, cek konfirmasi sandi (halaman Masuk). */
(function () {
  "use strict";
  document.addEventListener("DOMContentLoaded", function () {
    var wrap = document.querySelector(".auth-wrap[data-tab-awal]");
    if (!wrap) return;
    var tabs = wrap.querySelectorAll(".auth-tab");
    var panels = wrap.querySelectorAll(".auth-panel");

    function pilih(nama) {
      tabs.forEach(function (t) { t.setAttribute("aria-selected", t.dataset.tab === nama ? "true" : "false"); });
      panels.forEach(function (p) { p.hidden = p.dataset.panel !== nama; });
      var judul = document.querySelector(".page-banner h1");
      if (judul) judul.textContent = nama === "daftar" ? "Buat Akun Baru" : "Masuk ke Akun Anda";
    }
    tabs.forEach(function (t) { t.addEventListener("click", function () { pilih(t.dataset.tab); }); });
    pilih(wrap.dataset.tabAwal === "daftar" ? "daftar" : "masuk");

    wrap.querySelectorAll("[data-pwd-toggle]").forEach(function (b) {
      b.addEventListener("click", function () {
        var input = document.getElementById(b.dataset.pwdToggle);
        if (!input) return;
        var tampil = input.type === "password";
        input.type = tampil ? "text" : "password";
        b.setAttribute("aria-label", tampil ? "Sembunyikan kata sandi" : "Tampilkan kata sandi");
      });
    });

    var p1 = document.getElementById("reg-pwd"), p2 = document.getElementById("reg-pwd2");
    if (p1 && p2) {
      var cek = function () { p2.setCustomValidity(p2.value && p1.value !== p2.value ? "Konfirmasi kata sandi tidak sama." : ""); };
      p1.addEventListener("input", cek); p2.addEventListener("input", cek);
    }
  });
})();
