/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
import {
  BellRing,
  CheckCircle2,
  XCircle,
  Sparkles,
  Moon,
  Sun,
  ShieldCheck,
  Send,
  X,
  AlertTriangle,
  Settings as SettingsIcon,
  Loader2,
  Landmark,
  Zap,
} from 'lucide-react';
import {
  PushNotificationSettings,
  getPushSettings,
  savePushSettings,
  requestPushPermission,
  getPushPermissionStatus,
  sendPushNotification,
} from '../utils/pushNotificationService';
import { openAppNotificationSettings } from '../services/athanAlarmPlugin';
import { applyPrayerAthanToggle } from '../domain/notifications/prayerAthanToggle';
import { safeGetJSON, safeSetJSON } from '../utils/storage';
import { AlarmConfig } from '../types';
import { DEFAULT_WORSHIP_ALARMS } from '../utils/alarmUtils';
import ToggleSwitch from './ui/ToggleSwitch';

interface PushNotificationManagerProps {
  isOpen?: boolean;
  onClose?: () => void;
}

export default function PushNotificationManager({ isOpen = true, onClose }: PushNotificationManagerProps) {
  const [permissionStatus, setPermissionStatus] = useState<NotificationPermission>('default');
  const [isRequesting, setIsRequesting] = useState(false);
  const [isTesting, setIsTesting] = useState(false);
  const [testStatusMsg, setTestStatusMsg] = useState<{ type: 'success' | 'error' | 'info'; text: string } | null>(null);

  const isNative = typeof window !== 'undefined' && Boolean((window as any).Capacitor?.isNativePlatform());

  const [settings, setSettings] = useState<PushNotificationSettings>(() => getPushSettings());

  const checkStatus = useCallback(async () => {
    try {
      const status = await getPushPermissionStatus();
      setPermissionStatus(status);
    } catch {
      setPermissionStatus('denied');
    }
  }, []);

  useEffect(() => {
    checkStatus();

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        checkStatus();
      }
    };

    const handlePushChanged = (e: Event) => {
      const detail = (e as CustomEvent<PushNotificationSettings & { changedKey?: string }>).detail;
      if (detail && typeof detail === 'object') {
        const { changedKey, ...rest } = detail;
        void changedKey;
        setSettings(prev => ({ ...prev, ...rest }));
      } else {
        setSettings(getPushSettings());
      }
    };

    const handleAlarmsChanged = (e: Event) => {
      const alarms = (e as CustomEvent<AlarmConfig[]>).detail || safeGetJSON<AlarmConfig[] | null>('salah_custom_alarms', null);
      if (alarms && Array.isArray(alarms)) {
        setSettings(prev => {
          const updated = { ...prev };
          const morning = alarms.find(a => a.id === 'alarm_morning_adhkar');
          if (morning) {
            updated.adhkarMorning = morning.enabled;
            if (morning.time) updated.morningTime = morning.time;
          }
          const evening = alarms.find(a => a.id === 'alarm_evening_adhkar');
          if (evening) {
            updated.adhkarEvening = evening.enabled;
            if (evening.time) updated.eveningTime = evening.time;
          }
          return updated;
        });
      }
    };

    window.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('focus', checkStatus);
    window.addEventListener('push-settings-changed', handlePushChanged);
    window.addEventListener('custom-alarms-changed', handleAlarmsChanged);

    return () => {
      window.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('focus', checkStatus);
      window.removeEventListener('push-settings-changed', handlePushChanged);
      window.removeEventListener('custom-alarms-changed', handleAlarmsChanged);
    };
  }, [checkStatus]);

  const handleRequestPermission = async () => {
    setIsRequesting(true);
    setTestStatusMsg(null);
    try {
      const result = await requestPushPermission();
      setPermissionStatus(result);

      if (result === 'granted') {
        await sendPushNotification('تم تفعيل إشعارات تطبيق هِمَّتِي بنجاح', {
          body: 'ستصلك الآن تنبيهات الأذان والأذكار الفورية في المواعيد المحددة.',
          soundType: 'athan',
        });
        setTestStatusMsg({
          type: 'success',
          text: 'تم منح الإذن وتفعيل الإشعارات الفورية بنجاح!',
        });
      } else if (result === 'denied') {
        if (isNative) {
          setTestStatusMsg({
            type: 'error',
            text: 'الإشعارات معطلة في الهاتف. اضغط على زر "فتح إعدادات الهاتف" أدناه للسماح بالإشعارات لتطبيق هِمَّتِي.',
          });
        } else {
          setTestStatusMsg({
            type: 'error',
            text: 'تم رفض الإذن من المتصفح. يمكنك تفعيله يدوياً من إعدادات الموقع بالمتصفح (أيقونة القفل).',
          });
        }
      }
    } catch (e) {
      console.error('[PushNotificationManager] Request error:', e);
      setTestStatusMsg({
        type: 'error',
        text: 'حدث خطأ أثناء طلب الإذن. يرجى مراجعة إعدادات الإشعارات في جهازك.',
      });
    } finally {
      setIsRequesting(false);
    }
  };

  const handleOpenSettings = async () => {
    if (isNative) {
      await openAppNotificationSettings();
    } else {
      setTestStatusMsg({
        type: 'info',
        text: 'في المتصفح: اضغط على أيقونة القفل أو علامة الإعدادات بجانب رابط الموقع في شريط العناوين، ثم اختر "سماح للإشعارات".',
      });
    }
  };

  const handleSettingToggle = <K extends keyof PushNotificationSettings>(key: K, value: PushNotificationSettings[K]) => {
    const updated = { ...settings, [key]: value };
    setSettings(updated);
    savePushSettings(updated);

    if (key === 'prayerAthan') {
      applyPrayerAthanToggle('prayerAthan', Boolean(value)).catch(err => {
        console.warn('[PushNotificationManager] applyPrayerAthanToggle failed:', err);
      });
    }

    if (key === 'prayerPreAlert' || key === 'prayerPostAlert' || key === 'adhkarMorning' || key === 'adhkarEvening') {
      try {
        const currentAlarms = safeGetJSON<AlarmConfig[] | null>('salah_custom_alarms', null) || DEFAULT_WORSHIP_ALARMS;
        const targetId = key === 'prayerPreAlert' ? 'alarm_before_salah'
          : key === 'prayerPostAlert' ? 'alarm_after_salah'
          : key === 'adhkarMorning' ? 'alarm_morning_adhkar'
          : 'alarm_evening_adhkar';
        const updatedAlarms = currentAlarms.map(a => a.id === targetId ? { ...a, enabled: Boolean(value) } : a);
        safeSetJSON('salah_custom_alarms', updatedAlarms);
        window.dispatchEvent(new CustomEvent('custom-alarms-changed', { detail: updatedAlarms }));
      } catch (err) {
        console.warn('[PushNotificationManager] Failed to sync toggle with custom alarms:', err);
      }
    }
  };

  const handleTestPush = async () => {
    setIsTesting(true);
    setTestStatusMsg(null);
    try {
      const success = await sendPushNotification('اختبار إشعار تطبيق هِمَّتِي', {
        body: 'هذا إشعار تجريبي لاختبار وصول التنبيهات الفورية إلى جهازك بنجاح',
        soundType: 'athan',
      });

      if (success) {
        setTestStatusMsg({
          type: 'success',
          text: 'تم إرسال الإشعار التجريبي بنجاح! تفقد أعلى الشاشة أو ستارة الإشعارات في جهازك.',
        });
      } else {
        if (permissionStatus === 'denied') {
          setTestStatusMsg({
            type: 'error',
            text: isNative
              ? 'الإشعارات معطلة في الهاتف. اضغط على "فتح إعدادات الهاتف" للسماح بالإشعارات.'
              : 'الإشعارات معطلة في المتصفح. يرجى تفعيل الإذن أولاً.',
          });
        } else if (!settings.enabled) {
          setTestStatusMsg({
            type: 'error',
            text: 'نظام الإشعارات الرئيسي معطل حالياً. يرجى تفعيله من الخيار الأول أدناه.',
          });
        } else {
          setTestStatusMsg({
            type: 'error',
            text: 'لم نتمكن من إرسال الإشعار. تأكد من منح الإذن وعدم تفعيل وضع عدم الإزعاج (Do Not Disturb).',
          });
        }
      }
    } catch (e) {
      console.error('[PushNotificationManager] Test push error:', e);
      setTestStatusMsg({
        type: 'error',
        text: 'حدث خطأ أثناء محاولة إرسال الإشعار التجريبي.',
      });
    } finally {
      setIsTesting(false);
    }
  };

  if (!isOpen) return null;

  const modalContent = (
    <div
      id="push_notification_manager_modal"
      className="fixed inset-0 z-[60] flex items-center justify-center p-3 sm:p-4 bg-black/75 backdrop-blur-sm"
      dir="rtl"
    >
      <div
        id="push_notification_manager_card"
        role="dialog"
        aria-modal="true"
        aria-label="إدارة الإشعارات الفورية"
        className="bg-surface-card w-full max-w-2xl rounded-[var(--radius-card)] shadow-2xl border border-line overflow-hidden max-h-[92vh] flex flex-col text-right"
      >
        {/* MODAL HEADER */}
        <div
          id="push_notification_header"
          className="p-4 sm:p-5 bg-surface-raised border-b border-line flex items-center justify-between gap-3 shrink-0"
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="p-2.5 bg-gold/15 rounded-[var(--radius-row)] border border-gold/25 shrink-0">
              <BellRing className="w-5 h-5 sm:w-6 sm:h-6 text-gold-text" />
            </div>
            <div className="min-w-0">
              <h2 className="text-base sm:text-lg font-black text-text-primary truncate">إدارة الإشعارات الفورية</h2>
              <p className="text-xs text-text-muted font-medium">تخصيص تنبيهات الأذان، أذكار الصباح والمساء، والورد اليومي</p>
            </div>
          </div>

          {onClose && (
            <button
              id="push_notification_close_header_btn"
              type="button"
              onClick={onClose}
              aria-label="إغلاق نافذة إدارة الإشعارات الفورية"
              className="min-h-10 min-w-10 p-2 rounded-[var(--radius-row)] bg-surface-card hover:bg-line/40 border border-line text-text-secondary hover:text-text-primary transition-colors cursor-pointer shrink-0 flex items-center justify-center"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* MODAL BODY */}
        <div
          id="push_notification_body"
          className="p-4 sm:p-5 overflow-y-auto space-y-4 flex-1 overscroll-contain"
        >
          {/* ADAPTIVE PERMISSION BANNER */}
          <div
            id="push_notification_permission_banner"
            className={`p-3.5 sm:p-4 rounded-[var(--radius-row)] border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 ${
              permissionStatus === 'granted'
                ? 'bg-accent/10 border-accent/30 text-accent-text'
                : permissionStatus === 'denied'
                ? 'bg-danger/10 border-danger/30 text-danger'
                : 'bg-gold/10 border-gold/30 text-gold-text'
            }`}
          >
            <div className="flex items-start sm:items-center gap-3">
              {permissionStatus === 'granted' ? (
                <CheckCircle2 className="w-5 h-5 sm:w-6 sm:h-6 text-accent-text shrink-0 mt-0.5 sm:mt-0" />
              ) : permissionStatus === 'denied' ? (
                <XCircle className="w-5 h-5 sm:w-6 sm:h-6 text-danger shrink-0 mt-0.5 sm:mt-0" />
              ) : (
                <AlertTriangle className="w-5 h-5 sm:w-6 sm:h-6 text-gold-text shrink-0 mt-0.5 sm:mt-0" />
              )}

              <div className="space-y-0.5">
                <h3 className="text-xs sm:text-sm font-black">
                  {permissionStatus === 'granted'
                    ? (isNative ? 'إشعارات تطبيق هِمَّتِي مفعّلة في هاتفك' : 'الإشعارات الفورية مفعّلة في متصفحك')
                    : permissionStatus === 'denied'
                    ? (isNative ? 'إشعارات التطبيق غير مسموح بها في إعدادات الهاتف' : 'الإشعارات محظورة من إعدادات المتصفح')
                    : 'الإشعارات الفورية غير مفعّلة بعد'}
                </h3>
                <p className="text-xs opacity-90 leading-relaxed text-text-secondary">
                  {permissionStatus === 'granted'
                    ? 'تصلك التنبيهات والأذكار حتى عند إغلاق التطبيق أو استخدام تطبيق آخر.'
                    : permissionStatus === 'denied'
                    ? (isNative
                        ? 'يرجى فتح إعدادات الهاتف والسماح بإشعارات تطبيق هِمَّتِي لتصلك تنبيهات الأذان والأوراد.'
                        : 'اضغط على أيقونة القفل بجانب رابط الموقع في المتصفح ثم اختر "سماح للإشعارات".')
                    : 'اضغط على الزر لمنح الإذن واستلام تنبيهات الأذان والأوراد فوراً.'}
                </p>
              </div>
            </div>

            {permissionStatus !== 'granted' && (
              <div className="flex items-center gap-2 w-full sm:w-auto shrink-0 justify-end pt-1 sm:pt-0">
                <button
                  id="push_notification_request_perm_btn"
                  type="button"
                  onClick={handleRequestPermission}
                  disabled={isRequesting}
                  className="min-h-10 px-4 py-2 bg-accent hover:bg-accent/90 text-white font-black text-xs rounded-[var(--radius-row)] transition-colors flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  {isRequesting ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>جارٍ التفعيل...</span>
                    </>
                  ) : (
                    <>
                      <Zap className="w-3.5 h-3.5 shrink-0" />
                      <span>تفعيل الإشعارات الآن</span>
                    </>
                  )}
                </button>

                {isNative && (
                  <button
                    id="push_notification_open_settings_btn"
                    type="button"
                    onClick={handleOpenSettings}
                    className="min-h-10 px-3 py-2 bg-surface-card hover:bg-line/40 border border-line text-text-primary font-black text-xs rounded-[var(--radius-row)] transition-colors flex items-center justify-center gap-1 cursor-pointer"
                    title="فتح إعدادات إشعارات التطبيق في النظام"
                  >
                    <SettingsIcon className="w-3.5 h-3.5 shrink-0" />
                    <span>إعدادات الهاتف</span>
                  </button>
                )}
              </div>
            )}
          </div>

          {/* STATUS NOTIFICATION MESSAGE */}
          {testStatusMsg && (
            <div
              id="push_notification_status_msg"
              className={`p-3 rounded-[var(--radius-row)] border text-xs font-bold flex items-center justify-between gap-2 ${
                testStatusMsg.type === 'success'
                  ? 'bg-accent/10 text-accent-text border-accent/30'
                  : testStatusMsg.type === 'error'
                  ? 'bg-danger/10 text-danger border-danger/30'
                  : 'bg-info/10 text-info border-info/30'
              }`}
            >
              <span>{testStatusMsg.text}</span>
              <button
                type="button"
                onClick={() => setTestStatusMsg(null)}
                aria-label="إغلاق التنبيه"
                className="p-1 hover:opacity-75 cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* MAIN TOGGLES */}
          <div className="space-y-3">
            {/* Master Toggle */}
            <div
              id="push_master_toggle_card"
              className="p-3.5 sm:p-4 bg-surface-raised rounded-[var(--radius-row)] border border-line flex items-center justify-between gap-3"
            >
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-lg bg-accent/12 text-accent-text shrink-0">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-xs font-black text-text-primary">تفعيل نظام الإشعارات الرئيسي</h4>
                  <p className="text-[11px] text-text-muted">إيقاف هذا الخيار يعطل جميع الإشعارات الفورية</p>
                </div>
              </div>

              <ToggleSwitch
                checked={settings.enabled}
                onChange={(checked) => handleSettingToggle('enabled', checked)}
                activeColor="bg-accent"
              />
            </div>

            {/* CHANNEL 1: PRAYER & PRE-ALERT */}
            <div
              id="push_prayer_channel_card"
              className="p-3.5 sm:p-4 bg-surface-raised rounded-[var(--radius-row)] border border-line space-y-3"
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 rounded-lg bg-accent/12 text-accent-text shrink-0">
                    <Landmark className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-black text-text-primary">إشعارات الأذان ومواقيت الصلوات</h4>
                    <p className="text-[11px] text-text-muted">تنبيه فوري عند حلول موعد الصلاة في مدينتك</p>
                  </div>
                </div>

                <ToggleSwitch
                  checked={settings.prayerAthan}
                  onChange={(checked) => handleSettingToggle('prayerAthan', checked)}
                  activeColor="bg-accent"
                />
              </div>
            </div>

            {/* CHANNEL 2: MORNING & EVENING ADHKAR */}
            <div
              id="push_adhkar_channel_card"
              className="p-3.5 sm:p-4 bg-surface-raised rounded-[var(--radius-row)] border border-line space-y-3"
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 rounded-lg bg-gold/12 text-gold-text shrink-0">
                    <Sun className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-black text-text-primary">أذكار الصباح والمساء</h4>
                    <p className="text-[11px] text-text-muted">تنبيهات مخصصة بمواعيد الأذكار اليومية</p>
                  </div>
                </div>

                <ToggleSwitch
                  checked={settings.adhkarMorning && settings.adhkarEvening}
                  onChange={(checked) => {
                    handleSettingToggle('adhkarMorning', checked);
                    handleSettingToggle('adhkarEvening', checked);
                  }}
                  activeColor="bg-gold"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2.5 border-t border-line">
                <div className="flex items-center justify-between p-2.5 rounded-[var(--radius-row)] bg-surface-card border border-line">
                  <span className="text-xs font-bold text-text-secondary">موعد الصباح:</span>
                  <input
                    type="time"
                    value={settings.morningTime}
                    onChange={(e) => handleSettingToggle('morningTime', e.target.value)}
                    aria-label="تحديد موعد أذكار الصباح"
                    className="text-xs font-bold bg-transparent text-text-primary focus:outline-none tabular-nums"
                  />
                </div>

                <div className="flex items-center justify-between p-2.5 rounded-[var(--radius-row)] bg-surface-card border border-line">
                  <span className="text-xs font-bold text-text-secondary">موعد المساء:</span>
                  <input
                    type="time"
                    value={settings.eveningTime}
                    onChange={(e) => handleSettingToggle('eveningTime', e.target.value)}
                    aria-label="تحديد موعد أذكار المساء"
                    className="text-xs font-bold bg-transparent text-text-primary focus:outline-none tabular-nums"
                  />
                </div>
              </div>
            </div>

            {/* CHANNEL 3: PERIODIC ISTIGHFAR & QUIET HOURS */}
            <div
              id="push_periodic_channel_card"
              className="p-3.5 sm:p-4 bg-surface-raised rounded-[var(--radius-row)] border border-line space-y-3"
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 rounded-lg bg-info/12 text-info shrink-0">
                    <Sparkles className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-black text-text-primary">التذكير الدوري بالاستغفار والصلوات</h4>
                    <p className="text-[11px] text-text-muted">إشعار لطيف كل عدة ساعات لتعطير لسانك بالذكر</p>
                  </div>
                </div>

                <ToggleSwitch
                  checked={settings.adhkarPeriodic}
                  onChange={(checked) => handleSettingToggle('adhkarPeriodic', checked)}
                  activeColor="bg-accent"
                />
              </div>

              {/* Quiet hours setting */}
              <div className="pt-2.5 border-t border-line flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-bold text-text-secondary">
                  <Moon className="w-4 h-4 text-info shrink-0" />
                  <span>ساعات الهدوء (إيقاف الإشعارات ليلاً):</span>
                </div>

                <ToggleSwitch
                  checked={settings.quietHours}
                  onChange={(checked) => handleSettingToggle('quietHours', checked)}
                  activeColor="bg-accent"
                  size="sm"
                />
              </div>
            </div>
          </div>
        </div>

        {/* MODAL FOOTER */}
        <div
          id="push_notification_footer"
          className="p-3.5 sm:p-4 bg-surface-raised border-t border-line flex items-center justify-between gap-3 shrink-0"
        >
          <button
            id="push_notification_send_test_btn"
            type="button"
            onClick={handleTestPush}
            disabled={isTesting}
            className="min-h-10 py-2 px-4 bg-accent hover:bg-accent/90 text-white font-black text-xs rounded-[var(--radius-row)] transition-colors flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            {isTesting ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>جارٍ الإرسال...</span>
              </>
            ) : (
              <>
                <Send className="w-3.5 h-3.5 shrink-0" />
                <span>إرسال إشعار تجريبي الآن</span>
              </>
            )}
          </button>

          {onClose && (
            <button
              id="push_notification_close_btn"
              type="button"
              onClick={onClose}
              className="min-h-10 py-2 px-5 bg-surface-card hover:bg-line/40 border border-line text-text-primary font-black text-xs rounded-[var(--radius-row)] transition-colors cursor-pointer"
            >
              إغلاق
            </button>
          )}
        </div>
      </div>
    </div>
  );

  if (typeof document !== 'undefined') {
    return createPortal(modalContent, document.body);
  }

  return modalContent;
}
