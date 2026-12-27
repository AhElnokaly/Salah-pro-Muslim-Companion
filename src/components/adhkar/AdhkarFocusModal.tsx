/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useCallback, useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { X, ChevronRight, ChevronLeft, BookOpen, Check } from 'lucide-react';
import { DhikrCategory, DhikrItem } from '../../utils/adhkarData';
import { PrayerKey } from '../../utils/adhkarCalc';
import { toArabicNumbers } from '../../utils/hijri';
import { useVolumeCounter } from '../../hooks/useVolumeCounter';
import {
  getSavedTasbeehColorKey,
  getTasbeehColorOption,
  TASBEEH_COLOR_EVENT,
  getSavedTasbeehTexture,
  getTasbeehTextureOverlayStyle,
  TASBEEH_TEXTURE_EVENT,
  TasbeehTextureId,
} from './tasbeehColors';

export interface AdhkarFocusModalProps {
  isOpen: boolean;
  selectedCategory: DhikrCategory | null;
  selectedPrayerForPostAdhkar: PrayerKey;
  currentDhikrIdx: number;
  onClose: () => void;
  onPrevDhikr: () => void;
  onNextDhikr: () => void;
  onIncrementItem: (item: DhikrItem) => void;
  getItemCurrentCount: (catId: string, itemId: string) => number;
  getItemTargetCount: (catId: string, item: DhikrItem, prayerKey: PrayerKey) => number;
  getCategoryVisibleItems: (cat: DhikrCategory, prayerKey: PrayerKey) => DhikrItem[];
}

export const AdhkarFocusModal: React.FC<AdhkarFocusModalProps> = ({
  isOpen,
  selectedCategory,
  selectedPrayerForPostAdhkar,
  currentDhikrIdx,
  onClose,
  onPrevDhikr,
  onNextDhikr,
  onIncrementItem,
  getItemCurrentCount,
  getItemTargetCount,
  getCategoryVisibleItems,
}) => {
  const [ripples, setRipples] = useState<number[]>([]);
  const [colorKey, setColorKey] = useState<string>(() => getSavedTasbeehColorKey());
  const [texture, setTexture] = useState<TasbeehTextureId>(() => getSavedTasbeehTexture());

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

  const handleTap = useCallback(
    (item: DhikrItem) => {
      const id = Date.now() + Math.random();
      setRipples((prev) => [...prev.slice(-3), id]);
      window.setTimeout(() => {
        setRipples((prev) => prev.filter((r) => r !== id));
      }, 620);
      onIncrementItem(item);
    },
    [onIncrementItem]
  );

  const activeItemForVol =
    isOpen && selectedCategory
      ? getCategoryVisibleItems(selectedCategory, selectedPrayerForPostAdhkar)[
          Math.min(
            currentDhikrIdx,
            Math.max(0, getCategoryVisibleItems(selectedCategory, selectedPrayerForPostAdhkar).length - 1)
          )
        ] || null
      : null;

  useVolumeCounter(Boolean(isOpen && activeItemForVol), () => {
    if (activeItemForVol) handleTap(activeItemForVol);
  });

  if (!isOpen || !selectedCategory) return null;

  const visibleCategoryItems = getCategoryVisibleItems(selectedCategory, selectedPrayerForPostAdhkar);
  const safeDhikrIdx = Math.min(currentDhikrIdx, visibleCategoryItems.length - 1);
  const currentItem = visibleCategoryItems[safeDhikrIdx] || visibleCategoryItems[0];
  if (!currentItem) return null;

  const currentCount = getItemCurrentCount(selectedCategory.id, currentItem.id);
  const targetCount = getItemTargetCount(selectedCategory.id, currentItem, selectedPrayerForPostAdhkar);
  const isCompleted = currentCount >= targetCount;

  return (
    <div
      className="fixed inset-0 h-[100dvh] overflow-hidden z-50 bg-surface-page/98 backdrop-blur-md flex flex-col justify-between p-4 sm:p-6 text-text-primary text-right"
      dir="rtl"
    >
      {/* Header */}
      <div className="flex justify-between items-center border-b border-line pb-4 gap-3 max-w-2xl mx-auto w-full">
        <button
          type="button"
          onClick={onClose}
          aria-label="إغلاق وضع التركيز"
          className="min-h-11 min-w-11 p-2.5 bg-surface-card hover:bg-surface-raised border border-line rounded-[var(--radius-row)] cursor-pointer text-text-secondary hover:text-text-primary transition-colors flex items-center justify-center shrink-0"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="text-center min-w-0">
          <h3 className="font-black text-base sm:text-lg text-gold-text flex items-center justify-center gap-1.5 truncate">
            <BookOpen className="w-4 h-4 shrink-0" />
            <span className="truncate">حصن المسلم: {selectedCategory.arabicName}</span>
          </h3>
          <p className="text-xs text-text-muted">وضع التركيز بملء الشاشة</p>
        </div>

        <span className="text-xs font-bold text-text-secondary tabular-nums whitespace-nowrap shrink-0">
          {toArabicNumbers(safeDhikrIdx + 1)} / {toArabicNumbers(visibleCategoryItems.length)}
        </span>
      </div>

      {/* Body content */}
      <div className="flex-1 flex flex-col items-center justify-center p-4 max-w-2xl mx-auto space-y-6 w-full">
        <p className="text-2xl md:text-3xl font-black text-center leading-relaxed select-text text-text-primary">
          {currentItem.text}
        </p>

        {currentItem.reward && (
          <p className="text-xs text-text-secondary text-center max-w-md leading-relaxed">
            {currentItem.reward}
          </p>
        )}

        {/* Tap Counter Button with Dual Expanding Ripples & Custom Color */}
        <div className="relative flex items-center justify-center w-52 h-52">
          <AnimatePresence>
            {ripples.map((id) => (
              <React.Fragment key={id}>
                <motion.span
                  aria-hidden="true"
                  initial={{ scale: 0.88, opacity: 0.6 }}
                  animate={{ scale: 1.34, opacity: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.56, ease: [0.16, 1, 0.3, 1] }}
                  className={`absolute inset-2 rounded-full border-2 ${activeColor.ringBorder} pointer-events-none`}
                />
                <motion.span
                  aria-hidden="true"
                  initial={{ scale: 0.9, opacity: 0.36 }}
                  animate={{ scale: 1.5, opacity: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.62, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
                  className={`absolute inset-2 rounded-full border ${activeColor.ringBorder} pointer-events-none`}
                />
              </React.Fragment>
            ))}
          </AnimatePresence>

          <motion.button
            type="button"
            whileTap={{ scale: 0.93 }}
            transition={{ duration: 0.11, ease: [0.16, 1, 0.3, 1] }}
            onClick={() => handleTap(currentItem)}
            className={`relative overflow-hidden w-44 h-44 rounded-full flex flex-col items-center justify-center cursor-pointer border-4 tabular-nums focus:outline-none focus-visible:ring-2 focus-visible:ring-accent ${activeColor.glowClass} ${
              isNeutralOrb
                ? isCompleted
                  ? 'bg-accent/15 border-accent text-accent-text'
                  : 'bg-surface-card border-line text-text-primary hover:bg-surface-raised'
                : isCompleted
                ? 'bg-emerald-600 border-amber-200/70 text-white'
                : `${activeColor.bg} border-white/25 text-white`
            }`}
          >
            <span
              aria-hidden="true"
              className="absolute inset-0 rounded-full pointer-events-none"
              style={textureStyle}
            />
            <motion.span
              key={currentCount}
              initial={{ scale: 1.16, y: -2, opacity: 0.8 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              transition={{ duration: 0.15, ease: [0.16, 1, 0.3, 1] }}
              className="text-5xl font-black z-10"
            >
              {toArabicNumbers(currentCount)}
            </motion.span>
            <span className={`text-xs font-bold mt-1 z-10 ${isNeutralOrb ? 'text-text-muted' : 'text-white/90'}`}>
              من {toArabicNumbers(targetCount)}
            </span>
            <span className="text-[11px] font-bold mt-2 z-10 flex items-center gap-1">
              {isCompleted ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>مكتمل</span>
                </>
              ) : (
                <span>انقر للذكر</span>
              )}
            </span>
          </motion.button>
        </div>
      </div>

      {/* Footer Controls */}
      <div className="flex justify-between items-center border-t border-line pt-4 max-w-2xl mx-auto w-full gap-3">
        <button
          type="button"
          onClick={onPrevDhikr}
          disabled={safeDhikrIdx === 0}
          className="min-h-11 py-2.5 px-4 bg-surface-card hover:bg-surface-raised border border-line disabled:opacity-35 rounded-[var(--radius-row)] text-xs font-bold text-text-primary cursor-pointer flex items-center gap-1.5 whitespace-nowrap shrink-0"
        >
          <ChevronRight className="w-4 h-4 shrink-0" />
          <span>السابق</span>
        </button>

        <button
          type="button"
          onClick={onNextDhikr}
          disabled={safeDhikrIdx === visibleCategoryItems.length - 1}
          className="min-h-11 py-2.5 px-4 bg-surface-card hover:bg-surface-raised border border-line disabled:opacity-35 rounded-[var(--radius-row)] text-xs font-bold text-text-primary cursor-pointer flex items-center gap-1.5 whitespace-nowrap shrink-0"
        >
          <span>التالي</span>
          <ChevronLeft className="w-4 h-4 shrink-0" />
        </button>
      </div>
    </div>
  );
};

export default AdhkarFocusModal;
