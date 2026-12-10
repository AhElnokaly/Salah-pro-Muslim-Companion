/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import {
  AppSettings,
  FastingLog,
  PendingQadaPrayer,
  PrayerLog,
  QuranKhatma,
  QuranSession,
  RamadanQadaTracker,
  VoluntaryPrayerLog,
} from '../types';
import {
  getArabicMonthNameGregorian,
  getHijriDate,
  toArabicNumbers,
} from '../utils/hijri';
import { getDateFromPrayerDay } from '../utils/prayerDayBoundary';
import { isValidDateKey } from '../domain/worshipLogging';
import CalendarGridCard from './calendar/CalendarGridCard';
import SelectedDayDetails from './calendar/SelectedDayDetails';
import WorshipProgressHub from './calendar/WorshipProgressHub';
import { CalendarGridCell } from './calendar/calendarHelpers';

interface IslamicCalendarProps {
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
  targetCalendarDate?: { dateKey: string; seq: number } | null;
  onNavigateTab?: (tab: string) => void;
}

export default function IslamicCalendar({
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
  targetCalendarDate,
  onNavigateTab,
}: IslamicCalendarProps) {
  const [viewDate, setViewDate] = useState<Date>(() => {
    if (targetCalendarDate && isValidDateKey(targetCalendarDate.dateKey)) {
      return getDateFromPrayerDay(targetCalendarDate.dateKey);
    }
    return new Date();
  });
  const [selectedDate, setSelectedDate] = useState<Date>(() => {
    if (targetCalendarDate && isValidDateKey(targetCalendarDate.dateKey)) {
      return getDateFromPrayerDay(targetCalendarDate.dateKey);
    }
    return new Date();
  });
  const [statsPeriod, setStatsPeriod] = useState<'weekly' | 'monthly'>('weekly');

  useEffect(() => {
    if (!targetCalendarDate || !isValidDateKey(targetCalendarDate.dateKey)) {
      return;
    }
    const target = getDateFromPrayerDay(targetCalendarDate.dateKey);
    setSelectedDate(target);
    setViewDate(target);

    if (typeof document !== 'undefined') {
      const raf = window.requestAnimationFrame(() => {
        const el = document.getElementById('selected-day-details');
        if (el && typeof el.scrollIntoView === 'function') {
          el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
      });
      return () => window.cancelAnimationFrame(raf);
    }
  }, [targetCalendarDate?.dateKey, targetCalendarDate?.seq]);

  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();

  const gregorianMonthName = getArabicMonthNameGregorian(viewDate);
  const currentHijriForFirst = getHijriDate(new Date(year, month, 1), settings.hijriOffset);
  const currentHijriForLast = getHijriDate(new Date(year, month + 1, 0), settings.hijriOffset);

  const isPrimaryHijri = (settings.primaryCalendar || 'hijri') === 'hijri';

  const viewedHijri = getHijriDate(viewDate, settings.hijriOffset);
  const targetHijriMonth = viewedHijri.month;
  const targetHijriYear = viewedHijri.year;

  let hijriMonthHeader = '';
  if (isPrimaryHijri) {
    hijriMonthHeader = `${viewedHijri.monthName} ${toArabicNumbers(targetHijriYear)} هـ`;
  } else if (currentHijriForFirst.monthName === currentHijriForLast.monthName) {
    hijriMonthHeader = `${currentHijriForFirst.monthName} ${toArabicNumbers(currentHijriForFirst.year)} هـ`;
  } else {
    hijriMonthHeader = `${currentHijriForFirst.monthName} / ${currentHijriForLast.monthName} ${toArabicNumbers(currentHijriForFirst.year)} هـ`;
  }

  const firstDayIndex = new Date(year, month, 1).getDay();
  const totalDays = new Date(year, month + 1, 0).getDate();

  const handlePrevMonth = () => {
    if (isPrimaryHijri) {
      const prevDate = new Date(viewDate.getTime());
      prevDate.setDate(prevDate.getDate() - 30);
      setViewDate(prevDate);
    } else {
      setViewDate(new Date(year, month - 1, 1));
    }
  };

  const handleNextMonth = () => {
    if (isPrimaryHijri) {
      const nextDate = new Date(viewDate.getTime());
      nextDate.setDate(nextDate.getDate() + 30);
      setViewDate(nextDate);
    } else {
      setViewDate(new Date(year, month + 1, 1));
    }
  };

  const handleGoToToday = () => {
    const today = new Date();
    setViewDate(today);
    setSelectedDate(today);
  };

  let gridCells: CalendarGridCell[] = [];

  if (isPrimaryHijri) {
    let firstOfHijriGregorian = new Date(viewDate.getTime());
    for (let i = 0; i < 35; i++) {
      const prevDate = new Date(firstOfHijriGregorian.getTime());
      prevDate.setDate(prevDate.getDate() - 1);
      const prevHijri = getHijriDate(prevDate, settings.hijriOffset);
      if (prevHijri.month !== targetHijriMonth || prevHijri.year !== targetHijriYear) {
        break;
      }
      firstOfHijriGregorian = prevDate;
    }

    const firstHijriDayIndex = firstOfHijriGregorian.getDay();

    const currentHijriDays: CalendarGridCell[] = [];
    const dIter = new Date(firstOfHijriGregorian.getTime());
    for (let i = 0; i < 35; i++) {
      const h = getHijriDate(dIter, settings.hijriOffset);
      if (h.month !== targetHijriMonth || h.year !== targetHijriYear) {
        break;
      }
      currentHijriDays.push({
        dayNum: dIter.getDate(),
        date: new Date(dIter.getTime()),
        isCurrentMonth: true,
      });
      dIter.setDate(dIter.getDate() + 1);
    }

    const prevHijriDays: CalendarGridCell[] = [];
    const prevIter = new Date(firstOfHijriGregorian.getTime());
    prevIter.setDate(prevIter.getDate() - 1);
    for (let i = 0; i < firstHijriDayIndex; i++) {
      prevHijriDays.unshift({
        dayNum: prevIter.getDate(),
        date: new Date(prevIter.getTime()),
        isCurrentMonth: false,
      });
      prevIter.setDate(prevIter.getDate() - 1);
    }

    const nextHijriDays: CalendarGridCell[] = [];
    const remainingCells = 42 - (prevHijriDays.length + currentHijriDays.length);
    const nextIter = new Date(dIter.getTime());
    for (let i = 0; i < remainingCells; i++) {
      nextHijriDays.push({
        dayNum: nextIter.getDate(),
        date: new Date(nextIter.getTime()),
        isCurrentMonth: false,
      });
      nextIter.setDate(nextIter.getDate() + 1);
    }

    gridCells = [...prevHijriDays, ...currentHijriDays, ...nextHijriDays];
  } else {
    const prevMonthDays = new Date(year, month, 0).getDate();
    for (let i = firstDayIndex - 1; i >= 0; i--) {
      const d = prevMonthDays - i;
      const dateObj = new Date(year, month - 1, d);
      gridCells.push({
        dayNum: d,
        date: dateObj,
        isCurrentMonth: false,
      });
    }

    for (let d = 1; d <= totalDays; d++) {
      const dateObj = new Date(year, month, d);
      gridCells.push({
        dayNum: d,
        date: dateObj,
        isCurrentMonth: true,
      });
    }

    const remainingCells = 42 - gridCells.length;
    for (let d = 1; d <= remainingCells; d++) {
      const dateObj = new Date(year, month + 1, d);
      gridCells.push({
        dayNum: d,
        date: dateObj,
        isCurrentMonth: false,
      });
    }
  }

  return (
    <div className="space-y-4" id="islamic-calendar-widget">
      <CalendarGridCard
        settings={settings}
        setSettings={setSettings}
        viewDate={viewDate}
        selectedDate={selectedDate}
        setSelectedDate={setSelectedDate}
        onPrevMonth={handlePrevMonth}
        onNextMonth={handleNextMonth}
        onGoToToday={handleGoToToday}
        gridCells={gridCells}
        hijriMonthHeader={hijriMonthHeader}
        gregorianMonthName={gregorianMonthName}
        year={year}
      />

      <SelectedDayDetails
        selectedDate={selectedDate}
        settings={settings}
        setSettings={setSettings}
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

      <WorshipProgressHub
        statsPeriod={statsPeriod}
        setStatsPeriod={setStatsPeriod}
        prayerLogs={prayerLogs}
        fastingLogs={fastingLogs}
        dhikrLogs={dhikrLogs}
        quranSessions={quranSessions}
      />
    </div>
  );
}
