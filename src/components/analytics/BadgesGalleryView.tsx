/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Trophy, Award, ChevronLeft } from 'lucide-react';
import type { CardFeatureSummaryItem } from '../../utils/analyticsEngine';
import { toArabicNumbers } from '../../utils/hijri';

interface BadgesGalleryViewProps {
  key?: React.Key;
  filteredCards: CardFeatureSummaryItem[];
  cardSummaries: CardFeatureSummaryItem[];
  selectedTierFilter: number | 'all';
  setSelectedTierFilter: (tier: number | 'all') => void;
  crystalCount: number;
  goldCount: number;
  silverCount: number;
  bronzeCount: number;
  onSelectTab: (tab: string, subTab?: string) => void;
}

export default function BadgesGalleryView({
  filteredCards,
  cardSummaries,
  selectedTierFilter,
  setSelectedTierFilter,
  crystalCount,
  goldCount,
  silverCount,
  bronzeCount,
  onSelectTab,
}: BadgesGalleryViewProps) {
  const filters: Array<{ tier: number | 'all'; label: string }> = [
    { tier: 'all', label: `الكل (${toArabicNumbers(cardSummaries.length)})` },
    { tier: 5, label: `البلوري (${toArabicNumbers(crystalCount)})` },
    { tier: 4, label: `الذهبي (${toArabicNumbers(goldCount)})` },
    { tier: 3, label: `الفضي (${toArabicNumbers(silverCount)})` },
    { tier: 1, label: `البرونزي (${toArabicNumbers(bronzeCount)})` },
  ];

  return (
    <div className="space-y-5">
      {/* Tiers Summary Bar */}
      <div className="bg-surface-card rounded-[var(--radius-card)] p-4 sm:p-5 border border-line space-y-4">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Trophy className="w-5 h-5 text-gold-text shrink-0" />
              <h2 className="text-base font-black text-text-primary">
                معرض الشارات والأوسمة الإيمانية
              </h2>
            </div>
            <p className="text-xs text-text-muted font-medium">
              احرز الأوسمة الذهبية والبلورية بالاستمرار على العبادات وتوثيق إنجازاتك اليومية.
            </p>
          </div>

          <div className="w-full md:w-auto flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5 shrink-0">
            {filters.map((f) => {
              const active = selectedTierFilter === f.tier;
              return (
                <button
                  key={String(f.tier)}
                  type="button"
                  onClick={() => setSelectedTierFilter(f.tier)}
                  className={`min-h-9 py-1.5 px-3 rounded-[var(--radius-row)] text-xs font-black transition-colors cursor-pointer shrink-0 whitespace-nowrap border ${
                    active
                      ? 'bg-accent text-text-on-accent border-accent'
                      : 'bg-surface-raised text-text-secondary border-line hover:text-text-primary'
                  }`}
                >
                  {f.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Badges Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredCards.map((item) => {
          const tier = item.badgeTier;

          return (
            <div
              key={item.feature.id}
              className={`rounded-[var(--radius-card)] p-4 sm:p-5 border space-y-3.5 flex flex-col justify-between bg-surface-card ${tier.colorClasses.border}`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className={`p-3 rounded-[var(--radius-row)] border shrink-0 ${tier.colorClasses.bg} ${tier.colorClasses.border}`}>
                    <Award className={`w-6 h-6 ${tier.colorClasses.iconColor}`} />
                  </div>
                  <div className="min-w-0">
                    <span className="text-[11px] font-bold text-text-muted block truncate">
                      {item.feature.name}
                    </span>
                    <h3 className="text-sm font-black text-text-primary mt-0.5">
                      {tier.title}
                    </h3>
                  </div>
                </div>

                <span className={`text-xs font-black tabular-nums whitespace-nowrap shrink-0 ${tier.colorClasses.text}`}>
                  %{toArabicNumbers(item.completionRate)}
                </span>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between text-[11px] font-bold text-text-secondary tabular-nums">
                  <span>التقدم للتاج البلوري (١٠٠٪)</span>
                  <span>{toArabicNumbers(item.lifetime100Completion)} إتقان كامل</span>
                </div>
                <div className="w-full bg-surface-raised h-2.5 rounded-full overflow-hidden border border-line">
                  <div
                    className="bg-accent h-full rounded-full transition-all duration-500"
                    style={{ width: `${item.completionRate}%` }}
                  />
                </div>
              </div>

              <p className="text-[11px] text-text-muted font-medium text-center font-serif">
                «{tier.quranQuote}»
              </p>

              <button
                type="button"
                onClick={() => onSelectTab(item.feature.id)}
                className="w-full min-h-10 py-2 px-3 bg-surface-raised hover:border-accent/50 text-text-primary font-black text-xs rounded-[var(--radius-row)] border border-line transition-colors cursor-pointer flex items-center justify-center gap-1.5"
              >
                <span className="truncate">الانتقال إلى {item.feature.name}</span>
                <ChevronLeft className="w-4 h-4 shrink-0" />
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
