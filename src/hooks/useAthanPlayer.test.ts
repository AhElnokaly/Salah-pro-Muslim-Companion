/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { describe, it, beforeEach, afterEach, mock } from 'node:test';
import assert from 'node:assert/strict';
import { Capacitor } from '@capacitor/core';
import {
  executeAthanTrigger,
  executeHandleRetryAudioWithLocal,
  executePendingAthanInteraction,
  executeTogglePlayAthanGlobal,
} from './useAthanPlayer';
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

describe('useAthanPlayer - Commit A (R4) Native RingCoordinator web audio guards', () => {
  let origIsNative: () => boolean;
  let origWindow: any;
  let origAudio: any;

  beforeEach(() => {
    origIsNative = Capacitor.isNativePlatform;
    origWindow = (globalThis as any).window;
    origAudio = (globalThis as any).Audio;
  });

  afterEach(() => {
    (Capacitor as any).isNativePlatform = origIsNative;
    if (origWindow === undefined) {
      delete (globalThis as any).window;
    } else {
      (globalThis as any).window = origWindow;
    }
    if (origAudio === undefined) {
      delete (globalThis as any).Audio;
    } else {
      (globalThis as any).Audio = origAudio;
    }
  });

  describe('togglePlayAthanGlobal', () => {
    it('native + flag ON: blocks web audio and does not call getAudioUrl or playAudioTrack', async () => {
      (Capacitor as any).isNativePlatform = () => true;
      let audioConstructed = 0;
      (globalThis as any).Audio = class {
        constructor() {
          audioConstructed += 1;
        }
      };

      let getAudioUrlCalls = 0;
      let playAudioCalls = 0;
      let resetDismissedCalls = 0;

      await executeTogglePlayAthanGlobal({
        isAthanPlaying: false,
        athanOverlayPrayer: 'Asr',
        overrideMuezzinId: null,
        customMuezzins: [],
        audioVolume: 1,
        resetUserDismissed: () => {
          resetDismissedCalls += 1;
        },
        setAudioError: () => {},
        stopAthanGlobal: () => {},
        playAudioTrack: () => {
          playAudioCalls += 1;
        },
        getRingCoordinatorEnabledImpl: async () => true,
        getAudioUrlImpl: async () => {
          getAudioUrlCalls += 1;
          return 'https://example.com/asr.mp3';
        },
        resolveMuezzinIdImpl: () => 'makkah',
      });

      assert.equal(audioConstructed, 0);
      assert.equal(getAudioUrlCalls, 0);
      assert.equal(playAudioCalls, 0);
      assert.equal(resetDismissedCalls, 0);
    });

    it('native + flag ON + isSimulation=true: bypasses coordinator block so simulator plays audio', async () => {
      (Capacitor as any).isNativePlatform = () => true;
      let playedUrl: string | null = null;
      let resetDismissedCalls = 0;

      await executeTogglePlayAthanGlobal({
        isAthanPlaying: false,
        athanOverlayPrayer: 'Asr',
        overrideMuezzinId: null,
        customMuezzins: [],
        audioVolume: 1,
        isSimulation: true,
        resetUserDismissed: () => {
          resetDismissedCalls += 1;
        },
        setAudioError: () => {},
        stopAthanGlobal: () => {},
        playAudioTrack: (url) => {
          playedUrl = url;
        },
        getRingCoordinatorEnabledImpl: async () => true,
        getAudioUrlImpl: async () => 'https://example.com/sim-asr.mp3',
        resolveMuezzinIdImpl: () => 'makkah',
      });

      assert.equal(resetDismissedCalls, 1);
      assert.equal(playedUrl, 'https://example.com/sim-asr.mp3');
    });

    it('native + flag OFF: resolves audio and plays web audio as before', async () => {
      (Capacitor as any).isNativePlatform = () => true;
      let playedUrl: string | null = null;
      let resetDismissedCalls = 0;

      await executeTogglePlayAthanGlobal({
        isAthanPlaying: false,
        athanOverlayPrayer: 'Asr',
        overrideMuezzinId: null,
        customMuezzins: [],
        audioVolume: 0.8,
        resetUserDismissed: () => {
          resetDismissedCalls += 1;
        },
        setAudioError: () => {},
        stopAthanGlobal: () => {},
        playAudioTrack: (url) => {
          playedUrl = url;
        },
        getRingCoordinatorEnabledImpl: async () => false,
        getAudioUrlImpl: async () => 'blob:asr-audio',
        resolveMuezzinIdImpl: () => 'makkah',
      });

      assert.equal(resetDismissedCalls, 1);
      assert.equal(playedUrl, 'blob:asr-audio');
    });

    it('web (non-native): skips flag check and plays web audio as before', async () => {
      (Capacitor as any).isNativePlatform = () => false;
      let flagChecked = false;
      let playedUrl: string | null = null;

      await executeTogglePlayAthanGlobal({
        isAthanPlaying: false,
        athanOverlayPrayer: 'Maghrib',
        overrideMuezzinId: null,
        customMuezzins: [],
        audioVolume: 1,
        resetUserDismissed: () => {},
        setAudioError: () => {},
        stopAthanGlobal: () => {},
        playAudioTrack: (url) => {
          playedUrl = url;
        },
        getRingCoordinatorEnabledImpl: async () => {
          flagChecked = true;
          return true;
        },
        getAudioUrlImpl: async () => 'blob:maghrib-audio',
        resolveMuezzinIdImpl: () => 'makkah',
      });

      assert.equal(flagChecked, false);
      assert.equal(playedUrl, 'blob:maghrib-audio');
    });
  });

  describe('handleRetryAudioWithLocal', () => {
    it('native + flag ON: blocks retry web audio and does not call getAudioUrl or playAudioTrack', async () => {
      (Capacitor as any).isNativePlatform = () => true;
      let audioConstructed = 0;
      (globalThis as any).Audio = class {
        constructor() {
          audioConstructed += 1;
        }
      };

      let getAudioUrlCalls = 0;
      let playAudioCalls = 0;
      let resetDismissedCalls = 0;

      await executeHandleRetryAudioWithLocal({
        athanOverlayPrayer: 'Dhuhr',
        overrideMuezzinId: null,
        customMuezzins: [],
        audioVolume: 1,
        resetUserDismissed: () => {
          resetDismissedCalls += 1;
        },
        setAudioError: () => {},
        playAudioTrack: () => {
          playAudioCalls += 1;
        },
        getRingCoordinatorEnabledImpl: async () => true,
        getAudioUrlImpl: async () => {
          getAudioUrlCalls += 1;
          return 'https://example.com/dhuhr.mp3';
        },
        resolveMuezzinIdImpl: () => 'makkah',
      });

      assert.equal(audioConstructed, 0);
      assert.equal(getAudioUrlCalls, 0);
      assert.equal(playAudioCalls, 0);
      assert.equal(resetDismissedCalls, 0);
    });

    it('native + flag ON + isSimulation=true: bypasses coordinator block so simulator retry plays audio', async () => {
      (Capacitor as any).isNativePlatform = () => true;
      let playedUrl: string | null = null;
      let resetDismissedCalls = 0;

      await executeHandleRetryAudioWithLocal({
        athanOverlayPrayer: 'Dhuhr',
        overrideMuezzinId: null,
        customMuezzins: [],
        audioVolume: 1,
        isSimulation: true,
        resetUserDismissed: () => {
          resetDismissedCalls += 1;
        },
        setAudioError: () => {},
        playAudioTrack: (url) => {
          playedUrl = url;
        },
        getRingCoordinatorEnabledImpl: async () => true,
        getAudioUrlImpl: async () => '/audio/prayer-default.mp3',
        resolveMuezzinIdImpl: () => 'makkah',
      });

      assert.equal(resetDismissedCalls, 1);
      assert.equal(playedUrl, '/audio/prayer-default.mp3');
    });

    it('native + flag OFF: resolves audio and calls playAudioTrack as before', async () => {
      (Capacitor as any).isNativePlatform = () => true;
      let playedUrl: string | null = null;
      let resetDismissedCalls = 0;

      await executeHandleRetryAudioWithLocal({
        athanOverlayPrayer: 'Dhuhr',
        overrideMuezzinId: null,
        customMuezzins: [],
        audioVolume: 0.9,
        resetUserDismissed: () => {
          resetDismissedCalls += 1;
        },
        setAudioError: () => {},
        playAudioTrack: (url) => {
          playedUrl = url;
        },
        getRingCoordinatorEnabledImpl: async () => false,
        getAudioUrlImpl: async () => 'blob:dhuhr-local',
        resolveMuezzinIdImpl: () => 'makkah',
      });

      assert.equal(resetDismissedCalls, 1);
      assert.equal(playedUrl, 'blob:dhuhr-local');
    });

    it('web (non-native): skips flag check and calls playAudioTrack as before', async () => {
      (Capacitor as any).isNativePlatform = () => false;
      let flagChecked = false;
      let playedUrl: string | null = null;

      await executeHandleRetryAudioWithLocal({
        athanOverlayPrayer: 'Fajr',
        overrideMuezzinId: null,
        customMuezzins: [],
        audioVolume: 1,
        resetUserDismissed: () => {},
        setAudioError: () => {},
        playAudioTrack: (url) => {
          playedUrl = url;
        },
        getRingCoordinatorEnabledImpl: async () => {
          flagChecked = true;
          return true;
        },
        getAudioUrlImpl: async () => 'blob:fajr-local',
        resolveMuezzinIdImpl: () => 'fajr_makkah',
      });

      assert.equal(flagChecked, false);
      assert.equal(playedUrl, 'blob:fajr-local');
    });
  });

  describe('pendingAthanPrayer listener', () => {
    it('native + flag ON: clears pending prayer and does NOT dispatch trigger-athan-simulation', async () => {
      (Capacitor as any).isNativePlatform = () => true;
      const dispatched: Array<{ type: string; prayerName?: string }> = [];
      (globalThis as any).window = {
        dispatchEvent: (evt: CustomEvent) => {
          dispatched.push({ type: evt.type, prayerName: evt.detail?.prayerName });
          return true;
        },
      };

      let cleared = 0;
      let errorCleared = 0;

      await executePendingAthanInteraction({
        pendingAthanPrayer: 'Isha',
        pendingTimestampMs: Date.now() - 10_000,
        nowMs: Date.now(),
        clearPendingAthan: () => {
          cleared += 1;
        },
        setAudioError: (err) => {
          if (err === null) errorCleared += 1;
        },
        getRingCoordinatorEnabledImpl: async () => true,
      });

      assert.equal(cleared, 1);
      assert.equal(errorCleared, 1);
      assert.deepEqual(dispatched, []);
    });

    it('native + flag OFF: dispatches trigger-athan-simulation as before', async () => {
      (Capacitor as any).isNativePlatform = () => true;
      const dispatched: Array<{ type: string; prayerName?: string }> = [];
      (globalThis as any).window = {
        dispatchEvent: (evt: CustomEvent) => {
          dispatched.push({ type: evt.type, prayerName: evt.detail?.prayerName });
          return true;
        },
      };

      let cleared = 0;

      await executePendingAthanInteraction({
        pendingAthanPrayer: 'Isha',
        pendingTimestampMs: Date.now() - 10_000,
        nowMs: Date.now(),
        clearPendingAthan: () => {
          cleared += 1;
        },
        setAudioError: () => {},
        getRingCoordinatorEnabledImpl: async () => false,
      });

      assert.equal(cleared, 1);
      assert.deepEqual(dispatched, [{ type: 'trigger-athan-simulation', prayerName: 'Isha' }]);
    });

    it('web (non-native): skips flag check and dispatches trigger-athan-simulation synchronously', async () => {
      (Capacitor as any).isNativePlatform = () => false;
      const dispatched: Array<{ type: string; prayerName?: string }> = [];
      (globalThis as any).window = {
        dispatchEvent: (evt: CustomEvent) => {
          dispatched.push({ type: evt.type, prayerName: evt.detail?.prayerName });
          return true;
        },
      };

      let flagChecked = false;
      let cleared = 0;

      const result = executePendingAthanInteraction({
        pendingAthanPrayer: 'Fajr',
        pendingTimestampMs: Date.now() - 5_000,
        nowMs: Date.now(),
        clearPendingAthan: () => {
          cleared += 1;
        },
        setAudioError: () => {},
        getRingCoordinatorEnabledImpl: async () => {
          flagChecked = true;
          return true;
        },
      });

      // Must have dispatched synchronously on web to preserve browser user-gesture autoplay token
      assert.equal(flagChecked, false);
      assert.equal(cleared, 1);
      assert.deepEqual(dispatched, [{ type: 'trigger-athan-simulation', prayerName: 'Fajr' }]);
      await result;
    });
  });
});
