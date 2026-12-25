/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { MotionConfig } from 'motion/react';
import { 
  AppSettings, 
  PrayerName,
  TabId,
  SettingsSubTabId
} from './types';

// Eager Essential Components
import Onboarding from './components/Onboarding';
import AthanOverlay from './components/AthanOverlay';

import { safeGetItem, safeGetJSON, safeSetJSON } from './utils/storage';

import { AppHeader } from './components/layout/AppHeader';
import { AppBottomNav } from './components/layout/AppBottomNav';
import { AppTabRouter } from './components/layout/AppTabRouter';
import { AppModalOutlets } from './components/layout/AppModalOutlets';
import { playSpiritualChime } from './utils/spiritualAudio';

// Modular App Subcomponents & Hooks
import { AppBanners } from './components/app/AppBanners';
import { AppFeedbackOverlays } from './components/app/AppFeedbackOverlays';
import { useAppGlobalEvents } from './components/app/useAppGlobalEvents';
import { useAppSync } from './components/app/useAppSync';
import { useAppPermissionsAndAlerts } from './components/app/useAppPermissionsAndAlerts';

// Custom Hooks
import { usePrayerClock } from './hooks/usePrayerClock';
import { useSpiritualState } from './hooks/useSpiritualState';
import { usePwaInstall } from './hooks/usePwaInstall';
import { useAthanPlayer } from './hooks/useAthanPlayer';
import { usePrayerScheduler } from './hooks/usePrayerScheduler';
import { useAndroidBackButton } from './hooks/useAndroidBackButton';
import { useSmartNotificationsSystemSync } from './hooks/useSmartNotificationsSystemSync';

import { formatDateKey, formatDateKeyInTimeZone, resolvePrayerTargetDateKey, shiftDateKey } from './utils/prayerDayBoundary';
import { trackFeatureUsage } from './utils/analyticsStorage';
import { PrayerKey } from './utils/adhkarCalc';
import { logPrayerStatus } from './domain/worshipLogging';
import { syncAndAckWidgetPrayerEvents } from './domain/worshipLogging/reconcileWidgetPrayerEvents';
import { StorageFacade } from './domain/storage/StorageFacade';
import { consumeWidgetPrayerLogs, ackWidgetPrayerLogs, consumeWidgetTasbeehLogs, clearAthanLockScreenFlags } from './services/athanAlarmPlugin';

// Import Hemmaty app logo icon
import companionIcon from './assets/images/hemmaty_logo.png';

// Calculations for standalone widget state synchronization
import { getArabicPrayerName } from './utils/prayerCalc';
import { toArabicNumbers } from './utils/hijri';
import { getMoonPhaseInfo } from './utils/moonPhase';
import { getPrayerProgressPercentage } from './utils/dashboardSky';
import { getUnreadVersionStatus } from './data/changelog';
import { checkForAppUpdates, AppReleaseInfo, compareSemver } from './services/updateChecker';
import { CURRENT_RELEASE } from './data/changelog';
import UpdateNotificationModal from './components/common/UpdateNotificationModal';
import { diagRunnerInstance } from './diagnostics/tests/diagRunner';

export default function App() {
  // Early diagnostics startup check (F6/R5): detects reboot/restarts before scheduler triggers
  useEffect(() => {
    diagRunnerInstance.checkAndResumeOnAppStartup().catch((err) => {
      console.warn('[App] Diagnostics startup check error:', err);
    });
  }, []);

  const [activeTab, setActiveTab] = useState<TabId>('home');
  const [activeSettingsSubTab, setActiveSettingsSubTab] = useState<SettingsSubTabId>('hub');
  const [isTourModalOpen, setIsTourModalOpen] = useState(false);
  const [isVersionModalOpen, setIsVersionModalOpen] = useState(false);
  const [isDiagnosticsModalOpen, setIsDiagnosticsModalOpen] = useState(false);
  const [availableUpdate, setAvailableUpdate] = useState<AppReleaseInfo | null>(null);
  const [showWelcomeModal, setShowWelcomeModal] = useState<boolean>(() => safeGetItem('salah_show_post_onboarding_welcome') === 'true');
  const [notificationsCount, setNotificationsCount] = useState<number>(0);

  // Modular App Permissions, Network & Auxiliary Alerts Hook
  const {
    toastMessage,
    setToastMessage,
    storageWarningAcknowledged,
    setStorageWarningAcknowledged,
    notifPermission,
    setNotifPermission,
    notifBannerDismissed,
    setNotifBannerDismissed,
    exactAlarmPermissionGranted,
    setExactAlarmPermissionGranted,
    exactAlarmBannerDismissed,
    setExactAlarmBannerDismissed,
    isOnline,
    isSyncing,
    handleShareApp
  } = useAppPermissionsAndAlerts();

  // Custom Hooks Extraction
  const {
    settings,
    setSettings,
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
    quranSessions,
    setQuranSessions,
    khatmat,
    setKhatmat,
    dhikrLogs,
    setDhikrLogs,
    customDuas,
    setCustomDuas,
    isLoaded,
    storageWriteError
  } = useSpiritualState();

  // Auto-show "What's New" modal when a new frontend update is detected
  useEffect(() => {
    if (isLoaded) {
      const { isNew } = getUnreadVersionStatus();
      if (isNew) {
        const timer = setTimeout(() => {
          setIsVersionModalOpen(true);
        }, 800);
        return () => clearTimeout(timer);
      }
    }
  }, [isLoaded]);

  // Background check for newer GitHub Release APK (throttled safely to avoid spamming API)
  useEffect(() => {
    if (isLoaded) {
      const timer = setTimeout(() => {
        checkForAppUpdates({ force: false })
          .then((result) => {
            if (
              result.hasUpdate &&
              result.latestRelease &&
              compareSemver(result.latestRelease.version, CURRENT_RELEASE.version) > 0
            ) {
              setAvailableUpdate(result.latestRelease);
            } else {
              setAvailableUpdate(null);
            }
          })
          .catch(() => {
            // Silently suppress network errors for background check
          });
      }, 3500);
      return () => clearTimeout(timer);
    }
  }, [isLoaded]);

  const {
    isInstalled,
    showPwaInstallGuide,
    setShowPwaInstallGuide,
    showManualSteps,
    setShowManualSteps,
    handleInstallApp,
    handleDirectInstallInsideModal
  } = usePwaInstall();

  const {
    globalAudioRef,
    isAthanPlaying,
    showAthanOverlay,
    setShowAthanOverlay,
    athanOverlayPrayer,
    setAthanOverlayPrayer,
    overrideMuezzinId,
    setOverrideMuezzinId,
    currentPhraseIdx,
    audioError,
    audioVolume,
    setAudioVolume,
    currentMuezzin,
    setCurrentMuezzin,
    fajrMuezzin,
    setFajrMuezzin,
    markAthanDismissed,
    triggerAthan,
    stopAthanGlobal,
    togglePlayAthanGlobal,
    handleRetryAudioWithLocal
  } = useAthanPlayer();

  const {
    customAlarms,
    setCustomAlarms,
    alerts,
    setAlerts,
    activeRingingAlarm,
    setActiveRingingAlarm
  } = usePrayerScheduler({
    settings,
    isLoaded,
    triggerAthan,
    globalAudioRef,
    audioVolume,
    setToastMessage
  });

  // Portal of Serenity & Spiritual Breath States
  const [showSpiritualModal, setShowSpiritualModal] = useState<boolean>(false);
  const [isFabOpen, setIsFabOpen] = useState<boolean>(false);
  const [headerRippleActive, setHeaderRippleActive] = useState<boolean>(false);
  const [fiqhWarning, setFiqhWarning] = useState<{ title: string; removedReasons: string[] } | null>(null);
  const [targetAdhkarPrayer, setTargetAdhkarPrayer] = useState<PrayerKey | null>(null);
  const [targetAdhkarCategory, setTargetAdhkarCategory] = useState<{ id: string; seq: number } | null>(null);
  const [targetCalendarDate, setTargetCalendarDate] = useState<{ dateKey: string; seq: number } | null>(null);
  const [isSpiritualSearchOpen, setIsSpiritualSearchOpen] = useState<boolean>(false);
  const [showHijriAdjustModal, setShowHijriAdjustModal] = useState<boolean>(false);
  const [showBatteryModal, setShowBatteryModal] = useState<boolean>(false);

  // Background audio pre-cache, schedule synchronization, theme sync, and fiqh fasting validation
  useAppSync({
    isLoaded,
    settings,
    fastingLogs,
    setFastingLogs,
    setFiqhWarning
  });

  const { now, hijri, gregorianStr, times, current, next, timeRemainingStr, dayNameArabic, remainingMs, targetTimestampMs } = usePrayerClock(settings);
  const activePrayerName = current === 'Sunrise' ? 'Fajr' : (current || 'Dhuhr');

  // Window events, Service Worker messages, URL parameters, and Quick Logs
  useAppGlobalEvents({
    setActiveTab,
    setActiveSettingsSubTab,
    setIsTourModalOpen,
    setIsSpiritualSearchOpen,
    setShowHijriAdjustModal,
    setShowBatteryModal,
    setNotificationsCount,
    prayerLogs,
    setPrayerLogs,
    pendingQadaPrayers,
    setPendingQadaPrayers,
    gender: settings.gender,
    hijriOffset: settings.hijriOffset,
    hijriDateString: hijri.fullString,
    quranSessions,
    setQuranSessions,
    khatmat,
    setKhatmat,
    current,
    next,
    setAthanOverlayPrayer,
    setShowAthanOverlay,
    globalAudioRef,
    togglePlayAthanGlobal
  });

  // Compute widget & notification synchronization parameters
  const moonInfo = getMoonPhaseInfo(hijri.day);
  const moonPhaseText = `${moonInfo.icon} ${moonInfo.name}`;
  const currentTimeFormatted = toArabicNumbers(
    now.toLocaleTimeString('ar-EG', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    })
  );
  const progressPercent = getPrayerProgressPercentage(now, times);

  const effectiveTimeZone =
    settings.timezoneId || Intl.DateTimeFormat().resolvedOptions().timeZone;
  const todayKey = formatDateKeyInTimeZone(now, effectiveTimeZone);
  const yesterdayKey = shiftDateKey(todayKey, -1);
  const ishaTargetKey = resolvePrayerTargetDateKey('Isha', now, times.Fajr || '', effectiveTimeZone);
  const isBeforeFajr = ishaTargetKey === yesterdayKey;

  const todayLogs = prayerLogs[todayKey] || {};
  const prayedTodayMap: Record<string, boolean> = {
    Fajr: todayLogs.Fajr?.status === 'A' || todayLogs.Fajr?.status === 'B' || todayLogs.Fajr?.status === 'done',
    Dhuhr: todayLogs.Dhuhr?.status === 'A' || todayLogs.Dhuhr?.status === 'B' || todayLogs.Dhuhr?.status === 'done',
    Asr: todayLogs.Asr?.status === 'A' || todayLogs.Asr?.status === 'B' || todayLogs.Asr?.status === 'done',
    Maghrib: todayLogs.Maghrib?.status === 'A' || todayLogs.Maghrib?.status === 'B' || todayLogs.Maghrib?.status === 'done',
    Isha: todayLogs.Isha?.status === 'A' || todayLogs.Isha?.status === 'B' || todayLogs.Isha?.status === 'done',
  };
  const yesterdayIshaLog = prayerLogs[yesterdayKey]?.Isha;
  const yesterdayIshaPrayed =
    yesterdayIshaLog?.status === 'A' ||
    yesterdayIshaLog?.status === 'B' ||
    yesterdayIshaLog?.status === 'done';

  // Gate pushing prayedToday to native until the initial widget reconciliation finishes
  const [widgetSyncReady, setWidgetSyncReady] = useState<boolean>(false);
  const widgetSyncInFlightRef = useRef<boolean>(false);
  const prayerLogsRef = useRef(prayerLogs);
  const pendingQadaRef = useRef(pendingQadaPrayers);
  const settingsRefForWidget = useRef(settings);
  const todayKeyRef = useRef(todayKey);

  useEffect(() => {
    prayerLogsRef.current = prayerLogs;
    pendingQadaRef.current = pendingQadaPrayers;
    settingsRefForWidget.current = settings;
    todayKeyRef.current = todayKey;
  }, [prayerLogs, pendingQadaPrayers, settings, todayKey]);

  // Reconcile any prayer check-offs and tasbeeh increments toggled from Android home screen widgets
  useEffect(() => {
    if (!isLoaded) return;
    let cancelled = false;
    const APPLIED_IDS_KEY = 'hemmaty_applied_widget_event_ids';

    const syncFromWidget = async () => {
      if (widgetSyncInFlightRef.current) return;
      widgetSyncInFlightRef.current = true;
      try {
        const [widgetEvents, tasbeehEvents] = await Promise.all([
          consumeWidgetPrayerLogs(),
          consumeWidgetTasbeehLogs(),
        ]);

        if (widgetEvents.length > 0 && !cancelled) {
          const appliedEventIds = safeGetJSON<string[]>(APPLIED_IDS_KEY, []);
          const currentState = {
            prayerLogs: prayerLogsRef.current,
            pendingQadaPrayers: pendingQadaRef.current,
          };
          const { reconciled, saveConfirmed } = await syncAndAckWidgetPrayerEvents(
            currentState,
            widgetEvents,
            {
              todayStr: todayKeyRef.current,
              gender: settingsRefForWidget.current.gender,
              hijriOffset: settingsRefForWidget.current.hijriOffset,
              appliedEventIds,
              savePrayerLogs: (logs) => StorageFacade.savePrayerLogs(logs),
              saveQadaLedger: (ledger) => StorageFacade.saveQadaLedger(ledger),
              saveAppliedEventIds: (ids) => {
                safeSetJSON(APPLIED_IDS_KEY, ids);
              },
              ackWidgetPrayerLogs,
            }
          );

          if (saveConfirmed) {
            if (reconciled.prayerLogsChanged) {
              prayerLogsRef.current = reconciled.nextState.prayerLogs;
              setPrayerLogs(reconciled.nextState.prayerLogs);
            }
            if (reconciled.pendingQadaChanged) {
              pendingQadaRef.current = reconciled.nextState.pendingQadaPrayers;
              setPendingQadaPrayers(reconciled.nextState.pendingQadaPrayers);
            }
          }
        }

        if (tasbeehEvents.length > 0 && !cancelled) {
          setDhikrLogs((prev) => {
            const nextLogs = { ...prev };
            for (const ev of tasbeehEvents) {
              if (!ev.dateKey || !ev.delta) continue;
              const dayObj = { ...(nextLogs[ev.dateKey] || {}) };
              const currentVal = dayObj.widget_tasbeeh || 0;
              dayObj.widget_tasbeeh = Math.max(0, currentVal + ev.delta);
              nextLogs[ev.dateKey] = dayObj;
            }
            return nextLogs;
          });
        }
      } finally {
        widgetSyncInFlightRef.current = false;
        if (!cancelled) {
          setWidgetSyncReady(true);
        }
      }
    };

    syncFromWidget();
    const handleVis = () => {
      if (document.visibilityState === 'visible') syncFromWidget();
    };
    document.addEventListener('visibilitychange', handleVis);
    return () => {
      cancelled = true;
      document.removeEventListener('visibilitychange', handleVis);
    };
  }, [isLoaded, setPrayerLogs, setPendingQadaPrayers, setDhikrLogs]);

  // Silent Background Smart Notifications System Sync (Android Ongoing Notification Shade + Android Homescreen Widget)
  useSmartNotificationsSystemSync({
    cityName: settings.cityName || 'موقعي',
    hijriDateStr: hijri.fullString,
    nextPrayerNameArabic: getArabicPrayerName(next, now),
    nextPrayerTimeFormatted: times[next] || '',
    remainingMsToNextPrayer: remainingMs,
    targetTimestampMs,
    times,
    dayNameArabic,
    nextPrayerKey: next,
    moonPhaseText,
    currentTimeFormatted,
    timeRemainingFormatted: timeRemainingStr,
    progressPercent,
    isJumuah: now.getDay() === 5 && next === 'Dhuhr',
    pinnedWidget: settings.pinnedWidget,
    timeZone: effectiveTimeZone,
    canPushPrayedToday: isLoaded && widgetSyncReady,
    prayedToday: prayedTodayMap,
    prayedDateKey: todayKey,
    ...(isBeforeFajr
      ? {
          prayedYesterdayDateKey: yesterdayKey,
          prayedYesterdayIsha: yesterdayIshaPrayed,
        }
      : {}),
  });

  // Register Android Hardware Back Button Handling (Task 26)
  useAndroidBackButton({
    activeTab,
    setActiveTab,
    setToastMessage: (msg) => setToastMessage(msg),
    overlays: [
      { id: 'isSpiritualSearchOpen', isOpen: isSpiritualSearchOpen, close: () => setIsSpiritualSearchOpen(false) },
      { 
        id: 'athanOverlay', 
        isOpen: showAthanOverlay, 
        close: () => {
          markAthanDismissed();
          setShowAthanOverlay(false);
          stopAthanGlobal();
        } 
      },
      { id: 'activeRingingAlarm', isOpen: Boolean(activeRingingAlarm), close: () => setActiveRingingAlarm(null) },
      { id: 'fiqhWarning', isOpen: Boolean(fiqhWarning), close: () => setFiqhWarning(null) },
      { id: 'isFabOpen', isOpen: isFabOpen, close: () => setIsFabOpen(false) },
      { id: 'isTourModalOpen', isOpen: isTourModalOpen, close: () => setIsTourModalOpen(false) },
      { id: 'isDiagnosticsModalOpen', isOpen: isDiagnosticsModalOpen, close: () => setIsDiagnosticsModalOpen(false) },
      { id: 'availableUpdate', isOpen: Boolean(availableUpdate), close: () => setAvailableUpdate(null) },
      { id: 'isVersionModalOpen', isOpen: isVersionModalOpen, close: () => setIsVersionModalOpen(false) },
      { id: 'showSpiritualModal', isOpen: showSpiritualModal, close: () => setShowSpiritualModal(false) },
      { id: 'showPwaInstallGuide', isOpen: showPwaInstallGuide, close: () => setShowPwaInstallGuide(false) },
      { id: 'showWelcomeModal', isOpen: showWelcomeModal, close: () => setShowWelcomeModal(false) },
      { id: 'showHijriAdjustModal', isOpen: showHijriAdjustModal, close: () => setShowHijriAdjustModal(false) },
      { id: 'showBatteryModal', isOpen: showBatteryModal, close: () => setShowBatteryModal(false) }
    ]
  });

  const handleNavigateToAdhkarForPrayer = (prayerName: string) => {
    const p = (prayerName || '').toLowerCase();
    let key: PrayerKey = 'fajr';
    if (p.includes('dhuhr') || p.includes('zuhr')) key = 'dhuhr';
    else if (p.includes('asr')) key = 'asr';
    else if (p.includes('maghrib')) key = 'maghrib';
    else if (p.includes('isha')) key = 'isha';
    else if (p.includes('fajr')) key = 'fajr';

    setTargetAdhkarPrayer(key);
    setActiveTab('adhkar');
  };

  const handleNavigateToAdhkarCategory = (categoryId: string, prayerKey?: PrayerKey) => {
    if (categoryId === 'after_prayer' && prayerKey) {
      setTargetAdhkarPrayer(prayerKey);
    } else {
      setTargetAdhkarPrayer(null);
    }
    setTargetAdhkarCategory((prev) => ({
      id: categoryId,
      seq: (prev?.seq ?? 0) + 1,
    }));
    setActiveTab('adhkar');
  };

  const handleOpenCalendarDay = (dateKey: string) => {
    setTargetCalendarDate((prev) => ({
      dateKey,
      seq: (prev?.seq ?? 0) + 1,
    }));
    setActiveTab('calendar');
  };

  // Auto track feature usage whenever activeTab changes
  useEffect(() => {
    if (activeTab) {
      trackFeatureUsage(activeTab);
    }
  }, [activeTab]);

  // Handle completion of onboarding
  const handleOnboardingComplete = (
    finalSettings: AppSettings,
    lastPrayerDone: { prayer: PrayerName; wasOnTime: boolean },
    options?: { startTour?: boolean }
  ) => {
    const todayStr = formatDateKey(new Date());
    const res = logPrayerStatus(
      { prayerLogs: {}, pendingQadaPrayers: [] },
      todayStr,
      {
        prayer: lastPrayerDone.prayer,
        status: lastPrayerDone.wasOnTime ? 'A' : 'B',
        gender: finalSettings.gender,
        hijriOffset: finalSettings.hijriOffset,
        todayStr,
      }
    );

    setPrayerLogs(res.state.prayerLogs);

    setSettings(prev => ({
      ...prev,
      ...finalSettings,
      trackingStartDate: todayStr,
      trackingStartPrayer: lastPrayerDone.prayer,
    }));

    if (options?.startTour === true) {
      setShowWelcomeModal(false);
      setIsTourModalOpen(true);
    } else if (options?.startTour === false) {
      setShowWelcomeModal(false);
      setToastMessage('مرحباً بك في تطبيق هِمَّتِي! تم ضبط مواقيتك بنجاح');
    } else {
      setShowWelcomeModal(true);
    }
  };

  // While loading local state, display a shell skeleton matching the real Dashboard layout
  if (!isLoaded) {
    return (
      <div
        className="min-h-screen bg-surface-page pb-24 flex flex-col items-center font-sans text-text-primary w-full"
        dir="rtl"
        aria-busy="true"
        aria-label="جاري تحميل تطبيق هِمَّتِي"
      >
        {/* Header Skeleton */}
        <div className="w-full max-w-md md:max-w-xl lg:max-w-2xl bg-surface-card border-b border-line px-3 md:px-4 py-2 flex items-center justify-between gap-2 rounded-b-card">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-row bg-surface-raised hemmaty-skeleton-pulse" />
            <div className="w-9 h-9 rounded-row overflow-hidden border border-line bg-surface-raised shrink-0">
              <img
                src={companionIcon}
                alt="هِمَّتِي"
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).src = '/hemmaty_logo.png';
                }}
                className="w-full h-full object-cover select-none"
                referrerPolicy="no-referrer"
              />
            </div>
            <div className="space-y-1.5">
              <div className="h-3 w-16 rounded bg-surface-raised hemmaty-skeleton-pulse" />
              <div className="h-2.5 w-24 rounded bg-surface-raised/80 hemmaty-skeleton-pulse" />
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-8 h-8 rounded-row bg-surface-raised hemmaty-skeleton-pulse" />
            <div className="w-8 h-8 rounded-row bg-surface-raised hemmaty-skeleton-pulse" />
            <div className="w-8 h-8 rounded-row bg-surface-raised hemmaty-skeleton-pulse" />
          </div>
        </div>

        {/* Main Content Skeleton */}
        <div className="w-full max-w-md md:max-w-xl lg:max-w-2xl p-3 sm:p-4 space-y-3">
          {/* Hero Prayer Card */}
          <div className="rounded-[var(--radius-card)] bg-surface-card border border-line p-4 space-y-4">
            <div className="flex items-center justify-between">
              <div className="h-3.5 w-28 rounded bg-surface-raised hemmaty-skeleton-pulse" />
              <div className="h-6 w-20 rounded-lg bg-surface-raised hemmaty-skeleton-pulse" />
            </div>
            <div className="py-3 flex flex-col items-center gap-2">
              <div className="h-3 w-20 rounded bg-surface-raised hemmaty-skeleton-pulse" />
              <div className="h-7 w-36 rounded-lg bg-surface-raised hemmaty-skeleton-pulse" />
              <div className="h-3 w-28 rounded bg-surface-raised/80 hemmaty-skeleton-pulse" />
            </div>
            <div className="grid grid-cols-5 gap-1.5">
              {[0, 1, 2, 3, 4].map((idx) => (
                <div key={idx} className="h-14 rounded-[var(--radius-row)] bg-surface-raised hemmaty-skeleton-pulse" />
              ))}
            </div>
          </div>

          {/* Weekly Progress Card Skeleton */}
          <div className="rounded-[var(--radius-card)] bg-surface-card border border-line p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="h-3.5 w-36 rounded bg-surface-raised hemmaty-skeleton-pulse" />
              <div className="h-3 w-16 rounded bg-surface-raised/80 hemmaty-skeleton-pulse" />
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <div className="h-16 rounded-[var(--radius-row)] bg-surface-raised hemmaty-skeleton-pulse" />
              <div className="h-16 rounded-[var(--radius-row)] bg-surface-raised hemmaty-skeleton-pulse" />
            </div>
          </div>
        </div>

        {/* Bottom Nav Skeleton */}
        <div className="fixed bottom-0 start-0 end-0 bg-surface-card border-t border-line py-2 px-3 grid grid-cols-5 items-center gap-2 w-full max-w-md md:max-w-xl lg:max-w-2xl mx-auto rounded-t-card">
          <div className="h-9 rounded-row bg-surface-raised hemmaty-skeleton-pulse" />
          <div className="h-9 rounded-row bg-surface-raised hemmaty-skeleton-pulse" />
          <div className="w-12 h-12 -mt-6 mx-auto rounded-full bg-accent/70 border-4 border-surface-page hemmaty-skeleton-pulse" />
          <div className="h-9 rounded-row bg-surface-raised hemmaty-skeleton-pulse" />
          <div className="h-9 rounded-row bg-surface-raised hemmaty-skeleton-pulse" />
        </div>
      </div>
    );
  }

  // Render Onboarding if they haven't finished it yet
  if (!settings.hasCompletedOnboarding) {
    return <Onboarding onComplete={handleOnboardingComplete} />;
  }

  return (
    <MotionConfig reducedMotion="user">
    <div className="min-h-screen bg-surface-page pb-24 text-right flex flex-col items-center font-sans transition-colors duration-300 text-text-primary w-full" dir="rtl">
      
      {/* 1. Sticky Top Header Bar */}
      <AppHeader
        settings={settings}
        setSettings={setSettings}
        onOpenSettingsHub={() => {
          setActiveSettingsSubTab('hub');
          setActiveTab('settings');
        }}
        setActiveTab={setActiveTab}
        activeTab={activeTab}
        notificationsCount={notificationsCount}
        setIsTourModalOpen={setIsTourModalOpen}
        setShowSpiritualModal={setShowSpiritualModal}
        headerRippleActive={headerRippleActive}
        setHeaderRippleActive={setHeaderRippleActive}
        playSpiritualChime={playSpiritualChime}
        isSyncing={isSyncing}
        isOnline={isOnline}
      />

      {/* 2. Main Content Stage Container */}
      <main className="w-full max-w-md md:max-w-xl lg:max-w-2xl p-3 sm:p-4 space-y-4">
        <AppBanners
          storageWriteError={storageWriteError}
          storageWarningAcknowledged={storageWarningAcknowledged}
          onDismissStorageWarning={() => setStorageWarningAcknowledged(true)}
          notifPermission={notifPermission}
          notifBannerDismissed={notifBannerDismissed}
          onDismissNotifBanner={() => setNotifBannerDismissed(true)}
          setNotifPermission={setNotifPermission}
          exactAlarmPermissionGranted={exactAlarmPermissionGranted}
          exactAlarmBannerDismissed={exactAlarmBannerDismissed}
          onDismissExactAlarmBanner={() => setExactAlarmBannerDismissed(true)}
          setExactAlarmPermissionGranted={setExactAlarmPermissionGranted}
        />

        <AppTabRouter
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          activeSettingsSubTab={activeSettingsSubTab}
          setActiveSettingsSubTab={setActiveSettingsSubTab}
          settings={settings}
          setSettings={setSettings}
          prayerLogs={prayerLogs}
          setPrayerLogs={setPrayerLogs}
          pendingQadaPrayers={pendingQadaPrayers}
          setPendingQadaPrayers={setPendingQadaPrayers}
          voluntaryPrayerLogs={voluntaryPrayerLogs}
          setVoluntaryPrayerLogs={setVoluntaryPrayerLogs}
          fastingLogs={fastingLogs}
          setFastingLogs={setFastingLogs}
          ramadanQada={ramadanQada}
          setRamadanQada={setRamadanQada}
          quranSessions={quranSessions}
          setQuranSessions={setQuranSessions}
          khatmat={khatmat}
          setKhatmat={setKhatmat}
          dhikrLogs={dhikrLogs}
          setDhikrLogs={setDhikrLogs}
          customDuas={customDuas}
          setCustomDuas={setCustomDuas}
          customAlarms={customAlarms}
          setCustomAlarms={setCustomAlarms}
          alerts={alerts}
          setAlerts={setAlerts}
          audioVolume={audioVolume}
          setAudioVolume={setAudioVolume}
          targetAdhkarPrayer={targetAdhkarPrayer}
          handleNavigateToAdhkarForPrayer={handleNavigateToAdhkarForPrayer}
          targetAdhkarCategory={targetAdhkarCategory}
          handleNavigateToAdhkarCategory={handleNavigateToAdhkarCategory}
          targetCalendarDate={targetCalendarDate}
          onOpenCalendarDay={handleOpenCalendarDay}
          handleInstallApp={handleInstallApp}
          isInstalled={isInstalled}
          times={times}
          current={current}
          next={next}
          timeRemainingStr={timeRemainingStr}
          hijri={hijri}
          dayNameArabic={dayNameArabic}
          gregorianStr={gregorianStr}
          now={now}
          toArabicNumbers={toArabicNumbers}
          setToastMessage={setToastMessage}
          onOpenTourModal={() => setIsTourModalOpen(true)}
          onOpenVersionModal={() => setIsVersionModalOpen(true)}
          onShareApp={handleShareApp}
        />
      </main>

      {/* 3. Rebalanced Fixed Bottom Navigation with Central FAB Radial Menu */}
      <AppBottomNav
        activeTab={activeTab}
        setActiveTab={(tab) => {
          if (tab === 'settings') {
            setActiveSettingsSubTab('hub');
          }
          setActiveTab(tab);
        }}
        isFabOpen={isFabOpen}
        setIsFabOpen={setIsFabOpen}
        currentPrayerName={activePrayerName}
        nextPrayerName={typeof next === 'string' ? next : 'Asr'}
        prayerLogs={prayerLogs}
        khatmat={khatmat}
        quranSessions={quranSessions}
        dhikrLogs={dhikrLogs}
        gender={settings.gender}
        prayerTimes={times}
        onOpenAdhkarAction={handleNavigateToAdhkarCategory}
        setToastMessage={setToastMessage}
      />

      {/* Global Immersive Athan Overlay Screen */}
      <AthanOverlay 
        isOpen={showAthanOverlay} 
        onClose={() => {
          markAthanDismissed();
          setShowAthanOverlay(false);
          setOverrideMuezzinId(null);
          stopAthanGlobal();
          void clearAthanLockScreenFlags();
        }} 
        overrideMuezzinId={overrideMuezzinId}
        setOverrideMuezzinId={setOverrideMuezzinId}
        prayerName={getArabicPrayerName(athanOverlayPrayer)} 
        prayerTime={times[athanOverlayPrayer]} 
        audioRef={globalAudioRef}
        isPlaying={isAthanPlaying}
        currentPhraseIdx={currentPhraseIdx}
        togglePlayAthan={togglePlayAthanGlobal}
        stopAthan={stopAthanGlobal}
        audioError={audioError}
        onRetryWithLocal={handleRetryAudioWithLocal}
      />

      {/* In-App Toast and Fiqh Warning Modal */}
      <AppFeedbackOverlays
        toastMessage={toastMessage}
        fiqhWarning={fiqhWarning}
        onDismissFiqhWarning={() => setFiqhWarning(null)}
      />

      {/* Lazy Loaded Modal Dialogs */}
      <AppModalOutlets
        showPwaInstallGuide={showPwaInstallGuide}
        setShowPwaInstallGuide={setShowPwaInstallGuide}
        showManualSteps={showManualSteps}
        setShowManualSteps={setShowManualSteps}
        handleDirectInstallInsideModal={handleDirectInstallInsideModal}
        showSpiritualModal={showSpiritualModal}
        setShowSpiritualModal={setShowSpiritualModal}
        activeRingingAlarm={activeRingingAlarm}
        setActiveRingingAlarm={setActiveRingingAlarm}
        setCustomAlarms={setCustomAlarms}
        globalAudioRef={globalAudioRef}
        isTourModalOpen={isTourModalOpen}
        setIsTourModalOpen={setIsTourModalOpen}
        settings={settings}
        setSettings={setSettings}
        showWelcomeModal={showWelcomeModal}
        setShowWelcomeModal={setShowWelcomeModal}
        isSpiritualSearchOpen={isSpiritualSearchOpen}
        setIsSpiritualSearchOpen={setIsSpiritualSearchOpen}
        isVersionModalOpen={isVersionModalOpen}
        setIsVersionModalOpen={setIsVersionModalOpen}
        setActiveTab={setActiveTab}
        setActiveSettingsSubTab={setActiveSettingsSubTab}
        setToastMessage={setToastMessage}
        isDiagnosticsModalOpen={isDiagnosticsModalOpen}
        setIsDiagnosticsModalOpen={setIsDiagnosticsModalOpen}
        showHijriAdjustModal={showHijriAdjustModal}
        setShowHijriAdjustModal={setShowHijriAdjustModal}
        showBatteryModal={showBatteryModal}
        setShowBatteryModal={setShowBatteryModal}
        now={now}
      />

      {/* GitHub In-App Update Alert Modal */}
      {availableUpdate && (
        <UpdateNotificationModal
          isOpen={Boolean(availableUpdate)}
          releaseInfo={availableUpdate}
          onClose={() => setAvailableUpdate(null)}
        />
      )}

    </div>
    </MotionConfig>
  );
}
