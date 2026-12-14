/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Bookmark, Copy, Check } from 'lucide-react';
import { QIYAM_DUAS } from './khushuConstants';

interface KhushuDuasCardProps {
  duaCategoryFilter: 'all' | 'istiftah' | 'qunut' | 'istighfar' | 'munajat';
  setDuaCategoryFilter: (filter: 'all' | 'istiftah' | 'qunut' | 'istighfar' | 'munajat') => void;
  copiedDuaId: string | null;
  onCopyDua: (duaId: string, text: string) => void;
}

const FILTER_TABS: Array<{ id: 'all' | 'istiftah' | 'qunut' | 'istighfar' | 'munajat'; label: string }> = [
  { id: 'all', label: 'الكل' },
  { id: 'istiftah', label: 'الاستفتاح' },
  { id: 'qunut', label: 'القنوت' },
  { id: 'istighfar', label: 'الاستغفار' },
  { id: 'munajat', label: 'المناجاة' },
];

export const KhushuDuasCard: React.FC<KhushuDuasCardProps> = ({
  duaCategoryFilter,
  setDuaCategoryFilter,
  copiedDuaId,
  onCopyDua,
}) => {
  const filteredDuas = duaCategoryFilter === 'all'
    ? QIYAM_DUAS
    : QIYAM_DUAS.filter((d) => d.category === duaCategoryFilter);

  return (
    <div className="bg-surface-card rounded-[var(--radius-card)] p-4 sm:p-5 border border-line space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-line pb-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-9 h-9 rounded-[var(--radius-row)] bg-info/10 border border-info/25 flex items-center justify-center shrink-0">
            <Bookmark className="w-4 h-4 text-info" />
          </div>
          <div className="min-w-0">
            <h3 className="text-sm font-black text-text-primary">
              أدعية ومناجاة قيام الليل والوتر والأسحار
            </h3>
            <p className="text-[11px] text-text-muted font-medium">
              الأدعية المأثورة للتهجد والقنوت والاستغفار في السحر
            </p>
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 text-xs font-bold">
          {FILTER_TABS.map((tab) => {
            const active = duaCategoryFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setDuaCategoryFilter(tab.id)}
                className={`min-h-9 px-3 rounded-[var(--radius-row)] transition-colors cursor-pointer shrink-0 whitespace-nowrap border ${
                  active
                    ? 'bg-accent text-text-on-accent border-accent'
                    : 'bg-surface-raised text-text-secondary border-line hover:text-text-primary'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="space-y-3">
        {filteredDuas.map((dua) => {
          const isCopied = copiedDuaId === dua.id;
          return (
            <div
              key={dua.id}
              className="p-4 bg-surface-raised rounded-[var(--radius-row)] border border-line space-y-2.5"
            >
              <div className="flex items-center justify-between gap-2 border-b border-line pb-2">
                <span className="text-xs font-black text-text-primary">
                  {dua.title}
                </span>

                <button
                  type="button"
                  onClick={() => onCopyDua(dua.id, dua.arabic)}
                  className="min-h-9 px-3 bg-surface-card text-text-secondary hover:text-accent-text text-[11px] font-bold rounded-[var(--radius-row)] border border-line transition-colors cursor-pointer flex items-center gap-1.5 shrink-0 whitespace-nowrap active:scale-[0.98]"
                >
                  {isCopied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-accent-text shrink-0" />
                      <span className="text-accent-text font-black">تم النسخ</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5 shrink-0" />
                      <span>نسخ الدعاء</span>
                    </>
                  )}
                </button>
              </div>

              <p className="text-xs sm:text-sm font-bold text-text-primary leading-relaxed font-serif py-1">
                «{dua.arabic}»
              </p>

              <span className="text-[11px] text-text-muted font-medium block">
                المصدر: {dua.source}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
