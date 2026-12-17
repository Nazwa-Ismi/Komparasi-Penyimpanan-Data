/* ==========================================================
   contoh.js - sumber tunggal untuk ikon dan 4 contoh kasus.
   Dipakai oleh index.js (kartu contoh) dan pemandu.js
   (mengisi jawaban otomatis + spanduk "contoh dimuat").

   Nilai jawaban HARUS sama persis dengan id jawaban di
   data/pertanyaan.json dan tabel skor di brief (bagian 2).
   ========================================================== */

(function () {
  "use strict";

  function svg(inner) {
    return (
      '<svg class="df-svg" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' +
      inner +
      "</svg>"
    );
  }

  var IKON = {
    layers: svg('<polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/>'),
    tabel: svg('<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M3 15h18M9 3v18"/>'),
    dokumen: svg('<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h5"/>'),
    simpul: svg('<circle cx="12" cy="5" r="2"/><circle cx="5" cy="19" r="2"/><circle cx="19" cy="19" r="2"/><path d="M12 7v4M12 11l-5.2 6.4M12 11l5.2 6.4"/>'),
    bank: svg('<path d="M3 21h18"/><path d="M5 21V10M9 21V10M15 21V10M19 21V10"/><path d="M12 3 2.5 9h19z"/>'),
    keranjang: svg('<circle cx="9" cy="20" r="1"/><circle cx="18" cy="20" r="1"/><path d="M2 3h3l2.7 12.4a2 2 0 0 0 2 1.6h7.7a2 2 0 0 0 2-1.6L21 7H6"/>'),
    kotak: svg('<path d="M21 8 12 3 3 8v8l9 5 9-5z"/><path d="m3 8 9 5 9-5M12 13v8"/>'),
    wifi: svg('<path d="M5 12.5a10 10 0 0 1 14 0M8.5 16a5 5 0 0 1 7 0"/><path d="M2 9a15 15 0 0 1 20 0"/><circle cx="12" cy="19.5" r="1" fill="currentColor"/>'),
    panah: svg('<path d="M5 12h14M13 6l6 6-6 6"/>'),
    panahMiring: svg('<path d="M7 17 17 7M8 7h9v9"/>'),
    centang: svg('<path d="M20 6 9 17l-5-5"/>')
  };

  /* 4 contoh kasus. Urutan kunci jawaban = urutan pertanyaan. */
  var CONTOH = [
    {
      id: "perbankan",
      nama: "Perbankan",
      deskripsi: "Rekening dan transfer",
      ikon: "bank",
      jawaban: {
        bentuk_data: "terstruktur",
        konsistensi: "ketat",
        skala: "satu_server",
        pola_akses: "kueri_kompleks",
        perubahan: "jarang",
        ketersediaan: "boleh_jeda"
      }
    },
    {
      id: "toko_online",
      nama: "Toko online",
      deskripsi: "Pesanan dan stok barang",
      ikon: "keranjang",
      jawaban: {
        bentuk_data: "terstruktur",
        konsistensi: "ketat",
        skala: "besar",
        pola_akses: "kueri_kompleks",
        perubahan: "jarang",
        ketersediaan: "harus_selalu"
      }
    },
    {
      id: "katalog_produk",
      nama: "Katalog produk",
      deskripsi: "Produk dengan atribut beragam",
      ikon: "kotak",
      jawaban: {
        bentuk_data: "beragam",
        konsistensi: "longgar",
        skala: "besar",
        pola_akses: "kueri_kompleks",
        perubahan: "sering",
        ketersediaan: "boleh_jeda"
      }
    },
    {
      id: "sensor_iot",
      nama: "Sensor IoT",
      deskripsi: "Pembacaan perangkat terus-menerus",
      ikon: "wifi",
      jawaban: {
        bentuk_data: "beragam",
        konsistensi: "longgar",
        skala: "besar",
        pola_akses: "tulis_masif",
        perubahan: "sering",
        ketersediaan: "harus_selalu"
      }
    }
  ];

  window.IKON = IKON;
  window.CONTOH = CONTOH;
})();
