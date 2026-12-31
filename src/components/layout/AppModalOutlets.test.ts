/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { describe, it, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { Capacitor } from '@capacitor/core';
import { dismissCustomAlarmPlayback } from './AppModalOutlets';

describe('AppModalOutlets - CustomAlarmOverlay Stop/Snooze native coordinator guard', () => {
  let origIsNative: () => boolean;

  beforeEach(() => {
    origIsNative = Capacitor.isNativePlatform;
  });

  afterEach(() => {
    (Capacitor as any).isNativePlatform = origIsNative;
  });

  it('Native + RingCoordinator flag ON: stops web sound and calls targeted stopNativeCustomAlarm with alarmId & snoozeOf', async () => {
    (Capacitor as any).isNativePlatform = () => true;
    let webStopCalls = 0;
    const nativeCalls: Array<{ alarmId: string; snoozeOf?: string }> = [];

    await dismissCustomAlarmPlayback(
      { id: 'snooze_1735_abc', snoozeOf: 'alarm_before_salah' },
      { current: null },
      {
        stopSpiritualSoundImpl: () => {
          webStopCalls += 1;
        },
        getRingCoordinatorEnabledImpl: async () => true,
        stopNativeCustomAlarmImpl: async (opts) => {
          nativeCalls.push(opts);
          return true;
        },
      }
    );

    assert.equal(webStopCalls, 1);
    assert.deepEqual(nativeCalls, [
      { alarmId: 'snooze_1735_abc', snoozeOf: 'alarm_before_salah' },
    ]);
  });

  it('Native + RingCoordinator flag OFF: stops web sound only and skips native coordinator stop', async () => {
    (Capacitor as any).isNativePlatform = () => true;
    let webStopCalls = 0;
    let nativeStopCalls = 0;

    await dismissCustomAlarmPlayback(
      { id: 'custom_1' },
      { current: null },
      {
        stopSpiritualSoundImpl: () => {
          webStopCalls += 1;
        },
        getRingCoordinatorEnabledImpl: async () => false,
        stopNativeCustomAlarmImpl: async () => {
          nativeStopCalls += 1;
          return true;
        },
      }
    );

    assert.equal(webStopCalls, 1);
    assert.equal(nativeStopCalls, 0);
  });

  it('Native + reading flag throws: behaves as today (web stop only, no native stop, does not reject)', async () => {
    (Capacitor as any).isNativePlatform = () => true;
    let webStopCalls = 0;
    let nativeStopCalls = 0;

    await dismissCustomAlarmPlayback(
      { id: 'custom_1' },
      { current: null },
      {
        stopSpiritualSoundImpl: () => {
          webStopCalls += 1;
        },
        getRingCoordinatorEnabledImpl: async () => {
          throw new Error('bridge_error');
        },
        stopNativeCustomAlarmImpl: async () => {
          nativeStopCalls += 1;
          return true;
        },
      }
    );

    assert.equal(webStopCalls, 1);
    assert.equal(nativeStopCalls, 0);
  });

  it('Web (non-native): stops web sound only and never reads flag or calls native stop', async () => {
    (Capacitor as any).isNativePlatform = () => false;
    let webStopCalls = 0;
    let flagChecked = false;
    let nativeStopCalls = 0;

    await dismissCustomAlarmPlayback(
      { id: 'custom_1' },
      { current: null },
      {
        stopSpiritualSoundImpl: () => {
          webStopCalls += 1;
        },
        getRingCoordinatorEnabledImpl: async () => {
          flagChecked = true;
          return true;
        },
        stopNativeCustomAlarmImpl: async () => {
          nativeStopCalls += 1;
          return true;
        },
      }
    );

    assert.equal(webStopCalls, 1);
    assert.equal(flagChecked, false);
    assert.equal(nativeStopCalls, 0);
  });
});
