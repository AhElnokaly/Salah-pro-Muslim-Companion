/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import AppModal, { AppModalVariant } from './shared/AppModal';
import { AppSettings, RamadanQadaTracker, FastingLog } from '../types';
import {
  getHijriDate,
  getFastingDayClassification,
  getFastingCautionReason,
  toArabicNumbers,
} from '../utils/hijri';
import { calculatePrayerTimes, parseTimeToMinutes, getTimezoneOffsetForLocation } from '../utils/prayerCalc';
import { formatDateKey } from '../utils/prayerDayBoundary';
import { setFasting } from '../domain/worshipLogging';
import FastingHeroBanner from './fasting/FastingHeroBanner';
import FastingMoonSynergy from './fasting/FastingMoonSynergy';
import FastingTodayCountdown from './fasting/FastingTodayCountdown';
import FastingRecommendations from './fasting/FastingRecommendations';
import { getRecommendedFasts } from './fasting/recommendedFasts';
import FastingManualEntryForm from './fasting/FastingManualEntryForm';
import FastingHistoryLog from './fasting/FastingHistoryLog';

interface FastingTrackerProps {
  settings: AppSettings;
  fastingLogs: Record<string, FastingLog>;
  setFastingLogs: React.Dispatch<React.SetStateAction<Record<string, FastingLog>>>;
  ramadanQada: RamadanQadaTracker;
  setRamadanQada: React.Dispatch<React.SetStateAction<RamadanQadaTracker>>;
  onNavigateTab?: (tab: string) => void;
}

export default function FastingTracker({
  settings,
  fastingLogs,
  setFastingLogs,
  ramadanQada,
  setRamadanQada,
  onNavigateTab
}: FastingTrackerProps) {
  const [now, setNow] = useState(new Date());
  const [fastType, setFastType] = useState<'Ramadan' | 'Sunnah' | 'Qada' | 'Kaffarah' | 'Nazar'>('Sunnah');
  const [customDate, setCustomDate] = useState(formatDateKey(new Date()));
  const [note, setNote] = useState('');
  const [appModal, setAppModal] = useState<{ message: string; variant: AppModalVariant } | null>(null);

  // Keep clock updated
  useEffect(() => {
    const timer = setInterval(() => {
      setNow(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const todayStr = formatDateKey(now);
  const hijriToday = getHijriDate(now, settings.hijriOffset);

  const yesterday = new Date(now);
  yesterday.setDate(yesterday.getDate() - 1);
  const tomorrow = new Date(now);
  tomorrow.setDate(tomorrow.getDate() + 1);

  const isForbiddenToday = getFastingDayClassification(now, settings.hijriOffset) === 'forbidden';
  const cautionReasonToday = getFastingCautionReason(now, settings.hijriOffset, {
    thursdayFasted: Boolean(fastingLogs[formatDateKey(yesterday)]?.fasted),
    saturdayFasted: Boolean(fastingLogs[formatDateKey(tomorrow)]?.fasted),
  });

  // Calculate prayer times to get Iftar (Maghrib) and Imsak (Fajr) times
  const tzOffset = getTimezoneOffsetForLocation(now, settings.timezoneId);
  const times = calculatePrayerTimes(
    now,
    settings.latitude,
    settings.longitude,
    tzOffset,
    settings.calcMethod,
    settings.madhab,
    settings.prayerOffsets || {}
  );

  // Fasting Status for Today
  const todayLog = fastingLogs[todayStr];
  const isFastingToday = todayLog?.fasted || false;

  // Countdown calculations
  const getFastingCountdown = () => {
    if (!times.Fajr || !times.Maghrib) return { label: '', timeStr: '' };

    const parseTimeToDate = (timeStr: string) => {
      if (!timeStr) return new Date(now);
      const totalMins = parseTimeToMinutes(timeStr);
      const d = new Date(now);
      d.setHours(Math.floor(totalMins / 60), totalMins % 60, 0, 0);
      return d;
    };

    const imsakTime = parseTimeToDate(times.Fajr);
    const iftarTime = parseTimeToDate(times.Maghrib);

    // Subtract 10 mins for safe Imsak from Fajr
    const imsakLimit = new Date(imsakTime.getTime() - 10 * 60 * 1000);

    if (isFastingToday) {
      if (now < iftarTime && now >= imsakLimit) {
        const diffMs = iftarTime.getTime() - now.getTime();
        const hrs = Math.floor(diffMs / (3600 * 1000));
        const mins = Math.floor((diffMs % (3600 * 1000)) / (60 * 1000));
        const secs = Math.floor((diffMs % (60 * 1000)) / 1000);
        return {
          label: 'الوقت المتبقي للإفطار (صلاة المغرب)',
          timeStr: toArabicNumbers(`${hrs.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`),
          percent: Math.max(0, Math.min(100, 100 - (diffMs / (iftarTime.getTime() - imsakLimit.getTime())) * 100))
        };
      } else if (now >= iftarTime) {
        return {
          label: 'تقبل الله صيامكم! ذهب الظمأ وابتلت العروق',
          timeStr: toArabicNumbers('00:00:00'),
          percent: 100
        };
      } else {
        const diffMs = imsakLimit.getTime() - now.getTime();
        const hrs = Math.floor(diffMs / (3600 * 1000));
        const mins = Math.floor((diffMs % (3600 * 1000)) / (60 * 1000));
        const secs = Math.floor((diffMs % (60 * 1000)) / 1000);
        return {
          label: 'الوقت المتبقي لبدء الصيام (الإمساك)',
          timeStr: toArabicNumbers(`${hrs.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`),
          percent: 0
        };
      }
    } else {
      let nextImsak = new Date(imsakLimit);
      if (now >= imsakLimit) {
        nextImsak.setDate(nextImsak.getDate() + 1);
      }
      const diffMs = nextImsak.getTime() - now.getTime();
      const hrs = Math.floor(diffMs / (3600 * 1000));
      const mins = Math.floor((diffMs % (3600 * 1000)) / (60 * 1000));
      const secs = Math.floor((diffMs % (60 * 1000)) / 1000);
      return {
        label: 'الوقت المتبقي للإمساك التالي',
        timeStr: toArabicNumbers(`${hrs.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`),
        percent: 0
      };
    }
  };

  const countdown = getFastingCountdown();

  // Handle Fasting Action Today
  const handleToggleFastToday = (type: 'Ramadan' | 'Sunnah' | 'Qada' | 'Kaffarah' | 'Nazar') => {
    const res = setFasting(
      { fastingLogs, ramadanQada },
      todayStr,
      {
        toggle: true,
        fastType: type,
        hijriOffset: settings.hijriOffset,
        todayStr,
      }
    );
    if (!res.ok) {
      setAppModal({ message: res.message, variant: 'warning' });
      return;
    }

    setFastingLogs(res.state.fastingLogs);
    setRamadanQada(res.state.ramadanQada);
  };

  // Add custom past fast record
  const handleAddPastFast = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customDate) return;

    const res = setFasting(
      { fastingLogs, ramadanQada },
      customDate,
      {
        fasted: true,
        fastType,
        reason: note || undefined,
        hijriOffset: settings.hijriOffset,
        todayStr,
      }
    );
    if (!res.ok) {
      setAppModal({ message: res.message, variant: 'warning' });
      return;
    }

    setFastingLogs(res.state.fastingLogs);
    setRamadanQada(res.state.ramadanQada);
    setNote('');
    setAppModal({ message: 'تم تسجيل يوم الصيام بنجاح! تقبل الله طاعاتكم.', variant: 'success' });
  };

  // Delete a fast log
  const handleDeleteLog = (dateStr: string) => {
    if (!fastingLogs[dateStr]) return;

    const res = setFasting(
      { fastingLogs, ramadanQada },
      dateStr,
      {
        fasted: false,
        todayStr,
      }
    );
    if (!res.ok) return;

    setFastingLogs(res.state.fastingLogs);
    setRamadanQada(res.state.ramadanQada);
  };

  const recommendations = getRecommendedFasts(now, settings.hijriOffset);

  // Statistics
  const fastingLogsList = Object.values(fastingLogs).filter(l => l.fasted);
  const totalFastedDays = fastingLogsList.length;
  const sunnahFasted = fastingLogsList.filter(l => l.fastType === 'Sunnah').length;
  const qadaFasted = fastingLogsList.filter(l => l.fastType === 'Qada').length;

  return (
    <div id="fasting-tracker-root" className="space-y-4 text-right pb-10" dir="rtl">
      {/* 1. Ramadan / Qada Summary & Main Tracker Banner */}
      <FastingHeroBanner
        hijriToday={hijriToday}
        totalFastedDays={totalFastedDays}
        sunnahFasted={sunnahFasted}
        qadaFasted={qadaFasted}
        ramadanQada={ramadanQada}
        setRamadanQada={setRamadanQada}
      />

      {/* 2. Moon Phase & White Days Synergy Widget */}
      <FastingMoonSynergy
        hijriToday={hijriToday}
        onNavigateTab={onNavigateTab}
      />

      {/* 3. Today's Fasting & Countdown */}
      <FastingTodayCountdown
        isFastingToday={isFastingToday}
        todayLog={todayLog}
        countdown={countdown}
        isForbiddenToday={isForbiddenToday}
        cautionReasonToday={cautionReasonToday}
        onToggleFastToday={handleToggleFastToday}
      />

      {/* 4. Recommended Days to Fast */}
      <FastingRecommendations
        recommendations={recommendations}
        fastingLogs={fastingLogs}
        setFastingLogs={setFastingLogs}
        ramadanQada={ramadanQada}
        setRamadanQada={setRamadanQada}
        hijriOffset={settings.hijriOffset}
        todayStr={todayStr}
        onNotify={(message, variant) => setAppModal({ message, variant })}
      />

      {/* 5. Manual Past Fast Entry */}
      <FastingManualEntryForm
        customDate={customDate}
        setCustomDate={setCustomDate}
        todayStr={todayStr}
        hijriOffset={settings.hijriOffset}
        fastType={fastType}
        setFastType={setFastType}
        note={note}
        setNote={setNote}
        onSubmit={handleAddPastFast}
      />

      {/* 6. Fasting History Log */}
      <FastingHistoryLog
        fastingLogsList={fastingLogsList}
        onDeleteLog={handleDeleteLog}
      />

      {appModal && (
        <AppModal
          message={appModal.message}
          variant={appModal.variant}
          onClose={() => setAppModal(null)}
        />
      )}
    </div>
  );
}
