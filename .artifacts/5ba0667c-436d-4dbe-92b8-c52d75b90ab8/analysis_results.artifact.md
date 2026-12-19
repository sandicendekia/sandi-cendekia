# Laporan Struktur Direktori & Dokumentasi Proyek "Sandi Cendekia"

Proyek **Sandi Cendekia** (Kelana Cita / Cendekia Haven) telah ditata ulang ke dalam struktur direktori yang bersih, modular, dan sesuai dengan aturan ketat yang mencakup folder `web` dan `app` di tingkat root.

---

## 📂 Pohon Folder Proyek (`D:\sandicendekia.web.app`)

```text
D:\sandicendekia.web.app\
├── app\
│   ├── android\
│   │   └── README.md                 (Konfigurasi pembungkus WebView/TWA Android, package id.sekolah.sandicendekia)
│   ├── build\
│   │   └── README.md                 (Folder output build APK)
│   └── res-source\
│       ├── splash-app.jpeg           (Aset master splash screen Android)
│       └── README.md                 (Catatan aset master Android)
└── web\
    ├── index.html                    (Portal utama binder admin & game dengan splash screen overlay)
    ├── manifest.webmanifest          (Konfigurasi PWA: standalone, start_url ?mode=game, ikon master)
    ├── sw.js                         (Service Worker cache offline 'sandi-cendekia-v1')
    ├── css\
    │   └── app.css                   (Tema visual hangat kepramukaan/kayu-emas, font Nunito & Fredoka, touch target >= 56px)
    ├── data\
    │   ├── dasa-darma.json           (10 nilai Sandi Darma dari Sandi Iman s.d. Sandi Hening)
    │   └── quests.json               (Daftar pos & misi kelana cita awal)
    ├── js\
    │   ├── admin.js                  (Modul Admin / Guru: Bank soal CBT, rekap regu, white-label, ekspor/impor JSON & CSV)
    │   ├── app.js                    (Inisiasi utama, router mode, registrasi Service Worker, sinkronisasi state)
    │   ├── game.js                   (Modul Game / Siswa: Avatar Budi & Siti, peta pos CBT, 10 Sandi Darma, Cendekia Haven + kamera/manual)
    │   └── storage.js                (Manajer state `sandi_cendekia_state_v1` dengan localStorage & default seed)
    └── assets\
        ├── avatars\
        │   ├── budi.png              (Avatar penjelajah Budi)
        │   └── siti.png              (Avatar cendekia Siti)
        ├── icons\
        │   └── icon-master.png       (Aset master ikon aplikasi/PWA)
        └── splash.jpeg               (Aset master splash screen web)
```

---

## 📚 Dokumentasi Arsitektur & Fitur

### 1. Kepatuhan Aturan Root
- Di root `D:\sandicendekia.web.app` **hanya terdapat dua folder** (`web` dan `app`), tidak ada file atau folder asing lainnya di luar aturan.

### 2. Dual-Mode Portal (`Admin / Guru` & `Game`)
- **Mode Admin / Guru**:
  - *Bank Soal & Pos CBT*: Menambah, mengubah, atau menghapus soal pilihan ganda beserta bobot poin.
  - *Regu & Nilai*: Memantau skor regu, jumlah pos tuntas, pencapaian Sandi Darma, mengunduh rekapitulasi nilai (`CSV`), serta mereset progres siswa.
  - *White-Label & Cadangan*: Mengubah identitas nama sekolah/kwartir, regu default, mengunduh cadangan konfigurasi (`.json`), serta memulihkan data via file atau teks tempel.
- **Mode Game / Siswa**:
  - *Peta & CBT*: Memilih avatar penjelajah (*Budi* atau *Siti* menggunakan gambar kustom) serta mengerjakan misi pos penjelajahan.
  - *Sandi Darma*: Menandai 10 nilai kepramukaan berawalan kata "Sandi" (+10 poin per nilai).
  - *Cendekia Haven*: Mengelola panen/ternak (+5 poin) serta verifikasi kehadiran pos melalui kamera lokal atau konfirmasi manual.

### 3. PWA & Dukungan Offline
- Menggunakan Service Worker (`sw.js`) dengan cache `sandi-cendekia-v1` serta fallback navigasi aman saat offline.
- Manifest (`manifest.webmanifest`) dikonfigurasi dengan `start_url: "./index.html?mode=game"` untuk pembungkusan APK Android melalui TWA atau WebView.

---

### 🚀 Cara Menjalankan Server Lokal untuk Folder `web`
Buka terminal dan jalankan salah satu perintah berikut dari dalam direktori `web`:

- **Menggunakan Python:**
  ```bash
  cd D:\sandicendekia.web.app\web
  python -m http.server 8000
  ```
- **Menggunakan Node.js:**
  ```bash
  npx http-server D:\sandicendekia.web.app\web -p 8000
  ```
Lalu akses melalui browser di [http://localhost:8000](http://localhost:8000) (Mode Admin) atau [http://localhost:8000?mode=game](http://localhost:8000?mode=game) (Mode Game).
