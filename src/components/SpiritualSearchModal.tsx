/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo, useEffect } from 'react';
import { safeSetJSON, safeGetJSON, safeRemoveItem } from '../utils/storage';
import { motion, AnimatePresence } from 'motion/react';
import { Search } from 'lucide-react';
import { TabId } from '../types';
import { SURAHS_LIST, SAMPLE_AYAHS } from '../data/quranData';
import { ADHKAR_DATA } from '../utils/adhkarData';
import { playSpiritualSpeech } from '../utils/spiritualAudio';
import { toArabicNumbers } from '../utils/hijri';
import {
  SearchCategory,
  SearchResultItem,
  PRAYERS_AND_EVENTS_INDEX,
  normalizeArabic,
} from '../data/spiritualSearchData';
import SearchResultCard from './search/SearchResultCard';
import SearchHeaderInput from './search/SearchHeaderInput';
import SearchDiscoverySection from './search/SearchDiscoverySection';

export interface SpiritualSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  setActiveTab: (tab: TabId) => void;
  setToastMessage: (msg: string | null) => void;
}

const RECENT_SEARCHES_KEY = 'mc_recent_spiritual_searches';

export const SpiritualSearchModal: React.FC<SpiritualSearchModalProps> = ({
  isOpen,
  onClose,
  setActiveTab,
  setToastMessage,
}) => {
  const [query, setQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<SearchCategory>('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);

  useEffect(() => {
    const stored = safeGetJSON<string[]>(RECENT_SEARCHES_KEY, []);
    setRecentSearches(stored);
  }, []);

  const saveSearchToHistory = (searchTerm: string) => {
    const trimmed = searchTerm.trim();
    if (!trimmed || trimmed.length < 2) return;
    try {
      const filtered = recentSearches.filter((s) => s !== trimmed);
      const updated = [trimmed, ...filtered].slice(0, 6);
      setRecentSearches(updated);
      safeSetJSON(RECENT_SEARCHES_KEY, updated);
    } catch (e) {
      console.warn('Failed to save search term', e);
    }
  };

  const clearRecentSearches = () => {
    setRecentSearches([]);
    safeRemoveItem(RECENT_SEARCHES_KEY);
    setToastMessage('تم مسح سجل البحث بنجاح');
  };

  const results = useMemo(() => {
    const trimmed = query.trim();
    if (!trimmed) return [];

    const normalizedQuery = normalizeArabic(trimmed);
    const searchResults: SearchResultItem[] = [];

    SURAHS_LIST.forEach((surah) => {
      const normName = normalizeArabic(surah.name);
      const normEnglish = surah.englishName.toLowerCase();
      if (
        normName.includes(normalizedQuery) ||
        normEnglish.includes(normalizedQuery) ||
        surah.number.toString() === trimmed
      ) {
        searchResults.push({
          id: `quran_surah_${surah.number}`,
          type: 'quran',
          typeLabel: 'سورة قرآنية',
          title: `سورة ${surah.name}`,
          subtitle: `السورة رقم ${toArabicNumbers(surah.number)} • ${surah.revelationType === 'Meccan' ? 'مكية' : 'مدنية'} • ${toArabicNumbers(surah.numberOfAyahs)} آية`,
          content: `ترتيبها في المصحف: ${toArabicNumbers(surah.number)}، وعدد آياتها ${toArabicNumbers(surah.numberOfAyahs)} آية.`,
          targetTab: 'quran',
          metadata: `السورة ${toArabicNumbers(surah.number)}`,
        });
      }
    });

    SAMPLE_AYAHS.forEach((ayah) => {
      const normText = normalizeArabic(ayah.text);
      const normSurah = normalizeArabic(ayah.surahName);
      if (normText.includes(normalizedQuery) || normSurah.includes(normalizedQuery)) {
        searchResults.push({
          id: `quran_ayah_${ayah.id}`,
          type: 'quran',
          typeLabel: 'آية مباركة',
          title: `${ayah.surahName} (آية ${toArabicNumbers(ayah.ayahNumber)})`,
          subtitle: `كلمة التدبر: ${ayah.wisdomWord || 'سكينة'}`,
          content: ayah.text,
          targetTab: 'quran',
          metadata: 'آية قرآنية',
        });
      }
    });

    ADHKAR_DATA.forEach((cat) => {
      cat.items.forEach((item) => {
        const normTitle = normalizeArabic(item.title || '');
        const normText = normalizeArabic(item.text);
        const normReward = normalizeArabic(item.reward || '');
        const normCat = normalizeArabic(cat.arabicName);

        if (
          normTitle.includes(normalizedQuery) ||
          normText.includes(normalizedQuery) ||
          normReward.includes(normalizedQuery) ||
          normCat.includes(normalizedQuery)
        ) {
          searchResults.push({
            id: `adhkar_${item.id}`,
            type: 'adhkar',
            typeLabel: cat.arabicName,
            title: item.title || cat.arabicName,
            subtitle: item.reward ? `الفضل: ${item.reward}` : cat.description,
            content: item.text,
            reward: item.reward,
            targetTab: 'adhkar',
            metadata: `التكرار: ${toArabicNumbers(item.count)} مرات`,
          });
        }
      });
    });

    PRAYERS_AND_EVENTS_INDEX.forEach((item) => {
      const normTitle = normalizeArabic(item.title);
      const normSub = normalizeArabic(item.subtitle || '');
      const normContent = normalizeArabic(item.content || '');

      if (
        normTitle.includes(normalizedQuery) ||
        normSub.includes(normalizedQuery) ||
        normContent.includes(normalizedQuery)
      ) {
        searchResults.push(item);
      }
    });

    if (activeCategory !== 'all') {
      return searchResults.filter((item) => item.type === activeCategory);
    }

    return searchResults;
  }, [query, activeCategory]);

  const handleCopyText = (id: string, text: string) => {
    try {
      navigator.clipboard.writeText(text);
      setCopiedId(id);
      setToastMessage('تم نسخ النص بنجاح');
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      setToastMessage('تعذر النسخ تلقائياً');
    }
  };

  const handlePlayAudio = async (id: string, text: string) => {
    if (playingId === id) {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
      setPlayingId(null);
      return;
    }
    setPlayingId(id);
    setToastMessage('جارٍ القراءة الصوتية...');
    const ok = await playSpiritualSpeech(text);
    if (!ok) setToastMessage('القراءة الصوتية غير متاحة في هذا المتصفح');
    setPlayingId(null);
  };

  const handleItemClick = (item: SearchResultItem) => {
    saveSearchToHistory(query || item.title);
    setActiveTab(item.targetTab);
    onClose();
    setToastMessage(`تم الانتقال إلى قسم ${item.typeLabel}`);
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center pt-8 md:pt-16 px-3 pb-6"
          dir="rtl"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/75 backdrop-blur-sm"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: -16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -16 }}
            transition={{ type: 'spring', damping: 24, stiffness: 300 }}
            role="dialog"
            aria-modal="true"
            aria-label="نافذة البحث الروحي الشامل"
            className="relative w-full max-w-2xl bg-surface-card border border-line rounded-[var(--radius-card)] shadow-2xl overflow-hidden flex flex-col max-h-[88vh] z-50"
          >
            <SearchHeaderInput
              query={query}
              setQuery={setQuery}
              activeCategory={activeCategory}
              setActiveCategory={setActiveCategory}
              onClose={onClose}
            />

            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {!query.trim() && (
                <SearchDiscoverySection
                  recentSearches={recentSearches}
                  onSelectTerm={(term) => setQuery(term)}
                  onClearRecentSearches={clearRecentSearches}
                  onSelectCategoryExplore={(cat, initialQuery) => {
                    setActiveCategory(cat);
                    setQuery(initialQuery);
                  }}
                />
              )}

              {query.trim() && (
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between text-xs font-black text-text-muted px-1">
                    <span>نتائج البحث عن «{query}»</span>
                    <span className="bg-accent/10 text-accent-text px-2.5 py-0.5 rounded-md border border-accent/20 tabular-nums">
                      {toArabicNumbers(results.length)} نتيجة
                    </span>
                  </div>

                  {results.length === 0 ? (
                    <div className="text-center py-12 space-y-3">
                      <div className="w-12 h-12 rounded-full bg-surface-raised border border-line text-text-muted flex items-center justify-center mx-auto">
                        <Search className="w-6 h-6" aria-hidden="true" />
                      </div>
                      <p className="text-sm font-black text-text-primary">
                        لم نجد نتائج تطابق «{query}»
                      </p>
                      <p className="text-xs text-text-muted">
                        جرب البحث بكلمات أخرى مثل «الكهف» أو «الصباح» أو «الوتر» أو «الضحى»
                      </p>
                    </div>
                  ) : (
                    results.map((item) => (
                      <SearchResultCard
                        key={item.id}
                        item={item}
                        playingId={playingId}
                        copiedId={copiedId}
                        onItemClick={handleItemClick}
                        onPlayAudio={handlePlayAudio}
                        onCopyText={handleCopyText}
                      />
                    ))
                  )}
                </div>
              )}
            </div>

            <div className="p-3 bg-surface-raised border-t border-line text-[11px] text-text-muted font-bold flex items-center justify-between">
              <span>البحث الروحي الشامل • القرآن، الأذكار، المواقيت والتقويم</span>
              <span className="text-accent-text font-black">هِمَّتِي</span>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default SpiritualSearchModal;
