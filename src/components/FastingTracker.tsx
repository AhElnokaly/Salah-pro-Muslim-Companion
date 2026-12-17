/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Sun, CalendarCheck } from 'lucide-react';
import AppModal, { AppModalVariant } from './shared/AppModal';
import { AppSettings, RamadanQadaTracker, FastingLog } from '../types';
import {
  getHijriDate,
  getFastingDayClassification,
  getFastingCautionReason,
} from '../utils/hijri';
import { calculatePrayerTimes, getTimezoneOffsetForLocation } from '../utils/prayerCalc';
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
  const [activeSubTab, setActiveSubTab] = useState<'today' | 'log'>('today');
  const [fastType, setFastType] = useState<'Ramadan' | 'Sunnah' | 'Qada' | 'Kaffarah' | 'Nazar'>('Sunnah');
  const [customDate, setCustomDate] = useState(formatDateKey(new Date()));
  const [note, setNote] = useState('');
  const [appModal, setAppModal] = useState<{ message: string; variant: AppModalVariant } | null>(null);

  // Refresh day boundary once per minute (the 1s countdown lives inside FastingTodayCountdown)
  useEffect(() => {
    const timer = setInterval(() => {
      setNow(new Date());
    }, 60000);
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

      {/* Segmented Navigation Tabs */}
      <div
        role="tablist"
        aria-label="أقسام الصيام والنوافل"
        className="flex items-center gap-1 p-1 bg-surface-raised border border-line rounded-[var(--radius-row)]"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeSubTab === 'today'}
          onClick={() => setActiveSubTab('today')}
          className={`flex-1 min-h-10 py-2 px-3 rounded-lg text-xs font-black transition-all cursor-pointer flex items-center justify-center gap-1.5 border ${
            activeSubTab === 'today'
              ? 'bg-surface-card text-accent-text border-line shadow-xs'
              : 'border-transparent text-text-muted hover:text-text-primary'
          }`}
        >
          <Sun className="w-3.5 h-3.5 shrink-0" />
          <span>اليوم والفرص القادمة</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeSubTab === 'log'}
          onClick={() => setActiveSubTab('log')}
          className={`flex-1 min-h-10 py-2 px-3 rounded-lg text-xs font-black transition-all cursor-pointer flex items-center justify-center gap-1.5 border ${
            activeSubTab === 'log'
              ? 'bg-surface-card text-accent-text border-line shadow-xs'
              : 'border-transparent text-text-muted hover:text-text-primary'
          }`}
        >
          <CalendarCheck className="w-3.5 h-3.5 shrink-0" />
          <span>التسجيل والسجل</span>
          {totalFastedDays > 0 && (
            <span className="px-1.5 py-0.5 rounded-md bg-accent/15 text-accent-text text-[10px] font-black tabular-nums">
              {totalFastedDays}
            </span>
          )}
        </button>
      </div>

      <div key={activeSubTab} className="space-y-4 hemmaty-page-enter-up">
        {activeSubTab === 'today' ? (
          <>
            {/* 2. Today's Fasting & Countdown */}
            <FastingTodayCountdown
              isFastingToday={isFastingToday}
              todayLog={todayLog}
              fajrTime={times.Fajr}
              maghribTime={times.Maghrib}
              isForbiddenToday={isForbiddenToday}
              cautionReasonToday={cautionReasonToday}
              onToggleFastToday={handleToggleFastToday}
            />

            {/* 3. Moon Phase & White Days Synergy Widget */}
            <FastingMoonSynergy
              hijriToday={hijriToday}
              onNavigateTab={onNavigateTab}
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
          </>
        ) : (
          <>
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
          </>
        )}
      </div>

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
