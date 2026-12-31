/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import {
  MAX_PINNED_SETTINGS,
  buildPresetState,
  normalizeArabicSearch,
  resolvePinnedEntries,
  searchSettingsDirectory,
  shouldShowCardWithFilter,
  togglePinnedSetting,
} from './settingsDirectory';
import { DEFAULT_SMART_NOTIFICATIONS_SETTINGS } from '../../domain/smartNotifications/smartNotificationTypes';

test('normalizeArabicSearch strips diacritics and unifies Arabic letters', () => {
  assert.equal(normalizeArabicSearch('أَذْكَار الصَّبَاحِ'), 'اذكار الصباح');
  assert.equal(normalizeArabicSearch('المرأة'), 'المراه');
  assert.equal(normalizeArabicSearch('إشعارات   ذكى'), 'اشعارات ذكي');
});

test('searchSettingsDirectory finds cards across tabs with forgiving Arabic matching', () => {
  const fajrResults = searchSettingsDirectory('مؤذن الفجر');
  assert.equal(fajrResults[0]?.id, 'adhan:fajrMuezzin');

  const hijriResults = searchSettingsDirectory('الهلال');
  assert.ok(hijriResults.some((item) => item.id === 'calendar:hijriOffset'));
  assert.ok(hijriResults.some((item) => item.id === 'calendar:hijriNotice'));

  assert.deepEqual(searchSettingsDirectory('   '), []);
});

test('togglePinnedSetting enforces max limit and toggles cleanly', () => {
  const r1 = togglePinnedSetting([], 'adhan:autoPlay');
  assert.equal(r1.status, 'pinned');
  assert.deepEqual(r1.next, ['adhan:autoPlay']);

  const r2 = togglePinnedSetting(r1.next, 'prayer:calcMethod');
  const r3 = togglePinnedSetting(r2.next, 'smart:quietHours');
  assert.equal(r3.next.length, MAX_PINNED_SETTINGS);

  const r4 = togglePinnedSetting(r3.next, 'theme:theme');
  assert.equal(r4.status, 'limit_reached');
  assert.equal(r4.next.length, MAX_PINNED_SETTINGS);

  const r5 = togglePinnedSetting(r3.next, 'prayer:calcMethod');
  assert.equal(r5.status, 'unpinned');
  assert.deepEqual(r5.next, ['adhan:autoPlay', 'smart:quietHours']);

  const resolved = resolvePinnedEntries([...r5.next, 'nonexistent:id']);
  assert.equal(resolved.length, 2);
});

test('buildPresetState applies quiet, travel, and ramadan presets immutably', () => {
  const base = {
    autoPlayAthan: true,
    audioVolume: 0.8,
    adhanEnabled: { Fajr: true, Sunrise: true, Dhuhr: true, Asr: true, Maghrib: true, Isha: true },
    notifyHijriMonthStart: false,
    smartNotifications: DEFAULT_SMART_NOTIFICATIONS_SETTINGS,
  };

  const quiet = buildPresetState('quiet', base);
  assert.equal(quiet.autoPlayAthan, false);
  assert.equal(quiet.smartNotifications.deliveryControl.maxDailyOptional, 1);
  assert.equal(quiet.smartNotifications.readingPortion.enabled, false);
  // original unchanged
  assert.equal(base.autoPlayAthan, true);

  const travel = buildPresetState('travel', base);
  assert.equal(travel.adhanEnabled.Sunrise, false);
  assert.equal(travel.smartNotifications.ongoingPrayerBar.showLocation, true);

  const ramadan = buildPresetState('ramadan', base);
  assert.equal(ramadan.notifyHijriMonthStart, true);
  assert.equal(ramadan.smartNotifications.readingPortion.dailyPagesGoal, 10);
  assert.equal(ramadan.smartNotifications.deliveryControl.maxDailyOptional, 5);
});

test('shouldShowCardWithFilter keeps only enabled toggles when active', () => {
  assert.equal(shouldShowCardWithFilter(false, false, undefined), true);
  assert.equal(shouldShowCardWithFilter(false, true, false), true);
  assert.equal(shouldShowCardWithFilter(true, false, undefined), false);
  assert.equal(shouldShowCardWithFilter(true, true, false), false);
  assert.equal(shouldShowCardWithFilter(true, true, true), true);
});
