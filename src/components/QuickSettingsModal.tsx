import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Settings,
  X,
  Sliders,
  Moon,
  Sun,
  Monitor,
  Clock,
  Image,
  Sparkles,
  Calendar,
  BatteryCharging,
  ChevronLeft,
} from 'lucide-react';
import { AppSettings, BackdropRenderMode } from '../types';
import { toArabicNumbers } from '../utils/hijri';
import SpiritualThemePicker from './SpiritualThemePicker';

interface QuickSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: AppSettings;
  setSettings: React.Dispatch<React.SetStateAction<AppSettings>>;
  setToastMessage: (msg: string | null) => void;
  onOpenFullSettings: () => void;
}

export const QuickSettingsModal: React.FC<QuickSettingsModalProps> = ({
  isOpen,
  onClose,
  settings,
  setSettings,
  setToastMessage,
  onOpenFullSettings,
}) => {
  if (!isOpen) return null;

  const currentRenderMode: BackdropRenderMode = settings.backdropRenderMode || 'lineArt';
  const currentStyle = settings.backdropStyle || 'auto';
  const currentHijriOffset = settings.hijriOffset ?? 0;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="المظهر السريع وخلفيات الشاشة"
          initial={{ opacity: 0, scale: 0.95, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 16 }}
          transition={{ type: 'spring', damping: 25, stiffness: 280 }}
          className="bg-surface-card border border-line w-full max-w-lg rounded-[var(--radius-card)] shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
          dir="rtl"
        >
          {/* Header */}
          <div className="p-4 border-b border-line flex items-center justify-between bg-surface-raised">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-[var(--radius-row)] bg-accent/15 text-accent-text flex items-center justify-center shrink-0">
                <Sliders className="w-4.5 h-4.5" aria-hidden="true" />
              </div>
              <div>
                <h3 className="text-sm font-black text-text-primary">المظهر السريع وخلفيات الشاشة</h3>
                <p className="text-[11px] text-text-muted font-semibold">
                  تبديل فوري للمظهر العام وخلفية بطاقة الصلاة
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="إغلاق نافذة المظهر السريع"
              className="w-9 h-9 rounded-[var(--radius-row)] bg-surface-card border border-line text-text-secondary hover:text-text-primary flex items-center justify-center transition-colors cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          {/* Body Scrollable */}
          <div className="p-4 sm:p-5 overflow-y-auto space-y-4 text-right">
            {/* 1. Backdrop Settings */}
            <div className="space-y-3 bg-surface-raised p-3.5 sm:p-4 rounded-[var(--radius-card)] border border-line">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-black text-text-primary flex items-center gap-1.5">
                  <Image className="w-4 h-4 text-accent-text shrink-0" aria-hidden="true" />
                  <span>خلفية بطاقة الصلاة</span>
                </span>
                <span className="text-[11px] bg-surface-card text-accent-text font-black px-2.5 py-0.5 rounded-md border border-line">
                  {currentRenderMode === 'lineArt' ? 'رسم متجهي' : 'صور المساجد'}
                </span>
              </div>

              {/* Segmented Control for Mode */}
              <div className="flex p-1 bg-surface-card border border-line rounded-[var(--radius-row)] gap-1">
                <button
                  type="button"
                  onClick={() => {
                    setSettings((prev) => ({ ...prev, backdropRenderMode: 'illustrated' }));
                    setToastMessage('تم تفعيل خلفيات المساجد والصور المخصصة');
                  }}
                  className={`flex-1 min-h-10 py-1.5 px-2.5 rounded-lg text-xs font-bold transition-colors cursor-pointer flex items-center justify-center gap-1.5 ${
                    currentRenderMode === 'illustrated' || currentRenderMode === 'auto'
                      ? 'bg-accent/15 text-accent-text font-black'
                      : 'text-text-secondary hover:text-text-primary'
                  }`}
                >
                  <Image className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>صور المساجد والمخصص</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setSettings((prev) => ({ ...prev, backdropRenderMode: 'lineArt' }));
                    setToastMessage('تم اختيار الرسم الهندسي الإسلامي');
                  }}
                  className={`flex-1 min-h-10 py-1.5 px-2.5 rounded-lg text-xs font-bold transition-colors cursor-pointer flex items-center justify-center gap-1.5 ${
                    currentRenderMode === 'lineArt'
                      ? 'bg-accent/15 text-accent-text font-black'
                      : 'text-text-secondary hover:text-text-primary'
                  }`}
                >
                  <Sparkles className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>رسم متجهي إسلامي</span>
                </button>
              </div>

              {/* Theme / Mosque Picker Grid */}
              <div className="pt-1">
                <span className="text-[11px] font-bold text-text-secondary block mb-2">
                  اختر الخلفية أو أضف صورة خاصة:
                </span>
                <SpiritualThemePicker
                  currentThemeId={currentStyle}
                  onSelectTheme={(themeId, themeName) => {
                    setSettings((prev) => ({
                      ...prev,
                      backdropStyle: themeId as AppSettings['backdropStyle'],
                      backdropRenderMode: 'illustrated',
                    }));
                    setToastMessage(`تم تفعيل: ${themeName}`);
                  }}
                  columns={2}
                />
              </div>

              {/* Backdrop Opacity Slider Bar */}
              <div className="pt-3 border-t border-line space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold text-text-secondary">
                    وضوح وشفافية الخلفية
                  </span>
                  <span className="text-xs font-black text-accent-text bg-surface-card px-2 py-0.5 rounded-md border border-line tabular-nums">
                    {toArabicNumbers(settings.backdropOpacity ?? 75)}%
                  </span>
                </div>
                <input
                  type="range"
                  min="10"
                  max="100"
                  step="5"
                  value={settings.backdropOpacity ?? 75}
                  aria-label="درجة شفافية ووضوح خلفية البطاقة"
                  onChange={(e) => {
                    const val = parseInt(e.target.value, 10);
                    setSettings((prev) => ({ ...prev, backdropOpacity: val }));
                  }}
                  className="w-full accent-emerald-500 h-2 bg-surface-card rounded-lg cursor-pointer"
                />
                <div className="flex items-center justify-between text-[11px] text-text-muted font-semibold px-0.5 tabular-nums">
                  <span>خفيفة (١٠%)</span>
                  <span>متوازنة (٧٥%)</span>
                  <span>كاملة (١٠٠%)</span>
                </div>
              </div>
            </div>

            {/* 2. Theme App Mode (Light / Dark / System) */}
            <div className="space-y-2">
              <span className="text-xs font-black text-text-primary block">مظهر التطبيق العام</span>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'light' as const, label: 'النهاري', icon: Sun },
                  { id: 'dark' as const, label: 'الليلي', icon: Moon },
                  { id: 'system' as const, label: 'التلقائي', icon: Monitor },
                ].map((t) => {
                  const Icon = t.icon;
                  const active = settings.theme === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => {
                        setSettings((prev) => ({ ...prev, theme: t.id }));
                        setToastMessage(`تم تغيير المظهر إلى: ${t.label}`);
                      }}
                      className={`min-h-11 py-2 px-3 rounded-[var(--radius-row)] border text-xs font-bold transition-colors cursor-pointer flex items-center justify-center gap-1.5 ${
                        active
                          ? 'bg-accent text-white border-accent font-black'
                          : 'bg-surface-raised text-text-secondary border-line hover:text-text-primary'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>{t.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 3. Clock Style */}
            <div className="space-y-2">
              <span className="text-xs font-black text-text-primary block">نمط عرض الساعة الرئيسية</span>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { id: 'digital' as const, label: 'ساعة رقمية', toast: 'تم اختيار الساعة الرقمية' },
                  { id: 'analog' as const, label: 'ساعة عقارب', toast: 'تم اختيار ساعة العقارب' },
                ].map((opt) => {
                  const active = settings.clockStyle === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        setSettings((prev) => ({ ...prev, clockStyle: opt.id }));
                        setToastMessage(opt.toast);
                      }}
                      className={`min-h-11 p-2.5 rounded-[var(--radius-row)] border text-xs font-bold transition-colors cursor-pointer flex items-center justify-center gap-2 ${
                        active
                          ? 'bg-accent text-white border-accent font-black'
                          : 'bg-surface-raised text-text-secondary border-line hover:text-text-primary'
                      }`}
                    >
                      <Clock className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>{opt.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 4. SSOT Shortcuts to Canonical Editors (Hijri, Battery Guide, Prayer Settings) */}
            <div className="space-y-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  window.dispatchEvent(new CustomEvent('open-hijri-adjust'));
                }}
                className="w-full min-h-11 flex items-center justify-between bg-surface-raised hover:bg-surface-page p-3 rounded-[var(--radius-row)] border border-line transition-colors cursor-pointer text-right"
              >
                <div className="flex items-center gap-2.5">
                  <Calendar className="w-4 h-4 text-gold-text shrink-0" aria-hidden="true" />
                  <div>
                    <span className="text-xs font-black text-text-primary block">
                      تعديل التاريخ الهجري
                    </span>
                    <span className="text-[11px] text-text-muted tabular-nums">
                      الضبط الحالي:{' '}
                      {currentHijriOffset === 0
                        ? 'تلقائي (٠)'
                        : `${toArabicNumbers(currentHijriOffset > 0 ? `+${currentHijriOffset}` : currentHijriOffset)} يوم`}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-1 text-xs font-black text-accent-text whitespace-nowrap shrink-0">
                  <span>ضبط مرئي</span>
                  <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                </div>
              </button>

              <button
                type="button"
                onClick={() => {
                  onClose();
                  window.dispatchEvent(new CustomEvent('open-battery-guide'));
                }}
                className="w-full min-h-11 flex items-center justify-between bg-surface-raised hover:bg-surface-page p-3 rounded-[var(--radius-row)] border border-line transition-colors cursor-pointer text-right"
              >
                <div className="flex items-center gap-2.5">
                  <BatteryCharging className="w-4 h-4 text-info shrink-0" aria-hidden="true" />
                  <div>
                    <span className="text-xs font-black text-text-primary block">
                      استقرار الأذان والبطارية
                    </span>
                    <span className="text-[11px] text-text-muted">
                      إرشادات تجاوز قيود توفير الطاقة في الخلفية
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-1 text-xs font-black text-info whitespace-nowrap shrink-0">
                  <span>الدليل</span>
                  <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                </div>
              </button>
            </div>
          </div>

          {/* Footer */}
          <div className="p-4 border-t border-line bg-surface-raised flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenFullSettings();
              }}
              className="min-h-11 px-3 text-xs font-black text-accent-text hover:underline flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Settings className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>إعدادات الصلاة والمذهب</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="min-h-11 py-2 px-5 bg-accent hover:opacity-90 text-white text-xs font-black rounded-[var(--radius-row)] transition-opacity cursor-pointer whitespace-nowrap"
            >
              حفظ وإغلاق
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
