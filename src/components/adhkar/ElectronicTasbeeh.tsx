/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useCallback, useRef } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { RotateCcw, Trash2, CheckCircle2, Volume2, VolumeX, Maximize2 } from 'lucide-react';
import { FREE_TASBEEH_PRESETS } from '../../utils/adhkarData';
import { toArabicNumbers } from '../../utils/hijri';
import { UseAdhkarTasbeehReturn } from '../../hooks/useAdhkarTasbeeh';

export interface ElectronicTasbeehProps {
  tasbeeh: UseAdhkarTasbeehReturn;
}

const TASBEEH_COLORS: Record<string, { bg: string; targetBtn: string; dot: string; name: string }> = {
  emerald: {
    bg: 'bg-accent hover:bg-accent/90',
    targetBtn: 'bg-accent text-white border-accent',
    dot: 'bg-accent',
    name: 'زمردي',
  },
  indigo: {
    bg: 'bg-info hover:bg-info/90',
    targetBtn: 'bg-info text-white border-info',
    dot: 'bg-info',
    name: 'أزرق سماوي',
  },
  amber: {
    bg: 'bg-gold hover:bg-gold/90',
    targetBtn: 'bg-gold text-white border-gold',
    dot: 'bg-gold',
    name: 'ذهبي',
  },
  rose: {
    bg: 'bg-danger hover:bg-danger/90',
    targetBtn: 'bg-danger text-white border-danger',
    dot: 'bg-danger',
    name: 'مرجاني',
  },
  slate: {
    bg: 'bg-surface-raised hover:bg-surface-page',
    targetBtn: 'bg-surface-card text-text-primary border-line',
    dot: 'bg-text-secondary',
    name: 'أوبسيديان',
  },
};

export const ElectronicTasbeeh: React.FC<ElectronicTasbeehProps> = ({ tasbeeh }) => {
  const {
    tasbeehPresetIdx,
    setTasbeehPresetIdx,
    customTasbeehText,
    setCustomTasbeehText,
    isCustomTasbeeh,
    setIsCustomTasbeeh,
    tasbeehCount,
    setTasbeehCount,
    tasbeehTarget,
    setTasbeehTarget,
    tasbeehColor,
    selectColor,
    customTasbeehs,
    addCustomTasbeeh,
    removeCustomTasbeeh,
    handleIncrementTasbeeh,
    resetCount,
    showCompletionNotice,
  } = tasbeeh;

  const activeColor = TASBEEH_COLORS[tasbeehColor] || TASBEEH_COLORS.emerald;
  const isNeutralOrb = tasbeehColor === 'slate';
  const [ripples, setRipples] = useState<number[]>([]);
  const [softClickEnabled, setSoftClickEnabled] = useState<boolean>(false);
  const [wideTapZone, setWideTapZone] = useState<boolean>(false);
  const clickAudioCtxRef = useRef<AudioContext | null>(null);

  const playSoftBeadClick = useCallback((isCycleComplete: boolean) => {
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      if (!clickAudioCtxRef.current) {
        clickAudioCtxRef.current = new AudioCtx();
      }
      const ctx = clickAudioCtxRef.current;
      if (ctx.state === 'suspended') {
        void ctx.resume();
      }
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = isCycleComplete ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(isCycleComplete ? 660 : 320, now);
      osc.frequency.exponentialRampToValueAtTime(isCycleComplete ? 880 : 140, now + (isCycleComplete ? 0.16 : 0.045));
      gain.gain.setValueAtTime(isCycleComplete ? 0.12 : 0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + (isCycleComplete ? 0.28 : 0.055));
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + (isCycleComplete ? 0.3 : 0.06));
    } catch {
      // silent fallback if audio context is blocked
    }
  }, []);

  const handleTapWithRipple = useCallback(() => {
    const id = Date.now() + Math.random();
    const isCompleting = tasbeehTarget > 0 && tasbeehCount + 1 >= tasbeehTarget;
    setRipples((prev) => [...prev.slice(-2), id]);
    window.setTimeout(() => {
      setRipples((prev) => prev.filter((r) => r !== id));
    }, 520);
    if (softClickEnabled) {
      playSoftBeadClick(isCompleting);
    }
    try {
      if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
        navigator.vibrate(isCompleting ? [30, 50, 45] : 18);
      }
    } catch {
      // ignore on unsupported devices
    }
    handleIncrementTasbeeh();
  }, [handleIncrementTasbeeh, tasbeehCount, tasbeehTarget, softClickEnabled, playSoftBeadClick]);

  return (
    <div className="space-y-5 text-right">
      <div className="bg-surface-card rounded-[var(--radius-card)] p-4 sm:p-5 border border-line space-y-4">
        <div className="flex flex-wrap justify-between items-center gap-2">
          <span className="text-sm font-black text-text-primary">اختر الذكر المفضل</span>
          <div className="flex gap-1.5 bg-surface-raised border border-line p-1 rounded-[var(--radius-row)]">
            <button
              type="button"
              onClick={() => setIsCustomTasbeeh(false)}
              className={`min-h-9 px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-colors whitespace-nowrap ${
                !isCustomTasbeeh
                  ? 'bg-accent text-white font-extrabold'
                  : 'text-text-secondary hover:text-text-primary'
              }`}
            >
              الرئيسية
            </button>
            <button
              type="button"
              onClick={() => setIsCustomTasbeeh(true)}
              className={`min-h-9 px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-colors whitespace-nowrap ${
                isCustomTasbeeh
                  ? 'bg-accent text-white font-extrabold'
                  : 'text-text-secondary hover:text-text-primary'
              }`}
            >
              كتابة مخصص
            </button>
          </div>
        </div>

        {/* Presets vs Custom input */}
        {!isCustomTasbeeh ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-40 overflow-y-auto no-scrollbar pe-1">
            {FREE_TASBEEH_PRESETS.map((preset, i) => (
              <button
                key={preset.text}
                type="button"
                onClick={() => {
                  setTasbeehPresetIdx(i);
                  setTasbeehCount(0);
                }}
                className={`min-h-11 p-2.5 rounded-[var(--radius-row)] border text-xs font-semibold text-right transition-colors cursor-pointer ${
                  tasbeehPresetIdx === i
                    ? 'border-accent bg-accent/10 text-accent-text font-extrabold'
                    : 'border-line bg-surface-raised text-text-secondary hover:text-text-primary hover:bg-surface-page'
                }`}
              >
                {preset.text}
              </button>
            ))}
          </div>
        ) : (
          <div className="space-y-3">
            <div className="flex gap-2">
              <input
                type="text"
                value={customTasbeehText}
                onChange={(e) => setCustomTasbeehText(e.target.value)}
                placeholder="اكتب صيغة الذكر الخاص بك..."
                className="flex-1 min-h-11 py-2 px-3 bg-surface-raised border border-line rounded-[var(--radius-row)] text-xs font-bold text-text-primary placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-accent"
              />
              <button
                type="button"
                onClick={() => {
                  if (customTasbeehText.trim()) {
                    addCustomTasbeeh(customTasbeehText.trim());
                  }
                }}
                className="min-h-11 py-2 px-4 bg-accent hover:bg-accent/90 text-white rounded-[var(--radius-row)] text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                حفظ
              </button>
            </div>

            {customTasbeehs.length > 0 && (
              <div className="flex flex-wrap gap-2 pt-1">
                {customTasbeehs.map((txt) => (
                  <div
                    key={txt}
                    onClick={() => {
                      setCustomTasbeehText(txt);
                      setTasbeehCount(0);
                    }}
                    className="min-h-9 text-xs bg-surface-raised text-text-primary py-1.5 px-3 rounded-[var(--radius-row)] border border-line flex items-center gap-2 cursor-pointer hover:bg-surface-page"
                  >
                    <span>{txt}</span>
                    <button
                      type="button"
                      aria-label={`حذف ${txt}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        removeCustomTasbeeh(txt);
                      }}
                      className="p-1 text-danger hover:text-danger/80 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Completion Notice */}
      {showCompletionNotice && (
        <div className="bg-accent/10 border border-accent/30 p-3.5 rounded-[var(--radius-row)] flex items-center justify-center gap-2 text-accent-text font-bold text-xs">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>
            ما شاء الله! أتممت دورة التسبيح ({toArabicNumbers(tasbeehTarget)} مرة) تقبل الله طاعتكم.
          </span>
        </div>
      )}

      {/* Interactive Counter Ring */}
      <div
        onClick={wideTapZone ? handleTapWithRipple : undefined}
        className={`bg-surface-card rounded-[var(--radius-card)] p-6 sm:p-8 border transition-colors flex flex-col items-center justify-center space-y-5 relative overflow-hidden ${
          wideTapZone ? 'border-accent/50 cursor-pointer select-none' : 'border-line'
        }`}
      >
        {/* Target, Color & Sensory Controls */}
        <div
          onClick={(e) => e.stopPropagation()}
          className="flex flex-wrap items-center justify-center gap-3 border-b border-line pb-3.5 w-full"
        >
          <div className="flex items-center gap-1.5">
            <span className="text-xs font-bold text-text-muted">الهدف:</span>
            {[33, 100, 1000].map((tgt) => (
              <button
                key={tgt}
                type="button"
                onClick={() => {
                  setTasbeehTarget(tgt);
                  setTasbeehCount(0);
                }}
                aria-label={`تحديد هدف التسبيح ${toArabicNumbers(tgt)} مرة`}
                className={`min-h-9 px-3 py-1 rounded-[var(--radius-row)] text-xs font-black transition-colors cursor-pointer border tabular-nums ${
                  tasbeehTarget === tgt
                    ? activeColor.targetBtn
                    : 'bg-surface-raised border-line text-text-secondary hover:text-text-primary'
                }`}
              >
                {toArabicNumbers(tgt)}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-text-muted">اللون:</span>
            <div className="flex items-center gap-1.5">
              {Object.keys(TASBEEH_COLORS).map((cKey) => {
                const cObj = TASBEEH_COLORS[cKey];
                const isSelected = tasbeehColor === cKey;
                return (
                  <button
                    key={cKey}
                    type="button"
                    onClick={() => selectColor(cKey)}
                    title={cObj.name}
                    aria-label={`لون السبحة: ${cObj.name}`}
                    className={`w-6 h-6 rounded-full ${cObj.dot} border-2 transition-transform cursor-pointer ${
                      isSelected
                        ? 'border-text-primary scale-110'
                        : 'border-transparent opacity-70 hover:opacity-100'
                    }`}
                  />
                );
              })}
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setSoftClickEnabled((v) => !v)}
              aria-label={softClickEnabled ? 'كتم صوت نقرة التسبيح' : 'تفعيل صوت نقرة التسبيح الهادئة'}
              className={`min-h-9 px-2.5 rounded-[var(--radius-row)] border text-[11px] font-bold flex items-center gap-1 cursor-pointer transition-colors ${
                softClickEnabled
                  ? 'bg-accent/15 border-accent text-accent-text'
                  : 'bg-surface-raised border-line text-text-secondary hover:text-text-primary'
              }`}
            >
              {softClickEnabled ? <Volume2 className="w-3.5 h-3.5 shrink-0" /> : <VolumeX className="w-3.5 h-3.5 shrink-0" />}
              <span>نقرة هادئة</span>
            </button>
            <button
              type="button"
              onClick={() => setWideTapZone((v) => !v)}
              aria-label={wideTapZone ? 'إيقاف مساحة اللمس الواسعة' : 'تفعيل مساحة اللمس الواسعة'}
              className={`min-h-9 px-2.5 rounded-[var(--radius-row)] border text-[11px] font-bold flex items-center gap-1 cursor-pointer transition-colors ${
                wideTapZone
                  ? 'bg-accent/15 border-accent text-accent-text'
                  : 'bg-surface-raised border-line text-text-secondary hover:text-text-primary'
              }`}
            >
              <Maximize2 className="w-3.5 h-3.5 shrink-0" />
              <span>لمس واسع</span>
            </button>
          </div>
        </div>

        {/* Main Tasbeeh Button with Subtle Visual Ripple */}
        <div
          onClick={wideTapZone ? (e) => e.stopPropagation() : undefined}
          className="relative flex items-center justify-center w-56 h-56"
        >
          <AnimatePresence>
            {ripples.map((id) => (
              <motion.span
                key={id}
                aria-hidden="true"
                initial={{ scale: 0.9, opacity: 0.5 }}
                animate={{ scale: 1.24, opacity: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                className="absolute inset-2 rounded-full border-2 border-accent pointer-events-none"
              />
            ))}
          </AnimatePresence>

          <motion.button
            type="button"
            whileTap={{ scale: 0.95 }}
            transition={{ duration: 0.12 }}
            onClick={handleTapWithRipple}
            aria-label={`تسبيح: ${toArabicNumbers(tasbeehCount)} من ${toArabicNumbers(tasbeehTarget)}`}
            className={`relative w-52 h-52 rounded-full ${activeColor.bg} ${
              isNeutralOrb ? 'text-text-primary border-accent' : 'text-white border-line'
            } flex flex-col items-center justify-center border-4 cursor-pointer select-none tabular-nums focus:outline-none focus-visible:ring-2 focus-visible:ring-accent`}
          >
            <motion.span
              key={tasbeehCount}
              initial={{ scale: 1.12, opacity: 0.8 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.15, ease: [0.16, 1, 0.3, 1] }}
              className="text-5xl font-black"
            >
              {toArabicNumbers(tasbeehCount)}
            </motion.span>
            <span
              className={`text-xs font-extrabold mt-1 border-t pt-1 px-4 ${
                isNeutralOrb ? 'text-text-secondary border-line' : 'text-white/90 border-white/25'
              }`}
            >
              من {toArabicNumbers(tasbeehTarget)}
            </span>
            <span
              className={`text-[11px] font-extrabold mt-2 px-3 py-0.5 rounded-full ${
                isNeutralOrb ? 'bg-surface-card text-text-secondary' : 'bg-black/20 text-white'
              }`}
            >
              اضغط للتسبيح
            </span>
          </motion.button>
        </div>

        {/* Current Text Display */}
        <p className="text-base font-black text-text-primary text-center max-w-sm">
          {isCustomTasbeeh
            ? customTasbeehText || 'سُبْحَانَ اللهِ'
            : FREE_TASBEEH_PRESETS[tasbeehPresetIdx].text}
        </p>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            resetCount();
          }}
          aria-label="تصفير وإعادة تعيين عداد التسبيح"
          className="min-h-10 py-2 px-4 bg-surface-raised hover:bg-surface-page border border-line text-text-secondary hover:text-text-primary rounded-[var(--radius-row)] transition-colors cursor-pointer text-xs font-bold flex items-center gap-1.5"
        >
          <RotateCcw className="w-4 h-4 shrink-0" />
          <span>إعادة العداد</span>
        </button>
        {wideTapZone && (
          <p className="text-[11px] font-bold text-accent-text">
            وضع اللمس الواسع مفعّل — اضغط في أي مكان داخل البطاقة للتسبيح
          </p>
        )}
      </div>
    </div>
  );
};

export default ElectronicTasbeeh;
