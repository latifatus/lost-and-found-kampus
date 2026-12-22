import React, { useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { api } from '../../services/api';
import {
  X,
  Bell,
  CheckCheck,
  CheckCircle2,
  AlertCircle,
  Info,
  Clock,
  ExternalLink,
} from 'lucide-react';
import { Report } from '../../types';

interface NotificationsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectReport: (report: Report) => void;
}

export const NotificationsModal: React.FC<NotificationsModalProps> = ({
  isOpen,
  onClose,
  onSelectReport,
}) => {
  const {
    currentUser,
    notifications,
    reports,
    refreshNotifications,
    markNotificationAsRead,
    markAllNotificationsAsRead,
    setCurrentTab,
  } = useApp();

  useEffect(() => {
    if (isOpen && currentUser) {
      void refreshNotifications();
    }
  }, [isOpen, currentUser, refreshNotifications]);

  if (!isOpen) return null;

  const userNotifications = currentUser ? notifications : [];

  const handleNotificationClick = async (notif: (typeof notifications)[number]) => {
    void markNotificationAsRead(notif.id);
    if (notif.report_id) {
      const rep = reports.find((r) => String(r.id) === String(notif.report_id));
      if (rep) {
        onSelectReport(rep);
        onClose();
        return;
      }
      try {
        const detail = await api.getReportDetail(String(notif.report_id));
        if (detail?.data) {
          onSelectReport(detail.data);
          onClose();
          return;
        }
      } catch (error) {
        console.error('Gagal mengambil detail laporan dari notifikasi:', error);
      }
    }
    if (notif.claim_id) {
      if (currentUser?.role === 'admin') {
        setCurrentTab('admin');
      } else {
        setCurrentTab('my-claims');
      }
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-[#0f172a]/60 backdrop-blur-xs overflow-y-auto animate-in fade-in">
      <div
        className="bg-white w-full max-w-lg rounded-2xl sm:rounded-3xl border border-[#e2ddd1] shadow-2xl overflow-hidden my-auto flex flex-col max-h-[85vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-[#f1ede2] bg-[#f8f6f0] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Bell className="w-5 h-5 text-[#1e3a8a]" />
            <h2 className="text-base font-bold text-[#0f172a]">
              Notifikasi Sistem ({userNotifications.length})
            </h2>
          </div>

          <div className="flex items-center gap-2">
            {userNotifications.some((n) => !n.dibaca) && (
              <button
                onClick={markAllNotificationsAsRead}
                className="text-xs text-[#1e3a8a] font-bold hover:underline flex items-center gap-1 mr-2"
              >
                <CheckCheck className="w-3.5 h-3.5" />
                <span>Tandai Semua Dibaca</span>
              </button>
            )}

            <button
              onClick={onClose}
              className="p-1.5 text-[#64748b] hover:text-[#0f172a] hover:bg-[#ebe6db] rounded-xl transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Scrollable list */}
        <div className="p-4 overflow-y-auto divide-y divide-[#f1ede2]">
          {userNotifications.length > 0 ? (
            userNotifications.map((n) => (
              <div
                key={n.id}
                onClick={() => handleNotificationClick(n)}
                className={`py-3.5 px-3 rounded-xl transition-colors cursor-pointer flex gap-3 ${
                  n.dibaca ? 'hover:bg-[#f8f6f0]' : 'bg-[#eff6ff]/70 hover:bg-[#eff6ff]'
                }`}
              >
                {/* Icon based on notification type */}
                <div className="mt-0.5 flex-shrink-0">
                  {n.tipe === 'success' ? (
                    <div className="w-8 h-8 rounded-full bg-[#eff6ff] text-[#1d4ed8] flex items-center justify-center">
                      <CheckCircle2 className="w-4 h-4" />
                    </div>
                  ) : n.tipe === 'alert' ? (
                    <div className="w-8 h-8 rounded-full bg-[#fef2f2] text-[#dc2626] flex items-center justify-center">
                      <AlertCircle className="w-4 h-4" />
                    </div>
                  ) : n.tipe === 'warning' ? (
                    <div className="w-8 h-8 rounded-full bg-[#fffbeb] text-[#d97706] flex items-center justify-center">
                      <Clock className="w-4 h-4" />
                    </div>
                  ) : (
                    <div className="w-8 h-8 rounded-full bg-[#f8f6f0] text-[#1e3a8a] flex items-center justify-center">
                      <Info className="w-4 h-4" />
                    </div>
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-1">
                    <h4 className={`text-xs font-bold truncate ${n.dibaca ? 'text-[#64748b]' : 'text-[#0f172a]'}`}>
                      {n.judul}
                    </h4>
                    {!n.dibaca && (
                      <span className="w-2 h-2 rounded-full bg-[#2563eb] flex-shrink-0" />
                    )}
                  </div>
                  <p className="text-xs text-[#64748b] mt-0.5 leading-relaxed">
                    {n.pesan}
                  </p>
                  <div className="text-[10px] text-[#94a3b8] mt-1.5 flex items-center justify-between">
                    <span>
                      {new Date(n.created_at).toLocaleDateString('id-ID', {
                        day: 'numeric',
                        month: 'short',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                    {(n.report_id || n.claim_id) && (
                      <span className="text-[#1e3a8a] font-bold flex items-center gap-1 hover:underline">
                        Lihat Data <ExternalLink className="w-3 h-3" />
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="p-8 text-center text-xs text-[#64748b]">
              Belum ada notifikasi untuk akun Anda.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
