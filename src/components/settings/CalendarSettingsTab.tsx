import React, { useEffect, useState } from 'react';
import { Calendar, Sparkles, Moon } from 'lucide-react';
import { AppSettings } from '../../types';
import { DEFAULT_APP_SETTINGS } from '../../config/defaultSettings';
import {
  toArabicNumbers,
  getHijriDate,
  HIJRI_OFFSET_MIN,
  HIJRI_OFFSET_MAX,
} from '../../utils/hijri';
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

interface CalendarSettingsTabProps {
  settings: AppSettings;
  setSettings: React.Dispatch<React.SetStateAction<AppSettings>>;
  embedded?: boolean;
}

const CALENDAR_KEYS = ['hijriOffset', 'hijriNotice'] as const;

export default function CalendarSettingsTab({
  settings,
  setSettings,
  embedded = false,
}: CalendarSettingsTabProps) {
  const [expanded, setExpanded] = useState(() => createInitialExpandedState(CALENDAR_KEYS));
  const extras = useSettingsCardExtras();
  const todayHijri = getHijriDate(new Date(), settings.hijriOffset);

  useEffect(() => {
    if (!extras.focusTarget) return;
    if ((CALENDAR_KEYS as readonly string[]).includes(extras.focusTarget.cardKey)) {
      setExpanded((prev) => ({ ...prev, [extras.focusTarget!.cardKey]: true }));
    }
  }, [extras.focusTarget?.nonce, extras.focusTarget?.cardKey]);

  const handleResetCalendar = () => {
    setSettings((prev) => ({
      ...prev,
      hijriOffset: DEFAULT_APP_SETTINGS.hijriOffset,
      notifyHijriMonthStart: DEFAULT_APP_SETTINGS.notifyHijriMonthStart,
    }));
  };
  const offsetOptions = Array.from(
    { length: HIJRI_OFFSET_MAX - HIJRI_OFFSET_MIN + 1 },
    (_, i) => HIJRI_OFFSET_MIN + i
  );

  const offsetText =
    settings.hijriOffset === 0
      ? 'قياسي (٠)'
      : settings.hijriOffset > 0
      ? `+${toArabicNumbers(settings.hijriOffset)} يوم`
      : `${toArabicNumbers(settings.hijriOffset)} يوم`;

  const allExpanded = areAllCardsExpanded(expanded, CALENDAR_KEYS);

  return (
    <div id="settings-hijri-calendar" className="space-y-3" dir="rtl">
      {!embedded && (
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-[var(--radius-row)] bg-accent/10 border border-accent/20 flex items-center justify-center shrink-0">
            <Calendar className="w-4.5 h-4.5 text-accent-text" />
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-black text-text-primary">ضبط وتعديل التقويم الهجري</h2>
            <p className="text-xs text-text-muted font-medium">مواءمة التاريخ الهجري مع الرؤية الشرعية المحلية</p>
          </div>
        </div>
      )}

      <SettingGroupToolbar
        title="التقويم الهجري"
        countLabel={`${toArabicNumbers(CALENDAR_KEYS.length)} إعدادات`}
        allExpanded={allExpanded}
        onToggleAll={() => setExpanded(setAllExpandedCards(CALENDAR_KEYS, !allExpanded))}
        showEnabledFilter
        onResetSection={handleResetCalendar}
      />

      <div className="space-y-2.5">
        {extras.enabledOnly && settings.notifyHijriMonthStart === false && (
          <EmptyFilteredGroupNotice onShowAll={() => extras.setEnabledOnly(false)} />
        )}

        {/* 1. Hijri Offset Selector */}
        <SettingExpandableCard
          title="تعديل التاريخ الهجري (رؤية الهلال)"
          settingId="calendar:hijriOffset"
          valueLabel={`${toArabicNumbers(todayHijri.day)} ${todayHijri.monthName} · ${offsetText}`}
          icon={Calendar}
          iconClassName="bg-gold/10 text-gold-text border-gold/25"
          expanded={expanded.hijriOffset}
          onExpandedChange={() => setExpanded((prev) => toggleExpandedCard(prev, 'hijriOffset'))}
          description="يتم حساب اليوم استناداً لتقويم أم القرى، ويمكنك تقديمه أو تأخيره بالأيام إذا ثبتت رؤية الهلال في بلدك بخلاف التحديد الفلكي."
        >
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <span className="text-xs font-black text-gold-text tabular-nums">
                اليوم: {todayHijri.fullString}
              </span>
              <button
                id="open-interactive-hijri-btn"
                type="button"
                onClick={() => window.dispatchEvent(new CustomEvent('open-hijri-adjust'))}
                className="min-h-10 px-3 py-1.5 rounded-[var(--radius-row)] bg-surface-raised border border-line text-xs font-bold text-accent-text hover:border-accent/40 flex items-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>النافذة المرئية السريعة</span>
              </button>
            </div>

            <div className="grid grid-cols-5 gap-2">
              {offsetOptions.map((off) => {
                const isSelected = settings.hijriOffset === off;
                return (
                  <button
                    key={off}
                    type="button"
                    onClick={() => setSettings((prev) => ({ ...prev, hijriOffset: off }))}
                    className={`min-h-11 py-2.5 px-1 rounded-[var(--radius-row)] text-xs font-black tabular-nums transition-colors cursor-pointer border ${
                      isSelected
                        ? 'bg-accent text-white border-accent shadow-xs'
                        : 'bg-surface-raised text-text-secondary border-line hover:text-text-primary hover:border-accent/40'
                    }`}
                  >
                    {off === 0 ? 'قياسي' : off > 0 ? `+${toArabicNumbers(off)}` : toArabicNumbers(off)}
                  </button>
                );
              })}
            </div>
          </div>
        </SettingExpandableCard>

        {/* 2. Hijri Month Start Notifications */}
        <SettingExpandableCard
          title="تنبيهات ثبوت الهلال والمناسبات الهجرية"
          settingId="calendar:hijriNotice"
          icon={Moon}
          iconClassName="bg-gold/10 text-gold-text border-gold/25"
          checked={settings.notifyHijriMonthStart !== false}
          onToggle={(checked) => setSettings((prev) => ({ ...prev, notifyHijriMonthStart: checked }))}
          toggleId="notify-hijri-month-start-toggle"
          toggleAriaLabel="تفعيل تنبيهات ثبوت الهلال والمناسبات الهجرية"
          toggleActiveColor="bg-gold"
          expanded={expanded.hijriNotice}
          onExpandedChange={() => setExpanded((prev) => toggleExpandedCard(prev, 'hijriNotice'))}
          description="إظهار شريط تنبيه لطيف في الواجهة الرئيسية عند اقتراب هلال رمضان والأعياد وبداية الشهور للتأكد من موافقة تقويمك للرؤية الشرعية المحلية."
        />
      </div>
    </div>
  );
}
