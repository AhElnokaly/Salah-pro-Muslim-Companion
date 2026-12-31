/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useCallback, useMemo } from 'react';
import { PrayerTimes } from '../../types';
import {
  getFridayChecklistStats,
  getFridayWindowKey,
  getMinutesUntilFridayMaghrib,
  isFridayAfternoonPhase,
  isFridayHourOfAcceptance,
  loadFridayChecklist,
  loadFridaySalawatCount,
  loadFridaySalawatGoal,
  loadFridaySoundEnabled,
  saveFridayChecklist,
  saveFridaySalawatCount,
  saveFridaySalawatGoal,
  saveFridaySoundEnabled,
} from './fridayState';

function playTone(startFreq: number, endFreq: number, peakGain: number, duration: number) {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const audioCtx = new AudioCtx();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.type = 'sine';
    osc.frequency.setValueAtTime(startFreq, audioCtx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(endFreq, audioCtx.currentTime + duration);
    gain.gain.setValueAtTime(peakGain, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.005, audioCtx.currentTime + duration);
    osc.start();
    osc.stop(audioCtx.currentTime + duration);
  } catch {
    // Ignore audio errors
  }
}

export function useFridayState(now: Date, times?: Partial<PrayerTimes>) {
  const windowKey = getFridayWindowKey(now);

  const [checklist, setChecklist] = useState<Record<string, boolean>>(() => loadFridayChecklist(now));
  const [salawatCount, setSalawatCount] = useState<number>(() => loadFridaySalawatCount(now));
  const [salawatGoal, setSalawatGoalState] = useState<number>(() => loadFridaySalawatGoal());
  const [soundEnabled, setSoundEnabledState] = useState<boolean>(() => loadFridaySoundEnabled());

  // Re-sync when transitioning into a new Friday window
  useEffect(() => {
    setChecklist(loadFridayChecklist(now));
    setSalawatCount(loadFridaySalawatCount(now));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [windowKey]);

  const handleToggleCheck = useCallback(
    (key: string) => {
      setChecklist((prev) => {
        const next = { ...prev, [key]: !prev[key] };
        saveFridayChecklist(now, next);
        return next;
      });
      if (soundEnabled) {
        playTone(800, 1200, 0.08, 0.08);
      }
    },
    [now, soundEnabled]
  );

  const handleIncrementSalawat = useCallback(() => {
    setSalawatCount((prev) => {
      const next = prev + 1;
      saveFridaySalawatCount(now, next);
      return next;
    });
    if (soundEnabled) {
      playTone(1046.5, 1318.5, 0.05, 0.15);
    }
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      navigator.vibrate(12);
    }
  }, [now, soundEnabled]);

  const handleResetSalawat = useCallback(() => {
    setSalawatCount(0);
    saveFridaySalawatCount(now, 0);
  }, [now]);

  const setSalawatGoal = useCallback((goal: number) => {
    setSalawatGoalState(goal);
    saveFridaySalawatGoal(goal);
  }, []);

  const toggleSound = useCallback(() => {
    setSoundEnabledState((prev) => {
      const next = !prev;
      saveFridaySoundEnabled(next);
      return next;
    });
  }, []);

  const { completedCount, totalCount } = useMemo(
    () => getFridayChecklistStats(checklist),
    [checklist]
  );

  const isHourOfAcceptanceTime = isFridayHourOfAcceptance(now, times);
  const isAfternoonPhase = isFridayAfternoonPhase(now, times);
  const minutesUntilMaghrib = getMinutesUntilFridayMaghrib(now, times);
  const isThursdayNight = now.getDay() === 4;

  return {
    checklist,
    salawatCount,
    salawatGoal,
    soundEnabled,
    completedCount,
    totalCount,
    isHourOfAcceptanceTime,
    isAfternoonPhase,
    minutesUntilMaghrib,
    isThursdayNight,
    handleToggleCheck,
    handleIncrementSalawat,
    handleResetSalawat,
    setSalawatGoal,
    toggleSound,
  };
}
