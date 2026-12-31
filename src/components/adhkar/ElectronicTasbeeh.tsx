/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useCallback, useRef, useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { RotateCcw, Trash2, CheckCircle2, Volume2, VolumeX, Maximize2, Lock, Unlock, Target } from 'lucide-react';
import { FREE_TASBEEH_PRESETS } from '../../utils/adhkarData';
import { toArabicNumbers } from '../../utils/hijri';
import { UseAdhkarTasbeehReturn, DAILY_TASBEEH_GOAL_OPTIONS } from '../../hooks/useAdhkarTasbeeh';
import { useVolumeCounter } from '../../hooks/useVolumeCounter';
import {
  TASBEEH_COLORS,
  TASBEEH_COLOR_KEYS,
  TASBEEH_TEXTURES,
  TASBEEH_TEXTURE_EVENT,
  TasbeehTextureId,
  getSavedTasbeehTexture,
  setSavedTasbeehTexture,
  getTasbeehTextureOverlayStyle,
} from './tasbeehColors';

export interface ElectronicTasbeehProps {
  tasbeeh: UseAdhkarTasbeehReturn;
}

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
    dailyGoal,
    setDailyGoal,
    todayTotal,
    dailyGoalReached,
  } = tasbeeh;

  const activeColor = TASBEEH_COLORS[tasbeehColor] || TASBEEH_COLORS.emerald;
  const isNeutralOrb = Boolean(activeColor.isNeutral);
  const [texture, setTexture] = useState<TasbeehTextureId>(() => getSavedTasbeehTexture());
  const [ripples, setRipples] = useState<number[]>([]);
  const [burstKey, setBurstKey] = useState<number>(0);
  const [softClickEnabled, setSoftClickEnabled] = useState<boolean>(false);
  const [wideTapZone, setWideTapZone] = useState<boolean>(false);
  const [volumeCountEnabled, setVolumeCountEnabled] = useState<boolean>(true);
  const [isTouchLocked, setIsTouchLocked] = useState<boolean>(false);
  const clickAudioCtxRef = useRef<AudioContext | null>(null);
  const dailyProgressPct = Math.min(100, Math.round((todayTotal / Math.max(1, dailyGoal)) * 100));

  useEffect(() => {
    const onTex = (e: Event) => {
      const next = (e as CustomEvent<TasbeehTextureId>).detail;
      if (next === 'smooth' || next === 'wood' || next === 'stone' || next === 'geometric') {
        setTexture(next);
      }
    };
    window.addEventListener(TASBEEH_TEXTURE_EVENT, onTex);
    return () => window.removeEventListener(TASBEEH_TEXTURE_EVENT, onTex);
  }, []);

  const textureStyle = getTasbeehTextureOverlayStyle(texture, isNeutralOrb);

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
    setRipples((prev) => [...prev.slice(-3), id]);
    window.setTimeout(() => {
      setRipples((prev) => prev.filter((r) => r !== id));
    }, 640);
    if (isCompleting) {
      setBurstKey((k) => k + 1);
    }
    if (softClickEnabled) {
      playSoftBeadClick(isCompleting);
    }
    // Haptics (gentle tap tick + distinctive completion pulse) are handled by useAdhkarFeedback via handleIncrementTasbeeh
    handleIncrementTasbeeh();
  }, [handleIncrementTasbeeh, tasbeehCount, tasbeehTarget, softClickEnabled, playSoftBeadClick]);

  useVolumeCounter(volumeCountEnabled, handleTapWithRipple);

  return (
    <div className="space-y-4 text-right">
      {/* Calm Daily Tasbeeh Goal Card */}
      <div className="bg-surface-card rounded-[var(--radius-card)] px-4 py-3.5 border border-line space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-8 h-8 rounded-[var(--radius-row)] bg-accent/10 border border-accent/25 flex items-center justify-center shrink-0">
              <Target className="w-4 h-4 text-accent-text" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-black text-text-primary leading-tight">
                هدفك اليومي من التسبيح
              </p>
              <p className="text-[11px] font-bold text-text-muted tabular-nums">
                {toArabicNumbers(todayTotal)} من {toArabicNumbers(dailyGoal)} تسبيحة
                {dailyGoalReached ? ' · ما شاء الله أتممت الهدف' : ''}
              </p>
            </div>
          </div>

          {!isTouchLocked && (
            <div className="flex items-center gap-1">
              {DAILY_TASBEEH_GOAL_OPTIONS.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setDailyGoal(opt)}
                  className={`min-h-8 px-2 rounded-lg text-[11px] font-black border transition-colors cursor-pointer tabular-nums ${
                    dailyGoal === opt
                      ? 'bg-accent/15 border-accent text-accent-text'
                      : 'bg-surface-raised border-line text-text-secondary hover:text-text-primary'
                  }`}
                >
                  {toArabicNumbers(opt)}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="w-full h-1.5 rounded-full bg-surface-raised overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-300 ${
              dailyGoalReached ? 'bg-emerald-500' : 'bg-accent'
            }`}
            style={{ width: `${dailyProgressPct}%` }}
          />
        </div>
      </div>

      {!isTouchLocked && (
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
      )}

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
        {/* Touch-lock Banner or Target/Color/Sensory Controls */}
        {isTouchLocked ? (
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-[var(--radius-row)] bg-gold/10 border border-gold/30"
          >
            <span className="text-[11px] font-bold text-gold-text flex items-center gap-1.5">
              <Lock className="w-3.5 h-3.5 shrink-0" />
              <span>قفل اللمس مفعّل لمنع الخروج أو التبديل بالخطأ</span>
            </span>
            <button
              type="button"
              onClick={() => setIsTouchLocked(false)}
              className="min-h-8 px-2.5 rounded-lg bg-surface-card border border-line text-text-primary text-[11px] font-black cursor-pointer flex items-center gap-1 shrink-0"
            >
              <Unlock className="w-3.5 h-3.5 shrink-0" />
              <span>إلغاء القفل</span>
            </button>
          </div>
        ) : (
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
              {TASBEEH_COLOR_KEYS.map((cKey) => {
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
            <button
              type="button"
              onClick={() => setVolumeCountEnabled((v) => !v)}
              className={`min-h-9 px-2.5 rounded-[var(--radius-row)] border text-[11px] font-bold flex items-center gap-1 cursor-pointer transition-colors ${
                volumeCountEnabled
                  ? 'bg-info/15 border-info/50 text-info'
                  : 'bg-surface-raised border-line text-text-secondary hover:text-text-primary'
              }`}
            >
              <span>زر الصوت</span>
            </button>
            <button
              type="button"
              onClick={() => setIsTouchLocked(true)}
              aria-label="تفعيل قفل اللمس العرضي"
              title="قفل الأزرار أثناء التسبيح"
              className="min-h-9 px-2.5 rounded-[var(--radius-row)] border text-[11px] font-bold flex items-center gap-1 cursor-pointer transition-colors bg-surface-raised border-line text-text-secondary hover:text-text-primary"
            >
              <Lock className="w-3.5 h-3.5 shrink-0" />
              <span>قفل اللمس</span>
            </button>
          </div>

          <div className="flex items-center gap-1.5 w-full justify-center pt-1">
            <span className="text-[11px] font-bold text-text-muted">الملمس:</span>
            {TASBEEH_TEXTURES.map((tex) => {
              const selected = texture === tex.id;
              return (
                <button
                  key={tex.id}
                  type="button"
                  onClick={() => {
                    setTexture(tex.id);
                    setSavedTasbeehTexture(tex.id);
                  }}
                  className={`min-h-8 px-2.5 rounded-[var(--radius-row)] border text-[11px] font-bold flex items-center gap-1.5 cursor-pointer transition-colors ${
                    selected
                      ? 'bg-accent/15 border-accent text-accent-text'
                      : 'bg-surface-raised border-line text-text-secondary hover:text-text-primary'
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`w-3.5 h-3.5 rounded-full border border-white/25 ${activeColor.dot} shrink-0`}
                    style={{ backgroundImage: tex.previewBg }}
                  />
                  <span>{tex.name}</span>
                </button>
              );
            })}
          </div>
        </div>
        )}

        {/* Main Tasbeeh Button with Dual Staggered Ripples & Orbital Beads */}
        <div
          onClick={wideTapZone ? (e) => e.stopPropagation() : undefined}
          className="relative flex items-center justify-center w-60 h-60"
        >
          <AnimatePresence>
            {ripples.map((id) => (
              <React.Fragment key={id}>
                <motion.span
                  aria-hidden="true"
                  initial={{ scale: 0.88, opacity: 0.6 }}
                  animate={{ scale: 1.32, opacity: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.56, ease: [0.16, 1, 0.3, 1] }}
                  className={`absolute inset-3 rounded-full border-2 ${activeColor.ringBorder} pointer-events-none`}
                />
                <motion.span
                  aria-hidden="true"
                  initial={{ scale: 0.9, opacity: 0.38 }}
                  animate={{ scale: 1.48, opacity: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.62, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
                  className={`absolute inset-3 rounded-full border ${activeColor.ringBorder} pointer-events-none`}
                />
              </React.Fragment>
            ))}
          </AnimatePresence>

          {burstKey > 0 && (
            <motion.span
              key={`tasbeeh-burst-${burstKey}`}
              aria-hidden="true"
              initial={{ scale: 0.9, opacity: 0.85 }}
              animate={{ scale: 1.56, opacity: 0 }}
              transition={{ duration: 0.72, ease: [0.16, 1, 0.3, 1] }}
              className="absolute inset-2 rounded-full border-4 border-amber-300 pointer-events-none"
            />
          )}

          {/* Orbital 33-Bead Ring */}
          {tasbeehTarget === 33 && (
            <svg
              aria-hidden="true"
              viewBox="0 0 220 220"
              className="absolute inset-0 w-full h-full pointer-events-none"
            >
              {Array.from({ length: 33 }).map((_, idx) => {
                const angle = (idx / 33) * Math.PI * 2 - Math.PI / 2;
                const r = 104;
                const cx = 110 + r * Math.cos(angle);
                const cy = 110 + r * Math.sin(angle);
                const lit = idx < tasbeehCount;
                return (
                  <circle
                    key={idx}
                    cx={cx}
                    cy={cy}
                    r={lit ? 3.8 : 2.3}
                    fill={lit ? activeColor.accentHex : 'currentColor'}
                    className={lit ? 'transition-all duration-200' : 'text-line transition-all duration-200'}
                  />
                );
              })}
            </svg>
          )}

          <motion.button
            type="button"
            whileTap={{ scale: 0.93 }}
            transition={{ duration: 0.11, ease: [0.16, 1, 0.3, 1] }}
            onClick={handleTapWithRipple}
            aria-label={`تسبيح: ${toArabicNumbers(tasbeehCount)} من ${toArabicNumbers(tasbeehTarget)}`}
            className={`relative w-48 h-48 rounded-full ${activeColor.bg} ${activeColor.glowClass} ${
              isNeutralOrb ? 'text-text-primary border-accent' : 'text-white border-white/25'
            } flex flex-col items-center justify-center border-4 cursor-pointer select-none tabular-nums focus:outline-none focus-visible:ring-2 focus-visible:ring-accent overflow-hidden`}
          >
            {/* Tactile Surface Texture Overlay on the button itself */}
            <span
              aria-hidden="true"
              className="absolute inset-0 rounded-full pointer-events-none"
              style={textureStyle}
            />
            {/* Radial Progress Ring */}
            <svg className="absolute inset-0 w-full h-full -rotate-90 pointer-events-none p-1.5" viewBox="0 0 180 180">
              <circle cx="90" cy="90" r="82" stroke="currentColor" strokeWidth="5" className={isNeutralOrb ? 'text-line' : 'text-white/20'} fill="transparent" />
              <circle
                cx="90"
                cy="90"
                r="82"
                stroke="currentColor"
                strokeWidth="7"
                className={isNeutralOrb ? 'text-accent transition-all duration-250' : 'text-white transition-all duration-250'}
                strokeDasharray={2 * Math.PI * 82}
                strokeDashoffset={2 * Math.PI * 82 * (1 - Math.min(1, tasbeehTarget > 0 ? tasbeehCount / tasbeehTarget : 0))}
                strokeLinecap="round"
                fill="transparent"
              />
            </svg>

            <motion.span
              key={tasbeehCount}
              initial={{ scale: 1.16, y: -2, opacity: 0.82 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
              className="text-5xl font-black z-10"
            >
              {toArabicNumbers(tasbeehCount)}
            </motion.span>
            <span
              className={`text-xs font-extrabold mt-1 border-t pt-1 px-4 z-10 ${
                isNeutralOrb ? 'text-text-secondary border-line' : 'text-white/90 border-white/25'
              }`}
            >
              من {toArabicNumbers(tasbeehTarget)}
            </span>
            <span
              className={`text-[11px] font-extrabold mt-2 px-3 py-0.5 rounded-full z-10 ${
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

        {!isTouchLocked && (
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
        )}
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
