/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { LayoutGrid, ArrowRight, Play } from 'lucide-react';
import { TOUR_STEPS } from '../data/featureTourData';
import TourHeaderBanner from './tour/TourHeaderBanner';
import TourStepBody from './tour/TourStepBody';
import TourFooterControls from './tour/TourFooterControls';

interface FeatureTourModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectTab: (tab: string, subTab?: string) => void;
}

export default function FeatureTourModal({ isOpen, onClose, onSelectTab }: FeatureTourModalProps) {
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [showOverview, setShowOverview] = useState(false);

  const handleNext = useCallback(() => {
    setCurrentStepIndex((prev) => {
      if (prev < TOUR_STEPS.length - 1) return prev + 1;
      onClose();
      return prev;
    });
  }, [onClose]);

  const handlePrev = useCallback(() => {
    setCurrentStepIndex((prev) => (prev > 0 ? prev - 1 : prev));
  }, []);

  // Reset overview state when reopened, lock body scroll, and support RTL keyboard nav
  useEffect(() => {
    if (!isOpen) return;
    setShowOverview(false);

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (!showOverview && e.key === 'ArrowLeft') {
        handleNext();
      } else if (!showOverview && e.key === 'ArrowRight') {
        handlePrev();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, showOverview, handleNext, handlePrev, onClose]);

  if (!isOpen) return null;

  const currentStep = TOUR_STEPS[currentStepIndex];

  const handleJumpToFeature = (index: number = currentStepIndex) => {
    const step = TOUR_STEPS[index];
    onSelectTab(step.id, step.subTab);
    onClose();
  };

  const progressPercent = ((currentStepIndex + 1) / TOUR_STEPS.length) * 100;

  return (
    <AnimatePresence>
      <div
        className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/75 backdrop-blur-sm"
        dir="rtl"
        onClick={onClose}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 12 }}
          transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
          onClick={(e) => e.stopPropagation()}
          role="dialog"
          aria-modal="true"
          aria-label="جولة استكشاف مميزات التطبيق"
          className="bg-surface-card w-full max-w-xl rounded-[var(--radius-card)] border border-line shadow-2xl overflow-hidden flex flex-col max-h-[calc(100dvh-1.5rem)] text-right"
        >
          <TourHeaderBanner
            currentStep={currentStep}
            currentStepIndex={currentStepIndex}
            totalSteps={TOUR_STEPS.length}
            showOverview={showOverview}
            onToggleOverview={() => setShowOverview((prev) => !prev)}
            onClose={onClose}
          />

          {/* Continuous Progress Bar */}
          {!showOverview && (
            <div className="w-full h-1 bg-surface-raised shrink-0 overflow-hidden">
              <motion.div
                className="h-full bg-accent"
                initial={false}
                animate={{ width: `${progressPercent}%` }}
                transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              />
            </div>
          )}

          {/* Body: Overview Grid OR Animated Step */}
          {showOverview ? (
            <div className="p-4 sm:p-5 overflow-y-auto flex-1 space-y-3 text-right">
              <div className="flex items-center justify-between gap-2 pb-2 border-b border-line">
                <div className="flex items-center gap-2 text-xs font-black text-text-primary">
                  <LayoutGrid className="w-4 h-4 text-accent-text shrink-0" aria-hidden="true" />
                  <span>كل مزايا هِمَّتي — اختر أي محطة للانتقال إليها فوراً</span>
                </div>
                <button
                  type="button"
                  onClick={() => setShowOverview(false)}
                  className="text-[11px] font-bold text-accent-text inline-flex items-center gap-1 hover:underline cursor-pointer shrink-0"
                >
                  <ArrowRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>العودة للخطوة</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {TOUR_STEPS.map((step, idx) => {
                  const Icon = step.icon;
                  const isActive = idx === currentStepIndex;
                  return (
                    <div
                      key={`${step.id}_${step.subTab || idx}`}
                      className={`p-3 rounded-[var(--radius-row)] border transition-colors flex flex-col gap-2 ${
                        isActive
                          ? `${step.color.bg} ${step.color.border}`
                          : 'bg-surface-raised border-line hover:border-accent/40'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          setCurrentStepIndex(idx);
                          setShowOverview(false);
                        }}
                        className="flex items-start gap-2.5 text-right cursor-pointer"
                      >
                        <div className={`w-8 h-8 rounded-[var(--radius-row)] ${step.color.bg} border ${step.color.border} flex items-center justify-center shrink-0`}>
                          <Icon className={`w-4 h-4 ${step.color.text}`} aria-hidden="true" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="text-xs font-black text-text-primary truncate">{step.title}</div>
                          <div className="text-[11px] text-text-muted line-clamp-1 mt-0.5">{step.subtitle}</div>
                        </div>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleJumpToFeature(idx)}
                        className="w-full py-1.5 px-2 rounded-lg bg-surface-card border border-line text-[11px] font-bold text-accent-text hover:border-accent/40 flex items-center justify-center gap-1 cursor-pointer transition-colors"
                      >
                        <Play className="w-3 h-3 fill-current shrink-0" aria-hidden="true" />
                        <span>فتح {step.category}</span>
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={currentStepIndex}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 10 }}
                transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                className="flex-1 flex flex-col min-h-0"
              >
                <TourStepBody currentStep={currentStep} />
              </motion.div>
            </AnimatePresence>
          )}

          <TourFooterControls
            steps={TOUR_STEPS}
            currentStepIndex={currentStepIndex}
            onSetStepIndex={(idx) => {
              setCurrentStepIndex(idx);
              setShowOverview(false);
            }}
            onJumpToFeature={() => handleJumpToFeature(currentStepIndex)}
            onPrev={handlePrev}
            onNext={handleNext}
          />
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
