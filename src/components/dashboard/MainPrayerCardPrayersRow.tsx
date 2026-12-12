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
    <div className="w-full z-10 pt-1 flex flex-col gap-1.5">
      <div className="flex items-center justify-between gap-2 px-1">
        {needsAttention ? (
          <p className="text-sm text-white font-bold leading-tight bg-black/35 rounded-lg px-2 py-0.5 flex items-center gap-1 min-w-0">
            <Pointer className="w-4 h-4 text-white shrink-0" aria-hidden="true" />
            <span>حان وقت صلاة {getArabicPrayerName(current, now)}! اضغط لتسجيل صلاتك</span>
          </p>
        ) : (
          <p className="text-sm text-white/90 font-semibold leading-none bg-black/35 rounded-lg px-2 py-1 min-w-0">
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
            className="relative py-1 px-2.5 bg-black/35 hover:bg-black/50 border border-white/15 active:scale-95 text-white font-bold rounded-lg text-sm leading-none flex items-center gap-1 cursor-pointer transition-colors shrink-0"
            title="استماع لأذان الصلاة الحالية"
            aria-label="استماع لأذان الصلاة الحالية"
          >
            <span
              aria-hidden="true"
              data-touch-target="true"
              className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 min-h-11 min-w-11 w-full"
            />
            <Volume2 className="w-4 h-4 text-white shrink-0" aria-hidden="true" />
            <span>الأذان</span>
          </button>
        )}
      </div>

      <div role="list" aria-label="أوقات الصلوات الخمس والشروق" className="grid grid-cols-6 gap-1 text-center">
        {(['Fajr', 'Sunrise', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'] as PrayerName[]).map((pName) => {
          const isActive = current === pName;
          const isSunrise = pName === 'Sunrise';
          const log = !isSunrise ? todayLogs[pName] : undefined;
          const status = log?.status || 'future';

          const bgClass = isActive
            ? 'bg-surface-card text-text-primary shadow-sm font-bold'
            : 'bg-black/25 hover:bg-black/35 text-white';
          const borderClass = isActive ? 'border-line' : 'border-white/10';
          const textNameClass = isActive ? 'text-text-primary' : 'text-white';
          const textTimeClass = isActive ? 'text-text-secondary' : 'text-white/90';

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

          const statusDotClass =
            status === 'A'
              ? 'bg-worship-prayer'
              : status === 'B'
              ? 'bg-worship-sunnah'
              : status === 'E'
              ? 'bg-text-muted'
              : 'bg-danger';

          return (
            <button 
              key={pName} 
              type="button"
              role="listitem"
              aria-current={isActive ? 'time' : undefined}
              aria-label={isSunrise ? `وقت الشروق ${toArabicNumbers(times[pName])} - تسجيل صلاة الضحى` : `صلاة ${getArabicPrayerName(pName, now)} الساعة ${toArabicNumbers(times[pName])}${isActive ? ' (الصلاة الحالية)' : ''} - تسجيل الفريضة والسنن`}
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
              className={`flex flex-col items-center py-1 px-0.5 rounded-xl transition-colors duration-300 border ${borderClass} ${bgClass} cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current relative`}
            >
              <span
                aria-hidden="true"
                data-touch-target="true"
                className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 min-h-11 min-w-11 w-full"
              />
              {!isActive && !isSunrise && status !== 'future' && (
                <span className={`w-1 h-1 rounded-full absolute top-1 end-1 ${statusDotClass}`} />
              )}
              
              {isActive && (
                <span
                  className={`w-1 h-1 rounded-full absolute top-1 end-1 ${
                    !isSunrise && status !== 'future' ? statusDotClass : 'bg-accent'
                  }`}
                />
              )}

              <span className={`text-sm block font-bold leading-none whitespace-nowrap ${textNameClass}`}>
                {getArabicPrayerName(pName, now)}
              </span>
              <span className={`text-sm block mt-0.5 font-semibold leading-none whitespace-nowrap tabular-nums ${textTimeClass}`}>
                {toArabicNumbers(times[pName])}
              </span>

              {!isSunrise && (hasSunnahBefore || hasSunnahAfter) ? (
                <div className="flex gap-0.5 mt-1 justify-center items-center">
                  {hasSunnahBefore && (
                    <span 
                      title={`سنة قبلية: ${toArabicNumbers(currentSunnahBefore)}/${toArabicNumbers(sunnahBeforeMax)} ركعات`}
                      className={`w-1 h-1 rounded-full transition-colors ${
                        isBeforeDone
                          ? 'bg-worship-sunnah'
                          : isBeforeStarted
                          ? 'bg-worship-sunnah/60 border border-worship-sunnah'
                          : isActive ? 'bg-text-muted' : 'bg-white/25'
                      }`} 
                    />
                  )}
                  {hasSunnahAfter && (
                    <span 
                      title={`سنة بعدية: ${toArabicNumbers(currentSunnahAfter)}/${toArabicNumbers(sunnahAfterMax)} ركعات`}
                      className={`w-1 h-1 rounded-full transition-colors ${
                        isAfterDone
                          ? 'bg-worship-sunnah'
                          : isAfterStarted
                          ? 'bg-worship-sunnah/60 border border-worship-sunnah'
                          : isActive ? 'bg-text-muted' : 'bg-white/25'
                      }`} 
                    />
                  )}
                </div>
              ) : (
                <div className="h-2" />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};
