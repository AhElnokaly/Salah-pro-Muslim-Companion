/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { createPortal } from 'react-dom';
import { CheckCircle2, Heart, BookOpen, X } from 'lucide-react';
import { toArabicNumbers } from '../../utils/hijri';

interface KhushuPostPrayerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenAthkar?: () => void;
}

const POST_PRAYER_BRIEF_ATHKAR = [
  {
    title: 'الاستغفار والسلام',
    text: 'أَسْتَغْفِرُ اللهَ (ثَلَاثًا)، اللَّهُمَّ أَنْتَ السَّلَامُ وَمِنْكَ السَّلَامُ، تَبَارَكْتَ يَا ذَا الجَلَالِ وَالإِكْرَامِ.',
    count: 1,
  },
  {
    title: 'التهليل بعد الصلاة',
    text: 'لَا إِلَهَ إِلَّا اللهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ المُلْكُ وَلَهُ الحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ، لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللهِ.',
    count: 1,
  },
  {
    title: 'التسبيح والتحميد والتكبير',
    text: 'سُبْحَانَ اللهِ (٣٣)، الحَمْدُ لِلَّهِ (٣٣)، اللهُ أَكْبَرُ (٣٣)، وتَمام المائة: لَا إِلَهَ إِلَّا اللهُ وَحْدَهُ لَا شَرِيكَ لَهُ.',
    count: 33,
  },
];

export const KhushuPostPrayerModal: React.FC<KhushuPostPrayerModalProps> = ({
  isOpen,
  onClose,
  onOpenAthkar,
}) => {
  if (!isOpen) return null;

  const modalContent = (
    <div
      id="khushu-post-prayer-modal"
      className="fixed inset-0 z-[60] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 select-none"
      dir="rtl"
    >
      <div className="bg-surface-card border border-line text-text-primary rounded-[var(--radius-card)] max-w-lg w-full p-5 sm:p-6 shadow-2xl relative">
        {/* زر الإغلاق */}
        <button
          id="btn-close-post-prayer"
          type="button"
          onClick={onClose}
          className="absolute top-4 left-4 min-w-10 min-h-10 rounded-[var(--radius-row)] text-text-muted hover:text-text-primary hover:bg-surface-raised transition-colors flex items-center justify-center cursor-pointer"
          aria-label="إغلاق"
        >
          <X className="w-5 h-5" />
        </button>

        {/* رأس النافذة */}
        <div className="flex items-center gap-3 mb-5 pb-3 border-b border-line">
          <div className="w-11 h-11 rounded-[var(--radius-row)] bg-accent/15 border border-accent/30 flex items-center justify-center text-accent-text shrink-0">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <h3 className="text-base sm:text-lg font-black text-text-primary">
              تقبّل الله صلاتك وطاعتك
            </h3>
            <p className="text-xs text-text-muted mt-0.5">
              انقضت فترة الخشوع واستُعيد نمط الصوت بنجاح
            </p>
          </div>
        </div>

        {/* كروت أذكار ما بعد الصلاة السريعة */}
        <div className="space-y-3 mb-5 max-h-[50vh] overflow-y-auto pl-1">
          {POST_PRAYER_BRIEF_ATHKAR.map((thikr, index) => (
            <div
              key={index}
              className="bg-surface-raised border border-line rounded-[var(--radius-row)] p-4 hover:border-accent/35 transition-colors"
            >
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="text-xs font-black text-accent-text">
                  {thikr.title}
                </span>
                <span className="text-[11px] font-bold text-text-muted tabular-nums whitespace-nowrap">
                  {thikr.count > 1 ? `${toArabicNumbers(thikr.count)} مرة` : 'مرة واحدة'}
                </span>
              </div>
              <p className="text-sm font-serif leading-relaxed text-text-primary">
                {thikr.text}
              </p>
            </div>
          ))}
        </div>

        {/* الإجراءات السفلية */}
        <div className="flex flex-col sm:flex-row items-center gap-2.5">
          {onOpenAthkar && (
            <button
              id="btn-open-full-athkar"
              type="button"
              onClick={() => {
                onClose();
                onOpenAthkar();
              }}
              className="w-full sm:w-1/2 min-h-11 py-3 rounded-[var(--radius-row)] bg-accent hover:opacity-95 text-text-on-accent text-xs font-black flex items-center justify-center gap-2 transition-opacity cursor-pointer"
            >
              <BookOpen className="w-4 h-4 shrink-0" />
              <span>أذكار الصلاة كاملة</span>
            </button>
          )}

          <button
            id="btn-confirm-post-prayer"
            type="button"
            onClick={onClose}
            className={`min-h-11 py-3 rounded-[var(--radius-row)] bg-surface-raised border border-line hover:border-accent/40 text-text-primary text-xs font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer ${
              onOpenAthkar ? 'w-full sm:w-1/2' : 'w-full'
            }`}
          >
            <Heart className="w-4 h-4 text-danger shrink-0" />
            <span>حفظكم الله وتمم بالخير</span>
          </button>
        </div>
      </div>
    </div>
  );

  if (typeof document !== 'undefined') {
    return createPortal(modalContent, document.body);
  }

  return modalContent;
};
