export type UserRole = 'user' | 'admin';

export interface User {
  id: string;
  nama: string;
  email: string;
  role: UserRole;
  nim?: string;
  prodi?: string;
  telepon?: string;
  created_at: string;
}

export type ReportType = 'hilang' | 'ditemukan';

export type ItemCategory =
  | 'Elektronik'
  | 'Dompet'
  | 'Tas'
  | 'Kartu/Identitas'
  | 'Kunci'
  | 'Alat Tulis'
  | 'Pakaian'
  | 'Aksesori'
  | 'Lainnya';

export type CampusLocation =
  | 'Gedung Rektorat & Pusat Administrasi'
  | 'Perpustakaan Pusat'
  | 'Gedung Kuliah Bersama (GKB)'
  | 'Fakultas Teknik'
  | 'Fakultas Ekonomi & Bisnis'
  | 'Fakultas Hukum'
  | 'Fakultas Kedokteran'
  | 'Fakultas Pertanian'
  | 'Fakultas Ilmu Sosial & Ilmu Politik'
  | 'Laboratorium Terpadu'
  | 'Gedung Serbaguna / Auditorium'
  | 'Masjid Kampus'
  | 'Gelanggang Mahasiswa & Lapangan Olahraga'
  | 'Kantin Pusat / Food Court'
  | 'Area Parkir Kendaraan'
  | 'Koridor & Selasar Kampus'
  | 'Posko Keamanan / Satpam'
  | 'Area Sekitar Kampus'
  | 'Lokasi Lainnya'
  | 'Gedung Teknik'
  | 'Rektorat'
  | 'Perpustakaan'
  | 'Laboratorium'
  | 'Kantin'
  | 'Masjid'
  | 'Lapangan'
  | 'Parkiran'
  | 'Area sekitar kampus'
  | 'Lainnya';

export type ItemStatus =
  // For Barang Ditemukan
  | 'Menunggu Penyerahan'
  | 'Menunggu Verifikasi'
  | 'Aktif'
  | 'Dalam Proses Klaim'
  | 'Menunggu Pengambilan'
  | 'Selesai'
  // For Barang Hilang additional
  | 'Ditemukan'
  | 'Ditolak';

export type ClaimStatus =
  | 'Menunggu Verifikasi'
  | 'Disetujui'
  | 'Ditolak'
  | 'Menunggu Pengambilan'
  | 'Selesai'
  | 'Dibatalkan';

export interface Report {
  id: string;
  user_id: string;
  user_nama: string;
  user_email: string;
  tipe_laporan: ReportType;
  nama_barang: string;
  kategori: ItemCategory;
  foto: string;
  deskripsi: string;
  lokasi: CampusLocation | string;
  detail_lokasi?: string;
  latitude?: number;
  longitude?: number;
  gps_accuracy?: number;
  lokasi_gps_tercatat?: boolean;
  tanggal: string; // YYYY-MM-DD
  waktu: string;   // e.g. "14:30 WIB" atau "Siang hari"
  ciri_khusus: string; // PRIVATE! Hanya dapat dilihat oleh pembuat dan Admin
  status: ItemStatus;
  alasan_penolakan?: string;
  barang_fisik_diterima?: boolean;
  tanggal_fisik_diterima?: string;
  created_at: string;
}

export interface Claim {
  id: string;
  report_id: string;
  report_nama_barang: string;
  report_foto: string;
  report_lokasi: string;
  user_id: string;
  user_nama: string;
  user_email: string;
  user_nim?: string;
  user_prodi?: string;
  alasan: string;
  jawaban_verifikasi: string; // Jawaban ciri khusus dari pengaju klaim
  bukti_kepemilikan?: string; // URL foto atau catatan pendukung
  status: ClaimStatus;
  alasan_penolakan?: string;
  report_ciri_khusus?: string | null;
  created_at: string;
}

export interface AppNotification {
  id: string;
  user_id: string; // Target user or 'all' or 'admin'
  judul: string;
  pesan: string;
  tipe: 'info' | 'success' | 'warning' | 'alert';
  dibaca: boolean;
  created_at: string;
  report_id?: string | null;
  claim_id?: string | null;
}

export interface ReturnRecord {
  id: string;
  report_id: string;
  claim_id: string;
  nama_barang: string;
  nama_pemilik: string;
  nomor_identitas: string; // KTM / KTP
  verified_by: string;     // Admin name
  tanggal_pengambilan: string;
  status_verifikasi: string;
  catatan?: string;
}

export type ViewTab =
  | 'home'
  | 'browse'
  | 'report-lost'
  | 'report-found'
  | 'my-reports'
  | 'my-claims'
  | 'claims'
  | 'how-it-works'
  | 'admin'
  | 'notifications'
  | 'about';
