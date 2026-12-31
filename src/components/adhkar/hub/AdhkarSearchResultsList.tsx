/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Star, ChevronLeft, Sparkles } from 'lucide-react';
import { DhikrCategory, DhikrItem } from '../../../utils/adhkarData';
import { toArabicNumbers } from '../../../utils/hijri';

interface SearchResultItem {
  category: DhikrCategory;
  item: DhikrItem;
  itemIndex: number;
}

interface AdhkarSearchResultsListProps {
  searchQuery: string;
  searchResults: SearchResultItem[];
  favoriteDhikrIds: string[];
  onToggleFavoriteDhikr: (id: string, e: React.MouseEvent) => void;
  onSelectCategory: (category: DhikrCategory, itemIndex?: number) => void;
  onClearSearch: () => void;
}

export const AdhkarSearchResultsList: React.FC<AdhkarSearchResultsListProps> = ({
  searchQuery,
  searchResults,
  favoriteDhikrIds,
  onToggleFavoriteDhikr,
  onSelectCategory,
  onClearSearch,
}) => {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between text-xs font-bold text-text-muted px-1">
        <span>عثرنا على ({toArabicNumbers(searchResults.length)}) نص/ذكر مطابق للبحث</span>
        <button
          type="button"
          onClick={onClearSearch}
          className="text-accent-text hover:underline cursor-pointer"
        >
          مسح البحث
        </button>
      </div>

      {searchResults.length === 0 ? (
        <div className="p-8 bg-surface-card rounded-[var(--radius-card)] text-center border border-line space-y-2">
          <p className="text-sm font-bold text-text-primary">
            لم نعثر على نتيجة تطابق كلمة &quot;{searchQuery}&quot;
          </p>
          <p className="text-xs text-text-muted">
            جرب البحث بكلمة أخرى مثل (التسبيح، الشفاء، الاستغفار)
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3">
          {searchResults.map(({ category, item, itemIndex }) => {
            const isFavorited = favoriteDhikrIds.includes(item.id);
            return (
              <div
                key={`${category.id}_${item.id}`}
                className={`p-4 rounded-[var(--radius-card)] border text-right space-y-2.5 transition-colors ${
                  isFavorited
                    ? 'bg-gold/10 border-gold/40'
                    : 'bg-surface-card border-line hover:border-accent/50'
                }`}
              >
                <div className="flex items-center justify-between border-b border-line pb-2.5 gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <button
                      type="button"
                      onClick={(e) => onToggleFavoriteDhikr(item.id, e)}
                      className={`min-h-9 min-w-9 p-1.5 rounded-[var(--radius-row)] border transition-colors cursor-pointer flex items-center justify-center shrink-0 ${
                        isFavorited
                          ? 'bg-gold/15 text-gold-text border-gold/40'
                          : 'bg-surface-raised text-text-muted hover:text-gold-text border-line'
                      }`}
                      title={isFavorited ? 'إزالة من المفضلة' : 'إضافة للمفضلة'}
                    >
                      <Star className={`w-4 h-4 ${isFavorited ? 'fill-gold text-gold' : ''}`} />
                    </button>

                    <span className="text-xs font-black text-accent-text truncate">
                      {category.arabicName} · {item.title || `الذكر ${toArabicNumbers(itemIndex + 1)}`}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      onSelectCategory(category, itemIndex);
                      onClearSearch();
                    }}
                    className="min-h-10 py-1.5 px-3 bg-accent hover:bg-accent/90 text-white rounded-[var(--radius-row)] text-xs font-bold transition-colors cursor-pointer flex items-center gap-1 whitespace-nowrap shrink-0"
                  >
                    <span>قراءة الذكر</span>
                    <ChevronLeft className="w-3.5 h-3.5 shrink-0" />
                  </button>
                </div>

                <p className="text-sm md:text-base font-bold text-text-primary leading-relaxed py-1">
                  {item.text}
                </p>

                {item.reward && (
                  <div className="p-3 bg-surface-raised border border-line rounded-[var(--radius-row)] text-xs text-text-secondary flex items-start gap-2">
                    <Sparkles className="w-3.5 h-3.5 text-accent-text shrink-0 mt-0.5" />
                    <span>
                      <strong className="text-text-primary">الفضل:</strong> {item.reward}
                    </span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default AdhkarSearchResultsList;
