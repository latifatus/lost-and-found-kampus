import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { StatusBadge } from '../common/StatusBadge';
import {
  Search,
  MapPin,
  Calendar,
  ArrowRight,
} from 'lucide-react';
import { Report } from '../../types';
import { FALLBACK_ITEM_IMAGE, handleImageError } from '../../utils/imageFallback';

interface LandingHeroProps {
  onOpenReportModal?: (type?: 'hilang' | 'ditemukan') => void;
  onSelectReport: (report: Report) => void;
}

export const LandingHero: React.FC<LandingHeroProps> = ({
  onSelectReport,
}) => {
  const { reports, setCurrentTab, setBrowseQuery, setBrowseCategory } = useApp();
  const [searchInput, setSearchInput] = useState('');

  // Ambil beberapa barang terbaru (maksimal 6 item yang aktif/tervalidasi)
  const activeReports = reports.filter(
    (r) =>
      r.status === 'Aktif' ||
      r.status === 'Dalam Proses Klaim' ||
      r.status === 'Menunggu Pengambilan'
  );
  const recentItems = activeReports.slice(0, 6);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setBrowseQuery(searchInput.trim());
    setBrowseCategory('Semua');
    setCurrentTab('browse');
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 space-y-4 sm:space-y-6 pt-2.5 sm:pt-5 pb-0">
      {/* 1. HERO / JUDUL & PENCARIAN */}
      <section className="text-center max-w-2xl mx-auto">
        {/* Badge kecil & elegan */}
        <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#eff6ff] border border-[#bfdbfe] text-[#1e3a8a] text-[10px] sm:text-[11px] font-semibold mb-2 shadow-xs">
          <span className="w-1.5 h-1.5 rounded-full bg-[#2563eb]" />
          <span>Layanan Kampus</span>
        </div>

        {/* Judul Utama */}
        <h1 className="text-xl sm:text-2xl md:text-3xl font-bold tracking-tight text-[#0f172a] leading-snug">
          Lost &amp; Found <span className="text-[#1e3a8a]">Kampus</span>
        </h1>

        {/* Deskripsi Singkat */}
        <p className="mt-1 sm:mt-1.5 text-xs sm:text-sm text-[#64748b] font-normal leading-relaxed max-w-md mx-auto">
          Temukan barang yang hilang atau laporkan barang yang ditemukan di lingkungan kampus.
        </p>

        {/* 2. FITUR PENCARIAN */}
        <form
          onSubmit={handleSearchSubmit}
          className="mt-3.5 sm:mt-5 flex items-center bg-white p-1 sm:p-1.5 rounded-xl sm:rounded-2xl border border-[#e2ddd1] shadow-xs focus-within:border-[#1e3a8a] focus-within:ring-2 focus-within:ring-[#1e3a8a]/20 transition-all"
        >
          <div className="flex-1 flex items-center gap-2 px-2.5 sm:px-3 min-w-0">
            <Search className="w-4 h-4 text-[#64748b] flex-shrink-0" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Cari barang (contoh: Kunci, KTM, Dompet...)"
              className="w-full text-xs sm:text-sm text-[#0f172a] placeholder-[#94a3b8] bg-transparent focus:outline-none py-1 truncate"
            />
          </div>
          <button
            type="submit"
            className="px-3.5 sm:px-4 py-2 rounded-lg sm:rounded-xl bg-[#1e3a8a] hover:bg-[#172554] text-white text-xs sm:text-sm font-semibold shadow-xs transition-colors flex items-center justify-center gap-1.5 active:scale-95 flex-shrink-0 whitespace-nowrap"
          >
            <Search className="w-3.5 h-3.5 text-[#93c5fd]" />
            <span>Cari Barang</span>
          </button>
        </form>
      </section>

      {/* 2. BARANG TERBARU */}
      <section className="pt-1 sm:pt-2">
        <div className="flex items-center justify-between mb-3 px-0.5">
          <div>
            <h2 className="text-sm sm:text-base font-bold text-[#0f172a]">
              Barang Terbaru
            </h2>
          </div>
          <button
            onClick={() => {
              setBrowseQuery('');
              setBrowseCategory('Semua');
              setCurrentTab('browse');
            }}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#1e3a8a] hover:text-[#172554] hover:underline"
          >
            <span>Lihat Semua</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {recentItems.length === 0 ? (
          <div className="p-6 text-center bg-white rounded-2xl border border-[#e2ddd1] text-xs text-[#64748b]">
            Belum ada barang terbaru yang terdaftar.
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 sm:gap-3">
            {recentItems.map((item) => (
              <div
                key={item.id}
                onClick={() => onSelectReport(item)}
                className="bg-white rounded-xl sm:rounded-2xl border border-[#e2ddd1]/70 overflow-hidden shadow-xs hover:shadow-md hover:border-[#1e3a8a]/60 transition-all cursor-pointer flex flex-col group active:scale-98"
              >
                {/* Thumbnail Foto Barang */}
                <div className="relative h-28 sm:h-32 bg-[#f5f2eb] overflow-hidden">
                  <img
                    src={item.foto || FALLBACK_ITEM_IMAGE}
                    alt={item.nama_barang}
                    onError={handleImageError}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  {/* Badge Hilang / Ditemukan */}
                  <div className="absolute top-1.5 left-1.5">
                    <span
                      className={`px-1.5 py-0.5 rounded-md text-[9px] font-bold uppercase tracking-wider shadow-xs ${
                        item.tipe_laporan === 'ditemukan'
                          ? 'bg-[#1d4ed8] text-white'
                          : 'bg-[#dc2626] text-white'
                      }`}
                    >
                      {item.tipe_laporan === 'ditemukan' ? 'Ditemukan' : 'Hilang'}
                    </span>
                  </div>

                  {/* Status Badge placed at bottom so it never overlaps the type pill */}
                  <div className="absolute bottom-1.5 left-1.5 max-w-[calc(100%-0.75rem)]">
                    <StatusBadge status={item.status} size="sm" />
                  </div>
                </div>

                {/* Konten Ringkas */}
                <div className="p-2.5 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="text-[9px] font-bold text-[#64748b] uppercase tracking-wider truncate">
                      {item.kategori}
                    </div>
                    <h3 className="font-bold text-xs text-[#0f172a] line-clamp-1 group-hover:text-[#1e3a8a] transition-colors mt-0.5">
                      {item.nama_barang}
                    </h3>
                  </div>

                  <div className="mt-2 pt-1.5 border-t border-[#f1ede2] space-y-1">
                    <div className="flex items-center gap-1 text-[10px] text-[#64748b] truncate">
                      <MapPin className="w-3 h-3 text-[#3b82f6] flex-shrink-0" />
                      <span className="truncate">{item.lokasi}</span>
                    </div>
                    <div className="flex items-center justify-between text-[10px] text-[#64748b]">
                      <span className="flex items-center gap-1 truncate">
                        <Calendar className="w-2.5 h-2.5 text-[#3b82f6] flex-shrink-0" />
                        <span className="truncate">{item.tanggal}</span>
                      </span>
                      <span className="text-[#1e3a8a] font-bold flex-shrink-0 group-hover:underline">
                        Detail →
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Informasi Posko Pengelola */}
        <div className="mt-3 sm:mt-4 pt-2 border-t border-[#e2ddd1]/60 text-center text-[10.5px] sm:text-[11px] text-[#64748b]">
          <span>Posko Pengelola: Gedung Rektorat Lt. 1 • Jam Kerja 08.00 - 16.00 WIB</span>
        </div>
      </section>
    </div>
  );
};
