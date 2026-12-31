/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { ThumbsUp, Target, ChevronLeft, Lightbulb } from 'lucide-react';
import type { FeaturePraiseInfo, FeatureNudgeInfo } from '../../utils/analyticsEngine';
import { ICON_MAP } from './analyticsIcons';

interface SmartNudgesViewProps {
  key?: React.Key;
  topPraise: FeaturePraiseInfo | null;
  smartNudges: FeatureNudgeInfo[];
  onSelectTab: (tab: string, subTab?: string) => void;
}

export default function SmartNudgesView({
  topPraise,
  smartNudges,
  onSelectTab,
}: SmartNudgesViewProps) {
  return (
    <div className="space-y-5">
      {/* Praise for top feature */}
      {topPraise && (
        <div className="bg-surface-card p-4 sm:p-5 rounded-[var(--radius-card)] border border-gold/35 space-y-3">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3.5 min-w-0">
              <div className="w-11 h-11 bg-gold/15 text-gold-text rounded-[var(--radius-row)] border border-gold/30 flex items-center justify-center shrink-0">
                <ThumbsUp className="w-5 h-5" />
              </div>
              <div className="space-y-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[11px] font-black text-gold-text">
                    {topPraise.badgeLabel}
                  </span>
                  <h3 className="text-sm sm:text-base font-black text-text-primary">
                    {topPraise.praiseTitle}
                  </h3>
                </div>
                <p className="text-xs sm:text-sm text-text-secondary font-medium leading-relaxed">
                  {topPraise.praiseMessage}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onSelectTab(topPraise.feature.id)}
              className="min-h-11 py-2.5 px-4 bg-accent hover:opacity-95 active:scale-[0.98] text-text-on-accent font-black text-xs rounded-[var(--radius-row)] transition-opacity cursor-pointer flex items-center gap-2 shrink-0 self-stretch sm:self-auto justify-center"
            >
              <span>متابعة {topPraise.feature.name}</span>
              <ChevronLeft className="w-4 h-4 shrink-0" />
            </button>
          </div>
        </div>
      )}

      {/* Smart Nudges */}
      {smartNudges.length > 0 && (
        <div className="bg-surface-card p-4 sm:p-5 rounded-[var(--radius-card)] border border-line space-y-4">
          <div className="flex items-center justify-between gap-2 border-b border-line pb-3">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-[var(--radius-row)] bg-info/10 border border-info/25 flex items-center justify-center shrink-0">
                <Target className="w-4 h-4 text-info" />
              </div>
              <div>
                <h3 className="text-sm sm:text-base font-black text-text-primary">
                  توجيهات مخصصة للمزايا الأقل استخداماً
                </h3>
                <p className="text-[11px] text-text-muted font-medium">
                  اقتراحات ذكية لتعزيز المواظبة اليومية
                </p>
              </div>
            </div>
            <span className="text-[11px] font-black text-info whitespace-nowrap shrink-0">
              توجيه مخصص
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
            {smartNudges.map((nudge, idx) => {
              const IconComp = ICON_MAP[nudge.iconName] || Lightbulb;
              return (
                <div
                  key={idx}
                  className="bg-surface-raised rounded-[var(--radius-row)] p-4 border border-line flex flex-col justify-between space-y-3 hover:border-accent/40 transition-colors"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className={`p-2 rounded-[var(--radius-row)] border shrink-0 ${nudge.feature.color.bg} ${nudge.feature.color.border}`}>
                          <IconComp className={`w-4 h-4 ${nudge.feature.color.text}`} />
                        </span>
                        <h4 className="text-xs font-black text-text-primary truncate">
                          {nudge.nudgeTitle}
                        </h4>
                      </div>
                      <span className="text-[10.5px] font-bold text-info whitespace-nowrap shrink-0">
                        {nudge.badgeText}
                      </span>
                    </div>

                    <p className="text-[11px] text-text-secondary font-medium leading-relaxed">
                      {nudge.nudgeMessage}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => onSelectTab(nudge.targetTab)}
                    className="w-full min-h-10 mt-2 py-2.5 px-3 bg-accent hover:opacity-95 text-text-on-accent font-black text-xs rounded-[var(--radius-row)] transition-opacity active:scale-[0.98] cursor-pointer flex items-center justify-between gap-1.5"
                  >
                    <span className="truncate">{nudge.buttonLabel}</span>
                    <ChevronLeft className="w-4 h-4 shrink-0" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
