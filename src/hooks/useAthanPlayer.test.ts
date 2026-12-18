/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { describe, it, beforeEach, afterEach, mock } from 'node:test';
import assert from 'node:assert/strict';
import { Capacitor } from '@capacitor/core';
import { executeAthanTrigger } from './useAthanPlayer';
import { AppSettings, PrayerName } from '../types';

const baseSettings: AppSettings = {
  latitude: 30.0444,
  longitude: 31.2357,
  cityName: 'القاهرة',
  calcMethod: 'Egypt',
  madhab: 'standard',
  hijriOffset: 0,
  adhanEnabled: {
    Fajr: true,
    Sunrise: false,
    Dhuhr: true,
    Asr: true,
    Maghrib: true,
    Isha: true,
  },
  hasCompletedOnboarding: true,
};

describe('useAthanPlayer - Part C (5b) Native RingCoordinator JS Audio Skip', () => {
  let origIsNative: () => boolean;
  let origWindow: any;
  let origNotification: any;

  beforeEach(() => {
    origIsNative = Capacitor.isNativePlatform;
    origWindow = (globalThis as any).window;
    origNotification = (globalThis as any).Notification;
  });

  afterEach(() => {
    mock.timers.reset();
    (Capacitor as any).isNativePlatform = origIsNative;
    if (origWindow === undefined) {
      delete (globalThis as any).window;
    } else {
      (globalThis as any).window = origWindow;
    }
    if (origNotification === undefined) {
      delete (globalThis as any).Notification;
    } else {
      (globalThis as any).Notification = origNotification;
    }
  });

  it('Native + RingCoordinator flag ON (non-Friday): skips stopNativeAthan and playAudioTrack, keeps overlay, toast, and notification', async () => {
    // Thursday 2026-12-17 12:05 local time -> getDay() === 4 (Dhuhr, "الظهر")
    mock.timers.enable({ apis: ['Date'], now: new Date(2026, 11, 17, 12, 5, 0) });
    (Capacitor as any).isNativePlatform = () => true;
    const MockNotification = { permission: 'granted' };
    (globalThis as any).Notification = MockNotification;
    (globalThis as any).window = { Notification: MockNotification };

    let stopNativeCalls = 0;
    let playAudioCalls = 0;
    let notifTitle: string | null = null;
    let overlayPrayer: PrayerName | null = null;
    let overlayOpen = false;
    let toastMsg: string | null = null;
    const diagStages: string[] = [];

    await executeAthanTrigger({
      prayer: 'Dhuhr',
      timeStr: '12:05',
      settings: baseSettings,
      setToastMessage: (msg) => {
        toastMsg = msg;
      },
      customMuezzins: [],
      audioVolume: 1,
      setOverrideMuezzinId: () => {},
      resetUserDismissed: () => {},
      setAudioError: () => {},
      setAthanOverlayPrayer: (p) => {
        overlayPrayer = p;
      },
      setShowAthanOverlay: (show) => {
        overlayOpen = show;
      },
      playAudioTrack: () => {
        playAudioCalls += 1;
      },
      stopNativeAthanImpl: async () => {
        stopNativeCalls += 1;
        return true;
      },
      getRingCoordinatorEnabledImpl: async () => true,
      logRingDiagnosticEventImpl: async (evt) => {
        diagStages.push(evt.stage);
        return { logged: true };
      },
      showAppNotificationImpl: async (title) => {
        notifTitle = title;
        return true;
      },
      getAudioUrlImpl: async () => 'https://example.com/athan.mp3',
      resolveMuezzinIdImpl: () => 'makkah',
    });

    assert.equal(stopNativeCalls, 0);
    assert.equal(playAudioCalls, 0);
    assert.deepEqual(diagStages, []);
    assert.equal(overlayPrayer, 'Dhuhr');
    assert.equal(overlayOpen, true);
    assert.match(toastMsg || '', /الظهر/);
    assert.match(notifTitle || '', /الظهر/);
  });

  it('Native + RingCoordinator flag ON on Friday: uses "الجمعة" for Dhuhr toast and notification title', async () => {
    // Friday 2026-12-18 12:05 local time -> getDay() === 5 (Jumuah, "الجمعة")
    mock.timers.enable({ apis: ['Date'], now: new Date(2026, 11, 18, 12, 5, 0) });
    (Capacitor as any).isNativePlatform = () => true;
    const MockNotification = { permission: 'granted' };
    (globalThis as any).Notification = MockNotification;
    (globalThis as any).window = { Notification: MockNotification };

    let notifTitle: string | null = null;
    let overlayPrayer: PrayerName | null = null;
    let toastMsg: string | null = null;

    await executeAthanTrigger({
      prayer: 'Dhuhr',
      timeStr: '12:05',
      settings: baseSettings,
      setToastMessage: (msg) => {
        toastMsg = msg;
      },
      customMuezzins: [],
      audioVolume: 1,
      setOverrideMuezzinId: () => {},
      resetUserDismissed: () => {},
      setAudioError: () => {},
      setAthanOverlayPrayer: (p) => {
        overlayPrayer = p;
      },
      setShowAthanOverlay: () => {},
      playAudioTrack: () => {},
      stopNativeAthanImpl: async () => true,
      getRingCoordinatorEnabledImpl: async () => true,
      logRingDiagnosticEventImpl: async () => ({ logged: true }),
      showAppNotificationImpl: async (title) => {
        notifTitle = title;
        return true;
      },
      getAudioUrlImpl: async () => 'https://example.com/athan.mp3',
      resolveMuezzinIdImpl: () => 'makkah',
    });

    assert.equal(overlayPrayer, 'Dhuhr');
    assert.match(toastMsg || '', /الجمعة/);
    assert.match(notifTitle || '', /الجمعة/);
  });

  it('Native + RingCoordinator flag OFF: calls stopNativeAthan and plays web audio', async () => {
    (Capacitor as any).isNativePlatform = () => true;

    let stopNativeCalls = 0;
    let playedUrl: string | null = null;
    const diagStages: string[] = [];

    await executeAthanTrigger({
      prayer: 'Fajr',
      timeStr: '04:30',
      settings: baseSettings,
      customMuezzins: [],
      audioVolume: 0.75,
      setOverrideMuezzinId: () => {},
      resetUserDismissed: () => {},
      setAudioError: () => {},
      setAthanOverlayPrayer: () => {},
      setShowAthanOverlay: () => {},
      playAudioTrack: (url) => {
        playedUrl = url;
      },
      stopNativeAthanImpl: async () => {
        stopNativeCalls += 1;
        return true;
      },
      getRingCoordinatorEnabledImpl: async () => false,
      logRingDiagnosticEventImpl: async (evt) => {
        diagStages.push(evt.stage);
        return { logged: true };
      },
      getAudioUrlImpl: async () => 'blob:fajr-athan',
      resolveMuezzinIdImpl: () => 'makkah',
    });

    assert.equal(stopNativeCalls, 1);
    assert.deepEqual(diagStages, ['stop_native_called']);
    assert.equal(playedUrl, 'blob:fajr-athan');
  });

  it('Native + getRingCoordinatorEnabled throws: behaves as today (stops native and plays web audio)', async () => {
    (Capacitor as any).isNativePlatform = () => true;

    let stopNativeCalls = 0;
    let playAudioCalls = 0;

    await executeAthanTrigger({
      prayer: 'Asr',
      timeStr: '15:30',
      settings: baseSettings,
      customMuezzins: [],
      audioVolume: 1,
      setOverrideMuezzinId: () => {},
      resetUserDismissed: () => {},
      setAudioError: () => {},
      setAthanOverlayPrayer: () => {},
      setShowAthanOverlay: () => {},
      playAudioTrack: () => {
        playAudioCalls += 1;
      },
      stopNativeAthanImpl: async () => {
        stopNativeCalls += 1;
        return true;
      },
      getRingCoordinatorEnabledImpl: async () => {
        throw new Error('prefs_unavailable');
      },
      logRingDiagnosticEventImpl: async () => ({ logged: true }),
      getAudioUrlImpl: async () => 'https://example.com/asr.mp3',
      resolveMuezzinIdImpl: () => 'makkah',
    });

    assert.equal(stopNativeCalls, 1);
    assert.equal(playAudioCalls, 1);
  });

  it('Web (non-native) even if flag helper returns true: does not check flag and plays web audio', async () => {
    (Capacitor as any).isNativePlatform = () => false;

    let flagChecked = false;
    let stopNativeCalls = 0;
    let playAudioCalls = 0;

    await executeAthanTrigger({
      prayer: 'Maghrib',
      timeStr: '18:10',
      settings: baseSettings,
      customMuezzins: [],
      audioVolume: 1,
      setOverrideMuezzinId: () => {},
      resetUserDismissed: () => {},
      setAudioError: () => {},
      setAthanOverlayPrayer: () => {},
      setShowAthanOverlay: () => {},
      playAudioTrack: () => {
        playAudioCalls += 1;
      },
      stopNativeAthanImpl: async () => {
        stopNativeCalls += 1;
        return true;
      },
      getRingCoordinatorEnabledImpl: async () => {
        flagChecked = true;
        return true;
      },
      logRingDiagnosticEventImpl: async () => ({ logged: true }),
      getAudioUrlImpl: async () => 'https://example.com/maghrib.mp3',
      resolveMuezzinIdImpl: () => 'makkah',
    });

    assert.equal(flagChecked, false);
    assert.equal(stopNativeCalls, 1);
    assert.equal(playAudioCalls, 1);
  });
});
