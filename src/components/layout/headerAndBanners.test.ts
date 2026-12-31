/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import module from 'node:module';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { AppBanners } from '../app/AppBanners';
import { AppSettings } from '../../types';

// Allow Node ESM test runner to load static image asset imported by AppHeader
const assetLoaderCode = `export async function load(url, context, nextLoad) {
  if (/\\.(png|jpg|jpeg|webp|svg)$/i.test(url)) {
    return { format: 'module', shortCircuit: true, source: "export default '/hemmaty_logo.png';" };
  }
  return nextLoad(url, context);
}`;
module.register(
  'data:text/javascript;base64,' + Buffer.from(assetLoaderCode).toString('base64')
);

const EMOJI_RE = /\p{Extended_Pictographic}/u;
const HEX_COLOR_RE = /#[0-9a-fA-F]{6}/;
const FORBIDDEN_INDIGO_PURPLE_RE = new RegExp('ind' + 'igo|pur' + 'ple', 'i');
const FORBIDDEN_GRAD_RE = new RegExp('grad' + 'ient', 'i');

const SAMPLE_SETTINGS = {
  latitude: 31.2001,
  longitude: 29.9187,
  cityName: 'الإسكندرية',
  timezoneId: 'Africa/Cairo',
  calcMethod: 'Egypt',
  madhab: 'standard',
  hijriOffset: 0,
  theme: 'light',
  adhanEnabled: {
    Fajr: true,
    Sunrise: false,
    Dhuhr: true,
    Asr: true,
    Maghrib: true,
    Isha: true,
  },
  hasCompletedOnboarding: true,
} as unknown as AppSettings;

describe('AppHeader and AppBanners SSR checks', () => {
  test('AppHeader renders without emojis, indigo/purple, raw hex, or gradient, and assigns aria-label to every icon button', async () => {
    const { AppHeader } = await import('./AppHeader');

    const htmlOnline = renderToStaticMarkup(
      React.createElement(AppHeader, {
        settings: SAMPLE_SETTINGS,
        setSettings: () => {},
        onOpenSettingsHub: () => {},
        setActiveTab: () => {},
        activeTab: 'home',
        notificationsCount: 4,
        setIsTourModalOpen: () => {},
        setShowSpiritualModal: () => {},
        headerRippleActive: false,
        setHeaderRippleActive: () => {},
        playSpiritualChime: () => {},
        isSyncing: false,
        isOnline: true,
      })
    );

    const htmlSyncing = renderToStaticMarkup(
      React.createElement(AppHeader, {
        settings: SAMPLE_SETTINGS,
        setSettings: () => {},
        onOpenSettingsHub: () => {},
        setActiveTab: () => {},
        activeTab: 'home',
        notificationsCount: 12,
        setIsTourModalOpen: () => {},
        setShowSpiritualModal: () => {},
        headerRippleActive: false,
        setHeaderRippleActive: () => {},
        playSpiritualChime: () => {},
        isSyncing: true,
        isOnline: false,
      })
    );

    for (const html of [htmlOnline, htmlSyncing]) {
      assert.equal(EMOJI_RE.test(html), false, 'AppHeader HTML must not contain emojis');
      assert.equal(FORBIDDEN_INDIGO_PURPLE_RE.test(html), false, 'AppHeader HTML must not use indigo/purple');
      assert.equal(HEX_COLOR_RE.test(html), false, 'AppHeader HTML must not contain raw 6-digit hex colors');
      assert.equal(FORBIDDEN_GRAD_RE.test(html), false, 'AppHeader HTML must not use gradients');
      assert.match(html, /bg-surface-card/);
      assert.match(html, /bg-danger/);
      assert.match(html, /dark:text-surface-page/);
      assert.match(html, /الإسكندرية/);

      // Compact visual sizing: 32px icon buttons (w-8 h-8), 36px avatar (w-9 h-9), gap-2
      assert.match(html, /w-8 h-8/);
      assert.match(html, /w-9 h-9/);
      assert.match(html, /gap-2/);

      const buttons = html.match(/<button\b[^>]*>/g) ?? [];
      assert.ok(buttons.length >= 7, `Expected at least 7 buttons in AppHeader, found ${buttons.length}`);
      for (const btnTag of buttons) {
        assert.match(
          btnTag,
          /aria-label="[^"]+"/,
          `Every button in AppHeader must have an aria-label: ${btnTag}`
        );
      }

      // Verify transparent touch-target expansion elements exist for every header action button (7 buttons)
      const touchTargets = html.match(/data-touch-target="true"/g) ?? [];
      assert.equal(
        touchTargets.length,
        7,
        `Expected 7 touch-target expanders in AppHeader (Settings, Avatar, Location, Theme, Bell, Alarms, More), got ${touchTargets.length}`
      );
    }

    // Verify custom cityName appears in HTML when settings provides another city (e.g. الجيزة)
    const htmlGiza = renderToStaticMarkup(
      React.createElement(AppHeader, {
        settings: { ...SAMPLE_SETTINGS, cityName: 'الجيزة' },
        setSettings: () => {},
        onOpenSettingsHub: () => {},
        setActiveTab: () => {},
        activeTab: 'home',
        notificationsCount: 0,
        setIsTourModalOpen: () => {},
        setShowSpiritualModal: () => {},
        headerRippleActive: false,
        setHeaderRippleActive: () => {},
        playSpiritualChime: () => {},
        isSyncing: false,
        isOnline: true,
      })
    );
    assert.match(htmlGiza, /الجيزة/);
  });

  test('AppBanners renders all 3 banners cleanly without emojis, indigo/purple, raw hex, or gradient, and includes aria-label on icon dismiss buttons', () => {
    const html = renderToStaticMarkup(
      React.createElement(AppBanners, {
        storageWriteError: true,
        storageWarningAcknowledged: false,
        onDismissStorageWarning: () => {},
        notifPermission: 'default',
        notifBannerDismissed: false,
        onDismissNotifBanner: () => {},
        setNotifPermission: () => {},
        exactAlarmPermissionGranted: false,
        exactAlarmBannerDismissed: false,
        onDismissExactAlarmBanner: () => {},
        setExactAlarmPermissionGranted: () => {},
      })
    );

    assert.equal(EMOJI_RE.test(html), false, 'AppBanners HTML must not contain emojis');
    assert.equal(FORBIDDEN_INDIGO_PURPLE_RE.test(html), false, 'AppBanners HTML must not use indigo/purple');
    assert.equal(HEX_COLOR_RE.test(html), false, 'AppBanners HTML must not contain raw 6-digit hex colors');
    assert.equal(FORBIDDEN_GRAD_RE.test(html), false, 'AppBanners HTML must not use gradients');

    assert.match(html, /bg-surface-card/);
    assert.match(html, /bg-accent-text text-white dark:bg-accent dark:text-surface-page/);
    assert.match(html, /aria-label="إغلاق تنبيه تفعيل الإشعارات"/);
    assert.match(html, /aria-label="إغلاق تنبيه الأذان الدقيق"/);
  });
});
