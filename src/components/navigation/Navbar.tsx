import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'motion/react';
import { useApp } from '../../context/AppContext';
import { Logo } from '../common/Logo';
import {
  Search,
  PlusCircle,
  FileText,
  ShieldCheck,
  Bell,
  User as UserIcon,
  LogOut,
  ChevronDown,
  Menu,
  X,
  Compass,
  Info,
} from 'lucide-react';

interface NavbarProps {
  onOpenNotifications: () => void;
  onOpenReportModal: (type?: 'hilang' | 'ditemukan') => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  onOpenNotifications,
  onOpenReportModal,
}) => {
  const {
    currentUser,
    isCheckingSession,
    currentTab,
    setCurrentTab,
    logout,
    setShowAuthModal,
    setAuthModalMode,
    unreadNotificationCount,
  } = useApp();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleNav = (tab: any) => {
    setCurrentTab(tab);
    setMobileMenuOpen(false);
    setProfileDropdownOpen(false);
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && mobileMenuOpen) {
        setMobileMenuOpen(false);
      }
    };
    if (mobileMenuOpen) {
      window.addEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [mobileMenuOpen]);

  return (
    <header className="sticky top-0 z-40 bg-[#f8f6f0]/95 backdrop-blur-md border-b border-[#e2ddd1] shadow-xs transition-all">
      {/* Top Banner Notice - only on desktop screens to keep mobile interface clean & uncluttered */}
      <div className="hidden lg:flex bg-[#0f1f38] text-[#e2e8f0] text-xs py-1.5 px-4 text-center items-center justify-center border-b border-[#1c335a]">
        <div className="flex items-center gap-1.5 mx-auto font-medium">
          <Info className="w-3.5 h-3.5 text-[#93c5fd]" />
          <span>Posko Pengelola Lost &amp; Found: Gedung Rektorat Lt. 1 (Biro Kemahasiswaan) • Jam Operasional: 08.00 - 16.00 WIB</span>
        </div>
      </div>

      {/* Main Navbar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20">
          {/* Logo */}
          <button
            id="nav-logo-btn"
            onClick={() => handleNav('home')}
            className="flex items-center text-left flex-shrink-0 focus:outline-none focus:ring-2 focus:ring-[#3b82f6] rounded-xl p-1 -ml-1 transition-transform active:scale-95"
          >
            <Logo size="md" />
          </button>

          {/* Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center gap-0.5 xl:gap-1.5">
            <button
              id="nav-home-btn"
              onClick={() => handleNav('home')}
              className={`px-2.5 xl:px-3 py-2 rounded-xl text-[13px] xl:text-sm font-semibold whitespace-nowrap flex-shrink-0 transition-colors ${
                currentTab === 'home'
                  ? 'bg-[#1e3a8a] text-white shadow-xs'
                  : 'text-[#334155] hover:text-[#0f172a] hover:bg-[#ebe6db]'
              }`}
            >
              Beranda
            </button>

            <button
              id="nav-browse-btn"
              onClick={() => handleNav('browse')}
              className={`px-2.5 xl:px-3 py-2 rounded-xl text-[13px] xl:text-sm font-semibold whitespace-nowrap flex-shrink-0 transition-colors flex items-center gap-1.5 ${
                currentTab === 'browse'
                  ? 'bg-[#1e3a8a] text-white shadow-xs'
                  : 'text-[#334155] hover:text-[#0f172a] hover:bg-[#ebe6db]'
              }`}
            >
              <Search className="w-4 h-4 flex-shrink-0" />
              <span>Cari Barang</span>
            </button>

            {/* Quick Lapor Modal Trigger */}
            <div className="relative group flex-shrink-0">
              <button
                id="nav-report-menu-btn"
                className={`px-2.5 xl:px-3 py-2 rounded-xl text-[13px] xl:text-sm font-semibold whitespace-nowrap flex-shrink-0 transition-colors flex items-center gap-1.5 ${
                  currentTab === 'report-lost' || currentTab === 'report-found'
                    ? 'bg-[#1e3a8a] text-white'
                    : 'text-[#334155] hover:text-[#0f172a] hover:bg-[#ebe6db]'
                }`}
              >
                <PlusCircle className="w-4 h-4 text-[#3b82f6] flex-shrink-0" />
                <span>Buat Laporan</span>
                <ChevronDown className="w-3.5 h-3.5 text-[#64748b] flex-shrink-0" />
              </button>

              {/* Dropdown Menu for Report */}
              <div className="absolute left-0 mt-1 w-60 bg-white rounded-2xl shadow-xl border border-[#e2ddd1] p-1.5 hidden group-hover:block transition-all z-30 animate-in fade-in">
                <button
                  id="dropdown-report-lost-btn"
                  onClick={() => {
                    onOpenReportModal('hilang');
                  }}
                  className="w-full text-left px-3 py-2.5 rounded-xl text-xs text-[#0f172a] hover:bg-[#fef2f2] flex items-center gap-2.5 font-medium transition-colors group/item"
                >
                  <div className="w-2.5 h-2.5 rounded-full bg-[#dc2626] flex-shrink-0" />
                  <div>
                    <div className="font-bold text-xs text-[#0f172a] group-hover/item:text-[#dc2626]">Lapor Barang Hilang</div>
                    <div className="text-[11px] text-[#64748b]">Kehilangan barang di kampus</div>
                  </div>
                </button>
                <button
                  id="dropdown-report-found-btn"
                  onClick={() => {
                    onOpenReportModal('ditemukan');
                  }}
                  className="w-full text-left px-3 py-2.5 rounded-xl text-xs text-[#0f172a] hover:bg-[#eff6ff] flex items-center gap-2.5 font-medium border-t border-[#f1ede2] mt-1 transition-colors group/item"
                >
                  <div className="w-2.5 h-2.5 rounded-full bg-[#2563eb] flex-shrink-0" />
                  <div>
                    <div className="font-bold text-xs text-[#0f172a] group-hover/item:text-[#2563eb]">Lapor Barang Ditemukan</div>
                    <div className="text-[11px] text-[#64748b]">Menemukan barang orang lain</div>
                  </div>
                </button>
              </div>
            </div>

            {/* Standalone Klaim Feature */}
            <button
              id="nav-claims-btn"
              onClick={() => handleNav('claims')}
              className={`px-2.5 xl:px-3 py-2 rounded-xl text-[13px] xl:text-sm font-semibold whitespace-nowrap flex-shrink-0 transition-colors flex items-center gap-1.5 ${
                currentTab === 'claims' || currentTab === 'my-claims'
                  ? 'bg-[#1e3a8a] text-white shadow-xs'
                  : 'text-[#334155] hover:text-[#0f172a] hover:bg-[#ebe6db]'
              }`}
            >
              <ShieldCheck className="w-4 h-4 text-[#3b82f6] flex-shrink-0" />
              <span>Klaim</span>
            </button>

            {/* Cara Kerja */}
            <button
              id="nav-how-it-works-btn"
              onClick={() => handleNav('how-it-works')}
              className={`px-2.5 xl:px-3 py-2 rounded-xl text-[13px] xl:text-sm font-semibold whitespace-nowrap flex-shrink-0 transition-colors flex items-center gap-1.5 ${
                currentTab === 'how-it-works'
                  ? 'bg-[#1e3a8a] text-white shadow-xs'
                  : 'text-[#334155] hover:text-[#0f172a] hover:bg-[#ebe6db]'
              }`}
            >
              <Info className="w-4 h-4 text-[#3b82f6] flex-shrink-0" />
              <span>Cara Kerja</span>
            </button>

            {/* If Student / Logged in */}
            {currentUser && currentUser.role === 'user' && (
              <button
                id="nav-my-reports-btn"
                onClick={() => handleNav('my-reports')}
                className={`px-2.5 xl:px-3 py-2 rounded-xl text-[13px] xl:text-sm font-semibold whitespace-nowrap flex-shrink-0 transition-colors flex items-center gap-1.5 ${
                  currentTab === 'my-reports'
                    ? 'bg-[#1e3a8a] text-white shadow-xs'
                    : 'text-[#334155] hover:text-[#0f172a] hover:bg-[#ebe6db]'
                }`}
              >
                <FileText className="w-4 h-4 flex-shrink-0" />
                <span>Laporan Saya</span>
              </button>
            )}

            {/* If Admin */}
            {currentUser && currentUser.role === 'admin' && (
              <button
                id="nav-admin-btn"
                onClick={() => handleNav('admin')}
                className={`px-2.5 xl:px-3.5 py-2 rounded-xl text-[13px] xl:text-sm font-bold whitespace-nowrap flex-shrink-0 transition-colors flex items-center gap-1.5 ${
                  currentTab === 'admin'
                    ? 'bg-[#1e3a8a] text-white shadow-xs'
                    : 'bg-[#ebe6db] text-[#0f172a] hover:bg-[#e2ddd1]'
                }`}
              >
                <ShieldCheck className="w-4 h-4 text-[#93c5fd] flex-shrink-0" />
                <span>Dashboard Admin</span>
                <span className="w-2 h-2 rounded-full bg-[#3b82f6] animate-ping flex-shrink-0" />
              </button>
            )}
          </nav>

          {/* Right Controls: Notifications & Auth/Profile */}
          <div className="flex items-center gap-2 sm:gap-2.5 flex-shrink-0">
            {/* Notifications Bell */}
            <button
              id="navbar-notification-btn"
              onClick={onOpenNotifications}
              className="relative p-2.5 text-[#334155] hover:text-[#0f172a] hover:bg-[#ebe6db] rounded-xl transition-colors focus:outline-none focus:ring-2 focus:ring-[#3b82f6]"
              title="Notifikasi"
              aria-label="Buka Notifikasi"
            >
              <Bell className="w-5 h-5" />
              {unreadNotificationCount > 0 && (
                <span className="absolute top-1.5 right-1.5 w-4 h-4 bg-[#dc2626] text-white text-[10px] font-bold rounded-full flex items-center justify-center shadow-xs">
                  {unreadNotificationCount > 9 ? '9+' : unreadNotificationCount}
                </span>
              )}
            </button>

            {/* Profile or Login/Register */}
            {isCheckingSession ? (
              <div className="h-9 w-[112px]" aria-hidden="true" />
            ) : currentUser ? (
              <div className="relative">
                <button
                  id="user-profile-menu-btn"
                  onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
                  className="flex items-center gap-2 p-1.5 sm:px-3 sm:py-1.5 rounded-xl border border-[#e2ddd1] bg-white hover:bg-[#f8f6f0] text-[#0f172a] transition-colors"
                >
                  <div className="w-7 h-7 rounded-full bg-[#1e3a8a] text-white flex items-center justify-center font-bold text-xs">
                    {currentUser.nama.charAt(0)}
                  </div>
                  <div className="hidden lg:block text-left">
                    <div className="text-xs font-semibold leading-tight truncate max-w-[120px] text-[#0f172a]">
                      {currentUser.nama}
                    </div>
                    <div className="text-[10px] text-[#64748b] capitalize leading-none">
                      {currentUser.role === 'admin' ? 'Pengelola Kampus' : 'Mahasiswa'}
                    </div>
                  </div>
                  <ChevronDown className="w-3.5 h-3.5 text-[#64748b] hidden sm:block" />
                </button>

                {/* Profile dropdown */}
                {profileDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-xl border border-[#e2ddd1] py-2 z-50 animate-in fade-in zoom-in-95">
                    <div className="px-4 py-2.5 border-b border-[#f1ede2]">
                      <div className="text-xs font-bold text-[#0f172a] truncate">{currentUser.nama}</div>
                      <div className="text-[11px] text-[#64748b] truncate">{currentUser.email}</div>
                      {currentUser.nim && (
                        <div className="text-[10px] text-[#64748b] mt-0.5">{currentUser.nim}</div>
                      )}
                    </div>

                    {currentUser.role === 'user' ? (
                      <>
                        <button
                          onClick={() => handleNav('my-reports')}
                          className="w-full text-left px-4 py-2 text-xs text-[#0f172a] hover:bg-[#f8f6f0] flex items-center gap-2"
                        >
                          <FileText className="w-3.5 h-3.5 text-[#3b82f6]" />
                          <span>Laporan Saya</span>
                        </button>
                        <button
                          onClick={() => handleNav('my-claims')}
                          className="w-full text-left px-4 py-2 text-xs text-[#0f172a] hover:bg-[#f8f6f0] flex items-center gap-2"
                        >
                          <ShieldCheck className="w-3.5 h-3.5 text-[#3b82f6]" />
                          <span>Klaim Saya</span>
                        </button>
                      </>
                    ) : (
                      <button
                        onClick={() => handleNav('admin')}
                        className="w-full text-left px-4 py-2 text-xs text-[#0f172a] font-semibold hover:bg-[#f8f6f0] flex items-center gap-2"
                      >
                        <ShieldCheck className="w-3.5 h-3.5 text-[#1e3a8a]" />
                        <span>Panel Admin</span>
                      </button>
                    )}

                    <div className="border-t border-[#f1ede2] my-1" />

                    <button
                      id="navbar-logout-btn"
                      onClick={() => {
                        logout();
                        setProfileDropdownOpen(false);
                      }}
                      className="w-full text-left px-4 py-2 text-xs text-[#dc2626] hover:bg-[#fef2f2] flex items-center gap-2 font-semibold"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Keluar (Logout)</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-1.5 sm:gap-2">
                <button
                  id="nav-login-btn"
                  onClick={() => {
                    setAuthModalMode('login');
                    setShowAuthModal(true);
                  }}
                  className="px-3 py-1.5 rounded-xl text-xs sm:text-sm font-semibold text-[#1e3a8a] hover:bg-[#ebe6db] transition-colors"
                >
                  Masuk
                </button>
                <button
                  id="nav-register-btn"
                  onClick={() => {
                    setAuthModalMode('register');
                    setShowAuthModal(true);
                  }}
                  className="px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-semibold bg-[#1e3a8a] text-white hover:bg-[#172554] shadow-xs transition-colors"
                >
                  Daftar
                </button>
              </div>
            )}

            {/* Hamburger toggle */}
            <button
              id="mobile-menu-toggle-btn"
              onClick={() => setMobileMenuOpen(true)}
              className="p-2 text-[#334155] hover:bg-[#ebe6db] rounded-xl transition-colors focus:outline-none focus:ring-2 focus:ring-[#3b82f6]"
              aria-label="Buka menu navigasi"
              aria-expanded={mobileMenuOpen}
            >
              <Menu className="w-5 h-5 sm:w-6 sm:h-6" />
            </button>
          </div>
        </div>
      </div>

      {/* Side Drawer / Slide-Out Menu rendered in document.body via Portal to escape header stacking context */}
      {mounted &&
        createPortal(
          <AnimatePresence>
            {mobileMenuOpen && (
              <div
                className="fixed inset-0 overflow-hidden"
                style={{ zIndex: 99999 }}
                role="dialog"
                aria-modal="true"
              >
                {/* 4. Overlay di area luar drawer (agak gelap/transparan, Beranda terlihat samar di belakang) */}
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  onClick={() => setMobileMenuOpen(false)}
                  className="fixed inset-0 bg-black/45 backdrop-blur-[2px]"
                  style={{ zIndex: 99999 }}
                  aria-hidden="true"
                />

                {/* 1, 2, 3. Side Drawer (Mobile: 80-85% layar, Desktop: 380-420px, background solid warm parchment) */}
                <motion.aside
                  id="hamburger-side-drawer"
                  initial={{ x: '100%' }}
                  animate={{ x: 0 }}
                  exit={{ x: '100%' }}
                  transition={{ type: 'spring', damping: 27, stiffness: 280 }}
                  className="fixed top-0 right-0 bottom-0 h-full w-[82vw] sm:w-[380px] md:w-[400px] max-w-[420px] shadow-2xl flex flex-col focus:outline-none border-l border-[#e2ddd1]"
                  style={{
                    backgroundColor: '#f8f6f0',
                    zIndex: 100000,
                  }}
                >
                  {/* Header Drawer: Logo, Notifikasi, Profil, dan Tombol X */}
                  <div
                    className="p-3 sm:p-4 border-b border-[#e2ddd1] flex items-center justify-between gap-2 flex-shrink-0"
                    style={{ backgroundColor: '#ffffff' }}
                  >
                    {/* Logo & Judul */}
                    <div className="flex items-center gap-2 min-w-0 flex-1 mr-1">
                      <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-[#14294e] flex items-center justify-center text-[#f8f6f0] shadow-xs flex-shrink-0 border border-[#1e3a8a]/40">
                        <svg
                          viewBox="0 0 32 32"
                          fill="none"
                          xmlns="http://www.w3.org/2000/svg"
                          className="w-4 h-4 sm:w-4.5 sm:h-4.5 text-[#f8f6f0]"
                        >
                          <path d="M6 26H26" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                          <path d="M8 26V23C8 21.8954 8.89543 21 10 21H22C23.1046 21 24 21.8954 24 23V26" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
                          <circle cx="16" cy="12" r="6.5" stroke="currentColor" strokeWidth="2.2" />
                          <circle cx="16" cy="12" r="2.2" fill="#d97706" />
                          <path d="M21 17L25 21" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
                        </svg>
                      </div>
                      <div className="min-w-0 flex flex-col justify-center leading-tight">
                        <span className="text-xs sm:text-sm font-bold tracking-tight text-[#0f172a] whitespace-nowrap">
                          Lost &amp; Found
                        </span>
                        <span className="text-[11px] sm:text-xs font-bold text-[#1e3a8a] tracking-tight whitespace-nowrap -mt-0.5">
                          Kampus
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 sm:gap-1.5 flex-shrink-0">
                      {/* Notifikasi */}
                      <button
                        id="drawer-notifications-btn"
                        onClick={() => {
                          onOpenNotifications();
                          setMobileMenuOpen(false);
                        }}
                        className="p-1.5 sm:p-2 text-[#334155] hover:bg-[#ebe6db] rounded-xl relative transition-colors cursor-pointer"
                        aria-label="Buka notifikasi"
                        title="Notifikasi"
                      >
                        <Bell className="w-4 h-4 text-[#0f172a]" />
                        {unreadNotificationCount > 0 && (
                          <span className="absolute top-1 right-1 sm:top-1.5 sm:right-1.5 w-2 h-2 bg-[#dc2626] rounded-full ring-2 ring-white" />
                        )}
                      </button>

                      {/* Profil */}
                      {isCheckingSession ? (
                        <div className="h-8 w-10" aria-hidden="true" />
                      ) : currentUser ? (
                        <div
                          onClick={() => {
                            handleNav(currentUser.role === 'admin' ? 'admin' : 'my-reports');
                          }}
                          className="flex items-center gap-1.5 bg-[#eff6ff] border border-[#bfdbfe] rounded-xl p-1 sm:px-2 sm:py-1 cursor-pointer hover:bg-[#dbeafe] transition-colors"
                          title={`Profil: ${currentUser.nama}`}
                        >
                          <div className="w-6 h-6 rounded-lg bg-[#1e3a8a] text-white flex items-center justify-center text-[10px] sm:text-[11px] font-bold flex-shrink-0">
                            {currentUser.nama.charAt(0).toUpperCase()}
                          </div>
                          <span className="hidden sm:inline text-xs font-semibold text-[#1e3a8a] max-w-[70px] sm:max-w-[90px] truncate">
                            {currentUser.nama.split(' ')[0]}
                          </span>
                        </div>
                      ) : (
                        <button
                          onClick={() => {
                            setAuthModalMode('login');
                            setShowAuthModal(true);
                            setMobileMenuOpen(false);
                          }}
                          className="px-2 py-1 sm:px-2.5 rounded-xl text-xs font-semibold text-[#1e3a8a] bg-white border border-[#e2ddd1] hover:bg-[#ebe6db] transition-colors cursor-pointer"
                        >
                          Masuk
                        </button>
                      )}

                      {/* Tombol X */}
                      <button
                        id="drawer-close-btn"
                        onClick={() => setMobileMenuOpen(false)}
                        className="p-1.5 sm:p-2 text-[#334155] hover:bg-[#ebe6db] rounded-xl transition-colors cursor-pointer"
                        aria-label="Tutup menu"
                      >
                        <X className="w-5 h-5 text-[#0f172a]" />
                      </button>
                    </div>
                  </div>

                  {/* Isi Menu Lengkap yang Scrollable */}
                  <div
                    className="flex-1 overflow-y-auto overscroll-contain p-3.5 sm:p-4 space-y-2"
                    style={{ backgroundColor: '#f8f6f0' }}
                  >
                    <button
                      id="drawer-nav-home"
                      onClick={() => handleNav('home')}
                      className={`w-full text-left px-3 sm:px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold flex items-center gap-2.5 transition-colors cursor-pointer min-h-[42px] ${
                        currentTab === 'home'
                          ? 'bg-[#1e3a8a] text-white shadow-xs'
                          : 'text-[#0f172a] bg-white border border-[#e2ddd1]/80 hover:bg-[#ebe6db]'
                      }`}
                    >
                      <Compass className={`w-4 h-4 flex-shrink-0 ${currentTab === 'home' ? 'text-white' : 'text-[#3b82f6]'}`} />
                      <span>Beranda</span>
                    </button>

                    <button
                      id="drawer-nav-browse"
                      onClick={() => handleNav('browse')}
                      className={`w-full text-left px-3 sm:px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold flex items-center gap-2.5 transition-colors cursor-pointer min-h-[42px] ${
                        currentTab === 'browse'
                          ? 'bg-[#1e3a8a] text-white shadow-xs'
                          : 'text-[#0f172a] bg-white border border-[#e2ddd1]/80 hover:bg-[#ebe6db]'
                      }`}
                    >
                      <Search className={`w-4 h-4 flex-shrink-0 ${currentTab === 'browse' ? 'text-white' : 'text-[#3b82f6]'}`} />
                      <span>Cari Barang</span>
                    </button>

                    <button
                      id="drawer-nav-claims"
                      onClick={() => handleNav('claims')}
                      className={`w-full text-left px-3 sm:px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold flex items-center gap-2.5 transition-colors cursor-pointer min-h-[42px] ${
                        currentTab === 'claims'
                          ? 'bg-[#1e3a8a] text-white shadow-xs'
                          : 'text-[#0f172a] bg-white border border-[#e2ddd1]/80 hover:bg-[#ebe6db]'
                      }`}
                    >
                      <ShieldCheck className={`w-4 h-4 flex-shrink-0 ${currentTab === 'claims' ? 'text-white' : 'text-[#3b82f6]'}`} />
                      <span>Klaim Barang</span>
                    </button>

                    {/* Buat Laporan Baru */}
                    <div className="pt-2 pb-1 border-t border-[#e2ddd1]">
                      <div className="text-[11px] font-bold text-[#64748b] uppercase px-3 mb-1.5 tracking-wider">
                        Buat Laporan Baru
                      </div>
                      <div className="grid grid-cols-2 gap-2 items-stretch">
                        <button
                          id="drawer-report-lost-btn"
                          onClick={() => {
                            setMobileMenuOpen(false);
                            onOpenReportModal('hilang');
                          }}
                          className="py-2.5 px-2 sm:px-2.5 rounded-xl bg-[#fef2f2] border border-[#fecaca] hover:bg-[#fee2e2] text-[#dc2626] font-bold text-[11px] sm:text-xs text-center sm:text-left transition-colors flex items-center justify-center sm:justify-start gap-1 sm:gap-1.5 cursor-pointer shadow-xs min-h-[42px] whitespace-nowrap h-full"
                        >
                          <PlusCircle className="w-3.5 h-3.5 flex-shrink-0" />
                          <span className="truncate">+ Lapor Hilang</span>
                        </button>
                        <button
                          id="drawer-report-found-btn"
                          onClick={() => {
                            setMobileMenuOpen(false);
                            onOpenReportModal('ditemukan');
                          }}
                          className="py-2.5 px-2 sm:px-2.5 rounded-xl bg-[#eff6ff] border border-[#bfdbfe] hover:bg-[#dbeafe] text-[#1d4ed8] font-bold text-[11px] sm:text-xs text-center sm:text-left transition-colors flex items-center justify-center sm:justify-start gap-1 sm:gap-1.5 cursor-pointer shadow-xs min-h-[42px] whitespace-nowrap h-full"
                        >
                          <PlusCircle className="w-3.5 h-3.5 flex-shrink-0" />
                          <span className="truncate">+ Lapor Ditemukan</span>
                        </button>
                      </div>
                    </div>

                    {/* Laporan Saya & Klaim Saya */}
                    <div className="pt-2 border-t border-[#e2ddd1] space-y-1.5">
                      <button
                        id="drawer-my-reports-btn"
                        onClick={() => {
                          if (!currentUser) {
                            setAuthModalMode('login');
                            setShowAuthModal(true);
                            setMobileMenuOpen(false);
                          } else {
                            handleNav('my-reports');
                          }
                        }}
                        className={`w-full text-left px-3 sm:px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-medium flex items-center gap-2.5 transition-colors cursor-pointer min-h-[42px] ${
                          currentTab === 'my-reports'
                            ? 'bg-[#1e3a8a] text-white shadow-xs font-semibold'
                            : 'text-[#0f172a] bg-white border border-[#e2ddd1]/80 hover:bg-[#ebe6db]'
                        }`}
                      >
                        <FileText className={`w-4 h-4 flex-shrink-0 ${currentTab === 'my-reports' ? 'text-white' : 'text-[#3b82f6]'}`} />
                        <span>Laporan Saya</span>
                      </button>

                      <button
                        id="drawer-my-claims-btn"
                        onClick={() => {
                          if (!currentUser) {
                            setAuthModalMode('login');
                            setShowAuthModal(true);
                            setMobileMenuOpen(false);
                          } else {
                            handleNav('my-claims');
                          }
                        }}
                        className={`w-full text-left px-3 sm:px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-medium flex items-center gap-2.5 transition-colors cursor-pointer min-h-[42px] ${
                          currentTab === 'my-claims'
                            ? 'bg-[#1e3a8a] text-white shadow-xs font-semibold'
                            : 'text-[#0f172a] bg-white border border-[#e2ddd1]/80 hover:bg-[#ebe6db]'
                        }`}
                      >
                        <ShieldCheck className={`w-4 h-4 flex-shrink-0 ${currentTab === 'my-claims' ? 'text-white' : 'text-[#3b82f6]'}`} />
                        <span>Klaim Saya</span>
                      </button>
                    </div>

                    {/* Menu Cara Kerja */}
                    <div className="pt-2 border-t border-[#e2ddd1]">
                      <button
                        id="drawer-nav-how-it-works-btn"
                        onClick={() => handleNav('how-it-works')}
                        className={`w-full text-left px-3 sm:px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold flex items-center gap-2.5 transition-colors cursor-pointer min-h-[42px] ${
                          currentTab === 'how-it-works'
                            ? 'bg-[#1e3a8a] text-white shadow-xs'
                            : 'text-[#0f172a] bg-white border border-[#e2ddd1]/80 hover:bg-[#ebe6db]'
                        }`}
                      >
                        <Info className={`w-4 h-4 flex-shrink-0 ${currentTab === 'how-it-works' ? 'text-white' : 'text-[#3b82f6]'}`} />
                        <span>Cara Kerja</span>
                      </button>
                    </div>

                    {/* Panel Pengelola Admin */}
                    {currentUser && currentUser.role === 'admin' && (
                      <div className="pt-2 border-t border-[#e2ddd1]">
                        <button
                          id="drawer-admin-panel-btn"
                          onClick={() => handleNav('admin')}
                          className="w-full text-left px-3 sm:px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-[#1e3a8a] text-white flex items-center gap-2.5 shadow-xs transition-colors hover:bg-[#172554] cursor-pointer min-h-[42px]"
                        >
                          <ShieldCheck className="w-4 h-4 flex-shrink-0 text-[#93c5fd]" />
                          <span>Panel Pengelola Admin</span>
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Area Keluar jika pengguna login */}
                  {currentUser && (
                    <div className="flex-shrink-0 p-3.5 sm:p-4 pt-3 pb-6 sm:pb-7 border-t border-[#e2ddd1] bg-[#f8f6f0]">
                      <button
                        id="drawer-logout-btn"
                        onClick={() => {
                          logout();
                          setMobileMenuOpen(false);
                        }}
                        className="w-full text-left px-3 sm:px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-[#dc2626] hover:bg-[#fef2f2] flex items-center gap-2.5 transition-colors cursor-pointer min-h-[42px]"
                      >
                        <LogOut className="w-4 h-4 flex-shrink-0" />
                        <span>Keluar (Logout)</span>
                      </button>
                    </div>
                  )}
                </motion.aside>
              </div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </header>
  );
};
