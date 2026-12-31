/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { useAuthoritativeClock } from '../../hooks/useAuthoritativeClock';
import { 
  AppSettings, 
  PendingQadaPrayer, 
  PrayerLog, 
  PrayerName, 
  PrayerStatus, 
  ClockFace, 
  VoluntaryPrayerLog, 
} from '../../types';
import { calculatePrayerTimes, getArabicPrayerName, getTimezoneOffsetForLocation } from '../../utils/prayerCalc';
import { getHijriDate, toArabicNumbers } from '../../utils/hijri';
import { getDateFromPrayerDay, formatDateKey } from '../../utils/prayerDayBoundary';
import { trackFeatureCompletion } from '../../utils/analyticsStorage';
import { safeUUID } from '../../utils/uuid';
import { safeSetItem, safeGetItem } from '../../utils/storage';
import { resolveMuezzinId } from '../../utils/muezzinResolver';
import { 
  defaultMuezzins, 
  getCustomAudios, 
  archiveMuezzins,
  getDownloadedTrackIds,
} from '../../utils/audioStorage';
import { FIVE_DAILY_PRAYERS } from './prayerUtils';
import { logPrayerStatus, setSunnahRakahs, updateNafilah } from '../../domain/worshipLogging';
import { getProhibitedPrayerWindows } from '../../utils/prohibitedPrayerWindows';

export type SubTab = 'times' | 'worship';

export interface UsePrayerManagerLogicProps {
  settings: AppSettings;
  prayerLogs: Record<string, Record<string, PrayerLog>>;
  setPrayerLogs: React.Dispatch<React.SetStateAction<Record<string, Record<string, PrayerLog>>>>;
  pendingQadaPrayers: PendingQadaPrayer[];
  setPendingQadaPrayers: React.Dispatch<React.SetStateAction<PendingQadaPrayer[]>>;
  voluntaryPrayerLogs?: VoluntaryPrayerLog[];
  setVoluntaryPrayerLogs?: React.Dispatch<React.SetStateAction<VoluntaryPrayerLog[]>>;
}

export function usePrayerManagerLogic({
  settings,
  prayerLogs,
  setPrayerLogs,
  pendingQadaPrayers,
  setPendingQadaPrayers,
  voluntaryPrayerLogs = [],
  setVoluntaryPrayerLogs,
}: UsePrayerManagerLogicProps) {
  const [activeSubTab, setActiveSubTab] = useState<SubTab>('times');
  const [worshipTab, setWorshipTab] = useState<'today' | 'qada' | 'heatmap'>('today');
  const [qadaPace, setQadaPace] = useState<number>(5);
  
  // Day selection for logging past days (0 = Today, -1 = Yesterday, down to -90)
  const [selectedDateOffset, setSelectedDateOffset] = useState<number>(0);
  const [logSuccessMessage, setLogSuccessMessage] = useState<string>('');

  // Voluntary Prayers BottomSheets / Modals state
  const [showDuhaModal, setShowDuhaModal] = useState<boolean>(false);
  const [showNightPrayersModal, setShowNightPrayersModal] = useState<boolean>(false);
  const [showResetQadaConfirm, setShowResetQadaConfirm] = useState<boolean>(false);

  // Real-time authoritative date/time
  const currentTime = useAuthoritativeClock();

  useEffect(() => {
    const handleSubtabNav = (e: Event) => {
      const customEvent = e as CustomEvent<string>;
      if (customEvent.detail === 'worship') {
        setActiveSubTab('worship');
        setWorshipTab('today');
      } else if (customEvent.detail === 'qada' || customEvent.detail === 'heatmap') {
        setActiveSubTab('worship');
        setWorshipTab(customEvent.detail);
      } else if (customEvent.detail === 'times') {
        setActiveSubTab('times');
      }
    };
    const handleYesterdayNav = () => {
      setActiveSubTab('worship');
      setWorshipTab('today');
      setSelectedDateOffset(-1);
    };
    window.addEventListener('navigate-salah-subtab', handleSubtabNav);
    window.addEventListener('open-prayer-worship-yesterday', handleYesterdayNav);
    return () => {
      window.removeEventListener('navigate-salah-subtab', handleSubtabNav);
      window.removeEventListener('open-prayer-worship-yesterday', handleYesterdayNav);
    };
  }, []);

  useEffect(() => {
    const handleAndroidBack = (e: Event) => {
      if (showDuhaModal) {
        e.preventDefault();
        setShowDuhaModal(false);
      } else if (showNightPrayersModal) {
        e.preventDefault();
        setShowNightPrayersModal(false);
      }
    };
    window.addEventListener('salah_android_back', handleAndroidBack);
    return () => window.removeEventListener('salah_android_back', handleAndroidBack);
  }, [showDuhaModal, showNightPrayersModal]);

  // Clock face selection state
  const [clockFace, setClockFace] = useState<ClockFace>(() => {
    return (safeGetItem('salah_clock_face') as ClockFace) || 'classic';
  });

  useEffect(() => {
    safeSetItem('salah_clock_face', clockFace);
  }, [clockFace]);

  // Athan Audio Player States in PrayerManager
  const [isPlaying] = useState<boolean>(false);
  const [currentMuezzin, setCurrentMuezzin] = useState<string>(() => resolveMuezzinId('Dhuhr'));
  const [fajrMuezzin, setFajrMuezzin] = useState<string>(() => resolveMuezzinId('Fajr'));
  const [prayerMuezzins, setPrayerMuezzins] = useState<Record<string, string>>(() => ({
    Fajr: resolveMuezzinId('Fajr'),
    Sunrise: resolveMuezzinId('Sunrise'),
    Dhuhr: resolveMuezzinId('Dhuhr'),
    Asr: resolveMuezzinId('Asr'),
    Maghrib: resolveMuezzinId('Maghrib'),
    Isha: resolveMuezzinId('Isha'),
  }));

  // Custom Muezzins & Downloaded State
  const [customMuezzins, setCustomMuezzins] = useState<{ id: string; name: string; url: string; isFajr: boolean; isCustom?: boolean; fileName?: string }[]>([]);
  const [downloadedTrackIds, setDownloadedTrackIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    getCustomAudios().then(tracks => {
      setCustomMuezzins(tracks);
    }).catch(err => {
      console.error('Failed to load custom muezzins from IndexedDB:', err);
    });

    const refreshDownloaded = () => {
      getDownloadedTrackIds().then(setDownloadedTrackIds).catch(console.error);
    };
    refreshDownloaded();

    window.addEventListener('salah-muezzin-downloaded', refreshDownloaded);
    return () => {
      window.removeEventListener('salah-muezzin-downloaded', refreshDownloaded);
    };
  }, []);

  const muezzins = [...defaultMuezzins, ...archiveMuezzins, ...customMuezzins];

  const togglePlayAthan = async (prayerName?: PrayerName, forcedMuezzinId?: string) => {
    const pName = prayerName || 'Dhuhr';
    const isFajr = pName === 'Fajr';
    const activeMuezzinId = forcedMuezzinId || (prayerName && prayerMuezzins[prayerName]) || (isFajr ? fajrMuezzin : currentMuezzin);
    window.dispatchEvent(new CustomEvent('trigger-athan-simulation', {
      detail: { prayerName: pName, muezzinId: activeMuezzinId }
    }));
  };

  const now = new Date();
  const targetTimestamp = new Date();
  targetTimestamp.setDate(now.getDate() + selectedDateOffset);

  const dateStr = formatDateKey(targetTimestamp);
  const targetDate = getDateFromPrayerDay(dateStr);
  const hijri = getHijriDate(targetDate, settings.hijriOffset);

  const tzOffset = getTimezoneOffsetForLocation(targetDate, settings.timezoneId);
  const times = calculatePrayerTimes(
    targetDate,
    settings.latitude,
    settings.longitude,
    tzOffset,
    settings.calcMethod,
    settings.madhab,
    settings.prayerOffsets || {}
  );

  const dayLogs = prayerLogs[dateStr] || {};
  const todayTimes = calculatePrayerTimes(
    now,
    settings.latitude,
    settings.longitude,
    getTimezoneOffsetForLocation(now, settings.timezoneId),
    settings.calcMethod,
    settings.madhab,
    settings.prayerOffsets || {}
  );
  const activeProhibitedWindow =
    selectedDateOffset === 0
      ? getProhibitedPrayerWindows(todayTimes, currentTime).activeWindow
      : null;

  // Clear success message: 6 seconds for default fallback preview, 3 seconds otherwise
  useEffect(() => {
    if (logSuccessMessage) {
      const isDefaultFallback = logSuccessMessage.includes('الصوت الافتراضي لأن المؤذن المختار غير متاح');
      const duration = isDefaultFallback ? 6000 : 3000;
      const timer = setTimeout(() => setLogSuccessMessage(''), duration);
      return () => clearTimeout(timer);
    }
  }, [logSuccessMessage]);

  // Record/Log a prayer status
  const handleLogPrayerStatus = (prayer: PrayerName, status: PrayerStatus) => {
    const existingLog = dayLogs[prayer] || { status: 'not_yet' as PrayerStatus, sunnahBefore: 0, sunnahAfter: 0 };
    const wasMissed = existingLog.status === 'D';
    const isMissed = status === 'D';
    const realTodayStr = formatDateKey(now);

    const action = {
      prayer,
      status,
      gender: settings.gender,
      hijriOffset: settings.hijriOffset,
      hijriDateString: hijri.fullString,
      todayStr: realTodayStr,
    };

    const check = logPrayerStatus(
      { prayerLogs, pendingQadaPrayers },
      dateStr,
      action
    );
    if (!check.ok) return;

    setPrayerLogs(prev => {
      const res = logPrayerStatus({ prayerLogs: prev, pendingQadaPrayers }, dateStr, action);
      return res.ok ? res.state.prayerLogs : prev;
    });

    setPendingQadaPrayers(prevQada => {
      const res = logPrayerStatus({ prayerLogs, pendingQadaPrayers: prevQada }, dateStr, action);
      return res.ok ? res.state.pendingQadaPrayers : prevQada;
    });

    if (status === 'A') {
      trackFeatureCompletion('salah');
      trackFeatureCompletion('home');
    }

    if (isMissed && !wasMissed) {
      setLogSuccessMessage(`تم تسجيل صلاة ${getArabicPrayerName(prayer, targetTimestamp)} كقضاء وإضافتها للفوائت.`);
    } else if (!isMissed && wasMissed) {
      setLogSuccessMessage(`تم تسجيل صلاة ${getArabicPrayerName(prayer, targetTimestamp)} وإزالتها من الفوائت.`);
    } else {
      setLogSuccessMessage(`تم حفظ حالة صلاة ${getArabicPrayerName(prayer, targetTimestamp)} بنجاح.`);
    }
  };

  // Record/Log Sunnah Rak'ahs
  const handleUpdateSunnah = (prayer: PrayerName, type: 'before' | 'after', delta: number, max?: number) => {
    const canonicalMax = prayer === 'Dhuhr' && type === 'before' ? 4 : 2;
    const enforcedMax = max !== undefined ? Math.min(canonicalMax, Math.max(0, max)) : canonicalMax;
    const realTodayStr = formatDateKey(now);

    setPrayerLogs(prev => {
      const res = setSunnahRakahs({ prayerLogs: prev }, dateStr, {
        prayer,
        sunnahType: type,
        delta,
        max: enforcedMax,
        todayStr: realTodayStr,
      });
      return res.ok ? res.state.prayerLogs : prev;
    });
  };

  // Record/Log Extra Sunnah/Nafilah (Duha, Qiyam, Witr)
  const handleUpdateNafilah = (prayerKey: 'Duha' | 'Qiyam' | 'Witr', rakahs: number) => {
    const realTodayStr = formatDateKey(now);
    const check = updateNafilah(
      { prayerLogs, voluntaryPrayerLogs },
      dateStr,
      { type: prayerKey, rakahs, todayStr: realTodayStr }
    );
    if (!check.ok) return;

    setPrayerLogs(prev => {
      const res = updateNafilah(
        { prayerLogs: prev, voluntaryPrayerLogs },
        dateStr,
        { type: prayerKey, rakahs, todayStr: realTodayStr }
      );
      return res.ok ? res.state.prayerLogs : prev;
    });

    if (setVoluntaryPrayerLogs) {
      setVoluntaryPrayerLogs(prevVol => {
        const res = updateNafilah(
          { prayerLogs, voluntaryPrayerLogs: prevVol },
          dateStr,
          { type: prayerKey, rakahs, todayStr: realTodayStr }
        );
        return res.ok && res.state.voluntaryPrayerLogs ? res.state.voluntaryPrayerLogs : prevVol;
      });
    }

    const newRakahs = Math.max(0, rakahs);
    if (newRakahs > 0) {
      setLogSuccessMessage(`تم تسجيل صلاة ${prayerKey === 'Duha' ? 'الضحى' : prayerKey === 'Qiyam' ? 'قيام الليل' : 'الشفع والوتر'} (${toArabicNumbers(newRakahs)} ركعة) بنجاح.`);
    } else {
      setLogSuccessMessage(`تم إلغاء تسجيل صلاة ${prayerKey === 'Duha' ? 'الضحى' : prayerKey === 'Qiyam' ? 'قيام الليل' : 'الشفع والوتر'}.`);
    }
  };

  // Qada Counts & Calculations
  const qadaCounts = {
    Fajr: pendingQadaPrayers.filter(q => q.prayerName === 'Fajr').length,
    Dhuhr: pendingQadaPrayers.filter(q => q.prayerName === 'Dhuhr').length,
    Asr: pendingQadaPrayers.filter(q => q.prayerName === 'Asr').length,
    Maghrib: pendingQadaPrayers.filter(q => q.prayerName === 'Maghrib').length,
    Isha: pendingQadaPrayers.filter(q => q.prayerName === 'Isha').length,
  };
  const totalQadaCount = pendingQadaPrayers.length;

  const handleAddManualQada = (prayer: PrayerName) => {
    const newQada: PendingQadaPrayer = {
      id: safeUUID(),
      date: formatDateKey(new Date()),
      hijriDate: 'يدوي',
      prayerName: prayer
    };
    setPendingQadaPrayers(prev => [...prev, newQada]);
    setLogSuccessMessage(`أضيفت صلاة ${getArabicPrayerName(prayer)} فائتة إلى سجل الفوائت.`);
  };

  const handlePerformQada = (prayer: PrayerName) => {
    const index = pendingQadaPrayers.findIndex(q => q.prayerName === prayer);
    if (index !== -1) {
      const updated = [...pendingQadaPrayers];
      updated.splice(index, 1);
      setPendingQadaPrayers(updated);
      setLogSuccessMessage(`تقبل الله منك! تم قضاء صلاة ${getArabicPrayerName(prayer)} بنجاح.`);
    }
  };

  const handleAddFullDayQada = () => {
    const todayStr = formatDateKey(new Date());
    const newItems: PendingQadaPrayer[] = FIVE_DAILY_PRAYERS.map(p => ({
      id: safeUUID(),
      date: todayStr,
      hijriDate: 'يوم كامل',
      prayerName: p
    }));
    setPendingQadaPrayers(prev => [...prev, ...newItems]);
    setLogSuccessMessage('تم إضافة يوم كامل (٥ صلوات) إلى الفوائت.');
  };

  const handleResetAllQada = () => {
    setShowResetQadaConfirm(true);
  };

  const confirmResetAllQada = () => {
    setPendingQadaPrayers([]);
    setShowResetQadaConfirm(false);
    setLogSuccessMessage('تم تصفير سجل الصلوات الفائتة بالكامل.');
  };

  return {
    activeSubTab,
    setActiveSubTab,
    worshipTab,
    setWorshipTab,
    qadaPace,
    setQadaPace,
    selectedDateOffset,
    setSelectedDateOffset,
    logSuccessMessage,
    setLogSuccessMessage,
    showDuhaModal,
    setShowDuhaModal,
    showNightPrayersModal,
    setShowNightPrayersModal,
    currentTime,
    clockFace,
    setClockFace,
    isPlaying,
    prayerMuezzins,
    setPrayerMuezzins,
    currentMuezzin,
    setCurrentMuezzin,
    fajrMuezzin,
    setFajrMuezzin,
    muezzins,
    downloadedTrackIds,
    togglePlayAthan,
    dateStr,
    targetDate,
    targetTimestamp,
    hijri,
    times,
    dayLogs,
    handleLogPrayerStatus,
    handleUpdateSunnah,
    handleUpdateNafilah,
    qadaCounts,
    totalQadaCount,
    activeProhibitedWindow,
    showResetQadaConfirm,
    setShowResetQadaConfirm,
    handleAddManualQada,
    handlePerformQada,
    handleAddFullDayQada,
    handleResetAllQada,
    confirmResetAllQada,
  };
}
