/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import {
  Sparkles,
  Pin,
  Palette,
  LayoutGrid,
  Clock,
  BellOff,
  Calendar,
  Moon,
  CircleDot,
  CheckCircle2,
  Timer,
  AlertCircle,
  Trophy,
} from 'lucide-react';
import ToggleSwitch from '../ui/ToggleSwitch';
import type { NativeWidgetKind } from '../../services/athanAlarmPlugin';

export type WidgetType = 'custom' | 'timeline' | 'grid' | 'teal' | 'analog' | 'compact' | 'dhikr' | 'qibla' | 'calendar';
export type WidgetTheme = 'green' | 'gold' | 'glass' | 'dark-blue' | 'amber' | 'onyx' | 'material_you' | 'auto';

export interface WidgetControlsProps {
  isFaithBright: boolean;
  activeNativeWidget: NativeWidgetKind;
  setActiveNativeWidget: (k: NativeWidgetKind) => void;
  widgetTheme: WidgetTheme;
  setWidgetTheme: (t: WidgetTheme) => void;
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
  showDailyCompletion?: boolean;
  setShowDailyCompletion?: (b: boolean) => void;
  showContextBadge?: boolean;
  setShowContextBadge?: (b: boolean) => void;
  showDhikr: boolean;
  setShowDhikr: (b: boolean) => void;
  showSubhaBtn: boolean;
  setShowSubhaBtn: (b: boolean) => void;
  showProgressBar: boolean;
  setShowProgressBar: (b: boolean) => void;
  onRequestPinWidget: (kind: NativeWidgetKind) => void;
  onSyncNow: () => void;
}

const NATIVE_WIDGET_OPTIONS: Array<{ id: NativeWidgetKind; name: string; dim: string; desc: string }> = [
  { id: 'main', name: 'المتكامل', dim: '٤×٣', desc: 'الصلوات الـ ٦، التقدم، والذكر' },
  { id: 'compact', name: 'المصغّر', dim: '٢×٢', desc: 'الصلاة القادمة والعد التنازلي' },
  { id: 'strip', name: 'الشريط الموجز', dim: '٤×١', desc: 'شريط رفيع بأزرار سريعة' },
  { id: 'dhikr', name: 'الأذكار والتسبيح', dim: '٤×٢', desc: 'أذكار تلقائية وسبحة يومية' },
  { id: 'ramadan', name: 'عدّاد رمضان', dim: '٢×٢ / ٤×٢', desc: 'مطرز مع هلال ومؤقت الإفطار' },
];

const THEME_OPTIONS: Array<{ id: WidgetTheme; label: string; dotClass: string }> = [
  { id: 'auto', label: 'تلقائي حسب الوقت', dotClass: 'bg-gradient-to-tr from-indigo-900 via-amber-400 to-sky-400 border border-amber-300' },
  { id: 'material_you', label: 'تدرج النظام', dotClass: 'bg-gradient-to-tr from-teal-400 via-emerald-400 to-sky-400 border border-teal-200' },
  { id: 'dark-blue', label: 'كحلي ليلي', dotClass: 'bg-sky-700' },
  { id: 'green', label: 'زمردي', dotClass: 'bg-emerald-500' },
  { id: 'gold', label: 'ذهبي', dotClass: 'bg-amber-400' },
  { id: 'amber', label: 'غروب دافئ', dotClass: 'bg-orange-500' },
  { id: 'onyx', label: 'داكن عميق', dotClass: 'bg-zinc-950 border border-zinc-600' },
  { id: 'glass', label: 'زجاج بلوري', dotClass: 'bg-zinc-200 border border-zinc-400' },
];

export default function WidgetControls({
  activeNativeWidget,
  setActiveNativeWidget,
  widgetTheme,
  setWidgetTheme,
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
  showDailyCompletion = true,
  setShowDailyCompletion,
  showContextBadge = true,
  setShowContextBadge,
  showDhikr,
  setShowDhikr,
  showSubhaBtn,
  setShowSubhaBtn,
  showProgressBar,
  setShowProgressBar,
  onRequestPinWidget,
  onSyncNow,
}: WidgetControlsProps) {
  const toggleItems = [
    {
      id: 'markPrayed',
      label: 'زر توثيق الصلاة (✓ صليت)',
      Icon: CheckCircle2,
      value: showMarkPrayedBtn,
      toggle: (v: boolean) => setShowMarkPrayedBtn?.(v),
    },
    {
      id: 'dailyCount',
      label: 'إنجاز اليوم (٥/٥)',
      Icon: Trophy,
      value: showDailyCompletion,
      toggle: (v: boolean) => setShowDailyCompletion?.(v),
    },
    {
      id: 'contextBadge',
      label: 'شارة الصيام وأوقات النهي',
      Icon: AlertCircle,
      value: showContextBadge,
      toggle: (v: boolean) => setShowContextBadge?.(v),
    },
    {
      id: 'chronometer',
      label: 'عدّاد الثواني الحي للأذان',
      Icon: Timer,
      value: showLiveChronometer,
      toggle: (v: boolean) => setShowLiveChronometer?.(v),
    },
    {
      id: 'progress',
      label: 'شريط المراحل الأربع الملوّن',
      Icon: Clock,
      value: showProgressBar,
      toggle: (v: boolean) => setShowProgressBar(v),
    },
    {
      id: 'khushu',
      label: 'زر وضع الخشوع السريع',
      Icon: BellOff,
      value: showKhushuBtn,
      toggle: (v: boolean) => setShowKhushuBtn?.(v),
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
      label: 'أيقونة طور القمر',
      Icon: Moon,
      value: showMoonPhase,
      toggle: (v: boolean) => setShowMoonPhase(v),
    },
    {
      id: 'subha',
      label: 'زر التسبيح التفاعلي (هدف ٣٣)',
      Icon: CircleDot,
      value: showSubhaBtn,
      toggle: (v: boolean) => setShowSubhaBtn(v),
    },
    {
      id: 'dhikr',
      label: 'أذكار الصباح/المساء/الجمعة',
      Icon: Sparkles,
      value: showDhikr,
      toggle: (v: boolean) => setShowDhikr(v),
    },
  ];

  return (
    <div className="space-y-4 flex flex-col justify-between" dir="rtl">
      {/* 1. REAL ANDROID WIDGET SELECTOR */}
      <div className="space-y-2 text-right">
        <div className="flex items-center justify-between gap-2">
          <label className="text-xs font-bold text-gold-text flex items-center gap-1.5">
            <LayoutGrid className="w-3.5 h-3.5 shrink-0" />
            <span>١. الويدجيتات المتوفرة فعلياً على الأندرويد:</span>
          </label>
          <span className="text-[11px] font-medium text-text-muted">٤ ويدجيتات</span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {NATIVE_WIDGET_OPTIONS.map((opt) => {
            const isSelected = activeNativeWidget === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => setActiveNativeWidget(opt.id)}
                className={`p-2.5 rounded-[var(--radius-row)] border text-right transition-colors cursor-pointer flex flex-col justify-between ${
                  isSelected
                    ? 'bg-accent/15 border-accent text-accent-text'
                    : 'bg-surface-raised/60 border-line text-text-primary hover:bg-surface-raised'
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="text-xs font-extrabold truncate">{opt.name}</span>
                  <span className="text-[10.5px] tabular-nums text-text-muted font-bold shrink-0">
                    {opt.dim}
                  </span>
                </div>
                <p className="text-[10.5px] text-text-muted mt-1 leading-snug line-clamp-2">
                  {opt.desc}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. THEME SELECTOR */}
      <div className="space-y-2 text-right">
        <label className="text-xs font-bold text-text-primary flex items-center gap-1.5">
          <Palette className="w-3.5 h-3.5 text-accent-text shrink-0" />
          <span>٢. النمط اللوني (يُطبَّق على الويدجيتات الـ ٤):</span>
        </label>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {THEME_OPTIONS.map((t) => {
            const isSel = widgetTheme === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setWidgetTheme(t.id)}
                className={`min-h-10 py-2 px-2 rounded-[var(--radius-row)] border text-xs font-bold cursor-pointer flex items-center justify-center gap-1.5 transition-colors ${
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

      {/* 3. REAL ANDROID CONTENT CONTROLS */}
      <div className="p-3.5 rounded-[var(--radius-row)] border border-line bg-surface-raised/60 space-y-3">
        <div className="flex items-center justify-between border-b border-line pb-2">
          <span className="text-xs font-bold text-gold-text flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 shrink-0" />
            <span>٣. عناصر الويدجيت المتكامل (٤×٣) والمصغّر:</span>
          </span>
          <span className="text-[11px] font-medium text-text-muted">مطابق للأندرويد</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div className="space-y-1.5">
            <label className="font-bold text-text-secondary block text-xs">
              الساعة الرقمية المحلية:
            </label>
            <div className="flex gap-1 bg-surface-card border border-line p-1 rounded-[var(--radius-row)]">
              {[
                { id: 'none' as const, label: 'إخفاء' },
                { id: 'digital' as const, label: 'إظهار' },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setClockStyle(opt.id)}
                  className={`flex-1 min-h-8 py-1 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                    (clockStyle === 'digital' ? 'digital' : 'none') === opt.id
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
              عرض المواقيت:
            </label>
            <div className="flex gap-1 bg-surface-card border border-line p-1 rounded-[var(--radius-row)]">
              {[
                { id: 'none' as const, label: 'إخفاء' },
                { id: 'next_only' as const, label: 'القادمة' },
                { id: 'all_prayers' as const, label: 'الكل (٦)' },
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

      {/* 4. DIRECT PIN & SYNC ACTIONS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => onRequestPinWidget(activeNativeWidget)}
          className="min-h-11 py-2.5 px-3 bg-accent hover:opacity-95 text-white font-extrabold text-xs rounded-[var(--radius-row)] transition-opacity flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
        >
          <Pin className="w-3.5 h-3.5 shrink-0" />
          <span>تثبيت المحدد على الشاشة الرئيسية</span>
        </button>

        <button
          type="button"
          onClick={onSyncNow}
          className="min-h-11 py-2.5 px-3 font-bold text-xs rounded-[var(--radius-row)] transition-colors flex items-center justify-center gap-1.5 cursor-pointer border border-line bg-surface-raised text-text-primary hover:bg-line/40 whitespace-nowrap"
        >
          <span>مزامنة جميع الويدجيتات الآن</span>
        </button>
      </div>
    </div>
  );
}
