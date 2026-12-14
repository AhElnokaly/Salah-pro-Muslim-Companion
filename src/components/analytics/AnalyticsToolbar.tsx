/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Grid, Trophy, Table, Target, Search } from 'lucide-react';

interface AnalyticsToolbarProps {
  viewMode: 'cards' | 'badges' | 'table' | 'nudges';
  setViewMode: (mode: 'cards' | 'badges' | 'table' | 'nudges') => void;
  selectedCategory: string;
  setSelectedCategory: (cat: string) => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
}

const VIEW_TABS = [
  { id: 'cards' as const, label: 'بطاقات الخدمات', icon: Grid },
  { id: 'badges' as const, label: 'معرض الأوسمة', icon: Trophy },
  { id: 'table' as const, label: 'الجدول التفصيلي', icon: Table },
  { id: 'nudges' as const, label: 'التوجيهات الذكية', icon: Target },
];

const CATEGORIES = [
  { id: 'all', label: 'الكل' },
  { id: 'الصلاة', label: 'الصلاة' },
  { id: 'القرآن والأذكار', label: 'القرآن والأذكار' },
  { id: 'القيام والصيام', label: 'القيام والصيام' },
  { id: 'الخدمات الذكية', label: 'الخدمات الذكية' },
];

export default function AnalyticsToolbar({
  viewMode,
  setViewMode,
  selectedCategory,
  setSelectedCategory,
  searchQuery,
  setSearchQuery,
}: AnalyticsToolbarProps) {
  return (
    <div className="bg-surface-card rounded-[var(--radius-card)] p-3.5 sm:p-4 border border-line space-y-3">
      {/* View Switcher Tabs */}
      <div className="bg-surface-raised p-1 rounded-[var(--radius-row)] border border-line flex items-center gap-1 overflow-x-auto no-scrollbar">
        {VIEW_TABS.map((v) => {
          const Icon = v.icon;
          const active = viewMode === v.id;
          return (
            <button
              key={v.id}
              type="button"
              onClick={() => setViewMode(v.id)}
              className={`min-h-10 py-2 px-3.5 rounded-lg text-xs font-black transition-colors cursor-pointer flex items-center gap-1.5 shrink-0 whitespace-nowrap ${
                active
                  ? 'bg-accent text-text-on-accent'
                  : 'text-text-secondary hover:text-text-primary'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{v.label}</span>
            </button>
          );
        })}
      </div>

      {/* Filter & Search Row */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 no-scrollbar">
          {CATEGORIES.map((cat) => {
            const active = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.id)}
                className={`min-h-9 py-1.5 px-3 rounded-[var(--radius-row)] text-xs font-bold transition-colors cursor-pointer shrink-0 whitespace-nowrap border ${
                  active
                    ? 'bg-accent text-text-on-accent border-accent'
                    : 'bg-surface-raised text-text-secondary border-line hover:text-text-primary'
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>

        <div className="relative shrink-0 sm:w-56">
          <Search className="w-4 h-4 text-text-muted absolute end-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            placeholder="بحث عن ميزة..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full min-h-10 bg-surface-raised border border-line text-text-primary placeholder:text-text-muted rounded-[var(--radius-row)] pe-9 ps-3 py-2 text-xs font-bold outline-hidden focus:ring-2 focus:ring-accent/40"
          />
        </div>
      </div>
    </div>
  );
}
