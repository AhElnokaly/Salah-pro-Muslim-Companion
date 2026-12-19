/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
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

  if (!isOpen) return null;

  const currentStep = TOUR_STEPS[currentStepIndex];

  const handleNext = () => {
    if (currentStepIndex < TOUR_STEPS.length - 1) {
      setCurrentStepIndex((prev) => prev + 1);
    } else {
      onClose();
    }
  };

  const handlePrev = () => {
    if (currentStepIndex > 0) {
      setCurrentStepIndex((prev) => prev - 1);
    }
  };

  const handleJumpToFeature = () => {
    onSelectTab(currentStep.id, currentStep.subTab);
    onClose();
  };

  return (
    <AnimatePresence>
      <div
        className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/75 backdrop-blur-sm"
        dir="rtl"
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.94, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.94, y: 12 }}
          transition={{ duration: 0.22, ease: 'easeOut' }}
          role="dialog"
          aria-modal="true"
          aria-label="جولة استكشاف مميزات التطبيق"
          className="bg-surface-card w-full max-w-xl rounded-[var(--radius-card)] border border-line shadow-2xl overflow-hidden flex flex-col max-h-[calc(100dvh-1.5rem)] text-right"
        >
          <TourHeaderBanner
            currentStep={currentStep}
            currentStepIndex={currentStepIndex}
            totalSteps={TOUR_STEPS.length}
            onClose={onClose}
          />

          <TourStepBody currentStep={currentStep} />

          <TourFooterControls
            steps={TOUR_STEPS}
            currentStepIndex={currentStepIndex}
            onSetStepIndex={setCurrentStepIndex}
            onJumpToFeature={handleJumpToFeature}
            onPrev={handlePrev}
            onNext={handleNext}
          />
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
