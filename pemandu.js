/* ==========================================================
   pemandu.js - halaman Pemandu (Orang 1)

   Alur:
   1. Baca data/pertanyaan.json -> gambar 6 kartu pertanyaan.
   2. Jika alamat membawa parameter jawaban (mis. dari tombol
      contoh di Beranda) -> isi otomatis. ?contoh=<id> memunculkan
      spanduk "contoh dimuat".
   3. Setelah 6 pertanyaan terjawab, tombol aktif dan membuka
      hasil.html?bentuk_data=...&konsistensi=...&... (kesepakatan
      antarhalaman, brief bagian 5 poin 3).

   Pemandu TIDAK membaca konten_*.json dan tidak menghitung skor;
   itu tugas hasil.html (Orang 2).
   ========================================================== */

(function () {
  "use strict";

  var JUMLAH_DIHARAPKAN = 6;
  var elDaftar = document.getElementById("daftar-pertanyaan");
  var elForm = document.getElementById("form-pemandu");
  var elBtn = document.getElementById("btn-hasil");
  var elProgres = document.getElementById("progres");
  var elProgresTeks = document.getElementById("progres-teks");
  var elSpanduk = document.getElementById("spanduk");
  var elSpandukIkon = document.getElementById("spanduk-ikon");
  var elSpandukJudul = document.getElementById("spanduk-judul");
  var elHapus = document.getElementById("btn-hapus");

  var pertanyaan = []; // [{id, label, judul, pilihan:[{id, teks, penjelasan}]}]
  var jawaban = {};    // {id_pertanyaan: id_jawaban}

  /* ---------- util ---------- */

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  /* Toleran terhadap sedikit perbedaan bentuk pertanyaan.json:
     array langsung atau {pertanyaan:[...]}; nama field teks/label/nama. */
  function normalisasi(data) {
    var daftar = Array.isArray(data) ? data : data && data.pertanyaan;
    if (!Array.isArray(daftar)) throw new Error("Format pertanyaan.json tidak dikenali");
    return daftar.map(function (q, i) {
      var opsi = q.pilihan || q.jawaban || q.opsi || [];
      return {
        id: q.id,
        label: q.label || q.topik || q.id,
        judul: q.judul || q.pertanyaan || q.teks || "",
        nomor: q.nomor || i + 1,
        pilihan: opsi.map(function (o) {
          return {
            id: o.id,
            teks: o.teks || o.label || o.nama || o.id,
            penjelasan: o.penjelasan || o.keterangan || ""
          };
        })
      };
    });
  }

  /* ---------- tampilan ---------- */

  function gambarPertanyaan() {
    elDaftar.innerHTML = pertanyaan.map(function (q, i) {
      var no = String(q.nomor || i + 1).padStart(2, "0");
      var opsi = q.pilihan.map(function (o) {
        return (
          '<label class="df-opt" title="' + esc(o.penjelasan) + '" data-opsi="' + esc(o.id) + '">' +
            '<input type="radio" name="' + esc(q.id) + '" value="' + esc(o.id) + '">' +
            '<span class="df-dot" aria-hidden="true"></span>' +
            "<span>" + esc(o.teks) + "</span>" +
          "</label>"
        );
      }).join("");
      return (
        '<fieldset class="df-q" data-q="' + esc(q.id) + '">' +
          '<legend class="df-sr">' + esc(q.judul) + "</legend>" +
          '<span class="df-mono" aria-hidden="true">' + no + " / " + esc(q.label) + "</span>" +
          "<h2 aria-hidden=\"true\">" + esc(q.judul) + "</h2>" +
          '<div class="df-opts">' + opsi + "</div>" +
          '<p class="df-hint"></p>' +
        "</fieldset>"
      );
    }).join("");
  }

  function cariOpsi(q, idJawaban) {
    for (var i = 0; i < q.pilihan.length; i++) {
      if (q.pilihan[i].id === idJawaban) return q.pilihan[i];
    }
    return null;
  }

  function perbaruiHint(kartu, q, idSorot) {
    var hint = kartu.querySelector(".df-hint");
    var o = cariOpsi(q, idSorot || jawaban[q.id]);
    hint.textContent = o && o.penjelasan
      ? o.penjelasan
      : "Arahkan kursor atau pilih salah satu untuk melihat penjelasannya.";
  }

  function perbaruiTampilan() {
    pertanyaan.forEach(function (q) {
      var kartu = elDaftar.querySelector('[data-q="' + q.id + '"]');
      if (!kartu) return;
      var radios = kartu.querySelectorAll("input[type=radio]");
      for (var i = 0; i < radios.length; i++) {
        radios[i].checked = jawaban[q.id] === radios[i].value;
      }
      kartu.classList.toggle("is-done", !!jawaban[q.id]);
      perbaruiHint(kartu, q);
    });

    var terjawab = pertanyaan.filter(function (q) { return jawaban[q.id]; }).length;
    var total = pertanyaan.length;
    var lengkap = total > 0 && terjawab === total;
    elProgresTeks.textContent = terjawab + " dari " + total + " terjawab";
    elProgres.classList.toggle("is-complete", lengkap);
    elBtn.classList.toggle("is-disabled", !lengkap);
    elBtn.setAttribute("aria-disabled", lengkap ? "false" : "true");
  }

  function tampilkanSpanduk(contoh) {
    if (!contoh) {
      elSpanduk.hidden = true;
      return;
    }
    elSpandukIkon.innerHTML = window.IKON[contoh.ikon] || "";
    elSpandukJudul.textContent = "Contoh " + contoh.nama + " dimuat";
    elSpanduk.hidden = false;
  }

  /* ---------- aksi ---------- */

  function bangunQuery() {
    var q = new URLSearchParams();
    pertanyaan.forEach(function (p) { q.set(p.id, jawaban[p.id]); });
    return q.toString();
  }

  function muatDariAlamat() {
    var params = new URLSearchParams(window.location.search);
    pertanyaan.forEach(function (q) {
      var v = params.get(q.id);
      if (v && cariOpsi(q, v)) jawaban[q.id] = v;
    });
    var idContoh = params.get("contoh");
    var contoh = (window.CONTOH || []).filter(function (c) { return c.id === idContoh; })[0];
    tampilkanSpanduk(Object.keys(jawaban).length ? contoh : null);
  }

  elDaftar.addEventListener("change", function (e) {
    var r = e.target;
    if (!r || r.type !== "radio") return;
    jawaban[r.name] = r.value;
    perbaruiTampilan();
  });

  // Sorot penjelasan pilihan yang sedang di-hover / difokus
  function sorot(e, aktif) {
    var opsi = e.target.closest && e.target.closest(".df-opt");
    if (!opsi) return;
    var kartu = opsi.closest(".df-q");
    var q = pertanyaan.filter(function (p) { return p.id === kartu.getAttribute("data-q"); })[0];
    if (q) perbaruiHint(kartu, q, aktif ? opsi.getAttribute("data-opsi") : null);
  }
  elDaftar.addEventListener("mouseover", function (e) { sorot(e, true); });
  elDaftar.addEventListener("mouseout", function (e) { sorot(e, false); });
  elDaftar.addEventListener("focusin", function (e) { sorot(e, true); });
  elDaftar.addEventListener("focusout", function (e) { sorot(e, false); });

  elHapus.addEventListener("click", function () {
    jawaban = {};
    tampilkanSpanduk(null);
    if (window.history && history.replaceState) history.replaceState(null, "", "pemandu.html");
    perbaruiTampilan();
  });

  elForm.addEventListener("submit", function (e) {
    e.preventDefault();
    var lengkap = pertanyaan.every(function (q) { return jawaban[q.id]; });
    if (!lengkap) {
      var pertama = pertanyaan.filter(function (q) { return !jawaban[q.id]; })[0];
      var kartu = elDaftar.querySelector('[data-q="' + pertama.id + '"]');
      if (kartu) {
        kartu.scrollIntoView({ behavior: "smooth", block: "center" });
        var input = kartu.querySelector("input");
        if (input) input.focus({ preventScroll: true });
      }
      return;
    }
    window.location.href = "hasil.html?" + bangunQuery();
  });

  /* ---------- mulai ---------- */

  fetch("data/pertanyaan.json")
    .then(function (res) {
      if (!res.ok) throw new Error("HTTP " + res.status);
      return res.json();
    })
    .then(function (data) {
      pertanyaan = normalisasi(data);
      if (pertanyaan.length !== JUMLAH_DIHARAPKAN && window.console) {
        console.warn("Brief menetapkan 6 pertanyaan, ditemukan " + pertanyaan.length);
      }
      gambarPertanyaan();
      muatDariAlamat();
      perbaruiTampilan();
    })
    .catch(function (err) {
      elDaftar.innerHTML =
        '<div class="df-error" style="grid-column:1/-1">' +
        "<b>Pertanyaan gagal dimuat.</b> Halaman ini harus dibuka lewat server " +
        "(GitHub Pages, atau <code>python -m http.server</code> saat lokal), " +
        "bukan dengan klik dua kali file HTML.<br><small>" + esc(err.message) + "</small></div>";
    });
})();
