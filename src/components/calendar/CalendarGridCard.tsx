/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Calendar, ChevronLeft, ChevronRight, Moon } from 'lucide-react';
import { AppSettings } from '../../types';
import {
  getArabicMonthNameGregorian,
  getHijriDate,
  toArabicNumbers,
} from '../../utils/hijri';
import {
  CalendarGridCell,
  getIslamicOccasion,
  isForbiddenFastDay,
} from './calendarHelpers';

const EMOJI_STRIP_RE = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}]/gu;

function stripEmoji(text: string): string {
  return text.replace(EMOJI_STRIP_RE, '').replace(/\s+/g, ' ').trim();
}

interface CalendarGridCardProps {
  settings: AppSettings;
  setSettings: React.Dispatch<React.SetStateAction<AppSettings>>;
  viewDate: Date;
  selectedDate: Date;
  setSelectedDate: (date: Date) => void;
  onPrevMonth: () => void;
  onNextMonth: () => void;
  onGoToToday: () => void;
  gridCells: CalendarGridCell[];
  hijriMonthHeader: string;
  gregorianMonthName: string;
  year: number;
}

export default function CalendarGridCard({
  settings,
  setSettings,
  selectedDate,
  setSelectedDate,
  onPrevMonth,
  onNextMonth,
  onGoToToday,
  gridCells,
  hijriMonthHeader,
  gregorianMonthName,
  year,
}: CalendarGridCardProps) {
  const isPrimaryHijri = (settings.primaryCalendar || 'hijri') === 'hijri';
  const dayNames = ['أحد', 'إثنين', 'ثلاثاء', 'أربعاء', 'خميس', 'جمعة', 'سبت'];

  const isToday = (d: Date) => {
    const today = new Date();
    return (
      d.getDate() === today.getDate() &&
      d.getMonth() === today.getMonth() &&
      d.getFullYear() === today.getFullYear()
    );
  };

  const isSelected = (d: Date) => {
    return (
      d.getDate() === selectedDate.getDate() &&
      d.getMonth() === selectedDate.getMonth() &&
      d.getFullYear() === selectedDate.getFullYear()
    );
  };

  return (
    <div className="bg-surface-card rounded-[var(--radius-card)] p-4 border border-line text-text-primary transition-colors min-w-0">
      {/* Calendar Header with Navigation */}
      <div className="flex items-center justify-between gap-2 border-b border-line pb-3 mb-3 flex-wrap">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="w-9 h-9 rounded-[var(--radius-row)] bg-surface-raised border border-line text-accent-text flex items-center justify-center shrink-0">
            <Calendar className="w-4 h-4" />
          </span>
          <div className="text-right min-w-0">
            <h3 className="text-sm font-bold leading-tight text-text-primary truncate">
              التقويم الهجري والميلادي
            </h3>
            <p className="text-[13px] text-text-secondary font-medium mt-0.5 truncate">
              المناسبات والأيام البيض وسجل العبادات
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1 bg-surface-raised p-1 rounded-[var(--radius-row)] border border-line shrink-0">
          <button
            type="button"
            onClick={onPrevMonth}
            aria-label="الشهر السابق"
            className="min-h-11 min-w-11 text-text-secondary hover:text-text-primary transition-colors cursor-pointer rounded-[var(--radius-row)] hover:bg-surface-card flex items-center justify-center focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current"
            title="الشهر السابق"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={onGoToToday}
            className="min-h-11 px-3 text-xs font-bold text-accent-text hover:bg-surface-card rounded-[var(--radius-row)] transition-colors cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current"
            title="العودة لليوم"
          >
            اليوم
          </button>
          <button
            type="button"
            onClick={onNextMonth}
            aria-label="الشهر التالي"
            className="min-h-11 min-w-11 text-text-secondary hover:text-text-primary transition-colors cursor-pointer rounded-[var(--radius-row)] hover:bg-surface-card flex items-center justify-center focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current"
            title="الشهر التالي"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Primary Calendar Switcher */}
      <div className="grid grid-cols-2 gap-1.5 mb-3 p-1 bg-surface-raised border border-line rounded-[var(--radius-row)]">
        <button
          type="button"
          onClick={() => setSettings((prev) => ({ ...prev, primaryCalendar: 'hijri' }))}
          className={`min-h-11 px-2.5 py-2 rounded-[var(--radius-row)] text-xs font-bold transition-colors cursor-pointer flex items-center justify-center gap-1.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current ${
            isPrimaryHijri
              ? 'bg-accent text-white'
              : 'text-text-secondary hover:text-text-primary'
          }`}
        >
          <Moon className="w-3.5 h-3.5 shrink-0" />
          <span className="truncate">التقويم الهجري</span>
        </button>
        <button
          type="button"
          onClick={() => setSettings((prev) => ({ ...prev, primaryCalendar: 'gregorian' }))}
          className={`min-h-11 px-2.5 py-2 rounded-[var(--radius-row)] text-xs font-bold transition-colors cursor-pointer flex items-center justify-center gap-1.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current ${
            !isPrimaryHijri
              ? 'bg-accent text-white'
              : 'text-text-secondary hover:text-text-primary'
          }`}
        >
          <Calendar className="w-3.5 h-3.5 shrink-0" />
          <span className="truncate">التقويم الميلادي</span>
        </button>
      </div>

      {/* Calendar Navigation Display */}
      <div className="flex flex-col items-center justify-center text-center mb-3 bg-surface-raised p-3 rounded-[var(--radius-row)] border border-line">
        {isPrimaryHijri ? (
          <>
            <span className="text-[13px] font-bold text-accent-text block mb-0.5">
              الشهر الهجري الحالي
            </span>
            <span className="text-base font-bold text-text-primary block">
              {hijriMonthHeader}
            </span>
            <div className="h-px w-8 bg-line my-1.5" />
            <span className="text-[13px] font-medium text-text-secondary block">
              الموافق تقريباً: {gregorianMonthName} {toArabicNumbers(year)} م
            </span>
          </>
        ) : (
          <>
            <span className="text-[13px] font-bold text-accent-text block mb-0.5">
              الشهر الميلادي الحالي
            </span>
            <span className="text-base font-bold text-text-primary block">
              {gregorianMonthName} {toArabicNumbers(year)} م
            </span>
            <div className="h-px w-8 bg-line my-1.5" />
            <span className="text-[13px] font-medium text-text-secondary block">
              الموافق تقريباً: {hijriMonthHeader}
            </span>
          </>
        )}
      </div>

      {/* Days of week header */}
      <div className="grid grid-cols-7 gap-1 text-center mb-1">
        {dayNames.map((dName, idx) => (
          <span
            key={idx}
            className={`text-[13px] font-bold py-1 min-w-0 truncate ${
              idx === 5 ? 'text-accent-text' : 'text-text-muted'
            }`}
          >
            {dName}
          </span>
        ))}
      </div>

      {/* Calendar Grid cells */}
      <div className="grid grid-cols-7 gap-1">
        {gridCells.map((cell, idx) => {
          const hDate = getHijriDate(cell.date, settings.hijriOffset);
          const isTodayDay = isToday(cell.date);
          const isSelectedDay = isSelected(cell.date);
          const rawOccasion = getIslamicOccasion(hDate.day, hDate.month);
          const occasion = rawOccasion ? stripEmoji(rawOccasion) : null;

          const isWhiteDay = hDate.day === 13 || hDate.day === 14 || hDate.day === 15;
          const isMonOrThu = cell.date.getDay() === 1 || cell.date.getDay() === 4;
          const isForbidden = isForbiddenFastDay(hDate.day, hDate.month);

          let cellBg = 'bg-transparent';
          let borderStyle = 'border-transparent';

          let primaryTextClass = cell.isCurrentMonth
            ? 'text-text-primary'
            : 'text-text-muted opacity-45';
          let secondaryTextClass = cell.isCurrentMonth
            ? 'text-text-secondary'
            : 'text-text-muted opacity-40';

          if (isSelectedDay) {
            cellBg = 'bg-accent text-white';
            primaryTextClass = 'text-white font-bold';
            secondaryTextClass = 'text-white/85 font-semibold';
            borderStyle = 'border-accent';
          } else if (isTodayDay) {
            cellBg = 'bg-surface-raised';
            borderStyle = 'border-accent';
            primaryTextClass = 'text-accent-text font-bold';
            secondaryTextClass = 'text-text-secondary font-semibold';
          } else if (cell.isCurrentMonth) {
            if (occasion) {
              cellBg = 'bg-surface-raised hover:border-line';
              borderStyle = 'border-accent/40';
              if (isPrimaryHijri) {
                primaryTextClass = 'text-accent-text font-bold';
              } else {
                secondaryTextClass = 'text-accent-text font-bold';
              }
            } else if (isWhiteDay && !isForbidden) {
              cellBg = 'bg-surface-raised hover:border-line';
              borderStyle = 'border-gold/40';
              if (isPrimaryHijri) {
                primaryTextClass = 'text-gold-text font-bold';
              } else {
                secondaryTextClass = 'text-gold-text font-bold';
              }
            } else if (isMonOrThu && !isForbidden) {
              cellBg = 'bg-surface-raised hover:border-line';
              borderStyle = 'border-worship-fasting/40';
              if (isPrimaryHijri) {
                primaryTextClass = 'text-worship-fasting font-bold';
              } else {
                secondaryTextClass = 'text-worship-fasting font-bold';
              }
            } else {
              cellBg = 'hover:bg-surface-raised';
            }
          }

          const gDay = cell.date.getDate();
          const gMonth = getArabicMonthNameGregorian(cell.date);
          const hMonthName = hDate.monthName;

          return (
            <button
              key={idx}
              type="button"
              onClick={() => setSelectedDate(cell.date)}
              aria-pressed={isSelectedDay}
              aria-label={`${
                isPrimaryHijri
                  ? `يوم ${toArabicNumbers(hDate.day)} ${hMonthName} هجري الموافق ${toArabicNumbers(gDay)} ${gMonth}`
                  : `يوم ${toArabicNumbers(gDay)} ${gMonth} ميلادي الموافق ${toArabicNumbers(hDate.day)} ${hMonthName}`
              }${occasion ? ` (${occasion})` : ''}${isWhiteDay ? ' (من الأيام البيض)' : ''}`}
              className={`min-h-11 py-1 px-0.5 rounded-[var(--radius-row)] flex flex-col justify-between items-center border transition-colors cursor-pointer text-center relative focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current ${cellBg} ${borderStyle}`}
            >
              {/* Visual Indicators for Occasions, White Days, or Mon/Thu Fasting */}
              {cell.isCurrentMonth && !isSelectedDay && (
                <div className="absolute top-1 end-1 flex gap-0.5">
                  {occasion && (
                    <span className="w-1.5 h-1.5 rounded-full bg-accent" title={occasion} />
                  )}
                  {isWhiteDay && !isForbidden && (
                    <span className="w-1.5 h-1.5 rounded-full bg-gold" title="الأيام البيض" />
                  )}
                  {isMonOrThu && !isForbidden && (
                    <span
                      className="w-1.5 h-1.5 rounded-full bg-worship-fasting"
                      title="صيام الإثنين والخميس"
                    />
                  )}
                </div>
              )}

              {/* Primary Day Count */}
              <span className={`text-sm leading-none block font-bold mt-1 tabular-nums ${primaryTextClass}`}>
                {toArabicNumbers(isPrimaryHijri ? hDate.day : cell.date.getDate())}
              </span>

              {/* Secondary Day Count */}
              <span className={`text-[13px] leading-none block font-medium mb-0.5 tabular-nums ${secondaryTextClass}`}>
                {toArabicNumbers(isPrimaryHijri ? cell.date.getDate() : hDate.day)}
              </span>
            </button>
          );
        })}
      </div>

      {/* Legend panel */}
      <div className="grid grid-cols-2 gap-2 border-t border-line pt-3 mt-3">
        <div className="flex items-center gap-1.5 justify-center">
          <span className="w-2 h-2 rounded-full bg-accent shrink-0" />
          <span className="text-[13px] text-text-secondary font-semibold">اليوم / مناسبة</span>
        </div>
        <div className="flex items-center gap-1.5 justify-center">
          <span className="w-2 h-2 rounded-full bg-worship-fasting shrink-0" />
          <span className="text-[13px] text-text-secondary font-semibold">الإثنين والخميس</span>
        </div>
        <div className="flex items-center gap-1.5 justify-center">
          <span className="w-2 h-2 rounded-full bg-gold shrink-0" />
          <span className="text-[13px] text-text-secondary font-semibold">الأيام البيض</span>
        </div>
        <div className="flex items-center gap-1.5 justify-center">
          <span className="w-2 h-2 rounded-full bg-text-muted shrink-0" />
          <span className="text-[13px] text-text-secondary font-semibold">المحدد حالياً</span>
        </div>
      </div>
    </div>
  );
}
