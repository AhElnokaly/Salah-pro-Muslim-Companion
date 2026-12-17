import React from 'react';
import {
  Palette,
  Sun,
  Moon,
  Monitor,
  Clock,
  Sparkles,
  Image as ImageIcon,
  Feather,
  Zap,
} from 'lucide-react';
import { AppSettings, BackdropRenderMode } from '../../types';
import { toArabicNumbers } from '../../utils/hijri';
import SpiritualThemePicker from '../SpiritualThemePicker';

interface ThemeSettingsTabProps {
  settings: AppSettings;
  setSettings: React.Dispatch<React.SetStateAction<AppSettings>>;
  embedded?: boolean;
}

export default function ThemeSettingsTab({
  settings,
  setSettings,
  embedded = false,
}: ThemeSettingsTabProps) {
  return (
    <div className="space-y-4" dir="rtl">
      {!embedded && (
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-[var(--radius-row)] bg-accent/10 border border-accent/20 flex items-center justify-center shrink-0">
            <Palette className="w-4.5 h-4.5 text-accent-text" />
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-black text-text-primary">مظهر التطبيق وشكل الساعة</h2>
            <p className="text-xs text-text-muted font-medium">الألوان، نمط الواجهة، شكل الساعة، وخلفية بطاقة الصلاة</p>
          </div>
        </div>
      )}

      {/* Theme Selector */}
      <div className="bg-surface-card rounded-[var(--radius-card)] p-4 sm:p-5 border border-line space-y-4">
        <h3 className="text-sm font-black text-text-primary">مظهر وسمة واجهة التطبيق</h3>

        <div className="grid grid-cols-3 gap-2.5">
          {[
            { id: 'light' as const, name: 'مضيء', icon: Sun },
            { id: 'dark' as const, name: 'ليلي', icon: Moon },
            { id: 'system' as const, name: 'تلقائي', icon: Monitor },
          ].map((t) => {
            const Icon = t.icon;
            const isSelected = settings.theme === t.id || (!settings.theme && t.id === 'system');
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setSettings((prev) => ({ ...prev, theme: t.id }))}
                className={`min-h-11 p-3.5 rounded-[var(--radius-row)] border flex flex-col items-center gap-1.5 font-black text-xs cursor-pointer transition-colors ${
                  isSelected
                    ? 'border-accent bg-accent/10 text-accent-text'
                    : 'border-line bg-surface-raised text-text-secondary hover:text-text-primary'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{t.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Clock Style Toggle */}
      <div className="bg-surface-card rounded-[var(--radius-card)] p-4 sm:p-5 border border-line space-y-4">
        <div className="flex items-center gap-2">
          <Clock className="w-4 h-4 text-accent-text shrink-0" />
          <h3 className="text-sm font-black text-text-primary">شكل وعرض الساعة</h3>
        </div>
        <p className="text-xs text-text-muted leading-relaxed font-medium">
          اختر مظهر عرض الساعة على الكارت الرئيسي؛ إما ساعة حائط بعقارب تقليدية أنيقة أو ساعة رقمية عصرية مع العد التنازلي.
        </p>
        <div className="flex bg-surface-raised p-1 rounded-[var(--radius-row)] border border-line gap-1">
          <button
            type="button"
            onClick={() => setSettings((prev) => ({ ...prev, clockStyle: 'digital' }))}
            className={`flex-1 min-h-10 py-2.5 px-2 rounded-[var(--radius-row)] text-xs font-black cursor-pointer transition-colors flex items-center justify-center gap-1.5 ${
              (settings.clockStyle || 'digital') === 'digital'
                ? 'bg-accent text-white shadow-xs'
                : 'text-text-secondary hover:text-text-primary'
            }`}
          >
            <Clock className="w-3.5 h-3.5 shrink-0" />
            <span>ساعة رقمية حديثة</span>
          </button>
          <button
            type="button"
            onClick={() => setSettings((prev) => ({ ...prev, clockStyle: 'analog' }))}
            className={`flex-1 min-h-10 py-2.5 px-2 rounded-[var(--radius-row)] text-xs font-black cursor-pointer transition-colors flex items-center justify-center gap-1.5 ${
              (settings.clockStyle || 'digital') === 'analog'
                ? 'bg-accent text-white shadow-xs'
                : 'text-text-secondary hover:text-text-primary'
            }`}
          >
            <Clock className="w-3.5 h-3.5 shrink-0" />
            <span>ساعة عقارب تقليدية</span>
          </button>
        </div>
      </div>

      {/* App Style Toggle (Faith vs Glass) */}
      <div className="bg-surface-card rounded-[var(--radius-card)] p-4 sm:p-5 border border-line space-y-4">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-gold-text shrink-0" />
          <h3 className="text-sm font-black text-text-primary">شكل وأسلوب التطبيق</h3>
        </div>
        <p className="text-xs text-text-muted leading-relaxed font-medium">
          غيّر النمط العام للتطبيق بين المظهر الإيماني المشرق والأسلوب الزجاجي الداكن المريح للعين.
        </p>
        <div className="grid grid-cols-2 gap-2.5">
          {[
            { id: 'faith-bright' as const, name: 'النمط الإيماني', desc: 'ألوان مشرقة مستوحاة من كسوة الكعبة والزخارف الذهبية', Icon: Sun },
            { id: 'glass-dark' as const, name: 'النمط الزجاجي', desc: 'مظهر زجاجي شفاف مع تدرجات داكنة وهادئة ومريحة', Icon: Moon },
          ].map((style) => {
            const Icon = style.Icon;
            const isSelected = (settings.appStyle || 'glass-dark') === style.id;
            return (
              <button
                key={style.id}
                type="button"
                onClick={() => setSettings((prev) => ({ ...prev, appStyle: style.id }))}
                className={`min-h-11 p-3.5 rounded-[var(--radius-row)] border text-right flex flex-col justify-between gap-1.5 transition-colors cursor-pointer ${
                  isSelected
                    ? 'border-accent bg-accent/10 text-accent-text'
                    : 'border-line bg-surface-raised text-text-secondary hover:text-text-primary'
                }`}
              >
                <span className="text-xs font-black text-text-primary flex items-center gap-1.5">
                  <Icon className="w-3.5 h-3.5 text-gold-text shrink-0" />
                  <span>{style.name}</span>
                </span>
                <span className="text-[11px] text-text-muted leading-snug font-medium block">
                  {style.desc}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Mosque Backdrop Selector */}
      <div className="bg-surface-card rounded-[var(--radius-card)] p-4 sm:p-5 border border-line space-y-4">
        <div className="flex items-center gap-2">
          <ImageIcon className="w-4 h-4 text-accent-text shrink-0" />
          <h3 className="text-sm font-black text-text-primary">خلفية كارت الصلاة الرئيسي</h3>
        </div>
        <p className="text-xs text-text-muted leading-relaxed font-medium">
          اختر مظهر وخلفية المسجد المعروضة في الكارت الرئيسي بقمة الشاشة ليتناسب مع ذوقك اليومي.
        </p>

        {/* Backdrop Render Mode Selection */}
        <div className="pt-3 border-t border-line space-y-2.5">
          <span className="text-xs font-black text-text-secondary block">
            نمط عرض الرسم والتفاصيل
          </span>
          <div className="grid grid-cols-3 gap-1.5 bg-surface-raised p-1.5 rounded-[var(--radius-row)] border border-line">
            {[
              { id: 'lineArt', name: 'خط ذهبي رفيع', desc: 'رسم متجهات خفيف', Icon: Feather },
              { id: 'illustrated', name: 'صور مصوّرة', desc: 'خلفيات دقيقة', Icon: ImageIcon },
              { id: 'auto', name: 'تلقائي ذكي', desc: 'بحسب الإتاحة', Icon: Zap },
            ].map((m) => {
              const Icon = m.Icon;
              const active = (settings.backdropRenderMode || 'auto') === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setSettings((prev) => ({ ...prev, backdropRenderMode: m.id as BackdropRenderMode }))}
                  className={`min-h-10 py-2 px-1.5 rounded-[var(--radius-row)] text-center transition-colors cursor-pointer flex flex-col items-center justify-center gap-0.5 ${
                    active
                      ? 'bg-accent text-white font-black shadow-xs'
                      : 'text-text-secondary hover:text-text-primary font-bold'
                  }`}
                >
                  <span className="text-[11px] leading-tight flex items-center gap-1">
                    <Icon className="w-3 h-3 shrink-0" />
                    <span>{m.name}</span>
                  </span>
                  <span className={`text-[10px] hidden sm:block ${active ? 'text-white/80' : 'text-text-muted'}`}>
                    {m.desc}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Opacity Control Slider */}
        <div className="space-y-2 pt-1">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-text-secondary">
              درجة شفافية صورة خلفية بطاقة الصلاة
            </span>
            <span className="text-xs font-black text-accent-text tabular-nums">
              {toArabicNumbers(settings.backdropOpacity ?? 75)}%
            </span>
          </div>
          <input
            type="range"
            min="10"
            max="100"
            step="5"
            value={settings.backdropOpacity ?? 75}
            onChange={(e) => {
              const val = parseInt(e.target.value, 10);
              setSettings((prev) => ({ ...prev, backdropOpacity: val }));
            }}
            className="w-full accent-accent h-2 bg-surface-raised rounded-lg cursor-pointer"
          />
        </div>

        {/* Visual Spiritual Theme Cards */}
        <div className="space-y-3 pt-2 border-t border-line">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <span className="text-xs font-black text-text-primary">
              خلفيات وصور المساجد أو إضافة صورة مخصصة:
            </span>
            <span className="text-[11px] text-accent-text font-bold bg-accent/10 px-2.5 py-0.5 rounded-[var(--radius-row)] border border-accent/20">
              جودة أصلية بدون ضغط
            </span>
          </div>
          <SpiritualThemePicker
            currentThemeId={settings.backdropStyle || 'auto'}
            onSelectTheme={(themeId) => {
              setSettings((prev) => ({
                ...prev,
                backdropStyle: themeId as AppSettings['backdropStyle'],
                backdropRenderMode: 'illustrated',
              }));
            }}
            columns={2}
          />
        </div>
      </div>
    </div>
  );
}
