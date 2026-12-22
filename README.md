# 🔎 Lost & Found Kampus

---

## 📌 Catatan Penggunaan

### 👨‍💼 Login Admin (Pengelola Posko)

Demi keamanan sistem, **akun dan kredensial Admin tidak ditampilkan secara publik** di repository ini. Akses halaman maupun endpoint Admin hanya diperuntukkan bagi akun pengelola yang terdaftar di database dan dilindungi oleh middleware `EnsureAdmin`.

Jika menjalankan proyek ini secara lokal menggunakan backend Laravel, silakan buat atau sesuaikan akun Admin sendiri melalui file `backend/database/seeders/DatabaseSeeder.php` (atau langsung pada database lokal).

**Penting:** Akun Mahasiswa tidak dapat digunakan untuk mengakses Dashboard maupun endpoint Admin.

### 🎓 Login Mahasiswa (User)

Untuk mencoba fitur **Mahasiswa**, silakan **registrasi terlebih dahulu menggunakan akun Anda sendiri** melalui tombol **Daftar** pada halaman aplikasi. Setelah berhasil mendaftar, gunakan email dan password yang telah didaftarkan untuk login.

Berikut **contoh format** akun Mahasiswa *(hanya sebagai ilustrasi pengisian, bukan akun aktif/demo bersama)*:

```text
Email    : nama@mahasiswa.kampus.ac.id
Password : password123
```

**Catatan:** Akun Mahasiswa hanya memiliki akses ke fitur Mahasiswa dan tidak memiliki akses ke Dashboard Admin.


---

## 📌 Tentang Lost & Found Kampus

**Lost & Found Kampus** merupakan aplikasi berbasis web yang dikembangkan untuk membantu civitas akademika melaporkan, mencari, memverifikasi, dan mengelola barang hilang maupun barang ditemukan di lingkungan kampus secara lebih terstruktur, aman, dan efisien.

Lost & Found Kampus memiliki dua jenis pengguna utama (di luar pengunjung yang belum login), yaitu **Admin (Pengelola Posko)** dan **Mahasiswa (User)**. Masing-masing pengguna memiliki hak akses dan fitur yang berbeda sesuai dengan kebutuhan.

**Admin** dapat mengelola verifikasi laporan, mengonfirmasi penerimaan barang fisik di posko, memeriksa kecocokan *ciri khusus rahasia* pada pengajuan klaim, menyetujui atau menolak klaim, serta mencatat berita acara serah terima pengembalian barang.

**Mahasiswa** dapat melakukan registrasi akun, login, mencari dan memfilter barang, membuat laporan barang hilang maupun ditemukan (dilengkapi foto dan titik koordinat GPS), mengajukan klaim barang temuan, memantau status laporan dan klaim, serta menerima notifikasi perubahan status.

---

## 🎯 Tujuan Pengembangan

Lost & Found Kampus dikembangkan dengan tujuan untuk:

- Memusatkan informasi barang hilang dan ditemukan di lingkungan kampus.
- Memudahkan civitas akademika mencari informasi barang berdasarkan kata kunci, kategori, jenis laporan, dan lokasi gedung.
- Mendukung proses klaim melalui verifikasi kepemilikan berbasis *ciri khusus rahasia*.
- Memastikan barang temuan diamankan secara fisik di posko sebelum dipublikasikan ke publik.
- Mencegah klaim ganda atas satu barang yang sama secara bersamaan.
- Membantu pengelola memverifikasi laporan dan mencatat riwayat pengembalian barang secara terstruktur.
- Menerapkan konsep pengembangan aplikasi web full-stack menggunakan **React + TypeScript + Tailwind CSS** dan backend REST API **Laravel 11 + MySQL + Laravel Sanctum**.

---

## ✨ Fitur Utama

### 👨‍💼 Fitur Admin (Pengelola Posko)

Admin memiliki akses terhadap fitur-fitur berikut:

- Login Admin
- Dashboard Admin dengan ringkasan statistik laporan dan klaim
- Konfirmasi penerimaan barang fisik temuan di Posko
- Verifikasi publikasi laporan (Setujui / Tolak dengan alasan)
- Melihat *ciri khusus rahasia* barang untuk mencocokkan bukti klaim
- Verifikasi pengajuan klaim (Setujui / Tolak dengan alasan)
- Pencatatan serah terima / pengambilan barang (nama pemilik, KTM/KTP, catatan)
- Monitoring seluruh data barang
- Melihat riwayat pengembalian barang
- Notifikasi laporan dan klaim masuk

### 🎓 Fitur Mahasiswa (User)

Mahasiswa memiliki akses terhadap fitur-fitur berikut:

- Registrasi akun dan Login
- Pencarian cepat barang dari halaman Beranda
- Cari dan filter barang (kata kunci, kategori, tipe laporan, lokasi gedung)
- Membuat laporan barang hilang dan barang ditemukan
- Upload foto barang
- Pencatatan lokasi manual (daftar gedung / *Lokasi Lainnya*) dan koordinat GPS (*Geolocation API*)
- Mengisi *ciri khusus rahasia* untuk keamanan verifikasi
- Melihat detail barang (ciri khusus barang milik orang lain disembunyikan)
- Mengajukan dan membatalkan klaim barang temuan yang berstatus *Aktif*
- Memantau *Laporan Saya* dan *Klaim Saya*
- Melihat notifikasi perubahan status

### 🌐 Halaman Pendukung (Publik)

- **Beranda** (pencarian cepat & daftar barang terbaru)
- **Cari Barang** (katalog barang terverifikasi)
- **Cara Kerja** (panduan alur pelaporan, verifikasi posko, klaim, dan pengambilan)
- **Tentang Aplikasi** (deskripsi, tujuan aplikasi, dan informasi tim pengembang)

---

## 🔐 Hak Akses Pengguna

Lost & Found Kampus menggunakan pembagian hak akses antara **Pengunjung**, **Mahasiswa**, dan **Admin**.

### Pengunjung (Belum Login)

- Melihat halaman Beranda, Cari Barang, Cara Kerja, dan Tentang Aplikasi.
- Tidak dapat melihat *ciri khusus rahasia* barang.
- Tidak dapat membuat laporan atau mengajukan klaim sebelum login.

### Mahasiswa (User)

- Membuat laporan barang hilang/ditemukan dan mengelola laporannya sendiri.
- Melihat *ciri khusus rahasia* hanya pada laporan miliknya sendiri.
- Mengajukan klaim pada barang temuan berstatus *Aktif* milik pengguna lain (tidak dapat mengklaim laporan sendiri).
- Tidak memiliki akses ke halaman maupun endpoint Admin.

### Admin (Pengelola Posko)

- Mengonfirmasi penyerahan fisik barang temuan di Posko.
- Memverifikasi (menyetujui/menolak) laporan yang masuk.
- Melihat *ciri khusus rahasia* seluruh laporan untuk keperluan verifikasi klaim.
- Memproses pengajuan klaim dan mencatat berita acara serah terima barang.

---

## 🛠️ Teknologi yang Digunakan

Lost & Found Kampus dikembangkan menggunakan teknologi berikut:

| Teknologi | Keterangan |
|---|---|
| **React 19** | Library utama antarmuka frontend |
| **TypeScript** | Bahasa pemrograman frontend dengan *type safety* |
| **Tailwind CSS** | Framework CSS untuk styling responsif |
| **Vite** | Build tool & dev server frontend |
| **Lucide React & Motion** | Ikon antarmuka dan animasi transisi |
| **Geolocation API** | Pembacaan koordinat GPS (*Latitude, Longitude*, akurasi) dari browser |
| **Laravel 12** | Framework backend REST API |
| **PHP (>= 8.2)** | Bahasa pemrograman backend |
| **Laravel Sanctum** | Autentikasi berbasis Bearer Token |
| **MySQL / MariaDB** | Sistem manajemen database |
| **Composer** | Dependency manager PHP |
| **NPM** | Dependency manager frontend |

---

## 📋 Persyaratan Sistem

Untuk menjalankan Lost & Found Kampus secara lokal, perangkat membutuhkan:

- **PHP** >= 8.2 (ekstensi `pdo_mysql`, `mbstring`, `openssl`, `tokenizer`, `xml`, `ctype`, `json`, `fileinfo`)
- **Composer** >= 2.x
- **MySQL** >= 8.0 atau **MariaDB** >= 10.4 (misalnya melalui XAMPP / Laragon)
- **Node.js** & **NPM**
- Web Browser modern (Chrome, Edge, Firefox, Safari)

---

## 🚀 Instalasi

### 1. Download atau Clone Project

Jika menggunakan repository GitHub:

```bash
git clone [URL_REPOSITORY]
cd [NAMA_FOLDER_PROJECT]
```

Jika menggunakan file ZIP, ekstrak project terlebih dahulu.

---

### 2. Setup Frontend (React + Vite)

Pada folder utama project (*root*), install dependency frontend:

```bash
npm install
```

Untuk menjalankan frontend:

```bash
npm run dev
```

Frontend akan berjalan di:

```text
http://localhost:3000
```

---

### 3. Setup Backend (Laravel API)

Buka terminal baru dan masuk ke folder `backend`:

```bash
cd backend
```

Install dependency PHP:

```bash
composer install
```

---

### 4. Konfigurasi Environment Backend

Salin file `.env.example` menjadi `.env`:

```bash
cp .env.example .env
```

Sesuaikan konfigurasi database dan CORS/Sanctum pada file `backend/.env`:

```env
APP_NAME="Lost & Found Kampus"
APP_URL=http://localhost:8000

DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=lost_and_found_kampus
DB_USERNAME=root
DB_PASSWORD=

FILESYSTEM_DISK=public

SANCTUM_STATEFUL_DOMAINS=localhost:3000,127.0.0.1:3000
FRONTEND_URL=http://localhost:3000
```

> **Catatan:** File `.env` menyimpan konfigurasi sensitif aplikasi. Jangan mengunggah file `.env` ke repository publik.

---

### 5. Generate Application Key

Jalankan di dalam folder `backend`:

```bash
php artisan key:generate
```

---

### 6. Menyiapkan Database

Buat database MySQL dengan nama:

```text
lost_and_found_kampus
```

Kemudian jalankan migrasi beserta data awal (*seeder*):

```bash
php artisan migrate --seed
```

---

### 7. Membuat Storage Link

Untuk menampilkan foto barang yang di-upload pengguna, jalankan:

```bash
php artisan storage:link
```

Perintah tersebut menghubungkan:

```text
public/storage
```

dengan:

```text
storage/app/public
```

---

### 8. Menjalankan Server Backend

Jalankan:

```bash
php artisan serve --port=8000
```

API backend dapat diakses di:

```text
http://localhost:8000/api
```

---

## 🖼️ Penyimpanan Foto Barang

Foto barang yang di-upload melalui endpoint laporan disimpan pada disk `public` di:

```text
backend/storage/app/public/reports/
```

Agar foto dapat diakses melalui browser, jalankan `php artisan storage:link` sehingga file dapat diakses melalui:

```text
public/storage/reports/
```

---

## 📂 Struktur Project

Struktur utama project **Lost & Found Kampus**:

```text
lost-and-found-kampus/
├── src/
│   ├── components/
│   │   ├── admin/          # Dashboard Admin, verifikasi & serah terima
│   │   ├── auth/           # Modal Login & Registrasi
│   │   ├── browse/         # Katalog barang, filter & modal detail
│   │   ├── claims/         # Halaman daftar & pemantauan klaim
│   │   ├── common/         # Logo & StatusBadge
│   │   ├── forms/          # Form laporan (GPS + manual) & form klaim
│   │   ├── home/           # Halaman Beranda & pencarian cepat
│   │   ├── info/           # Halaman Cara Kerja & Tentang Aplikasi
│   │   ├── navigation/     # Navbar, Side Drawer, Mobile Bottom Nav, Footer
│   │   ├── notifications/  # Modal Notifikasi
│   │   └── user/           # Dashboard Laporan Saya
│   ├── context/            # State management aplikasi (AppContext.tsx)
│   ├── data/               # Data simulasi frontend (mockData.ts)
│   ├── services/           # Client HTTP API Laravel Sanctum (api.ts)
│   ├── App.tsx             # Entry komponen utama & navigasi tab
│   ├── main.tsx            # Entry point React
│   └── types.ts            # Definisi tipe data TypeScript
├── backend/
│   ├── app/
│   │   ├── Http/
│   │   │   ├── Controllers/Api/  # Auth, Report, Claim, Handover, Notification
│   │   │   ├── Middleware/       # EnsureAdmin
│   │   │   ├── Requests/         # Validasi server-side
│   │   │   └── Resources/        # Transformasi JSON & sensor ciri khusus
│   │   └── Models/               # User, Report, Claim, ReturnRecord, Notification
│   ├── database/
│   │   ├── migrations/           # 6 file skema tabel MySQL
│   │   └── seeders/              # DatabaseSeeder.php
│   ├── routes/
│   │   └── api.php               # Routing REST API (publik, Sanctum, admin)
│   ├── .env.example
│   └── composer.json
├── public/
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
└── README.md
```

---

## 🔄 Alur Penggunaan Sistem

### 👨‍💼 Alur Admin (Pengelola Posko)

```text
Login Admin
     ↓
Dashboard Admin
     ↓
Konfirmasi Barang Fisik Diterima di Posko
     ↓
Verifikasi Laporan (Setujui → Aktif / Tolak)
     ↓
Verifikasi Klaim (Cocokkan Ciri Khusus Rahasia)
     ↓
Pencatatan Serah Terima (Verifikasi KTM/KTP → Selesai)
     ↓
Riwayat Pengembalian
```

### 🎓 Alur Mahasiswa (User)

```text
Registrasi / Login
     ↓
Cari Barang atau Buat Laporan (Hilang / Ditemukan + GPS)
     ↓
[Jika Barang Ditemukan] Serahkan Barang Fisik ke Posko
     ↓
Ajukan Klaim + Jawaban Verifikasi Ciri Khusus
     ↓
Pantau Status di Menu Klaim / Laporan Saya / Notifikasi
     ↓
Pengambilan Barang di Posko (Setelah Klaim Disetujui)
```

---

## 🔒 Keamanan dan Hak Akses

Lost & Found Kampus menerapkan aturan keamanan utama sebagai berikut:

- **Kerahasiaan Ciri Khusus (`ciri_khusus`):** Ciri khusus barang disembunyikan dari publik dan hanya dapat dilihat oleh pemilik laporan serta Admin (di sisi backend disensor melalui `ReportResource`).
- **Kewajiban Penyerahan Fisik:** Barang berjenis *Ditemukan* berstatus awal *Menunggu Penyerahan* dan tidak dipublikasikan sebelum Admin mengonfirmasi penerimaan barang fisiknya di Posko.
- **Pencegahan Klaim Ganda:** Saat satu klaim diajukan, status barang terkunci menjadi *Dalam Proses Klaim* sehingga tidak dapat diklaim bersamaan oleh orang lain. Pelapor juga dilarang mengklaim barangnya sendiri.
- **Otorisasi Admin di Server:** Seluruh endpoint administratif pada backend dilindungi oleh `auth:sanctum` dan middleware `EnsureAdmin`.

---

## 🧪 Pengujian

Pengujian fungsional dilakukan dengan metode **Black Box Testing** yang mencakup:

- Registrasi Mahasiswa (valid & tidak valid / batas minimal karakter)
- Login & Logout Mahasiswa serta Admin
- Pencarian cepat dan filter kategori, jenis, serta lokasi gedung
- Privasi *ciri khusus rahasia* bagi pengguna lain vs pelapor/Admin
- Pembuatan laporan beserta validasi wajib dan pengambilan koordinat GPS
- Pengajuan klaim, validasi minimal karakter jawaban verifikasi, larangan klaim barang sendiri, dan penguncian status *Dalam Proses Klaim*
- Konfirmasi penyerahan fisik dan verifikasi publikasi laporan oleh Admin
- Verifikasi klaim serta pencatatan serah terima pengembalian barang oleh Admin
- Navigasi halaman *Cara Kerja*, *Tentang Aplikasi*, dan responsivitas pada perangkat seluler

---

## 📱 Tampilan dan Responsivitas

Lost & Found Kampus dirancang responsif sehingga dapat diakses melalui desktop, laptop, tablet, maupun ponsel. Pada layar kecil, navigasi dilengkapi dengan *mobile bottom navigation* dan *hamburger side drawer*, serta *footer* minimalis yang tidak menutupi konten utama.

---

## 👥 Pengembang

### Tim Engineer Betina - kelompok 5

1. **Latifatus Zahro - 230170107** — Project Manager & Full Stack
2. **Nurul Hikmah - 230170187** — Analyst
3. **Bunga Namira - 230170120** — UI/UX 
4. **Namila Tifani - 230170095** — Testing & Documentation

---

## 🎓 Keterangan Project

**Lost & Found Kampus** dikembangkan oleh tim **Engineer Betina** sebagai bagian dari tugas:

**[ Capstone Project - A3 / Project Akhir ]**

Project ini dibuat untuk keperluan akademik dan pembelajaran dalam pengembangan aplikasi web.

---

## 📄 Lisensi

Project **Lost & Found Kampus** dibuat untuk keperluan **akademik dan pembelajaran**.

Project ini tidak ditujukan sebagai produk komersial.

© 2026 Lost & Found Kampus — Engineer Betina
