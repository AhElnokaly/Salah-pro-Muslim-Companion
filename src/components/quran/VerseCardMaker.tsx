/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef } from 'react';
import { X, Share2, Copy, Check, Sparkles } from 'lucide-react';
import { VerseCardConfig } from '../../types';
import { SURAHS_LIST } from '../../data/quranData';
import { toArabicNumbers } from '../../utils/hijri';

export interface VerseCardMakerProps {
  initialConfig?: Partial<VerseCardConfig>;
  onClose?: () => void;
  isModal?: boolean;
}

export const VerseCardMaker: React.FC<VerseCardMakerProps> = ({
  initialConfig,
  onClose,
}) => {
  const [surahNumber, setSurahNumber] = useState<number>(initialConfig?.surahNumber || 1);
  const [ayahNumber, setAyahNumber] = useState<number | string>(initialConfig?.ayahNumber || 1);
  const [ayahText, setAyahText] = useState<string>(
    initialConfig?.ayahText || 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ'
  );
  const [theme, setTheme] = useState<VerseCardConfig['theme']>(
    initialConfig?.theme || 'green_gradient'
  );
  const [fontSize, setFontSize] = useState<number>(initialConfig?.fontSize || 20);
  const [copied, setCopied] = useState<boolean>(false);

  const cardRef = useRef<HTMLDivElement>(null);

  const currentSurah = SURAHS_LIST.find((s) => s.number === surahNumber) || SURAHS_LIST[0];

  const themeStyles = {
    green_gradient: {
      card: 'bg-gradient-to-br from-emerald-800 via-teal-900 to-zinc-950 text-white border-emerald-500/30',
      badge: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
      text: 'text-amber-100',
    },
    cream_light: {
      card: 'bg-[#faf6ee] text-zinc-800 border-amber-300/40 shadow-md',
      badge: 'bg-amber-100 text-amber-800 border-amber-300/60',
      text: 'text-zinc-800',
    },
    dark_elegant: {
      card: 'bg-[#0f141c] text-white border-white/10 shadow-2xl',
      badge: 'bg-white/10 text-amber-300 border-white/15',
      text: 'text-zinc-100',
    },
    cyan_gold: {
      card: 'bg-gradient-to-br from-cyan-950 via-zinc-900 to-amber-950/80 text-white border-cyan-500/30',
      badge: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/30',
      text: 'text-amber-200',
    },
  }[theme];

  const handleCopyText = async () => {
    const textToCopy = `﴿ ${ayahText} ﴾ [سورة ${currentSurah.name}: ${ayahNumber}]`;
    try {
      await navigator.clipboard.writeText(textToCopy);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore
    }
  };

  const handleShare = async () => {
    const shareText = `﴿ ${ayahText} ﴾ [سورة ${currentSurah.name}: ${ayahNumber}]\nتطبيق هِمَّتِي`;
    if (navigator.share) {
      try {
        await navigator.share({
          title: `آية من سورة ${currentSurah.name}`,
          text: shareText,
        });
      } catch {
        handleCopyText();
      }
    } else {
      handleCopyText();
    }
  };

  return (
    <div className="space-y-4 text-right" dir="rtl">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-line pb-3">
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-gold-text" />
          <h3 className="text-base font-black text-text-primary">
            صانع بطاقات الآيات القرآنية
          </h3>
        </div>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق"
            className="p-1.5 rounded-[var(--radius-row)] hover:bg-surface-raised text-text-muted hover:text-text-primary transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Card Preview Container */}
      <div
        ref={cardRef}
        className={`p-6 sm:p-8 rounded-[var(--radius-card)] border relative overflow-hidden transition-all duration-300 flex flex-col items-center justify-center text-center gap-4 ${themeStyles.card}`}
      >
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:16px_16px] pointer-events-none" />

        <div className={`px-3 py-1 rounded-[var(--radius-row)] text-xs font-black border z-10 ${themeStyles.badge}`}>
          سورة {currentSurah.name} • الآية {toArabicNumbers(ayahNumber)}
        </div>

        <p
          className={`font-amiri font-bold leading-loose z-10 max-w-md ${themeStyles.text}`}
          style={{ fontSize: `${fontSize}px` }}
        >
          ﴿ {ayahText} ﴾
        </p>

        <span className="text-[10px] font-bold opacity-60 z-10">
          هِمَّتِي • رفيقك الإيماني اليومي
        </span>
      </div>

      {/* Editor Controls */}
      <div className="space-y-3 pt-2">
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="text-xs font-bold text-text-secondary block mb-1">
              السورة:
            </label>
            <select
              value={surahNumber}
              onChange={(e) => setSurahNumber(parseInt(e.target.value, 10))}
              className="w-full bg-surface-raised border border-line rounded-[var(--radius-row)] p-2 text-xs font-bold text-text-primary focus:outline-none focus:border-accent"
            >
              {SURAHS_LIST.map((s) => (
                <option key={s.number} value={s.number}>
                  {toArabicNumbers(s.number)}. سورة {s.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-xs font-bold text-text-secondary block mb-1">
              رقم الآية:
            </label>
            <input
              type="text"
              value={ayahNumber}
              onChange={(e) => setAyahNumber(e.target.value)}
              className="w-full bg-surface-raised border border-line rounded-[var(--radius-row)] p-2 text-xs font-bold text-text-primary text-center focus:outline-none focus:border-accent"
            />
          </div>
        </div>

        <div>
          <label className="text-xs font-bold text-text-secondary block mb-1">
            نص الآية الكريمة:
          </label>
          <textarea
            rows={2}
            value={ayahText}
            onChange={(e) => setAyahText(e.target.value)}
            className="w-full bg-surface-raised border border-line rounded-[var(--radius-row)] p-2.5 text-xs font-bold text-text-primary leading-relaxed font-amiri focus:outline-none focus:border-accent"
          />
        </div>

        <div>
          <label className="text-xs font-bold text-text-secondary block mb-1">
            سمة التصميم:
          </label>
          <div className="grid grid-cols-4 gap-2">
            {[
              { id: 'green_gradient', name: 'زمردي' },
              { id: 'cream_light', name: 'ورقي' },
              { id: 'dark_elegant', name: 'ليلي' },
              { id: 'cyan_gold', name: 'سماوي' },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTheme(t.id as VerseCardConfig['theme'])}
                className={`py-1.5 rounded-[var(--radius-row)] text-xs font-bold border transition-all cursor-pointer ${
                  theme === t.id
                    ? 'border-accent bg-accent/15 text-accent-text font-black'
                    : 'border-line bg-surface-raised text-text-secondary hover:text-text-primary'
                }`}
              >
                {t.name}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex items-center justify-between pt-3 border-t border-line">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setFontSize((prev) => Math.max(16, prev - 2))}
            className="px-2.5 py-2 rounded-[var(--radius-row)] bg-surface-raised border border-line text-text-primary text-xs font-bold cursor-pointer hover:bg-surface-page transition-colors"
            title="تصغير الخط"
          >
            A-
          </button>
          <button
            type="button"
            onClick={() => setFontSize((prev) => Math.min(32, prev + 2))}
            className="px-2.5 py-2 rounded-[var(--radius-row)] bg-surface-raised border border-line text-text-primary text-xs font-bold cursor-pointer hover:bg-surface-page transition-colors"
            title="تكبير الخط"
          >
            A+
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleCopyText}
            className="px-3.5 py-2 rounded-[var(--radius-row)] bg-surface-raised hover:bg-surface-page border border-line text-text-primary font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-accent-text" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'تم النسخ' : 'نسخ النص'}</span>
          </button>
          <button
            type="button"
            onClick={handleShare}
            className="px-4 py-2 rounded-[var(--radius-row)] bg-accent hover:bg-accent/90 text-white font-black text-xs flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer"
          >
            <Share2 className="w-3.5 h-3.5" />
            <span>مشاركة البطاقة</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default VerseCardMaker;
