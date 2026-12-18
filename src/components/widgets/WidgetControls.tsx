/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import {
  Sparkles,
  Pin,
  Download,
  Palette,
  LayoutGrid,
  Clock,
  BellOff,
  Calendar,
  Moon,
  CircleDot,
  BookOpen,
  Compass,
  Landmark,
  BarChart3,
  Leaf,
  Zap,
  CheckCircle2,
  Timer,
} from 'lucide-react';
import ToggleSwitch from '../ui/ToggleSwitch';

export type WidgetType = 'custom' | 'timeline' | 'grid' | 'teal' | 'analog' | 'compact' | 'dhikr' | 'qibla' | 'calendar';
export type WidgetTheme = 'green' | 'gold' | 'glass' | 'dark-blue' | 'amber' | 'onyx' | 'material_you' | 'auto';

export interface WidgetControlsProps {
  isFaithBright: boolean;
  widgetType?: WidgetType;
  setWidgetType?: (t: WidgetType) => void;
  widgetTheme: WidgetTheme;
  setWidgetTheme: (t: WidgetTheme) => void;
  cardSize?: 'compact' | 'medium' | 'large';
  setCardSize?: (s: 'compact' | 'medium' | 'large') => void;
  clockStyle: 'none' | 'digital' | 'analog';
  setClockStyle: (s: 'none' | 'digital' | 'analog') => void;
  prayerDisplay: 'none' | 'next_only' | 'all_prayers';
  setPrayerDisplay: (p: 'none' | 'next_only' | 'all_prayers') => void;
  showMoonPhase: boolean;
  setShowMoonPhase: (b: boolean) => void;
  showDate: boolean;
  setShowDate: (b: boolean) => void;
  showKhushuBtn?: boolean;
  setShowKhushuBtn?: (b: boolean) => void;
  showMarkPrayedBtn?: boolean;
  setShowMarkPrayedBtn?: (b: boolean) => void;
  showLiveChronometer?: boolean;
  setShowLiveChronometer?: (b: boolean) => void;
  showDhikr: boolean;
  setShowDhikr: (b: boolean) => void;
  showAyah: boolean;
  setShowAyah: (b: boolean) => void;
  showQibla: boolean;
  setShowQibla: (b: boolean) => void;
  showSubhaBtn: boolean;
  setShowSubhaBtn: (b: boolean) => void;
  showProgressBar: boolean;
  setShowProgressBar: (b: boolean) => void;
  handlePinWidget: () => void;
  handleDownloadWidgetSVG: () => void;
}

export default function WidgetControls({
  widgetType = 'custom',
  setWidgetType,
  widgetTheme,
  setWidgetTheme,
  cardSize = 'medium',
  setCardSize,
  clockStyle,
  setClockStyle,
  prayerDisplay,
  setPrayerDisplay,
  showMoonPhase,
  setShowMoonPhase,
  showDate,
  setShowDate,
  showKhushuBtn = true,
  setShowKhushuBtn,
  showMarkPrayedBtn = true,
  setShowMarkPrayedBtn,
  showLiveChronometer = true,
  setShowLiveChronometer,
  showDhikr,
  setShowDhikr,
  showAyah,
  setShowAyah,
  showQibla,
  setShowQibla,
  showSubhaBtn,
  setShowSubhaBtn,
  showProgressBar,
  setShowProgressBar,
  handlePinWidget,
  handleDownloadWidgetSVG,
}: WidgetControlsProps) {
  const sizeOptions: Array<{ id: 'compact' | 'medium' | 'large'; name: string; dim: string; desc: string; badge?: string }> = [
    { id: 'compact', name: 'مصغر', dim: '٢×٢', desc: 'الصلاة القادمة والوقت فقط' },
    { id: 'medium', name: 'عريض', dim: '٤×٢', desc: 'الصلوات الخمس والتاريخ الهجري', badge: 'الأكثر استخداماً' },
    { id: 'large', name: 'كبير', dim: '٤×٤', desc: 'شامل: الصلوات، الأذكار، والتسبيح' },
  ];

  const themeOptions: Array<{ id: WidgetTheme; label: string; dotClass: string }> = [
    { id: 'material_you', label: 'تدرج النظام', dotClass: 'bg-gradient-to-tr from-teal-400 via-emerald-400 to-sky-400 border border-teal-200' },
    { id: 'auto', label: 'تلقائي حسب الوقت', dotClass: 'bg-gradient-to-tr from-indigo-900 via-amber-400 to-sky-400 border border-amber-300' },
    { id: 'glass', label: 'زجاج بلوري', dotClass: 'bg-zinc-200 border border-zinc-400' },
    { id: 'onyx', label: 'ليلي داكن', dotClass: 'bg-zinc-950 border border-zinc-600' },
    { id: 'green', label: 'زمردي', dotClass: 'bg-emerald-500' },
    { id: 'gold', label: 'ذهبي', dotClass: 'bg-amber-400' },
    { id: 'dark-blue', label: 'كحلي هادئ', dotClass: 'bg-sky-700' },
    { id: 'amber', label: 'غروب دافئ', dotClass: 'bg-orange-500' },
  ];

  const toggleItems = [
    {
      id: 'markPrayed',
      label: 'زر توثيق الصلاة (✓ صليت)',
      Icon: CheckCircle2,
      value: showMarkPrayedBtn,
      toggle: (v: boolean) => setShowMarkPrayedBtn && setShowMarkPrayedBtn(v),
    },
    {
      id: 'chronometer',
      label: 'عدّاد الثواني الحي للأذان',
      Icon: Timer,
      value: showLiveChronometer,
      toggle: (v: boolean) => setShowLiveChronometer && setShowLiveChronometer(v),
    },
    {
      id: 'khushu',
      label: 'زر وضع الخشوع السريع',
      Icon: BellOff,
      value: showKhushuBtn,
      toggle: (v: boolean) => setShowKhushuBtn && setShowKhushuBtn(v),
    },
    {
      id: 'progress',
      label: 'شريط تقدم الصلاة القادمة',
      Icon: Clock,
      value: showProgressBar,
      toggle: (v: boolean) => setShowProgressBar(v),
    },
    {
      id: 'date',
      label: 'التاريخ الهجري واليوم',
      Icon: Calendar,
      value: showDate,
      toggle: (v: boolean) => setShowDate(v),
    },
    {
      id: 'moon',
      label: 'طور القمر الهجري',
      Icon: Moon,
      value: showMoonPhase,
      toggle: (v: boolean) => setShowMoonPhase(v),
    },
    {
      id: 'subha',
      label: 'زر التسبيح التفاعلي',
      Icon: CircleDot,
      value: showSubhaBtn,
      toggle: (v: boolean) => setShowSubhaBtn(v),
    },
    {
      id: 'dhikr',
      label: 'ذكر ودعاء اليوم',
      Icon: Sparkles,
      value: showDhikr,
      toggle: (v: boolean) => setShowDhikr(v),
    },
    {
      id: 'ayah',
      label: 'آية قرآنية كريمة',
      Icon: BookOpen,
      value: showAyah,
      toggle: (v: boolean) => setShowAyah(v),
    },
    {
      id: 'qibla',
      label: 'اتجاه القبلة والمدينة',
      Icon: Compass,
      value: showQibla,
      toggle: (v: boolean) => setShowQibla(v),
    },
  ];

  const shapeOptions: Array<{ id: WidgetType; name: string; Icon: React.ComponentType<{ className?: string }> }> = [
    { id: 'custom', name: 'الافتراضي المتكامل', Icon: Landmark },
    { id: 'timeline', name: 'خط زمني أفقي', Icon: Clock },
    { id: 'grid', name: 'شبكي للصلوات', Icon: BarChart3 },
    { id: 'teal', name: 'زمردي مختصر', Icon: Leaf },
    { id: 'analog', name: 'ساعة عقارب', Icon: Compass },
    { id: 'compact', name: 'شريط فائق الإيجاز', Icon: Zap },
    { id: 'dhikr', name: 'بطاقة أذكار', Icon: CircleDot },
    { id: 'calendar', name: 'تقويم هجري', Icon: Calendar },
  ];

  return (
    <div className="md:col-span-7 space-y-4 flex flex-col justify-between" dir="rtl">
      {/* SECTION 1: WIDGET SHAPE */}
      {setWidgetType && (
        <div className="space-y-2 text-right">
          <div className="flex items-center justify-between gap-2">
            <label className="text-xs font-bold text-gold-text flex items-center gap-1.5">
              <LayoutGrid className="w-3.5 h-3.5 shrink-0" />
              <span>١. اختر شكل ونموذج الـ Widget:</span>
            </label>
            <span className="text-[11px] font-medium text-text-muted">٨ نماذج</span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {shapeOptions.map(({ id, name, Icon }) => {
              const isSelected = widgetType === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setWidgetType(id)}
                  className={`min-h-10 p-2 rounded-[var(--radius-row)] border text-xs font-bold transition-colors cursor-pointer flex items-center justify-center gap-1.5 ${
                    isSelected
                      ? 'bg-gold/15 border-gold text-gold-text'
                      : 'bg-surface-raised/60 border-line text-text-secondary hover:text-text-primary'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">{name}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* SECTION 2: WIDGET SIZE */}
      <div className="space-y-2 text-right">
        <div className="flex items-center justify-between gap-2">
          <label className="text-xs font-bold text-text-primary flex items-center gap-1.5">
            <LayoutGrid className="w-3.5 h-3.5 text-accent-text shrink-0" />
            <span>٢. اختر مقاس الـ Widget على شاشتك:</span>
          </label>
          <span className="text-[11px] font-medium text-text-muted">مقاس مرن</span>
        </div>

        <div className="grid grid-cols-3 gap-2">
          {sizeOptions.map((opt) => {
            const isSel = cardSize === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => setCardSize && setCardSize(opt.id)}
                className={`p-2.5 rounded-[var(--radius-row)] border text-right transition-colors cursor-pointer flex flex-col justify-between relative ${
                  isSel
                    ? 'bg-accent/10 border-accent text-accent-text'
                    : 'bg-surface-raised/60 border-line text-text-primary hover:bg-surface-raised'
                }`}
              >
                {opt.badge && (
                  <span className="inline-block w-fit mb-1 bg-gold/15 text-gold-text border border-gold/30 font-bold text-[10px] px-1.5 py-0.5 rounded-md">
                    {opt.badge}
                  </span>
                )}
                <div>
                  <div className="flex items-center gap-1 flex-wrap">
                    <span className="text-xs font-bold">{opt.name}</span>
                    <span className="text-[11px] tabular-nums text-text-muted font-semibold">({opt.dim})</span>
                  </div>
                  <p className="text-[11px] text-text-muted mt-1 leading-snug line-clamp-2">
                    {opt.desc}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* SECTION 3: VISUAL THEME */}
      <div className="space-y-2 text-right">
        <label className="text-xs font-bold text-text-primary flex items-center gap-1.5">
          <Palette className="w-3.5 h-3.5 text-accent-text shrink-0" />
          <span>٣. النمط اللوني والخلفية:</span>
        </label>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {themeOptions.map((t) => {
            const isSel = widgetTheme === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setWidgetTheme(t.id)}
                className={`min-h-10 py-2 px-1.5 rounded-[var(--radius-row)] border text-xs font-bold cursor-pointer flex items-center justify-center gap-1.5 transition-colors ${
                  isSel
                    ? 'bg-accent/15 border-accent text-accent-text'
                    : 'bg-surface-raised/60 border-line text-text-secondary hover:text-text-primary'
                }`}
              >
                <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${t.dotClass}`} />
                <span className="truncate">{t.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* SECTION 4: SPIRITUAL COMPONENT CONTROLS */}
      <div className="p-3.5 rounded-[var(--radius-row)] border border-line bg-surface-raised/60 space-y-3">
        <div className="flex items-center justify-between border-b border-line pb-2">
          <span className="text-xs font-bold text-gold-text flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 shrink-0" />
            <span>٤. تخصيص محتويات الودجت الذكي:</span>
          </span>
          <span className="text-[11px] font-medium text-text-muted">تحكم مباشر</span>
        </div>

        {/* Primary Layout Selectors */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div className="space-y-1.5">
            <label className="font-bold text-text-secondary block text-xs">
              نمط الساعة:
            </label>
            <div className="flex gap-1 bg-surface-card border border-line p-1 rounded-[var(--radius-row)]">
              {[
                { id: 'none' as const, label: 'إخفاء' },
                { id: 'digital' as const, label: 'رقمية' },
                { id: 'analog' as const, label: 'عقارب' },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setClockStyle(opt.id)}
                  className={`flex-1 min-h-8 py-1 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                    clockStyle === opt.id
                      ? 'bg-accent text-white'
                      : 'text-text-secondary hover:text-text-primary'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="font-bold text-text-secondary block text-xs">
              عرض الصلوات:
            </label>
            <div className="flex gap-1 bg-surface-card border border-line p-1 rounded-[var(--radius-row)]">
              {[
                { id: 'none' as const, label: 'إخفاء' },
                { id: 'next_only' as const, label: 'القادمة' },
                { id: 'all_prayers' as const, label: 'الخمس' },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setPrayerDisplay(opt.id)}
                  className={`flex-1 min-h-8 py-1 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                    prayerDisplay === opt.id
                      ? 'bg-accent text-white'
                      : 'text-text-secondary hover:text-text-primary'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Modular Feature Toggles using shared ToggleSwitch */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {toggleItems.map(({ id, label, Icon, value, toggle }) => (
            <div
              key={id}
              onClick={() => toggle(!value)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  toggle(!value);
                }
              }}
              className={`min-h-11 px-3 py-2 rounded-[var(--radius-row)] border flex items-center justify-between gap-2 cursor-pointer transition-colors ${
                value
                  ? 'bg-accent/10 border-accent/35 text-text-primary'
                  : 'bg-surface-card border-line text-text-secondary hover:text-text-primary'
              }`}
            >
              <div className="flex items-center gap-2 min-w-0">
                <Icon className={`w-3.5 h-3.5 shrink-0 ${value ? 'text-accent-text' : 'text-text-muted'}`} />
                <span className="text-xs font-bold truncate">{label}</span>
              </div>
              <ToggleSwitch
                size="sm"
                checked={value}
                onChange={toggle}
                ariaLabel={label}
              />
            </div>
          ))}
        </div>
      </div>

      {/* SECTION 5: PIN & EXPORT ACTIONS */}
      <div className="p-3.5 rounded-[var(--radius-row)] border border-line bg-surface-raised/60 space-y-2.5">
        <span className="text-xs font-bold text-text-secondary block">
          حفظ المكون واستخدامه على هاتفك:
        </span>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <button
            type="button"
            onClick={handlePinWidget}
            className="min-h-10 py-2.5 px-3 bg-accent hover:opacity-95 text-white font-bold text-xs rounded-[var(--radius-row)] transition-opacity flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <Pin className="w-3.5 h-3.5 shrink-0" />
            <span>تثبيت باللوحة الرئيسية</span>
          </button>

          <button
            type="button"
            onClick={handleDownloadWidgetSVG}
            className="min-h-10 py-2.5 px-3 font-bold text-xs rounded-[var(--radius-row)] transition-colors flex items-center justify-center gap-1.5 cursor-pointer border border-line bg-surface-card text-text-primary hover:bg-surface-raised whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5 text-gold-text shrink-0" />
            <span>تحميل كملف SVG</span>
          </button>
        </div>
      </div>
    </div>
  );
}
