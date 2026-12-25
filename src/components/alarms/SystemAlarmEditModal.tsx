/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import {
  X,
  Check,
  Bell,
  Clock,
  Moon,
  BookOpen,
  Headphones,
  Sparkles,
  Volume2,
  VolumeX,
  Play,
  Square,
  Send,
  AlertTriangle,
  Plus,
  Trash2,
} from 'lucide-react';
import type { AlarmNotifyMode, AlarmSoundType } from '../../types';
import {
  PushNotificationSettings,
  PeriodicDhikrMode,
  CustomDhikrItem,
  isTimeStringInQuietHours,
  sendPushNotification,
} from '../../utils/pushNotificationService';
import { SmartNotificationsSettings } from '../../domain/smartNotifications/smartNotificationTypes';
import { triggerSmartNotificationTest } from '../../domain/smartNotifications/smartNotificationService';
import { toArabicNumbers } from '../../utils/hijri';
import { playSpiritualSound, stopSpiritualSound } from '../../utils/spiritualAudio';
import { NON_ATHAN_SOUND_OPTIONS } from './alarmModalConstants';
import {
  PERIODIC_DHIKR_PRESETS,
  DHIKR_PRESET_DEFAULT_SOUND,
  FRIDAY_KAHF_TIME_PRESETS,
  buildPeriodicDhikrTimeSlots,
} from '../../domain/notifications/systemAlarmsBuilder';
import ToggleSwitch from '../ui/ToggleSwitch';

export type SystemAlarmItemKey =
  | 'prayerAthan'
  | 'adhkarMorning'
  | 'adhkarEvening'
  | 'adhkarPeriodic'
  | 'fridayKahf'
  | 'sleepAdhkar'
  | 'quietHours'
  | 'ongoingPrayerBar'
  | 'readingPortion'
  | 'listeningPortion';

export interface SystemAlarmMeta {
  key: SystemAlarmItemKey;
  title: string;
  desc: string;
  iconName?: string;
}

interface SystemAlarmEditModalProps {
  isOpen: boolean;
  alarmKey: SystemAlarmItemKey | null;
  onClose: () => void;
  pushSettings: PushNotificationSettings;
  smartSettings: SmartNotificationsSettings;
  audioVolume?: number;
  onSavePushSettings: (updated: PushNotificationSettings) => void;
  onSaveSmartSettings: (updated: SmartNotificationsSettings) => void;
}

const NOTIFY_MODE_OPTIONS: { mode: AlarmNotifyMode; label: string }[] = [
  { mode: 'both', label: 'صوت واهتزاز' },
  { mode: 'sound', label: 'صوت فقط' },
  { mode: 'vibrate', label: 'اهتزاز فقط' },
  { mode: 'silent', label: 'صامت' },
];

export default function SystemAlarmEditModal({
  isOpen,
  alarmKey,
  onClose,
  pushSettings,
  smartSettings,
  audioVolume = 0.85,
  onSavePushSettings,
  onSaveSmartSettings,
}: SystemAlarmEditModalProps) {
  const [morningTime, setMorningTime] = useState<string>(pushSettings.morningTime || '07:00');
  const [eveningTime, setEveningTime] = useState<string>(pushSettings.eveningTime || '16:30');
  const [periodicIntervalHours, setPeriodicIntervalHours] = useState<number>(pushSettings.periodicIntervalHours || 2);
  const [periodicScheduleStyle, setPeriodicScheduleStyle] = useState<'interval' | 'flow'>(pushSettings.periodicScheduleStyle || 'interval');
  const [periodicHapticFirst, setPeriodicHapticFirst] = useState<boolean>(Boolean(pushSettings.periodicHapticFirst));
  const [periodicDhikrMode, setPeriodicDhikrMode] = useState<PeriodicDhikrMode>(pushSettings.periodicDhikrMode || 'rotate');
  const [periodicCustomText, setPeriodicCustomText] = useState<string>(pushSettings.periodicCustomText || 'سبحان الله وبحمده، سبحان الله العظيم');
  const [customDhikrList, setCustomDhikrList] = useState<CustomDhikrItem[]>(pushSettings.customDhikrList || []);
  const [selectedCustomDhikrId, setSelectedCustomDhikrId] = useState<string | undefined>(pushSettings.selectedCustomDhikrId);
  const [newCustomDhikrText, setNewCustomDhikrText] = useState<string>('');
  const [newCustomDhikrSound, setNewCustomDhikrSound] = useState<AlarmSoundType>('tasbeeh');
  const [fridayKahfTime, setFridayKahfTime] = useState<string>(pushSettings.fridayKahfTime || '09:00');
  const [sleepTime, setSleepTime] = useState<string>(pushSettings.sleepTime || '22:30');
  const [quietStart, setQuietStart] = useState<string>(pushSettings.quietStart || '23:00');
  const [quietEnd, setQuietEnd] = useState<string>(pushSettings.quietEnd || '04:30');
  const [quietAllowAthan, setQuietAllowAthan] = useState<boolean>(pushSettings.quietAllowAthan ?? true);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(pushSettings.soundEnabled ?? true);
  const [vibrateEnabled, setVibrateEnabled] = useState<boolean>(pushSettings.vibrateEnabled ?? true);

  // Per-alarm melody & notifyMode state
  const [selectedSoundType, setSelectedSoundType] = useState<AlarmSoundType>('reminder');
  const [selectedNotifyMode, setSelectedNotifyMode] = useState<AlarmNotifyMode>('both');
  const [testPlaying, setTestPlaying] = useState<boolean>(false);
  const [testProgress, setTestProgress] = useState<{ current: number; duration: number }>({ current: 0, duration: 0 });
  const [testNotifStatus, setTestNotifStatus] = useState<string | null>(null);

  const testAudioRef = useRef<HTMLAudioElement | null>(null);

  const stopTestPlayback = () => {
    if (testAudioRef.current) {
      stopSpiritualSound(testAudioRef);
    } else {
      stopSpiritualSound();
    }
    setTestPlaying(false);
    setTestProgress({ current: 0, duration: 0 });
  };

  const handleClose = () => {
    stopTestPlayback();
    setTestNotifStatus(null);
    onClose();
  };

  const [showSeconds, setShowSeconds] = useState<boolean>(smartSettings.ongoingPrayerBar.showSeconds ?? true);
  const [showHijriDate, setShowHijriDate] = useState<boolean>(smartSettings.ongoingPrayerBar.showHijriDate ?? true);
  const [showLocation, setShowLocation] = useState<boolean>(smartSettings.ongoingPrayerBar.showLocation ?? true);
  const [readingTime, setReadingTime] = useState<string>(smartSettings.readingPortion.scheduledTime || '17:00');
  const [readingPages, setReadingPages] = useState<number>(smartSettings.readingPortion.dailyPagesGoal || 2);
  const [listeningTime, setListeningTime] = useState<string>(smartSettings.listeningPortion.scheduledTime || '20:00');
  const [listeningVerses, setListeningVerses] = useState<number>(smartSettings.listeningPortion.versesPerPortion || 5);

  const getInitialSoundAndMode = (
    key: SystemAlarmItemKey | null,
    ps: PushNotificationSettings
  ): { sound: AlarmSoundType; mode: AlarmNotifyMode } => {
    switch (key) {
      case 'adhkarMorning':
        return { sound: ps.morningSoundType || 'reminder', mode: ps.morningNotifyMode || 'both' };
      case 'adhkarEvening':
        return { sound: ps.eveningSoundType || 'reminder', mode: ps.eveningNotifyMode || 'both' };
      case 'adhkarPeriodic':
        return { sound: ps.periodicSoundType || 'baqiyat', mode: ps.periodicNotifyMode || 'both' };
      case 'fridayKahf':
        return { sound: ps.fridayKahfSoundType || 'salawat', mode: ps.fridayKahfNotifyMode || 'both' };
      case 'sleepAdhkar':
        return { sound: ps.sleepSoundType || 'ayat_kursi', mode: ps.sleepNotifyMode || 'both' };
      case 'readingPortion':
        return { sound: ps.readingSoundType || 'reminder', mode: ps.readingNotifyMode || 'both' };
      case 'listeningPortion':
        return { sound: ps.listeningSoundType || 'reminder', mode: ps.listeningNotifyMode || 'both' };
      default:
        return { sound: 'reminder', mode: 'both' };
    }
  };

  useEffect(() => {
    if (isOpen) {
      setMorningTime(pushSettings.morningTime || '07:00');
      setEveningTime(pushSettings.eveningTime || '16:30');
      setPeriodicIntervalHours(pushSettings.periodicIntervalHours || 2);
      setPeriodicScheduleStyle(pushSettings.periodicScheduleStyle || 'interval');
      setPeriodicHapticFirst(Boolean(pushSettings.periodicHapticFirst));
      setPeriodicDhikrMode(pushSettings.periodicDhikrMode || 'rotate');
      setPeriodicCustomText(pushSettings.periodicCustomText || 'سبحان الله وبحمده، سبحان الله العظيم');
      setCustomDhikrList(pushSettings.customDhikrList || []);
      setSelectedCustomDhikrId(pushSettings.selectedCustomDhikrId);
      setNewCustomDhikrText('');
      setFridayKahfTime(pushSettings.fridayKahfTime || '09:00');
      setSleepTime(pushSettings.sleepTime || '22:30');
      setQuietStart(pushSettings.quietStart || '23:00');
      setQuietEnd(pushSettings.quietEnd || '04:30');
      setQuietAllowAthan(pushSettings.quietAllowAthan ?? true);
      setSoundEnabled(pushSettings.soundEnabled ?? true);
      setVibrateEnabled(pushSettings.vibrateEnabled ?? true);

      const initial = getInitialSoundAndMode(alarmKey, pushSettings);
      setSelectedSoundType(initial.sound);
      setSelectedNotifyMode(initial.mode);
      setTestNotifStatus(null);

      setShowSeconds(smartSettings.ongoingPrayerBar.showSeconds ?? true);
      setShowHijriDate(smartSettings.ongoingPrayerBar.showHijriDate ?? true);
      setShowLocation(smartSettings.ongoingPrayerBar.showLocation ?? true);
      setReadingTime(smartSettings.readingPortion.scheduledTime || '17:00');
      setReadingPages(smartSettings.readingPortion.dailyPagesGoal || 2);
      setListeningTime(smartSettings.listeningPortion.scheduledTime || '20:00');
      setListeningVerses(smartSettings.listeningPortion.versesPerPortion || 5);
    }
  }, [isOpen, alarmKey, pushSettings, smartSettings]);

  // Stop test audio ONLY when the modal closes, switches alarm item, or unmounts —
  // never when parent pushSettings/smartSettings refresh during playback.
  useEffect(() => {
    if (!isOpen) {
      stopTestPlayback();
    }
    return () => {
      stopSpiritualSound(testAudioRef);
    };
  }, [isOpen, alarmKey]);

  if (!isOpen || !alarmKey) return null;

  const hasPerAlarmSoundSelector =
    alarmKey === 'adhkarMorning' ||
    alarmKey === 'adhkarEvening' ||
    alarmKey === 'adhkarPeriodic' ||
    alarmKey === 'fridayKahf' ||
    alarmKey === 'sleepAdhkar' ||
    alarmKey === 'readingPortion' ||
    alarmKey === 'listeningPortion';

  const buildSoundOverrides = (): Partial<PushNotificationSettings> => {
    switch (alarmKey) {
      case 'adhkarMorning':
        return { morningSoundType: selectedSoundType, morningNotifyMode: selectedNotifyMode };
      case 'adhkarEvening':
        return { eveningSoundType: selectedSoundType, eveningNotifyMode: selectedNotifyMode };
      case 'adhkarPeriodic':
        return { periodicSoundType: selectedSoundType, periodicNotifyMode: selectedNotifyMode };
      case 'fridayKahf':
        return { fridayKahfSoundType: selectedSoundType, fridayKahfNotifyMode: selectedNotifyMode };
      case 'sleepAdhkar':
        return { sleepSoundType: selectedSoundType, sleepNotifyMode: selectedNotifyMode };
      case 'readingPortion':
        return { readingSoundType: selectedSoundType, readingNotifyMode: selectedNotifyMode };
      case 'listeningPortion':
        return { listeningSoundType: selectedSoundType, listeningNotifyMode: selectedNotifyMode };
      default:
        return {};
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    stopTestPlayback();

    const soundOverrides = buildSoundOverrides();
    const updatedPush: PushNotificationSettings = {
      ...pushSettings,
      morningTime,
      eveningTime,
      periodicIntervalHours,
      periodicScheduleStyle,
      periodicHapticFirst,
      periodicDhikrMode,
      periodicCustomText: periodicCustomText.trim() || 'سبحان الله وبحمده، سبحان الله العظيم',
      customDhikrList,
      selectedCustomDhikrId,
      fridayKahfTime,
      sleepTime,
      quietStart,
      quietEnd,
      quietAllowAthan,
      soundEnabled,
      vibrateEnabled,
      ...soundOverrides,
    };

    if (
      alarmKey === 'ongoingPrayerBar' ||
      alarmKey === 'readingPortion' ||
      alarmKey === 'listeningPortion'
    ) {
      const updatedSmart: SmartNotificationsSettings = {
        ...smartSettings,
        ongoingPrayerBar: {
          ...smartSettings.ongoingPrayerBar,
          showSeconds,
          showHijriDate,
          showLocation,
        },
        readingPortion: {
          ...smartSettings.readingPortion,
          scheduledTime: readingTime,
          dailyPagesGoal: readingPages,
        },
        listeningPortion: {
          ...smartSettings.listeningPortion,
          scheduledTime: listeningTime,
          versesPerPortion: listeningVerses,
        },
      };
      onSavePushSettings(updatedPush);
      onSaveSmartSettings(updatedSmart);
    } else {
      onSavePushSettings(updatedPush);
    }
    onClose();
  };

  const getTitleAndDesc = (): { title: string; subtitle: string; icon: React.ReactNode } => {
    switch (alarmKey) {
      case 'prayerAthan':
        return {
          title: 'تنبيه الأذان (الصلوات الخمس)',
          subtitle: 'يطلق الأذان والتنبيه عند دخول موعد الصلاة المحدد بدقة وفق موقعك.',
          icon: <Bell className="w-5 h-5 text-accent-text" />,
        };
      case 'adhkarMorning':
        return {
          title: 'تنبيه أذكار الصباح',
          subtitle: 'تذكير يومي لبدء اليوم بذكر الله وحفظه.',
          icon: <Clock className="w-5 h-5 text-accent-text" />,
        };
      case 'adhkarEvening':
        return {
          title: 'تنبيه أذكار المساء',
          subtitle: 'تذكير يومي بأذكار المساء في وقت العصر أو الغروب.',
          icon: <Clock className="w-5 h-5 text-accent-text" />,
        };
      case 'adhkarPeriodic':
        return {
          title: 'تذكير دوري بالأذكار والتسبيح',
          subtitle: 'إشعارات متكررة بأذكار مختارة على مدار اليوم وفق الفاصل المحدد.',
          icon: <Sparkles className="w-5 h-5 text-accent-text" />,
        };
      case 'fridayKahf':
        return {
          title: 'تذكير سورة الكهف يوم الجمعة',
          subtitle: 'إشعار كل يوم جمعة لقراءة سورة الكهف والإكثار من الصلاة على النبي ﷺ.',
          icon: <BookOpen className="w-5 h-5 text-accent-text" />,
        };
      case 'sleepAdhkar':
        return {
          title: 'أذكار النوم وسورة الملك',
          subtitle: 'تذكير ليلي بأذكار النوم وقراءة سورة الملك المنجية من عذاب القبر.',
          icon: <Moon className="w-5 h-5 text-accent-text" />,
        };
      case 'quietHours':
        return {
          title: 'ساعات الهدوء وكتم التنبيهات',
          subtitle: 'إيقاف الإشعارات غير الحرجة تلقائياً خلال ساعات النوم والراحة.',
          icon: <Moon className="w-5 h-5 text-accent-text" />,
        };
      case 'ongoingPrayerBar':
        return {
          title: 'الإشعار الدائم لشريط الصلاة (Ongoing Bar)',
          subtitle: 'تثبيت شريط مباشر في مركز الإشعارات يعرض الصلاة الحالية والقادمة والعد التنازلي.',
          icon: <Bell className="w-5 h-5 text-accent-text" />,
        };
      case 'readingPortion':
        return {
          title: 'ورد قراءة القرآن الكريم',
          subtitle: 'تذكير يومي ذكي لقراءة وردك من المصحف الشريف.',
          icon: <BookOpen className="w-5 h-5 text-accent-text" />,
        };
      case 'listeningPortion':
        return {
          title: 'ورد استماع القرآن الكريم',
          subtitle: 'تذكير يومي للاستماع لآيات بينات بصوت القارئ المفضل لديك.',
          icon: <Headphones className="w-5 h-5 text-accent-text" />,
        };
      default:
        return {
          title: 'تعديل التنبيه',
          subtitle: 'إعدادات وخيارات التنبيه',
          icon: <Bell className="w-5 h-5 text-accent-text" />,
        };
    }
  };

  const { title, subtitle, icon } = getTitleAndDesc();

  const formatPreviewTime = (sec: number) => {
    if (!Number.isFinite(sec) || sec <= 0) return '0:00';
    const s = Math.floor(sec);
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${m}:${r.toString().padStart(2, '0')}`;
  };

  const handleToggleTestSound = () => {
    if (testPlaying) {
      stopTestPlayback();
      return;
    }
    if (selectedSoundType === 'silent' || selectedNotifyMode === 'silent' || selectedNotifyMode === 'vibrate') {
      return;
    }
    setTestPlaying(true);
    setTestProgress({ current: 0, duration: 0 });
    playSpiritualSound(
      selectedSoundType,
      title,
      audioVolume,
      testAudioRef,
      selectedNotifyMode,
      {
        onTimeUpdate: (current, duration) => {
          setTestProgress({ current, duration });
        },
        onEnded: () => {
          setTestPlaying(false);
          setTestProgress({ current: 0, duration: 0 });
        },
        onError: () => {
          setTestPlaying(false);
          setTestProgress({ current: 0, duration: 0 });
        },
      }
    );
  };

  const handleTestNotificationNow = async () => {
    setTestNotifStatus(null);
    if (alarmKey === 'ongoingPrayerBar') {
      const ok = await triggerSmartNotificationTest('ongoing_prayer', {
        ...smartSettings,
        ongoingPrayerBar: {
          ...smartSettings.ongoingPrayerBar,
          showSeconds,
          showHijriDate,
          showLocation,
        },
      });
      setTestNotifStatus(ok ? 'تم تحديث شريط الصلاة التجريبي بنجاح.' : 'تعذر إرسال التنبيه — تأكد من منح إذن الإشعارات.');
      return;
    }

    const previewBody =
      alarmKey === 'adhkarPeriodic'
        ? (periodicDhikrMode === 'custom'
            ? periodicCustomText
            : PERIODIC_DHIKR_PRESETS.find((p) => p.mode === periodicDhikrMode)?.phrase || subtitle)
        : subtitle;

    const ok = await sendPushNotification(title, {
      body: previewBody,
      soundType: selectedSoundType,
    });
    if (selectedSoundType !== 'silent' && selectedNotifyMode !== 'silent' && selectedNotifyMode !== 'vibrate') {
      setTestPlaying(true);
      setTestProgress({ current: 0, duration: 0 });
      playSpiritualSound(selectedSoundType, title, audioVolume, testAudioRef, selectedNotifyMode, {
        onTimeUpdate: (current, duration) => setTestProgress({ current, duration }),
        onEnded: () => {
          setTestPlaying(false);
          setTestProgress({ current: 0, duration: 0 });
        },
        onError: () => {
          setTestPlaying(false);
          setTestProgress({ current: 0, duration: 0 });
        },
      });
    }
    setTestNotifStatus(
      ok
        ? 'تم إرسال إشعار تجريبي إلى مركز الإشعارات.'
        : 'تم تشغيل الصوت التجريبي (أو الإشعار مكتوم بسبب ساعات الهدوء / عدم توفر إذن النظام).'
    );
  };

  const currentEditedTime =
    alarmKey === 'adhkarMorning'
      ? morningTime
      : alarmKey === 'adhkarEvening'
        ? eveningTime
        : alarmKey === 'fridayKahf'
          ? fridayKahfTime
          : alarmKey === 'sleepAdhkar'
            ? sleepTime
            : alarmKey === 'readingPortion'
              ? readingTime
              : alarmKey === 'listeningPortion'
                ? listeningTime
                : null;

  const isSelectedTimeQuiet = Boolean(
    currentEditedTime && isTimeStringInQuietHours(currentEditedTime, pushSettings)
  );

  const periodicSlotsPreview =
    alarmKey === 'adhkarPeriodic'
      ? buildPeriodicDhikrTimeSlots(periodicIntervalHours, periodicScheduleStyle)
      : [];

  const modalContent = (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
      <div
        className="w-full max-w-lg bg-surface-card rounded-[var(--radius-card)] shadow-2xl border border-line flex flex-col overflow-hidden text-right max-h-[90vh]"
        dir="rtl"
      >
        {/* Header */}
        <div className="shrink-0 p-4 sm:p-5 border-b border-line bg-surface-raised flex items-center justify-between">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-[var(--radius-row)] bg-accent/10 border border-accent/25 flex items-center justify-center shrink-0">
              {icon}
            </div>
            <div className="min-w-0">
              <h2 className="text-base sm:text-lg font-black text-text-primary truncate">
                {title}
              </h2>
              <p className="text-xs text-text-muted truncate">
                {subtitle}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="إغلاق"
            className="min-h-10 min-w-10 p-2 text-text-muted hover:text-text-primary hover:bg-surface-card rounded-[var(--radius-row)] flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Form */}
        <form id="system-alarm-form" onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5">
          {alarmKey === 'adhkarMorning' && (
            <div className="space-y-2">
              <label className="block text-xs font-bold text-text-secondary">
                موعد أذكار الصباح:
              </label>
              <input
                type="time"
                value={morningTime}
                onChange={(e) => setMorningTime(e.target.value)}
                className="w-full min-h-11 px-4 py-2.5 rounded-[var(--radius-row)] border border-line bg-surface-raised text-text-primary font-bold tabular-nums focus:outline-none focus:ring-2 focus:ring-accent/40"
              />
            </div>
          )}

          {alarmKey === 'adhkarEvening' && (
            <div className="space-y-2">
              <label className="block text-xs font-bold text-text-secondary">
                موعد أذكار المساء:
              </label>
              <input
                type="time"
                value={eveningTime}
                onChange={(e) => setEveningTime(e.target.value)}
                className="w-full min-h-11 px-4 py-2.5 rounded-[var(--radius-row)] border border-line bg-surface-raised text-text-primary font-bold tabular-nums focus:outline-none focus:ring-2 focus:ring-accent/40"
              />
            </div>
          )}

          {alarmKey === 'adhkarPeriodic' && (
            <div className="space-y-4">
              {/* Schedule Style: Fixed Interval vs Organic Flow Mode */}
              <div className="space-y-2">
                <label className="block text-xs font-black text-text-primary">
                  أسلوب توزيع التذكيرات:
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setPeriodicScheduleStyle('interval')}
                    className={`min-h-10 py-2 px-3 rounded-[var(--radius-row)] text-xs font-black border transition-colors cursor-pointer ${
                      periodicScheduleStyle === 'interval'
                        ? 'bg-accent text-white border-accent'
                        : 'bg-surface-raised border-line text-text-secondary hover:border-accent/40'
                    }`}
                  >
                    فاصل ثابت بالساعات
                  </button>
                  <button
                    type="button"
                    onClick={() => setPeriodicScheduleStyle('flow')}
                    className={`min-h-10 py-2 px-3 rounded-[var(--radius-row)] text-xs font-black border transition-colors cursor-pointer ${
                      periodicScheduleStyle === 'flow'
                        ? 'bg-accent text-white border-accent'
                        : 'bg-surface-raised border-line text-text-secondary hover:border-accent/40'
                    }`}
                  >
                    انسيابي ذكي (Flow)
                  </button>
                </div>
                {periodicScheduleStyle === 'flow' && (
                  <p className="text-[11px] font-medium text-text-muted leading-relaxed">
                    يوزّع الأذكار بلطف في محطات طبيعية خلال اليوم (الصباح، الضحى، الظهر، العصر، المغرب، والمساء) دون إزعاج كل رأس ساعة.
                  </p>
                )}
              </div>

              {periodicScheduleStyle === 'interval' && (
                <div className="space-y-2">
                  <label className="block text-xs font-bold text-text-secondary">
                    تكرار التذكير كل:
                  </label>
                  <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
                    {[1, 2, 3, 4, 6].map((hours) => (
                      <button
                        key={hours}
                        type="button"
                        onClick={() => setPeriodicIntervalHours(hours)}
                        className={`min-h-10 py-2 px-3 rounded-[var(--radius-row)] text-xs font-black border transition-colors cursor-pointer tabular-nums ${
                          periodicIntervalHours === hours
                            ? 'bg-accent text-white border-accent'
                            : 'bg-surface-raised border-line text-text-secondary hover:border-accent/40'
                        }`}
                      >
                        {hours === 1 ? 'ساعة' : hours === 2 ? 'ساعتين' : `${toArabicNumbers(hours)} ساعات`}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Haptic-First Gentle Alert Toggle */}
              <div className="p-3 bg-surface-raised rounded-[var(--radius-row)] border border-line flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-xs font-black text-text-primary">
                    تنبيه هادئ بالاهتزاز فقط (Haptic-First)
                  </div>
                  <div className="text-[11px] text-text-muted mt-0.5 leading-snug">
                    نبضة خفيفة تذكّرك بالذكر بدون صوت مفاجئ أثناء العمل أو الاجتماعات
                  </div>
                </div>
                <ToggleSwitch
                  checked={periodicHapticFirst}
                  onChange={(next) => {
                    setPeriodicHapticFirst(next);
                    if (next) {
                      setSelectedNotifyMode('vibrate');
                    } else if (selectedNotifyMode === 'vibrate') {
                      setSelectedNotifyMode('both');
                    }
                  }}
                  ariaLabel="تفعيل التنبيه الهادئ بالاهتزاز فقط"
                />
              </div>

              {/* Dhikr Idea / Content Presets */}
              <div className="space-y-2">
                <label className="block text-xs font-black text-text-primary">
                  نوع الذكر / الفكرة:
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {PERIODIC_DHIKR_PRESETS.map((preset) => {
                    const active = periodicDhikrMode === preset.mode;
                    return (
                      <button
                        key={preset.mode}
                        type="button"
                        onClick={() => {
                          setPeriodicDhikrMode(preset.mode);
                          if (preset.mode !== 'custom') {
                            const suggested = DHIKR_PRESET_DEFAULT_SOUND[preset.mode];
                            if (suggested) {
                              setSelectedSoundType(suggested);
                              if (selectedNotifyMode === 'silent') {
                                setSelectedNotifyMode('both');
                              }
                            }
                          }
                        }}
                        className={`p-2.5 rounded-[var(--radius-row)] text-right border transition-colors cursor-pointer ${
                          active
                            ? 'bg-accent/10 border-accent text-accent-text'
                            : 'bg-surface-raised border-line text-text-primary hover:border-accent/40'
                        }`}
                      >
                        <div className="text-xs font-black">{preset.label}</div>
                        {preset.mode !== 'custom' && (
                          <div className="text-[11px] text-text-muted mt-0.5 line-clamp-1">
                            {preset.phrase}
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Custom Dhikr List & Add New Dhikr */}
              <div className="p-3 bg-surface-raised rounded-[var(--radius-row)] border border-line space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-black text-text-primary">
                    أذكارك المضافة ({toArabicNumbers(customDhikrList.length)})
                  </span>
                  <span className="text-[10px] text-text-muted font-bold">
                    تُدرج تلقائياً في التبديل اليومي
                  </span>
                </div>

                {customDhikrList.length > 0 && (
                  <div className="space-y-1.5 max-h-36 overflow-y-auto pr-0.5">
                    {customDhikrList.map((item) => {
                      const isPicked = periodicDhikrMode === 'custom' && selectedCustomDhikrId === item.id;
                      const soundLabel = NON_ATHAN_SOUND_OPTIONS.find((s) => s.type === item.soundType)?.label;
                      return (
                        <div
                          key={item.id}
                          className={`flex items-center justify-between gap-2 p-2 rounded-[var(--radius-row)] border transition-colors ${
                            isPicked
                              ? 'bg-accent/10 border-accent text-accent-text'
                              : 'bg-surface-card border-line text-text-primary'
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => {
                              setPeriodicDhikrMode('custom');
                              setSelectedCustomDhikrId(item.id);
                              setPeriodicCustomText(item.text);
                              if (item.soundType) {
                                setSelectedSoundType(item.soundType);
                              }
                            }}
                            className="flex-1 min-w-0 text-right cursor-pointer"
                          >
                            <div className="text-xs font-bold truncate">{item.text}</div>
                            {soundLabel && (
                              <div className="text-[10px] text-text-muted mt-0.5">الصوت: {soundLabel}</div>
                            )}
                          </button>
                          <button
                            type="button"
                            aria-label={`حذف الذكر ${item.text}`}
                            onClick={() => {
                              const nextList = customDhikrList.filter((d) => d.id !== item.id);
                              setCustomDhikrList(nextList);
                              if (selectedCustomDhikrId === item.id) {
                                setSelectedCustomDhikrId(nextList[0]?.id);
                                if (nextList[0]) {
                                  setPeriodicCustomText(nextList[0].text);
                                }
                              }
                            }}
                            className="min-h-8 min-w-8 p-1.5 rounded-[var(--radius-row)] text-text-muted hover:text-danger hover:bg-danger/10 transition-colors flex items-center justify-center cursor-pointer shrink-0"
                          >
                            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}

                <div className="space-y-2 pt-1 border-t border-line/70">
                  <label className="block text-[11px] font-bold text-text-secondary">
                    إضافة ذكر جديد:
                  </label>
                  <input
                    type="text"
                    value={newCustomDhikrText}
                    onChange={(e) => setNewCustomDhikrText(e.target.value)}
                    placeholder="اكتب الذكر أو الدعاء الذي تود تكراره..."
                    className="w-full min-h-10 px-3 py-2 rounded-[var(--radius-row)] border border-line bg-surface-card text-text-primary text-xs font-bold focus:outline-none focus:ring-2 focus:ring-accent/40"
                  />
                  <div className="flex flex-col sm:flex-row gap-2">
                    <select
                      value={newCustomDhikrSound}
                      onChange={(e) => setNewCustomDhikrSound(e.target.value as AlarmSoundType)}
                      aria-label="صوت الذكر الجديد"
                      className="flex-1 min-h-10 px-2.5 py-1.5 rounded-[var(--radius-row)] border border-line bg-surface-card text-text-primary text-xs font-bold outline-none"
                    >
                      {NON_ATHAN_SOUND_OPTIONS.map((opt) => (
                        <option key={`new_${opt.type}`} value={opt.type}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      disabled={!newCustomDhikrText.trim()}
                      onClick={() => {
                        const clean = newCustomDhikrText.trim();
                        if (!clean) return;
                        const entry: CustomDhikrItem = {
                          id: `dhikr_${Date.now()}`,
                          text: clean,
                          soundType: newCustomDhikrSound,
                        };
                        const updated = [...customDhikrList, entry];
                        setCustomDhikrList(updated);
                        setPeriodicDhikrMode('custom');
                        setSelectedCustomDhikrId(entry.id);
                        setPeriodicCustomText(clean);
                        setSelectedSoundType(newCustomDhikrSound);
                        if (selectedNotifyMode === 'silent' && newCustomDhikrSound !== 'silent') {
                          setSelectedNotifyMode('both');
                        }
                        setNewCustomDhikrText('');
                      }}
                      className="min-h-10 px-4 py-1.5 rounded-[var(--radius-row)] bg-accent hover:bg-accent/90 disabled:opacity-40 text-white text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
                    >
                      <Plus className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>إضافة للقائمة</span>
                    </button>
                  </div>
                </div>
              </div>

              {periodicDhikrMode === 'custom' && customDhikrList.length === 0 && (
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-text-secondary">
                    نص الذكر المخصص السريع:
                  </label>
                  <input
                    type="text"
                    value={periodicCustomText}
                    onChange={(e) => setPeriodicCustomText(e.target.value)}
                    placeholder="اكتب الذكر أو التذكير الذي تفضله..."
                    className="w-full min-h-11 px-3.5 py-2 rounded-[var(--radius-row)] border border-line bg-surface-raised text-text-primary text-xs font-bold focus:outline-none focus:ring-2 focus:ring-accent/40"
                  />
                </div>
              )}

              {/* Active Time Slots Preview */}
              <div className="p-3 bg-surface-raised rounded-[var(--radius-row)] border border-line space-y-2">
                <span className="block text-[11px] font-black text-text-secondary">
                  المواعيد المجدولة يومياً (تستثني ساعات الهدوء تلقائياً):
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {periodicSlotsPreview.map((slot) => {
                    const mutedByQuiet = isTimeStringInQuietHours(slot, pushSettings);
                    return (
                      <span
                        key={slot}
                        className={`px-2 py-1 rounded-md text-[11px] font-bold tabular-nums border ${
                          mutedByQuiet
                            ? 'bg-surface-card border-line text-text-muted line-through opacity-60'
                            : 'bg-accent/10 border-accent/25 text-accent-text'
                        }`}
                      >
                        {toArabicNumbers(slot)}
                      </span>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {alarmKey === 'fridayKahf' && (
            <div className="space-y-3">
              <div className="space-y-2">
                <label className="block text-xs font-bold text-text-secondary">
                  موعد تذكير سورة الكهف كل يوم جمعة:
                </label>
                <input
                  type="time"
                  value={fridayKahfTime}
                  onChange={(e) => setFridayKahfTime(e.target.value)}
                  className="w-full min-h-11 px-4 py-2.5 rounded-[var(--radius-row)] border border-line bg-surface-raised text-text-primary font-bold tabular-nums focus:outline-none focus:ring-2 focus:ring-accent/40"
                />
              </div>
              <div className="flex flex-wrap gap-2">
                {FRIDAY_KAHF_TIME_PRESETS.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setFridayKahfTime(preset)}
                    className={`flex-1 min-h-9 py-1.5 px-2.5 rounded-[var(--radius-row)] text-xs font-black border transition-colors cursor-pointer tabular-nums ${
                      fridayKahfTime === preset
                        ? 'bg-accent text-white border-accent'
                        : 'bg-surface-raised border-line text-text-secondary hover:border-accent/40'
                    }`}
                  >
                    {toArabicNumbers(preset)} ص
                  </button>
                ))}
              </div>
            </div>
          )}

          {alarmKey === 'sleepAdhkar' && (
            <div className="space-y-2">
              <label className="block text-xs font-bold text-text-secondary">
                موعد تذكير أذكار النوم:
              </label>
              <input
                type="time"
                value={sleepTime}
                onChange={(e) => setSleepTime(e.target.value)}
                className="w-full min-h-11 px-4 py-2.5 rounded-[var(--radius-row)] border border-line bg-surface-raised text-text-primary font-bold tabular-nums focus:outline-none focus:ring-2 focus:ring-accent/40"
              />
            </div>
          )}

          {alarmKey === 'quietHours' && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-text-secondary">
                    بداية الهدوء:
                  </label>
                  <input
                    type="time"
                    value={quietStart}
                    onChange={(e) => setQuietStart(e.target.value)}
                    className="w-full min-h-11 px-3 py-2 rounded-[var(--radius-row)] border border-line bg-surface-raised text-text-primary font-bold tabular-nums focus:outline-none focus:ring-2 focus:ring-accent/40"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-text-secondary">
                    نهاية الهدوء:
                  </label>
                  <input
                    type="time"
                    value={quietEnd}
                    onChange={(e) => setQuietEnd(e.target.value)}
                    className="w-full min-h-11 px-3 py-2 rounded-[var(--radius-row)] border border-line bg-surface-raised text-text-primary font-bold tabular-nums focus:outline-none focus:ring-2 focus:ring-accent/40"
                  />
                </div>
              </div>

              <div className="p-3.5 bg-surface-raised rounded-[var(--radius-row)] border border-line flex items-center justify-between gap-3 text-xs font-bold text-text-primary">
                <div>
                  <div>استثناء أذان الصلوات من الكتم</div>
                  <div className="text-[11px] font-medium text-text-muted mt-0.5">
                    يُبقي أذان الفجر والصلوات يعمل حتى داخل ساعات الهدوء
                  </div>
                </div>
                <ToggleSwitch
                  checked={quietAllowAthan}
                  onChange={setQuietAllowAthan}
                  ariaLabel="استثناء أذان الصلوات من الكتم"
                />
              </div>
            </div>
          )}

          {alarmKey === 'ongoingPrayerBar' && (
            <div className="space-y-3 p-3.5 bg-surface-raised rounded-[var(--radius-row)] border border-line">
              <h4 className="text-xs font-black text-text-primary">
                محتويات شريط الإشعار المستمر:
              </h4>
              <div className="space-y-2.5">
                <label className="flex items-center justify-between text-xs font-bold text-text-secondary cursor-pointer">
                  <span>إظهار العد التنازلي بالثواني الحية</span>
                  <input
                    type="checkbox"
                    checked={showSeconds}
                    onChange={(e) => setShowSeconds(e.target.checked)}
                    className="w-4 h-4 rounded accent-accent"
                  />
                </label>
                <label className="flex items-center justify-between text-xs font-bold text-text-secondary cursor-pointer">
                  <span>إظهار التاريخ الهجري</span>
                  <input
                    type="checkbox"
                    checked={showHijriDate}
                    onChange={(e) => setShowHijriDate(e.target.checked)}
                    className="w-4 h-4 rounded accent-accent"
                  />
                </label>
                <label className="flex items-center justify-between text-xs font-bold text-text-secondary cursor-pointer">
                  <span>إظهار المدينة والموقع الحالي</span>
                  <input
                    type="checkbox"
                    checked={showLocation}
                    onChange={(e) => setShowLocation(e.target.checked)}
                    className="w-4 h-4 rounded accent-accent"
                  />
                </label>
              </div>
            </div>
          )}

          {alarmKey === 'readingPortion' && (
            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-text-secondary">
                  موعد التذكير اليومي:
                </label>
                <input
                  type="time"
                  value={readingTime}
                  onChange={(e) => setReadingTime(e.target.value)}
                  className="w-full min-h-11 px-4 py-2.5 rounded-[var(--radius-row)] border border-line bg-surface-raised text-text-primary font-bold tabular-nums focus:outline-none focus:ring-2 focus:ring-accent/40"
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-text-secondary">
                  الهدف اليومي (عدد الصفحات):
                </label>
                <div className="flex items-center gap-2 flex-wrap">
                  {[1, 2, 4, 10, 20].map((pages) => (
                    <button
                      key={pages}
                      type="button"
                      onClick={() => setReadingPages(pages)}
                      className={`flex-1 min-h-10 py-2 px-2 rounded-[var(--radius-row)] text-xs font-black border transition-colors cursor-pointer tabular-nums whitespace-nowrap ${
                        readingPages === pages
                          ? 'bg-accent text-white border-accent'
                          : 'bg-surface-raised border-line text-text-secondary hover:border-accent/40'
                      }`}
                    >
                      {toArabicNumbers(pages)} {pages === 1 ? 'صفحة' : pages === 2 ? 'صفحتان' : 'صفحات'}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {alarmKey === 'listeningPortion' && (
            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-text-secondary">
                  موعد التذكير اليومي:
                </label>
                <input
                  type="time"
                  value={listeningTime}
                  onChange={(e) => setListeningTime(e.target.value)}
                  className="w-full min-h-11 px-4 py-2.5 rounded-[var(--radius-row)] border border-line bg-surface-raised text-text-primary font-bold tabular-nums focus:outline-none focus:ring-2 focus:ring-accent/40"
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-text-secondary">
                  عدد الآيات لكل ورد:
                </label>
                <div className="flex items-center gap-2">
                  {[3, 5, 7, 10].map((v) => (
                    <button
                      key={v}
                      type="button"
                      onClick={() => setListeningVerses(v)}
                      className={`flex-1 min-h-10 py-2 rounded-[var(--radius-row)] text-xs font-black border transition-colors cursor-pointer tabular-nums ${
                        listeningVerses === v
                          ? 'bg-accent text-white border-accent'
                          : 'bg-surface-raised border-line text-text-secondary hover:border-accent/40'
                      }`}
                    >
                      {toArabicNumbers(v)} آيات
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Quiet Hours Conflict Warning */}
          {isSelectedTimeQuiet && (
            <div className="p-3 rounded-[var(--radius-row)] bg-gold/10 border border-gold/30 flex items-start gap-2.5 text-xs font-bold text-gold-text">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>
                تنبيه: الموعد المختار يقع داخل ساعات الهدوء ({toArabicNumbers(pushSettings.quietStart)} – {toArabicNumbers(pushSettings.quietEnd)})، ولن يرن الإشعار ما لم تعدّل الموعد أو ساعات الهدوء.
              </span>
            </div>
          )}

          {/* Per-alarm Sound & Notify Mode Selector (Matches Custom Alarms) */}
          {hasPerAlarmSoundSelector && (
            <div className="space-y-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black text-text-primary">
                    نغمة التنبيه / الصوت:
                  </span>
                  <button
                    type="button"
                    onClick={handleToggleTestSound}
                    className={`min-h-9 inline-flex items-center gap-1.5 px-3 py-1 rounded-[var(--radius-row)] text-xs font-black transition-colors cursor-pointer ${
                      testPlaying
                        ? 'bg-danger text-white'
                        : 'bg-accent/10 border border-accent/25 text-accent-text hover:bg-accent/15'
                    }`}
                  >
                    {testPlaying ? (
                      <>
                        <Square className="w-3.5 h-3.5 fill-current" />
                        <span>إيقاف التجربة</span>
                      </>
                    ) : (
                      <>
                        <Play className="w-3.5 h-3.5 fill-current" />
                        <span>تجربة الصوت</span>
                      </>
                    )}
                  </button>
                </div>

                {testPlaying && (
                  <div className="p-2.5 rounded-[var(--radius-row)] bg-accent/10 border border-accent/25 space-y-1.5">
                    <div className="flex items-center justify-between gap-2 text-[11px] font-bold text-accent-text tabular-nums">
                      <span>جارٍ تشغيل المقطع كاملاً...</span>
                      <span>
                        {testProgress.duration > 0
                          ? `${formatPreviewTime(testProgress.current)} / ${formatPreviewTime(testProgress.duration)}`
                          : 'استماع كامل'}
                      </span>
                    </div>
                    {testProgress.duration > 0 && (
                      <div className="w-full h-1.5 rounded-full bg-surface-card overflow-hidden">
                        <div
                          className="h-full bg-accent transition-[width] duration-150"
                          style={{ width: `${Math.min(100, (testProgress.current / testProgress.duration) * 100)}%` }}
                        />
                      </div>
                    )}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-52 overflow-y-auto pr-0.5">
                  {NON_ATHAN_SOUND_OPTIONS.map((opt) => {
                    const isSelected = selectedSoundType === opt.type;
                    const IconComp = opt.type === 'silent' ? VolumeX : Volume2;
                    return (
                      <button
                        key={opt.type}
                        type="button"
                        onClick={() => {
                          if (testPlaying && selectedSoundType !== opt.type) {
                            stopTestPlayback();
                          }
                          setSelectedSoundType(opt.type);
                          if (opt.type === 'silent') {
                            setSelectedNotifyMode('silent');
                          } else if (selectedNotifyMode === 'silent') {
                            setSelectedNotifyMode('both');
                          }
                        }}
                        className={`p-2.5 rounded-[var(--radius-row)] text-right border transition-colors flex flex-col justify-center cursor-pointer ${
                          isSelected
                            ? 'bg-accent/10 border-accent text-accent-text font-black'
                            : 'bg-surface-raised border-line text-text-primary hover:border-accent/40'
                        }`}
                      >
                        <div className="text-xs font-black flex items-center gap-1.5">
                          <IconComp className="w-3.5 h-3.5 shrink-0" />
                          <span>{opt.label}</span>
                        </div>
                        <div className="text-[11px] text-text-muted font-normal mt-0.5 pr-5">{opt.desc}</div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-2">
                <span className="block text-xs font-black text-text-primary">
                  وضع التنبيه:
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {NOTIFY_MODE_OPTIONS.map((item) => {
                    const active = selectedNotifyMode === item.mode;
                    return (
                      <button
                        key={item.mode}
                        type="button"
                        onClick={() => setSelectedNotifyMode(item.mode)}
                        className={`min-h-10 py-2 px-2.5 rounded-[var(--radius-row)] text-xs font-black border transition-colors cursor-pointer ${
                          active
                            ? 'bg-accent text-white border-accent'
                            : 'bg-surface-raised border-line text-text-secondary hover:border-accent/40'
                        }`}
                      >
                        {item.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* Global Sound & Vibration Toggles for System-Wide / Prayer / Quiet Hours */}
          {(alarmKey === 'quietHours' || alarmKey === 'prayerAthan') && (
            <div className="space-y-2.5">
              <div className="p-3.5 bg-surface-raised rounded-[var(--radius-row)] border border-line flex items-center justify-between text-xs font-bold text-text-primary">
                <div className="flex items-center gap-2">
                  <Volume2 className="w-4 h-4 text-accent-text shrink-0" />
                  <span>تشغيل النغمة الصوتية للتنبيهات</span>
                </div>
                <ToggleSwitch
                  checked={soundEnabled}
                  onChange={setSoundEnabled}
                  ariaLabel="تشغيل النغمة الصوتية للتنبيهات"
                />
              </div>
              <div className="p-3.5 bg-surface-raised rounded-[var(--radius-row)] border border-line flex items-center justify-between text-xs font-bold text-text-primary">
                <span>تفعيل الاهتزاز مع الإشعارات</span>
                <ToggleSwitch
                  checked={vibrateEnabled}
                  onChange={setVibrateEnabled}
                  ariaLabel="تفعيل الاهتزاز مع الإشعارات"
                />
              </div>
            </div>
          )}

          {/* Instant Test Notification Button */}
          {alarmKey !== 'quietHours' && (
            <div className="space-y-2 pt-1">
              <button
                type="button"
                onClick={handleTestNotificationNow}
                className="w-full min-h-10 py-2 px-3 rounded-[var(--radius-row)] border border-line bg-surface-raised hover:border-accent/40 text-xs font-black text-text-primary transition-colors cursor-pointer flex items-center justify-center gap-1.5"
              >
                <Send className="w-3.5 h-3.5 text-accent-text shrink-0" />
                <span>اختبار التنبيه الآن</span>
              </button>
              {testNotifStatus && (
                <p className="text-[11px] font-bold text-accent-text text-center">
                  {testNotifStatus}
                </p>
              )}
            </div>
          )}
        </form>

        {/* Footer */}
        <div className="shrink-0 p-4 sm:p-5 border-t border-line bg-surface-raised flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={handleClose}
            className="min-h-10 px-4 py-2 rounded-[var(--radius-row)] text-xs font-black text-text-secondary hover:bg-surface-card transition-colors cursor-pointer"
          >
            إلغاء
          </button>
          <button
            type="submit"
            form="system-alarm-form"
            className="min-h-11 inline-flex items-center gap-1.5 px-5 py-2 rounded-[var(--radius-row)] text-xs font-black bg-accent hover:bg-accent/90 text-white transition-colors cursor-pointer whitespace-nowrap"
          >
            <Check className="w-4 h-4" />
            <span>حفظ التعديلات</span>
          </button>
        </div>
      </div>
    </div>
  );

  if (typeof document !== 'undefined') {
    return createPortal(modalContent, document.body);
  }

  return modalContent;
}
