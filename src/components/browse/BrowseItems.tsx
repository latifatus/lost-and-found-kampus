import React, { useState, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { StatusBadge } from '../common/StatusBadge';
import {
  Search,
  Filter,
  MapPin,
  Calendar,
  X,
  SlidersHorizontal,
  PlusCircle,
  AlertCircle,
  ShieldCheck,
  CheckCircle2,
} from 'lucide-react';
import { Report, ItemCategory, CampusLocation, ItemStatus } from '../../types';
import { FALLBACK_ITEM_IMAGE, handleImageError } from '../../utils/imageFallback';

interface BrowseItemsProps {
  onSelectReport: (report: Report) => void;
  onOpenReportModal: (type?: 'hilang' | 'ditemukan') => void;
}

const CATEGORIES: (ItemCategory | 'Semua')[] = [
  'Semua',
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

const LOCATIONS: string[] = [
  'Semua',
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
  'Gedung Teknik',
  'Rektorat',
  'Perpustakaan',
  'Laboratorium',
  'Kantin',
  'Masjid',
  'Lapangan',
  'Parkiran',
  'Lainnya',
];

export const BrowseItems: React.FC<BrowseItemsProps> = ({
  onSelectReport,
  onOpenReportModal,
}) => {
  const { reports, browseQuery, setBrowseQuery, browseCategory, setBrowseCategory, currentUser } = useApp();

  // Primary tab: 'ditemukan' vs 'hilang'
  const [activeTypeTab, setActiveTypeTab] = useState<'ditemukan' | 'hilang'>('ditemukan');

  // Search & Filters
  const [searchQuery, setSearchQuery] = useState(browseQuery || '');
  const [selectedCategory, setSelectedCategory] = useState<string>(browseCategory || 'Semua');
  const [selectedLocation, setSelectedLocation] = useState<string>('Semua');
  const [selectedStatus, setSelectedStatus] = useState<string>('Semua');
  const [dateSort, setDateSort] = useState<'terbaru' | 'terlama'>('terbaru');
  const [showMobileFilter, setShowMobileFilter] = useState(false);

  React.useEffect(() => {
    if (browseQuery) {
      setSearchQuery(browseQuery);
    }
  }, [browseQuery]);

  React.useEffect(() => {
    if (browseCategory) {
      setSelectedCategory(browseCategory);
    }
  }, [browseCategory]);

  // Filtered reports logic
  const filteredReports = useMemo(() => {
    const isAdmin = currentUser?.role === 'admin';

    return reports
      .filter((item) => {
        // Business Rule: Laporan belum diverifikasi, menunggu penyerahan fisik, atau ditolak
        // HANYA dapat dilihat oleh admin dan pelapor barang itu sendiri.
        const isOwner = String(currentUser?.id) === String(item.user_id);
        if (!isAdmin && !isOwner) {
          if (
            item.status === 'Menunggu Verifikasi' ||
            item.status === 'Menunggu Penyerahan' ||
            item.status === 'Ditolak'
          ) {
            return false;
          }
        }

        // Must match type tab
        if (item.tipe_laporan !== activeTypeTab) return false;

        // Search text matching name, description, location, category
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          const matchName = item.nama_barang.toLowerCase().includes(q);
          const matchDesc = item.deskripsi.toLowerCase().includes(q);
          const matchLoc = item.lokasi.toLowerCase().includes(q);
          const matchCat = item.kategori.toLowerCase().includes(q);
          if (!matchName && !matchDesc && !matchLoc && !matchCat) return false;
        }

        // Category filter
        if (selectedCategory !== 'Semua' && item.kategori !== selectedCategory) {
          return false;
        }

        // Location filter
        if (selectedLocation !== 'Semua' && item.lokasi !== selectedLocation) {
          return false;
        }

        // Status filter
        if (selectedStatus !== 'Semua' && item.status !== selectedStatus) {
          return false;
        }

        return true;
      })
      .sort((a, b) => {
        const timeA = new Date(a.created_at).getTime();
        const timeB = new Date(b.created_at).getTime();
        return dateSort === 'terbaru' ? timeB - timeA : timeA - timeB;
      });
  }, [reports, currentUser, activeTypeTab, searchQuery, selectedCategory, selectedLocation, selectedStatus, dateSort]);

  const activeFilterCount =
    (selectedCategory !== 'Semua' ? 1 : 0) +
    (selectedLocation !== 'Semua' ? 1 : 0) +
    (selectedStatus !== 'Semua' ? 1 : 0);

  const clearAllFilters = () => {
    setSearchQuery('');
    setSelectedCategory('Semua');
    setSelectedLocation('Semua');
    setSelectedStatus('Semua');
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 sm:py-6 space-y-4 sm:space-y-6 pb-16 sm:pb-20">
      {/* Header & Main Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl md:text-3xl font-bold text-[#0f172a]">
            Cari Barang Kampus
          </h1>
          <p className="text-xs sm:text-sm text-[#64748b] mt-0.5">
            Daftar laporan barang hilang dan ditemukan di seluruh area kampus yang telah tercatat.
          </p>
        </div>

        {/* Primary Type Switch Tabs */}
        <div className="flex bg-[#ebe6db] p-1 rounded-xl border border-[#e2ddd1] self-start sm:self-auto shadow-xs">
          <button
            id="tab-barang-ditemukan"
            onClick={() => setActiveTypeTab('ditemukan')}
            className={`px-3 sm:px-4 py-1.5 sm:py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all flex items-center gap-1.5 ${
              activeTypeTab === 'ditemukan'
                ? 'bg-[#1e3a8a] text-white shadow-xs'
                : 'text-[#334155] hover:text-[#0f172a]'
            }`}
          >
            <CheckCircle2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#93c5fd]" />
            <span>Barang Ditemukan</span>
            <span className="ml-1 text-[10px] sm:text-[11px] px-1.5 py-0.2 rounded-full bg-white/20">
              {reports.filter((r) => r.tipe_laporan === 'ditemukan').length}
            </span>
          </button>

          <button
            id="tab-barang-hilang"
            onClick={() => setActiveTypeTab('hilang')}
            className={`px-3 sm:px-4 py-1.5 sm:py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all flex items-center gap-1.5 ${
              activeTypeTab === 'hilang'
                ? 'bg-[#dc2626] text-white shadow-xs'
                : 'text-[#334155] hover:text-[#0f172a]'
            }`}
          >
            <AlertCircle className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-white" />
            <span>Barang Hilang</span>
            <span className="ml-1 text-[10px] sm:text-[11px] px-1.5 py-0.2 rounded-full bg-white/20">
              {reports.filter((r) => r.tipe_laporan === 'hilang').length}
            </span>
          </button>
        </div>
      </div>

      {/* Search Bar & Filter Controls */}
      <div className="bg-white p-3.5 sm:p-4 rounded-2xl border border-[#e2ddd1] shadow-xs space-y-3">
        <div className="flex flex-col sm:flex-row gap-2.5">
          {/* Search Input */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#64748b] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              id="browse-search-input"
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari barang, kategori, atau lokasi kampus..."
              className="w-full pl-10 pr-9 py-2.5 bg-[#fbfaf8] border border-[#e2ddd1] rounded-xl text-sm text-[#0f172a] placeholder-[#94a3b8] focus:outline-none focus:ring-2 focus:ring-[#3b82f6] focus:border-transparent transition-all"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#64748b] hover:text-[#0f172a]"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Desktop Filter Selectors */}
          <div className="hidden md:flex items-center gap-2">
            {/* Kategori Filter */}
            <select
              id="filter-category-select"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              aria-label="Filter Kategori Barang"
              className="px-3 py-2.5 bg-[#fbfaf8] border border-[#e2ddd1] rounded-xl text-xs font-semibold text-[#0f172a] focus:outline-none focus:ring-2 focus:ring-[#3b82f6]"
            >
              <option value="Semua">Semua Kategori</option>
              {CATEGORIES.filter((c) => c !== 'Semua').map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>

            {/* Lokasi Filter */}
            <select
              id="filter-location-select"
              value={selectedLocation}
              onChange={(e) => setSelectedLocation(e.target.value)}
              aria-label="Filter Lokasi Kampus"
              className="px-3 py-2.5 bg-[#fbfaf8] border border-[#e2ddd1] rounded-xl text-xs font-semibold text-[#0f172a] focus:outline-none focus:ring-2 focus:ring-[#3b82f6]"
            >
              <option value="Semua">Semua Lokasi</option>
              {LOCATIONS.filter((l) => l !== 'Semua').map((loc) => (
                <option key={loc} value={loc}>
                  {loc}
                </option>
              ))}
            </select>

            {/* Status Filter */}
            <select
              id="filter-status-select"
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              aria-label="Filter Status Laporan"
              className="px-3 py-2.5 bg-[#fbfaf8] border border-[#e2ddd1] rounded-xl text-xs font-semibold text-[#0f172a] focus:outline-none focus:ring-2 focus:ring-[#3b82f6]"
            >
              <option value="Semua">Semua Status</option>
              <option value="Aktif">Aktif / Tersedia</option>
              <option value="Menunggu Penyerahan">Menunggu Penyerahan</option>
              <option value="Dalam Proses Klaim">Dalam Proses Klaim</option>
              <option value="Menunggu Pengambilan">Menunggu Pengambilan</option>
              <option value="Selesai">Selesai</option>
            </select>

            {/* Sort Order */}
            <select
              id="sort-order-select"
              value={dateSort}
              onChange={(e: any) => setDateSort(e.target.value)}
              aria-label="Urutkan Tanggal"
              className="px-3 py-2.5 bg-[#fbfaf8] border border-[#e2ddd1] rounded-xl text-xs font-semibold text-[#0f172a] focus:outline-none focus:ring-2 focus:ring-[#3b82f6]"
            >
              <option value="terbaru">Terbaru</option>
              <option value="terlama">Terlama</option>
            </select>
          </div>

          {/* Mobile Filter Toggle Button */}
          <button
            onClick={() => setShowMobileFilter(!showMobileFilter)}
            className="md:hidden flex items-center justify-center gap-2 px-4 py-2.5 bg-[#ebe6db] hover:bg-[#e2ddd1] text-[#0f172a] font-semibold text-xs rounded-xl border border-[#e2ddd1] transition-colors"
          >
            <SlidersHorizontal className="w-4 h-4 text-[#3b82f6]" />
            <span>Filter</span>
            {activeFilterCount > 0 && (
              <span className="w-4 h-4 rounded-full bg-[#1e3a8a] text-white text-[10px] flex items-center justify-center font-bold">
                {activeFilterCount}
              </span>
            )}
          </button>
        </div>

        {/* Mobile Filter Expansion Drawer */}
        {showMobileFilter && (
          <div className="md:hidden pt-3 border-t border-[#f1ede2] grid grid-cols-2 gap-2 text-xs">
            <div>
              <label className="block text-[11px] font-bold text-[#64748b] mb-1">Kategori</label>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                aria-label="Pilih Kategori Barang"
                className="w-full p-2 bg-[#fbfaf8] border border-[#e2ddd1] rounded-xl text-xs text-[#0f172a]"
              >
                <option value="Semua">Semua Kategori</option>
                {CATEGORIES.filter((c) => c !== 'Semua').map((cat) => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-[#64748b] mb-1">Lokasi Kampus</label>
              <select
                value={selectedLocation}
                onChange={(e) => setSelectedLocation(e.target.value)}
                aria-label="Pilih Lokasi Kampus"
                className="w-full p-2 bg-[#fbfaf8] border border-[#e2ddd1] rounded-xl text-xs text-[#0f172a]"
              >
                <option value="Semua">Semua Lokasi</option>
                {LOCATIONS.filter((l) => l !== 'Semua').map((loc) => (
                  <option key={loc} value={loc}>{loc}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-[#64748b] mb-1">Status</label>
              <select
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
                aria-label="Pilih Status Laporan"
                className="w-full p-2 bg-[#fbfaf8] border border-[#e2ddd1] rounded-xl text-xs text-[#0f172a]"
              >
                <option value="Semua">Semua Status</option>
                <option value="Aktif">Aktif</option>
                <option value="Menunggu Penyerahan">Menunggu Penyerahan</option>
                <option value="Dalam Proses Klaim">Dalam Proses Klaim</option>
                <option value="Menunggu Pengambilan">Menunggu Pengambilan</option>
                <option value="Selesai">Selesai</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-[#64748b] mb-1">Urutan</label>
              <select
                value={dateSort}
                onChange={(e: any) => setDateSort(e.target.value)}
                aria-label="Pilih Urutan Tanggal"
                className="w-full p-2 bg-[#fbfaf8] border border-[#e2ddd1] rounded-xl text-xs text-[#0f172a]"
              >
                <option value="terbaru">Terbaru</option>
                <option value="terlama">Terlama</option>
              </select>
            </div>
          </div>
        )}

        {/* Active Filter Tags */}
        {activeFilterCount > 0 && (
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <span className="text-[11px] text-[#64748b] font-medium">Filter aktif:</span>
            {selectedCategory !== 'Semua' && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#f8f6f0] border border-[#e2ddd1] text-xs text-[#0f172a] font-medium">
                {selectedCategory}
                <X className="w-3 h-3 cursor-pointer text-[#64748b] hover:text-[#dc2626]" onClick={() => setSelectedCategory('Semua')} />
              </span>
            )}
            {selectedLocation !== 'Semua' && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#f8f6f0] border border-[#e2ddd1] text-xs text-[#0f172a] font-medium">
                {selectedLocation}
                <X className="w-3 h-3 cursor-pointer text-[#64748b] hover:text-[#dc2626]" onClick={() => setSelectedLocation('Semua')} />
              </span>
            )}
            {selectedStatus !== 'Semua' && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#f8f6f0] border border-[#e2ddd1] text-xs text-[#0f172a] font-medium">
                Status: {selectedStatus}
                <X className="w-3 h-3 cursor-pointer text-[#64748b] hover:text-[#dc2626]" onClick={() => setSelectedStatus('Semua')} />
              </span>
            )}
            <button
              onClick={clearAllFilters}
              className="text-[11px] text-[#dc2626] font-bold hover:underline ml-1"
            >
              Hapus Semua
            </button>
          </div>
        )}
      </div>

      {/* Info notice based on type tab */}
      {activeTypeTab === 'ditemukan' ? (
        <div className="p-3 sm:p-3.5 rounded-2xl bg-[#eff6ff] border border-[#bfdbfe] text-xs text-[#1d4ed8] flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#2563eb] flex-shrink-0" />
            <span>
              Melihat barang Anda di daftar ini? Buka detail dan ajukan verifikasi kepemilikan. <strong>Barang baru bisa diklaim jika sudah diterima secara fisik oleh admin kampus.</strong>
            </span>
          </div>
        </div>
      ) : (
        <div className="p-3 sm:p-3.5 rounded-2xl bg-[#fef2f2] border border-[#fecaca] text-xs text-[#dc2626] flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-[#dc2626] flex-shrink-0" />
            <span>
              Daftar laporan kehilangan mahasiswa. Jika Anda menemukan salah satu barang ini, silakan hubungi Posko Lost &amp; Found atau buat laporan temuan.
            </span>
          </div>
        </div>
      )}

      {/* Report Cards Grid */}
      {filteredReports.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-4">
          {filteredReports.map((report) => (
            <div
              key={report.id}
              onClick={() => onSelectReport(report)}
              className="bg-white rounded-xl sm:rounded-2xl border border-[#e2ddd1]/70 overflow-hidden shadow-xs hover:shadow-md hover:border-[#1e3a8a]/60 transition-all cursor-pointer flex flex-col group relative"
            >
              {/* Photo Area */}
              <div className="relative h-38 sm:h-44 md:h-48 bg-[#f5f2eb] overflow-hidden">
                <img
                  src={report.foto || FALLBACK_ITEM_IMAGE}
                  alt={report.nama_barang}
                  onError={handleImageError}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />

                {/* Top Badge: Category & Status */}
                <div className="absolute top-2.5 left-2.5">
                  <span
                    className={`px-2 py-0.5 rounded-full text-[9px] sm:text-[10px] font-bold uppercase tracking-wider shadow-xs ${
                      report.tipe_laporan === 'ditemukan'
                        ? 'bg-[#1d4ed8] text-white'
                        : 'bg-[#dc2626] text-white'
                    }`}
                  >
                    {report.tipe_laporan === 'ditemukan' ? 'Ditemukan' : 'Hilang'}
                  </span>
                </div>

                <div className="absolute top-2.5 right-2.5">
                  <StatusBadge status={report.status} size="sm" />
                </div>

                {/* Notice for 'Menunggu Penyerahan' */}
                {report.status === 'Menunggu Penyerahan' && (
                  <div className="absolute bottom-0 inset-x-0 bg-[#0f1f38]/95 text-[#f8f6f0] text-[10px] sm:text-[11px] py-1.5 px-2.5 sm:px-3 flex items-center gap-1.5 backdrop-blur-xs font-medium">
                    <AlertCircle className="w-3.5 h-3.5 text-[#d97706] flex-shrink-0" />
                    <span className="truncate">Menunggu penyerahan fisik ke posko</span>
                  </div>
                )}
              </div>

              {/* Card Body */}
              <div className="p-3.5 sm:p-4 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between text-[10px] sm:text-xs text-[#64748b] font-bold uppercase tracking-wider mb-0.5">
                    <span>{report.kategori}</span>
                    <span className="text-[10px] sm:text-[11px] text-[#94a3b8] normal-case">{report.waktu}</span>
                  </div>

                  <h3 className="font-bold text-xs sm:text-sm md:text-base text-[#0f172a] group-hover:text-[#1e3a8a] transition-colors leading-snug">
                    {report.nama_barang}
                  </h3>

                  <p className="mt-1 text-xs text-[#334155] line-clamp-2 leading-relaxed">
                    {report.deskripsi}
                  </p>
                </div>

                <div className="mt-3 pt-2.5 border-t border-[#f1ede2] space-y-1.5">
                  <div className="flex items-center gap-1.5 text-xs text-[#64748b]">
                    <MapPin className="w-3.5 h-3.5 text-[#3b82f6] flex-shrink-0" />
                    <span className="truncate font-medium">{report.lokasi}</span>
                    {report.detail_lokasi && (
                      <span className="text-[10px] sm:text-[11px] text-[#94a3b8] truncate">({report.detail_lokasi})</span>
                    )}
                  </div>

                  <div className="flex items-center justify-between text-xs">
                    <span className="flex items-center gap-1 text-[#64748b] text-[10px] sm:text-[11px]">
                      <Calendar className="w-3.5 h-3.5 text-[#3b82f6]" />
                      <span>{report.tanggal}</span>
                    </span>

                    <button
                      id={`detail-btn-${report.id}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectReport(report);
                      }}
                      className="px-2.5 sm:px-3 py-1 rounded-lg sm:rounded-xl bg-[#f8f6f0] hover:bg-[#1e3a8a] text-[#1e3a8a] hover:text-white font-bold text-[11px] sm:text-xs transition-colors"
                    >
                      Lihat Detail
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        /* Empty State */
        <div className="bg-white rounded-2xl border border-[#e2ddd1] p-10 text-center max-w-lg mx-auto">
          <div className="w-14 h-14 rounded-2xl bg-[#f8f6f0] text-[#1e3a8a] flex items-center justify-center mx-auto mb-3">
            <Search className="w-7 h-7" />
          </div>
          <h3 className="font-bold text-base text-[#0f172a]">
            Tidak ada barang yang cocok
          </h3>
          <p className="text-xs text-[#64748b] mt-1.5 max-w-sm mx-auto">
            Coba ubah kata kunci pencarian, sesuaikan filter kategori dan lokasi, atau buat laporan baru.
          </p>
          <div className="mt-5 flex items-center justify-center gap-3">
            <button
              onClick={clearAllFilters}
              className="px-4 py-2 rounded-xl bg-[#ebe6db] hover:bg-[#e2ddd1] text-xs font-bold text-[#0f172a] transition-colors"
            >
              Reset Filter
            </button>
            <button
              onClick={() => onOpenReportModal(activeTypeTab)}
              className="px-4 py-2 rounded-xl bg-[#1e3a8a] hover:bg-[#172554] text-xs font-bold text-white shadow-xs transition-colors"
            >
              + Buat Laporan Baru
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
