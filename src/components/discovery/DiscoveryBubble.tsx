/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, Play, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { FeatureItem } from '../../data/featureDiscoveryData';
import { toArabicNumbers } from '../../utils/hijri';

interface DiscoveryBubbleProps {
  currentFeature: FeatureItem;
  currentTipIdx: number;
  totalFeatures: number;
  onOpenTour: () => void;
  onOpenCatalog: () => void;
  onDismiss: () => void;
  onPrevTip: () => void;
  onNextTip: () => void;
  onSelectFeature: (id: string, subTab?: string) => void;
}

export const DiscoveryBubble: React.FC<DiscoveryBubbleProps> = ({
  currentFeature,
  currentTipIdx,
  totalFeatures,
  onOpenTour,
  onOpenCatalog,
  onDismiss,
  onPrevTip,
  onNextTip,
  onSelectFeature,
}) => {
  const Icon = currentFeature.icon;

  return (
    <div className="bg-surface-card rounded-[var(--radius-card)] p-4 border border-line shadow-sm relative overflow-hidden transition-colors text-right">
      <div className="space-y-3">
        {/* Bubble Header */}
        <div className="flex items-center justify-between gap-2 border-b border-line pb-2.5">
          <div className="flex items-center gap-2 min-w-0">
            <div className="p-2 bg-gold/15 text-gold-text border border-gold/25 rounded-[var(--radius-row)] shrink-0 flex items-center justify-center">
              <Sparkles className="w-4 h-4" />
            </div>
            <div className="flex items-center gap-2 flex-wrap min-w-0">
              <h3 className="text-xs sm:text-sm font-black text-text-primary">
                دليل ومزايا التطبيق
              </h3>
              <span className="text-[11px] bg-gold/12 text-gold-text font-bold px-2 py-0.5 rounded-full border border-gold/25 tabular-nums whitespace-nowrap shrink-0">
                تلميح {toArabicNumbers(currentTipIdx + 1)} من {toArabicNumbers(totalFeatures)}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={onOpenTour}
              className="min-h-9 py-1 px-2.5 bg-accent/12 hover:bg-accent/20 text-accent-text border border-accent/30 text-xs font-bold rounded-[var(--radius-row)] transition-colors flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0"
              title="الجولة التفاعلية"
            >
              <Play className="w-3 h-3 fill-current shrink-0" />
              <span className="hidden sm:inline">الجولة</span>
            </button>

            <button
              type="button"
              onClick={onOpenCatalog}
              className="min-h-9 py-1 px-2.5 bg-surface-raised hover:bg-line/40 text-text-primary border border-line text-xs font-bold rounded-[var(--radius-row)] transition-colors cursor-pointer whitespace-nowrap shrink-0 tabular-nums"
            >
              عرض المزايا ({toArabicNumbers(totalFeatures)})
            </button>

            <button
              type="button"
              onClick={onDismiss}
              aria-label="إغلاق دليل المزايا"
              className="min-h-9 min-w-9 p-1.5 text-text-muted hover:text-text-primary rounded-[var(--radius-row)] hover:bg-surface-raised transition-colors cursor-pointer flex items-center justify-center shrink-0"
              title="إغلاق الدليل"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Speech Bubble Content */}
        <AnimatePresence mode="wait">
          <motion.div
            key={currentFeature.id}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 10 }}
            transition={{ duration: 0.2 }}
            className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 bg-surface-raised p-3 rounded-[var(--radius-row)] border border-line"
          >
            <div className="flex items-start gap-2.5 flex-1 min-w-0">
              <div
                className={`p-2.5 bg-gradient-to-br ${currentFeature.gradient} text-white rounded-[var(--radius-row)] shrink-0 mt-0.5`}
              >
                <Icon className="w-4 h-4" />
              </div>
              <div className="space-y-0.5 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-xs font-black text-text-primary">{currentFeature.title}</span>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${currentFeature.badgeColor}`}>
                    {currentFeature.badge}
                  </span>
                </div>
                <p className="text-xs text-text-secondary font-medium leading-snug">
                  {currentFeature.subtitle}
                </p>
              </div>
            </div>

            {/* Navigation & Action */}
            <div className="flex items-center gap-2 w-full sm:w-auto justify-between sm:justify-end shrink-0 border-t sm:border-t-0 border-line pt-2.5 sm:pt-0">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={onPrevTip}
                  aria-label="الميزة السابقة"
                  className="min-h-9 min-w-9 p-1.5 bg-surface-card hover:bg-line/40 text-text-secondary border border-line rounded-lg transition-colors cursor-pointer flex items-center justify-center"
                  title="السابق"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={onNextTip}
                  aria-label="الميزة التالية"
                  className="min-h-9 min-w-9 p-1.5 bg-surface-card hover:bg-line/40 text-text-secondary border border-line rounded-lg transition-colors cursor-pointer flex items-center justify-center"
                  title="التالي"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => onSelectFeature(currentFeature.id, currentFeature.subTab)}
                className="min-h-9 py-1.5 px-3 bg-accent hover:bg-accent/90 text-white font-black text-xs rounded-[var(--radius-row)] transition-colors flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0"
              >
                <span>جرب الميزة الآن</span>
                <ChevronLeft className="w-3.5 h-3.5 shrink-0" />
              </button>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
};

export default DiscoveryBubble;
