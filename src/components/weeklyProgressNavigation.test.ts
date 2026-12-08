import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import {
  SALAH_SUBTAB_NAV_DELAY_MS,
  SALAH_SUBTAB_NAV_EVENT,
  cancelPendingSalahSubtabEvent,
  getWorshipDestination,
  navigateToWorship,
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
