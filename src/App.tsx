import React, { useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Navbar } from './components/navigation/Navbar';
import { MobileBottomNav } from './components/navigation/MobileBottomNav';
import { LandingHero } from './components/home/LandingHero';
import { BrowseItems } from './components/browse/BrowseItems';
import { ItemDetailModal } from './components/browse/ItemDetailModal';
import { ReportFormModal } from './components/forms/ReportFormModal';
import { ClaimFormModal } from './components/forms/ClaimFormModal';
import { UserDashboard } from './components/user/UserDashboard';
import { ClaimsPage } from './components/claims/ClaimsPage';
import { HowItWorksPage } from './components/info/HowItWorksPage';
import { AboutPage } from './components/info/AboutPage';
import { AdminDashboard } from './components/admin/AdminDashboard';
import { NotificationsModal } from './components/notifications/NotificationsModal';
import { AuthModal } from './components/auth/AuthModal';
import { Footer } from './components/navigation/Footer';
import { Report, ReportType } from './types';
import { CheckCircle2, Info } from 'lucide-react';

const AppContent: React.FC = () => {
  const {
    currentTab,
    setCurrentTab,
    currentUser,
    selectedReport,
    setSelectedReport,
    claimTargetReport,
    setClaimTargetReport,
  } = useApp();

  // Modals state
  const [showReportModal, setShowReportModal] = useState(false);
  const [reportModalType, setReportModalType] = useState<ReportType>('hilang');
  const [showNotificationsModal, setShowNotificationsModal] = useState(false);

  // Success toast state
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 4500);
  };

  const handleOpenReportModal = (type: ReportType = 'hilang') => {
    setReportModalType(type);
    setShowReportModal(true);
  };

  const handleSelectReport = (report: Report) => {
    setSelectedReport(report);
  };

  const handleOpenClaimModal = (report: Report) => {
    setSelectedReport(null);
    setClaimTargetReport(report);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#f8f6f0] text-[#0f172a] font-sans antialiased selection:bg-[#bfdbfe]/50">
      {/* Top Navbar */}
      <Navbar
        onOpenNotifications={() => setShowNotificationsModal(true)}
        onOpenReportModal={handleOpenReportModal}
      />

      {/* Main Content Area */}
      <main className="flex-1 pb-20 sm:pb-22 lg:pb-8">
        {currentTab === 'home' && (
          <LandingHero
            onOpenReportModal={handleOpenReportModal}
            onSelectReport={handleSelectReport}
          />
        )}

        {currentTab === 'browse' && (
          <BrowseItems
            onSelectReport={handleSelectReport}
            onOpenReportModal={handleOpenReportModal}
          />
        )}

        {(currentTab === 'claims' || currentTab === 'my-claims') && (
          <ClaimsPage onSelectReport={handleSelectReport} />
        )}

        {currentTab === 'how-it-works' && (
          <HowItWorksPage onOpenReportModal={handleOpenReportModal} />
        )}

        {currentTab === 'my-reports' && (
          <UserDashboard
            onSelectReport={handleSelectReport}
            onOpenReportModal={handleOpenReportModal}
            onOpenNotifications={() => setShowNotificationsModal(true)}
          />
        )}

        {currentTab === 'admin' && (
          <AdminDashboard onSelectReport={handleSelectReport} />
        )}

        {currentTab === 'about' && (
          <AboutPage />
        )}
      </main>

      {/* Minimalist Professional Footer */}
      <Footer />

      {/* Floating Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-20 sm:bottom-24 lg:bottom-6 right-4 sm:right-6 z-50 max-w-sm bg-[#14294e] text-white p-4 rounded-2xl shadow-xl border border-[#1e3a8a] flex items-center gap-3 animate-in slide-in-from-bottom-5">
          <CheckCircle2 className="w-5 h-5 text-[#93c5fd] flex-shrink-0" />
          <div className="text-xs font-medium leading-snug">{toastMessage}</div>
        </div>
      )}

      {/* Mobile Bottom Navigation */}
      <MobileBottomNav onOpenReportModal={() => handleOpenReportModal('ditemukan')} />

      {/* Modals */}
      <ItemDetailModal
        report={selectedReport}
        onClose={() => setSelectedReport(null)}
        onOpenClaimModal={handleOpenClaimModal}
      />

      {showReportModal && (
        <ReportFormModal
          initialType={reportModalType}
          onClose={() => setShowReportModal(false)}
          onSuccess={(reportId, msg) => {
            showToast(msg);
            setCurrentTab(currentUser?.role === 'admin' ? 'admin' : 'my-reports');
          }}
        />
      )}

      {claimTargetReport && (
        <ClaimFormModal
          report={claimTargetReport}
          onClose={() => setClaimTargetReport(null)}
          onSuccess={(msg) => {
            showToast(msg);
            setCurrentTab('claims');
          }}
        />
      )}

      <NotificationsModal
        isOpen={showNotificationsModal}
        onClose={() => setShowNotificationsModal(false)}
        onSelectReport={handleSelectReport}
      />

      <AuthModal />
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
