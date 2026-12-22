import React from 'react';
import { useApp } from '../../context/AppContext';
import {
  FilePlus2,
  ShieldCheck,
  CheckCircle2,
  Search,
  KeyRound,
  UserCheck,
  CheckCheck,
  Building2,
  ArrowRight,
  HelpCircle,
  Clock,
  Lock,
  ChevronRight,
  Info,
} from 'lucide-react';
import { ReportType } from '../../types';

interface HowItWorksPageProps {
  onOpenReportModal: (type?: ReportType) => void;
}

export const HowItWorksPage: React.FC<HowItWorksPageProps> = ({ onOpenReportModal }) => {
  const { setCurrentTab } = useApp();

  const steps = [
    {
      number: '01',
      title: 'Lapor Barang Hilang / Ditemukan',
      category: 'Pelaporan Awal',
      icon: FilePlus2,
      color: '#1e3a8a',
      bgLight: '#eff6ff',
      borderColor: '#bfdbfe',
      description:
        'Civitas kampus mengisi formulir pelaporan dengan melampirkan nama barang, kategori, lokasi spesifik di kampus, tanggal kejadian, foto, serta ciri rahasia kepemilikan.',
      badgeText: 'Langkah 1',
    },
    {
      number: '02',
      title: 'Laporan Diverifikasi Admin',
      category: 'Kurasi & Validasi',
      icon: ShieldCheck,
      color: '#b45309',
      bgLight: '#fffbeb',
      borderColor: '#fde68a',
      description:
        'Petugas pengelola posko memeriksa kejelasan data, kesesuaian kategori, serta keaslian laporan untuk mencegah duplikasi maupun spam.',
      badgeText: 'Langkah 2',
    },
    {
      number: '03',
      title: 'Barang yang Valid Ditampilkan di Aplikasi',
      category: 'Publikasi Katalog',
      icon: CheckCircle2,
      color: '#1d4ed8',
      bgLight: '#eff6ff',
      borderColor: '#bfdbfe',
      description:
        'Laporan yang lolos verifikasi segera tayang di katalog publik agar dapat ditelusuri oleh seluruh sivitas akademika kampus.',
      badgeText: 'Langkah 3',
    },
    {
      number: '04',
      title: 'Pengguna Menemukan Barang yang Sesuai',
      category: 'Pencarian & Penelusuran',
      icon: Search,
      color: '#334155',
      bgLight: '#f1f5f9',
      borderColor: '#cbd5e1',
      description:
        'Pemilik dapat memanfaatkan filter kategori (Elektronik, Dompet, KTM, dll), kata kunci, atau lokasi kampus untuk menemukan barang miliknya.',
      badgeText: 'Langkah 4',
    },
    {
      number: '05',
      title: 'Pengguna Mengajukan Klaim',
      category: 'Pengajuan Hak Milik',
      icon: KeyRound,
      color: '#dc2626',
      bgLight: '#fef2f2',
      borderColor: '#fecaca',
      description:
        'Pengguna menekan tombol "Ajukan Klaim" di halaman detail barang, menjelaskan kronologi serta menjawab pertanyaan ciri khusus yang belum dibuka untuk umum.',
      badgeText: 'Langkah 5',
    },
    {
      number: '06',
      title: 'Admin Memeriksa Data Kepemilikan',
      category: 'Pencocokan Ciri Rahasia',
      icon: UserCheck,
      color: '#b45309',
      bgLight: '#fffbeb',
      borderColor: '#fde68a',
      description:
        'Petugas mencocokkan jawaban verifikasi pemohon dengan catatan rahasia asli dari pelapor barang temuan.',
      badgeText: 'Langkah 6',
    },
    {
      number: '07',
      title: 'Klaim Disetujui',
      category: 'Pemberitahuan Resmi',
      icon: CheckCheck,
      color: '#1d4ed8',
      bgLight: '#eff6ff',
      borderColor: '#bfdbfe',
      description:
        'Jika data sesuai, status klaim diperbarui menjadi "Disetujui" dan sistem mengirim notifikasi arahan pengambilan barang di posko.',
      badgeText: 'Langkah 7',
    },
    {
      number: '08',
      title: 'Verifikasi Identitas & Pengambilan Barang',
      category: 'Serah Terima di Posko',
      icon: Building2,
      color: '#1e3a8a',
      bgLight: '#f8f6f0',
      borderColor: '#e2ddd1',
      description:
        'Pemilik hadir langsung di Posko Gedung Rektorat Lantai 1 dengan menunjukkan Kartu Tanda Mahasiswa (KTM) atau KTP asli untuk verifikasi fisik.',
      badgeText: 'Langkah 8',
    },
    {
      number: '09',
      title: 'Barang Selesai Dikembalikan',
      category: 'Penutupan Kasus',
      icon: CheckCircle2,
      color: '#1d4ed8',
      bgLight: '#eff6ff',
      borderColor: '#bfdbfe',
      description:
        'Petugas mencatat berita acara serah terima resmi dan status laporan otomatis berganti menjadi "Selesai".',
      badgeText: 'Langkah 9',
    },
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-8 pb-20">
      {/* Header Banner */}
      <div className="bg-[#14294e] rounded-3xl p-6 sm:p-8 text-white shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 -mt-8 -mr-8 w-44 h-44 rounded-full bg-[#1e3a8a] opacity-50 blur-xl pointer-events-none" />
        <div className="relative z-10 max-w-xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 text-xs text-[#cbd5e1] mb-3">
            <Info className="w-3.5 h-3.5 text-[#93c5fd]" />
            <span>Panduan &amp; Standar Operasional Kampus</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
            Cara Kerja Lost &amp; Found Kampus
          </h1>
          <p className="mt-2 text-xs sm:text-sm text-[#cbd5e1] leading-relaxed">
            Sistem terintegrasi untuk menghubungkan pelapor barang temuan dengan pemilik sah melalui alur verifikasi resmi posko rektorat kampus.
          </p>
        </div>

        <div className="relative z-10 flex flex-wrap gap-2.5">
          <button
            onClick={() => setCurrentTab('browse')}
            className="px-4 py-2.5 rounded-xl bg-[#f8f6f0] text-[#14294e] hover:bg-white text-xs font-bold shadow-xs flex items-center gap-2 transition-colors active:scale-95"
          >
            <Search className="w-4 h-4 text-[#14294e]" />
            <span>Cari Barang</span>
          </button>
        </div>
      </div>

      {/* Alur Visual Step-by-Step */}
      <div className="space-y-3">
        <div className="flex items-center justify-between px-1">
          <h2 className="text-sm font-bold text-[#0f172a] uppercase tracking-wider flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#1e3a8a]" />
            <span>9 Tahap Alur Sistem Lost &amp; Found</span>
          </h2>
          <span className="text-xs text-[#64748b]">Proses Terkoordinasi</span>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:gap-3.5">
          {steps.map((step, idx) => {
            const Icon = step.icon;
            const isLast = idx === steps.length - 1;

            return (
              <div
                key={step.number}
                className="bg-white rounded-2xl border border-[#e2ddd1] p-4 sm:p-5 shadow-xs transition-all hover:border-[#1e3a8a] flex flex-col sm:flex-row items-start sm:items-center gap-4 relative overflow-hidden"
              >
                {/* Left Step Badge & Icon */}
                <div className="flex items-center gap-3.5 flex-shrink-0">
                  <div
                    className="w-12 h-12 rounded-xl flex items-center justify-center font-bold text-sm shadow-xs"
                    style={{ backgroundColor: step.bgLight, color: step.color, border: `1px solid ${step.borderColor}` }}
                  >
                    <Icon className="w-6 h-6" />
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-[#94a3b8] tracking-wider uppercase">
                      {step.badgeText}
                    </span>
                    <div className="text-xs font-bold text-[#64748b] uppercase">
                      {step.category}
                    </div>
                  </div>
                </div>

                {/* Center Content */}
                <div className="flex-1 min-w-0">
                  <h3 className="text-sm sm:text-base font-bold text-[#0f172a]">
                    {step.number}. {step.title}
                  </h3>
                  <p className="mt-1 text-xs text-[#64748b] leading-relaxed">
                    {step.description}
                  </p>
                </div>

                {/* Right Connector Visual (desktop only) */}
                {!isLast && (
                  <div className="hidden lg:flex items-center text-[#e2ddd1] flex-shrink-0 pl-2">
                    <ChevronRight className="w-5 h-5 text-[#93c5fd]" />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Informasi Posko Pelayanan */}
      <div className="bg-[#f8f6f0] rounded-2xl border border-[#e2ddd1] p-5 shadow-xs space-y-4">
        <div className="flex items-center gap-2.5 text-[#1e3a8a] font-bold text-sm">
          <Building2 className="w-5 h-5 text-[#1e3a8a]" />
          <span>Posko Pelayanan Fisik &amp; Serah Terima</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs text-[#64748b]">
          <div className="p-3 bg-white rounded-xl border border-[#e2ddd1]">
            <div className="font-bold text-[#0f172a] mb-0.5">Lokasi Posko</div>
            <p>Gedung Rektorat Lantai 1 (Biro Kemahasiswaan &amp; Sarana Prasarana Kampus)</p>
          </div>

          <div className="p-3 bg-white rounded-xl border border-[#e2ddd1]">
            <div className="font-bold text-[#0f172a] mb-0.5">Jam Operasional</div>
            <p>Senin – Jumat: 08:00 – 16:00 WIB (Hari kerja perkuliahan)</p>
          </div>

          <div className="p-3 bg-white rounded-xl border border-[#e2ddd1]">
            <div className="font-bold text-[#0f172a] mb-0.5">Syarat Pengambilan</div>
            <p>Wajib membawa Kartu Tanda Mahasiswa (KTM) atau KTP asli pemilik sah.</p>
          </div>
        </div>
      </div>

      {/* Action Footer Callouts */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
        <button
          onClick={() => setCurrentTab('browse')}
          className="w-full sm:w-auto px-5 py-3 rounded-xl bg-[#1e3a8a] hover:bg-[#172554] text-white font-bold text-xs transition-colors flex items-center justify-center gap-2 shadow-xs"
        >
          <Search className="w-4 h-4 text-[#93c5fd]" />
          <span>Cari Barang di Katalog Sekarang</span>
        </button>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <button
            onClick={() => onOpenReportModal('hilang')}
            className="flex-1 sm:flex-initial px-4 py-3 rounded-xl bg-[#fef2f2] hover:bg-[#fee2e2] border border-[#fecaca] text-[#dc2626] font-bold text-xs transition-colors"
          >
            + Lapor Kehilangan
          </button>
          <button
            onClick={() => onOpenReportModal('ditemukan')}
            className="flex-1 sm:flex-initial px-4 py-3 rounded-xl bg-[#eff6ff] hover:bg-[#dbeafe] border border-[#bfdbfe] text-[#1d4ed8] font-bold text-xs transition-colors"
          >
            + Lapor Penemuan
          </button>
        </div>
      </div>
    </div>
  );
};
