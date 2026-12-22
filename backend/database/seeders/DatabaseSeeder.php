<?php

namespace Database\Seeders;

use App\Models\Claim;
use App\Models\Notification;
use App\Models\Report;
use App\Models\ReturnRecord;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database with campus data.
     */
    public function run(): void
    {
        // 1. Akun Admin Pengelola Posko
        $admin = User::create([
            'nama' => 'Admin Pengelola Posko',
            'email' => 'admin@kampus.ac.id',
            'password' => Hash::make('admin123'),
            'role' => 'admin',
            'nim' => 'ADM-001',
            'prodi' => 'Biro Kemahasiswaan & Layanan Terpadu',
            'telepon' => '0812-3456-7890',
        ]);

        // 2. Akun Mahasiswa Demo
        $budi = User::create([
            'nama' => 'Budi Pratama',
            'email' => 'budi@mahasiswa.kampus.ac.id',
            'password' => Hash::make('password123'),
            'role' => 'user',
            'nim' => '2110511012',
            'prodi' => 'Teknik Informatika',
            'telepon' => '0812-9876-5432',
        ]);

        $siti = User::create([
            'nama' => 'Siti Rahmawati',
            'email' => 'siti@mahasiswa.kampus.ac.id',
            'password' => Hash::make('password123'),
            'role' => 'user',
            'nim' => '2210611045',
            'prodi' => 'Manajemen Bisnis',
            'telepon' => '0857-1122-3344',
        ]);

        $ahmad = User::create([
            'nama' => 'Ahmad Fauzi',
            'email' => 'ahmad@mahasiswa.kampus.ac.id',
            'password' => Hash::make('password123'),
            'role' => 'user',
            'nim' => '2010411089',
            'prodi' => 'Ilmu Hukum',
            'telepon' => '0878-9988-7766',
        ]);

        // 3. Data Laporan Awal (Barang Ditemukan & Hilang)
        $rep1 = Report::create([
            'user_id' => $siti->id,
            'tipe_laporan' => 'ditemukan',
            'nama_barang' => 'Tumbler Corkcicle Putih 500ml',
            'kategori' => 'Lainnya',
            'foto' => 'https://images.unsplash.com/photo-1570831739435-6601aa3fa4fb?w=600&auto=format&fit=crop&q=80',
            'deskripsi' => 'Ditemukan botol minum stainless warna putih di meja belajar lantai 2 dekat jendela.',
            'lokasi' => 'Perpustakaan Pusat',
            'detail_lokasi' => 'Lantai 2, Meja No. 14 Area Belajar Mandiri',
            'latitude' => -6.2088,
            'longitude' => 106.8456,
            'gps_accuracy' => 12.0,
            'lokasi_gps_tercatat' => true,
            'tanggal' => '2026-10-15',
            'waktu' => '10:30 WIB',
            'ciri_khusus' => 'Ada stiker logo anime One Piece kecil dan sedikit lecet di bagian bawah botol.',
            'status' => 'Aktif',
            'barang_fisik_diterima' => true,
            'tanggal_fisik_diterima' => now()->subDays(2),
        ]);

        $rep2 = Report::create([
            'user_id' => $budi->id,
            'tipe_laporan' => 'hilang',
            'nama_barang' => 'Kunci Motor Honda Vario dengan Gantungan Kulit Hitam',
            'kategori' => 'Kunci',
            'foto' => 'https://images.unsplash.com/photo-1582139329536-e7284fece509?w=600&auto=format&fit=crop&q=80',
            'deskripsi' => 'Kunci motor tertinggal di area parkir motor barat dekat pos satpam.',
            'lokasi' => 'Area Parkir Kendaraan',
            'detail_lokasi' => 'Parkiran motor barat blok C3',
            'latitude' => -6.2095,
            'longitude' => 106.8462,
            'gps_accuracy' => 8.5,
            'lokasi_gps_tercatat' => true,
            'tanggal' => '2026-10-16',
            'waktu' => '08:15 WIB',
            'ciri_khusus' => 'Gantungan kunci kulit warna hitam bertuliskan inisial BP dan ada remote alarm.',
            'status' => 'Aktif',
            'barang_fisik_diterima' => false,
        ]);

        $rep3 = Report::create([
            'user_id' => $ahmad->id,
            'tipe_laporan' => 'ditemukan',
            'nama_barang' => 'Kalkulator Scientific Casio fx-991EX ClassWiz',
            'kategori' => 'Elektronik',
            'foto' => 'https://images.unsplash.com/photo-1611125832047-1d7ad1e8e485?w=600&auto=format&fit=crop&q=80',
            'deskripsi' => 'Tertinggal di laci meja ruang kuliah GKB 304 setelah perkuliahan Kalkulus selesai.',
            'lokasi' => 'Gedung Kuliah Bersama (GKB)',
            'detail_lokasi' => 'Ruang GKB 304, Baris ketiga dari depan',
            'latitude' => -6.2072,
            'longitude' => 106.8441,
            'gps_accuracy' => 10.0,
            'lokasi_gps_tercatat' => true,
            'tanggal' => '2026-10-17',
            'waktu' => '13:00 WIB',
            'ciri_khusus' => 'Tutup casing belakang ada tulisan spidol perak nama "Reza - TI 22".',
            'status' => 'Aktif',
            'barang_fisik_diterima' => true,
            'tanggal_fisik_diterima' => now()->subDay(),
        ]);

        // 4. Data Klaim Contoh
        $claim = Claim::create([
            'report_id' => $rep1->id,
            'user_id' => $ahmad->id,
            'alasan' => 'Saya merasa botol tersebut milik saya yang tertinggal saat membaca tugas literatur pagi hari.',
            'jawaban_verifikasi' => 'Terdapat stiker One Piece di dekat penutup botol dan ada sedikit goresan di dasar botol.',
            'bukti_kepemilikan' => 'Foto bukti saya saat membawa botol di perpustakaan pada story media sosial.',
            'status' => 'Menunggu Verifikasi',
        ]);

        // 5. Notifikasi Sampel
        Notification::create([
            'user_id' => $admin->id,
            'judul' => 'Pengajuan Klaim Masuk',
            'pesan' => "Mahasiswa Ahmad Fauzi mengajukan klaim untuk \"{$rep1->nama_barang}\".",
            'tipe' => 'warning',
            'report_id' => $rep1->id,
            'claim_id' => $claim->id,
        ]);

        Notification::create([
            'user_id' => $ahmad->id,
            'judul' => 'Klaim Berhasil Diajukan',
            'pesan' => "Klaim Anda untuk \"{$rep1->nama_barang}\" dalam proses peninjauan oleh petugas posko.",
            'tipe' => 'info',
            'report_id' => $rep1->id,
            'claim_id' => $claim->id,
        ]);
    }
}
