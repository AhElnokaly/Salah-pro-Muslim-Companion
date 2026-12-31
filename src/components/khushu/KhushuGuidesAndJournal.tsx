/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Sliders, Calendar, Award, Zap, Star } from 'lucide-react';
import { toArabicNumbers } from '../../utils/hijri';
import {
  QIYAM_PLANS,
  QIYAM_HADITHS,
  QiyamJournalEntry,
} from './khushuConstants';

interface KhushuGuidesAndJournalProps {
  onSelectPlan: (planTitle: string) => void;
  qiyamJournalHistory: QiyamJournalEntry[];
}

export const KhushuGuidesAndJournal: React.FC<KhushuGuidesAndJournalProps> = ({
  onSelectPlan,
  qiyamJournalHistory,
}) => {
  return (
    <>
      {/* 7. TAHAJJUD PLAN GENERATOR & ROUTINE SELECTOR */}
      <div className="bg-surface-card rounded-[var(--radius-card)] p-4 sm:p-5 border border-line space-y-4">
        <div className="flex items-center gap-2.5 border-b border-line pb-3">
          <div className="w-9 h-9 rounded-[var(--radius-row)] bg-accent/10 border border-accent/25 flex items-center justify-center shrink-0">
            <Sliders className="w-4 h-4 text-accent-text" />
          </div>
          <div>
            <h3 className="text-sm font-black text-text-primary">
              مولّد جدول وبرنامج التهجد حسب الوقت المتاح
            </h3>
            <p className="text-[11px] text-text-muted font-medium">
              اختر الوقت المتاح لديك ليعرض لك التطبيق برنامجاً عملياً متكاملاً
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {QIYAM_PLANS.map((plan) => (
            <div
              key={plan.id}
              className="p-4 bg-surface-raised rounded-[var(--radius-row)] border border-line space-y-2.5 flex flex-col justify-between hover:border-accent/40 transition-colors"
            >
              <div className="space-y-1.5">
                <span className="text-xs font-black text-accent-text block">
                  {plan.title}
                </span>
                <p className="text-[11px] text-text-muted font-medium leading-relaxed">
                  {plan.desc}
                </p>

                <div className="pt-2 space-y-1.5 border-t border-line">
                  {plan.steps.map((st, i) => (
                    <div key={i} className="flex items-start gap-2 text-[11px] font-bold text-text-secondary">
                      <span className="text-accent-text font-mono">•</span>
                      <span>{st}</span>
                    </div>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={() => onSelectPlan(plan.title)}
                className="w-full min-h-10 mt-3 py-2 px-3 bg-accent/15 hover:bg-accent/25 text-accent-text rounded-[var(--radius-row)] text-xs font-black transition-colors cursor-pointer border border-accent/30 flex items-center justify-center gap-1.5 active:scale-[0.98]"
              >
                <Zap className="w-3.5 h-3.5 shrink-0" />
                <span>اعتماد هذه الخطة</span>
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* 8. QIYAM JOURNAL HISTORY */}
      {qiyamJournalHistory.length > 0 && (
        <div className="bg-surface-card rounded-[var(--radius-card)] p-4 sm:p-5 border border-line space-y-4">
          <div className="flex items-center justify-between gap-2 border-b border-line pb-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-[var(--radius-row)] bg-info/10 border border-info/25 flex items-center justify-center shrink-0">
                <Calendar className="w-4 h-4 text-info" />
              </div>
              <div className="min-w-0">
                <h3 className="text-sm font-black text-text-primary">
                  سجل الخواطر والمناجاة في قيام الليل
                </h3>
                <p className="text-[11px] text-text-muted font-medium">
                  مراجعة سجلك وخواطرك الإيمانية في الخلوات السابقة
                </p>
              </div>
            </div>

            <span className="text-xs font-black text-info tabular-nums whitespace-nowrap shrink-0">
              {toArabicNumbers(qiyamJournalHistory.length)} ليلة موثقة
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {qiyamJournalHistory.slice(0, 6).map((entry, idx) => {
              const starCount = Math.max(0, Math.min(5, Number(entry.rating) || 0));
              return (
                <div
                  key={idx}
                  className="p-3.5 bg-surface-raised rounded-[var(--radius-row)] border border-line space-y-2 text-xs"
                >
                  <div className="flex items-center justify-between border-b border-line pb-2">
                    <span className="font-black text-text-primary tabular-nums">{toArabicNumbers(entry.date)}</span>
                    <div className="flex items-center gap-0.5 text-gold-text" aria-label={`التقييم ${toArabicNumbers(starCount)} من ٥`}>
                      {Array.from({ length: starCount }).map((_, i) => (
                        <Star key={i} className="w-3.5 h-3.5 fill-current" />
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-[11px] font-bold text-text-secondary tabular-nums">
                    <span>قيام: {toArabicNumbers(entry.rakahs)} ركعة</span>
                    <span>وتر: {toArabicNumbers(entry.witrRakahs)} ركعة</span>
                  </div>

                  {entry.surahs && (
                    <p className="text-[11px] font-bold text-accent-text">
                      التلاوة: {entry.surahs}
                    </p>
                  )}

                  {entry.notes && (
                    <p className="text-[11px] font-medium text-text-primary bg-surface-card p-2.5 rounded-[var(--radius-row)] border border-line leading-relaxed">
                      «{entry.notes}»
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 9. QIYAM HADITHS & VIRTUES */}
      <div className="bg-surface-card rounded-[var(--radius-card)] p-4 sm:p-5 border border-line space-y-4">
        <div className="flex items-center gap-2.5 border-b border-line pb-3">
          <div className="w-9 h-9 rounded-[var(--radius-row)] bg-gold/10 border border-gold/25 flex items-center justify-center shrink-0">
            <Award className="w-4 h-4 text-gold-text" />
          </div>
          <div>
            <h3 className="text-sm font-black text-text-primary">
              درر وفضائل قيام الليل من السنة النبوية
            </h3>
            <p className="text-[11px] text-text-muted font-medium">
              أحاديث نبوية شريفة تحث على قيام الليل وتبين منازله العالية
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {QIYAM_HADITHS.map((h) => (
            <div
              key={h.id}
              className="p-4 bg-surface-raised rounded-[var(--radius-row)] border border-line space-y-2.5 flex flex-col justify-between"
            >
              <div className="space-y-2">
                <span className="text-[11px] font-black text-gold-text block">
                  {h.tag}
                </span>
                <p className="text-xs font-bold text-text-primary leading-relaxed font-serif">
                  {h.text}
                </p>
              </div>

              <span className="text-[11px] text-text-muted font-medium block pt-2 border-t border-line">
                المصدر: {h.source}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* 10. QURAN VERSES TARGETS (10, 100, 1000 VERSES) */}
      <div className="bg-surface-card rounded-[var(--radius-card)] p-4 sm:p-5 border border-line space-y-4">
        <div className="flex items-center gap-2.5 border-b border-line pb-3">
          <div className="w-9 h-9 rounded-[var(--radius-row)] bg-gold/10 border border-gold/25 flex items-center justify-center shrink-0">
            <Zap className="w-4 h-4 text-gold-text" />
          </div>
          <div>
            <h3 className="text-sm font-black text-text-primary">
              مراتب القائمين وورِد الآيات في الليل
            </h3>
            <p className="text-[11px] text-text-muted font-medium">
              مقترحات السور لتحقيق فضائل «القانتين» و«المقنطرين»
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="p-3.5 bg-surface-raised border border-line rounded-[var(--radius-row)] space-y-1.5">
            <span className="text-xs font-black text-accent-text block">
              ١. ألا تُكتب من الغافلين (١٠ آيات)
            </span>
            <p className="text-[11px] text-text-secondary font-medium leading-relaxed">
              قراءة آية الكرسي + سورة الإخلاص والمعوذتين، أو سورة الفاتحة والكوثر والنصر.
            </p>
          </div>

          <div className="p-3.5 bg-surface-raised border border-line rounded-[var(--radius-row)] space-y-1.5">
            <span className="text-xs font-black text-gold-text block">
              ٢. أن تُكتب من القانتين (١٠٠ آية)
            </span>
            <p className="text-[11px] text-text-secondary font-medium leading-relaxed">
              قراءة سورة الملك (٣٠ آية) + سورة الواقعة (٩٦ آية) = ١٢٦ آية تكتب بها من القانتين.
            </p>
          </div>

          <div className="p-3.5 bg-surface-raised border border-line rounded-[var(--radius-row)] space-y-1.5">
            <span className="text-xs font-black text-info block">
              ٣. أن تُكتب من المقنطرين (١٠٠٠ آية)
            </span>
            <p className="text-[11px] text-text-secondary font-medium leading-relaxed">
              قراءة جزء تبارك وجزء عمّ كاملين، أو من سورة تبارك إلى نهاية القرآن الكريم.
            </p>
          </div>
        </div>
      </div>
    </>
  );
};
