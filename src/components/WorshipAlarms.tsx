/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import { Bell, RotateCcw, ShieldCheck, X } from 'lucide-react';
import { Capacitor } from '@capacitor/core';
import type { AppSettings, AlarmConfig, SpiritualAlerts } from '../types';
import { DEFAULT_WORSHIP_ALARMS } from '../utils/alarmUtils';
import { safeSetItem } from '../utils/storage';
import { toArabicNumbers } from '../utils/hijri';
import { applyPrayerAthanToggle } from '../domain/notifications/prayerAthanToggle';
import AthanAlarm, {
  requestNotificationPermission as requestNativeNotificationPermission,
  cancelNativeAlarm,
  openAppNotificationSettings,
} from '../services/athanAlarmPlugin';
import {
  showAppNotification,
  getPushSettings,
  savePushSettings,
  getPushPermissionStatus,
  isTimeStringInQuietHours,
  DEFAULT_PUSH_SETTINGS,
  PushNotificationSettings,
} from '../utils/pushNotificationService';
import { SOUND_OPTIONS } from './alarms/alarmModalConstants';
import { PERIODIC_DHIKR_PRESETS } from '../domain/notifications/systemAlarmsBuilder';
import {
  getSmartNotificationsSettings,
  saveSmartNotificationsSettings,
} from '../domain/smartNotifications/smartNotificationService';
import {
  SmartNotificationsSettings,
  DEFAULT_SMART_NOTIFICATIONS_SETTINGS,
} from '../domain/smartNotifications/smartNotificationTypes';
import AlarmCard from './alarms/AlarmCard';
import AlarmEditModal from './alarms/AlarmEditModal';
import { AlarmHeader } from './alarms/AlarmHeader';
import { AlarmPermissionBanner } from './alarms/AlarmPermissionBanner';
import { AlarmEmptyState } from './alarms/AlarmEmptyState';
import { AlarmDeleteConfirmModal, AlarmRestoreConfirmModal } from './alarms/AlarmConfirmModals';
import { AlarmDiagnosticsModal } from './AlarmDiagnosticsModal';
import SystemAlarmCard from './alarms/SystemAlarmCard';
import SystemAlarmEditModal, { SystemAlarmItemKey } from './alarms/SystemAlarmEditModal';
import { isDiagAlarmId } from '../diagnostics/tests/diagTypes';

/**
 * Pure filter for user-visible custom alarms.
 * Hides internal diagnostic synthetic alarms (prefixed with 'diag_') at render-time only.
 */
export function filterUserVisibleAlarms(alarms: AlarmConfig[]): AlarmConfig[] {
  if (!Array.isArray(alarms)) return [];
  return alarms.filter(a => !isDiagAlarmId(a?.id));
}

interface WorshipAlarmsProps {
  settings: AppSettings;
  setSettings: React.Dispatch<React.SetStateAction<AppSettings>>;
  customAlarms: AlarmConfig[];
  setCustomAlarms: React.Dispatch<React.SetStateAction<AlarmConfig[]>>;
  alerts: SpiritualAlerts;
  setAlerts: React.Dispatch<React.SetStateAction<SpiritualAlerts>>;
  audioVolume: number;
  setAudioVolume: (vol: number) => void;
}

export default function WorshipAlarms({
  settings,
  setSettings,
  customAlarms,
  setCustomAlarms,
  alerts: _alerts,
  setAlerts: _setAlerts,
  audioVolume,
  setAudioVolume,
}: WorshipAlarmsProps) {
  const isNative = Capacitor.isNativePlatform();
  const [notificationPermission, setNotificationPermission] = useState<NotificationPermission>('default');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedAlarm, setSelectedAlarm] = useState<AlarmConfig | null>(null);
  const [showVolumeSlider, setShowVolumeSlider] = useState(false);
  const [infoMessage, setInfoMessage] = useState<string | null>(null);
  const visibleAlarms = useMemo(() => filterUserVisibleAlarms(customAlarms), [customAlarms]);

  // System Push & Smart Notifications State
  const [pushSettings, setPushSettings] = useState<PushNotificationSettings>(() => getPushSettings());
  const [smartSettings, setSmartSettings] = useState<SmartNotificationsSettings>(() => getSmartNotificationsSettings());
  const [selectedSystemKey, setSelectedSystemKey] = useState<SystemAlarmItemKey | null>(null);
  const [isSystemModalOpen, setIsSystemModalOpen] = useState(false);

  // Dedicated custom confirmation dialogs (avoids window.confirm browser blockers)
  const [alarmToDelete, setAlarmToDelete] = useState<AlarmConfig | null>(null);
  const [showRestoreConfirm, setShowRestoreConfirm] = useState(false);
  const [showDiagnostics, setShowDiagnostics] = useState(false);
  const [activeAlarmTab, setActiveAlarmTab] = useState<'custom' | 'system'>('custom');

  // Sync notification permission state across Web & Native Android
  useEffect(() => {
    let active = true;
    const syncPermission = async () => {
      try {
        const status = await getPushPermissionStatus();
        if (active) setNotificationPermission(status);
      } catch {
        if (active && !isNative && 'Notification' in window) {
          setNotificationPermission(Notification.permission);
        }
      }
    };
    syncPermission();

    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        syncPermission();
      }
    };
    window.addEventListener('focus', syncPermission);
    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      active = false;
      window.removeEventListener('focus', syncPermission);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [isNative]);

  // Keep system push & smart settings updated when changed elsewhere in the app
  useEffect(() => {
    const handlePushChanged = (e: Event) => {
      const detail = (e as CustomEvent<PushNotificationSettings & { changedKey?: string }>).detail;
      if (detail && typeof detail === 'object') {
        const { changedKey, ...rest } = detail;
        void changedKey;
        setPushSettings(prev => ({ ...prev, ...rest }));
      } else {
        setPushSettings(getPushSettings());
      }
    };
    const handleSmartChanged = (e: Event) => {
      const detail = (e as CustomEvent<SmartNotificationsSettings>).detail;
      if (detail) setSmartSettings(detail);
      else setSmartSettings(getSmartNotificationsSettings());
    };
    window.addEventListener('push-settings-changed', handlePushChanged);
    window.addEventListener('smart-notifications-settings-changed', handleSmartChanged);
    return () => {
      window.removeEventListener('push-settings-changed', handlePushChanged);
      window.removeEventListener('smart-notifications-settings-changed', handleSmartChanged);
    };
  }, []);

  const handleRequestPermission = async () => {
    if (isNative) {
      try {
        const granted = await requestNativeNotificationPermission();
        const actualStatus = await getPushPermissionStatus();
        const finalGranted = granted || actualStatus === 'granted';
        setNotificationPermission(finalGranted ? 'granted' : 'denied');
        if (!finalGranted) {
          setInfoMessage('يرجى السماح بالإشعارات لتطبيق هِمَّتِي من إعدادات الهاتف ليتم تفعيل التنبيهات في الخلفية.');
          await openAppNotificationSettings().catch(() => {});
        }
      } catch (e) {
        console.warn('Native notification request error:', e);
      }
      return;
    }

    if (!('Notification' in window)) {
      setInfoMessage('الإشعارات المباشرة غير مدعومة في متصفحك الحالي، سيتم الاعتماد على الصوت والتنبيه المرئي داخل التطبيق.');
      return;
    }

    try {
      const result = await Notification.requestPermission();
      setNotificationPermission(result);
      if (result === 'granted') {
        showAppNotification('تطبيق هِمَّتِي', {
          body: 'تم تفعيل التنبيهات بنجاح. ستصلك التذكيرات في مواقيتها المحددة بإذن الله.',
          icon: '/icon-192.png',
          dir: 'rtl',
        }).catch(() => {});
      }
    } catch (err) {
      console.error('Permission request failed:', err);
    }
  };

  // Two-way synchronization helper for custom alarms & push settings
  const handleToggleAlarm = (id: string, enabled: boolean) => {
    setCustomAlarms(prev => {
      const next = prev.map(a => a.id === id ? { ...a, enabled } : a);
      safeSetItem('salah_custom_alarms', JSON.stringify(next));
      window.dispatchEvent(new CustomEvent('custom-alarms-changed', { detail: next }));
      return next;
    });

    if (id === 'alarm_before_salah') {
      const updated = { ...pushSettings, prayerPreAlert: enabled };
      setPushSettings(updated);
      savePushSettings(updated);
      if (!enabled && isNative) {
        cancelNativeAlarm({ alarmId: 'prealert' }).catch(() => {});
      }
    } else if (id === 'alarm_after_salah') {
      const updated = { ...pushSettings, prayerPostAlert: enabled };
      setPushSettings(updated);
      savePushSettings(updated);
      if (!enabled && isNative) {
        cancelNativeAlarm({ alarmId: 'postalert' }).catch(() => {});
      }
    } else if (id === 'alarm_morning_adhkar') {
      const updated = { ...pushSettings, adhkarMorning: enabled };
      setPushSettings(updated);
      savePushSettings(updated);
    } else if (id === 'alarm_evening_adhkar') {
      const updated = { ...pushSettings, adhkarEvening: enabled };
      setPushSettings(updated);
      savePushSettings(updated);
    }
  };

  const handleOpenAddModal = () => {
    setSelectedAlarm(null);
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (alarm: AlarmConfig) => {
    setSelectedAlarm(alarm);
    setIsModalOpen(true);
  };

  const handleSaveAlarm = (savedAlarm: AlarmConfig) => {
    setCustomAlarms(prev => {
      const exists = prev.some(a => a.id === savedAlarm.id);
      const next = exists
        ? prev.map(a => a.id === savedAlarm.id ? savedAlarm : a)
        : [...prev, savedAlarm];
      safeSetItem('salah_custom_alarms', JSON.stringify(next));
      window.dispatchEvent(new CustomEvent('custom-alarms-changed', { detail: next }));
      return next;
    });

    if (savedAlarm.id === 'alarm_morning_adhkar') {
      const updated = {
        ...pushSettings,
        adhkarMorning: savedAlarm.enabled,
        morningTime: savedAlarm.time || pushSettings.morningTime,
      };
      setPushSettings(updated);
      savePushSettings(updated);
    } else if (savedAlarm.id === 'alarm_evening_adhkar') {
      const updated = {
        ...pushSettings,
        adhkarEvening: savedAlarm.enabled,
        eveningTime: savedAlarm.time || pushSettings.eveningTime,
      };
      setPushSettings(updated);
      savePushSettings(updated);
    }
  };

  const handleToggleSystemAlarm = (key: SystemAlarmItemKey, enabled: boolean) => {
    if (key === 'ongoingPrayerBar') {
      const updated: SmartNotificationsSettings = {
        ...smartSettings,
        ongoingPrayerBar: { ...smartSettings.ongoingPrayerBar, enabled },
      };
      setSmartSettings(updated);
      saveSmartNotificationsSettings(updated);
      if (!enabled && isNative && AthanAlarm.updateOngoingPrayerNotification) {
        AthanAlarm.updateOngoingPrayerNotification({ enabled: false }).catch(() => {});
      }
      return;
    }

    if (key === 'readingPortion') {
      const updated: SmartNotificationsSettings = {
        ...smartSettings,
        readingPortion: { ...smartSettings.readingPortion, enabled },
      };
      setSmartSettings(updated);
      saveSmartNotificationsSettings(updated);
      return;
    }

    if (key === 'listeningPortion') {
      const updated: SmartNotificationsSettings = {
        ...smartSettings,
        listeningPortion: { ...smartSettings.listeningPortion, enabled },
      };
      setSmartSettings(updated);
      saveSmartNotificationsSettings(updated);
      return;
    }

    const updated: PushNotificationSettings = { ...pushSettings, [key]: enabled };
    setPushSettings(updated);
    savePushSettings(updated);

    if (!enabled && isNative) {
      if (key !== 'prayerAthan') {
        cancelNativeAlarm({ alarmId: key }).catch(() => {});
      }
    }

    if (key === 'prayerAthan') {
      applyPrayerAthanToggle('prayerAthan', enabled, {
        saveAppSettings: setSettings,
      }).catch(err => {
        console.warn('[WorshipAlarms] applyPrayerAthanToggle failed:', err);
      });
    }

    if (key === 'adhkarMorning') {
      setCustomAlarms(prev => {
        if (!prev.some(a => a.id === 'alarm_morning_adhkar')) return prev;
        const next = prev.map(a => a.id === 'alarm_morning_adhkar' ? { ...a, enabled } : a);
        safeSetItem('salah_custom_alarms', JSON.stringify(next));
        window.dispatchEvent(new CustomEvent('custom-alarms-changed', { detail: next }));
        return next;
      });
    } else if (key === 'adhkarEvening') {
      setCustomAlarms(prev => {
        if (!prev.some(a => a.id === 'alarm_evening_adhkar')) return prev;
        const next = prev.map(a => a.id === 'alarm_evening_adhkar' ? { ...a, enabled } : a);
        safeSetItem('salah_custom_alarms', JSON.stringify(next));
        window.dispatchEvent(new CustomEvent('custom-alarms-changed', { detail: next }));
        return next;
      });
    }
  };

  const handleOpenSystemEditModal = (key: SystemAlarmItemKey) => {
    setSelectedSystemKey(key);
    setIsSystemModalOpen(true);
  };

  const promptDeleteAlarm = (id: string) => {
    const target = customAlarms.find(a => a.id === id);
    if (target) {
      setAlarmToDelete(target);
    }
  };

  const confirmDeleteAlarm = () => {
    if (alarmToDelete) {
      setCustomAlarms(prev => {
        const next = prev.filter(a => a.id !== alarmToDelete.id);
        safeSetItem('salah_custom_alarms', JSON.stringify(next));
        window.dispatchEvent(new CustomEvent('custom-alarms-changed', { detail: next }));
        return next;
      });
      setAlarmToDelete(null);
    }
  };

  const handleRestoreDefaults = () => {
    setCustomAlarms(DEFAULT_WORSHIP_ALARMS);
    safeSetItem('salah_custom_alarms', JSON.stringify(DEFAULT_WORSHIP_ALARMS));
    window.dispatchEvent(new CustomEvent('custom-alarms-changed', { detail: DEFAULT_WORSHIP_ALARMS }));
    setShowRestoreConfirm(false);
  };

  const enabledCount = customAlarms.filter(a => a.enabled).length;
  const hasMorningAdhkarCustom = customAlarms.some(a => a.id === 'alarm_morning_adhkar');
  const hasEveningAdhkarCustom = customAlarms.some(a => a.id === 'alarm_evening_adhkar');

  const getSoundLabel = (soundType?: string) => {
    const opt = SOUND_OPTIONS.find(s => s.type === (soundType || 'reminder'));
    return opt ? opt.label : 'نغمة التذكير الافتراضية';
  };

  const getPeriodicDhikrLabel = () => {
    const mode = pushSettings.periodicDhikrMode || 'rotate';
    if (mode === 'custom') {
      const selected = (pushSettings.customDhikrList || []).find(
        item => item.id === pushSettings.selectedCustomDhikrId
      );
      if (selected?.text?.trim()) return selected.text.trim();
      if (pushSettings.periodicCustomText?.trim()) return pushSettings.periodicCustomText.trim();
    }
    const found = PERIODIC_DHIKR_PRESETS.find(p => p.mode === mode);
    return found ? found.label : 'أذكار متنوعة تلقائياً';
  };

  const getQuietSuffix = (hhmm: string) =>
    isTimeStringInQuietHours(hhmm, pushSettings) ? ' • مكتوم أثناء ساعات الهدوء' : '';

  return (
    <div className="pb-16 max-w-4xl mx-auto space-y-4 text-right" dir="rtl">
      {/* Header Bar */}
      <AlarmHeader
        enabledCount={enabledCount}
        totalCount={customAlarms.length}
        audioVolume={audioVolume}
        setAudioVolume={setAudioVolume}
        showVolumeSlider={showVolumeSlider}
        setShowVolumeSlider={setShowVolumeSlider}
        onOpenAddModal={handleOpenAddModal}
        onOpenDiagnostics={() => setShowDiagnostics(true)}
      />

      {/* Info notification if permission not granted */}
      <AlarmPermissionBanner
        permission={notificationPermission}
        onRequestPermission={handleRequestPermission}
      />

      {/* Info Message Toast */}
      {infoMessage && (
        <div className="p-3.5 bg-surface-card border border-line text-text-secondary text-xs font-bold rounded-[var(--radius-row)] flex justify-between items-center gap-3">
          <span>{infoMessage}</span>
          <button
            type="button"
            onClick={() => setInfoMessage(null)}
            aria-label="إغلاق الرسالة"
            className="p-1 rounded-lg text-text-muted hover:text-text-primary cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Segmented Switcher: Custom Alarms vs System Notifications */}
      <div
        role="tablist"
        aria-label="تصنيف المنبهات"
        className="flex items-center gap-1 p-1 bg-surface-raised border border-line rounded-[var(--radius-row)]"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeAlarmTab === 'custom'}
          onClick={() => setActiveAlarmTab('custom')}
          className={`flex-1 min-h-10 py-2 px-3 rounded-lg text-xs font-black transition-all cursor-pointer flex items-center justify-center gap-1.5 border ${
            activeAlarmTab === 'custom'
              ? 'bg-surface-card text-accent-text border-line shadow-xs'
              : 'border-transparent text-text-muted hover:text-text-primary'
          }`}
        >
          <Bell className="w-3.5 h-3.5 shrink-0" />
          <span>منبهاتي المخصصة</span>
          <span className="px-1.5 py-0.5 rounded-md bg-accent/15 text-accent-text text-[10px] font-black tabular-nums">
            {toArabicNumbers(visibleAlarms.length)}
          </span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeAlarmTab === 'system'}
          onClick={() => setActiveAlarmTab('system')}
          className={`flex-1 min-h-10 py-2 px-3 rounded-lg text-xs font-black transition-all cursor-pointer flex items-center justify-center gap-1.5 border ${
            activeAlarmTab === 'system'
              ? 'bg-surface-card text-accent-text border-line shadow-xs'
              : 'border-transparent text-text-muted hover:text-text-primary'
          }`}
        >
          <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
          <span>تنبيهات النظام</span>
        </button>
      </div>

      <div key={activeAlarmTab} className="hemmaty-page-enter-up">
        {activeAlarmTab === 'custom' ? (
          <div className="space-y-3">
            {/* SECTION 1: Custom Alarms List or Empty State */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between px-1">
                <h3 className="text-sm font-black text-text-primary">
                  المنبهات المخصصة والعبادات
                </h3>
                <span className="text-[11px] font-bold text-text-muted tabular-nums">
                  {toArabicNumbers(visibleAlarms.length)} منبه
                </span>
              </div>

              {visibleAlarms.length > 0 ? (
                visibleAlarms.map(alarm => (
                  <AlarmCard
                    key={alarm.id}
                    alarm={alarm}
                    onToggle={handleToggleAlarm}
                    onEdit={handleOpenEditModal}
                    onDelete={promptDeleteAlarm}
                  />
                ))
              ) : (
                <AlarmEmptyState
                  onOpenAddModal={handleOpenAddModal}
                  onRestoreDefaults={() => setShowRestoreConfirm(true)}
                />
              )}
            </div>

            {/* Footer / Reset Defaults Helper for Custom Alarms */}
            {visibleAlarms.length > 0 && (
              <div className="flex items-center justify-between pt-1 px-1 text-xs font-bold text-text-muted flex-wrap gap-2">
                <span>انقر على أي منبه لتعديل موعده، نغمته، أو الصلوات المرتبطة به.</span>
                <button
                  type="button"
                  onClick={() => setShowRestoreConfirm(true)}
                  className="inline-flex items-center gap-1 hover:text-accent-text transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>استعادة التنبيهات الافتراضية</span>
                </button>
              </div>
            )}
          </div>
        ) : (
          /* SECTION 2: System Notifications & Alarms */
          <div className="space-y-2.5">
            <div className="px-1">
              <h3 className="text-sm sm:text-base font-black text-text-primary flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-accent-text shrink-0" />
                <span>تنبيهات النظام والإشعارات الذكية</span>
              </h3>
              <p className="text-[11px] font-medium text-text-muted">
                تنبيهات الخلفية المدمجة وتتزامن تلقائياً مع صفحة الإشعارات في الإعدادات
              </p>
            </div>

            <div className="space-y-2.5">
              <SystemAlarmCard
                alarmKey="prayerAthan"
                title="أذان الصلوات الخمس"
                timingDesc="عند دخول وقت الصلاة تماماً"
                enabled={pushSettings.prayerAthan}
                isDefault={pushSettings.prayerAthan === DEFAULT_PUSH_SETTINGS.prayerAthan}
                onToggle={handleToggleSystemAlarm}
                onEdit={handleOpenSystemEditModal}
              />

              {!hasMorningAdhkarCustom && (
                <SystemAlarmCard
                  alarmKey="adhkarMorning"
                  title="أذكار الصباح"
                  timingDesc={`يومياً الساعة ${toArabicNumbers(pushSettings.morningTime || '07:00')} • ${getSoundLabel(pushSettings.morningSoundType)}${getQuietSuffix(pushSettings.morningTime || '07:00')}`}
                  enabled={pushSettings.adhkarMorning}
                  isDefault={
                    pushSettings.adhkarMorning === DEFAULT_PUSH_SETTINGS.adhkarMorning &&
                    pushSettings.morningTime === DEFAULT_PUSH_SETTINGS.morningTime &&
                    (pushSettings.morningSoundType || 'reminder') === DEFAULT_PUSH_SETTINGS.morningSoundType
                  }
                  onToggle={handleToggleSystemAlarm}
                  onEdit={handleOpenSystemEditModal}
                />
              )}

              {!hasEveningAdhkarCustom && (
                <SystemAlarmCard
                  alarmKey="adhkarEvening"
                  title="أذكار المساء"
                  timingDesc={`يومياً الساعة ${toArabicNumbers(pushSettings.eveningTime || '16:30')} • ${getSoundLabel(pushSettings.eveningSoundType)}${getQuietSuffix(pushSettings.eveningTime || '16:30')}`}
                  enabled={pushSettings.adhkarEvening}
                  isDefault={
                    pushSettings.adhkarEvening === DEFAULT_PUSH_SETTINGS.adhkarEvening &&
                    pushSettings.eveningTime === DEFAULT_PUSH_SETTINGS.eveningTime &&
                    (pushSettings.eveningSoundType || 'reminder') === DEFAULT_PUSH_SETTINGS.eveningSoundType
                  }
                  onToggle={handleToggleSystemAlarm}
                  onEdit={handleOpenSystemEditModal}
                />
              )}

              <SystemAlarmCard
                alarmKey="adhkarPeriodic"
                title="تذكير دوري بالأذكار والتسبيح"
                timingDesc={`كل ${toArabicNumbers(pushSettings.periodicIntervalHours || 2)} ساعات • ${getPeriodicDhikrLabel()} • ${getSoundLabel(pushSettings.periodicSoundType || 'baqiyat')}`}
                enabled={pushSettings.adhkarPeriodic}
                isDefault={
                  pushSettings.adhkarPeriodic === DEFAULT_PUSH_SETTINGS.adhkarPeriodic &&
                  pushSettings.periodicIntervalHours === DEFAULT_PUSH_SETTINGS.periodicIntervalHours &&
                  (pushSettings.periodicDhikrMode || 'rotate') === DEFAULT_PUSH_SETTINGS.periodicDhikrMode &&
                  (pushSettings.periodicSoundType || 'baqiyat') === DEFAULT_PUSH_SETTINGS.periodicSoundType
                }
                onToggle={handleToggleSystemAlarm}
                onEdit={handleOpenSystemEditModal}
              />

              <SystemAlarmCard
                alarmKey="fridayKahf"
                title="سورة الكهف والصلاة على النبي ﷺ (الجمعة)"
                timingDesc={`كل جمعة الساعة ${toArabicNumbers(pushSettings.fridayKahfTime || '09:00')} • ${getSoundLabel(pushSettings.fridayKahfSoundType || 'salawat')}${getQuietSuffix(pushSettings.fridayKahfTime || '09:00')}`}
                enabled={pushSettings.fridayKahf}
                isDefault={
                  pushSettings.fridayKahf === DEFAULT_PUSH_SETTINGS.fridayKahf &&
                  (pushSettings.fridayKahfTime || '09:00') === DEFAULT_PUSH_SETTINGS.fridayKahfTime &&
                  (pushSettings.fridayKahfSoundType || 'salawat') === DEFAULT_PUSH_SETTINGS.fridayKahfSoundType
                }
                onToggle={handleToggleSystemAlarm}
                onEdit={handleOpenSystemEditModal}
              />

              <SystemAlarmCard
                alarmKey="sleepAdhkar"
                title="أذكار النوم وسورة الملك"
                timingDesc={`يومياً الساعة ${toArabicNumbers(pushSettings.sleepTime || '22:30')} • ${getSoundLabel(pushSettings.sleepSoundType || 'ayat_kursi')}${getQuietSuffix(pushSettings.sleepTime || '22:30')}`}
                enabled={pushSettings.sleepAdhkar}
                isDefault={
                  pushSettings.sleepAdhkar === DEFAULT_PUSH_SETTINGS.sleepAdhkar &&
                  pushSettings.sleepTime === DEFAULT_PUSH_SETTINGS.sleepTime &&
                  (pushSettings.sleepSoundType || 'ayat_kursi') === DEFAULT_PUSH_SETTINGS.sleepSoundType
                }
                onToggle={handleToggleSystemAlarm}
                onEdit={handleOpenSystemEditModal}
              />

              <SystemAlarmCard
                alarmKey="quietHours"
                title="ساعات الهدوء وكتم الإشعارات"
                timingDesc={`من ${toArabicNumbers(pushSettings.quietStart || '23:00')} إلى ${toArabicNumbers(pushSettings.quietEnd || '04:30')}${pushSettings.quietAllowAthan === false ? ' • يشمل الأذان' : ' • الأذان مستثنى'}`}
                enabled={pushSettings.quietHours}
                isDefault={
                  pushSettings.quietHours === DEFAULT_PUSH_SETTINGS.quietHours &&
                  pushSettings.quietStart === DEFAULT_PUSH_SETTINGS.quietStart &&
                  pushSettings.quietEnd === DEFAULT_PUSH_SETTINGS.quietEnd &&
                  pushSettings.quietAllowAthan !== false
                }
                onToggle={handleToggleSystemAlarm}
                onEdit={handleOpenSystemEditModal}
              />

              <SystemAlarmCard
                alarmKey="ongoingPrayerBar"
                title="الإشعار الدائم لشريط الصلاة (Ongoing Bar)"
                timingDesc="عد تنازلي مستمر ومثبت في شريط الإشعارات"
                enabled={smartSettings.ongoingPrayerBar.enabled}
                isDefault={
                  smartSettings.ongoingPrayerBar.enabled === DEFAULT_SMART_NOTIFICATIONS_SETTINGS.ongoingPrayerBar.enabled
                }
                onToggle={handleToggleSystemAlarm}
                onEdit={handleOpenSystemEditModal}
              />

              <SystemAlarmCard
                alarmKey="readingPortion"
                title="ورد قراءة القرآن الكريم"
                timingDesc={`يومياً الساعة ${toArabicNumbers(smartSettings.readingPortion.scheduledTime || '17:00')} (هدف ${toArabicNumbers(smartSettings.readingPortion.dailyPagesGoal || 2)} صفحات) • ${getSoundLabel(pushSettings.readingSoundType)}${getQuietSuffix(smartSettings.readingPortion.scheduledTime || '17:00')}`}
                enabled={smartSettings.readingPortion.enabled}
                isDefault={
                  smartSettings.readingPortion.enabled === DEFAULT_SMART_NOTIFICATIONS_SETTINGS.readingPortion.enabled &&
                  smartSettings.readingPortion.scheduledTime === DEFAULT_SMART_NOTIFICATIONS_SETTINGS.readingPortion.scheduledTime
                }
                onToggle={handleToggleSystemAlarm}
                onEdit={handleOpenSystemEditModal}
              />

              <SystemAlarmCard
                alarmKey="listeningPortion"
                title="ورد استماع القرآن الكريم"
                timingDesc={`يومياً الساعة ${toArabicNumbers(smartSettings.listeningPortion.scheduledTime || '20:00')} (${toArabicNumbers(smartSettings.listeningPortion.versesPerPortion || 5)} آيات) • ${getSoundLabel(pushSettings.listeningSoundType)}${getQuietSuffix(smartSettings.listeningPortion.scheduledTime || '20:00')}`}
                enabled={smartSettings.listeningPortion.enabled}
                isDefault={
                  smartSettings.listeningPortion.enabled === DEFAULT_SMART_NOTIFICATIONS_SETTINGS.listeningPortion.enabled &&
                  smartSettings.listeningPortion.scheduledTime === DEFAULT_SMART_NOTIFICATIONS_SETTINGS.listeningPortion.scheduledTime
                }
                onToggle={handleToggleSystemAlarm}
                onEdit={handleOpenSystemEditModal}
              />
            </div>
          </div>
        )}
      </div>

      {/* Edit / Add Modal for Custom Alarms */}
      <AlarmEditModal
        isOpen={isModalOpen}
        alarm={selectedAlarm}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSaveAlarm}
        onDelete={promptDeleteAlarm}
        audioVolume={audioVolume}
      />

      {/* Edit Modal for System Alarms */}
      <SystemAlarmEditModal
        isOpen={isSystemModalOpen}
        alarmKey={selectedSystemKey}
        onClose={() => {
          setIsSystemModalOpen(false);
          setSelectedSystemKey(null);
        }}
        pushSettings={pushSettings}
        smartSettings={smartSettings}
        audioVolume={audioVolume}
        onSavePushSettings={(updated) => {
          setPushSettings(updated);
          savePushSettings(updated);
        }}
        onSaveSmartSettings={(updated) => {
          setSmartSettings(updated);
          saveSmartNotificationsSettings(updated);
        }}
      />

      {/* Custom Delete Confirmation Modal */}
      <AlarmDeleteConfirmModal
        alarmToDelete={alarmToDelete}
        onClose={() => setAlarmToDelete(null)}
        onConfirm={confirmDeleteAlarm}
      />

      {/* Custom Restore Defaults Modal */}
      <AlarmRestoreConfirmModal
        isOpen={showRestoreConfirm}
        onClose={() => setShowRestoreConfirm(false)}
        onConfirm={handleRestoreDefaults}
      />

      {/* Alarm Diagnostics & System Health Modal */}
      <AlarmDiagnosticsModal
        isOpen={showDiagnostics}
        onClose={() => setShowDiagnostics(false)}
        settings={settings}
      />
    </div>
  );
}
