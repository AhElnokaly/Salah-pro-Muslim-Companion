/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import type {
  FastingLog,
  PendingQadaPrayer,
  PrayerLog,
  PrayerName,
  PrayerStatus,
  QuranKhatma,
  QuranSession,
  RamadanQadaTracker,
  VoluntaryPrayerLog,
} from '../../types';
import { getHijriDate, isForbiddenFastDay } from '../../utils/hijri';
import { getDateFromPrayerDay } from '../../utils/prayerDayBoundary';
import { attributeKhatmaToHijriYear } from '../../utils/quranHelpers';
import {
  addQuranPages,
  logPrayerStatus,
  setFasting,
  setSunnahRakahs,
  updateNafilah,
} from './index';

const TODAY = '2026-12-07';
const YESTERDAY = '2026-12-06';
const TOMORROW = '2026-12-08';

function findForbiddenFastDateStr(): string {
  const cursor = new Date(2026, 0, 1, 12, 0, 0);
  for (let i = 0; i < 400; i++) {
    const h = getHijriDate(cursor, 0);
    if (h.month === 10 && h.day === 1) {
      const y = cursor.getFullYear();
      const m = String(cursor.getMonth() + 1).padStart(2, '0');
      const d = String(cursor.getDate()).padStart(2, '0');
      return `${y}-${m}-${d}`;
    }
    cursor.setDate(cursor.getDate() + 1);
  }
  throw new Error('Could not find Eid al-Fitr in 400 days');
}

// ============================================================================
// Reference helpers mirroring existing imperative implementations
// ============================================================================

function legacyUsePrayerManagerHandleLogPrayerStatus(
  prayerLogs: Record<string, Record<string, PrayerLog>>,
  pendingQadaPrayers: PendingQadaPrayer[],
  dateStr: string,
  prayer: PrayerName,
  status: PrayerStatus,
  hijriOffset: number,
  qadaId: string
) {
  const dayLogs = prayerLogs[dateStr] || {};
  const existingLog = dayLogs[prayer] || {
    status: 'not_yet' as PrayerStatus,
    sunnahBefore: 0,
    sunnahAfter: 0,
  };
  const wasMissed = existingLog.status === 'D';
  const isMissed = status === 'D';
  const updatedLogs = {
    ...prayerLogs,
    [dateStr]: {
      ...dayLogs,
      [prayer]: {
        ...existingLog,
        status,
      },
    },
  };

  let nextQada = pendingQadaPrayers;
  if (isMissed && !wasMissed) {
    const alreadyPending = pendingQadaPrayers.some(
      (q) => q.date === dateStr && q.prayerName === prayer
    );
    if (!alreadyPending) {
      const hijri = getHijriDate(getDateFromPrayerDay(dateStr), hijriOffset);
      nextQada = [
        ...pendingQadaPrayers,
        { id: qadaId, date: dateStr, hijriDate: hijri.fullString, prayerName: prayer },
      ];
    }
  } else if (!isMissed && wasMissed) {
    nextQada = pendingQadaPrayers.filter(
      (q) => !(q.date === dateStr && q.prayerName === prayer)
    );
  }
  return { prayerLogs: updatedLogs, pendingQadaPrayers: nextQada };
}

function legacyHandleUpdateSunnah(
  prayerLogs: Record<string, Record<string, PrayerLog>>,
  dateStr: string,
  prayer: PrayerName,
  type: 'before' | 'after',
  delta: number,
  max?: number
) {
  const dayLogs = prayerLogs[dateStr] || {};
  const existingLog = dayLogs[prayer] || {
    status: 'not_yet' as PrayerStatus,
    sunnahBefore: 0,
    sunnahAfter: 0,
  };
  const key = type === 'before' ? 'sunnahBefore' : 'sunnahAfter';
  const currentVal = existingLog[key] ?? 0;
  const uncapped = Math.max(0, currentVal + delta);
  const newVal = max !== undefined ? Math.min(max, uncapped) : uncapped;

  return {
    ...prayerLogs,
    [dateStr]: {
      ...dayLogs,
      [prayer]: {
        ...existingLog,
        [key]: newVal,
      },
    },
  };
}

function legacyHandleUpdateNafilah(
  prayerLogs: Record<string, Record<string, PrayerLog>>,
  dateStr: string,
  prayerKey: 'Duha' | 'Qiyam' | 'Witr',
  rakahs: number
) {
  const dayLogs = prayerLogs[dateStr] || {};
  const existingLog = dayLogs[prayerKey] || {
    status: 'not_yet' as PrayerStatus,
    sunnahBefore: 0,
    sunnahAfter: 0,
    extraRakahs: 0,
  };
  const newRakahs = Math.max(0, rakahs);
  const newStatus: PrayerStatus = newRakahs > 0 ? 'A' : 'not_yet';
  return {
    ...prayerLogs,
    [dateStr]: {
      ...dayLogs,
      [prayerKey]: {
        ...existingLog,
        status: newStatus,
        extraRakahs: newRakahs,
      },
    },
  };
}

function legacyHandleAddPastFast(
  fastingLogs: Record<string, FastingLog>,
  ramadanQada: RamadanQadaTracker,
  customDate: string,
  fastType: 'Ramadan' | 'Sunnah' | 'Qada' | 'Kaffarah' | 'Nazar',
  hijriOffset: number,
  note = ''
) {
  const hDate = getHijriDate(getDateFromPrayerDay(customDate), hijriOffset);
  if (isForbiddenFastDay(hDate.day, hDate.month)) {
    return { rejected: true as const, fastingLogs, ramadanQada };
  }
  const nextLogs: Record<string, FastingLog> = {
    ...fastingLogs,
    [customDate]: {
      date: customDate,
      hijriDate: hDate.fullString,
      fastType,
      fasted: true,
      isQada: fastType === 'Qada',
      reason: note || undefined,
    },
  };
  const nextQada =
    fastType === 'Qada'
      ? { ...ramadanQada, daysCompleted: ramadanQada.daysCompleted + 1 }
      : ramadanQada;
  return { rejected: false as const, fastingLogs: nextLogs, ramadanQada: nextQada };
}

// ============================================================================
// Characterization & Unified Domain Tests
// ============================================================================

describe('worshipLogging — logPrayerStatus', () => {
  test('characterization: matches usePrayerManagerLogic::handleLogPrayerStatus for A -> D -> B', () => {
    const initialPrayerLogs: Record<string, Record<string, PrayerLog>> = {
      [YESTERDAY]: {
        Fajr: { status: 'not_yet', sunnahBefore: 2, sunnahAfter: 0 },
      },
    };
    const initialQada: PendingQadaPrayer[] = [];

    const stripTimestamp = (state: { prayerLogs: Record<string, Record<string, PrayerLog>>; pendingQadaPrayers: PendingQadaPrayer[] }) => ({
      ...state,
      prayerLogs: Object.fromEntries(
        Object.entries(state.prayerLogs).map(([d, day]) => [
          d,
          Object.fromEntries(
            Object.entries(day).map(([p, log]) => {
              const { timestamp: _ts, ...rest } = log;
              return [p, rest];
            })
          ),
        ])
      ),
    });

    // 1. Mark A
    const leg1 = legacyUsePrayerManagerHandleLogPrayerStatus(
      initialPrayerLogs,
      initialQada,
      YESTERDAY,
      'Fajr',
      'A',
      0,
      'q-1'
    );
    const res1 = logPrayerStatus(
      { prayerLogs: initialPrayerLogs, pendingQadaPrayers: initialQada },
      YESTERDAY,
      { prayer: 'Fajr', status: 'A', todayStr: TODAY, qadaId: 'q-1' }
    );
    assert.equal(res1.ok, true);
    assert.equal(typeof res1.state.prayerLogs[YESTERDAY].Fajr.timestamp, 'number');
    assert.deepEqual(stripTimestamp(res1.state), leg1);

    // 2. Change to D (adds pendingQada)
    const leg2 = legacyUsePrayerManagerHandleLogPrayerStatus(
      leg1.prayerLogs,
      leg1.pendingQadaPrayers,
      YESTERDAY,
      'Fajr',
      'D',
      0,
      'q-2'
    );
    const res2 = logPrayerStatus(res1.state, YESTERDAY, {
      prayer: 'Fajr',
      status: 'D',
      todayStr: TODAY,
      qadaId: 'q-2',
    });
    assert.equal(res2.ok, true);
    assert.equal(typeof res2.state.prayerLogs[YESTERDAY].Fajr.timestamp, 'number');
    assert.deepEqual(stripTimestamp(res2.state), leg2);
    assert.equal(res2.state.pendingQadaPrayers.length, 1);

    // 3. Resolve from D to B (removes pendingQada, preserves sunnahBefore: 2)
    const leg3 = legacyUsePrayerManagerHandleLogPrayerStatus(
      leg2.prayerLogs,
      leg2.pendingQadaPrayers,
      YESTERDAY,
      'Fajr',
      'B',
      0,
      'q-3'
    );
    const res3 = logPrayerStatus(res2.state, YESTERDAY, {
      prayer: 'Fajr',
      status: 'B',
      todayStr: TODAY,
      qadaId: 'q-3',
    });
    assert.equal(res3.ok, true);
    assert.equal(typeof res3.state.prayerLogs[YESTERDAY].Fajr.timestamp, 'number');
    assert.deepEqual(stripTimestamp(res3.state), leg3);
    assert.equal(res3.state.pendingQadaPrayers.length, 0);
    assert.equal(res3.state.prayerLogs[YESTERDAY].Fajr.sunnahBefore, 2);
  });

  test('enforces female-only restriction on E (excused)', () => {
    const baseState = { prayerLogs: {}, pendingQadaPrayers: [] };

    const maleRes = logPrayerStatus(baseState, TODAY, {
      prayer: 'Dhuhr',
      status: 'E',
      gender: 'male',
      todayStr: TODAY,
    });
    assert.equal(maleRes.ok, false);
    if (!maleRes.ok) assert.equal(maleRes.reason, 'female_only_excused');
    assert.equal(maleRes.state, baseState);

    const femaleRes = logPrayerStatus(baseState, TODAY, {
      prayer: 'Dhuhr',
      status: 'E',
      gender: 'female',
      todayStr: TODAY,
    });
    assert.equal(femaleRes.ok, true);
    assert.equal(femaleRes.state.prayerLogs[TODAY].Dhuhr.status, 'E');
  });

  test('rejects future dates and invalid dates without mutating state', () => {
    const baseState = { prayerLogs: {}, pendingQadaPrayers: [] };
    const futureRes = logPrayerStatus(baseState, TOMORROW, {
      prayer: 'Fajr',
      status: 'A',
      todayStr: TODAY,
    });
    assert.equal(futureRes.ok, false);
    if (!futureRes.ok) assert.equal(futureRes.reason, 'future_date');
    assert.equal(futureRes.state, baseState);

    const invalidRes = logPrayerStatus(baseState, '2026-02-30', {
      prayer: 'Fajr',
      status: 'A',
      todayStr: TODAY,
    });
    assert.equal(invalidRes.ok, false);
    if (!invalidRes.ok) assert.equal(invalidRes.reason, 'invalid_date');
  });

  test('allows today and past dates, and E never creates qada (and clears existing qada when switching from D to E)', () => {
    const todayRes = logPrayerStatus(
      { prayerLogs: {}, pendingQadaPrayers: [] },
      TODAY,
      { prayer: 'Asr', status: 'D', todayStr: TODAY, qadaId: 'q-today-asr' }
    );
    assert.equal(todayRes.ok, true);
    assert.equal(todayRes.state.prayerLogs[TODAY].Asr.status, 'D');
    assert.equal(todayRes.state.pendingQadaPrayers.length, 1);

    const pastRes = logPrayerStatus(todayRes.state, YESTERDAY, {
      prayer: 'Fajr',
      status: 'A',
      todayStr: TODAY,
    });
    assert.equal(pastRes.ok, true);
    assert.equal(pastRes.state.prayerLogs[YESTERDAY].Fajr.status, 'A');

    // E on fresh prayer does not create qada
    const femaleFreshE = logPrayerStatus(pastRes.state, TODAY, {
      prayer: 'Maghrib',
      status: 'E',
      gender: 'female',
      todayStr: TODAY,
    });
    assert.equal(femaleFreshE.ok, true);
    assert.equal(femaleFreshE.state.prayerLogs[TODAY].Maghrib.status, 'E');
    assert.equal(
      femaleFreshE.state.pendingQadaPrayers.some(
        (q) => q.date === TODAY && q.prayerName === 'Maghrib'
      ),
      false
    );

    // Switching TODAY Asr from D -> E clears Asr qada without creating a new one
    const femaleSwitchToE = logPrayerStatus(femaleFreshE.state, TODAY, {
      prayer: 'Asr',
      status: 'E',
      gender: 'female',
      todayStr: TODAY,
    });
    assert.equal(femaleSwitchToE.ok, true);
    assert.equal(femaleSwitchToE.state.prayerLogs[TODAY].Asr.status, 'E');
    assert.equal(femaleSwitchToE.state.pendingQadaPrayers.length, 0);

    // Unspecified gender also rejects E
    const unknownGenderE = logPrayerStatus(femaleSwitchToE.state, TODAY, {
      prayer: 'Isha',
      status: 'E',
      todayStr: TODAY,
    });
    assert.equal(unknownGenderE.ok, false);
    if (!unknownGenderE.ok) assert.equal(unknownGenderE.reason, 'female_only_excused');
  });

  test('repairs D record missing from pendingQadaPrayers, prevents duplicates, and preserves unrelated qada IDs', () => {
    const otherDayQada: PendingQadaPrayer = {
      id: 'keep-other-day',
      date: YESTERDAY,
      hijriDate: '٢٦ جمادى الآخرة ١٤٤٨ هـ',
      prayerName: 'Fajr',
    };
    const otherPrayerQada: PendingQadaPrayer = {
      id: 'keep-other-prayer',
      date: TODAY,
      hijriDate: '٢٧ جمادى الآخرة ١٤٤٨ هـ',
      prayerName: 'Dhuhr',
    };

    // Log is already D, but pendingQadaPrayers is missing TODAY/Fajr
    const corruptedMissingState = {
      prayerLogs: {
        [TODAY]: {
          Fajr: { status: 'D' as PrayerStatus, sunnahBefore: 2, sunnahAfter: 0 },
        },
      },
      pendingQadaPrayers: [otherDayQada, otherPrayerQada],
    };

    const repaired = logPrayerStatus(corruptedMissingState, TODAY, {
      prayer: 'Fajr',
      status: 'D',
      todayStr: TODAY,
      qadaId: 'repaired-fajr',
    });
    assert.equal(repaired.ok, true);
    assert.equal(repaired.state.pendingQadaPrayers.length, 3);
    assert.equal(repaired.state.pendingQadaPrayers[0].id, 'keep-other-day');
    assert.equal(repaired.state.pendingQadaPrayers[1].id, 'keep-other-prayer');
    assert.deepEqual(repaired.state.pendingQadaPrayers[2].id, 'repaired-fajr');

    // Re-logging D again does not duplicate
    const noDup = logPrayerStatus(repaired.state, TODAY, {
      prayer: 'Fajr',
      status: 'D',
      todayStr: TODAY,
      qadaId: 'should-not-be-added',
    });
    assert.equal(noDup.ok, true);
    assert.equal(noDup.state.pendingQadaPrayers.length, 3);
    assert.equal(
      noDup.state.pendingQadaPrayers.filter(
        (q) => q.date === TODAY && q.prayerName === 'Fajr'
      ).length,
      1
    );

    // Pre-existing duplicate entries for same (date, prayer) are deduplicated to 1 while preserving unrelated IDs
    const dupState = {
      prayerLogs: noDup.state.prayerLogs,
      pendingQadaPrayers: [
        otherDayQada,
        { id: 'dup-1', date: TODAY, hijriDate: 'h', prayerName: 'Fajr' as PrayerName },
        otherPrayerQada,
        { id: 'dup-2', date: TODAY, hijriDate: 'h', prayerName: 'Fajr' as PrayerName },
      ],
    };
    const deduped = logPrayerStatus(dupState, TODAY, {
      prayer: 'Fajr',
      status: 'D',
      todayStr: TODAY,
    });
    assert.equal(deduped.ok, true);
    assert.deepEqual(
      deduped.state.pendingQadaPrayers.map((q) => q.id),
      ['keep-other-day', 'dup-1', 'keep-other-prayer']
    );

    // Setting TODAY/Fajr to not_yet removes only TODAY/Fajr and keeps otherDayQada & otherPrayerQada with their exact IDs
    const cleared = logPrayerStatus(deduped.state, TODAY, {
      prayer: 'Fajr',
      status: 'not_yet',
      todayStr: TODAY,
    });
    assert.equal(cleared.ok, true);
    assert.deepEqual(
      cleared.state.pendingQadaPrayers.map((q) => q.id),
      ['keep-other-day', 'keep-other-prayer']
    );
  });
});

describe('worshipLogging — setSunnahRakahs', () => {
  test('characterization: matches handleUpdateSunnah delta, floor 0, and max cap', () => {
    const baseLogs: Record<string, Record<string, PrayerLog>> = {
      [YESTERDAY]: {
        Dhuhr: { status: 'A', sunnahBefore: 2, sunnahAfter: 0 },
      },
    };

    const leg1 = legacyHandleUpdateSunnah(baseLogs, YESTERDAY, 'Dhuhr', 'before', 2, 4);
    const res1 = setSunnahRakahs({ prayerLogs: baseLogs }, YESTERDAY, {
      prayer: 'Dhuhr',
      sunnahType: 'before',
      delta: 2,
      max: 4,
      todayStr: TODAY,
    });
    assert.equal(res1.ok, true);
    assert.deepEqual(res1.state.prayerLogs, leg1);

    // Exceeding max clamps to 4
    const leg2 = legacyHandleUpdateSunnah(leg1, YESTERDAY, 'Dhuhr', 'before', 2, 4);
    const res2 = setSunnahRakahs(res1.state, YESTERDAY, {
      prayer: 'Dhuhr',
      sunnahType: 'before',
      delta: 2,
      max: 4,
      todayStr: TODAY,
    });
    assert.deepEqual(res2.state.prayerLogs, leg2);
    assert.equal(res2.state.prayerLogs[YESTERDAY].Dhuhr.sunnahBefore, 4);

    // Uncapped when max is omitted (DailyPrayerCard behavior)
    const leg3 = legacyHandleUpdateSunnah(leg2, YESTERDAY, 'Dhuhr', 'after', 4);
    const res3 = setSunnahRakahs(res2.state, YESTERDAY, {
      prayer: 'Dhuhr',
      sunnahType: 'after',
      delta: 4,
      todayStr: TODAY,
    });
    assert.deepEqual(res3.state.prayerLogs, leg3);
    assert.equal(res3.state.prayerLogs[YESTERDAY].Dhuhr.sunnahAfter, 4);

    // Decrement floors at 0
    const leg4 = legacyHandleUpdateSunnah(leg3, YESTERDAY, 'Dhuhr', 'after', -10);
    const res4 = setSunnahRakahs(res3.state, YESTERDAY, {
      prayer: 'Dhuhr',
      sunnahType: 'after',
      delta: -10,
      todayStr: TODAY,
    });
    assert.deepEqual(res4.state.prayerLogs, leg4);
    assert.equal(res4.state.prayerLogs[YESTERDAY].Dhuhr.sunnahAfter, 0);
  });

  test('supports absolute rakahs toggle (PrayerQuickLogModal) and rejects future dates', () => {
    const resSet = setSunnahRakahs({ prayerLogs: {} }, TODAY, {
      prayer: 'Fajr',
      sunnahType: 'before',
      rakahs: 2,
      max: 2,
      todayStr: TODAY,
    });
    assert.equal(resSet.ok, true);
    assert.equal(resSet.state.prayerLogs[TODAY].Fajr.sunnahBefore, 2);

    const futureRes = setSunnahRakahs(resSet.state, TOMORROW, {
      prayer: 'Fajr',
      sunnahType: 'before',
      delta: 2,
      todayStr: TODAY,
    });
    assert.equal(futureRes.ok, false);
    if (!futureRes.ok) assert.equal(futureRes.reason, 'future_date');
  });
});

describe('worshipLogging — updateNafilah', () => {
  test('characterization: matches handleUpdateNafilah for Duha, Qiyam, Witr (>0 and 0 reset)', () => {
    const baseLogs: Record<string, Record<string, PrayerLog>> = {};

    const legDuha = legacyHandleUpdateNafilah(baseLogs, YESTERDAY, 'Duha', 4);
    const resDuha = updateNafilah({ prayerLogs: baseLogs }, YESTERDAY, {
      type: 'Duha',
      rakahs: 4,
      todayStr: TODAY,
    });
    assert.equal(resDuha.ok, true);
    assert.deepEqual(resDuha.state.prayerLogs, legDuha);

    const legWitr = legacyHandleUpdateNafilah(legDuha, YESTERDAY, 'Witr', 3);
    const resWitr = updateNafilah(resDuha.state, YESTERDAY, {
      type: 'Witr',
      rakahs: 3,
      todayStr: TODAY,
    });
    assert.deepEqual(resWitr.state.prayerLogs, legWitr);

    const legReset = legacyHandleUpdateNafilah(legWitr, YESTERDAY, 'Witr', 0);
    const resReset = updateNafilah(resWitr.state, YESTERDAY, {
      type: 'Witr',
      rakahs: 0,
      todayStr: TODAY,
    });
    assert.deepEqual(resReset.state.prayerLogs, legReset);
    assert.equal(resReset.state.prayerLogs[YESTERDAY].Witr.status, 'not_yet');
  });

  test('syncs voluntaryPrayerLogs when present and supports Shafi & Taraweeh', () => {
    const initialVoluntary: VoluntaryPrayerLog[] = [
      { id: 'v-old', appPrayerDay: YESTERDAY, type: 'qiyam', rakaat: 2, loggedAt: 100 },
    ];
    const resQiyam = updateNafilah(
      { prayerLogs: {}, voluntaryPrayerLogs: initialVoluntary },
      YESTERDAY,
      { type: 'Qiyam', rakahs: 8, todayStr: TODAY, logId: 'v-new', loggedAt: 200 }
    );
    assert.equal(resQiyam.ok, true);
    assert.equal(resQiyam.state.prayerLogs[YESTERDAY].Qiyam.extraRakahs, 8);
    assert.deepEqual(resQiyam.state.voluntaryPrayerLogs, [
      { id: 'v-new', appPrayerDay: YESTERDAY, type: 'qiyam', rakaat: 8, loggedAt: 200 },
    ]);

    // Shafi (stored in voluntaryPrayerLogs without polluting prayerLogs)
    const resShafi = updateNafilah(resQiyam.state, YESTERDAY, {
      type: 'Shafi',
      rakahs: 2,
      todayStr: TODAY,
      logId: 'v-shafi',
      loggedAt: 300,
    });
    assert.equal(resShafi.ok, true);
    assert.equal(resShafi.state.prayerLogs[YESTERDAY].Shafi, undefined);
    assert.equal(resShafi.state.voluntaryPrayerLogs?.length, 2);

    // Rejects future date
    const futureRes = updateNafilah(resShafi.state, TOMORROW, {
      type: 'Duha',
      rakahs: 2,
      todayStr: TODAY,
    });
    assert.equal(futureRes.ok, false);
    if (!futureRes.ok) assert.equal(futureRes.reason, 'future_date');
  });

  test('dual-writes Duha/Qiyam/Witr to both stores, keeps Shafi/Taraweeh voluntary-only, and resetting (0) clears both', () => {
    const initialState = {
      prayerLogs: {} as Record<string, Record<string, PrayerLog>>,
      voluntaryPrayerLogs: [
        { id: 'prev-day', appPrayerDay: YESTERDAY, type: 'duha' as const, rakaat: 2, loggedAt: 50 },
      ] as VoluntaryPrayerLog[],
    };

    // 1. Dual write for Duha, Qiyam, Witr on TODAY
    const resDuha = updateNafilah(initialState, TODAY, {
      type: 'Duha',
      rakahs: 4,
      todayStr: TODAY,
      logId: 'v-duha-today',
      loggedAt: 100,
    });
    assert.equal(resDuha.ok, true);
    assert.equal(resDuha.state.prayerLogs[TODAY].Duha.status, 'A');
    assert.equal(resDuha.state.prayerLogs[TODAY].Duha.extraRakahs, 4);
    assert.ok(
      resDuha.state.voluntaryPrayerLogs?.some(
        (l) => l.appPrayerDay === TODAY && l.type === 'duha' && l.rakaat === 4
      )
    );

    const resWitr = updateNafilah(resDuha.state, TODAY, {
      type: 'Witr',
      rakahs: 3,
      todayStr: TODAY,
      logId: 'v-witr-today',
      loggedAt: 110,
    });
    assert.equal(resWitr.state.prayerLogs[TODAY].Witr.status, 'A');
    assert.equal(resWitr.state.prayerLogs[TODAY].Witr.extraRakahs, 3);
    assert.ok(
      resWitr.state.voluntaryPrayerLogs?.some(
        (l) => l.appPrayerDay === TODAY && l.type === 'witr' && l.rakaat === 3
      )
    );

    // 2. Shafi & Taraweeh stay only in voluntaryPrayerLogs
    const resTaraweeh = updateNafilah(resWitr.state, TODAY, {
      type: 'taraweeh',
      rakahs: 8,
      todayStr: TODAY,
      logId: 'v-taraweeh-today',
      loggedAt: 120,
    });
    assert.equal((resTaraweeh.state.prayerLogs[TODAY] as Record<string, unknown>).taraweeh, undefined);
    assert.equal((resTaraweeh.state.prayerLogs[TODAY] as Record<string, unknown>).Taraweeh, undefined);
    assert.ok(
      resTaraweeh.state.voluntaryPrayerLogs?.some(
        (l) => l.appPrayerDay === TODAY && l.type === 'taraweeh' && l.rakaat === 8
      )
    );

    // 3. Resetting Duha (rakahs: 0) on TODAY clears BOTH prayerLogs and voluntaryPrayerLogs, without touching YESTERDAY or Witr
    const resClearDuha = updateNafilah(resTaraweeh.state, TODAY, {
      type: 'Duha',
      rakahs: 0,
      todayStr: TODAY,
    });
    assert.equal(resClearDuha.ok, true);
    assert.equal(resClearDuha.state.prayerLogs[TODAY].Duha.status, 'not_yet');
    assert.equal(resClearDuha.state.prayerLogs[TODAY].Duha.extraRakahs, 0);
    assert.equal(
      resClearDuha.state.voluntaryPrayerLogs?.some(
        (l) => l.appPrayerDay === TODAY && l.type === 'duha'
      ),
      false
    );
    // Yesterday Duha & Today Witr/Taraweeh remain intact
    assert.ok(
      resClearDuha.state.voluntaryPrayerLogs?.some(
        (l) => l.appPrayerDay === YESTERDAY && l.type === 'duha' && l.rakaat === 2
      )
    );
    assert.equal(resClearDuha.state.prayerLogs[TODAY].Witr.status, 'A');
  });
});

describe('worshipLogging — setFasting', () => {
  const baseQada: RamadanQadaTracker = {
    daysOwed: 5,
    daysCompleted: 1,
    trackMode: 'fasting',
    fidyaTarget: 0,
    fidyaCompleted: 0,
  };

  test('characterization: matches FastingTracker::handleAddPastFast and handleDeleteLog', () => {
    const pastNonEid = YESTERDAY; // 2026-12-06
    const legAdd = legacyHandleAddPastFast({}, baseQada, pastNonEid, 'Qada', 0, 'قضاء رمضان');
    assert.equal(legAdd.rejected, false);

    const resAdd = setFasting({ fastingLogs: {}, ramadanQada: baseQada }, pastNonEid, {
      fasted: true,
      fastType: 'Qada',
      reason: 'قضاء رمضان',
      hijriOffset: 0,
      todayStr: TODAY,
    });
    assert.equal(resAdd.ok, true);
    assert.deepEqual(resAdd.state.fastingLogs, legAdd.fastingLogs);
    assert.deepEqual(resAdd.state.ramadanQada, legAdd.ramadanQada);
    assert.equal(resAdd.state.ramadanQada.daysCompleted, 2);

    // Deleting/unfasting Qada decrements daysCompleted and removes key
    const resDel = setFasting(resAdd.state, pastNonEid, {
      fasted: false,
      todayStr: TODAY,
    });
    assert.equal(resDel.ok, true);
    assert.equal(resDel.state.fastingLogs[pastNonEid], undefined);
    assert.equal(resDel.state.ramadanQada.daysCompleted, 1);
  });

  test('prevents duplicate daysCompleted increment when updating existing Qada day and rejects Eid/future dates', () => {
    const res1 = setFasting({ fastingLogs: {}, ramadanQada: baseQada }, YESTERDAY, {
      fasted: true,
      fastType: 'Qada',
      todayStr: TODAY,
    });
    assert.equal(res1.state.ramadanQada.daysCompleted, 2);

    // Re-saving same day as Qada with updated reason keeps daysCompleted at 2
    const res2 = setFasting(res1.state, YESTERDAY, {
      fasted: true,
      fastType: 'Qada',
      reason: 'تحديث الملاحظة',
      todayStr: TODAY,
    });
    assert.equal(res2.ok, true);
    assert.equal(res2.state.ramadanQada.daysCompleted, 2);
    assert.equal(res2.state.fastingLogs[YESTERDAY].reason, 'تحديث الملاحظة');

    // Forbidden Eid day
    const eidStr = findForbiddenFastDateStr();
    const resEid = setFasting({ fastingLogs: {}, ramadanQada: baseQada }, eidStr, {
      fasted: true,
      fastType: 'Sunnah',
      todayStr: '2026-12-31',
    });
    assert.equal(resEid.ok, false);
    if (!resEid.ok) assert.equal(resEid.reason, 'forbidden_fast_day');

    // Future date (cannot add/toggle a new future entry)
    const resFuture = setFasting(res2.state, TOMORROW, {
      toggle: true,
      todayStr: TODAY,
    });
    assert.equal(resFuture.ok, false);
    if (!resFuture.ok) assert.equal(resFuture.reason, 'future_date');

    // Deleting an already-existing future planned fast entry succeeds
    const existingFutureState = {
      fastingLogs: {
        [TOMORROW]: {
          date: TOMORROW,
          hijriDate: '٢٨ جمادى الآخرة ١٤٤٨ هـ',
          fastType: 'Sunnah' as const,
          fasted: true,
          isQada: false,
        },
      },
      ramadanQada: baseQada,
    };
    const resDelFuture = setFasting(existingFutureState, TOMORROW, {
      fasted: false,
      todayStr: TODAY,
    });
    assert.equal(resDelFuture.ok, true);
    assert.equal(resDelFuture.state.fastingLogs[TOMORROW], undefined);
  });
});

describe('worshipLogging — addQuranPages', () => {
  test('characterization: matches handleQuickLogQuran and KhatmaActiveCard::handleQuickAdd', () => {
    const existingSessions: QuranSession[] = [
      { id: 'old-1', date: YESTERDAY, sessionType: 'read', unitType: 'pages', unitValue: 4 },
    ];
    const khatma: QuranKhatma = {
      id: 'k-1',
      name: 'الختمة',
      startDate: '2026-12-01',
      durationDays: 30,
      totalPages: 604,
      currentPage: 600,
      status: 'active',
    };

    // Simple session log (no khatma sync)
    const resSimple = addQuranPages({ quranSessions: existingSessions }, YESTERDAY, {
      pages: 2,
      todayStr: TODAY,
      sessionId: 'new-1',
    });
    assert.equal(resSimple.ok, true);
    assert.equal(resSimple.state.quranSessions.length, 2);
    assert.deepEqual(resSimple.state.quranSessions[0], {
      id: 'new-1',
      date: YESTERDAY,
      sessionType: 'read',
      unitType: 'pages',
      unitValue: 2,
    });

    // Khatma completion sync matching KhatmaActiveCard::handleQuickAdd
    const resKhatma = addQuranPages(
      { quranSessions: existingSessions, khatmat: [khatma] },
      TODAY,
      {
        pages: 10,
        khatmaId: 'k-1',
        todayStr: TODAY,
        sessionId: 'new-2',
        nowIso: '2026-12-07T12:00:00.000Z',
      }
    );
    assert.equal(resKhatma.ok, true);
    const updatedK = resKhatma.state.khatmat?.[0];
    assert.equal(updatedK?.currentPage, 604);
    assert.equal(updatedK?.status, 'completed');
    assert.equal(updatedK?.completedAt, '2026-12-07T12:00:00.000Z');
    const attr = attributeKhatmaToHijriYear(updatedK!, resKhatma.state.quranSessions);
    assert.equal(updatedK?.attributedHijriYear, attr.hijriYear);
    if (resKhatma.ok) {
      assert.equal(resKhatma.khatmaCompletion?.khatma.id, 'k-1');
      assert.equal(resKhatma.khatmaCompletion?.attribution.hijriYear, attr.hijriYear);
    }
  });

  test('computes attributedHijriYear using sessions including the new completing session', () => {
    const prevYearDate = '2025-06-20'; // 1446 AH
    const newYearDate = '2025-07-10'; // 1447 AH
    const existingSessions: QuranSession[] = [
      { id: 's-prev', date: prevYearDate, sessionType: 'read', unitType: 'pages', unitValue: 200, khatmaId: 'k-yr' },
    ];
    const khatma: QuranKhatma = {
      id: 'k-yr',
      name: 'ختمة العام',
      startDate: prevYearDate,
      durationDays: 30,
      totalPages: 604,
      currentPage: 200,
      status: 'active',
    };

    const res = addQuranPages(
      { quranSessions: existingSessions, khatmat: [khatma] },
      newYearDate,
      {
        pages: 404,
        khatmaId: 'k-yr',
        todayStr: TODAY,
        sessionId: 's-finish',
        nowIso: '2025-07-10T10:00:00.000Z',
      }
    );
    assert.equal(res.ok, true);
    const newYearHijri = getHijriDate(getDateFromPrayerDay(newYearDate)).year;
    assert.equal(res.state.khatmat?.[0].attributedHijriYear, newYearHijri);
    if (res.ok) {
      assert.equal(res.khatmaCompletion?.attribution.needsUserChoice, false);
      assert.equal(res.khatmaCompletion?.attribution.hijriYear, newYearHijri);
    }
  });

  test('supports negative corrections and rejects future dates or invalid negative non-corrections', () => {
    const emptyState: { quranSessions: QuranSession[] } = { quranSessions: [] };
    const resCorrection = addQuranPages(emptyState, YESTERDAY, {
      pages: -3,
      isCorrection: true,
      todayStr: TODAY,
      sessionId: 'corr-1',
    });
    assert.equal(resCorrection.ok, true);
    assert.equal(resCorrection.state.quranSessions[0].unitValue, -3);
    assert.equal(resCorrection.state.quranSessions[0].isCorrection, true);

    const resBadNeg = addQuranPages(emptyState, TODAY, {
      pages: -3,
      todayStr: TODAY,
    });
    assert.equal(resBadNeg.ok, false);
    if (!resBadNeg.ok) assert.equal(resBadNeg.reason, 'invalid_amount');

    const resFuture = addQuranPages(emptyState, TOMORROW, {
      pages: 4,
      todayStr: TODAY,
    });
    assert.equal(resFuture.ok, false);
    if (!resFuture.ok) assert.equal(resFuture.reason, 'future_date');
  });
});
