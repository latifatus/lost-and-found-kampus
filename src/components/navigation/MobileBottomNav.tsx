import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Home, Search, PlusCircle, FileText, ShieldCheck, X, AlertCircle } from 'lucide-react';
import { ReportType } from '../../types';

interface MobileBottomNavProps {
  onOpenReportModal: (type?: ReportType) => void;
}

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({ onOpenReportModal }) => {
  const {
    currentTab,
    setCurrentTab,
    currentUser,
    setShowAuthModal,
    setAuthModalMode,
  } = useApp();

  const [showLaporSheet, setShowLaporSheet] = useState(false);

  const isHomeActive = currentTab === 'home';
  const isCariActive = currentTab === 'browse';
  const isLaporanActive =
    currentTab === 'my-reports' || (currentUser?.role === 'admin' && currentTab === 'admin');
  const isKlaimActive = currentTab === 'claims' || currentTab === 'my-claims';

  const handleLaporanClick = () => {
    if (!currentUser) {
      setAuthModalMode('login');
      setShowAuthModal(true);
    } else if (currentUser.role === 'admin') {
      setCurrentTab('admin');
    } else {
      setCurrentTab('my-reports');
    }
  };

  const handleKlaimClick = () => {
    setCurrentTab('claims');
  };

  return (
    <>
      {/* Mobile Action Sheet for "Lapor" choice */}
      {showLaporSheet && (
        <div
          className="fixed inset-0 z-50 bg-[#0f172a]/60 backdrop-blur-xs flex items-end justify-center p-3 sm:p-4 animate-in fade-in"
          onClick={() => setShowLaporSheet(false)}
        >
          <div
            className="w-full max-w-sm bg-white rounded-3xl p-5 border border-[#e2ddd1] shadow-2xl space-y-4 animate-in slide-in-from-bottom-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#f1ede2] pb-3">
              <div>
                <h3 className="font-bold text-sm text-[#0f172a]">Pilih Jenis Laporan</h3>
                <p className="text-[11px] text-[#64748b]">Layanan terkoordinasi Posko Kampus</p>
              </div>
              <button
                onClick={() => setShowLaporSheet(false)}
                className="p-1 text-[#64748b] hover:text-[#0f172a] hover:bg-[#ebe6db] rounded-xl transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2.5">
              <button
                onClick={() => {
                  setShowLaporSheet(false);
                  onOpenReportModal('hilang');
                }}
                className="w-full p-3.5 rounded-2xl bg-[#fef2f2] hover:bg-[#fee2e2] border border-[#fecaca] text-left flex items-center gap-3 transition-colors group"
              >
                <div className="w-10 h-10 rounded-xl bg-[#dc2626] text-white flex items-center justify-center flex-shrink-0">
                  <AlertCircle className="w-5 h-5 text-white" />
                </div>
                <div>
                  <div className="font-bold text-xs text-[#0f172a] group-hover:text-[#dc2626]">
                    Lapor Barang Hilang
                  </div>
                  <div className="text-[11px] text-[#64748b]">
                    Saya kehilangan barang berharga di area kampus
                  </div>
                </div>
              </button>

              <button
                onClick={() => {
                  setShowLaporSheet(false);
                  onOpenReportModal('ditemukan');
                }}
                className="w-full p-3.5 rounded-2xl bg-[#eff6ff] hover:bg-[#dbeafe] border border-[#bfdbfe] text-left flex items-center gap-3 transition-colors group"
              >
                <div className="w-10 h-10 rounded-xl bg-[#1e3a8a] text-white flex items-center justify-center flex-shrink-0">
                  <PlusCircle className="w-5 h-5 text-[#93c5fd]" />
                </div>
                <div>
                  <div className="font-bold text-xs text-[#0f172a] group-hover:text-[#1e3a8a]">
                    Lapor Barang Ditemukan
                  </div>
                  <div className="text-[11px] text-[#64748b]">
                    Saya menemukan barang milik orang lain untuk diamankan
                  </div>
                </div>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 2. Fixed Solid Bottom Navigation */}
      <nav
        id="mobile-bottom-navigation"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#e2ddd1] shadow-[0_-4px_20px_rgba(0,0,0,0.07)] pb-[env(safe-area-inset-bottom,0px)]"
      >
        <div className="grid grid-cols-5 h-16 sm:h-18 max-w-md sm:max-w-xl mx-auto items-center px-1 sm:px-4 select-none">
          {/* 1. Beranda */}
          <button
            id="mobile-nav-home-btn"
            onClick={() => setCurrentTab('home')}
            className={`flex flex-col items-center justify-center h-full w-full py-1 text-[10px] sm:text-xs font-medium transition-colors relative ${
              isHomeActive ? 'text-[#1e3a8a] font-bold' : 'text-[#64748b] hover:text-[#0f172a]'
            }`}
          >
            <Home className={`w-5 h-5 sm:w-5.5 sm:h-5.5 mb-0.5 ${isHomeActive ? 'text-[#1e3a8a] stroke-[2.5]' : 'text-[#64748b]'}`} />
            <span>Beranda</span>
            {isHomeActive && (
              <span className="w-1.5 h-1.5 rounded-full bg-[#1e3a8a] mt-0.5" />
            )}
          </button>

          {/* 2. Cari */}
          <button
            id="mobile-nav-browse-btn"
            onClick={() => setCurrentTab('browse')}
            className={`flex flex-col items-center justify-center h-full w-full py-1 text-[10px] sm:text-xs font-medium transition-colors relative ${
              isCariActive ? 'text-[#1e3a8a] font-bold' : 'text-[#64748b] hover:text-[#0f172a]'
            }`}
          >
            <Search className={`w-5 h-5 sm:w-5.5 sm:h-5.5 mb-0.5 ${isCariActive ? 'text-[#1e3a8a] stroke-[2.5]' : 'text-[#64748b]'}`} />
            <span>Cari</span>
            {isCariActive && (
              <span className="w-1.5 h-1.5 rounded-full bg-[#1e3a8a] mt-0.5" />
            )}
          </button>

          {/* 3. Lapor (Center Action) */}
          <button
            id="mobile-nav-lapor-btn"
            onClick={() => setShowLaporSheet(true)}
            className="flex flex-col items-center justify-center h-full w-full -mt-3.5 sm:-mt-4 text-[10px] sm:text-xs font-bold text-[#0f172a] group"
          >
            <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-[#1e3a8a] text-[#f8f6f0] flex items-center justify-center shadow-md group-active:scale-95 transition-transform">
              <PlusCircle className="w-6 h-6 sm:w-6.5 sm:h-6.5 text-[#93c5fd]" />
            </div>
            <span className="mt-0.5 text-[10px] sm:text-xs text-[#1e3a8a]">Lapor</span>
          </button>

          {/* 4. Laporan */}
          <button
            id="mobile-nav-reports-btn"
            onClick={handleLaporanClick}
            className={`flex flex-col items-center justify-center h-full w-full py-1 text-[10px] sm:text-xs font-medium transition-colors relative ${
              isLaporanActive ? 'text-[#1e3a8a] font-bold' : 'text-[#64748b] hover:text-[#0f172a]'
            }`}
          >
            <FileText
              className={`w-5 h-5 sm:w-5.5 sm:h-5.5 mb-0.5 ${isLaporanActive ? 'text-[#1e3a8a] stroke-[2.5]' : 'text-[#64748b]'}`}
            />
            <span>{currentUser?.role === 'admin' ? 'Admin' : 'Laporan'}</span>
            {isLaporanActive && (
              <span className="w-1.5 h-1.5 rounded-full bg-[#1e3a8a] mt-0.5" />
            )}
          </button>

          {/* 5. Klaim */}
          <button
            id="mobile-nav-claims-btn"
            onClick={handleKlaimClick}
            className={`flex flex-col items-center justify-center h-full w-full py-1 text-[10px] sm:text-xs font-medium transition-colors relative ${
              isKlaimActive ? 'text-[#1e3a8a] font-bold' : 'text-[#64748b] hover:text-[#0f172a]'
            }`}
          >
            <ShieldCheck
              className={`w-5 h-5 sm:w-5.5 sm:h-5.5 mb-0.5 ${isKlaimActive ? 'text-[#1e3a8a] stroke-[2.5]' : 'text-[#64748b]'}`}
            />
            <span>Klaim</span>
            {isKlaimActive && (
              <span className="w-1.5 h-1.5 rounded-full bg-[#1e3a8a] mt-0.5" />
            )}
          </button>
        </div>
      </nav>
    </>
  );
};
