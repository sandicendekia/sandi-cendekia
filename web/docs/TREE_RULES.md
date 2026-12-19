# Aturan Struktur Direktori & Tree Rules (Sandi Cendekia)

Dokumen ini mendefinisikan aturan ketat struktur direktori proyek **Sandi Cendekia** (Kelana Cita / Cendekia Haven) pada direktori `D:\sandicendekia.web.app`.

---

## 1. Aturan Root Ketat (Strict Root Rule)
- Di root direktori `D:\sandicendekia.web.app` **HANYA boleh ada dua folder utama**: `web` dan `app`.
- **DILARANG** membuat file atau folder baru di root (seperti `README.md`, `firebase.json`, `.gitignore`, dll.).
- Seluruh dokumentasi proyek, aturan tree, panduan deploy, dan catatan arsitektur wajib ditempatkan di dalam **`web/docs/`** atau **`app/docs/`**.

---

## 2. Pohon Folder Resmi (Official Tree)

```text
D:\sandicendekia.web.app\
├── web\
│   ├── index.html                 # Kerangka binder, sidebar hijau, drawer mobile, slot panel
│   ├── manifest.webmanifest       # Metadata PWA (Sandi Cendekia)
│   ├── sw.js                      # Cache offline (sandi-cendekia-v1)
│   ├── css\
│   │   ├── tokens.css             # Variabel warna (krem, kayu, emas, sidebar hijau) & tap target
│   │   ├── layout.css             # Binder, sidebar/drawer responsif, topbar mode sejajar
│   │   └── components.css         # Kartu, tombol lebar, opsi CBT, grid Sandi Darma
│   ├── js\
│   │   ├── app.js                 # Entry point, switcher Admin/Game, ?mode=game, SW
│   │   ├── storage.js             # localStorage sandi_cendekia_state_v1, export CSV & JSON
│   │   ├── admin-quests.js        # CRUD bank soal & pos CBT
│   │   ├── admin-panel.js         # Rekap regu, reset progres, white-label, backup/restore
│   │   ├── game-cbt.js            # Alur kuis CBT siswa & penilaian
│   │   ├── game-darma.js          # Render & toggle 10 Sandi Darma
│   │   └── game-haven.js          # Cendekia Haven + kamera lokal & fallback manual
│   ├── data\
│   │   ├── dasa-darma.json        # Sandi Iman s.d. Sandi Hening
│   │   └── quests-seed.json       # Bank soal awal (dimuat saat state kosong)
│   ├── assets\
│   │   ├── splash.jpeg            # Splash screen web
│   │   ├── icons\                 # icon-192.png, icon-512.png, maskable-512.png, icon-master.png
│   │   └── avatars\               # budi.png, siti.png
│   └── docs\
│       ├── TREE_RULES.md          # Dokumen aturan struktur direktori
│       └── README.md              # Dokumentasi arsitektur & operasional web
└── app\
    ├── android\                   # Proyek TWA/WebView/Capacitor (package id.sekolah.sandicendekia)
    ├── res-source\                # Master adaptive icon & splash APK (splash-app.jpeg)
    ├── build\                     # Output APK/AAB
    └── docs\
        └── APK_WRAPPER.md         # Catatan pembungkus APK Android
```

---

## 3. Batasan Ukuran File Target (Size Constraints)
- **`index.html`**: `< 15 KB` (hanya kerangka binder, kontainer panel, dan modal dialog).
- **Modul JavaScript (`js/`)**: `3 KB – 10 KB` per file (pemisahan tanggung jawab secara ketat antara admin, game, dan penyimpanan).
- **Aset Gambar (`assets/`)**: Disarankan menggunakan format kompresi optimal (`.webp` / `.png` terkompresi) dengan ukuran rasional untuk akses perangkat seluler dan PWA.

---

## 4. Larangan Teknis di Antarmuka Pengguna (UI)
- **DILARANG** menampilkan blok JSON mentah (*raw JSON textareas* yang memakan ruang UI utama) di dalam antarmuka panel Admin / Guru harian. Fitur impor/ekspor cadangan JSON wajib ditempatkan di dalam modal dialog khusus atau tab pemulihan terpisah.
