/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Star, Copy, Sparkles, ChevronRight, ChevronLeft, Check } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { DhikrItem } from '../../utils/adhkarData';
import { toArabicNumbers } from '../../utils/hijri';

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
}) => {
  return (
    <div
      className={`rounded-[var(--radius-card)] p-4 sm:p-6 border transition-colors overflow-hidden space-y-5 flex flex-col items-center ${
        isFavorited
          ? 'bg-surface-card border-gold/50'
          : 'bg-surface-card border-line'
      }`}
    >
      <AnimatePresence mode="wait">
        <motion.div
          key={safeDhikrIdx}
          initial={{ opacity: 0, x: 30 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -30 }}
          transition={{ duration: 0.18 }}
          className="w-full space-y-5 flex flex-col items-center"
        >
          <div
            className={`w-full relative rounded-[var(--radius-card)] p-5 md:p-7 border flex flex-col items-center text-right ${
              isFavorited
                ? 'bg-gold/10 border-gold/25'
                : 'bg-surface-raised border-line'
            }`}
          >
            {/* Title & Actions */}
            <div className="w-full flex items-center justify-between border-b border-line pb-3 mb-4 gap-2 flex-wrap sm:flex-nowrap">
              <div className="flex items-center gap-2 min-w-0">
                <button
                  type="button"
                  onClick={onToggleFavorite}
                  aria-label={isFavorited ? 'إزالة هذا الذكر من المفضلة' : 'إضافة هذا الذكر إلى المفضلة'}
                  className={`min-h-10 min-w-10 p-2 rounded-[var(--radius-row)] border transition-colors cursor-pointer flex items-center justify-center shrink-0 ${
                    isFavorited
                      ? 'bg-gold/15 text-gold-text border-gold/40'
                      : 'bg-surface-card text-text-muted hover:text-gold-text border-line'
                  }`}
                  title={isFavorited ? 'إزالة من المفضلة' : 'إضافة للمفضلة'}
                >
                  <Star className={`w-4 h-4 ${isFavorited ? 'fill-gold text-gold' : ''}`} />
                </button>

                <span className="text-xs font-black text-info truncate">
                  {currentItem.title || `الذكر ${toArabicNumbers(safeDhikrIdx + 1)}`}
                </span>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={onCopyText}
                  className="min-h-10 px-3 py-1.5 rounded-[var(--radius-row)] text-text-secondary hover:text-text-primary bg-surface-card border border-line cursor-pointer flex items-center gap-1.5 text-xs font-bold transition-colors whitespace-nowrap"
                  title="نسخ نص الذكر"
                >
                  {isCopied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-accent-text shrink-0" />
                      <span className="text-accent-text font-bold">تم النسخ</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5 shrink-0" />
                      <span>نسخ</span>
                    </>
                  )}
                </button>

                <span className="text-xs font-black text-text-muted tabular-nums whitespace-nowrap">
                  {toArabicNumbers(safeDhikrIdx + 1)} من {toArabicNumbers(totalItems)}
                </span>
              </div>
            </div>

            {/* Timing Note */}
            {(currentItem.timingNote || currentItem.description) && (
              <div className="w-full text-right mb-3">
                <span className="text-xs font-bold text-gold-text block">
                  {currentItem.timingNote || currentItem.description}
                </span>
              </div>
            )}

            {/* Full Arabic Text */}
            <p
              className={`font-black text-text-primary leading-relaxed text-center py-4 select-text max-w-xl w-full ${
                fontSize === 'md'
                  ? 'text-base md:text-lg'
                  : fontSize === 'lg'
                  ? 'text-lg md:text-xl'
                  : 'text-xl md:text-2xl'
              }`}
            >
              {currentItem.text}
            </p>

            {/* Virtue / Reward Box */}
            {currentItem.reward && (
              <div className="mt-3 p-3.5 bg-surface-card rounded-[var(--radius-row)] border border-line text-xs text-text-secondary text-right w-full leading-relaxed flex items-start gap-2.5">
                <Sparkles className="w-4 h-4 text-accent-text shrink-0 mt-0.5" />
                <div>
                  <span className="font-black text-accent-text block mb-0.5">الفضل والبركة:</span>
                  <span>{currentItem.reward}</span>
                </div>
              </div>
            )}
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Interactive Counter Tap Button */}
      <div className="relative flex flex-col items-center gap-4 pt-1 w-full">
        {/* Particles overlay */}
        <div className="absolute pointer-events-none inset-0 flex items-center justify-center overflow-visible z-30">
          <AnimatePresence>
            {particles.map((p) => (
              <motion.span
                key={p.id}
                initial={{ opacity: 0, scale: 0.5, y: 0, x: p.x }}
                animate={{ opacity: 1, scale: 1.2, y: p.y }}
                exit={{ opacity: 0, scale: 0.8, y: p.y - 15 }}
                transition={{ duration: 0.7, ease: 'easeOut' }}
                className="absolute text-xs font-black px-2.5 py-1 bg-accent text-white rounded-full select-none pointer-events-none whitespace-nowrap"
              >
                {p.text}
              </motion.span>
            ))}
          </AnimatePresence>
        </div>

        {/* Tap Button */}
        <button
          type="button"
          onClick={onIncrement}
          className={`w-44 h-44 rounded-full text-white flex flex-col items-center justify-center transition-transform cursor-pointer border-4 border-line relative overflow-hidden select-none active:scale-95 tabular-nums ${
            isCompleted ? 'bg-accent hover:bg-accent/90' : 'bg-info hover:bg-info/90'
          }`}
        >
          <svg className="absolute inset-0 w-full h-full -rotate-90 pointer-events-none p-1" viewBox="0 0 160 160">
            <circle cx="80" cy="80" r="72" stroke="currentColor" strokeWidth="5" className="text-white/20" fill="transparent" />
            <circle
              cx="80"
              cy="80"
              r="72"
              stroke="currentColor"
              strokeWidth="7"
              className="text-white transition-all duration-300"
              strokeDasharray={2 * Math.PI * 72}
              strokeDashoffset={2 * Math.PI * 72 * (1 - Math.min(1, currentCount / targetCount))}
              strokeLinecap="round"
              fill="transparent"
            />
          </svg>

          <div className="text-4xl font-black tracking-tight z-10 flex flex-col items-center">
            <span>{toArabicNumbers(currentCount)}</span>
            <span className="text-xs font-extrabold text-white/90 border-t border-white/25 mt-1.5 pt-1 w-16 text-center">
              من {toArabicNumbers(targetCount)}
            </span>
          </div>

          <span className="text-[11px] font-extrabold mt-2 z-10 bg-black/20 px-3 py-0.5 rounded-full flex items-center gap-1">
            {isCompleted ? (
              <>
                <Check className="w-3 h-3 shrink-0" />
                <span>تم الذكر بنجاح</span>
              </>
            ) : (
              <span>انقر للتسجيل</span>
            )}
          </span>
        </button>

        {/* Quick Navigation & Mark Done Controls */}
        <div className="flex items-center gap-2.5 w-full justify-between pt-2">
          <button
            type="button"
            onClick={onPrev}
            disabled={safeDhikrIdx === 0}
            className="min-h-11 py-2 px-3.5 bg-surface-raised hover:bg-surface-page border border-line disabled:opacity-40 text-text-primary rounded-[var(--radius-row)] text-xs font-bold transition-colors cursor-pointer flex items-center gap-1.5 whitespace-nowrap shrink-0"
          >
            <ChevronRight className="w-4 h-4 shrink-0" />
            <span>السابق</span>
          </button>

          <button
            type="button"
            onClick={onMarkDone}
            className="min-h-11 py-2 px-4 bg-accent/10 hover:bg-accent/20 text-accent-text rounded-[var(--radius-row)] text-xs font-black transition-colors cursor-pointer flex items-center gap-1.5 border border-accent/25 whitespace-nowrap shrink-0"
          >
            <Check className="w-4 h-4 shrink-0" />
            <span>تسجيل كـ مكتمل</span>
          </button>

          <button
            type="button"
            onClick={onNext}
            disabled={safeDhikrIdx === totalItems - 1}
            className="min-h-11 py-2 px-3.5 bg-surface-raised hover:bg-surface-page border border-line disabled:opacity-40 text-text-primary rounded-[var(--radius-row)] text-xs font-bold transition-colors cursor-pointer flex items-center gap-1.5 whitespace-nowrap shrink-0"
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
