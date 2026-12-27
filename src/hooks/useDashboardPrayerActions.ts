import React from 'react';
import { 
  PrayerLog, 
  PrayerName, 
  PrayerStatus, 
  PendingQadaPrayer, 
  AppSettings,
  FastingLog,
  RamadanQadaTracker,
  VoluntaryPrayerLog
} from '../types';
import { logPrayerStatus, setFasting, setSunnahRakahs, updateNafilah } from '../domain/worshipLogging';

interface UseDashboardPrayerActionsProps {
  todayStr: string;
  now: Date;
  hijri: {
    day: number;
    month: number;
    year: number;
    monthName: string;
    fullString: string;
  };
  settings: AppSettings;
  todayLogs: Record<string, PrayerLog>;
  prayerLogs: Record<string, Record<string, PrayerLog>>;
  setPrayerLogs: React.Dispatch<React.SetStateAction<Record<string, Record<string, PrayerLog>>>>;
  pendingQadaPrayers: PendingQadaPrayer[];
  setPendingQadaPrayers: React.Dispatch<React.SetStateAction<PendingQadaPrayer[]>>;
  voluntaryPrayerLogs?: VoluntaryPrayerLog[];
  setVoluntaryPrayerLogs?: React.Dispatch<React.SetStateAction<VoluntaryPrayerLog[]>>;
  fastingLogs: Record<string, { date: string; fasted: boolean; fastType: string }>;
  setFastingLogs: React.Dispatch<React.SetStateAction<Record<string, { date: string; fasted: boolean; fastType: string }>>>;
  ramadanQada?: RamadanQadaTracker;
  setRamadanQada?: React.Dispatch<React.SetStateAction<RamadanQadaTracker>>;
  selectedPrayerToLog: PrayerName | null;
  setSelectedPrayerToLog: (p: PrayerName | null) => void;
  setAppModal: (modal: { message: string; variant?: 'info' | 'warning' | 'danger' | 'success' } | null) => void;
}

export function useDashboardPrayerActions({
  todayStr,
  now: _now,
  hijri,
  settings,
  todayLogs,
  prayerLogs,
  setPrayerLogs,
  pendingQadaPrayers,
  setPendingQadaPrayers,
  voluntaryPrayerLogs = [],
  setVoluntaryPrayerLogs,
  fastingLogs,
  setFastingLogs,
  ramadanQada,
  setRamadanQada,
  selectedPrayerToLog,
  setSelectedPrayerToLog,
  setAppModal,
}: UseDashboardPrayerActionsProps) {

  // Handle logging extra sunnah/nafilah prayers (Duha, Qiyam, Witr, Taraweeh)
  const handleUpdateNafilah = (prayerKey: 'Duha' | 'Qiyam' | 'Witr' | 'taraweeh' | 'shafi', rakahs: number) => {
    const check = updateNafilah(
      { prayerLogs, voluntaryPrayerLogs },
      todayStr,
      { type: prayerKey, rakahs, todayStr }
    );
    if (!check.ok) return;

    setPrayerLogs(prev => {
      const res = updateNafilah(
        { prayerLogs: prev, voluntaryPrayerLogs },
        todayStr,
        { type: prayerKey, rakahs, todayStr }
      );
      return res.ok ? res.state.prayerLogs : prev;
    });

    if (setVoluntaryPrayerLogs) {
      setVoluntaryPrayerLogs(prevVol => {
        const res = updateNafilah(
          { prayerLogs, voluntaryPrayerLogs: prevVol },
          todayStr,
          { type: prayerKey, rakahs, todayStr }
        );
        return res.ok && res.state.voluntaryPrayerLogs ? res.state.voluntaryPrayerLogs : prevVol;
      });
    }
  };

  // Handle logging a prayer
  const handleLogPrayer = (status: PrayerStatus) => {
    if (!selectedPrayerToLog) return;

    const action = {
      prayer: selectedPrayerToLog,
      status,
      gender: settings.gender,
      hijriOffset: settings.hijriOffset,
      hijriDateString: hijri.fullString,
      todayStr,
    };

    const check = logPrayerStatus(
      { prayerLogs, pendingQadaPrayers },
      todayStr,
      action
    );
    if (!check.ok) return;

    setPrayerLogs(prev => {
      const res = logPrayerStatus({ prayerLogs: prev, pendingQadaPrayers }, todayStr, action);
      return res.ok ? res.state.prayerLogs : prev;
    });

    setPendingQadaPrayers(prevQada => {
      const res = logPrayerStatus({ prayerLogs, pendingQadaPrayers: prevQada }, todayStr, action);
      return res.ok ? res.state.pendingQadaPrayers : prevQada;
    });

    setSelectedPrayerToLog(null);
  };

  // Sunnah counter
  const handleUpdateSunnah = (prayer: PrayerName, type: 'before' | 'after', amount: number, max?: number) => {
    const canonicalMax = prayer === 'Dhuhr' && type === 'before' ? 4 : 2;
    const enforcedMax = max !== undefined ? Math.min(canonicalMax, Math.max(0, max)) : canonicalMax;

    setPrayerLogs(prev => {
      const res = setSunnahRakahs({ prayerLogs: prev }, todayStr, {
        prayer,
        sunnahType: type,
        delta: amount,
        max: enforcedMax,
        todayStr,
      });
      return res.ok ? res.state.prayerLogs : prev;
    });
  };

  // Fasting quick tracker
  const todayFast = fastingLogs[todayStr] || { date: todayStr, fasted: false, fastType: 'Sunnah' };
  const currentQada: RamadanQadaTracker = ramadanQada ?? {
    daysOwed: 0,
    daysCompleted: 0,
    trackMode: 'fasting',
    fidyaTarget: 0,
    fidyaCompleted: 0,
  };
  const toggleFasting = () => {
    const res = setFasting(
      {
        fastingLogs: fastingLogs as Record<string, FastingLog>,
        ramadanQada: currentQada,
      },
      todayStr,
      {
        toggle: true,
        hijriOffset: settings.hijriOffset,
        todayStr,
      }
    );

    if (!res.ok) {
      setAppModal({ message: res.message, variant: 'warning' });
      return;
    }

    setFastingLogs(res.state.fastingLogs);
    if (setRamadanQada && res.state.ramadanQada !== currentQada) {
      setRamadanQada(res.state.ramadanQada);
    }
  };

  return {
    handleUpdateNafilah,
    handleLogPrayer,
    handleUpdateSunnah,
    toggleFasting,
    todayFast,
  };
}
