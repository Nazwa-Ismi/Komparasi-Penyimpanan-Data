(function () {
  'use strict';

  var HURUF = ['A', 'B', 'C', 'D'];
  var FILE_KONTEN = [
    'data/konten_sql.json',
    'data/konten_mongodb.json',
    'data/konten_cassandra.json'
  ];

  var CADANGAN = [
    {
      pertanyaan: 'Dua saldo rekening bank harus selalu berubah secara bersamaan agar konsisten. Database mana yang paling cocok?',
      pilihan: ['Database SQL (relasional)', 'MongoDB', 'Cassandra'],
      benar: 0,
      penjelasan: 'SQL mendukung transaksi ACID yang ketat sehingga perubahan dua saldo rekening dijamin konsisten sepenuhnya.'
    },
    {
      pertanyaan: 'Sebuah katalog toko online menyimpan sepatu (dengan ukuran) dan laptop (dengan spesifikasi prosesor). Model mana yang paling pas?',
      pilihan: ['Baris wide-column Cassandra', 'Dokumen MongoDB', 'Tabel SQL dengan kolom tetap yang sama'],
      benar: 1,
      penjelasan: 'Dokumen MongoDB sangat fleksibel untuk produk yang atributnya berbeda-beda dalam satu katalog.'
    },
    {
      pertanyaan: 'Ribuan sensor IoT mengirim data suhu secara terus-menerus, dan biasanya dibaca berdasarkan ID perangkat dan waktu. Mana pilihan terbaik?',
      pilihan: ['MongoDB', 'Database SQL', 'Cassandra'],
      benar: 2,
      penjelasan: 'Cassandra dirancang untuk penulisan data masif yang stabil dan pencarian cepat berdasarkan partition key seperti ID perangkat dan waktu.'
    }
  ];

  var soal = [];
  var jawaban = {};
  var sudahDicek = false;

  var el = {
    quizList: document.getElementById('quizList'),
    remainingText: document.getElementById('remainingText'),
    btnCheck: document.getElementById('btnCheck'),
    btnReset: document.getElementById('btnReset'),
    progressLabel: document.getElementById('progressLabel'),
    progressStat: document.getElementById('progressStat'),
    progressSegments: document.getElementById('progressSegments'),
    progressNote: document.getElementById('progressNote')
  };

  function muatSemuaSoal() {
    return Promise.all(FILE_KONTEN.map(function (url) {
      return fetch(url, { cache: 'no-store' })
        .then(function (res) {
          return res.ok ? res.json() : null;
        })
        .catch(function () {
          return null;
        });
    })).then(function (daftarData) {
      var gabungan = [];
      daftarData.forEach(function (data) {
        if (data && Array.isArray(data.kuis)) {
          gabungan = gabungan.concat(data.kuis);
        }
      });
      soal = gabungan.length ? gabungan : CADANGAN;
      renderSoal();
      updateSidebar();
    });
  }

  function renderSoal() {
    el.quizList.innerHTML = '';
    soal.forEach(function (q, qIdx) {
      var card = document.createElement('article');
      card.className = 'quiz-card';

      var label = document.createElement('p');
      label.className = 'question-label';
      label.textContent = 'Soal ' + String(qIdx + 1).padStart(2, '0');

      var teks = document.createElement('h2');
      teks.className = 'question-text';
      teks.textContent = q.pertanyaan;

      var opsiWrap = document.createElement('div');
      q.pilihan.forEach(function (opt, oIdx) {
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'option-btn';

        if (sudahDicek) {
          btn.disabled = true;
          if (oIdx === q.benar) {
            btn.classList.add('is-correct');
          } else if (jawaban[qIdx] === oIdx) {
            btn.classList.add('is-wrong');
          }
        } else if (jawaban[qIdx] === oIdx) {
          btn.classList.add('is-selected');
        }

        btn.addEventListener('click', function () {
          if (sudahDicek) {
            return;
          }
          jawaban[qIdx] = oIdx;
          renderSoal();
          updateSidebar();
        });

        var huruf = document.createElement('span');
        huruf.className = 'option-letter';
        huruf.textContent = HURUF[oIdx] || String(oIdx + 1);

        var isi = document.createElement('span');
        isi.textContent = opt;

        var cek = document.createElement('span');
        cek.className = 'option-check';
        cek.setAttribute('aria-hidden', 'true');
        cek.textContent = '✓';

        btn.append(huruf, isi, cek);
        opsiWrap.appendChild(btn);
      });

      card.append(label, teks, opsiWrap);

      if (sudahDicek && q.penjelasan) {
        var exp = document.createElement('div');
        exp.className = 'explanation-box';
        var strong = document.createElement('strong');
        strong.textContent = 'Penjelasan: ';
        exp.append(strong, document.createTextNode(q.penjelasan));
        card.appendChild(exp);
      }

      el.quizList.appendChild(card);
    });
  }

  function updateSidebar() {
    var total = soal.length;
    var terjawab = Object.keys(jawaban).length;
    var sisa = total - terjawab;

    el.progressSegments.innerHTML = '';
    for (var i = 0; i < total; i++) {
      var seg = document.createElement('div');
      seg.className = 'progress-seg' + (jawaban[i] !== undefined ? ' is-filled' : '');
      el.progressSegments.appendChild(seg);
    }

    if (!sudahDicek) {
      el.progressLabel.textContent = 'Progres kamu';
      el.progressStat.textContent = terjawab + ' dari ' + total + ' terjawab';
      el.progressNote.textContent = sisa > 0
        ? 'Jawab semua ' + total + ' soal buat mengecek pemahamanmu.'
        : 'Semua soal sudah terjawab! Klik Periksa jawaban.';
      el.remainingText.textContent = sisa > 0
        ? sisa + ' soal belum dijawab'
        : 'Siap diperiksa!';
    } else {
      var skor = 0;
      soal.forEach(function (q, i) {
        if (jawaban[i] === q.benar) {
          skor++;
        }
      });
      el.progressLabel.textContent = 'Hasil akhir';
      el.progressStat.textContent = 'Skor ' + skor + ' / ' + total;
      el.progressNote.textContent = skor === total
        ? 'Mantap! Semua jawabanmu benar.'
        : 'Cek penjelasan di tiap soal buat mengulas yang masih keliru.';
      el.remainingText.textContent = 'Selesai · ' + skor + ' dari ' + total + ' benar';
    }
  }

  el.btnCheck.addEventListener('click', function () {
    if (!Object.keys(jawaban).length) {
      window.alert('Pilih minimal satu jawaban dulu sebelum memeriksa ya.');
      return;
    }
    sudahDicek = true;
    el.btnCheck.classList.add('d-none');
    el.btnReset.classList.remove('d-none');
    renderSoal();
    updateSidebar();
  });

  el.btnReset.addEventListener('click', function () {
    jawaban = {};
    sudahDicek = false;
    el.btnCheck.classList.remove('d-none');
    el.btnReset.classList.add('d-none');
    renderSoal();
    updateSidebar();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  muatSemuaSoal();
})();