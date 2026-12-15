# Pemandu Penyimpanan Big Data

Aplikasi web edukasi yang membantu mahasiswa dan pengembang pemula menentukan **lebih cocok memakai SQL, MongoDB, atau Cassandra** untuk kebutuhan datanya.

Projek UAS mata kuliah Data Raya dan Pemrograman, Program Studi Ilmu Komputer, Universitas Negeri Jakarta, 2026. Kelompok 8.

**Tautan aplikasi:** ISI-DENGAN-TAUTAN-GITHUB-PAGES

## Fitur

- **Pemandu:** enam pertanyaan singkat tentang kebutuhan data (bentuk data, konsistensi, skala, pola akses, perubahan struktur, ketersediaan).
- **Hasil:** rekomendasi penyimpanan, skor tiap pilihan, alasan, kapan sebaiknya tidak dipakai, dan referensi.
- **Belajar:** ringkasan SQL, MongoDB, dan Cassandra, tabel perbandingan, dan glosarium istilah.
- **Kuis:** soal pilihan ganda untuk menguji pemahaman.

## Cara kerja rekomendasi

Setiap jawaban memberi poin kepada ketiga pilihan, dan pilihan dengan skor tertinggi menjadi rekomendasi. Nilai poinnya disusun dari literatur yang dirujuk di laporan. Aplikasi ini adalah alat bantu edukasi berbasis aturan, bukan hasil pengukuran performa, sehingga keputusan akhir tetap perlu disesuaikan dengan kebutuhan nyata.

## Menjalankan di komputer sendiri

Halaman membaca file JSON dengan `fetch`, jadi tidak bisa dibuka dengan klik dua kali. Jalankan server lokal dari folder ini:

```
python -m http.server 8000
```

Lalu buka http://localhost:8000 di browser. Alternatifnya, pakai ekstensi Live Server di VS Code.

## Struktur

```
index.html          Beranda
pemandu.html        Pemandu pertanyaan
hasil.html          Hasil rekomendasi
belajar.html        Materi belajar
kuis.html           Kuis
data/
  pertanyaan.json   Pertanyaan dan pilihan jawaban
  konten_sql.json
  konten_mongodb.json
  konten_cassandra.json
```

## Anggota kelompok

- ISI nama anggota 1
- ISI nama anggota 2
- ISI nama anggota 3

## Referensi

Daftar pustaka lengkap ada di laporan.
