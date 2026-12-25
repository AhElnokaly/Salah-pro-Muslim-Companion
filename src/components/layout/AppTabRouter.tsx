import React, { Suspense, useEffect, useMemo, useRef } from 'react';
import {
  TabId,
  SettingsSubTabId,
  AppSettings,
  PrayerLog,
  PendingQadaPrayer,
  RamadanQadaTracker,
  QuranSession,
  QuranKhatma,
  CustomDua,
  AlarmConfig,
  PrayerName,
  VoluntaryPrayerLog,
} from '../../types';
import { safeLazy } from '../../utils/safeLazy';
import Dashboard from '../Dashboard';
import AdhkarTracker from '../AdhkarTracker';
import IslamicCalendar from '../IslamicCalendar';
import QiblaCompass from '../QiblaCompass';
import { AthanDiagnosticsSection } from '../settings/adhan/AthanDiagnosticsSection';
import { SmartTabSkeleton } from './SmartTabSkeleton';

// Code-split Lazy Secondary Tabs & Features
const QuranTracker = safeLazy(() => import('../QuranTracker'));
const MoreSettings = safeLazy(() => import('../MoreSettings'));
const PrayerManager = safeLazy(() => import('../PrayerManager'));
const FastingTracker = safeLazy(() => import('../FastingTracker'));
const WidgetSimulator = safeLazy(() => import('../WidgetSimulator'));
const WorshipAlarms = safeLazy(() => import('../WorshipAlarms'));
const KhushuQiyamTracker = safeLazy(() => import('../KhushuQiyamTracker'));
const AnalyticsDashboard = safeLazy(() => import('../AnalyticsDashboard'));
const MoonPhases = safeLazy(() => import('../MoonPhases'));

const PRIMARY_TAB_ORDER: Partial<Record<TabId, number>> = {
  home: 0,
  adhkar: 1,
  qibla: 2,
  calendar: 3,
};

// Re-export context-aware skeleton fallback for compatibility
export const TabLoadingFallback = SmartTabSkeleton;

export interface AppTabRouterProps {
  activeTab: TabId;
  setActiveTab: (tab: TabId) => void;
  activeSettingsSubTab: SettingsSubTabId;
  setActiveSettingsSubTab: (subTab: SettingsSubTabId) => void;
  settings: AppSettings;
  setSettings: React.Dispatch<React.SetStateAction<AppSettings>>;
  prayerLogs: Record<string, Record<string, PrayerLog>>;
  setPrayerLogs: React.Dispatch<React.SetStateAction<Record<string, Record<string, PrayerLog>>>>;
  pendingQadaPrayers: PendingQadaPrayer[];
  setPendingQadaPrayers: React.Dispatch<React.SetStateAction<PendingQadaPrayer[]>>;
  voluntaryPrayerLogs: VoluntaryPrayerLog[];
  setVoluntaryPrayerLogs: React.Dispatch<React.SetStateAction<VoluntaryPrayerLog[]>>;
  fastingLogs: Record<string, { fasted: boolean; type?: string }>;
  setFastingLogs: React.Dispatch<React.SetStateAction<Record<string, { fasted: boolean; type?: string }>>>;
  ramadanQada: RamadanQadaTracker;
  setRamadanQada: React.Dispatch<React.SetStateAction<RamadanQadaTracker>>;
  quranSessions: QuranSession[];
  setQuranSessions: React.Dispatch<React.SetStateAction<QuranSession[]>>;
  khatmat: QuranKhatma[];
  setKhatmat: React.Dispatch<React.SetStateAction<QuranKhatma[]>>;
  dhikrLogs: Record<string, Record<string, number>>;
  setDhikrLogs: React.Dispatch<React.SetStateAction<Record<string, Record<string, number>>>>;
  customDuas: CustomDua[];
  setCustomDuas: React.Dispatch<React.SetStateAction<CustomDua[]>>;
  customAlarms: AlarmConfig[];
  setCustomAlarms: React.Dispatch<React.SetStateAction<AlarmConfig[]>>;
  alerts: Record<string, boolean>;
  setAlerts: React.Dispatch<React.SetStateAction<Record<string, boolean>>>;
  audioVolume: number;
  setAudioVolume: React.Dispatch<React.SetStateAction<number>>;
  targetAdhkarPrayer?: string;
  handleNavigateToAdhkarForPrayer: (prayerKey: string) => void;
  targetAdhkarCategory?: { id: string; seq: number } | null;
  handleNavigateToAdhkarCategory?: (categoryId: string, prayerKey?: import('../../utils/adhkarCalc').PrayerKey) => void;
  targetCalendarDate?: { dateKey: string; seq: number } | null;
  onOpenCalendarDay?: (dateKey: string) => void;
  handleInstallApp: () => void;
  isInstalled: boolean;
  times: Record<string, string>;
  current: PrayerName | null;
  next: PrayerName | null;
  timeRemainingStr: string;
  hijri: { day: number; monthName: string; year: number };
  dayNameArabic: string;
  gregorianStr: string;
  now: Date;
  toArabicNumbers: (n: number | string) => string;
  setToastMessage?: (msg: string | null) => void;
  onOpenTourModal?: () => void;
  onOpenVersionModal?: () => void;
  onShareApp?: () => void;
}

export const AppTabRouter: React.FC<AppTabRouterProps> = ({
  activeTab,
  setActiveTab,
  activeSettingsSubTab,
  setActiveSettingsSubTab,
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
  customAlarms,
  setCustomAlarms,
  alerts,
  setAlerts,
  audioVolume,
  setAudioVolume,
  targetAdhkarPrayer,
  handleNavigateToAdhkarForPrayer,
  targetAdhkarCategory,
  handleNavigateToAdhkarCategory,
  targetCalendarDate,
  onOpenCalendarDay,
  handleInstallApp,
  isInstalled,
  times,
  current,
  next,
  timeRemainingStr,
  hijri,
  dayNameArabic,
  gregorianStr,
  now,
  toArabicNumbers,
  setToastMessage,
  onOpenTourModal,
  onOpenVersionModal,
  onShareApp,
}) => {
  const prevTabRef = useRef<TabId>(activeTab);
  const tabTransitionClass = useMemo(() => {
    const prevTab = prevTabRef.current;
    if (prevTab === activeTab) return '';
    const prevPrimary = PRIMARY_TAB_ORDER[prevTab];
    const nextPrimary = PRIMARY_TAB_ORDER[activeTab];
    if (prevPrimary !== undefined && nextPrimary !== undefined) {
      return nextPrimary > prevPrimary ? 'hemmaty-page-enter-forward' : 'hemmaty-page-enter-back';
    }
    if (activeTab === 'home') return 'hemmaty-page-enter-back';
    if (prevTab === 'home') return 'hemmaty-page-enter-forward';
    return 'hemmaty-page-enter-up';
  }, [activeTab]);

  useEffect(() => {
    prevTabRef.current = activeTab;
  }, [activeTab]);

  // Quiet idle background prefetch of high-frequency lazy tabs to avoid wait on navigation
  useEffect(() => {
    if (typeof window === 'undefined') return;
    let cancelled = false;

    const prefetchHighFrequencyTabs = () => {
      if (cancelled) return;
      Promise.allSettled([
        import('../PrayerManager'),
        import('../QuranTracker'),
        import('../FastingTracker'),
        import('../MoreSettings'),
      ]);
    };

    const win = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };

    if (typeof win.requestIdleCallback === 'function') {
      const idleId = win.requestIdleCallback(prefetchHighFrequencyTabs, { timeout: 3500 });
      return () => {
        cancelled = true;
        win.cancelIdleCallback?.(idleId);
      };
    }

    const timerId = window.setTimeout(prefetchHighFrequencyTabs, 2200);
    return () => {
      cancelled = true;
      window.clearTimeout(timerId);
    };
  }, []);

  return (
    <div key={activeTab} className={tabTransitionClass}>
          {activeTab === 'home' && (
        <Dashboard 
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
          setActiveTab={setActiveTab}
          onOpenCalendarDay={onOpenCalendarDay}
          onNavigateToAdhkarForPrayer={handleNavigateToAdhkarForPrayer}
          onNavigateToAdhkarCategory={handleNavigateToAdhkarCategory}
          customDuas={customDuas}
          setCustomDuas={setCustomDuas}
          quranSessions={quranSessions}
          setQuranSessions={setQuranSessions}
          khatmat={khatmat}
          setKhatmat={setKhatmat}
          dhikrLogs={dhikrLogs}
          onInstallApp={handleInstallApp}
          isPwaInstalled={isInstalled}
        />
      )}

      <Suspense fallback={<SmartTabSkeleton activeTab={activeTab} onGoHome={() => setActiveTab('home')} />}>
        {activeTab === 'calendar' && (
          <div className="pb-12 space-y-6">
            <IslamicCalendar 
              settings={settings}
              setSettings={setSettings}
              prayerLogs={prayerLogs}
              setPrayerLogs={setPrayerLogs}
              pendingQadaPrayers={pendingQadaPrayers}
              setPendingQadaPrayers={setPendingQadaPrayers}
              voluntaryPrayerLogs={voluntaryPrayerLogs}
              setVoluntaryPrayerLogs={setVoluntaryPrayerLogs}
              fastingLogs={fastingLogs as Record<string, import('../../types').FastingLog>}
              setFastingLogs={setFastingLogs as React.Dispatch<React.SetStateAction<Record<string, import('../../types').FastingLog>>>}
              ramadanQada={ramadanQada}
              setRamadanQada={setRamadanQada}
              quranSessions={quranSessions}
              setQuranSessions={setQuranSessions}
              khatmat={khatmat}
              setKhatmat={setKhatmat}
              dhikrLogs={dhikrLogs}
              setDhikrLogs={setDhikrLogs}
              targetCalendarDate={targetCalendarDate}
              onNavigateTab={(tab) => setActiveTab(tab as TabId)}
            />
          </div>
        )}

        {activeTab === 'salah' && (
          <PrayerManager
            settings={settings}
            setSettings={setSettings}
            prayerLogs={prayerLogs}
            setPrayerLogs={setPrayerLogs}
            pendingQadaPrayers={pendingQadaPrayers}
            setPendingQadaPrayers={setPendingQadaPrayers}
            voluntaryPrayerLogs={voluntaryPrayerLogs}
            setVoluntaryPrayerLogs={setVoluntaryPrayerLogs}
            customAlarms={customAlarms}
            setCustomAlarms={setCustomAlarms}
            alerts={alerts}
            setAlerts={setAlerts}
            onNavigateTab={(tab, subTab) => {
              if (tab) setActiveTab(tab as TabId);
              if (subTab && tab === 'settings') setActiveSettingsSubTab(subTab as SettingsSubTabId);
            }}
          />
        )}

        {activeTab === 'quran' && (
          <QuranTracker 
            khatmat={khatmat}
            setKhatmat={setKhatmat}
            quranSessions={quranSessions}
            setQuranSessions={setQuranSessions}
          />
        )}

        {activeTab === 'adhkar' && (
          <AdhkarTracker 
            dhikrLogs={dhikrLogs}
            setDhikrLogs={setDhikrLogs}
            currentPrayer={current}
            prayerTimes={times}
            targetPrayerKey={targetAdhkarPrayer}
            targetCategoryId={targetAdhkarCategory}
            onNavigateTab={(tab) => {
              if (tab === 'settings' || tab === 'prayer' || tab === 'adhan') {
                setActiveTab('settings');
                if (tab === 'prayer' || tab === 'adhan') {
                  setActiveSettingsSubTab(tab as SettingsSubTabId);
                }
              } else {
                setActiveTab(tab as TabId);
              }
            }}
            onOpenNotificationsModal={() => {
              window.dispatchEvent(new CustomEvent('open-spiritual-notifications'));
            }}
          />
        )}

        {activeTab === 'qibla' && (
          <QiblaCompass 
            settings={settings}
            setSettings={setSettings}
            setActiveTab={setActiveTab}
          />
        )}

        {activeTab === 'fasting' && (
          <FastingTracker 
            settings={settings}
            fastingLogs={fastingLogs}
            setFastingLogs={setFastingLogs}
            ramadanQada={ramadanQada}
            setRamadanQada={setRamadanQada}
            onNavigateTab={(tab) => setActiveTab(tab as TabId)}
          />
        )}

        {activeTab === 'settings' && (
          <MoreSettings 
            subTab={activeSettingsSubTab}
            setSubTab={setActiveSettingsSubTab}
            settings={settings}
            setSettings={setSettings}
            pendingQadaPrayers={pendingQadaPrayers}
            setPendingQadaPrayers={setPendingQadaPrayers}
            ramadanQada={ramadanQada}
            setRamadanQada={setRamadanQada}
            prayerLogs={prayerLogs}
            setPrayerLogs={setPrayerLogs}
            voluntaryPrayerLogs={voluntaryPrayerLogs}
            setVoluntaryPrayerLogs={setVoluntaryPrayerLogs}
            fastingLogs={fastingLogs}
            setFastingLogs={setFastingLogs}
            quranSessions={quranSessions}
            setQuranSessions={setQuranSessions}
            khatmat={khatmat}
            setKhatmat={setKhatmat}
            dhikrLogs={dhikrLogs}
            setDhikrLogs={setDhikrLogs}
            customDuas={customDuas}
            setCustomDuas={setCustomDuas}
            onNavigateTab={(tab) => setActiveTab(tab as TabId)}
            onOpenTourModal={onOpenTourModal}
            onOpenVersionModal={onOpenVersionModal}
            onShareApp={onShareApp}
            onInstallApp={handleInstallApp}
            isInstalled={isInstalled}
          />
        )}

        {activeTab === 'widgets' && (
          <div className="pb-12 space-y-6">
            <WidgetSimulator 
              prayerTimes={times} 
              settings={settings}
              setSettings={setSettings}
              prayerLogs={prayerLogs}
              setPrayerLogs={setPrayerLogs}
              dhikrLogs={dhikrLogs}
              setDhikrLogs={setDhikrLogs}
              fastingLogs={fastingLogs as Record<string, import('../../types').FastingLog>}
              setFastingLogs={setFastingLogs as React.Dispatch<React.SetStateAction<Record<string, import('../../types').FastingLog>>>}
              currentPrayer={current}
              nextPrayer={next}
              timeRemainingStr={timeRemainingStr}
              hijri={hijri}
              dayNameArabic={dayNameArabic}
              gregorianStr={gregorianStr}
            />
          </div>
        )}

        {activeTab === 'alarms' && (
          <WorshipAlarms
            settings={settings}
            setSettings={setSettings}
            customAlarms={customAlarms}
            setCustomAlarms={setCustomAlarms}
            alerts={alerts}
            setAlerts={setAlerts}
            audioVolume={audioVolume}
            setAudioVolume={setAudioVolume}
          />
        )}

        {activeTab === 'khushu' && (
          <KhushuQiyamTracker
            settings={settings}
            prayerLogs={prayerLogs}
            setPrayerLogs={setPrayerLogs}
            voluntaryPrayerLogs={voluntaryPrayerLogs}
            setVoluntaryPrayerLogs={setVoluntaryPrayerLogs}
            setCustomAlarms={setCustomAlarms}
            onNavigateTab={(tab) => setActiveTab(tab as TabId)}
          />
        )}

        {activeTab === 'analytics' && (
          <AnalyticsDashboard
            onSelectTab={(tab) => setActiveTab(tab as TabId)}
          />
        )}

        {activeTab === 'moon' && (
          <MoonPhases
            now={now}
            hijriDay={hijri.day}
            hijriMonthName={hijri.monthName}
            hijriYear={hijri.year}
            cityName={settings.cityName}
            toArabicNumbers={toArabicNumbers}
            onNavigateTab={(tab) => setActiveTab(tab as TabId)}
          />
        )}

            {activeTab === 'diagnostics' && (
              <div className="pb-12 space-y-4">
                <AthanDiagnosticsSection setToastMessage={setToastMessage} showDoubleRingDetector />
              </div>
            )}
          </Suspense>
      </div>
  );
};
