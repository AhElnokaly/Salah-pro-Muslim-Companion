/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Volume2,
  VolumeX,
  X,
  Sparkles,
  Timer,
  Lock,
  Smartphone,
  Square,
  Maximize2,
  Bell,
  Play,
} from 'lucide-react';
import { safeGetItem, safeSetItem } from '../../../utils/storage';
import { toArabicNumbers } from '../../../utils/hijri';

export type AthanDisplayMode = 'card' | 'banner' | 'fullscreen';

const DISPLAY_MODE_STORAGE_KEY = 'hemmaty_athan_display_mode';
const FADE_IN_STORAGE_KEY = 'hemmaty_athan_fade_in_enabled';

const MODE_OPTIONS: Array<{
  id: AthanDisplayMode;
  label: string;
  sublabel: string;
  icon: React.ComponentType<{ className?: string; 'aria-hidden'?: boolean | 'true' | 'false' }>;
}> = [
  { id: 'card', label: 'بطاقة مربعة عائمة', sublabel: 'موصى بها · هادئة', icon: Square },
  { id: 'banner', label: 'إشعار علوي خفيف', sublabel: 'دون قطع التصفح', icon: Bell },
  { id: 'fullscreen', label: 'شاشة كاملة', sublabel: 'الوضع الكلاسيكي', icon: Maximize2 },
];

export interface AthanDisplayModePreviewProps {
  prayerName?: string;
  prayerTime?: string;
}

export const AthanDisplayModePreview: React.FC<AthanDisplayModePreviewProps> = ({
  prayerName = 'العصر',
  prayerTime = '٣:٢٤ م',
}) => {
  const [displayMode, setDisplayMode] = useState<AthanDisplayMode>(() => {
    const saved = safeGetItem(DISPLAY_MODE_STORAGE_KEY);
    return saved === 'banner' || saved === 'fullscreen' || saved === 'card' ? saved : 'card';
  });
  const [contextMode, setContextMode] = useState<'lockscreen' | 'overapp'>('overapp');
  const [showIqama, setShowIqama] = useState(false);
  const [fadeInEnabled, setFadeInEnabled] = useState(() => safeGetItem(FADE_IN_STORAGE_KEY) !== 'false');
  const [showDua, setShowDua] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isSimVisible, setIsSimVisible] = useState(true);
  const [iqamaSeconds, setIqamaSeconds] = useState(14 * 60 + 58);

  useEffect(() => {
    safeSetItem(DISPLAY_MODE_STORAGE_KEY, displayMode);
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('hemmaty-athan-display-mode-changed', { detail: displayMode }));
    }
  }, [displayMode]);

  useEffect(() => {
    safeSetItem(FADE_IN_STORAGE_KEY, String(fadeInEnabled));
  }, [fadeInEnabled]);

  useEffect(() => {
    if (!showIqama || !isSimVisible) return;
    const id = window.setInterval(() => {
      setIqamaSeconds((s) => (s > 0 ? s - 1 : 15 * 60));
    }, 1000);
    return () => window.clearInterval(id);
  }, [showIqama, isSimVisible]);

  const formatCountdown = (sec: number) => {
    const m = Math.floor(sec / 60);
    const r = sec % 60;
    return `${toArabicNumbers(String(m).padStart(2, '0'))}:${toArabicNumbers(String(r).padStart(2, '0'))}`;
  };

  const handleReplay = () => {
    setShowDua(false);
    setIsMuted(false);
    setIsSimVisible(false);
    window.setTimeout(() => setIsSimVisible(true), 120);
  };

  return (
    <div className="p-3.5 rounded-[var(--radius-row)] bg-surface-card border border-line space-y-3 text-right">
      {/* Title & Mode Switcher */}
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="text-xs font-black text-text-primary">
            معاينة نمط ظهور الأذان (بدون إزعاج)
          </div>
          <span className="text-[10.5px] font-bold text-accent-text">
            {displayMode === 'card'
              ? 'بطاقة مربعة · ~٨٨٪ عرض'
              : displayMode === 'banner'
              ? 'شريط علوي هادئ'
              : 'شاشة كاملة'}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5">
          {MODE_OPTIONS.map((opt) => {
            const Icon = opt.icon;
            const active = displayMode === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  setDisplayMode(opt.id);
                  setShowDua(false);
                  setIsSimVisible(true);
                }}
                className={`p-2 rounded-[var(--radius-row)] border text-right transition-colors cursor-pointer flex items-center gap-2 ${
                  active
                    ? 'bg-accent/10 border-accent text-accent-text'
                    : 'bg-surface-raised border-line text-text-secondary hover:text-text-primary hover:border-accent/40'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                <div className="min-w-0">
                  <div className="text-[11px] font-black truncate">{opt.label}</div>
                  <div className="text-[10px] text-text-muted truncate">{opt.sublabel}</div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Interactive Scenario Controls */}
      <div className="flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          onClick={() => setContextMode(contextMode === 'lockscreen' ? 'overapp' : 'lockscreen')}
          className={`min-h-8 px-2.5 rounded-lg border text-[11px] font-bold flex items-center gap-1 cursor-pointer transition-colors ${
            contextMode === 'lockscreen'
              ? 'bg-info/15 border-info text-info'
              : 'bg-surface-raised border-line text-text-secondary hover:text-text-primary'
          }`}
        >
          {contextMode === 'lockscreen' ? (
            <Lock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          ) : (
            <Smartphone className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          )}
          <span>{contextMode === 'lockscreen' ? 'شاشة القفل' : 'فوق تطبيق آخر'}</span>
        </button>

        <button
          type="button"
          onClick={() => setShowIqama((v) => !v)}
          className={`min-h-8 px-2.5 rounded-lg border text-[11px] font-bold flex items-center gap-1 cursor-pointer transition-colors ${
            showIqama
              ? 'bg-gold/15 border-gold text-gold-text'
              : 'bg-surface-raised border-line text-text-secondary hover:text-text-primary'
          }`}
        >
          <Timer className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>عدّاد الإقامة</span>
        </button>

        <button
          type="button"
          onClick={() => setFadeInEnabled((v) => !v)}
          className={`min-h-8 px-2.5 rounded-lg border text-[11px] font-bold flex items-center gap-1 cursor-pointer transition-colors ${
            fadeInEnabled
              ? 'bg-accent/15 border-accent text-accent-text'
              : 'bg-surface-raised border-line text-text-secondary hover:text-text-primary'
          }`}
        >
          <Volume2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>تلاشي تدريجي</span>
        </button>

        <button
          type="button"
          onClick={handleReplay}
          className="min-h-8 px-2.5 rounded-lg bg-surface-raised border border-line text-[11px] font-bold text-text-primary hover:border-accent/40 flex items-center gap-1 cursor-pointer ms-auto transition-colors"
        >
          <Play className="w-3 h-3 shrink-0" aria-hidden="true" />
          <span>إعادة المحاكاة</span>
        </button>
      </div>

      {/* Realistic Mini Phone Preview Viewport */}
      <div
        className={`relative rounded-[26px] border-4 border-zinc-900 overflow-hidden mx-auto max-w-[320px] h-[340px] flex flex-col justify-between transition-colors ${
          contextMode === 'lockscreen'
            ? 'bg-gradient-to-b from-slate-950 via-emerald-950/90 to-zinc-950'
            : 'bg-gradient-to-b from-zinc-800 via-zinc-900 to-zinc-950'
        }`}
      >
        {/* Simulated Status Bar */}
        <div className="relative z-10 flex items-center justify-between px-4 pt-2 pb-1 text-[10px] font-bold text-white/80 tabular-nums">
          <span>{prayerTime}</span>
          <span className="w-12 h-3 rounded-full bg-black/75" aria-hidden="true" />
          <span>١٠٠٪</span>
        </div>

        {/* Simulated Background Content */}
        {contextMode === 'lockscreen' ? (
          <div className="absolute inset-x-0 top-12 flex flex-col items-center text-white/85 pointer-events-none select-none">
            <span className="text-4xl font-black tracking-tight tabular-nums">٣:٢٤</span>
            <span className="text-[11px] font-semibold text-white/60 mt-0.5">الإثنين · ١١ رجب</span>
          </div>
        ) : (
          <div className="absolute inset-x-4 top-12 space-y-2.5 opacity-35 pointer-events-none select-none">
            <div className="h-3 w-2/3 rounded bg-white/30" />
            <div className="h-2.5 w-full rounded bg-white/20" />
            <div className="h-2.5 w-5/6 rounded bg-white/20" />
            <div className="h-16 w-full rounded-xl bg-white/15 mt-3" />
            <div className="h-2.5 w-3/4 rounded bg-white/20" />
            <div className="h-2.5 w-full rounded bg-white/20" />
          </div>
        )}

        {/* Active Athan Display Simulation */}
        <div
          className={`relative z-20 flex-1 flex px-3 pb-4 ${
            displayMode === 'banner'
              ? 'items-start pt-2'
              : displayMode === 'fullscreen'
              ? 'items-stretch p-0'
              : 'items-center justify-center'
          }`}
        >
          <AnimatePresence>
            {isSimVisible && displayMode === 'card' && (
              <motion.div
                key="sim-square-card"
                initial={{ opacity: 0, scale: 0.9, y: -12 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.92, y: -16 }}
                transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                drag="y"
                dragConstraints={{ top: -80, bottom: 0 }}
                dragElastic={0.2}
                onDragEnd={(_, info) => {
                  if (info.offset.y < -35) setIsSimVisible(false);
                }}
                className="w-full rounded-[24px] bg-zinc-950/90 backdrop-blur-md border border-emerald-400/35 shadow-2xl p-4 text-white space-y-3 cursor-grab active:cursor-grabbing"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-9 h-9 rounded-xl overflow-hidden border border-white/15 shrink-0">
                      <img
                        src="/images/logo.jpg"
                        alt="هِمَّتِي"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="min-w-0">
                      <div className="text-[10px] font-bold text-emerald-300">
                        {showIqama ? 'بعد الأذان · عدّاد الإقامة' : 'حان الآن موعد الأذان'}
                      </div>
                      <div className="text-sm font-black leading-tight truncate">
                        صلاة {prayerName}{' '}
                        <span className="text-amber-300 text-xs tabular-nums">{prayerTime}</span>
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsSimVisible(false)}
                    aria-label="إغلاق المعاينة"
                    className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center shrink-0 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>

                {showDua ? (
                  <p className="text-[11px] leading-relaxed text-amber-100 bg-white/5 border border-white/10 rounded-xl p-2.5">
                    «اللَّهُمَّ رَبَّ هَذِهِ الدَّعْوَةِ التَّامَّةِ وَالصَّلَاةِ الْقَائِمَةِ، آتِ مُحَمَّدًا الْوَسِيلَةَ وَالْفَضِيلَةَ...»
                  </p>
                ) : showIqama ? (
                  <div className="flex items-center justify-between px-3 py-2 rounded-xl bg-amber-500/15 border border-amber-400/30">
                    <span className="text-[11px] font-bold text-amber-200">متبقٍّ على الإقامة</span>
                    <span className="text-base font-black text-amber-300 tabular-nums">
                      {formatCountdown(iqamaSeconds)}
                    </span>
                  </div>
                ) : (
                  <div className="flex items-center justify-between px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-[11px]">
                    <span className="text-white/80 font-bold">
                      {isMuted
                        ? 'تم كتم الصوت مؤقتاً'
                        : fadeInEnabled
                        ? 'صوت متصاعد بلطف (Fade-In)'
                        : 'تشغيل الأذان مباشرة'}
                    </span>
                    <span className="w-2 h-2 rounded-full bg-emerald-400 shrink-0" />
                  </div>
                )}

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setIsMuted((m) => !m)}
                    className={`min-h-9 rounded-xl text-[11px] font-black flex items-center justify-center gap-1 cursor-pointer transition-colors ${
                      isMuted
                        ? 'bg-rose-500/25 border border-rose-400/40 text-rose-200'
                        : 'bg-white/10 hover:bg-white/20 text-white'
                    }`}
                  >
                    {isMuted ? (
                      <VolumeX className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    ) : (
                      <Volume2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    )}
                    <span>{isMuted ? 'مكتوم' : 'كتم الصوت'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowDua((d) => !d)}
                    className="min-h-9 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-black flex items-center justify-center gap-1 cursor-pointer transition-colors"
                  >
                    <Sparkles className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>{showDua ? 'إخفاء الدعاء' : 'دعاء الأذان'}</span>
                  </button>
                </div>

                <div className="text-center text-[9.5px] text-white/45 font-semibold">
                  اسحب البطاقة لأعلى للإخفاء · التطبيق المفتوح لا ينغلق
                </div>
              </motion.div>
            )}

            {isSimVisible && displayMode === 'banner' && (
              <motion.div
                key="sim-banner"
                initial={{ opacity: 0, y: -24 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -24 }}
                transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                className="w-full rounded-2xl bg-zinc-950/92 backdrop-blur-md border border-emerald-400/35 shadow-xl px-3 py-2.5 text-white flex items-center justify-between gap-2"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <div className="w-8 h-8 rounded-lg overflow-hidden border border-white/15 shrink-0">
                    <img
                      src="/images/logo.jpg"
                      alt="هِمَّتِي"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="min-w-0">
                    <div className="text-[11px] font-black truncate">
                      {showIqama
                        ? `الإقامة بعد ${formatCountdown(iqamaSeconds)}`
                        : `أذان ${prayerName} · ${prayerTime}`}
                    </div>
                    <div className="text-[10px] text-emerald-300 truncate">
                      {isMuted ? 'مكتوم' : 'اضغط لكتم الصوت أو الفتح'}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => setIsMuted((m) => !m)}
                    aria-label="كتم أو تشغيل"
                    className="w-7 h-7 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer"
                  >
                    {isMuted ? <VolumeX className="w-3.5 h-3.5 text-rose-300" /> : <Volume2 className="w-3.5 h-3.5 text-emerald-300" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsSimVisible(false)}
                    aria-label="إغلاق"
                    className="w-7 h-7 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              </motion.div>
            )}

            {isSimVisible && displayMode === 'fullscreen' && (
              <motion.div
                key="sim-fullscreen"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="w-full h-full bg-gradient-to-b from-emerald-950 via-[#081a15] to-black text-white p-4 flex flex-col items-center justify-center text-center gap-2.5"
              >
                <div className="w-11 h-11 rounded-2xl overflow-hidden border border-white/20 shrink-0">
                  <img
                    src="/images/logo.jpg"
                    alt="هِمَّتِي"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
                <span className="text-[10px] font-bold text-emerald-300">شاشة كاملة تقليدية</span>
                <div className="text-lg font-black">صلاة {prayerName}</div>
                <div className="text-xs font-bold text-amber-300 tabular-nums">
                  {showIqama ? `الإقامة: ${formatCountdown(iqamaSeconds)}` : prayerTime}
                </div>
                <button
                  type="button"
                  onClick={() => setIsSimVisible(false)}
                  className="mt-2 min-h-9 px-5 rounded-xl bg-emerald-600 text-white text-[11px] font-black cursor-pointer"
                >
                  إغلاق الشاشة الكاملة
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Bottom Gesture Bar */}
        <div className="relative z-10 flex justify-center pb-2" aria-hidden="true">
          <span className="w-20 h-1 rounded-full bg-white/40" />
        </div>
      </div>

      <p className="text-[11px] text-text-muted leading-relaxed">
        تم حفظ تفضيلك محلياً (<strong className="text-text-secondary">
          {displayMode === 'card' ? 'البطاقة المربعة العائمة' : displayMode === 'banner' ? 'الإشعار العلوي الهادئ' : 'الشاشة الكاملة'}
        </strong>) تمهيداً لمزامنته مع نافذة الأذان الأصلية على أندرويد.
      </p>
    </div>
  );
};

export default AthanDisplayModePreview;
