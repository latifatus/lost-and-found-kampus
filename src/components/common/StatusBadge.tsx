import React from 'react';
import { ItemStatus, ClaimStatus } from '../../types';

interface StatusBadgeProps {
  status: ItemStatus | ClaimStatus;
  size?: 'sm' | 'md';
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, size = 'sm' }) => {
  let bgClass = 'bg-[#f2f5f3] text-[#3d5246] border-[#d5ded7]';
  let dotClass = 'bg-[#657a6e]';

  switch (status) {
    case 'Aktif':
    case 'Disetujui':
    case 'Ditemukan':
      // Clear academic blue / verified state
      bgClass = 'bg-[#eff6ff] text-[#1d4ed8] border-[#bfdbfe]';
      dotClass = 'bg-[#2563eb]';
      break;

    case 'Menunggu Penyerahan':
    case 'Menunggu Verifikasi':
    case 'Dalam Proses Klaim':
      // Academic gold / warm amber
      bgClass = 'bg-[#fef9ee] text-[#92400e] border-[#fae0b8]';
      dotClass = 'bg-[#d97706]';
      break;

    case 'Menunggu Pengambilan':
      // Academic gold / warm amber with active pickup pulse
      bgClass = 'bg-[#fef9ee] text-[#92400e] border-[#fae0b8]';
      dotClass = 'bg-[#d97706] animate-pulse';
      break;

    case 'Hilang' as any:
    case 'Ditolak':
      // Muted crimson / brick
      bgClass = 'bg-[#fef2f2] text-[#991b1b] border-[#fecaca]';
      dotClass = 'bg-[#dc2626]';
      break;

    case 'Selesai':
    default:
      // Calm academic slate neutral
      bgClass = 'bg-[#f8fafc] text-[#475569] border-[#e2e8f0]';
      dotClass = 'bg-[#64748b]';
      break;
  }

  const padding = size === 'sm' ? 'px-2.5 py-0.5 text-xs' : 'px-3 py-1 text-sm font-medium';

  return (
    <span
      className={`inline-flex items-center gap-1.5 font-medium rounded-full border ${bgClass} ${padding} whitespace-nowrap shadow-xs`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${dotClass} flex-shrink-0`} />
      <span>{status}</span>
    </span>
  );
};
