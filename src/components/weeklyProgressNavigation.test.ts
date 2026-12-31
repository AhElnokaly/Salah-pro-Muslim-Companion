import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { getDateFromPrayerDay } from '../utils/prayerDayBoundary';
import { calculateWeeklyHabitProgress } from '../utils/progressEngine';
import {
  SALAH_SUBTAB_NAV_DELAY_MS,
  SALAH_SUBTAB_NAV_EVENT,
  canStepForward,
  cancelPendingSalahSubtabEvent,
  getWeekBoundsForDateKey,
  getWorshipDestination,
  navigateToWorship,
  stepSelectedDateKey,
  toSelectedDateState,
} from './weeklyProgressNavigation';

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function withMockWindow<T>(
  run: (events: Array<{ type: string; detail: unknown }>, timeline: string[]) => Promise<T> | T
): Promise<T> {
  const events: Array<{ type: string; detail: unknown }> = [];
  const timeline: string[] = [];

  const prevWindow = (globalThis as { window?: unknown }).window;
  const prevCustomEvent = (globalThis as { CustomEvent?: unknown }).CustomEvent;

  (globalThis as { window?: unknown }).window = {
    dispatchEvent: (evt: { type: string; detail?: unknown }) => {
      events.push({ type: evt.type, detail: evt.detail });
      timeline.push(`event:${evt.type}:${String(evt.detail)}`);
      return true;
    },
  };

  (globalThis as { CustomEvent?: unknown }).CustomEvent = class MockCustomEvent {
    type: string;
    detail: unknown;
    constructor(type: string, init?: { detail?: unknown }) {
      this.type = type;
      this.detail = init?.detail;
    }
  };

  return Promise.resolve()
    .then(() => run(events, timeline))
    .finally(() => {
      cancelPendingSalahSubtabEvent();
      (globalThis as { window?: unknown }).window = prevWindow;
      (globalThis as { CustomEvent?: unknown }).CustomEvent = prevCustomEvent;
    });
}

describe('weeklyProgressNavigation — getWorshipDestination', () => {
  test('maps all 5 worships (including dhikr alias) to exact tabs and salah worship subtab event', () => {
    assert.deepEqual(getWorshipDestination('salah'), {
      tab: 'salah',
      customEventName: SALAH_SUBTAB_NAV_EVENT,
      subTab: 'worship',
    });

    assert.deepEqual(getWorshipDestination('sunnah'), {
      tab: 'salah',
      customEventName: SALAH_SUBTAB_NAV_EVENT,
      subTab: 'worship',
    });

    assert.deepEqual(getWorshipDestination('adhkar'), {
      tab: 'adhkar',
    });

    assert.deepEqual(getWorshipDestination('dhikr'), {
      tab: 'adhkar',
    });

    assert.deepEqual(getWorshipDestination('fasting'), {
      tab: 'fasting',
    });

    assert.deepEqual(getWorshipDestination('quran'), {
      tab: 'quran',
    });
  });

  test('switches tab synchronously BEFORE dispatching navigate-salah-subtab after 50ms delay for salah and sunnah', async () => {
    await withMockWindow(async (events, timeline) => {
      assert.doesNotThrow(() => navigateToWorship('salah', undefined));

      navigateToWorship('salah', (tab) => {
        timeline.push(`tab:${tab}`);
      });

      // Immediately after click: tab has switched, event must NOT have fired yet
      assert.deepEqual(timeline, ['tab:salah']);
      assert.equal(events.length, 0);

      await delay(SALAH_SUBTAB_NAV_DELAY_MS + 35);

      assert.deepEqual(timeline, [
        'tab:salah',
        `event:${SALAH_SUBTAB_NAV_EVENT}:worship`,
      ]);
      assert.deepEqual(events, [
        { type: SALAH_SUBTAB_NAV_EVENT, detail: 'worship' },
      ]);

      // Verify sunnah uses the exact same tab-first then delayed-event ordering
      events.length = 0;
      timeline.length = 0;

      navigateToWorship('sunnah', (tab) => {
        timeline.push(`tab:${tab}`);
      });

      assert.deepEqual(timeline, ['tab:salah']);
      assert.equal(events.length, 0);

      await delay(SALAH_SUBTAB_NAV_DELAY_MS + 35);

      assert.deepEqual(timeline, [
        'tab:salah',
        `event:${SALAH_SUBTAB_NAV_EVENT}:worship`,
      ]);
      assert.deepEqual(events, [
        { type: SALAH_SUBTAB_NAV_EVENT, detail: 'worship' },
      ]);
    });
  });

  test('deduplicates rapid double-taps so navigate-salah-subtab fires only once', async () => {
    await withMockWindow(async (events, timeline) => {
      navigateToWorship('salah', (tab) => timeline.push(`tab:${tab}`));
      await delay(10);
      navigateToWorship('salah', (tab) => timeline.push(`tab:${tab}`));

      // Neither click should have dispatched before the 50ms debounce window elapses
      assert.equal(events.length, 0);

      await delay(SALAH_SUBTAB_NAV_DELAY_MS + 40);

      assert.deepEqual(timeline, [
        'tab:salah',
        'tab:salah',
        `event:${SALAH_SUBTAB_NAV_EVENT}:worship`,
      ]);
      assert.deepEqual(events, [
        { type: SALAH_SUBTAB_NAV_EVENT, detail: 'worship' },
      ]);
    });
  });

  test('dispatches no subtab event for adhkar, fasting, and quran', async () => {
    await withMockWindow(async (events, timeline) => {
      navigateToWorship('adhkar', (tab) => timeline.push(`tab:${tab}`));
      navigateToWorship('fasting', (tab) => timeline.push(`tab:${tab}`));
      navigateToWorship('quran', (tab) => timeline.push(`tab:${tab}`));

      await delay(SALAH_SUBTAB_NAV_DELAY_MS + 35);

      assert.deepEqual(timeline, ['tab:adhkar', 'tab:fasting', 'tab:quran']);
      assert.equal(events.length, 0);
    });
  });
});

describe('weeklyProgressNavigation — day and week stepping', () => {
  const TODAY = '2026-12-15'; // Tuesday (week: 2026-12-12..2026-12-18)

  test('steps day by -1 and +1 while updating selectedDate state', () => {
    const dayMinus1 = stepSelectedDateKey('2026-12-14', -1, TODAY);
    assert.equal(dayMinus1, '2026-12-13');
    assert.equal(toSelectedDateState(dayMinus1, TODAY), '2026-12-13');

    const dayPlus1 = stepSelectedDateKey('2026-12-13', 1, TODAY);
    assert.equal(dayPlus1, '2026-12-14');

    const backToToday = stepSelectedDateKey('2026-12-14', 1, TODAY);
    assert.equal(backToToday, TODAY);
    assert.equal(toSelectedDateState(backToToday, TODAY), null);
  });

  test('crosses Saturday <-> Friday week boundaries automatically and matches calculateWeeklyHabitProgress', () => {
    const friday = '2026-12-11'; // Friday
    const nextDay = stepSelectedDateKey(friday, 1, TODAY);
    assert.equal(nextDay, '2026-12-12'); // Saturday (new week)

    const fridayBounds = getWeekBoundsForDateKey(friday);
    const saturdayBounds = getWeekBoundsForDateKey(nextDay);
    assert.deepEqual(fridayBounds, { weekStartKey: '2026-12-05', weekEndKey: '2026-12-11' });
    assert.deepEqual(saturdayBounds, { weekStartKey: '2026-12-12', weekEndKey: '2026-12-18' });

    const prevDayFromSaturday = stepSelectedDateKey(nextDay, -1, TODAY);
    assert.equal(prevDayFromSaturday, friday);
    assert.deepEqual(getWeekBoundsForDateKey(prevDayFromSaturday), fridayBounds);

    const engineBoard = calculateWeeklyHabitProgress({
      prayerLogs: {},
      fastingLogs: {},
      dhikrLogs: {},
      referenceDate: getDateFromPrayerDay(nextDay),
    });
    assert.equal(engineBoard.weekStartKey, saturdayBounds.weekStartKey);
    assert.equal(engineBoard.weekEndKey, saturdayBounds.weekEndKey);
  });

  test('caps forward day and week navigation strictly at todayKey', () => {
    assert.equal(canStepForward(TODAY, TODAY), false);
    assert.equal(canStepForward('2026-12-16', TODAY), false);
    assert.equal(canStepForward('2026-12-14', TODAY), true);

    // At today, neither +1 nor +7 can move past today
    assert.equal(stepSelectedDateKey(TODAY, 1, TODAY), TODAY);
    assert.equal(stepSelectedDateKey(TODAY, 7, TODAY), TODAY);

    // Two days before today, +7 clamps to todayKey
    assert.equal(stepSelectedDateKey('2026-12-13', 7, TODAY), TODAY);
    assert.equal(toSelectedDateState(stepSelectedDateKey('2026-12-13', 7, TODAY), TODAY), null);
  });

  test('steps week by -7 and +7 as before when within today bound', () => {
    const prevWeek = stepSelectedDateKey(TODAY, -7, TODAY);
    assert.equal(prevWeek, '2026-12-08');
    assert.deepEqual(getWeekBoundsForDateKey(prevWeek), {
      weekStartKey: '2026-12-05',
      weekEndKey: '2026-12-11',
    });

    const twoWeeksBack = stepSelectedDateKey(prevWeek, -7, TODAY);
    assert.equal(twoWeeksBack, '2026-12-01');

    const forwardOneWeek = stepSelectedDateKey(twoWeeksBack, 7, TODAY);
    assert.equal(forwardOneWeek, '2026-12-08');
  });
});

