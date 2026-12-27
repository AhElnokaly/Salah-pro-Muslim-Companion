/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useCallback } from 'react';
import { safeSetItem, safeGetJSON, safeGetItem } from '../utils/storage';
import { formatDateKey } from '../utils/prayerDayBoundary';
import {
  getSavedTasbeehColorKey,
  setSavedTasbeehColorKey,
  TASBEEH_COLOR_EVENT,
} from '../components/adhkar/tasbeehColors';

const TASBEEH_SESSION_KEY = 'salah_tasbeeh_session';
const DAILY_TASBEEH_GOAL_KEY = 'salah_daily_tasbeeh_goal';
const DAILY_TASBEEH_TOTALS_KEY = 'salah_daily_tasbeeh_totals';
export const DAILY_TASBEEH_GOAL_OPTIONS = [100, 300, 500, 1000] as const;

function pruneDailyTotals(totals: Record<string, number>): Record<string, number> {
  const keys = Object.keys(totals).sort();
  if (keys.length <= 30) return totals;
  const pruned: Record<string, number> = {};
  for (const k of keys.slice(-30)) {
    pruned[k] = totals[k];
  }
  return pruned;
}

interface SavedTasbeehSession {
  tasbeehPresetIdx: number;
  customTasbeehText: string;
  isCustomTasbeeh: boolean;
  tasbeehCount: number;
  tasbeehTarget: number;
}

export interface UseAdhkarTasbeehOptions {
  triggerFeedback?: (type?: 'tap' | 'completed_dhikr' | 'completed_category') => void;
  onSpawnTapParticles?: () => void;
}

export function useAdhkarTasbeeh({ triggerFeedback, onSpawnTapParticles }: UseAdhkarTasbeehOptions = {}) {
  const initialSession = safeGetJSON<Partial<SavedTasbeehSession>>(TASBEEH_SESSION_KEY, {});
  const [tasbeehPresetIdx, setTasbeehPresetIdx] = useState(
    typeof initialSession.tasbeehPresetIdx === 'number' && initialSession.tasbeehPresetIdx >= 0
      ? initialSession.tasbeehPresetIdx
      : 0
  );
  const [customTasbeehText, setCustomTasbeehText] = useState(
    typeof initialSession.customTasbeehText === 'string' ? initialSession.customTasbeehText : ''
  );
  const [isCustomTasbeeh, setIsCustomTasbeeh] = useState(Boolean(initialSession.isCustomTasbeeh));
  const [tasbeehCount, setTasbeehCount] = useState(
    typeof initialSession.tasbeehCount === 'number' && initialSession.tasbeehCount >= 0
      ? initialSession.tasbeehCount
      : 0
  );
  const [tasbeehTarget, setTasbeehTarget] = useState(
    typeof initialSession.tasbeehTarget === 'number' && initialSession.tasbeehTarget > 0
      ? initialSession.tasbeehTarget
      : 33
  );
  const [showCompletionNotice, setShowCompletionNotice] = useState(false);

  const [dailyGoal, setDailyGoalState] = useState<number>(() => {
    const raw = safeGetItem(DAILY_TASBEEH_GOAL_KEY);
    const parsed = raw ? parseInt(raw, 10) : 300;
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 300;
  });

  const [dailyTotals, setDailyTotals] = useState<Record<string, number>>(() => {
    const stored = safeGetJSON<Record<string, number>>(DAILY_TASBEEH_TOTALS_KEY, {});
    return stored && typeof stored === 'object' ? stored : {};
  });

  const [tasbeehColor, setTasbeehColor] = useState<string>(() => getSavedTasbeehColorKey());

  const [customTasbeehs, setCustomTasbeehs] = useState<string[]>(() => {
    return safeGetJSON<string[]>('mc_custom_tasbeehs', []);
  });

  useEffect(() => {
    safeSetItem('mc_custom_tasbeehs', JSON.stringify(customTasbeehs));
  }, [customTasbeehs]);

  useEffect(() => {
    safeSetItem(DAILY_TASBEEH_GOAL_KEY, String(dailyGoal));
  }, [dailyGoal]);

  useEffect(() => {
    safeSetItem(DAILY_TASBEEH_TOTALS_KEY, JSON.stringify(pruneDailyTotals(dailyTotals)));
  }, [dailyTotals]);

  useEffect(() => {
    const payload: SavedTasbeehSession = {
      tasbeehPresetIdx,
      customTasbeehText,
      isCustomTasbeeh,
      tasbeehCount,
      tasbeehTarget,
    };
    safeSetItem(TASBEEH_SESSION_KEY, JSON.stringify(payload));
  }, [tasbeehPresetIdx, customTasbeehText, isCustomTasbeeh, tasbeehCount, tasbeehTarget]);

  useEffect(() => {
    const onColorChange = (e: Event) => {
      const next = (e as CustomEvent<string>).detail;
      if (typeof next === 'string') setTasbeehColor(next);
    };
    window.addEventListener(TASBEEH_COLOR_EVENT, onColorChange);
    return () => window.removeEventListener(TASBEEH_COLOR_EVENT, onColorChange);
  }, []);

  const setDailyGoal = useCallback((goal: number) => {
    if (Number.isFinite(goal) && goal > 0) {
      setDailyGoalState(Math.round(goal));
    }
  }, []);

  const selectColor = useCallback((color: string) => {
    setTasbeehColor(color);
    setSavedTasbeehColorKey(color);
  }, []);

  const addCustomTasbeeh = useCallback((text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    setCustomTasbeehs((prev) => (prev.includes(trimmed) ? prev : [...prev, trimmed]));
    setCustomTasbeehText(trimmed);
    setIsCustomTasbeeh(true);
    setTasbeehCount(0);
  }, []);

  const removeCustomTasbeeh = useCallback((text: string) => {
    setCustomTasbeehs((prev) => prev.filter((t) => t !== text));
  }, []);

  const handleIncrementTasbeeh = useCallback(() => {
    if (onSpawnTapParticles) {
      onSpawnTapParticles();
    }

    const dayKey = formatDateKey(new Date());
    setDailyTotals((prev) => {
      const nextVal = (typeof prev[dayKey] === 'number' ? prev[dayKey] : 0) + 1;
      return pruneDailyTotals({ ...prev, [dayKey]: nextVal });
    });

    if (tasbeehCount + 1 >= tasbeehTarget) {
      setTasbeehCount(tasbeehTarget);
      if (triggerFeedback) triggerFeedback('completed_category');
      setShowCompletionNotice(true);
      setTimeout(() => setShowCompletionNotice(false), 3000);
      setTasbeehCount(0);
    } else {
      if (triggerFeedback) triggerFeedback('tap');
      setTasbeehCount((prev) => prev + 1);
    }
  }, [tasbeehCount, tasbeehTarget, triggerFeedback, onSpawnTapParticles]);

  const resetCount = useCallback(() => {
    setTasbeehCount(0);
  }, []);

  const todayKey = formatDateKey(new Date());
  const todayTotal = typeof dailyTotals[todayKey] === 'number' ? dailyTotals[todayKey] : 0;
  const dailyGoalReached = todayTotal >= dailyGoal;

  return {
    tasbeehPresetIdx,
    setTasbeehPresetIdx,
    customTasbeehText,
    setCustomTasbeehText,
    isCustomTasbeeh,
    setIsCustomTasbeeh,
    tasbeehCount,
    setTasbeehCount,
    tasbeehTarget,
    setTasbeehTarget,
    tasbeehColor,
    selectColor,
    customTasbeehs,
    addCustomTasbeeh,
    removeCustomTasbeeh,
    handleIncrementTasbeeh,
    resetCount,
    showCompletionNotice,
    dailyGoal,
    setDailyGoal,
    todayTotal,
    dailyGoalReached,
  };
}

export type UseAdhkarTasbeehReturn = ReturnType<typeof useAdhkarTasbeeh>;
