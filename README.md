# WebGIS Pemetaan Kasus Keracunan MBG Kalimantan

Halaman statis (HTML + CSS + JavaScript + Leaflet). Tidak perlu server khusus.

## Cara menjalankan di komputer
Buka `index.html` langsung di browser (butuh internet untuk Leaflet, font, dan peta dasar).
Data dibaca dari `data/data.js`, jadi tidak butuh Live Server.

## Cara publikasi
Seret seluruh folder ini ke https://app.netlify.com/drop

## Memperbarui data
Data di `data/data.js` dibuat dari tiga layer QGIS:
`data_sekolah.geojson`, `data_sppg.geojson`, `batas_wilayah_1.geojson`.
Berkas `data/*.geojson` adalah versi yang sudah dirapikan (batas wilayah disederhanakan, tanggal berformat YYYY-MM-DD).
