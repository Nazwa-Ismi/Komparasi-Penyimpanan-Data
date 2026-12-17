/* index.js - Beranda: menggambar 4 kartu contoh kasus.
   Tombol contoh membuka pemandu.html dengan jawaban terisi
   (bentuk alamat sama dengan hasil.html, ditambah ?contoh=<id>). */

(function () {
  "use strict";

  var wadah = document.getElementById("daftar-contoh");
  if (!wadah || !window.CONTOH) return;

  var html = window.CONTOH.map(function (c) {
    var q = new URLSearchParams(c.jawaban);
    q.set("contoh", c.id);
    return (
      '<a class="df-example" href="pemandu.html?' + q.toString() + '">' +
        '<div class="df-example-top">' +
          '<span class="df-example-ico">' + window.IKON[c.ikon] + "</span>" +
          window.IKON.panahMiring +
        "</div>" +
        "<b>" + c.nama + "</b>" +
        '<span class="df-desc">' + c.deskripsi + "</span>" +
      "</a>"
    );
  });

  wadah.innerHTML = html.join("");

  var jumlah = document.getElementById("jumlah-contoh");
  if (jumlah) jumlah.textContent = String(window.CONTOH.length).padStart(2, "0") + " PROYEK";
})();
