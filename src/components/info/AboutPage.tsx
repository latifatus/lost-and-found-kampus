import React from 'react';
import { useApp } from '../../context/AppContext';
import {
  ArrowLeft,
  Target,
  Users,
  Compass,
  CheckCircle2,
  Sparkles,
} from 'lucide-react';

export const AboutPage: React.FC = () => {
  const { setCurrentTab } = useApp();

  const appGoals = [
    'Memusatkan informasi barang hilang dan ditemukan.',
    'Memudahkan pengguna mencari informasi barang.',
    'Mendukung proses klaim melalui verifikasi kepemilikan.',
    'Membantu pengelola memverifikasi laporan dan mencatat pengembalian barang.',
  ];

  const teamMembers = [
    {
      nama: 'Latifatus Zahro',
      peran: 'Project Manager & Full Stack',
    },
    {
      nama: 'Nurul Hikmah',
      peran: 'Analyst',
    },
    {
      nama: 'Bunga Namira',
      peran: 'UI/UX',
    },
    {
      nama: 'Namila Tifani',
      peran: 'Testing & Documentation',
    },
  ];

  const handleBackToHome = () => {
    setCurrentTab('home');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-8 animate-in fade-in duration-200">
      {/* 1. Header & Breadcrumb Navigation */}
      <div className="flex items-center justify-between">
        <button
          onClick={handleBackToHome}
          className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-[#1e3a8a] hover:text-[#0f172a] transition-colors group"
        >
          <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-0.5" />
          <span>Kembali ke Beranda</span>
        </button>
      </div>

      {/* 2. Judul & Informasi Aplikasi */}
      <section className="bg-white rounded-3xl border border-[#e2ddd1] p-6 sm:p-8 shadow-xs relative overflow-hidden">
        <div className="max-w-2xl space-y-3">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#eff6ff] text-[#1e3a8a] text-[11px] sm:text-xs font-semibold border border-[#bfdbfe]">
            <Compass className="w-3.5 h-3.5 text-[#2563eb]" />
            <span>Tentang Aplikasi</span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-bold text-[#0f172a] tracking-tight">
            Lost &amp; Found Kampus
          </h1>

          <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
            Lost &amp; Found Kampus adalah aplikasi web untuk membantu civitas akademika melaporkan, mencari, dan mengelola barang hilang maupun ditemukan di lingkungan kampus. Sistem ini mendukung proses verifikasi laporan, pengajuan klaim, serta pengembalian barang melalui pengelola atau posko agar penanganan barang menjadi lebih terstruktur.
          </p>
        </div>
      </section>

      {/* 3. Bagian Tujuan Aplikasi */}
      <section className="bg-white rounded-3xl border border-[#e2ddd1] p-6 sm:p-8 shadow-xs space-y-5">
        <div className="flex items-center gap-2.5 pb-2 border-b border-[#f1ede2]">
          <div className="w-8 h-8 rounded-xl bg-[#eff6ff] border border-[#bfdbfe] flex items-center justify-center text-[#1e3a8a]">
            <Target className="w-4 h-4 text-[#1e3a8a]" />
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-bold text-[#0f172a]">
              Tujuan Aplikasi
            </h2>
            <p className="text-xs text-[#64748b]">Fokus dan sasaran utama implementasi sistem di kampus</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
          {appGoals.map((goal, index) => (
            <div
              key={index}
              className="p-4 rounded-2xl bg-[#faf8f5] border border-[#ebe6db] flex items-start gap-3 transition-colors hover:border-[#cbd5e1]"
            >
              <div className="w-5 h-5 rounded-full bg-[#1e3a8a]/10 text-[#1e3a8a] flex items-center justify-center flex-shrink-0 mt-0.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#1e3a8a]" />
              </div>
              <p className="text-xs sm:text-sm text-[#334155] font-medium leading-relaxed">
                {goal}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 4. Bagian Tim Pengembang */}
      <section className="bg-white rounded-3xl border border-[#e2ddd1] p-6 sm:p-8 shadow-xs space-y-6">
        <div className="flex items-center gap-2.5 pb-2 border-b border-[#f1ede2]">
          <div className="w-8 h-8 rounded-xl bg-[#fdf2f8] border border-[#fbcfe8] flex items-center justify-center text-[#9d174d]">
            <Users className="w-4 h-4 text-[#9d174d]" />
          </div>
          <div>
            <div className="text-[11px] font-bold text-[#64748b] uppercase tracking-wider">
              Tim Pengembang
            </div>
            <h2 className="text-base sm:text-lg font-bold text-[#0f172a]">
              Engineer Betina
            </h2>
          </div>
        </div>

        {/* 4 Kartu Anggota (Desain Konsisten Tanpa Foto) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {teamMembers.map((member, idx) => (
            <div
              key={idx}
              className="p-5 rounded-2xl bg-[#faf8f5] border border-[#ebe6db] hover:border-[#1e3a8a]/40 hover:bg-white transition-all shadow-xs flex flex-col justify-between"
            >
              <div className="space-y-1.5">
                <h3 className="font-bold text-sm text-[#0f172a] tracking-tight">
                  {member.nama}
                </h3>
                <p className="text-xs font-medium text-[#1e3a8a]">
                  {member.peran}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 5. Tombol Kembali ke Beranda */}
      <div className="pt-2 flex justify-center">
        <button
          onClick={handleBackToHome}
          className="px-6 py-2.5 rounded-xl bg-[#1e3a8a] hover:bg-[#172554] text-white text-xs sm:text-sm font-semibold shadow-xs flex items-center gap-2 transition-all active:scale-95"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Kembali ke Beranda</span>
        </button>
      </div>
    </div>
  );
};
