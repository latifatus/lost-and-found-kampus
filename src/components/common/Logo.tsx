import React from 'react';

interface LogoProps {
  size?: 'sm' | 'md' | 'lg';
  showSubtitle?: boolean;
}

export const Logo: React.FC<LogoProps> = ({ size = 'md', showSubtitle = true }) => {
  const iconSizes = {
    sm: 'w-7 h-7',
    md: 'w-9 h-9',
    lg: 'w-11 h-11',
  };

  const titleSizes = {
    sm: 'text-base',
    md: 'text-lg',
    lg: 'text-xl',
  };

  return (
    <div className="flex items-center gap-2.5 select-none">
      {/* Custom Clean Logo: Academic Deep Navy Badge with Map Pin + Magnifying Lens + Campus Arch */}
      <div
        className={`${iconSizes[size]} rounded-xl bg-[#14294e] flex items-center justify-center text-[#f8f6f0] shadow-xs relative overflow-hidden flex-shrink-0 transition-transform hover:scale-105 border border-[#1e3a8a]/40`}
      >
        <svg
          viewBox="0 0 32 32"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-5 h-5 text-[#f8f6f0]"
        >
          {/* Subtle campus column / arch foundation */}
          <path
            d="M6 26H26"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path
            d="M8 26V23C8 21.8954 8.89543 21 10 21H22C23.1046 21 24 21.8954 24 23V26"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          {/* Search Lens + Pin hybrid */}
          <circle
            cx="16"
            cy="12"
            r="6.5"
            stroke="currentColor"
            strokeWidth="2.2"
          />
          {/* Center location pinpoint dot in academic gold accent */}
          <circle cx="16" cy="12" r="2.2" fill="#d97706" />
          {/* Magnifier handle pointing downwards into campus arch */}
          <path
            d="M21 17L25 21"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        </svg>
      </div>

      <div className="flex flex-col">
        <div className={`font-bold tracking-tight text-[#0f172a] ${titleSizes[size]} leading-tight`}>
          Lost &amp; Found <span className="text-[#1e3a8a] font-semibold">Kampus</span>
        </div>
        {showSubtitle && (
          <span className="text-[11px] text-[#64748b] font-medium tracking-wide leading-none mt-0.5">
            Layanan Temu &amp; Ambil Terpadu
          </span>
        )}
      </div>
    </div>
  );
};
