/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Trophy, Zap, CheckCircle2, Crown, HeartHandshake } from 'lucide-react';
import { FEATURES_LIST } from '../../utils/analyticsStorage';
import { toArabicNumbers } from '../../utils/hijri';
import { ToggleSwitch } from '../ui/ToggleSwitch';

interface AnalyticsHeroProps {
  period: 'daily' | 'weekly' | 'monthly' | 'all';
  setPeriod: (period: 'daily' | 'weekly' | 'monthly' | 'all') => void;
  womenExcuse: boolean;
  onToggleExcuse: (active: boolean) => void;
  totalLifetimeUsage: number;
  totalLifetime100: number;
  totalTodayUsage: number;
  totalTodayCompletion: number;
  crystalCount: number;
}

const PERIOD_OPTIONS: Array<{ id: 'daily' | 'weekly' | 'monthly' | 'all'; label: string }> = [
  { id: 'daily', label: 'اليوم' },
  { id: 'weekly', label: 'الأسبوع' },
  { id: 'monthly', label: 'الشهر' },
  { id: 'all', label: 'الإجمالي' },
];

export default function AnalyticsHero({
  period,
  setPeriod,
  womenExcuse,
  onToggleExcuse,
  totalLifetimeUsage,
  totalLifetime100,
  totalTodayUsage,
  totalTodayCompletion,
  crystalCount,
}: AnalyticsHeroProps) {
  return (
    <div className="space-y-4">
      {/* 1. HEADER HERO BANNER */}
      <div className="bg-surface-card rounded-[var(--radius-card)] p-4 sm:p-6 border border-line space-y-4">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="space-y-1.5 min-w-0">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-[var(--radius-row)] bg-accent/15 border border-accent/30 flex items-center justify-center shrink-0">
                <Trophy className="w-5 h-5 text-gold-text" />
              </div>
              <div className="min-w-0">
                <span className="text-[11px] font-black text-accent-text block">
                  نظام الأوسمة والإتقان الإيماني
                </span>
                <h1 className="text-lg sm:text-xl font-black text-text-primary leading-tight">
                  لوحة تحليلات وإنجاز الخدمات الإيمانية
                </h1>
              </div>
            </div>
            <p className="text-xs text-text-muted font-medium leading-relaxed max-w-2xl">
              بطاقات تفاعلية وأوسمة إيمانية متدرجة (برونزي، فضي، ذهبي، بلوري) مع تتبع تلقائي ومراعاة الظروف الشرعية.
            </p>
          </div>

          {/* Timeframe Selector */}
          <div className="bg-surface-raised p-1 rounded-[var(--radius-row)] border border-line flex items-center gap-1 shrink-0 self-stretch md:self-auto justify-between">
            {PERIOD_OPTIONS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setPeriod(p.id)}
                className={`min-h-9 py-1.5 px-3 sm:px-4 rounded-lg text-xs font-black transition-colors cursor-pointer flex-1 md:flex-initial whitespace-nowrap ${
                  period === p.id
                    ? 'bg-accent text-text-on-accent'
                    : 'text-text-secondary hover:text-text-primary'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 2. OVERVIEW STAT CARDS & WOMEN EXCUSE TOGGLE */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {/* Total Usage */}
        <div className="bg-surface-card rounded-[var(--radius-row)] p-4 border border-line flex items-center gap-3">
          <div className="w-10 h-10 bg-info/10 text-info rounded-[var(--radius-row)] border border-info/25 flex items-center justify-center shrink-0">
            <Zap className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <span className="text-[11px] font-bold text-text-muted block truncate">
              استخدامات {period === 'daily' ? 'اليوم' : period === 'weekly' ? 'الأسبوع' : period === 'monthly' ? 'الشهر' : 'الإجمالي'}
            </span>
            <div className="flex items-baseline gap-1 tabular-nums">
              <span className="text-xl font-black text-text-primary">
                {toArabicNumbers(period === 'daily' ? totalTodayUsage : totalLifetimeUsage)}
              </span>
              <span className="text-[11px] font-bold text-text-muted">مرة</span>
            </div>
          </div>
        </div>

        {/* Total 100% Completions */}
        <div className="bg-surface-card rounded-[var(--radius-row)] p-4 border border-line flex items-center gap-3">
          <div className="w-10 h-10 bg-accent/10 text-accent-text rounded-[var(--radius-row)] border border-accent/25 flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <span className="text-[11px] font-bold text-text-muted block truncate">
              الإتقان الكامل ١٠٠٪
            </span>
            <div className="flex items-baseline gap-1 tabular-nums">
              <span className="text-xl font-black text-accent-text">
                {toArabicNumbers(period === 'daily' ? totalTodayCompletion : totalLifetime100)}
              </span>
              <span className="text-[11px] font-bold text-text-muted">مرة</span>
            </div>
          </div>
        </div>

        {/* Crystal Badges Achieved */}
        <div className="bg-surface-card rounded-[var(--radius-row)] p-4 border border-line flex items-center gap-3">
          <div className="w-10 h-10 bg-gold/10 text-gold-text rounded-[var(--radius-row)] border border-gold/25 flex items-center justify-center shrink-0">
            <Crown className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <span className="text-[11px] font-bold text-text-muted block truncate">
              الأوسمة البلورية
            </span>
            <div className="flex items-baseline gap-1 tabular-nums">
              <span className="text-xl font-black text-gold-text">
                {toArabicNumbers(crystalCount)}
              </span>
              <span className="text-[11px] font-bold text-text-muted">من {toArabicNumbers(FEATURES_LIST.length)}</span>
            </div>
          </div>
        </div>

        {/* Women Excuse Toggle Card */}
        <div className={`rounded-[var(--radius-row)] p-4 border flex items-center justify-between gap-2.5 transition-colors ${
          womenExcuse
            ? 'bg-info/10 border-info/35'
            : 'bg-surface-card border-line'
        }`}>
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-10 h-10 rounded-[var(--radius-row)] bg-info/10 border border-info/25 flex items-center justify-center shrink-0">
              <HeartHandshake className="w-5 h-5 text-info" />
            </div>
            <div className="space-y-0.5 min-w-0">
              <span className="text-xs font-black text-text-primary block truncate">
                رخصة العذر الشرعي
              </span>
              <p className="text-[11px] text-text-muted font-medium truncate">
                استثناء أيام العذر للمرأة
              </p>
            </div>
          </div>
          <ToggleSwitch
            checked={womenExcuse}
            onChange={onToggleExcuse}
            activeColor="bg-info"
            ariaLabel="تفعيل رخصة العذر الشرعي"
          />
        </div>
      </div>
    </div>
  );
}
