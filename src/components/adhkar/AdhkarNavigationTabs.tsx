/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { BookOpen, Sparkles, CircleDot } from 'lucide-react';

export type AdhkarMainTab = 'categories' | 'smart_suggestions' | 'tasbeeh';

export interface AdhkarNavigationTabsProps {
  activeTab: AdhkarMainTab;
  setActiveTab: (tab: AdhkarMainTab) => void;
}

export const AdhkarNavigationTabs: React.FC<AdhkarNavigationTabsProps> = ({
  activeTab,
  setActiveTab,
}) => {
  return (
    <div
      role="tablist"
      aria-label="أقسام الأذكار والتسبيح"
      className="flex items-center gap-1.5 p-1 bg-surface-card border border-line rounded-[var(--radius-row)]"
    >
      <button
        type="button"
        role="tab"
        aria-selected={activeTab === 'categories'}
        aria-label="الأذكار الشاملة"
        onClick={() => setActiveTab('categories')}
        className={`flex-1 min-h-10 py-2 px-2.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 whitespace-nowrap ${
          activeTab === 'categories'
            ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white font-black shadow-sm'
            : 'text-text-secondary hover:text-text-primary'
        }`}
      >
        <BookOpen className="w-4 h-4 shrink-0" />
        <span>الأذكار الشاملة</span>
      </button>

      <button
        type="button"
        role="tab"
        aria-selected={activeTab === 'tasbeeh'}
        aria-label="المسبحة الإلكترونية"
        onClick={() => setActiveTab('tasbeeh')}
        className={`flex-1 min-h-10 py-2 px-2.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 whitespace-nowrap ${
          activeTab === 'tasbeeh'
            ? 'bg-amber-500 text-zinc-950 font-black shadow-sm'
            : 'text-text-secondary hover:text-text-primary'
        }`}
      >
        <CircleDot className="w-4 h-4 shrink-0" />
        <span>المسبحة</span>
      </button>

      <button
        type="button"
        role="tab"
        aria-selected={activeTab === 'smart_suggestions'}
        aria-label="اقتراحات ذكية"
        onClick={() => setActiveTab('smart_suggestions')}
        className={`flex-1 min-h-10 py-2 px-2.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 whitespace-nowrap ${
          activeTab === 'smart_suggestions'
            ? 'bg-sky-600 text-white font-black shadow-sm'
            : 'text-text-secondary hover:text-text-primary'
        }`}
      >
        <Sparkles className="w-4 h-4 shrink-0" />
        <span>اقتراحات ذكية</span>
      </button>
    </div>
  );
};

export default AdhkarNavigationTabs;
