/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { parseTimeToMinutes } from '../../utils/prayerCalc';
import { getProhibitedPrayerWindows } from '../../utils/prohibitedPrayerWindows';
import { toArabicNumbers } from '../../utils/hijri';
import type { PrayerTimes } from '../../types';

export const GENERAL_ADHKAR = [
  '«سُبْحَانَ اللَّهِ وَبِحَمْدِهِ ، سُبْحَانَ اللَّهِ الْعَظِيمِ»',
  '«أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ» [الرعد: ٢٨]',
  '«لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ»',
  '«أَسْتَغْفِرُ اللَّهَ الْعَظِيمَ الَّذِي لَا إِلَهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ وَأَتُوبُ إِلَيْهِ»',
  '«فَاذْكُرُونِي أَذْكُرْكُمْ وَاشْكُرُوا لِي وَلَا تَكْفُرُونِ» [البقرة: ١٥٢]',
  '«لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ الْعَلِيِّ الْعَظِيمِ»',
  '«رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ»',
] as const;

export const MORNING_ADHKAR = [
  '«أَصْبَحْنَا وَأَصْبَحَ الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ، لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ»',
  '«اللَّهُمَّ بِكَ أَصْبَحْنَا، وَبِكَ أَمْسَيْنَا، وَبِكَ نَحْيَا، وَبِكَ نَمُوتُ وَإِلَيْكَ النُّشُورُ»',
  '«رَضِيتُ بِاللَّهِ رَبًّا، وَبِالْإِسْلَامِ دِينًا، وَبِمُحَمَّدٍ ﷺ نَبِيًّا»',
  '«حَسْبِيَ اللَّهُ لَا إِلَهَ إِلَّا هُوَ عَلَيْهِ تَوَكَّلْتُ وَهُوَ رَبُّ الْعَرْشِ الْعَظِيمِ»',
  '«بِسْمِ اللَّهِ الَّذِي لَا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الْأَرْضِ وَلَا فِي السَّمَاءِ وَهُوَ السَّمِيعُ الْعَلِيمُ»',
  '«اللَّهُمَّ إِنِّي أَسْأَلُكَ عِلْمًا نَافِعًا، وَرِزْقًا طَيِّبًا، وَعَمَلًا مُتَقَبَّلًا»',
] as const;

export const EVENING_ADHKAR = [
  '«أَمْسَيْنَا وَأَمْسَى الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ، لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ»',
  '«اللَّهُمَّ بِكَ أَمْسَيْنَا، وَبِكَ أَصْبَحْنَا، وَبِكَ نَحْيَا، وَبِكَ نَمُوتُ وَإِلَيْكَ الْمَصِيرُ»',
  '«أَعُوذُ بِكَلِمَاتِ اللَّهِ التَّامَّاتِ مِنْ شَرِّ مَا خَلَقَ»',
  '«يَا حَيُّ يَا قَيُّومُ بِرَحْمَتِكَ أَسْتَغِيثُ أَصْلِحْ لِي شَأْنِي كُلَّهُ»',
  '«اللَّهُمَّ عَالِمَ الْغَيْبِ وَالشَّهَادَةِ أَعُوذُ بِكَ مِنْ شَرِّ نَفْسِي وَمِنْ شَرِّ الشَّيْطَانِ»',
  '«سُبْحَانَ اللَّهِ وَبِحَمْدِهِ، عَدَدَ خَلْقِهِ، وَرِضَا نَفْسِهِ، وَزِنَةَ عَرْشِهِ، وَمِدَادَ كَلِمَاتِهِ»',
] as const;

export const FRIDAY_ADHKAR = [
  '«اللَّهُمَّ صَلِّ وَسَلِّمْ وَبَارِكْ عَلَى نَبِيِّنَا مُحَمَّدٍ وَعَلَى آلِهِ وَصَحْبِهِ أَجْمَعِينَ»',
  '«إِنَّ اللَّهَ وَمَلَائِكَتَهُ يُصَلُّونَ عَلَى النَّبِيِّ يَا أَيُّهَا الَّذِينَ آمَنُوا صَلُّوا عَلَيْهِ وَسَلِّمُوا تَسْلِيمًا»',
  '«مَنْ قَرَأَ سُورَةَ الْكَهْفِ فِي يَوْمِ الْجُمُعَةِ أَضَاءَ لَهُ مِنَ النُّورِ مَا بَيْنَ الْجُمُعَتَيْنِ»',
  '«فِي الْجُمُعَةِ سَاعَةٌ لَا يُوَافِقُهَا عَبْدٌ مُسْلِمٌ يَسْأَلُ اللَّهَ شَيْئًا إِلَّا أَعْطَاهُ إِيَّاهُ»',
  '«اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ كَمَا صَلَّيْتَ عَلَى إِبْرَاهِيمَ إِنَّكَ حَمِيدٌ مَجِيدٌ»',
] as const;

export interface ContextualAdhkarInfo {
  periodLabel: string;
  list: readonly string[];
}

export function getWidgetContextualAdhkar(
  now: Date,
  prayerTimes?: PrayerTimes | Record<string, string>
): ContextualAdhkarInfo {
  const pt = (prayerTimes || {}) as Record<string, string>;
  const nowMin = now.getHours() * 60 + now.getMinutes();
  const isFriday = now.getDay() === 5;
  const fMin = pt.Fajr ? parseTimeToMinutes(pt.Fajr) : null;
  const dMin = pt.Dhuhr ? parseTimeToMinutes(pt.Dhuhr) : null;
  const aMin = pt.Asr ? parseTimeToMinutes(pt.Asr) : null;
  const mMin = pt.Maghrib ? parseTimeToMinutes(pt.Maghrib) : null;
  const iMin = pt.Isha ? parseTimeToMinutes(pt.Isha) : null;

  if (isFriday && (fMin === null || mMin === null || (nowMin >= fMin && nowMin <= mMin))) {
    return { periodLabel: 'سنن وذكر يوم الجمعة', list: FRIDAY_ADHKAR };
  }
  if (fMin !== null && dMin !== null && nowMin >= fMin && nowMin < dMin) {
    return { periodLabel: 'أذكار الصباح', list: MORNING_ADHKAR };
  }
  if (aMin !== null && iMin !== null && nowMin >= aMin && nowMin < iMin) {
    return { periodLabel: 'أذكار المساء', list: EVENING_ADHKAR };
  }
  return { periodLabel: 'ذكر وآية اليوم', list: GENERAL_ADHKAR };
}

export function getTasbeehMilestoneTarget(count: number): number {
  if (count < 33) return 33;
  if (count < 100) return 100;
  return (Math.floor(count / 100) + 1) * 100;
}

export function formatTasbeehGoalText(count: number): string {
  const target = getTasbeehMilestoneTarget(count);
  const hit = count > 0 && (count % 33 === 0 || count % 100 === 0);
  return `(${toArabicNumbers(count)}/${toArabicNumbers(target)})${hit ? ' ✓' : ''}`;
}

export function getWidgetSunnahFastBadge(hijriDay: number, now: Date): string {
  if (hijriDay === 13 || hijriDay === 14 || hijriDay === 15) return 'الأيام البيض';
  const dow = now.getDay();
  if (dow === 1) return 'صيام الإثنين';
  if (dow === 4) return 'صيام الخميس';
  return '';
}

export function getWidgetProhibitedBadge(
  prayerTimes: PrayerTimes | Record<string, string> | undefined,
  now: Date
): string {
  if (!prayerTimes) return '';
  const { activeWindow } = getProhibitedPrayerWindows(prayerTimes as any, now);
  if (!activeWindow) return '';
  if (activeWindow.id === 'sunrise') return 'وقت نهي (شروق)';
  if (activeWindow.id === 'zenith') return 'وقت نهي (استواء)';
  return 'نهي عن النافلة';
}

export function getWidgetContextBadge(
  hijriDay: number,
  prayerTimes: PrayerTimes | Record<string, string> | undefined,
  now: Date
): { text: string; isWarning: boolean } | null {
  const prohibited = getWidgetProhibitedBadge(prayerTimes, now);
  if (prohibited) return { text: prohibited, isWarning: true };
  const fasting = getWidgetSunnahFastBadge(hijriDay, now);
  if (fasting) return { text: fasting, isWarning: false };
  return null;
}

export type SeasonalWidgetMode = 'ramadan' | 'friday' | 'white_days' | 'dhul_hijjah';

export interface SeasonalWidgetInfo {
  mode: SeasonalWidgetMode;
  badge: string;
  title: string;
  subtitle: string;
  note: string;
  actionLabel: string;
  doneLabel: string;
  isAutoDetected: boolean;
}

/**
 * Automatically selects the most relevant seasonal occasion for the single seasonal widget.
 */
export function resolveSeasonalWidgetMode(
  now: Date,
  hijriDay: number,
  hijriMonthName: string,
  overrideMode?: SeasonalWidgetMode | 'auto'
): SeasonalWidgetInfo {
  const isRamadan = hijriMonthName.includes('رمضان');
  const isDhulHijjahFirstTen = hijriMonthName.includes('ذو الحجة') || hijriMonthName.includes('ذي الحجة')
    ? hijriDay >= 1 && hijriDay <= 10
    : false;
  const isWhiteDays = hijriDay === 13 || hijriDay === 14 || hijriDay === 15;
  const isFriday = now.getDay() === 5;

  let mode: SeasonalWidgetMode = 'ramadan';
  let isAutoDetected = false;

  if (overrideMode && overrideMode !== 'auto') {
    mode = overrideMode;
  } else if (isRamadan) {
    mode = 'ramadan';
    isAutoDetected = true;
  } else if (isDhulHijjahFirstTen) {
    mode = 'dhul_hijjah';
    isAutoDetected = true;
  } else if (isWhiteDays) {
    mode = 'white_days';
    isAutoDetected = true;
  } else if (isFriday) {
    mode = 'friday';
    isAutoDetected = true;
  } else {
    mode = 'ramadan';
    isAutoDetected = false;
  }

  switch (mode) {
    case 'dhul_hijjah': {
      const isArafah = hijriDay === 9;
      return {
        mode,
        badge: isArafah ? 'يوم عرفة' : `${toArabicNumbers(hijriDay)} ذو الحجة`,
        title: isArafah ? 'يوم عرفة المبارك' : 'عشر ذي الحجة',
        subtitle: isArafah ? 'أعظم أيام السنة للدعاء والصيام' : 'أيام العمل الصالح والتكبير',
        note: 'الله أكبر الله أكبر لا إله إلا الله',
        actionLabel: isArafah ? 'توثيق صيام عرفة' : 'توثيق صيام اليوم',
        doneLabel: 'صائم اليوم ✓',
        isAutoDetected,
      };
    }
    case 'white_days':
      return {
        mode,
        badge: `${toArabicNumbers(hijriDay)} ${hijriMonthName}`,
        title: 'الأيام البيض',
        subtitle: 'صيام ثلاثة أيام من كل شهر',
        note: 'تُكتب كصيام الدهر كله بإذن الله',
        actionLabel: 'توثيق صيام اليوم',
        doneLabel: 'صائم اليوم ✓',
        isAutoDetected,
      };
    case 'friday':
      return {
        mode,
        badge: 'يوم الجمعة',
        title: 'سنن الجمعة المباركة',
        subtitle: 'سورة الكهف والصلاة على النبي ﷺ',
        note: 'في الجمعة ساعة إجابة فلا تفوّت الدعاء',
        actionLabel: 'قرأت سورة الكهف',
        doneLabel: 'تمت الكهف ✓',
        isAutoDetected,
      };
    case 'ramadan':
    default:
      return {
        mode: 'ramadan',
        badge: isRamadan ? `${toArabicNumbers(hijriDay)} رمضان` : 'معاينة رمضان',
        title: isRamadan ? `اليوم ${toArabicNumbers(hijriDay)} من رمضان` : 'رمضان المبارك',
        subtitle: 'السحور والإفطار وتوثيق الصيام',
        note: 'اللهم تقبل صيامنا وقيامنا',
        actionLabel: 'توثيق صيام اليوم',
        doneLabel: 'صائم اليوم ✓',
        isAutoDetected,
      };
  }
}

export interface ActiveIqamaWindow {
  prayerKey: 'Fajr' | 'Dhuhr' | 'Asr' | 'Maghrib' | 'Isha';
  elapsedMinutes: number;
  remainingMinutes: number;
  progressPct: number;
}

const OBLIGATORY_PRAYERS = ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'] as const;

/**
 * Detects whether an obligatory prayer entered within the last `iqamaMinutes` minutes
 * so the widget can keep showing the remaining Iqama window instead of jumping away immediately.
 */
export function getActiveIqamaWindow(
  prayerTimes: PrayerTimes | Record<string, string> | undefined,
  now: Date,
  iqamaMinutes: number = 15
): ActiveIqamaWindow | null {
  if (!prayerTimes || iqamaMinutes <= 0) return null;
  const pt = prayerTimes as Record<string, string>;
  const nowMin = now.getHours() * 60 + now.getMinutes();

  for (const key of OBLIGATORY_PRAYERS) {
    const raw = pt[key];
    if (!raw) continue;
    const pMin = parseTimeToMinutes(raw);
    if (Number.isNaN(pMin)) continue;
    const elapsed = nowMin - pMin;
    if (elapsed >= 0 && elapsed < iqamaMinutes) {
      return {
        prayerKey: key,
        elapsedMinutes: elapsed,
        remainingMinutes: iqamaMinutes - elapsed,
        progressPct: Math.min(100, Math.max(0, Math.round((elapsed / iqamaMinutes) * 100))),
      };
    }
  }
  return null;
}

/**
 * Checks whether an obligatory prayer's scheduled time for today has arrived.
 * Returns false for Sunrise, missing/invalid times, or any prayer strictly in the future.
 */
export function isPrayerTimeArrived(
  prayerKey: string,
  prayerTimes: PrayerTimes | Record<string, string> | undefined,
  now: Date
): boolean {
  if (!prayerKey || prayerKey === 'Sunrise' || !prayerTimes) return false;
  const raw = (prayerTimes as Record<string, string>)[prayerKey];
  if (!raw || !raw.includes(':')) return false;
  const targetMin = parseTimeToMinutes(raw);
  if (Number.isNaN(targetMin)) return false;
  const nowMin = now.getHours() * 60 + now.getMinutes();
  return nowMin >= targetMin;
}

