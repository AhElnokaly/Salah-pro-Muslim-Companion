/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useRef } from 'react';

interface HemmatyHwBridge {
  setVolumeCounterActive?: (active: boolean) => void;
}

declare global {
  interface Window {
    HemmatyHwBridge?: HemmatyHwBridge;
  }
}

/**
 * Listens for Android hardware volume buttons (via MainActivity bridge)
 * and keyboard shortcuts (Space / ArrowUp / ArrowDown) while active in Athkar/Tasbeeh.
 */
export function useVolumeCounter(enabled: boolean, onStep: () => void): void {
  const onStepRef = useRef(onStep);
  onStepRef.current = onStep;

  useEffect(() => {
    if (!enabled || typeof window === 'undefined') {
      try {
        window.HemmatyHwBridge?.setVolumeCounterActive?.(false);
      } catch {
        // ignore outside Android WebView
      }
      return;
    }

    try {
      window.HemmatyHwBridge?.setVolumeCounterActive?.(true);
    } catch {
      // ignore outside Android WebView
    }

    const handleNativeVolume = () => {
      onStepRef.current();
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.repeat) return;
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName?.toUpperCase();
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target?.isContentEditable) {
        return;
      }
      if (e.code === 'Space' && tag === 'BUTTON') {
        return;
      }
      if (e.code === 'ArrowUp' || e.code === 'ArrowDown' || e.code === 'Space') {
        e.preventDefault();
        onStepRef.current();
      }
    };

    window.addEventListener('hemmaty-volume-key-press', handleNativeVolume);
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('hemmaty-volume-key-press', handleNativeVolume);
      window.removeEventListener('keydown', handleKeyDown);
      try {
        window.HemmatyHwBridge?.setVolumeCounterActive?.(false);
      } catch {
        // ignore outside Android WebView
      }
    };
  }, [enabled]);
}
