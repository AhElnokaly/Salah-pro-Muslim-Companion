/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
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
  SlidersHorizontal,
  MoonStar,
  CheckCheck,
} from 'lucide-react';
import {
  SmartNotificationsSettings,
  DEFAULT_SMART_NOTIFICATIONS_SETTINGS,
  QURAN_RECITERS,
} from '../../domain/smartNotifications/smartNotificationTypes';
import {
  getSmartNotificationsSettings,
  saveSmartNotificationsSettings,
  triggerSmartNotificationTest,
  getDailyDigestSummary,
  type SmartNotificationType,
} from '../../domain/smartNotifications/smartNotificationService';
import { requestPushPermission } from '../../utils/pushNotificationService';
import { toArabicNumbers } from '../../utils/hijri';
import {
  EmptyFilteredGroupNotice,
  SettingExpandableCard,
  SettingGroupToolbar,
} from './ui/SettingExpandableCard';
import { useSettingsCardExtras } from './SettingsContext';
import {
  areAllCardsExpanded,
  createInitialExpandedState,
  setAllExpandedCards,
  toggleExpandedCard,
} from './settingsCardState';

interface SmartNotificationsSettingsTabProps {
  embedded?: boolean;
}

const DELIVERY_KEYS = ['separateChannels', 'dailyDigest', 'autoSuppress', 'quietHours'] as const;
const CHANNEL_KEYS = ['ongoingPrayerBar', 'readingPortion', 'listeningPortion', 'contextualAdhkar'] as const;
const ALL_KEYS = [...DELIVERY_KEYS, ...CHANNEL_KEYS] as const;

export default function SmartNotificationsSettingsTab({ embedded = false }: SmartNotificationsSettingsTabProps) {
  const [settings, setSettings] = useState<SmartNotificationsSettings>(() => getSmartNotificationsSettings());
  const [expanded, setExpanded] = useState(() => createInitialExpandedState(ALL_KEYS));
  const extras = useSettingsCardExtras();
  const [savedSuccess, setSavedSuccess] = useState(false);

  useEffect(() => {
    if (!extras.focusTarget) return;
    if ((ALL_KEYS as readonly string[]).includes(extras.focusTarget.cardKey)) {
      setExpanded((prev) => ({ ...prev, [extras.focusTarget!.cardKey]: true }));
    }
  }, [extras.focusTarget?.nonce, extras.focusTarget?.cardKey]);

  const handleResetDeliveryGroup = () => {
    setSettings((prev) => {
      const next = {
        ...prev,
        deliveryControl: { ...DEFAULT_SMART_NOTIFICATIONS_SETTINGS.deliveryControl },
      };
      saveSmartNotificationsSettings(next);
      return next;
    });
  };

  const handleResetChannelsGroup = () => {
    setSettings((prev) => {
      const next = {
        ...prev,
        ongoingPrayerBar: { ...DEFAULT_SMART_NOTIFICATIONS_SETTINGS.ongoingPrayerBar },
        readingPortion: {
          ...DEFAULT_SMART_NOTIFICATIONS_SETTINGS.readingPortion,
          currentPage: prev.readingPortion.currentPage,
          streakDays: prev.readingPortion.streakDays,
        },
        listeningPortion: {
          ...DEFAULT_SMART_NOTIFICATIONS_SETTINGS.listeningPortion,
          surahNumber: prev.listeningPortion.surahNumber,
          startAyah: prev.listeningPortion.startAyah,
        },
        contextualAdhkar: { ...DEFAULT_SMART_NOTIFICATIONS_SETTINGS.contextualAdhkar },
      };
      saveSmartNotificationsSettings(next);
      return next;
    });
  };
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

  const handleTestNotification = async (type: SmartNotificationType) => {
    const success = await triggerSmartNotificationTest(type, settings);
    if (success) {
      setTestStatus('تم إرسال الإشعار التجريبي بنجاح إلى هاتفك');
    } else {
      setTestStatus('تعذر إرسال الإشعار، يرجى تفعيل إذن الإشعارات.');
    }
    setTimeout(() => setTestStatus(null), 3500);
  };

  const digestPreview = getDailyDigestSummary(settings);
  const allExpanded = areAllCardsExpanded(expanded, ALL_KEYS);

  const deliveryAllExpanded = areAllCardsExpanded(expanded, DELIVERY_KEYS);
  const channelsAllExpanded = areAllCardsExpanded(expanded, CHANNEL_KEYS);
  const deliveryEnabledCount = [
    settings.deliveryControl.separateChannels,
    settings.deliveryControl.dailyDigestEnabled,
    settings.deliveryControl.autoSuppressCompleted,
    settings.deliveryControl.quietHoursEnabled,
  ].filter(Boolean).length;
  const channelsEnabledCount = [
    settings.ongoingPrayerBar.enabled,
    settings.readingPortion.enabled,
    settings.listeningPortion.enabled,
    settings.contextualAdhkar.enabled,
  ].filter(Boolean).length;

  return (
    <div
      id="smart-notifications-settings-tab-root"
      className="space-y-4 text-right"
      dir="rtl"
    >
      {/* Title & Header */}
      {!embedded ? (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-[var(--radius-card)] bg-surface-card border border-line">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-[var(--radius-row)] bg-accent/10 border border-accent/20 text-accent-text flex items-center justify-center shrink-0">
              <Bell className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2 className="text-base sm:text-lg font-black text-text-primary">
                الإشعارات الذكية والورد اليومي
              </h2>
              <p className="text-xs text-text-muted mt-0.5 font-medium">
                بدّل المفتاح مباشرة أو اضغط على البطاقة للتفاصيل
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
          <span className="text-xs font-bold text-text-muted">اضغط على أي بطاقة لعرض الشرح وضبط المواعيد</span>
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

      {/* Group 1: Delivery Control & Anti-Spam */}
      <section className="space-y-2.5">
        <SettingGroupToolbar
          title="تنظيم الإشعارات وتقليل الإزعاج"
          countLabel={`${toArabicNumbers(deliveryEnabledCount)} من ${toArabicNumbers(DELIVERY_KEYS.length)} مفعّلة`}
          allExpanded={deliveryAllExpanded}
          showEnabledFilter
          onResetSection={handleResetDeliveryGroup}
          onToggleAll={() =>
            setExpanded((prev) => ({
              ...prev,
              ...setAllExpandedCards(DELIVERY_KEYS, !deliveryAllExpanded),
            }))
          }
        />

        {extras.enabledOnly && deliveryEnabledCount === 0 && (
          <EmptyFilteredGroupNotice onShowAll={() => extras.setEnabledOnly(false)} />
        )}

        {/* Separate Channels */}
        <SettingExpandableCard
          title="فصل القنوات (الأذان فوري والباقي هادئ)"
          settingId="smart:separateChannels"
          icon={SlidersHorizontal}
          checked={settings.deliveryControl.separateChannels}
          onToggle={(checked) =>
            updateSetting('deliveryControl', (prev) => ({
              ...prev,
              separateChannels: checked,
            }))
          }
          toggleId="toggle-separate-channels"
          toggleAriaLabel="تفعيل فصل قنوات الإشعارات"
          expanded={expanded.separateChannels}
          onExpandedChange={() => setExpanded((prev) => toggleExpandedCard(prev, 'separateChannels'))}
          description="تبقى تنبيهات الصلاة والمنبهات فورية دائماً ولا تخضع للحد اليومي أو ساعات الهدوء، بينما تُنظّم التذكيرات الاختيارية بهدوء."
        />

        {/* Daily Digest */}
        <SettingExpandableCard
          title="ملخص يومي واحد بدل التنبيهات المتفرقة"
          settingId="smart:dailyDigest"
          valueLabel={
            settings.deliveryControl.dailyDigestEnabled
              ? `مفعّل · ${toArabicNumbers(settings.deliveryControl.dailyDigestTime)}`
              : 'متوقف'
          }
          icon={Bell}
          checked={settings.deliveryControl.dailyDigestEnabled}
          onToggle={(checked) =>
            updateSetting('deliveryControl', (prev) => ({
              ...prev,
              dailyDigestEnabled: checked,
            }))
          }
          toggleId="toggle-daily-digest"
          toggleAriaLabel="تفعيل الملخص اليومي الموحد"
          expanded={expanded.dailyDigest}
          onExpandedChange={() => setExpanded((prev) => toggleExpandedCard(prev, 'dailyDigest'))}
          description="رسالة واحدة يومياً تجمع الأذكار وورد القراءة والاستماع في موعد مناسب بدون تكرار أو إزعاج."
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 p-3 rounded-[var(--radius-row)] bg-surface-raised border border-line text-xs">
            <div className="min-w-0 flex-1 space-y-0.5">
              <span className="font-bold text-text-primary block truncate">
                {digestPreview.body}
              </span>
              <span className="text-[11px] text-text-muted font-medium tabular-nums block">
                موعد الملخص اليومي: {toArabicNumbers(settings.deliveryControl.dailyDigestTime)}
              </span>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <input
                type="time"
                aria-label="موعد الملخص اليومي"
                value={settings.deliveryControl.dailyDigestTime}
                onChange={(e) =>
                  updateSetting('deliveryControl', (prev) => ({
                    ...prev,
                    dailyDigestTime: e.target.value,
                  }))
                }
                className="min-h-10 px-2.5 py-1 rounded-lg border border-line bg-surface-card font-bold tabular-nums text-text-primary text-xs outline-none focus:ring-2 focus:ring-accent/40"
              />
              <button
                type="button"
                onClick={() => handleTestNotification('daily_digest')}
                className="min-h-10 px-3 py-1 rounded-lg bg-accent/12 hover:bg-accent/20 text-accent-text border border-accent/25 font-bold cursor-pointer flex items-center gap-1 whitespace-nowrap"
              >
                <Send className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>معاينة</span>
              </button>
            </div>
          </div>
        </SettingExpandableCard>

        {/* Smart Auto-Suppression */}
        <SettingExpandableCard
          title="إسكات تلقائي ذكي للمنجَز"
          settingId="smart:autoSuppress"
          icon={CheckCheck}
          checked={settings.deliveryControl.autoSuppressCompleted}
          onToggle={(checked) =>
            updateSetting('deliveryControl', (prev) => ({
              ...prev,
              autoSuppressCompleted: checked,
            }))
          }
          toggleId="toggle-auto-suppress"
          toggleAriaLabel="تفعيل الإسكات التلقائي للمهام المنجزة"
          expanded={expanded.autoSuppress}
          onExpandedChange={() => setExpanded((prev) => toggleExpandedCard(prev, 'autoSuppress'))}
          description="يتجنب التطبيق إرسال تذكير بورد أو ذكر أو صلاة قمت بتوثيق إنجازها اليوم بالفعل."
        />

        {/* Quiet Hours + Daily Cap */}
        <SettingExpandableCard
          title="ساعات الهدوء والحد اليومي الاختياري"
          settingId="smart:quietHours"
          valueLabel={
            settings.deliveryControl.quietHoursEnabled
              ? `مفعّل · حد ${toArabicNumbers(settings.deliveryControl.maxDailyOptional)} يومياً`
              : `متوقف · حد ${toArabicNumbers(settings.deliveryControl.maxDailyOptional)} يومياً`
          }
          icon={MoonStar}
          iconClassName="bg-gold/10 text-gold-text border-gold/25"
          checked={settings.deliveryControl.quietHoursEnabled}
          onToggle={(checked) =>
            updateSetting('deliveryControl', (prev) => ({
              ...prev,
              quietHoursEnabled: checked,
            }))
          }
          toggleId="toggle-quiet-hours"
          toggleActiveColor="bg-gold"
          toggleAriaLabel="تفعيل ساعات الهدوء"
          expanded={expanded.quietHours}
          onExpandedChange={() => setExpanded((prev) => toggleExpandedCard(prev, 'quietHours'))}
          description="إيقاف التذكيرات الاختيارية وقت النوم مع تحديد سقف واضح لعددها يومياً."
        >
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
            <div>
              <label className="block text-text-secondary mb-1 font-bold">
                بداية الهدوء
              </label>
              <input
                type="time"
                value={settings.deliveryControl.quietHoursStart}
                onChange={(e) =>
                  updateSetting('deliveryControl', (prev) => ({
                    ...prev,
                    quietHoursStart: e.target.value,
                  }))
                }
                className="w-full min-h-10 p-2 rounded-[var(--radius-row)] border border-line bg-surface-raised font-bold tabular-nums text-text-primary outline-none focus:ring-2 focus:ring-accent/40"
              />
            </div>
            <div>
              <label className="block text-text-secondary mb-1 font-bold">
                نهاية الهدوء
              </label>
              <input
                type="time"
                value={settings.deliveryControl.quietHoursEnd}
                onChange={(e) =>
                  updateSetting('deliveryControl', (prev) => ({
                    ...prev,
                    quietHoursEnd: e.target.value,
                  }))
                }
                className="w-full min-h-10 p-2 rounded-[var(--radius-row)] border border-line bg-surface-raised font-bold tabular-nums text-text-primary outline-none focus:ring-2 focus:ring-accent/40"
              />
            </div>
            <div>
              <label className="block text-text-secondary mb-1 font-bold">
                أقصى عدد اختياري يومياً
              </label>
              <div className="grid grid-cols-4 gap-1.5">
                {([1, 2, 3, 5] as const).map((cap) => {
                  const active = settings.deliveryControl.maxDailyOptional === cap;
                  return (
                    <button
                      key={cap}
                      type="button"
                      onClick={() =>
                        updateSetting('deliveryControl', (prev) => ({
                          ...prev,
                          maxDailyOptional: cap,
                        }))
                      }
                      className={`min-h-10 rounded-[var(--radius-row)] border text-xs font-black tabular-nums cursor-pointer transition-colors ${
                        active
                          ? 'bg-accent border-accent text-white'
                          : 'bg-surface-raised border-line text-text-secondary hover:text-text-primary'
                      }`}
                    >
                      {toArabicNumbers(cap)}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </SettingExpandableCard>
      </section>

      {/* Group 2: Smart Notification Channels */}
      <section className="space-y-2.5">
        <SettingGroupToolbar
          title="قنوات الأوراد والتنبيهات الذكية"
          countLabel={`${toArabicNumbers(channelsEnabledCount)} من ${toArabicNumbers(CHANNEL_KEYS.length)} مفعّلة`}
          allExpanded={channelsAllExpanded}
          showEnabledFilter
          onResetSection={handleResetChannelsGroup}
          onToggleAll={() =>
            setExpanded((prev) => ({
              ...prev,
              ...setAllExpandedCards(CHANNEL_KEYS, !channelsAllExpanded),
            }))
          }
        />

        {extras.enabledOnly && channelsEnabledCount === 0 && (
          <EmptyFilteredGroupNotice onShowAll={() => extras.setEnabledOnly(false)} />
        )}

        {/* 1. ONGOING PRAYER BAR */}
        <SettingExpandableCard
          title="شريط الصلاة الحي الدائم"
          settingId="smart:ongoingPrayerBar"
          valueLabel={
            settings.ongoingPrayerBar.enabled
              ? `مفعّل · ${settings.ongoingPrayerBar.showSeconds ? 'مع الثواني' : 'بالدقائق'}`
              : 'متوقف'
          }
          icon={Clock}
          iconClassName="bg-info/10 text-info border-info/25"
          checked={settings.ongoingPrayerBar.enabled}
          onToggle={(checked) =>
            updateSetting('ongoingPrayerBar', (prev) => ({
              ...prev,
              enabled: checked,
            }))
          }
          toggleId="toggle-ongoing-bar-setting"
          toggleActiveColor="bg-info"
          toggleAriaLabel="تفعيل شريط الصلاة الحي الدائم"
          expanded={expanded.ongoingPrayerBar}
          onExpandedChange={() => setExpanded((prev) => toggleExpandedCard(prev, 'ongoingPrayerBar'))}
          description="إشعار مستمر في ستارة الهاتف وشاشة القفل يعرض الصلاة القادمة وعدها التنازلي الحي والتاريخ الهجري."
        >
          <div className="space-y-3">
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
                <span className="font-bold text-text-primary">عرض الثواني في العد التنازلي</span>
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
                <span className="font-bold text-text-primary">عرض التاريخ الهجري كاملاً</span>
              </label>
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => handleTestNotification('ongoing_prayer')}
                className="min-h-10 flex items-center gap-1.5 px-3 py-1.5 rounded-[var(--radius-row)] bg-info/10 text-info border border-info/25 hover:bg-info/15 text-xs font-bold transition-colors cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                <span>إرسال إشعار تجريبي</span>
              </button>
            </div>
          </div>
        </SettingExpandableCard>

        {/* 2. DAILY QURAN READING PORTION */}
        <SettingExpandableCard
          title="ورد القراءة اليومي المصغر"
          settingId="smart:readingPortion"
          valueLabel={
            settings.readingPortion.enabled
              ? `مفعّل · ${toArabicNumbers(settings.readingPortion.dailyPagesGoal)} صفحات · ${toArabicNumbers(settings.readingPortion.scheduledTime)}`
              : 'متوقف'
          }
          icon={BookOpen}
          checked={settings.readingPortion.enabled}
          onToggle={(checked) =>
            updateSetting('readingPortion', (prev) => ({
              ...prev,
              enabled: checked,
            }))
          }
          toggleId="toggle-reading-portion-setting"
          toggleAriaLabel="تفعيل ورد القراءة اليومي المصغر"
          expanded={expanded.readingPortion}
          onExpandedChange={() => setExpanded((prev) => toggleExpandedCard(prev, 'readingPortion'))}
          description="تنبيه يومي يحدد لك أرقام الصفحات بدقة وسورة التلاوة لتختم القرآن الكريم في موعدك."
        >
          <div className="space-y-3">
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
                  الصفحة الحالية (١ - ٦٠٤)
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

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
              <div className="flex items-center gap-2 text-xs font-bold text-gold-text tabular-nums">
                <Flame className="w-4 h-4 shrink-0" />
                <span>
                  رصيد التزامك المتواصل: {toArabicNumbers(settings.readingPortion.streakDays || 0)} أيام
                </span>
              </div>
              <button
                type="button"
                onClick={() => handleTestNotification('reading')}
                className="min-h-10 flex items-center gap-1.5 px-3 py-1.5 rounded-[var(--radius-row)] bg-accent/10 text-accent-text border border-accent/25 hover:bg-accent/15 text-xs font-bold transition-colors cursor-pointer self-start sm:self-auto"
              >
                <Send className="w-3.5 h-3.5" />
                <span>إرسال إشعار تجريبي</span>
              </button>
            </div>
          </div>
        </SettingExpandableCard>

        {/* 3. DAILY QURAN LISTENING PORTION */}
        <SettingExpandableCard
          title="ورد الاستماع القرآني اليومي"
          settingId="smart:listeningPortion"
          valueLabel={
            settings.listeningPortion.enabled
              ? `مفعّل · ${toArabicNumbers(settings.listeningPortion.versesPerPortion)} آيات · ${toArabicNumbers(settings.listeningPortion.scheduledTime)}`
              : 'متوقف'
          }
          icon={Volume2}
          iconClassName="bg-gold/10 text-gold-text border-gold/25"
          checked={settings.listeningPortion.enabled}
          onToggle={(checked) =>
            updateSetting('listeningPortion', (prev) => ({
              ...prev,
              enabled: checked,
            }))
          }
          toggleId="toggle-listening-portion-setting"
          toggleActiveColor="bg-gold"
          toggleAriaLabel="تفعيل ورد الاستماع القرآني اليومي"
          expanded={expanded.listeningPortion}
          onExpandedChange={() => setExpanded((prev) => toggleExpandedCard(prev, 'listeningPortion'))}
          description="مقطع صوتي قصير للتدبر اليومي السريع بصوت قارئك المفضل."
        >
          <div className="space-y-3">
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

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => handleTestNotification('listening')}
                className="min-h-10 flex items-center gap-1.5 px-3 py-1.5 rounded-[var(--radius-row)] bg-gold/10 text-gold-text border border-gold/25 hover:bg-gold/15 text-xs font-bold transition-colors cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                <span>إرسال إشعار تجريبي</span>
              </button>
            </div>
          </div>
        </SettingExpandableCard>

        {/* 4. CONTEXTUAL MORNING & EVENING ADHKAR */}
        <SettingExpandableCard
          title="أذكار الصباح والمساء المقتبسة"
          settingId="smart:contextualAdhkar"
          valueLabel={
            settings.contextualAdhkar.enabled
              ? `مفعّل · ${toArabicNumbers(settings.contextualAdhkar.morningTime)} / ${toArabicNumbers(settings.contextualAdhkar.eveningTime)}`
              : 'متوقف'
          }
          icon={Moon}
          iconClassName="bg-gold/10 text-gold-text border-gold/25"
          checked={settings.contextualAdhkar.enabled}
          onToggle={(checked) =>
            updateSetting('contextualAdhkar', (prev) => ({
              ...prev,
              enabled: checked,
            }))
          }
          toggleId="toggle-adhkar-portion-setting"
          toggleActiveColor="bg-gold"
          toggleAriaLabel="تفعيل أذكار الصباح والمساء المقتبسة"
          expanded={expanded.contextualAdhkar}
          onExpandedChange={() => setExpanded((prev) => toggleExpandedCard(prev, 'contextualAdhkar'))}
          description="تضمين نص أول دعاء في الإشعار مباشرة (مثل «أمسينا وأمسى الملك لله») للترديد الفوري بدون فتح التطبيق."
        >
          <div className="space-y-3">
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
                تضمين نص الدعاء في الإشعار للترديد السريع
              </span>
            </label>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => handleTestNotification('adhkar')}
                className="min-h-10 flex items-center gap-1.5 px-3 py-1.5 rounded-[var(--radius-row)] bg-gold/10 text-gold-text border border-gold/25 hover:bg-gold/15 text-xs font-bold transition-colors cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                <span>إرسال إشعار تجريبي</span>
              </button>
            </div>
          </div>
        </SettingExpandableCard>
      </section>

      {/* Subtle Bottom Expand/Collapse All trigger when scrolling */}
      <div className="flex justify-center pt-1">
        <button
          type="button"
          onClick={() => setExpanded(setAllExpandedCards(ALL_KEYS, !allExpanded))}
          className="min-h-9 px-3 text-[11px] font-bold text-text-muted hover:text-accent-text cursor-pointer transition-colors"
        >
          {allExpanded ? 'طي جميع بطاقات الإشعارات' : 'توسيع جميع بطاقات الإشعارات'}
        </button>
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
