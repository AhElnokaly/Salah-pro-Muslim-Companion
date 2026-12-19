/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import {
  getWomenExcuseMode,
  setWomenExcuseMode
} from '../utils/analyticsStorage';
import {
  getCardSummaries,
  getTopFeaturePraise,
  getSmartFeatureNudges,
  type CardFeatureSummaryItem,
  type FeaturePraiseInfo,
  type FeatureNudgeInfo
} from '../utils/analyticsEngine';
import AnalyticsHero from './analytics/AnalyticsHero';
import AnalyticsToolbar from './analytics/AnalyticsToolbar';
import FeatureCardsView from './analytics/FeatureCardsView';
import BadgesGalleryView from './analytics/BadgesGalleryView';
import AnalyticsTableView from './analytics/AnalyticsTableView';
import SmartNudgesView from './analytics/SmartNudgesView';
import { countBadgeTiers } from './analytics/badgeTierCounts';

interface AnalyticsDashboardProps {
  onSelectTab: (tab: string, subTab?: string) => void;
}

export default function AnalyticsDashboard({ onSelectTab }: AnalyticsDashboardProps) {
  const [period, setPeriod] = useState<'daily' | 'weekly' | 'monthly' | 'all'>('weekly');
  const [viewMode, setViewMode] = useState<'cards' | 'badges' | 'table' | 'nudges'>('cards');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedTierFilter, setSelectedTierFilter] = useState<number | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [cardSummaries, setCardSummaries] = useState<CardFeatureSummaryItem[]>([]);
  const [topPraise, setTopPraise] = useState<FeaturePraiseInfo | null>(null);
  const [smartNudges, setSmartNudges] = useState<FeatureNudgeInfo[]>([]);
  const [womenExcuse, setWomenExcuse] = useState<boolean>(false);

  const refreshData = () => {
    const cards = getCardSummaries(period);
    setCardSummaries(cards);
    setTopPraise(getTopFeaturePraise(period));
    setSmartNudges(getSmartFeatureNudges(period));
    setWomenExcuse(getWomenExcuseMode());
  };

  useEffect(() => {
    refreshData();

    const handleUpdate = () => {
      refreshData();
    };

    window.addEventListener('analytics-updated', handleUpdate);
    return () => {
      window.removeEventListener('analytics-updated', handleUpdate);
    };
  }, [period]);

  const handleToggleExcuse = (active: boolean) => {
    setWomenExcuse(active);
    setWomenExcuseMode(active);
  };

  const handleNavigateFeatureTab = (tab: string, subTab?: string) => {
    // Route virtual 'friday' feature cleanly to canonical Home (on Fridays) or Quran (Kahf/wird)
    if (tab === 'friday') {
      const isFriday = new Date().getDay() === 5;
      onSelectTab(isFriday ? 'home' : 'quran');
      return;
    }
    onSelectTab(tab, subTab);
  };

  const filteredCards = cardSummaries.filter((item) => {
    const matchesCategory = selectedCategory === 'all' || item.feature.category === selectedCategory;
    const matchesSearch = !searchQuery ||
      item.feature.name.includes(searchQuery) ||
      item.feature.description.includes(searchQuery) ||
      item.feature.completionCriteria.includes(searchQuery);
    const matchesTier = selectedTierFilter === 'all' || item.badgeTier.tierLevel === selectedTierFilter;
    return matchesCategory && matchesSearch && matchesTier;
  });

  const totalLifetimeUsage = cardSummaries.reduce((acc, curr) => acc + curr.lifetimeCount, 0);
  const totalLifetime100 = cardSummaries.reduce((acc, curr) => acc + curr.lifetime100Completion, 0);
  const totalTodayUsage = cardSummaries.reduce((acc, curr) => acc + curr.todayCount, 0);
  const totalTodayCompletion = cardSummaries.reduce((acc, curr) => acc + curr.todayCompletion, 0);

  const { crystalCount, goldCount, silverCount, bronzeCount } = countBadgeTiers(cardSummaries);

  return (
    <div className="space-y-5 text-right pb-12" id="analytics-dashboard-root">
      <AnalyticsHero
        period={period}
        setPeriod={setPeriod}
        womenExcuse={womenExcuse}
        onToggleExcuse={handleToggleExcuse}
        totalLifetimeUsage={totalLifetimeUsage}
        totalLifetime100={totalLifetime100}
        totalTodayUsage={totalTodayUsage}
        totalTodayCompletion={totalTodayCompletion}
        crystalCount={crystalCount}
      />

      <AnalyticsToolbar
        viewMode={viewMode}
        setViewMode={setViewMode}
        selectedCategory={selectedCategory}
        setSelectedCategory={setSelectedCategory}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
      />

      <div key={viewMode} className="hemmaty-page-enter-up">
        {viewMode === 'cards' && (
          <FeatureCardsView
            filteredCards={filteredCards}
            onSelectTab={handleNavigateFeatureTab}
          />
        )}

        {viewMode === 'badges' && (
          <BadgesGalleryView
            filteredCards={filteredCards}
            cardSummaries={cardSummaries}
            selectedTierFilter={selectedTierFilter}
            setSelectedTierFilter={setSelectedTierFilter}
            crystalCount={crystalCount}
            goldCount={goldCount}
            silverCount={silverCount}
            bronzeCount={bronzeCount}
            onSelectTab={handleNavigateFeatureTab}
          />
        )}

        {viewMode === 'table' && (
          <AnalyticsTableView
            filteredCards={filteredCards}
            onSelectTab={handleNavigateFeatureTab}
          />
        )}

        {viewMode === 'nudges' && (
          <SmartNudgesView
            topPraise={topPraise}
            smartNudges={smartNudges}
            onSelectTab={handleNavigateFeatureTab}
          />
        )}
      </div>
    </div>
  );
}
