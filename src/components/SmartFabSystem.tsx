/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import { safeSetItem, safeSetJSON, safeGetItem, safeGetJSON } from '../utils/storage';
import { motion, AnimatePresence } from 'motion/react';
import {
  BookOpen,
  Sparkles,
  Moon,
  Calendar,
  Settings,
  X,
  ChevronUp,
  Zap,
  Flame,
  Home,
  Search,
  Bell,
} from 'lucide-react';
import { TabId, PrayerLog, PrayerStatus, QuranKhatma, QuranSession, PrayerTimes } from '../types';
import { formatDateKey } from '../utils/prayerDayBoundary';
import { toArabicNumbers } from '../utils/hijri';
import { getNextDueAdhkarAction, getSevenStationsProgress, type PrayerKey } from '../utils/adhkarCalc';
import { AdaptiveKhatmaCalculator } from '../domain/quran/AdaptiveKhatmaCalculator';
import { MosqueIcon } from './fab/MosqueIcon';
import { FabQuickActionSheet } from './fab/FabQuickActionSheet';
import { FabRadialMenu } from './fab/FabRadialMenu';

export interface SmartFabSystemProps {
  activeTab: TabId;
  setActiveTab: (tab: TabId) => void;
  isFabOpen: boolean;
  setIsFabOpen: (open: boolean) => void;
  currentPrayerArabic?: string;
  currentPrayerKey?: string;
  nextPrayerArabic?: string;
  nextPrayerKey?: string;
  prayerLogs?: Record<string, Record<string, PrayerLog>>;
  khatmat?: QuranKhatma[];
  quranSessions?: QuranSession[];
  dhikrLogs?: Record<string, Record<string, number>>;
  gender?: 'male' | 'female';
  prayerTimes?: PrayerTimes;
  onOpenAdhkarAction?: (categoryId: string, prayerKey?: PrayerKey) => void;
  setToastMessage: (msg: string | null) => void;
}

const TASBEEH_STORAGE_KEY = 'mc_quick_tasbeeh_today';
const TASBEEH_DATE_STORAGE_KEY = 'mc_quick_tasbeeh_date';

function readInitialTodayTasbeeh(): number {
  const todayStr = formatDateKey(new Date());
  const savedDate = safeGetItem(TASBEEH_DATE_STORAGE_KEY);
  if (savedDate && savedDate !== todayStr) {
    safeSetItem(TASBEEH_DATE_STORAGE_KEY, todayStr);
    safeSetItem(TASBEEH_STORAGE_KEY, '0');
    return 0;
  }
  const parsed = parseInt(safeGetItem(TASBEEH_STORAGE_KEY) || '0', 10);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
}

export const SmartFabSystem: React.FC<SmartFabSystemProps> = ({
  activeTab,
  setActiveTab,
  isFabOpen,
  setIsFabOpen,
  currentPrayerArabic,
  currentPrayerKey,
  nextPrayerArabic,
  nextPrayerKey,
  prayerLogs,
  khatmat,
  quranSessions,
  dhikrLogs,
  gender = 'male',
  prayerTimes,
  onOpenAdhkarAction,
  setToastMessage,
}) => {
  const [isLongPressSheetOpen, setIsLongPressSheetOpen] = useState(false);
  const [isHolding, setIsHolding] = useState(false);
  const [todayTasbeehCount, setTodayTasbeehCount] = useState<number>(readInitialTodayTasbeeh);
  const holdTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Lock background page scroll whenever the FAB radial menu or quick sheet is open
  useEffect(() => {
    const isAnyMenuOpen = isFabOpen || isLongPressSheetOpen;
    if (!isAnyMenuOpen || typeof document === 'undefined') return;

    const html = document.documentElement;
    const body = document.body;
    const prevHtmlOverflow = html.style.overflow;
    const prevBodyOverflow = body.style.overflow;
    const prevHtmlOverscroll = html.style.overscrollBehavior;
    const prevBodyOverscroll = body.style.overscrollBehavior;

    html.style.overflow = 'hidden';
    body.style.overflow = 'hidden';
    html.style.overscrollBehavior = 'none';
    body.style.overscrollBehavior = 'none';

    return () => {
      html.style.overflow = prevHtmlOverflow;
      body.style.overflow = prevBodyOverflow;
      html.style.overscrollBehavior = prevHtmlOverscroll;
      body.style.overscrollBehavior = prevBodyOverscroll;
    };
  }, [isFabOpen, isLongPressSheetOpen]);

  const todayStr = formatDateKey(new Date());
  const activePrayerArabic = currentPrayerArabic || nextPrayerArabic || 'الظهر';
  const activePrayerKey = currentPrayerKey || nextPrayerKey || 'Dhuhr';

  const canonicalKeyMap: Record<string, string> = {
    fajr: 'Fajr',
    dhuhr: 'Dhuhr',
    zuhr: 'Dhuhr',
    asr: 'Asr',
    maghrib: 'Maghrib',
    isha: 'Isha',
    sunrise: 'Sunrise',
    Fajr: 'Fajr',
    Dhuhr: 'Dhuhr',
    Asr: 'Asr',
    Maghrib: 'Maghrib',
    Isha: 'Isha',
    Sunrise: 'Sunrise',
  };
  const canonicalPrayerKey =
    canonicalKeyMap[activePrayerKey] ||
    canonicalKeyMap[activePrayerKey.toLowerCase()] ||
    'Dhuhr';
  const lowerPrayerKey: PrayerKey = (() => {
    const lower = canonicalPrayerKey.toLowerCase();
    if (lower === 'fajr' || lower === 'dhuhr' || lower === 'asr' || lower === 'maghrib' || lower === 'isha') {
      return lower;
    }
    return 'dhuhr';
  })();

  // Live current prayer log status
  const loggedPrayerStatus: PrayerStatus = (() => {
    try {
      const logsToUse = prayerLogs || safeGetJSON<Record<string, Record<string, PrayerLog>>>('mc_prayer_logs', {});
      const todayLog = logsToUse[todayStr] || {};
      const currentLog = todayLog[canonicalPrayerKey] || todayLog[activePrayerKey] || todayLog[activePrayerKey.toLowerCase()];
      return currentLog?.status || 'not_yet';
    } catch {
      return 'not_yet';
    }
  })();
  const isPrayerLogged =
    loggedPrayerStatus === 'A' || loggedPrayerStatus === 'B' || loggedPrayerStatus === 'done';

  // Live Adhkar due station
  const { adhkarText, adhkarSubLabel, dueAdhkarAction, isAdhkarAllDone } = (() => {
    try {
      const allDhikr = dhikrLogs || safeGetJSON<Record<string, Record<string, number>>>('mc_dhikr_logs', {});
      const todayDhikr = allDhikr[todayStr] || {};
      const due = getNextDueAdhkarAction(todayDhikr, new Date(), prayerTimes);
      const progress = getSevenStationsProgress(todayDhikr, lowerPrayerKey);
      return {
        adhkarText: due ? due.label : 'أتممت أذكار الوقت',
        adhkarSubLabel: `${toArabicNumbers(progress.completedStationsCount)} من ٧ محطات`,
        dueAdhkarAction: due,
        isAdhkarAllDone: !due && progress.completedStationsCount === 7,
      };
    } catch {
      const isMorning = new Date().getHours() >= 4 && new Date().getHours() < 12;
      return {
        adhkarText: isMorning ? 'أذكار الصباح' : 'أذكار المساء',
        adhkarSubLabel: 'فتح الورد',
        dueAdhkarAction: null,
        isAdhkarAllDone: false,
      };
    }
  })();

  // Live Quran progress (active Khatma + today's pages)
  const { quranSubLabel, todayQuranPages } = (() => {
    try {
      const resolvedKhatmat =
        khatmat ||
        safeGetJSON<QuranKhatma[]>('mc_khatmat', []) ||
        safeGetJSON<QuranKhatma[]>('mc_quran_khatmat', []);
      const resolvedSessions = quranSessions || safeGetJSON<QuranSession[]>('mc_quran_sessions', []);
      const activeKhatma = resolvedKhatmat.find((k) => k.status === 'active');

      const todayPages = resolvedSessions.reduce((sum, sess) => {
        if (!sess || sess.date !== todayStr) return sum;
        const val =
          (sess as { pagesRead?: number }).pagesRead ??
          (sess.unitType === 'juz' ? sess.unitValue * 20 : sess.unitValue);
        return sum + (Number.isFinite(val) ? val : 0);
      }, 0);

      if (activeKhatma) {
        const start = new Date(activeKhatma.startDate);
        const now = new Date();
        start.setHours(0, 0, 0, 0);
        now.setHours(0, 0, 0, 0);
        const diffDays = Math.max(0, Math.floor((now.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)));
        const plan = AdaptiveKhatmaCalculator.calculatePlan({
          totalPages: activeKhatma.totalPages,
          startPage: 1,
          currentPage: activeKhatma.currentPage,
          targetDays: activeKhatma.durationDays,
          daysPassed: diffDays,
        });
        const target = Math.max(1, plan.recommendedPagesPerDay);
        return {
          todayQuranPages: todayPages,
          quranSubLabel: `ص ${toArabicNumbers(activeKhatma.currentPage)}/${toArabicNumbers(activeKhatma.totalPages)} · اليوم ${toArabicNumbers(todayPages)}/${toArabicNumbers(target)}`,
        };
      }

      return {
        todayQuranPages: todayPages,
        quranSubLabel: `اليوم: ${toArabicNumbers(todayPages)} ص`,
      };
    } catch {
      return {
        todayQuranPages: 0,
        quranSubLabel: '+١ صفحة',
      };
    }
  })();

  // -----------------------------------------------------------------
  // LONG-PRESS COACHMARK BUBBLE STATE & STORAGE
  // -----------------------------------------------------------------
  const COACHMARK_KEY = 'mc_fab_longpress_coachmark';
  const THREE_AND_HALF_DAYS_MS = 3.5 * 24 * 60 * 60 * 1000;

  const [showCoachmarkTooltip, setShowCoachmarkTooltip] = useState(false);

  const getCoachmarkData = () => {
    return safeGetJSON<{ dismissed?: boolean; firstShownAt?: number | null; tappedFirstTime?: boolean }>(
      COACHMARK_KEY,
      { dismissed: false, firstShownAt: null, tappedFirstTime: false }
    );
  };

  const saveCoachmarkData = (data: { dismissed?: boolean; firstShownAt?: number | null; tappedFirstTime?: boolean }) => {
    try {
      const current = getCoachmarkData();
      const updated = { ...current, ...data };
      safeSetJSON(COACHMARK_KEY, updated);
      return updated;
    } catch {
      return data;
    }
  };

  const dismissCoachmarkPermanently = () => {
    saveCoachmarkData({ dismissed: true });
    setShowCoachmarkTooltip(false);
  };

  // Expiration check on mount
  useEffect(() => {
    const data = getCoachmarkData();
    if (data.firstShownAt && !data.dismissed) {
      if (Date.now() - data.firstShownAt > THREE_AND_HALF_DAYS_MS) {
        dismissCoachmarkPermanently();
      }
    }
  }, []);

  // Global window tap/click listener to close coachmark when visible
  useEffect(() => {
    if (!showCoachmarkTooltip) return;

    const handleGlobalClick = () => {
      dismissCoachmarkPermanently();
    };

    const timer = setTimeout(() => {
      window.addEventListener('click', handleGlobalClick, { capture: true });
      window.addEventListener('touchstart', handleGlobalClick, { capture: true });
    }, 150);

    return () => {
      clearTimeout(timer);
      window.removeEventListener('click', handleGlobalClick, { capture: true });
      window.removeEventListener('touchstart', handleGlobalClick, { capture: true });
    };
  }, [showCoachmarkTooltip]);

  // Haptic feedback helper
  const triggerHaptic = () => {
    if (typeof window !== 'undefined' && 'vibrate' in navigator) {
      try {
        navigator.vibrate(35);
      } catch {
        // ignore
      }
    }
  };

  // Long press handlers
  const handleTouchStart = () => {
    setIsHolding(true);
    holdTimerRef.current = setTimeout(() => {
      triggerHaptic();
      setIsHolding(false);
      setIsFabOpen(false);
      handleOpenSpiritualSearch();
    }, 400);
  };

  const handleTouchEnd = () => {
    if (holdTimerRef.current) {
      clearTimeout(holdTimerRef.current);
      holdTimerRef.current = null;
    }
    setIsHolding(false);
  };

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    triggerHaptic();
    setIsFabOpen(!isFabOpen);

    const data = getCoachmarkData();
    if (!data.dismissed) {
      if (data.firstShownAt && Date.now() - data.firstShownAt > THREE_AND_HALF_DAYS_MS) {
        dismissCoachmarkPermanently();
        return;
      }

      if (!data.tappedFirstTime) {
        saveCoachmarkData({ tappedFirstTime: true });
      }

      setTimeout(() => {
        const currentData = getCoachmarkData();
        if (!currentData.dismissed) {
          const now = Date.now();
          const firstShownAt = currentData.firstShownAt || now;
          saveCoachmarkData({ firstShownAt, tappedFirstTime: true });
          setShowCoachmarkTooltip(true);
        }
      }, 1500);
    }
  };

  // Close sheet on backdrop or back press
  useEffect(() => {
    const handleBack = () => {
      if (isLongPressSheetOpen) {
        setIsLongPressSheetOpen(false);
      }
    };
    window.addEventListener('salah_android_back', handleBack);
    return () => window.removeEventListener('salah_android_back', handleBack);
  }, [isLongPressSheetOpen]);

  const handleQuickLogPrayer = (status?: 'A' | 'B') => {
    triggerHaptic();
    if (status) {
      window.dispatchEvent(
        new CustomEvent('salah_quick_log_prayer', {
          detail: { prayerKey: canonicalPrayerKey, status },
        })
      );
      const label =
        status === 'A'
          ? gender === 'female'
            ? 'في وقتها'
            : 'في الجامع'
          : gender === 'female'
          ? 'متأخرة'
          : 'لوحدي';
      setToastMessage(`تقبل الله! تم تسجيل صلاة ${activePrayerArabic} (${label})`);
      return;
    }

    setIsFabOpen(false);
    setIsLongPressSheetOpen(false);
    window.dispatchEvent(
      new CustomEvent('salah_quick_log_prayer', { detail: { prayerKey: canonicalPrayerKey } })
    );
  };

  const handleQuickLogAdhkar = () => {
    triggerHaptic();
    setIsFabOpen(false);
    setIsLongPressSheetOpen(false);
    if (onOpenAdhkarAction) {
      if (dueAdhkarAction) {
        onOpenAdhkarAction(dueAdhkarAction.id, dueAdhkarAction.prayerKey);
      } else {
        onOpenAdhkarAction('after_prayer', lowerPrayerKey);
      }
    } else {
      setActiveTab('adhkar');
    }
    setToastMessage(`بارك الله فيك! تم فتح ${adhkarText}`);
  };

  const handleQuickLogQuran = () => {
    triggerHaptic();
    window.dispatchEvent(new CustomEvent('salah_quick_log_quran'));
    setToastMessage(`تم تسجيل +١ صفحة للقرآن (إجمالي اليوم: ${toArabicNumbers(todayQuranPages + 1)} ص)`);
  };

  const handleQuickTasbeeh = () => {
    triggerHaptic();
    const nextCount = todayTasbeehCount + 10;
    setTodayTasbeehCount(nextCount);
    safeSetItem(TASBEEH_DATE_STORAGE_KEY, todayStr);
    safeSetItem(TASBEEH_STORAGE_KEY, nextCount.toString());
    setToastMessage(`سبحان الله وبحمده (+١٠) | المجموع اليوم: ${toArabicNumbers(nextCount)}`);
  };

  const handleUndoTasbeeh = () => {
    if (todayTasbeehCount <= 0) return;
    triggerHaptic();
    const nextCount = Math.max(0, todayTasbeehCount - 10);
    setTodayTasbeehCount(nextCount);
    safeSetItem(TASBEEH_DATE_STORAGE_KEY, todayStr);
    safeSetItem(TASBEEH_STORAGE_KEY, nextCount.toString());
    setToastMessage(`تم التراجع (-١٠) | المجموع اليوم: ${toArabicNumbers(nextCount)}`);
  };

  const handleOpenSpiritualSearch = () => {
    triggerHaptic();
    setIsFabOpen(false);
    setIsLongPressSheetOpen(false);
    dismissCoachmarkPermanently();
    window.dispatchEvent(new CustomEvent('salah_open_spiritual_search'));
  };

  // Main menu items for radial speed dial (9-grid hub)
  const navItems: { id: TabId; label: string; icon: React.ElementType; color: string; badge?: string }[] = [
    { id: 'home', label: 'الرئيسية', icon: Home, color: 'emerald' },
    { id: 'quran', label: 'القرآن الكريم', icon: BookOpen, color: 'emerald', badge: 'الورد' },
    { id: 'adhkar', label: 'الأذكار والورد', icon: Sparkles, color: 'info' },
    { id: 'calendar', label: 'التقويم الهجري', icon: Calendar, color: 'gold' },
    { id: 'salah', label: 'المواقيت', icon: MosqueIcon, color: 'amber' },
    { id: 'fasting', label: 'الصيام والنوافل', icon: Moon, color: 'cyan' },
    { id: 'khushu', label: 'السنن والتهجد', icon: Flame, color: 'gold' },
    { id: 'alarms', label: 'المنبهات', icon: Bell, color: 'amber' },
    { id: 'settings', label: 'الإعدادات', icon: Settings, color: 'zinc' },
  ];

  return (
    <div className="relative flex flex-col items-center z-40">
      {/* Backdrop overlay when Radial or LongPress Sheet is active */}
      <AnimatePresence>
        {(isFabOpen || isLongPressSheetOpen) && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => {
              setIsFabOpen(false);
              setIsLongPressSheetOpen(false);
            }}
            onTouchMove={(e) => {
              e.preventDefault();
            }}
            onWheel={(e) => {
              e.preventDefault();
            }}
            className="fixed inset-0 bg-black/70 backdrop-blur-xs z-40 touch-none overscroll-none"
          />
        )}
      </AnimatePresence>

      {/* 1. RADIAL SPEED DIAL FAN & TOP QUICK ACTION PILLS */}
      <AnimatePresence>
        <FabRadialMenu
          isOpen={isFabOpen}
          activePrayerArabic={activePrayerArabic}
          isPrayerLogged={isPrayerLogged}
          loggedPrayerStatus={loggedPrayerStatus}
          gender={gender}
          adhkarText={adhkarText}
          adhkarSubLabel={adhkarSubLabel}
          isAdhkarAllDone={isAdhkarAllDone}
          quranSubLabel={quranSubLabel}
          todayTasbeehCount={todayTasbeehCount}
          activeTab={activeTab}
          navItems={navItems}
          onOpenSpiritualSearch={handleOpenSpiritualSearch}
          onQuickLogPrayer={handleQuickLogPrayer}
          onQuickLogAdhkar={handleQuickLogAdhkar}
          onQuickLogQuran={handleQuickLogQuran}
          onQuickTasbeeh={handleQuickTasbeeh}
          onUndoTasbeeh={handleUndoTasbeeh}
          onSelectTab={(tabId) => {
            triggerHaptic();
            setIsFabOpen(false);
            setActiveTab(tabId);
          }}
        />
      </AnimatePresence>

      {/* 2. LONG PRESS SMART QUICK COMPLETION FLOATING SHEET */}
      <AnimatePresence>
        <FabQuickActionSheet
          isOpen={isLongPressSheetOpen}
          onClose={() => setIsLongPressSheetOpen(false)}
          activePrayerArabic={activePrayerArabic}
          isPrayerLogged={isPrayerLogged}
          loggedPrayerStatus={loggedPrayerStatus}
          gender={gender}
          adhkarText={adhkarText}
          adhkarSubLabel={adhkarSubLabel}
          isAdhkarAllDone={isAdhkarAllDone}
          quranSubLabel={quranSubLabel}
          todayTasbeehCount={todayTasbeehCount}
          onQuickLogPrayer={handleQuickLogPrayer}
          onQuickLogAdhkar={handleQuickLogAdhkar}
          onQuickLogQuran={handleQuickLogQuran}
          onQuickTasbeeh={handleQuickTasbeeh}
          onUndoTasbeeh={handleUndoTasbeeh}
        />
      </AnimatePresence>

      {/* 3. MAIN ELEVATED FAB BUTTON */}
      <div className="relative group">
        {/* Long-Press Discovery Speech Bubble Coachmark */}
        <AnimatePresence>
          {showCoachmarkTooltip && !isFabOpen && !isLongPressSheetOpen && (
            <motion.div
              initial={{ opacity: 0, y: 12, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.95 }}
              transition={{ type: 'spring', damping: 22, stiffness: 320 }}
              onClick={(e) => {
                e.stopPropagation();
                handleOpenSpiritualSearch();
              }}
              className="absolute -top-24 start-1/2 -translate-x-1/2 z-50 cursor-pointer pointer-events-auto"
            >
              <div className="relative bg-surface-card text-gold-text border border-gold/40 shadow-2xl rounded-[var(--radius-card)] p-2.5 px-3 flex items-center gap-2.5 whitespace-nowrap min-w-[210px] backdrop-blur-md">
                <div className="w-8 h-8 rounded-[var(--radius-row)] bg-gold/15 text-gold-text flex items-center justify-center shrink-0 border border-gold/30">
                  <Search className="w-4 h-4" aria-hidden="true" />
                </div>
                <div className="flex-1 text-start">
                  <div className="text-[11px] font-black text-gold-text leading-tight">
                    اضغط مطوّلاً للبحث الروحي
                  </div>
                  <div className="text-[9px] text-text-secondary font-bold mt-0.5">
                    قرآن، أذكار، ومواقيت الصلاة
                  </div>
                </div>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    dismissCoachmarkPermanently();
                  }}
                  className="min-w-8 min-h-8 rounded-[var(--radius-row)] text-text-muted hover:text-text-primary hover:bg-surface-raised transition-colors cursor-pointer shrink-0 flex items-center justify-center"
                  title="إغلاق التلميح"
                  aria-label="إغلاق تلميح البحث الروحي"
                >
                  <X className="w-3.5 h-3.5" aria-hidden="true" />
                </button>

                {/* Downward Speech Bubble Tail */}
                <div className="absolute -bottom-1.5 start-1/2 -translate-x-1/2 w-3 h-3 bg-surface-card rotate-45 border-r border-b border-gold/40" />
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Subtle hold ring when holding */}
        {isHolding && (
          <motion.div
            initial={{ scale: 1, opacity: 0.8 }}
            animate={{ scale: 1.4, opacity: 0 }}
            transition={{ duration: 0.4, repeat: Infinity }}
            className="absolute inset-0 rounded-full bg-gold/40 blur-xs"
          />
        )}

        <button
          type="button"
          onClick={handleClick}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          onMouseDown={handleTouchStart}
          onMouseUp={handleTouchEnd}
          onMouseLeave={handleTouchEnd}
          aria-expanded={isFabOpen}
          aria-haspopup="menu"
          aria-label={isFabOpen ? 'إغلاق القائمة السريعة للعبادات' : 'فتح القائمة السريعة للعبادات والإنجاز الفوري'}
          className={`-top-5 relative w-14 h-14 rounded-full flex items-center justify-center text-white shadow-2xl transition-all duration-300 active:scale-90 cursor-pointer border-4 border-surface-page z-50 ${
            isFabOpen
              ? 'bg-danger rotate-90'
              : 'bg-accent ring-4 ring-accent/25 hover:opacity-95'
          }`}
        >
          {isFabOpen ? (
            <X className="w-6 h-6 stroke-[2.5]" aria-hidden="true" />
          ) : (
            <div className="relative flex items-center justify-center">
              <ChevronUp className="w-6 h-6" aria-hidden="true" />
              <Zap className="w-3 h-3 text-gold absolute -top-1 -end-1 fill-current" aria-hidden="true" />
            </div>
          )}
        </button>
      </div>
    </div>
  );
};

export default SmartFabSystem;
