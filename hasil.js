(function () {
  'use strict';

  // Enam pertanyaan Pemandu sesuai tabel aturan di brief.
  var PARAM_IDS = ['bentuk_data', 'konsistensi', 'skala', 'pola_akses', 'perubahan', 'ketersediaan'];
  var URUTAN = ['sql', 'mongodb', 'cassandra'];
  var FILE_KONTEN = {
    sql: 'data/konten_sql.json',
    mongodb: 'data/konten_mongodb.json',
    cassandra: 'data/konten_cassandra.json'
  };
  var DOKUMENTASI = {
    sql: { judul: 'PostgreSQL', url: 'https://www.postgresql.org/docs/' },
    mongodb: { judul: 'MongoDB', url: 'https://www.mongodb.com/docs/' },
    cassandra: { judul: 'Apache Cassandra', url: 'https://cassandra.apache.org/doc/latest/' }
  };
  var MAKS_PER_PERTANYAAN = 3;

  var el = {
    memuat: document.getElementById('hasilMemuat'),
    error: document.getElementById('hasilError'),
    konten: document.getElementById('hasilKonten'),
    rekomNama: document.getElementById('rekomNama'),
    rekomJenis: document.getElementById('rekomJenis'),
    rekomRingkasan: document.getElementById('rekomRingkasan'),
    skorSeri: document.getElementById('skorSeri'),
    skorList: document.getElementById('skorList'),
    kenapaNama: document.getElementById('kenapaNama'),
    alasanList: document.getElementById('alasanList'),
    tradeoffList: document.getElementById('tradeoffList'),
    refList: document.getElementById('refList')
  };

  function bacaJawaban() {
    var params = new URLSearchParams(window.location.search);
    var jawaban = {};
    PARAM_IDS.forEach(function (id) {
      var nilai = params.get(id);
      if (nilai !== null && nilai.trim() !== '') {
        jawaban[id] = nilai.trim();
      }
    });
    return jawaban;
  }

  function muatSemuaKonten() {
    return Promise.all(URUTAN.map(function (kunci) {
      return fetch(FILE_KONTEN[kunci], { cache: 'no-store' })
        .then(function (res) {
          if (!res.ok) {
            throw new Error('Gagal memuat ' + FILE_KONTEN[kunci]);
          }
          return res.json();
        })
        .then(function (data) {
          return Object.assign({ kunci: kunci }, data);
        });
    }));
  }

  function validasiJawaban(jawaban, daftarKonten) {
    var tidakValid = [];
    PARAM_IDS.forEach(function (qid) {
      var aid = jawaban[qid];
      if (!aid) {
        tidakValid.push(qid);
        return;
      }
      var dikenal = daftarKonten.some(function (konten) {
        var baris = konten && konten.skor && konten.skor[qid];
        return baris && Object.prototype.hasOwnProperty.call(baris, aid);
      });
      if (!dikenal) {
        tidakValid.push(qid);
      }
    });
    return tidakValid;
  }

  function hitungSkor(konten, jawaban) {
    var total = 0;
    PARAM_IDS.forEach(function (qid) {
      var baris = konten && konten.skor && konten.skor[qid];
      if (!baris) {
        return;
      }
      var angka = Number(baris[jawaban[qid]]);
      if (Number.isFinite(angka)) {
        total += angka;
      }
    });
    return total;
  }

  function ambilDaftar(utama, cadangan) {
    var pilihan = Array.isArray(utama) && utama.length ? utama : cadangan;
    if (!Array.isArray(pilihan)) {
      return [];
    }
    return pilihan.filter(function (teks) {
      return typeof teks === 'string' && teks.trim() !== '';
    });
  }

  function isiDaftar(ul, daftar, pesanKosong) {
    ul.innerHTML = '';
    if (!daftar.length) {
      var kosong = document.createElement('li');
      kosong.textContent = pesanKosong;
      ul.appendChild(kosong);
      return;
    }
    daftar.forEach(function (teks) {
      var li = document.createElement('li');
      li.textContent = teks;
      ul.appendChild(li);
    });
  }

  function tampilkanError(judul, pesan, tombol) {
    el.memuat.classList.add('d-none');
    el.konten.classList.add('d-none');
    el.error.innerHTML = '';

    var h = document.createElement('h2');
    h.textContent = judul;
    var p = document.createElement('p');
    p.textContent = pesan;
    var aksi = document.createElement('div');
    aksi.className = 'aksi';

    tombol.forEach(function (t) {
      var a = document.createElement('a');
      a.href = t.href;
      a.textContent = t.teks;
      a.className = t.gaya === 'green' ? 'btn-green' : 'btn-soft';
      aksi.appendChild(a);
    });

    el.error.append(h, p, aksi);
    el.error.classList.remove('d-none');
  }

  function renderSkor(urut, teratas, maks) {
    el.skorList.innerHTML = '';
    urut.forEach(function (hasil) {
      var baris = document.createElement('div');
      baris.className = 'skor-row' + (hasil === teratas ? ' is-top' : '');

      var nama = document.createElement('span');
      nama.className = 'skor-nama';
      nama.textContent = hasil.nama || hasil.kunci;

      var angka = document.createElement('span');
      angka.className = 'skor-angka';
      angka.textContent = hasil.skor + ' / ' + maks;

      var bar = document.createElement('div');
      bar.className = 'skor-bar';
      bar.setAttribute('role', 'img');
      bar.setAttribute('aria-label', 'Skor ' + (hasil.nama || hasil.kunci) + ': ' + hasil.skor + ' dari ' + maks);

      for (var i = 0; i < PARAM_IDS.length; i++) {
        var seg = document.createElement('span');
        seg.className = 'seg';
        var isi = document.createElement('span');
        isi.className = 'seg-fill';
        var porsi = (hasil.skor - i * MAKS_PER_PERTANYAAN) / MAKS_PER_PERTANYAAN;
        porsi = Math.max(0, Math.min(1, porsi));
        isi.style.width = (porsi * 100) + '%';
        seg.appendChild(isi);
        bar.appendChild(seg);
      }

      baris.append(nama, angka, bar);
      el.skorList.appendChild(baris);
    });
  }

  function renderReferensi(hasil) {
    var peta = {};
    hasil.forEach(function (konten) {
      peta[konten.kunci] = konten;
    });

    el.refList.innerHTML = '';
    URUTAN.forEach(function (kunci) {
      var konten = peta[kunci] || {};
      var dok = DOKUMENTASI[kunci];
      var sitasi = ambilDaftar(konten.referensi, []).slice(0, 2).join(' · ');

      var tautan = document.createElement('a');
      tautan.className = 'ref-card';
      tautan.href = dok.url;
      tautan.target = '_blank';
      tautan.rel = 'noopener noreferrer';
      tautan.setAttribute('aria-label', dok.judul + ': dokumentasi resmi (buka di tab baru)');

      var teks = document.createElement('span');
      var judul = document.createElement('span');
      judul.className = 'ref-name';
      judul.textContent = dok.judul;
      var sub = document.createElement('span');
      sub.className = 'ref-sub';
      sub.textContent = sitasi || 'Dokumentasi resmi';
      teks.append(judul, sub);

      var panah = document.createElement('span');
      panah.className = 'ref-arrow';
      panah.setAttribute('aria-hidden', 'true');
      panah.textContent = '↗';

      tautan.append(teks, panah);
      el.refList.appendChild(tautan);
    });
  }

  function render(jawaban, daftarKonten) {
    var maks = PARAM_IDS.length * MAKS_PER_PERTANYAAN;
    var hasil = daftarKonten.map(function (konten) {
      return Object.assign({}, konten, { skor: hitungSkor(konten, jawaban) });
    });
    var urut = hasil.slice().sort(function (a, b) {
      return b.skor - a.skor || URUTAN.indexOf(a.kunci) - URUTAN.indexOf(b.kunci);
    });
    var teratas = urut[0];
    var namaTeratas = teratas.nama || teratas.kunci;
    var seri = urut.filter(function (h) {
      return h.skor === teratas.skor;
    });

    el.rekomNama.textContent = namaTeratas;
    el.rekomJenis.textContent = teratas.jenis || '';
    el.rekomRingkasan.textContent = teratas.ringkasan || '';

    if (seri.length > 1) {
      el.skorSeri.textContent = 'Skor tertinggi sama antara ' +
        seri.map(function (h) { return h.nama || h.kunci; }).join(' dan ') +
        ' (' + teratas.skor + ' / ' + maks + '). Pilih yang paling dekat dengan kebutuhan Anda.';
      el.skorSeri.classList.remove('d-none');
    } else {
      el.skorSeri.classList.add('d-none');
    }

    renderSkor(urut, teratas, maks);

    el.kenapaNama.textContent = namaTeratas;
    var alasan = ambilDaftar(teratas.cocok_untuk, teratas.kelebihan).slice(0, 3);
    var tradeoff = ambilDaftar(teratas.kurang_cocok_untuk, teratas.kekurangan).slice(0, 3);
    isiDaftar(el.alasanList, alasan, 'Belum ada catatan kelebihan untuk pilihan ini.');
    isiDaftar(el.tradeoffList, tradeoff, 'Belum ada catatan trade-off untuk pilihan ini.');

    renderReferensi(hasil);

    el.memuat.classList.add('d-none');
    el.konten.classList.remove('d-none');
    document.title = 'Rekomendasi ' + namaTeratas + ' — Pemandu Penyimpanan Big Data';
  }

  function mulai() {
    var jawaban = bacaJawaban();

    muatSemuaKonten()
      .then(function (daftarKonten) {
        if (validasiJawaban(jawaban, daftarKonten).length) {
          tampilkanError(
            'Jawaban belum lengkap',
            'Halaman Hasil membutuhkan jawaban untuk keenam pertanyaan Pemandu. Isi Pemandu dulu, atau coba salah satu contoh kasus di Beranda.',
            [
              { teks: 'Isi Pemandu', href: 'pemandu.html', gaya: 'green' },
              { teks: 'Kembali ke Beranda', href: 'index.html', gaya: 'soft' }
            ]
          );
          return;
        }
        render(jawaban, daftarKonten);
      })
      .catch(function (err) {
        console.error(err);
        tampilkanError(
          'Data rekomendasi gagal dimuat',
          'Pastikan folder data berisi berkas konten dan halaman ini dibuka lewat server web (misalnya GitHub Pages), bukan langsung dari berkas di komputer.',
          [
            { teks: 'Kembali ke Beranda', href: 'index.html', gaya: 'soft' }
          ]
        );
      });
  }

  mulai();
})();
