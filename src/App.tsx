/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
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

import { safeGetItem } from './utils/storage';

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

import { formatDateKey } from './utils/prayerDayBoundary';
import { trackFeatureUsage } from './utils/analyticsStorage';
import { PrayerKey } from './utils/adhkarCalc';
import { logPrayerStatus } from './domain/worshipLogging';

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
  const [isQuickSettingsOpen, setIsQuickSettingsOpen] = useState(false);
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
      { id: 'isQuickSettingsOpen', isOpen: isQuickSettingsOpen, close: () => setIsQuickSettingsOpen(false) },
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
    lastPrayerDone: { prayer: PrayerName; wasOnTime: boolean }
  ) => {
    setSettings(finalSettings);
    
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
      trackingStartDate: todayStr,
      trackingStartPrayer: lastPrayerDone.prayer
    }));
    setShowWelcomeModal(true);
  };

  // While loading, display a clean loading state
  if (!isLoaded) {
    return (
      <div className="min-h-screen bg-surface-page flex flex-col items-center justify-center text-center space-y-4" dir="rtl">
        <div className="relative w-20 h-20 rounded-card overflow-hidden shadow-lg border border-line bg-surface-card shrink-0">
          <img 
            src={companionIcon} 
            alt="Hemmaty Logo" 
            onError={(e) => {
              (e.currentTarget as HTMLImageElement).src = '/hemmaty_logo.png';
            }}
            className="w-full h-full object-cover select-none" 
            referrerPolicy="no-referrer" 
          />
        </div>
        <div className="space-y-1">
          <h2 className="text-lg font-bold text-text-primary">هِمَّتِي</h2>
          <p className="text-sm text-text-secondary font-medium">Hemmaty</p>
        </div>
        <p className="text-sm text-text-muted font-medium">جاري تحميل السجلات المباركة...</p>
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
      <main className="w-full max-w-md p-3 sm:p-4 space-y-4">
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
          onOpenQuickSettings={() => setIsQuickSettingsOpen(true)}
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
        isQuickSettingsOpen={isQuickSettingsOpen}
        setIsQuickSettingsOpen={setIsQuickSettingsOpen}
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
