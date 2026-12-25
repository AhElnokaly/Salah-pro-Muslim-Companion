import React from 'react';
import { Pointer, Volume2 } from 'lucide-react';
import { PrayerName, DailyPrayerLogs } from '../../types';

interface MainPrayerCardPrayersRowProps {
  current: PrayerName | null;
  times: Record<string, string>;
  todayLogs: DailyPrayerLogs;
  now: Date;
  getArabicPrayerName: (p: PrayerName, date?: Date) => string;
  toArabicNumbers: (n: number | string) => string;
  isPrayerInFuture: (p: PrayerName, date: Date, times: Record<string, string>) => boolean;
  setShowDuhaQuickLog: (show: boolean) => void;
  setFuturePrayerWarning: (p: PrayerName | null) => void;
  setSelectedPrayerToLog: (p: PrayerName | null) => void;
}

export const MainPrayerCardPrayersRow: React.FC<MainPrayerCardPrayersRowProps> = ({
  current,
  times,
  todayLogs,
  now,
  getArabicPrayerName,
  toArabicNumbers,
  isPrayerInFuture,
  setShowDuhaQuickLog,
  setFuturePrayerWarning,
  setSelectedPrayerToLog,
}) => {
  const currentLog = current && current !== 'Sunrise' ? todayLogs[current] : undefined;
  const isCurrentLogged = currentLog && (currentLog.status === 'A' || currentLog.status === 'B' || currentLog.status === 'D' || currentLog.status === 'E');
  const needsAttention = current && current !== 'Sunrise' && !isCurrentLogged;

  return (
    <div className="w-full z-10 pt-0.5 flex flex-col gap-1.5">
      <div className="flex items-center justify-between gap-2 px-0.5">
        {needsAttention ? (
          <p className="text-xs text-white dark:text-gold font-semibold leading-tight flex items-center gap-1 min-w-0 truncate">
            <Pointer className="w-3 h-3 shrink-0" aria-hidden="true" />
            <span className="truncate">حان وقت صلاة {getArabicPrayerName(current, now)}! اضغط لتسجيل صلاتك</span>
          </p>
        ) : (
          <p className="text-xs text-white/90 font-medium leading-tight min-w-0 truncate">
            انقر على صلاة لتسجيل الفريضة والسنن
          </p>
        )}
        {current && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              window.dispatchEvent(new CustomEvent('trigger-athan-simulation', { detail: { prayerName: current } }));
            }}
            className="relative py-1 px-2.5 bg-gold hover:brightness-95 active:scale-95 text-text-primary dark:text-surface-page font-semibold rounded-full text-xs leading-none flex items-center gap-1 cursor-pointer transition-colors shrink-0"
            title="استماع لأذان الصلاة الحالية"
            aria-label="استماع لأذان الصلاة الحالية"
          >
            <span
              aria-hidden="true"
              data-touch-target="true"
              className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 min-h-11 min-w-11 w-full"
            />
            <Volume2 className="w-3 h-3 shrink-0" aria-hidden="true" />
            <span>الأذان</span>
          </button>
        )}
      </div>

      <div role="list" aria-label="أوقات الصلوات الخمس والشروق" className="grid grid-cols-6 gap-1 sm:gap-1.5 text-center">
        {(['Fajr', 'Sunrise', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'] as PrayerName[]).map((pName) => {
          const isActive = current === pName;
          const isSunrise = pName === 'Sunrise';
          const log = !isSunrise ? todayLogs[pName] : undefined;
          const status = log?.status || 'future';

          const duhaLog = isSunrise ? todayLogs['Duha'] : undefined;
          const duhaRakahs = duhaLog?.status === 'A' ? (duhaLog.extraRakahs || 0) : 0;
          const duhaBarClass =
            duhaRakahs >= 8
              ? 'bg-worship-fasting'
              : duhaRakahs >= 6
              ? 'bg-worship-prayer'
              : duhaRakahs >= 4
              ? 'bg-gold'
              : 'bg-info';

          const bgClass = isActive
            ? 'bg-gold text-text-primary dark:text-surface-page font-semibold'
            : 'bg-black/30 hover:bg-black/40 text-white';
          const borderClass = isActive ? 'border-gold' : 'border-white/15';
          const textNameClass = isActive ? 'text-text-primary dark:text-surface-page' : 'text-white';
          const textTimeClass = isActive ? 'text-text-primary/90 dark:text-surface-page/90' : 'text-white/90';

          const hasSunnahBefore = !isSunrise && (pName === 'Fajr' || pName === 'Dhuhr');
          const hasSunnahAfter = !isSunrise && (pName === 'Dhuhr' || pName === 'Maghrib' || pName === 'Isha');
          const sunnahBeforeMax = pName === 'Dhuhr' ? 4 : 2;
          const sunnahAfterMax = 2;

          const currentSunnahBefore = log?.sunnahBefore || 0;
          const currentSunnahAfter = log?.sunnahAfter || 0;

          const isBeforeDone = currentSunnahBefore >= sunnahBeforeMax;
          const isAfterDone = currentSunnahAfter >= sunnahAfterMax;
          const isBeforeStarted = currentSunnahBefore > 0 && !isBeforeDone;
          const isAfterStarted = currentSunnahAfter > 0 && !isAfterDone;

          const statusBarClass =
            status === 'A'
              ? isActive ? 'bg-surface-page' : 'bg-worship-prayer'
              : status === 'B'
              ? isActive ? 'bg-surface-page' : 'bg-worship-sunnah'
              : status === 'E'
              ? isActive ? 'bg-surface-page/70' : 'bg-text-muted'
              : isActive ? 'bg-surface-page' : 'bg-danger';

          return (
            <button 
              key={pName} 
              type="button"
              role="listitem"
              aria-current={isActive ? 'time' : undefined}
              aria-label={
                isSunrise
                  ? duhaRakahs > 0
                    ? `وقت الشروق ${toArabicNumbers(times[pName])} - تم تسجيل صلاة الضحى (${toArabicNumbers(duhaRakahs)} ركعات)`
                    : `وقت الشروق ${toArabicNumbers(times[pName])} - تسجيل صلاة الضحى`
                  : `صلاة ${getArabicPrayerName(pName, now)} الساعة ${toArabicNumbers(times[pName])}${isActive ? ' (الصلاة الحالية)' : ''} - تسجيل الفريضة والسنن`
              }
              onClick={() => {
                if (isSunrise) {
                  setShowDuhaQuickLog(true);
                  return;
                }
                if (isPrayerInFuture(pName, now, times)) {
                  setFuturePrayerWarning(pName);
                } else {
                  setSelectedPrayerToLog(pName);
                }
              }}
              className={`flex flex-col items-center py-1.5 px-0.5 rounded-xl transition-colors duration-300 border ${borderClass} ${bgClass} cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current relative`}
            >
              <span
                aria-hidden="true"
                data-touch-target="true"
                className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 min-h-11 min-w-11 w-full"
              />

              <span className={`text-xs block font-semibold leading-none ${textNameClass}`}>
                {getArabicPrayerName(pName, now)}
              </span>
              <span className={`text-xs block mt-0.5 font-medium leading-none tabular-nums ${textTimeClass}`}>
                {toArabicNumbers(times[pName])}
              </span>

              <div className="flex gap-1 mt-1 justify-center items-center h-2">
                {isSunrise ? (
                  duhaRakahs > 0 ? (
                    <span
                      title={`صلاة الضحى: ${toArabicNumbers(duhaRakahs)} ركعات`}
                      className={isActive ? 'inline-flex items-center px-1 py-0.5 rounded-full bg-surface-page/90' : 'inline-flex items-center'}
                    >
                      <span className={`w-4 h-1 rounded-full ${duhaBarClass}`} />
                    </span>
                  ) : isActive ? (
                    <span className="w-4 h-1 rounded-full bg-text-primary/35 dark:bg-surface-page/35" />
                  ) : null
                ) : status !== 'future' ? (
                  <span className={`w-4 h-1 rounded-full ${statusBarClass}`} />
                ) : isActive ? (
                  <span className="w-4 h-1 rounded-full bg-text-primary/35 dark:bg-surface-page/35" />
                ) : null}
                {!isSunrise && hasSunnahBefore && (
                  <span 
                    title={`سنة قبلية: ${toArabicNumbers(currentSunnahBefore)}/${toArabicNumbers(sunnahBeforeMax)} ركعات`}
                    className={`w-1 h-1 rounded-full transition-colors ${
                      isBeforeDone
                        ? isActive ? 'bg-text-primary dark:bg-surface-page' : 'bg-worship-sunnah'
                        : isBeforeStarted
                        ? isActive ? 'bg-text-primary/60 dark:bg-surface-page/60 border border-current' : 'bg-worship-sunnah/60 border border-worship-sunnah'
                        : isActive ? 'bg-text-primary/25 dark:bg-surface-page/25' : 'bg-white/30'
                    }`} 
                  />
                )}
                {!isSunrise && hasSunnahAfter && (
                  <span 
                    title={`سنة بعدية: ${toArabicNumbers(currentSunnahAfter)}/${toArabicNumbers(sunnahAfterMax)} ركعات`}
                    className={`w-1 h-1 rounded-full transition-colors ${
                      isAfterDone
                        ? isActive ? 'bg-text-primary dark:bg-surface-page' : 'bg-worship-sunnah'
                        : isAfterStarted
                        ? isActive ? 'bg-text-primary/60 dark:bg-surface-page/60 border border-current' : 'bg-worship-sunnah/60 border border-worship-sunnah'
                        : isActive ? 'bg-text-primary/25 dark:bg-surface-page/25' : 'bg-white/30'
                    }`} 
                  />
                )}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
