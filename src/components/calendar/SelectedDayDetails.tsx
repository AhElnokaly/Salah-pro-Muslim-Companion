/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import {
  AlertTriangle,
  Calendar,
  ChevronLeft,
  Minus,
  Moon,
  Plus,
  Sparkles,
  Star,
} from 'lucide-react';
import type {
  AppSettings,
  FastingLog,
  PendingQadaPrayer,
  PrayerLog,
  QuranKhatma,
  QuranSession,
  RamadanQadaTracker,
  VoluntaryPrayerLog,
} from '../../types';
import {
  formatGregorianFullDateArabic,
  getHijriDate,
  toArabicNumbers,
} from '../../utils/hijri';
import { getMoonPhaseInfo } from '../../utils/moonPhases';
import { formatDateKey } from '../../utils/prayerDayBoundary';
import {
  getFastingRecommendation,
  getIslamicOccasion,
  isForbiddenFastDay,
} from './calendarHelpers';
import DayWorshipSection from './DayWorshipSection';

const EMOJI_STRIP_RE = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}]/gu;

function stripEmoji(text: string): string {
  return text.replace(EMOJI_STRIP_RE, '').replace(/\s+/g, ' ').trim();
}

interface SelectedDayDetailsProps {
  selectedDate: Date;
  settings: AppSettings;
  setSettings: React.Dispatch<React.SetStateAction<AppSettings>>;
  prayerLogs?: Record<string, Record<string, PrayerLog>>;
  setPrayerLogs?: React.Dispatch<React.SetStateAction<Record<string, Record<string, PrayerLog>>>>;
  pendingQadaPrayers?: PendingQadaPrayer[];
  setPendingQadaPrayers?: React.Dispatch<React.SetStateAction<PendingQadaPrayer[]>>;
  voluntaryPrayerLogs?: VoluntaryPrayerLog[];
  setVoluntaryPrayerLogs?: React.Dispatch<React.SetStateAction<VoluntaryPrayerLog[]>>;
  fastingLogs?: Record<string, FastingLog>;
  setFastingLogs?: React.Dispatch<React.SetStateAction<Record<string, FastingLog>>>;
  ramadanQada?: RamadanQadaTracker;
  setRamadanQada?: React.Dispatch<React.SetStateAction<RamadanQadaTracker>>;
  dhikrLogs?: Record<string, Record<string, number>>;
  setDhikrLogs?: React.Dispatch<React.SetStateAction<Record<string, Record<string, number>>>>;
  quranSessions?: QuranSession[];
  setQuranSessions?: React.Dispatch<React.SetStateAction<QuranSession[]>>;
  khatmat?: QuranKhatma[];
  setKhatmat?: React.Dispatch<React.SetStateAction<QuranKhatma[]>>;
  onNavigateTab?: (tab: string) => void;
}

export default function SelectedDayDetails({
  selectedDate,
  settings,
  setSettings,
  prayerLogs = {},
  setPrayerLogs,
  pendingQadaPrayers = [],
  setPendingQadaPrayers,
  voluntaryPrayerLogs = [],
  setVoluntaryPrayerLogs,
  fastingLogs = {},
  setFastingLogs,
  ramadanQada = { daysOwed: 0, daysCompleted: 0, trackMode: 'fasting', fidyaTarget: 0, fidyaCompleted: 0 },
  setRamadanQada,
  dhikrLogs = {},
  setDhikrLogs,
  quranSessions = [],
  setQuranSessions,
  khatmat = [],
  setKhatmat,
  onNavigateTab,
}: SelectedDayDetailsProps) {
  const dateKey = formatDateKey(selectedDate);
  const selectedHijri = getHijriDate(selectedDate, settings.hijriOffset);
  const rawOccasion = getIslamicOccasion(selectedHijri.day, selectedHijri.month);
  const selectedOccasion = rawOccasion ? stripEmoji(rawOccasion) : null;
  const isSelectedForbidden = isForbiddenFastDay(selectedHijri.day, selectedHijri.month);
  const fastingRecommendation = getFastingRecommendation(
    selectedDate,
    selectedHijri.day,
    selectedHijri.month,
    selectedHijri.monthName
  );
  const moonInfo = getMoonPhaseInfo(selectedHijri.day);

  const handleDecreaseOffset = () => {
    setSettings((prev) => ({ ...prev, hijriOffset: Math.max(-2, prev.hijriOffset - 1) }));
  };

  const handleIncreaseOffset = () => {
    setSettings((prev) => ({ ...prev, hijriOffset: Math.min(2, prev.hijriOffset + 1) }));
  };

  return (
    <section
      id="selected-day-details"
      className="bg-surface-card rounded-[var(--radius-card)] p-4 border border-line text-right space-y-4 min-w-0"
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-2 border-b border-line pb-3 flex-wrap">
        <span className="text-xs font-bold text-text-secondary">تفاصيل اليوم المحدد</span>
        <span className="text-xs font-semibold text-accent-text tabular-nums">
          {formatGregorianFullDateArabic(selectedDate)}
        </span>
      </div>

      {/* Hijri Date & Contextual Info */}
      <div className="space-y-3">
        <div className="flex items-start gap-2.5 min-w-0">
          <span className="w-9 h-9 rounded-[var(--radius-row)] bg-surface-raised border border-line text-accent-text flex items-center justify-center shrink-0">
            <Calendar className="w-4 h-4" />
          </span>
          <div className="min-w-0 space-y-0.5">
            <span className="text-[13px] font-semibold text-text-muted block">التاريخ الهجري</span>
            <span className="text-sm font-bold text-text-primary block">
              {toArabicNumbers(selectedHijri.day)} {selectedHijri.monthName}{' '}
              {toArabicNumbers(selectedHijri.year)} هـ
            </span>
          </div>
        </div>

        {/* Moon Phase Block */}
        <div className="p-3 rounded-[var(--radius-row)] bg-surface-raised border border-line flex items-start justify-between gap-2 flex-wrap">
          <div className="flex items-start gap-2.5 min-w-0 flex-1">
            <span className="w-8 h-8 rounded-[var(--radius-row)] bg-surface-card border border-line text-gold-text flex items-center justify-center shrink-0">
              <Moon className="w-4 h-4" />
            </span>
            <div className="min-w-0 space-y-1">
              <div className="flex items-center gap-1.5 flex-wrap text-xs">
                <span className="font-bold text-text-primary">
                  طور القمر: {moonInfo.name}
                </span>
                <span className="text-text-muted" aria-hidden="true">·</span>
                <span className="text-[13px] font-semibold text-text-secondary tabular-nums">
                  إضاءة {toArabicNumbers(moonInfo.illumination)}%
                </span>
              </div>
              <p className="text-xs text-text-secondary leading-relaxed">
                {moonInfo.desc}
              </p>
            </div>
          </div>

          {onNavigateTab && (
            <button
              type="button"
              onClick={() => onNavigateTab('moon')}
              className="min-h-11 px-2.5 rounded-[var(--radius-row)] text-xs font-bold text-accent-text hover:underline shrink-0 flex items-center gap-1 cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current"
            >
              <span>أطوار القمر</span>
              <ChevronLeft className="w-3.5 h-3.5 shrink-0" />
            </button>
          )}
        </div>

        {/* Islamic Occasion */}
        {selectedOccasion && (
          <div className="p-3 rounded-[var(--radius-row)] bg-surface-raised border border-line flex items-start gap-2.5">
            <Sparkles className="w-4 h-4 text-accent-text shrink-0 mt-0.5" />
            <div className="min-w-0 space-y-0.5">
              <span className="text-[13px] font-bold text-accent-text block">مناسبة مباركة</span>
              <p className="text-xs font-bold text-text-primary leading-relaxed">
                {selectedOccasion}
              </p>
            </div>
          </div>
        )}

        {/* Fasting Recommendation / Prohibition */}
        {fastingRecommendation && (
          <div className="p-3 rounded-[var(--radius-row)] bg-surface-raised border border-line flex items-start gap-2.5">
            {isSelectedForbidden ? (
              <AlertTriangle className="w-4 h-4 text-danger shrink-0 mt-0.5" />
            ) : (
              <Star className="w-4 h-4 text-gold-text shrink-0 mt-0.5" />
            )}
            <div className="min-w-0 space-y-0.5">
              <span
                className={`text-[13px] font-bold block ${
                  isSelectedForbidden ? 'text-danger' : 'text-gold-text'
                }`}
              >
                {isSelectedForbidden ? 'ملاحظة الفقه والعبادات' : 'صيام التطوع والسنن'}
              </span>
              <p className="text-xs font-bold text-text-primary leading-relaxed">
                {fastingRecommendation}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Inline Worship Records & 7-Day Archive */}
      <DayWorshipSection
        dateKey={dateKey}
        hijriDay={selectedHijri.day}
        hijriMonth={selectedHijri.month}
        settings={settings}
        prayerLogs={prayerLogs}
        setPrayerLogs={setPrayerLogs}
        pendingQadaPrayers={pendingQadaPrayers}
        setPendingQadaPrayers={setPendingQadaPrayers}
        voluntaryPrayerLogs={voluntaryPrayerLogs}
        setVoluntaryPrayerLogs={setVoluntaryPrayerLogs}
        fastingLogs={fastingLogs}
        setFastingLogs={setFastingLogs}
        ramadanQada={ramadanQada}
        setRamadanQada={setRamadanQada}
        dhikrLogs={dhikrLogs}
        setDhikrLogs={setDhikrLogs}
        quranSessions={quranSessions}
        setQuranSessions={setQuranSessions}
        khatmat={khatmat}
        setKhatmat={setKhatmat}
        onNavigateTab={onNavigateTab}
      />

      {/* Hijri Offset Quick Adjust Row */}
      <div className="border-t border-line pt-3 flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-1.5 flex-wrap min-w-0">
          <span className="text-xs font-bold text-text-secondary">مزامنة التقويم الهجري</span>
          <span className="text-[13px] text-text-muted">(لرؤية الهلال محلياً)</span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0" dir="ltr">
          <button
            type="button"
            onClick={handleDecreaseOffset}
            disabled={settings.hijriOffset === -2}
            aria-label="تأخير التاريخ الهجري يوم واحد"
            className="min-h-11 min-w-11 rounded-[var(--radius-row)] border border-line bg-surface-raised hover:border-text-muted flex items-center justify-center disabled:opacity-35 cursor-pointer text-text-primary transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current"
            title="تأخير يوم"
          >
            <Minus className="w-3.5 h-3.5" />
          </button>

          <span
            className={`text-xs font-bold min-w-20 text-center tabular-nums ${
              settings.hijriOffset > 0
                ? 'text-accent-text'
                : settings.hijriOffset < 0
                ? 'text-danger'
                : 'text-text-secondary'
            }`}
          >
            {settings.hijriOffset > 0
              ? `+${toArabicNumbers(settings.hijriOffset)} يوم`
              : settings.hijriOffset === 0
              ? 'مطابق للحساب'
              : `${toArabicNumbers(settings.hijriOffset)} يوم`}
          </span>

          <button
            type="button"
            onClick={handleIncreaseOffset}
            disabled={settings.hijriOffset === 2}
            aria-label="تقديم التاريخ الهجري يوم واحد"
            className="min-h-11 min-w-11 rounded-[var(--radius-row)] border border-line bg-surface-raised hover:border-text-muted flex items-center justify-center disabled:opacity-35 cursor-pointer text-text-primary transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current"
            title="تقديم يوم"
          >
            <Plus className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </section>
  );
}
