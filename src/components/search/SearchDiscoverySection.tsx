import React from 'react';
import { History, Trash2, Zap, Search, Sparkles, BookOpen, Clock, Moon } from 'lucide-react';
import { SearchCategory, QUICK_SUGGESTIONS } from '../../data/spiritualSearchData';

interface SearchDiscoverySectionProps {
  recentSearches: string[];
  onSelectTerm: (term: string) => void;
  onClearRecentSearches: () => void;
  onSelectCategoryExplore: (category: SearchCategory, initialQuery: string) => void;
}

export const SearchDiscoverySection: React.FC<SearchDiscoverySectionProps> = ({
  recentSearches,
  onSelectTerm,
  onClearRecentSearches,
  onSelectCategoryExplore,
}) => {
  return (
    <div className="space-y-5 py-1">
      {/* 1. Recent Searches */}
      {recentSearches.length > 0 && (
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs font-black text-text-muted">
            <div className="flex items-center gap-1.5">
              <History className="w-4 h-4 text-accent-text shrink-0" aria-hidden="true" />
              <span>عمليات البحث الأخيرة</span>
            </div>
            <button
              type="button"
              onClick={onClearRecentSearches}
              className="text-[11px] text-danger hover:underline flex items-center gap-1 font-bold cursor-pointer"
              aria-label="مسح سجل البحث الأخير بالكامل"
            >
              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>مسح السجل</span>
            </button>
          </div>

          <div className="flex flex-wrap gap-2">
            {recentSearches.map((term, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => onSelectTerm(term)}
                className="min-h-9 px-3 py-1.5 bg-surface-raised hover:bg-surface-page text-text-primary border border-line rounded-[var(--radius-row)] text-xs font-bold transition-colors cursor-pointer flex items-center gap-1.5"
                aria-label={`البحث عن: ${term}`}
              >
                <History className="w-3 h-3 text-text-muted shrink-0" aria-hidden="true" />
                <span>{term}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* 2. Popular Quick Suggestions */}
      <div className="space-y-2">
        <div className="flex items-center gap-2 text-xs font-black text-text-muted">
          <Zap className="w-4 h-4 text-gold-text shrink-0" aria-hidden="true" />
          <span>مقترحات البحث السريع الشائعة</span>
        </div>

        <div className="flex flex-wrap gap-2">
          {QUICK_SUGGESTIONS.map((sug, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => onSelectTerm(sug)}
              className="min-h-9 px-3 py-1.5 bg-accent/10 hover:bg-accent/15 text-accent-text border border-accent/25 rounded-[var(--radius-row)] text-xs font-black transition-colors cursor-pointer flex items-center gap-1.5"
              aria-label={`اقتراح سريع: ${sug}`}
            >
              <Search className="w-3 h-3 shrink-0" aria-hidden="true" />
              <span>{sug}</span>
            </button>
          ))}
        </div>
      </div>

      {/* 3. Explore App Highlights Grid */}
      <div className="space-y-2">
        <div className="flex items-center gap-2 text-xs font-black text-text-muted">
          <Sparkles className="w-4 h-4 text-info shrink-0" aria-hidden="true" />
          <span>استكشف محتويات التطبيق الشاملة</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-right">
          <button
            type="button"
            onClick={() => onSelectCategoryExplore('quran', 'سورة')}
            className="min-h-11 p-3.5 bg-surface-raised hover:bg-surface-page border border-line rounded-[var(--radius-row)] transition-colors cursor-pointer text-right"
            aria-label="استكشاف سور وآيات القرآن الكريم"
          >
            <div className="flex items-center gap-2 text-gold-text font-black text-xs">
              <BookOpen className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>القرآن الكريم (١١٤ سورة)</span>
            </div>
            <p className="text-[11px] text-text-muted font-semibold mt-1">
              بحث في أسماء السور والآيات والمقاطع
            </p>
          </button>

          <button
            type="button"
            onClick={() => onSelectCategoryExplore('adhkar', 'أذكار')}
            className="min-h-11 p-3.5 bg-surface-raised hover:bg-surface-page border border-line rounded-[var(--radius-row)] transition-colors cursor-pointer text-right"
            aria-label="استكشاف الأذكار والأدعية النبوية"
          >
            <div className="flex items-center gap-2 text-info font-black text-xs">
              <Sparkles className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>الأذكار والأدعية (١٧٦+)</span>
            </div>
            <p className="text-[11px] text-text-muted font-semibold mt-1">
              أذكار الصباح، المساء، النوم، والأدعية
            </p>
          </button>

          <button
            type="button"
            onClick={() => onSelectCategoryExplore('prayers', 'صلاة')}
            className="min-h-11 p-3.5 bg-surface-raised hover:bg-surface-page border border-line rounded-[var(--radius-row)] transition-colors cursor-pointer text-right"
            aria-label="استكشاف الصلوات والسنن والنوافل"
          >
            <div className="flex items-center gap-2 text-accent-text font-black text-xs">
              <Clock className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>الصلوات والسنن</span>
            </div>
            <p className="text-[11px] text-text-muted font-semibold mt-1">
              الفرائض، الضحى، قيام الليل، والوتر
            </p>
          </button>

          <button
            type="button"
            onClick={() => onSelectCategoryExplore('events', 'صيام')}
            className="min-h-11 p-3.5 bg-surface-raised hover:bg-surface-page border border-line rounded-[var(--radius-row)] transition-colors cursor-pointer text-right"
            aria-label="استكشاف مواسم الصيام والتقويم الهجري"
          >
            <div className="flex items-center gap-2 text-accent-text font-black text-xs">
              <Moon className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>الصيام والتقويم</span>
            </div>
            <p className="text-[11px] text-text-muted font-semibold mt-1">
              الأيام البيض، الإثنين والخميس، وعاشوراء
            </p>
          </button>
        </div>
      </div>
    </div>
  );
};

export default SearchDiscoverySection;
