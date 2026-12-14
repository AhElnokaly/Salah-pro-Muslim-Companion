/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { X, Check, Bell, Clock, Moon, BookOpen, Headphones, Sparkles, Volume2 } from 'lucide-react';
import { PushNotificationSettings } from '../../utils/pushNotificationService';
import { SmartNotificationsSettings } from '../../domain/smartNotifications/smartNotificationTypes';
import { toArabicNumbers } from '../../utils/hijri';
import { stopSpiritualSound } from '../../utils/spiritualAudio';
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
  onSavePushSettings: (updated: PushNotificationSettings) => void;
  onSaveSmartSettings: (updated: SmartNotificationsSettings) => void;
}

export default function SystemAlarmEditModal({
  isOpen,
  alarmKey,
  onClose,
  pushSettings,
  smartSettings,
  onSavePushSettings,
  onSaveSmartSettings,
}: SystemAlarmEditModalProps) {
  const [morningTime, setMorningTime] = useState<string>(pushSettings.morningTime || '07:00');
  const [eveningTime, setEveningTime] = useState<string>(pushSettings.eveningTime || '16:30');
  const [periodicIntervalHours, setPeriodicIntervalHours] = useState<number>(pushSettings.periodicIntervalHours || 2);
  const [sleepTime, setSleepTime] = useState<string>(pushSettings.sleepTime || '22:30');
  const [quietStart, setQuietStart] = useState<string>(pushSettings.quietStart || '23:00');
  const [quietEnd, setQuietEnd] = useState<string>(pushSettings.quietEnd || '04:30');
  const [soundEnabled, setSoundEnabled] = useState<boolean>(pushSettings.soundEnabled ?? true);
  const [vibrateEnabled, setVibrateEnabled] = useState<boolean>(pushSettings.vibrateEnabled ?? true);

  const testAudioRef = useRef<HTMLAudioElement | null>(null);

  const handleClose = () => {
    if (testAudioRef.current) {
      stopSpiritualSound(testAudioRef);
    }
    onClose();
  };

  const [showSeconds, setShowSeconds] = useState<boolean>(smartSettings.ongoingPrayerBar.showSeconds ?? true);
  const [showHijriDate, setShowHijriDate] = useState<boolean>(smartSettings.ongoingPrayerBar.showHijriDate ?? true);
  const [showLocation, setShowLocation] = useState<boolean>(smartSettings.ongoingPrayerBar.showLocation ?? true);
  const [readingTime, setReadingTime] = useState<string>(smartSettings.readingPortion.scheduledTime || '17:00');
  const [readingPages, setReadingPages] = useState<number>(smartSettings.readingPortion.dailyPagesGoal || 2);
  const [listeningTime, setListeningTime] = useState<string>(smartSettings.listeningPortion.scheduledTime || '20:00');
  const [listeningVerses, setListeningVerses] = useState<number>(smartSettings.listeningPortion.versesPerPortion || 5);

  useEffect(() => {
    if (isOpen) {
      setMorningTime(pushSettings.morningTime || '07:00');
      setEveningTime(pushSettings.eveningTime || '16:30');
      setPeriodicIntervalHours(pushSettings.periodicIntervalHours || 2);
      setSleepTime(pushSettings.sleepTime || '22:30');
      setQuietStart(pushSettings.quietStart || '23:00');
      setQuietEnd(pushSettings.quietEnd || '04:30');
      setSoundEnabled(pushSettings.soundEnabled ?? true);
      setVibrateEnabled(pushSettings.vibrateEnabled ?? true);

      setShowSeconds(smartSettings.ongoingPrayerBar.showSeconds ?? true);
      setShowHijriDate(smartSettings.ongoingPrayerBar.showHijriDate ?? true);
      setShowLocation(smartSettings.ongoingPrayerBar.showLocation ?? true);
      setReadingTime(smartSettings.readingPortion.scheduledTime || '17:00');
      setReadingPages(smartSettings.readingPortion.dailyPagesGoal || 2);
      setListeningTime(smartSettings.listeningPortion.scheduledTime || '20:00');
      setListeningVerses(smartSettings.listeningPortion.versesPerPortion || 5);
    } else {
      if (testAudioRef.current) {
        stopSpiritualSound(testAudioRef);
      }
    }
  }, [isOpen, pushSettings, smartSettings]);

  if (!isOpen || !alarmKey) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (testAudioRef.current) {
      stopSpiritualSound(testAudioRef);
    }
    if (
      alarmKey === 'ongoingPrayerBar' ||
      alarmKey === 'readingPortion' ||
      alarmKey === 'listeningPortion'
    ) {
      const updated: SmartNotificationsSettings = {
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
      onSaveSmartSettings(updated);
    } else {
      const updated: PushNotificationSettings = {
        ...pushSettings,
        morningTime,
        eveningTime,
        periodicIntervalHours,
        sleepTime,
        quietStart,
        quietEnd,
        soundEnabled,
        vibrateEnabled,
      };
      onSavePushSettings(updated);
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
          subtitle: 'إشعارات لطيفة خفيفة بالصلاة على النبي ﷺ والتسبيح على مدار اليوم.',
          icon: <Sparkles className="w-5 h-5 text-accent-text" />,
        };
      case 'fridayKahf':
        return {
          title: 'تذكير سورة الكهف يوم الجمعة',
          subtitle: 'إشعار صباح كل يوم جمعة لقراءة سورة الكهف والإكثار من الصلاة على النبي ﷺ.',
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
          subtitle: 'إيقاف الإشعارات غير الحرجة خلال ساعات النوم والراحة.',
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

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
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
            <div className="space-y-3">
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

          {alarmKey !== 'ongoingPrayerBar' && (
            <div className="p-3.5 bg-surface-raised rounded-[var(--radius-row)] border border-line flex items-center justify-between text-xs font-bold text-text-primary">
              <div className="flex items-center gap-2">
                <Volume2 className="w-4 h-4 text-accent-text shrink-0" />
                <span>تشغيل النغمة الصوتية للإشعار</span>
              </div>
              <ToggleSwitch
                checked={soundEnabled}
                onChange={setSoundEnabled}
                ariaLabel="تشغيل النغمة الصوتية للإشعار"
              />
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
}
