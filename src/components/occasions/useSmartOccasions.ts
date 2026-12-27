/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useMemo, useCallback } from 'react';
import { PrayerTimes, VoluntaryPrayerLog } from '../../types';
import { HijriDateInfo } from '../../utils/hijri';
import { formatDateKey } from '../../utils/prayerDayBoundary';
import { useFridayState } from '../friday/useFridayState';
import { EID_ADHA_SUNNAHS, EID_FITR_SUNNAHS, TASHREEQ_SUNNAHS } from './EidOccasionContent';
import { DHUL_HIJJAH_DEEDS } from './DhulHijjahOccasionContent';
import { countShawwalFasts, getActiveOccasions } from './occasionEngine';
import {
  DHUL_HIJJAH_CHECKLIST_PREFIX,
  EID_CHECKLIST_PREFIX,
  loadDailyTakbeerCount,
  loadOccasionChecklist,
  saveDailyTakbeerCount,
  saveOccasionChecklist,
} from './occasionStorage';

interface UseSmartOccasionsInput {
  now: Date;
  todayStr: string;
  hijri: HijriDateInfo;
  times?: Partial<PrayerTimes>;
  hijriOffset?: number;
  fastingLogs: Record<string, { date: string; fasted: boolean; fastType?: string }>;
  isTodayFasted: boolean;
  voluntaryPrayerLogs: VoluntaryPrayerLog[];
}

export function useSmartOccasions({
  now,
  todayStr,
  hijri,
  times,
  hijriOffset = 0,
  fastingLogs,
  isTodayFasted,
  voluntaryPrayerLogs,
}: UseSmartOccasionsInput) {
  const fridayState = useFridayState(now, times);
  const dateKey = formatDateKey(now);

  const eidPeriodKey =
    hijri.month === 10
      ? `fitr_${hijri.year}_${hijri.day}`
      : hijri.month === 12 && hijri.day === 10
        ? `adha_${hijri.year}`
        : `tashreeq_${hijri.year}_${hijri.day}`;

  const eidDefaultKeys = useMemo(() => {
    if (hijri.month === 10) return EID_FITR_SUNNAHS.map((i) => i.key);
    if (hijri.month === 12 && hijri.day === 10) return EID_ADHA_SUNNAHS.map((i) => i.key);
    return TASHREEQ_SUNNAHS.map((i) => i.key);
  }, [hijri.month, hijri.day]);

  const dhulDefaultKeys = useMemo(() => DHUL_HIJJAH_DEEDS.map((i) => i.key), []);

  const [eidChecklist, setEidChecklist] = useState<Record<string, boolean>>(() =>
    loadOccasionChecklist(EID_CHECKLIST_PREFIX, eidPeriodKey, eidDefaultKeys)
  );
  const [dhulHijjahChecklist, setDhulHijjahChecklist] = useState<Record<string, boolean>>(() =>
    loadOccasionChecklist(DHUL_HIJJAH_CHECKLIST_PREFIX, dateKey, dhulDefaultKeys)
  );
  const [takbeerCount, setTakbeerCount] = useState<number>(() => loadDailyTakbeerCount(now));

  useEffect(() => {
    setEidChecklist(loadOccasionChecklist(EID_CHECKLIST_PREFIX, eidPeriodKey, eidDefaultKeys));
  }, [eidPeriodKey, eidDefaultKeys]);

  useEffect(() => {
    setDhulHijjahChecklist(
      loadOccasionChecklist(DHUL_HIJJAH_CHECKLIST_PREFIX, dateKey, dhulDefaultKeys)
    );
    setTakbeerCount(loadDailyTakbeerCount(now));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dateKey, dhulDefaultKeys]);

  const handleToggleEidCheck = useCallback(
    (key: string) => {
      setEidChecklist((prev) => {
        const next = { ...prev, [key]: !prev[key] };
        saveOccasionChecklist(EID_CHECKLIST_PREFIX, eidPeriodKey, next);
        return next;
      });
    },
    [eidPeriodKey]
  );

  const handleToggleDhulHijjahCheck = useCallback(
    (key: string) => {
      setDhulHijjahChecklist((prev) => {
        const next = { ...prev, [key]: !prev[key] };
        saveOccasionChecklist(DHUL_HIJJAH_CHECKLIST_PREFIX, dateKey, next);
        return next;
      });
    },
    [dateKey]
  );

  const handleIncrementTakbeer = useCallback(() => {
    setTakbeerCount((prev) => {
      const next = prev + 1;
      saveDailyTakbeerCount(now, next);
      return next;
    });
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      navigator.vibrate(12);
    }
  }, [now]);

  const handleResetTakbeer = useCallback(() => {
    setTakbeerCount(0);
    saveDailyTakbeerCount(now, 0);
  }, [now]);

  const taraweehRakaat = useMemo(() => {
    const log = voluntaryPrayerLogs.find((l) => l.appPrayerDay === todayStr && l.type === 'taraweeh');
    return log?.rakaat || 0;
  }, [voluntaryPrayerLogs, todayStr]);

  const shawwalFastedCount = useMemo(
    () => (hijri.month === 10 ? countShawwalFasts(fastingLogs, hijri.year, hijriOffset) : 0),
    [fastingLogs, hijri.month, hijri.year, hijriOffset]
  );

  const eidChecklistDone = useMemo(
    () => eidDefaultKeys.filter((k) => Boolean(eidChecklist[k])).length,
    [eidDefaultKeys, eidChecklist]
  );

  const dhulHijjahDone = useMemo(
    () => dhulDefaultKeys.filter((k) => Boolean(dhulHijjahChecklist[k])).length,
    [dhulDefaultKeys, dhulHijjahChecklist]
  );

  const occasions = useMemo(
    () =>
      getActiveOccasions({
        now,
        hijri,
        times,
        hijriOffset,
        fridayCompleted: fridayState.completedCount,
        fridayTotal: fridayState.totalCount,
        fridaySalawat: fridayState.salawatCount,
        fridayIsHourOfAcceptance: fridayState.isHourOfAcceptanceTime,
        fridayMinutesUntilMaghrib: fridayState.minutesUntilMaghrib,
        isTodayFasted,
        taraweehRakaat,
        shawwalFastedCount,
        eidChecklistDone,
        eidChecklistTotal: eidDefaultKeys.length,
        dhulHijjahDone,
        dhulHijjahTotal: dhulDefaultKeys.length,
        takbeerCount,
      }),
    [
      now,
      hijri,
      times,
      hijriOffset,
      fridayState.completedCount,
      fridayState.totalCount,
      fridayState.salawatCount,
      fridayState.isHourOfAcceptanceTime,
      fridayState.minutesUntilMaghrib,
      isTodayFasted,
      taraweehRakaat,
      shawwalFastedCount,
      eidChecklistDone,
      eidDefaultKeys.length,
      dhulHijjahDone,
      dhulDefaultKeys.length,
      takbeerCount,
    ]
  );

  return {
    occasions,
    primaryOccasion: occasions[0] ?? null,
    secondaryOccasion: occasions[1] ?? null,
    fridayState,
    eidChecklist,
    handleToggleEidCheck,
    dhulHijjahChecklist,
    handleToggleDhulHijjahCheck,
    takbeerCount,
    handleIncrementTakbeer,
    handleResetTakbeer,
    shawwalFastedCount,
  };
}
