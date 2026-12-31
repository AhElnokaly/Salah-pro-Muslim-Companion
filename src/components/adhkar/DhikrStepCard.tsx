/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback } from 'react';
import { Star, Copy, Sparkles, ChevronRight, ChevronLeft, Check, Palette, Maximize2, Play, Pause, Volume2, Lock, Unlock } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { DhikrItem } from '../../utils/adhkarData';
import { toArabicNumbers } from '../../utils/hijri';
import { useVolumeCounter } from '../../hooks/useVolumeCounter';
import {
  TASBEEH_COLORS,
  TASBEEH_COLOR_KEYS,
  TASBEEH_COLOR_EVENT,
  TASBEEH_TEXTURES,
  TASBEEH_TEXTURE_EVENT,
  TasbeehTextureId,
  getSavedTasbeehColorKey,
  setSavedTasbeehColorKey,
  getTasbeehColorOption,
  getSavedTasbeehTexture,
  setSavedTasbeehTexture,
  getTasbeehTextureOverlayStyle,
} from './tasbeehColors';

export interface DhikrStepCardProps {
  currentItem: DhikrItem;
  safeDhikrIdx: number;
  totalItems: number;
  currentCount: number;
  targetCount: number;
  isCompleted: boolean;
  isFavorited: boolean;
  fontSize: 'md' | 'lg' | 'xl';
  isCopied: boolean;
  particles: Array<{ id: number; text: string; x: number; y: number }>;
  onToggleFavorite: (e: React.MouseEvent) => void;
  onCopyText: () => void;
  onIncrement: () => void;
  onMarkDone: () => void;
  onPrev: () => void;
  onNext: () => void;
  isAutoPlaying?: boolean;
  onToggleAutoPlay?: () => void;
  isTouchLocked?: boolean;
  onToggleTouchLock?: () => void;
}

export const DhikrStepCard: React.FC<DhikrStepCardProps> = ({
  currentItem,
  safeDhikrIdx,
  totalItems,
  currentCount,
  targetCount,
  isCompleted,
  isFavorited,
  fontSize,
  isCopied,
  particles,
  onToggleFavorite,
  onCopyText,
  onIncrement,
  onMarkDone,
  onPrev,
  onNext,
  isAutoPlaying = false,
  onToggleAutoPlay,
  isTouchLocked: controlledLocked,
  onToggleTouchLock,
}) => {
  const [colorKey, setColorKey] = useState<string>(() => getSavedTasbeehColorKey());
  const [texture, setTexture] = useState<TasbeehTextureId>(() => getSavedTasbeehTexture());
  const [showColorPicker, setShowColorPicker] = useState(false);
  const [wideTapZone, setWideTapZone] = useState(false);
  const [volumeMode, setVolumeMode] = useState(true);
  const [internalLocked, setInternalLocked] = useState(false);
  const [ripples, setRipples] = useState<number[]>([]);
  const [burstKey, setBurstKey] = useState<number>(0);

  const isTouchLocked = controlledLocked !== undefined ? controlledLocked : internalLocked;
  const handleToggleLock = useCallback(() => {
    setShowColorPicker(false);
    if (onToggleTouchLock) onToggleTouchLock();
    else setInternalLocked((v) => !v);
  }, [onToggleTouchLock]);

  useEffect(() => {
    const onColorChange = (e: Event) => {
      const next = (e as CustomEvent<string>).detail;
      if (typeof next === 'string') setColorKey(next);
    };
    const onTextureChange = (e: Event) => {
      const next = (e as CustomEvent<TasbeehTextureId>).detail;
      if (next === 'smooth' || next === 'wood' || next === 'stone' || next === 'geometric') {
        setTexture(next);
      }
    };
    window.addEventListener(TASBEEH_COLOR_EVENT, onColorChange);
    window.addEventListener(TASBEEH_TEXTURE_EVENT, onTextureChange);
    return () => {
      window.removeEventListener(TASBEEH_COLOR_EVENT, onColorChange);
      window.removeEventListener(TASBEEH_TEXTURE_EVENT, onTextureChange);
    };
  }, []);

  const activeColor = getTasbeehColorOption(colorKey);
  const isNeutralOrb = Boolean(activeColor.isNeutral);
  const textureStyle = getTasbeehTextureOverlayStyle(texture, isNeutralOrb);
  const showBeads = targetCount >= 2 && targetCount <= 33;

  const handleTap = useCallback(() => {
    const id = Date.now() + Math.random();
    const isCompleting = currentCount + 1 >= targetCount;
    setRipples((prev) => [...prev.slice(-3), id]);
    window.setTimeout(() => {
      setRipples((prev) => prev.filter((r) => r !== id));
    }, 620);

    if (isCompleting) {
      setBurstKey((k) => k + 1);
    }

    // Haptics (soft tick per tap + distinctive completion pulse) are handled by useAdhkarFeedback via onIncrement
    onIncrement();
  }, [currentCount, targetCount, onIncrement]);

  useVolumeCounter(volumeMode, handleTap);

  const progressRatio = Math.min(1, targetCount > 0 ? currentCount / targetCount : 0);

  return (
    <div
      className={`rounded-[var(--radius-card)] p-3 sm:p-4 border transition-colors overflow-hidden flex flex-col justify-between gap-2.5 min-h-[calc(100dvh-215px)] sm:min-h-[calc(100dvh-205px)] max-h-[calc(100dvh-160px)] ${
        isFavorited ? 'bg-surface-card border-gold/50' : 'bg-surface-card border-line'
      }`}
    >
      {/* Top Progress Strip inside card */}
      <div className="space-y-1.5 shrink-0">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 min-w-0">
            <button
              type="button"
              onClick={onToggleFavorite}
              disabled={isTouchLocked}
              aria-label={isFavorited ? 'إزالة هذا الذكر من المفضلة' : 'إضافة هذا الذكر إلى المفضلة'}
              className={`min-h-8 min-w-8 p-1.5 rounded-[var(--radius-row)] border transition-colors flex items-center justify-center shrink-0 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed ${
                isFavorited
                  ? 'bg-gold/15 text-gold-text border-gold/40'
                  : 'bg-surface-raised text-text-muted hover:text-gold-text border-line'
              }`}
              title={isFavorited ? 'إزالة من المفضلة' : 'إضافة للمفضلة'}
            >
              <Star className={`w-3.5 h-3.5 ${isFavorited ? 'fill-gold text-gold' : ''}`} />
            </button>

            <span className="text-xs font-black text-info truncate">
              {currentItem.title || `الذكر ${toArabicNumbers(safeDhikrIdx + 1)}`}
            </span>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={handleToggleLock}
              aria-label={isTouchLocked ? 'إلغاء قفل اللمس' : 'تفعيل قفل اللمس'}
              title={isTouchLocked ? 'إلغاء قفل اللمس' : 'قفل الأزرار أثناء الذكر'}
              className={`min-h-8 px-2 py-1 rounded-[var(--radius-row)] border cursor-pointer flex items-center gap-1 text-[11px] font-bold transition-colors ${
                isTouchLocked
                  ? 'bg-gold/15 border-gold/50 text-gold-text'
                  : 'bg-surface-raised border-line text-text-secondary hover:text-text-primary'
              }`}
            >
              {isTouchLocked ? <Unlock className="w-3.5 h-3.5 shrink-0" /> : <Lock className="w-3.5 h-3.5 shrink-0" />}
              {isTouchLocked && <span className="text-[10.5px]">فتح</span>}
            </button>

            {!isTouchLocked && onToggleAutoPlay && (
              <button
                type="button"
                onClick={onToggleAutoPlay}
                aria-label={isAutoPlaying ? 'إيقاف التشغيل المتتابع' : 'تشغيل متتابع للأذكار'}
                title={isAutoPlaying ? 'إيقاف التشغيل المتتابع' : 'تشغيل متتابع'}
                className={`min-h-8 px-2 py-1 rounded-[var(--radius-row)] border cursor-pointer flex items-center gap-1 text-[11px] font-bold transition-colors ${
                  isAutoPlaying
                    ? 'bg-accent/15 border-accent text-accent-text'
                    : 'bg-surface-raised border-line text-text-secondary hover:text-text-primary'
                }`}
              >
                {isAutoPlaying ? <Pause className="w-3.5 h-3.5 shrink-0" /> : <Play className="w-3.5 h-3.5 shrink-0" />}
              </button>
            )}

            {!isTouchLocked && (
              <button
                type="button"
                onClick={() => setWideTapZone((v) => !v)}
                aria-label={wideTapZone ? 'إيقاف اللمس الواسع' : 'تفعيل اللمس الواسع'}
                title="لمس في أي مكان داخل البطاقة"
                className={`min-h-8 min-w-8 p-1.5 rounded-[var(--radius-row)] border cursor-pointer flex items-center justify-center transition-colors ${
                  wideTapZone
                    ? 'bg-accent/15 border-accent text-accent-text'
                    : 'bg-surface-raised border-line text-text-secondary hover:text-text-primary'
                }`}
              >
                <Maximize2 className="w-3.5 h-3.5 shrink-0" />
              </button>
            )}

            {!isTouchLocked && (
              <button
                type="button"
                onClick={() => setShowColorPicker((v) => !v)}
                aria-label="تخصيص لون وملمس زر التسبيح"
                title="لون وملمس زر التسبيح"
                className={`min-h-8 px-2 py-1 rounded-[var(--radius-row)] border cursor-pointer flex items-center gap-1 text-[11px] font-bold transition-colors ${
                  showColorPicker
                    ? 'bg-surface-raised border-accent text-accent-text'
                    : 'bg-surface-raised border-line text-text-secondary hover:text-text-primary'
                }`}
              >
                <span className={`w-2.5 h-2.5 rounded-full ${activeColor.dot} shrink-0`} />
                <Palette className="w-3.5 h-3.5 shrink-0" />
              </button>
            )}

            {!isTouchLocked && (
              <button
                type="button"
                onClick={onCopyText}
                className="min-h-8 px-2 py-1 rounded-[var(--radius-row)] text-text-secondary hover:text-text-primary bg-surface-raised border border-line cursor-pointer flex items-center gap-1 text-[11px] font-bold transition-colors whitespace-nowrap"
                title="نسخ نص الذكر"
              >
                {isCopied ? (
                  <Check className="w-3.5 h-3.5 text-accent-text shrink-0" />
                ) : (
                  <Copy className="w-3.5 h-3.5 shrink-0" />
                )}
                <span className="hidden sm:inline">{isCopied ? 'تم النسخ' : 'نسخ'}</span>
              </button>
            )}

            <span className="text-[11px] font-black text-text-muted tabular-nums whitespace-nowrap px-0.5">
              {toArabicNumbers(safeDhikrIdx + 1)}/{toArabicNumbers(totalItems)}
            </span>
          </div>
        </div>

        {/* Thin continuous station progress bar */}
        <div className="w-full h-1 rounded-full bg-surface-raised overflow-hidden">
          <div
            className="h-full rounded-full transition-transform duration-300 origin-right"
            style={{
              backgroundColor: activeColor.accentHex,
              transform: `scaleX(${Math.min(1, (safeDhikrIdx + (isCompleted ? 1 : 0.35)) / Math.max(1, totalItems))})`,
            }}
          />
        </div>

        {/* Quick inline Tasbih Button Color, Texture & Volume Key Bar */}
        <AnimatePresence>
          {showColorPicker && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.16 }}
              className="space-y-2 px-2.5 py-2 rounded-[var(--radius-row)] bg-surface-raised border border-line"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold text-text-secondary whitespace-nowrap">
                  لون الزر:
                </span>
                <div className="flex items-center gap-2">
                  {TASBEEH_COLOR_KEYS.map((cKey) => {
                    const cObj = TASBEEH_COLORS[cKey];
                    const selected = colorKey === cKey;
                    return (
                      <button
                        key={cKey}
                        type="button"
                        onClick={() => {
                          setColorKey(cKey);
                          setSavedTasbeehColorKey(cKey);
                        }}
                        title={cObj.name}
                        aria-label={`لون زر التسبيح: ${cObj.name}`}
                        className={`w-6 h-6 rounded-full ${cObj.dot} border-2 transition-transform cursor-pointer ${
                          selected ? 'border-text-primary scale-115' : 'border-transparent opacity-75 hover:opacity-100'
                        }`}
                      />
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-line/70 flex-wrap">
                <div className="flex items-center gap-1.5">
                  <span className="text-[11px] font-bold text-text-secondary whitespace-nowrap">
                    ملمس الزر:
                  </span>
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
                        className={`min-h-7 px-2 rounded-lg text-[10.5px] font-bold border transition-colors cursor-pointer flex items-center gap-1 ${
                          selected
                            ? 'bg-accent/15 border-accent text-accent-text'
                            : 'bg-surface-card border-line text-text-secondary hover:text-text-primary'
                        }`}
                      >
                        <span
                          aria-hidden="true"
                          className={`w-3 h-3 rounded-full shrink-0 border border-white/25 ${activeColor.dot}`}
                          style={{ backgroundImage: tex.previewBg }}
                        />
                        <span>{tex.name}</span>
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={() => setVolumeMode((v) => !v)}
                  className={`min-h-7 px-2 rounded-lg text-[10.5px] font-bold border transition-colors cursor-pointer flex items-center gap-1 ${
                    volumeMode
                      ? 'bg-info/15 border-info/50 text-info'
                      : 'bg-surface-card border-line text-text-muted'
                  }`}
                >
                  <Volume2 className="w-3 h-3 shrink-0" />
                  <span>زر الصوت</span>
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Dhikr Text Area — gracefully scrollable ONLY for unusually long passages */}
      <AnimatePresence mode="wait">
        <motion.div
          key={safeDhikrIdx}
          initial={{ opacity: 0, x: 24 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -24 }}
          transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
          onClick={wideTapZone ? handleTap : undefined}
          role={wideTapZone ? 'button' : undefined}
          tabIndex={wideTapZone ? 0 : undefined}
          className={`flex-1 min-h-0 overflow-y-auto no-scrollbar rounded-[var(--radius-row)] px-3.5 py-3 sm:px-5 sm:py-4 border flex flex-col justify-center items-center text-center gap-2.5 ${
            wideTapZone
              ? 'border-accent/55 cursor-pointer select-none bg-accent/[0.04]'
              : isFavorited
              ? 'bg-gold/8 border-gold/25'
              : 'bg-surface-raised/70 border-line'
          }`}
        >
          {wideTapZone && (
            <span className="text-[10.5px] font-bold text-accent-text">
              وضع اللمس الواسع: المس أي مكان هنا للعد
            </span>
          )}
          {(currentItem.timingNote || currentItem.description) && (
            <span className="text-[11px] font-bold text-gold-text text-center leading-snug">
              {currentItem.timingNote || currentItem.description}
            </span>
          )}

          <p
            className={`font-black text-text-primary leading-relaxed text-center select-text max-w-2xl w-full ${
              fontSize === 'md'
                ? 'text-sm sm:text-base'
                : fontSize === 'lg'
                ? 'text-base sm:text-lg'
                : 'text-lg sm:text-xl'
            }`}
          >
            {currentItem.text}
          </p>

          {currentItem.reward && (
            <div className="pt-2 border-t border-line/70 text-[11px] text-text-secondary text-center max-w-xl leading-relaxed flex items-center justify-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-accent-text shrink-0" />
              <span>{currentItem.reward}</span>
            </div>
          )}
        </motion.div>
      </AnimatePresence>

      {/* Bottom Interactive Counter & Navigation pinned inside the viewport */}
      <div className="shrink-0 flex flex-col items-center gap-2.5 pt-0.5">
        {/* Tap Button with Enhanced Multi-Wave Ripple + Beads Ring */}
        <div className="relative flex items-center justify-center w-36 h-36 sm:w-40 sm:h-40">
          {/* Particles overlay */}
          <div className="absolute pointer-events-none inset-0 flex items-center justify-center overflow-visible z-30">
            <AnimatePresence>
              {particles.map((p) => (
                <motion.span
                  key={p.id}
                  initial={{ opacity: 0, scale: 0.6, y: 0, x: p.x }}
                  animate={{ opacity: 1, scale: 1.15, y: p.y }}
                  exit={{ opacity: 0, scale: 0.85, y: p.y - 18 }}
                  transition={{ duration: 0.68, ease: [0.16, 1, 0.3, 1] }}
                  className="absolute text-xs font-black px-2 py-0.5 text-white rounded-full select-none pointer-events-none whitespace-nowrap shadow-sm"
                  style={{ backgroundColor: activeColor.accentHex }}
                >
                  {p.text}
                </motion.span>
              ))}
            </AnimatePresence>
          </div>

          {/* Dual staggered expanding concentric ripples */}
          <AnimatePresence>
            {ripples.map((id) => (
              <React.Fragment key={id}>
                <motion.span
                  aria-hidden="true"
                  initial={{ scale: 0.86, opacity: 0.65 }}
                  animate={{ scale: 1.38, opacity: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.56, ease: [0.16, 1, 0.3, 1] }}
                  className={`absolute inset-1 rounded-full border-2 ${activeColor.ringBorder} pointer-events-none`}
                />
                <motion.span
                  aria-hidden="true"
                  initial={{ scale: 0.9, opacity: 0.4 }}
                  animate={{ scale: 1.54, opacity: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.62, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
                  className={`absolute inset-1 rounded-full border ${activeColor.ringBorder} pointer-events-none`}
                />
              </React.Fragment>
            ))}
          </AnimatePresence>

          {/* Golden Completion Bloom */}
          {burstKey > 0 && (
            <motion.span
              key={`burst-${burstKey}`}
              aria-hidden="true"
              initial={{ scale: 0.88, opacity: 0.85 }}
              animate={{ scale: 1.65, opacity: 0 }}
              transition={{ duration: 0.72, ease: [0.16, 1, 0.3, 1] }}
              className="absolute inset-0 rounded-full border-4 border-amber-300 pointer-events-none"
            />
          )}

          {/* Orbital Bead Markers for counts up to 33 */}
          {showBeads && (
            <svg
              aria-hidden="true"
              viewBox="0 0 160 160"
              className="absolute inset-0 w-full h-full pointer-events-none"
            >
              {Array.from({ length: targetCount }).map((_, idx) => {
                const angle = (idx / targetCount) * Math.PI * 2 - Math.PI / 2;
                const r = 74;
                const cx = 80 + r * Math.cos(angle);
                const cy = 80 + r * Math.sin(angle);
                const lit = idx < currentCount;
                return (
                  <circle
                    key={idx}
                    cx={cx}
                    cy={cy}
                    r={lit ? (targetCount <= 7 ? 5 : 3.2) : targetCount <= 7 ? 3.5 : 2.2}
                    fill={lit ? activeColor.accentHex : 'currentColor'}
                    className={lit ? 'transition-all duration-200' : 'text-line transition-all duration-200'}
                  />
                );
              })}
            </svg>
          )}

          {/* Main Tactile Orb Button */}
          <motion.button
            type="button"
            whileTap={{ scale: 0.92 }}
            transition={{ duration: 0.11, ease: [0.16, 1, 0.3, 1] }}
            onClick={handleTap}
            aria-label={`تسبيح: ${toArabicNumbers(currentCount)} من ${toArabicNumbers(targetCount)}`}
            className={`relative w-32 h-32 sm:w-34 sm:h-34 rounded-full flex flex-col items-center justify-center transition-colors cursor-pointer border-4 overflow-hidden select-none tabular-nums focus:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
              isNeutralOrb
                ? `${activeColor.bg} text-text-primary border-line ${activeColor.glowClass}`
                : isCompleted
                ? `bg-emerald-600 hover:bg-emerald-500 text-white border-amber-200/70 shadow-[0_10px_28px_rgba(16,185,129,0.38)]`
                : `${activeColor.bg} text-white border-white/25 ${activeColor.glowClass}`
            }`}
          >
            {/* Tactile Surface Texture Overlay on the button itself */}
            <span
              aria-hidden="true"
              className="absolute inset-0 rounded-full pointer-events-none"
              style={textureStyle}
            />
            {/* Progress arc inside orb */}
            <svg className="absolute inset-0 w-full h-full -rotate-90 pointer-events-none p-1" viewBox="0 0 160 160">
              <circle cx="80" cy="80" r="72" stroke="currentColor" strokeWidth="5" className={isNeutralOrb ? 'text-line' : 'text-white/20'} fill="transparent" />
              <circle
                cx="80"
                cy="80"
                r="72"
                stroke="currentColor"
                strokeWidth="7"
                className={isNeutralOrb ? 'text-accent transition-all duration-250' : 'text-white transition-all duration-250'}
                strokeDasharray={2 * Math.PI * 72}
                strokeDashoffset={2 * Math.PI * 72 * (1 - progressRatio)}
                strokeLinecap="round"
                fill="transparent"
              />
            </svg>

            <motion.span
              key={currentCount}
              initial={{ scale: 1.18, y: -2, opacity: 0.8 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
              className="text-3xl sm:text-4xl font-black tracking-tight z-10 leading-none"
            >
              {toArabicNumbers(currentCount)}
            </motion.span>
            <span
              className={`text-[11px] font-extrabold border-t mt-1 pt-0.5 w-14 text-center z-10 ${
                isNeutralOrb ? 'text-text-secondary border-line' : 'text-white/90 border-white/25'
              }`}
            >
              من {toArabicNumbers(targetCount)}
            </span>
            <span
              className={`text-[10px] font-extrabold mt-1 z-10 px-2.5 py-0.5 rounded-full flex items-center gap-1 ${
                isNeutralOrb ? 'bg-surface-card text-text-secondary' : 'bg-black/20 text-white'
              }`}
            >
              {isCompleted ? (
                <>
                  <Check className="w-3 h-3 shrink-0" />
                  <span>تم</span>
                </>
              ) : (
                <span>انقر للتسبيح</span>
              )}
            </span>
          </motion.button>
        </div>

        {/* Navigation & Mark Done Controls (disabled when touch-locked) */}
        <div className="flex items-center gap-2 w-full justify-between">
          <button
            type="button"
            onClick={onPrev}
            disabled={isTouchLocked || safeDhikrIdx === 0}
            className="min-h-10 py-1.5 px-3 bg-surface-raised hover:bg-surface-page border border-line disabled:opacity-35 text-text-primary rounded-[var(--radius-row)] text-xs font-bold transition-colors cursor-pointer disabled:cursor-not-allowed flex items-center gap-1 whitespace-nowrap shrink-0"
          >
            <ChevronRight className="w-4 h-4 shrink-0" />
            <span>السابق</span>
          </button>

          {isTouchLocked ? (
            <button
              type="button"
              onClick={handleToggleLock}
              className="min-h-10 py-1.5 px-3.5 bg-gold/15 hover:bg-gold/25 text-gold-text rounded-[var(--radius-row)] text-xs font-black transition-colors cursor-pointer flex items-center gap-1.5 border border-gold/40 whitespace-nowrap shrink-0"
            >
              <Unlock className="w-3.5 h-3.5 shrink-0" />
              <span>إلغاء القفل</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onMarkDone}
              className="min-h-10 py-1.5 px-3.5 bg-accent/10 hover:bg-accent/20 text-accent-text rounded-[var(--radius-row)] text-xs font-black transition-colors cursor-pointer flex items-center gap-1 border border-accent/25 whitespace-nowrap shrink-0"
            >
              <Check className="w-3.5 h-3.5 shrink-0" />
              <span>إكمال الذكر</span>
            </button>
          )}

          <button
            type="button"
            onClick={onNext}
            disabled={isTouchLocked || safeDhikrIdx === totalItems - 1}
            className="min-h-10 py-1.5 px-3 bg-surface-raised hover:bg-surface-page border border-line disabled:opacity-35 text-text-primary rounded-[var(--radius-row)] text-xs font-bold transition-colors cursor-pointer disabled:cursor-not-allowed flex items-center gap-1 whitespace-nowrap shrink-0"
          >
            <span>التالي</span>
            <ChevronLeft className="w-4 h-4 shrink-0" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default DhikrStepCard;
