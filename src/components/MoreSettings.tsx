/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Activity,
  AlarmClock,
  BarChart3,
  Bell,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Clock,
  Download,
  Heart,
  LayoutGrid,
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
import { safeSetItem, safeGetItem } from '../utils/storage';
import { resolveMuezzinId } from '../utils/muezzinResolver';
import { defaultMuezzins, archiveMuezzins } from '../utils/audioStorage';
import { APP_VERSION } from '../version';
import { getUnreadVersionStatus } from '../data/changelog';
import { getHijriDate, toArabicNumbers } from '../utils/hijri';
import { getDashboardSectionsConfig, DASHBOARD_SECTION_REGISTRY, DashboardSectionId } from './dashboard/dashboardSections';
import { getSmartNotificationsSettings } from '../domain/smartNotifications/smartNotificationService';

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
  onOpenQuickSettings?: () => void;
  onOpenTourModal?: () => void;
  onOpenVersionModal?: () => void;
  onShareApp?: () => void;
  onInstallApp?: () => void;
  isInstalled?: boolean;
}

type SettingsGroupId = 'worship' | 'appearance' | 'data_tools';

interface SettingCardMeta {
  id: Exclude<SettingsSubTabId, 'hub'>;
  group: SettingsGroupId;
  title: string;
  liveSummary: string;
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

const GROUP_LABELS: Record<SettingsGroupId, { title: string; icon: React.ElementType; iconColor: string }> = {
  worship: { title: 'الصلاة والمواقيت', icon: Sliders, iconColor: 'text-emerald-600 dark:text-emerald-400' },
  appearance: { title: 'المظهر والتنبيهات', icon: Palette, iconColor: 'text-violet-600 dark:text-violet-400' },
  data_tools: { title: 'بياناتي وأدوات المتابعة', icon: Sparkles, iconColor: 'text-amber-600 dark:text-amber-400' },
};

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

  const isFemaleMode = settings.gender === 'female';
  const versionUnread = getUnreadVersionStatus().isNew;

  // Live summaries for every settings card
  const settingsMetaList: SettingCardMeta[] = useMemo(() => {
    const allMuezzins = [...defaultMuezzins, ...archiveMuezzins];
    const generalMuezzinName =
      allMuezzins.find((m) => m.id === generalMuezzin)?.name.split('—')[0].split('-')[0].trim() || 'الحصري';
    const madhabLabel = settings.madhab === 'hanafi' ? 'الحنفي' : 'الجمهور';
    const calcLabel = CALC_METHOD_SHORT[settings.calcMethod] || settings.calcMethod;

    const hijriToday = getHijriDate(new Date(), settings.hijriOffset);
    const hijriOffsetLabel =
      settings.hijriOffset === 0
        ? 'قياسي'
        : `${settings.hijriOffset > 0 ? '+' : ''}${toArabicNumbers(settings.hijriOffset)} ي`;

    const themeLabel =
      settings.theme === 'dark' ? 'الليلي' : settings.theme === 'light' ? 'النهاري' : 'تلقائي';
    const clockLabel = settings.clockStyle === 'analog' ? 'عقارب' : 'رقمية';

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
        id: 'prayer',
        group: 'worship',
        title: 'الصلاة والمذهب',
        liveSummary: `${calcLabel} · ${madhabLabel}`,
        icon: Sliders,
        surfaceClass: 'from-emerald-500/[0.07] via-surface-card to-surface-card border-emerald-500/25 hover:border-emerald-500/60',
        iconClass: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30',
        accentTextClass: 'text-emerald-700 dark:text-emerald-300',
      },
      {
        id: 'adhan',
        group: 'worship',
        title: 'أصوات الأذان',
        liveSummary: `${generalMuezzinName} · ${autoPlayAthan ? 'تلقائي' : 'صامت'}`,
        icon: Volume2,
        surfaceClass: 'from-indigo-500/[0.07] via-surface-card to-surface-card border-indigo-500/25 hover:border-indigo-500/60',
        iconClass: 'bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border-indigo-500/30',
        accentTextClass: 'text-indigo-700 dark:text-indigo-300',
      },
      {
        id: 'location',
        group: 'worship',
        title: 'الموقع والـ GPS',
        liveSummary: settings.cityName || 'الإسكندرية',
        icon: MapPin,
        surfaceClass: 'from-sky-500/[0.07] via-surface-card to-surface-card border-sky-500/25 hover:border-sky-500/60',
        iconClass: 'bg-sky-500/15 text-sky-700 dark:text-sky-300 border-sky-500/30',
        accentTextClass: 'text-sky-700 dark:text-sky-300',
      },
      {
        id: 'calendar',
        group: 'worship',
        title: 'التقويم الهجري',
        liveSummary: `${toArabicNumbers(hijriToday.day)} ${hijriToday.monthName} (${hijriOffsetLabel})`,
        icon: Calendar,
        surfaceClass: 'from-amber-500/[0.07] via-surface-card to-surface-card border-amber-500/25 hover:border-amber-500/60',
        iconClass: 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30',
        accentTextClass: 'text-amber-700 dark:text-amber-300',
      },
      {
        id: 'qada',
        group: 'worship',
        title: 'سجل القضاء',
        liveSummary: `${toArabicNumbers(pendingQadaPrayers.length)} صلاة · ${toArabicNumbers(ramadanQada.daysOwed)} صيام`,
        icon: Clock,
        surfaceClass: 'from-rose-500/[0.07] via-surface-card to-surface-card border-rose-500/25 hover:border-rose-500/60',
        iconClass: 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/30',
        accentTextClass: 'text-rose-700 dark:text-rose-300',
      },
      {
        id: 'theme',
        group: 'appearance',
        title: 'المظهر والساعة',
        liveSummary: `${themeLabel} · ساعة ${clockLabel}`,
        icon: Palette,
        surfaceClass: 'from-violet-500/[0.07] via-surface-card to-surface-card border-violet-500/25 hover:border-violet-500/60',
        iconClass: 'bg-violet-500/15 text-violet-700 dark:text-violet-300 border-violet-500/30',
        accentTextClass: 'text-violet-700 dark:text-violet-300',
      },
      {
        id: 'dashboard',
        group: 'appearance',
        title: 'الشاشة الرئيسية',
        liveSummary: `${toArabicNumbers(enabledSectionsCount)} من ${toArabicNumbers(toggleableKeys.length)} أقسام مفعلة`,
        icon: LayoutGrid,
        surfaceClass: 'from-teal-500/[0.07] via-surface-card to-surface-card border-teal-500/25 hover:border-teal-500/60',
        iconClass: 'bg-teal-500/15 text-teal-700 dark:text-teal-300 border-teal-500/30',
        accentTextClass: 'text-teal-700 dark:text-teal-300',
      },
      {
        id: 'smartNotifications',
        group: 'appearance',
        title: 'الإشعارات الذكية',
        liveSummary: `${toArabicNumbers(activeSmartCount)} من ٤ قنوات مفعلة`,
        icon: Bell,
        surfaceClass: 'from-amber-500/[0.07] via-surface-card to-surface-card border-amber-500/25 hover:border-amber-500/60',
        iconClass: 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30',
        accentTextClass: 'text-amber-700 dark:text-amber-300',
      },
      {
        id: 'duas',
        group: 'data_tools',
        title: 'الأدعية المخصصة',
        liveSummary: `${toArabicNumbers(customDuas.length)} دعاء محفوظ`,
        icon: Heart,
        surfaceClass: 'from-sky-500/[0.07] via-surface-card to-surface-card border-sky-500/25 hover:border-sky-500/60',
        iconClass: 'bg-sky-500/15 text-sky-700 dark:text-sky-300 border-sky-500/30',
        accentTextClass: 'text-sky-700 dark:text-sky-300',
      },
      {
        id: 'backup',
        group: 'data_tools',
        title: 'النسخ الاحتياطي',
        liveSummary: 'حفظ واسترجاع السجلات',
        icon: RotateCcw,
        surfaceClass: 'from-emerald-500/[0.07] via-surface-card to-surface-card border-emerald-500/25 hover:border-emerald-500/60',
        iconClass: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30',
        accentTextClass: 'text-emerald-700 dark:text-emerald-300',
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
    ramadanQada.daysOwed,
    customDuas.length,
  ]);

  const activeMeta = settingsMetaList.find((item) => item.id === subTab);

  const renderSettingCard = (item: SettingCardMeta) => {
    const Icon = item.icon;
    return (
      <button
        key={item.id}
        type="button"
        onClick={() => setSubTab(item.id)}
        className={`p-3 rounded-[var(--radius-row)] bg-gradient-to-br border transition-all cursor-pointer flex items-center justify-between gap-2.5 text-right shadow-xs group ${item.surfaceClass}`}
      >
        <div className="flex items-center gap-2.5 min-w-0 flex-1">
          <div
            className={`w-9 h-9 rounded-[var(--radius-row)] border flex items-center justify-center shrink-0 ${item.iconClass}`}
          >
            <Icon className="w-4 h-4" aria-hidden="true" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-xs sm:text-sm font-black text-text-primary truncate group-hover:text-accent-text transition-colors">
              {item.title}
            </div>
            <div className="text-[11px] font-bold text-text-secondary truncate">
              {item.liveSummary}
            </div>
          </div>
        </div>
        <ChevronLeft className={`w-4 h-4 shrink-0 ${item.accentTextClass}`} aria-hidden="true" />
      </button>
    );
  };

  return (
    <div id="settings-root" className="w-full max-w-3xl mx-auto pb-8 text-right" dir="rtl">
      <AnimatePresence mode="wait" initial={false}>
        {subTab === 'hub' ? (
          <motion.div
            key="settings-hub"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
            className="space-y-4"
          >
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
                    إعدادات موحدة بلا تكرار مع تبديل فوري لأهم الخيارات اليومية.
                  </p>
                </div>
              </div>

              {/* 2 Instant 1-Tap Quick Toggles */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setSettings((prev) => ({
                      ...prev,
                      gender: prev.gender === 'female' ? 'male' : 'female',
                    }))
                  }
                  className="min-h-11 px-3 py-2 rounded-[var(--radius-row)] bg-surface-card/90 border border-line hover:border-emerald-500/50 transition-colors cursor-pointer flex items-center justify-between gap-2 text-right"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="w-8 h-8 rounded-[var(--radius-row)] bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/25 flex items-center justify-center shrink-0">
                      <UserCheck className="w-4 h-4" />
                    </span>
                    <div className="min-w-0">
                      <div className="text-xs font-black text-text-primary truncate">
                        الوضع الفقهي
                      </div>
                      <div className="text-[11px] text-text-secondary truncate">
                        {isFemaleMode ? 'المرأة (الرخصة مفعلة)' : 'الرجل (الجماعة والجمعة)'}
                      </div>
                    </div>
                  </div>
                  <span className="px-2 py-0.5 rounded-md bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 border border-emerald-500/25 text-[11px] font-black shrink-0">
                    تبديل
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setAutoPlayAthan((prev) => !prev)}
                  className="min-h-11 px-3 py-2 rounded-[var(--radius-row)] bg-surface-card/90 border border-line hover:border-indigo-500/50 transition-colors cursor-pointer flex items-center justify-between gap-2 text-right"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className={`w-8 h-8 rounded-[var(--radius-row)] border flex items-center justify-center shrink-0 ${
                        autoPlayAthan
                          ? 'bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border-indigo-500/25'
                          : 'bg-surface-raised text-text-muted border-line'
                      }`}
                    >
                      {autoPlayAthan ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
                    </span>
                    <div className="min-w-0">
                      <div className="text-xs font-black text-text-primary truncate">
                        الأذان التلقائي
                      </div>
                      <div className="text-[11px] text-text-secondary truncate">
                        {autoPlayAthan ? 'يعمل تلقائياً عند الوقت' : 'صامت (إشعار فقط)'}
                      </div>
                    </div>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded-md border text-[11px] font-black shrink-0 ${
                      autoPlayAthan
                        ? 'bg-indigo-500/12 text-indigo-700 dark:text-indigo-300 border-indigo-500/25'
                        : 'bg-surface-raised text-text-muted border-line'
                    }`}
                  >
                    {autoPlayAthan ? 'مفعل' : 'متوقف'}
                  </span>
                </button>
              </div>
            </div>

            {/* Group 1: Worship & Prayer Times */}
            {(['worship', 'appearance'] as SettingsGroupId[]).map((groupId) => {
              const groupInfo = GROUP_LABELS[groupId];
              const GroupIcon = groupInfo.icon;
              const groupItems = settingsMetaList.filter((item) => item.group === groupId);

              return (
                <section key={groupId} className="space-y-2.5">
                  <div className="flex items-center justify-between px-1">
                    <h3 className="text-xs sm:text-sm font-black text-text-primary flex items-center gap-1.5">
                      <GroupIcon className={`w-4 h-4 shrink-0 ${groupInfo.iconColor}`} />
                      <span>{groupInfo.title}</span>
                    </h3>
                    <span className="text-[11px] font-bold text-text-muted tabular-nums">
                      {toArabicNumbers(groupItems.length)} أقسام
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {groupItems.map(renderSettingCard)}
                  </div>
                </section>
              );
            })}

            {/* Group 3: Personal Data & Extra Tools Combined */}
            <section className="space-y-2.5">
              <div className="flex items-center justify-between px-1">
                <h3 className="text-xs sm:text-sm font-black text-text-primary flex items-center gap-1.5">
                  <Sparkles className={`w-4 h-4 shrink-0 ${GROUP_LABELS.data_tools.iconColor}`} />
                  <span>{GROUP_LABELS.data_tools.title}</span>
                </h3>
                <span className="text-[11px] font-bold text-text-muted tabular-nums">
                  {toArabicNumbers(2 + (onNavigateTab ? EXTRA_TOOLS.length : 0))} عناصر
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {settingsMetaList.filter((item) => item.group === 'data_tools').map(renderSettingCard)}

                {onNavigateTab &&
                  EXTRA_TOOLS.map((tool) => {
                    const Icon = tool.icon;
                    return (
                      <button
                        key={tool.tab}
                        type="button"
                        onClick={() => onNavigateTab(tool.tab)}
                        className={`p-3 rounded-[var(--radius-row)] bg-gradient-to-br border transition-all cursor-pointer flex items-center justify-between gap-2.5 text-right shadow-xs ${tool.surfaceClass}`}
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
          </motion.div>
        ) : (
          <motion.div
            key={`settings-sub-${subTab}`}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 10 }}
            transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
            className="space-y-4"
          >
            {/* Slim Return Bar (Zero double-header duplication) */}
            <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-[var(--radius-row)] bg-surface-card border border-line shadow-xs">
              <button
                type="button"
                onClick={() => setSubTab('hub')}
                className="min-h-9 px-2.5 py-1 rounded-[var(--radius-row)] bg-surface-raised hover:bg-surface-page border border-line text-xs font-black text-text-primary flex items-center gap-1 cursor-pointer transition-colors shrink-0"
              >
                <ChevronRight className="w-4 h-4 text-accent-text shrink-0" />
                <span>كل الإعدادات</span>
              </button>

              {activeMeta && (
                <span className="text-[11px] font-bold text-text-muted truncate">
                  {GROUP_LABELS[activeMeta.group].title}
                </span>
              )}
            </div>

            {subTab === 'smartNotifications' && <SmartNotificationsSettingsTab />}

            {subTab === 'prayer' && (
              <PrayerSettingsTab settings={settings} setSettings={setSettings} />
            )}

            {subTab === 'adhan' && (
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
              />
            )}

            {subTab === 'calendar' && (
              <CalendarSettingsTab settings={settings} setSettings={setSettings} />
            )}

            {subTab === 'theme' && (
              <ThemeSettingsTab settings={settings} setSettings={setSettings} />
            )}

            {subTab === 'location' && (
              <LocationSettingsTab
                settings={settings}
                setSettings={setSettings}
                setAppModal={setAppModal}
              />
            )}

            {subTab === 'qada' && (
              <QadaSettingsTab
                ramadanQada={ramadanQada}
                setRamadanQada={setRamadanQada}
                setFastingLogs={setFastingLogs}
                pendingQadaPrayers={pendingQadaPrayers}
                setPendingQadaPrayers={setPendingQadaPrayers}
                setAppModal={setAppModal}
              />
            )}

            {subTab === 'duas' && (
              <DuasSettingsTab customDuas={customDuas} setCustomDuas={setCustomDuas} />
            )}

            {subTab === 'backup' && (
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
              />
            )}

            {subTab === 'dashboard' && <DashboardSectionsTab />}
          </motion.div>
        )}
      </AnimatePresence>

      {appModal && (
        <AppModal
          message={appModal.message}
          variant={appModal.variant}
          onClose={() => setAppModal(null)}
        />
      )}
    </div>
  );
}
