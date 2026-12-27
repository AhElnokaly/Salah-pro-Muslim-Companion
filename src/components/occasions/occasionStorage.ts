/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { safeGetItem, safeGetJSON, safeSetItem } from '../../utils/storage';
import { formatDateKey } from '../../utils/prayerDayBoundary';

const EID_CHECKLIST_PREFIX = 'mc_eid_checklist_';
const DHUL_HIJJAH_CHECKLIST_PREFIX = 'mc_dhul_hijjah_';
const TAKBEER_COUNT_PREFIX = 'mc_takbeer_count_';
const TAKBEER_DATE_KEY = 'mc_takbeer_date';

export function loadOccasionChecklist(prefix: string, periodKey: string, defaultKeys: string[]): Record<string, boolean> {
  const raw = safeGetJSON<unknown>(`${prefix}${periodKey}`, {});
  const clean: Record<string, boolean> = {};
  for (const key of defaultKeys) {
    clean[key] = Boolean(raw && typeof raw === 'object' && !Array.isArray(raw) && (raw as Record<string, unknown>)[key]);
  }
  return clean;
}

export function saveOccasionChecklist(prefix: string, periodKey: string, state: Record<string, boolean>): void {
  safeSetItem(`${prefix}${periodKey}`, JSON.stringify(state));
}

export function getEidChecklistKey(hijriYear: number, type: 'eid_fitr' | 'eid_adha'): string {
  return `${EID_CHECKLIST_PREFIX}${type}_${hijriYear}`;
}

export function loadDailyTakbeerCount(now: Date): number {
  const todayKey = formatDateKey(now);
  const savedDate = safeGetItem(TAKBEER_DATE_KEY);
  if (savedDate !== todayKey) return 0;
  const saved = safeGetItem(`${TAKBEER_COUNT_PREFIX}${todayKey}`);
  const parsed = saved ? parseInt(saved, 10) : 0;
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
}

export function saveDailyTakbeerCount(now: Date, count: number): void {
  const todayKey = formatDateKey(now);
  safeSetItem(TAKBEER_DATE_KEY, todayKey);
  safeSetItem(`${TAKBEER_COUNT_PREFIX}${todayKey}`, Math.max(0, Math.floor(count)).toString());
}

export { EID_CHECKLIST_PREFIX, DHUL_HIJJAH_CHECKLIST_PREFIX };
