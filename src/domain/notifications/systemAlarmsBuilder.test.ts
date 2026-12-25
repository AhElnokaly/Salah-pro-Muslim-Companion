import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_PUSH_SETTINGS,
  isTimeStringInQuietHours,
  PushNotificationSettings,
} from '../../utils/pushNotificationService';
import {
  DEFAULT_SMART_NOTIFICATIONS_SETTINGS,
  SmartNotificationsSettings,
} from '../smartNotifications/smartNotificationTypes';
import {
  buildEffectiveSystemAlarmConfigs,
  buildPeriodicDhikrTimeSlots,
  DHIKR_PRESET_DEFAULT_SOUND,
  getPeriodicDhikrPhrase,
  PERIODIC_DHIKR_PRESETS,
} from './systemAlarmsBuilder';
import {
  getDestinationForAlarmId,
  resolveNotificationTargetTab,
} from './systemAlarmTargetTab';
import type { AlarmConfig } from '../../types';

describe('System Alarms Builder & Deep-Link Resolution', () => {
  test('generates periodic Dhikr, Friday Kahf, Sleep Adhkar, Reading, and Listening alarms', () => {
    const push: PushNotificationSettings = {
      ...DEFAULT_PUSH_SETTINGS,
      adhkarPeriodic: true,
      periodicIntervalHours: 4,
      periodicDhikrMode: 'tasbeeh',
      periodicSoundType: 'salawat',
      periodicNotifyMode: 'both',
      fridayKahf: true,
      fridayKahfTime: '09:30',
      fridayKahfSoundType: 'duaa',
      sleepAdhkar: true,
      sleepTime: '22:15',
      sleepSoundType: 'ayat_kursi',
      quietHours: false,
    };
    const smart: SmartNotificationsSettings = {
      ...DEFAULT_SMART_NOTIFICATIONS_SETTINGS,
      readingPortion: { ...DEFAULT_SMART_NOTIFICATIONS_SETTINGS.readingPortion, enabled: true, scheduledTime: '17:00' },
      listeningPortion: { ...DEFAULT_SMART_NOTIFICATIONS_SETTINGS.listeningPortion, enabled: true, scheduledTime: '20:00' },
    };

    const result = buildEffectiveSystemAlarmConfigs(push, smart, []);
    const periodic = result.filter(a => a.id.startsWith('sys_adhkar_periodic_'));
    assert.deepEqual(buildPeriodicDhikrTimeSlots(4), ['06:00', '10:00', '14:00', '18:00', '22:00']);
    assert.equal(periodic.length, 5);
    assert.ok(periodic.every(a => a.soundType === 'salawat' && a.notifyMode === 'both'));
    assert.ok(periodic[0].title.includes('سبحان الله وبحمده'));

    const kahf = result.find(a => a.id === 'sys_friday_kahf');
    assert.ok(kahf);
    assert.equal(kahf.time, '09:30');
    assert.deepEqual(kahf.days, [5]);
    assert.equal(kahf.soundType, 'duaa');

    const sleep = result.find(a => a.id === 'sys_sleep_adhkar');
    assert.ok(sleep);
    assert.equal(sleep.time, '22:15');
    assert.equal(sleep.soundType, 'ayat_kursi');

    assert.ok(result.some(a => a.id === 'sys_reading_portion' && a.time === '17:00'));
    assert.ok(result.some(a => a.id === 'sys_listening_portion' && a.time === '20:00'));
    assert.ok(result.some(a => a.id === 'sys_adhkar_morning'));
    assert.ok(result.some(a => a.id === 'sys_adhkar_evening'));
  });

  test('deduplicates morning/evening system alarms when custom alarms already exist', () => {
    const custom: AlarmConfig[] = [
      {
        id: 'alarm_morning_adhkar',
        title: 'أذكار الصباح',
        enabled: true,
        type: 'fixed',
        time: '06:30',
        days: [0, 1, 2, 3, 4, 5, 6],
        soundType: 'reminder',
      },
      {
        id: 'alarm_evening_adhkar',
        title: 'أذكار المساء',
        enabled: true,
        type: 'fixed',
        time: '17:00',
        days: [0, 1, 2, 3, 4, 5, 6],
        soundType: 'reminder',
      },
    ];

    const result = buildEffectiveSystemAlarmConfigs(
      { ...DEFAULT_PUSH_SETTINGS, quietHours: false },
      DEFAULT_SMART_NOTIFICATIONS_SETTINGS,
      custom
    );
    assert.equal(result.some(a => a.id === 'sys_adhkar_morning'), false);
    assert.equal(result.some(a => a.id === 'sys_adhkar_evening'), false);
  });

  test('enforces quiet hours across overnight and daytime ranges', () => {
    const push: PushNotificationSettings = {
      ...DEFAULT_PUSH_SETTINGS,
      adhkarPeriodic: true,
      periodicIntervalHours: 2,
      fridayKahf: true,
      fridayKahfTime: '23:30',
      sleepAdhkar: true,
      sleepTime: '23:15',
      adhkarMorning: true,
      morningTime: '06:30',
      quietHours: true,
      quietStart: '22:00',
      quietEnd: '07:00',
    };

    assert.equal(isTimeStringInQuietHours('22:00', push), true);
    assert.equal(isTimeStringInQuietHours('04:00', push), true);
    assert.equal(isTimeStringInQuietHours('07:00', push), false);

    const result = buildEffectiveSystemAlarmConfigs(push, DEFAULT_SMART_NOTIFICATIONS_SETTINGS, []);
    assert.equal(result.some(a => a.id === 'sys_friday_kahf'), false);
    assert.equal(result.some(a => a.id === 'sys_sleep_adhkar'), false);
    assert.equal(result.some(a => a.id === 'sys_adhkar_morning'), false);
    assert.equal(result.some(a => a.id === 'sys_adhkar_periodic_0600'), false);
    assert.equal(result.some(a => a.id === 'sys_adhkar_periodic_2200'), false);
    assert.ok(result.some(a => a.id === 'sys_adhkar_periodic_1000'));
  });

  test('supports custom periodic Dhikr text and silent soundType override', () => {
    const push: PushNotificationSettings = {
      ...DEFAULT_PUSH_SETTINGS,
      adhkarPeriodic: true,
      periodicIntervalHours: 6,
      periodicDhikrMode: 'custom',
      periodicCustomText: 'سبحان الله والحمد لله',
      periodicSoundType: 'silent',
      periodicNotifyMode: 'both',
      quietHours: false,
    };

    const result = buildEffectiveSystemAlarmConfigs(push, DEFAULT_SMART_NOTIFICATIONS_SETTINGS, []);
    const periodic = result.filter(a => a.id.startsWith('sys_adhkar_periodic_'));
    assert.ok(periodic.length > 0);
    assert.equal(periodic[0].title, 'تذكير: سبحان الله والحمد لله');
    assert.equal(periodic[0].soundType, 'silent');
    assert.equal(periodic[0].notifyMode, 'silent');
  });

  test('resolves notification target tabs and alarm destinations accurately', () => {
    assert.deepEqual(getDestinationForAlarmId('sys_adhkar_periodic_0800'), {
      tab: 'adhkar',
      actionLabel: 'فتح الأذكار',
    });
    assert.deepEqual(getDestinationForAlarmId('sys_sleep_adhkar'), {
      tab: 'adhkar',
      actionLabel: 'فتح الأذكار',
    });
    assert.deepEqual(getDestinationForAlarmId('sys_friday_kahf'), {
      tab: 'quran',
      actionLabel: 'فتح المصحف',
    });
    assert.deepEqual(getDestinationForAlarmId('sys_reading_portion'), {
      tab: 'quran',
      actionLabel: 'فتح المصحف',
    });
    assert.equal(getDestinationForAlarmId('alarm_duha'), null);

    assert.equal(resolveNotificationTargetTab('times'), 'salah');
    assert.equal(resolveNotificationTargetTab('adhkar'), 'adhkar');
    assert.equal(resolveNotificationTargetTab('quran'), 'quran');
    assert.equal(resolveNotificationTargetTab('invalid_tab'), null);
  });

  test('maps every dhikr preset to distinct authentic audio and rotates customDhikrList entries', () => {
    assert.equal(DHIKR_PRESET_DEFAULT_SOUND.tasbeeh, 'tasbeeh');
    assert.equal(DHIKR_PRESET_DEFAULT_SOUND.hawqala, 'hawqala');
    assert.equal(DHIKR_PRESET_DEFAULT_SOUND.tahlil, 'tahlil');
    assert.equal(DHIKR_PRESET_DEFAULT_SOUND.baqiyat, 'baqiyat');
    assert.equal(DHIKR_PRESET_DEFAULT_SOUND.sayyid_istighfar, 'sayyid_istighfar');
    assert.equal(DHIKR_PRESET_DEFAULT_SOUND.salawat, 'salawat');
    assert.equal(DHIKR_PRESET_DEFAULT_SOUND.rotate, 'baqiyat');
    assert.ok(PERIODIC_DHIKR_PRESETS.length >= 12);

    const customList = [
      { id: 'c1', text: 'يا حي يا قيوم برحمتك أستغيث', soundType: 'dhun_nun' as const },
      { id: 'c2', text: 'اللهم إنك عفو تحب العفو فاعف عني', soundType: 'duaa' as const },
    ];
    assert.equal(
      getPeriodicDhikrPhrase(
        {
          periodicDhikrMode: 'custom',
          periodicCustomText: 'قديم',
          customDhikrList: customList,
          selectedCustomDhikrId: 'c2',
        },
        0
      ),
      'اللهم إنك عفو تحب العفو فاعف عني'
    );

    const rotated = Array.from({ length: 12 }, (_, idx) =>
      getPeriodicDhikrPhrase(
        {
          periodicDhikrMode: 'rotate',
          periodicCustomText: '',
          customDhikrList: customList,
          selectedCustomDhikrId: undefined,
        },
        idx
      )
    );
    assert.ok(rotated.includes('يا حي يا قيوم برحمتك أستغيث'));
    assert.ok(rotated.includes('اللهم إنك عفو تحب العفو فاعف عني'));
  });
});
