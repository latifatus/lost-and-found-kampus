import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Report } from '../../types';
import {
  X,
  ShieldCheck,
  Lock,
  AlertCircle,
  FileCheck,
  CheckCircle2,
  HelpCircle,
  Building2,
} from 'lucide-react';

interface ClaimFormModalProps {
  report: Report | null;
  onClose: () => void;
  onSuccess: (message: string) => void;
}

export const ClaimFormModal: React.FC<ClaimFormModalProps> = ({
  report,
  onClose,
  onSuccess,
}) => {
  const { currentUser, createClaim } = useApp();

  const [alasan, setAlasan] = useState('');
  const [jawabanVerifikasi, setJawabanVerifikasi] = useState('');
  const [buktiKepemilikan, setBuktiKepemilikan] = useState('');
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [submitting, setSubmitting] = useState(false);

  if (!report || !currentUser) return null;

  const validate = () => {
    const errs: { [key: string]: string } = {};
    if (!alasan.trim()) {
      errs.alasan = 'Alasan klaim wajib diisi.';
    } else if (alasan.trim().length < 10) {
      errs.alasan = 'Jelaskan alasan/kronologi kehilangan minimal 10 karakter.';
    }
    if (!jawabanVerifikasi.trim()) {
      errs.jawabanVerifikasi = 'Jawaban verifikasi ciri khusus wajib diisi untuk membuktikan kepemilikan.';
    } else if (jawabanVerifikasi.trim().length < 8) {
      errs.jawabanVerifikasi = 'Mohon jelaskan ciri khusus secara lebih mendalam (minimal 8 karakter).';
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    try {
      const res = await createClaim({
        report_id: report.id,
        alasan,
        jawaban_verifikasi: jawabanVerifikasi,
        bukti_kepemilikan: buktiKepemilikan,
      });

      if (res.success) {
        onSuccess(res.message);
        onClose();
      } else {
        setErrors({ general: res.message });
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-[#0f172a]/60 backdrop-blur-xs overflow-y-auto animate-in fade-in">
      <div
        className="bg-white w-full max-w-xl rounded-2xl sm:rounded-3xl border border-[#e2ddd1] shadow-2xl overflow-hidden my-auto flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-[#f1ede2] bg-[#f8f6f0] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-[#1e3a8a] text-[#93c5fd] flex items-center justify-center">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[#0f172a]">
                Pengajuan Klaim Barang
              </h2>
              <p className="text-[11px] text-[#64748b]">
                Verifikasi kepemilikan sebelum serah terima fisik di posko
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-[#64748b] hover:text-[#0f172a] hover:bg-[#ebe6db] rounded-xl transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Body */}
        <form onSubmit={handleSubmit} className="p-5 sm:p-6 overflow-y-auto space-y-4">
          {/* Target Item Summary Box */}
          <div className="flex items-center gap-3 p-3 rounded-xl bg-[#f8f6f0] border border-[#e2ddd1]">
            <img
              src={report.foto}
              alt={report.nama_barang}
              referrerPolicy="no-referrer"
              className="w-16 h-16 rounded-lg object-cover flex-shrink-0 bg-white border border-[#e2ddd1]"
            />
            <div className="flex-1 min-w-0">
              <span className="text-[10px] font-bold text-[#1e3a8a] uppercase tracking-wider">
                {report.kategori}
              </span>
              <h3 className="font-bold text-sm text-[#0f172a] truncate">
                {report.nama_barang}
              </h3>
              <p className="text-xs text-[#64748b] truncate">
                Ditemukan di: <strong>{report.lokasi}</strong> ({report.tanggal})
              </p>
            </div>
          </div>

          {/* User profile confirmation */}
          <div className="grid grid-cols-2 gap-2 text-xs bg-[#f8f6f0] p-3 rounded-xl border border-[#e2ddd1]">
            <div>
              <span className="text-[10px] text-[#64748b] block">Pengaju Klaim:</span>
              <span className="font-bold text-[#0f172a]">{currentUser.nama}</span>
            </div>
            <div>
              <span className="text-[10px] text-[#64748b] block">Email / NIM:</span>
              <span className="font-bold text-[#0f172a] truncate block">
                {currentUser.nim || currentUser.email}
              </span>
            </div>
          </div>

          {/* Alasan Klaim */}
          <div>
            <label className="block text-xs font-bold text-[#1e3a8a] uppercase tracking-wider mb-1">
              Kronologi / Alasan Klaim <span className="text-[#dc2626]">*</span>
            </label>
            <textarea
              id="claim-reason-textarea"
              rows={2}
              value={alasan}
              onChange={(e) => {
                setAlasan(e.target.value);
                if (errors.alasan) setErrors((prev) => ({ ...prev, alasan: '' }));
              }}
              placeholder="Ceritakan singkat bagaimana atau kapan Anda kehilangan barang ini..."
              className="w-full px-3.5 py-2.5 bg-[#fbfaf8] border border-[#e2ddd1] rounded-xl text-xs sm:text-sm text-[#0f172a] placeholder-[#94a3b8] focus:outline-none focus:ring-2 focus:ring-[#3b82f6]"
            />
            {errors.alasan && (
              <p className="mt-1 text-xs text-[#dc2626] flex items-center gap-1 font-semibold">
                <AlertCircle className="w-3.5 h-3.5" />
                {errors.alasan}
              </p>
            )}
          </div>

          {/* CRITICAL VERIFICATION QUESTION */}
          <div className="p-4 rounded-2xl bg-[#eff6ff] border-2 border-[#bfdbfe] space-y-2">
            <div className="flex items-center gap-2">
              <Lock className="w-4 h-4 text-[#1e3a8a]" />
              <label className="block text-xs font-bold text-[#0f172a] uppercase tracking-wider">
                Pertanyaan Verifikasi Kepemilikan (Wajib) <span className="text-[#dc2626]">*</span>
              </label>
            </div>

            <p className="text-xs text-[#0f172a] font-bold">
              "Sebutkan ciri khusus barang yang dapat membuktikan bahwa barang tersebut adalah milik Anda secara sah."
            </p>

            <p className="text-[11px] text-[#64748b] leading-relaxed">
              Admin kampus akan mencocokkan jawaban Anda dengan catatan rahasia yang disimpan saat barang dilaporkan.
              <br />
              <em>Contoh: sebutkan warna bagian dalam, isi di saku rahasia, gantungan kunci terpasang, wallpaper HP, goresan di sudut tertentu, dsb.</em>
            </p>

            <textarea
              id="claim-verification-answer-textarea"
              rows={3}
              value={jawabanVerifikasi}
              onChange={(e) => {
                setJawabanVerifikasi(e.target.value);
                if (errors.jawabanVerifikasi) setErrors((prev) => ({ ...prev, jawabanVerifikasi: '' }));
              }}
              placeholder="Tuliskan jawaban ciri khusus kepemilikan Anda secara spesifik..."
              className="w-full px-3.5 py-2.5 bg-white border border-[#e2ddd1] rounded-xl text-xs sm:text-sm text-[#0f172a] placeholder-[#94a3b8] focus:outline-none focus:ring-2 focus:ring-[#3b82f6]"
            />
            {errors.jawabanVerifikasi && (
              <p className="text-xs text-[#dc2626] flex items-center gap-1 font-semibold">
                <AlertCircle className="w-3.5 h-3.5" />
                {errors.jawabanVerifikasi}
              </p>
            )}
          </div>

          {/* Bukti Kepemilikan Tambahan */}
          <div>
            <label className="block text-xs font-bold text-[#1e3a8a] uppercase tracking-wider mb-1">
              Bukti Pendukung Tambahan (Opsional)
            </label>
            <textarea
              id="claim-evidence-textarea"
              rows={2}
              value={buktiKepemilikan}
              onChange={(e) => setBuktiKepemilikan(e.target.value)}
              placeholder="Misal: Nomor STNK (untuk kunci motor), nomor nota pembelian, struk, atau link foto bersama barang..."
              className="w-full px-3.5 py-2.5 bg-[#fbfaf8] border border-[#e2ddd1] rounded-xl text-xs sm:text-sm text-[#0f172a] placeholder-[#94a3b8] focus:outline-none focus:ring-2 focus:ring-[#3b82f6]"
            />
          </div>

          {/* Notice: Manual Verification */}
          <div className="p-3 rounded-xl bg-[#eff6ff] border border-[#bfdbfe] text-[11px] text-[#1e3a8a] flex items-start gap-2">
            <Building2 className="w-4 h-4 text-[#1e3a8a] flex-shrink-0 mt-0.5" />
            <div>
              <strong>Alur Selanjutnya:</strong> Klaim ini akan diperiksa manual oleh admin pengelola. Jika sesuai, status klaim akan <strong>Disetujui</strong> dan Anda dapat mengambil barang langsung di Posko Pusat (Gedung Rektorat Lt. 1) dengan menunjukkan KTM/identitas.
            </div>
          </div>

          {errors.general && (
            <p className="text-xs text-[#dc2626] font-semibold">{errors.general}</p>
          )}

          {/* Action Buttons */}
          <div className="pt-2 flex items-center justify-end gap-3 border-t border-[#f1ede2]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl border border-[#e2ddd1] bg-white text-xs font-bold text-[#0f172a] hover:bg-[#ebe6db] transition-colors"
            >
              Batal
            </button>
            <button
              id="claim-submit-btn"
              type="submit"
              disabled={submitting}
              className="px-6 py-2.5 rounded-xl bg-[#1e3a8a] hover:bg-[#172554] text-white text-xs sm:text-sm font-bold shadow-xs transition-transform active:scale-95 flex items-center gap-2"
            >
              <CheckCircle2 className="w-4 h-4 text-[#93c5fd]" />
              <span>{submitting ? 'Mengirim...' : 'Kirim Pengajuan Klaim'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
