import React from 'react';

export const FALLBACK_ITEM_IMAGE =
  "data:image/svg+xml;utf8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='300' viewBox='0 0 400 300'%3E%3Crect width='400' height='300' fill='%23f5f2eb'/%3E%3Cg fill='none' stroke='%2394a3b8' stroke-width='4' stroke-linecap='round' stroke-linejoin='round'%3E%3Crect x='140' y='95' width='120' height='90' rx='10'/%3E%3Ccircle cx='178' cy='128' r='10'/%3E%3Cpath d='M145 175l35-32 24 22 20-18 31 28'/%3E%3C/g%3E%3Ctext x='200' y='218' text-anchor='middle' font-family='sans-serif' font-size='14' fill='%2364748b'%3EFoto tidak tersedia%3C/text%3E%3C/svg%3E";

export function handleImageError(e: React.SyntheticEvent<HTMLImageElement>) {
  const img = e.currentTarget;
  if (img.dataset.fallbackApplied) return;
  img.dataset.fallbackApplied = '1';
  img.src = FALLBACK_ITEM_IMAGE;
}
