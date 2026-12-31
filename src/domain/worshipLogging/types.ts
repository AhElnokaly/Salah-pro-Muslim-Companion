/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import type {
  FastingLog,
  PendingQadaPrayer,
  PrayerLog,
  PrayerName,
  PrayerStatus,
  QuranKhatma,
  QuranSession,
  RamadanQadaTracker,
  VoluntaryPrayerLog,
  VoluntaryPrayerType,
} from '../../types';

export type WorshipLogRejectReason =
  | 'invalid_date'
  | 'future_date'
  | 'female_only_excused'
  | 'forbidden_fast_day'
  | 'invalid_amount';

export type WorshipActionResult<TState> =
  | { ok: true; state: TState }
  | { ok: false; reason: WorshipLogRejectReason; message: string; state: TState };

export interface PrayerStatusLogState {
  prayerLogs: Record<string, Record<string, PrayerLog>>;
  pendingQadaPrayers: PendingQadaPrayer[];
}

export interface LogPrayerStatusAction {
  prayer: PrayerName;
  status: PrayerStatus;
  gender?: 'male' | 'female';
  hijriOffset?: number;
  hijriDateString?: string;
  todayStr?: string;
  qadaId?: string;
  timestamp?: number;
}

export interface SunnahRakahsState {
  prayerLogs: Record<string, Record<string, PrayerLog>>;
}

export interface SetSunnahRakahsAction {
  prayer: PrayerName;
  sunnahType: 'before' | 'after';
  delta?: number;
  rakahs?: number;
  max?: number;
  todayStr?: string;
}

export type NafilahTypeInput =
  | 'Duha'
  | 'Qiyam'
  | 'Witr'
  | 'Shafi'
  | 'Taraweeh'
  | VoluntaryPrayerType;

export interface NafilahLogState {
  prayerLogs: Record<string, Record<string, PrayerLog>>;
  voluntaryPrayerLogs?: VoluntaryPrayerLog[];
}

export interface UpdateNafilahAction {
  type: NafilahTypeInput;
  rakahs: number;
  todayStr?: string;
  logId?: string;
  loggedAt?: number;
}

export interface FastingLogState {
  fastingLogs: Record<string, FastingLog>;
  ramadanQada: RamadanQadaTracker;
}

export interface SetFastingAction {
  fasted?: boolean;
  toggle?: boolean;
  fastType?: 'Ramadan' | 'Sunnah' | 'Qada' | 'Kaffarah' | 'Nazar';
  reason?: string;
  hijriOffset?: number;
  todayStr?: string;
  decrementDaysOwedOnQada?: boolean;
}

export interface QuranPagesState {
  quranSessions: QuranSession[];
  khatmat?: QuranKhatma[];
}

export interface AddQuranPagesAction {
  pages: number;
  sessionType?: 'read' | 'memorize' | 'review';
  khatmaId?: string;
  isCorrection?: boolean;
  syncActiveKhatma?: boolean;
  todayStr?: string;
  sessionId?: string;
  nowIso?: string;
}

export interface KhatmaYearAttribution {
  hijriYear: number;
  needsUserChoice: boolean;
  pageShares: Array<{ year: number; pages: number; days: number }>;
}

export type AddQuranPagesResult<TState> =
  | {
      ok: true;
      state: TState;
      khatmaCompletion?: {
        khatma: QuranKhatma;
        attribution: KhatmaYearAttribution;
      };
    }
  | { ok: false; reason: WorshipLogRejectReason; message: string; state: TState };
