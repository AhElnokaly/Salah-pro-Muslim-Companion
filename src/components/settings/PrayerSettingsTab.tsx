import React, { useEffect, useState } from 'react';
import { Sliders, User, Sparkles, Heart, Minus, Plus, Calculator, Clock } from 'lucide-react';
import { AppSettings, PrayerName } from '../../types';
import { DEFAULT_APP_SETTINGS } from '../../config/defaultSettings';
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

interface PrayerSettingsTabProps {
  settings: AppSettings;
  setSettings: React.Dispatch<React.SetStateAction<AppSettings>>;
  embedded?: boolean;
}

const CALC_METHOD_LABELS: Record<string, string> = {
  Egypt: 'الهيئة المصرية العامة للمساحة',
  UmmAlQura: 'جامعة أم القرى (مكة المكرمة)',
  MWL: 'رابطة العالم الإسلامي',
  ISNA: 'أمريكا الشمالية (ISNA)',
  Karachi: 'جامعة العلوم بكراتشي',
  Tehran: 'جامعة طهران',
  Gulf: 'منطقة الخليج العربي',
};

const PRAYER_KEYS = ['userName', 'calcMethod', 'madhab', 'gender', 'offsets'] as const;

export default function PrayerSettingsTab({
  settings,
  setSettings,
  embedded = false,
}: PrayerSettingsTabProps) {
  const [expanded, setExpanded] = useState(() => createInitialExpandedState(PRAYER_KEYS));
  const extras = useSettingsCardExtras();

  useEffect(() => {
    if (!extras.focusTarget) return;
    if ((PRAYER_KEYS as readonly string[]).includes(extras.focusTarget.cardKey)) {
      setExpanded((prev) => ({ ...prev, [extras.focusTarget!.cardKey]: true }));
    }
  }, [extras.focusTarget?.nonce, extras.focusTarget?.cardKey]);

  const allExpanded = areAllCardsExpanded(expanded, PRAYER_KEYS);

  const handleToggleAll = () => {
    setExpanded(setAllExpandedCards(PRAYER_KEYS, !allExpanded));
  };

  const handleResetPrayerSection = () => {
    setSettings((prev) => ({
      ...prev,
      userName: '',
      calcMethod: DEFAULT_APP_SETTINGS.calcMethod,
      madhab: DEFAULT_APP_SETTINGS.madhab,
      gender: DEFAULT_APP_SETTINGS.gender,
      prayerOffsets: { ...DEFAULT_APP_SETTINGS.prayerOffsets },
    }));
  };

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

  const offsetsSum = Object.values(settings.prayerOffsets || {}).filter((v) => v !== 0).length;
  const offsetsSummary =
    offsetsSum > 0 ? `${toArabicNumbers(offsetsSum)} مواقيت معدّلة` : 'قياسي (بدون تعديل)';

  return (
    <div className="space-y-3" dir="rtl">
      {!embedded && (
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-[var(--radius-row)] bg-accent/10 border border-accent/20 flex items-center justify-center shrink-0">
            <Sliders className="w-4.5 h-4.5 text-accent-text" />
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-black text-text-primary">إعدادات الصلاة والمذهب</h2>
            <p className="text-xs text-text-muted font-medium">اضغط على أي بطاقة لعرض الشرح والتفاصيل</p>
          </div>
        </div>
      )}

      <SettingGroupToolbar
        title="إعدادات الصلاة والمذهب"
        countLabel={`${toArabicNumbers(PRAYER_KEYS.length)} إعدادات`}
        allExpanded={allExpanded}
        onToggleAll={handleToggleAll}
        showEnabledFilter
        onResetSection={handleResetPrayerSection}
      />

      <div className="space-y-2.5">
        {extras.enabledOnly && settings.gender !== 'female' && (
          <EmptyFilteredGroupNotice onShowAll={() => extras.setEnabledOnly(false)} />
        )}

        {/* 1. Personal Name */}
        <SettingExpandableCard
          title="الاسم الشخصي"
          settingId="prayer:userName"
          valueLabel={settings.userName?.trim() ? settings.userName.trim() : 'غير محدد (اختياري)'}
          icon={User}
          expanded={expanded.userName}
          onExpandedChange={() => setExpanded((prev) => toggleExpandedCard(prev, 'userName'))}
          description="يُستخدم فقط لمخاطبتك بلطف في التحية والتذكيرات الشخصية داخل التطبيق، ويُحفظ محلياً على جهازك فقط."
        >
          <div className="space-y-2">
            <label htmlFor="user-name-input" className="text-[11px] font-bold text-text-secondary block">
              أدخل اسمك (اختياري)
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
          </div>
        </SettingExpandableCard>

        {/* 2. Calculation Method */}
        <SettingExpandableCard
          title="طريقة الحساب الرياضي للمواقيت"
          settingId="prayer:calcMethod"
          valueLabel={CALC_METHOD_LABELS[settings.calcMethod] || settings.calcMethod}
          icon={Calculator}
          expanded={expanded.calcMethod}
          onExpandedChange={() => setExpanded((prev) => toggleExpandedCard(prev, 'calcMethod'))}
          description="تحدد زاوية الفجر والعشاء المعتمدة فلكياً في بلدك. تغيير طريقة الحساب يحدّث أوقات الصلوات تلقائياً بناءً على إحداثياتك."
        >
          <div className="space-y-2">
            <label htmlFor="calc-method-select" className="text-[11px] font-bold text-text-secondary block">
              الجهة المعتمدة للحساب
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
          </div>
        </SettingExpandableCard>

        {/* 3. Asr Madhab */}
        <SettingExpandableCard
          title="مذهب صلاة العصر"
          settingId="prayer:madhab"
          valueLabel={settings.madhab === 'hanafi' ? 'المذهب الحنفي' : 'الجمهور (الشافعي والمالكي والحنبلي)'}
          icon={Clock}
          expanded={expanded.madhab}
          onExpandedChange={() => setExpanded((prev) => toggleExpandedCard(prev, 'madhab'))}
          description="يُستخدم لتحديد وقت دخول صلاة العصر: عند مثْل ظل الشيء (الجمهور) أو عند مثْلي ظل الشيء (الحنفي)."
        >
          <div className="grid grid-cols-2 gap-2.5">
            {[
              { id: 'standard', title: 'الجمهور', desc: 'الشافعي، المالكي، الحنبلي' },
              { id: 'hanafi', title: 'المذهب الحنفي', desc: 'عند مثْلي الظل للشيء' },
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
        </SettingExpandableCard>

        {/* 4. Gender / Fiqh Excuse Mode */}
        <SettingExpandableCard
          title="الوضع الفقهي (رخصة العذر الشرعي)"
          settingId="prayer:gender"
          icon={Heart}
          checked={settings.gender === 'female'}
          onToggle={(isFemale) => setSettings((prev) => ({ ...prev, gender: isFemale ? 'female' : 'male' }))}
          toggleOnLabel="المرأة · الرخصة مفعّلة"
          toggleOffLabel="الرجل · الحساب العادي"
          toggleAriaLabel="تفعيل وضع المرأة ورخصة العذر الشرعي"
          expanded={expanded.gender}
          onExpandedChange={() => setExpanded((prev) => toggleExpandedCard(prev, 'gender'))}
          description="عند تفعيل وضع المرأة، يتيح لكِ التطبيق تسجيل الصلوات كـ «عذر شرعي رخصة» أثناء أيام العذر دون التأثير سلباً على نسب الإتمام أو تتابع السلاسل الإيمانية."
        >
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
                <strong>رخصة العذر الشرعي مفعّلة:</strong> يمكنكِ تسجيل أيام العذر من لوحة التحكم مع الحفاظ على سجل التزامكِ.
              </span>
            </div>
          )}
        </SettingExpandableCard>

        {/* 5. Manual Prayer Offsets */}
        <SettingExpandableCard
          title="التعديل اليدوي للمواقيت (بالدقائق)"
          settingId="prayer:offsets"
          valueLabel={offsetsSummary}
          icon={Sliders}
          expanded={expanded.offsets}
          onExpandedChange={() => setExpanded((prev) => toggleExpandedCard(prev, 'offsets'))}
          description="إذا لاحظت اختلافاً بسيطاً عن التوقيت المحلي لمسجدك، يمكنك زيادة الدقائق أو إنقاصها لكل صلاة بشكل مستقل ليتطابق تماماً."
        >
          <div className="space-y-2">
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
                  className="flex items-center justify-between px-3 py-2 bg-surface-raised rounded-[var(--radius-row)] border border-line"
                >
                  <span className="text-xs font-black text-text-primary">{arabicName}</span>
                  <div className="flex items-center gap-2">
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
        </SettingExpandableCard>
      </div>
    </div>
  );
}
