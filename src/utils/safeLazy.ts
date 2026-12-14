/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { ComponentType, lazy, LazyExoticComponent } from 'react';

const RELOAD_GUARD_KEY = 'hemmaty_chunk_reload_at';
const RELOAD_COOLDOWN_MS = 15_000;

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function trySingleAutoReload(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const raw = window.sessionStorage?.getItem(RELOAD_GUARD_KEY);
    const lastAttempt = raw ? Number(raw) : 0;
    if (!Number.isFinite(lastAttempt) || Date.now() - lastAttempt > RELOAD_COOLDOWN_MS) {
      window.sessionStorage?.setItem(RELOAD_GUARD_KEY, String(Date.now()));
      window.location.reload();
      return true;
    }
  } catch {
    // Ignore sessionStorage restrictions
  }
  return false;
}

/**
 * Robust wrapper around React.lazy with exponential backoff retry,
 * stale-chunk auto-reload recovery, and a visible retry card fallback.
 */
export function safeLazy<T extends ComponentType<any>>(
  factory: () => Promise<{ default: T }>
): LazyExoticComponent<T> {
  return lazy(async () => {
    const retryDelays = [350, 900];
    let lastError: unknown;

    try {
      const mod = await factory();
      if (typeof window !== 'undefined') {
        try {
          window.sessionStorage?.removeItem(RELOAD_GUARD_KEY);
        } catch {
          // Ignore storage error
        }
      }
      return mod;
    } catch (err) {
      lastError = err;
    }

    for (const delay of retryDelays) {
      console.warn('[SafeLazy] Chunk load failed, retrying after delay...', delay, lastError);
      await sleep(delay);
      try {
        return await factory();
      } catch (err) {
        lastError = err;
      }
    }

    if (trySingleAutoReload()) {
      // Hold suspense briefly while browser navigates to fresh page
      return new Promise<{ default: T }>(() => {});
    }

    console.warn('[SafeLazy] Chunk unavailable after retries:', lastError);

    const FallbackComponent: React.FC = () =>
      React.createElement(
        'div',
        {
          dir: 'rtl',
          className:
            'my-4 p-5 rounded-2xl border border-line bg-surface-card text-center space-y-3',
        },
        React.createElement(
          'p',
          { className: 'text-sm font-bold text-text-primary' },
          'تعذر تحميل هذا القسم مؤقتاً'
        ),
        React.createElement(
          'p',
          { className: 'text-xs text-text-secondary leading-relaxed' },
          'تأكد من الاتصال أو أعد تحديث الصفحة للمتابعة.'
        ),
        React.createElement(
          'button',
          {
            type: 'button',
            onClick: () => window.location.reload(),
            className:
              'min-h-11 px-4 py-2 rounded-xl bg-accent text-white text-xs font-bold cursor-pointer hover:opacity-95 transition-opacity',
          },
          'تحديث الصفحة'
        )
      );

    return { default: FallbackComponent as unknown as T };
  });
}

export default safeLazy;
