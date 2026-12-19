# Analisis Naive String Matching

Tugas Besar Analisis Kompleksitas Algoritma

**Analisis Perbandingan Kompleksitas Waktu Algoritma Naive String Matching Iteratif dan Rekursif dalam Pencarian Kategori Destinasi Wisata**

## Cara tercepat (Windows)

Dobel klik **`run.bat`**. Skrip ini membuat lingkungan Python, memasang paket, membangun tampilan web, menjalankan server dan membuka browser di http://127.0.0.1:8000 secara otomatis.

Prasyarat: Python 3.11 atau lebih baru (centang *Add python.exe to PATH* saat instalasi) dan Node.js 22.12 atau lebih baru. Pertama kali dijalankan butuh internet dan beberapa menit. Setelah itu server langsung menyala. Biarkan jendelanya terbuka selama web dipakai.

## Kelompok 4

| Nama | NIM |
|---|---|
| YAZID YASKUR M | 109082500078 |
| HANIF RIZKI SALAM | 109082500058 |
| CHRISTIAN DAVID | 109082500043 |

## Menjalankan di Windows

Buka PowerShell di folder tourism-finder. Gunakan Python 3.11 atau lebih baru dan Node.js 22.12 atau lebih baru dengan npm. Pengujian proyek memakai Python 3.14.2 dan Node 26.13.1. Instalasi pertama memerlukan internet.

Jika `py` tidak dikenali, ganti `py` dengan `python`.

```powershell
py -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r backend/requirements.txt
Set-Location frontend
npm.cmd ci
npm.cmd run build
Set-Location ..
.\.venv\Scripts\python.exe -m uvicorn main:app --app-dir backend --host 127.0.0.1 --port 8000
```

Buka [Analisis Naive String Matching](http://127.0.0.1:8000). Biarkan terminal berjalan. Tekan Ctrl+C untuk berhenti. Untuk sesi berikutnya cukup jalankan perintah terakhir. Font, data dan kode antarmuka disajikan dari komputer lokal.

Saat mengembangkan antarmuka, jalankan server Python dan buka terminal kedua di frontend. Jalankan `npm.cmd run dev` dan buka URL yang diberikan Vite. Vite meneruskan /api ke port 8000. Setelah mengubah sumber, jalankan build lagi sebelum memakai versi di port 8000. Jika folder dist belum ada saat FastAPI mulai berjalan, mulai ulang FastAPI setelah build.

Di Linux atau macOS buat lingkungan dengan `python3 -m venv .venv`, gunakan `.venv/bin/python` sebagai pengganti executable Python Windows, `cd` untuk berpindah folder dan `npm` untuk npm.cmd.

## Pengujian

Dari folder proyek, jalankan perintah berikut di terminal terpisah.

```powershell
.\.venv\Scripts\python.exe -m unittest discover -s backend/tests -t backend -v
.\.venv\Scripts\python.exe backend/export.py
```

Perintah kedua menimpa benchmark.csv. Simpan salinan jika ingin mempertahankan data awal. Berkas ini berisi empat kasus × 17 ukuran × dua metode, dengan sepuluh sampel per baris. Dashboard juga dapat mengekspor hasil sesi aktif, termasuk teks dan pola aktual. Data sesi hilang saat berpindah halaman.

## Alur aplikasi

1. Frontend mengirim konfigurasi pengujian ke FastAPI. Server menormalkan pola dan memakai kumpulan 50 deskripsi wisata sebagai sumber teks pada mode Real Dataset.
2. backend/algorithms.py memuat kedua implementasi. iterative menggeser indeks awal i satu per satu. recursive membagi rentang kandidat di titik tengah dan memproses sisi kiri lebih dahulu. Variabel nonlocal comparisons menyimpan total perbandingan di semua daun. Keduanya mengembalikan jumlah, daftar posisi terurut dan jumlah perbandingan. Pola kosong atau lebih panjang dari teks memberi hasil nol. Form dan API menolak pola kosong.
3. Analysis.jsx mengirim satu POST /api/test untuk setiap ukuran. Server mengirim progres per putaran dalam format NDJSON. Pembatalan menghentikan antrean dan server memeriksa koneksi di sela putaran. Results.jsx menggunakan median untuk grafik Recharts dan menghitung selisih relatif terhadap waktu terlama. Rata-rata pada kesimpulan memberi bobot yang sama pada setiap ukuran.
4. Bagian Waktu dan ruang menjelaskan perhitungan teoretis di bawah hasil.

## Metode eksperimen

Real Dataset menggabungkan deskripsi dengan spasi, mengulang korpus dan memotongnya menjadi n karakter. Average memakai random.Random(42).choices dengan alfabet seragam a sampai z dan satu spasi. Seed diulang tiap ukuran agar awalan teks dapat direproduksi pada versi Python yang sama. Best dan Worst memakai teks a berulang. Pola terbaik terdiri dari b, sedangkan pola terburuk memiliki m − 1 huruf a diikuti b. Opsi penyamaan panjang memakai m dari kata kunci. Eksperimen kuadratik mengesampingkan opsi itu.

Setiap metode dipanaskan satu kali. Urutan dibalik tiap putaran. Durasi dalam milidetik dihitung dari selisih time.perf_counter_ns() dibagi ukuran batch dan 1.000.000. Untuk n ≤ 20 ada 100 panggilan per sampel, untuk 21–100 ada 10, selebihnya satu. Waktu mencakup pemanggilan fungsi, loop pengukuran dan pembentukan hasil. Penyiapan data, validasi, HTTP dan rendering berada di luar timer. Statistik memakai nilai sebelum pembulatan. Durasi kecil peka terhadap beban komputer. Tutup aplikasi berat dan ulangi pengujian bila diperlukan.

Untuk 1 ≤ m ≤ n, k = n − m + 1. Setiap kandidat memerlukan 1 sampai m perbandingan. Pohon rekursi mempunyai k daun dan k − 1 simpul internal. Waktu terbaik Θ(k), rata-rata Θ(k) pada karakter independen seragam dengan alfabet tetap lebih dari satu simbol, dan terburuk Θ(km). Ruang bantu loop O(1), stack rekursif O(log k) untuk k ≥ 2, dan daftar hasil O(z) untuk z kemunculan. Derivasi lengkap ada di bagian Waktu dan ruang.

## Skenario presentasi

1. Di Analisis, gunakan Real Dataset, pola pantai, Multiple Test dan 10 pengulangan. Klik Bandingkan Semua. Perlihatkan n = 1 yang lebih pendek dari pola. Durasi masih diukur walau tidak ada karakter yang dibandingkan.
2. Buka tabel detail dan teks aktual. Bandingkan grafik waktu dengan garis jumlah perbandingan yang berimpit. Jelaskan biaya pemanggilan fungsi, lalu unduh CSV.
3. Ulangi untuk Best, Average dan Worst dengan m tetap. Untuk eksperimen kuadratik, kosongkan pilihan dan pilih 100, 200, 500 dan 1000. Aktifkan m = ⌊n/2⌋ pada Worst. Untuk n = 1000 ada 501 × 500 = 250.500 perbandingan. Hindari menyimpulkan kelas kompleksitas dari bentuk grafik saja.
