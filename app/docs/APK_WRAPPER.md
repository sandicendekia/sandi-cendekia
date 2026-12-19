# Catatan Pembungkus APK Android (Sandi Cendekia)

Dokumen ini berisi spesifikasi teknis untuk pembungkusan proyek web **Sandi Cendekia** menjadi aplikasi Android (APK/AAB) menggunakan TWA (*Trusted Web Activity*), WebView, atau Capacitor.

---

## 1. Identitas Paket & Konfigurasi
- **Package Name**: `id.sekolah.sandicendekia`
- **Start URL / Entry Point**: 
  - Jika dibungkus sebagai WebView offline: `file:///android_asset/index.html?mode=game`
  - Jika menggunakan TWA (PWA hosted): `https://domain-anda.com/index.html?mode=game`
- **Orientasi Layar**: Portrait (disarankan untuk pengalaman binder dan kuis seluler yang optimal).

---

## 2. Pengelolaan Aset Sumber (`res-source/`)
- Seluruh master aset grafik seperti ikon adaptif, maskable icon, dan splash screen Android disimpan di dalam folder **`app/res-source/`** (misalnya `splash-app.jpeg`).
- Artefak build APK atau AAB yang dihasilkan dari proses kompilasi disimpan di dalam folder **`app/build/`** (tidak disertakan ke dalam repositori web publik).
