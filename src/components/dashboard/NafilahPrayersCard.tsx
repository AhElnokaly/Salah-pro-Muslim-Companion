import React from 'react';
import { Sparkles, Moon, Sun, Star, ChevronLeft } from 'lucide-react';
import { DailyPrayerLogs, DashboardTab } from '../../types';

interface NafilahPrayersCardProps {
  currentStyle: string;
  todayLogs: DailyPrayerLogs;
  handleUpdateNafilah: (prayerName: string, count: number) => void;
  setActiveTab?: (tab: DashboardTab) => void;
  toArabicNumbers: (n: number | string) => string;
}

export const NafilahPrayersCard: React.FC<NafilahPrayersCardProps> = ({
  todayLogs,
  handleUpdateNafilah,
  setActiveTab,
  toArabicNumbers,
}) => {
  const duhaLog = todayLogs['Duha'] || { status: 'not_yet', extraRakahs: 0 };
  const currentDuhaRakahs = duhaLog.status === 'A' ? (duhaLog.extraRakahs || 0) : 0;

  const qiyamLog = todayLogs['Qiyam'] || { status: 'not_yet', extraRakahs: 0 };
  const currentQiyamRakahs = qiyamLog.status === 'A' ? (qiyamLog.extraRakahs || 0) : 0;

  const witrLog = todayLogs['Witr'] || { status: 'not_yet', extraRakahs: 0 };
  const currentWitrRakahs = witrLog.status === 'A' ? (witrLog.extraRakahs || 0) : 0;

  return (
    <div
      dir="rtl"
      className="rounded-card p-4 sm:p-5 border border-line bg-surface-card text-text-primary shadow-sm transition-colors duration-300 space-y-4"
    >
      <div className="flex justify-between items-center pb-2.5 border-b border-line">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-row bg-gold/15 text-gold flex items-center justify-center shrink-0">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-text-primary leading-none">السنن الإضافية والنوافل</h3>
            <p className="text-[11px] text-text-muted font-medium mt-1">سجل سنن الضحى، قيام الليل، والوتر مباشرة</p>
          </div>
        </div>
      </div>

      {/* Dedicated Khushu & Qiyam Al-Layl Quick Entry Banner */}
      <button
        type="button"
        onClick={() => setActiveTab && setActiveTab('khushu')}
        className="w-full p-3 bg-gradient-to-l from-indigo-500/[0.08] via-surface-raised to-surface-raised hover:border-indigo-500/45 border border-indigo-500/25 rounded-row flex items-center justify-between text-xs font-semibold text-text-primary transition-colors cursor-pointer"
      >
        <div className="flex items-center gap-2">
          <Moon className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0" />
          <span>صفحة الخشوع وقيام الليل والتهجد</span>
        </div>
        <span className="text-[11px] bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 px-2.5 py-1 rounded-lg font-bold flex items-center gap-1 shrink-0">
          <span>افتح الصفحة</span>
          <ChevronLeft className="w-3.5 h-3.5" />
        </span>
      </button>

      <div className="space-y-3">
        {/* 1. Duha Prayer */}
        <div
          id="duha-card-section"
          className="p-3 rounded-row border border-amber-500/25 bg-amber-500/[0.05] transition-colors"
        >
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-lg bg-amber-500/15 text-amber-700 dark:text-amber-300 flex items-center justify-center shrink-0">
                <Sun className="w-4 h-4" />
              </div>
              <div>
                <span className="text-xs font-bold text-text-primary block">صلاة الضحى</span>
                <span className="text-[11px] text-amber-700 dark:text-amber-300 font-semibold block">
                  {currentDuhaRakahs > 0 ? `تمت صلاة ${toArabicNumbers(currentDuhaRakahs)} ركعات` : 'الضحى (٢، ٤، ٦، ٨)'}
                </span>
              </div>
            </div>

            {/* Direct Custom Increment/Decrement */}
            <div className="flex items-center gap-1.5 p-1 rounded-xl border border-line bg-surface-card" dir="ltr">
              <button
                type="button"
                aria-label="إنقاص ركعات الضحى"
                onClick={() => handleUpdateNafilah('Duha', Math.max(0, currentDuhaRakahs - 2))}
                disabled={currentDuhaRakahs <= 0}
                className="w-7 h-7 rounded-lg text-xs font-bold bg-surface-raised hover:bg-line/60 flex items-center justify-center disabled:opacity-30 cursor-pointer text-text-primary transition-colors"
              >
                -
              </button>
              <span className="text-xs font-mono font-bold text-text-primary min-w-[28px] text-center">
                {toArabicNumbers(currentDuhaRakahs)}
              </span>
              <button
                type="button"
                aria-label="زيادة ركعات الضحى"
                onClick={() => handleUpdateNafilah('Duha', currentDuhaRakahs === 0 ? 2 : Math.min(12, currentDuhaRakahs + 2))}
                disabled={currentDuhaRakahs >= 12}
                className="w-7 h-7 rounded-lg text-xs font-bold bg-surface-raised hover:bg-line/60 flex items-center justify-center disabled:opacity-30 cursor-pointer text-text-primary transition-colors"
              >
                +
              </button>
            </div>
          </div>

          {/* Predefined Quick Pill Selectors */}
          <div className="grid grid-cols-4 gap-1.5 pt-2.5">
            {[2, 4, 6, 8].map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => handleUpdateNafilah('Duha', currentDuhaRakahs === r ? 0 : r)}
                className={`py-1.5 text-[11px] font-semibold rounded-lg border transition-colors cursor-pointer ${
                  currentDuhaRakahs === r
                    ? 'bg-amber-500/15 border-amber-500/50 text-amber-800 dark:text-amber-300 font-bold'
                    : 'bg-surface-card border-line text-text-secondary hover:text-text-primary'
                }`}
              >
                {toArabicNumbers(r)} {r === 2 ? 'ركعتان' : 'ركعات'}
              </button>
            ))}
          </div>
        </div>

        {/* 2. Qiyam al-Layl */}
        <div className="p-3 rounded-row border border-indigo-500/25 bg-indigo-500/[0.05] transition-colors">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-lg bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 flex items-center justify-center shrink-0">
                <Moon className="w-4 h-4" />
              </div>
              <div>
                <span className="text-xs font-bold text-text-primary block">قيام الليل والتهجد</span>
                <span className="text-[11px] text-indigo-700 dark:text-indigo-300 font-semibold block">
                  {currentQiyamRakahs > 0 ? `تمت صلاة ${toArabicNumbers(currentQiyamRakahs)} ركعة` : 'التهجد (٢، ٤، ٦، ٨+)'}
                </span>
              </div>
            </div>

            {/* Direct Custom Increment/Decrement */}
            <div className="flex items-center gap-1.5 p-1 rounded-xl border border-line bg-surface-card" dir="ltr">
              <button
                type="button"
                aria-label="إنقاص ركعات قيام الليل"
                onClick={() => handleUpdateNafilah('Qiyam', Math.max(0, currentQiyamRakahs - 2))}
                disabled={currentQiyamRakahs <= 0}
                className="w-7 h-7 rounded-lg text-xs font-bold bg-surface-raised hover:bg-line/60 flex items-center justify-center disabled:opacity-30 cursor-pointer text-text-primary transition-colors"
              >
                -
              </button>
              <span className="text-xs font-mono font-bold text-text-primary min-w-[28px] text-center">
                {toArabicNumbers(currentQiyamRakahs)}
              </span>
              <button
                type="button"
                aria-label="زيادة ركعات قيام الليل"
                onClick={() => handleUpdateNafilah('Qiyam', currentQiyamRakahs === 0 ? 2 : Math.min(40, currentQiyamRakahs + 2))}
                disabled={currentQiyamRakahs >= 40}
                className="w-7 h-7 rounded-lg text-xs font-bold bg-surface-raised hover:bg-line/60 flex items-center justify-center disabled:opacity-30 cursor-pointer text-text-primary transition-colors"
              >
                +
              </button>
            </div>
          </div>

          {/* Predefined Quick Pill Selectors */}
          <div className="grid grid-cols-4 gap-1.5 pt-2.5">
            {[2, 4, 8, 10].map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => handleUpdateNafilah('Qiyam', currentQiyamRakahs === r ? 0 : r)}
                className={`py-1.5 text-[11px] font-semibold rounded-lg border transition-colors cursor-pointer ${
                  currentQiyamRakahs === r
                    ? 'bg-indigo-500/15 border-indigo-500/50 text-indigo-800 dark:text-indigo-300 font-bold'
                    : 'bg-surface-card border-line text-text-secondary hover:text-text-primary'
                }`}
              >
                {toArabicNumbers(r)} {r === 2 ? 'ركعتان' : 'ركعات'}
              </button>
            ))}
          </div>
        </div>

        {/* 3. Witr & Shaf' */}
        <div className="p-3 rounded-row border border-emerald-500/25 bg-emerald-500/[0.05] transition-colors">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-lg bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 flex items-center justify-center shrink-0">
                <Star className="w-4 h-4" />
              </div>
              <div>
                <span className="text-xs font-bold text-text-primary block">الشفع والوتر</span>
                <span className="text-[11px] text-emerald-700 dark:text-emerald-300 font-semibold block">
                  {currentWitrRakahs > 0 ? `تمت صلاة ${toArabicNumbers(currentWitrRakahs)} ركعة` : 'الوتر (١، ٣، ٥، ٧)'}
                </span>
              </div>
            </div>

            {/* Direct Custom Increment/Decrement */}
            <div className="flex items-center gap-1.5 p-1 rounded-xl border border-line bg-surface-card" dir="ltr">
              <button
                type="button"
                aria-label="إنقاص ركعات الوتر"
                onClick={() => handleUpdateNafilah('Witr', currentWitrRakahs <= 1 ? 0 : currentWitrRakahs - 2)}
                disabled={currentWitrRakahs <= 0}
                className="w-7 h-7 rounded-lg text-xs font-bold bg-surface-raised hover:bg-line/60 flex items-center justify-center disabled:opacity-30 cursor-pointer text-text-primary transition-colors"
              >
                -
              </button>
              <span className="text-xs font-mono font-bold text-text-primary min-w-[28px] text-center">
                {toArabicNumbers(currentWitrRakahs)}
              </span>
              <button
                type="button"
                aria-label="زيادة ركعات الوتر"
                onClick={() => handleUpdateNafilah('Witr', currentWitrRakahs === 0 ? 1 : Math.min(15, currentWitrRakahs + 2))}
                disabled={currentWitrRakahs >= 15}
                className="w-7 h-7 rounded-lg text-xs font-bold bg-surface-raised hover:bg-line/60 flex items-center justify-center disabled:opacity-30 cursor-pointer text-text-primary transition-colors"
              >
                +
              </button>
            </div>
          </div>

          {/* Predefined Quick Pill Selectors (Odd values only for Witr) */}
          <div className="grid grid-cols-4 gap-1.5 pt-2.5">
            {[1, 3, 5, 7].map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => handleUpdateNafilah('Witr', currentWitrRakahs === r ? 0 : r)}
                className={`py-1.5 text-[11px] font-semibold rounded-lg border transition-colors cursor-pointer ${
                  currentWitrRakahs === r
                    ? 'bg-emerald-500/15 border-emerald-500/50 text-emerald-800 dark:text-emerald-300 font-bold'
                    : 'bg-surface-card border-line text-text-secondary hover:text-text-primary'
                }`}
              >
                {toArabicNumbers(r)} {r === 1 ? 'ركعة' : 'ركعات'}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
