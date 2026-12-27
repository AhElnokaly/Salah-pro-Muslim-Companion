/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  Check,
  CheckCircle2,
  Clock,
  Copy,
  HandHeart,
  Info,
  Sparkles,
  Utensils,
} from 'lucide-react';
import { toArabicNumbers } from '../../utils/hijri';
import { formatMinutesArabic } from './occasionEngine';

export type FastingKind =
  | 'arafah'
  | 'ashura'
  | 'tasua'
  | 'white_days'
  | 'shawwal_six'
  | 'mon_thu';

const IFTAR_DUA =
  'ذَهَبَ الظَّمَأُ، وَابْتَلَّتِ الْعُرُوقُ، وَثَبَتَ الأَجْرُ إِنْ شَاءَ اللَّهُ.';
const ARAFAH_DUA =
  'لاَ إِلَهَ إِلاَّ اللَّهُ وَحْدَهُ لاَ شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ، وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ.';
const ASHURA_DUA =
  'رَبَّنَا ظَلَمْنَا أَنْفُسَنَا وَإِنْ لَمْ تَغْفِرْ لَنَا وَتَرْحَمْنَا لَنَكُونَنَّ مِنَ الْخَاسِرِينَ.';
const GENERAL_FAST_DUA =
  'اللَّهُمَّ إِنِّي أَسْأَلُكَ بِرَحْمَتِكَ الَّتِي وَسِعَتْ كُلَّ شَيْءٍ أَنْ تَغْفِرَ لِي.';

function getFastingMeta(kind: FastingKind, isEve?: boolean, dayName?: string) {
  switch (kind) {
    case 'arafah':
      return {
        title: 'صيام يوم عرفة المبارك',
        virtue: 'قال ﷺ: «صيام يوم عرفة أحتسب على الله أن يكفّر السنة التي قبله والسنة التي بعده».',
        duaTitle: 'خير الدعاء دعاء يوم عرفة',
        duaText: ARAFAH_DUA,
      };
    case 'ashura':
      return {
        title: 'صيام يوم عاشوراء',
        virtue: 'قال ﷺ: «صيام يوم عاشوراء أحتسب على الله أن يكفّر السنة التي قبله».',
        duaTitle: 'دعاء التوبة والمغفرة',
        duaText: ASHURA_DUA,
      };
    case 'tasua':
      return {
        title: 'صيام يوم تاسوعاء',
        virtue: 'يُستحب صيام اليوم التاسع من المحرم مع العاشر (عاشوراء) مخالفةً لأهل الكتاب.',
        duaTitle: 'دعاء جامع',
        duaText: ASHURA_DUA,
      };
    case 'white_days':
      return {
        title: 'صيام الأيام البيض',
        virtue: 'صيام الثالث عشر والرابع عشر والخامس عشر من كل شهر هجري يعادل صيام الدهر كله.',
        duaTitle: 'دعاء مأثور عند الإفطار',
        duaText: GENERAL_FAST_DUA,
      };
    case 'shawwal_six':
      return {
        title: 'صيام الست من شوال',
        virtue: 'قال ﷺ: «من صام رمضان ثم أتبعه ستّاً من شوال كان كصيام الدهر».',
        duaTitle: 'دعاء مأثور عند الإفطار',
        duaText: GENERAL_FAST_DUA,
      };
    case 'mon_thu':
    default:
      return {
        title: isEve
          ? `تذكير بصيام غد ${dayName || ''}`.trim()
          : `صيام يوم ${dayName || 'السنة'}`.trim(),
        virtue: 'قال ﷺ: «تُعرض الأعمال يوم الإثنين والخميس، فأحب أن يُعرض عملي وأنا صائم».',
        duaTitle: 'دعاء مأثور عند الإفطار',
        duaText: GENERAL_FAST_DUA,
      };
  }
}

interface FastingOccasionContentProps {
  kind: FastingKind;
  now: Date;
  isEve?: boolean;
  isTodayFasted: boolean;
  onToggleTodayFasting: () => void;
  minutesUntilMaghrib: number | null;
  minutesUntilFajr: number | null;
  shawwalFastedCount?: number;
  takbeerCount?: number;
  onIncrementTakbeer?: () => void;
}

export function FastingOccasionContent({
  kind,
  now,
  isEve = false,
  isTodayFasted,
  onToggleTodayFasting,
  minutesUntilMaghrib,
  minutesUntilFajr,
  shawwalFastedCount = 0,
  takbeerCount = 0,
  onIncrementTakbeer,
}: FastingOccasionContentProps) {
  const [activeTab, setActiveTab] = useState<'fast' | 'dua'>('fast');
  const [copiedKey, setCopiedKey] = useState<'iftar' | 'special' | null>(null);

  const dayNames = ['الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
  const dayLabel = isEve
    ? dayNames[(now.getDay() + 1) % 7]
    : dayNames[now.getDay()];

  const meta = getFastingMeta(kind, isEve, dayLabel);
  const isFridaySingleCaution =
    !isEve && now.getDay() === 5 && (kind === 'shawwal_six' || kind === 'white_days');

  const handleCopy = (text: string, key: 'iftar' | 'special') => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  return (
    <div className="space-y-4" dir="rtl">
      <div
        role="tablist"
        aria-label="أقسام الصيام"
        className="grid grid-cols-2 gap-1.5 p-1 rounded-[var(--radius-row)] bg-surface-raised border border-line"
      >
        <button
          role="tab"
          type="button"
          aria-selected={activeTab === 'fast'}
          onClick={() => setActiveTab('fast')}
          className={`min-h-10 px-3 py-1.5 rounded-lg text-xs font-extrabold flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
            activeTab === 'fast'
              ? kind === 'arafah' || kind === 'ashura'
                ? 'bg-gold/15 text-gold-text shadow-xs border border-gold/40'
                : 'bg-surface-card text-accent-text shadow-xs border border-line'
              : 'text-text-secondary hover:text-text-primary border border-transparent'
          }`}
        >
          <Utensils className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>{isEve ? 'النية والسحور' : 'الصيام اليوم'}</span>
        </button>

        <button
          role="tab"
          type="button"
          aria-selected={activeTab === 'dua'}
          onClick={() => setActiveTab('dua')}
          className={`min-h-10 px-3 py-1.5 rounded-lg text-xs font-extrabold flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
            activeTab === 'dua'
              ? 'bg-surface-card text-accent-text shadow-xs border border-line'
              : 'text-text-secondary hover:text-text-primary border border-transparent'
          }`}
        >
          <HandHeart className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>الأدعية والذكر</span>
        </button>
      </div>

      {activeTab === 'fast' ? (
        <div className="space-y-3.5">
          <div className="p-4 rounded-[var(--radius-row)] bg-surface-raised/70 border border-line space-y-2 text-right">
            <h4 className="text-sm font-extrabold text-text-primary">{meta.title}</h4>
            <p className="text-xs text-text-secondary leading-relaxed">{meta.virtue}</p>
          </div>

          {kind === 'shawwal_six' && (
            <div className="p-3.5 rounded-[var(--radius-row)] bg-accent/10 border border-accent/25 space-y-2">
              <div className="flex items-center justify-between text-xs font-bold">
                <span className="text-text-primary">تقدمك في الست من شوال</span>
                <span className="text-accent-text tabular-nums">
                  {toArabicNumbers(Math.min(6, shawwalFastedCount))} / ٦ أيام
                </span>
              </div>
              <div className="w-full h-2 bg-surface-card border border-line/60 rounded-full overflow-hidden">
                <div
                  className="h-full bg-accent rounded-full transition-all duration-500"
                  style={{ width: `${Math.min(100, (shawwalFastedCount / 6) * 100)}%` }}
                />
              </div>
            </div>
          )}

          {isFridaySingleCaution && (
            <div className="p-3 rounded-[var(--radius-row)] bg-info/10 border border-info/30 flex items-start gap-2 text-right">
              <Info className="w-4 h-4 text-info shrink-0 mt-0.5" aria-hidden="true" />
              <p className="text-xs text-text-secondary font-medium leading-relaxed">
                يُكره إفراد يوم الجمعة بالصيام تطوعاً إلا إذا صمت يوماً قبله أو يوماً بعده (أو وافق عادة كالأيام البيض).
              </p>
            </div>
          )}

          {isEve ? (
            <div className="p-4 rounded-[var(--radius-row)] bg-info/10 border border-info/30 flex items-center justify-between gap-2.5">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-info shrink-0" aria-hidden="true" />
                <span className="text-xs font-bold text-text-primary">
                  الوقت المتبقي حتى الفجر والسحور
                </span>
              </div>
              <span className="text-xs font-extrabold text-info tabular-nums">
                {minutesUntilFajr !== null ? formatMinutesArabic(minutesUntilFajr) : '—'}
              </span>
            </div>
          ) : (
            <div className="p-4 rounded-[var(--radius-row)] bg-surface-card border border-line flex items-center justify-between gap-3">
              <div className="min-w-0">
                <span className="text-xs font-bold text-text-primary block">
                  {isTodayFasted ? 'تم تسجيل صيامك اليوم بحمد الله' : 'هل أنت صائم اليوم؟'}
                </span>
                <span className="text-[11px] text-text-secondary tabular-nums block mt-0.5">
                  {minutesUntilMaghrib !== null
                    ? `الإفطار بعد ${formatMinutesArabic(minutesUntilMaghrib)}`
                    : 'حان وقت الإفطار أو انتهى'}
                </span>
              </div>
              <button
                type="button"
                onClick={onToggleTodayFasting}
                className={`min-h-10 px-4 rounded-[var(--radius-row)] text-xs font-bold flex items-center gap-1.5 cursor-pointer shrink-0 transition-colors ${
                  isTodayFasted
                    ? 'bg-accent text-white'
                    : kind === 'arafah' || kind === 'ashura'
                      ? 'bg-gold text-surface-page'
                      : 'bg-accent text-white'
                }`}
              >
                <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{isTodayFasted ? 'مسجّل' : 'سجّل صيام اليوم'}</span>
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-3.5">
          <div className="p-4 rounded-[var(--radius-row)] bg-gold/10 border border-gold/30 space-y-2 text-right">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-gold-text">{meta.duaTitle}</span>
              <button
                type="button"
                onClick={() => handleCopy(meta.duaText, 'special')}
                className="min-h-8 px-2.5 rounded-lg bg-surface-card border border-line text-text-secondary text-[11px] font-bold flex items-center gap-1 cursor-pointer"
              >
                {copiedKey === 'special' ? <Check className="w-3.5 h-3.5 text-accent-text" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedKey === 'special' ? 'تم النسخ' : 'نسخ'}</span>
              </button>
            </div>
            <p className="text-xs sm:text-sm font-bold text-text-primary leading-relaxed select-text">
              {meta.duaText}
            </p>
          </div>

          {kind === 'arafah' && onIncrementTakbeer && (
            <button
              type="button"
              onClick={onIncrementTakbeer}
              className="w-full min-h-12 px-4 py-3 rounded-[var(--radius-row)] bg-gold text-surface-page font-extrabold text-sm flex items-center justify-between gap-2 cursor-pointer active:scale-[0.98] transition-transform"
            >
              <span className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>ذكر وتهليل عرفة (+١)</span>
              </span>
              <span className="tabular-nums text-xs bg-black/15 px-2.5 py-0.5 rounded-full">
                {toArabicNumbers(takbeerCount)}
              </span>
            </button>
          )}

          <div className="p-4 rounded-[var(--radius-row)] bg-surface-raised/70 border border-line space-y-2 text-right">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-text-secondary">دعاء الإفطار</span>
              <button
                type="button"
                onClick={() => handleCopy(IFTAR_DUA, 'iftar')}
                className="min-h-8 px-2.5 rounded-lg bg-surface-card border border-line text-text-secondary text-[11px] font-bold flex items-center gap-1 cursor-pointer"
              >
                {copiedKey === 'iftar' ? <Check className="w-3.5 h-3.5 text-accent-text" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedKey === 'iftar' ? 'تم النسخ' : 'نسخ'}</span>
              </button>
            </div>
            <p className="text-xs sm:text-sm font-bold text-text-primary leading-relaxed select-text">
              {IFTAR_DUA}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
