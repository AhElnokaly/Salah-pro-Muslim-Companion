import React from 'react';
import { Sliders, User, Sparkles, Heart, Minus, Plus } from 'lucide-react';
import { AppSettings, PrayerName } from '../../types';
import { toArabicNumbers } from '../../utils/hijri';

interface PrayerSettingsTabProps {
  settings: AppSettings;
  setSettings: React.Dispatch<React.SetStateAction<AppSettings>>;
  embedded?: boolean;
}

export default function PrayerSettingsTab({
  settings,
  setSettings,
  embedded = false,
}: PrayerSettingsTabProps) {
  const handleUpdateOffset = (prayer: PrayerName | 'Sunrise', amount: number) => {
    const currentOffsets = settings.prayerOffsets || {
      Fajr: 0,
      Sunrise: 0,
      Dhuhr: 0,
      Asr: 0,
      Maghrib: 0,
      Isha: 0,
    };
    const updatedOffsets = {
      ...currentOffsets,
      [prayer]: (currentOffsets[prayer as PrayerName] || 0) + amount,
    };
    setSettings((prev) => ({
      ...prev,
      prayerOffsets: updatedOffsets,
    }));
  };

  return (
    <div className="space-y-4" dir="rtl">
      {!embedded && (
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-[var(--radius-row)] bg-accent/10 border border-accent/20 flex items-center justify-center shrink-0">
            <Sliders className="w-4.5 h-4.5 text-accent-text" />
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-black text-text-primary">إعدادات الصلاة والمذهب</h2>
            <p className="text-xs text-text-muted font-medium">طريقة الحساب الفلكي، مذهب العصر، ومستند الرخصة</p>
          </div>
        </div>
      )}

      {/* Calc Method, Madhab, and Gender Card */}
      <div className="bg-surface-card rounded-[var(--radius-card)] p-4 sm:p-5 border border-line space-y-5">
        {/* Personal Name Field */}
        <div className="space-y-2 pb-4 border-b border-line">
          <label
            htmlFor="user-name-input"
            className="text-xs font-black text-text-secondary block"
          >
            اسمك الشخصي (اختياري)
          </label>
          <input
            id="user-name-input"
            type="text"
            value={settings.userName || ''}
            onChange={(e) =>
              setSettings((prev) => ({
                ...prev,
                userName: e.target.value,
              }))
            }
            placeholder="مثلاً: أحمد أو سارة"
            maxLength={24}
            className="w-full min-h-11 bg-surface-raised border border-line text-text-primary placeholder:text-text-muted rounded-[var(--radius-row)] px-4 py-2.5 text-xs font-bold outline-none focus:ring-2 focus:ring-accent/40"
          />
          <p className="text-[11px] text-text-muted font-medium">
            يُستخدم فقط لمخاطبتك بلطف في التحية والتذكيرات الشخصية داخل التطبيق.
          </p>
        </div>

        {/* Calculation Method Selection */}
        <div className="space-y-2">
          <label
            htmlFor="calc-method-select"
            className="text-xs font-black text-text-secondary block"
          >
            طريقة الحساب الرياضي للمواقيت
          </label>
          <select
            id="calc-method-select"
            value={settings.calcMethod}
            onChange={(e) => setSettings((prev) => ({ ...prev, calcMethod: e.target.value }))}
            className="w-full min-h-11 bg-surface-raised border border-line text-text-primary rounded-[var(--radius-row)] px-4 py-2.5 text-xs font-bold outline-none focus:ring-2 focus:ring-accent/40 cursor-pointer"
          >
            <option value="Egypt">الهيئة المصرية العامة للمساحة</option>
            <option value="UmmAlQura">جامعة أم القرى (مكة المكرمة)</option>
            <option value="MWL">رابطة العالم الإسلامي</option>
            <option value="ISNA">الجمعية الإسلامية لأمريكا الشمالية (ISNA)</option>
            <option value="Karachi">جامعة العلوم الإسلامية بكراتشي</option>
            <option value="Tehran">معهد الجيوفيزياء بجامعة طهران</option>
            <option value="Gulf">منطقة الخليج العربي</option>
          </select>
          <p className="text-[11px] text-text-muted font-medium">
            تغيير طريقة الحساب يؤثر على أوقات الفجر والظهر والعشاء تلقائياً بناءً على الموقع.
          </p>
        </div>

        {/* Asr Madhab Selection */}
        <div className="space-y-2 pt-3 border-t border-line">
          <label className="text-xs font-black text-text-secondary block">مذهب صلاة العصر</label>
          <div className="grid grid-cols-2 gap-2.5">
            {[
              { id: 'standard', title: 'الجمهور', desc: 'الشافعي، المالكي، الحنبلي' },
              { id: 'hanafi', title: 'المذهب الحنفي', desc: 'عند مثل الظل الثاني للشيء' },
            ].map((item) => {
              const isSelected = settings.madhab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSettings((prev) => ({ ...prev, madhab: item.id as AppSettings['madhab'] }))}
                  className={`min-h-11 p-3.5 rounded-[var(--radius-row)] border text-right transition-colors cursor-pointer flex flex-col justify-between ${
                    isSelected
                      ? 'border-accent bg-accent/10 text-accent-text'
                      : 'border-line bg-surface-raised text-text-secondary hover:text-text-primary'
                  }`}
                >
                  <span className="text-xs font-black">{item.title}</span>
                  <span className="text-[11px] text-text-muted font-medium mt-1">{item.desc}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Gender Selection Section (Single Source of Truth) */}
        <div className="space-y-2.5 pt-3 border-t border-line">
          <label className="text-xs font-black text-text-secondary block">
            جنس ومستند المستخدم (لحساب الرخصة والعذر الشرعي)
          </label>
          <div className="grid grid-cols-2 gap-2.5">
            {[
              { id: 'male' as const, title: 'ذكر', desc: 'الحساب العادي للفرائض والسنن', Icon: User },
              { id: 'female' as const, title: 'أنثى', desc: 'يتيح تسجيل الأعذار الشرعية (الرخص)', Icon: Heart },
            ].map((item) => {
              const Icon = item.Icon;
              const isSelected = (settings.gender || 'male') === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSettings((prev) => ({ ...prev, gender: item.id }))}
                  className={`min-h-11 p-3.5 rounded-[var(--radius-row)] border text-right transition-colors cursor-pointer flex flex-col justify-between gap-1 ${
                    isSelected
                      ? 'border-accent bg-accent/10 text-accent-text'
                      : 'border-line bg-surface-raised text-text-secondary hover:text-text-primary'
                  }`}
                >
                  <span className="text-xs font-black flex items-center gap-1.5">
                    <Icon className="w-3.5 h-3.5 shrink-0" />
                    <span>{item.title}</span>
                  </span>
                  <span className="text-[11px] text-text-muted font-medium">{item.desc}</span>
                </button>
              );
            })}
          </div>

          {settings.gender === 'female' && (
            <div className="p-3 bg-accent/10 border border-accent/25 rounded-[var(--radius-row)] text-xs text-text-primary leading-relaxed font-medium flex items-start gap-2 text-right">
              <Sparkles className="w-4 h-4 text-accent-text shrink-0 mt-0.5" />
              <span>
                <strong>رخصة العذر الشرعي مفعّلة:</strong> يتيح لكِ التطبيق تسجيل صلواتكِ كـ «عذر شرعي رخصة» في لوحة التحكم أثناء أيام العذر دون التأثير سلباً على نسب الإتمام أو تتابع السلاسل الإيمانية.
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Manual Prayer Offsets Adjust */}
      <div className="bg-surface-card rounded-[var(--radius-card)] p-4 sm:p-5 border border-line space-y-4">
        <div className="flex items-center gap-2">
          <Sliders className="w-4 h-4 text-accent-text shrink-0" />
          <h3 className="text-sm font-black text-text-primary">التعديل اليدوي للمواقيت (بالدقائق)</h3>
        </div>
        <p className="text-xs text-text-muted leading-relaxed font-medium">
          إذا لاحظت اختلافاً بسيطاً عن التوقيت المحلي لمدينتك، يمكنك زيادة الدقائق أو إنقاصها لكل صلاة بشكل مستقل ليتطابق تماماً.
        </p>

        <div className="space-y-2.5 pt-1">
          {(['Fajr', 'Sunrise', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'] as (PrayerName | 'Sunrise')[]).map((prayer) => {
            const arabicName =
              prayer === 'Fajr'
                ? 'الفجر'
                : prayer === 'Sunrise'
                ? 'الشروق'
                : prayer === 'Dhuhr'
                ? 'الظهر'
                : prayer === 'Asr'
                ? 'العصر'
                : prayer === 'Maghrib'
                ? 'المغرب'
                : 'العشاء';

            const val = (settings.prayerOffsets && settings.prayerOffsets[prayer as PrayerName]) || 0;

            return (
              <div
                key={prayer}
                className="flex items-center justify-between px-3.5 py-2.5 bg-surface-raised rounded-[var(--radius-row)] border border-line"
              >
                <span className="text-xs font-black text-text-primary">{arabicName}</span>
                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => handleUpdateOffset(prayer, -1)}
                    aria-label={`إنقاص دقيقة من توقيت صلاة ${arabicName}`}
                    className="w-10 h-10 rounded-[var(--radius-row)] bg-surface-card hover:bg-surface-page border border-line text-text-primary font-black flex items-center justify-center cursor-pointer transition-colors"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span
                    className={`text-xs font-black tabular-nums min-w-12 text-center whitespace-nowrap ${
                      val > 0
                        ? 'text-accent-text'
                        : val < 0
                        ? 'text-danger'
                        : 'text-text-muted'
                    }`}
                  >
                    {val > 0 ? `+${toArabicNumbers(val)}` : val === 0 ? '٠' : toArabicNumbers(val)} د
                  </span>
                  <button
                    type="button"
                    onClick={() => handleUpdateOffset(prayer, 1)}
                    aria-label={`زيادة دقيقة إلى توقيت صلاة ${arabicName}`}
                    className="w-10 h-10 rounded-[var(--radius-row)] bg-surface-card hover:bg-surface-page border border-line text-text-primary font-black flex items-center justify-center cursor-pointer transition-colors"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
