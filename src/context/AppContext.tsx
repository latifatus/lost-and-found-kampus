import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import {
  User,
  Report,
  Claim,
  AppNotification,
  ReturnRecord,
  ViewTab,
  ReportType,
  ItemCategory,
  CampusLocation,
} from '../types';
import { api } from '../services/api';

interface ActionResult {
  success: boolean;
  message: string;
}

interface AppContextType {
  // Auth state
  currentUser: User | null;
  isCheckingSession: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; message: string }>;
  register: (data: {
    nama: string;
    email: string;
    password: string;
    nim?: string;
    prodi?: string;
    telepon?: string;
  }) => Promise<{ success: boolean; message: string }>;
  logout: () => Promise<void>;

  // Navigation & View state
  currentTab: ViewTab;
  setCurrentTab: (tab: ViewTab) => void;
  browseQuery: string;
  setBrowseQuery: (query: string) => void;
  browseCategory: string;
  setBrowseCategory: (cat: string) => void;
  selectedReport: Report | null;
  setSelectedReport: (report: Report | null) => void;
  claimTargetReport: Report | null;
  setClaimTargetReport: (report: Report | null) => void;
  showAuthModal: boolean;
  setShowAuthModal: (show: boolean) => void;
  authModalMode: 'login' | 'register';
  setAuthModalMode: (mode: 'login' | 'register') => void;

  // Data collections
  reports: Report[];
  claims: Claim[];
  notifications: AppNotification[];
  returns: ReturnRecord[];

  // Sync actions
  refreshData: (force?: boolean) => Promise<void>;
  refreshNotifications: () => Promise<void>;

  // User Actions
  createReport: (reportData: {
    tipe_laporan: ReportType;
    nama_barang: string;
    kategori: ItemCategory;
    foto: File | null;
    foto_url?: string;
    deskripsi: string;
    lokasi: CampusLocation | string;
    detail_lokasi?: string;
    latitude?: number;
    longitude?: number;
    gps_accuracy?: number;
    lokasi_gps_tercatat?: boolean;
    tanggal: string;
    waktu: string;
    ciri_khusus: string;
  }) => Promise<{ success: boolean; reportId: string; message: string }>;
  deleteReport: (id: string) => Promise<ActionResult>;
  completeLostReport: (id: string) => Promise<ActionResult>;
  createClaim: (claimData: {
    report_id: string;
    alasan: string;
    jawaban_verifikasi: string;
    bukti_kepemilikan?: string;
  }) => Promise<ActionResult>;
  cancelClaim: (claimId: string) => Promise<ActionResult>;

  // Admin Actions
  adminReceivePhysicalItem: (reportId: string) => Promise<ActionResult>;
  adminVerifyReport: (reportId: string, approved: boolean, reason?: string) => Promise<ActionResult>;
  adminProcessClaim: (claimId: string, approved: boolean, reason?: string) => Promise<ActionResult>;
  adminCompleteHandover: (data: {
    report_id: string;
    claim_id: string;
    nama_pemilik: string;
    nomor_identitas: string;
    catatan?: string;
  }) => Promise<ActionResult>;

  // Notifications
  unreadNotificationCount: number;
  markNotificationAsRead: (id: string) => Promise<void>;
  markAllNotificationsAsRead: () => Promise<void>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const normalizeNotification = (notif: AppNotification): AppNotification => ({
  ...notif,
  id: String(notif.id),
  user_id: String(notif.user_id),
  dibaca: Boolean(notif.dibaca),
  report_id: notif.report_id != null ? String(notif.report_id) : null,
  claim_id: notif.claim_id != null ? String(notif.claim_id) : null,
});

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Current logged in user — autentikasi ditentukan oleh backend
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isCheckingSession, setIsCheckingSession] = useState(true);

  // Data collections — seluruhnya bersumber dari Laravel API / MySQL
  const [reports, setReports] = useState<Report[]>([]);
  const [claims, setClaims] = useState<Claim[]>([]);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [returns, setReturns] = useState<ReturnRecord[]>([]);

  // Refs to prevent concurrent request pileups and race conditions on login/logout
  const isRefreshingRef = useRef(false);
  const lastRefreshAtRef = useRef(0);
  const backgroundRefreshTimerRef = useRef<number | null>(null);
  const sessionVersionRef = useRef(0);
  const refreshAbortControllerRef = useRef<AbortController | null>(null);

  // UI state
  const [currentTab, setCurrentTab] = useState<ViewTab>('home');
  const [browseQuery, setBrowseQuery] = useState<string>('');
  const [browseCategory, setBrowseCategory] = useState<string>('Semua');
  const [selectedReport, setSelectedReport] = useState<Report | null>(null);
  const [claimTargetReport, setClaimTargetReport] = useState<Report | null>(null);
  const [showAuthModal, setShowAuthModal] = useState<boolean>(false);
  const [authModalMode, setAuthModalMode] = useState<'login' | 'register'>('login');

  const cancelPendingRefresh = useCallback(() => {
    if (backgroundRefreshTimerRef.current !== null) {
      window.clearTimeout(backgroundRefreshTimerRef.current);
      backgroundRefreshTimerRef.current = null;
    }
    if (refreshAbortControllerRef.current) {
      refreshAbortControllerRef.current.abort();
      refreshAbortControllerRef.current = null;
    }
    isRefreshingRef.current = false;
  }, []);

  const refreshNotifications = useCallback(async () => {
    if (!currentUser || !api.getToken()) {
      setNotifications([]);
      return;
    }

    const myVersion = sessionVersionRef.current;
    try {
      const response = await api.getNotifications();
      if (sessionVersionRef.current !== myVersion) return;
      const list = Array.isArray(response.data) ? response.data.map(normalizeNotification) : [];
      setNotifications(list);
    } catch (error) {
      if (error instanceof Error && error.name === 'RequestAbortedError') return;
      console.error('Gagal memuat notifikasi dari Laravel:', error);
    }
  }, [currentUser]);

  const refreshData = useCallback(
    async (force = false) => {
      if (isRefreshingRef.current) {
        if (!force) return;
        if (refreshAbortControllerRef.current) {
          refreshAbortControllerRef.current.abort();
          refreshAbortControllerRef.current = null;
        }
        isRefreshingRef.current = false;
      }

      const now = Date.now();
      if (!force && now - lastRefreshAtRef.current < 3000) return;

      const myVersion = sessionVersionRef.current;
      const controller = new AbortController();
      refreshAbortControllerRef.current = controller;
      isRefreshingRef.current = true;

      try {
        const reportsResponse =
          currentUser?.role === 'admin'
            ? await api.getAdminReports(undefined, controller.signal)
            : await api.getReports(undefined, controller.signal);

        if (controller.signal.aborted || sessionVersionRef.current !== myVersion) return;
        setReports(Array.isArray(reportsResponse.data) ? reportsResponse.data : []);

        if (!currentUser || !api.getToken()) {
          setClaims([]);
          setNotifications([]);
          setReturns([]);
          lastRefreshAtRef.current = Date.now();
          return;
        }

        // Sequential GETs avoid stalling single-threaded php artisan serve on Windows
        const claimsResponse = await api.getClaims(undefined, controller.signal);
        if (controller.signal.aborted || sessionVersionRef.current !== myVersion) return;
        setClaims(Array.isArray(claimsResponse.data) ? claimsResponse.data : []);

        const notificationsResponse = await api.getNotifications(controller.signal);
        if (controller.signal.aborted || sessionVersionRef.current !== myVersion) return;
        setNotifications(
          Array.isArray(notificationsResponse.data)
            ? notificationsResponse.data.map(normalizeNotification)
            : []
        );

        if (currentUser.role === 'admin') {
          const handoversResponse = await api.getHandovers(controller.signal);
          if (controller.signal.aborted || sessionVersionRef.current !== myVersion) return;
          setReturns(Array.isArray(handoversResponse.data) ? handoversResponse.data : []);
        } else {
          setReturns([]);
        }

        lastRefreshAtRef.current = Date.now();
      } catch (error) {
        if (
          controller.signal.aborted ||
          (error instanceof Error && error.name === 'RequestAbortedError')
        ) {
          return;
        }
        console.error('Gagal menyinkronkan data dari Laravel:', error);
      } finally {
        if (refreshAbortControllerRef.current === controller) {
          refreshAbortControllerRef.current = null;
          isRefreshingRef.current = false;
        }
      }
    },
    [currentUser]
  );

  const scheduleBackgroundRefresh = useCallback(() => {
    if (backgroundRefreshTimerRef.current !== null) {
      window.clearTimeout(backgroundRefreshTimerRef.current);
    }
    backgroundRefreshTimerRef.current = window.setTimeout(() => {
      backgroundRefreshTimerRef.current = null;
      void refreshData(true);
    }, 150);
  }, [refreshData]);

  useEffect(() => {
    return () => {
      cancelPendingRefresh();
    };
  }, [cancelPendingRefresh]);

  // Pulihkan sesi login dari token yang tersimpan
  useEffect(() => {
    let isMounted = true;

    const restoreSession = async () => {
      const token = api.getToken();

      if (!token) {
        if (isMounted) {
          setIsCheckingSession(false);
        }
        return;
      }

      try {
        const response = await api.getCurrentUser();

        if (isMounted) {
          setCurrentUser(response.user);

          if (response.user.role === 'admin') {
            setCurrentTab('admin');
          } else {
            setCurrentTab('home');
          }
        }
      } catch (error) {
        console.error('Gagal memulihkan sesi login:', error);

        if (isMounted) {
          api.setToken(null);
          setCurrentUser(null);
        }
      } finally {
        if (isMounted) {
          setIsCheckingSession(false);
        }
      }
    };

    restoreSession();

    return () => {
      isMounted = false;
    };
  }, []);

  // Load reports, claims, notifications, and handovers when session state is ready or user changes
  useEffect(() => {
    if (isCheckingSession) return;
    void refreshData(true);
  }, [isCheckingSession, refreshData]);

  // Auto-sync across Admin & Mahasiswa tabs/windows when logged in
  useEffect(() => {
    if (isCheckingSession || !currentUser) return;

    const handleWindowFocus = () => {
      void refreshData(false);
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        void refreshData(false);
      }
    };

    window.addEventListener('focus', handleWindowFocus);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    const intervalId = window.setInterval(() => {
      if (document.visibilityState === 'visible' && !isRefreshingRef.current) {
        void refreshData(true);
      }
    }, 20000);

    return () => {
      window.removeEventListener('focus', handleWindowFocus);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.clearInterval(intervalId);
    };
  }, [isCheckingSession, currentUser, refreshData]);

  // Auth functions
  const login = async (email: string, password: string) => {
    try {
      const response = await api.login(email.trim().toLowerCase(), password);

      sessionVersionRef.current += 1;
      cancelPendingRefresh();
      api.setToken(response.token);
      setCurrentUser(response.user);
      setShowAuthModal(false);

      if (response.user.role === 'admin') {
        setCurrentTab('admin');
      } else {
        setCurrentTab('home');
      }

      return {
        success: true,
        message: `Selamat datang kembali, ${response.user.nama}!`,
      };
    } catch (error) {
      return {
        success: false,
        message:
          error instanceof Error ? error.message : 'Login gagal. Silakan coba lagi.',
      };
    }
  };

  const register = async (data: {
    nama: string;
    email: string;
    password: string;
    nim?: string;
    prodi?: string;
    telepon?: string;
  }): Promise<{ success: boolean; message: string }> => {
    try {
      const response = await api.register({
        nama: data.nama.trim(),
        email: data.email.trim().toLowerCase(),
        password: data.password,
        nim: data.nim?.trim(),
        prodi: data.prodi?.trim(),
        telepon: data.telepon?.trim(),
      });

      sessionVersionRef.current += 1;
      cancelPendingRefresh();
      api.setToken(response.token);
      setCurrentUser(response.user);
      setShowAuthModal(false);
      setCurrentTab('home');

      return {
        success: true,
        message: 'Pendaftaran berhasil! Anda sudah masuk ke akun.',
      };
    } catch (error) {
      return {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : 'Pendaftaran gagal. Silakan coba lagi.',
      };
    }
  };

  const logout = async () => {
    sessionVersionRef.current += 1;
    cancelPendingRefresh();
    try {
      await api.logout();
    } catch (error) {
      console.error('Gagal menghubungi server saat logout:', error);
    } finally {
      api.setToken(null);
      setCurrentUser(null);
      setClaims([]);
      setNotifications([]);
      setReturns([]);
      setSelectedReport(null);
      setClaimTargetReport(null);
      setCurrentTab('home');
      setShowAuthModal(true);
    }
  };

  // Create report — update state langsung dari respons server lalu sinkronkan di background
  const createReport = async (reportData: {
    tipe_laporan: ReportType;
    nama_barang: string;
    kategori: ItemCategory;
    foto: File | null;
    foto_url?: string;
    deskripsi: string;
    lokasi: CampusLocation | string;
    detail_lokasi?: string;
    latitude?: number;
    longitude?: number;
    gps_accuracy?: number;
    lokasi_gps_tercatat?: boolean;
    tanggal: string;
    waktu: string;
    ciri_khusus: string;
  }): Promise<{ success: boolean; reportId: string; message: string }> => {
    if (!currentUser) {
      return {
        success: false,
        reportId: '',
        message: 'Silakan login terlebih dahulu untuk membuat laporan.',
      };
    }

    try {
      const formData = new FormData();
      formData.append('tipe_laporan', reportData.tipe_laporan);
      formData.append('nama_barang', reportData.nama_barang.trim());
      formData.append('kategori', reportData.kategori);
      formData.append('deskripsi', reportData.deskripsi.trim());
      formData.append('lokasi', String(reportData.lokasi));
      formData.append('detail_lokasi', reportData.detail_lokasi?.trim() || '');
      formData.append('tanggal', reportData.tanggal);
      formData.append('waktu', reportData.waktu.trim());
      formData.append('ciri_khusus', reportData.ciri_khusus.trim());
      formData.append('lokasi_gps_tercatat', reportData.lokasi_gps_tercatat ? '1' : '0');

      if (reportData.latitude !== undefined) formData.append('latitude', String(reportData.latitude));
      if (reportData.longitude !== undefined) formData.append('longitude', String(reportData.longitude));
      if (reportData.gps_accuracy !== undefined) formData.append('gps_accuracy', String(reportData.gps_accuracy));

      if (reportData.foto) {
        formData.append('foto', reportData.foto);
      } else if (reportData.foto_url) {
        // ReportController mendukung URL foto representasi melalui foto_url.
        formData.append('foto_url', reportData.foto_url);
      }

      const response = await api.createReport(formData);
      const serverReport = response.data as Report;
      const reportId = String(serverReport.id);

      const createdReport: Report = {
        ...serverReport,
        id: reportId,
        user_id: serverReport.user_id ?? currentUser.id,
        user_nama: serverReport.user_nama ?? currentUser.nama,
        user_email: serverReport.user_email ?? currentUser.email,
      };

      setReports((prev) => [
        createdReport,
        ...prev.filter((item) => String(item.id) !== reportId),
      ]);

      scheduleBackgroundRefresh();

      return {
        success: true,
        reportId,
        message:
          response.message ||
          (reportData.tipe_laporan === 'ditemukan'
            ? 'Laporan berhasil dibuat. Silakan serahkan barang fisik ke Posko Lost & Found Kampus.'
            : 'Laporan berhasil dibuat dan sedang menunggu verifikasi admin.'),
      };
    } catch (error) {
      console.error('Gagal membuat laporan melalui Laravel:', error);
      return {
        success: false,
        reportId: '',
        message:
          error instanceof Error
            ? error.message
            : 'Laporan gagal dikirim. Silakan coba lagi.',
      };
    }
  };

  const deleteReport = async (id: string): Promise<ActionResult> => {
    try {
      const response = await api.deleteReport(String(id));
      setReports((prev) => prev.filter((rep) => String(rep.id) !== String(id)));
      setSelectedReport((prev) => (prev && String(prev.id) === String(id) ? null : prev));
      scheduleBackgroundRefresh();

      return {
        success: true,
        message: response.message || 'Laporan berhasil dihapus.',
      };
    } catch (error) {
      return {
        success: false,
        message:
          error instanceof Error ? error.message : 'Gagal menghapus laporan.',
      };
    }
  };

  const completeLostReport = async (id: string): Promise<ActionResult> => {
    try {
      const response = await api.completeLostReport(String(id));
      const updatedReport = response.data;

      setReports((prev) =>
        prev.map((rep) =>
          String(rep.id) === String(id) ? { ...rep, ...updatedReport } : rep
        )
      );
      setSelectedReport((prev) =>
        prev && String(prev.id) === String(id)
          ? { ...prev, ...updatedReport }
          : prev
      );
      scheduleBackgroundRefresh();

      return {
        success: true,
        message: response.message || 'Laporan kehilangan berhasil ditandai selesai.',
      };
    } catch (error) {
      return {
        success: false,
        message:
          error instanceof Error ? error.message : 'Gagal menyelesaikan laporan.',
      };
    }
  };

  // Flow Claim submission by user -> Laravel API
  const createClaim = async (claimData: {
    report_id: string;
    alasan: string;
    jawaban_verifikasi: string;
    bukti_kepemilikan?: string;
  }): Promise<ActionResult> => {
    if (!currentUser) {
      return { success: false, message: 'Harap login terlebih dahulu untuk mengajukan klaim.' };
    }

    try {
      const response = await api.createClaim({
        report_id: String(claimData.report_id),
        alasan: claimData.alasan.trim(),
        jawaban_verifikasi: claimData.jawaban_verifikasi.trim(),
        bukti_kepemilikan: claimData.bukti_kepemilikan?.trim() || undefined,
      });

      const createdClaim = response.data;
      setClaims((prev) => [
        createdClaim,
        ...prev.filter((c) => String(c.id) !== String(createdClaim.id)),
      ]);
      setReports((prev) =>
        prev.map((r) =>
          String(r.id) === String(claimData.report_id)
            ? { ...r, status: 'Dalam Proses Klaim' }
            : r
        )
      );

      scheduleBackgroundRefresh();

      return {
        success: true,
        message:
          response.message ||
          'Klaim berhasil diajukan! Pantau statusnya di menu Klaim Saya.',
      };
    } catch (error) {
      return {
        success: false,
        message:
          error instanceof Error ? error.message : 'Gagal mengajukan klaim.',
      };
    }
  };

  // Flow Claim Cancellation by User or Admin -> Laravel API
  const cancelClaim = async (claimId: string): Promise<ActionResult> => {
    try {
      const targetClaim = claims.find((c) => String(c.id) === String(claimId));
      const response = await api.cancelClaim(String(claimId));

      setClaims((prev) =>
        prev.map((c) =>
          String(c.id) === String(claimId) ? { ...c, status: 'Dibatalkan' } : c
        )
      );
      if (targetClaim) {
        setReports((prev) =>
          prev.map((r) =>
            String(r.id) === String(targetClaim.report_id)
              ? { ...r, status: 'Aktif' }
              : r
          )
        );
      }

      scheduleBackgroundRefresh();

      return {
        success: true,
        message: response.message || 'Pengajuan klaim berhasil dibatalkan.',
      };
    } catch (error) {
      return {
        success: false,
        message:
          error instanceof Error ? error.message : 'Gagal membatalkan klaim.',
      };
    }
  };

  // ADMIN ACTION: Receive physical item -> Laravel API
  const adminReceivePhysicalItem = async (reportId: string): Promise<ActionResult> => {
    try {
      const response = await api.receivePhysicalItem(String(reportId));
      const updatedReport = response.data;

      setReports((prev) =>
        prev.map((r) =>
          String(r.id) === String(reportId) ? { ...r, ...updatedReport } : r
        )
      );
      setSelectedReport((prev) =>
        prev && String(prev.id) === String(reportId)
          ? { ...prev, ...updatedReport }
          : prev
      );

      scheduleBackgroundRefresh();

      return {
        success: true,
        message: response.message || 'Penerimaan fisik barang berhasil dicatat di Posko.',
      };
    } catch (error) {
      return {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : 'Gagal mencatat penerimaan barang fisik.',
      };
    }
  };

  // ADMIN ACTION: Verify report melalui Laravel API
  const adminVerifyReport = async (
    reportId: string,
    approved: boolean,
    reason?: string
  ): Promise<ActionResult> => {
    try {
      const response = await api.verifyReport(String(reportId), approved, reason);
      const updatedReport = response.data;

      setReports((prev) =>
        prev.map((report) =>
          String(report.id) === String(reportId)
            ? { ...report, ...updatedReport }
            : report
        )
      );

      setSelectedReport((prev) =>
        prev && String(prev.id) === String(reportId)
          ? { ...prev, ...updatedReport }
          : prev
      );

      scheduleBackgroundRefresh();

      return {
        success: true,
        message: response.message || 'Verifikasi laporan berhasil diproses.',
      };
    } catch (error) {
      console.error('Gagal memverifikasi laporan:', error);
      return {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : 'Gagal memproses verifikasi laporan.',
      };
    }
  };

  // ADMIN ACTION: Process Claim -> Laravel API
  const adminProcessClaim = async (
    claimId: string,
    approved: boolean,
    reason?: string
  ): Promise<ActionResult> => {
    try {
      const response = await api.processClaim(String(claimId), approved, reason);
      const updatedClaim = response.data;

      setClaims((prev) =>
        prev.map((c) =>
          String(c.id) === String(claimId) ? { ...c, ...updatedClaim } : c
        )
      );
      setReports((prev) =>
        prev.map((r) =>
          String(r.id) === String(updatedClaim.report_id)
            ? { ...r, status: approved ? 'Menunggu Pengambilan' : 'Aktif' }
            : r
        )
      );

      scheduleBackgroundRefresh();

      return {
        success: true,
        message: response.message || 'Status klaim berhasil diperbarui.',
      };
    } catch (error) {
      return {
        success: false,
        message:
          error instanceof Error ? error.message : 'Gagal memproses klaim.',
      };
    }
  };

  // ADMIN ACTION: Complete Handover / Pengambilan -> Laravel API
  const adminCompleteHandover = async (data: {
    report_id: string;
    claim_id: string;
    nama_pemilik: string;
    nomor_identitas: string;
    catatan?: string;
  }): Promise<ActionResult> => {
    try {
      const response = await api.completeHandover({
        report_id: String(data.report_id),
        claim_id: String(data.claim_id),
        nama_pemilik: data.nama_pemilik.trim(),
        nomor_identitas: data.nomor_identitas.trim(),
        catatan: data.catatan?.trim(),
      });

      const createdRecord = response.data;
      const completedLostIds = new Set(
        (response.completed_lost_report_ids || []).map((id) => String(id))
      );

      setReturns((prev) => [
        createdRecord,
        ...prev.filter((rec) => String(rec.id) !== String(createdRecord.id)),
      ]);
      setReports((prev) =>
        prev.map((r) =>
          String(r.id) === String(data.report_id) || completedLostIds.has(String(r.id))
            ? { ...r, status: 'Selesai' }
            : r
        )
      );
      setClaims((prev) =>
        prev.map((c) =>
          String(c.id) === String(data.claim_id) ? { ...c, status: 'Selesai' } : c
        )
      );
      setSelectedReport((prev) =>
        prev &&
        (String(prev.id) === String(data.report_id) || completedLostIds.has(String(prev.id)))
          ? { ...prev, status: 'Selesai' }
          : prev
      );

      scheduleBackgroundRefresh();

      return {
        success: true,
        message: response.message || 'Serah terima barang berhasil dicatat.',
      };
    } catch (error) {
      return {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : 'Gagal mencatat serah terima barang.',
      };
    }
  };

  // Notifications helpers
  const unreadNotificationCount = notifications.filter((n) => !n.dibaca).length;

  const markNotificationAsRead = async (id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (String(n.id) === String(id) ? { ...n, dibaca: true } : n))
    );
    try {
      await api.markNotificationRead(String(id));
    } catch (error) {
      console.error('Gagal menandai notifikasi dibaca:', error);
      await refreshNotifications();
    }
  };

  const markAllNotificationsAsRead = async () => {
    if (!currentUser) return;
    setNotifications((prev) => prev.map((n) => ({ ...n, dibaca: true })));
    try {
      await api.markAllNotificationsRead();
    } catch (error) {
      console.error('Gagal menandai semua notifikasi dibaca:', error);
      await refreshNotifications();
    }
  };

  return (
    <AppContext.Provider
      value={{
        currentUser,
        isCheckingSession,
        login,
        register,
        logout,
        currentTab,
        setCurrentTab,
        browseQuery,
        setBrowseQuery,
        browseCategory,
        setBrowseCategory,
        selectedReport,
        setSelectedReport,
        claimTargetReport,
        setClaimTargetReport,
        showAuthModal,
        setShowAuthModal,
        authModalMode,
        setAuthModalMode,
        reports,
        claims,
        notifications,
        returns,
        refreshData,
        refreshNotifications,
        createReport,
        deleteReport,
        completeLostReport,
        createClaim,
        cancelClaim,
        adminReceivePhysicalItem,
        adminVerifyReport,
        adminProcessClaim,
        adminCompleteHandover,
        unreadNotificationCount,
        markNotificationAsRead,
        markAllNotificationsAsRead,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
