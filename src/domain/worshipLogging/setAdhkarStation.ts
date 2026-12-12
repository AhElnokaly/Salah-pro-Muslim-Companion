/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  ADHKAR_DATA,
  getDhikrItemRequiredCount,
  isDhikrItemVisible,
} from '../../utils/adhkarData';
import { SEVEN_STATIONS, type AdhkarStation } from '../../utils/adhkarCalc';
import { validateWorshipDate } from './dateValidation';

export type AdhkarStationId = AdhkarStation['id'];

export interface DhikrLogsState {
  dhikrLogs: Record<string, Record<string, number>>;
}

export interface SetAdhkarStationAction {
  stationId: AdhkarStationId;
  completed: boolean;
  todayStr?: string;
}

export type SetAdhkarStationRejectReason =
  | 'invalid_date'
  | 'future_date'
  | 'today_not_allowed'
  | 'invalid_station';

export type SetAdhkarStationResult<TState> =
  | { ok: true; state: TState }
  | {
      ok: false;
      reason: SetAdhkarStationRejectReason;
      message: string;
      state: TState;
    };

interface StationItemEntry {
  storageKey: string;
  targetCount: number;
}

function resolveStationKeys(station: AdhkarStation): {
  summaryKey: string;
  entries: StationItemEntry[];
} {
  if (station.categoryType === 'morning') {
    const cat = ADHKAR_DATA.find((c) => c.id === 'morning');
    return {
      summaryKey: 'morning',
      entries: (cat?.items ?? []).map((it) => ({
        storageKey: it.id,
        targetCount: it.count,
      })),
    };
  }

  if (station.categoryType === 'evening') {
    const cat = ADHKAR_DATA.find((c) => c.id === 'evening');
    return {
      summaryKey: 'evening',
      entries: (cat?.items ?? []).map((it) => ({
        storageKey: it.id,
        targetCount: it.count,
      })),
    };
  }

  const prayerKey = station.prayerKey;
  const cat = ADHKAR_DATA.find((c) => c.id === 'after_prayer');
  const visibleItems = prayerKey
    ? (cat?.items ?? []).filter((it) => isDhikrItemVisible(it, prayerKey))
    : [];

  return {
    summaryKey: `after_prayer_${prayerKey ?? ''}`,
    entries: visibleItems.map((it) => ({
      storageKey: `${prayerKey}_${it.id}`,
      targetCount: getDhikrItemRequiredCount(it, prayerKey),
    })),
  };
}

export function setAdhkarStation<TState extends DhikrLogsState>(
  currentState: TState,
  dateStr: string,
  action: SetAdhkarStationAction
): SetAdhkarStationResult<TState> {
  const dateCheck = validateWorshipDate(dateStr, action.todayStr);
  if (!dateCheck.valid) {
    return {
      ok: false,
      reason: dateCheck.reason,
      message: dateCheck.message,
      state: currentState,
    };
  }

  if (dateStr === dateCheck.todayKey) {
    return {
      ok: false,
      reason: 'today_not_allowed',
      message: 'لتسجيل أذكار اليوم استخدم صفحة الأذكار.',
      state: currentState,
    };
  }

  const station = SEVEN_STATIONS.find((s) => s.id === action.stationId);
  if (!station) {
    return {
      ok: false,
      reason: 'invalid_station',
      message: 'محطة الأذكار غير صالحة.',
      state: currentState,
    };
  }

  const { summaryKey, entries } = resolveStationKeys(station);
  const prevDayLogs = currentState.dhikrLogs[dateStr] || {};
  const nextDayLogs: Record<string, number> = { ...prevDayLogs };

  if (action.completed) {
    for (const entry of entries) {
      nextDayLogs[entry.storageKey] = entry.targetCount;
    }
    nextDayLogs[summaryKey] = entries.length;
  } else {
    for (const entry of entries) {
      delete nextDayLogs[entry.storageKey];
    }
    delete nextDayLogs[summaryKey];
  }

  return {
    ok: true,
    state: {
      ...currentState,
      dhikrLogs: {
        ...currentState.dhikrLogs,
        [dateStr]: nextDayLogs,
      },
    },
  };
}
