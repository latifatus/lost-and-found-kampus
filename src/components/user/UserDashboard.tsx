import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { StatusBadge } from '../common/StatusBadge';
import { Report, Claim } from '../../types';
import { FALLBACK_ITEM_IMAGE, handleImageError } from '../../utils/imageFallback';
import {
  FileText,
  ShieldCheck,
  Bell,
  Clock,
  MapPin,
  Trash2,
  ExternalLink,
  AlertCircle,
  PlusCircle,
  CheckCircle2,
  Calendar,
  Building2,
} from 'lucide-react';

interface UserDashboardProps {
  onSelectReport: (report: Report) => void;
  onOpenReportModal: (type?: 'hilang' | 'ditemukan') => void;
  onOpenNotifications: () => void;
  initialTab?: 'laporan-hilang' | 'laporan-ditemukan' | 'klaim-saya';
}

export const UserDashboard: React.FC<UserDashboardProps> = ({
  onSelectReport,
  onOpenReportModal,
  onOpenNotifications,
  initialTab = 'laporan-hilang',
}) => {
  const {
    currentUser,
    reports,
    claims,
    deleteReport,
    completeLostReport,
    unreadNotificationCount,
    setCurrentTab,
  } = useApp();

  const [activeTab, setActiveTab] = useState<'laporan-hilang' | 'laporan-ditemukan' | 'klaim-saya'>(initialTab);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [completingId, setCompletingId] = useState<string | null>(null);

  React.useEffect(() => {
    if (initialTab) {
      setActiveTab(initialTab);
    }
  }, [initialTab]);

  if (!currentUser) return null;

  // Filter user's data
  const myReports = reports.filter((r) => String(r.user_id) === String(currentUser.id));
  const myLostReports = myReports.filter((r) => r.tipe_laporan === 'hilang');
  const myFoundReports = myReports.filter((r) => r.tipe_laporan === 'ditemukan');
  const myActiveReports = myReports.filter((r) =>
    ['Aktif', 'Menunggu Penyerahan', 'Menunggu Verifikasi', 'Dalam Proses Klaim', 'Menunggu Pengambilan'].includes(r.status)
  );
  const myClaims = claims.filter((c) => String(c.user_id) === String(currentUser.id));

  const handleDelete = async (reportId: string, namaBarang: string) => {
    if (confirm(`Apakah Anda yakin ingin menghapus laporan "${namaBarang}"?`)) {
      setDeletingId(reportId);
      try {
        const res = await deleteReport(reportId);
        if (!res.success) {
          alert(res.message);
        }
      } finally {
        setDeletingId(null);
      }
    }
  };

  const handleCompleteLost = async (reportId: string, namaBarang: string) => {
    if (confirm(`Tandai barang hilang "${namaBarang}" sudah ditemukan/selesai? Laporan ini akan diarsipkan.`)) {
      setCompletingId(reportId);
      try {
        const res = await completeLostReport(reportId);
        if (!res.success) {
          alert(res.message);
        }
      } finally {
        setCompletingId(null);
      }
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 sm:py-6 space-y-5 sm:space-y-6 pb-16 sm:pb-20">
      {/* Welcome Banner */}
      <div className="bg-[#14294e] rounded-2xl sm:rounded-3xl p-4 sm:p-6 md:p-8 text-white shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4 sm:gap-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 -mt-8 -mr-8 w-44 h-44 rounded-full bg-[#1e3a8a] opacity-50 blur-xl pointer-events-none" />
        <div className="relative z-10">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 text-[11px] sm:text-xs text-[#cbd5e1] mb-2 sm:mb-3">
            <span>Mahasiswa / Civitas Kampus</span>
          </div>
          <h1 className="text-xl sm:text-2xl md:text-3xl font-bold tracking-tight">
            Halo, {currentUser.nama} 👋
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-[#cbd5e1] max-w-lg leading-relaxed">
            Selamat datang kembali di Lost &amp; Found Kampus. Pantau status barang yang Anda laporkan dan kelola pengajuan klaim Anda di sini.
          </p>
        </div>

        <div className="flex flex-wrap gap-2 relative z-10">
          <button
            onClick={() => onOpenReportModal('hilang')}
            className="px-3.5 sm:px-4 py-2 sm:py-2.5 rounded-xl bg-[#dc2626] hover:bg-[#b91c1c] text-white text-xs font-bold shadow-xs flex items-center gap-1.5 transition-colors"
          >
            <PlusCircle className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            <span>Lapor Hilang</span>
          </button>
          <button
            onClick={() => onOpenReportModal('ditemukan')}
            className="px-3.5 sm:px-4 py-2 sm:py-2.5 rounded-xl bg-[#f8f6f0] text-[#14294e] hover:bg-white text-xs font-bold shadow-xs flex items-center gap-1.5 transition-colors"
          >
            <PlusCircle className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#14294e]" />
            <span>Lapor Ditemukan</span>
          </button>
        </div>
      </div>

      {/* 4 Statistics Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5 sm:gap-3.5">
        <div className="bg-white p-3 sm:p-4 rounded-xl sm:rounded-2xl border border-[#e2ddd1] shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-[10px] sm:text-xs font-bold text-[#64748b] uppercase">Total Laporan Saya</span>
            <FileText className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#1e3a8a]" />
          </div>
          <div className="mt-1.5 text-xl sm:text-2xl md:text-3xl font-bold text-[#0f172a]">{myReports.length}</div>
          <div className="text-[10px] sm:text-[11px] text-[#94a3b8] mt-0.5">Semua laporan terdaftar</div>
        </div>

        <div className="bg-white p-3 sm:p-4 rounded-xl sm:rounded-2xl border border-[#bfdbfe] shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-[10px] sm:text-xs font-bold text-[#1d4ed8] uppercase">Laporan Aktif</span>
            <CheckCircle2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#1d4ed8]" />
          </div>
          <div className="mt-1.5 text-xl sm:text-2xl md:text-3xl font-bold text-[#1d4ed8]">{myActiveReports.length}</div>
          <div className="text-[10px] sm:text-[11px] text-[#1d4ed8]/80 mt-0.5">Dalam proses penanganan</div>
        </div>

        <div className="bg-white p-3 sm:p-4 rounded-xl sm:rounded-2xl border border-[#e2ddd1] shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-[10px] sm:text-xs font-bold text-[#1e3a8a] uppercase">Klaim Saya</span>
            <ShieldCheck className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#1e3a8a]" />
          </div>
          <div className="mt-1.5 text-xl sm:text-2xl md:text-3xl font-bold text-[#0f172a]">{myClaims.length}</div>
          <div className="text-[10px] sm:text-[11px] text-[#94a3b8] mt-0.5">Pengajuan kepemilikan</div>
        </div>

        <div
          onClick={onOpenNotifications}
          className="bg-white p-3 sm:p-4 rounded-xl sm:rounded-2xl border border-[#fecaca] shadow-xs cursor-pointer hover:border-[#dc2626] transition-colors"
        >
          <div className="flex items-center justify-between">
            <span className="text-[10px] sm:text-xs font-bold text-[#dc2626] uppercase">Notifikasi</span>
            <Bell className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#dc2626]" />
          </div>
          <div className="mt-1.5 text-xl sm:text-2xl md:text-3xl font-bold text-[#dc2626]">{unreadNotificationCount}</div>
          <div className="text-[10px] sm:text-[11px] text-[#dc2626]/80 mt-0.5">Pemberitahuan belum dibaca</div>
        </div>
      </div>

      {/* Navigation Sub-Tabs */}
      <div className="border-b border-[#e2ddd1] flex gap-2 sm:gap-4 overflow-x-auto pb-1">
        <button
          onClick={() => setActiveTab('laporan-hilang')}
          className={`pb-3 text-xs sm:text-sm font-bold whitespace-nowrap border-b-2 transition-all flex items-center gap-1.5 ${
            activeTab === 'laporan-hilang'
              ? 'border-[#1e3a8a] text-[#1e3a8a]'
              : 'border-transparent text-[#64748b] hover:text-[#0f172a]'
          }`}
        >
          <span>Barang Hilang Saya</span>
          <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-[#f1ede2] text-[#0f172a]">
            {myLostReports.length}
          </span>
        </button>

        <button
          onClick={() => setActiveTab('laporan-ditemukan')}
          className={`pb-3 text-xs sm:text-sm font-bold whitespace-nowrap border-b-2 transition-all flex items-center gap-1.5 ${
            activeTab === 'laporan-ditemukan'
              ? 'border-[#1e3a8a] text-[#1e3a8a]'
              : 'border-transparent text-[#64748b] hover:text-[#0f172a]'
          }`}
        >
          <span>Barang Ditemukan Saya</span>
          <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-[#f1ede2] text-[#0f172a]">
            {myFoundReports.length}
          </span>
        </button>

        <button
          onClick={() => setActiveTab('klaim-saya')}
          className={`pb-3 text-xs sm:text-sm font-bold whitespace-nowrap border-b-2 transition-all flex items-center gap-1.5 ${
            activeTab === 'klaim-saya'
              ? 'border-[#1e3a8a] text-[#1e3a8a]'
              : 'border-transparent text-[#64748b] hover:text-[#0f172a]'
          }`}
        >
          <span>Klaim Saya</span>
          <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-[#f1ede2] text-[#0f172a]">
            {myClaims.length}
          </span>
        </button>
      </div>

      {/* Sub-Tab Content: 1. Barang Hilang Saya */}
      {activeTab === 'laporan-hilang' && (
        <div className="space-y-4">
          {myLostReports.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {myLostReports.map((report) => (
                <div
                  key={report.id}
                  className="bg-white p-4 sm:p-5 rounded-2xl border border-[#e2ddd1] shadow-xs flex flex-col justify-between"
                >
                  <div className="flex gap-3.5">
                    <img
                      src={report.foto || FALLBACK_ITEM_IMAGE}
                      alt={report.nama_barang}
                      onError={handleImageError}
                      referrerPolicy="no-referrer"
                      className="w-20 h-20 rounded-xl object-cover flex-shrink-0 bg-[#f8f6f0] border border-[#e2ddd1]"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-1 mb-1">
                        <span className="text-[10px] font-bold text-[#dc2626] uppercase">
                          {report.kategori}
                        </span>
                        <StatusBadge status={report.status} size="sm" />
                      </div>
                      <h3 className="font-bold text-sm text-[#0f172a] truncate">
                        {report.nama_barang}
                      </h3>
                      <div className="flex items-center gap-1.5 text-xs text-[#64748b] mt-1 truncate">
                        <MapPin className="w-3.5 h-3.5 text-[#1e3a8a] flex-shrink-0" />
                        <span className="truncate">{report.lokasi}</span>
                      </div>
                      <div className="flex items-center gap-1.5 text-[11px] text-[#94a3b8] mt-0.5">
                        <Calendar className="w-3 h-3" />
                        <span>{report.tanggal} • {report.waktu}</span>
                      </div>
                    </div>
                  </div>

                  {report.status === 'Ditolak' && (
                    <div className="mt-3 p-2.5 rounded-xl bg-[#fef2f2] border border-[#fecaca] text-[11px] text-[#dc2626] flex items-start gap-1.5">
                      <AlertCircle className="w-3.5 h-3.5 text-[#dc2626] flex-shrink-0 mt-0.5" />
                      <span>
                        <strong>Laporan Ditolak:</strong> {report.alasan_penolakan || 'Data laporan belum memenuhi kriteria.'}
                      </span>
                    </div>
                  )}

                  <div className="mt-4 pt-3 border-t border-[#f1ede2] flex items-center justify-between gap-2 text-xs">
                    <button
                      onClick={() => onSelectReport(report)}
                      className="text-[#1e3a8a] font-bold hover:underline flex items-center gap-1"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>Lihat Detail Laporan</span>
                    </button>

                    <div className="flex items-center gap-2">
                      {report.status === 'Aktif' && (
                        <button
                          disabled={completingId === report.id}
                          onClick={() => handleCompleteLost(report.id, report.nama_barang)}
                          className="px-2.5 py-1 rounded-lg bg-[#eff6ff] hover:bg-[#dbeafe] text-[#1d4ed8] font-bold border border-[#bfdbfe] disabled:opacity-50 flex items-center gap-1 transition-colors"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>{completingId === report.id ? 'Menyimpan...' : 'Tandai Sudah Ditemukan'}</span>
                        </button>
                      )}

                      {/* Delete allowed if still not in active claim/handover/finished */}
                      {!['Dalam Proses Klaim', 'Menunggu Pengambilan', 'Selesai'].includes(report.status) && (
                        <button
                          disabled={deletingId === report.id}
                          onClick={() => handleDelete(report.id, report.nama_barang)}
                          className="text-[#dc2626] hover:text-[#b91c1c] disabled:opacity-50 p-1.5 rounded-lg hover:bg-[#fef2f2] transition-colors"
                          title="Hapus Laporan"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-white p-8 rounded-2xl border border-[#e2ddd1] text-center">
              <p className="text-xs text-[#64748b]">Belum ada laporan kehilangan yang Anda buat.</p>
              <button
                onClick={() => onOpenReportModal('hilang')}
                className="mt-3 px-4 py-2 rounded-xl bg-[#dc2626] hover:bg-[#b91c1c] text-white text-xs font-bold transition-colors shadow-xs"
              >
                + Lapor Kehilangan Barang
              </button>
            </div>
          )}
        </div>
      )}

      {/* Sub-Tab Content: 2. Barang Ditemukan Saya */}
      {activeTab === 'laporan-ditemukan' && (
        <div className="space-y-4">
          {myFoundReports.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {myFoundReports.map((report) => (
                <div
                  key={report.id}
                  className="bg-white p-4 sm:p-5 rounded-2xl border border-[#e2ddd1] shadow-xs flex flex-col justify-between"
                >
                  <div>
                    <div className="flex gap-3.5">
                      <img
                        src={report.foto || FALLBACK_ITEM_IMAGE}
                        alt={report.nama_barang}
                        onError={handleImageError}
                        referrerPolicy="no-referrer"
                        className="w-20 h-20 rounded-xl object-cover flex-shrink-0 bg-[#f8f6f0] border border-[#e2ddd1]"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-1 mb-1">
                          <span className="text-[10px] font-bold text-[#1d4ed8] uppercase">
                            {report.kategori}
                          </span>
                          <StatusBadge status={report.status} size="sm" />
                        </div>
                        <h3 className="font-bold text-sm text-[#0f172a] truncate">
                          {report.nama_barang}
                        </h3>
                        <div className="flex items-center gap-1.5 text-xs text-[#64748b] mt-1 truncate">
                          <MapPin className="w-3.5 h-3.5 text-[#1e3a8a] flex-shrink-0" />
                          <span className="truncate">{report.lokasi}</span>
                        </div>
                        <div className="flex items-center gap-1.5 text-[11px] text-[#94a3b8] mt-0.5">
                          <Calendar className="w-3 h-3" />
                          <span>{report.tanggal}</span>
                        </div>
                      </div>
                    </div>

                    {/* Notice for Physical Item Delivery */}
                    {report.status === 'Menunggu Penyerahan' && (
                      <div className="mt-3 p-2.5 rounded-xl bg-[#eff6ff] border border-[#bfdbfe] text-[11px] text-[#1d4ed8] flex items-start gap-1.5">
                        <Building2 className="w-3.5 h-3.5 text-[#2563eb] flex-shrink-0 mt-0.5" />
                        <span>
                          Harap serahkan barang fisik ke <strong>Posko Gedung Rektorat Lt. 1</strong> agar dapat diverifikasi admin.
                        </span>
                      </div>
                    )}

                    {report.status === 'Ditolak' && (
                      <div className="mt-3 p-2.5 rounded-xl bg-[#fef2f2] border border-[#fecaca] text-[11px] text-[#dc2626] flex items-start gap-1.5">
                        <AlertCircle className="w-3.5 h-3.5 text-[#dc2626] flex-shrink-0 mt-0.5" />
                        <span>
                          <strong>Laporan Ditolak:</strong> {report.alasan_penolakan || 'Data laporan belum memenuhi kriteria.'}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="mt-4 pt-3 border-t border-[#f1ede2] flex items-center justify-between text-xs">
                    <button
                      onClick={() => onSelectReport(report)}
                      className="text-[#1e3a8a] font-bold hover:underline flex items-center gap-1"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>Lihat Detail Laporan</span>
                    </button>

                    {(report.status === 'Menunggu Penyerahan' || report.status === 'Ditolak') && !report.barang_fisik_diterima && (
                      <button
                        disabled={deletingId === report.id}
                        onClick={() => handleDelete(report.id, report.nama_barang)}
                        className="text-[#dc2626] hover:text-[#b91c1c] disabled:opacity-50 p-1.5 rounded-lg hover:bg-[#fef2f2] transition-colors"
                        title="Hapus Laporan"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-white p-8 rounded-2xl border border-[#e2ddd1] text-center">
              <p className="text-xs text-[#64748b]">Belum ada laporan barang ditemukan yang Anda buat.</p>
              <button
                onClick={() => onOpenReportModal('ditemukan')}
                className="mt-3 px-4 py-2 rounded-xl bg-[#1e3a8a] hover:bg-[#172554] text-white text-xs font-bold transition-colors shadow-xs"
              >
                + Lapor Temuan Barang
              </button>
            </div>
          )}
        </div>
      )}

      {/* Sub-Tab Content: 3. Klaim Saya */}
      {activeTab === 'klaim-saya' && (
        <div className="space-y-4">
          {myClaims.length > 0 ? (
            <div className="space-y-3">
              {myClaims.map((claim) => {
                const targetReport = reports.find((r) => r.id === claim.report_id);
                return (
                  <div
                    key={claim.id}
                    className="bg-white p-4 sm:p-5 rounded-2xl border border-[#e2ddd1] shadow-xs space-y-3"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#f1ede2] pb-3">
                      <div className="flex items-center gap-3">
                        <img
                          src={claim.report_foto || FALLBACK_ITEM_IMAGE}
                          alt={claim.report_nama_barang}
                          onError={handleImageError}
                          referrerPolicy="no-referrer"
                          className="w-14 h-14 rounded-xl object-cover bg-[#f8f6f0] border border-[#e2ddd1]"
                        />
                        <div>
                          <div className="text-[10px] text-[#64748b] uppercase font-bold">
                            Barang yang Diklaim
                          </div>
                          <h4 className="font-bold text-sm text-[#0f172a]">
                            {claim.report_nama_barang}
                          </h4>
                          <span className="text-xs text-[#64748b]">{claim.report_lokasi}</span>
                        </div>
                      </div>

                      <div className="self-start sm:self-auto">
                        <StatusBadge status={claim.status} size="md" />
                      </div>
                    </div>

                    {/* Verification Details */}
                    <div className="text-xs space-y-1.5 text-[#0f172a]">
                      <div>
                        <strong className="text-[#1e3a8a]">Alasan Klaim: </strong>
                        <span>{claim.alasan}</span>
                      </div>
                      <div className="bg-[#f8f6f0] p-2.5 rounded-xl border border-[#f1ede2]">
                        <strong className="text-[#1e3a8a] block mb-0.5">
                          Jawaban Verifikasi Ciri Khusus Anda:
                        </strong>
                        <span className="text-[#0f172a]">{claim.jawaban_verifikasi}</span>
                      </div>
                      {claim.bukti_kepemilikan && (
                        <div className="text-[11px] text-[#64748b]">
                          <strong className="text-[#1e3a8a]">Bukti pendukung: </strong>
                          {claim.bukti_kepemilikan}
                        </div>
                      )}
                    </div>

                    {/* Status Guidelines for Claimant */}
                    {claim.status === 'Disetujui' || claim.status === 'Menunggu Pengambilan' ? (
                      <div className="p-3 rounded-xl bg-[#eff6ff] border border-[#bfdbfe] text-xs text-[#1d4ed8] flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-[#1d4ed8] flex-shrink-0 mt-0.5" />
                        <div>
                          <strong>Klaim Disetujui!</strong> Silakan segera datang ke{' '}
                          <strong>Posko Lost &amp; Found Kampus (Gedung Rektorat Lt. 1)</strong>{' '}
                          membawa KTM atau kartu identitas resmi untuk proses verifikasi pengambilan barang.
                        </div>
                      </div>
                    ) : claim.status === 'Ditolak' ? (
                      <div className="p-3 rounded-xl bg-[#fef2f2] border border-[#fecaca] text-xs text-[#dc2626] flex items-start gap-2">
                        <AlertCircle className="w-4 h-4 text-[#dc2626] flex-shrink-0 mt-0.5" />
                        <div>
                          <strong>Klaim Ditolak:</strong> {claim.alasan_penolakan || 'Jawaban ciri khusus tidak cocok dengan catatan pelapor.'}
                        </div>
                      </div>
                    ) : claim.status === 'Selesai' ? (
                      <div className="p-3 rounded-xl bg-[#f8f6f0] border border-[#e2ddd1] text-xs text-[#64748b]">
                        ✓ Barang telah resmi diserahterimakan di Posko. Proses selesai.
                      </div>
                    ) : claim.status === 'Dibatalkan' ? (
                      <div className="p-3 rounded-xl bg-[#f8fafc] border border-[#e2e8f0] text-xs text-[#475569]">
                        Pengajuan klaim ini telah dibatalkan.
                      </div>
                    ) : (
                      <div className="p-3 rounded-xl bg-[#fffbeb] border border-[#fde68a] text-xs text-[#d97706]">
                        ⏳ Klaim Anda sedang dalam antrean verifikasi manual oleh petugas pengelola kampus.
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="bg-white p-8 rounded-2xl border border-[#e2ddd1] text-center">
              <p className="text-xs text-[#64748b]">Anda belum pernah mengajukan klaim kepemilikan barang.</p>
              <button
                onClick={() => setCurrentTab('browse')}
                className="mt-3 px-4 py-2 rounded-xl bg-[#1e3a8a] hover:bg-[#172554] text-white text-xs font-bold transition-colors shadow-xs"
              >
                Cari Barang Temuan Sekarang
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
