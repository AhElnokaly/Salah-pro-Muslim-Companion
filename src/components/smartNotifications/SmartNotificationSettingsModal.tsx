/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { X, Bell, Moon, BookOpen, Volume2, Clock, Check } from 'lucide-react';
import {
  SmartNotificationsSettings,
  QURAN_RECITERS,
} from '../../domain/smartNotifications/smartNotificationTypes';
import ToggleSwitch from '../ui/ToggleSwitch';

interface SmartNotificationSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: SmartNotificationsSettings;
  onSaveSettings: (updater: (prev: SmartNotificationsSettings) => SmartNotificationsSettings) => void;
}

export const SmartNotificationSettingsModal: React.FC<SmartNotificationSettingsModalProps> = ({
  isOpen,
  onClose,
  settings,
  onSaveSettings,
}) => {
  if (!isOpen) return null;

  return (
    <div
      id="smart-notification-settings-backdrop"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-xs"
      dir="rtl"
    >
      <div
        id="smart-notification-settings-content"
        className="relative w-full max-w-xl bg-surface-card rounded-[var(--radius-card)] shadow-2xl border border-line overflow-hidden flex flex-col max-h-[90vh]"
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-line bg-surface-raised">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-[var(--radius-row)] bg-accent/10 border border-accent/25 text-accent-text flex items-center justify-center shrink-0">
              <Bell className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-black text-text-primary">
                إعدادات الإشعارات الذكية والورد اليومي
              </h2>
              <p className="text-xs text-text-muted">
                تخصيص شريط الصلاة الدائم، ورد القراءة، وورد الاستماع
              </p>
            </div>
          </div>
          <button
            type="button"
            id="btn-close-smart-notif-settings"
            onClick={onClose}
            aria-label="إغلاق"
            className="min-h-10 min-w-10 p-1.5 rounded-[var(--radius-row)] text-text-muted hover:text-text-primary hover:bg-surface-card transition-colors flex items-center justify-center cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5 text-text-primary text-sm">
          {/* 1. ONGOING PRAYER BAR */}
          <div className="p-4 rounded-[var(--radius-row)] bg-surface-raised border border-line space-y-3">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-8 h-8 rounded-[var(--radius-row)] bg-info/10 border border-info/25 text-info flex items-center justify-center shrink-0">
                  <Clock className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <h3 className="font-black text-text-primary text-sm">
                    شريط الصلاة الحي الدائم
                  </h3>
                  <p className="text-xs text-text-muted">
                    إشعار ثابت أعلى ستارة الهاتف يعرض العد التنازلي والتاريخ الهجري
                  </p>
                </div>
              </div>
              <ToggleSwitch
                checked={settings.ongoingPrayerBar.enabled}
                onChange={(checked) =>
                  onSaveSettings((prev) => ({
                    ...prev,
                    ongoingPrayerBar: { ...prev.ongoingPrayerBar, enabled: checked },
                  }))
                }
                activeColor="bg-info"
                ariaLabel="شريط الصلاة الحي الدائم"
              />
            </div>

            {settings.ongoingPrayerBar.enabled && (
              <div className="pt-2 border-t border-line flex flex-wrap gap-4 text-xs">
                <label className="flex items-center gap-2 cursor-pointer text-text-secondary">
                  <input
                    type="checkbox"
                    checked={settings.ongoingPrayerBar.showSeconds}
                    onChange={(e) =>
                      onSaveSettings((prev) => ({
                        ...prev,
                        ongoingPrayerBar: { ...prev.ongoingPrayerBar, showSeconds: e.target.checked },
                      }))
                    }
                    className="rounded accent-info"
                  />
                  <span>عرض الثواني في العد التنازلي</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer text-text-secondary">
                  <input
                    type="checkbox"
                    checked={settings.ongoingPrayerBar.showHijriDate}
                    onChange={(e) =>
                      onSaveSettings((prev) => ({
                        ...prev,
                        ongoingPrayerBar: { ...prev.ongoingPrayerBar, showHijriDate: e.target.checked },
                      }))
                    }
                    className="rounded accent-info"
                  />
                  <span>عرض التاريخ الهجري كاملاً</span>
                </label>
              </div>
            )}
          </div>

          {/* 2. DAILY QURAN READING PORTION */}
          <div className="p-4 rounded-[var(--radius-row)] bg-surface-raised border border-line space-y-3">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-8 h-8 rounded-[var(--radius-row)] bg-accent/10 border border-accent/25 text-accent-text flex items-center justify-center shrink-0">
                  <BookOpen className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <h3 className="font-black text-text-primary text-sm">
                    ورد القراءة اليومي المصغر
                  </h3>
                  <p className="text-xs text-text-muted">
                    تنبيه يومي محدد بالصفحات والسورة
                  </p>
                </div>
              </div>
              <ToggleSwitch
                checked={settings.readingPortion.enabled}
                onChange={(checked) =>
                  onSaveSettings((prev) => ({
                    ...prev,
                    readingPortion: { ...prev.readingPortion, enabled: checked },
                  }))
                }
                ariaLabel="ورد القراءة اليومي المصغر"
              />
            </div>

            {settings.readingPortion.enabled && (
              <div className="pt-2 border-t border-line grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div>
                  <label className="block text-text-secondary mb-1 font-bold">
                    المقدار اليومي (صفحات)
                  </label>
                  <select
                    value={settings.readingPortion.dailyPagesGoal}
                    onChange={(e) =>
                      onSaveSettings((prev) => ({
                        ...prev,
                        readingPortion: { ...prev.readingPortion, dailyPagesGoal: Number(e.target.value) },
                      }))
                    }
                    className="w-full min-h-10 p-2 rounded-[var(--radius-row)] border border-line bg-surface-card text-text-primary font-bold"
                  >
                    <option value={1}>صفحة واحدة يومياً</option>
                    <option value={2}>صفحتان يومياً (ختمة سنوية)</option>
                    <option value={4}>4 صفحات يومياً</option>
                    <option value={10}>10 صفحات (نصف جزء)</option>
                    <option value={20}>20 صفحة (جزء كامل)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-text-secondary mb-1 font-bold">
                    الصفحة الحالية
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={604}
                    value={settings.readingPortion.currentPage}
                    onChange={(e) =>
                      onSaveSettings((prev) => ({
                        ...prev,
                        readingPortion: { ...prev.readingPortion, currentPage: Math.max(1, Math.min(604, Number(e.target.value))) },
                      }))
                    }
                    className="w-full min-h-10 p-2 rounded-[var(--radius-row)] border border-line bg-surface-card text-text-primary font-bold tabular-nums"
                  />
                </div>

                <div>
                  <label className="block text-text-secondary mb-1 font-bold">
                    موعد التنبيه اليومي
                  </label>
                  <input
                    type="time"
                    value={settings.readingPortion.scheduledTime}
                    onChange={(e) =>
                      onSaveSettings((prev) => ({
                        ...prev,
                        readingPortion: { ...prev.readingPortion, scheduledTime: e.target.value },
                      }))
                    }
                    className="w-full min-h-10 p-2 rounded-[var(--radius-row)] border border-line bg-surface-card text-text-primary font-bold tabular-nums"
                  />
                </div>
              </div>
            )}
          </div>

          {/* 3. DAILY QURAN LISTENING PORTION */}
          <div className="p-4 rounded-[var(--radius-row)] bg-surface-raised border border-line space-y-3">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-8 h-8 rounded-[var(--radius-row)] bg-gold/10 border border-gold/25 text-gold-text flex items-center justify-center shrink-0">
                  <Volume2 className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <h3 className="font-black text-text-primary text-sm">
                    ورد الاستماع القرآني اليومي
                  </h3>
                  <p className="text-xs text-text-muted">
                    مقطع صوتي قصير للتدبر السريع بصوت القارئ المفضل
                  </p>
                </div>
              </div>
              <ToggleSwitch
                checked={settings.listeningPortion.enabled}
                onChange={(checked) =>
                  onSaveSettings((prev) => ({
                    ...prev,
                    listeningPortion: { ...prev.listeningPortion, enabled: checked },
                  }))
                }
                activeColor="bg-gold"
                ariaLabel="ورد الاستماع القرآني اليومي"
              />
            </div>

            {settings.listeningPortion.enabled && (
              <div className="pt-2 border-t border-line grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div>
                  <label className="block text-text-secondary mb-1 font-bold">
                    القارئ المفضل
                  </label>
                  <select
                    value={settings.listeningPortion.reciterId}
                    onChange={(e) =>
                      onSaveSettings((prev) => ({
                        ...prev,
                        listeningPortion: { ...prev.listeningPortion, reciterId: e.target.value },
                      }))
                    }
                    className="w-full min-h-10 p-2 rounded-[var(--radius-row)] border border-line bg-surface-card text-text-primary font-bold"
                  >
                    {QURAN_RECITERS.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-text-secondary mb-1 font-bold">
                    عدد الآيات في المقطع
                  </label>
                  <select
                    value={settings.listeningPortion.versesPerPortion}
                    onChange={(e) =>
                      onSaveSettings((prev) => ({
                        ...prev,
                        listeningPortion: { ...prev.listeningPortion, versesPerPortion: Number(e.target.value) },
                      }))
                    }
                    className="w-full min-h-10 p-2 rounded-[var(--radius-row)] border border-line bg-surface-card text-text-primary font-bold"
                  >
                    <option value={3}>3 آيات يومياً</option>
                    <option value={5}>5 آيات يومياً (الموصى به)</option>
                    <option value={7}>7 آيات يومياً</option>
                    <option value={10}>10 آيات يومياً</option>
                  </select>
                </div>

                <div>
                  <label className="block text-text-secondary mb-1 font-bold">
                    موعد التنبيه اليومي
                  </label>
                  <input
                    type="time"
                    value={settings.listeningPortion.scheduledTime}
                    onChange={(e) =>
                      onSaveSettings((prev) => ({
                        ...prev,
                        listeningPortion: { ...prev.listeningPortion, scheduledTime: e.target.value },
                      }))
                    }
                    className="w-full min-h-10 p-2 rounded-[var(--radius-row)] border border-line bg-surface-card text-text-primary font-bold tabular-nums"
                  />
                </div>
              </div>
            )}
          </div>

          {/* 4. CONTEXTUAL ADHKAR QUOTES */}
          <div className="p-4 rounded-[var(--radius-row)] bg-surface-raised border border-line space-y-3">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-8 h-8 rounded-[var(--radius-row)] bg-gold/10 border border-gold/25 text-gold-text flex items-center justify-center shrink-0">
                  <Moon className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <h3 className="font-black text-text-primary text-sm">
                    أذكار الصباح والمساء المقتبسة
                  </h3>
                  <p className="text-xs text-text-muted">
                    تضمين نص أول دعاء في الإشعار للترديد السريع
                  </p>
                </div>
              </div>
              <ToggleSwitch
                checked={settings.contextualAdhkar.includeQuotes}
                onChange={(checked) =>
                  onSaveSettings((prev) => ({
                    ...prev,
                    contextualAdhkar: { ...prev.contextualAdhkar, includeQuotes: checked },
                  }))
                }
                activeColor="bg-gold"
                ariaLabel="تضمين أذكار الصباح والمساء المقتبسة"
              />
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-line bg-surface-raised flex items-center justify-end">
          <button
            type="button"
            id="btn-save-smart-notif-settings"
            onClick={onClose}
            className="min-h-11 flex items-center gap-2 px-5 py-2.5 rounded-[var(--radius-row)] bg-accent hover:bg-accent/90 text-white text-xs sm:text-sm font-black transition-colors cursor-pointer"
          >
            <Check className="w-4 h-4" />
            <span>حفظ الإعدادات</span>
          </button>
        </div>
      </div>
    </div>
  );
};
