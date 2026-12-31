/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { safeGetItem, safeSetItem } from '../../utils/storage';

export interface TasbeehColorOption {
  id: string;
  name: string;
  bg: string;
  targetBtn: string;
  dot: string;
  ringBorder: string;
  accentHex: string;
  glowClass: string;
  isNeutral?: boolean;
}

export const TASBEEH_COLORS: Record<string, TasbeehColorOption> = {
  emerald: {
    id: 'emerald',
    name: 'زمردي',
    bg: 'bg-emerald-600 hover:bg-emerald-500',
    targetBtn: 'bg-emerald-600 text-white border-emerald-600',
    dot: 'bg-emerald-500',
    ringBorder: 'border-emerald-400',
    accentHex: '#10b981',
    glowClass: 'shadow-[0_10px_28px_rgba(16,185,129,0.32)]',
  },
  indigo: {
    id: 'indigo',
    name: 'سماوي',
    bg: 'bg-sky-600 hover:bg-sky-500',
    targetBtn: 'bg-sky-600 text-white border-sky-600',
    dot: 'bg-sky-500',
    ringBorder: 'border-sky-400',
    accentHex: '#0ea5e9',
    glowClass: 'shadow-[0_10px_28px_rgba(14,165,233,0.32)]',
  },
  amber: {
    id: 'amber',
    name: 'ذهبي',
    bg: 'bg-amber-600 hover:bg-amber-500',
    targetBtn: 'bg-amber-600 text-white border-amber-600',
    dot: 'bg-amber-500',
    ringBorder: 'border-amber-400',
    accentHex: '#f59e0b',
    glowClass: 'shadow-[0_10px_28px_rgba(245,158,11,0.32)]',
  },
  rose: {
    id: 'rose',
    name: 'مرجاني',
    bg: 'bg-rose-600 hover:bg-rose-500',
    targetBtn: 'bg-rose-600 text-white border-rose-600',
    dot: 'bg-rose-500',
    ringBorder: 'border-rose-400',
    accentHex: '#f43f5e',
    glowClass: 'shadow-[0_10px_28px_rgba(244,63,94,0.3)]',
  },
  teal: {
    id: 'teal',
    name: 'فيروزي',
    bg: 'bg-teal-600 hover:bg-teal-500',
    targetBtn: 'bg-teal-600 text-white border-teal-600',
    dot: 'bg-teal-500',
    ringBorder: 'border-teal-400',
    accentHex: '#14b8a6',
    glowClass: 'shadow-[0_10px_28px_rgba(20,184,166,0.32)]',
  },
  slate: {
    id: 'slate',
    name: 'أوبسيديان',
    bg: 'bg-surface-raised hover:bg-surface-page',
    targetBtn: 'bg-surface-card text-text-primary border-line',
    dot: 'bg-zinc-500',
    ringBorder: 'border-accent',
    accentHex: '#64748b',
    glowClass: 'shadow-[0_10px_24px_rgba(15,23,42,0.18)]',
    isNeutral: true,
  },
};

export const TASBEEH_COLOR_KEYS = Object.keys(TASBEEH_COLORS);
export const TASBEEH_COLOR_STORAGE_KEY = 'salah_tasbih_color';
export const TASBEEH_COLOR_EVENT = 'hemmaty-tasbih-color-changed';

export function getSavedTasbeehColorKey(): string {
  const saved = safeGetItem(TASBEEH_COLOR_STORAGE_KEY);
  return saved && TASBEEH_COLORS[saved] ? saved : 'emerald';
}

export function setSavedTasbeehColorKey(colorKey: string): void {
  const valid = TASBEEH_COLORS[colorKey] ? colorKey : 'emerald';
  safeSetItem(TASBEEH_COLOR_STORAGE_KEY, valid);
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(TASBEEH_COLOR_EVENT, { detail: valid }));
  }
}

export function getTasbeehColorOption(colorKey: string): TasbeehColorOption {
  return TASBEEH_COLORS[colorKey] || TASBEEH_COLORS.emerald;
}

export type TasbeehTextureId = 'smooth' | 'wood' | 'stone' | 'geometric';

export interface TasbeehTextureOption {
  id: TasbeehTextureId;
  name: string;
  previewBg: string;
}

export const TASBEEH_TEXTURES: TasbeehTextureOption[] = [
  { id: 'smooth', name: 'ناعم', previewBg: 'radial-gradient(circle at 30% 25%, rgba(255,255,255,0.28), transparent 65%)' },
  {
    id: 'wood',
    name: 'خشبي',
    previewBg:
      'repeating-linear-gradient(12deg, rgba(255,255,255,0.09) 0px, rgba(255,255,255,0.09) 2px, rgba(0,0,0,0.09) 2px, rgba(0,0,0,0.09) 6px, rgba(255,255,255,0.05) 6px, rgba(255,255,255,0.05) 9px)',
  },
  {
    id: 'stone',
    name: 'حجري',
    previewBg:
      'radial-gradient(rgba(255,255,255,0.18) 1px, transparent 1.2px), radial-gradient(rgba(0,0,0,0.16) 1px, transparent 1.2px)',
  },
  {
    id: 'geometric',
    name: 'هندسي',
    previewBg:
      'repeating-linear-gradient(45deg, rgba(255,255,255,0.11) 0 1px, transparent 1px 10px), repeating-linear-gradient(-45deg, rgba(255,255,255,0.11) 0 1px, transparent 1px 10px)',
  },
];

export const TASBEEH_TEXTURE_STORAGE_KEY = 'salah_tasbih_texture';
export const TASBEEH_TEXTURE_EVENT = 'hemmaty-tasbih-texture-changed';

export function getSavedTasbeehTexture(): TasbeehTextureId {
  const saved = safeGetItem(TASBEEH_TEXTURE_STORAGE_KEY);
  if (saved === 'wood' || saved === 'stone' || saved === 'geometric' || saved === 'smooth') {
    return saved;
  }
  return 'smooth';
}

export function setSavedTasbeehTexture(texture: TasbeehTextureId): void {
  safeSetItem(TASBEEH_TEXTURE_STORAGE_KEY, texture);
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(TASBEEH_TEXTURE_EVENT, { detail: texture }));
  }
}

export function getTasbeehTextureOverlayStyle(
  texture: TasbeehTextureId,
  isNeutral: boolean
): { backgroundImage: string; backgroundSize?: string; backgroundPosition?: string; opacity: number } {
  const alphaBoost = isNeutral ? 0.55 : 0.9;
  if (texture === 'wood') {
    return {
      backgroundImage: isNeutral
        ? 'repeating-linear-gradient(11deg, rgba(0,0,0,0.06) 0px, rgba(0,0,0,0.06) 2px, transparent 2px, transparent 6px, rgba(255,255,255,0.08) 6px, rgba(255,255,255,0.08) 8px), radial-gradient(circle at 30% 25%, rgba(255,255,255,0.18), transparent 62%)'
        : 'repeating-linear-gradient(11deg, rgba(0,0,0,0.14) 0px, rgba(0,0,0,0.14) 2px, rgba(255,255,255,0.06) 2px, rgba(255,255,255,0.06) 5px, transparent 5px, transparent 10px), radial-gradient(circle at 28% 22%, rgba(255,255,255,0.24), transparent 58%)',
      opacity: alphaBoost,
    };
  }
  if (texture === 'stone') {
    return {
      backgroundImage: isNeutral
        ? 'radial-gradient(rgba(15,23,42,0.16) 1px, transparent 1.3px), radial-gradient(rgba(255,255,255,0.25) 1px, transparent 1.3px), radial-gradient(circle at 32% 24%, rgba(255,255,255,0.22), transparent 60%)'
        : 'radial-gradient(rgba(255,255,255,0.22) 1px, transparent 1.3px), radial-gradient(rgba(0,0,0,0.22) 1.1px, transparent 1.4px), radial-gradient(circle at 32% 24%, rgba(255,255,255,0.22), transparent 60%)',
      backgroundSize: '11px 11px, 13px 13px, 100% 100%',
      backgroundPosition: '0 0, 5px 6px, 0 0',
      opacity: alphaBoost,
    };
  }
  if (texture === 'geometric') {
    return {
      backgroundImage: isNeutral
        ? 'repeating-linear-gradient(45deg, rgba(15,23,42,0.1) 0 1px, transparent 1px 14px), repeating-linear-gradient(-45deg, rgba(15,23,42,0.1) 0 1px, transparent 1px 14px), radial-gradient(circle at 50% 50%, rgba(255,255,255,0.14), transparent 72%)'
        : 'repeating-linear-gradient(45deg, rgba(255,255,255,0.13) 0 1px, transparent 1px 14px), repeating-linear-gradient(-45deg, rgba(255,255,255,0.13) 0 1px, transparent 1px 14px), radial-gradient(circle at 30% 25%, rgba(255,255,255,0.2), transparent 62%)',
      opacity: alphaBoost,
    };
  }
  return {
    backgroundImage:
      'radial-gradient(circle at 30% 22%, rgba(255,255,255,0.26), transparent 56%)',
    opacity: isNeutral ? 0.5 : 0.85,
  };
}

