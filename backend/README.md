# Lost & Found Kampus - Backend (Laravel 11 + MySQL + Sanctum)

Backend API terpusat untuk aplikasi Lost & Found Kampus yang dirancang untuk mendukung ribuan civitas akademika secara bersamaan dengan integritas data yang tinggi.

## 1. Persyaratan Sistem
* PHP >= 8.2 (dengan ekstensi `pdo_mysql`, `mbstring`, `openssl`, `tokenizer`, `xml`, `ctype`, `json`, `fileinfo`)
* Composer >= 2.x
* MySQL Server >= 8.0 atau MariaDB >= 10.4 (bisa melalui XAMPP, Laragon, Docker, atau MySQL Community Server)

## 2. Struktur Berkas Backend
```
backend/
├── app/
│   ├── Http/
│   │   ├── Controllers/Api/
│   │   │   ├── AuthController.php          # Login, Register, Logout, Me
│   │   │   ├── ReportController.php        # CRUD Laporan, Verifikasi, Penerimaan Posko
│   │   │   ├── ClaimController.php         # Pengajuan Klaim, Pembatalan, Verifikasi Admin
│   │   │   ├── HandoverController.php      # Pencatatan Serah Terima Fisik & Berita Acara
│   │   │   └── NotificationController.php  # Notifikasi In-App
│   │   ├── Middleware/
│   │   │   └── EnsureAdmin.php             # Proteksi endpoint khusus Pengelola/Admin
│   │   ├── Requests/
│   │   │   ├── StoreReportRequest.php      # Validasi laporan barang
│   │   │   ├── StoreClaimRequest.php       # Validasi pengajuan klaim
│   │   │   └── HandoverRequest.php         # Validasi berita acara serah terima
│   │   └── Resources/
│   │       ├── ReportResource.php          # Transformasi JSON & Sensor Ciri Khusus
│   │       ├── ClaimResource.php           # Transformasi JSON klaim
│   │       └── ReturnRecordResource.php    # Transformasi JSON serah terima
│   └── Models/
│       ├── User.php                        # Model Pengguna & Token Sanctum
│       ├── Report.php                      # Model Laporan Barang (Hidden ciri_khusus)
│       ├── Claim.php                       # Model Klaim Kepemilikan
│       ├── ReturnRecord.php                # Model Berita Acara Posko
│       └── Notification.php                # Model Notifikasi
├── database/
│   ├── migrations/                         # 6 Berkas Skema MySQL lengkap
│   └── seeders/
│       └── DatabaseSeeder.php              # Akun Admin & Data Dummy Kampus
├── routes/
│   └── api.php                             # REST API routing
├── .env.example                            # Konfigurasi database & Sanctum
└── composer.json                           # Spesifikasi dependensi Laravel 11
```

## 3. Langkah Instalasi & Menjalankan di Lokal (VS Code)
1. Buka folder `backend` di terminal atau VS Code:
   ```bash
   cd backend
   ```
2. Salin environment file:
   ```bash
   cp .env.example .env
   ```
3. Sesuaikan konfigurasi database di file `.env`:
   ```env
   DB_CONNECTION=mysql
   DB_HOST=127.0.0.1
   DB_PORT=3306
   DB_DATABASE=lost_and_found_kampus
   DB_USERNAME=root
   DB_PASSWORD=
   ```
4. Pasang dependensi via Composer:
   ```bash
   composer install
   ```
5. Generate application key:
   ```bash
   php artisan key:generate
   ```
6. Buat database `lost_and_found_kampus` di MySQL (lewat phpMyAdmin atau CLI MySQL):
   ```sql
   CREATE DATABASE lost_and_found_kampus CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
   ```
7. Jalankan migrasi dan seeder:
   ```bash
   php artisan migrate --seed
   ```
8. Buat symbolic link untuk penyimpanan foto barang:
   ```bash
   php artisan storage:link
   ```
9. Jalankan server Laravel:
   ```bash
   php artisan serve --port=8000
   ```
   API sekarang dapat diakses di `http://localhost:8000/api`.
