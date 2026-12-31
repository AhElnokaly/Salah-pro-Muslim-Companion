/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import {
  BookOpen,
  Check,
  CheckCircle2,
  ChevronLeft,
  Clock,
  Copy,
  Moon,
  Sparkles,
  Sun,
  Utensils,
} from 'lucide-react';
import { QuranKhatma, VoluntaryPrayerLog } from '../../types';
import { toArabicNumbers } from '../../utils/hijri';
import { formatMinutesArabic } from './occasionEngine';

const IFTAR_DUA =
  'ذَهَبَ الظَّمَأُ، وَابْتَلَّتِ الْعُرُوقُ، وَثَبَتَ الأَجْرُ إِنْ شَاءَ اللَّهُ.';
const LAYLAT_AL_QADR_DUA =
  'اللَّهُمَّ إِنَّكَ عَفُوٌّ تُحِبُّ الْعَفْوَ فَاعْفُ عَنِّي.';

const TARAWEEH_PRESETS = [8, 12, 20] as const;

interface RamadanOccasionContentProps {
  hijriDay: number;
  todayStr: string;
  isNightFocus: boolean;
  minutesUntilMaghrib: number | null;
  minutesUntilFajr: number | null;
  isTodayFasted: boolean;
  onToggleTodayFasting: () => void;
  voluntaryPrayerLogs: VoluntaryPrayerLog[];
  onLogNafilah: (key: 'taraweeh' | 'Qiyam' | 'Witr', rakahs: number) => void;
  khatmat?: QuranKhatma[];
  onQuickAddQuranPage?: () => void;
  onNavigateTab?: (tab: string) => void;
}

export function RamadanOccasionContent({
  hijriDay,
  todayStr,
  isNightFocus,
  minutesUntilMaghrib,
  minutesUntilFajr,
  isTodayFasted,
  onToggleTodayFasting,
  voluntaryPrayerLogs,
  onLogNafilah,
  khatmat = [],
  onQuickAddQuranPage,
  onNavigateTab,
}: RamadanOccasionContentProps) {
  const [activeTab, setActiveTab] = useState<'taraweeh' | 'day'>(() =>
    isNightFocus ? 'taraweeh' : 'day'
  );
  const [copiedKey, setCopiedKey] = useState<'qadr' | 'iftar' | null>(null);

  useEffect(() => {
    setActiveTab(isNightFocus ? 'taraweeh' : 'day');
  }, [isNightFocus]);

  const taraweehLog = voluntaryPrayerLogs.find(
    (l) => l.appPrayerDay === todayStr && l.type === 'taraweeh'
  );
  const qiyamLog = voluntaryPrayerLogs.find(
    (l) => l.appPrayerDay === todayStr && l.type === 'qiyam'
  );
  const witrLog = voluntaryPrayerLogs.find(
    (l) => l.appPrayerDay === todayStr && l.type === 'witr'
  );

  const taraweehRakaat = taraweehLog?.rakaat || 0;
  const qiyamRakaat = qiyamLog?.rakaat || 0;
  const witrRakaat = witrLog?.rakaat || 0;

  const isLastTen = hijriDay >= 21;
  const isOddNight = isLastTen && hijriDay % 2 === 1;
  const activeKhatma = khatmat.find((k) => k.status === 'active');

  const handleCopy = (text: string, key: 'qadr' | 'iftar') => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  return (
    <div className="space-y-4" dir="rtl">
      <div
        role="tablist"
        aria-label="أقسام شهر رمضان"
        className="grid grid-cols-2 gap-1.5 p-1 rounded-[var(--radius-row)] bg-surface-raised border border-line"
      >
        <button
          role="tab"
          type="button"
          aria-selected={activeTab === 'taraweeh'}
          onClick={() => setActiveTab('taraweeh')}
          className={`min-h-10 px-3 py-1.5 rounded-lg text-xs font-extrabold flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
            activeTab === 'taraweeh'
              ? isLastTen
                ? 'bg-gold/15 text-gold-text shadow-xs border border-gold/40'
                : 'bg-surface-card text-accent-text shadow-xs border border-line'
              : 'text-text-secondary hover:text-text-primary border border-transparent'
          }`}
        >
          <Moon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>التراويح والقيام</span>
          {taraweehRakaat > 0 && (
            <span className="text-[11px] font-bold tabular-nums opacity-80">
              {toArabicNumbers(taraweehRakaat)}
            </span>
          )}
        </button>

        <button
          role="tab"
          type="button"
          aria-selected={activeTab === 'day'}
          onClick={() => setActiveTab('day')}
          className={`min-h-10 px-3 py-1.5 rounded-lg text-xs font-extrabold flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
            activeTab === 'day'
              ? 'bg-surface-card text-accent-text shadow-xs border border-line'
              : 'text-text-secondary hover:text-text-primary border border-transparent'
          }`}
        >
          <Sun className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>الصيام والورد</span>
        </button>
      </div>

      {activeTab === 'taraweeh' ? (
        <div className="space-y-3.5">
          {isLastTen && (
            <div className="p-4 rounded-[var(--radius-row)] bg-gold/10 border border-gold/35 space-y-2 text-right">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-extrabold text-gold-text flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>
                    {isOddNight ? 'ليلة وترية مرجوة لليلة القدر' : 'العشر الأواخر من رمضان'}
                  </span>
                </span>
                <button
                  type="button"
                  onClick={() => handleCopy(LAYLAT_AL_QADR_DUA, 'qadr')}
                  className="min-h-8 px-2.5 rounded-lg bg-surface-card border border-line text-text-secondary hover:text-text-primary text-[11px] font-bold flex items-center gap-1 cursor-pointer shrink-0"
                >
                  {copiedKey === 'qadr' ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-accent-text" />
                      <span>تم النسخ</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>نسخ</span>
                    </>
                  )}
                </button>
              </div>
              <p className="text-xs sm:text-sm font-bold text-text-primary leading-relaxed select-text">
                «{LAYLAT_AL_QADR_DUA}»
              </p>
            </div>
          )}

          {/* Taraweeh quick logger */}
          <div className="p-4 rounded-[var(--radius-row)] bg-surface-raised/70 border border-line space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h4 className="text-xs sm:text-sm font-extrabold text-text-primary">
                  صلاة التراويح الليلة
                </h4>
                <p className="text-[11px] text-text-muted mt-0.5">
                  {taraweehRakaat > 0
                    ? `تم تسجيل ${toArabicNumbers(taraweehRakaat)} ركعة في سجل عباداتك`
                    : 'اختر عدد الركعات للتسجيل المباشر'}
                </p>
              </div>
              {taraweehRakaat > 0 && (
                <button
                  type="button"
                  onClick={() => onLogNafilah('taraweeh', 0)}
                  className="text-[11px] font-bold text-text-muted hover:text-danger cursor-pointer"
                >
                  إلغاء
                </button>
              )}
            </div>

            <div className="grid grid-cols-3 gap-2">
              {TARAWEEH_PRESETS.map((r) => {
                const active = taraweehRakaat === r;
                return (
                  <button
                    key={r}
                    type="button"
                    onClick={() => onLogNafilah('taraweeh', r)}
                    className={`min-h-11 rounded-[var(--radius-row)] border text-xs font-extrabold tabular-nums transition-colors cursor-pointer ${
                      active
                        ? 'bg-accent text-white border-accent'
                        : 'bg-surface-card border-line text-text-primary hover:bg-surface-raised'
                    }`}
                  >
                    {toArabicNumbers(r)} ركعات
                  </button>
                );
              })}
            </div>
          </div>

          {/* Qiyam / Tahajjud & Witr quick toggles */}
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => onLogNafilah('Qiyam', qiyamRakaat > 0 ? 0 : 4)}
              className={`min-h-14 p-3 rounded-[var(--radius-row)] border text-right transition-colors cursor-pointer flex flex-col justify-between gap-1 ${
                qiyamRakaat > 0
                  ? 'bg-accent/10 border-accent/35'
                  : 'bg-surface-raised/60 border-line hover:bg-surface-raised'
              }`}
            >
              <span className={`text-xs font-extrabold ${qiyamRakaat > 0 ? 'text-accent-text' : 'text-text-primary'}`}>
                {isLastTen ? 'التهجد والقيام' : 'قيام الليل'}
              </span>
              <span className="text-[11px] font-bold text-text-secondary tabular-nums">
                {qiyamRakaat > 0 ? `مسجّل (${toArabicNumbers(qiyamRakaat)} ركعات)` : 'اضغط لتسجيل ٤ ركعات'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => onLogNafilah('Witr', witrRakaat > 0 ? 0 : 3)}
              className={`min-h-14 p-3 rounded-[var(--radius-row)] border text-right transition-colors cursor-pointer flex flex-col justify-between gap-1 ${
                witrRakaat > 0
                  ? 'bg-accent/10 border-accent/35'
                  : 'bg-surface-raised/60 border-line hover:bg-surface-raised'
              }`}
            >
              <span className={`text-xs font-extrabold ${witrRakaat > 0 ? 'text-accent-text' : 'text-text-primary'}`}>
                صلاة الوتر
              </span>
              <span className="text-[11px] font-bold text-text-secondary tabular-nums">
                {witrRakaat > 0 ? `مسجّل (${toArabicNumbers(witrRakaat)} ركعات)` : 'اضغط لتسجيل ٣ ركعات'}
              </span>
            </button>
          </div>

          {minutesUntilFajr !== null && isNightFocus && (
            <div className="px-3.5 py-2.5 rounded-[var(--radius-row)] bg-info/10 border border-info/30 flex items-center justify-between text-xs font-bold">
              <span className="text-text-primary flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-info shrink-0" aria-hidden="true" />
                <span>باقي على أذان الفجر والسحور</span>
              </span>
              <span className="text-info tabular-nums">{formatMinutesArabic(minutesUntilFajr)}</span>
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-3.5">
          {/* Fasting Status & Iftar Countdown */}
          <div className="p-4 rounded-[var(--radius-row)] bg-surface-raised/70 border border-line space-y-3">
            <div className="flex items-center justify-between gap-2.5">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-accent/15 text-accent-text flex items-center justify-center shrink-0">
                  <Utensils className="w-4 h-4" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <h4 className="text-xs sm:text-sm font-extrabold text-text-primary">
                    صيام اليوم {toArabicNumbers(hijriDay)} رمضان
                  </h4>
                  <p className="text-[11px] text-text-secondary mt-0.5 tabular-nums">
                    {minutesUntilMaghrib !== null
                      ? `متبقي على الإفطار: ${formatMinutesArabic(minutesUntilMaghrib)}`
                      : 'تقبل الله صيامكم وقيامكم'}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={onToggleTodayFasting}
                className={`min-h-10 px-3.5 rounded-[var(--radius-row)] text-xs font-bold flex items-center gap-1.5 cursor-pointer shrink-0 transition-colors ${
                  isTodayFasted
                    ? 'bg-accent text-white'
                    : 'bg-surface-card border border-line text-text-primary hover:bg-surface-raised'
                }`}
              >
                <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{isTodayFasted ? 'تم التسجيل' : 'سجّل الصيام'}</span>
              </button>
            </div>
          </div>

          {/* Quran Khatma quick card */}
          <div className="p-4 rounded-[var(--radius-row)] bg-accent/10 border border-accent/25 flex items-center justify-between gap-2.5 flex-wrap">
            <div className="flex items-center gap-2.5 min-w-0">
              <BookOpen className="w-5 h-5 text-accent-text shrink-0" aria-hidden="true" />
              <div className="min-w-0">
                <h4 className="text-xs sm:text-sm font-extrabold text-text-primary">
                  {activeKhatma ? activeKhatma.name || 'ختمة القرآن' : 'ورد القرآن اليومي'}
                </h4>
                <p className="text-[11px] text-text-secondary mt-0.5 tabular-nums">
                  {activeKhatma
                    ? `صفحة ${toArabicNumbers(activeKhatma.currentPage || 1)} من ${toArabicNumbers(activeKhatma.totalPages || 604)}`
                    : 'شهر رمضان الذي أنزل فيه القرآن'}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              {onQuickAddQuranPage && (
                <button
                  type="button"
                  onClick={onQuickAddQuranPage}
                  className="min-h-9 px-3 rounded-lg bg-accent text-white text-xs font-bold cursor-pointer"
                >
                  +١ صفحة
                </button>
              )}
              {onNavigateTab && (
                <button
                  type="button"
                  onClick={() => onNavigateTab('quran')}
                  className="min-h-9 px-3 rounded-lg bg-surface-card border border-line text-text-primary text-xs font-bold flex items-center gap-1 cursor-pointer"
                >
                  <span>المصحف</span>
                  <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>

          {/* Iftar Dua */}
          <div className="p-3.5 rounded-[var(--radius-row)] bg-gold/10 border border-gold/30 space-y-1.5 text-right">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-gold-text">دعاء الإفطار</span>
              <button
                type="button"
                onClick={() => handleCopy(IFTAR_DUA, 'iftar')}
                className="min-h-8 px-2 rounded-lg bg-surface-card border border-line text-text-secondary text-[11px] font-bold flex items-center gap-1 cursor-pointer"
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
