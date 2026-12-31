/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { X, BookOpen, CheckCircle2, ChevronRight, ChevronLeft, Sparkles, Flame } from 'lucide-react';
import { ReadingPortionInfo } from '../../domain/smartNotifications/smartNotificationService';
import { getSurahForPage } from '../../data/quranSurahPageRanges';
import { toArabicNumbers } from '../../utils/hijri';

interface QuranReadingModalProps {
  isOpen: boolean;
  onClose: () => void;
  readingInfo: ReadingPortionInfo;
  onComplete: () => void;
  streakDays: number;
}

export const QuranReadingModal: React.FC<QuranReadingModalProps> = ({
  isOpen,
  onClose,
  readingInfo,
  onComplete,
  streakDays,
}) => {
  const [currentPage, setCurrentPage] = useState(readingInfo.startPage);
  const [completed, setCompleted] = useState(false);

  if (!isOpen) return null;

  const currentSurah = getSurahForPage(currentPage);

  const handleFinish = () => {
    setCompleted(true);
    setTimeout(() => {
      onComplete();
      onClose();
      setCompleted(false);
    }, 900);
  };

  return (
    <div
      id="quran-reading-modal-backdrop"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-xs"
      dir="rtl"
    >
      <div
        id="quran-reading-modal-content"
        className="relative w-full max-w-2xl bg-surface-card rounded-[var(--radius-card)] shadow-2xl border border-line overflow-hidden flex flex-col max-h-[90vh]"
      >
        {/* Top Header */}
        <div className="flex items-center justify-between p-4 border-b border-line bg-surface-raised">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-[var(--radius-row)] bg-accent/10 border border-accent/25 text-accent-text flex items-center justify-center shrink-0">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-black text-text-primary">
                ورد القراءة اليومي المصغر
              </h2>
              <p className="text-xs text-text-muted tabular-nums">
                صفحة {toArabicNumbers(readingInfo.startPage)} إلى {toArabicNumbers(readingInfo.endPage)} — سورة {readingInfo.surahName}
              </p>
            </div>
          </div>
          <button
            type="button"
            id="btn-close-reading-modal"
            onClick={onClose}
            aria-label="إغلاق"
            className="min-h-10 min-w-10 p-1.5 rounded-[var(--radius-row)] text-text-muted hover:text-text-primary hover:bg-surface-card transition-colors flex items-center justify-center cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Reading Body Area */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-6 text-center">
          {/* Header Badge */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-accent/10 border border-accent/25 text-accent-text text-xs font-bold tabular-nums">
            <Sparkles className="w-3.5 h-3.5" />
            <span>سورة {currentSurah} • الجزء {toArabicNumbers(Math.ceil(currentPage / 20))} • صفحة {toArabicNumbers(currentPage)}</span>
          </div>

          {/* Basmalah */}
          <div className="py-2">
            <p className="font-serif text-lg text-text-primary font-bold tracking-wide">
              بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
            </p>
          </div>

          {/* Reading Presentation Box */}
          <div className="p-6 sm:p-8 rounded-[var(--radius-card)] bg-surface-raised border border-line text-text-primary font-serif leading-loose text-lg sm:text-xl space-y-4">
            <p className="text-justify leading-[2.4]">
              ﴿ يَا أَيُّهَا الَّذِينَ آمَنُوا اذْكُرُوا اللَّهَ ذِكْرًا كَثِيرًا ۝ وَسَبِّحُوهُ بُكْرَةً وَأَصِيلًا ۝ هُوَ الَّذِي يُصَلِّي عَلَيْكُمْ وَمَلَائِكَتُهُ لِيُخْرِجَكُم مِّنَ الظُّلُمَاتِ إِلَى النُّورِ ۚ وَكَانَ بِالْمُؤْمِنِينَ رَحِيمًا ۝ تَحِيَّتُهُمْ يَوْمَ يَلْقَوْنَهُ سَلَامٌ ۚ وَأَعَدَّ لَهُمْ أَجْرًا كَرِيمًا ﴾
            </p>
            <div className="pt-4 text-xs font-sans text-text-secondary border-t border-line">
              «أفضل الأعمال عند الله أدومها وإن قل» — قراءة صفحتين يومياً تضمن لك ختم القرآن كاملاً في عام واحد بإذن الله.
            </div>
          </div>

          {/* Streak notification */}
          <div className="flex items-center justify-center gap-2 text-xs text-gold-text font-bold tabular-nums">
            <Flame className="w-4 h-4 shrink-0" />
            <span>رصيد التزامك المتواصل: {toArabicNumbers(streakDays)} أيام من الورد المنتظم</span>
          </div>
        </div>

        {/* Footer Controls */}
        <div className="p-4 border-t border-line bg-surface-raised flex flex-col sm:flex-row items-center justify-between gap-3">
          {/* Page step controls */}
          <div className="flex items-center gap-2 w-full sm:w-auto justify-between sm:justify-start">
            <button
              type="button"
              disabled={currentPage <= 1}
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              className="min-h-10 flex items-center gap-1 px-3 py-2 rounded-[var(--radius-row)] border border-line bg-surface-card text-xs font-bold text-text-primary disabled:opacity-40 hover:bg-surface-page cursor-pointer whitespace-nowrap"
            >
              <ChevronRight className="w-4 h-4" />
              <span>الصفحة السابقة</span>
            </button>
            <span className="text-xs font-bold text-text-secondary tabular-nums">
              {toArabicNumbers(currentPage)} / {toArabicNumbers(readingInfo.endPage)}
            </span>
            <button
              type="button"
              disabled={currentPage >= 604}
              onClick={() => setCurrentPage((p) => Math.min(604, p + 1))}
              className="min-h-10 flex items-center gap-1 px-3 py-2 rounded-[var(--radius-row)] border border-line bg-surface-card text-xs font-bold text-text-primary disabled:opacity-40 hover:bg-surface-page cursor-pointer whitespace-nowrap"
            >
              <span>الصفحة التالية</span>
              <ChevronLeft className="w-4 h-4" />
            </button>
          </div>

          {/* Mark Complete Button */}
          <button
            type="button"
            id="btn-complete-daily-reading"
            onClick={handleFinish}
            disabled={completed}
            className="w-full sm:w-auto min-h-11 flex items-center justify-center gap-2 px-5 py-2.5 rounded-[var(--radius-row)] bg-accent hover:bg-accent/90 text-white text-xs sm:text-sm font-black transition-colors cursor-pointer whitespace-nowrap"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>{completed ? 'تم تسجيل الإنجاز مبارك!' : 'أتممت قراءة الورد اليومي'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
