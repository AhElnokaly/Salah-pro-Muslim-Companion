/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import type { AlarmConfig, AlarmNotifyMode, AlarmSoundType } from '../../types';
import {
  PushNotificationSettings,
  PeriodicDhikrMode,
  isTimeStringInQuietHours,
} from '../../utils/pushNotificationService';
import type { SmartNotificationsSettings } from '../smartNotifications/smartNotificationTypes';

export interface DhikrIdeaPreset {
  mode: PeriodicDhikrMode;
  label: string;
  phrase: string;
  defaultSound: AlarmSoundType;
}

export const PERIODIC_DHIKR_PRESETS: DhikrIdeaPreset[] = [
  {
    mode: 'rotate',
    label: 'أذكار متنوعة تلقائياً',
    phrase: 'سبحان الله، والحمد لله، ولا إله إلا الله، والله أكبر',
    defaultSound: 'baqiyat',
  },
  {
    mode: 'baqiyat',
    label: 'الباقيات الصالحات',
    phrase: 'سبحان الله والحمد لله ولا إله إلا الله والله أكبر',
    defaultSound: 'baqiyat',
  },
  {
    mode: 'tasbeeh',
    label: 'التسبيح والتحميد',
    phrase: 'سبحان الله وبحمده، سبحان الله العظيم',
    defaultSound: 'tasbeeh',
  },
  {
    mode: 'tasbeeh_adad',
    label: 'التسبيح المضاعف',
    phrase: 'سبحان الله وبحمده: عدد خلقه، ورضا نفسه، وزنة عرشه، ومداد كلماته',
    defaultSound: 'tasbeeh_adad',
  },
  {
    mode: 'salawat',
    label: 'الصلاة على النبي ﷺ',
    phrase: 'اللهم صلِّ وسلِّم وبارك على نبينا محمد ﷺ',
    defaultSound: 'salawat',
  },
  {
    mode: 'istighfar',
    label: 'الاستغفار والتوبة',
    phrase: 'أستغفر الله العظيم الذي لا إله إلا هو الحي القيوم وأتوب إليه',
    defaultSound: 'istighfar',
  },
  {
    mode: 'sayyid_istighfar',
    label: 'سيد الاستغفار',
    phrase: 'اللهم أنت ربي لا إله إلا أنت خلقتني وأنا عبدك...',
    defaultSound: 'sayyid_istighfar',
  },
  {
    mode: 'hawqala',
    label: 'الحوقلة (كنز الجنة)',
    phrase: 'لا حول ولا قوة إلا بالله العلي العظيم',
    defaultSound: 'hawqala',
  },
  {
    mode: 'tahlil',
    label: 'التهليل والتوحيد',
    phrase: 'لا إله إلا الله وحده لا شريك له، له الملك وله الحمد وهو على كل شيء قدير',
    defaultSound: 'tahlil',
  },
  {
    mode: 'hasbiyallah',
    label: 'حسبي الله ونعم الوكيل',
    phrase: 'حسبي الله لا إله إلا هو عليه توكلت وهو رب العرش العظيم',
    defaultSound: 'hasbiyallah',
  },
  {
    mode: 'dhun_nun',
    label: 'دعاء ذي النون',
    phrase: 'لا إله إلا أنت سبحانك إني كنت من الظالمين',
    defaultSound: 'dhun_nun',
  },
  {
    mode: 'radeetu',
    label: 'رضيت بالله رباً',
    phrase: 'رضيت بالله رباً، وبالإسلام ديناً، وبمحمد ﷺ نبياً',
    defaultSound: 'radeetu',
  },
  {
    mode: 'custom',
    label: 'ذكر مخصص (من قائمتك)',
    phrase: 'سبحان الله وبحمده، سبحان الله العظيم',
    defaultSound: 'tasbeeh',
  },
];

export const DHIKR_PRESET_DEFAULT_SOUND: Record<PeriodicDhikrMode, AlarmSoundType> =
  PERIODIC_DHIKR_PRESETS.reduce((acc, p) => {
    acc[p.mode] = p.defaultSound;
    return acc;
  }, {} as Record<PeriodicDhikrMode, AlarmSoundType>);

const ROTATING_DHIKR_PHRASES = [
  'سبحان الله وبحمده، سبحان الله العظيم',
  'سبحان الله والحمد لله ولا إله إلا الله والله أكبر',
  'لا حول ولا قوة إلا بالله العلي العظيم',
  'لا إله إلا الله وحده لا شريك له، له الملك وله الحمد وهو على كل شيء قدير',
  'أستغفر الله العظيم وأتوب إليه',
  'حسبي الله لا إله إلا هو عليه توكلت وهو رب العرش العظيم',
  'لا إله إلا أنت سبحانك إني كنت من الظالمين',
  'رضيت بالله رباً، وبالإسلام ديناً، وبمحمد ﷺ نبياً',
  'اللهم صلِّ وسلِّم وبارك على نبينا محمد ﷺ',
];

export const FRIDAY_KAHF_TIME_PRESETS = ['08:00', '09:00', '10:00', '11:00'];

export function getPeriodicDhikrPhrase(
  pushSettings: Pick<
    PushNotificationSettings,
    'periodicDhikrMode' | 'periodicCustomText' | 'customDhikrList' | 'selectedCustomDhikrId'
  >,
  slotIndex = 0
): string {
  const mode = pushSettings.periodicDhikrMode || 'rotate';
  const customList = (pushSettings.customDhikrList || [])
    .map((item) => ({ ...item, text: item.text.trim() }))
    .filter((item) => item.text.length > 0);

  if (mode === 'custom') {
    if (pushSettings.selectedCustomDhikrId) {
      const selected = customList.find((item) => item.id === pushSettings.selectedCustomDhikrId);
      if (selected) return selected.text;
    }
    const custom = (pushSettings.periodicCustomText || '').trim();
    if (custom.length > 0) return custom;
    if (customList.length > 0) return customList[0].text;
  }
  if (mode === 'rotate') {
    const pool = [...ROTATING_DHIKR_PHRASES, ...customList.map((item) => item.text)];
    return pool[Math.abs(slotIndex) % pool.length];
  }
  const found = PERIODIC_DHIKR_PRESETS.find((p) => p.mode === mode);
  return found ? found.phrase : ROTATING_DHIKR_PHRASES[0];
}

function resolveAlarmAudio(
  soundType: AlarmSoundType | undefined,
  notifyMode: AlarmNotifyMode | undefined,
  pushSettings: Pick<PushNotificationSettings, 'soundEnabled' | 'vibrateEnabled'>
): { soundType: AlarmSoundType; notifyMode: AlarmNotifyMode } {
  const resolvedSound: AlarmSoundType = soundType || 'reminder';
  if (resolvedSound === 'silent') {
    return { soundType: 'silent', notifyMode: 'silent' };
  }

  let resolvedMode: AlarmNotifyMode = notifyMode || 'both';
  if (pushSettings.soundEnabled === false) {
    resolvedMode = pushSettings.vibrateEnabled === false ? 'silent' : 'vibrate';
  } else if (pushSettings.vibrateEnabled === false && resolvedMode === 'both') {
    resolvedMode = 'sound';
  }

  return { soundType: resolvedSound, notifyMode: resolvedMode };
}

export const FLOW_DHIKR_SLOTS = ['07:30', '10:30', '13:30', '16:15', '19:00', '21:15'];

/**
 * Generates deterministic daily HH:MM slots for periodic Dhikr reminders.
 * Supports either fixed interval spacing (06:00–22:59) or organic Flow Mode.
 */
export function buildPeriodicDhikrTimeSlots(
  intervalHours: number,
  scheduleStyle: 'interval' | 'flow' = 'interval'
): string[] {
  if (scheduleStyle === 'flow') {
    return [...FLOW_DHIKR_SLOTS];
  }
  const step = Math.max(1, Math.min(12, Math.round(intervalHours || 2)));
  const slots: string[] = [];
  for (let hour = 6; hour < 23; hour += step) {
    slots.push(`${String(hour).padStart(2, '0')}:00`);
  }
  return slots;
}

/**
 * Pure builder translating active System Notification settings (adhkarPeriodic, fridayKahf,
 * sleepAdhkar, adhkarMorning/Evening fallback, readingPortion, listeningPortion) into
 * AlarmConfig[] records for unified Native AlarmManager + Web Scheduler execution.
 *
 * Quiet hours are enforced automatically for all generated system reminders.
 */
export function buildEffectiveSystemAlarmConfigs(
  pushSettings: PushNotificationSettings,
  smartSettings: SmartNotificationsSettings,
  existingCustomAlarms: AlarmConfig[] = []
): AlarmConfig[] {
  if (pushSettings.enabled === false) {
    return [];
  }

  const alarms: AlarmConfig[] = [];
  const allDays = [0, 1, 2, 3, 4, 5, 6];

  // 1. Periodic Dhikr & Tasbeeh reminders
  if (pushSettings.adhkarPeriodic) {
    const slots = buildPeriodicDhikrTimeSlots(
      pushSettings.periodicIntervalHours || 2,
      pushSettings.periodicScheduleStyle || 'interval'
    );
    const effectiveMode = pushSettings.periodicHapticFirst
      ? 'vibrate'
      : (pushSettings.periodicNotifyMode || 'both');
    const audio = resolveAlarmAudio(
      pushSettings.periodicSoundType || DHIKR_PRESET_DEFAULT_SOUND[pushSettings.periodicDhikrMode || 'rotate'] || 'baqiyat',
      effectiveMode,
      pushSettings
    );
    slots.forEach((time, idx) => {
      if (isTimeStringInQuietHours(time, pushSettings)) return;
      const phrase = getPeriodicDhikrPhrase(pushSettings, idx);
      alarms.push({
        id: `sys_adhkar_periodic_${time.replace(':', '')}`,
        title: `تذكير: ${phrase}`,
        enabled: true,
        type: 'fixed',
        time,
        days: allDays,
        soundType: audio.soundType,
        notifyMode: audio.notifyMode,
      });
    });
  }

  // 2. Friday Surah Al-Kahf & Salawat
  if (pushSettings.fridayKahf) {
    const kahfTime = pushSettings.fridayKahfTime || '09:00';
    if (!isTimeStringInQuietHours(kahfTime, pushSettings)) {
      const audio = resolveAlarmAudio(
        pushSettings.fridayKahfSoundType || 'salawat',
        pushSettings.fridayKahfNotifyMode || 'both',
        pushSettings
      );
      alarms.push({
        id: 'sys_friday_kahf',
        title: 'سورة الكهف والصلاة على النبي ﷺ',
        enabled: true,
        type: 'fixed',
        time: kahfTime,
        days: [5],
        soundType: audio.soundType,
        notifyMode: audio.notifyMode,
      });
    }
  }

  // 3. Sleep Adhkar & Surah Al-Mulk
  if (pushSettings.sleepAdhkar) {
    const sleepTime = pushSettings.sleepTime || '22:30';
    if (!isTimeStringInQuietHours(sleepTime, pushSettings)) {
      const audio = resolveAlarmAudio(
        pushSettings.sleepSoundType || 'ayat_kursi',
        pushSettings.sleepNotifyMode || 'both',
        pushSettings
      );
      alarms.push({
        id: 'sys_sleep_adhkar',
        title: 'أذكار النوم وسورة الملك',
        enabled: true,
        type: 'fixed',
        time: sleepTime,
        days: allDays,
        soundType: audio.soundType,
        notifyMode: audio.notifyMode,
      });
    }
  }

  // 4. Morning Adhkar (only if not superseded by custom alarm_morning_adhkar)
  const hasCustomMorning = existingCustomAlarms.some((a) => a.id === 'alarm_morning_adhkar');
  if (!hasCustomMorning && pushSettings.adhkarMorning) {
    const morningTime = pushSettings.morningTime || '07:00';
    if (!isTimeStringInQuietHours(morningTime, pushSettings)) {
      const audio = resolveAlarmAudio(
        pushSettings.morningSoundType || 'reminder',
        pushSettings.morningNotifyMode || 'both',
        pushSettings
      );
      alarms.push({
        id: 'sys_adhkar_morning',
        title: 'أذكار الصباح',
        enabled: true,
        type: 'fixed',
        time: morningTime,
        days: allDays,
        soundType: audio.soundType,
        notifyMode: audio.notifyMode,
      });
    }
  }

  // 5. Evening Adhkar (only if not superseded by custom alarm_evening_adhkar)
  const hasCustomEvening = existingCustomAlarms.some((a) => a.id === 'alarm_evening_adhkar');
  if (!hasCustomEvening && pushSettings.adhkarEvening) {
    const eveningTime = pushSettings.eveningTime || '16:30';
    if (!isTimeStringInQuietHours(eveningTime, pushSettings)) {
      const audio = resolveAlarmAudio(
        pushSettings.eveningSoundType || 'reminder',
        pushSettings.eveningNotifyMode || 'both',
        pushSettings
      );
      alarms.push({
        id: 'sys_adhkar_evening',
        title: 'أذكار المساء',
        enabled: true,
        type: 'fixed',
        time: eveningTime,
        days: allDays,
        soundType: audio.soundType,
        notifyMode: audio.notifyMode,
      });
    }
  }

  // 6. Smart Quran Reading Portion
  if (smartSettings?.readingPortion?.enabled && !smartSettings.readingPortion.completedToday) {
    const readingTime = smartSettings.readingPortion.scheduledTime || '17:00';
    if (!isTimeStringInQuietHours(readingTime, pushSettings)) {
      const audio = resolveAlarmAudio(
        pushSettings.readingSoundType || 'reminder',
        pushSettings.readingNotifyMode || 'both',
        pushSettings
      );
      const goal = smartSettings.readingPortion.dailyPagesGoal || 2;
      alarms.push({
        id: 'sys_reading_portion',
        title: `وردك اليومي من القرآن (${goal} صفحات)`,
        enabled: true,
        type: 'fixed',
        time: readingTime,
        days: allDays,
        soundType: audio.soundType,
        notifyMode: audio.notifyMode,
      });
    }
  }

  // 7. Smart Quran Listening Portion
  if (smartSettings?.listeningPortion?.enabled) {
    const listeningTime = smartSettings.listeningPortion.scheduledTime || '20:00';
    if (!isTimeStringInQuietHours(listeningTime, pushSettings)) {
      const audio = resolveAlarmAudio(
        pushSettings.listeningSoundType || 'reminder',
        pushSettings.listeningNotifyMode || 'both',
        pushSettings
      );
      const verses = smartSettings.listeningPortion.versesPerPortion || 5;
      alarms.push({
        id: 'sys_listening_portion',
        title: `ورد الاستماع القرآني (${verses} آيات)`,
        enabled: true,
        type: 'fixed',
        time: listeningTime,
        days: allDays,
        soundType: audio.soundType,
        notifyMode: audio.notifyMode,
      });
    }
  }

  return alarms;
}
