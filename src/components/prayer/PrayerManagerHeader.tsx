/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Clock, CheckCircle } from 'lucide-react';
import { toArabicNumbers } from '../../utils/hijri';
import { SubTab } from './usePrayerManagerLogic';

interface PrayerManagerHeaderProps {
  activeSubTab: SubTab;
  setActiveSubTab: (tab: SubTab) => void;
  totalQadaCount: number;
  logSuccessMessage: string;
}

export const PrayerManagerHeader: React.FC<PrayerManagerHeaderProps> = ({
  activeSubTab,
  setActiveSubTab,
  totalQadaCount,
  logSuccessMessage,
}) => {
  const tabs = [
    { id: 'times' as SubTab, label: 'مواقيت الصلاة', icon: Clock },
    { 
      id: 'worship' as SubTab, 
      label: `سجل العبادات والفوائت ${totalQadaCount > 0 ? `(${toArabicNumbers(totalQadaCount)})` : ''}`, 
      icon: CheckCircle 
    },
  ];

  return (
    <div className="space-y-3">
      {/* Sleek, Space-Saving Top Navigation Sub-Tabs Bar */}
      <div 
        role="tablist" 
        aria-label="تبويبات إدارة ومواقيت الصلاة" 
        className="flex bg-surface-raised p-1 rounded-[var(--radius-row)] border border-line overflow-x-auto scrollbar-none gap-1 shrink-0"
      >
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isSelected = activeSubTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              aria-label={tab.label}
              onClick={() => setActiveSubTab(tab.id)}
              className={`flex-1 flex items-center justify-center gap-1.5 py-2 px-3 min-h-[38px] text-xs font-black rounded-lg transition-all cursor-pointer whitespace-nowrap border ${
                isSelected
                  ? 'bg-surface-card text-accent-text border-line shadow-xs'
                  : 'border-transparent text-text-muted hover:text-text-primary'
              }`}
            >
              <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Dynamic Success Toast Message */}
      {logSuccessMessage && (
        <div 
          role="status"
          aria-live="polite"
          className="p-3 bg-accent/10 text-accent-text border border-accent/30 rounded-[var(--radius-card)] text-xs font-bold flex items-center gap-2 justify-center"
        >
          <CheckCircle className="w-4 h-4 text-accent-text shrink-0" aria-hidden="true" />
          <span>{logSuccessMessage}</span>
        </div>
      )}
    </div>
  );
};

export default PrayerManagerHeader;
