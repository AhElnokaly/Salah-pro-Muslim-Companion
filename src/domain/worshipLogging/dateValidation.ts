/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { formatDateKey, getDateFromPrayerDay } from '../../utils/prayerDayBoundary';
import type { WorshipLogRejectReason } from './types';

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export type DateValidationResult =
  | { valid: true; date: Date; todayKey: string }
  | { valid: false; reason: Extract<WorshipLogRejectReason, 'invalid_date' | 'future_date'>; message: string };

export function isValidDateKey(dateStr: unknown): dateStr is string {
  if (typeof dateStr !== 'string' || !ISO_DATE_RE.test(dateStr)) {
    return false;
  }
  const parsed = getDateFromPrayerDay(dateStr);
  return formatDateKey(parsed) === dateStr;
}

export function validateWorshipDate(dateStr: string, todayStr?: string): DateValidationResult {
  if (!isValidDateKey(dateStr)) {
    return {
      valid: false,
      reason: 'invalid_date',
      message: 'صيغة التاريخ غير صالحة.',
    };
  }

  const effectiveToday = isValidDateKey(todayStr) ? todayStr : formatDateKey(new Date());
  if (dateStr > effectiveToday) {
    return {
      valid: false,
      reason: 'future_date',
      message: 'لا يمكن تسجيل أو تعديل عبادة ليوم قادم.',
    };
  }

  return {
    valid: true,
    date: getDateFromPrayerDay(dateStr),
    todayKey: effectiveToday,
  };
}
