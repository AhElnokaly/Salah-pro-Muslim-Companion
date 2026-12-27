/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import { safeSetJSON, safeGetJSON, safeGetItem, safeSetItem } from '../utils/storage';
import type { PrayerTimes } from '../types';
import { ADHKAR_DATA, DhikrCategory, DhikrItem } from '../utils/adhkarData';
import { getSevenStationsProgress, SEVEN_STATIONS, PrayerKey, AdhkarStation } from '../utils/adhkarCalc';
import SmartAdhkarSuggestions from './SmartAdhkarSuggestions';
import SevenSegmentProgressBar from './adhkar/SevenSegmentProgressBar';
import ElectronicTasbeeh from './adhkar/ElectronicTasbeeh';
import AdhkarFocusModal from './adhkar/AdhkarFocusModal';
import DhikrCategoryDetailView from './adhkar/DhikrCategoryDetailView';
import AdhkarHubView from './adhkar/AdhkarHubView';
import AdhkarNavigationTabs, { AdhkarMainTab } from './adhkar/AdhkarNavigationTabs';
import PrayerAdhkarBanner from './adhkar/PrayerAdhkarBanner';
import AdhkarTimingModal from './adhkar/AdhkarTimingModal';
import DhikrGrowthAndShareCard from './adhkar/DhikrGrowthAndShareCard';
import GoldenHourDuaCard from './adhkar/GoldenHourDuaCard';
import { useAdhkarTasbeeh } from '../hooks/useAdhkarTasbeeh';
import { useAdhkarFeedback } from '../hooks/useAdhkarFeedback';
import { useAdhkarCounter } from '../hooks/useAdhkarCounter';
import { formatDateKey } from '../utils/prayerDayBoundary';

interface AdhkarTrackerProps {
  dhikrLogs: Record<string, Record<string, number>>;
  setDhikrLogs: React.Dispatch<React.SetStateAction<Record<string, Record<string, number>>>>;
  currentPrayer?: string;
  prayerTimes?: PrayerTimes;
  onNavigateTab?: (tab: string) => void;
  onOpenNotificationsModal?: () => void;
  targetPrayerKey?: PrayerKey | null;
  targetCategoryId?: { id: string; seq: number } | null;
}

export const PRAYER_SWITCHER: Array<{ key: PrayerKey; name: string; icon: string }> = [
  { key: 'fajr', name: 'الفجر', icon: 'fajr' },
  { key: 'dhuhr', name: 'الظهر', icon: 'dhuhr' },
  { key: 'asr', name: 'العصر', icon: 'asr' },
  { key: 'maghrib', name: 'المغرب', icon: 'maghrib' },
  { key: 'isha', name: 'العشاء', icon: 'isha' },
];

export default function AdhkarTracker({
  dhikrLogs,
  setDhikrLogs,
  currentPrayer = 'Fajr',
  prayerTimes,
  onNavigateTab,
  onOpenNotificationsModal,
  targetPrayerKey,
  targetCategoryId,
}: AdhkarTrackerProps) {
  const [activeTab, setActiveTab] = useState<AdhkarMainTab>('categories');
  const [selectedCategory, setSelectedCategory] = useState<DhikrCategory | null>(null);
  const [viewMode, setViewMode] = useState<'cards' | 'list'>('cards');
  const [isFocusMode, setIsFocusMode] = useState(false);

  const [searchQuery, setSearchQuery] = useState('');
  const [fontSize, setFontSize] = useState<'md' | 'lg' | 'xl'>('lg');
  const [copiedItemId, setCopiedItemId] = useState<string | null>(null);

  const [isTimingModalOpen, setIsTimingModalOpen] = useState(false);
  const [timingModalInitialTab, setTimingModalInitialTab] = useState<'morning' | 'evening'>('morning');

  const handleOpenTimingModal = (tab: 'morning' | 'evening' = 'morning') => {
    setTimingModalInitialTab(tab);
    setIsTimingModalOpen(true);
  };

  const [favoriteCategoryIds, setFavoriteCategoryIds] = useState<string[]>(() => {
    return safeGetJSON<string[]>('mc_favorite_dhikr_categories', ['morning', 'evening', 'after_prayer']);
  });

  useEffect(() => {
    safeSetJSON('mc_favorite_dhikr_categories', favoriteCategoryIds);
  }, [favoriteCategoryIds]);

  const toggleFavoriteCategory = (catId: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setFavoriteCategoryIds((prev) =>
      prev.includes(catId) ? prev.filter((id) => id !== catId) : [...prev, catId]
    );
    triggerFeedback('tap');
  };

  const [favoriteDhikrIds, setFavoriteDhikrIds] = useState<string[]>(() => {
    return safeGetJSON<string[]>('mc_favorite_dhikrs', []);
  });

  useEffect(() => {
    safeSetJSON('mc_favorite_dhikrs', favoriteDhikrIds);
  }, [favoriteDhikrIds]);

  const toggleFavoriteDhikr = (dhikrId: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setFavoriteDhikrIds((prev) =>
      prev.includes(dhikrId) ? prev.filter((id) => id !== dhikrId) : [...prev, dhikrId]
    );
    triggerFeedback('tap');
  };

  const allFavoriteDhikrObjects = useMemo(() => {
    if (favoriteDhikrIds.length === 0) return [];
    const result: Array<{ category: DhikrCategory; item: DhikrItem }> = [];
    ADHKAR_DATA.forEach((cat) => {
      cat.items.forEach((item) => {
        if (favoriteDhikrIds.includes(item.id)) {
          result.push({ category: cat, item });
        }
      });
    });
    return result;
  }, [favoriteDhikrIds]);

  const handleCopyText = (text: string, id: string) => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(text);
      setCopiedItemId(id);
      setTimeout(() => setCopiedItemId(null), 2000);
    }
  };

  const activePrayerKey: PrayerKey = useMemo(() => {
    const p = (currentPrayer || '').toLowerCase();
    if (p.includes('dhuhr') || p.includes('zuhr')) return 'dhuhr';
    if (p.includes('asr')) return 'asr';
    if (p.includes('maghrib')) return 'maghrib';
    if (p.includes('isha')) return 'isha';
    return 'fajr';
  }, [currentPrayer]);

  const activePrayerArabicName = useMemo(() => {
    return PRAYER_SWITCHER.find((p) => p.key === activePrayerKey)?.name || 'الفجر';
  }, [activePrayerKey]);

  const [selectedPrayerForPostAdhkar, setSelectedPrayerForPostAdhkar] = useState<PrayerKey>(activePrayerKey);

  useEffect(() => {
    if (targetPrayerKey) {
      setSelectedPrayerForPostAdhkar(targetPrayerKey);
      const afterPrayerCat = ADHKAR_DATA.find((c) => c.id === 'after_prayer');
      if (afterPrayerCat) {
        setSelectedCategory(afterPrayerCat);
        setActiveTab('categories');
        setViewMode('cards');
        setCurrentDhikrIdx(0);
        setShowCelebration(false);
      }
    } else {
      setSelectedPrayerForPostAdhkar(activePrayerKey);
    }
  }, [targetPrayerKey, activePrayerKey]);

  useEffect(() => {
    if (!targetCategoryId?.id) return;
    const matched = ADHKAR_DATA.find((c) => c.id === targetCategoryId.id);
    if (matched) {
      setSelectedCategory(matched);
      setActiveTab('categories');
      setViewMode('cards');
      setCurrentDhikrIdx(0);
      setShowCelebration(false);
    }
  }, [targetCategoryId]);

  // Handle Android app icon long-press shortcuts (morning / evening / tasbeeh)
  useEffect(() => {
    const applyShortcut = (raw?: string) => {
      const action = (raw || '').trim().toLowerCase();
      if (action === 'tasbeeh') {
        setSelectedCategory(null);
        setActiveTab('tasbeeh');
      } else if (action === 'morning' || action === 'evening') {
        const cat = ADHKAR_DATA.find((c) => c.id === action);
        if (cat) {
          setSelectedCategory(cat);
          setActiveTab('categories');
          setViewMode('cards');
          setCurrentDhikrIdx(0);
          setShowCelebration(false);
        }
      }
    };

    const onShortcut = (e: Event) => {
      const detail = (e as CustomEvent<{ action?: string }>).detail;
      if (detail?.action) {
        delete (window as unknown as { __hemmatyPendingAdhkarShortcut?: string }).__hemmatyPendingAdhkarShortcut;
        applyShortcut(detail.action);
      }
    };

    window.addEventListener('hemmaty-open-adhkar-shortcut', onShortcut);
    const pending = (window as unknown as { __hemmatyPendingAdhkarShortcut?: string }).__hemmatyPendingAdhkarShortcut;
    if (pending) {
      delete (window as unknown as { __hemmatyPendingAdhkarShortcut?: string }).__hemmatyPendingAdhkarShortcut;
      applyShortcut(pending);
    }
    return () => window.removeEventListener('hemmaty-open-adhkar-shortcut', onShortcut);
  }, []);

  const [currentDhikrIdx, setCurrentDhikrIdx] = useState(0);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [showCelebration, setShowCelebration] = useState(false);

  // Persist exact last dhikr position per category
  useEffect(() => {
    if (!selectedCategory || showCelebration) return;
    safeSetItem(`salah_dhikr_last_idx_${selectedCategory.id}`, String(currentDhikrIdx));
  }, [selectedCategory, currentDhikrIdx, showCelebration]);

  const getSavedCategoryIndex = (cat: DhikrCategory): number => {
    const raw = safeGetItem(`salah_dhikr_last_idx_${cat.id}`);
    const parsed = raw ? parseInt(raw, 10) : 0;
    if (!Number.isFinite(parsed) || parsed < 0) return 0;
    return Math.min(parsed, Math.max(0, cat.items.length - 1));
  };

  const searchResults = useMemo(() => {
    if (!searchQuery.trim()) return [];
    const query = searchQuery.trim().toLowerCase();
    const results: Array<{ category: DhikrCategory; item: DhikrItem; itemIndex: number }> = [];

    ADHKAR_DATA.forEach((cat) => {
      cat.items.forEach((item, idx) => {
        if (
          (item.title && item.title.toLowerCase().includes(query)) ||
          (item.text && item.text.toLowerCase().includes(query)) ||
          (item.reward && item.reward.toLowerCase().includes(query)) ||
          (item.description && item.description.toLowerCase().includes(query)) ||
          (cat.arabicName && cat.arabicName.toLowerCase().includes(query))
        ) {
          results.push({ category: cat, item, itemIndex: idx });
        }
      });
    });
    return results;
  }, [searchQuery]);

  const [particles, setParticles] = useState<Array<{ id: number; x: number; y: number; text: string }>>([]);

  const todayStr = formatDateKey(new Date());

  const { triggerFeedback } = useAdhkarFeedback(soundEnabled);

  const spawnParticle = (text: string) => {
    const id = Date.now() + Math.random();
    const x = Math.random() * 80 - 40;
    const y = -40 - Math.random() * 30;
    const newParticle = { id, x, y, text };
    setParticles((prev) => [...prev, newParticle]);
    setTimeout(() => {
      setParticles((prev) => prev.filter((p) => p.id !== id));
    }, 900);
  };

  const handleSpawnTapParticles = () => {
    const sparks = ['+١', 'أجر', 'نور', 'ذكر', 'تسبيح', 'بركة'];
    const randomSpark = sparks[Math.floor(Math.random() * sparks.length)];
    spawnParticle(randomSpark);
  };

  const tasbeeh = useAdhkarTasbeeh({
    triggerFeedback,
    onSpawnTapParticles: handleSpawnTapParticles,
  });

  const {
    dayLogs,
    getCategoryVisibleItems,
    getItemTargetCount,
    getItemCurrentCount,
    updateItemCount,
    handleIncrementCategoryItem,
    handleMarkItemDone,
    handleMarkAllCategoryItemsDone,
    handleResetCategory,
  } = useAdhkarCounter({
    dhikrLogs,
    setDhikrLogs,
    todayStr,
    selectedPrayerForPostAdhkar,
    selectedCategory,
    currentDhikrIdx,
    setCurrentDhikrIdx,
    setShowCelebration,
    triggerFeedback,
    handleSpawnTapParticles,
  });

  const handleStationSelect = (station: AdhkarStation) => {
    const cat = ADHKAR_DATA.find((c) => c.id === station.categoryType);
    if (cat) {
      if (station.prayerKey) {
        setSelectedPrayerForPostAdhkar(station.prayerKey);
      }
      setSelectedCategory(cat);
      setCurrentDhikrIdx(getSavedCategoryIndex(cat));
      setShowCelebration(false);
      setViewMode('cards');
    }
  };

  const activeViewKey = selectedCategory ? `cat-${selectedCategory.id}` : `tab-${activeTab}`;

  return (
    <div id="adhkar-tracker-root" className="space-y-4 text-right" dir="rtl">
      {!selectedCategory && (
        <AdhkarNavigationTabs activeTab={activeTab} setActiveTab={setActiveTab} />
      )}

      <div key={activeViewKey} className="hemmaty-page-enter-up">
          {selectedCategory ? (
            <DhikrCategoryDetailView
              category={selectedCategory}
              viewMode={viewMode}
              onChangeViewMode={setViewMode}
              fontSize={fontSize}
              onChangeFontSize={setFontSize}
              selectedPrayerForPostAdhkar={selectedPrayerForPostAdhkar}
              activePrayerKey={activePrayerKey}
              prayerSwitcher={PRAYER_SWITCHER}
              onBack={() => setSelectedCategory(null)}
              onMarkAllDone={() => handleMarkAllCategoryItemsDone(selectedCategory)}
              onOpenFocusMode={() => setIsFocusMode(true)}
              onResetCategory={() => handleResetCategory(selectedCategory)}
              onSelectPostPrayer={(prayerKey) => {
                setSelectedPrayerForPostAdhkar(prayerKey);
                setCurrentDhikrIdx(0);
                setShowCelebration(false);
              }}
              getItemCurrentCount={getItemCurrentCount}
              getItemTargetCount={getItemTargetCount}
              getCategoryVisibleItems={getCategoryVisibleItems}
              showCelebration={showCelebration}
              onReturnFromCelebration={() => setSelectedCategory(null)}
              currentDhikrIdx={currentDhikrIdx}
              setCurrentDhikrIdx={setCurrentDhikrIdx}
              favoriteDhikrIds={favoriteDhikrIds}
              onToggleFavoriteDhikr={toggleFavoriteDhikr}
              copiedItemId={copiedItemId}
              onCopyText={handleCopyText}
              particles={particles}
              onIncrementItem={handleIncrementCategoryItem}
              onMarkItemDone={handleMarkItemDone}
              onOpenTimingModal={handleOpenTimingModal}
            />
          ) : activeTab === 'categories' ? (
            <div className="space-y-4">
              <SevenSegmentProgressBar
                dayLogs={dayLogs}
                activePrayerKey={activePrayerKey}
                onStationSelect={handleStationSelect}
              />

              <DhikrGrowthAndShareCard
                dhikrLogs={dhikrLogs}
                completedStationsCount={
                  getSevenStationsProgress(dayLogs, activePrayerKey).completedStationsCount
                }
                activePrayerKey={activePrayerKey}
                hasStartedEveningToday={(() => {
                  const eveningCat = ADHKAR_DATA.find((c) => c.id === 'evening');
                  if (!eveningCat) return true;
                  return eveningCat.items.some((it) => getItemCurrentCount('evening', it.id) > 0);
                })()}
                onStartEveningAdhkar={() => {
                  const eveningCat = ADHKAR_DATA.find((c) => c.id === 'evening');
                  if (eveningCat) {
                    setSelectedCategory(eveningCat);
                    setCurrentDhikrIdx(getSavedCategoryIndex(eveningCat));
                    setViewMode('cards');
                    setShowCelebration(false);
                  }
                }}
              />

              <GoldenHourDuaCard
                prayerTimes={prayerTimes}
                onAddToTasbeeh={(text) => {
                  tasbeeh.addCustomTasbeeh(text);
                  setActiveTab('tasbeeh');
                }}
              />

              <PrayerAdhkarBanner
                activePrayerKey={activePrayerKey}
                onStartPrayerAdhkar={() => {
                  const targetStation = SEVEN_STATIONS.find((s) => s.prayerKey === activePrayerKey) || SEVEN_STATIONS[0];
                  handleStationSelect(targetStation);
                }}
              />

              <AdhkarHubView
                soundEnabled={soundEnabled}
                onToggleSound={() => setSoundEnabled((prev) => !prev)}
                searchQuery={searchQuery}
                onSearchQueryChange={setSearchQuery}
                searchResults={searchResults}
                onSelectCategory={(cat, itemIndex) => {
                  setSelectedCategory(cat);
                  setViewMode('cards');
                  if (itemIndex !== undefined) {
                    setCurrentDhikrIdx(itemIndex);
                  } else {
                    setCurrentDhikrIdx(getSavedCategoryIndex(cat));
                  }
                  setShowCelebration(false);
                }}
                favoriteDhikrIds={favoriteDhikrIds}
                favoriteCategoryIds={favoriteCategoryIds}
                allFavoriteDhikrObjects={allFavoriteDhikrObjects}
                copiedItemId={copiedItemId}
                activePrayerKey={activePrayerKey}
                selectedPrayerForPostAdhkar={selectedPrayerForPostAdhkar}
                getItemCurrentCount={getItemCurrentCount}
                getItemTargetCount={getItemTargetCount}
                getCategoryVisibleItems={getCategoryVisibleItems}
                onToggleFavoriteDhikr={toggleFavoriteDhikr}
                onToggleFavoriteCategory={toggleFavoriteCategory}
                onIncrementItem={(cat, item) => {
                  triggerFeedback('tap');
                  handleSpawnTapParticles();
                  updateItemCount(cat, item, 1);
                }}
                onMarkItemDone={handleMarkItemDone}
                onMarkAllCategoryDone={handleMarkAllCategoryItemsDone}
                onCopyText={handleCopyText}
                onOpenTimingModal={handleOpenTimingModal}
              />
            </div>
          ) : activeTab === 'smart_suggestions' ? (
            <SmartAdhkarSuggestions
              onAddToCustomTasbeeh={(text) => {
                tasbeeh.addCustomTasbeeh(text);
                setActiveTab('tasbeeh');
              }}
              onNavigateTab={(tab) => {
                if (tab === 'adhkar' || tab === 'categories' || tab === 'stations') {
                  setActiveTab('categories');
                } else if (tab === 'tasbeeh') {
                  setActiveTab('tasbeeh');
                } else if (onNavigateTab) {
                  onNavigateTab(tab);
                }
              }}
              onOpenNotificationsModal={() => {
                if (onOpenNotificationsModal) {
                  onOpenNotificationsModal();
                } else {
                  window.dispatchEvent(
                    new CustomEvent('change-settings-subtab', {
                      detail: { subTab: 'smartNotifications' },
                    })
                  );
                }
              }}
              completedStationsCount={
                getSevenStationsProgress(dayLogs, activePrayerKey).completedStationsCount
              }
              activePrayerName={activePrayerArabicName}
              isPushGranted={typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted'}
            />
          ) : (
            <ElectronicTasbeeh tasbeeh={tasbeeh} />
          )}
      </div>

      <AdhkarFocusModal
        isOpen={isFocusMode}
        selectedCategory={selectedCategory}
        selectedPrayerForPostAdhkar={selectedPrayerForPostAdhkar}
        currentDhikrIdx={currentDhikrIdx}
        onClose={() => setIsFocusMode(false)}
        onPrevDhikr={() => setCurrentDhikrIdx((prev) => Math.max(0, prev - 1))}
        onNextDhikr={() => {
          if (selectedCategory) {
            const count = getCategoryVisibleItems(selectedCategory, selectedPrayerForPostAdhkar).length;
            setCurrentDhikrIdx((prev) => Math.min(count - 1, prev + 1));
          }
        }}
        onIncrementItem={handleIncrementCategoryItem}
        getItemCurrentCount={getItemCurrentCount}
        getItemTargetCount={getItemTargetCount}
        getCategoryVisibleItems={getCategoryVisibleItems}
      />

      <AdhkarTimingModal
        isOpen={isTimingModalOpen}
        onClose={() => setIsTimingModalOpen(false)}
        initialTab={timingModalInitialTab}
      />
    </div>
  );
}
