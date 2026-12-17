/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  Bell,
  Clock,
  BookOpen,
  Volume2,
  Moon,
  Check,
  Send,
  ShieldCheck,
  Flame,
  Info,
} from 'lucide-react';
import {
  SmartNotificationsSettings,
  QURAN_RECITERS,
} from '../../domain/smartNotifications/smartNotificationTypes';
import {
  getSmartNotificationsSettings,
  saveSmartNotificationsSettings,
  triggerSmartNotificationTest,
} from '../../domain/smartNotifications/smartNotificationService';
import { requestPushPermission } from '../../utils/pushNotificationService';
import { toArabicNumbers } from '../../utils/hijri';
import ToggleSwitch from '../ui/ToggleSwitch';

interface SmartNotificationsSettingsTabProps {
  embedded?: boolean;
}

export default function SmartNotificationsSettingsTab({ embedded = false }: SmartNotificationsSettingsTabProps) {
  const [settings, setSettings] = useState<SmartNotificationsSettings>(() => getSmartNotificationsSettings());
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [permissionStatus, setPermissionStatus] = useState<NotificationPermission>(() => {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      return Notification.permission;
    }
    return 'default';
  });
  const [testStatus, setTestStatus] = useState<string | null>(null);

  const updateSetting = <K extends keyof SmartNotificationsSettings>(
    section: K,
    updater: (prev: SmartNotificationsSettings[K]) => SmartNotificationsSettings[K]
  ) => {
    setSettings((prev) => {
      const next = {
        ...prev,
        [section]: updater(prev[section]),
      };
      saveSmartNotificationsSettings(next);
      return next;
    });
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 2000);
  };

  const handleRequestPermission = async () => {
    const perm = await requestPushPermission();
    if (typeof window !== 'undefined' && 'Notification' in window) {
      setPermissionStatus(Notification.permission);
    }
    if (perm === 'granted') {
      setTestStatus('تم منح الإذن للإشعارات بنجاح.');
    } else {
      setTestStatus('يرجى التحقق من إعدادات الإشعارات في النظام.');
    }
    setTimeout(() => setTestStatus(null), 3500);
  };

  const handleTestNotification = async (type: 'ongoing_prayer' | 'listening' | 'reading' | 'adhkar') => {
    const success = await triggerSmartNotificationTest(type, settings);
    if (success) {
      setTestStatus('تم إرسال الإشعار التجريبي بنجاح إلى هاتفك');
    } else {
      setTestStatus('تعذر إرسال الإشعار، يرجى تفعيل إذن الإشعارات.');
    }
    setTimeout(() => setTestStatus(null), 3500);
  };

  return (
    <div
      id="smart-notifications-settings-tab-root"
      className="space-y-4 text-right"
      dir="rtl"
    >
      {/* Title & Header */}
      {!embedded ? (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 sm:p-5 rounded-[var(--radius-card)] bg-surface-card border border-line">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-[var(--radius-row)] bg-accent/10 border border-accent/20 text-accent-text flex items-center justify-center shrink-0">
              <Bell className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2 className="text-base sm:text-lg font-black text-text-primary flex items-center gap-2 flex-wrap">
                <span>الإشعارات الذكية والورد اليومي</span>
              </h2>
              <p className="text-xs text-text-muted mt-0.5 font-medium">
                تخصيص شريط الصلاة الحي الدائم، ورد القراءة اليومي، ورد الاستماع الصوتي، وأذكار اليوم
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-center shrink-0">
            {permissionStatus === 'granted' ? (
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-[var(--radius-row)] bg-accent/10 text-accent-text border border-accent/25 text-xs font-bold whitespace-nowrap">
                <ShieldCheck className="w-4 h-4 shrink-0" />
                <span>الإشعارات مفعلة</span>
              </div>
            ) : (
              <button
                type="button"
                id="btn-request-notif-perm-settings"
                onClick={handleRequestPermission}
                className="min-h-10 flex items-center gap-1.5 px-3.5 py-1.5 rounded-[var(--radius-row)] bg-accent hover:bg-accent/90 text-white text-xs font-black transition-colors cursor-pointer whitespace-nowrap"
              >
                <Bell className="w-3.5 h-3.5" />
                <span>طلب إذن التنبيهات</span>
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="flex items-center justify-between gap-2 px-1 flex-wrap">
          <span className="text-xs font-bold text-text-muted">شريط الصلاة الدائم، الأوراد اليومية، وأذكار الصباح والمساء</span>
          {permissionStatus === 'granted' ? (
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-[var(--radius-row)] bg-accent/10 text-accent-text border border-accent/25 text-xs font-bold whitespace-nowrap">
              <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
              <span>الإشعارات مفعلة</span>
            </div>
          ) : (
            <button
              type="button"
              id="btn-request-notif-perm-settings"
              onClick={handleRequestPermission}
              className="min-h-9 flex items-center gap-1.5 px-3 py-1 rounded-[var(--radius-row)] bg-accent hover:bg-accent/90 text-white text-xs font-black transition-colors cursor-pointer whitespace-nowrap"
            >
              <Bell className="w-3.5 h-3.5" />
              <span>طلب إذن التنبيهات</span>
            </button>
          )}
        </div>
      )}

      {/* Feedback Alert */}
      {testStatus && (
        <div className="p-3 rounded-[var(--radius-row)] bg-info/10 border border-info/25 text-info text-xs font-bold flex items-center gap-2">
          <Info className="w-4 h-4 shrink-0" />
          <span>{testStatus}</span>
        </div>
      )}

      {/* 1. ONGOING PRAYER BAR */}
      <div className="p-4 sm:p-5 rounded-[var(--radius-card)] bg-surface-card border border-line space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-[var(--radius-row)] bg-info/10 border border-info/25 text-info flex items-center justify-center shrink-0">
              <Clock className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h3 className="font-black text-text-primary text-sm">
                شريط الصلاة الحي الدائم (Ongoing Prayer Bar)
              </h3>
              <p className="text-xs text-text-muted mt-0.5 font-medium">
                إشعار مستمر في ستارة الهاتف وشاشة القفل يعرض الصلاة القادمة وعدها التنازلي الحي
              </p>
            </div>
          </div>

          <ToggleSwitch
            id="toggle-ongoing-bar-setting"
            checked={settings.ongoingPrayerBar.enabled}
            onChange={(checked) =>
              updateSetting('ongoingPrayerBar', (prev) => ({
                ...prev,
                enabled: checked,
              }))
            }
            activeColor="bg-info"
            ariaLabel="تفعيل شريط الصلاة الحي الدائم"
          />
        </div>

        {settings.ongoingPrayerBar.enabled && (
          <div className="pt-3 border-t border-line space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
              <label className="flex items-center gap-2.5 p-3 rounded-[var(--radius-row)] bg-surface-raised border border-line cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.ongoingPrayerBar.showSeconds}
                  onChange={(e) =>
                    updateSetting('ongoingPrayerBar', (prev) => ({
                      ...prev,
                      showSeconds: e.target.checked,
                    }))
                  }
                  className="w-4 h-4 rounded accent-info"
                />
                <span className="font-bold text-text-primary">
                  عرض الثواني في العد التنازلي
                </span>
              </label>

              <label className="flex items-center gap-2.5 p-3 rounded-[var(--radius-row)] bg-surface-raised border border-line cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.ongoingPrayerBar.showHijriDate}
                  onChange={(e) =>
                    updateSetting('ongoingPrayerBar', (prev) => ({
                      ...prev,
                      showHijriDate: e.target.checked,
                    }))
                  }
                  className="w-4 h-4 rounded accent-info"
                />
                <span className="font-bold text-text-primary">
                  عرض التاريخ الهجري كاملاً بجوار اسم المدينة
                </span>
              </label>
            </div>

            <div className="flex justify-end pt-1">
              <button
                type="button"
                onClick={() => handleTestNotification('ongoing_prayer')}
                className="min-h-10 flex items-center gap-1.5 px-3 py-1.5 rounded-[var(--radius-row)] bg-info/10 text-info border border-info/25 hover:bg-info/15 text-xs font-bold transition-colors cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                <span>إرسال إشعار تجريبي للشريط الحي</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* 2. DAILY QURAN READING PORTION */}
      <div className="p-4 sm:p-5 rounded-[var(--radius-card)] bg-surface-card border border-line space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-[var(--radius-row)] bg-accent/10 border border-accent/20 text-accent-text flex items-center justify-center shrink-0">
              <BookOpen className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h3 className="font-black text-text-primary text-sm">
                ورد القراءة اليومي المصغر (Reading Portion)
              </h3>
              <p className="text-xs text-text-muted mt-0.5 font-medium">
                تنبيه يومي يحدد لك أرقام الصفحات بدقة وسورة التلاوة لتختم القرآن في موعدك
              </p>
            </div>
          </div>

          <ToggleSwitch
            id="toggle-reading-portion-setting"
            checked={settings.readingPortion.enabled}
            onChange={(checked) =>
              updateSetting('readingPortion', (prev) => ({
                ...prev,
                enabled: checked,
              }))
            }
            ariaLabel="تفعيل ورد القراءة اليومي المصغر"
          />
        </div>

        {settings.readingPortion.enabled && (
          <div className="pt-3 border-t border-line space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div>
                <label className="block text-text-secondary mb-1.5 font-bold">
                  المقدار اليومي المفضل
                </label>
                <select
                  value={settings.readingPortion.dailyPagesGoal}
                  onChange={(e) =>
                    updateSetting('readingPortion', (prev) => ({
                      ...prev,
                      dailyPagesGoal: Number(e.target.value),
                    }))
                  }
                  className="w-full min-h-11 p-2.5 rounded-[var(--radius-row)] border border-line bg-surface-raised font-bold text-text-primary outline-none focus:ring-2 focus:ring-accent/40"
                >
                  <option value={1}>صفحة واحدة يومياً</option>
                  <option value={2}>صفحتان يومياً (ختمة سنوية)</option>
                  <option value={4}>٤ صفحات يومياً</option>
                  <option value={10}>١٠ صفحات (نصف جزء)</option>
                  <option value={20}>٢٠ صفحة (جزء كامل)</option>
                </select>
              </div>

              <div>
                <label className="block text-text-secondary mb-1.5 font-bold">
                  رقم الصفحة الحالية (١ - ٦٠٤)
                </label>
                <input
                  type="number"
                  min={1}
                  max={604}
                  value={settings.readingPortion.currentPage}
                  onChange={(e) =>
                    updateSetting('readingPortion', (prev) => ({
                      ...prev,
                      currentPage: Math.max(1, Math.min(604, Number(e.target.value))),
                    }))
                  }
                  className="w-full min-h-11 p-2.5 rounded-[var(--radius-row)] border border-line bg-surface-raised font-bold tabular-nums text-text-primary outline-none focus:ring-2 focus:ring-accent/40"
                />
              </div>

              <div>
                <label className="block text-text-secondary mb-1.5 font-bold">
                  موعد التنبيه اليومي
                </label>
                <input
                  type="time"
                  value={settings.readingPortion.scheduledTime}
                  onChange={(e) =>
                    updateSetting('readingPortion', (prev) => ({
                      ...prev,
                      scheduledTime: e.target.value,
                    }))
                  }
                  className="w-full min-h-11 p-2.5 rounded-[var(--radius-row)] border border-line bg-surface-raised font-bold tabular-nums text-text-primary outline-none focus:ring-2 focus:ring-accent/40"
                />
              </div>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
              <div className="flex items-center gap-2 text-xs font-bold text-gold-text tabular-nums">
                <Flame className="w-4 h-4 shrink-0" />
                <span>
                  رصيد التزامك المتواصل: {toArabicNumbers(settings.readingPortion.streakDays || 0)} أيام متتابعة
                </span>
              </div>
              <button
                type="button"
                onClick={() => handleTestNotification('reading')}
                className="min-h-10 flex items-center gap-1.5 px-3 py-1.5 rounded-[var(--radius-row)] bg-accent/10 text-accent-text border border-accent/25 hover:bg-accent/15 text-xs font-bold transition-colors cursor-pointer self-start sm:self-auto"
              >
                <Send className="w-3.5 h-3.5" />
                <span>إرسال إشعار تجريبي لورد القراءة</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* 3. DAILY QURAN LISTENING PORTION */}
      <div className="p-4 sm:p-5 rounded-[var(--radius-card)] bg-surface-card border border-line space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-[var(--radius-row)] bg-gold/10 border border-gold/25 text-gold-text flex items-center justify-center shrink-0">
              <Volume2 className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h3 className="font-black text-text-primary text-sm">
                ورد الاستماع القرآني اليومي (Listening Portion)
              </h3>
              <p className="text-xs text-text-muted mt-0.5 font-medium">
                مقطع صوتي عذب مكون من خمس آيات للتدبر السريع بصوت قارئك المفضل
              </p>
            </div>
          </div>

          <ToggleSwitch
            id="toggle-listening-portion-setting"
            checked={settings.listeningPortion.enabled}
            onChange={(checked) =>
              updateSetting('listeningPortion', (prev) => ({
                ...prev,
                enabled: checked,
              }))
            }
            activeColor="bg-gold"
            ariaLabel="تفعيل ورد الاستماع القرآني اليومي"
          />
        </div>

        {settings.listeningPortion.enabled && (
          <div className="pt-3 border-t border-line space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div>
                <label className="block text-text-secondary mb-1.5 font-bold">
                  القارئ المفضل
                </label>
                <select
                  value={settings.listeningPortion.reciterId}
                  onChange={(e) =>
                    updateSetting('listeningPortion', (prev) => ({
                      ...prev,
                      reciterId: e.target.value,
                    }))
                  }
                  className="w-full min-h-11 p-2.5 rounded-[var(--radius-row)] border border-line bg-surface-raised font-bold text-text-primary outline-none focus:ring-2 focus:ring-accent/40"
                >
                  {QURAN_RECITERS.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-text-secondary mb-1.5 font-bold">
                  عدد الآيات في المقطع
                </label>
                <select
                  value={settings.listeningPortion.versesPerPortion}
                  onChange={(e) =>
                    updateSetting('listeningPortion', (prev) => ({
                      ...prev,
                      versesPerPortion: Number(e.target.value),
                    }))
                  }
                  className="w-full min-h-11 p-2.5 rounded-[var(--radius-row)] border border-line bg-surface-raised font-bold text-text-primary outline-none focus:ring-2 focus:ring-accent/40"
                >
                  <option value={3}>٣ آيات</option>
                  <option value={5}>٥ آيات (الموصى به للتدبر)</option>
                  <option value={7}>٧ آيات</option>
                  <option value={10}>١٠ آيات</option>
                </select>
              </div>

              <div>
                <label className="block text-text-secondary mb-1.5 font-bold">
                  موعد التنبيه اليومي
                </label>
                <input
                  type="time"
                  value={settings.listeningPortion.scheduledTime}
                  onChange={(e) =>
                    updateSetting('listeningPortion', (prev) => ({
                      ...prev,
                      scheduledTime: e.target.value,
                    }))
                  }
                  className="w-full min-h-11 p-2.5 rounded-[var(--radius-row)] border border-line bg-surface-raised font-bold tabular-nums text-text-primary outline-none focus:ring-2 focus:ring-accent/40"
                />
              </div>
            </div>

            <div className="flex justify-end pt-1">
              <button
                type="button"
                onClick={() => handleTestNotification('listening')}
                className="min-h-10 flex items-center gap-1.5 px-3 py-1.5 rounded-[var(--radius-row)] bg-gold/10 text-gold-text border border-gold/25 hover:bg-gold/15 text-xs font-bold transition-colors cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                <span>إرسال إشعار تجريبي لورد الاستماع</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* 4. CONTEXTUAL MORNING & EVENING ADHKAR */}
      <div className="p-4 sm:p-5 rounded-[var(--radius-card)] bg-surface-card border border-line space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-[var(--radius-row)] bg-gold/10 border border-gold/25 text-gold-text flex items-center justify-center shrink-0">
              <Moon className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h3 className="font-black text-text-primary text-sm">
                أذكار الصباح والمساء المقتبسة (Contextual Adhkar)
              </h3>
              <p className="text-xs text-text-muted mt-0.5 font-medium">
                تضمين نص أول دعاء في الإشعار مباشرة (مثل «أمسينا وأمسى الملك لله») للترديد الفوري
              </p>
            </div>
          </div>

          <ToggleSwitch
            id="toggle-adhkar-portion-setting"
            checked={settings.contextualAdhkar.enabled}
            onChange={(checked) =>
              updateSetting('contextualAdhkar', (prev) => ({
                ...prev,
                enabled: checked,
              }))
            }
            activeColor="bg-gold"
            ariaLabel="تفعيل أذكار الصباح والمساء المقتبسة"
          />
        </div>

        {settings.contextualAdhkar.enabled && (
          <div className="pt-3 border-t border-line space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block text-text-secondary mb-1.5 font-bold">
                  موعد أذكار الصباح
                </label>
                <input
                  type="time"
                  value={settings.contextualAdhkar.morningTime}
                  onChange={(e) =>
                    updateSetting('contextualAdhkar', (prev) => ({
                      ...prev,
                      morningTime: e.target.value,
                    }))
                  }
                  className="w-full min-h-11 p-2.5 rounded-[var(--radius-row)] border border-line bg-surface-raised font-bold tabular-nums text-text-primary outline-none focus:ring-2 focus:ring-accent/40"
                />
              </div>

              <div>
                <label className="block text-text-secondary mb-1.5 font-bold">
                  موعد أذكار المساء
                </label>
                <input
                  type="time"
                  value={settings.contextualAdhkar.eveningTime}
                  onChange={(e) =>
                    updateSetting('contextualAdhkar', (prev) => ({
                      ...prev,
                      eveningTime: e.target.value,
                    }))
                  }
                  className="w-full min-h-11 p-2.5 rounded-[var(--radius-row)] border border-line bg-surface-raised font-bold tabular-nums text-text-primary outline-none focus:ring-2 focus:ring-accent/40"
                />
              </div>
            </div>

            <label className="flex items-center gap-2.5 p-3 rounded-[var(--radius-row)] bg-surface-raised border border-line cursor-pointer text-xs">
              <input
                type="checkbox"
                checked={settings.contextualAdhkar.includeQuotes}
                onChange={(e) =>
                  updateSetting('contextualAdhkar', (prev) => ({
                    ...prev,
                    includeQuotes: e.target.checked,
                  }))
                }
                className="w-4 h-4 rounded accent-gold"
              />
              <span className="font-bold text-text-primary">
                تضمين نص الدعاء في الإشعار للترديد السريع بدون فتح التطبيق
              </span>
            </label>

            <div className="flex justify-end pt-1">
              <button
                type="button"
                onClick={() => handleTestNotification('adhkar')}
                className="min-h-10 flex items-center gap-1.5 px-3 py-1.5 rounded-[var(--radius-row)] bg-gold/10 text-gold-text border border-gold/25 hover:bg-gold/15 text-xs font-bold transition-colors cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                <span>إرسال إشعار تجريبي للأذكار</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Floating Save Notice */}
      {savedSuccess && (
        <div className="fixed bottom-6 left-6 z-50 flex items-center gap-2 px-4 py-2.5 rounded-[var(--radius-row)] bg-accent text-white text-xs font-bold shadow-lg">
          <Check className="w-4 h-4" />
          <span>تم حفظ الإعدادات تلقائياً بنجاح</span>
        </div>
      )}
    </div>
  );
}
