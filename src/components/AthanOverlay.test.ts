/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import module from 'node:module';

// Allow Node ESM test runner to resolve static image assets imported via MosqueBackdrop/backdropAssets
const assetLoaderCode = `export async function load(url, context, nextLoad) {
  if (/\\.(png|jpg|jpeg|webp|svg)$/i.test(url)) {
    return { format: 'module', shortCircuit: true, source: "export default '/stub.jpg';" };
  }
  return nextLoad(url, context);
}`;
module.register(
  'data:text/javascript;base64,' + Buffer.from(assetLoaderCode).toString('base64')
);

const {
  shouldAttachBackgroundRetryListener,
  setupAthanBackgroundRetry,
  shouldLockOverlayWebControls,
  handleOverlayMuezzinChange,
} = await import('./AthanOverlay');

describe('AthanOverlay - Background tap retry listener native coordinator guard', () => {
  it('Native + RingCoordinator flag ON: disables background pointerdown retry even when isPlaying=false', () => {
    let added = 0;
    let retried = 0;
    const mockWindow = {
      addEventListener: () => {
        added += 1;
      },
      removeEventListener: () => {},
    } as unknown as Pick<Window, 'addEventListener' | 'removeEventListener'>;

    assert.equal(
      shouldAttachBackgroundRetryListener({
        isOpen: true,
        isPlaying: false,
        showDua: false,
        isNativePlatform: true,
        ringCoordinatorEnabled: true,
        flagResolved: true,
      }),
      false
    );

    setupAthanBackgroundRetry({
      targetWindow: mockWindow,
      isOpen: true,
      isPlaying: false,
      showDua: false,
      isNativePlatform: true,
      ringCoordinatorEnabled: true,
      flagResolved: true,
      onRetry: () => {
        retried += 1;
      },
    });

    assert.equal(added, 0);
    assert.equal(retried, 0);
  });

  it('Native + flag unresolved (during initial read): suppresses premature background tap listener', () => {
    assert.equal(
      shouldAttachBackgroundRetryListener({
        isOpen: true,
        isPlaying: false,
        showDua: false,
        isNativePlatform: true,
        ringCoordinatorEnabled: false,
        flagResolved: false,
      }),
      false
    );
  });

  it('Native + RingCoordinator flag OFF (or failed flag read falling back to false): attaches listener and retries on background tap', () => {
    let listener: EventListenerOrEventListenerObject | null = null;
    let removed = 0;
    let retried = 0;

    const mockWindow = {
      addEventListener: (_type: string, cb: EventListenerOrEventListenerObject) => {
        listener = cb;
      },
      removeEventListener: () => {
        removed += 1;
      },
    } as unknown as Pick<Window, 'addEventListener' | 'removeEventListener'>;

    const cleanup = setupAthanBackgroundRetry({
      targetWindow: mockWindow,
      isOpen: true,
      isPlaying: false,
      showDua: false,
      isNativePlatform: true,
      ringCoordinatorEnabled: false,
      flagResolved: true,
      onRetry: () => {
        retried += 1;
      },
    });

    assert.ok(listener, 'Listener must be attached when flag is OFF');
    (listener as EventListener)({
      target: { tagName: 'DIV', closest: () => null },
    } as unknown as Event);
    assert.equal(retried, 1);

    cleanup();
    assert.equal(removed, 1);
  });

  it('Web (non-native): always attaches background tap listener even if ringCoordinatorEnabled=true', () => {
    let added = 0;
    let retried = 0;

    const mockWindow = {
      addEventListener: (_type: string, cb: EventListenerOrEventListenerObject) => {
        added += 1;
        (cb as EventListener)({
          target: { tagName: 'DIV', closest: () => null },
        } as unknown as Event);
      },
      removeEventListener: () => {},
    } as unknown as Pick<Window, 'addEventListener' | 'removeEventListener'>;

    setupAthanBackgroundRetry({
      targetWindow: mockWindow,
      isOpen: true,
      isPlaying: false,
      showDua: false,
      isNativePlatform: false,
      ringCoordinatorEnabled: true,
      flagResolved: false,
      onRetry: () => {
        retried += 1;
      },
    });

    assert.equal(added, 1);
    assert.equal(retried, 1);
  });
});

describe('AthanOverlay - Commit A3 web control lock (no persistence)', () => {
  it('shouldLockOverlayWebControls: native+ON=true, native+OFF=false, web=false, simulation override=false', () => {
    assert.equal(shouldLockOverlayWebControls(true, true), true);
    assert.equal(shouldLockOverlayWebControls(true, true, true), false);
    assert.equal(shouldLockOverlayWebControls(true, false), false);
    assert.equal(shouldLockOverlayWebControls(false, true), false);
    assert.equal(shouldLockOverlayWebControls(false, false), false);
  });

  it('handleOverlayMuezzinChange when locked (native + flag ON): does not update override, stop, or toggle playback', () => {
    const calls: string[] = [];
    let scheduledCount = 0;

    handleOverlayMuezzinChange({
      newId: 'medina',
      controlsLocked: shouldLockOverlayWebControls(true, true),
      updateOverride: (id) => {
        calls.push(`override:${id}`);
      },
      stopAthan: () => {
        calls.push('stopAthan');
      },
      togglePlayAthan: (id) => {
        calls.push(`toggle:${id}`);
      },
      scheduleToggle: (fn) => {
        scheduledCount += 1;
        fn();
      },
    });

    assert.deepEqual(calls, []);
    assert.equal(scheduledCount, 0);
  });

  it('handleOverlayMuezzinChange when unlocked (native + flag OFF): preserves override + stopAthan + togglePlayAthan', () => {
    const calls: string[] = [];

    handleOverlayMuezzinChange({
      newId: 'aqsa',
      controlsLocked: shouldLockOverlayWebControls(true, false),
      updateOverride: (id) => {
        calls.push(`override:${id}`);
      },
      stopAthan: () => {
        calls.push('stopAthan');
      },
      togglePlayAthan: (id) => {
        calls.push(`toggle:${id}`);
      },
      scheduleToggle: (fn) => {
        fn();
      },
    });

    assert.deepEqual(calls, ['override:aqsa', 'stopAthan', 'toggle:aqsa']);
  });

  it('handleOverlayMuezzinChange on web (non-native, even with flag=true): preserves override + stopAthan + togglePlayAthan', () => {
    const calls: string[] = [];

    handleOverlayMuezzinChange({
      newId: 'makkah',
      controlsLocked: shouldLockOverlayWebControls(false, true),
      updateOverride: (id) => {
        calls.push(`override:${id}`);
      },
      stopAthan: () => {
        calls.push('stopAthan');
      },
      togglePlayAthan: (id) => {
        calls.push(`toggle:${id}`);
      },
      scheduleToggle: (fn) => {
        fn();
      },
    });

    assert.deepEqual(calls, ['override:makkah', 'stopAthan', 'toggle:makkah']);
  });
});

