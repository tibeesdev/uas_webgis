<div align="center">

# 🗺️ WebGIS Pemetaan Kasus Keracunan MBG di Kalimantan

**Peta interaktif sebaran kasus keracunan Makan Bergizi Gratis (MBG) di lima provinsi Kalimantan, berdasarkan pemberitaan media daring.**

![HTML](https://img.shields.io/badge/HTML5-E34F26?logo=html5&logoColor=white)
![CSS](https://img.shields.io/badge/CSS3-1572B6?logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript&logoColor=black)
![Leaflet](https://img.shields.io/badge/Leaflet-199900?logo=leaflet&logoColor=white)
![QGIS](https://img.shields.io/badge/QGIS-589632?logo=qgis&logoColor=white)

[Demo langsung](#-demo) · [Fitur](#-fitur) · [Menjalankan](#-menjalankan-di-komputer) · [Data](#-data) · [Publikasi](#-publikasi)

</div>

<!-- Tambahkan tangkapan layar di sini, contoh:
![Tampilan WebGIS](<img width="1920" height="958" alt="image" src="https://github.com/user-attachments/assets/cf9ce6c9-337a-4476-838b-17a9030d1d2c" />

-->

---

## 📌 Tentang Proyek

Program Makan Bergizi Gratis (MBG) memproduksi makanan dalam skala besar melalui Satuan Pelayanan Pemenuhan Gizi (SPPG), lalu mendistribusikannya ke sekolah. Skala ini membuka risiko keamanan pangan. Informasi kasus keracunan umumnya tersebar sebagai berita, sehingga pola sebarannya sulit dilihat.

Proyek ini mengumpulkan kasus dari pemberitaan, menentukan koordinat sekolah dan SPPG terkait, lalu menyajikannya sebagai peta tematik yang bisa dibuka siapa pun lewat tautan.

Dikerjakan sebagai tugas mata kuliah **Geoinformatika**, Program Studi Teknologi Informasi, Fakultas Teknik, Universitas Lambung Mangkurat.

## 📊 Ringkasan Data

| | |
|---|---|
| Kejadian (klaster) | **20** |
| Estimasi korban | **1.288** |
| SPPG terlibat | **19** |
| Titik sekolah / titik SPPG | 35 / 17 |
| Wilayah | 56 kabupaten/kota, 5 provinsi |
| Periode | Januari 2025 – Agustus 2026 |

## ✨ Fitur

- **Peta berwarna per kabupaten/kota** dalam lima kelas jumlah korban, dari hijau (tidak ada kasus) sampai merah tua.
- **Titik sekolah dan SPPG** dengan pop-up detail: tanggal, korban, dugaan penyebab, dan **semua tautan berita sumber**.
- **Klik kabupaten untuk zoom ke lokasi kejadian**. Jika ada lebih dari satu kejadian, gunakan tombol *Sebelumnya* / *Berikutnya*.
- **Pencarian** sekolah, SPPG, atau kabupaten dengan navigasi keyboard.
- **Filter** provinsi dan rentang tanggal. Statistik dan warna peta ikut berubah.
- **Panel lapisan**: base layer, poligon kabupaten/kota, titik SPPG, dan titik sekolah dapat dinyalakan atau dimatikan.
- **Base layer OpenStreetMap yang dibatasi ke Kalimantan**: daratan di luar Indonesia ditutup putih, laut tetap biru.
- **Responsif** untuk desktop dan HP, dengan halaman *Tentang Proyek*, *Panduan*, dan *Kontak*.

## 🚀 Demo

> Tambahkan tautan setelah di-deploy: **https://reliable-donut-74f1c2.netlify.app/**

## 💻 Menjalankan di Komputer

Tidak perlu build, server, atau instalasi apa pun.

1. Unduh atau *clone* repositori ini.
2. Buka `index.html` di browser.

Data dibaca dari `data/data.js`, jadi halaman bisa dibuka langsung tanpa Live Server. Koneksi internet tetap dibutuhkan untuk memuat Leaflet, font, dan peta dasar OpenStreetMap.

## 🗂️ Struktur Folder

```
webgis/
├── index.html          # struktur halaman
├── style.css           # tampilan (desktop dan mobile)
├── app.js              # logika peta, filter, pencarian, zoom ke kejadian
├── README.md
└── data/
    ├── data.js         # semua data yang dipakai web (dibaca oleh app.js)
    ├── sekolah.geojson # titik lokasi kejadian
    ├── sppg.geojson    # titik SPPG
    ├── wilayah.geojson # batas kabupaten/kota (disederhanakan)
    └── mask.geojson    # penutup putih untuk daratan di luar Kalimantan
```

## 🧾 Data

Web hanya membaca `data/data.js`. Berkas `.geojson` di sampingnya adalah salinan yang bisa dibuka di QGIS.

**Atribut titik (`sekolah` dan `sppg`)**

| Kolom | Isi |
|---|---|
| `klaster` | ID kejadian, misalnya `KLR-07`. Satu kejadian dapat mencakup beberapa sekolah. |
| `provinsi`, `kabupaten` | Teks yang ditampilkan |
| `wilayah` | Nama pada batas wilayah (misalnya `Kota Banjarmasin`). **Harus sama persis**, karena dipakai untuk mewarnai peta. |
| `tanggal` | Format `YYYY-MM-DD` |
| `sekolah`, `sppg` | Nama sekolah dan SPPG |
| `korban_titik` | Korban di sekolah itu (boleh kosong) |
| `korban_klaster` | Estimasi total korban satu kejadian. Nilainya sama untuk semua baris dengan `klaster` yang sama. |
| `penyebab`, `menu`, `keluhan` | Teks (boleh kosong) |
| `link` | Daftar tautan berita |

Koordinat ditulis `[bujur, lintang]`. Warna wilayah dan angka statistik **dihitung otomatis dari titik `sekolah`**, per kejadian, sehingga menambah atau mengubah kasus langsung mengubah peta.

**Kelas warna** (diatur di bagian atas `app.js`):

| Warna | Kelas | Korban per kabupaten/kota |
|---|---|---|
| 🟩 | Tidak ada kasus | 0 |
| 🟨 | Rendah | 1–25 |
| 🟧 | Sedang | 26–60 |
| 🟥 | Tinggi | 61–150 |
| 🟥🟥 | Sangat tinggi | lebih dari 150 |

### Memperbarui data

- **Perubahan kecil** (salah ketik, tanggal, jumlah korban): edit langsung `data/data.js`, lalu muat ulang halaman.
- **Perubahan besar**: perbarui tabel di spreadsheet, ekspor ulang layer dari QGIS ke GeoJSON (EPSG:4326), lalu bangun ulang `data.js` dengan skema di atas.

Tips: simpan tanggal dalam format `YYYY-MM-DD`, pastikan nama `wilayah` cocok dengan batas wilayah, dan sederhanakan geometri batas kabupaten sebelum diekspor agar peta ringan di HP.

## 🔄 Alur Pengerjaan

```
Pencarian berita → Ekstraksi data (spreadsheet) → Koordinat sekolah & SPPG (Google Maps)
        → QGIS (join, akumulasi korban per kabupaten/kota) → Ekspor GeoJSON
        → Halaman web (Leaflet.js) → Publikasi
```

## 🌐 Publikasi

Situs ini statis, jadi cukup di-*hosting* di layanan statis mana pun.

- **Netlify**: seret folder ini ke [app.netlify.com/drop](https://app.netlify.com/drop).
- **Vercel**: *import* repositori GitHub, pilih *Framework Preset: Other*, kosongkan *Build Command*, lalu *Deploy*.
- **GitHub Pages**: aktifkan di *Settings → Pages* dan pilih cabang utama.

Pastikan `index.html` berada di root repositori.

## 🛠️ Teknologi

- [QGIS](https://qgis.org) dan Google Sheets untuk pengolahan data
- [Leaflet.js](https://leafletjs.com) untuk peta interaktif
- HTML, CSS, dan JavaScript murni (tanpa framework)
- Figma untuk perancangan antarmuka

## ⚠️ Batasan

- Hanya kasus yang **diberitakan** yang dipetakan. Kasus yang tidak terpublikasi tidak termasuk.
- Jumlah korban adalah **estimasi dari berita**. Satu kejadian bisa mencakup beberapa sekolah.
- Kabupaten/kota tanpa warna kasus **tidak berarti tidak ada kasus**, hanya belum ada pemberitaan yang tercatat.
- Proyek ini tidak menentukan penyebab medis, tidak menilai kinerja pihak tertentu, dan tidak membuat prediksi.
- Merupakan prototipe informatif.

## 👥 Tim Pengembang

- **Ahmad Tibrizi**
- **Favian Triyanda Naufal**

Program Studi Teknologi Informasi, Fakultas Teknik, Universitas Lambung Mangkurat, Banjarmasin.

## 🙏 Atribusi

- Peta dasar © [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors
- Batas administrasi: Badan Informasi Geospasial (BIG)
- Daratan untuk penutup peta: [Natural Earth](https://www.naturalearthdata.com) (domain publik)
- [Leaflet](https://leafletjs.com) (BSD-2-Clause) dan font [Inter](https://rsms.me/inter/) (SIL OFL)
- Data kasus bersumber dari pemberitaan media daring. Tautan tiap berita tersedia di pop-up peta.
