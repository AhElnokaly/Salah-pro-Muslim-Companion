import React from 'react';
import { Search, X } from 'lucide-react';
import { SearchCategory } from '../../data/spiritualSearchData';

interface SearchHeaderInputProps {
  query: string;
  setQuery: (val: string) => void;
  activeCategory: SearchCategory;
  setActiveCategory: (cat: SearchCategory) => void;
  onClose: () => void;
}

const CATEGORIES: { id: SearchCategory; label: string }[] = [
  { id: 'all', label: 'الكل' },
  { id: 'quran', label: 'القرآن الكريم' },
  { id: 'adhkar', label: 'الأذكار والأدعية' },
  { id: 'prayers', label: 'المواقيت والسنن' },
  { id: 'events', label: 'المناسبات والصيام' },
];

export const SearchHeaderInput: React.FC<SearchHeaderInputProps> = ({
  query,
  setQuery,
  activeCategory,
  setActiveCategory,
  onClose,
}) => {
  return (
    <div className="p-4 border-b border-line bg-surface-raised space-y-3">
      <div className="flex items-center gap-2.5">
        <div className="relative flex-1 flex items-center">
          <Search
            className="w-5 h-5 text-accent-text absolute start-3.5 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="ابحث عن آية، سورة، ذكر، دعاء، أو صلاة..."
            autoFocus
            aria-label="حقل البحث الروحي الشامل"
            className="w-full min-h-11 bg-surface-card text-text-primary text-sm font-bold ps-11 pe-10 py-2.5 rounded-[var(--radius-row)] border border-line focus:outline-none focus:ring-2 focus:ring-accent/50 placeholder:text-text-muted"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="absolute end-2 w-8 h-8 rounded-[var(--radius-row)] text-text-muted hover:text-text-primary flex items-center justify-center cursor-pointer"
              aria-label="مسح نص البحث"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={onClose}
          className="min-h-11 px-3.5 rounded-[var(--radius-row)] bg-surface-card border border-line text-text-secondary hover:text-text-primary transition-colors cursor-pointer font-bold text-xs whitespace-nowrap shrink-0"
          aria-label="إغلاق نافذة البحث"
        >
          إلغاء
        </button>
      </div>

      {/* Filter Tabs */}
      <div
        className="flex items-center gap-1.5 overflow-x-auto pb-0.5 no-scrollbar text-xs font-bold"
        role="tablist"
        aria-label="تصنيفات البحث"
      >
        {CATEGORIES.map((cat) => {
          const isSelected = activeCategory === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => setActiveCategory(cat.id)}
              className={`min-h-9 px-3 py-1.5 rounded-[var(--radius-row)] whitespace-nowrap transition-colors cursor-pointer shrink-0 ${
                isSelected
                  ? 'bg-accent text-white font-black'
                  : 'bg-surface-card text-text-secondary hover:text-text-primary border border-line'
              }`}
            >
              {cat.label}
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default SearchHeaderInput;
