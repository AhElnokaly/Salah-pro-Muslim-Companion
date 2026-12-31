/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ActiveNudge, RecentUserData, PrayerName } from '../types';
import { formatArabicDayCount } from './hijri';
import { formatDateKey, subtractDays } from './prayerDayBoundary';

export interface NudgeOptions {
  userName?: string;
  gender?: 'male' | 'female';
}

interface MessageTemplate {
  id: string;
  template: string;
}

const TEMPLATES: MessageTemplate[] = [
  { id: 'missed_pattern_suggest', template: 'لاحظنا إنك بتفوّت {x} مؤخراً{nameSuffix}، إيه رأيك نفعّل {z}؟' },
  { id: 'missed_fajr_jamaah',     template: 'إيه رأيك لو نضبط منبه مخصص قبل الفجر عشان يصحيك تصلي في الجامع{nameSuffix}؟' },
  { id: 'missed_yesterday_log',   template: 'فاتك تسجيل صلاة أمس{nameSuffix}، تحب نسجّلها بهدوء دلوقتي؟' },
  { id: 'streak_encourage',       template: 'ما شاء الله{nameSuffix}! معاك {y} في {x}، كمّل عليها 🤍' },
  { id: 'improvement_praise',     template: 'لاحظنا تحسناً كبيراً في صلاة {x} الأسبوع ده{nameSuffix}، ثبتك الله.' },
  { id: 'general_reminder',       template: 'عن النبي ﷺ: «أَحَبُّ الأَعْمَالِ إِلَى اللَّهِ أَدْوَمُهَا وَإِنْ قَلَّ». خطوة صغيرة مستمرة تصنع فارقاً{nameSuffix}.' },
];

function renderTemplate(id: string, vars: Record<string, string>) {
  const item = TEMPLATES.find(t => t.id === id);
  if (!item) return '';
  const t = item.template;
  return t.replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? '');
}

const FIVE_DAILY: PrayerName[] = ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];

export function generateActiveNudge(
  data: RecentUserData,
  referenceDate: Date = new Date(),
  options?: NudgeOptions
): ActiveNudge {
  const today = referenceDate;
  const trimmedName = options?.userName?.trim();
  const nameSuffix = trimmedName ? ` يا ${trimmedName}` : '';
  const gender = options?.gender || 'male';

  // Calculate last 7 local days window
  const last7Days: string[] = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(today.getTime());
    d.setDate(today.getDate() - i);
    last7Days.push(formatDateKey(d));
  }

  // 1. Check if there is a streak of "A" (in time) Fajr prayers
  let fajrOnTimeStreak = 0;
  for (const dateStr of last7Days) {
    const dayLog = data.prayerLogs[dateStr];
    if (dayLog && dayLog['Fajr']) {
      if (dayLog['Fajr'].status === 'A') {
        fajrOnTimeStreak++;
      } else {
        break;
      }
    }
  }

  if (fajrOnTimeStreak >= 3) {
    return {
      ruleId: 'fajr_streak',
      message: renderTemplate('streak_encourage', {
        x: 'المواظبة على صلاة الفجر في وقتها',
        y: formatArabicDayCount(fajrOnTimeStreak),
        nameSuffix,
      }),
      actionKey: 'encourage'
    };
  }

  // 2. Gentle check: missed Fajr in congregation (>= 2 times in last 7 days, non-female)
  // Triggered gently with zero guilt or scolding.
  if (gender !== 'female') {
    let fajrNotJamaahCount = 0;
    for (const dateStr of last7Days) {
      const fajrLog = data.prayerLogs[dateStr]?.['Fajr'];
      if (!fajrLog) continue;
      const isMissedOrLate = fajrLog.status === 'B' || fajrLog.status === 'C' || fajrLog.status === 'D';
      const isSoloInTime = fajrLog.status === 'A' && fajrLog.jamaah === false;
      if (isMissedOrLate || isSoloInTime) {
        fajrNotJamaahCount++;
      }
    }
    if (fajrNotJamaahCount >= 2) {
      return {
        ruleId: 'suggest_fajr_alarm',
        message: renderTemplate('missed_fajr_jamaah', { nameSuffix }),
        actionKey: 'setup_fajr_alarm'
      };
    }
  }

  // 3. Check for missed prayers (status D) in the last 7 days to suggest alarm activation
  const missedCount: Record<PrayerName, number> = {
    Fajr: 0, Sunrise: 0, Dhuhr: 0, Asr: 0, Maghrib: 0, Isha: 0
  };

  for (const dateStr of last7Days) {
    const dayLog = data.prayerLogs[dateStr];
    if (dayLog) {
      for (const pName of Object.keys(dayLog) as PrayerName[]) {
        if (dayLog[pName]?.status === 'D') {
          missedCount[pName] = (missedCount[pName] ?? 0) + 1;
        }
      }
    }
  }

  const highestMissedPrayer = (Object.keys(missedCount) as PrayerName[]).reduce((a, b) =>
    missedCount[a] > missedCount[b] ? a : b
  );

  if (missedCount[highestMissedPrayer] >= 2) {
    const mapArabic: Record<PrayerName, string> = {
      Fajr: 'صلاة الفجر',
      Sunrise: 'شروق الشمس',
      Dhuhr: 'صلاة الظهر',
      Asr: 'صلاة العصر',
      Maghrib: 'صلاة المغرب',
      Isha: 'صلاة العشاء',
    };
    return {
      ruleId: 'suggest_alarm',
      message: renderTemplate('missed_pattern_suggest', {
        x: mapArabic[highestMissedPrayer],
        z: 'تنبيهات الأذان لهذه الصلاة',
        nameSuffix,
      }),
      actionKey: 'enable_alarm_' + highestMissedPrayer
    };
  }

  // 4. Gentle check: yesterday's prayers unlogged (only if user has prior logging history)
  const hasAnyPrayerHistory = Object.keys(data.prayerLogs).some((dateKey) => {
    const dayLog = data.prayerLogs[dateKey];
    return dayLog && FIVE_DAILY.some((p) => {
      const s = dayLog[p]?.status;
      return s === 'A' || s === 'B' || s === 'C' || s === 'D' || s === 'E' || s === 'done';
    });
  });

  if (hasAnyPrayerHistory) {
    const yesterdayStr = formatDateKey(subtractDays(today, 1));
    const yesterdayLog = data.prayerLogs[yesterdayStr] || {};
    const missingYesterday = FIVE_DAILY.filter((p) => {
      const s = yesterdayLog[p]?.status;
      return !s || s === 'not_yet' || s === 'future';
    });
    if (missingYesterday.length > 0) {
      return {
        ruleId: 'missed_yesterday_log',
        message: renderTemplate('missed_yesterday_log', { nameSuffix }),
        actionKey: 'log_yesterday'
      };
    }
  }

  // 5. Check fasting days count in last 7 days (regardless of consecutive days)
  let fastingStreak = 0;
  for (const dateStr of last7Days) {
    const fLog = data.fastingLogs[dateStr];
    if (fLog && fLog.fasted) {
      fastingStreak++;
    }
  }

  if (fastingStreak >= 2) {
    return {
      ruleId: 'fasting_streak',
      message: renderTemplate('streak_encourage', {
        x: 'الصيام المبارك',
        y: formatArabicDayCount(fastingStreak),
        nameSuffix,
      }),
      actionKey: 'encourage'
    };
  }

  // 6. Default warm, encouraging Hadith
  return {
    ruleId: 'default_motivation',
    message: renderTemplate('general_reminder', { nameSuffix }),
    actionKey: 'general'
  };
}
