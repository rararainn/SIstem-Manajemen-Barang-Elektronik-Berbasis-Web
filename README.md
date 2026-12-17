# Laptop Price Sorting — Revisi v4: Upload CSV sendiri

## Menjalankan lewat VS Code dan localhost
1. Stop Live Server proyek lama. Ekstrak ZIP ke **folder baru**.
2. Di VS Code, File > Open Folder, buka Sistem-Manajemen-Barang-Elektronik-Revisi-v4 (folder utama berisi index.html).
3. Klik kanan **index.html di folder utama** > Open with Live Server.
4. Di Chrome, tekan Ctrl+F5 (hard reload) dan klik Worst Case, Best Case, atau Average Case.
5. Panel terbuka segera. Jika JavaScript aktif, aplikasi membaca CSV dari laptop-js/data/ dan mengulang sorting; tunggu status **Sorting berhasil dijalankan ulang: 1.303 data**. Hasil uji tersimpan tampil sementara, bukan klaim bahwa browser telah mengukur ulang.
6. Untuk memeriksa waktu eksekusi aktual, pilih Waktu aktual setelah status berhasil. Untuk menampilkan data awal, pilih Data sebelum sorting.

Versi utama index.html berisi seluruh JavaScript dan aset secara mandiri; tidak bergantung pada file JS terpisah yang mungkin tersimpan di cache. Jika menggunakan Live Server dari folder laptop-js, index.html di dalam laptop-js juga bekerja (scripts diberi versi cache). Kedua halaman memprioritaskan CSV aktual lewat HTTP, dan memakai salinan isi CSV lokal jika jalurnya salah atau server mengembalikan data tidak valid. Tidak diperlukan input manual untuk ketiga skenario bawaan. Gunakan Upload CSV Sendiri untuk data pilihan pengguna.

Buka-Website.html juga tersedia untuk penggunaan langsung tanpa server. Jika ada masalah, lihat pesan status dan buka F12 > Console; kirim pesan error merah (bila ada).

## Mengunggah CSV sendiri
1. Buka panel **Upload CSV Sendiri**.
2. Klik Pilih file CSV dan pilih satu file .csv dari komputer.
3. Nama file dan jumlah baris muncul setelah validasi. Klik **Jalankan Sorting CSV**.
4. Kedua algoritma memakai urutan asli file yang diunggah (tidak diacak atau diurutkan sebelumnya), kemudian menampilkan estimasi T(n), jumlah perbandingan, grafik, dan tabel hasil. Pilih Waktu aktual bila ingin mengukur stopwatch; pilih Data sebelum sorting untuk melihat input awal.
5. Pilih file berbeda untuk mengulang dengan dataset lain. Hasil sebelumnya disembunyikan agar tidak tertukar.

CSV perlu memiliki header Company, TypeName, Price. Header Price_euros juga didukung (misalnya dataset Kaggle); kolom tambahan dan urutan kolom yang berbeda diperbolehkan. Pemisah koma dan titik koma (CSV Excel) didukung. Harga angka nonnegatif; untuk CSV titik koma, desimal koma juga diterima. Maksimal 5.000 baris dan 10 MB per file untuk menjaga pengujian browser tetap responsif. File dibaca di browser lokal, tidak dikirim ke server. Dataset unggahan tidak mengganti tiga dataset bawaan dan tidak disimpan setelah reload.

Contoh:
```csv
Company,TypeName,Price
Acer,Notebook,500
Apple,Ultrabook,1200
Lenovo,Notebook,400
```

## Source code
- laptop-js/insertion_sort.js dan laptop-js/merge_sort.js: tetap persis seperti file asli.
- laptop-js/dataset.js: membaca CSV langsung pada localhost, dengan fallback yang identik.
- laptop-js/benchmark.js: memanggil kedua algoritma pada salinan data yang sama, menghitung operasi dasar, dan mengukur running time.
- laptop-js/main.js: event toggle native, rendering, status.
- laptop-js/index.template.html: template halaman; laptop-js/index.html halaman lengkap.
- build_offline.py: jalankan python build_offline.py setelah mengubah template/CSV/JS agar kedua index dan HTML mandiri diperbarui. Dibutuhkan Node.js dan matplotlib hanya untuk membangun ulang, bukan membuka website.
- generate_snapshots.js: menjalankan algoritma asli saat build, menghasilkan tabel dan grafik estimasi cadangan, agar hasil pengujian tetap bisa dilihat jika JavaScript browser gagal. Semua tabel/grafik cadangan berasal dari pengujian aktual operasi dasar, bukan hardcoded.
- laptop-js/data/: tiga CSV (1.303 data per skenario).

## Pengujian
Ukuran sampel bawaan: 100, 200, 400, 600, 800, 1000, 1303 data. CSV pengguna diuji sampai jumlah data aktual; untuk n ≤ 200, ukuran sampel diatur menjadi sekitar 25%, 50%, 75%, 100%. T(n) estimasi memakai C_op × C(n), dengan asumsi 1000000 instruksi/detik, C_op Insertion Sort 1 mikrodetik dan Merge Sort 2 mikrodetik. Waktu aktual diukur terpisah ketika mode Waktu aktual dipilih (median 5 batch × 20 eksekusi). Worst Case dengan data terbalik adalah worst case untuk Insertion Sort, bukan selalu untuk Merge Sort.

| Skenario | C(n) Insertion Sort | C(n) Merge Sort |
| --- | ---: | ---: |
| Worst Case | 847297 | 6954 |
| Best Case | 1302 | 7094 |
| Average Case | 407803 | 11889 |
