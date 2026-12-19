# Dokumentasi Arsitektur & Operasional Web (Sandi Cendekia)

Dokumen ini menjelaskan arsitektur teknis, pengelolaan state, dan panduan operasional server web untuk aplikasi **Sandi Cendekia** (Kelana Cita / Cendekia Haven).

---

## 1. Identitas & Desain Visual
- **Nama Aplikasi**: Sandi Cendekia (Kelana Cita, Cendekia Haven)
- **Tema Visual**: Binder catatan kepramukaan dengan nuansa kayu, krem hangat, emas, dan sidebar hijau hutan (`--forest`, `--wood`, `--gold`, `--bg`).
- **Navigasi Sejajar**: Menyediakan tombol pengalih mode `Admin / Guru` dan `Game` di dalam sidebar binder.
- **Parameter URL (`?mode=game`)**: Memungkinkan pembungkus aplikasi seluler (APK/TWA) langsung memuat antarmuka siswa/game (`?mode=game`) saat aplikasi diluncurkan.

---

## 2. Penyimpanan State & Manajemen Data (`storage.js`)
- **Namespace LocalStorage**: `sandi_cendekia_state_v1`
- **Struktur State Default**:
  - `school`: Nama sekolah/kwartir (default: `"Kwartir Mandiri"`)
  - `regu`: Nama regu siswa (default: `"Regu Mandiri"`)
  - `avatar`: Pilihan avatar (`"Budi"` atau `"Siti"`)
  - `score`: Total perolehan poin
  - `harvest`: Jumlah panen/ternak di Cendekia Haven
  - `verified`: Status verifikasi lapangan (boolean)
  - `donePos`: Peta pos CBT yang telah diselesaikan
  - `doneDarma`: Daftar 10 Sandi Darma yang ditandai tuntas
  - `pos`: Bank soal pilihan ganda (dimuat dari `quests-seed.json` jika kosong)
- **Fitur Ekspor/Impor**:
  - Ekspor rekapitulasi capaian ke format **CSV**.
  - Ekspor dan impor cadangan konfigurasi lengkap dalam format **JSON** untuk pemulihan data lintas perangkat.

---

## 3. Panduan Menjalankan Server Lokal & Deploy
1. **Menjalankan Server Lokal untuk Folder `web/`**:
   Pastikan direktori publik diarahkan langsung ke dalam folder `web`:
   ```bash
   cd D:\sandicendekia.web.app\web
   python -m http.server 8000
   ```
   Atau menggunakan Node.js:
   ```bash
   npx http-server D:\sandicendekia.web.app\web -p 8000
   ```
   * Akses Mode Admin: [http://localhost:8000](http://localhost:8000)
   * Akses Mode Game: [http://localhost:8000?mode=game](http://localhost:8000?mode=game)

2. **Konfigurasi Hosting Publik (Firebase / Vercel / Netlify)**:
   Atur direktori publik (*public directory* / *output directory*) penayangan hosting menunjuk ke folder **`web`**. Dilarang mengunggah folder `app` atau file di luar `web` ke server hosting web publik.
