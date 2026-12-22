import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  X,
  Upload,
  Camera,
  MapPin,
  Lock,
  AlertCircle,
  CheckCircle2,
  Info,
  Calendar,
  Clock,
  Building2,
  LocateFixed,
  Loader2,
  RefreshCw,
  Compass,
} from 'lucide-react';
import { ReportType, ItemCategory, CampusLocation } from '../../types';

interface ReportFormModalProps {
  initialType?: ReportType;
  onClose: () => void;
  onSuccess: (reportId: string, message: string) => void;
}

const CATEGORIES: ItemCategory[] = [
  'Elektronik',
  'Dompet',
  'Tas',
  'Kartu/Identitas',
  'Kunci',
  'Alat Tulis',
  'Pakaian',
  'Aksesori',
  'Lainnya',
];

const CAMPUS_LOCATIONS: string[] = [
  'Gedung Rektorat & Pusat Administrasi',
  'Perpustakaan Pusat Kampus',
  'Gedung Kuliah Bersama (GKB)',
  'Fakultas Teknik (Sipil, Mesin, Elektro, Informatika)',
  'Fakultas Ekonomi & Bisnis (FEB)',
  'Fakultas Hukum (FH)',
  'Fakultas Kedokteran & Ilmu Kesehatan (FKIK)',
  'Fakultas Pertanian (FP)',
  'Fakultas Ilmu Sosial & Ilmu Politik (FISIP)',
  'Gedung Laboratorium Terpadu',
  'Gedung Serbaguna / Auditorium / PKM',
  'Masjid Kampus',
  'Gelanggang Mahasiswa & Lapangan Olahraga',
  'Kantin Pusat / Food Court Mahasiswa',
  'Area Parkir Utama Kendaraan',
  'Koridor & Selasar Kampus',
  'Posko Keamanan / Satpam Kampus',
  'Area Sekitar Kampus',
  'Lokasi Lainnya',
];

// Curated campus photo samples for quick selection if student doesn't have camera ready
const SAMPLE_PHOTOS: { label: string; url: string }[] = [
  {
    label: 'Dompet Kulit',
    url: 'https://images.unsplash.com/photo-1627123424574-724758594e93?w=700&auto=format&fit=crop&q=80',
  },
  {
    label: 'Smartphone',
    url: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=700&auto=format&fit=crop&q=80',
  },
  {
    label: 'Kunci Motor',
    url: 'https://images.unsplash.com/photo-1606813907291-d86efa9b94db?w=700&auto=format&fit=crop&q=80',
  },
  {
    label: 'Laptop',
    url: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=700&auto=format&fit=crop&q=80',
  },
  {
    label: 'Kartu/KTM',
    url: 'https://images.unsplash.com/photo-1589330694653-dad6ef49ca60?w=700&auto=format&fit=crop&q=80',
  },
  {
    label: 'Botol Minum / Tumbler',
    url: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=700&auto=format&fit=crop&q=80',
  },
  {
    label: 'Tas Ransel',
    url: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=700&auto=format&fit=crop&q=80',
  },
];

export const ReportFormModal: React.FC<ReportFormModalProps> = ({
  initialType = 'hilang',
  onClose,
  onSuccess,
}) => {
  const { currentUser, createReport, setShowAuthModal, setAuthModalMode } = useApp();

  const [tipeLaporan, setTipeLaporan] = useState<ReportType>(initialType);
  const [namaBarang, setNamaBarang] = useState('');
  const [kategori, setKategori] = useState<ItemCategory>('Elektronik');
  const [foto, setFoto] = useState(SAMPLE_PHOTOS[0].url);
  const [fotoFile, setFotoFile] = useState<File | null>(null);
  const [deskripsi, setDeskripsi] = useState('');
  
  // Location selection states (Manual & Custom)
  const [lokasiPilihan, setLokasiPilihan] = useState<string>(CAMPUS_LOCATIONS[0]);
  const [lokasiLainnyaText, setLokasiLainnyaText] = useState('');
  const [detailLokasi, setDetailLokasi] = useState('');

  // GPS Geolocation states
  const [gpsLoading, setGpsLoading] = useState(false);
  const [gpsCoords, setGpsCoords] = useState<{
    latitude: number;
    longitude: number;
    accuracy: number;
  } | null>(null);
  const [gpsStatusMessage, setGpsStatusMessage] = useState<string | null>(null);
  const [gpsError, setGpsError] = useState<string | null>(null);

  const [tanggal, setTanggal] = useState(new Date().toISOString().split('T')[0]);
  const [waktu, setWaktu] = useState('Sekitar 10:00 - 12:00 WIB');
  const [ciriKhusus, setCiriKhusus] = useState('');

  // Errors state
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [submitting, setSubmitting] = useState(false);

  // If not logged in, prompt user
  if (!currentUser) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0f172a]/60 backdrop-blur-xs">
        <div className="bg-white max-w-md w-full rounded-2xl p-6 text-center border border-[#e2ddd1] shadow-xl">
          <div className="w-12 h-12 rounded-2xl bg-[#eff6ff] text-[#1e3a8a] flex items-center justify-center mx-auto mb-3">
            <Lock className="w-6 h-6 text-[#1e3a8a]" />
          </div>
          <h2 className="text-lg font-bold text-[#0f172a]">Login Diperlukan</h2>
          <p className="text-xs text-[#64748b] mt-1.5 leading-relaxed">
            Untuk memastikan pertanggungjawaban dan keamanan data kampus, Anda harus masuk dengan akun mahasiswa/pengelola sebelum membuat laporan.
          </p>
          <div className="mt-6 flex gap-2">
            <button
              onClick={onClose}
              className="w-1/2 py-2.5 rounded-xl border border-[#e2ddd1] text-xs font-bold text-[#0f172a] hover:bg-[#ebe6db]"
            >
              Batal
            </button>
            <button
              onClick={() => {
                onClose();
                setAuthModalMode('login');
                setShowAuthModal(true);
              }}
              className="w-1/2 py-2.5 rounded-xl bg-[#1e3a8a] hover:bg-[#172554] text-white text-xs font-bold shadow-xs"
            >
              Masuk Sekarang
            </button>
          </div>
        </div>
      </div>
    );
  }

  const handleCustomFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        setErrors((prev) => ({ ...prev, foto: 'File harus berupa gambar.' }));
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        setErrors((prev) => ({ ...prev, foto: 'Ukuran foto maksimal 5 MB.' }));
        return;
      }
      setFotoFile(file);
      setErrors((prev) => ({ ...prev, foto: '' }));
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === 'string') {
          setFoto(reader.result);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  // GPS Geolocation Handler
  const handleGetLocation = () => {
    setGpsError(null);
    setGpsStatusMessage(null);

    // Check if Geolocation API is available in browser
    if (typeof window === 'undefined' || !navigator.geolocation) {
      setGpsError('Browser atau perangkat Anda tidak mendukung fitur Geolocation API.');
      return;
    }

    setGpsLoading(true);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude, accuracy } = position.coords;
        setGpsCoords({
          latitude,
          longitude,
          accuracy: Math.round(accuracy),
        });
        setGpsLoading(false);
        setGpsError(null);
        setGpsStatusMessage(
          `Koordinat GPS berhasil diperoleh: ${latitude.toFixed(6)}, ${longitude.toFixed(6)} (Estimasi akurasi ±${Math.round(accuracy)}m).`
        );
      },
      (error) => {
        setGpsLoading(false);
        switch (error.code) {
          case error.PERMISSION_DENIED:
            setGpsError(
              'Izin akses lokasi ditolak oleh browser. Anda tetap dapat memilih gedung atau menuliskan lokasi secara manual di bawah.'
            );
            break;
          case error.POSITION_UNAVAILABLE:
            setGpsError(
              'Informasi sinyal GPS atau lokasi perangkat tidak tersedia saat ini. Silakan pilih lokasi secara manual di bawah.'
            );
            break;
          case error.TIMEOUT:
            setGpsError(
              'Waktu pencarian lokasi habis (timeout). Silakan coba lagi atau pilih lokasi secara manual di bawah.'
            );
            break;
          default:
            setGpsError(
              'Gagal mendeteksi lokasi otomatis. Silakan tentukan nama gedung kampus secara manual di bawah.'
            );
            break;
        }
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 30000,
      }
    );
  };

  const handleClearGps = () => {
    setGpsCoords(null);
    setGpsStatusMessage(null);
    setGpsError(null);
  };

  const validate = () => {
    const errs: { [key: string]: string } = {};
    if (!namaBarang.trim()) {
      errs.namaBarang = 'Nama barang wajib diisi.';
    } else if (namaBarang.trim().length < 3) {
      errs.namaBarang = 'Nama barang minimal 3 karakter.';
    }
    if (!deskripsi.trim()) {
      errs.deskripsi = 'Deskripsi umum wajib diisi.';
    } else if (deskripsi.trim().length < 10) {
      errs.deskripsi = 'Deskripsi umum minimal 10 karakter.';
    }
    
    // Validate manual or selected location
    const finalLocation = lokasiPilihan === 'Lokasi Lainnya' ? lokasiLainnyaText.trim() : lokasiPilihan.trim();
    if (!finalLocation) {
      errs.lokasi = lokasiPilihan === 'Lokasi Lainnya'
        ? 'Nama lokasi lainnya wajib dituliskan secara manual.'
        : 'Lokasi barang wajib dipilih.';
    }

    if (!tanggal) errs.tanggal = 'Tanggal wajib diisi.';
    if (!waktu.trim()) errs.waktu = 'Perkiraan waktu wajib diisi.';
    if (!ciriKhusus.trim()) {
      errs.ciriKhusus = 'Ciri khusus rahasia wajib diisi untuk verifikasi admin.';
    } else if (ciriKhusus.trim().length < 8) {
      errs.ciriKhusus = 'Mohon sebutkan ciri khusus dengan lebih rinci (min. 8 karakter).';
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    const finalLocation = lokasiPilihan === 'Lokasi Lainnya' ? lokasiLainnyaText.trim() : lokasiPilihan.trim();

    setSubmitting(true);
    try {
      const res = await createReport({
        tipe_laporan: tipeLaporan,
        nama_barang: namaBarang,
        kategori,
        foto: fotoFile,
        foto_url: fotoFile ? undefined : foto,
        deskripsi,
        lokasi: finalLocation,
        detail_lokasi: detailLokasi,
        latitude: gpsCoords?.latitude,
        longitude: gpsCoords?.longitude,
        gps_accuracy: gpsCoords?.accuracy,
        lokasi_gps_tercatat: !!gpsCoords,
        tanggal,
        waktu,
        ciri_khusus: ciriKhusus,
      });

      if (res.success) {
        onSuccess(res.reportId, res.message);
        onClose();
      } else {
        setErrors((prev) => ({ ...prev, submit: res.message }));
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-[#0f172a]/60 backdrop-blur-xs overflow-y-auto animate-in fade-in">
      <div
        className="bg-white w-full max-w-2xl rounded-2xl sm:rounded-3xl border border-[#e2ddd1] shadow-2xl overflow-hidden my-auto flex flex-col max-h-[92vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="px-5 py-4 border-b border-[#f1ede2] bg-[#f8f6f0] flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-[#0f172a]">
              Formulir Laporan Barang
            </h2>
            <p className="text-xs text-[#64748b]">
              Data pelapor: <strong>{currentUser.nama}</strong> ({currentUser.email})
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-[#64748b] hover:text-[#0f172a] hover:bg-[#ebe6db] rounded-xl transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Form Body */}
        <form onSubmit={handleSubmit} className="p-5 sm:p-6 overflow-y-auto space-y-5">
          {/* Tipe Laporan Toggle */}
          <div>
            <label className="block text-xs font-bold text-[#1e3a8a] uppercase tracking-wider mb-2">
              Jenis Laporan
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setTipeLaporan('hilang')}
                className={`py-3 px-4 rounded-xl text-xs sm:text-sm font-bold border transition-all text-left flex items-center gap-2.5 ${
                  tipeLaporan === 'hilang'
                    ? 'bg-[#fef2f2] border-[#fecaca] text-[#dc2626] shadow-xs'
                    : 'bg-[#f8f6f0] border-[#e2ddd1] text-[#64748b] hover:bg-[#ebe6db]'
                }`}
              >
                <div className={`w-3 h-3 rounded-full ${tipeLaporan === 'hilang' ? 'bg-[#dc2626]' : 'bg-[#e2ddd1]'}`} />
                <div>
                  <div>Saya Kehilangan Barang</div>
                  <div className="text-[11px] font-normal opacity-80">Lapor barang yang hilang</div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setTipeLaporan('ditemukan')}
                className={`py-3 px-4 rounded-xl text-xs sm:text-sm font-bold border transition-all text-left flex items-center gap-2.5 ${
                  tipeLaporan === 'ditemukan'
                    ? 'bg-[#eff6ff] border-[#bfdbfe] text-[#1d4ed8] shadow-xs'
                    : 'bg-[#f8f6f0] border-[#e2ddd1] text-[#64748b] hover:bg-[#ebe6db]'
                }`}
              >
                <div className={`w-3 h-3 rounded-full ${tipeLaporan === 'ditemukan' ? 'bg-[#1d4ed8]' : 'bg-[#e2ddd1]'}`} />
                <div>
                  <div>Saya Menemukan Barang</div>
                  <div className="text-[11px] font-normal opacity-80">Lapor barang yang ditemukan</div>
                </div>
              </button>
            </div>
          </div>

          {/* Important alert for Found Items: Physical Handover Notice */}
          {tipeLaporan === 'ditemukan' && (
            <div className="p-3.5 rounded-xl bg-[#fef9ee] border border-[#fae0b8] text-xs text-[#92400e] flex items-start gap-2.5">
              <Building2 className="w-4 h-4 text-[#d97706] flex-shrink-0 mt-0.5" />
              <div>
                <span className="font-bold">Ketentuan Barang Temuan: </span>
                Setelah formulir ini dikirim, laporan akan berstatus <em>"Menunggu Penyerahan"</em>. Anda wajib menyerahkan barang fisik ke <strong>Posko Lost &amp; Found Kampus (Gedung Rektorat Lt. 1)</strong> sebelum laporan dipublikasikan dan dapat diklaim pemilik.
              </div>
            </div>
          )}

          {/* Nama Barang */}
          <div>
            <label className="block text-xs font-bold text-[#1e3a8a] uppercase tracking-wider mb-1">
              Nama Barang <span className="text-[#dc2626]">*</span>
            </label>
            <input
              id="report-item-name-input"
              type="text"
              value={namaBarang}
              onChange={(e) => {
                setNamaBarang(e.target.value);
                if (errors.namaBarang) setErrors((prev) => ({ ...prev, namaBarang: '' }));
              }}
              placeholder="Contoh: Dompet Kulit Cokelat, HP Samsung Galaxy, Kunci Motor Honda"
              className="w-full px-3.5 py-2.5 bg-[#fbfaf8] border border-[#e2ddd1] rounded-xl text-sm text-[#0f172a] placeholder-[#94a3b8] focus:outline-none focus:ring-2 focus:ring-[#3b82f6]"
            />
            {errors.namaBarang && (
              <p className="mt-1 text-xs text-[#dc2626] flex items-center gap-1 font-semibold">
                <AlertCircle className="w-3.5 h-3.5" />
                {errors.namaBarang}
              </p>
            )}
          </div>

          {/* Kategori Barang */}
          <div>
            <label className="block text-xs font-bold text-[#1e3a8a] uppercase tracking-wider mb-1">
              Kategori <span className="text-[#dc2626]">*</span>
            </label>
            <select
              id="report-category-select"
              value={kategori}
              onChange={(e: any) => setKategori(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-[#fbfaf8] border border-[#e2ddd1] rounded-xl text-xs sm:text-sm font-semibold text-[#0f172a] focus:outline-none focus:ring-2 focus:ring-[#3b82f6]"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>

          {/* Lokasi Barang & GPS Section */}
          <div className="space-y-3 p-4 rounded-2xl bg-[#f8f6f0] border border-[#e2ddd1]">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <label className="block text-xs font-bold text-[#1e3a8a] uppercase tracking-wider">
                  Lokasi Barang <span className="text-[#dc2626]">*</span>
                </label>
                <p className="text-[11px] text-[#64748b]">
                  Pilih area/gedung kampus tempat barang {tipeLaporan === 'hilang' ? 'hilang atau terakhir terlihat' : 'ditemukan'}.
                </p>
              </div>

              {/* Tombol GPS: Gunakan Lokasi Saat Ini */}
              <button
                type="button"
                onClick={handleGetLocation}
                disabled={gpsLoading}
                className={`inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all shadow-2xs self-start sm:self-auto ${
                  gpsLoading
                    ? 'bg-[#e2ddd1] text-[#64748b] cursor-wait'
                    : 'bg-[#1e3a8a] text-white hover:bg-[#172554] active:scale-95'
                }`}
                title="Dapatkan koordinat GPS saat ini melalui sensor browser Anda"
              >
                {gpsLoading ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Mencari Lokasi...</span>
                  </>
                ) : (
                  <>
                    <LocateFixed className="w-3.5 h-3.5 text-[#93c5fd]" />
                    <span>Gunakan Lokasi Saat Ini</span>
                  </>
                )}
              </button>
            </div>

            {/* GPS Success Feedback Banner */}
            {gpsCoords && (
              <div className="p-3 bg-[#eff6ff] border border-[#bfdbfe] rounded-xl text-xs text-[#1e3a8a] flex items-start justify-between gap-3 animate-in fade-in">
                <div className="flex items-start gap-2.5">
                  <div className="w-6 h-6 rounded-lg bg-[#dbeafe] flex items-center justify-center flex-shrink-0 mt-0.5">
                    <Compass className="w-4 h-4 text-[#1d4ed8]" />
                  </div>
                  <div>
                    <div className="font-bold flex items-center gap-1.5">
                      <span>Koordinat GPS Berhasil Diperoleh</span>
                      <span className="text-[10px] bg-[#dbeafe] text-[#1e40af] px-1.5 py-0.5 rounded font-mono">
                        ±{gpsCoords.accuracy}m
                      </span>
                    </div>
                    <div className="font-mono text-[11px] text-[#2563eb] mt-0.5">
                      Lat: {gpsCoords.latitude.toFixed(6)}, Long: {gpsCoords.longitude.toFixed(6)}
                    </div>
                    <p className="text-[10px] text-[#475569] mt-1 leading-snug">
                      Koordinat disimpan bersama laporan. Silakan pastikan pilihan gedung/area di bawah tetap sesuai agar mudah dibaca pengguna lain.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleClearGps}
                  className="text-[11px] text-[#64748b] hover:text-[#dc2626] font-medium underline flex-shrink-0 p-1"
                  title="Hapus koordinat GPS dari laporan ini"
                >
                  Hapus
                </button>
              </div>
            )}

            {/* GPS Error Feedback Banner */}
            {gpsError && (
              <div className="p-3 bg-[#fff1f2] border border-[#fecdd3] rounded-xl text-xs text-[#9f1239] flex items-start justify-between gap-3 animate-in fade-in">
                <div className="flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 text-[#dc2626] flex-shrink-0 mt-0.5" />
                  <div>
                    <div className="font-bold">Layanan Lokasi (GPS) Terkendala</div>
                    <p className="mt-0.5 text-[11px] leading-snug">{gpsError}</p>
                    <p className="mt-1 text-[10px] text-[#64748b]">
                      Tenang, formulir Anda tidak hilang. Silakan langsung pilih gedung atau isi lokasi manual di bawah ini.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setGpsError(null)}
                  className="text-xs text-[#9f1239] hover:text-[#0f172a] font-bold p-1"
                >
                  ✕
                </button>
              </div>
            )}

            {/* Pilihan Gedung / Area Kampus */}
            <div>
              <label className="block text-[11px] font-bold text-[#475569] mb-1">
                Pilih Gedung atau Area Kampus <span className="text-[#dc2626]">*</span>
              </label>
              <div className="relative">
                <Building2 className="w-4 h-4 text-[#64748b] absolute left-3 top-3 pointer-events-none" />
                <select
                  id="report-location-select"
                  value={lokasiPilihan}
                  onChange={(e) => {
                    setLokasiPilihan(e.target.value);
                    if (errors.lokasi) setErrors((prev) => ({ ...prev, lokasi: '' }));
                  }}
                  className="w-full pl-9 pr-3.5 py-2.5 bg-white border border-[#e2ddd1] rounded-xl text-xs sm:text-sm font-semibold text-[#0f172a] focus:outline-none focus:ring-2 focus:ring-[#3b82f6]"
                >
                  {CAMPUS_LOCATIONS.map((loc) => (
                    <option key={loc} value={loc}>
                      {loc}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Field Input Manual Jika Memilih 'Lokasi Lainnya' */}
            {lokasiPilihan === 'Lokasi Lainnya' && (
              <div className="space-y-1 pt-1 animate-in fade-in">
                <label className="block text-[11px] font-bold text-[#1e3a8a]">
                  Tuliskan Nama Lokasi Kampus <span className="text-[#dc2626]">*</span>
                </label>
                <div className="relative">
                  <MapPin className="w-4 h-4 text-[#1e3a8a] absolute left-3 top-3 pointer-events-none" />
                  <input
                    id="report-custom-location-input"
                    type="text"
                    value={lokasiLainnyaText}
                    onChange={(e) => {
                      setLokasiLainnyaText(e.target.value);
                      if (errors.lokasi) setErrors((prev) => ({ ...prev, lokasi: '' }));
                    }}
                    placeholder="Contoh: Gedung Rektorat Lt. 3 Ruang Sidang, Selasar Gedung C, Danau Kampus"
                    className="w-full pl-9 pr-3.5 py-2.5 bg-white border border-[#e2ddd1] rounded-xl text-xs sm:text-sm text-[#0f172a] placeholder-[#94a3b8] focus:outline-none focus:ring-2 focus:ring-[#3b82f6]"
                  />
                </div>
              </div>
            )}

            {errors.lokasi && (
              <p className="text-xs text-[#dc2626] flex items-center gap-1 font-semibold">
                <AlertCircle className="w-3.5 h-3.5" />
                {errors.lokasi}
              </p>
            )}

            {/* Detail Titik Lokasi Spesifik (Opsional) */}
            <div className="pt-1">
              <label className="block text-[11px] font-bold text-[#475569] mb-1">
                Detail Titik Lokasi (Opsional)
              </label>
              <input
                id="report-location-detail-input"
                type="text"
                value={detailLokasi}
                onChange={(e) => setDetailLokasi(e.target.value)}
                placeholder="Contoh: Meja baca pojok kanan dekat jendela, atau di samping loker nomor 24"
                className="w-full px-3.5 py-2 bg-white border border-[#e2ddd1] rounded-xl text-xs sm:text-sm text-[#0f172a] placeholder-[#94a3b8] focus:outline-none focus:ring-2 focus:ring-[#3b82f6]"
              />
            </div>
          </div>

          {/* Tanggal & Waktu */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-[#1e3a8a] uppercase tracking-wider mb-1">
                Tanggal {tipeLaporan === 'hilang' ? 'Kehilangan' : 'Ditemukan'} <span className="text-[#dc2626]">*</span>
              </label>
              <input
                id="report-date-input"
                type="date"
                value={tanggal}
                onChange={(e) => setTanggal(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-[#fbfaf8] border border-[#e2ddd1] rounded-xl text-xs sm:text-sm text-[#0f172a] focus:outline-none focus:ring-2 focus:ring-[#3b82f6]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#1e3a8a] uppercase tracking-wider mb-1">
                Perkiraan Waktu <span className="text-[#dc2626]">*</span>
              </label>
              <input
                id="report-time-input"
                type="text"
                value={waktu}
                onChange={(e) => setWaktu(e.target.value)}
                placeholder="Contoh: 14:30 WIB atau Sekitar jam makan siang"
                className="w-full px-3.5 py-2.5 bg-[#fbfaf8] border border-[#e2ddd1] rounded-xl text-xs sm:text-sm text-[#0f172a] focus:outline-none focus:ring-2 focus:ring-[#3b82f6]"
              />
            </div>
          </div>

          {/* Foto Barang: Upload or Preset Samples */}
          <div>
            <label className="block text-xs font-bold text-[#1e3a8a] uppercase tracking-wider mb-1.5">
              Foto Barang
            </label>
            <div className="flex flex-col sm:flex-row gap-4 items-start">
              <div className="w-32 h-32 rounded-xl bg-[#f5f2eb] border border-[#e2ddd1] overflow-hidden flex-shrink-0 relative group">
                <img
                  src={foto}
                  alt="Preview Barang"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
                <label className="absolute inset-0 bg-black/40 text-white flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer text-[10px] font-medium p-1 text-center">
                  <Camera className="w-5 h-5 mb-1" />
                  <span>Ubah Foto</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleCustomFileUpload}
                    className="hidden"
                  />
                </label>
              </div>

              <div className="flex-1 space-y-2">
                <div className="text-xs text-[#64748b]">
                  Pilih foto representasi barang atau unggah foto asli dari galeri:
                </div>
                {/* Sample thumbnails */}
                <div className="flex flex-wrap gap-1.5">
                  {SAMPLE_PHOTOS.map((sample, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => { setFoto(sample.url); setFotoFile(null); setErrors((prev) => ({ ...prev, foto: '' })); }}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-colors ${
                        foto === sample.url
                          ? 'bg-[#1e3a8a] text-white border-[#1e3a8a]'
                          : 'bg-[#f8f6f0] text-[#64748b] border-[#e2ddd1] hover:bg-[#ebe6db]'
                      }`}
                    >
                      {sample.label}
                    </button>
                  ))}
                </div>

                <label className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1e3a8a] cursor-pointer hover:underline mt-1">
                  <Upload className="w-3.5 h-3.5 text-[#3b82f6]" />
                  <span>Unggah foto dari perangkat</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleCustomFileUpload}
                    className="hidden"
                  />
                </label>
              </div>
            </div>
          </div>

          {/* Deskripsi Umum (Publik) */}
          <div>
            <label className="block text-xs font-bold text-[#1e3a8a] uppercase tracking-wider mb-1">
              Deskripsi Umum (Dapat Dilihat Publik) <span className="text-[#dc2626]">*</span>
            </label>
            <textarea
              id="report-public-desc-textarea"
              rows={3}
              value={deskripsi}
              onChange={(e) => {
                setDeskripsi(e.target.value);
                if (errors.deskripsi) setErrors((prev) => ({ ...prev, deskripsi: '' }));
              }}
              placeholder="Jelaskan kondisi dan kronologi umum barang secara wajar tanpa membocorkan ciri rahasia..."
              className="w-full px-3.5 py-2.5 bg-[#fbfaf8] border border-[#e2ddd1] rounded-xl text-xs sm:text-sm text-[#0f172a] placeholder-[#94a3b8] focus:outline-none focus:ring-2 focus:ring-[#3b82f6]"
            />
            {errors.deskripsi && (
              <p className="mt-1 text-xs text-[#dc2626] flex items-center gap-1 font-semibold">
                <AlertCircle className="w-3.5 h-3.5" />
                {errors.deskripsi}
              </p>
            )}
          </div>

          {/* MANDATORY PRIVATE CIRI KHUSUS */}
          <div className="p-4 rounded-2xl bg-[#f8f6f0] border border-[#e2ddd1] space-y-2">
            <div className="flex items-center gap-2">
              <Lock className="w-4 h-4 text-[#1e3a8a]" />
              <label className="block text-xs font-bold text-[#0f172a] uppercase tracking-wider">
                Ciri Khusus Barang (Wajib &amp; Dirahasiakan Sistem) <span className="text-[#dc2626]">*</span>
              </label>
            </div>
            <p className="text-[11px] text-[#64748b] leading-relaxed">
              <strong>PENTING:</strong> Field ini <u>TIDAK AKAN DITAMPILKAN KE PUBLIK</u>. Ciri khusus disimpan rahasia untuk dibandingkan admin dengan jawaban calon pengklaim.
              <br />
              <em>Contoh: Goresan tertentu di casing, isi dalam dompet, stiker tersembunyi, warna bagian dalam tas, nomor seri, atau gantungan kunci unik.</em>
            </p>

            <textarea
              id="report-private-feature-textarea"
              rows={3}
              value={ciriKhusus}
              onChange={(e) => {
                setCiriKhusus(e.target.value);
                if (errors.ciriKhusus) setErrors((prev) => ({ ...prev, ciriKhusus: '' }));
              }}
              placeholder="Tuliskan secara jelas ciri rahasia yang hanya diketahui pemilik asli..."
              className="w-full px-3.5 py-2.5 bg-white border border-[#e2ddd1] rounded-xl text-xs sm:text-sm text-[#0f172a] placeholder-[#94a3b8] focus:outline-none focus:ring-2 focus:ring-[#3b82f6]"
            />
            {errors.ciriKhusus && (
              <p className="text-xs text-[#dc2626] flex items-center gap-1 font-semibold">
                <AlertCircle className="w-3.5 h-3.5" />
                {errors.ciriKhusus}
              </p>
            )}
          </div>

          {errors.foto && (
            <p className="text-xs text-[#dc2626] font-semibold">{errors.foto}</p>
          )}
          {errors.submit && (
            <p className="text-xs text-[#dc2626] font-semibold">{errors.submit}</p>
          )}

          {/* Submit Action */}
          <div className="pt-2 flex items-center justify-end gap-3 border-t border-[#f1ede2]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl border border-[#e2ddd1] bg-[#f8f6f0] text-xs font-bold text-[#0f172a] hover:bg-[#ebe6db] transition-colors"
            >
              Batal
            </button>
            <button
              id="report-submit-btn"
              type="submit"
              disabled={submitting}
              className="px-6 py-2.5 rounded-xl bg-[#1e3a8a] hover:bg-[#172554] text-white text-xs sm:text-sm font-bold shadow-xs transition-transform active:scale-95 flex items-center gap-2"
            >
              <CheckCircle2 className="w-4 h-4 text-[#93c5fd]" />
              <span>{submitting ? 'Menyimpan...' : 'Kirim Laporan'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
