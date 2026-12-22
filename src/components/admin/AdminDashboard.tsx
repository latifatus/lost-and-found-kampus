import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { StatusBadge } from '../common/StatusBadge';
import { Report, Claim, ReturnRecord } from '../../types';
import { FALLBACK_ITEM_IMAGE, handleImageError } from '../../utils/imageFallback';
import {
  ShieldCheck,
  Building2,
  CheckCircle2,
  XCircle,
  Clock,
  MapPin,
  Calendar,
  Lock,
  Eye,
  AlertTriangle,
  PackageCheck,
  FileText,
  UserCheck,
  Search,
  Filter,
  ArrowRight,
  ClipboardList,
  History,
  RefreshCw,
} from 'lucide-react';

interface AdminDashboardProps {
  onSelectReport: (report: Report) => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ onSelectReport }) => {
  const {
    reports,
    claims,
    returns,
    refreshData,
    adminReceivePhysicalItem,
    adminVerifyReport,
    adminProcessClaim,
    adminCompleteHandover,
  } = useApp();

  const [activeTab, setActiveTab] = useState<
    'verifikasi-laporan' | 'penyerahan-fisik' | 'verifikasi-klaim' | 'pengambilan' | 'semua-barang' | 'riwayat-pengembalian'
  >('verifikasi-laporan');
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Modal / Form state for actions
  const [rejectModalData, setRejectModalData] = useState<{
    type: 'report' | 'claim';
    id: string;
    targetName: string;
  } | null>(null);
  const [rejectReason, setRejectReason] = useState('');

  // Handover state
  const [handoverModalData, setHandoverModalData] = useState<{
    report: Report;
    claim: Claim;
  } | null>(null);
  const [ownerName, setOwnerName] = useState('');
  const [ownerIdCard, setOwnerIdCard] = useState('');
  const [handoverNotes, setHandoverNotes] = useState('');

  // Statistics calculation
  const totalReports = reports.length;
  const lostCount = reports.filter((r) => r.tipe_laporan === 'hilang').length;
  const foundCount = reports.filter((r) => r.tipe_laporan === 'ditemukan').length;
  const pendingVerificationCount = reports.filter((r) => r.status === 'Menunggu Verifikasi').length;
  const pendingPhysicalHandoverCount = reports.filter((r) => r.status === 'Menunggu Penyerahan').length;
  const incomingClaimsCount = claims.filter((c) => c.status === 'Menunggu Verifikasi').length;
  const pendingPickupCount = claims.filter((c) => c.status === 'Menunggu Pengambilan' || c.status === 'Disetujui').length;
  const completedCount = reports.filter((r) => r.status === 'Selesai').length;

  // Filtered lists
  const pendingVerificationReports = reports.filter((r) => r.status === 'Menunggu Verifikasi');
  const pendingPhysicalReports = reports.filter((r) => r.status === 'Menunggu Penyerahan');
  const pendingClaims = claims.filter((c) => c.status === 'Menunggu Verifikasi');
  const approvedClaimsForPickup = claims.filter(
    (c) => c.status === 'Menunggu Pengambilan' || c.status === 'Disetujui'
  );

  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      await refreshData();
    } finally {
      setIsRefreshing(false);
    }
  };

  const handleOpenHandover = (claim: Claim) => {
    const report = reports.find((r) => String(r.id) === String(claim.report_id));
    if (!report) {
      alert('Data laporan terkait tidak ditemukan. Coba segarkan data.');
      return;
    }
    setHandoverModalData({ report, claim });
    setOwnerName(claim.user_nama);
    setOwnerIdCard(claim.user_nim || 'KTM/KTP Mahasiswa');
    setHandoverNotes('KTM telah diperiksa dan sesuai dengan data mahasiswa.');
  };

  const handleReceivePhysical = async (reportId: string) => {
    setBusyKey(`physical-${reportId}`);
    try {
      const res = await adminReceivePhysicalItem(reportId);
      if (!res.success) alert(res.message);
    } finally {
      setBusyKey(null);
    }
  };

  const handleVerifyReport = async (reportId: string, approved: boolean) => {
    setBusyKey(`verify-${reportId}`);
    try {
      const res = await adminVerifyReport(reportId, approved);
      if (!res.success) alert(res.message);
    } finally {
      setBusyKey(null);
    }
  };

  const handleProcessClaim = async (claimId: string, approved: boolean) => {
    setBusyKey(`claim-${claimId}`);
    try {
      const res = await adminProcessClaim(claimId, approved);
      if (!res.success) alert(res.message);
    } finally {
      setBusyKey(null);
    }
  };

  const submitHandover = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!handoverModalData || !ownerName.trim() || !ownerIdCard.trim()) return;

    setBusyKey(`handover-${handoverModalData.claim.id}`);
    try {
      const res = await adminCompleteHandover({
        report_id: handoverModalData.report.id,
        claim_id: handoverModalData.claim.id,
        nama_pemilik: ownerName,
        nomor_identitas: ownerIdCard,
        catatan: handoverNotes,
      });

      if (res.success) {
        setHandoverModalData(null);
      } else {
        alert(res.message);
      }
    } finally {
      setBusyKey(null);
    }
  };

  const submitRejection = async () => {
    if (!rejectModalData || !rejectReason.trim()) return;

    setBusyKey(`reject-${rejectModalData.id}`);
    try {
      const res =
        rejectModalData.type === 'report'
          ? await adminVerifyReport(rejectModalData.id, false, rejectReason)
          : await adminProcessClaim(rejectModalData.id, false, rejectReason);

      if (res.success) {
        setRejectModalData(null);
        setRejectReason('');
      } else {
        alert(res.message);
      }
    } finally {
      setBusyKey(null);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-8 pb-24">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#e2ddd1] pb-5">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#14294e] text-[#93c5fd] text-xs font-semibold mb-2 shadow-xs border border-[#1e3a8a]">
            <ShieldCheck className="w-3.5 h-3.5 text-[#93c5fd]" />
            <span className="text-white">Panel Administrator &amp; Posko Lost &amp; Found Kampus</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#0f172a]">
            Dashboard Pengelola Kampus
          </h1>
          <p className="text-xs sm:text-sm text-[#64748b] mt-0.5">
            Kelola verifikasi laporan, penerimaan barang fisik di posko, pemeriksaan klaim kepemilikan, dan pencatatan serah terima.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleRefresh}
            disabled={isRefreshing}
            className="px-3.5 py-2.5 rounded-xl bg-white hover:bg-[#f8f6f0] border border-[#e2ddd1] text-xs font-bold text-[#1e3a8a] shadow-xs flex items-center gap-1.5 transition-colors disabled:opacity-60"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
            <span>{isRefreshing ? 'Menyegarkan...' : 'Segarkan Data'}</span>
          </button>

          <div className="bg-white p-3 rounded-2xl border border-[#e2ddd1] text-xs text-[#0f172a] shadow-xs flex items-center gap-3">
            <Building2 className="w-6 h-6 text-[#1e3a8a] flex-shrink-0" />
            <div>
              <div className="font-bold text-[#0f172a]">Posko Layanan Aktif:</div>
              <div className="text-[#64748b]">Gedung Rektorat Lt. 1 (Biro Kemahasiswaan)</div>
            </div>
          </div>
        </div>
      </div>

      {/* 8 Metric Statistics Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2.5 sm:gap-3">
        <div className="bg-white p-3 rounded-xl border border-[#e2ddd1] shadow-xs">
          <div className="text-[10px] text-[#64748b] font-bold uppercase truncate">Total Laporan</div>
          <div className="text-xl font-bold text-[#0f172a] mt-1">{totalReports}</div>
        </div>

        <div className="bg-[#fef2f2] p-3 rounded-xl border border-[#fecaca] shadow-xs">
          <div className="text-[10px] text-[#dc2626] font-bold uppercase truncate">Barang Hilang</div>
          <div className="text-xl font-bold text-[#dc2626] mt-1">{lostCount}</div>
        </div>

        <div className="bg-[#eff6ff] p-3 rounded-xl border border-[#bfdbfe] shadow-xs">
          <div className="text-[10px] text-[#1d4ed8] font-bold uppercase truncate">Ditemukan</div>
          <div className="text-xl font-bold text-[#1d4ed8] mt-1">{foundCount}</div>
        </div>

        <div className="bg-[#fffbeb] p-3 rounded-xl border border-[#fde68a] shadow-xs">
          <div className="text-[10px] text-[#b45309] font-bold uppercase truncate">Serah Fisik</div>
          <div className="text-xl font-bold text-[#b45309] mt-1">{pendingPhysicalHandoverCount}</div>
        </div>

        <div className="bg-white p-3 rounded-xl border border-[#e2ddd1] shadow-xs">
          <div className="text-[10px] text-[#1e3a8a] font-bold uppercase truncate">Verif Laporan</div>
          <div className="text-xl font-bold text-[#1e3a8a] mt-1">{pendingVerificationCount}</div>
        </div>

        <div className="bg-[#eff6ff] p-3 rounded-xl border border-[#bfdbfe] shadow-xs">
          <div className="text-[10px] text-[#1d4ed8] font-bold uppercase truncate">Klaim Masuk</div>
          <div className="text-xl font-bold text-[#1d4ed8] mt-1">{incomingClaimsCount}</div>
        </div>

        <div className="bg-[#fffbeb] p-3 rounded-xl border border-[#fde68a] shadow-xs">
          <div className="text-[10px] text-[#b45309] font-bold uppercase truncate">Pengambilan</div>
          <div className="text-xl font-bold text-[#b45309] mt-1">{pendingPickupCount}</div>
        </div>

        <div className="bg-white p-3 rounded-xl border border-[#e2ddd1] shadow-xs">
          <div className="text-[10px] text-[#64748b] font-bold uppercase truncate">Selesai</div>
          <div className="text-xl font-bold text-[#0f172a] mt-1">{completedCount}</div>
        </div>
      </div>

      {/* Main Admin Tabs */}
      <div className="flex bg-[#ebe6db] p-1.5 rounded-2xl border border-[#e2ddd1] overflow-x-auto gap-1">
        <button
          id="admin-tab-verifikasi"
          onClick={() => setActiveTab('verifikasi-laporan')}
          className={`px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-1.5 ${
            activeTab === 'verifikasi-laporan'
              ? 'bg-[#1e3a8a] text-white shadow-xs'
              : 'text-[#64748b] hover:text-[#0f172a]'
          }`}
        >
          <ClipboardList className="w-3.5 h-3.5" />
          <span>Verifikasi Laporan</span>
          {pendingVerificationCount > 0 && (
            <span className="w-4 h-4 rounded-full bg-[#dc2626] text-white text-[10px] font-bold flex items-center justify-center">
              {pendingVerificationCount}
            </span>
          )}
        </button>

        <button
          id="admin-tab-penyerahan-fisik"
          onClick={() => setActiveTab('penyerahan-fisik')}
          className={`px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-1.5 ${
            activeTab === 'penyerahan-fisik'
              ? 'bg-[#1e3a8a] text-white shadow-xs'
              : 'text-[#64748b] hover:text-[#0f172a]'
          }`}
        >
          <Building2 className="w-3.5 h-3.5" />
          <span>Penerimaan Fisik Barang</span>
          {pendingPhysicalHandoverCount > 0 && (
            <span className="w-4 h-4 rounded-full bg-[#d97706] text-white text-[10px] font-bold flex items-center justify-center">
              {pendingPhysicalHandoverCount}
            </span>
          )}
        </button>

        <button
          id="admin-tab-verifikasi-klaim"
          onClick={() => setActiveTab('verifikasi-klaim')}
          className={`px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-1.5 ${
            activeTab === 'verifikasi-klaim'
              ? 'bg-[#1e3a8a] text-white shadow-xs'
              : 'text-[#64748b] hover:text-[#0f172a]'
          }`}
        >
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>Verifikasi Klaim Masuk</span>
          {incomingClaimsCount > 0 && (
            <span className="w-4 h-4 rounded-full bg-[#2563eb] text-white text-[10px] font-bold flex items-center justify-center">
              {incomingClaimsCount}
            </span>
          )}
        </button>

        <button
          id="admin-tab-pengambilan"
          onClick={() => setActiveTab('pengambilan')}
          className={`px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-1.5 ${
            activeTab === 'pengambilan'
              ? 'bg-[#1e3a8a] text-white shadow-xs'
              : 'text-[#64748b] hover:text-[#0f172a]'
          }`}
        >
          <PackageCheck className="w-3.5 h-3.5" />
          <span>Pengambilan di Posko</span>
          {pendingPickupCount > 0 && (
            <span className="w-4 h-4 rounded-full bg-[#1e3a8a] text-[#93c5fd] text-[10px] font-bold flex items-center justify-center border border-[#3b82f6]">
              {pendingPickupCount}
            </span>
          )}
        </button>

        <button
          id="admin-tab-semua"
          onClick={() => setActiveTab('semua-barang')}
          className={`px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-1.5 ${
            activeTab === 'semua-barang'
              ? 'bg-[#1e3a8a] text-white shadow-xs'
              : 'text-[#64748b] hover:text-[#0f172a]'
          }`}
        >
          <FileText className="w-3.5 h-3.5" />
          <span>Semua Barang</span>
        </button>

        <button
          id="admin-tab-riwayat"
          onClick={() => setActiveTab('riwayat-pengembalian')}
          className={`px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-1.5 ${
            activeTab === 'riwayat-pengembalian'
              ? 'bg-[#1e3a8a] text-white shadow-xs'
              : 'text-[#64748b] hover:text-[#0f172a]'
          }`}
        >
          <History className="w-3.5 h-3.5" />
          <span>Arsip Serah Terima ({returns.length})</span>
        </button>
      </div>

      {/* TAB 1: VERIFIKASI LAPORAN BARU */}
      {activeTab === 'verifikasi-laporan' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-[#0f172a]">
              Laporan Baru Menunggu Verifikasi Admin ({pendingVerificationReports.length})
            </h2>
            <span className="text-xs text-[#64748b]">
              Periksa kelayakan dan kejelasan deskripsi sebelum dipublikasikan ke mahasiswa.
            </span>
          </div>

          {pendingVerificationReports.length > 0 ? (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {pendingVerificationReports.map((report) => (
                <div
                  key={report.id}
                  className="bg-white p-5 rounded-2xl border border-[#e2ddd1] shadow-xs flex flex-col justify-between space-y-4"
                >
                  <div className="space-y-3">
                    <div className="flex items-start gap-3.5">
                      <img
                        src={report.foto || FALLBACK_ITEM_IMAGE}
                        alt={report.nama_barang}
                        onError={handleImageError}
                        referrerPolicy="no-referrer"
                        className="w-20 h-20 rounded-xl object-cover bg-[#f8f6f0] border border-[#e2ddd1] flex-shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-1 mb-1">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-[#1e3a8a]">
                            {report.tipe_laporan === 'ditemukan' ? 'Temuan' : 'Kehilangan'} • {report.kategori}
                          </span>
                          <StatusBadge status={report.status} size="sm" />
                        </div>
                        <h3 className="font-bold text-sm text-[#0f172a]">
                          {report.nama_barang}
                        </h3>
                        <div className="text-xs text-[#64748b] mt-0.5">
                          Pelapor: <strong>{report.user_nama}</strong> ({report.user_email})
                        </div>
                        <div className="text-[11px] text-[#94a3b8] mt-0.5 flex items-center gap-2">
                          <span>📍 {report.lokasi}</span>
                          <span>🗓 {report.tanggal}</span>
                        </div>
                      </div>
                    </div>

                    <div className="text-xs text-[#0f172a] bg-[#f8f6f0] p-3 rounded-xl border border-[#f1ede2] leading-relaxed">
                      <strong className="text-[#1e3a8a]">Deskripsi Umum: </strong>
                      {report.deskripsi}
                    </div>

                    {/* Private Feature Box for Admin Inspection */}
                    <div className="text-xs text-[#0f172a] bg-[#eff6ff] p-3 rounded-xl border border-[#bfdbfe] space-y-1">
                      <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#1e3a8a]">
                        <Lock className="w-3 h-3" />
                        <span>CIRI KHUSUS (RAHASIA SISTEM):</span>
                      </div>
                      <p className="font-semibold text-[#0f172a]">{report.ciri_khusus}</p>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="pt-3 border-t border-[#f1ede2] flex items-center justify-between gap-2">
                    <button
                      onClick={() => onSelectReport(report)}
                      className="text-xs text-[#1e3a8a] font-bold hover:underline"
                    >
                      Buka Rincian
                    </button>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() =>
                          setRejectModalData({
                            type: 'report',
                            id: report.id,
                            targetName: report.nama_barang,
                          })
                        }
                        className="px-3 py-1.5 rounded-xl bg-[#fef2f2] hover:bg-[#fee2e2] text-[#dc2626] text-xs font-bold border border-[#fecaca] transition-colors"
                      >
                        Tolak
                      </button>
                      <button
                        disabled={busyKey === `verify-${report.id}`}
                        onClick={() => handleVerifyReport(report.id, true)}
                        className="px-4 py-1.5 rounded-xl bg-[#1e3a8a] hover:bg-[#172554] disabled:opacity-60 text-white text-xs font-bold shadow-xs transition-colors"
                      >
                        {busyKey === `verify-${report.id}` ? 'Memproses...' : 'Setujui & Publikasikan'}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-white p-10 rounded-2xl border border-[#e2ddd1] text-center">
              <CheckCircle2 className="w-8 h-8 text-[#1d4ed8] mx-auto mb-2" />
              <h3 className="font-bold text-sm text-[#0f172a]">Semua Laporan Telah Diverifikasi</h3>
              <p className="text-xs text-[#64748b] mt-1">Tidak ada laporan baru yang menunggu verifikasi saat ini.</p>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: PENERIMAAN FISIK BARANG (Penting!) */}
      {activeTab === 'penyerahan-fisik' && (
        <div className="space-y-4">
          <div className="bg-[#fffbeb] p-4 rounded-2xl border border-[#fde68a] flex items-start gap-3">
            <Building2 className="w-5 h-5 text-[#d97706] flex-shrink-0 mt-0.5" />
            <div className="text-xs text-[#b45309] leading-relaxed">
              <strong className="block text-sm text-[#92400e] mb-0.5">SOP Barang Temuan Fisik Kampus:</strong>
              Barang yang dilaporkan oleh mahasiswa sebagai "Ditemukan" belum dapat diklaim sampai mahasiswa penemu menyerahkan fisik barang ke Posko Lost &amp; Found Kampus. Setelah barang Anda terima di posko, klik tombol <strong>"Barang Sudah Diterima Fisik"</strong>.
            </div>
          </div>

          {pendingPhysicalReports.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {pendingPhysicalReports.map((report) => (
                <div
                  key={report.id}
                  className="bg-white p-5 rounded-2xl border border-[#e2ddd1] shadow-xs flex flex-col justify-between space-y-4"
                >
                  <div className="flex gap-3.5">
                    <img
                      src={report.foto || FALLBACK_ITEM_IMAGE}
                      alt={report.nama_barang}
                      onError={handleImageError}
                      referrerPolicy="no-referrer"
                      className="w-20 h-20 rounded-xl object-cover bg-[#f8f6f0] border border-[#e2ddd1] flex-shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-1 mb-1">
                        <span className="text-[10px] font-bold text-[#b45309] uppercase">
                          Menunggu Penyerahan
                        </span>
                        <StatusBadge status={report.status} size="sm" />
                      </div>
                      <h3 className="font-bold text-sm text-[#0f172a] truncate">
                        {report.nama_barang}
                      </h3>
                      <div className="text-xs text-[#64748b] mt-0.5">
                        Penemu: <strong>{report.user_nama}</strong>
                      </div>
                      <div className="text-[11px] text-[#94a3b8] mt-0.5">
                        Lokasi Ditemukan: {report.lokasi}
                      </div>
                    </div>
                  </div>

                  <div className="bg-[#f8f6f0] p-3 rounded-xl border border-[#f1ede2] text-xs text-[#0f172a]">
                    <strong className="text-[#1e3a8a]">Ciri Khusus Catatan Penemu:</strong> {report.ciri_khusus}
                  </div>

                  <div className="pt-3 border-t border-[#f1ede2] flex items-center justify-between">
                    <span className="text-[11px] text-[#94a3b8]">
                      Laporan masuk: {new Date(report.created_at).toLocaleDateString('id-ID')}
                    </span>
                    <button
                      disabled={busyKey === `physical-${report.id}`}
                      onClick={() => handleReceivePhysical(report.id)}
                      className="px-4 py-2 rounded-xl bg-[#1e3a8a] hover:bg-[#172554] disabled:opacity-60 text-white text-xs font-bold shadow-xs flex items-center gap-1.5 transition-all active:scale-95"
                    >
                      <CheckCircle2 className="w-4 h-4 text-[#93c5fd]" />
                      <span>
                        {busyKey === `physical-${report.id}` ? 'Menyimpan...' : 'Barang Sudah Diterima Fisik'}
                      </span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-white p-10 rounded-2xl border border-[#e2ddd1] text-center">
              <PackageCheck className="w-8 h-8 text-[#1d4ed8] mx-auto mb-2" />
              <h3 className="font-bold text-sm text-[#0f172a]">Semua Barang Fisik Telah Diterima</h3>
              <p className="text-xs text-[#64748b] mt-1">Tidak ada laporan barang temuan yang menggantung tanpa fisik barang di posko.</p>
            </div>
          )}
        </div>
      )}

      {/* TAB 3: VERIFIKASI KLAIM MASUK (Side-by-side comparison) */}
      {activeTab === 'verifikasi-klaim' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-[#0f172a]">
              Verifikasi Klaim Kepemilikan Masuk ({pendingClaims.length})
            </h2>
            <span className="text-xs text-[#64748b]">
              Cocokkan jawaban verifikasi pengaju klaim dengan catatan rahasia pelapor.
            </span>
          </div>

          {pendingClaims.length > 0 ? (
            <div className="space-y-4">
              {pendingClaims.map((claim) => {
                const associatedReport = reports.find((r) => String(r.id) === String(claim.report_id));
                return (
                  <div
                    key={claim.id}
                    className="bg-white p-5 rounded-2xl border border-[#e2ddd1] shadow-xs space-y-4"
                  >
                    {/* Header info */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#f1ede2] pb-3">
                      <div className="flex items-center gap-3">
                        <img
                          src={claim.report_foto || FALLBACK_ITEM_IMAGE}
                          alt={claim.report_nama_barang}
                          onError={handleImageError}
                          referrerPolicy="no-referrer"
                          className="w-14 h-14 rounded-xl object-cover bg-[#f8f6f0] border border-[#e2ddd1]"
                        />
                        <div>
                          <div className="text-[10px] text-[#1e3a8a] uppercase font-bold">
                            Barang yang Diklaim
                          </div>
                          <h3 className="font-bold text-base text-[#0f172a]">
                            {claim.report_nama_barang}
                          </h3>
                          <div className="text-xs text-[#64748b]">
                            Lokasi temuan: {claim.report_lokasi}
                          </div>
                        </div>
                      </div>

                      <div className="text-right sm:text-right">
                        <div className="text-xs font-bold text-[#0f172a]">{claim.user_nama}</div>
                        <div className="text-[11px] text-[#64748b]">{claim.user_nim || claim.user_email}</div>
                        <div className="text-[10px] text-[#94a3b8]">{claim.user_prodi}</div>
                      </div>
                    </div>

                    {/* SIDE-BY-SIDE VERIFICATION COMPARISON */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* Box 1: Ciri Khusus Asli Laporan */}
                      <div className="p-4 rounded-xl bg-[#f8f6f0] border border-[#e2ddd1] space-y-1.5">
                        <div className="flex items-center gap-1.5 text-xs font-bold text-[#b45309]">
                          <Lock className="w-3.5 h-3.5" />
                          <span>1. CIRI KHUSUS TERSIMPAN (CATATAN PELAPOR)</span>
                        </div>
                        <p className="text-xs text-[#0f172a] leading-relaxed font-semibold bg-white p-3 rounded-lg border border-[#e2ddd1]">
                          {claim.report_ciri_khusus || associatedReport?.ciri_khusus || 'Data ciri khusus tidak tersedia'}
                        </p>
                      </div>

                      {/* Box 2: Jawaban Verifikasi dari Pengaju Klaim */}
                      <div className="p-4 rounded-xl bg-[#eff6ff] border border-[#bfdbfe] space-y-1.5">
                        <div className="flex items-center gap-1.5 text-xs font-bold text-[#1d4ed8]">
                          <UserCheck className="w-3.5 h-3.5" />
                          <span>2. JAWABAN VERIFIKASI PENGAJU KLAIM</span>
                        </div>
                        <p className="text-xs text-[#0f172a] leading-relaxed font-semibold bg-white p-3 rounded-lg border border-[#bfdbfe]">
                          {claim.jawaban_verifikasi}
                        </p>
                      </div>
                    </div>

                    {/* Alasan & Bukti pendukung */}
                    <div className="text-xs text-[#0f172a] bg-[#f8f6f0] p-3 rounded-xl border border-[#f1ede2] space-y-1">
                      <div>
                        <strong className="text-[#1e3a8a]">Alasan Kronologi Klaim: </strong>
                        {claim.alasan}
                      </div>
                      {claim.bukti_kepemilikan && (
                        <div>
                          <strong className="text-[#1e3a8a]">Bukti Pendukung: </strong>
                          {claim.bukti_kepemilikan}
                        </div>
                      )}
                    </div>

                    {/* Action buttons */}
                    <div className="pt-3 border-t border-[#f1ede2] flex items-center justify-end gap-2.5">
                      <button
                        onClick={() =>
                          setRejectModalData({
                            type: 'claim',
                            id: claim.id,
                            targetName: `Klaim dari ${claim.user_nama} (${claim.report_nama_barang})`,
                          })
                        }
                        className="px-4 py-2 rounded-xl bg-[#fef2f2] hover:bg-[#fee2e2] text-[#dc2626] text-xs font-bold border border-[#fecaca] transition-colors"
                      >
                        Tolak Klaim
                      </button>

                      <button
                        disabled={busyKey === `claim-${claim.id}`}
                        onClick={() => handleProcessClaim(claim.id, true)}
                        className="px-5 py-2 rounded-xl bg-[#1e3a8a] hover:bg-[#172554] disabled:opacity-60 text-white text-xs font-bold shadow-xs transition-transform active:scale-95 flex items-center gap-1.5"
                      >
                        <CheckCircle2 className="w-4 h-4 text-[#93c5fd]" />
                        <span>
                          {busyKey === `claim-${claim.id}`
                            ? 'Memproses...'
                            : 'Setujui Klaim (Siap Diambil di Posko)'}
                        </span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="bg-white p-10 rounded-2xl border border-[#e2ddd1] text-center">
              <ShieldCheck className="w-8 h-8 text-[#1d4ed8] mx-auto mb-2" />
              <h3 className="font-bold text-sm text-[#0f172a]">Tidak Ada Klaim Menunggu Verifikasi</h3>
              <p className="text-xs text-[#64748b] mt-1">Seluruh klaim mahasiswa telah diproses.</p>
            </div>
          )}
        </div>
      )}

      {/* TAB 4: PENGAMBILAN & SERAH TERIMA FISIK DI POSKO */}
      {activeTab === 'pengambilan' && (
        <div className="space-y-4">
          <div className="bg-[#eff6ff] p-4 rounded-2xl border border-[#bfdbfe] flex items-start gap-3">
            <PackageCheck className="w-5 h-5 text-[#1e3a8a] flex-shrink-0 mt-0.5" />
            <div className="text-xs text-[#1e3a8a] leading-relaxed">
              <strong className="block text-sm text-[#172554] mb-0.5">Daftar Pengambilan Barang di Posko:</strong>
              Klaim-klaim berikut telah disetujui. Pemilik sah diminta datang ke Posko Rektorat Lt. 1 dengan membawa KTM. Setelah identitas dicocokkan langsung, klik <strong>"Catat Serah Terima (Selesai)"</strong>.
            </div>
          </div>

          {approvedClaimsForPickup.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {approvedClaimsForPickup.map((claim) => (
                <div
                  key={claim.id}
                  className="bg-white p-5 rounded-2xl border border-[#e2ddd1] shadow-xs flex flex-col justify-between space-y-4"
                >
                  <div className="flex gap-3.5">
                    <img
                      src={claim.report_foto || FALLBACK_ITEM_IMAGE}
                      alt={claim.report_nama_barang}
                      onError={handleImageError}
                      referrerPolicy="no-referrer"
                      className="w-20 h-20 rounded-xl object-cover bg-[#f8f6f0] border border-[#e2ddd1] flex-shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-1 mb-1">
                        <span className="text-[10px] font-bold text-[#1d4ed8] uppercase">
                          Klaim Disetujui
                        </span>
                        <StatusBadge status="Menunggu Pengambilan" size="sm" />
                      </div>
                      <h3 className="font-bold text-sm text-[#0f172a] truncate">
                        {claim.report_nama_barang}
                      </h3>
                      <div className="text-xs text-[#64748b] mt-1">
                        Pemilik: <strong>{claim.user_nama}</strong>
                      </div>
                      <div className="text-[11px] text-[#94a3b8]">
                        NIM / Prodi: {claim.user_nim || '-'} • {claim.user_prodi || '-'}
                      </div>
                    </div>
                  </div>

                  <div className="p-3 bg-[#f8f6f0] rounded-xl border border-[#f1ede2] text-xs text-[#0f172a] space-y-1">
                    <div><strong>Alasan Disetujui:</strong> Jawaban ciri khusus cocok dengan data rahasia pelapor.</div>
                    <div><strong>Lokasi Posko:</strong> Biro Kemahasiswaan Gedung Rektorat Lt. 1</div>
                  </div>

                  <div className="pt-3 border-t border-[#f1ede2] flex items-center justify-end">
                    <button
                      onClick={() => handleOpenHandover(claim)}
                      className="px-4 py-2 rounded-xl bg-[#1e3a8a] hover:bg-[#172554] text-white text-xs font-bold shadow-xs flex items-center gap-1.5 transition-transform active:scale-95"
                    >
                      <UserCheck className="w-4 h-4 text-[#93c5fd]" />
                      <span>Verifikasi KTM &amp; Serahkan Barang</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-white p-10 rounded-2xl border border-[#e2ddd1] text-center">
              <PackageCheck className="w-8 h-8 text-[#1e3a8a] mx-auto mb-2" />
              <h3 className="font-bold text-sm text-[#0f172a]">Tidak Ada Antrean Pengambilan</h3>
              <p className="text-xs text-[#64748b] mt-1">Belum ada barang yang sedang dalam status menunggu penjemputan pemilik.</p>
            </div>
          )}
        </div>
      )}

      {/* TAB 5: SEMUA BARANG KAMPUS (Tabel / Card responsive) */}
      {activeTab === 'semua-barang' && (
        <div className="bg-white rounded-2xl border border-[#e2ddd1] shadow-xs overflow-hidden">
          <div className="p-4 sm:p-5 border-b border-[#f1ede2] flex items-center justify-between">
            <h3 className="font-bold text-base text-[#0f172a]">
              Database Seluruh Laporan Barang ({reports.length})
            </h3>
            <span className="text-xs text-[#64748b]">Tampilan pengelola lengkap</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-[#0f172a]">
              <thead className="bg-[#f8f6f0] border-b border-[#f1ede2] text-[11px] font-bold text-[#64748b] uppercase tracking-wider">
                <tr>
                  <th className="py-3 px-4">Barang</th>
                  <th className="py-3 px-4">Tipe</th>
                  <th className="py-3 px-4">Kategori</th>
                  <th className="py-3 px-4">Lokasi</th>
                  <th className="py-3 px-4">Pelapor</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#f1ede2]">
                {reports.map((r) => (
                  <tr key={r.id} className="hover:bg-[#f8f6f0] transition-colors">
                    <td className="py-3 px-4 font-bold text-[#0f172a] max-w-[200px] truncate">
                      <div className="flex items-center gap-2.5">
                        <img
                          src={r.foto || FALLBACK_ITEM_IMAGE}
                          alt=""
                          onError={handleImageError}
                          referrerPolicy="no-referrer"
                          className="w-9 h-9 rounded-lg object-cover bg-[#f8f6f0] border border-[#e2ddd1] flex-shrink-0"
                        />
                        <span className="truncate">{r.nama_barang}</span>
                      </div>
                    </td>
                    <td className="py-3 px-4 capitalize">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          r.tipe_laporan === 'ditemukan'
                            ? 'bg-[#eff6ff] text-[#1d4ed8]'
                            : 'bg-[#fef2f2] text-[#dc2626]'
                        }`}
                      >
                        {r.tipe_laporan}
                      </span>
                    </td>
                    <td className="py-3 px-4">{r.kategori}</td>
                    <td className="py-3 px-4 truncate max-w-[150px]">{r.lokasi}</td>
                    <td className="py-3 px-4 truncate">{r.user_nama}</td>
                    <td className="py-3 px-4">
                      <StatusBadge status={r.status} size="sm" />
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        onClick={() => onSelectReport(r)}
                        className="text-[#1e3a8a] font-bold hover:underline"
                      >
                        Detail
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 6: RIWAYAT / ARSIP PENGEMBALIAN */}
      {activeTab === 'riwayat-pengembalian' && (
        <div className="space-y-4">
          <h2 className="text-lg font-bold text-[#0f172a]">
            Arsip &amp; Riwayat Serah Terima Barang ({returns.length})
          </h2>

          {returns.length > 0 ? (
            <div className="space-y-3">
              {returns.map((ret) => (
                <div
                  key={ret.id}
                  className="bg-white p-4 sm:p-5 rounded-2xl border border-[#e2ddd1] shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="text-[10px] font-bold text-[#1d4ed8] uppercase tracking-wider flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>{ret.status_verifikasi}</span>
                    </div>
                    <h3 className="font-bold text-base text-[#0f172a]">{ret.nama_barang}</h3>
                    <div className="text-xs text-[#64748b]">
                      Diserahkan kepada: <strong>{ret.nama_pemilik}</strong> ({ret.nomor_identitas})
                    </div>
                    {ret.catatan && (
                      <div className="text-[11px] text-[#94a3b8] italic">
                        "{ret.catatan}"
                      </div>
                    )}
                  </div>

                  <div className="text-left sm:text-right text-xs text-[#64748b] pt-2 sm:pt-0 border-t sm:border-0 border-[#f1ede2]">
                    <div>Petugas Verifikator: <strong>{ret.verified_by}</strong></div>
                    <div className="text-[11px] text-[#94a3b8]">{ret.tanggal_pengambilan}</div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-white p-10 rounded-2xl border border-[#e2ddd1] text-center">
              <History className="w-8 h-8 text-[#64748b] mx-auto mb-2" />
              <h3 className="font-bold text-sm text-[#0f172a]">Belum Ada Riwayat Serah Terima</h3>
              <p className="text-xs text-[#64748b] mt-1">Data pengembalian barang yang sukses akan tersimpan permanen di sini.</p>
            </div>
          )}
        </div>
      )}

      {/* MODAL: VERIFIKASI PENGAMBILAN (HANDOVER MODAL) */}
      {handoverModalData && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0f172a]/60 backdrop-blur-xs">
          <div className="bg-white w-full max-w-lg rounded-2xl border border-[#e2ddd1] shadow-2xl p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-[#f1ede2] pb-3">
              <div className="flex items-center gap-2">
                <PackageCheck className="w-5 h-5 text-[#1e3a8a]" />
                <h3 className="font-bold text-base text-[#0f172a]">
                  Catat Serah Terima Barang (Posko)
                </h3>
              </div>
              <button
                onClick={() => setHandoverModalData(null)}
                className="text-[#64748b] hover:text-[#0f172a]"
              >
                ✕
              </button>
            </div>

            <p className="text-xs text-[#64748b]">
              Barang: <strong>{handoverModalData.report.nama_barang}</strong>
            </p>

            <form onSubmit={submitHandover} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-bold text-[#0f172a] uppercase tracking-wider mb-1">
                  Nama Pemilik yang Mengambil:
                </label>
                <input
                  type="text"
                  value={ownerName}
                  onChange={(e) => setOwnerName(e.target.value)}
                  required
                  className="w-full p-2.5 bg-[#fbfaf8] border border-[#e2ddd1] rounded-xl text-xs sm:text-sm text-[#0f172a] focus:ring-2 focus:ring-[#3b82f6] outline-none"
                />
              </div>

              <div>
                <label className="block font-bold text-[#0f172a] uppercase tracking-wider mb-1">
                  Nomor KTM / Identitas yang Ditunjukkan:
                </label>
                <input
                  type="text"
                  value={ownerIdCard}
                  onChange={(e) => setOwnerIdCard(e.target.value)}
                  required
                  placeholder="Contoh: KTM 210150042 atau KTP"
                  className="w-full p-2.5 bg-[#fbfaf8] border border-[#e2ddd1] rounded-xl text-xs sm:text-sm text-[#0f172a] focus:ring-2 focus:ring-[#3b82f6] outline-none"
                />
              </div>

              <div>
                <label className="block font-bold text-[#0f172a] uppercase tracking-wider mb-1">
                  Catatan Tambahan Petugas:
                </label>
                <textarea
                  rows={2}
                  value={handoverNotes}
                  onChange={(e) => setHandoverNotes(e.target.value)}
                  className="w-full p-2.5 bg-[#fbfaf8] border border-[#e2ddd1] rounded-xl text-xs text-[#0f172a] focus:ring-2 focus:ring-[#3b82f6] outline-none"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2 border-t border-[#f1ede2]">
                <button
                  type="button"
                  onClick={() => setHandoverModalData(null)}
                  className="px-4 py-2 rounded-xl border border-[#e2ddd1] text-xs font-bold text-[#0f172a] hover:bg-[#ebe6db]"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={busyKey === `handover-${handoverModalData.claim.id}`}
                  className="px-5 py-2 rounded-xl bg-[#1e3a8a] hover:bg-[#172554] disabled:opacity-60 text-white text-xs font-bold shadow-xs"
                >
                  {busyKey === `handover-${handoverModalData.claim.id}`
                    ? 'Menyimpan...'
                    : 'Konfirmasi Serah Terima Selesai'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: REASON REJECTION */}
      {rejectModalData && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0f172a]/60 backdrop-blur-xs">
          <div className="bg-white w-full max-w-md rounded-2xl border border-[#e2ddd1] shadow-2xl p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-[#f1ede2] pb-2">
              <h3 className="font-bold text-sm text-[#dc2626]">
                Tolak {rejectModalData.type === 'report' ? 'Laporan' : 'Klaim'}
              </h3>
              <button
                onClick={() => setRejectModalData(null)}
                className="text-[#64748b] hover:text-[#0f172a]"
              >
                ✕
              </button>
            </div>

            <p className="text-xs text-[#64748b]">
              Target: <strong>{rejectModalData.targetName}</strong>
            </p>

            <div>
              <label className="block text-xs font-bold text-[#1e3a8a] uppercase mb-1">
                Alasan Penolakan (Akan dikirimkan sebagai notifikasi):
              </label>
              <textarea
                rows={3}
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                placeholder="Contoh: Jawaban ciri khusus tidak sesuai dengan barang fisik / Informasi laporan tidak memadai"
                className="w-full p-2.5 bg-[#fbfaf8] border border-[#e2ddd1] rounded-xl text-xs text-[#0f172a] focus:ring-2 focus:ring-[#3b82f6] outline-none"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#f1ede2]">
              <button
                onClick={() => setRejectModalData(null)}
                className="px-3 py-1.5 rounded-xl border border-[#e2ddd1] text-xs font-bold text-[#0f172a] hover:bg-[#ebe6db]"
              >
                Batal
              </button>
              <button
                onClick={submitRejection}
                disabled={!rejectReason.trim() || busyKey === `reject-${rejectModalData.id}`}
                className="px-4 py-1.5 rounded-xl bg-[#dc2626] hover:bg-[#b91c1c] text-white text-xs font-bold disabled:opacity-50 shadow-xs"
              >
                {busyKey === `reject-${rejectModalData.id}` ? 'Mengirim...' : 'Kirim Penolakan'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
