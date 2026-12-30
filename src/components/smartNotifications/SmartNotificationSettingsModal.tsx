/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { X, Bell, Moon, BookOpen, Volume2, Clock, Check } from 'lucide-react';
import {
  SmartNotificationsSettings,
  QURAN_RECITERS,
} from '../../domain/smartNotifications/smartNotificationTypes';
import { toArabicNumbers } from '../../utils/hijri';
import { SettingExpandableCard } from '../settings/ui/SettingExpandableCard';
import { createInitialExpandedState, toggleExpandedCard } from '../settings/settingsCardState';

interface SmartNotificationSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: SmartNotificationsSettings;
  onSaveSettings: (updater: (prev: SmartNotificationsSettings) => SmartNotificationsSettings) => void;
}

const MODAL_KEYS = ['ongoing', 'reading', 'listening', 'adhkar'] as const;

export const SmartNotificationSettingsModal: React.FC<SmartNotificationSettingsModalProps> = ({
  isOpen,
  onClose,
  settings,
  onSaveSettings,
}) => {
  const [expanded, setExpanded] = useState(() => createInitialExpandedState(MODAL_KEYS));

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
                بدّل المفتاح مباشرة أو اضغط على البطاقة للتفاصيل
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
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-2.5 text-text-primary text-sm bg-surface-page">
          {/* 1. ONGOING PRAYER BAR */}
          <SettingExpandableCard
            title="شريط الصلاة الحي الدائم"
            icon={Clock}
            iconClassName="bg-info/10 text-info border-info/25"
            checked={settings.ongoingPrayerBar.enabled}
            onToggle={(checked) =>
              onSaveSettings((prev) => ({
                ...prev,
                ongoingPrayerBar: { ...prev.ongoingPrayerBar, enabled: checked },
              }))
            }
            toggleActiveColor="bg-info"
            toggleAriaLabel="شريط الصلاة الحي الدائم"
            expanded={expanded.ongoing}
            onExpandedChange={() => setExpanded((prev) => toggleExpandedCard(prev, 'ongoing'))}
            description="إشعار ثابت أعلى ستارة الهاتف يعرض العد التنازلي للصلاة القادمة والتاريخ الهجري."
          >
            <div className="flex flex-wrap gap-3 text-xs">
              <label className="flex items-center gap-2 cursor-pointer text-text-secondary font-bold">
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
              <label className="flex items-center gap-2 cursor-pointer text-text-secondary font-bold">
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
          </SettingExpandableCard>

          {/* 2. DAILY QURAN READING PORTION */}
          <SettingExpandableCard
            title="ورد القراءة اليومي المصغر"
            valueLabel={
              settings.readingPortion.enabled
                ? `مفعّل · ${toArabicNumbers(settings.readingPortion.dailyPagesGoal)} صفحات`
                : 'متوقف'
            }
            icon={BookOpen}
            checked={settings.readingPortion.enabled}
            onToggle={(checked) =>
              onSaveSettings((prev) => ({
                ...prev,
                readingPortion: { ...prev.readingPortion, enabled: checked },
              }))
            }
            toggleAriaLabel="ورد القراءة اليومي المصغر"
            expanded={expanded.reading}
            onExpandedChange={() => setExpanded((prev) => toggleExpandedCard(prev, 'reading'))}
            description="تنبيه يومي محدد برقم الصفحة والسورة لتيسير المواظبة على ختم القرآن الكريم."
          >
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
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
                  className="w-full min-h-10 p-2 rounded-[var(--radius-row)] border border-line bg-surface-raised text-text-primary font-bold"
                >
                  <option value={1}>صفحة واحدة يومياً</option>
                  <option value={2}>صفحتان يومياً (ختمة سنوية)</option>
                  <option value={4}>٤ صفحات يومياً</option>
                  <option value={10}>١٠ صفحات (نصف جزء)</option>
                  <option value={20}>٢٠ صفحة (جزء كامل)</option>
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
                      readingPortion: {
                        ...prev.readingPortion,
                        currentPage: Math.max(1, Math.min(604, Number(e.target.value))),
                      },
                    }))
                  }
                  className="w-full min-h-10 p-2 rounded-[var(--radius-row)] border border-line bg-surface-raised text-text-primary font-bold tabular-nums"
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
                  className="w-full min-h-10 p-2 rounded-[var(--radius-row)] border border-line bg-surface-raised text-text-primary font-bold tabular-nums"
                />
              </div>
            </div>
          </SettingExpandableCard>

          {/* 3. DAILY QURAN LISTENING PORTION */}
          <SettingExpandableCard
            title="ورد الاستماع القرآني اليومي"
            valueLabel={
              settings.listeningPortion.enabled
                ? `مفعّل · ${toArabicNumbers(settings.listeningPortion.versesPerPortion)} آيات`
                : 'متوقف'
            }
            icon={Volume2}
            iconClassName="bg-gold/10 text-gold-text border-gold/25"
            checked={settings.listeningPortion.enabled}
            onToggle={(checked) =>
              onSaveSettings((prev) => ({
                ...prev,
                listeningPortion: { ...prev.listeningPortion, enabled: checked },
              }))
            }
            toggleActiveColor="bg-gold"
            toggleAriaLabel="ورد الاستماع القرآني اليومي"
            expanded={expanded.listening}
            onExpandedChange={() => setExpanded((prev) => toggleExpandedCard(prev, 'listening'))}
            description="مقطع صوتي قصير للتدبر السريع بصوت قارئك المفضل."
          >
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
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
                  className="w-full min-h-10 p-2 rounded-[var(--radius-row)] border border-line bg-surface-raised text-text-primary font-bold"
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
                  className="w-full min-h-10 p-2 rounded-[var(--radius-row)] border border-line bg-surface-raised text-text-primary font-bold"
                >
                  <option value={3}>٣ آيات يومياً</option>
                  <option value={5}>٥ آيات يومياً (الموصى به)</option>
                  <option value={7}>٧ آيات يومياً</option>
                  <option value={10}>١٠ آيات يومياً</option>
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
                  className="w-full min-h-10 p-2 rounded-[var(--radius-row)] border border-line bg-surface-raised text-text-primary font-bold tabular-nums"
                />
              </div>
            </div>
          </SettingExpandableCard>

          {/* 4. CONTEXTUAL ADHKAR QUOTES */}
          <SettingExpandableCard
            title="أذكار الصباح والمساء المقتبسة"
            icon={Moon}
            iconClassName="bg-gold/10 text-gold-text border-gold/25"
            checked={settings.contextualAdhkar.includeQuotes}
            onToggle={(checked) =>
              onSaveSettings((prev) => ({
                ...prev,
                contextualAdhkar: { ...prev.contextualAdhkar, includeQuotes: checked },
              }))
            }
            toggleActiveColor="bg-gold"
            toggleAriaLabel="تضمين أذكار الصباح والمساء المقتبسة"
            expanded={expanded.adhkar}
            onExpandedChange={() => setExpanded((prev) => toggleExpandedCard(prev, 'adhkar'))}
            description="تضمين نص أول دعاء في الإشعار مباشرة للترديد السريع دون الحاجة لفتح التطبيق."
          />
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
