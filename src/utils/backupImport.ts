/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  AppSettings,
  CustomDua,
  PendingQadaPrayer,
  PrayerLog,
  QuranKhatma,
  QuranSession,
  RamadanQadaTracker,
  VoluntaryPrayerLog,
} from '../types';
import { sanitizeAlarmsForRestore } from './backupAlarmUtils';
import { CANONICAL_STORAGE_KEYS } from '../domain/storage/StorageFacade';

export const MAX_BACKUP_BYTES = 5 * 1024 * 1024; // 5 MB UTF-8
const MAX_JSON_DEPTH = 16;
const DANGEROUS_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

export interface StorageAdapter {
  getItem: (key: string) => string | null;
  setItem: (key: string, value: string) => void;
  removeItem: (key: string) => void;
}

export interface StorageWriteEntry {
  key: string;
  value: string;
}

export interface ParsedBackupStateUpdates {
  settings?: AppSettings;
  prayerLogs?: Record<string, Record<string, PrayerLog>>;
  pendingQadaPrayers?: PendingQadaPrayer[];
  voluntaryPrayerLogs?: VoluntaryPrayerLog[];
  fastingLogs?: Record<string, { date: string; fasted: boolean; fastType: string }>;
  ramadanQada?: RamadanQadaTracker;
  quranSessions?: QuranSession[];
  khatmat?: QuranKhatma[];
  dhikrLogs?: Record<string, Record<string, number>>;
  customDuas?: CustomDua[];
  fajrMuezzin?: string;
  generalMuezzin?: string;
  sanitizedAlarms?: Array<Record<string, unknown>>;
}

export interface PreparedBackupImport {
  restoredCount: number;
  shouldClearWorshipArchive: boolean;
  writes: StorageWriteEntry[];
  stateUpdates: ParsedBackupStateUpdates;
}

export type PrepareBackupResult =
  | { ok: true; value: PreparedBackupImport }
  | { ok: false; error: string };

export type CommitBackupResult =
  | { ok: true; restoredCount: number }
  | { ok: false; error: string; rolledBack: boolean };

function isPlainObject(value: unknown): value is Record<string, unknown> {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    return false;
  }
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}

function isFiniteNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value);
}

function getUtf8ByteLength(text: string): number {
  if (typeof TextEncoder !== 'undefined') {
    return new TextEncoder().encode(text).length;
  }
  // Safe fallback for environments without TextEncoder (counts worst-case UTF-8 bytes)
  let bytes = 0;
  for (let i = 0; i < text.length; i++) {
    const code = text.charCodeAt(i);
    if (code < 0x80) bytes += 1;
    else if (code < 0x800) bytes += 2;
    else if (code >= 0xd800 && code <= 0xdbff) {
      bytes += 4;
      i += 1;
    } else bytes += 3;
  }
  return bytes;
}

function hasUnsafeKeysOrDepth(value: unknown, depth = 0): string | null {
  if (depth > MAX_JSON_DEPTH) {
    return 'بنية الملف متداخلة أكثر من الحد المسموح به.';
  }
  if (value === null || typeof value !== 'object') {
    return null;
  }
  if (Array.isArray(value)) {
    for (let i = 0; i < value.length; i++) {
      const err = hasUnsafeKeysOrDepth(value[i], depth + 1);
      if (err) return err;
    }
    return null;
  }
  const keys = Object.keys(value as Record<string, unknown>);
  for (let i = 0; i < keys.length; i++) {
    const key = keys[i];
    if (DANGEROUS_KEYS.has(key)) {
      return `الملف يحتوي على مفتاح غير مسموح به (${key}).`;
    }
    const err = hasUnsafeKeysOrDepth((value as Record<string, unknown>)[key], depth + 1);
    if (err) return err;
  }
  return null;
}

function isRecordOfBooleans(value: unknown): boolean {
  if (!isPlainObject(value)) return false;
  return Object.values(value).every((v) => typeof v === 'boolean');
}

function isRecordOfFiniteNumbers(value: unknown): boolean {
  if (!isPlainObject(value)) return false;
  return Object.values(value).every((v) => isFiniteNumber(v));
}

function validateSettings(value: unknown): string | null {
  if (!isPlainObject(value)) return 'قسم الإعدادات (settings) يجب أن يكون كائناً صالحاً.';
  const numericFields = [
    'latitude',
    'longitude',
    'hijriOffset',
    'backdropOpacity',
    'annualKhatmaGoal',
    'preAlertMinutes',
    'postAlertMinutes',
  ];
  for (const field of numericFields) {
    if (value[field] !== undefined && value[field] !== null && !isFiniteNumber(value[field])) {
      return `قيمة الحقل settings.${field} غير صالحة.`;
    }
  }
  const stringFields = ['cityName', 'calcMethod', 'madhab', 'theme', 'gender', 'userName'];
  for (const field of stringFields) {
    if (value[field] !== undefined && value[field] !== null && typeof value[field] !== 'string') {
      return `قيمة الحقل settings.${field} غير صالحة.`;
    }
  }
  const boolFields = [
    'hasCompletedOnboarding',
    'isWomenExcuse',
    'persistentNotificationEnabled',
    'notifyHijriMonthStart',
    'prayerPreAlert',
    'prayerPostAlert',
  ];
  for (const field of boolFields) {
    if (value[field] !== undefined && value[field] !== null && typeof value[field] !== 'boolean') {
      return `قيمة الحقل settings.${field} غير صالحة.`;
    }
  }
  if (value.adhanEnabled !== undefined && value.adhanEnabled !== null && !isRecordOfBooleans(value.adhanEnabled)) {
    return 'قيمة الحقل settings.adhanEnabled غير صالحة.';
  }
  if (value.prayerOffsets !== undefined && value.prayerOffsets !== null && !isRecordOfFiniteNumbers(value.prayerOffsets)) {
    return 'قيمة الحقل settings.prayerOffsets غير صالحة.';
  }
  if (value.prayerVolumes !== undefined && value.prayerVolumes !== null && !isRecordOfFiniteNumbers(value.prayerVolumes)) {
    return 'قيمة الحقل settings.prayerVolumes غير صالحة.';
  }
  return null;
}

function validatePrayerLogs(value: unknown): string | null {
  if (!isPlainObject(value)) return 'قسم سجلات الصلاة (prayerLogs) يجب أن يكون كائناً صالحاً.';
  for (const [dateKey, dayLogs] of Object.entries(value)) {
    if (!isPlainObject(dayLogs)) {
      return `سجل الصلاة لليوم (${dateKey}) غير صالح.`;
    }
    for (const [prayerKey, entry] of Object.entries(dayLogs)) {
      if (!isPlainObject(entry)) {
        return `تفاصيل صلاة (${prayerKey}) في اليوم (${dateKey}) غير صالحة.`;
      }
      if (entry.status !== undefined && entry.status !== null && typeof entry.status !== 'string') {
        return `حالة صلاة (${prayerKey}) في اليوم (${dateKey}) غير صالحة.`;
      }
    }
  }
  return null;
}

function validateObjectArray(value: unknown, label: string): string | null {
  if (!Array.isArray(value)) return `القسم (${label}) يجب أن يكون قائمة.`;
  for (let i = 0; i < value.length; i++) {
    if (!isPlainObject(value[i])) {
      return `العنصر رقم ${i + 1} في القسم (${label}) غير صالح.`;
    }
  }
  return null;
}

function validateStringArray(value: unknown, label: string): string | null {
  if (!Array.isArray(value)) return `القسم (${label}) يجب أن يكون قائمة نصوص.`;
  for (let i = 0; i < value.length; i++) {
    if (typeof value[i] !== 'string') {
      return `العنصر رقم ${i + 1} في القسم (${label}) يجب أن يكون نصاً.`;
    }
  }
  return null;
}

function validateFastingLogs(value: unknown): string | null {
  if (!isPlainObject(value)) return 'قسم سجلات الصيام (fastingLogs) يجب أن يكون كائناً صالحاً.';
  for (const [dateKey, entry] of Object.entries(value)) {
    if (!isPlainObject(entry)) {
      return `سجل الصيام لليوم (${dateKey}) غير صالح.`;
    }
  }
  return null;
}

function validateRamadanQada(value: unknown): string | null {
  if (!isPlainObject(value)) return 'قسم قضاء رمضان (ramadanQada) يجب أن يكون كائناً صالحاً.';
  const numericFields = ['daysOwed', 'daysCompleted', 'fidyaTarget', 'fidyaCompleted'];
  for (const field of numericFields) {
    if (value[field] !== undefined && value[field] !== null && !isFiniteNumber(value[field])) {
      return `قيمة الحقل ramadanQada.${field} غير صالحة.`;
    }
  }
  if (value.trackMode !== undefined && value.trackMode !== null && typeof value.trackMode !== 'string') {
    return 'قيمة الحقل ramadanQada.trackMode غير صالحة.';
  }
  if (value.reason !== undefined && value.reason !== null && typeof value.reason !== 'string') {
    return 'قيمة الحقل ramadanQada.reason غير صالحة.';
  }
  return null;
}

function validateDhikrLogs(value: unknown): string | null {
  if (!isPlainObject(value)) return 'قسم سجلات الأذكار (dhikrLogs) يجب أن يكون كائناً صالحاً.';
  for (const [dateKey, dayMap] of Object.entries(value)) {
    if (!isPlainObject(dayMap)) {
      return `سجل الأذكار لليوم (${dateKey}) غير صالح.`;
    }
    for (const [dhikrKey, count] of Object.entries(dayMap)) {
      if (!isFiniteNumber(count)) {
        return `عداد الذكر (${dhikrKey}) في اليوم (${dateKey}) يجب أن يكون رقماً صحيحاً.`;
      }
    }
  }
  return null;
}

/**
 * Parses and validates an entire backup JSON payload before ANY write occurs.
 * Preserves backward compatibility with legacy backups (partial sections, missing
 * metadata fields, array or object fridayChecklist, null optional fields).
 */
export function validateAndPrepareBackup(rawText: string): PrepareBackupResult {
  if (!rawText || !rawText.trim()) {
    return { ok: false, error: 'يرجى اختيار ملف أو لصق نص النسخ الاحتياطي أولاً.' };
  }

  if (rawText.length > MAX_BACKUP_BYTES || getUtf8ByteLength(rawText) > MAX_BACKUP_BYTES) {
    return { ok: false, error: 'حجم ملف النسخ الاحتياطي يتجاوز الحد الأقصى المسموح به (5 ميجابايت).' };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    return { ok: false, error: 'صيغة JSON غير صحيحة. لم يتم تغيير أي بيانات.' };
  }

  if (!isPlainObject(parsed)) {
    return {
      ok: false,
      error: 'الصيغة غير صحيحة. يرجى التأكد من نسخ ملف النسخ الاحتياطي الأصلي بالكامل.',
    };
  }

  const safetyError = hasUnsafeKeysOrDepth(parsed);
  if (safetyError) {
    return { ok: false, error: `${safetyError} لم يتم تغيير أي بيانات.` };
  }

  const writes: StorageWriteEntry[] = [];
  const stateUpdates: ParsedBackupStateUpdates = {};
  let restoredCount = 0;
  let shouldClearWorshipArchive = false;

  if (parsed.settings !== undefined && parsed.settings !== null) {
    const err = validateSettings(parsed.settings);
    if (err) return { ok: false, error: `${err} لم يتم تغيير أي بيانات.` };
    const serialized = JSON.stringify(parsed.settings);
    writes.push({ key: 'mc_settings', value: serialized });
    writes.push({ key: 'salah_settings', value: serialized });
    stateUpdates.settings = parsed.settings as unknown as AppSettings;
    restoredCount++;
  }

  if (parsed.prayerLogs !== undefined && parsed.prayerLogs !== null) {
    const err = validatePrayerLogs(parsed.prayerLogs);
    if (err) return { ok: false, error: `${err} لم يتم تغيير أي بيانات.` };
    writes.push({ key: 'mc_prayer_logs', value: JSON.stringify(parsed.prayerLogs) });
    stateUpdates.prayerLogs = parsed.prayerLogs as unknown as Record<string, Record<string, PrayerLog>>;
    shouldClearWorshipArchive = true;
    restoredCount++;
  }

  if (parsed.pendingQadaPrayers !== undefined && parsed.pendingQadaPrayers !== null) {
    const err = validateObjectArray(parsed.pendingQadaPrayers, 'pendingQadaPrayers');
    if (err) return { ok: false, error: `${err} لم يتم تغيير أي بيانات.` };
    writes.push({ key: 'mc_pending_qada', value: JSON.stringify(parsed.pendingQadaPrayers) });
    stateUpdates.pendingQadaPrayers = parsed.pendingQadaPrayers as unknown as PendingQadaPrayer[];
    shouldClearWorshipArchive = true;
    restoredCount++;
  }

  if (parsed.voluntaryPrayerLogs !== undefined && parsed.voluntaryPrayerLogs !== null) {
    const err = validateObjectArray(parsed.voluntaryPrayerLogs, 'voluntaryPrayerLogs');
    if (err) return { ok: false, error: `${err} لم يتم تغيير أي بيانات.` };
    writes.push({ key: 'mc_voluntary_prayer_logs', value: JSON.stringify(parsed.voluntaryPrayerLogs) });
    stateUpdates.voluntaryPrayerLogs = parsed.voluntaryPrayerLogs as unknown as VoluntaryPrayerLog[];
    shouldClearWorshipArchive = true;
    restoredCount++;
  }

  if (parsed.fastingLogs !== undefined && parsed.fastingLogs !== null) {
    const err = validateFastingLogs(parsed.fastingLogs);
    if (err) return { ok: false, error: `${err} لم يتم تغيير أي بيانات.` };
    writes.push({ key: 'mc_fasting_logs', value: JSON.stringify(parsed.fastingLogs) });
    stateUpdates.fastingLogs = parsed.fastingLogs as unknown as Record<
      string,
      { date: string; fasted: boolean; fastType: string }
    >;
    shouldClearWorshipArchive = true;
    restoredCount++;
  }

  if (parsed.ramadanQada !== undefined && parsed.ramadanQada !== null) {
    const err = validateRamadanQada(parsed.ramadanQada);
    if (err) return { ok: false, error: `${err} لم يتم تغيير أي بيانات.` };
    writes.push({ key: 'mc_ramadan_qada', value: JSON.stringify(parsed.ramadanQada) });
    stateUpdates.ramadanQada = parsed.ramadanQada as unknown as RamadanQadaTracker;
    shouldClearWorshipArchive = true;
    restoredCount++;
  }

  if (parsed.quranSessions !== undefined && parsed.quranSessions !== null) {
    const err = validateObjectArray(parsed.quranSessions, 'quranSessions');
    if (err) return { ok: false, error: `${err} لم يتم تغيير أي بيانات.` };
    writes.push({ key: 'mc_quran_sessions', value: JSON.stringify(parsed.quranSessions) });
    stateUpdates.quranSessions = parsed.quranSessions as unknown as QuranSession[];
    shouldClearWorshipArchive = true;
    restoredCount++;
  }

  if (parsed.khatmat !== undefined && parsed.khatmat !== null) {
    const err = validateObjectArray(parsed.khatmat, 'khatmat');
    if (err) return { ok: false, error: `${err} لم يتم تغيير أي بيانات.` };
    writes.push({ key: 'mc_khatmat', value: JSON.stringify(parsed.khatmat) });
    stateUpdates.khatmat = parsed.khatmat as unknown as QuranKhatma[];
    shouldClearWorshipArchive = true;
    restoredCount++;
  }

  if (parsed.dhikrLogs !== undefined && parsed.dhikrLogs !== null) {
    const err = validateDhikrLogs(parsed.dhikrLogs);
    if (err) return { ok: false, error: `${err} لم يتم تغيير أي بيانات.` };
    writes.push({ key: 'mc_dhikr_logs', value: JSON.stringify(parsed.dhikrLogs) });
    stateUpdates.dhikrLogs = parsed.dhikrLogs as unknown as Record<string, Record<string, number>>;
    restoredCount++;
  }

  if (parsed.customDuas !== undefined && parsed.customDuas !== null) {
    const err = validateObjectArray(parsed.customDuas, 'customDuas');
    if (err) return { ok: false, error: `${err} لم يتم تغيير أي بيانات.` };
    writes.push({ key: 'mc_custom_duas', value: JSON.stringify(parsed.customDuas) });
    stateUpdates.customDuas = parsed.customDuas as unknown as CustomDua[];
    restoredCount++;
  }

  if (parsed.customTasbeehs !== undefined && parsed.customTasbeehs !== null) {
    const err = validateStringArray(parsed.customTasbeehs, 'customTasbeehs');
    if (err) return { ok: false, error: `${err} لم يتم تغيير أي بيانات.` };
    writes.push({ key: 'mc_custom_tasbeehs', value: JSON.stringify(parsed.customTasbeehs) });
    restoredCount++;
  }

  if (parsed.favoriteDhikrCategories !== undefined && parsed.favoriteDhikrCategories !== null) {
    const err = validateStringArray(parsed.favoriteDhikrCategories, 'favoriteDhikrCategories');
    if (err) return { ok: false, error: `${err} لم يتم تغيير أي بيانات.` };
    writes.push({
      key: 'mc_favorite_dhikr_categories',
      value: JSON.stringify(parsed.favoriteDhikrCategories),
    });
    restoredCount++;
  }

  if (parsed.favoriteDhikrs !== undefined && parsed.favoriteDhikrs !== null) {
    const err = validateStringArray(parsed.favoriteDhikrs, 'favoriteDhikrs');
    if (err) return { ok: false, error: `${err} لم يتم تغيير أي بيانات.` };
    writes.push({ key: 'mc_favorite_dhikrs', value: JSON.stringify(parsed.favoriteDhikrs) });
    restoredCount++;
  }

  if (parsed.fridayChecklist !== undefined && parsed.fridayChecklist !== null) {
    // Supports both legacy array format and current Record<FridaySunnahKey, boolean> format.
    if (!Array.isArray(parsed.fridayChecklist) && !isPlainObject(parsed.fridayChecklist)) {
      return {
        ok: false,
        error: 'قسم قائمة سنن الجمعة (fridayChecklist) غير صالح. لم يتم تغيير أي بيانات.',
      };
    }
    writes.push({ key: 'mc_friday_checklist', value: JSON.stringify(parsed.fridayChecklist) });
    restoredCount++;
  }

  if (parsed.quranJuzProgress !== undefined && parsed.quranJuzProgress !== null) {
    const err = validateObjectArray(parsed.quranJuzProgress, 'quranJuzProgress');
    if (err) return { ok: false, error: `${err} لم يتم تغيير أي بيانات.` };
    writes.push({ key: 'quran_juz_progress', value: JSON.stringify(parsed.quranJuzProgress) });
    restoredCount++;
  }

  if (parsed.quranRoutines !== undefined && parsed.quranRoutines !== null) {
    const err = validateObjectArray(parsed.quranRoutines, 'quranRoutines');
    if (err) return { ok: false, error: `${err} لم يتم تغيير أي بيانات.` };
    writes.push({ key: 'quran_routines', value: JSON.stringify(parsed.quranRoutines) });
    restoredCount++;
  }

  if (parsed.qiyamJournalHistory !== undefined && parsed.qiyamJournalHistory !== null) {
    const err = validateObjectArray(parsed.qiyamJournalHistory, 'qiyamJournalHistory');
    if (err) return { ok: false, error: `${err} لم يتم تغيير أي بيانات.` };
    writes.push({ key: 'qiyam_journal_history', value: JSON.stringify(parsed.qiyamJournalHistory) });
    restoredCount++;
  }

  if (parsed.customAlarms !== undefined && parsed.customAlarms !== null) {
    const err = validateObjectArray(parsed.customAlarms, 'customAlarms');
    if (err) return { ok: false, error: `${err} لم يتم تغيير أي بيانات.` };
    const sanitizedAlarms = sanitizeAlarmsForRestore(
      parsed.customAlarms as Array<{ id?: string | null } & Record<string, unknown>>
    );
    writes.push({ key: 'salah_custom_alarms', value: JSON.stringify(sanitizedAlarms) });
    stateUpdates.sanitizedAlarms = sanitizedAlarms;
    restoredCount++;
  }

  if (parsed.spiritualAlerts !== undefined && parsed.spiritualAlerts !== null) {
    if (!isPlainObject(parsed.spiritualAlerts)) {
      return {
        ok: false,
        error: 'قسم التنبيهات الروحانية (spiritualAlerts) يجب أن يكون كائناً صالحاً. لم يتم تغيير أي بيانات.',
      };
    }
    writes.push({ key: 'salah_alerts', value: JSON.stringify(parsed.spiritualAlerts) });
    restoredCount++;
  }

  if (parsed.soundModes !== undefined && parsed.soundModes !== null) {
    if (
      !isPlainObject(parsed.soundModes) ||
      !Object.values(parsed.soundModes).every((v) => typeof v === 'string')
    ) {
      return {
        ok: false,
        error: 'قسم أوضاع الصوت (soundModes) غير صالح. لم يتم تغيير أي بيانات.',
      };
    }
    writes.push({ key: 'salah_sound_modes', value: JSON.stringify(parsed.soundModes) });
    restoredCount++;
  }

  if (parsed.audioPreferences !== undefined && parsed.audioPreferences !== null) {
    if (!isPlainObject(parsed.audioPreferences)) {
      return {
        ok: false,
        error: 'قسم تفضيلات الصوت (audioPreferences) يجب أن يكون كائناً صالحاً. لم يتم تغيير أي بيانات.',
      };
    }
    const audioPrefs = parsed.audioPreferences;
    if (
      audioPrefs.fajrMuezzin !== undefined &&
      audioPrefs.fajrMuezzin !== null &&
      typeof audioPrefs.fajrMuezzin !== 'string'
    ) {
      return {
        ok: false,
        error: 'قيمة audioPreferences.fajrMuezzin غير صالحة. لم يتم تغيير أي بيانات.',
      };
    }
    if (
      audioPrefs.generalMuezzin !== undefined &&
      audioPrefs.generalMuezzin !== null &&
      typeof audioPrefs.generalMuezzin !== 'string'
    ) {
      return {
        ok: false,
        error: 'قيمة audioPreferences.generalMuezzin غير صالحة. لم يتم تغيير أي بيانات.',
      };
    }
    if (typeof audioPrefs.fajrMuezzin === 'string' && audioPrefs.fajrMuezzin) {
      writes.push({ key: 'salah_fajr_muezzin', value: audioPrefs.fajrMuezzin });
      stateUpdates.fajrMuezzin = audioPrefs.fajrMuezzin;
    }
    if (typeof audioPrefs.generalMuezzin === 'string' && audioPrefs.generalMuezzin) {
      writes.push({ key: 'salah_general_muezzin', value: audioPrefs.generalMuezzin });
      stateUpdates.generalMuezzin = audioPrefs.generalMuezzin;
    }
  }

  if (restoredCount === 0) {
    return {
      ok: false,
      error: 'لم يتم العثور على أي أقسام بيانات معروفة في هذا الملف. لم يتم تغيير أي بيانات.',
    };
  }

  if (shouldClearWorshipArchive) {
    writes.push({ key: CANONICAL_STORAGE_KEYS.WORSHIP_ARCHIVE, value: '[]' });
  }

  return {
    ok: true,
    value: {
      restoredCount,
      shouldClearWorshipArchive,
      writes,
      stateUpdates,
    },
  };
}

/**
 * Atomically writes all prepared backup keys to storage.
 * Snapshots previous values first; if ANY write fails, all previously written
 * keys are rolled back to their exact original state before returning failure.
 */
export function commitBackupAtomically(
  prepared: PreparedBackupImport,
  storage: StorageAdapter
): CommitBackupResult {
  const snapshots: Array<{ key: string; prev: string | null }> = [];
  const writtenSnapshots: Array<{ key: string; prev: string | null }> = [];

  // Snapshot all target keys before modifying storage.
  try {
    for (const entry of prepared.writes) {
      snapshots.push({ key: entry.key, prev: storage.getItem(entry.key) });
    }
  } catch (err) {
    console.error('[BackupImport] Failed to snapshot existing data before import:', err);
    return {
      ok: false,
      error: 'تعذر قراءة البيانات الحالية قبل الاستيراد. لم يتم تغيير أي بيانات.',
      rolledBack: true,
    };
  }

  // Write every key; rollback all completed writes if any single write throws.
  try {
    for (let i = 0; i < prepared.writes.length; i++) {
      const entry = prepared.writes[i];
      storage.setItem(entry.key, entry.value);
      writtenSnapshots.push(snapshots[i]);
    }
  } catch (err) {
    console.error('[BackupImport] Write failed during backup restore; rolling back:', err);
    let rolledBack = true;
    for (let i = writtenSnapshots.length - 1; i >= 0; i--) {
      const snap = writtenSnapshots[i];
      try {
        if (snap.prev === null) {
          storage.removeItem(snap.key);
        } else {
          storage.setItem(snap.key, snap.prev);
        }
      } catch (rollbackErr) {
        rolledBack = false;
        console.error(`[BackupImport] Rollback failed for key "${snap.key}":`, rollbackErr);
      }
    }
    return {
      ok: false,
      error: rolledBack
        ? 'فشل حفظ البيانات (قد تكون مساحة التخزين ممتلئة). تم إرجاع البيانات القديمة كما هي.'
        : 'فشل حفظ البيانات ولم تكتمل استعادة جميع المفاتيح السابقة. يرجى تفريغ مساحة التخزين وإعادة المحاولة.',
      rolledBack,
    };
  }

  return { ok: true, restoredCount: prepared.restoredCount };
}
