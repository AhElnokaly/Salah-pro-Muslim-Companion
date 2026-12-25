/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { BookOpen, Volume2, VolumeX, Search, X } from 'lucide-react';

interface AdhkarHubHeaderProps {
  soundEnabled: boolean;
  onToggleSound: () => void;
  searchQuery: string;
  onSearchQueryChange: (query: string) => void;
}

export const AdhkarHubHeader: React.FC<AdhkarHubHeaderProps> = ({
  soundEnabled,
  onToggleSound,
  searchQuery,
  onSearchQueryChange,
}) => {
  return (
    <div className="bg-surface-card rounded-[var(--radius-card)] p-3.5 sm:p-4 border border-line space-y-3 shadow-xs">
      <div className="flex items-center justify-between gap-3">
        <div className="space-y-0.5 text-right min-w-0">
          <h3 className="text-xs sm:text-sm font-black text-text-primary flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-accent-text shrink-0" />
            <span>مركز الأذكار الشامل «حصن المسلم»</span>
          </h3>
          <p className="text-[11px] text-text-secondary truncate">
            أذكار وأدعية السنة النبوية كاملة ومرتبة بدون الحاجة لاتصال بالإنترنت.
          </p>
        </div>
        <button
          type="button"
          onClick={onToggleSound}
          aria-label={soundEnabled ? 'كتم الصوت التفاعلي' : 'تفعيل الصوت التفاعلي'}
          className={`min-h-9 min-w-9 p-2 rounded-[var(--radius-row)] border transition-colors cursor-pointer flex items-center justify-center shrink-0 ${
            soundEnabled
              ? 'bg-accent/10 border-accent/25 text-accent-text'
              : 'bg-surface-raised border-line text-text-muted hover:text-text-primary'
          }`}
          title={soundEnabled ? 'كتم الصوت التفاعلي' : 'تفعيل الصوت التفاعلي'}
        >
          {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
        </button>
      </div>

      {/* Search Input Box */}
      <div className="relative">
        <Search className="w-4 h-4 text-text-muted absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => onSearchQueryChange(e.target.value)}
          placeholder="ابحث في الأذكار والأدعية (الاستغفار، السفر، المطر...)..."
          className="w-full min-h-10 py-2 pr-9 pl-9 bg-surface-raised border border-line rounded-[var(--radius-row)] text-xs font-bold text-text-primary placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-accent"
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => onSearchQueryChange('')}
            aria-label="مسح البحث"
            className="min-h-9 min-w-9 p-1.5 absolute left-1.5 top-1/2 -translate-y-1/2 text-text-muted hover:text-text-primary cursor-pointer flex items-center justify-center"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
};

export default AdhkarHubHeader;
