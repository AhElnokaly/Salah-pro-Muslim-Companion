import { PrayerName, PrayerTimes } from '../types';
import { parseTimeToMinutes } from './prayerCalc';

const NEXT_PRAYER_MAP: Record<PrayerName, PrayerName> = {
  Fajr: 'Sunrise',
  Sunrise: 'Dhuhr',
  Dhuhr: 'Asr',
  Asr: 'Maghrib',
  Maghrib: 'Isha',
  Isha: 'Fajr',
};

export interface PrayerWindowTimingInfo {
  isCountUp: boolean;
  elapsedMins: number;
  totalSpanMins: number;
  countUpWindowMins: number;
}

export const MAX_COUNT_UP_MINUTES = 60;

/**
 * Computes whether the current prayer window is within its initial count-up phase
 * (first 25% of the interval between `current` and `next`, capped at 60 minutes).
 * Sunrise is excluded because it is not an obligatory prayer.
 */
export function getPrayerWindowTimingInfo(
  now: Date,
  times: PrayerTimes,
  current?: PrayerName,
  next?: PrayerName
): PrayerWindowTimingInfo {
  if (!current || current === 'Sunrise') {
    return {
      isCountUp: false,
      elapsedMins: 0,
      totalSpanMins: 0,
      countUpWindowMins: 0,
    };
  }

  const nextPrayer = next ?? NEXT_PRAYER_MAP[current];
  const currMins = parseTimeToMinutes(times[current]);
  const nextMins = parseTimeToMinutes(times[nextPrayer]);
  const nowMins = now.getHours() * 60 + now.getMinutes();

  const totalSpanMins = nextMins <= currMins ? (1440 - currMins) + nextMins : nextMins - currMins;
  const elapsedMins = nowMins >= currMins ? nowMins - currMins : (1440 - currMins) + nowMins;
  const countUpWindowMins = Math.min(totalSpanMins * 0.25, MAX_COUNT_UP_MINUTES);

  const isCountUp = totalSpanMins > 0 && elapsedMins >= 0 && elapsedMins < countUpWindowMins;

  return {
    isCountUp,
    elapsedMins,
    totalSpanMins,
    countUpWindowMins,
  };
}

export function formatCountUpLabel(
  elapsedMins: number,
  toArabicNumbers: (str: string | number) => string
): string {
  if (elapsedMins <= 0) {
    return 'دخل الوقت الآن';
  }
  return `مضى +${toArabicNumbers(elapsedMins)} د`;
}
