/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export function toArabicNumbers(num: number | string | null | undefined): string {
  if (num === null || num === undefined) return '';
  const arabicDigits = ["٠", "١", "٢", "٣", "٤", "٥", "٦", "٧", "٨", "٩"];
  return num.toString().replace(/\d/g, (d) => arabicDigits[parseInt(d)]);
}

export interface HijriDateInfo {
  day: number;
  month: number;
  year: number;
  monthName: string;
  fullString: string;
}

export const HIJRI_OFFSET_MIN = -2;
export const HIJRI_OFFSET_MAX = 2;

export function clampHijriOffset(offset: number): number {
  if (!Number.isFinite(offset)) return 0;
  return Math.max(HIJRI_OFFSET_MIN, Math.min(HIJRI_OFFSET_MAX, Math.round(offset)));
}

export function getHijriDate(date: Date = new Date(), offsetDays: number = 0): HijriDateInfo {
  // Apply manual offset in days
  const workingDate = new Date(date.getTime());
  workingDate.setDate(workingDate.getDate() + offsetDays);

  const gYear = workingDate.getFullYear();
  const gMonth = workingDate.getMonth() + 1; // 1-indexed
  const gDay = workingDate.getDate();

  let y = gYear;
  let m = gMonth;
  if (m < 3) {
    y -= 1;
    m += 12;
  }

  const a = Math.floor(y / 100);
  const b = Math.floor(a / 4);
  let c = 2 - a + b;
  const e = Math.floor(365.25 * (y + 4716));
  const f = Math.floor(30.6001 * (m + 1));
  let jd = c + gDay + e + f - 1524.5;

  if (jd > 2299160) {
    const alpha = Math.floor((jd - 1867216.25) / 36524.25);
    c = 2 - alpha + Math.floor(alpha / 4);
    jd = c + gDay + e + f - 1524.5;
  }

  // Round JDN to nearest integer at noon
  const jdn = Math.floor(jd + 0.5);

  const l = jdn - 1948440 + 10632;
  const n = Math.floor((l - 1) / 10631);
  const lRemainder = l - 10631 * n + 354;
  
  const j = (Math.floor((10985 - lRemainder) / 5316)) * (Math.floor((50 * lRemainder) / 17719)) + 
            (Math.floor(lRemainder / 5670)) * (Math.floor((43 * lRemainder) / 15238));
  
  const lAdjusted = lRemainder - (Math.floor((30 - j) / 15)) * (Math.floor((17719 * j) / 50)) - 
                    (Math.floor(j / 16)) * (Math.floor((15238 * j) / 43)) + 29;
  
  const hMonth = Math.floor((24 * lAdjusted) / 709);
  const hDay = lAdjusted - Math.floor((709 * hMonth) / 24);
  const hYear = 30 * n + j - 30;

  const HIJRI_MONTHS = [
    "محرم", "صفر", "ربيع الأول", "ربيع الآخر",
    "جمادى الأولى", "جمادى الآخرة", "رجب", "شعبان",
    "رمضان", "شوال", "ذو القعدة", "ذو الحجة"
  ];

  const monthName = HIJRI_MONTHS[hMonth - 1] || "محرم";
  const arabicDay = toArabicNumbers(hDay);
  const arabicYear = toArabicNumbers(hYear);

  return {
    day: hDay,
    month: hMonth,
    year: hYear,
    monthName,
    fullString: `${arabicDay} ${monthName} ${arabicYear} هـ`
  };
}

export function formatArabicDayCount(n: number): string {
  if (n === 1) return 'يوم واحد';
  if (n === 2) return 'يومين';
  if (n >= 3 && n <= 10) return `${toArabicNumbers(n)} أيام`;
  return `${toArabicNumbers(n)} يوماً`;
}

export function getArabicDayOfWeek(date: Date = new Date()): string {
  const days = ['الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
  return days[date.getDay()];
}

export function getArabicMonthNameGregorian(date: Date = new Date()): string {
  const months = [
    'يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو',
    'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'
  ];
  return months[date.getMonth()];
}

export function formatGregorianFullDateArabic(date: Date = new Date()): string {
  const dayName = getArabicDayOfWeek(date);
  const dayNum = toArabicNumbers(date.getDate());
  const monthName = getArabicMonthNameGregorian(date);
  const yearNum = toArabicNumbers(date.getFullYear());
  return `${dayName}، ${dayNum} ${monthName}`;
}

export function isForbiddenFastDay(hDay: number, hMonth: number): boolean {
  // Eid al-Fitr (1 Shawwal)
  if (hMonth === 10 && hDay === 1) return true;
  // Eid al-Adha (10 Dhu al-Hijjah) & Tashreeq days (11, 12, 13 Dhu al-Hijjah)
  if (hMonth === 12 && (hDay === 10 || hDay === 11 || hDay === 12 || hDay === 13)) return true;
  return false;
}

export type FastingDayClassification = 'ramadan' | 'recommended' | 'forbidden' | 'normal';

/**
 * Classifies a calendar date for fasting status using the app's existing Hijri & weekday rules:
 * forbidden (1 Shawwal, 10-13 Dhu al-Hijjah) > Ramadan (month 9) > recommended
 * (9 Dhu al-Hijjah Arafah, 9-10 Muharram Tasu'a/Ashura, 13-15 White Days, Monday/Thursday) > normal.
 */
export function getFastingDayClassification(
  date: Date = new Date(),
  offsetDays: number = 0
): FastingDayClassification {
  const h = getHijriDate(date, offsetDays);
  if (isForbiddenFastDay(h.day, h.month)) return 'forbidden';
  if (h.month === 9) return 'ramadan';

  const isArafah = h.month === 12 && h.day === 9;
  const isAshuraOrTasua = h.month === 1 && (h.day === 9 || h.day === 10);
  const isWhiteDay = h.day === 13 || h.day === 14 || h.day === 15;
  const dayOfWeek = date.getDay();
  const isMonOrThu = dayOfWeek === 1 || dayOfWeek === 4;

  if (isArafah || isAshuraOrTasua || isWhiteDay || isMonOrThu) {
    return 'recommended';
  }
  return 'normal';
}

export type FastingCautionReason = 'friday_single' | 'day_of_doubt' | null;

/**
 * Identifies days where voluntary fasting is disliked (makruh) unless paired or habitual:
 * - 30 Sha'ban (Day of Doubt / يوم الشك)
 * - Singling out Friday (إفراد الجمعة) when not Ramadan/forbidden/recommended and Thursday wasn't fasted
 */
export function getFastingCautionReason(
  date: Date = new Date(),
  offsetDays: number = 0,
  options?: { thursdayFasted?: boolean; saturdayFasted?: boolean }
): FastingCautionReason {
  const h = getHijriDate(date, offsetDays);
  if (isForbiddenFastDay(h.day, h.month)) return null;
  if (h.month === 9) return null;

  if (h.month === 8 && h.day === 30) {
    return 'day_of_doubt';
  }

  const classification = getFastingDayClassification(date, offsetDays);
  if (
    date.getDay() === 5 &&
    classification === 'normal' &&
    !options?.thursdayFasted &&
    !options?.saturdayFasted
  ) {
    return 'friday_single';
  }

  return null;
}
