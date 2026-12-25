/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  executeAthanSimulationTrigger,
  parseAutoAthanUrlParam,
} from './useAppGlobalEvents';
import type { PrayerName } from '../../types';

describe('useAppGlobalEvents - ?autoAthan=true native RingCoordinator guard', () => {
  it('parseAutoAthanUrlParam parses autoAthan=true with prayer or defaults to Dhuhr', () => {
    assert.deepEqual(parseAutoAthanUrlParam('?autoAthan=true&prayer=Maghrib'), {
      prayerName: 'Maghrib',
      autoAthan: true,
    });
    assert.deepEqual(parseAutoAthanUrlParam('?autoAthan=true'), {
      prayerName: 'Dhuhr',
      autoAthan: true,
    });
    assert.equal(parseAutoAthanUrlParam('?autoAthan=false&prayer=Fajr'), null);
    assert.equal(parseAutoAthanUrlParam(''), null);
  });

  it('Native + RingCoordinator flag ON + autoAthan=true: opens athan UI without playing web audio', async () => {
    let overlayPrayer: PrayerName | null = null;
    let overlayOpen = false;
    let toggleCalls = 0;
    let pauseCalls = 0;

    await executeAthanSimulationTrigger({
      detail: { prayerName: 'Maghrib', autoAthan: true },
      current: 'Asr',
      next: 'Maghrib',
      setAthanOverlayPrayer: (p) => {
        overlayPrayer = p;
      },
      setShowAthanOverlay: (show) => {
        overlayOpen = show;
      },
      globalAudioRef: {
        current: {
          pause: () => {
            pauseCalls += 1;
          },
          currentTime: 5,
        } as unknown as HTMLAudioElement,
      },
      togglePlayAthanGlobal: () => {
        toggleCalls += 1;
      },
      isNativePlatform: true,
      getRingCoordinatorEnabledImpl: async () => true,
    });

    assert.equal(overlayPrayer, 'Maghrib');
    assert.equal(overlayOpen, true);
    assert.equal(toggleCalls, 0);
    assert.equal(pauseCalls, 0);
  });

  it('Native + RingCoordinator flag OFF + autoAthan=true: opens athan UI and plays web audio', async () => {
    let overlayPrayer: PrayerName | null = null;
    let overlayOpen = false;
    const toggleCalls: Array<{ muezzinId?: string; prayerName?: PrayerName }> = [];
    let pauseCalls = 0;

    await executeAthanSimulationTrigger({
      detail: { prayerName: 'Fajr', autoAthan: true },
      current: 'Isha',
      next: 'Fajr',
      setAthanOverlayPrayer: (p) => {
        overlayPrayer = p;
      },
      setShowAthanOverlay: (show) => {
        overlayOpen = show;
      },
      globalAudioRef: {
        current: {
          pause: () => {
            pauseCalls += 1;
          },
          currentTime: 5,
        } as unknown as HTMLAudioElement,
      },
      togglePlayAthanGlobal: (muezzinId, prayerName) => {
        toggleCalls.push({ muezzinId, prayerName });
      },
      isNativePlatform: true,
      getRingCoordinatorEnabledImpl: async () => false,
    });

    assert.equal(overlayPrayer, 'Fajr');
    assert.equal(overlayOpen, true);
    assert.equal(pauseCalls, 1);
    assert.deepEqual(toggleCalls, [{ muezzinId: undefined, prayerName: 'Fajr' }]);
  });

  it('Native + flag lookup throws + autoAthan=true: falls back to web audio unchanged', async () => {
    let overlayOpen = false;
    let toggleCalls = 0;

    await executeAthanSimulationTrigger({
      detail: { prayerName: 'Isha', autoAthan: true },
      current: 'Maghrib',
      next: 'Isha',
      setAthanOverlayPrayer: () => {},
      setShowAthanOverlay: (show) => {
        overlayOpen = show;
      },
      globalAudioRef: { current: null },
      togglePlayAthanGlobal: () => {
        toggleCalls += 1;
      },
      isNativePlatform: true,
      getRingCoordinatorEnabledImpl: async () => {
        throw new Error('bridge_error');
      },
    });

    assert.equal(overlayOpen, true);
    assert.equal(toggleCalls, 1);
  });

  it('Web (non-native) + autoAthan=true: never checks native flag and plays web audio', async () => {
    let flagChecked = false;
    let overlayOpen = false;
    let toggleCalls = 0;

    await executeAthanSimulationTrigger({
      detail: { prayerName: 'Asr', autoAthan: true },
      current: 'Dhuhr',
      next: 'Asr',
      setAthanOverlayPrayer: () => {},
      setShowAthanOverlay: (show) => {
        overlayOpen = show;
      },
      globalAudioRef: { current: null },
      togglePlayAthanGlobal: () => {
        toggleCalls += 1;
      },
      isNativePlatform: false,
      getRingCoordinatorEnabledImpl: async () => {
        flagChecked = true;
        return true;
      },
    });

    assert.equal(flagChecked, false);
    assert.equal(overlayOpen, true);
    assert.equal(toggleCalls, 1);
  });

  it('Manual preview on Native even with RingCoordinator flag ON: unchanged (plays web audio)', async () => {
    let flagChecked = false;
    let overlayPrayer: PrayerName | null = null;
    let overlayOpen = false;
    const toggleCalls: Array<{ muezzinId?: string; prayerName?: PrayerName }> = [];

    await executeAthanSimulationTrigger({
      detail: { prayerName: 'Dhuhr', muezzinId: 'makkah' },
      current: 'Dhuhr',
      next: 'Asr',
      setAthanOverlayPrayer: (p) => {
        overlayPrayer = p;
      },
      setShowAthanOverlay: (show) => {
        overlayOpen = show;
      },
      globalAudioRef: { current: null },
      togglePlayAthanGlobal: (muezzinId, prayerName) => {
        toggleCalls.push({ muezzinId, prayerName });
      },
      isNativePlatform: true,
      getRingCoordinatorEnabledImpl: async () => {
        flagChecked = true;
        return true;
      },
    });

    assert.equal(flagChecked, false);
    assert.equal(overlayPrayer, 'Dhuhr');
    assert.equal(overlayOpen, true);
    assert.deepEqual(toggleCalls, [{ muezzinId: 'makkah', prayerName: 'Dhuhr' }]);
  });

  it('Handles null CustomEvent.detail without throwing (e.g. AppHeader simulator trigger)', async () => {
    let overlayPrayer: PrayerName | null = null;
    let overlayOpen = false;
    const toggleCalls: Array<{ muezzinId?: string; prayerName?: PrayerName }> = [];

    await executeAthanSimulationTrigger({
      detail: null,
      current: 'Asr',
      next: 'Maghrib',
      setAthanOverlayPrayer: (p) => {
        overlayPrayer = p;
      },
      setShowAthanOverlay: (show) => {
        overlayOpen = show;
      },
      globalAudioRef: { current: null },
      togglePlayAthanGlobal: (muezzinId, prayerName) => {
        toggleCalls.push({ muezzinId, prayerName });
      },
      isNativePlatform: false,
    });

    assert.equal(overlayPrayer, 'Asr');
    assert.equal(overlayOpen, true);
    assert.deepEqual(toggleCalls, [{ muezzinId: undefined, prayerName: 'Asr' }]);
  });
});
