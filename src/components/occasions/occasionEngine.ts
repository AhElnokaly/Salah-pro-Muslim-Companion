/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { PrayerTimes } from '../../types';
import { getHijriDate, HijriDateInfo, toArabicNumbers } from '../../utils/hijri';
import { checkIsFridayWindow } from '../../utils/dashboardSky';
import { parseTimeToMinutes } from '../../utils/prayerCalc';

export type OccasionId =
  | 'eid_fitr'
  | 'eid_adha'
  | 'tashreeq'
  | 'ramadan'
  | 'arafah'
  | 'ashura'
  | 'friday'
  | 'dhul_hijjah'
  | 'white_days'
  | 'shawwal_six'
  | 'mon_thu';

export type OccasionTone = 'gold' | 'accent' | 'info';

export interface ActiveOccasion {
  id: OccasionId;
  priority: number; // Higher wins the trigger bar slot
  shortLabel: string;
  barTitle: string;
  barSummary: string;
  tone: OccasionTone;
  isEve?: boolean;
  isUrgent?: boolean; // Last hour before Maghrib, odd night, Eid morning
  fastKind?: 'arafah' | 'ashura' | 'tasua' | 'white_days' | 'shawwal_six' | 'mon_thu';
  hijriDayLabel?: string;
}

export interface OccasionContextInput {
  now: Date;
  hijri: HijriDateInfo;
  times?: Partial<PrayerTimes>;
  hijriOffset?: number;
  fridayCompleted?: number;
  fridayTotal?: number;
  fridaySalawat?: number;
  fridayIsHourOfAcceptance?: boolean;
  fridayMinutesUntilMaghrib?: number | null;
  isTodayFasted?: boolean;
  taraweehRakaat?: number;
  shawwalFastedCount?: number;
  eidChecklistDone?: number;
  eidChecklistTotal?: number;
  dhulHijjahDone?: number;
  dhulHijjahTotal?: number;
  takbeerCount?: number;
}

export function getMinutesUntilMaghrib(now: Date, times?: Partial<PrayerTimes>): number | null {
  if (!times?.Maghrib) return null;
  const maghribMins = parseTimeToMinutes(times.Maghrib);
  const nowMins = now.getHours() * 60 + now.getMinutes();
  const diff = maghribMins - nowMins;
  return diff > 0 ? diff : null;
}

export function getMinutesUntilFajr(now: Date, times?: Partial<PrayerTimes>): number | null {
  if (!times?.Fajr) return null;
  const fajrMins = parseTimeToMinutes(times.Fajr);
  const nowMins = now.getHours() * 60 + now.getMinutes();
  const diff = nowMins < fajrMins ? fajrMins - nowMins : fajrMins + 1440 - nowMins;
  return diff > 0 ? diff : null;
}

export function formatMinutesArabic(mins: number): string {
  if (mins >= 60) {
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    if (m === 0) {
      return h === 1 ? 'ساعة' : h === 2 ? 'ساعتين' : `${toArabicNumbers(h)} س`;
    }
    return `${toArabicNumbers(h)} س ${toArabicNumbers(m)} د`;
  }
  return `${toArabicNumbers(mins)} د`;
}

export function isEveningAfterMaghrib(now: Date, times?: Partial<PrayerTimes>): boolean {
  if (!times?.Maghrib) return now.getHours() >= 18;
  const maghribMins = parseTimeToMinutes(times.Maghrib);
  const nowMins = now.getHours() * 60 + now.getMinutes();
  return nowMins >= maghribMins;
}

export function isNightAfterIsha(now: Date, times?: Partial<PrayerTimes>): boolean {
  if (!times?.Isha || !times?.Fajr) return now.getHours() >= 20 || now.getHours() < 4;
  const ishaMins = parseTimeToMinutes(times.Isha);
  const fajrMins = parseTimeToMinutes(times.Fajr);
  const nowMins = now.getHours() * 60 + now.getMinutes();
  return nowMins >= ishaMins || nowMins < fajrMins;
}

/**
 * Counts how many days the user has logged as fasted during Shawwal (days 2–30) of the current Hijri year.
 */
export function countShawwalFasts(
  fastingLogs: Record<string, { date: string; fasted: boolean; fastType?: string }>,
  currentHijriYear: number,
  hijriOffset: number = 0
): number {
  let count = 0;
  for (const [dateKey, entry] of Object.entries(fastingLogs)) {
    if (!entry?.fasted) continue;
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateKey);
    if (!match) continue;
    const d = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
    const h = getHijriDate(d, hijriOffset);
    if (h.year === currentHijriYear && h.month === 10 && h.day >= 2) {
      count += 1;
    }
  }
  return count;
}

/**
 * Detects ALL active Islamic occasions for the current moment, ordered by highest priority first.
 * The dashboard displays ONLY the top item in the single Smart Occasion Slot, while exposing
 * any overlapping occasions as quick switcher tabs inside the pop-up.
 */
export function getActiveOccasions(input: OccasionContextInput): ActiveOccasion[] {
  const {
    now,
    hijri,
    times,
    fridayCompleted = 0,
    fridayTotal = 5,
    fridaySalawat = 0,
    fridayIsHourOfAcceptance = false,
    fridayMinutesUntilMaghrib = null,
    isTodayFasted = false,
    taraweehRakaat = 0,
    shawwalFastedCount = 0,
    eidChecklistDone = 0,
    eidChecklistTotal = 5,
    dhulHijjahDone = 0,
    dhulHijjahTotal = 6,
    takbeerCount = 0,
  } = input;

  const list: ActiveOccasion[] = [];
  const afterMaghrib = isEveningAfterMaghrib(now, times);
  const minsToMaghrib = getMinutesUntilMaghrib(now, times);
  const isPreIftar = minsToMaghrib !== null && minsToMaghrib <= 60;
  const isLastTenRamadan = hijri.month === 9 && hijri.day >= 21;
  const isOddNight = isLastTenRamadan && hijri.day % 2 === 1 && afterMaghrib;
  const isTomorrowOddNight = hijri.month === 9 && hijri.day >= 20 && (hijri.day + 1) % 2 === 1 && afterMaghrib;

  // 1. Eid al-Fitr (1–3 Shawwal)
  if (hijri.month === 10 && hijri.day >= 1 && hijri.day <= 3) {
    list.push({
      id: 'eid_fitr',
      priority: 100,
      shortLabel: 'عيد الفطر',
      barTitle: hijri.day === 1 ? 'عيد فطر مبارك' : `عيد الفطر • اليوم ${toArabicNumbers(hijri.day)}`,
      barSummary:
        takbeerCount > 0
          ? `${toArabicNumbers(eidChecklistDone)}/${toArabicNumbers(eidChecklistTotal)} سنن • ${toArabicNumbers(takbeerCount)} تكبيرة`
          : `${toArabicNumbers(eidChecklistDone)}/${toArabicNumbers(eidChecklistTotal)} سنن العيد`,
      tone: 'gold',
      isUrgent: hijri.day === 1,
    });
  }

  // 2. Eid al-Adha (10 Dhu al-Hijjah)
  if (hijri.month === 12 && hijri.day === 10) {
    list.push({
      id: 'eid_adha',
      priority: 100,
      shortLabel: 'عيد الأضحى',
      barTitle: 'عيد أضحى مبارك',
      barSummary:
        takbeerCount > 0
          ? `${toArabicNumbers(eidChecklistDone)}/${toArabicNumbers(eidChecklistTotal)} سنن • ${toArabicNumbers(takbeerCount)} تكبيرة`
          : `${toArabicNumbers(eidChecklistDone)}/${toArabicNumbers(eidChecklistTotal)} سنن العيد`,
      tone: 'gold',
      isUrgent: true,
    });
  }

  // 3. Days of Tashreeq (11–13 Dhu al-Hijjah)
  if (hijri.month === 12 && hijri.day >= 11 && hijri.day <= 13) {
    list.push({
      id: 'tashreeq',
      priority: 95,
      shortLabel: 'أيام التشريق',
      barTitle: `أيام التشريق • ${toArabicNumbers(hijri.day)} ذي الحجة`,
      barSummary: takbeerCount > 0 ? `${toArabicNumbers(takbeerCount)} تكبيرة اليوم` : 'التكبير وأيام الذكر',
      tone: 'gold',
    });
  }

  // 4. Day of Arafah (9 Dhu al-Hijjah)
  if (hijri.month === 12 && hijri.day === 9) {
    list.push({
      id: 'arafah',
      priority: 92,
      shortLabel: 'يوم عرفة',
      barTitle: isPreIftar && minsToMaghrib !== null ? 'خير الدعاء • قبل الإفطار' : 'يوم عرفة المبارك',
      barSummary:
        isPreIftar && minsToMaghrib !== null
          ? `باقي ${formatMinutesArabic(minsToMaghrib)} للمغرب`
          : isTodayFasted
            ? 'صيام مسجّل • الدعاء والتكبير'
            : 'صيام يكفّر سنتين',
      tone: 'gold',
      isUrgent: true,
      fastKind: 'arafah',
    });
  }

  // 5. Ramadan (with Last 10 Days / Laylat al-Qadr & Taraweeh focus)
  if (hijri.month === 9) {
    const isTaraweehFocus = afterMaghrib || isNightAfterIsha(now, times);
    const barTitle = isOddNight || isTomorrowOddNight
      ? 'ليلة وترية • ليلة القدر'
      : isLastTenRamadan
        ? `العشر الأواخر • ${toArabicNumbers(hijri.day)} رمضان`
        : isTaraweehFocus
          ? `التراويح والقيام • ${toArabicNumbers(hijri.day)} رمضان`
          : isPreIftar && minsToMaghrib !== null
            ? 'ساعة الإفطار المباركة'
            : `رمضان اليوم ${toArabicNumbers(hijri.day)}`;

    const barSummary = isTaraweehFocus
      ? taraweehRakaat > 0
        ? `التراويح ${toArabicNumbers(taraweehRakaat)} ركعة`
        : 'سجّل التراويح والقيام'
      : minsToMaghrib !== null
        ? `الإفطار بعد ${formatMinutesArabic(minsToMaghrib)}`
        : isTodayFasted
          ? 'صيام مسجّل اليوم'
          : 'الورد والصيام';

    list.push({
      id: 'ramadan',
      priority: isLastTenRamadan ? 90 : 80,
      shortLabel: isLastTenRamadan ? 'العشر الأواخر' : isTaraweehFocus ? 'التراويح' : 'رمضان',
      barTitle,
      barSummary,
      tone: isOddNight || isTomorrowOddNight || isPreIftar || isLastTenRamadan ? 'gold' : 'accent',
      isUrgent: isOddNight || isTomorrowOddNight || isPreIftar,
    });
  }

  // 6. Ashura (10 Muharram) & Tasu'a (9 Muharram)
  if (hijri.month === 1 && (hijri.day === 9 || hijri.day === 10)) {
    const isAshuraDay = hijri.day === 10;
    list.push({
      id: 'ashura',
      priority: isAshuraDay ? 88 : 72,
      shortLabel: isAshuraDay ? 'عاشوراء' : 'تاسوعاء',
      barTitle: isAshuraDay ? 'صيام يوم عاشوراء' : 'صيام يوم تاسوعاء',
      barSummary:
        isPreIftar && minsToMaghrib !== null
          ? `باقي ${formatMinutesArabic(minsToMaghrib)} للمغرب`
          : isTodayFasted
            ? 'صيام مسجّل اليوم'
            : isAshuraDay
              ? 'يكفّر سنة ماضية'
              : 'مخالفة مع عاشوراء',
      tone: isAshuraDay || isPreIftar ? 'gold' : 'accent',
      isUrgent: isAshuraDay || isPreIftar,
      fastKind: isAshuraDay ? 'ashura' : 'tasua',
    });
  }

  // 7. Friday window (Thursday Maghrib → Friday Maghrib)
  const isFridayWindow = times?.Maghrib ? checkIsFridayWindow(now, times as PrayerTimes) : now.getDay() === 5;
  if (isFridayWindow) {
    const isThursdayNight = now.getDay() === 4;
    const summaryParts: string[] = [];
    if (fridayIsHourOfAcceptance && fridayMinutesUntilMaghrib !== null) {
      summaryParts.push(`باقي ${formatMinutesArabic(fridayMinutesUntilMaghrib)} للمغرب`);
    } else {
      summaryParts.push(`${toArabicNumbers(fridayCompleted)}/${toArabicNumbers(fridayTotal)} سنن`);
    }
    summaryParts.push(`${toArabicNumbers(fridaySalawat)} صلاة`);

    list.push({
      id: 'friday',
      priority: fridayIsHourOfAcceptance ? 85 : 75,
      shortLabel: isThursdayNight ? 'ليلة الجمعة' : 'الجمعة',
      barTitle: fridayIsHourOfAcceptance
        ? 'ساعة الاستجابة الآن'
        : isThursdayNight
          ? 'سنن ليلة الجمعة'
          : 'سنن الجمعة المباركة',
      barSummary: summaryParts.join(' • '),
      tone: fridayIsHourOfAcceptance ? 'gold' : 'accent',
      isUrgent: fridayIsHourOfAcceptance,
    });
  }

  // 8. First 8 days of Dhu al-Hijjah (leading to Arafah on day 9)
  if (hijri.month === 12 && hijri.day >= 1 && hijri.day <= 8) {
    list.push({
      id: 'dhul_hijjah',
      priority: 65,
      shortLabel: 'عشر ذي الحجة',
      barTitle: `عشر ذي الحجة • اليوم ${toArabicNumbers(hijri.day)}`,
      barSummary:
        takbeerCount > 0
          ? `${toArabicNumbers(dhulHijjahDone)}/${toArabicNumbers(dhulHijjahTotal)} أعمال • ${toArabicNumbers(takbeerCount)} تكبيرة`
          : `${toArabicNumbers(dhulHijjahDone)}/${toArabicNumbers(dhulHijjahTotal)} أعمال اليوم`,
      tone: 'accent',
    });
  }

  // 9. White Days (13, 14, 15 of any month except Ramadan & Dhu al-Hijjah 13)
  const isWhiteDay =
    (hijri.day === 13 || hijri.day === 14 || hijri.day === 15) &&
    hijri.month !== 9 &&
    !(hijri.month === 12 && hijri.day === 13);
  if (isWhiteDay) {
    list.push({
      id: 'white_days',
      priority: 55,
      shortLabel: 'الأيام البيض',
      barTitle: `الأيام البيض • ${toArabicNumbers(hijri.day)} ${hijri.monthName}`,
      barSummary:
        isPreIftar && minsToMaghrib !== null
          ? `الإفطار بعد ${formatMinutesArabic(minsToMaghrib)}`
          : isTodayFasted
            ? 'صيام مسجّل اليوم'
            : 'سنة عن النبي ﷺ',
      tone: isPreIftar ? 'gold' : 'accent',
      isUrgent: isPreIftar,
      fastKind: 'white_days',
    });
  }

  // 10. Six days of Shawwal (4–29 Shawwal)
  if (hijri.month === 10 && hijri.day >= 4 && hijri.day <= 29 && shawwalFastedCount < 6) {
    list.push({
      id: 'shawwal_six',
      priority: 45,
      shortLabel: 'الست من شوال',
      barTitle: 'صيام الست من شوال',
      barSummary: `${toArabicNumbers(shawwalFastedCount)}/٦ أيام مسجّلة`,
      tone: 'accent',
      fastKind: 'shawwal_six',
    });
  }

  // 11. Monday & Thursday Sunnah fasting (outside Ramadan & forbidden days)
  const isForbidden =
    (hijri.month === 10 && hijri.day === 1) ||
    (hijri.month === 12 && hijri.day >= 10 && hijri.day <= 13);
  const dow = now.getDay();
  if ((dow === 1 || dow === 4) && hijri.month !== 9 && !isForbidden && !isWhiteDay) {
    const dayLabel = dow === 1 ? 'الإثنين' : 'الخميس';
    const isEveThu = dow === 4 && afterMaghrib;
    // Skip Monday/Thursday if Thursday evening already transitioned to Friday night & user didn't fast today
    if (!isEveThu || isTodayFasted) {
      list.push({
        id: 'mon_thu',
        priority: 35,
        shortLabel: `صيام ${dayLabel}`,
        barTitle: `صيام يوم ${dayLabel}`,
        barSummary:
          isPreIftar && minsToMaghrib !== null
            ? `الإفطار بعد ${formatMinutesArabic(minsToMaghrib)}`
            : isTodayFasted
              ? 'صيام مسجّل اليوم'
              : 'تُعرض فيه الأعمال',
        tone: isPreIftar ? 'gold' : 'accent',
        fastKind: 'mon_thu',
      });
    }
  }

  // 12. Gentle Eve Reminder (Sunday / Wednesday night after Maghrib for Mon/Thu fast)
  if (
    (dow === 0 || dow === 3) &&
    afterMaghrib &&
    hijri.month !== 9 &&
    !list.some((o) => o.id === 'eid_fitr' || o.id === 'eid_adha' || o.id === 'tashreeq')
  ) {
    const nextDayName = dow === 0 ? 'الإثنين' : 'الخميس';
    list.push({
      id: 'mon_thu',
      priority: 25,
      shortLabel: `سنة ${nextDayName}`,
      barTitle: `تذكير: صيام غد ${nextDayName}`,
      barSummary: 'لا تنسَ النية والسحور',
      tone: 'info',
      isEve: true,
      fastKind: 'mon_thu',
    });
  }

  return list.sort((a, b) => b.priority - a.priority);
}
