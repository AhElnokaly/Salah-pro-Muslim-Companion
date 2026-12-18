/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import type { DashboardTab } from '../../types';

export interface AlarmDestination {
  tab: DashboardTab;
  actionLabel: string;
}

const VALID_TABS: ReadonlySet<DashboardTab> = new Set<DashboardTab>([
  'home',
  'salah',
  'quran',
  'adhkar',
  'qibla',
  'fasting',
  'settings',
  'calendar',
  'widgets',
  'alarms',
  'khushu',
  'moon',
]);

export function resolveNotificationTargetTab(rawTab: string | null | undefined): DashboardTab | null {
  if (!rawTab || typeof rawTab !== 'string') return null;
  const trimmed = rawTab.trim().toLowerCase();
  if (trimmed === 'times') return 'salah';
  if (VALID_TABS.has(trimmed as DashboardTab)) {
    return trimmed as DashboardTab;
  }
  return null;
}

export function getDestinationForAlarmId(alarmId: string | undefined | null): AlarmDestination | null {
  if (!alarmId || typeof alarmId !== 'string') return null;
  const id = alarmId.toLowerCase();

  if (
    id.startsWith('sys_adhkar_') ||
    id.startsWith('sys_sleep_') ||
    id === 'alarm_morning_adhkar' ||
    id === 'alarm_evening_adhkar'
  ) {
    return { tab: 'adhkar', actionLabel: 'فتح الأذكار' };
  }

  if (
    id.startsWith('sys_friday_kahf') ||
    id.startsWith('sys_reading_') ||
    id.startsWith('sys_listening_')
  ) {
    return { tab: 'quran', actionLabel: 'فتح المصحف' };
  }

  if (id.startsWith('sys_')) {
    return { tab: 'alarms', actionLabel: 'إدارة المنبهات' };
  }

  return null;
}
