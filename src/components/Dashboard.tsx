/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { X } from 'lucide-react';
import { AppModalVariant } from './shared/AppModal';
import { getDashboardSectionsConfig, DashboardSectionId } from './dashboard/dashboardSections';
import { 
  AppSettings, 
  PrayerLog, 
  PrayerName, 
  PendingQadaPrayer, 
  CustomDua, 
  QuranSession, 
  QuranKhatma, 
  RamadanQadaTracker, 
  VoluntaryPrayerLog, 
  DashboardTab 
} from '../types';
import { safeGetItem } from '../utils/storage';
import { 
  getArabicPrayerName,
  isPrayerInFuture
} from '../utils/prayerCalc';
import { toArabicNumbers } from '../utils/hijri';
import { DashboardDailyShortcuts } from './dashboard/DashboardDailyShortcuts';
import { MainPrayerCardContainer } from './dashboard/MainPrayerCardContainer';
import { DashboardBanners } from './dashboard/DashboardBanners';
import { NafilahPrayersCard } from './dashboard/NafilahPrayersCard';
import { DashboardModalsContainer } from './dashboard/DashboardModalsContainer';
import { useDashboardPrayerActions } from '../hooks/useDashboardPrayerActions';
import { useLocationSync } from '../hooks/useLocationSync';
import { useDashboardActiveNudge } from '../hooks/useDashboardActiveNudge';
import { useDashboardSpiritualNotifications } from '../hooks/useDashboardSpiritualNotifications';
import { useDashboardClockFace } from '../hooks/useDashboardClockFace';
import { useDashboardEvents } from '../hooks/useDashboardEvents';
import { exportDashboardBackup } from '../utils/dashboardBackup';
import { BackdropType } from './MosqueBackdrop';
import { OccasionTriggerBar } from './occasions/OccasionTriggerBar';
import { SmartOccasionModal } from './occasions/SmartOccasionModal';
import { useSmartOccasions } from './occasions/useSmartOccasions';
import FeatureDiscoveryWidget from './FeatureDiscoveryWidget';
import { PinnedFavoriteWidget } from './PinnedFavoriteWidget';
import WeeklyProgressCard from './WeeklyProgressCard';
import { subtractDays, formatDateKey } from '../utils/prayerDayBoundary';
import { useKhushuMode } from '../hooks/useKhushuMode';
import { useKhushuAutoScheduler } from '../domain/khushu/useKhushuAutoScheduler';
import { DashboardKhushuModals } from './khushu/DashboardKhushuModals';
import { useDashboardTimeAndPrayers } from './dashboard/useDashboardTimeAndPrayers';
import { useDashboardBlockSharedProps } from './dashboard/useDashboardBlockSharedProps';
import { addQuranPages } from '../domain/worshipLogging/addQuranPages';
import { deleteQuranSession } from '../domain/worshipLogging/deleteQuranSession';
import { UpdatePageModal } from './quran/QuranModals';
import { safeUUID } from '../utils/uuid';
import { BACKDROP_IMAGES } from './dashboard/dashboardBackdropImages';
export { BACKDROP_IMAGES };

interface DashboardProps {
  settings: AppSettings;
  setSettings: React.Dispatch<React.SetStateAction<AppSettings>>;
  prayerLogs: Record<string, Record<string, PrayerLog>>;
  setPrayerLogs: React.Dispatch<React.SetStateAction<Record<string, Record<string, PrayerLog>>>>;
  pendingQadaPrayers: PendingQadaPrayer[];
  setPendingQadaPrayers: React.Dispatch<React.SetStateAction<PendingQadaPrayer[]>>;
  fastingLogs: Record<string, { date: string; fasted: boolean; fastType: string }>;
  setFastingLogs: React.Dispatch<React.SetStateAction<Record<string, { date: string; fasted: boolean; fastType: string }>>>;
  ramadanQada?: RamadanQadaTracker;
  setRamadanQada?: React.Dispatch<React.SetStateAction<RamadanQadaTracker>>;
  setActiveTab?: React.Dispatch<React.SetStateAction<DashboardTab>>;
  onOpenCalendarDay?: (dateKey: string) => void;
  onNavigateToAdhkarForPrayer?: (prayerName: string) => void;
  onNavigateToAdhkarCategory?: (categoryId: string, prayerKey?: import('../utils/adhkarCalc').PrayerKey) => void;
  customDuas: CustomDua[];
  setCustomDuas: React.Dispatch<React.SetStateAction<CustomDua[]>>;
  quranSessions?: QuranSession[];
  setQuranSessions?: React.Dispatch<React.SetStateAction<QuranSession[]>>;
  khatmat?: QuranKhatma[];
  setKhatmat?: React.Dispatch<React.SetStateAction<QuranKhatma[]>>;
  dhikrLogs?: Record<string, Record<string, number>>;
  voluntaryPrayerLogs?: VoluntaryPrayerLog[];
  setVoluntaryPrayerLogs?: React.Dispatch<React.SetStateAction<VoluntaryPrayerLog[]>>;
  onInstallApp?: () => void;
  isPwaInstalled?: boolean;
}

export default function Dashboard({
  settings,
  setSettings,
  prayerLogs,
  setPrayerLogs,
  pendingQadaPrayers,
  setPendingQadaPrayers,
  fastingLogs,
  setFastingLogs,
  ramadanQada,
  setRamadanQada,
  setActiveTab,
  onOpenCalendarDay,
  onNavigateToAdhkarForPrayer,
  onNavigateToAdhkarCategory,
  customDuas,
  setCustomDuas,
  quranSessions = [],
  setQuranSessions,
  khatmat = [],
  setKhatmat,
  dhikrLogs = {},
  voluntaryPrayerLogs = [],
  setVoluntaryPrayerLogs,
  onInstallApp,
  isPwaInstalled = false
}: DashboardProps) {
  const [selectedPrayerToLog, setSelectedPrayerToLog] = useState<PrayerName | null>(null);
  const [showDuhaQuickLog, setShowDuhaQuickLog] = useState<boolean>(false);
  const [showNightPrayersQuickLog, setShowNightPrayersQuickLog] = useState<boolean>(false);
  const [showNafilahModal, setShowNafilahModal] = useState<boolean>(false);
  const [showOccasionModal, setShowOccasionModal] = useState<boolean>(false);
  const [dashboardSections, setDashboardSections] = useState<Record<DashboardSectionId, boolean>>(() => getDashboardSectionsConfig());
  const [appModal, setAppModal] = useState<{ message: string; variant: AppModalVariant } | null>(null);
  const [futurePrayerWarning, setFuturePrayerWarning] = useState<PrayerName | null>(null);
  const [showPushControlCenter, setShowPushControlCenter] = useState<boolean>(false);
  const [dismissedBackupBanner, setDismissedBackupBanner] = useState(false);
  const [lastQuranAdd, setLastQuranAdd] = useState<{ sessionId: string; pages: number } | null>(null);
  const [isDashboardQuranPageModalOpen, setIsDashboardQuranPageModalOpen] = useState(false);
  const [dashboardQuranPageInput, setDashboardQuranPageInput] = useState(0);
  const undoTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  React.useEffect(() => {
    return () => {
      if (undoTimerRef.current) clearTimeout(undoTimerRef.current);
    };
  }, []);

  const {
    now,
    todayStr,
    hijri,
    gregorianClean,
    times,
    current,
    next,
    timeRemainingStr,
    progressPercent,
    currentBackdropKey,
    activeCardGradient,
  } = useDashboardTimeAndPrayers({ settings });

  const [dismissedTravelBanner, setDismissedTravelBanner] = useState(() => {
    return safeGetItem('salah_dismissed_travel_banner') === todayStr;
  });
  const [isLocating, setIsLocating] = useState<boolean>(false);
  const [locationToast, setLocationToast] = useState<{ msg: string; type: 'success' | 'error' } | null>(null);
  const [isKhushuSheetOpen, setIsKhushuSheetOpen] = useState<boolean>(false);

  const {
    isActive: isKhushuActive,
    currentMode: khushuMode,
    currentDuration: khushuDuration,
    remainingSeconds: khushuRemainingSeconds,
    formatRemainingTime: formatKhushuRemainingTime,
    hasPermission: hasKhushuPermission,
    pendingManualRestore,
    isLoading: isKhushuLoading,
    settings: khushuSettings,
    updateSettings: updateKhushuSettings,
    shieldVisible: isKhushuShieldVisible,
    postPrayerModalOpen: isKhushuPostPrayerOpen,
    dismissShield: dismissKhushuShield,
    closePostPrayerModal: closeKhushuPostPrayerModal,
    activate: activateKhushu,
    deactivate: deactivateKhushu,
    requestPermission: requestKhushuPermission,
  } = useKhushuMode();

  const [needsBackup, setNeedsBackup] = useState<boolean>(() => {
    const lastBackup = safeGetItem('salah_last_backup_time');
    if (!lastBackup) return true;
    const days = (Date.now() - parseInt(lastBackup, 10)) / (1000 * 60 * 60 * 24);
    return days >= 14;
  });

  const handleExportBackup = React.useCallback(() => {
    exportDashboardBackup({
      settings,
      prayerLogs,
      pendingQadaPrayers,
      voluntaryPrayerLogs,
      fastingLogs,
      ramadanQada,
      customDuas,
      quranSessions,
      khatmat,
      dhikrLogs,
      todayStr,
      setDismissedBackupBanner,
    });
    setNeedsBackup(false);
  }, [
    settings,
    prayerLogs,
    pendingQadaPrayers,
    voluntaryPrayerLogs,
    fastingLogs,
    ramadanQada,
    customDuas,
    quranSessions,
    khatmat,
    dhikrLogs,
    todayStr,
  ]);

  // محرك أتمتة الخشوع التلقائي مع وقت الإقامة
  const { iqamaInfo } = useKhushuAutoScheduler({
    settings: khushuSettings,
    times,
    isActive: isKhushuActive,
    activate: activateKhushu,
  });

  // Location GPS sync hook
  const { handleGPSLocationSync } = useLocationSync({
    setSettings,
    setIsLocating,
    setLocationToast,
  });

  // Global window and custom event listeners hook
  useDashboardEvents({
    now,
    times,
    setDashboardSections,
    setShowDuhaQuickLog,
    setFuturePrayerWarning,
    setSelectedPrayerToLog,
    handleGPSLocationSync,
  });

  // Spiritual notifications hook & header broadcast
  const {
    spiritualNotifications,
    showNotificationsModal,
    setShowNotificationsModal,
  } = useDashboardSpiritualNotifications({
    now,
    hijri,
    pendingQadaPrayers,
    setPendingQadaPrayers,
    ramadanQada,
    setRamadanQada,
    setFastingLogs,
    toArabicNumbers,
    setActiveTab,
    needsBackup,
    onExportBackup: handleExportBackup,
  });

  // Status logs for today
  const todayLogs = prayerLogs[todayStr] || {};

  const isDarkTheme = settings.theme === 'dark' || 
    ((!settings.theme || settings.theme === 'system') && 
     (typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches));

  const arabicDays = ['الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
  const dayNameArabic = arabicDays[now.getDay()];

  // Active App Style (Automatically unifies Theme & Glass style)
  const currentStyle = isDarkTheme ? 'glass-dark' : 'faith-bright';

  // Analog Clock & Clock Face Hook
  const {
    clockFace,
    setClockFace,
    showAnalogClock,
    setShowAnalogClock,
    renderCardAnalogClock,
  } = useDashboardClockFace({
    settings,
    setSettings,
    now,
    currentStyle,
    dayNameArabic,
    toArabicNumbers,
  });

  // Active actionable nudge hook
  const yesterdayDate = subtractDays(now, 1);
  const yesterdayStr = formatDateKey(yesterdayDate);
  const yesterdayLogs = prayerLogs[yesterdayStr] || {};
  const fiveDailyPrayers: PrayerName[] = ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];
  const missingYesterdayPrayers = fiveDailyPrayers.filter(p => {
    const status = yesterdayLogs[p]?.status;
    return !status || status === 'not_yet' || status === 'future';
  });

  const { activeNudge, handleExecuteNudgeAction } = useDashboardActiveNudge({
    prayerLogs,
    pendingQadaPrayers,
    fastingLogs,
    quranSessions,
    dhikrLogs,
    userName: settings.userName,
    gender: settings.gender,
    setSettings,
    setAppModal,
    onOpenYesterday: () => {
      if (onOpenCalendarDay) {
        onOpenCalendarDay(yesterdayStr);
      } else if (setActiveTab) {
        setActiveTab('calendar');
      }
    },
    onOpenAlarms: () => {
      if (setActiveTab) {
        setActiveTab('alarms');
      }
    },
  });

  // Action handlers for prayer logging, sunnah, nafilah, and fasting
  const {
    handleUpdateNafilah,
    handleLogPrayer,
    handleUpdateSunnah,
    toggleFasting,
    todayFast,
  } = useDashboardPrayerActions({
    todayStr,
    now,
    hijri,
    settings,
    todayLogs,
    prayerLogs,
    setPrayerLogs,
    pendingQadaPrayers,
    setPendingQadaPrayers,
    voluntaryPrayerLogs,
    setVoluntaryPrayerLogs,
    fastingLogs,
    setFastingLogs,
    ramadanQada,
    setRamadanQada,
    selectedPrayerToLog,
    setSelectedPrayerToLog,
    setAppModal,
  });

  const smartOccasions = useSmartOccasions({
    now,
    todayStr,
    hijri,
    times,
    hijriOffset: settings.hijriOffset,
    fastingLogs,
    isTodayFasted: todayFast.fasted,
    voluntaryPrayerLogs,
  });

  const blockSharedProps = useDashboardBlockSharedProps({
    hijri,
    gregorianClean,
    dayNameArabic,
    setActiveTab,
    onOpenHijriAdjust: () => window.dispatchEvent(new CustomEvent('open-hijri-adjust')),
    now,
    showAnalogClock,
    setShowAnalogClock,
    renderCardAnalogClock,
    clockFace,
    setClockFace,
    next,
    times,
    current,
    timeRemainingStr,
    userName: settings.userName,
    khushuStatus: {
      isActive: isKhushuActive,
      remainingTimeText: formatKhushuRemainingTime(),
      isInIqamaWindow: !isKhushuActive && Boolean(iqamaInfo?.isInAdhanIqamaWindow),
      onOpenSheet: () => setIsKhushuSheetOpen(true),
    },
  });

  const handleQuickAddQuranPages = (pagesToAdd: number = 1) => {
    if (!setQuranSessions) return;
    const activeKhatma = khatmat.find((k) => k.status === 'active');
    const sessionId = safeUUID();
    const res = addQuranPages({ quranSessions, khatmat }, todayStr, {
      sessionId,
      pages: pagesToAdd,
      sessionType: 'read',
      khatmaId: activeKhatma?.id,
      syncActiveKhatma: Boolean(activeKhatma),
      todayStr,
    });
    if (!res.ok) return;
    setQuranSessions(res.state.quranSessions);
    if (setKhatmat && res.state.khatmat) {
      setKhatmat(res.state.khatmat);
    }
    setLastQuranAdd({ sessionId, pages: pagesToAdd });
    if (undoTimerRef.current) clearTimeout(undoTimerRef.current);
    undoTimerRef.current = setTimeout(() => {
      setLastQuranAdd(null);
    }, 8000);
  };

  const handleUndoLastQuranAdd = () => {
    if (!lastQuranAdd || !setQuranSessions) return;
    const res = deleteQuranSession({ quranSessions, khatmat }, lastQuranAdd.sessionId);
    if (res.ok) {
      setQuranSessions(res.state.quranSessions);
      if (setKhatmat && res.state.khatmat) {
        setKhatmat(res.state.khatmat);
      }
    }
    if (undoTimerRef.current) clearTimeout(undoTimerRef.current);
    setLastQuranAdd(null);
  };

  const handleDashboardUpdateQuranPage = (e: React.FormEvent) => {
    e.preventDefault();
    const activeKhatma = khatmat.find((k) => k.status === 'active');
    if (!activeKhatma || !setQuranSessions) {
      setIsDashboardQuranPageModalOpen(false);
      return;
    }
    const total = activeKhatma.totalPages > 0 ? activeKhatma.totalPages : 604;
    const val = isNaN(dashboardQuranPageInput) ? activeKhatma.currentPage : dashboardQuranPageInput;
    const clampedPage = Math.min(total, Math.max(0, val));
    const delta = clampedPage - activeKhatma.currentPage;
    if (delta === 0) {
      setIsDashboardQuranPageModalOpen(false);
      return;
    }
    const res = addQuranPages({ quranSessions, khatmat }, todayStr, {
      pages: delta,
      khatmaId: activeKhatma.id,
      isCorrection: true,
      syncActiveKhatma: true,
      todayStr,
    });
    if (res.ok) {
      setQuranSessions(res.state.quranSessions);
      if (setKhatmat && res.state.khatmat) {
        setKhatmat(res.state.khatmat);
      }
    }
    setIsDashboardQuranPageModalOpen(false);
  };

  return (
    <div id="dashboard-root" className="space-y-2.5 sm:space-y-3" dir="rtl">
      {/* 1. High-Fidelity Main Prayer Card with Custom Gradient & Elegant Image Backdrop */}
      <MainPrayerCardContainer
        activeCardGradient={activeCardGradient}
        currentBackdropKey={currentBackdropKey}
        settings={settings}
        blockSharedProps={blockSharedProps}
        current={current}
        times={times}
        todayLogs={todayLogs}
        now={now}
        getArabicPrayerName={getArabicPrayerName}
        toArabicNumbers={toArabicNumbers}
        isPrayerInFuture={isPrayerInFuture}
        setShowDuhaQuickLog={setShowDuhaQuickLog}
        setFuturePrayerWarning={setFuturePrayerWarning}
        setSelectedPrayerToLog={setSelectedPrayerToLog}
      />

      {/* Unified Smart Occasion Trigger Bar (Eid, Arafah, Ramadan/Taraweeh, Friday, Dhul Hijjah, Fasting) */}
      {smartOccasions.primaryOccasion && (
        <OccasionTriggerBar
          primary={smartOccasions.primaryOccasion}
          secondaryCount={smartOccasions.occasions.length - 1}
          secondaryLabel={smartOccasions.secondaryOccasion?.shortLabel}
          onOpen={() => setShowOccasionModal(true)}
        />
      )}

      {/* Dashboard Banners & Notifications (Seasonal, Sacred Hours, GPS alerts) */}
      <DashboardBanners
        now={now}
        todayStr={todayStr}
        prayerLogs={prayerLogs}
        getArabicPrayerName={getArabicPrayerName}
        setActiveTab={setActiveTab}
        locationToast={locationToast}
        setLocationToast={setLocationToast}
        dhikrLogs={dhikrLogs}
        khatmat={khatmat}
        dismissedTravelBanner={dismissedTravelBanner}
        setDismissedTravelBanner={setDismissedTravelBanner}
        needsBackup={needsBackup}
        dismissedBackupBanner={dismissedBackupBanner}
        setDismissedBackupBanner={setDismissedBackupBanner}
        handleExportBackup={handleExportBackup}
        hijri={hijri}
        times={times}
        currentStyle={currentStyle}
        dashboardSections={dashboardSections}
        settings={settings}
        onOpenHijriAdjust={() => window.dispatchEvent(new CustomEvent('open-hijri-adjust'))}
        hideStandaloneActionBanners={true}
      />

      {/* Weekly Habit Progress Card (Consolidated with Yesterday Prayers, Nafilah Modal, 1-Tap Fasting, Khatma) */}
      <WeeklyProgressCard
        prayerLogs={prayerLogs}
        fastingLogs={fastingLogs}
        dhikrLogs={dhikrLogs}
        quranSessions={quranSessions}
        voluntaryPrayerLogs={voluntaryPrayerLogs}
        hijriOffset={settings?.hijriOffset}
        appStyle={currentStyle}
        settings={settings}
        prayerTimes={times}
        referenceDate={now}
        onNavigateTab={(tab) => setActiveTab && setActiveTab(tab as DashboardTab)}
        onOpenDayDetails={onOpenCalendarDay}
        missingYesterdayCount={missingYesterdayPrayers.length}
        pendingQadaCount={pendingQadaPrayers.length}
        onLogYesterdayPrayers={() => {
          if (onOpenCalendarDay) {
            onOpenCalendarDay(yesterdayStr);
          } else if (setActiveTab) {
            setActiveTab('calendar');
          }
        }}
        onLogCurrentPrayer={(prayerName) => setSelectedPrayerToLog(prayerName)}
        onOpenNafilahModal={() => setShowNafilahModal(true)}
        isTodayFasted={todayFast.fasted}
        onToggleTodayFasting={toggleFasting}
        khatmat={khatmat}
        onQuickAddQuranPage={setQuranSessions ? () => handleQuickAddQuranPages(1) : undefined}
        onQuickAddQuranPages={setQuranSessions ? handleQuickAddQuranPages : undefined}
        onUndoLastQuranAdd={lastQuranAdd ? handleUndoLastQuranAdd : undefined}
        lastQuranAddedPages={lastQuranAdd?.pages ?? null}
        onEditQuranPage={
          setQuranSessions
            ? (page) => {
                setDashboardQuranPageInput(page);
                setIsDashboardQuranPageModalOpen(true);
              }
            : undefined
        }
        onOpenAdhkarCategory={onNavigateToAdhkarCategory}
      />

      {/* Feature Discovery Widget (Opt-in, default disabled) */}
      {dashboardSections.featureDiscovery && (
        <FeatureDiscoveryWidget
          onSelectTab={(tab, subTab) => {
            if (setActiveTab) {
              setActiveTab(tab as DashboardTab);
              if (tab === 'settings' && subTab) {
                window.dispatchEvent(new CustomEvent('change-settings-subtab', { detail: { subTab } }));
              }
            }
          }}
          onOpenTour={() => {
            window.dispatchEvent(new CustomEvent('open-feature-tour'));
          }}
        />
      )}

      {/* Pinned Favorite Widget (Opt-in, default disabled) */}
      {dashboardSections.pinnedFavorite && (
        <PinnedFavoriteWidget
          pinnedWidget={settings.pinnedWidget || { enabled: true, type: 'timeline', theme: 'dark-blue', wallpaper: 'slate' }}
          cityName={settings.cityName}
          now={now}
          hijri={hijri}
          times={times}
          current={current}
          next={next}
          timeRemainingStr={timeRemainingStr}
          dayNameArabic={dayNameArabic}
          gregorianClean={gregorianClean}
          toArabicNumbers={toArabicNumbers}
          isKhushuActive={isKhushuActive}
          dailyPrayedCount={(['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'] as const).filter(
            (p) => todayLogs[p]?.status === 'A' || todayLogs[p]?.status === 'B' || todayLogs[p]?.status === 'done'
          ).length}
          onNavigateWidgets={() => setActiveTab && setActiveTab('widgets')}
        />
      )}

      {/* Unified Footer Daily Context Card (Custom Duas + Active Nudge) */}
      <DashboardDailyShortcuts
        toArabicNumbers={toArabicNumbers}
        customDuas={customDuas}
        activeNudge={activeNudge}
        handleExecuteNudgeAction={handleExecuteNudgeAction}
      />

      {/* Quick Nafilah & Night Prayers Modal (Opened from Sunnah Bento Card) */}
      {showNafilahModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="السنن والنوافل اليومية"
          className="fixed inset-0 z-50 bg-black/65 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setShowNafilahModal(false)}
          dir="rtl"
        >
          <div
            className="w-full max-w-md max-h-[85vh] overflow-y-auto relative rounded-[var(--radius-card)] shadow-2xl hemmaty-page-enter-up"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setShowNafilahModal(false)}
              aria-label="إغلاق نافذة السنن الإضافية"
              className="absolute top-3.5 left-3.5 z-10 w-8 h-8 rounded-[var(--radius-row)] bg-surface-raised border border-line text-text-secondary hover:text-text-primary flex items-center justify-center cursor-pointer transition-colors"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
            <NafilahPrayersCard
              currentStyle={currentStyle}
              todayLogs={todayLogs}
              handleUpdateNafilah={handleUpdateNafilah}
              setActiveTab={(tab) => {
                setShowNafilahModal(false);
                if (setActiveTab) setActiveTab(tab);
              }}
              toArabicNumbers={toArabicNumbers}
            />
          </div>
        </div>
      )}

      {/* Unified Smart Occasion Bottom-Sheet / Modal */}
      <SmartOccasionModal
        isOpen={showOccasionModal}
        onClose={() => setShowOccasionModal(false)}
        occasions={smartOccasions.occasions}
        now={now}
        todayStr={todayStr}
        hijri={hijri}
        times={times}
        isTodayFasted={todayFast.fasted}
        onToggleTodayFasting={toggleFasting}
        voluntaryPrayerLogs={voluntaryPrayerLogs}
        onLogNafilah={(key, rakahs) => handleUpdateNafilah(key, rakahs)}
        khatmat={khatmat}
        onQuickAddQuranPage={setQuranSessions ? () => handleQuickAddQuranPages(1) : undefined}
        onNavigateTab={(tab) => setActiveTab && setActiveTab(tab as DashboardTab)}
        fridayChecklist={smartOccasions.fridayState.checklist}
        onToggleFridayCheck={smartOccasions.fridayState.handleToggleCheck}
        fridaySalawatCount={smartOccasions.fridayState.salawatCount}
        fridaySalawatGoal={smartOccasions.fridayState.salawatGoal}
        setFridaySalawatGoal={smartOccasions.fridayState.setSalawatGoal}
        onIncrementFridaySalawat={smartOccasions.fridayState.handleIncrementSalawat}
        onResetFridaySalawat={smartOccasions.fridayState.handleResetSalawat}
        fridaySoundEnabled={smartOccasions.fridayState.soundEnabled}
        onToggleFridaySound={smartOccasions.fridayState.toggleSound}
        fridayCompletedCount={smartOccasions.fridayState.completedCount}
        fridayTotalCount={smartOccasions.fridayState.totalCount}
        fridayIsHourOfAcceptance={smartOccasions.fridayState.isHourOfAcceptanceTime}
        fridayIsAfternoonPhase={smartOccasions.fridayState.isAfternoonPhase}
        fridayMinutesUntilMaghrib={smartOccasions.fridayState.minutesUntilMaghrib}
        eidChecklist={smartOccasions.eidChecklist}
        onToggleEidCheck={smartOccasions.handleToggleEidCheck}
        dhulHijjahChecklist={smartOccasions.dhulHijjahChecklist}
        onToggleDhulHijjahCheck={smartOccasions.handleToggleDhulHijjahCheck}
        takbeerCount={smartOccasions.takbeerCount}
        onIncrementTakbeer={smartOccasions.handleIncrementTakbeer}
        onResetTakbeer={smartOccasions.handleResetTakbeer}
        shawwalFastedCount={smartOccasions.shawwalFastedCount}
      />

      {/* All Dashboard Modals & Quick Log Dialogs */}
      <DashboardModalsContainer
        futurePrayerWarning={futurePrayerWarning}
        setFuturePrayerWarning={setFuturePrayerWarning}
        selectedPrayerToLog={selectedPrayerToLog}
        setSelectedPrayerToLog={setSelectedPrayerToLog}
        todayLogs={todayLogs}
        todayStr={todayStr}
        hijri={hijri}
        settings={settings}
        pendingQadaPrayers={pendingQadaPrayers}
        prayerLogs={prayerLogs}
        setPrayerLogs={setPrayerLogs}
        setPendingQadaPrayers={setPendingQadaPrayers}
        voluntaryPrayerLogs={voluntaryPrayerLogs}
        setVoluntaryPrayerLogs={setVoluntaryPrayerLogs}
        handleUpdateSunnah={handleUpdateSunnah}
        handleUpdateNafilah={handleUpdateNafilah}
        showNightPrayersQuickLog={showNightPrayersQuickLog}
        setShowNightPrayersQuickLog={setShowNightPrayersQuickLog}
        showDuhaQuickLog={showDuhaQuickLog}
        setShowDuhaQuickLog={setShowDuhaQuickLog}
        showNotificationsModal={showNotificationsModal}
        setShowNotificationsModal={setShowNotificationsModal}
        showPushControlCenter={showPushControlCenter}
        setShowPushControlCenter={setShowPushControlCenter}
        spiritualNotifications={spiritualNotifications}
        appModal={appModal}
        setAppModal={setAppModal}
        onNavigateToAdhkarForPrayer={onNavigateToAdhkarForPrayer}
        setActiveTab={setActiveTab}
        now={now}
      />

      {/* Unified Khushu Mode Modals, Distraction Shield & Post-Prayer Flow */}
      <DashboardKhushuModals
        isKhushuSheetOpen={isKhushuSheetOpen}
        setIsKhushuSheetOpen={setIsKhushuSheetOpen}
        isKhushuActive={isKhushuActive}
        khushuMode={khushuMode}
        khushuDuration={khushuDuration}
        khushuRemainingSeconds={khushuRemainingSeconds}
        hasKhushuPermission={hasKhushuPermission}
        pendingManualRestore={pendingManualRestore}
        khushuSettings={khushuSettings}
        updateKhushuSettings={updateKhushuSettings}
        activateKhushu={activateKhushu}
        deactivateKhushu={deactivateKhushu}
        requestKhushuPermission={requestKhushuPermission}
        isKhushuShieldVisible={isKhushuShieldVisible}
        dismissKhushuShield={dismissKhushuShield}
        isKhushuPostPrayerOpen={isKhushuPostPrayerOpen}
        closeKhushuPostPrayerModal={closeKhushuPostPrayerModal}
        onOpenAthkar={() => {
          if (setActiveTab) setActiveTab('adhkar');
        }}
      />

      {/* In-Place Quran Page / Surah / Juz Quick Edit Modal */}
      <UpdatePageModal
        isOpen={isDashboardQuranPageModalOpen}
        onClose={() => setIsDashboardQuranPageModalOpen(false)}
        newPageVal={dashboardQuranPageInput}
        setNewPageVal={setDashboardQuranPageInput}
        onUpdatePage={handleDashboardUpdateQuranPage}
      />
    </div>
  );
}
