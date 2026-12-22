import React from 'react';
import { useApp } from '../../context/AppContext';

export const Footer: React.FC = () => {
  const { setCurrentTab } = useApp();

  const handleGoToAbout = (e: React.MouseEvent) => {
    e.preventDefault();
    setCurrentTab('about');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="border-t border-[#e2ddd1] bg-[#f8f6f0] mt-auto py-5 sm:py-6 px-4 sm:px-6 mb-16 sm:mb-18 lg:mb-0 transition-colors">
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#64748b]">
        <p className="font-normal select-none">
          &copy; 2026 Lost &amp; Found Kampus
        </p>

        <button
          type="button"
          onClick={handleGoToAbout}
          className="font-medium text-[#1e3a8a] hover:text-[#0f172a] hover:underline transition-colors focus:outline-hidden"
        >
          Tentang Aplikasi
        </button>
      </div>
    </footer>
  );
};
