/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { QuranKhatma, QuranSession } from '../types';
import { getHijriDate } from './hijri';
import { formatDateKey, getDateFromPrayerDay } from './prayerDayBoundary';

function toDateKey(value?: string): string | undefined {
  if (!value || typeof value !== 'string') return undefined;
  const trimmed = value.trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) return trimmed;
  const parsed = new Date(trimmed);
  if (isNaN(parsed.getTime())) return undefined;
  return formatDateKey(parsed);
}

export function attributeKhatmaToHijriYear(
  khatma: QuranKhatma,
  sessions: QuranSession[],
  allKhatmat?: QuranKhatma[]
): {
  hijriYear: number;
  needsUserChoice: boolean;
  pageShares: Array<{ year: number; pages: number; days: number }>;
} {
  if (khatma.status === 'completed' && typeof khatma.attributedHijriYear === 'number') {
    return { hijriYear: khatma.attributedHijriYear, needsUserChoice: false, pageShares: [] };
  }

  const upperBound = toDateKey(khatma.completedAt);
  const startKey = toDateKey(khatma.startDate);
  const khatmaCompletedTime = khatma.completedAt ? new Date(khatma.completedAt).getTime() : NaN;

  let lastPrevCompletedDate: string | undefined;
  if (Array.isArray(allKhatmat) && allKhatmat.length > 0) {
    for (const other of allKhatmat) {
      if (other.id === khatma.id) continue;
      if (other.status !== 'completed' || !other.completedAt) continue;
      const otherDateKey = toDateKey(other.completedAt);
      if (!otherDateKey) continue;
      if (Number.isFinite(khatmaCompletedTime)) {
        const otherTime = new Date(other.completedAt).getTime();
        if (Number.isFinite(otherTime) && otherTime > khatmaCompletedTime) continue;
      } else if (upperBound && otherDateKey > upperBound) {
        continue;
      }
      if (!lastPrevCompletedDate || otherDateKey > lastPrevCompletedDate) {
        lastPrevCompletedDate = otherDateKey;
      }
    }
  }

  let lowerBound = startKey;
  if (lastPrevCompletedDate && (!lowerBound || lastPrevCompletedDate > lowerBound)) {
    lowerBound = lastPrevCompletedDate;
  }

  const matchedSessions = sessions.filter((s) => {
    if (s.khatmaId === khatma.id) return true;
    if (s.sessionType !== 'read' || s.khatmaId) return false;
    if (lowerBound && s.date < lowerBound) return false;
    if (upperBound && s.date > upperBound) return false;
    return true;
  });

  const fallbackSessions =
    matchedSessions.length > 0 ? matchedSessions : sessions.filter(s => s.sessionType === 'read');

  if (fallbackSessions.length === 0) {
    const currentYear = getHijriDate(new Date()).year;
    return { hijriYear: currentYear, needsUserChoice: false, pageShares: [] };
  }

  const byYear: Record<number, QuranSession[]> = {};
  fallbackSessions.forEach(s => {
    const dateObj = getDateFromPrayerDay(s.date);
    const hYear = getHijriDate(dateObj).year;
    if (!byYear[hYear]) byYear[hYear] = [];
    byYear[hYear].push(s);
  });

  const years = Object.keys(byYear).map(Number);
  if (years.length === 1) {
    return { hijriYear: years[0], needsUserChoice: false, pageShares: [{ year: years[0], pages: 604, days: 1 }] };
  }

  const totalPages = fallbackSessions.reduce((sum, s) => sum + Math.max(0, s.unitValue), 0);

  const pageShares = years.map(y => {
    const ySessions = byYear[y];
    const pages = ySessions.reduce((sum, s) => sum + Math.max(0, s.unitValue), 0);
    const distinctDays = new Set(ySessions.map(s => s.date)).size;
    return { year: y, pages, days: distinctDays };
  });

  const majority = pageShares.find(p => totalPages > 0 && (p.pages / totalPages) >= 0.5);
  if (majority) {
    return { hijriYear: majority.year, needsUserChoice: false, pageShares };
  }

  const sortedByDays = [...pageShares].sort((a, b) => b.days - a.days);
  if (sortedByDays.length >= 2 && sortedByDays[0].days === sortedByDays[1].days) {
    return { hijriYear: sortedByDays[0].year, needsUserChoice: true, pageShares };
  }

  return { hijriYear: sortedByDays[0].year, needsUserChoice: false, pageShares };
}
