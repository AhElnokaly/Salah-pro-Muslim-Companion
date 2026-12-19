/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Award, PlusCircle, ChevronLeft, Clock } from 'lucide-react';
import { trackFeatureCompletion } from '../../utils/analyticsStorage';
import type { CardFeatureSummaryItem } from '../../utils/analyticsEngine';
import { toArabicNumbers } from '../../utils/hijri';
import { ICON_MAP } from './analyticsIcons';

interface FeatureCardsViewProps {
  key?: React.Key;
  filteredCards: CardFeatureSummaryItem[];
  onSelectTab: (tab: string, subTab?: string) => void;
}

export default function FeatureCardsView({ filteredCards, onSelectTab }: FeatureCardsViewProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {filteredCards.map((item) => {
        const IconComp = ICON_MAP[item.feature.iconName] || Clock;
        const tier = item.badgeTier;

        return (
          <div
            key={item.feature.id}
            className={`bg-surface-card rounded-[var(--radius-card)] p-4 sm:p-5 border flex flex-col justify-between space-y-4 transition-colors ${tier.colorClasses.border}`}
          >
            {/* Header Row */}
            <div className="space-y-2">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-3 min-w-0">
                  <div className={`p-2.5 rounded-[var(--radius-row)] border ${item.feature.color.bg} ${item.feature.color.border} shrink-0`}>
                    <IconComp className={`w-5 h-5 ${item.feature.color.text}`} />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-sm font-black text-text-primary leading-snug truncate">
                      {item.feature.name}
                    </h3>
                    <span className={`text-[11px] font-bold block mt-0.5 ${item.feature.color.badge}`}>
                      {item.feature.category}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => trackFeatureCompletion(item.feature.id)}
                  aria-label={`تسجيل إتقان ١٠٠٪ لبند ${item.feature.name}`}
                  className="min-w-10 min-h-10 bg-surface-raised hover:border-accent/40 text-text-muted hover:text-accent-text rounded-[var(--radius-row)] border border-line transition-colors cursor-pointer flex items-center justify-center shrink-0 active:scale-[0.96]"
                  title="تسجيل إتقان ١٠٠٪"
                >
                  <PlusCircle className="w-4 h-4" />
                </button>
              </div>

              <p className="text-[11px] text-text-muted font-medium line-clamp-2 leading-relaxed">
                {item.feature.description}
              </p>
            </div>

            {/* Badge Tier Summary */}
            <div className={`p-3 rounded-[var(--radius-row)] border flex flex-col space-y-2 ${tier.colorClasses.bg} ${tier.colorClasses.border}`}>
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 min-w-0">
                  <Award className={`w-4 h-4 shrink-0 ${tier.colorClasses.iconColor}`} />
                  <span className="text-xs font-black text-text-primary truncate">
                    {tier.title}
                  </span>
                </div>
                <span className={`text-xs font-black tabular-nums whitespace-nowrap shrink-0 ${tier.colorClasses.text}`}>
                  %{toArabicNumbers(item.completionRate)}
                </span>
              </div>

              <div className="w-full bg-surface-card h-2 rounded-full overflow-hidden border border-line">
                <div
                  className="bg-accent h-full rounded-full transition-all duration-500"
                  style={{ width: `${item.completionRate}%` }}
                />
              </div>

              <span className="text-[10.5px] text-text-muted font-medium font-serif truncate">
                «{tier.quranQuote}»
              </span>
            </div>

            {/* Micro Counters Grid */}
            <div className="grid grid-cols-3 gap-2 text-center bg-surface-raised p-3 rounded-[var(--radius-row)] border border-line tabular-nums">
              <div className="space-y-0.5">
                <span className="text-[10.5px] font-bold text-text-muted block">اليوم</span>
                <span className="text-xs font-black text-text-primary block">
                  {toArabicNumbers(item.todayCount)}{' '}
                  <span className="text-[10px] text-accent-text font-bold">({toArabicNumbers(item.todayCompletion)})</span>
                </span>
              </div>

              <div className="space-y-0.5 border-e border-s border-line px-1">
                <span className="text-[10.5px] font-bold text-text-muted block">الأسبوع</span>
                <span className="text-xs font-black text-text-primary block">
                  {toArabicNumbers(item.weeklyCount)}
                </span>
              </div>

              <div className="space-y-0.5">
                <span className="text-[10.5px] font-bold text-text-muted block">الشهر</span>
                <span className="text-xs font-black text-text-primary block">
                  {toArabicNumbers(item.monthlyCount)}
                </span>
              </div>

              <div className="col-span-1 border-t border-line pt-1.5 mt-1">
                <span className="text-[10.5px] font-bold text-text-muted block">الإجمالي</span>
                <span className="text-xs font-black text-text-primary block">
                  {toArabicNumbers(item.lifetimeCount)}
                </span>
              </div>

              <div className="col-span-2 border-t border-line pt-1.5 mt-1 pe-1">
                <span className="text-[10.5px] font-bold text-accent-text block">الإتقان الكامل ١٠٠٪</span>
                <span className="text-xs font-black text-accent-text block">
                  {toArabicNumbers(item.lifetime100Completion)} مرة
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onSelectTab(item.feature.id)}
              className={`w-full min-h-11 py-2.5 px-4 rounded-[var(--radius-row)] text-xs transition-colors active:scale-[0.98] cursor-pointer flex items-center justify-between gap-2 ${item.smartCTA.badgeStyle}`}
            >
              <span className="truncate">{item.smartCTA.buttonText}</span>
              <ChevronLeft className="w-4 h-4 shrink-0" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
