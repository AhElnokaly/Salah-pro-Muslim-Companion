/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Sparkles, MessageSquare } from 'lucide-react';
import { safeSetItem, safeRemoveItem, safeGetItem } from '../utils/storage';
import { ALL_FEATURES } from '../data/featureDiscoveryData';
import { DiscoveryBubble } from './discovery/DiscoveryBubble';
import { FullCatalogModal } from './discovery/FullCatalogModal';

interface FeatureDiscoveryWidgetProps {
  onSelectTab: (tab: string, subTab?: string) => void;
  onOpenTour: () => void;
}

export default function FeatureDiscoveryWidget({
  onSelectTab,
  onOpenTour,
}: FeatureDiscoveryWidgetProps) {
  const [currentTipIdx, setCurrentTipIdx] = useState(0);
  const [isFullCatalogOpen, setIsFullCatalogOpen] = useState(false);
  const [isBubbleDismissed, setIsBubbleDismissed] = useState(() => {
    return safeGetItem('mc_discovery_bubble_dismissed') === 'true';
  });

  const currentFeature = ALL_FEATURES[currentTipIdx % ALL_FEATURES.length];

  const handleNextTip = () => {
    setCurrentTipIdx((prev) => (prev + 1) % ALL_FEATURES.length);
  };

  const handlePrevTip = () => {
    setCurrentTipIdx((prev) => (prev - 1 + ALL_FEATURES.length) % ALL_FEATURES.length);
  };

  const dismissBubble = () => {
    setIsBubbleDismissed(true);
    safeSetItem('mc_discovery_bubble_dismissed', 'true');
  };

  const restoreBubble = () => {
    setIsBubbleDismissed(false);
    safeRemoveItem('mc_discovery_bubble_dismissed');
  };

  if (isBubbleDismissed) {
    return (
      <div className="flex justify-center py-1">
        <button
          type="button"
          onClick={restoreBubble}
          className="min-h-10 text-xs font-bold text-text-secondary hover:text-accent-text bg-surface-card hover:bg-surface-raised border border-line px-3.5 py-1.5 rounded-full transition-colors flex items-center gap-1.5 cursor-pointer"
        >
          <Sparkles className="w-3.5 h-3.5 text-gold shrink-0" />
          <span>إظهار دليل الاكتشاف والخدمات</span>
          <MessageSquare className="w-3.5 h-3.5 text-text-muted shrink-0" />
        </button>
      </div>
    );
  }

  return (
    <>
      <DiscoveryBubble
        currentFeature={currentFeature}
        currentTipIdx={currentTipIdx}
        totalFeatures={ALL_FEATURES.length}
        onOpenTour={onOpenTour}
        onOpenCatalog={() => setIsFullCatalogOpen(true)}
        onDismiss={dismissBubble}
        onPrevTip={handlePrevTip}
        onNextTip={handleNextTip}
        onSelectFeature={onSelectTab}
      />

      <FullCatalogModal
        isOpen={isFullCatalogOpen}
        onClose={() => setIsFullCatalogOpen(false)}
        onSelectFeature={onSelectTab}
      />
    </>
  );
}
