import React, { useState, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { StatusBadge } from '../common/StatusBadge';
import { Claim, ClaimStatus, Report } from '../../types';
import { FALLBACK_ITEM_IMAGE, handleImageError } from '../../utils/imageFallback';
import {
  ShieldCheck,
  Search,
  CheckCircle2,
  Clock,
  AlertCircle,
  Building2,
  ExternalLink,
  ChevronRight,
  Filter,
  Info,
  Calendar,
  MapPin,
  HelpCircle,
  FileCheck2,
  Lock,
  ArrowRight,
  XCircle,
} from 'lucide-react';

interface ClaimsPageProps {
  onSelectReport: (report: Report) => void;
}

export const ClaimsPage: React.FC<ClaimsPageProps> = ({ onSelectReport }) => {
  const {
    currentUser,
    claims,
    reports,
    setCurrentTab,
    setShowAuthModal,
    setAuthModalMode,
    cancelClaim,
  } = useApp();

  const [statusFilter, setStatusFilter] = useState<'semua' | ClaimStatus>('semua');
  const [searchQuery, setSearchQuery] = useState('');
  const [cancellingId, setCancellingId] = useState<string | null>(null);

  // User's claims
  const userClaims = useMemo(() => {
    if (!currentUser) return [];
    return claims.filter((c) => String(c.user_id) === String(currentUser.id));
  }, [claims, currentUser]);

  // Status counts
  const pendingCount = userClaims.filter((c) => c.status === 'Menunggu Verifikasi').length;
  const approvedCount = userClaims.filter(
    (c) => c.status === 'Disetujui' || c.status === 'Menunggu Pengambilan'
  ).length;
  const rejectedCount = userClaims.filter((c) => c.status === 'Ditolak').length;
  const completedCount = userClaims.filter((c) => c.status === 'Selesai').length;

  // Filtered claims
  const filteredClaims = useMemo(() => {
    return userClaims.filter((claim) => {
      // Status filter
      if (statusFilter !== 'semua') {
        if (statusFilter === 'Disetujui') {
          if (claim.status !== 'Disetujui' && claim.status !== 'Menunggu Pengambilan') return false;
        } else if (claim.status !== statusFilter) {
          return false;
        }
      }

      // Search query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchName = claim.report_nama_barang.toLowerCase().includes(q);
        const matchLoc = claim.report_lokasi.toLowerCase().includes(q);
        const matchReason = claim.alasan.toLowerCase().includes(q);
        if (!matchName && !matchLoc && !matchReason) return false;
      }

      return true;
    });
  }, [userClaims, statusFilter, searchQuery]);

  const handleViewReportDetail = (reportId: string) => {
    const report = reports.find((r) => String(r.id) === String(reportId));
    if (report) {
      onSelectReport(report);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 sm:py-6 space-y-5 sm:space-y-6 pb-16 sm:pb-20">
      {/* Header Banner */}
      <div className="bg-[#14294e] rounded-2xl sm:rounded-3xl p-4 sm:p-6 md:p-8 text-white shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4 sm:gap-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 -mt-8 -mr-8 w-44 h-44 rounded-full bg-[#1e3a8a] opacity-50 blur-xl pointer-events-none" />
        <div className="relative z-10 max-w-xl">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 text-[11px] sm:text-xs text-[#cbd5e1] mb-2 sm:mb-3">
            <ShieldCheck className="w-3.5 h-3.5 text-[#93c5fd]" />
            <span>Sistem Verifikasi &amp; Pemantauan Klaim</span>
          </div>
          <h1 className="text-xl sm:text-2xl md:text-3xl font-bold tracking-tight">
            Klaim Barang Temuan
          </h1>
          <p className="mt-1.5 sm:mt-2 text-xs sm:text-sm text-[#cbd5e1] leading-relaxed">
            Pantau proses verifikasi klaim kepemilikan Anda secara transparan. Setiap klaim diperiksa manual oleh petugas posko kampus sebelum serah terima fisik.
          </p>
        </div>

        <div className="relative z-10 flex flex-wrap gap-2">
          <button
            onClick={() => setCurrentTab('browse')}
            className="px-3.5 sm:px-4 py-2 sm:py-2.5 rounded-xl bg-[#f8f6f0] text-[#1e3a8a] hover:bg-white text-xs font-bold shadow-xs flex items-center gap-1.5 transition-colors active:scale-95"
          >
            <Search className="w-3.5 h-3.5 text-[#1e3a8a]" />
            <span>Cari Barang Temuan</span>
          </button>
        </div>
      </div>

      {/* 4-Step Claim Workflow Quick Guide */}
      <div className="bg-white rounded-xl sm:rounded-2xl border border-[#e2ddd1]/70 border-l-4 border-l-[#1e3a8a] p-3.5 sm:p-4 shadow-xs">
        <div className="flex items-center justify-between gap-2 mb-2.5 sm:mb-3">
          <h2 className="text-[11px] sm:text-xs font-bold text-[#1e3a8a] uppercase tracking-wider flex items-center gap-1.5">
            <Info className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#3b82f6]" />
            <span>Alur Pengajuan &amp; Pengambilan Barang:</span>
          </h2>
          <span className="text-[10px] sm:text-[11px] text-[#64748b]">Proses Resmi Kampus</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-2.5 text-xs">
          <div className="p-2.5 sm:p-3 rounded-xl bg-[#f8f6f0] border border-[#e2ddd1]/60 flex items-start gap-2">
            <div className="w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-[#1e3a8a] text-white text-[10px] sm:text-[11px] font-bold flex items-center justify-center flex-shrink-0">
              1
            </div>
            <div>
              <div className="font-bold text-xs text-[#0f172a]">Temukan Barang</div>
              <p className="text-[10px] sm:text-[11px] text-[#64748b] mt-0.5">
                Cari di menu <span className="font-semibold text-[#1e3a8a]">Cari Barang</span> lalu pilih barang yang sesuai.
              </p>
            </div>
          </div>

          <div className="p-2.5 sm:p-3 rounded-xl bg-[#f8f6f0] border border-[#e2ddd1]/60 flex items-start gap-2">
            <div className="w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-[#1e3a8a] text-white text-[10px] sm:text-[11px] font-bold flex items-center justify-center flex-shrink-0">
              2
            </div>
            <div>
              <div className="font-bold text-xs text-[#0f172a]">Ajukan Klaim</div>
              <p className="text-[10px] sm:text-[11px] text-[#64748b] mt-0.5">
                Klik tombol <span className="font-semibold text-[#1e3a8a]">Ajukan Klaim</span> di halaman Detail Barang dan jawab ciri khusus.
              </p>
            </div>
          </div>

          <div className="p-2.5 sm:p-3 rounded-xl bg-[#f8f6f0] border border-[#e2ddd1]/60 flex items-start gap-2">
            <div className="w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-[#1e3a8a] text-white text-[10px] sm:text-[11px] font-bold flex items-center justify-center flex-shrink-0">
              3
            </div>
            <div>
              <div className="font-bold text-xs text-[#0f172a]">Verifikasi Admin</div>
              <p className="text-[10px] sm:text-[11px] text-[#64748b] mt-0.5">
                Petugas memeriksa kesesuaian jawaban ciri khusus dengan catatan rahasia pelapor.
              </p>
            </div>
          </div>

          <div className="p-2.5 sm:p-3 rounded-xl bg-[#f8f6f0] border border-[#e2ddd1]/60 flex items-start gap-2">
            <div className="w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-[#1e3a8a] text-white text-[10px] sm:text-[11px] font-bold flex items-center justify-center flex-shrink-0">
              4
            </div>
            <div>
              <div className="font-bold text-xs text-[#0f172a]">Ambil di Posko</div>
              <p className="text-[10px] sm:text-[11px] text-[#64748b] mt-0.5">
                Datang ke <span className="font-semibold text-[#1e3a8a]">Gedung Rektorat Lt. 1</span> membawa KTM untuk serah terima fisik.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* NOT LOGGED IN STATE */}
      {!currentUser ? (
        <div className="bg-white rounded-3xl border border-[#e2ddd1] p-8 sm:p-12 text-center shadow-xs max-w-2xl mx-auto space-y-5">
          <div className="w-16 h-16 rounded-2xl bg-[#eff6ff] text-[#1e3a8a] flex items-center justify-center mx-auto shadow-xs">
            <Lock className="w-8 h-8 text-[#1e3a8a]" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-[#0f172a]">
              Masuk untuk Melihat Status Klaim Anda
            </h3>
            <p className="mt-2 text-xs sm:text-sm text-[#64748b] max-w-md mx-auto leading-relaxed">
              Klaim kepemilikan terhubung dengan akun civitas kampus untuk memastikan keaslian identitas pengambil barang.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <button
              onClick={() => {
                setAuthModalMode('login');
                setShowAuthModal(true);
              }}
              className="w-full sm:w-auto px-6 py-3 rounded-xl bg-[#1e3a8a] hover:bg-[#172554] text-white text-xs font-bold transition-colors shadow-xs"
            >
              Masuk dengan Akun Kampus
            </button>
          </div>
        </div>
      ) : (
        /* LOGGED IN USER CLAIMS DASHBOARD */
        <div className="space-y-6">
          {/* 4 Summary Stats Cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5 sm:gap-3.5">
            <div
              onClick={() => setStatusFilter('semua')}
              className={`bg-white p-3 sm:p-4 rounded-xl sm:rounded-2xl border shadow-xs cursor-pointer transition-all ${
                statusFilter === 'semua'
                  ? 'border-[#1e3a8a] ring-2 ring-[#1e3a8a]/20'
                  : 'border-[#e2ddd1] hover:border-[#bfdbfe]'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px] sm:text-xs font-bold text-[#64748b] uppercase">Total Klaim</span>
                <ShieldCheck className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#1e3a8a]" />
              </div>
              <div className="mt-1.5 text-xl sm:text-2xl md:text-3xl font-bold text-[#0f172a]">
                {userClaims.length}
              </div>
              <div className="text-[10px] sm:text-[11px] text-[#94a3b8] mt-0.5">Semua riwayat klaim</div>
            </div>

            <div
              onClick={() => setStatusFilter('Menunggu Verifikasi')}
              className={`bg-white p-3 sm:p-4 rounded-xl sm:rounded-2xl border shadow-xs cursor-pointer transition-all ${
                statusFilter === 'Menunggu Verifikasi'
                  ? 'border-[#d97706] ring-2 ring-[#d97706]/20'
                  : 'border-[#e2ddd1] hover:border-[#fde68a]'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px] sm:text-xs font-bold text-[#92400e] uppercase">Antrean Verifikasi</span>
                <Clock className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#d97706]" />
              </div>
              <div className="mt-1.5 text-xl sm:text-2xl md:text-3xl font-bold text-[#92400e]">
                {pendingCount}
              </div>
              <div className="text-[10px] sm:text-[11px] text-[#92400e]/80 mt-0.5">Menunggu respon admin</div>
            </div>

            <div
              onClick={() => setStatusFilter('Disetujui')}
              className={`bg-white p-3 sm:p-4 rounded-xl sm:rounded-2xl border shadow-xs cursor-pointer transition-all ${
                statusFilter === 'Disetujui'
                  ? 'border-[#2563eb] ring-2 ring-[#2563eb]/20'
                  : 'border-[#e2ddd1] hover:border-[#bfdbfe]'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px] sm:text-xs font-bold text-[#1d4ed8] uppercase">Siap Diambil</span>
                <CheckCircle2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#2563eb]" />
              </div>
              <div className="mt-1.5 text-xl sm:text-2xl md:text-3xl font-bold text-[#1d4ed8]">
                {approvedCount}
              </div>
              <div className="text-[10px] sm:text-[11px] text-[#1d4ed8]/80 mt-0.5">Silakan datang ke Posko</div>
            </div>

            <div
              onClick={() => setStatusFilter('Selesai')}
              className={`bg-white p-3 sm:p-4 rounded-xl sm:rounded-2xl border shadow-xs cursor-pointer transition-all ${
                statusFilter === 'Selesai'
                  ? 'border-[#1e3a8a] ring-2 ring-[#1e3a8a]/20'
                  : 'border-[#e2ddd1] hover:border-[#cbd5e1]'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px] sm:text-xs font-bold text-[#64748b] uppercase">Selesai / Tuntas</span>
                <Building2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#1e3a8a]" />
              </div>
              <div className="mt-1.5 text-xl sm:text-2xl md:text-3xl font-bold text-[#0f172a]">
                {completedCount}
              </div>
              <div className="text-[10px] sm:text-[11px] text-[#94a3b8] mt-0.5">Sudah diserahterimakan</div>
            </div>
          </div>

          {/* Filter & Search Bar */}
          <div className="bg-white p-4 rounded-2xl border border-[#e2ddd1] shadow-xs flex flex-col sm:flex-row items-center justify-between gap-3">
            {/* Status Tabs */}
            <div className="flex flex-wrap gap-1.5 w-full sm:w-auto">
              <button
                onClick={() => setStatusFilter('semua')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors ${
                  statusFilter === 'semua'
                    ? 'bg-[#1e3a8a] text-white shadow-xs'
                    : 'bg-[#f8f6f0] text-[#64748b] hover:text-[#0f172a]'
                }`}
              >
                Semua ({userClaims.length})
              </button>
              <button
                onClick={() => setStatusFilter('Menunggu Verifikasi')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors ${
                  statusFilter === 'Menunggu Verifikasi'
                    ? 'bg-[#d97706] text-white shadow-xs'
                    : 'bg-[#f8f6f0] text-[#64748b] hover:text-[#0f172a]'
                }`}
              >
                Menunggu Verifikasi ({pendingCount})
              </button>
              <button
                onClick={() => setStatusFilter('Disetujui')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors ${
                  statusFilter === 'Disetujui'
                    ? 'bg-[#2563eb] text-white shadow-xs'
                    : 'bg-[#f8f6f0] text-[#64748b] hover:text-[#0f172a]'
                }`}
              >
                Disetujui ({approvedCount})
              </button>
              <button
                onClick={() => setStatusFilter('Ditolak')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors ${
                  statusFilter === 'Ditolak'
                    ? 'bg-[#dc2626] text-white shadow-xs'
                    : 'bg-[#f8f6f0] text-[#64748b] hover:text-[#0f172a]'
                }`}
              >
                Ditolak ({rejectedCount})
              </button>
              <button
                onClick={() => setStatusFilter('Selesai')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors ${
                  statusFilter === 'Selesai'
                    ? 'bg-[#1e3a8a] text-white shadow-xs'
                    : 'bg-[#f8f6f0] text-[#64748b] hover:text-[#0f172a]'
                }`}
              >
                Selesai ({completedCount})
              </button>
            </div>

            {/* Search within claims */}
            <div className="relative w-full sm:w-64">
              <Search className="w-3.5 h-3.5 text-[#64748b] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari klaim Anda..."
                className="w-full pl-8 pr-3 py-1.5 bg-[#f8f6f0] border border-[#e2ddd1] rounded-xl text-xs text-[#0f172a] placeholder-[#94a3b8] focus:outline-none focus:ring-2 focus:ring-[#1e3a8a]"
              />
            </div>
          </div>

          {/* Claims Cards List */}
          {filteredClaims.length > 0 ? (
            <div className="space-y-4">
              {filteredClaims.map((claim) => {
                const isApproved =
                  claim.status === 'Disetujui' || claim.status === 'Menunggu Pengambilan';
                const isRejected = claim.status === 'Ditolak';
                const isCompleted = claim.status === 'Selesai';
                const isPending = claim.status === 'Menunggu Verifikasi';
                const isCancelled = claim.status === 'Dibatalkan';

                return (
                  <div
                    key={claim.id}
                    className="bg-white p-5 sm:p-6 rounded-2xl border border-[#e2ddd1] shadow-xs space-y-4 transition-all hover:border-[#1e3a8a]/60"
                  >
                    {/* Top Row: Item Summary + Status Badge */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#f1ede2] pb-4">
                      <div className="flex items-center gap-3.5">
                        <img
                          src={claim.report_foto || FALLBACK_ITEM_IMAGE}
                          alt={claim.report_nama_barang}
                          onError={handleImageError}
                          referrerPolicy="no-referrer"
                          className="w-16 h-16 rounded-xl object-cover bg-[#f5f2eb] border border-[#e2ddd1] flex-shrink-0"
                        />
                        <div>
                          <div className="text-[10px] font-bold text-[#64748b] uppercase tracking-wide">
                            Barang Temuan yang Diklaim
                          </div>
                          <h3 className="font-bold text-base text-[#0f172a] mt-0.5">
                            {claim.report_nama_barang}
                          </h3>
                          <div className="flex items-center gap-3 text-xs text-[#64748b] mt-1">
                            <span className="flex items-center gap-1">
                              <MapPin className="w-3.5 h-3.5 text-[#3b82f6]" />
                              {claim.report_lokasi}
                            </span>
                            <span className="flex items-center gap-1 text-[#94a3b8]">
                              <Calendar className="w-3.5 h-3.5 text-[#3b82f6]" />
                              Diajukan:{' '}
                              {claim.created_at
                                ? new Date(claim.created_at).toLocaleDateString('id-ID', {
                                    day: 'numeric',
                                    month: 'short',
                                    year: 'numeric',
                                  })
                                : '-'}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <StatusBadge status={claim.status} size="md" />
                      </div>
                    </div>

                    {/* Official Status Guidance Banner */}
                    {isPending && (
                      <div className="p-3.5 rounded-xl bg-[#fef9ee] border border-[#fae0b8] text-xs text-[#92400e] flex items-start gap-2.5">
                        <Clock className="w-4 h-4 text-[#d97706] flex-shrink-0 mt-0.5" />
                        <div>
                          <strong>Dalam Antrean Verifikasi:</strong> Petugas pengelola kampus sedang mencocokkan jawaban ciri khusus Anda dengan catatan rahasia pelapor. Harap pantau pembaruan status di sini.
                        </div>
                      </div>
                    )}

                    {isApproved && (
                      <div className="p-4 rounded-xl bg-[#eff6ff] border border-[#bfdbfe] text-xs text-[#1d4ed8] space-y-2">
                        <div className="flex items-start gap-2 font-bold">
                          <CheckCircle2 className="w-4 h-4 text-[#2563eb] flex-shrink-0 mt-0.5" />
                          <span>Klaim Disetujui! Barang Siap Diambil di Posko</span>
                        </div>
                        <p className="text-[11px] leading-relaxed text-[#1e40af]">
                          Jawaban ciri khusus Anda telah dinyatakan cocok oleh petugas. Silakan datang langsung ke:
                        </p>
                        <div className="p-2.5 rounded-lg bg-white/70 border border-[#bfdbfe] text-[11px] text-[#0f172a] space-y-0.5">
                          <div className="font-bold flex items-center gap-1 text-[#1e3a8a]">
                            <Building2 className="w-3.5 h-3.5" />
                            <span>Posko Lost &amp; Found Kampus: Gedung Rektorat Lantai 1 (Biro Kemahasiswaan)</span>
                          </div>
                          <div>Jam Layanan: Senin - Jumat, 08:00 - 16:00 WIB</div>
                          <div className="text-[#dc2626] font-semibold">
                            *Wajib membawa Kartu Tanda Mahasiswa (KTM) atau Kartu Identitas asli saat pengambilan fisik.
                          </div>
                        </div>
                      </div>
                    )}

                    {isRejected && (
                      <div className="p-3.5 rounded-xl bg-[#fef2f2] border border-[#fecaca] text-xs text-[#991b1b] flex items-start gap-2.5">
                        <AlertCircle className="w-4 h-4 text-[#dc2626] flex-shrink-0 mt-0.5" />
                        <div>
                          <strong>Klaim Ditolak: </strong>
                          <span>
                            {claim.alasan_penolakan ||
                              'Jawaban ciri khusus tidak cocok dengan catatan rahasia dari pelapor barang.'}
                          </span>
                          <div className="text-[11px] text-[#64748b] mt-1">
                            Jika ada bukti kepemilikan lain (nomor seri, faktur, dsb.), Anda dapat mengonfirmasi langsung ke Posko Rektorat Lt. 1.
                          </div>
                        </div>
                      </div>
                    )}

                    {isCompleted && (
                      <div className="p-3 rounded-xl bg-[#f8f6f0] border border-[#e2ddd1] text-xs text-[#64748b] flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-[#1e3a8a]" />
                        <span>
                          <strong>Proses Selesai:</strong> Barang telah resmi diserahterimakan di Posko kepada Anda dengan berita acara yang sah.
                        </span>
                      </div>
                    )}

                    {isCancelled && (
                      <div className="p-3 rounded-xl bg-[#f8fafc] border border-[#e2e8f0] text-xs text-[#475569] flex items-center gap-2">
                        <XCircle className="w-4 h-4 text-[#64748b]" />
                        <span>
                          <strong>Klaim Dibatalkan:</strong> Pengajuan klaim ini telah dibatalkan.
                        </span>
                      </div>
                    )}

                    {/* Verification Details Recorded */}
                    <div className="text-xs space-y-2 text-[#0f172a] bg-[#f8f6f0] p-3.5 rounded-xl border border-[#f1ede2]">
                      <div>
                        <strong className="text-[#1e3a8a]">Kronologi / Alasan Klaim Anda:</strong>
                        <p className="mt-0.5 text-[#64748b]">{claim.alasan}</p>
                      </div>
                      <div className="pt-2 border-t border-[#f1ede2]">
                        <strong className="text-[#1e3a8a]">Jawaban Ciri Khusus yang Anda Kirim:</strong>
                        <p className="mt-0.5 text-[#0f172a] font-medium bg-white p-2.5 rounded-lg border border-[#e2ddd1]">
                          "{claim.jawaban_verifikasi}"
                        </p>
                      </div>
                      {claim.bukti_kepemilikan && (
                        <div className="pt-2 border-t border-[#f1ede2]">
                          <strong className="text-[#1e3a8a]">Bukti Pendukung:</strong>
                          <p className="mt-0.5 text-[#64748b]">{claim.bukti_kepemilikan}</p>
                        </div>
                      )}
                    </div>

                    {/* Action Buttons */}
                    <div className="pt-2 flex flex-wrap items-center justify-between gap-2 text-xs border-t border-[#f1ede2]">
                      <div className="flex items-center gap-4">
                        <button
                          onClick={() => handleViewReportDetail(claim.report_id)}
                          className="text-[#1e3a8a] font-bold hover:underline flex items-center gap-1.5"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                          <span>Lihat Detail Laporan</span>
                        </button>

                        {isPending && (String(currentUser?.id) === String(claim.user_id) || currentUser?.role === 'admin') && (
                          <button
                            disabled={cancellingId === claim.id}
                            onClick={async () => {
                              const confirmCancel = window.confirm(
                                `Batalkan pengajuan klaim untuk "${claim.report_nama_barang}"? Status barang akan kembali aktif agar mahasiswa lain dapat mengklaim.`
                              );
                              if (confirmCancel) {
                                setCancellingId(claim.id);
                                try {
                                  const res = await cancelClaim(claim.id);
                                  alert(res.message);
                                } finally {
                                  setCancellingId(null);
                                }
                              }
                            }}
                            className="text-red-600 hover:text-red-700 disabled:opacity-50 font-bold hover:underline flex items-center gap-1 transition-colors"
                          >
                            <XCircle className="w-3.5 h-3.5 text-red-500" />
                            <span>{cancellingId === claim.id ? 'Membatalkan...' : 'Batalkan Klaim Ini'}</span>
                          </button>
                        )}
                      </div>

                      <span className="text-[11px] text-[#94a3b8]">
                        ID Klaim: #{claim.id}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            /* EMPTY CLAIMS STATE */
            <div className="bg-white p-8 sm:p-12 rounded-2xl border border-[#e2ddd1] text-center shadow-xs space-y-3">
              <div className="w-12 h-12 rounded-xl bg-[#f8f6f0] text-[#94a3b8] flex items-center justify-center mx-auto">
                <ShieldCheck className="w-6 h-6 text-[#94a3b8]" />
              </div>
              <h3 className="font-bold text-sm sm:text-base text-[#0f172a]">
                {statusFilter === 'semua'
                  ? 'Belum Ada Pengajuan Klaim'
                  : `Tidak Ada Klaim Berstatus "${statusFilter}"`}
              </h3>
              <p className="text-xs text-[#64748b] max-w-sm mx-auto">
                Jika Anda melihat barang milik Anda di daftar barang temuan, buka halaman detail barang tersebut lalu klik "Ajukan Klaim".
              </p>
              <button
                onClick={() => setCurrentTab('browse')}
                className="mt-3 px-5 py-2.5 rounded-xl bg-[#1e3a8a] hover:bg-[#172554] text-white text-xs font-bold transition-colors shadow-xs"
              >
                Cari Barang Temuan Sekarang
              </button>
            </div>
          )}

          {/* Posko Service Information Footer Box */}
          <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-b from-[#f5f3ec] to-[#f8f6f0] border border-[#e2ddd1] text-xs text-[#64748b] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#14294e] text-[#f8f6f0] flex items-center justify-center flex-shrink-0">
                <Building2 className="w-5 h-5 text-[#93c5fd]" />
              </div>
              <div>
                <div className="font-bold text-[#0f172a] text-sm">Posko Lost &amp; Found Kampus</div>
                <div>Gedung Rektorat Lt. 1 (Biro Kemahasiswaan &amp; Sarpras)</div>
                <div className="text-[11px] text-[#94a3b8] mt-0.5">Senin - Jumat: 08.00 - 16.00 WIB</div>
              </div>
            </div>
            <div className="text-[11px] text-[#0f172a] bg-white px-3.5 py-2 rounded-xl border border-[#e2ddd1] flex items-center gap-2">
              <Lock className="w-3.5 h-3.5 text-[#d97706]" />
              <span>Verifikasi Berita Acara &amp; Ciri Rahasia Terjamin Aman</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
