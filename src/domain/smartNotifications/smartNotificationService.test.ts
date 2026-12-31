/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  isWithinQuietHours,
  evaluateNotificationDelivery,
  getDailyDigestSummary,
} from './smartNotificationService';
import {
  DEFAULT_SMART_NOTIFICATIONS_SETTINGS,
  type SmartNotificationsSettings,
} from './smartNotificationTypes';

function makeSettings(overrides?: Partial<SmartNotificationsSettings>): SmartNotificationsSettings {
  return {
    ...DEFAULT_SMART_NOTIFICATIONS_SETTINGS,
    ...overrides,
    deliveryControl: {
      ...DEFAULT_SMART_NOTIFICATIONS_SETTINGS.deliveryControl,
      ...overrides?.deliveryControl,
    },
    readingPortion: {
      ...DEFAULT_SMART_NOTIFICATIONS_SETTINGS.readingPortion,
      ...overrides?.readingPortion,
    },
    listeningPortion: {
      ...DEFAULT_SMART_NOTIFICATIONS_SETTINGS.listeningPortion,
      ...overrides?.listeningPortion,
    },
    contextualAdhkar: {
      ...DEFAULT_SMART_NOTIFICATIONS_SETTINGS.contextualAdhkar,
      ...overrides?.contextualAdhkar,
    },
  };
}

describe('Smart Notification Delivery Controls', () => {
  it('handles overnight quiet hours windows (e.g. 22:00 -> 05:00)', () => {
    const config = {
      ...DEFAULT_SMART_NOTIFICATIONS_SETTINGS.deliveryControl,
      quietHoursEnabled: true,
      quietHoursStart: '22:00',
      quietHoursEnd: '05:00',
    };

    assert.equal(isWithinQuietHours(new Date(2026, 11, 19, 23, 30), config), true);
    assert.equal(isWithinQuietHours(new Date(2026, 11, 19, 3, 15), config), true);
    assert.equal(isWithinQuietHours(new Date(2026, 11, 19, 5, 0), config), false);
    assert.equal(isWithinQuietHours(new Date(2026, 11, 19, 14, 0), config), false);
  });

  it('always allows ongoing prayer channel regardless of quiet hours or daily cap', () => {
    const settings = makeSettings({
      deliveryControl: {
        ...DEFAULT_SMART_NOTIFICATIONS_SETTINGS.deliveryControl,
        quietHoursEnabled: true,
        quietHoursStart: '22:00',
        quietHoursEnd: '05:00',
        maxDailyOptional: 1,
      },
    });

    const decision = evaluateNotificationDelivery('ongoing_prayer', settings, {
      now: new Date(2026, 11, 19, 23, 45),
      sentTodayCount: 10,
    });
    assert.deepEqual(decision, { allowed: true });
  });

  it('suppresses optional reminders during quiet hours, when completed, or when daily cap reached', () => {
    const settings = makeSettings({
      deliveryControl: {
        ...DEFAULT_SMART_NOTIFICATIONS_SETTINGS.deliveryControl,
        quietHoursEnabled: true,
        quietHoursStart: '22:00',
        quietHoursEnd: '05:00',
        autoSuppressCompleted: true,
        maxDailyOptional: 2,
      },
    });

    const quietDecision = evaluateNotificationDelivery('reading', settings, {
      now: new Date(2026, 11, 19, 22, 30),
      sentTodayCount: 0,
    });
    assert.deepEqual(quietDecision, { allowed: false, reason: 'quiet_hours' });

    const completedDecision = evaluateNotificationDelivery('reading', settings, {
      now: new Date(2026, 11, 19, 12, 0),
      sentTodayCount: 0,
      completedFlags: { reading: true },
    });
    assert.deepEqual(completedDecision, { allowed: false, reason: 'already_completed' });

    const capDecision = evaluateNotificationDelivery('listening', settings, {
      now: new Date(2026, 11, 19, 12, 0),
      sentTodayCount: 2,
      completedFlags: { listening: false },
    });
    assert.deepEqual(capDecision, { allowed: false, reason: 'daily_cap' });
  });

  it('builds a consolidated daily digest excluding completed items', () => {
    const settings = makeSettings({
      deliveryControl: {
        ...DEFAULT_SMART_NOTIFICATIONS_SETTINGS.deliveryControl,
        autoSuppressCompleted: true,
        dailyDigestTime: '08:30',
      },
    });

    const partial = getDailyDigestSummary(settings, {
      now: new Date(2026, 11, 19, 8, 30),
      completedFlags: { reading: true, listening: false, adhkar: false },
    });
    assert.equal(partial.timeStr, '08:30');
    assert.equal(partial.items.length, 2);
    assert.ok(partial.body.includes('أذكار الصباح والمساء'));
    assert.ok(partial.body.includes('ورد الاستماع'));
    assert.ok(!partial.body.includes('ورد القراءة'));

    const allDone = getDailyDigestSummary(settings, {
      now: new Date(2026, 11, 19, 8, 30),
      completedFlags: { reading: true, listening: true, adhkar: true },
    });
    assert.equal(allDone.items.length, 0);
    assert.ok(allDone.body.includes('أنجزت أوراد اليوم'));
  });
});
