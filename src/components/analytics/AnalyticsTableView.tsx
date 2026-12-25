/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { ChevronLeft, Clock } from 'lucide-react';
import type { CardFeatureSummaryItem } from '../../utils/analyticsEngine';
import { toArabicNumbers } from '../../utils/hijri';
import { ICON_MAP } from './analyticsIcons';

interface AnalyticsTableViewProps {
  key?: React.Key;
  filteredCards: CardFeatureSummaryItem[];
  onSelectTab: (tab: string, subTab?: string) => void;
}

export default function AnalyticsTableView({ filteredCards, onSelectTab }: AnalyticsTableViewProps) {
  return (
    <div className="bg-surface-card rounded-[var(--radius-card)] border border-line overflow-hidden">
      <div className="p-4 sm:p-5 bg-surface-raised border-b border-line flex items-center justify-between gap-2">
        <div>
          <h3 className="text-sm sm:text-base font-black text-text-primary">
            جدول المتابعة والإحصائيات المباشرة
          </h3>
          <p className="text-[11px] text-text-muted font-medium">
            عرض مكثف للخدمات والأرقام المتراكمة
          </p>
        </div>

        <span className="text-xs font-black text-accent-text tabular-nums whitespace-nowrap shrink-0">
          {toArabicNumbers(filteredCards.length)} خدمة
        </span>
      </div>

      {/* Mobile Compact Cards (< md) */}
      <div className="md:hidden divide-y divide-line">
        {filteredCards.map((item) => {
          const Icon = ICON_MAP[item.feature.iconName] || Clock;
          return (
            <div key={item.feature.id} className="p-3.5 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className={`p-2 rounded-[var(--radius-row)] border ${item.feature.color.bg} ${item.feature.color.border} shrink-0`}>
                    <Icon className={`w-4 h-4 ${item.feature.color.text}`} />
                  </div>
                  <div className="min-w-0">
                    <h4 className="text-xs font-black text-text-primary truncate">{item.feature.name}</h4>
                    <span className="text-[11px] text-text-muted block truncate">{item.feature.category}</span>
                  </div>
                </div>
                <span className={`text-[10px] font-black px-2 py-1 rounded-[var(--radius-row)] whitespace-nowrap shrink-0 ${item.badgeTier.colorClasses.badgeBg}`}>
                  {item.badgeTier.title}
                </span>
              </div>

              <div className="grid grid-cols-4 gap-1.5 bg-surface-raised rounded-[var(--radius-row)] p-2 text-center border border-line/60">
                <div>
                  <span className="text-[10px] text-text-muted block">اليوم</span>
                  <span className="text-xs font-black text-text-primary tabular-nums">{toArabicNumbers(item.todayCount)}</span>
                </div>
                <div>
                  <span className="text-[10px] text-text-muted block">الأسبوع</span>
                  <span className="text-xs font-black text-text-primary tabular-nums">{toArabicNumbers(item.weeklyCount)}</span>
                </div>
                <div>
                  <span className="text-[10px] text-text-muted block">الإجمالي</span>
                  <span className="text-xs font-black text-text-primary tabular-nums">{toArabicNumbers(item.lifetimeCount)}</span>
                </div>
                <div>
                  <span className="text-[10px] text-text-muted block">١٠٠٪</span>
                  <span className="text-xs font-black text-accent-text tabular-nums">{toArabicNumbers(item.lifetime100Completion)}</span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onSelectTab(item.feature.id)}
                className="w-full min-h-9 py-1.5 px-3 bg-surface-raised hover:bg-accent hover:text-text-on-accent text-accent-text border border-line font-black text-xs rounded-[var(--radius-row)] transition-colors cursor-pointer inline-flex items-center justify-center gap-1"
              >
                <span>فتح {item.feature.name}</span>
                <ChevronLeft className="w-3.5 h-3.5 shrink-0" />
              </button>
            </div>
          );
        })}
      </div>

      {/* Desktop Data Table (>= md) */}
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full text-right border-collapse">
          <thead>
            <tr className="bg-surface-raised text-text-muted text-[11px] font-black border-b border-line">
              <th className="p-3.5 pe-5">الخدمة الإيمانية</th>
              <th className="p-3.5 text-center">اليوم</th>
              <th className="p-3.5 text-center">الأسبوع</th>
              <th className="p-3.5 text-center">الشهر</th>
              <th className="p-3.5 text-center">الإجمالي</th>
              <th className="p-3.5 text-center">الإتقان ١٠٠٪</th>
              <th className="p-3.5 text-center">وسام المستوى</th>
              <th className="p-3.5 text-start ps-5">الإجراء</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {filteredCards.map((item) => {
              const Icon = ICON_MAP[item.feature.iconName] || Clock;
              return (
                <tr key={item.feature.id} className="hover:bg-surface-raised/60 transition-colors">
                  <td className="p-3.5 pe-5">
                    <div className="flex items-center gap-3">
                      <div className={`p-2 rounded-[var(--radius-row)] border ${item.feature.color.bg} ${item.feature.color.border} shrink-0`}>
                        <Icon className={`w-4 h-4 ${item.feature.color.text}`} />
                      </div>
                      <div>
                        <h4 className="text-xs font-black text-text-primary">
                          {item.feature.name}
                        </h4>
                        <span className="text-[11px] text-text-muted block">
                          {item.feature.category}
                        </span>
                      </div>
                    </div>
                  </td>

                  <td className="p-3.5 text-center font-black text-xs text-text-primary tabular-nums">
                    {toArabicNumbers(item.todayCount)}
                  </td>

                  <td className="p-3.5 text-center font-black text-xs text-text-primary tabular-nums">
                    {toArabicNumbers(item.weeklyCount)}
                  </td>

                  <td className="p-3.5 text-center font-black text-xs text-text-primary tabular-nums">
                    {toArabicNumbers(item.monthlyCount)}
                  </td>

                  <td className="p-3.5 text-center font-black text-xs text-text-primary tabular-nums">
                    {toArabicNumbers(item.lifetimeCount)}
                  </td>

                  <td className="p-3.5 text-center font-black text-xs text-accent-text tabular-nums">
                    {toArabicNumbers(item.lifetime100Completion)}
                  </td>

                  <td className="p-3.5 text-center">
                    <span className={`text-[11px] font-black px-2.5 py-1 rounded-[var(--radius-row)] whitespace-nowrap ${item.badgeTier.colorClasses.badgeBg}`}>
                      {item.badgeTier.title}
                    </span>
                  </td>

                  <td className="p-3.5 text-start ps-5">
                    <button
                      type="button"
                      onClick={() => onSelectTab(item.feature.id)}
                      className="min-h-9 py-1.5 px-3 bg-accent hover:opacity-95 text-text-on-accent font-black text-xs rounded-[var(--radius-row)] transition-opacity cursor-pointer inline-flex items-center gap-1 whitespace-nowrap"
                    >
                      <span>فتح الميزة</span>
                      <ChevronLeft className="w-3.5 h-3.5 shrink-0" />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
