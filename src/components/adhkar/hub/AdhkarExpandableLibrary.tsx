/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ChevronDown,
  ChevronLeft,
  Star,
  Copy,
  Check,
  Sparkles,
  Layers,
  CheckCircle2,
  Plus,
} from 'lucide-react';
import { ADHKAR_DATA, DhikrCategory, DhikrItem } from '../../../utils/adhkarData';
import { PrayerKey } from '../../../utils/adhkarCalc';
import { toArabicNumbers } from '../../../utils/hijri';
import AdhkarArtworkThumb from './AdhkarArtworkThumb';
import {
  AdhkarGroupId,
  FAVORITES_VISUAL,
  getAdhkarCardVisual,
} from './adhkarCardVisuals';

interface AdhkarExpandableLibraryProps {
  categories: DhikrCategory[];
  favoriteDhikrIds: string[];
  favoriteCategoryIds: string[];
  allFavoriteDhikrObjects: Array<{ category: DhikrCategory; item: DhikrItem }>;
  copiedItemId: string | null;
  activePrayerKey: PrayerKey | null;
  selectedPrayerForPostAdhkar: PrayerKey;
  getItemCurrentCount: (catId: string, itemId: string, prayerKey?: PrayerKey | null) => number;
  getItemTargetCount: (catId: string, item: DhikrItem, prayerKey?: PrayerKey | null) => number;
  getCategoryVisibleItems: (cat: DhikrCategory, prayerKey?: PrayerKey | null) => DhikrItem[];
  onToggleFavoriteDhikr: (id: string, e: React.MouseEvent) => void;
  onToggleFavoriteCategory: (catId: string, e: React.MouseEvent) => void;
  onIncrementItem: (cat: DhikrCategory, item: DhikrItem) => void;
  onMarkItemDone: (cat: DhikrCategory, item: DhikrItem) => void;
  onMarkAllCategoryDone: (cat: DhikrCategory) => void;
  onCopyText: (text: string, id: string) => void;
  onSelectCategory: (category: DhikrCategory, itemIndex?: number) => void;
}

const GROUP_FILTERS: Array<{ id: AdhkarGroupId; label: string }> = [
  { id: 'all', label: 'الكل' },
  { id: 'daily', label: 'اليوم والبيت' },
  { id: 'worship', label: 'المسجد والصلاة' },
  { id: 'duas', label: 'الأدعية والرقية' },
];

export const AdhkarExpandableLibrary: React.FC<AdhkarExpandableLibraryProps> = ({
  categories,
  favoriteDhikrIds,
  favoriteCategoryIds,
  allFavoriteDhikrObjects,
  copiedItemId,
  activePrayerKey,
  selectedPrayerForPostAdhkar,
  getItemCurrentCount,
  getItemTargetCount,
  getCategoryVisibleItems,
  onToggleFavoriteDhikr,
  onToggleFavoriteCategory,
  onIncrementItem,
  onMarkItemDone,
  onMarkAllCategoryDone,
  onCopyText,
  onSelectCategory,
}) => {
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [groupFilter, setGroupFilter] = useState<AdhkarGroupId>('all');

  const toggleExpand = (id: string) => {
    setExpandedId((prev) => (prev === id ? null : id));
  };

  const filteredCategories = useMemo(() => {
    if (groupFilter === 'all') return categories;
    return categories.filter((cat) => getAdhkarCardVisual(cat.id).group === groupFilter);
  }, [categories, groupFilter]);

  const favoritedCategories = useMemo(
    () => ADHKAR_DATA.filter((cat) => favoriteCategoryIds.includes(cat.id)),
    [favoriteCategoryIds]
  );

  const totalFavoritesCount = allFavoriteDhikrObjects.length + favoritedCategories.length;
  const isFavoritesExpanded = expandedId === 'favorites';

  const renderInlineDhikrRow = (
    cat: DhikrCategory,
    item: DhikrItem,
    idx: number,
    showCategoryOrigin = false
  ) => {
    const prayerArg = cat.id === 'after_prayer' ? selectedPrayerForPostAdhkar : activePrayerKey;
    const currentCount = getItemCurrentCount(cat.id, item.id, prayerArg);
    const targetCount = getItemTargetCount(cat.id, item, prayerArg);
    const isCompleted = currentCount >= targetCount;
    const isFavorited = favoriteDhikrIds.includes(item.id);
    const isCopied = copiedItemId === item.id;

    return (
      <div
        key={`${cat.id}_${item.id}_${showCategoryOrigin ? 'fav' : 'lib'}`}
        className={`p-3 rounded-[var(--radius-row)] border transition-colors space-y-2 text-right ${
          isCompleted
            ? 'bg-emerald-500/[0.08] border-emerald-500/35'
            : isFavorited
            ? 'bg-amber-500/[0.06] border-amber-500/35'
            : 'bg-surface-raised/80 border-line'
        }`}
      >
        <div className="flex items-center justify-between gap-2 pb-1.5 border-b border-line/65">
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={(e) => onToggleFavoriteDhikr(item.id, e)}
              aria-label={
                isFavorited
                  ? `إزالة ${item.title || cat.arabicName} من المفضلة`
                  : `إضافة ${item.title || cat.arabicName} إلى المفضلة`
              }
              className={`min-h-8 min-w-8 p-1.5 rounded-lg border transition-colors cursor-pointer flex items-center justify-center shrink-0 ${
                isFavorited
                  ? 'bg-amber-500/15 text-amber-600 dark:text-amber-300 border-amber-500/40'
                  : 'bg-surface-card text-text-muted hover:text-amber-600 border-line'
              }`}
              title={isFavorited ? 'إزالة من المفضلة' : 'إضافة للمفضلة'}
            >
              <Star className={`w-3.5 h-3.5 ${isFavorited ? 'fill-amber-500 text-amber-500' : ''}`} />
            </button>

            <span className="w-5 h-5 rounded-md bg-surface-card border border-line text-text-secondary font-black text-[10px] flex items-center justify-center shrink-0 tabular-nums">
              {toArabicNumbers(idx + 1)}
            </span>

            <div className="min-w-0">
              <span className="font-extrabold text-xs text-text-primary block truncate">
                {item.title || cat.arabicName}
              </span>
              {showCategoryOrigin && (
                <span className="text-[11px] font-bold text-amber-700 dark:text-amber-300 block truncate">
                  {cat.arabicName}
                </span>
              )}
            </div>
          </div>

          <span
            className={`text-[11px] font-black tabular-nums whitespace-nowrap shrink-0 px-2 py-0.5 rounded-md border ${
              isCompleted
                ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30'
                : 'bg-surface-card text-text-secondary border-line'
            }`}
          >
            {toArabicNumbers(currentCount)} / {toArabicNumbers(targetCount)}
          </span>
        </div>

        {(item.timingNote || item.description) && (
          <p className="text-[11px] font-bold text-text-muted">
            {item.timingNote || item.description}
          </p>
        )}

        <p className="text-sm font-bold text-text-primary leading-relaxed select-text">
          {item.text}
        </p>

        {item.reward && (
          <div className="px-2.5 py-2 rounded-lg bg-surface-card border border-line text-[11px] text-text-secondary flex items-start gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
            <span>
              <strong className="text-text-primary">الفضل:</strong> {item.reward}
            </span>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => onIncrementItem(cat, item)}
              className="min-h-8 py-1 px-3 bg-accent hover:bg-accent/90 text-white font-extrabold rounded-lg text-xs transition-colors cursor-pointer flex items-center gap-1 whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5 shrink-0" />
              <span>تسبيح</span>
            </button>

            <button
              type="button"
              onClick={() => onCopyText(item.text, item.id)}
              className="min-h-8 py-1 px-2.5 bg-surface-card hover:bg-surface-page text-text-secondary hover:text-text-primary border border-line rounded-lg text-xs font-bold transition-colors cursor-pointer flex items-center gap-1 whitespace-nowrap"
            >
              {isCopied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  <span className="text-emerald-700 dark:text-emerald-300">نُسخ</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 shrink-0" />
                  <span>نسخ</span>
                </>
              )}
            </button>
          </div>

          <button
            type="button"
            onClick={() => onMarkItemDone(cat, item)}
            className={`min-h-8 py-1 px-3 rounded-lg text-xs font-extrabold transition-colors cursor-pointer flex items-center gap-1 border whitespace-nowrap ${
              isCompleted
                ? 'bg-emerald-600 text-white border-emerald-600'
                : 'bg-surface-card text-text-secondary hover:text-text-primary border-line hover:bg-surface-page'
            }`}
          >
            <Check className="w-3.5 h-3.5 shrink-0" />
            <span>{isCompleted ? 'مكتمل' : 'إتمام'}</span>
          </button>
        </div>
      </div>
    );
  };

  return (
    <section className="space-y-3 text-right" aria-label="المفضلة وسائر الأذكار والأدعية">
      {/* Slim Section Heading + Filter Chips */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 px-0.5">
        <div className="flex items-center gap-2 min-w-0">
          <Sparkles className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
          <h3 className="text-xs sm:text-sm font-black text-text-primary truncate">
            المفضلة وبقية أقسام الأذكار
          </h3>
        </div>

        <div className="flex items-center gap-1 overflow-x-auto no-scrollbar shrink-0">
          {GROUP_FILTERS.map((tab) => {
            const isActive = groupFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setGroupFilter(tab.id)}
                className={`min-h-8 px-2.5 py-1 rounded-lg text-[11px] font-extrabold border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'bg-accent text-white border-accent shadow-xs'
                    : 'bg-surface-card text-text-secondary border-line hover:text-text-primary hover:bg-surface-raised'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Slim Expandable Cards Stack */}
      <div className="space-y-2">
        {/* 1. Pinned Starred Favorites Card */}
        <div
          className={`rounded-[var(--radius-card)] border overflow-hidden transition-colors shadow-xs ${FAVORITES_VISUAL.cardBorderClass} bg-surface-card`}
        >
          <div className={`flex items-center gap-2.5 p-2.5 sm:p-3 ${FAVORITES_VISUAL.headerTintClass}`}>
            <button
              type="button"
              onClick={() => toggleExpand('favorites')}
              aria-expanded={isFavoritesExpanded}
              className="flex-1 min-w-0 flex items-center gap-3 text-right cursor-pointer"
            >
              <AdhkarArtworkThumb
                src={FAVORITES_VISUAL.image}
                alt={FAVORITES_VISUAL.imageAlt}
                iconKey="star"
                fallbackBgClass={FAVORITES_VISUAL.fallbackBgClass}
                sizeClass="w-12 h-12 sm:w-14 sm:h-14"
              />

              <div className="flex-1 min-w-0 space-y-0.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-black text-xs sm:text-sm text-text-primary truncate">
                    المفضلة المميزة بنجمة
                  </span>
                  <span className="text-[11px] font-black text-amber-700 dark:text-amber-300 shrink-0 tabular-nums">
                    {totalFavoritesCount > 0
                      ? `${toArabicNumbers(allFavoriteDhikrObjects.length)} ذكر · ${toArabicNumbers(
                          favoritedCategories.length
                        )} قسم`
                      : 'جاهزة للإضافة'}
                  </span>
                </div>
                <p className="text-[11px] text-text-secondary truncate">
                  كل الأذكار والأقسام المثبتة بنجمة في مكان واحد.
                </p>
              </div>

              <span
                className={`w-8 h-8 rounded-[var(--radius-row)] border flex items-center justify-center shrink-0 transition-transform duration-200 ${
                  FAVORITES_VISUAL.iconBoxClass
                } ${isFavoritesExpanded ? 'rotate-180' : ''}`}
                aria-hidden="true"
              >
                <ChevronDown className="w-4 h-4" />
              </span>
            </button>
          </div>

          <AnimatePresence initial={false}>
            {isFavoritesExpanded && (
              <motion.div
                key="fav-expanded-body"
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                className="p-3 border-t border-amber-500/25 bg-surface-card space-y-3"
              >
                {favoritedCategories.length > 0 && (
                  <div className="space-y-1.5">
                    <span className="text-[11px] font-black text-amber-700 dark:text-amber-300 block">
                      الأقسام المثبتة ({toArabicNumbers(favoritedCategories.length)})
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {favoritedCategories.map((favCat) => (
                        <div
                          key={`fav_chip_${favCat.id}`}
                          className="flex items-center rounded-lg border border-amber-500/35 bg-amber-500/[0.08] overflow-hidden"
                        >
                          <button
                            type="button"
                            onClick={() => onSelectCategory(favCat)}
                            className="min-h-8 px-2.5 py-1 text-xs font-extrabold text-text-primary hover:bg-amber-500/15 transition-colors cursor-pointer flex items-center gap-1"
                          >
                            <span>{favCat.arabicName}</span>
                            <ChevronLeft className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
                          </button>
                          <button
                            type="button"
                            onClick={(e) => onToggleFavoriteCategory(favCat.id, e)}
                            aria-label={`إزالة قسم ${favCat.arabicName} من المفضلة`}
                            title="إزالة من المفضلة"
                            className="min-h-8 px-2 border-r border-amber-500/25 hover:bg-amber-500/20 text-amber-600 dark:text-amber-300 cursor-pointer flex items-center justify-center"
                          >
                            <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {allFavoriteDhikrObjects.length === 0 ? (
                  <div className="p-3.5 rounded-[var(--radius-row)] bg-surface-raised border border-line text-center space-y-1">
                    <p className="text-xs font-black text-text-primary">
                      لا توجد أذكار فردية مضافة للمفضلة بعد
                    </p>
                    <p className="text-[11px] text-text-muted">
                      اضغط على أيقونة النجمة بجانب أي ذكر ليظهر هنا مباشرة.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <span className="text-[11px] font-black text-text-primary block">
                      الأذكار الفردية المميزة ({toArabicNumbers(allFavoriteDhikrObjects.length)})
                    </span>
                    <div className="space-y-2">
                      {allFavoriteDhikrObjects.map(({ category, item }, idx) =>
                        renderInlineDhikrRow(category, item, idx, true)
                      )}
                    </div>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* 2. Remaining Categories Slim Expandable Cards */}
        {filteredCategories.map((cat) => {
          const visual = getAdhkarCardVisual(cat.id);
          const visibleItems = getCategoryVisibleItems(cat, activePrayerKey);
          const isExpanded = expandedId === cat.id;
          const isCategoryStarred = favoriteCategoryIds.includes(cat.id);

          let completedCount = 0;
          visibleItems.forEach((it) => {
            const currentVal = getItemCurrentCount(cat.id, it.id, activePrayerKey);
            const targetVal = getItemTargetCount(cat.id, it, activePrayerKey);
            if (currentVal >= targetVal) completedCount++;
          });
          const percent =
            visibleItems.length > 0 ? Math.round((completedCount / visibleItems.length) * 100) : 0;

          return (
            <div
              key={`exp_cat_${cat.id}`}
              className={`rounded-[var(--radius-card)] border overflow-hidden transition-colors shadow-xs bg-surface-card ${visual.cardBorderClass}`}
            >
              <div className={`flex items-center gap-2 p-2.5 sm:p-3 ${visual.headerTintClass}`}>
                <button
                  type="button"
                  onClick={() => toggleExpand(cat.id)}
                  aria-expanded={isExpanded}
                  className="flex-1 min-w-0 flex items-center gap-2.5 sm:gap-3 text-right cursor-pointer"
                >
                  <AdhkarArtworkThumb
                    src={visual.image}
                    alt={visual.imageAlt}
                    iconKey={visual.iconKey}
                    fallbackBgClass={visual.fallbackBgClass}
                    sizeClass="w-12 h-12 sm:w-14 sm:h-14"
                  />

                  <div className="flex-1 min-w-0 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="font-black text-xs sm:text-sm text-text-primary truncate">
                        {cat.arabicName}
                      </h4>
                    </div>

                    <div className="flex items-center gap-1.5 text-[11px] font-bold text-text-secondary tabular-nums truncate">
                      <span>{visual.accentLabel}</span>
                      <span aria-hidden="true">·</span>
                      <span>{toArabicNumbers(visibleItems.length)} ذكراً</span>
                      {completedCount > 0 && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-emerald-700 dark:text-emerald-400 font-black">
                            {toArabicNumbers(percent)}%
                          </span>
                        </>
                      )}
                    </div>

                    {completedCount > 0 && (
                      <div className="w-full max-w-[180px] h-1 rounded-full bg-surface-raised overflow-hidden border border-line/60">
                        <div
                          className={`h-full rounded-full transition-all duration-300 ${visual.progressBarClass}`}
                          style={{ width: `${percent}%` }}
                        />
                      </div>
                    )}
                  </div>
                </button>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={(e) => onToggleFavoriteCategory(cat.id, e)}
                    aria-label={
                      isCategoryStarred
                        ? `إزالة قسم ${cat.arabicName} من المفضلة`
                        : `تثبيت قسم ${cat.arabicName} في المفضلة`
                    }
                    title={isCategoryStarred ? 'إزالة من المفضلة' : 'تثبيت في المفضلة'}
                    className={`min-h-8 min-w-8 p-1.5 rounded-[var(--radius-row)] border transition-colors cursor-pointer flex items-center justify-center shrink-0 ${
                      isCategoryStarred
                        ? 'bg-amber-500/15 text-amber-600 dark:text-amber-300 border-amber-500/40'
                        : 'bg-surface-card/90 text-text-muted hover:text-amber-600 border-line'
                    }`}
                  >
                    <Star
                      className={`w-3.5 h-3.5 ${isCategoryStarred ? 'fill-amber-500 text-amber-500' : ''}`}
                    />
                  </button>

                  <button
                    type="button"
                    onClick={() => toggleExpand(cat.id)}
                    aria-label={isExpanded ? `طي ${cat.arabicName}` : `فتح ${cat.arabicName}`}
                    className={`w-8 h-8 rounded-[var(--radius-row)] border flex items-center justify-center shrink-0 cursor-pointer transition-transform duration-200 ${
                      visual.iconBoxClass
                    } ${isExpanded ? 'rotate-180' : ''}`}
                  >
                    <ChevronDown className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <AnimatePresence initial={false}>
                {isExpanded && (
                  <motion.div
                    key={`cat-expanded-${cat.id}`}
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                    className="p-3 border-t border-line bg-surface-card space-y-2.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-[var(--radius-row)] bg-surface-raised border border-line">
                      <p className="text-[11px] font-bold text-text-secondary flex-1 min-w-[180px]">
                        {cat.timeRangeNote}
                      </p>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => onMarkAllCategoryDone(cat)}
                          className="min-h-8 px-2.5 py-1 rounded-lg bg-emerald-600/12 hover:bg-emerald-600/20 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30 text-[11px] font-extrabold transition-colors cursor-pointer flex items-center gap-1 whitespace-nowrap"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                          <span>إتمام القسم</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => onSelectCategory(cat)}
                          className="min-h-8 px-2.5 py-1 rounded-lg bg-accent hover:bg-accent/90 text-white text-[11px] font-extrabold transition-colors cursor-pointer flex items-center gap-1 whitespace-nowrap"
                        >
                          <Layers className="w-3.5 h-3.5 shrink-0" />
                          <span>وضع البطاقات</span>
                        </button>
                      </div>
                    </div>

                    <div className="space-y-2">
                      {visibleItems.map((item, idx) => renderInlineDhikrRow(cat, item, idx, false))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
    </section>
  );
};

export default AdhkarExpandableLibrary;
