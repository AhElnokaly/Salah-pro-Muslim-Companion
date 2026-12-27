import React, { useEffect } from 'react';
import { Capacitor } from '@capacitor/core';
import { 
  TabId, 
  SettingsSubTabId, 
  DashboardTab, 
  QuranSession, 
  QuranKhatma,
  PrayerName,
  PrayerLog,
  PrayerStatus,
  PendingQadaPrayer,
} from '../../types';
import { safeSetItem } from '../../utils/storage';
import { getLocalDateStr } from '../../hooks/usePrayerScheduler';
import { cleanupNativeServiceWorkerAndCaches } from '../../utils/pushNotificationService';
import { addQuranPages, logPrayerStatus } from '../../domain/worshipLogging';
import { getRingCoordinatorEnabled } from '../../services/athanAlarmPlugin';
import { resolveNotificationTargetTab } from '../../domain/notifications/systemAlarmTargetTab';

interface UseAppGlobalEventsProps {
  setActiveTab: (tab: TabId) => void;
  setActiveSettingsSubTab: (subTab: SettingsSubTabId) => void;
  setIsTourModalOpen: (open: boolean) => void;
  setIsSpiritualSearchOpen: (open: boolean) => void;
  setShowHijriAdjustModal?: (open: boolean) => void;
  setShowBatteryModal?: (open: boolean) => void;
  setNotificationsCount: (count: number) => void;
  prayerLogs?: Record<string, Record<string, PrayerLog>>;
  setPrayerLogs?: React.Dispatch<React.SetStateAction<Record<string, Record<string, PrayerLog>>>>;
  pendingQadaPrayers?: PendingQadaPrayer[];
  setPendingQadaPrayers?: React.Dispatch<React.SetStateAction<PendingQadaPrayer[]>>;
  gender?: 'male' | 'female';
  hijriOffset?: number;
  hijriDateString?: string;
  quranSessions: QuranSession[];
  setQuranSessions: React.Dispatch<React.SetStateAction<QuranSession[]>>;
  khatmat?: QuranKhatma[];
  setKhatmat?: React.Dispatch<React.SetStateAction<QuranKhatma[]>>;
  current: PrayerName | 'Sunrise' | null;
  next: PrayerName | 'Sunrise' | null;
  setAthanOverlayPrayer: (prayer: PrayerName) => void;
  setShowAthanOverlay: (show: boolean) => void;
  globalAudioRef: React.RefObject<HTMLAudioElement | null>;
  togglePlayAthanGlobal: (muezzinId?: string, prayerName?: PrayerName) => void;
}

export function runQuickLogQuran(
  quranSessions: QuranSession[],
  khatmat: QuranKhatma[] | undefined,
  today: string,
  options?: { sessionId?: string; nowIso?: string }
) {
  const activeKhatma =
    khatmat && khatmat.length > 0
      ? khatmat.find((k) => k.status === 'active')
      : undefined;

  const res = addQuranPages(
    activeKhatma ? { quranSessions, khatmat } : { quranSessions },
    today,
    {
      pages: 1,
      ...(activeKhatma
        ? { khatmaId: activeKhatma.id, syncActiveKhatma: true }
        : {}),
      todayStr: today,
      ...(options?.sessionId ? { sessionId: options.sessionId } : {}),
      ...(options?.nowIso ? { nowIso: options.nowIso } : {}),
    }
  );

  return { activeKhatma, res };
}

export function runSmartReadingCompleted(
  quranSessions: QuranSession[],
  khatmat: QuranKhatma[] | undefined,
  today: string,
  pagesRead = 2,
  options?: { sessionId?: string; nowIso?: string }
) {
  const activeKhatma =
    khatmat && khatmat.length > 0
      ? khatmat.find((k) => k.status === 'active')
      : undefined;

  const res = addQuranPages(
    activeKhatma ? { quranSessions, khatmat } : { quranSessions },
    today,
    {
      pages: pagesRead,
      ...(activeKhatma
        ? { khatmaId: activeKhatma.id, syncActiveKhatma: true }
        : {}),
      todayStr: today,
      ...(options?.sessionId ? { sessionId: options.sessionId } : {}),
      ...(options?.nowIso ? { nowIso: options.nowIso } : {}),
    }
  );

  return { activeKhatma, res };
}

export interface AutoAthanLaunchDetail {
  prayerName: PrayerName;
  autoAthan: true;
}

export function parseAutoAthanUrlParam(search: string): AutoAthanLaunchDetail | null {
  const params = new URLSearchParams(search);
  if (params.get('autoAthan') !== 'true') {
    return null;
  }
  const prayerName = (params.get('prayer') as PrayerName) || 'Dhuhr';
  return {
    prayerName,
    autoAthan: true,
  };
}

export interface ExecuteAthanSimulationTriggerOptions {
  detail?: {
    prayerName?: PrayerName;
    muezzinId?: string;
    autoAthan?: boolean;
  } | null;
  current: PrayerName | 'Sunrise' | null;
  next: PrayerName | 'Sunrise' | null;
  setAthanOverlayPrayer: (prayer: PrayerName) => void;
  setShowAthanOverlay: (show: boolean) => void;
  globalAudioRef: React.RefObject<HTMLAudioElement | null>;
  togglePlayAthanGlobal: (muezzinId?: string, prayerName?: PrayerName) => void;
  isNativePlatform?: boolean;
  getRingCoordinatorEnabledImpl?: typeof getRingCoordinatorEnabled;
}

export async function executeAthanSimulationTrigger({
  detail,
  current,
  next,
  setAthanOverlayPrayer,
  setShowAthanOverlay,
  globalAudioRef,
  togglePlayAthanGlobal,
  isNativePlatform = Capacitor.isNativePlatform(),
  getRingCoordinatorEnabledImpl = getRingCoordinatorEnabled,
}: ExecuteAthanSimulationTriggerOptions): Promise<void> {
  const safeDetail = detail ?? {};
  const activePrayer =
    (safeDetail.prayerName as PrayerName) ||
    (current && current !== 'Sunrise' ? current : next === 'Sunrise' ? 'Dhuhr' : next) ||
    'Dhuhr';
  const muezzinId = safeDetail.muezzinId as string | undefined;

  setAthanOverlayPrayer(activePrayer);
  setShowAthanOverlay(true);

  if (safeDetail.autoAthan && isNativePlatform) {
    let coordinatorEnabled = false;
    try {
      coordinatorEnabled = Boolean(await getRingCoordinatorEnabledImpl());
    } catch {
      coordinatorEnabled = false;
    }
    if (coordinatorEnabled) {
      return;
    }
  }

  if (globalAudioRef.current) {
    try {
      globalAudioRef.current.pause();
      globalAudioRef.current.currentTime = 0;
    } catch (err) {
      console.warn('Error pausing audio:', err);
    }
  }

  togglePlayAthanGlobal(muezzinId, activePrayer);
}

export function useAppGlobalEvents({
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
  gender = 'male',
  hijriOffset = 0,
  hijriDateString,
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
}: UseAppGlobalEventsProps) {
  // Navigation, subtabs, tour, and search event triggers
  useEffect(() => {
    const handleKhushuTrigger = () => {
      setActiveTab('khushu');
    };
    const handleTourTrigger = () => {
      setIsTourModalOpen(true);
    };
    const handleSettingsSubtabTrigger = (e: Event) => {
      const customEvent = e as CustomEvent<{ subTab?: SettingsSubTabId }>;
      if (customEvent.detail?.subTab) {
        setActiveSettingsSubTab(customEvent.detail.subTab);
        setActiveTab('settings');
      }
    };
    const handleMainTabTrigger = (e: Event) => {
      const customEvent = e as CustomEvent<{ tab?: DashboardTab }>;
      if (customEvent.detail?.tab) {
        setActiveTab(customEvent.detail.tab);
      }
    };
    const handleOpenSpiritualSearch = () => {
      setIsSpiritualSearchOpen(true);
    };

    window.addEventListener('open-khushu-page', handleKhushuTrigger);
    window.addEventListener('open-feature-tour', handleTourTrigger);
    window.addEventListener('change-settings-subtab', handleSettingsSubtabTrigger);
    window.addEventListener('change-main-tab', handleMainTabTrigger);
    window.addEventListener('salah_open_spiritual_search', handleOpenSpiritualSearch);

    return () => {
      window.removeEventListener('open-khushu-page', handleKhushuTrigger);
      window.removeEventListener('open-feature-tour', handleTourTrigger);
      window.removeEventListener('change-settings-subtab', handleSettingsSubtabTrigger);
      window.removeEventListener('change-main-tab', handleMainTabTrigger);
      window.removeEventListener('salah_open_spiritual_search', handleOpenSpiritualSearch);
    };
  }, [setActiveTab, setActiveSettingsSubTab, setIsTourModalOpen, setIsSpiritualSearchOpen]);

  // Listen to spiritual notifications count, prayer settings jump, and global Hijri/Battery modals
  useEffect(() => {
    const handleUpdateCount = (e: Event) => {
      const customEvent = e as CustomEvent<number>;
      setNotificationsCount(customEvent.detail || 0);
    };
    const handlePrayerSettings = () => {
      setActiveTab('settings');
      setActiveSettingsSubTab('prayer');
    };
    const handleOpenHijri = () => {
      setShowHijriAdjustModal?.(true);
    };
    const handleOpenBattery = () => {
      setShowBatteryModal?.(true);
    };
    window.addEventListener('update-spiritual-notifications-count', handleUpdateCount);
    window.addEventListener('open-prayer-settings', handlePrayerSettings);
    window.addEventListener('open-hijri-adjust', handleOpenHijri);
    window.addEventListener('open-battery-guide', handleOpenBattery);
    return () => {
      window.removeEventListener('update-spiritual-notifications-count', handleUpdateCount);
      window.removeEventListener('open-prayer-settings', handlePrayerSettings);
      window.removeEventListener('open-hijri-adjust', handleOpenHijri);
      window.removeEventListener('open-battery-guide', handleOpenBattery);
    };
  }, [setActiveTab, setActiveSettingsSubTab, setNotificationsCount, setShowHijriAdjustModal, setShowBatteryModal]);

  // Quick Log Event Handlers (Triggered by Smart FAB or Quick Actions)
  useEffect(() => {
    const PRAYER_KEY_MAP: Record<string, PrayerName> = {
      fajr: 'Fajr',
      dhuhr: 'Dhuhr',
      zuhr: 'Dhuhr',
      asr: 'Asr',
      maghrib: 'Maghrib',
      isha: 'Isha',
    };

    const handleQuickLogPrayer = (e: Event) => {
      const customEv = e as CustomEvent<{ prayerKey?: string; status?: PrayerStatus }>;
      const status = customEv?.detail?.status;
      if (status && setPrayerLogs) {
        const rawKey = (customEv?.detail?.prayerKey || '').toLowerCase();
        const canonicalPrayer: PrayerName =
          PRAYER_KEY_MAP[rawKey] ||
          (current && current !== 'Sunrise' ? current : 'Dhuhr');
        const today = getLocalDateStr(new Date());
        const action = {
          prayer: canonicalPrayer,
          status,
          gender,
          hijriOffset,
          hijriDateString,
          todayStr: today,
        };

        setPrayerLogs((prev) => {
          const res = logPrayerStatus(
            { prayerLogs: prev, pendingQadaPrayers: pendingQadaPrayers || [] },
            today,
            action
          );
          return res.ok ? res.state.prayerLogs : prev;
        });

        if (setPendingQadaPrayers) {
          setPendingQadaPrayers((prevQada) => {
            const res = logPrayerStatus(
              { prayerLogs: prayerLogs || {}, pendingQadaPrayers: prevQada },
              today,
              action
            );
            return res.ok ? res.state.pendingQadaPrayers : prevQada;
          });
        }
        return;
      }

      setActiveTab('home');
    };

    const handleQuickLogQuran = () => {
      const today = getLocalDateStr(new Date());
      const { activeKhatma, res } = runQuickLogQuran(quranSessions, khatmat, today);
      if (res.ok) {
        setQuranSessions(res.state.quranSessions);
        safeSetItem('mc_quran_sessions', JSON.stringify(res.state.quranSessions));

        if (activeKhatma && res.state.khatmat && setKhatmat) {
          setKhatmat(res.state.khatmat);
          safeSetItem('mc_khatmat', JSON.stringify(res.state.khatmat));
        }
      }
    };

    const handleSmartReadingCompleted = (e: Event) => {
      const customEv = e as CustomEvent<{ pagesRead?: number }>;
      const pagesRead = customEv?.detail?.pagesRead || 2;
      const today = getLocalDateStr(new Date());
      const { activeKhatma, res } = runSmartReadingCompleted(
        quranSessions,
        khatmat,
        today,
        pagesRead
      );

      if (res.ok) {
        setQuranSessions(res.state.quranSessions);
        safeSetItem('mc_quran_sessions', JSON.stringify(res.state.quranSessions));

        if (activeKhatma && res.state.khatmat && setKhatmat) {
          setKhatmat(res.state.khatmat);
          safeSetItem('mc_khatmat', JSON.stringify(res.state.khatmat));
        }
      }
    };

    window.addEventListener('salah_quick_log_prayer', handleQuickLogPrayer);
    window.addEventListener('salah_quick_log_quran', handleQuickLogQuran);
    window.addEventListener('smart-reading-portion-completed', handleSmartReadingCompleted);

    return () => {
      window.removeEventListener('salah_quick_log_prayer', handleQuickLogPrayer);
      window.removeEventListener('salah_quick_log_quran', handleQuickLogQuran);
      window.removeEventListener('smart-reading-portion-completed', handleSmartReadingCompleted);
    };
  }, [
    quranSessions,
    setQuranSessions,
    khatmat,
    setKhatmat,
    setActiveTab,
    prayerLogs,
    setPrayerLogs,
    pendingQadaPrayers,
    setPendingQadaPrayers,
    gender,
    hijriOffset,
    hijriDateString,
    current,
  ]);

  // Listen to simulation trigger globally
  useEffect(() => {
    const handleSimulationTrigger = (e: Event) => {
      const customEv = e as CustomEvent;
      void executeAthanSimulationTrigger({
        detail: customEv?.detail,
        current,
        next,
        setAthanOverlayPrayer,
        setShowAthanOverlay,
        globalAudioRef,
        togglePlayAthanGlobal,
      });
    };

    const handleNativeOverlayOpen = (e: Event) => {
      const win = window as unknown as { __hemmatyPendingAthanOverlay?: { prayerName?: string; isTest?: boolean } | null };
      win.__hemmatyPendingAthanOverlay = null;
      const detail = (e as CustomEvent<{ prayerName?: string; isTest?: boolean }>)?.detail || {};
      const arabicToKey: Record<string, PrayerName> = {
        'الفجر': 'Fajr',
        'الظهر': 'Dhuhr',
        'العصر': 'Asr',
        'المغرب': 'Maghrib',
        'العشاء': 'Isha',
      };
      const rawName = (detail.prayerName || '').trim();
      const matched = Object.entries(arabicToKey).find(([ar]) => rawName.includes(ar))?.[1];
      void executeAthanSimulationTrigger({
        detail: {
          prayerName: matched || (detail.isTest ? 'Asr' : undefined),
          autoAthan: !detail.isTest,
        },
        current,
        next,
        setAthanOverlayPrayer,
        setShowAthanOverlay,
        globalAudioRef,
        togglePlayAthanGlobal,
      });
    };

    const handleNativeOverlayStop = () => {
      const win = window as unknown as { __hemmatyPendingAthanOverlay?: unknown };
      win.__hemmatyPendingAthanOverlay = null;
      setShowAthanOverlay(false);
    };

    window.addEventListener('trigger-athan-simulation', handleSimulationTrigger);
    window.addEventListener('hemmaty-native-open-athan-overlay', handleNativeOverlayOpen);
    window.addEventListener('hemmaty-native-stop-athan-overlay', handleNativeOverlayStop);

    const win = window as unknown as { __hemmatyPendingAthanOverlay?: { prayerName?: string; isTest?: boolean } | null };
    if (win.__hemmatyPendingAthanOverlay) {
      const pending = win.__hemmatyPendingAthanOverlay;
      win.__hemmatyPendingAthanOverlay = null;
      handleNativeOverlayOpen(new CustomEvent('hemmaty-native-open-athan-overlay', { detail: pending }));
    }

    return () => {
      window.removeEventListener('trigger-athan-simulation', handleSimulationTrigger);
      window.removeEventListener('hemmaty-native-open-athan-overlay', handleNativeOverlayOpen);
      window.removeEventListener('hemmaty-native-stop-athan-overlay', handleNativeOverlayStop);
    };
  }, [current, next, togglePlayAthanGlobal, setAthanOverlayPrayer, setShowAthanOverlay, globalAudioRef]);

  // Cleanup native service worker and caches on native startup
  useEffect(() => {
    if (Capacitor.isNativePlatform()) {
      cleanupNativeServiceWorkerAndCaches().catch(err => {
        console.warn('[useAppGlobalEvents] Native SW/Cache cleanup error:', err);
      });
    }
  }, []);

  // Handle autoAthan/?tab URL parameters, Native notification taps, and Service Worker notification clicks
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const requestedTab = resolveNotificationTargetTab(params.get('tab'));
    if (requestedTab) {
      setActiveTab(requestedTab);
    }

    // 1. Check URL parameters (e.g. ?autoAthan=true&prayer=Maghrib)
    const autoAthanDetail = parseAutoAthanUrlParam(window.location.search);
    if (autoAthanDetail) {
      window.history.replaceState({}, document.title, window.location.pathname);
      setTimeout(() => {
        window.dispatchEvent(new CustomEvent('trigger-athan-simulation', { detail: autoAthanDetail }));
      }, 300);
    } else if (requestedTab) {
      window.history.replaceState({}, document.title, window.location.pathname);
    }

    const handleNativeTabEvent = (event: Event) => {
      const detail = (event as CustomEvent<{ tab?: string }>).detail;
      const targetTab = resolveNotificationTargetTab(detail?.tab);
      if (targetTab) {
        setActiveTab(targetTab);
      }
    };
    window.addEventListener('hemmaty-native-open-tab', handleNativeTabEvent);

    const applyShortcutAction = (rawAction?: string) => {
      const action = (rawAction || '').trim().toLowerCase();
      if (!action) return;
      if (action === 'qibla') {
        setActiveTab('qibla');
      } else if (action === 'morning' || action === 'evening' || action === 'tasbeeh') {
        (window as unknown as { __hemmatyPendingAdhkarShortcut?: string }).__hemmatyPendingAdhkarShortcut = action;
        setActiveTab('adhkar');
        window.dispatchEvent(new CustomEvent('hemmaty-open-adhkar-shortcut', { detail: { action } }));
      }
    };

    const handleNativeShortcutEvent = (event: Event) => {
      const detail = (event as CustomEvent<{ action?: string }>).detail;
      if (detail?.action) {
        delete (window as unknown as { __hemmatyPendingShortcut?: { action?: string } }).__hemmatyPendingShortcut;
        applyShortcutAction(detail.action);
      }
    };
    window.addEventListener('hemmaty-native-open-shortcut', handleNativeShortcutEvent);

    const pendingShortcut = (window as unknown as { __hemmatyPendingShortcut?: { action?: string } }).__hemmatyPendingShortcut;
    if (pendingShortcut?.action) {
      delete (window as unknown as { __hemmatyPendingShortcut?: { action?: string } }).__hemmatyPendingShortcut;
      applyShortcutAction(pendingShortcut.action);
    }

    // 2. Listen to SW messages when app is active (Web / PWA only)
    if (!Capacitor.isNativePlatform() && 'serviceWorker' in navigator) {
      const handleSwMessage = (event: MessageEvent) => {
        if (event.data && event.data.type === 'TRIGGER_ATHAN_FROM_NOTIFICATION') {
          const prayerName = event.data.prayerName as PrayerName;
          if (prayerName) {
            window.dispatchEvent(new CustomEvent('trigger-athan-simulation', { detail: { prayerName } }));
          }
        } else if (event.data && event.data.type === 'NAVIGATE_TAB') {
          const targetTab = resolveNotificationTargetTab(event.data.tab);
          if (targetTab) {
            setActiveTab(targetTab);
          }
        }
      };
      navigator.serviceWorker.addEventListener('message', handleSwMessage);
      return () => {
        window.removeEventListener('hemmaty-native-open-tab', handleNativeTabEvent);
        window.removeEventListener('hemmaty-native-open-shortcut', handleNativeShortcutEvent);
        navigator.serviceWorker.removeEventListener('message', handleSwMessage);
      };
    }

    return () => {
      window.removeEventListener('hemmaty-native-open-tab', handleNativeTabEvent);
      window.removeEventListener('hemmaty-native-open-shortcut', handleNativeShortcutEvent);
    };
  }, [setActiveTab]);
}
