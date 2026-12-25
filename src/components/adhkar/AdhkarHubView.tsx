/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import {
  Clock,
  Star,
  ChevronLeft,
  Award,
} from 'lucide-react';
import { DhikrCategory, DhikrItem, ADHKAR_DATA } from '../../utils/adhkarData';
import { PrayerKey } from '../../utils/adhkarCalc';
import { toArabicNumbers } from '../../utils/hijri';
import { AdhkarHubHeader } from './hub/AdhkarHubHeader';
import { AdhkarSearchResultsList } from './hub/AdhkarSearchResultsList';
import { AyatKursiFeaturedCard } from './hub/AyatKursiFeaturedCard';
import { AdhkarExpandableLibrary } from './hub/AdhkarExpandableLibrary';
import { renderAdhkarVisualIcon } from './hub/AdhkarArtworkThumb';
import { CORE_ESSENTIAL_IDS, getAdhkarCardVisual } from './hub/adhkarCardVisuals';

export interface AdhkarHubViewProps {
  soundEnabled: boolean;
  onToggleSound: () => void;
  searchQuery: string;
  onSearchQueryChange: (query: string) => void;
  searchResults: Array<{ category: DhikrCategory; item: DhikrItem; itemIndex: number }>;
  onSelectCategory: (category: DhikrCategory, itemIndex?: number) => void;
  favoriteDhikrIds: string[];
  favoriteCategoryIds: string[];
  allFavoriteDhikrObjects: Array<{ category: DhikrCategory; item: DhikrItem }>;
  copiedItemId: string | null;
  activePrayerKey: PrayerKey | null;
  selectedPrayerForPostAdhkar: PrayerKey;
  getItemCurrentCount: (catId: string, itemId: string, prayerKey?: PrayerKey | null) => number;
  getItemTargetCount: (catId: string, item: DhikrItem, prayerKey?: PrayerKey | null) => number;
  getCategoryVisibleItems: (cat: DhikrCategory, prayerKey?: PrayerKey | null) => DhikrItem[];
  onToggleFavoriteDhikr: (id: string, e: React.MouseEvent) => void;
  onToggleFavoriteCategory: (catId: string, e: React.MouseEvent) => void;
  onIncrementItem: (cat: DhikrCategory, item: DhikrItem) => void;
  onMarkItemDone: (cat: DhikrCategory, item: DhikrItem) => void;
  onMarkAllCategoryDone: (cat: DhikrCategory) => void;
  onCopyText: (text: string, id: string) => void;
  onOpenTimingModal?: (tab?: 'morning' | 'evening') => void;
}

type CoreId = 'morning' | 'evening' | 'after_prayer' | 'sleep';

function getSmartCoreOrder(activePrayerKey: PrayerKey | null): { order: CoreId[]; recommendedId: CoreId } {
  switch (activePrayerKey) {
    case 'fajr':
      return { order: ['morning', 'after_prayer', 'evening', 'sleep'], recommendedId: 'morning' };
    case 'dhuhr':
      return { order: ['after_prayer', 'morning', 'evening', 'sleep'], recommendedId: 'after_prayer' };
    case 'asr':
      return { order: ['evening', 'after_prayer', 'morning', 'sleep'], recommendedId: 'evening' };
    case 'maghrib':
      return { order: ['evening', 'after_prayer', 'sleep', 'morning'], recommendedId: 'evening' };
    case 'isha':
      return { order: ['sleep', 'after_prayer', 'evening', 'morning'], recommendedId: 'sleep' };
    default:
      return { order: ['morning', 'evening', 'after_prayer', 'sleep'], recommendedId: 'morning' };
  }
}

interface CoreEssentialCardProps {
  category: DhikrCategory;
  completedCount: number;
  totalCount: number;
  isStarred: boolean;
  isRecommendedNow: boolean;
  onSelect: () => void;
  onToggleStar: (e: React.MouseEvent) => void;
  onOpenTiming?: () => void;
}

const CoreEssentialCard: React.FC<CoreEssentialCardProps> = ({
  category,
  completedCount,
  totalCount,
  isStarred,
  isRecommendedNow,
  onSelect,
  onToggleStar,
  onOpenTiming,
}) => {
  const [imgError, setImgError] = useState(false);
  const visual = getAdhkarCardVisual(category.id);
  const percent = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  return (
    <div
      className={`rounded-[var(--radius-card)] border overflow-hidden shadow-xs transition-all bg-surface-card ${
        isRecommendedNow ? 'ring-1 ring-emerald-500/45 border-emerald-500/60' : visual.cardBorderClass
      }`}
    >
      <div className={`flex items-center gap-2.5 p-2.5 sm:p-3 ${visual.headerTintClass}`}>
        {/* Clickable Artwork + Info Area */}
        <button
          type="button"
          onClick={onSelect}
          className="flex-1 min-w-0 flex items-center gap-3 text-right cursor-pointer group"
        >
          <div
            className={`relative w-16 h-16 sm:w-20 sm:h-16 rounded-[var(--radius-row)] overflow-hidden shrink-0 border border-white/15 shadow-xs ${visual.fallbackBgClass}`}
          >
            {!imgError ? (
              <>
                <img
                  src={visual.image}
                  alt={visual.imageAlt}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  onError={() => setImgError(true)}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/15 to-transparent pointer-events-none" />
                <span className="absolute bottom-1 right-1 w-6 h-6 rounded-md bg-black/50 backdrop-blur-[2px] text-white flex items-center justify-center border border-white/20">
                  {renderAdhkarVisualIcon(visual.iconKey, 'w-3.5 h-3.5 shrink-0')}
                </span>
              </>
            ) : (
              <div className="w-full h-full flex items-center justify-center text-white/95">
                {renderAdhkarVisualIcon(visual.iconKey, 'w-6 h-6 shrink-0')}
              </div>
            )}
          </div>

          <div className="flex-1 min-w-0 space-y-1">
            <div className="flex items-center gap-1.5 min-w-0">
              <h4 className="font-black text-xs sm:text-sm text-text-primary truncate group-hover:text-accent-text transition-colors">
                {category.arabicName}
              </h4>
              {isRecommendedNow && (
                <span className="text-[10px] font-black text-emerald-700 dark:text-emerald-300 bg-emerald-500/15 border border-emerald-500/30 px-1.5 py-0.5 rounded-md whitespace-nowrap shrink-0">
                  موصى به الآن
                </span>
              )}
            </div>

            <div className="flex items-center gap-1.5 text-[11px] font-bold text-text-secondary tabular-nums truncate">
              <span>{visual.accentLabel}</span>
              <span aria-hidden="true">·</span>
              <span className="text-text-primary font-black">
                {toArabicNumbers(completedCount)}/{toArabicNumbers(totalCount)}
              </span>
              {percent > 0 && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-emerald-700 dark:text-emerald-400 font-black">
                    {toArabicNumbers(percent)}%
                  </span>
                </>
              )}
            </div>

            <div className="w-full h-1.5 rounded-full bg-surface-raised border border-line/70 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-300 ${visual.progressBarClass}`}
                style={{ width: `${percent}%` }}
              />
            </div>
          </div>
        </button>

        {/* Compact Action Buttons */}
        <div className="flex items-center gap-1 shrink-0">
          {onOpenTiming && (
            <button
              type="button"
              onClick={onOpenTiming}
              title="ضبط موعد التنبيه"
              aria-label={`ضبط موعد ${category.arabicName}`}
              className="min-h-8 min-w-8 p-1.5 rounded-[var(--radius-row)] bg-surface-card/90 hover:bg-surface-raised border border-line text-text-secondary hover:text-text-primary transition-colors cursor-pointer flex items-center justify-center shrink-0"
            >
              <Clock className="w-3.5 h-3.5 shrink-0" />
            </button>
          )}

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleStar(e);
            }}
            aria-label={
              isStarred
                ? `إزالة ${category.arabicName} من المفضلة`
                : `تثبيت ${category.arabicName} في المفضلة`
            }
            className={`min-h-8 min-w-8 p-1.5 rounded-[var(--radius-row)] border transition-colors cursor-pointer flex items-center justify-center shrink-0 ${
              isStarred
                ? 'bg-amber-500/15 border-amber-500/40 text-amber-600 dark:text-amber-300'
                : 'bg-surface-card/90 border-line text-text-muted hover:text-amber-600'
            }`}
            title={isStarred ? 'إزالة من المفضلة' : 'تثبيت في المفضلة'}
          >
            <Star className={`w-3.5 h-3.5 ${isStarred ? 'fill-amber-500 text-amber-500' : ''}`} />
          </button>

          <button
            type="button"
            onClick={onSelect}
            aria-label={`فتح ${category.arabicName}`}
            className={`w-8 h-8 rounded-[var(--radius-row)] border flex items-center justify-center shrink-0 cursor-pointer transition-colors ${visual.iconBoxClass}`}
          >
            <ChevronLeft className="w-4 h-4 shrink-0" />
          </button>
        </div>
      </div>
    </div>
  );
};

export const AdhkarHubView: React.FC<AdhkarHubViewProps> = ({
  soundEnabled,
  onToggleSound,
  searchQuery,
  onSearchQueryChange,
  searchResults,
  onSelectCategory,
  favoriteDhikrIds,
  favoriteCategoryIds,
  allFavoriteDhikrObjects,
  copiedItemId,
  activePrayerKey,
  selectedPrayerForPostAdhkar,
  getItemCurrentCount,
  getItemTargetCount,
  getCategoryVisibleItems,
  onToggleFavoriteDhikr,
  onToggleFavoriteCategory,
  onIncrementItem,
  onMarkItemDone,
  onMarkAllCategoryDone,
  onCopyText,
  onOpenTimingModal,
}) => {
  const ayatKursiCategory = ADHKAR_DATA.find((c) => c.id === 'ayat_kursi') || ADHKAR_DATA[0];

  const { order: smartCoreOrder, recommendedId } = useMemo(
    () => getSmartCoreOrder(activePrayerKey),
    [activePrayerKey]
  );

  const coreDailyCategories = useMemo(
    () =>
      smartCoreOrder
        .map((id) => ADHKAR_DATA.find((cat) => cat.id === id))
        .filter((cat): cat is DhikrCategory => Boolean(cat)),
    [smartCoreOrder]
  );

  const remainingCategories = useMemo(
    () => ADHKAR_DATA.filter((cat) => !CORE_ESSENTIAL_IDS.includes(cat.id as (typeof CORE_ESSENTIAL_IDS)[number])),
    []
  );

  return (
    <>
      <AdhkarHubHeader
        soundEnabled={soundEnabled}
        onToggleSound={onToggleSound}
        searchQuery={searchQuery}
        onSearchQueryChange={onSearchQueryChange}
      />

      {searchQuery.trim() ? (
        <AdhkarSearchResultsList
          searchQuery={searchQuery}
          searchResults={searchResults}
          favoriteDhikrIds={favoriteDhikrIds}
          onToggleFavoriteDhikr={onToggleFavoriteDhikr}
          onSelectCategory={onSelectCategory}
          onClearSearch={() => onSearchQueryChange('')}
        />
      ) : (
        <div className="space-y-4">
          {/* 1. Smart & Slim Time-Aware Daily Essentials */}
          <section className="space-y-2.5 text-right" aria-label="الأذكار اليومية الأساسية">
            <div className="flex items-center justify-between gap-2 px-0.5">
              <h3 className="text-xs sm:text-sm font-black text-text-primary flex items-center gap-1.5">
                <Award className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <span>الأذكار اليومية الأساسية</span>
              </h3>
              <span className="text-[11px] font-bold text-text-muted">مرتبة حسب وقتك</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              {coreDailyCategories.map((cat) => {
                const prayerArg = cat.id === 'after_prayer' ? selectedPrayerForPostAdhkar : activePrayerKey;
                const visibleItems = getCategoryVisibleItems(cat, prayerArg);
                let completedCount = 0;
                visibleItems.forEach((it) => {
                  const cur = getItemCurrentCount(cat.id, it.id, prayerArg);
                  const tgt = getItemTargetCount(cat.id, it, prayerArg);
                  if (cur >= tgt) completedCount++;
                });

                const timingCallback =
                  onOpenTimingModal && (cat.id === 'morning' || cat.id === 'evening')
                    ? () => onOpenTimingModal(cat.id as 'morning' | 'evening')
                    : undefined;

                return (
                  <CoreEssentialCard
                    key={`core_${cat.id}`}
                    category={cat}
                    completedCount={completedCount}
                    totalCount={visibleItems.length}
                    isStarred={favoriteCategoryIds.includes(cat.id)}
                    isRecommendedNow={cat.id === recommendedId}
                    onSelect={() => onSelectCategory(cat)}
                    onToggleStar={(e) => onToggleFavoriteCategory(cat.id, e)}
                    onOpenTiming={timingCallback}
                  />
                );
              })}
            </div>
          </section>

          {/* 2. Featured Ayat Al-Kursi Card */}
          <AyatKursiFeaturedCard
            ayatKursiCategory={ayatKursiCategory}
            onSelectCategory={onSelectCategory}
          />

          {/* 3. Pinned Favorites Expandable Card + Remaining Categories Expandable Stack */}
          <AdhkarExpandableLibrary
            categories={remainingCategories}
            favoriteDhikrIds={favoriteDhikrIds}
            favoriteCategoryIds={favoriteCategoryIds}
            allFavoriteDhikrObjects={allFavoriteDhikrObjects}
            copiedItemId={copiedItemId}
            activePrayerKey={activePrayerKey}
            selectedPrayerForPostAdhkar={selectedPrayerForPostAdhkar}
            getItemCurrentCount={getItemCurrentCount}
            getItemTargetCount={getItemTargetCount}
            getCategoryVisibleItems={getCategoryVisibleItems}
            onToggleFavoriteDhikr={onToggleFavoriteDhikr}
            onToggleFavoriteCategory={onToggleFavoriteCategory}
            onIncrementItem={onIncrementItem}
            onMarkItemDone={onMarkItemDone}
            onMarkAllCategoryDone={onMarkAllCategoryDone}
            onCopyText={onCopyText}
            onSelectCategory={onSelectCategory}
          />
        </div>
      )}
    </>
  );
};

export default AdhkarHubView;
