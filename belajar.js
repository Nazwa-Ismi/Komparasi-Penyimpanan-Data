(function () {
  'use strict';

  var URUTAN = ['sql', 'mongodb', 'cassandra'];
  var FILE_KONTEN = {
    sql: 'data/konten_sql.json',
    mongodb: 'data/konten_mongodb.json',
    cassandra: 'data/konten_cassandra.json'
  };

  var IKON = {
    sql: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="2"></rect><path d="M3 10h18M3 15h18M9 4v16"></path></svg>',
    mongodb: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="8" y1="13" x2="16" y2="13"></line><line x1="8" y1="17" x2="13" y2="17"></line></svg>',
    cassandra: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="5" r="2.5"></circle><circle cx="6" cy="18" r="2.5"></circle><circle cx="18" cy="18" r="2.5"></circle><line x1="10.8" y1="7.2" x2="7.2" y2="15.8"></line><line x1="13.2" y1="7.2" x2="16.8" y2="15.8"></line><line x1="8.5" y1="18" x2="15.5" y2="18"></line></svg>'
  };

  var CADANGAN = {
    sql: {
      nama: 'SQL',
      jenis: 'Relasional',
      ringkasan: 'Menyimpan data di dalam tabel terstruktur. Gunakan join untuk menghubungkan data dan transaksi agar setiap perubahan tetap konsisten.',
      cocok_untuk: ['Pesanan, pembayaran, dan laporan keuangan'],
      glosarium: [
        { istilah: 'Schema', arti: 'Struktur dan aturan baku yang menentukan bentuk data di dalam tabel.' },
        { istilah: 'Join', arti: 'Kueri untuk menggabungkan baris data yang saling berkaitan dari beberapa tabel.' }
      ]
    },
    mongodb: {
      nama: 'MongoDB',
      jenis: 'Dokumen',
      ringkasan: 'Menyimpan data terkait bersama-sama dalam dokumen fleksibel. Isi tiap dokumen dalam satu koleksi tidak harus selalu identik.',
      cocok_untuk: ['Katalog produk dan konten yang sering berubah'],
      glosarium: [
        { istilah: 'BSON', arti: 'Format biner mirip JSON yang dipakai MongoDB untuk menyimpan dokumen.' },
        { istilah: 'Sharding', arti: 'Cara membagi data koleksi besar ke beberapa server agar beban tetap ringan.' }
      ]
    },
    cassandra: {
      nama: 'Cassandra',
      jenis: 'Wide-Column',
      ringkasan: 'Membagi data ke banyak node sekaligus. Tabel dirancang berdasarkan pola kueri agar mampu menangani penulisan masif di skala besar.',
      cocok_untuk: ['Data sensor IoT dan log aktivitas'],
      glosarium: [
        { istilah: 'Partition Key', arti: 'Nilai kunci yang menentukan di server (node) mana data disimpan dan dicari.' },
        { istilah: 'Eventual Consistency', arti: 'Salinan data di berbagai server akan kembali sinkron setelah jeda waktu singkat.' }
      ]
    }
  };

  var el = {
    modelList: document.getElementById('modelList'),
    glossaryCount: document.getElementById('glossaryCount'),
    glossaryList: document.getElementById('glossaryList')
  };

  function muatKonten(kunci) {
    return fetch(FILE_KONTEN[kunci], { cache: 'no-store' })
      .then(function (res) {
        if (!res.ok) {
          throw new Error('Gagal memuat ' + FILE_KONTEN[kunci]);
        }
        return res.json();
      })
      .then(function (data) {
        return Object.assign({ kunci: kunci }, data);
      })
      .catch(function () {
        return Object.assign({ kunci: kunci }, CADANGAN[kunci]);
      });
  }

  function renderModel(daftar) {
    el.modelList.innerHTML = '';
    daftar.forEach(function (item, idx) {
      var col = document.createElement('div');
      col.className = 'col-12 col-md-4';

      var card = document.createElement('article');
      card.className = 'model-card';

      var top = document.createElement('div');
      top.className = 'model-top';

      var icon = document.createElement('span');
      icon.className = 'model-icon';
      icon.setAttribute('aria-hidden', 'true');
      icon.innerHTML = IKON[item.kunci] || IKON.sql;

      var num = document.createElement('span');
      num.className = 'micro-label';
      num.textContent = 'Model 0' + (idx + 1);
      top.append(icon, num);

      var nama = document.createElement('h2');
      nama.className = 'model-nama';
      nama.textContent = item.nama || item.kunci;

      var jenis = document.createElement('p');
      jenis.className = 'model-jenis';
      jenis.textContent = item.jenis || '';

      var desc = document.createElement('p');
      desc.className = 'model-desc';
      desc.textContent = item.ringkasan || '';

      var cocok = Array.isArray(item.cocok_untuk) && item.cocok_untuk.length
        ? item.cocok_untuk[0]
        : 'Berbagai kebutuhan data';

      var foot = document.createElement('p');
      foot.className = 'model-foot';
      var strong = document.createElement('strong');
      strong.textContent = 'Cocok untuk: ';
      foot.append(strong, document.createTextNode(cocok));

      card.append(top, nama, jenis, desc, foot);
      col.appendChild(card);
      el.modelList.appendChild(col);
    });
  }

  function renderGlosarium(daftar) {
    var istilah = [];
    daftar.forEach(function (item) {
      if (Array.isArray(item.glosarium)) {
        istilah = istilah.concat(item.glosarium);
      }
    });

    el.glossaryCount.textContent = istilah.length + ' istilah';
    el.glossaryList.innerHTML = '';

    istilah.forEach(function (g) {
      var card = document.createElement('div');
      card.className = 'glossary-card';

      var term = document.createElement('h3');
      term.className = 'glossary-term';
      term.textContent = g.istilah || '';

      var def = document.createElement('p');
      def.className = 'glossary-def';
      def.textContent = g.arti || '';

      card.append(term, def);
      el.glossaryList.appendChild(card);
    });
  }

  function mulai() {
    Promise.all(URUTAN.map(muatKonten)).then(function (daftar) {
      renderModel(daftar);
      renderGlosarium(daftar);
    });
  }

  mulai();
})();