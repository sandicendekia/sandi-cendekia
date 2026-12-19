# Panduan Setup GitHub HTTPS & Workflow Deploy (Sandi Cendekia)

Dokumen ini mendokumentasikan panduan dan standar operasional untuk menghubungkan dan melakukan *deploy* proyek **Sandi Cendekia** (Kelana Cita / Cendekia Haven) ke GitHub menggunakan protokol **HTTPS**.

---

## 1. Aturan Kebersihan Root & Git Ignore Terdistribusi
Sesuai aturan ketat proyek, **dilarang membuat file `.gitignore` di root direktori**. Sebagai gantinya, file `.gitignore` ditempatkan secara terpisah di dalam folder modul masing-masing:
- **`web/.gitignore`**: Mengabaikan file sampah web, node_modules, dan direktori build lokal.
- **`app/.gitignore`**: Mengabaikan direktori build Android, cache Gradle, `.idea`, dan `local.properties`.
- **`app/android/google-services.json`**: File konfigurasi Firebase diletakkan di dalam `app/android/` dan dikecualikan dari publik jika diperlukan.

---

## 2. Langkah Inisialisasi & Remote HTTPS
1. Inisialisasi Git repository di root proyek (jika belum):
   ```bash
   git init -b main
   ```
2. Hubungkan repository ke remote menggunakan protokol **HTTPS** (bukan SSH):
   ```bash
   git remote add origin https://github.com/sandicendekia/sandi-cendekia.git
   ```

---

## 3. Autentikasi via Terminal
Untuk memastikan otorisasi menggunakan HTTPS:
- Gunakan **GitHub CLI** dengan protokol HTTPS:
  ```bash
  gh auth login --git-protocol https
  ```
- Atau biarkan **Windows Credential Manager** / Git Credential Manager memunculkan pop-up login / Personal Access Token (PAT) saat perintah `git push` pertama kali dijalankan.

---

## 4. Sinkronisasi Versi Cache Service Worker (`sw.js`)
Sebelum melakukan *push* dan pembaruan berkala ke production (`https://sandicendekia.web.app/`), pastikan untuk menaikkan versi cache di dalam file **`web/sw.js`** (misalnya dari `sandi-cendekia-v1` ke `sandi-cendekia-v2`) agar peramban siswa dan guru segera memuat pembaruan aset terbaru.
