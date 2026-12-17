import React from 'react';
import { Calendar, Sparkles, Moon } from 'lucide-react';
import { AppSettings } from '../../types';
import {
  toArabicNumbers,
  getHijriDate,
  HIJRI_OFFSET_MIN,
  HIJRI_OFFSET_MAX,
} from '../../utils/hijri';
import ToggleSwitch from '../ui/ToggleSwitch';

interface CalendarSettingsTabProps {
  settings: AppSettings;
  setSettings: React.Dispatch<React.SetStateAction<AppSettings>>;
  embedded?: boolean;
}

export default function CalendarSettingsTab({
  settings,
  setSettings,
  embedded = false,
}: CalendarSettingsTabProps) {
  const todayHijri = getHijriDate(new Date(), settings.hijriOffset);
  const offsetOptions = Array.from(
    { length: HIJRI_OFFSET_MAX - HIJRI_OFFSET_MIN + 1 },
    (_, i) => HIJRI_OFFSET_MIN + i
  );

  return (
    <div id="settings-hijri-calendar" className="space-y-4" dir="rtl">
      {!embedded && (
        <>
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-[var(--radius-row)] bg-accent/10 border border-accent/20 flex items-center justify-center shrink-0">
              <Calendar className="w-4.5 h-4.5 text-accent-text" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-black text-text-primary">ضبط وتعديل التقويم الهجري</h2>
              <p className="text-xs text-text-muted font-medium">مواءمة التاريخ الهجري مع الرؤية الشرعية المحلية</p>
            </div>
          </div>

          {/* Today Hijri Summary Card */}
          <div className="bg-surface-card rounded-[var(--radius-card)] p-5 text-center space-y-3 border border-line">
            <div className="w-11 h-11 rounded-[var(--radius-row)] bg-gold/10 border border-gold/25 flex items-center justify-center mx-auto">
              <Sparkles className="w-5 h-5 text-gold-text" />
            </div>
            <div className="space-y-1">
              <span className="text-[11px] text-text-muted font-bold block">
                التاريخ الهجري لليوم
              </span>
              <h3 className="text-xl font-black text-gold-text tabular-nums">
                {todayHijri.fullString}
              </h3>
              <p className="text-xs text-text-secondary font-medium leading-relaxed max-w-md mx-auto">
                يتم حساب اليوم استناداً لتقويم أم القرى، ويمكنك تعديله بحسب رؤية الهلال المحلية في بلدك.
              </p>
            </div>
          </div>
        </>
      )}

      {/* Hijri Adjustment Selector */}
      <div className="bg-surface-card rounded-[var(--radius-card)] p-4 sm:p-5 border border-line space-y-4">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="space-y-0.5">
            <h3 className="text-sm font-black text-text-primary flex items-center gap-2">
              <Calendar className="w-4 h-4 text-gold-text shrink-0" />
              <span>التقويم الهجري ورؤية الهلال</span>
            </h3>
            {embedded && (
              <p className="text-xs font-black text-gold-text tabular-nums">
                اليوم: {todayHijri.fullString}
              </p>
            )}
          </div>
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
        <p className="text-xs text-text-muted leading-relaxed font-medium">
          اختر الفارق بالأيام إذا ثبتت رؤية الهلال في بلدك بخلاف التحديد الفلكي:
        </p>

        <div className="grid grid-cols-5 gap-2 pt-1">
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
                {off === 0 ? 'قياسي (٠)' : off > 0 ? `+${toArabicNumbers(off)} يوم` : `${toArabicNumbers(off)} يوم`}
              </button>
            );
          })}
        </div>
      </div>

      {/* Smart Seasonal Transition Banner Toggle */}
      <div className="bg-surface-card rounded-[var(--radius-card)] p-4 sm:p-5 border border-line">
        <div className="flex items-center justify-between gap-3">
          <div className="space-y-1 flex-1 min-w-0">
            <span className="text-sm font-black text-text-primary flex items-center gap-1.5">
              <Moon className="w-4 h-4 text-gold-text shrink-0" />
              <span>تنبيهات ثبوت الهلال والمناسبات الهجرية</span>
            </span>
            <p className="text-xs text-text-muted leading-relaxed font-medium">
              إظهار شريط تنبيه لطيف في الواجهة الرئيسية عند اقتراب هلال رمضان والأعياد وبداية الشهور للتأكد من موافقة تقويمك للرؤية الشرعية المحلية.
            </p>
          </div>
          <ToggleSwitch
            id="notify-hijri-month-start-toggle"
            checked={settings.notifyHijriMonthStart !== false}
            onChange={(checked) => setSettings((prev) => ({ ...prev, notifyHijriMonthStart: checked }))}
            ariaLabel="تفعيل تنبيهات ثبوت الهلال والمناسبات الهجرية"
          />
        </div>
      </div>
    </div>
  );
}
