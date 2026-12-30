/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Activity,
  AlarmClock,
  BarChart3,
  Bell,
  ChevronLeft,
  ChevronRight,
  Database,
  Download,
  Heart,
  Lightbulb,
  MapPin,
  Moon,
  Palette,
  RotateCcw,
  Settings,
  Share2,
  Sliders,
  Smartphone,
  Sparkles,
  UserCheck,
  Volume2,
  VolumeX,
} from 'lucide-react';
import AppModal, { AppModalVariant } from './shared/AppModal';
import {
  AppSettings,
  PendingQadaPrayer,
  RamadanQadaTracker,
  PrayerLog,
  CustomDua,
  QuranSession,
  QuranKhatma,
  SettingsSubTabId,
  TabId,
  VoluntaryPrayerLog,
} from '../types';
import BackupSettingsTab from './settings/BackupSettingsTab';
import DashboardSectionsTab from './settings/DashboardSectionsTab';
import ThemeSettingsTab from './settings/ThemeSettingsTab';
import LocationSettingsTab from './settings/LocationSettingsTab';
import QadaSettingsTab from './settings/QadaSettingsTab';
import PrayerSettingsTab from './settings/PrayerSettingsTab';
import AdhanSettingsTab from './settings/AdhanSettingsTab';
import CalendarSettingsTab from './settings/CalendarSettingsTab';
import DuasSettingsTab from './settings/DuasSettingsTab';
import SmartNotificationsSettingsTab from './settings/SmartNotificationsSettingsTab';
import { safeSetItem, safeGetItem, safeGetJSON, safeSetJSON } from '../utils/storage';
import { resolveMuezzinId } from '../utils/muezzinResolver';
import { defaultMuezzins, archiveMuezzins } from '../utils/audioStorage';
import { APP_VERSION } from '../version';
import { getUnreadVersionStatus } from '../data/changelog';
import { getHijriDate, toArabicNumbers } from '../utils/hijri';
import { getDashboardSectionsConfig, DASHBOARD_SECTION_REGISTRY, DashboardSectionId } from './dashboard/dashboardSections';
import {
  getSmartNotificationsSettings,
  saveSmartNotificationsSettings,
} from '../domain/smartNotifications/smartNotificationService';
import { SettingExpandableCard } from './settings/ui/SettingExpandableCard';
import { SettingsProvider, SettingsFocusTarget } from './settings/SettingsContext';
import {
  MAX_PINNED_SETTINGS,
  PINNED_SETTINGS_STORAGE_KEY,
  PRESET_SNAPSHOT_STORAGE_KEY,
  PresetConfigSnapshot,
  SettingDirectoryEntry,
  SettingsPresetId,
  buildPresetState,
  togglePinnedSetting,
} from './settings/settingsDirectory';
import {
  PinnedFavoritesSection,
  QuickPresetsSection,
  SettingsSearchBar,
} from './settings/SettingsHubExtras';

interface MoreSettingsProps {
  subTab: SettingsSubTabId;
  setSubTab: React.Dispatch<React.SetStateAction<SettingsSubTabId>>;
  settings: AppSettings;
  setSettings: React.Dispatch<React.SetStateAction<AppSettings>>;
  pendingQadaPrayers: PendingQadaPrayer[];
  setPendingQadaPrayers: React.Dispatch<React.SetStateAction<PendingQadaPrayer[]>>;
  ramadanQada: RamadanQadaTracker;
  setRamadanQada: React.Dispatch<React.SetStateAction<RamadanQadaTracker>>;
  prayerLogs: Record<string, Record<string, PrayerLog>>;
  setPrayerLogs: React.Dispatch<React.SetStateAction<Record<string, Record<string, PrayerLog>>>>;
  voluntaryPrayerLogs?: VoluntaryPrayerLog[];
  setVoluntaryPrayerLogs?: React.Dispatch<React.SetStateAction<VoluntaryPrayerLog[]>>;
  fastingLogs: Record<string, { date: string; fasted: boolean; fastType: string }>;
  setFastingLogs: React.Dispatch<React.SetStateAction<Record<string, { date: string; fasted: boolean; fastType: string }>>>;
  quranSessions: QuranSession[];
  setQuranSessions: React.Dispatch<React.SetStateAction<QuranSession[]>>;
  khatmat: QuranKhatma[];
  setKhatmat: React.Dispatch<React.SetStateAction<QuranKhatma[]>>;
  dhikrLogs?: Record<string, Record<string, number>>;
  setDhikrLogs?: React.Dispatch<React.SetStateAction<Record<string, Record<string, number>>>>;
  customDuas: CustomDua[];
  setCustomDuas: React.Dispatch<React.SetStateAction<CustomDua[]>>;
  onNavigateTab?: (tab: TabId) => void;
  onOpenTourModal?: () => void;
  onOpenVersionModal?: () => void;
  onShareApp?: () => void;
  onInstallApp?: () => void;
  isInstalled?: boolean;
}

type ConsolidatedPageId = 'worship' | 'notifications' | 'appearance' | 'data';

interface ConsolidatedSectionMeta {
  id: ConsolidatedPageId;
  title: string;
  shortTitle: string;
  liveSummary: string;
  mergedItemsLabel: string;
  icon: React.ElementType;
  surfaceClass: string;
  iconClass: string;
  accentTextClass: string;
}

interface AppToolMeta {
  tab: TabId;
  title: string;
  subtitle: string;
  icon: React.ElementType;
  surfaceClass: string;
  iconClass: string;
}

const PAGE_ORDER: Record<'hub' | ConsolidatedPageId, number> = {
  hub: 0,
  worship: 1,
  notifications: 2,
  appearance: 3,
  data: 4,
};

const EXTRA_TOOLS: AppToolMeta[] = [
  {
    tab: 'alarms',
    title: 'منبهات العبادات',
    subtitle: 'تنبيهات مخصصة',
    icon: AlarmClock,
    surfaceClass: 'from-amber-500/[0.06] via-surface-card to-surface-card border-amber-500/25 hover:border-amber-500/60',
    iconClass: 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30',
  },
  {
    tab: 'diagnostics',
    title: 'تشخيص الأذان',
    subtitle: 'فحص المنبهات والبطارية',
    icon: Activity,
    surfaceClass: 'from-sky-500/[0.06] via-surface-card to-surface-card border-sky-500/25 hover:border-sky-500/60',
    iconClass: 'bg-sky-500/15 text-sky-700 dark:text-sky-300 border-sky-500/30',
  },
  {
    tab: 'moon',
    title: 'أطوار القمر',
    subtitle: 'منازل القمر الليلية',
    icon: Moon,
    surfaceClass: 'from-indigo-500/[0.06] via-surface-card to-surface-card border-indigo-500/25 hover:border-indigo-500/60',
    iconClass: 'bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border-indigo-500/30',
  },
  {
    tab: 'analytics',
    title: 'سجل الإتقان',
    subtitle: 'إحصاءات المتابعة',
    icon: BarChart3,
    surfaceClass: 'from-emerald-500/[0.06] via-surface-card to-surface-card border-emerald-500/25 hover:border-emerald-500/60',
    iconClass: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30',
  },
  {
    tab: 'widgets',
    title: 'أدوات الشاشة',
    subtitle: 'ودجت الرئيسية',
    icon: Smartphone,
    surfaceClass: 'from-violet-500/[0.06] via-surface-card to-surface-card border-violet-500/25 hover:border-violet-500/60',
    iconClass: 'bg-violet-500/15 text-violet-700 dark:text-violet-300 border-violet-500/30',
  },
];

const CALC_METHOD_SHORT: Record<string, string> = {
  Egypt: 'الهيئة المصرية',
  UmmAlQura: 'أم القرى',
  MWL: 'رابطة العالم',
  ISNA: 'أمريكا الشمالية',
  Karachi: 'كراتشي',
  Tehran: 'طهران',
  Gulf: 'الخليج',
};

interface ResolvedTarget {
  page: 'hub' | ConsolidatedPageId;
  worshipView: 'prayer_calendar' | 'location';
  notifView: 'adhan' | 'smartNotifications';
  dataView: 'qada_duas' | 'backup';
  anchorId: string | null;
}

function resolveSettingsTarget(subTab: SettingsSubTabId): ResolvedTarget {
  switch (subTab) {
    case 'hub':
      return {
        page: 'hub',
        worshipView: 'prayer_calendar',
        notifView: 'adhan',
        dataView: 'qada_duas',
        anchorId: null,
      };
    case 'location':
      return {
        page: 'worship',
        worshipView: 'location',
        notifView: 'adhan',
        dataView: 'qada_duas',
        anchorId: null,
      };
    case 'calendar':
      return {
        page: 'worship',
        worshipView: 'prayer_calendar',
        notifView: 'adhan',
        dataView: 'qada_duas',
        anchorId: 'settings-hijri-calendar',
      };
    case 'prayer':
    case 'worship':
      return {
        page: 'worship',
        worshipView: 'prayer_calendar',
        notifView: 'adhan',
        dataView: 'qada_duas',
        anchorId: null,
      };
    case 'smartNotifications':
      return {
        page: 'notifications',
        worshipView: 'prayer_calendar',
        notifView: 'smartNotifications',
        dataView: 'qada_duas',
        anchorId: null,
      };
    case 'adhan':
    case 'notifications':
      return {
        page: 'notifications',
        worshipView: 'prayer_calendar',
        notifView: 'adhan',
        dataView: 'qada_duas',
        anchorId: null,
      };
    case 'dashboard':
      return {
        page: 'appearance',
        worshipView: 'prayer_calendar',
        notifView: 'adhan',
        dataView: 'qada_duas',
        anchorId: 'settings-dashboard-sections',
      };
    case 'theme':
    case 'appearance':
      return {
        page: 'appearance',
        worshipView: 'prayer_calendar',
        notifView: 'adhan',
        dataView: 'qada_duas',
        anchorId: null,
      };
    case 'backup':
      return {
        page: 'data',
        worshipView: 'prayer_calendar',
        notifView: 'adhan',
        dataView: 'backup',
        anchorId: null,
      };
    case 'duas':
      return {
        page: 'data',
        worshipView: 'prayer_calendar',
        notifView: 'adhan',
        dataView: 'qada_duas',
        anchorId: 'settings-custom-duas',
      };
    case 'qada':
    case 'data':
      return {
        page: 'data',
        worshipView: 'prayer_calendar',
        notifView: 'adhan',
        dataView: 'qada_duas',
        anchorId: null,
      };
  }
}

export default function MoreSettings({
  subTab,
  setSubTab,
  settings,
  setSettings,
  pendingQadaPrayers,
  setPendingQadaPrayers,
  ramadanQada,
  setRamadanQada,
  prayerLogs,
  setPrayerLogs,
  voluntaryPrayerLogs,
  setVoluntaryPrayerLogs,
  fastingLogs,
  setFastingLogs,
  quranSessions,
  setQuranSessions,
  khatmat,
  setKhatmat,
  dhikrLogs,
  setDhikrLogs,
  customDuas,
  setCustomDuas,
  onNavigateTab,
  onOpenTourModal,
  onOpenVersionModal,
  onShareApp,
  onInstallApp,
  isInstalled,
}: MoreSettingsProps) {
  const [appModal, setAppModal] = useState<{ message: string; variant: AppModalVariant } | null>(null);

  const [fajrMuezzin, setFajrMuezzin] = useState(() => resolveMuezzinId('Fajr'));
  const [generalMuezzin, setGeneralMuezzin] = useState(() => resolveMuezzinId('Dhuhr'));
  const [audioVolume, setAudioVolume] = useState(() => {
    const saved = safeGetItem('salah_audio_volume');
    return saved ? parseFloat(saved) : 0.8;
  });
  const [autoPlayAthan, setAutoPlayAthan] = useState(() => safeGetItem('salah_auto_play_athan') !== 'false');
  const [searchQuery, setSearchQuery] = useState('');
  const [pinnedIds, setPinnedIds] = useState<string[]>(() => {
    const saved = safeGetJSON<string[]>(PINNED_SETTINGS_STORAGE_KEY, []);
    return Array.isArray(saved) ? saved.slice(0, MAX_PINNED_SETTINGS) : [];
  });
  const [pinNotice, setPinNotice] = useState<string | null>(null);
  const [enabledOnly, setEnabledOnly] = useState(false);
  const [focusTarget, setFocusTarget] = useState<SettingsFocusTarget | null>(null);
  const [presetSnapshot, setPresetSnapshot] = useState<PresetConfigSnapshot | null>(() =>
    safeGetJSON<PresetConfigSnapshot | null>(PRESET_SNAPSHOT_STORAGE_KEY, null)
  );
  const [smartSyncTick, setSmartSyncTick] = useState(0);

  useEffect(() => {
    safeSetItem('salah_fajr_muezzin', fajrMuezzin);
  }, [fajrMuezzin]);

  useEffect(() => {
    safeSetItem('salah_general_muezzin', generalMuezzin);
  }, [generalMuezzin]);

  useEffect(() => {
    safeSetItem('salah_audio_volume', audioVolume.toString());
  }, [audioVolume]);

  useEffect(() => {
    safeSetItem('salah_auto_play_athan', autoPlayAthan ? 'true' : 'false');
  }, [autoPlayAthan]);

  useEffect(() => {
    safeSetJSON(PINNED_SETTINGS_STORAGE_KEY, pinnedIds);
  }, [pinnedIds]);

  const handleTogglePin = (settingId: string) => {
    setPinnedIds((prev) => {
      const result = togglePinnedSetting(prev, settingId, MAX_PINNED_SETTINGS);
      if (result.status === 'limit_reached') {
        setPinNotice('يمكن تثبيت ٣ إعدادات كحد أقصى. ألغِ تثبيت أحدها لإضافة غيره.');
        window.setTimeout(() => setPinNotice(null), 3200);
      } else {
        setPinNotice(null);
      }
      return result.next;
    });
  };

  const handleJumpToEntry = (entry: SettingDirectoryEntry) => {
    setEnabledOnly(false);
    setSearchQuery('');
    setFocusTarget({ cardKey: entry.cardKey, nonce: Date.now() });
    setSubTab(entry.subTab);
  };

  const handleApplyPreset = (presetId: SettingsPresetId) => {
    const currentSmart = getSmartNotificationsSettings();
    const baseSnapshot: PresetConfigSnapshot = presetSnapshot ?? {
      presetId,
      savedAt: new Date().toISOString(),
      autoPlayAthan,
      audioVolume,
      adhanEnabled: { ...settings.adhanEnabled },
      notifyHijriMonthStart: settings.notifyHijriMonthStart !== false,
      smartNotifications: currentSmart,
    };

    const nextSnapshot: PresetConfigSnapshot = { ...baseSnapshot, presetId };
    const nextState = buildPresetState(presetId, {
      autoPlayAthan: baseSnapshot.autoPlayAthan,
      audioVolume: baseSnapshot.audioVolume,
      adhanEnabled: baseSnapshot.adhanEnabled,
      notifyHijriMonthStart: baseSnapshot.notifyHijriMonthStart,
      smartNotifications: baseSnapshot.smartNotifications,
    });

    setAutoPlayAthan(nextState.autoPlayAthan);
    setAudioVolume(nextState.audioVolume);
    setSettings((prev) => ({
      ...prev,
      adhanEnabled: nextState.adhanEnabled,
      notifyHijriMonthStart: nextState.notifyHijriMonthStart,
    }));
    saveSmartNotificationsSettings(nextState.smartNotifications);
    setPresetSnapshot(nextSnapshot);
    safeSetJSON(PRESET_SNAPSHOT_STORAGE_KEY, nextSnapshot);
    setSmartSyncTick((t) => t + 1);
  };

  const handleUndoPreset = () => {
    if (!presetSnapshot) return;
    setAutoPlayAthan(presetSnapshot.autoPlayAthan);
    setAudioVolume(presetSnapshot.audioVolume);
    setSettings((prev) => ({
      ...prev,
      adhanEnabled: presetSnapshot.adhanEnabled,
      notifyHijriMonthStart: presetSnapshot.notifyHijriMonthStart,
    }));
    saveSmartNotificationsSettings(presetSnapshot.smartNotifications);
    setPresetSnapshot(null);
    safeSetJSON(PRESET_SNAPSHOT_STORAGE_KEY, null);
    setSmartSyncTick((t) => t + 1);
  };

  const resolved = useMemo(() => resolveSettingsTarget(subTab), [subTab]);
  useEffect(() => {
    if (resolved.page === 'hub') {
      setEnabledOnly(false);
    }
  }, [resolved.page]);
  const prevPageRef = useRef<'hub' | ConsolidatedPageId>(resolved.page);
  const isSameConsolidatedPage = prevPageRef.current === resolved.page;
  const transitionAnimClass = useMemo(() => {
    const prevOrder = PAGE_ORDER[prevPageRef.current];
    const nextOrder = PAGE_ORDER[resolved.page];
    if (nextOrder > prevOrder) return 'hemmaty-page-enter-forward';
    if (nextOrder < prevOrder) return 'hemmaty-page-enter-back';
    return '';
  }, [resolved.page]);

  useEffect(() => {
    prevPageRef.current = resolved.page;
  }, [resolved.page]);

  // Smoothly scroll to requested anchor when arriving from a deep-link (e.g. calendar, dashboard, duas)
  useEffect(() => {
    if (!resolved.anchorId) return;
    const timer = window.setTimeout(() => {
      const el = document.getElementById(resolved.anchorId!);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 90);
    return () => window.clearTimeout(timer);
  }, [resolved.anchorId, subTab]);

  // Android hardware back inside settings sub-pages returns smoothly to the hub first
  useEffect(() => {
    if (resolved.page === 'hub') return;
    const handleAndroidBack = (e: Event) => {
      e.preventDefault();
      setSubTab('hub');
    };
    window.addEventListener('salah_android_back', handleAndroidBack);
    return () => window.removeEventListener('salah_android_back', handleAndroidBack);
  }, [resolved.page, setSubTab]);

  const isFemaleMode = settings.gender === 'female';
  const versionUnread = getUnreadVersionStatus().isNew;

  // 4 consolidated sections instead of 10 fragmented screens
  const consolidatedSections: ConsolidatedSectionMeta[] = useMemo(() => {
    const allMuezzins = [...defaultMuezzins, ...archiveMuezzins];
    const generalMuezzinName =
      allMuezzins.find((m) => m.id === generalMuezzin)?.name.split('—')[0].split('-')[0].trim() || 'الحصري';
    const madhabLabel = settings.madhab === 'hanafi' ? 'الحنفي' : 'الجمهور';
    const calcLabel = CALC_METHOD_SHORT[settings.calcMethod] || settings.calcMethod;

    const hijriToday = getHijriDate(new Date(), settings.hijriOffset);
    const themeLabel =
      settings.theme === 'dark' ? 'الليلي' : settings.theme === 'light' ? 'النهاري' : 'تلقائي';

    const sectionsCfg = getDashboardSectionsConfig();
    const toggleableKeys = (Object.keys(DASHBOARD_SECTION_REGISTRY) as DashboardSectionId[]).filter(
      (id) => !DASHBOARD_SECTION_REGISTRY[id].alwaysVisible
    );
    const enabledSectionsCount = toggleableKeys.filter(
      (id) => sectionsCfg[id] ?? DASHBOARD_SECTION_REGISTRY[id].defaultEnabled
    ).length;

    const smartNotifs = getSmartNotificationsSettings();
    const activeSmartCount = [
      smartNotifs.ongoingPrayerBar.enabled,
      smartNotifs.readingPortion.enabled,
      smartNotifs.listeningPortion.enabled,
      smartNotifs.contextualAdhkar.enabled,
    ].filter(Boolean).length;

    return [
      {
        id: 'worship',
        title: 'الصلاة والموقع والتقويم',
        shortTitle: 'الصلاة والموقع',
        liveSummary: `${settings.cityName || 'الإسكندرية'} · ${calcLabel} (${madhabLabel}) · ${toArabicNumbers(hijriToday.day)} ${hijriToday.monthName}`,
        mergedItemsLabel: 'المواقيت · الـ GPS · الهجري',
        icon: MapPin,
        surfaceClass: 'from-emerald-500/[0.08] via-surface-card to-surface-card border-emerald-500/25 hover:border-emerald-500/60',
        iconClass: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30',
        accentTextClass: 'text-emerald-700 dark:text-emerald-300',
      },
      {
        id: 'notifications',
        title: 'الأذان والإشعارات الذكية',
        shortTitle: 'الأذان والتنبيهات',
        liveSummary: `${generalMuezzinName} · ${autoPlayAthan ? 'تلقائي' : 'صامت'} · ${toArabicNumbers(activeSmartCount)}/٤ قنوات ذكية`,
        mergedItemsLabel: 'أصوات الأذان · الورد الذكي',
        icon: Volume2,
        surfaceClass: 'from-indigo-500/[0.08] via-surface-card to-surface-card border-indigo-500/25 hover:border-indigo-500/60',
        iconClass: 'bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border-indigo-500/30',
        accentTextClass: 'text-indigo-700 dark:text-indigo-300',
      },
      {
        id: 'appearance',
        title: 'المظهر والشاشة الرئيسية',
        shortTitle: 'المظهر والشاشة',
        liveSummary: `${themeLabel} · ${settings.clockStyle === 'analog' ? 'ساعة عقارب' : 'ساعة رقمية'} · ${toArabicNumbers(enabledSectionsCount)}/${toArabicNumbers(toggleableKeys.length)} أقسام`,
        mergedItemsLabel: 'السمة والساعة · بطاقات الرئيسية',
        icon: Palette,
        surfaceClass: 'from-violet-500/[0.08] via-surface-card to-surface-card border-violet-500/25 hover:border-violet-500/60',
        iconClass: 'bg-violet-500/15 text-violet-700 dark:text-violet-300 border-violet-500/30',
        accentTextClass: 'text-violet-700 dark:text-violet-300',
      },
      {
        id: 'data',
        title: 'سجلاتي والأدعية والنسخ',
        shortTitle: 'بياناتي والنسخ',
        liveSummary: `${toArabicNumbers(pendingQadaPrayers.length)} فائتة · ${toArabicNumbers(customDuas.length)} دعاء · نسخ احتياطي`,
        mergedItemsLabel: 'القضاء · الأدعية · استيراد وتصدير',
        icon: Database,
        surfaceClass: 'from-amber-500/[0.08] via-surface-card to-surface-card border-amber-500/25 hover:border-amber-500/60',
        iconClass: 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30',
        accentTextClass: 'text-amber-700 dark:text-amber-300',
      },
    ];
  }, [
    settings.calcMethod,
    settings.madhab,
    settings.cityName,
    settings.hijriOffset,
    settings.theme,
    settings.clockStyle,
    generalMuezzin,
    autoPlayAthan,
    pendingQadaPrayers.length,
    customDuas.length,
    smartSyncTick,
  ]);

  const activeSectionMeta = consolidatedSections.find((s) => s.id === resolved.page);

  return (
    <SettingsProvider
      value={{
        pinnedIds,
        onTogglePin: handleTogglePin,
        enabledOnly,
        setEnabledOnly,
        focusTarget,
        onClearFocus: () => setFocusTarget(null),
        maxPinned: MAX_PINNED_SETTINGS,
      }}
    >
    <div id="settings-root" className="w-full max-w-3xl mx-auto pb-16 sm:pb-12 text-right" dir="rtl">
      {resolved.page === 'hub' ? (
        <div key="settings-hub" className={`space-y-4 ${transitionAnimClass}`}>
          {/* Global Instant Settings Search */}
          <SettingsSearchBar
            query={searchQuery}
            onQueryChange={setSearchQuery}
            onSelectEntry={handleJumpToEntry}
          />

          {/* Top 3 Pinned Favorite Settings */}
          <PinnedFavoritesSection
            pinnedIds={pinnedIds}
            onSelectEntry={handleJumpToEntry}
            onUnpin={handleTogglePin}
            pinNotice={pinNotice}
          />

          {/* One-Tap Presets with Undo */}
          <QuickPresetsSection
            activePresetId={presetSnapshot?.presetId ?? null}
            onApplyPreset={handleApplyPreset}
            onUndoPreset={handleUndoPreset}
          />

          {/* Slim Hero Control Center + Direct Inline Toggles */}
          <div className="rounded-[var(--radius-card)] bg-gradient-to-bl from-emerald-500/[0.11] via-surface-card to-amber-500/[0.07] border border-emerald-500/25 p-4 shadow-sm space-y-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-[var(--radius-row)] bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30 flex items-center justify-center shrink-0">
                <Settings className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <h2 className="text-sm sm:text-base font-black text-text-primary leading-tight">
                  مركز الإعدادات والأدوات
                </h2>
                <p className="text-[11px] text-text-secondary mt-0.5">
                  ٤ أقسام رئيسية موحّدة لسهولة الوصول وسرعة التنقل.
                </p>
              </div>
            </div>

            {/* 2 Instant 1-Tap Expandable Quick Toggles */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 items-start">
              <SettingExpandableCard
                title="الوضع الفقهي"
                settingId="prayer:gender"
                ignoreEnabledFilter
                icon={UserCheck}
                iconClassName="bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/25"
                checked={isFemaleMode}
                onToggle={(checked) =>
                  setSettings((prev) => ({
                    ...prev,
                    gender: checked ? 'female' : 'male',
                  }))
                }
                toggleOnLabel="المرأة · الرخصة"
                toggleOffLabel="الرجل · عادي"
                toggleAriaLabel="تبديل الوضع الفقهي"
                description="عند تفعيل وضع المرأة، يتيح لكِ التطبيق تسجيل الأعذار الشرعية دون التأثير على سلاسل الإنجاز. وعند إيقافه يعمل بوضع الرجل (الجماعة والجمعة)."
              />

              <SettingExpandableCard
                title="الأذان التلقائي"
                settingId="adhan:autoPlay"
                ignoreEnabledFilter
                icon={autoPlayAthan ? Volume2 : VolumeX}
                iconClassName={
                  autoPlayAthan
                    ? 'bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border-indigo-500/25'
                    : 'bg-surface-raised text-text-muted border-line'
                }
                checked={autoPlayAthan}
                onToggle={setAutoPlayAthan}
                toggleActiveColor="bg-indigo-600"
                toggleOnLabel="تلقائي عند الوقت"
                toggleOffLabel="صامت · إشعار فقط"
                toggleAriaLabel="تبديل الأذان التلقائي"
                description="تشغيل صوت الأذان تلقائياً فور دخول وقت الصلاة. عند الإيقاف يصلك إشعار صامت فقط."
              />
            </div>
          </div>

          {/* 4 Consolidated Settings Sections */}
          <section className="space-y-2.5">
            <div className="flex items-center justify-between px-1">
              <h3 className="text-xs sm:text-sm font-black text-text-primary flex items-center gap-1.5">
                <Sliders className="w-4 h-4 text-accent-text shrink-0" />
                <span>أقسام الإعدادات الموحدة</span>
              </h3>
              <span className="text-[11px] font-bold text-text-muted tabular-nums">
                {toArabicNumbers(consolidatedSections.length)} أقسام شاملة
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {consolidatedSections.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSubTab(item.id)}
                    className={`min-h-[72px] p-3.5 rounded-[var(--radius-card)] bg-gradient-to-br border transition-all cursor-pointer flex items-center justify-between gap-3 text-right shadow-xs group active:scale-[0.99] ${item.surfaceClass}`}
                  >
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <div
                        className={`w-10 h-10 rounded-[var(--radius-row)] border flex items-center justify-center shrink-0 ${item.iconClass}`}
                      >
                        <Icon className="w-4.5 h-4.5" aria-hidden="true" />
                      </div>
                      <div className="min-w-0 flex-1 space-y-0.5">
                        <div className="text-xs sm:text-sm font-black text-text-primary truncate group-hover:text-accent-text transition-colors">
                          {item.title}
                        </div>
                        <div className="text-[11px] font-bold text-text-secondary truncate">
                          {item.liveSummary}
                        </div>
                        <div className="text-[10px] font-semibold text-text-muted truncate">
                          {item.mergedItemsLabel}
                        </div>
                      </div>
                    </div>
                    <ChevronLeft className={`w-4 h-4 shrink-0 ${item.accentTextClass}`} aria-hidden="true" />
                  </button>
                );
              })}
            </div>
          </section>

          {/* Extra App Tools */}
          {onNavigateTab && (
            <section className="space-y-2.5">
              <div className="flex items-center justify-between px-1">
                <h3 className="text-xs sm:text-sm font-black text-text-primary flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
                  <span>أدوات همّتي المساعدة</span>
                </h3>
                <span className="text-[11px] font-bold text-text-muted tabular-nums">
                  {toArabicNumbers(EXTRA_TOOLS.length)} أدوات
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {EXTRA_TOOLS.map((tool) => {
                  const Icon = tool.icon;
                  return (
                    <button
                      key={tool.tab}
                      type="button"
                      onClick={() => onNavigateTab(tool.tab)}
                      className={`min-h-12 p-3 rounded-[var(--radius-row)] bg-gradient-to-br border transition-all cursor-pointer flex items-center justify-between gap-2.5 text-right shadow-xs active:scale-[0.99] ${tool.surfaceClass}`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0 flex-1">
                        <div
                          className={`w-9 h-9 rounded-[var(--radius-row)] border flex items-center justify-center shrink-0 ${tool.iconClass}`}
                        >
                          <Icon className="w-4 h-4" aria-hidden="true" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="text-xs sm:text-sm font-black text-text-primary truncate">
                            {tool.title}
                          </div>
                          <div className="text-[11px] text-text-secondary truncate">
                            {tool.subtitle}
                          </div>
                        </div>
                      </div>
                      <ChevronLeft className="w-4 h-4 text-text-muted shrink-0" aria-hidden="true" />
                    </button>
                  );
                })}
              </div>
            </section>
          )}

          {/* Compact Help, Share, Install & Version Footer Card */}
          <section className="bg-surface-card rounded-[var(--radius-card)] border border-line divide-y divide-line overflow-hidden shadow-xs">
            {onOpenTourModal && (
              <button
                type="button"
                onClick={onOpenTourModal}
                className="w-full min-h-11 px-3.5 py-2.5 flex items-center justify-between gap-2.5 text-right hover:bg-surface-raised transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="w-8 h-8 rounded-[var(--radius-row)] bg-sky-500/12 text-sky-700 dark:text-sky-300 border border-sky-500/25 flex items-center justify-center shrink-0">
                    <Lightbulb className="w-4 h-4" aria-hidden="true" />
                  </span>
                  <span className="text-xs font-black text-text-primary truncate">دليل وجولة مزايا همّتي</span>
                </div>
                <ChevronLeft className="w-4 h-4 text-text-muted shrink-0" aria-hidden="true" />
              </button>
            )}

            {onShareApp && (
              <button
                type="button"
                onClick={onShareApp}
                className="w-full min-h-11 px-3.5 py-2.5 flex items-center justify-between gap-2.5 text-right hover:bg-surface-raised transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="w-8 h-8 rounded-[var(--radius-row)] bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 border border-emerald-500/25 flex items-center justify-center shrink-0">
                    <Share2 className="w-4 h-4" aria-hidden="true" />
                  </span>
                  <span className="text-xs font-black text-text-primary truncate">مشاركة التطبيق مع الأصدقاء</span>
                </div>
                <ChevronLeft className="w-4 h-4 text-text-muted shrink-0" aria-hidden="true" />
              </button>
            )}

            {!isInstalled && onInstallApp && (
              <button
                type="button"
                onClick={onInstallApp}
                className="w-full min-h-11 px-3.5 py-2.5 flex items-center justify-between gap-2.5 text-right hover:bg-surface-raised transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="w-8 h-8 rounded-[var(--radius-row)] bg-amber-500/12 text-amber-700 dark:text-amber-300 border border-amber-500/25 flex items-center justify-center shrink-0">
                    <Download className="w-4 h-4" aria-hidden="true" />
                  </span>
                  <span className="text-xs font-black text-text-primary truncate">تثبيت التطبيق للعمل أوفلاين</span>
                </div>
                <ChevronLeft className="w-4 h-4 text-text-muted shrink-0" aria-hidden="true" />
              </button>
            )}

            {onOpenVersionModal && (
              <button
                type="button"
                onClick={onOpenVersionModal}
                className="w-full min-h-11 px-3.5 py-2.5 flex items-center justify-between gap-2.5 text-right hover:bg-surface-raised transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="w-8 h-8 rounded-[var(--radius-row)] bg-amber-500/12 text-amber-700 dark:text-amber-300 border border-amber-500/25 flex items-center justify-center shrink-0">
                    <Sparkles className="w-4 h-4" aria-hidden="true" />
                  </span>
                  <span className="text-xs font-black text-text-primary tabular-nums truncate">
                    تفاصيل الإصدار · v{APP_VERSION.version} (بناء {APP_VERSION.buildNumber})
                  </span>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {versionUnread && (
                    <span className="text-[11px] font-black text-amber-700 dark:text-amber-300">جديد</span>
                  )}
                  <ChevronLeft className="w-4 h-4 text-text-muted shrink-0" aria-hidden="true" />
                </div>
              </button>
            )}
          </section>
        </div>
      ) : (
        <div key={`settings-section-${resolved.page}`} className={`space-y-4 ${transitionAnimClass}`}>
          {/* Persistent 1-Tap Category Navigation Strip (jump directly between all 4 settings sections) */}
          <div className="sticky top-[56px] z-20 bg-surface-page/95 backdrop-blur-md pt-1 pb-2 -mx-1 px-1">
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar p-1.5 rounded-[var(--radius-card)] bg-surface-card border border-line shadow-xs">
              <button
                type="button"
                onClick={() => setSubTab('hub')}
                className="min-h-10 px-2.5 py-1.5 rounded-[var(--radius-row)] bg-surface-raised hover:bg-surface-page border border-line text-xs font-black text-text-primary flex items-center gap-1 cursor-pointer transition-colors shrink-0 whitespace-nowrap"
                aria-label="العودة إلى مركز الإعدادات"
              >
                <ChevronRight className="w-4 h-4 text-accent-text shrink-0" />
                <span>الكل</span>
              </button>

              <div className="w-px h-5 bg-line shrink-0" aria-hidden="true" />

              {consolidatedSections.map((section) => {
                const Icon = section.icon;
                const isActive = resolved.page === section.id;
                return (
                  <button
                    key={section.id}
                    type="button"
                    onClick={() => setSubTab(section.id)}
                    aria-current={isActive ? 'page' : undefined}
                    className={`min-h-10 px-3 py-1.5 rounded-[var(--radius-row)] text-xs font-black flex items-center gap-1.5 cursor-pointer transition-colors shrink-0 whitespace-nowrap ${
                      isActive
                        ? 'bg-accent text-white shadow-xs'
                        : 'text-text-secondary hover:text-text-primary hover:bg-surface-raised'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>{section.shortTitle}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Active Page Header + Sub-Section Switcher (scrolls naturally to preserve viewport height) */}
          {activeSectionMeta && (
            <div className="px-1 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    className={`w-9 h-9 rounded-[var(--radius-row)] border flex items-center justify-center shrink-0 ${activeSectionMeta.iconClass}`}
                  >
                    <activeSectionMeta.icon className="w-4.5 h-4.5" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <h2 className="text-sm sm:text-base font-black text-text-primary truncate">
                      {activeSectionMeta.title}
                    </h2>
                    <p className="text-[11px] font-medium text-text-muted truncate">
                      {activeSectionMeta.mergedItemsLabel}
                    </p>
                  </div>
                </div>
              </div>

              {/* Inner segmented switchers for multi-part consolidated sections */}
              {resolved.page === 'worship' && (
                <div className="grid grid-cols-2 gap-1.5 p-1 rounded-[var(--radius-row)] bg-surface-raised border border-line">
                  <button
                    type="button"
                    onClick={() => setSubTab('prayer')}
                    className={`min-h-10 min-w-0 px-2.5 py-1.5 rounded-[var(--radius-row)] text-[11.5px] sm:text-xs font-black transition-colors cursor-pointer truncate ${
                      resolved.worshipView === 'prayer_calendar'
                        ? 'bg-surface-card text-accent-text shadow-xs border border-line'
                        : 'text-text-secondary hover:text-text-primary'
                    }`}
                  >
                    المواقيت والتقويم
                  </button>
                  <button
                    type="button"
                    onClick={() => setSubTab('location')}
                    className={`min-h-10 min-w-0 px-2.5 py-1.5 rounded-[var(--radius-row)] text-[11.5px] sm:text-xs font-black transition-colors cursor-pointer truncate ${
                      resolved.worshipView === 'location'
                        ? 'bg-surface-card text-accent-text shadow-xs border border-line'
                        : 'text-text-secondary hover:text-text-primary'
                    }`}
                  >
                    الموقع والـ GPS
                  </button>
                </div>
              )}

              {resolved.page === 'notifications' && (
                <div className="grid grid-cols-2 gap-1.5 p-1 rounded-[var(--radius-row)] bg-surface-raised border border-line">
                  <button
                    type="button"
                    onClick={() => setSubTab('adhan')}
                    className={`min-h-10 min-w-0 px-2.5 py-1.5 rounded-[var(--radius-row)] text-[11.5px] sm:text-xs font-black transition-colors cursor-pointer truncate ${
                      resolved.notifView === 'adhan'
                        ? 'bg-surface-card text-accent-text shadow-xs border border-line'
                        : 'text-text-secondary hover:text-text-primary'
                    }`}
                  >
                    الأذان والمؤذنون
                  </button>
                  <button
                    type="button"
                    onClick={() => setSubTab('smartNotifications')}
                    className={`min-h-10 min-w-0 px-2.5 py-1.5 rounded-[var(--radius-row)] text-[11.5px] sm:text-xs font-black transition-colors cursor-pointer truncate ${
                      resolved.notifView === 'smartNotifications'
                        ? 'bg-surface-card text-accent-text shadow-xs border border-line'
                        : 'text-text-secondary hover:text-text-primary'
                    }`}
                  >
                    الإشعارات الذكية
                  </button>
                </div>
              )}

              {resolved.page === 'data' && (
                <div className="grid grid-cols-2 gap-1.5 p-1 rounded-[var(--radius-row)] bg-surface-raised border border-line">
                  <button
                    type="button"
                    onClick={() => setSubTab('qada')}
                    className={`min-h-10 min-w-0 px-2.5 py-1.5 rounded-[var(--radius-row)] text-[11.5px] sm:text-xs font-black transition-colors cursor-pointer truncate ${
                      resolved.dataView === 'qada_duas'
                        ? 'bg-surface-card text-accent-text shadow-xs border border-line'
                        : 'text-text-secondary hover:text-text-primary'
                    }`}
                  >
                    القضاء والأدعية
                  </button>
                  <button
                    type="button"
                    onClick={() => setSubTab('backup')}
                    className={`min-h-10 min-w-0 px-2.5 py-1.5 rounded-[var(--radius-row)] text-[11.5px] sm:text-xs font-black transition-colors cursor-pointer truncate ${
                      resolved.dataView === 'backup'
                        ? 'bg-surface-card text-accent-text shadow-xs border border-line'
                        : 'text-text-secondary hover:text-text-primary'
                    }`}
                  >
                    النسخ الاحتياطي
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Consolidated Page Body */}
          {resolved.page === 'worship' && (
            <div
              key={`worship-${resolved.worshipView}`}
              className={`space-y-4 ${isSameConsolidatedPage ? 'hemmaty-page-enter-up' : ''}`}
            >
              {resolved.worshipView === 'prayer_calendar' ? (
                <>
                  <PrayerSettingsTab settings={settings} setSettings={setSettings} embedded />
                  <CalendarSettingsTab settings={settings} setSettings={setSettings} embedded />
                </>
              ) : (
                <LocationSettingsTab
                  settings={settings}
                  setSettings={setSettings}
                  setAppModal={setAppModal}
                  embedded
                />
              )}
            </div>
          )}

          {resolved.page === 'notifications' && (
            <div
              key={`notifications-${resolved.notifView}`}
              className={`space-y-4 ${isSameConsolidatedPage ? 'hemmaty-page-enter-up' : ''}`}
            >
              {resolved.notifView === 'adhan' ? (
                <AdhanSettingsTab
                  settings={settings}
                  setSettings={setSettings}
                  fajrMuezzin={fajrMuezzin}
                  setFajrMuezzin={setFajrMuezzin}
                  generalMuezzin={generalMuezzin}
                  setGeneralMuezzin={setGeneralMuezzin}
                  audioVolume={audioVolume}
                  setAudioVolume={setAudioVolume}
                  autoPlayAthan={autoPlayAthan}
                  setAutoPlayAthan={setAutoPlayAthan}
                  setAppModal={setAppModal}
                  embedded
                />
              ) : (
                <SmartNotificationsSettingsTab embedded />
              )}
            </div>
          )}

          {resolved.page === 'appearance' && (
            <div className="space-y-4">
              <ThemeSettingsTab settings={settings} setSettings={setSettings} embedded />
              <DashboardSectionsTab embedded />
            </div>
          )}

          {resolved.page === 'data' && (
            <div
              key={`data-${resolved.dataView}`}
              className={`space-y-4 ${isSameConsolidatedPage ? 'hemmaty-page-enter-up' : ''}`}
            >
              {resolved.dataView === 'qada_duas' ? (
                <>
                  <QadaSettingsTab
                    ramadanQada={ramadanQada}
                    setRamadanQada={setRamadanQada}
                    setFastingLogs={setFastingLogs}
                    pendingQadaPrayers={pendingQadaPrayers}
                    setPendingQadaPrayers={setPendingQadaPrayers}
                    setAppModal={setAppModal}
                    embedded
                  />
                  <DuasSettingsTab customDuas={customDuas} setCustomDuas={setCustomDuas} embedded />
                </>
              ) : (
                <BackupSettingsTab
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
                  fajrMuezzin={fajrMuezzin}
                  setFajrMuezzin={setFajrMuezzin}
                  generalMuezzin={generalMuezzin}
                  setGeneralMuezzin={setGeneralMuezzin}
                  audioVolume={audioVolume}
                  embedded
                />
              )}
            </div>
          )}
        </div>
      )}

      {appModal && (
        <AppModal
          message={appModal.message}
          variant={appModal.variant}
          onClose={() => setAppModal(null)}
        />
      )}
    </div>
    </SettingsProvider>
  );
}
