import React from 'react';
import { useApp } from '../../context/AppContext';
import { StatusBadge } from '../common/StatusBadge';
import {
  X,
  MapPin,
  Calendar,
  Clock,
  User,
  ShieldAlert,
  ShieldCheck,
  Lock,
  EyeOff,
  Building2,
  CheckCircle2,
  AlertCircle,
  LocateFixed,
} from 'lucide-react';
import { Report } from '../../types';
import { FALLBACK_ITEM_IMAGE, handleImageError } from '../../utils/imageFallback';

interface ItemDetailModalProps {
  report: Report | null;
  onClose: () => void;
  onOpenClaimModal: (report: Report) => void;
}

export const ItemDetailModal: React.FC<ItemDetailModalProps> = ({
  report,
  onClose,
  onOpenClaimModal,
}) => {
  const { currentUser, adminReceivePhysicalItem, adminVerifyReport, setShowAuthModal, setAuthModalMode } = useApp();
  const [submittingAction, setSubmittingAction] = React.useState(false);

  if (!report) return null;

  const isOwner = String(currentUser?.id) === String(report.user_id);
  const isAdmin = currentUser?.role === 'admin';
  const canSeePrivateDetails = isOwner || isAdmin;

  const isFound = report.tipe_laporan === 'ditemukan';
  const isClaimable = isFound && report.status === 'Aktif';

  const handleClaimClick = () => {
    if (!currentUser) {
      setAuthModalMode('login');
      setShowAuthModal(true);
      return;
    }
    onOpenClaimModal(report);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-[#0f172a]/60 backdrop-blur-xs overflow-y-auto animate-in fade-in">
      <div
        className="bg-white w-full max-w-2xl rounded-2xl sm:rounded-3xl border border-[#e2ddd1] shadow-2xl overflow-hidden my-auto flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#f1ede2] bg-[#f8f6f0]">
          <div className="flex items-center gap-2">
            <span
              className={`px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider ${
                report.tipe_laporan === 'ditemukan'
                  ? 'bg-[#1d4ed8] text-white'
                  : 'bg-[#dc2626] text-white'
              }`}
            >
              {report.tipe_laporan === 'ditemukan' ? 'Barang Ditemukan' : 'Barang Hilang'}
            </span>
            <StatusBadge status={report.status} size="sm" />
          </div>

          <button
            id="modal-close-btn"
            onClick={onClose}
            className="p-1.5 text-[#64748b] hover:text-[#0f172a] hover:bg-[#ebe6db] rounded-xl transition-colors"
            aria-label="Tutup"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Scrollable Body */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-6">
          {/* Main Photo with smooth frame */}
          <div className="relative rounded-2xl overflow-hidden bg-[#f5f2eb] border border-[#e2ddd1]/70 max-h-72 flex items-center justify-center">
            <img
              src={report.foto || FALLBACK_ITEM_IMAGE}
              alt={report.nama_barang}
              onError={handleImageError}
              referrerPolicy="no-referrer"
              className="w-full h-full max-h-72 object-cover"
            />
          </div>

          {/* Title & Metadata */}
          <div>
            <div className="text-xs font-bold text-[#64748b] uppercase tracking-wider">
              Kategori: {report.kategori}
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-[#0f172a] mt-1">
              {report.nama_barang}
            </h2>

            {/* Location, Date, Time pills */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 mt-3 pt-3 border-t border-[#f1ede2] text-xs text-[#64748b]">
              <div className="flex items-center gap-2 bg-[#f8f6f0] p-2.5 rounded-xl border border-[#e2ddd1]">
                <MapPin className="w-4 h-4 text-[#3b82f6] flex-shrink-0" />
                <div className="truncate">
                  <div className="text-[10px] text-[#94a3b8] uppercase font-semibold">Lokasi</div>
                  <div className="font-bold text-[#0f172a] truncate">{report.lokasi}</div>
                  {report.detail_lokasi && (
                    <div className="text-[10px] text-[#94a3b8] truncate">{report.detail_lokasi}</div>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2 bg-[#f8f6f0] p-2.5 rounded-xl border border-[#e2ddd1]">
                <Calendar className="w-4 h-4 text-[#3b82f6] flex-shrink-0" />
                <div>
                  <div className="text-[10px] text-[#94a3b8] uppercase font-semibold">Tanggal</div>
                  <div className="font-bold text-[#0f172a]">{report.tanggal}</div>
                </div>
              </div>

              <div className="flex items-center gap-2 bg-[#f8f6f0] p-2.5 rounded-xl border border-[#e2ddd1]">
                <Clock className="w-4 h-4 text-[#3b82f6] flex-shrink-0" />
                <div>
                  <div className="text-[10px] text-[#94a3b8] uppercase font-semibold">Perkiraan Waktu</div>
                  <div className="font-bold text-[#0f172a]">{report.waktu}</div>
                </div>
              </div>
            </div>

            {/* GPS Coordinates Badge if available */}
            {report.latitude != null && report.longitude != null && (
              <div className="mt-2.5 p-2.5 bg-[#eff6ff] rounded-xl border border-[#bfdbfe] flex flex-wrap items-center justify-between gap-2 text-xs text-[#1e3a8a]">
                <div className="flex items-center gap-2">
                  <LocateFixed className="w-4 h-4 text-[#2563eb] flex-shrink-0" />
                  <div>
                    <span className="font-semibold text-[11px] text-[#1e40af]">Titik Koordinat GPS: </span>
                    <span className="font-mono text-[11px] font-bold text-[#1e3a8a]">
                      {Number(report.latitude).toFixed(6)}, {Number(report.longitude).toFixed(6)}
                    </span>
                    {report.gps_accuracy != null && (
                      <span className="text-[10px] text-[#64748b] ml-1.5 font-normal">
                        (Akurasi ±{report.gps_accuracy}m)
                      </span>
                    )}
                  </div>
                </div>
                <span className="text-[10px] bg-[#dbeafe] text-[#1d4ed8] px-2 py-0.5 rounded-full font-bold">
                  📍 Data Sensor GPS
                </span>
              </div>
            )}
          </div>

          {/* Deskripsi Umum */}
          <div>
            <h3 className="text-xs font-bold text-[#1e3a8a] uppercase tracking-wider mb-1.5">
              Deskripsi Umum
            </h3>
            <p className="text-sm text-[#334155] leading-relaxed bg-[#f8f6f0] p-4 rounded-xl border border-[#e2ddd1]">
              {report.deskripsi}
            </p>
          </div>

          {/* CRITICAL PRIVACY SECTION: CIRI KHUSUS */}
          <div className="rounded-2xl border p-4 sm:p-5 transition-all bg-[#f8f6f0] border-[#e2ddd1]">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <Lock className="w-4 h-4 text-[#1e3a8a]" />
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#0f172a]">
                  Ciri Khusus Barang (Rahasia)
                </h3>
              </div>
              {canSeePrivateDetails ? (
                <span className="text-[11px] font-bold text-[#1d4ed8] bg-[#eff6ff] border border-[#bfdbfe] px-2 py-0.5 rounded-md">
                  {isAdmin ? 'Akses Admin Verifikator' : 'Data Pelapor Anda'}
                </span>
              ) : (
                <span className="text-[11px] font-bold text-[#dc2626] bg-[#fef2f2] border border-[#fecaca] px-2 py-0.5 rounded-md flex items-center gap-1">
                  <EyeOff className="w-3 h-3" />
                  Dirahasiakan dari Publik
                </span>
              )}
            </div>

            {canSeePrivateDetails ? (
              <div className="mt-2 text-xs text-[#0f172a] bg-white p-3.5 rounded-xl border border-[#e2ddd1] leading-relaxed">
                <p className="font-medium">{report.ciri_khusus}</p>
                <div className="mt-2 text-[11px] text-[#64748b] border-t border-[#f1ede2] pt-1.5">
                  * Informasi ini hanya ditampilkan kepada Admin Pengelola dan Pelapor untuk validasi klaim.
                </div>
              </div>
            ) : (
              <div className="mt-1 text-xs text-[#334155] leading-relaxed bg-white/70 p-3.5 rounded-xl border border-[#e2ddd1]">
                <p>
                  Untuk mencegah orang sembarangan mengaku sebagai pemilik, ciri khusus barang (seperti tanda goresan, isi dalam dompet/tas, stiker khusus, atau nomor seri) disimpan secara rahasia oleh sistem kampus.
                </p>
                <p className="mt-1.5 font-bold text-[#1e3a8a]">
                  Pemilik asli dapat membuktikan kepemilikannya dengan menyebutkan ciri khusus ini saat mengajukan klaim.
                </p>
              </div>
            )}
          </div>

          {/* Rejection notice */}
          {report.status === 'Ditolak' && (
            <div className="bg-[#fef2f2] p-3.5 rounded-xl border border-[#fecaca] flex items-start gap-2.5 text-xs text-[#dc2626]">
              <AlertCircle className="w-4 h-4 text-[#dc2626] flex-shrink-0 mt-0.5" />
              <div>
                <span className="font-bold">Laporan Ditolak: </span>
                <span>{report.alasan_penolakan || 'Data laporan belum memenuhi kriteria.'}</span>
              </div>
            </div>
          )}

          {/* Physical receipt status notice */}
          {isFound && (
            <div className="bg-[#f8f6f0] p-3.5 rounded-xl border border-[#e2ddd1] flex items-start gap-2.5 text-xs text-[#334155]">
              <Building2 className="w-4 h-4 text-[#1e3a8a] flex-shrink-0 mt-0.5" />
              <div>
                <span className="font-bold text-[#0f172a]">Status Fisik Barang: </span>
                {report.barang_fisik_diterima ? (
                  <span className="text-[#1d4ed8] font-bold">
                    Sudah diterima di Posko Lost &amp; Found Kampus (Gedung Rektorat Lt. 1).
                  </span>
                ) : (
                  <span className="text-[#d97706] font-bold">
                    Menunggu penyerahan fisik oleh penemu kepada pengelola kampus.
                  </span>
                )}
              </div>
            </div>
          )}

          {/* Admin Quick Action Controls */}
          {isAdmin && (
            <div className="p-4 rounded-2xl bg-[#eff6ff] border border-[#bfdbfe] space-y-3">
              <div className="text-xs font-bold text-[#0f172a] flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-[#2563eb]" />
                <span>Panel Tindakan Pengelola / Admin:</span>
              </div>

              <div className="flex flex-wrap gap-2">
                {/* Physical Item reception button */}
                {isFound && report.status === 'Menunggu Penyerahan' && !report.barang_fisik_diterima && (
                  <button
                    disabled={submittingAction}
                    onClick={async () => {
                      setSubmittingAction(true);
                      try {
                        const res = await adminReceivePhysicalItem(report.id);
                        if (res.success) {
                          onClose();
                        } else {
                          alert(res.message);
                        }
                      } finally {
                        setSubmittingAction(false);
                      }
                    }}
                    className="px-3.5 py-2 rounded-xl bg-[#1e3a8a] hover:bg-[#172554] disabled:opacity-60 text-white font-bold text-xs transition-colors flex items-center gap-1.5 shadow-xs"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#93c5fd]" />
                    <span>Konfirmasi Barang Fisik Diterima</span>
                  </button>
                )}

                {/* Report verification button */}
                {report.status === 'Menunggu Verifikasi' && (
                  <>
                    <button
                      disabled={submittingAction}
                      onClick={async () => {
                        setSubmittingAction(true);
                        try {
                          const res = await adminVerifyReport(report.id, true);
                          if (res.success) {
                            onClose();
                          } else {
                            alert(res.message);
                          }
                        } finally {
                          setSubmittingAction(false);
                        }
                      }}
                      className="px-3.5 py-2 rounded-xl bg-[#2563eb] hover:bg-[#1d4ed8] disabled:opacity-60 text-white font-bold text-xs transition-colors shadow-xs"
                    >
                      Setujui Laporan (Publikasikan)
                    </button>
                    <button
                      disabled={submittingAction}
                      onClick={async () => {
                        const reason = prompt('Masukkan alasan penolakan laporan:');
                        if (reason && reason.trim()) {
                          setSubmittingAction(true);
                          try {
                            const res = await adminVerifyReport(report.id, false, reason.trim());
                            if (res.success) {
                              onClose();
                            } else {
                              alert(res.message);
                            }
                          } finally {
                            setSubmittingAction(false);
                          }
                        }
                      }}
                      className="px-3.5 py-2 rounded-xl bg-[#dc2626] hover:bg-[#b91c1c] disabled:opacity-60 text-white font-bold text-xs transition-colors shadow-xs"
                    >
                      Tolak Laporan
                    </button>
                  </>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer with Claim Action */}
        <div className="p-4 sm:p-5 border-t border-[#f1ede2] bg-[#f8f6f0] flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="text-xs text-[#64748b] text-center sm:text-left">
            {isFound ? (
              report.status === 'Menunggu Penyerahan' ? (
                <span className="text-[#d97706] font-semibold">
                  ⏳ Belum dapat diklaim sampai penemu menyerahkan fisik ke Posko.
                </span>
              ) : isClaimable ? (
                <span className="text-[#1d4ed8] font-bold">
                  ✓ Barang tersedia di Posko dan siap diverifikasi kepemilikannya.
                </span>
              ) : (
                <span>Status barang: <strong>{report.status}</strong></span>
              )
            ) : (
              <span>Laporan kehilangan mahasiswa. Menunggu informasi penemuan.</span>
            )}
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <button
              onClick={onClose}
              className="w-full sm:w-auto px-4 py-2.5 rounded-xl border border-[#e2ddd1] bg-white text-xs font-bold text-[#0f172a] hover:bg-[#ebe6db] transition-colors"
            >
              Tutup
            </button>

            {isClaimable && (
              isOwner ? (
                <div className="px-3.5 py-2 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs font-medium flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-amber-600 flex-shrink-0" />
                  <span>Anda pelapor barang ini (tidak dapat klaim)</span>
                </div>
              ) : (
                <button
                  id="modal-claim-btn"
                  onClick={handleClaimClick}
                  className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-[#1e3a8a] hover:bg-[#172554] text-white text-xs font-bold shadow-xs flex items-center justify-center gap-2 transition-transform active:scale-95"
                >
                  <ShieldCheck className="w-4 h-4 text-[#93c5fd]" />
                  <span>Ajukan Klaim Sekarang</span>
                </button>
              )
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
