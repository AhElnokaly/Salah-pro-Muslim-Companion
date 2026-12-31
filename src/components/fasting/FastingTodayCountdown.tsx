/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Clock, Trash2, Sun, Moon, AlertTriangle, Info } from 'lucide-react';
import { FastingLog } from '../../types';
import { toArabicNumbers, FastingCautionReason } from '../../utils/hijri';
import { parseTimeToMinutes } from '../../utils/prayerCalc';

interface CountdownData {
  label: string;
  timeStr: string;
  percent?: number;
}

interface FastingTodayCountdownProps {
  isFastingToday: boolean;
  todayLog?: FastingLog;
  fajrTime?: string;
  maghribTime?: string;
  countdown?: CountdownData;
  isForbiddenToday?: boolean;
  cautionReasonToday?: FastingCautionReason;
  onToggleFastToday: (type: 'Ramadan' | 'Sunnah' | 'Qada' | 'Kaffarah' | 'Nazar') => void;
}

function computeCountdown(
  now: Date,
  isFastingToday: boolean,
  fajrTime?: string,
  maghribTime?: string
): CountdownData {
  if (!fajrTime || !maghribTime) return { label: '', timeStr: '' };

  const parseTimeToDate = (timeStr: string) => {
    const totalMins = parseTimeToMinutes(timeStr);
    const d = new Date(now);
    d.setHours(Math.floor(totalMins / 60), totalMins % 60, 0, 0);
    return d;
  };

  const imsakTime = parseTimeToDate(fajrTime);
  const iftarTime = parseTimeToDate(maghribTime);
  const imsakLimit = new Date(imsakTime.getTime() - 10 * 60 * 1000);

  const formatDiff = (diffMs: number) => {
    const hrs = Math.floor(diffMs / (3600 * 1000));
    const mins = Math.floor((diffMs % (3600 * 1000)) / (60 * 1000));
    const secs = Math.floor((diffMs % (60 * 1000)) / 1000);
    return toArabicNumbers(
      `${hrs.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
    );
  };

  if (isFastingToday) {
    if (now < iftarTime && now >= imsakLimit) {
      const diffMs = iftarTime.getTime() - now.getTime();
      return {
        label: 'الوقت المتبقي للإفطار (صلاة المغرب)',
        timeStr: formatDiff(diffMs),
        percent: Math.max(0, Math.min(100, 100 - (diffMs / (iftarTime.getTime() - imsakLimit.getTime())) * 100)),
      };
    }
    if (now >= iftarTime) {
      return {
        label: 'تقبل الله صيامكم! ذهب الظمأ وابتلت العروق',
        timeStr: toArabicNumbers('00:00:00'),
        percent: 100,
      };
    }
    return {
      label: 'الوقت المتبقي لبدء الصيام (الإمساك)',
      timeStr: formatDiff(imsakLimit.getTime() - now.getTime()),
      percent: 0,
    };
  }

  const nextImsak = new Date(imsakLimit);
  if (now >= imsakLimit) {
    nextImsak.setDate(nextImsak.getDate() + 1);
  }
  return {
    label: 'الوقت المتبقي للإمساك التالي',
    timeStr: formatDiff(nextImsak.getTime() - now.getTime()),
    percent: 0,
  };
}

export default function FastingTodayCountdown({
  isFastingToday,
  todayLog,
  fajrTime,
  maghribTime,
  countdown: externalCountdown,
  isForbiddenToday = false,
  cautionReasonToday,
  onToggleFastToday
}: FastingTodayCountdownProps) {
  const [tickNow, setTickNow] = useState(() => new Date());

  useEffect(() => {
    if (externalCountdown) return;
    const timer = setInterval(() => {
      setTickNow(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, [externalCountdown]);

  const countdown = externalCountdown ?? computeCountdown(tickNow, isFastingToday, fajrTime, maghribTime);

  return (
    <div
      className={`bg-surface-card rounded-[var(--radius-card)] p-4 border space-y-3.5 transition-colors duration-300 shadow-xs ${
        isForbiddenToday ? 'border-danger/45' : 'border-line'
      }`}
    >
      <h3 className="text-base font-black text-text-primary flex items-center gap-2">
        <Clock className={`w-5 h-5 shrink-0 ${isForbiddenToday ? 'text-danger' : 'text-accent-text'}`} />
        <span>حالة الصيام اليوم</span>
      </h3>

      {/* Forbidden Fast Day Banner */}
      {isForbiddenToday && (
        <div
          role="status"
          className="p-3.5 bg-danger/10 border border-danger/35 rounded-[var(--radius-row)] flex items-start gap-2.5 text-danger"
        >
          <AlertTriangle className="w-4.5 h-4.5 shrink-0 mt-0.5" />
          <div className="space-y-0.5 text-xs">
            <p className="font-black">يوم لا يُصام (العيد أو أيام التشريق)</p>
            <p className="text-[11px] text-text-secondary font-semibold leading-relaxed">
              يحرم الصيام شرعاً في يومي العيد وأيام التشريق؛ تم إيقاف تسجيل الصيام لهذا اليوم.
            </p>
          </div>
        </div>
      )}

      {/* Makruh / Caution Fast Banner */}
      {!isForbiddenToday && !isFastingToday && cautionReasonToday && (
        <div
          role="status"
          className="p-3.5 bg-gold/10 border border-gold/30 rounded-[var(--radius-row)] flex items-start gap-2.5 text-gold-text"
        >
          <Info className="w-4.5 h-4.5 shrink-0 mt-0.5" />
          <div className="space-y-0.5 text-xs">
            <p className="font-black">
              {cautionReasonToday === 'day_of_doubt'
                ? 'تنبيه: يوم الشك (٣٠ شعبان)'
                : 'تنبيه: إفراد يوم الجمعة بالصيام'}
            </p>
            <p className="text-[11px] text-text-secondary font-semibold leading-relaxed">
              {cautionReasonToday === 'day_of_doubt'
                ? 'يُكره التطوع بصيام يوم الشك إلا لمن وافق عادةً كان يصومها أو كان عليه قضاء.'
                : 'يُكره إفراد الجمعة بالتطوع، ويُشرع صيامه مع الخميس أو السبت أو إذا كان قضاءً أو نافلة معتادة.'}
            </p>
          </div>
        </div>
      )}

      {/* Big Circular Ring for Fasting Progress */}
      <div className="flex flex-col items-center justify-center py-4 bg-surface-raised rounded-[var(--radius-row)] border border-line">
        <div className="relative w-36 h-36 flex items-center justify-center">
          <svg className="absolute w-full h-full transform -rotate-90" viewBox="0 0 100 100">
            <circle 
              cx="50" 
              cy="50" 
              r="44" 
              stroke="rgba(163, 173, 179, 0.16)" 
              strokeWidth="4" 
              fill="transparent" 
            />
            <circle 
              cx="50" 
              cy="50" 
              r="44" 
              stroke={isForbiddenToday ? '#f87171' : '#f59e0b'} 
              strokeWidth="4" 
              fill="transparent" 
              strokeDasharray="276.46" 
              strokeDashoffset={276.46 - (276.46 * (countdown.percent ?? 0)) / 100}
              strokeLinecap="round"
              className="transition-all duration-1000 ease-out"
            />
          </svg>

          <div className="text-center space-y-1">
            <span className="text-[11px] text-text-muted font-bold block">
              {isForbiddenToday
                ? 'يوم فطر وعيد'
                : isFastingToday
                  ? 'أنت صائم اليوم'
                  : 'لم تسجل صياماً اليوم'}
            </span>
            <div className="text-2xl font-black font-mono tabular-nums tracking-widest text-text-primary leading-none">
              {toArabicNumbers(countdown.timeStr)}
            </div>
            <span className="text-[11px] text-gold-text font-bold block">
              {countdown.percent !== undefined ? `اكتمل ${toArabicNumbers(Math.round(countdown.percent))}%` : 'تتبع المسير'}
            </span>
          </div>
        </div>

        <p className="text-xs text-text-secondary mt-3 text-center px-4 font-semibold">
          {countdown.label}
        </p>
      </div>

      {/* Quick Log Buttons */}
      <div className="space-y-2">
        <p className="text-xs text-text-muted font-bold">تسجيل سريع لصيام اليوم:</p>
        {isFastingToday ? (
          <button
            type="button"
            onClick={() => onToggleFastToday(todayLog?.fastType || 'Sunnah')}
            className="w-full p-3.5 min-h-[44px] rounded-[var(--radius-row)] bg-danger/10 hover:bg-danger/20 text-danger border border-danger/30 flex items-center justify-center gap-2 text-xs sm:text-sm font-black cursor-pointer transition-all active:scale-98"
          >
            <Trash2 className="w-4 h-4 shrink-0" />
            <span>إلغاء صيام اليوم</span>
          </button>
        ) : (
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              disabled={isForbiddenToday}
              onClick={() => onToggleFastToday('Sunnah')}
              className="p-3 min-h-[52px] rounded-[var(--radius-row)] bg-surface-raised hover:bg-surface-page text-accent-text border border-line hover:border-accent/40 text-center font-extrabold flex flex-col items-center justify-center gap-1 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed transition-all active:scale-95"
            >
              <Sun className="w-4.5 h-4.5 text-gold-text shrink-0" />
              <span className="text-xs font-bold">صيام نافلة (سنة)</span>
            </button>
            <button
              type="button"
              disabled={isForbiddenToday}
              onClick={() => onToggleFastToday('Qada')}
              className="p-3 min-h-[52px] rounded-[var(--radius-row)] bg-surface-raised hover:bg-surface-page text-gold-text border border-line hover:border-gold/40 text-center font-extrabold flex flex-col items-center justify-center gap-1 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed transition-all active:scale-95"
            >
              <Moon className="w-4.5 h-4.5 text-gold-text shrink-0" />
              <span className="text-xs font-bold">صيام قضاء رمضان</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
