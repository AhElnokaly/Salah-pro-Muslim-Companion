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
  QuranSession,
  VoluntaryPrayerLog,
  VoluntaryPrayerType,
} from '../../types';
import type {
  ArchivedNafilahItem,
  ArchivedSalahItem,
  ArchivedSunnahItem,
  FullWorshipRestoreState,
  NafilahTypeInput,
  WorshipArchiveEntry,
} from '../../domain/worshipLogging';
import { WORSHIP_ARCHIVE_TTL_MS } from '../../domain/worshipLogging';
import { toArabicNumbers } from '../../utils/hijri';
import { safeUUID } from '../../utils/uuid';

export type ObligatoryPrayerKey = 'Fajr' | 'Dhuhr' | 'Asr' | 'Maghrib' | 'Isha';

export type DayPermissionMode = 'future' | 'today' | 'past';

export type WorshipRowCategory =
  | 'salah'
  | 'sunnah_nafilah'
  | 'fasting'
  | 'quran'
  | 'adhkar';

export const OBLIGATORY_PRAYER_META: ReadonlyArray<{
  key: ObligatoryPrayerKey;
  label: string;
}> = [
  { key: 'Fajr', label: 'الفجر' },
  { key: 'Dhuhr', label: 'الظهر' },
  { key: 'Asr', label: 'العصر' },
  { key: 'Maghrib', label: 'المغرب' },
  { key: 'Isha', label: 'العشاء' },
];

export const PRAYER_STATUS_OPTIONS: ReadonlyArray<{
  status: PrayerStatus;
  label: string;
  femaleOnly?: boolean;
}> = [
  { status: 'A', label: 'في وقتها' },
  { status: 'B', label: 'متأخرة' },
  { status: 'D', label: 'قضاء' },
  { status: 'C', label: 'فاتت' },
  { status: 'E', label: 'عذر', femaleOnly: true },
  { status: 'not_yet', label: 'غير مسجل' },
];

export function getPrayerStatusOptions(gender?: 'male' | 'female'): ReadonlyArray<{
  status: PrayerStatus;
  label: string;
  femaleOnly?: boolean;
}> {
  if (gender === 'female') {
    return PRAYER_STATUS_OPTIONS;
  }
  return [
    { status: 'A', label: 'صليتها في الجامع' },
    { status: 'B', label: 'صليتها لوحدي' },
    { status: 'D', label: 'فاتتني' },
    { status: 'C', label: 'فاتت' },
    { status: 'E', label: 'عذر', femaleOnly: true },
    { status: 'not_yet', label: 'غير مسجل' },
  ];
}

export interface SunnahSlotMeta {
  id: string;
  prayer: ObligatoryPrayerKey;
  type: 'before' | 'after';
  label: string;
  max: number;
}

export const SUNNAH_SLOTS: ReadonlyArray<SunnahSlotMeta> = [
  { id: 'Fajr_before', prayer: 'Fajr', type: 'before', label: 'سنة الفجر القبلية', max: 2 },
  { id: 'Dhuhr_before', prayer: 'Dhuhr', type: 'before', label: 'سنة الظهر القبلية', max: 4 },
  { id: 'Dhuhr_after', prayer: 'Dhuhr', type: 'after', label: 'سنة الظهر البعدية', max: 2 },
  { id: 'Maghrib_after', prayer: 'Maghrib', type: 'after', label: 'سنة المغرب البعدية', max: 2 },
  { id: 'Isha_after', prayer: 'Isha', type: 'after', label: 'سنة العشاء البعدية', max: 2 },
];

export interface NafilahSlotMeta {
  type: NafilahTypeInput;
  volType: VoluntaryPrayerType;
  prayerLogKey: 'Duha' | 'Qiyam' | 'Witr' | null;
  label: string;
  max: number;
}

export const NAFILAH_SLOTS: ReadonlyArray<NafilahSlotMeta> = [
  { type: 'Duha', volType: 'duha', prayerLogKey: 'Duha', label: 'الضحى', max: 12 },
  { type: 'Shafi', volType: 'shafi', prayerLogKey: null, label: 'الشفع', max: 10 },
  { type: 'Witr', volType: 'witr', prayerLogKey: 'Witr', label: 'الوتر', max: 11 },
  { type: 'Qiyam', volType: 'qiyam', prayerLogKey: 'Qiyam', label: 'قيام الليل', max: 20 },
  { type: 'Taraweeh', volType: 'taraweeh', prayerLogKey: null, label: 'التراويح', max: 20 },
];

export const FAST_TYPE_OPTIONS: ReadonlyArray<{
  value: NonNullable<FastingLog['fastType']>;
  label: string;
}> = [
  { value: 'Sunnah', label: 'تطوع وسنن' },
  { value: 'Ramadan', label: 'رمضان' },
  { value: 'Qada', label: 'قضاء' },
  { value: 'Kaffarah', label: 'كفارة' },
  { value: 'Nazar', label: 'نذر' },
];

export const QURAN_SESSION_TYPE_LABELS: Record<'read' | 'memorize' | 'review', string> = {
  read: 'تلاوة',
  memorize: 'حفظ',
  review: 'مراجعة',
};

export const QURAN_UNIT_LABELS: Record<'pages' | 'juz' | 'surah' | 'verses', string> = {
  pages: 'صفحة',
  juz: 'جزء',
  surah: 'سورة',
  verses: 'آية',
};

export function getDayPermissionMode(dateKey: string, todayKey: string): DayPermissionMode {
  if (dateKey > todayKey) return 'future';
  if (dateKey === todayKey) return 'today';
  return 'past';
}

export const STICKY_HEADER_SCROLL_OFFSET_PX = 76;

export interface RowScrollRect {
  top: number;
  bottom: number;
}

export function shouldScrollRowHeaderIntoView(
  rect: RowScrollRect,
  viewportHeight: number,
  stickyHeaderOffset: number = STICKY_HEADER_SCROLL_OFFSET_PX
): boolean {
  if (
    !Number.isFinite(viewportHeight) ||
    viewportHeight <= 0 ||
    !Number.isFinite(rect.top) ||
    !Number.isFinite(rect.bottom)
  ) {
    return false;
  }
  const safeTop = Math.max(0, Number.isFinite(stickyHeaderOffset) ? stickyHeaderOffset : 0);
  return rect.top < safeTop || rect.bottom > viewportHeight;
}

export function stepWitr(
  current: number,
  direction: 1 | -1,
  max: number = 11
): number {
  const safeMax = Number.isFinite(max) ? Math.max(0, Math.floor(max)) : 11;
  const maxOdd = safeMax === 0 ? 0 : safeMax % 2 === 1 ? safeMax : safeMax - 1;
  const n = Number.isFinite(current) ? Math.max(0, Math.floor(current)) : 0;

  if (direction === 1) {
    if (maxOdd === 0) return 0;
    if (n <= 0) return 1;
    if (n >= maxOdd) return maxOdd;
    const next = n % 2 === 0 ? n + 1 : n + 2;
    return Math.min(maxOdd, next);
  }

  if (n <= 1) return 0;
  const prev = n % 2 === 0 ? n - 1 : n - 2;
  return Math.min(maxOdd, Math.max(0, prev));
}

export function stepNafilahRakahs(
  volType: VoluntaryPrayerType,
  current: number,
  direction: 1 | -1,
  max: number
): number {
  if (volType === 'witr') {
    return stepWitr(current, direction, max);
  }
  const safeCurrent = Number.isFinite(current) ? Math.max(0, Math.floor(current)) : 0;
  const safeMax = Number.isFinite(max) ? Math.max(0, Math.floor(max)) : 0;
  return direction === 1
    ? Math.min(safeMax, safeCurrent + 2)
    : Math.max(0, safeCurrent - 2);
}

export function readDaySalahDraft(
  prayerLogs: Record<string, Record<string, PrayerLog>>,
  dateKey: string
): Record<ObligatoryPrayerKey, PrayerStatus> {
  const day = prayerLogs[dateKey] || {};
  return {
    Fajr: day.Fajr?.status ?? 'not_yet',
    Dhuhr: day.Dhuhr?.status ?? 'not_yet',
    Asr: day.Asr?.status ?? 'not_yet',
    Maghrib: day.Maghrib?.status ?? 'not_yet',
    Isha: day.Isha?.status ?? 'not_yet',
  };
}

export function readDaySunnahDraft(
  prayerLogs: Record<string, Record<string, PrayerLog>>,
  dateKey: string
): Record<string, number> {
  const day = prayerLogs[dateKey] || {};
  const result: Record<string, number> = {};
  for (const slot of SUNNAH_SLOTS) {
    const log = day[slot.prayer];
    const raw = slot.type === 'before' ? log?.sunnahBefore : log?.sunnahAfter;
    result[slot.id] = typeof raw === 'number' && Number.isFinite(raw) ? Math.max(0, raw) : 0;
  }
  return result;
}

export function readDayNafilahDraft(
  prayerLogs: Record<string, Record<string, PrayerLog>>,
  voluntaryPrayerLogs: VoluntaryPrayerLog[],
  dateKey: string
): Record<VoluntaryPrayerType, number> {
  const day = prayerLogs[dateKey] || {};
  const dayVoluntary = voluntaryPrayerLogs.filter((l) => l.appPrayerDay === dateKey);
  const result: Record<VoluntaryPrayerType, number> = {
    duha: 0,
    shafi: 0,
    witr: 0,
    qiyam: 0,
    taraweeh: 0,
  };

  for (const slot of NAFILAH_SLOTS) {
    const matched = dayVoluntary.find((l) => l.type === slot.volType);
    if (matched) {
      result[slot.volType] =
        typeof matched.rakaat === 'number' && Number.isFinite(matched.rakaat)
          ? Math.max(0, matched.rakaat)
          : 2;
    } else if (slot.prayerLogKey) {
      const legacy = day[slot.prayerLogKey];
      if (
        legacy &&
        (legacy.status === 'A' ||
          legacy.status === 'done' ||
          (legacy.status as string) === 'prayed')
      ) {
        result[slot.volType] =
          typeof legacy.extraRakahs === 'number' && Number.isFinite(legacy.extraRakahs)
            ? Math.max(0, legacy.extraRakahs)
            : 2;
      }
    }
  }

  return result;
}

export function summarizeDaySalah(statuses: Record<ObligatoryPrayerKey, PrayerStatus>): {
  completedCount: number;
  hasAnyLogged: boolean;
  summaryText: string;
} {
  let completedCount = 0;
  let loggedCount = 0;
  for (const meta of OBLIGATORY_PRAYER_META) {
    const st = statuses[meta.key];
    if (st && st !== 'not_yet') loggedCount++;
    if (st === 'A' || st === 'B' || st === 'E' || st === 'done') {
      completedCount++;
    }
  }
  if (loggedCount === 0) {
    return { completedCount: 0, hasAnyLogged: false, summaryText: 'لا توجد صلوات مسجلة' };
  }
  return {
    completedCount,
    hasAnyLogged: true,
    summaryText: `${toArabicNumbers(completedCount)} من ${toArabicNumbers(5)} صلوات`,
  };
}

export function summarizeDaySunnahNafilah(
  sunnahMap: Record<string, number>,
  nafilahMap: Record<VoluntaryPrayerType, number>
): {
  rawatibTotal: number;
  nafilahTotal: number;
  totalRakahs: number;
  summaryText: string;
} {
  const rawatibTotal = Object.values(sunnahMap).reduce((sum, n) => sum + (n > 0 ? n : 0), 0);
  const nafilahTotal = Object.values(nafilahMap).reduce((sum, n) => sum + (n > 0 ? n : 0), 0);
  const totalRakahs = rawatibTotal + nafilahTotal;
  if (totalRakahs === 0) {
    return { rawatibTotal: 0, nafilahTotal: 0, totalRakahs: 0, summaryText: 'لا توجد سنن أو نوافل مسجلة' };
  }
  return {
    rawatibTotal,
    nafilahTotal,
    totalRakahs,
    summaryText: `${toArabicNumbers(totalRakahs)} ركعة (${toArabicNumbers(rawatibTotal)} رواتب · ${toArabicNumbers(nafilahTotal)} نافلة)`,
  };
}

export function summarizeDayFasting(log?: FastingLog): {
  isFasted: boolean;
  summaryText: string;
} {
  if (!log || !log.fasted) {
    return { isFasted: false, summaryText: 'لم يُسجل صيام' };
  }
  const typeMeta = FAST_TYPE_OPTIONS.find((opt) => opt.value === log.fastType);
  const typeLabel = typeMeta ? typeMeta.label : 'تطوع';
  return {
    isFasted: true,
    summaryText: log.reason ? `صائم · ${typeLabel} (${log.reason})` : `صائم · ${typeLabel}`,
  };
}

export function summarizeDayQuran(sessions: QuranSession[]): {
  hasSessions: boolean;
  summaryText: string;
} {
  if (!sessions || sessions.length === 0) {
    return { hasSessions: false, summaryText: 'لا توجد جلسات قرآن مسجلة' };
  }
  const pagesTotal = sessions.reduce((sum, s) => {
    if (s.unitType === 'pages') return sum + s.unitValue;
    if (s.unitType === 'juz') return sum + s.unitValue * 20;
    return sum;
  }, 0);
  const countLabel = `${toArabicNumbers(sessions.length)} ${sessions.length === 1 ? 'جلسة' : 'جلسات'}`;
  if (pagesTotal > 0) {
    return {
      hasSessions: true,
      summaryText: `${countLabel} · ${toArabicNumbers(pagesTotal)} صفحة`,
    };
  }
  return { hasSessions: true, summaryText: countLabel };
}

export function buildSalahArchiveEntry(
  dateKey: string,
  dayLogs: Record<string, PrayerLog> | undefined,
  pendingQadaPrayers: PendingQadaPrayer[],
  nowMs: number = Date.now(),
  id: string = safeUUID()
): WorshipArchiveEntry | null {
  if (!dayLogs) return null;
  const items: ArchivedSalahItem[] = [];
  for (const meta of OBLIGATORY_PRAYER_META) {
    const st = dayLogs[meta.key]?.status;
    if (st && st !== 'not_yet') {
      const qada = pendingQadaPrayers.find(
        (q) => q.date === dateKey && q.prayerName === meta.key
      );
      items.push({
        prayer: meta.key,
        previousStatus: st,
        hadPendingQada: Boolean(qada),
        qadaId: qada?.id,
        hijriDate: qada?.hijriDate,
      });
    }
  }
  if (items.length === 0) return null;
  return {
    id,
    dateKey,
    category: 'salah',
    label: `الصلوات المفروضة (${toArabicNumbers(items.length)})`,
    deletedAtMs: nowMs,
    expiresAtMs: nowMs + WORSHIP_ARCHIVE_TTL_MS,
    snapshot: { category: 'salah', items },
  };
}

export function buildSunnahNafilahArchiveEntry(
  dateKey: string,
  sunnahMap: Record<string, number>,
  nafilahMap: Record<VoluntaryPrayerType, number>,
  voluntaryPrayerLogs: VoluntaryPrayerLog[],
  nowMs: number = Date.now(),
  id: string = safeUUID()
): WorshipArchiveEntry | null {
  const byPrayer: Partial<Record<PrayerName, { before: number; after: number }>> = {};
  for (const slot of SUNNAH_SLOTS) {
    const val = sunnahMap[slot.id] ?? 0;
    if (val > 0) {
      const curr = byPrayer[slot.prayer] ?? { before: 0, after: 0 };
      if (slot.type === 'before') curr.before = val;
      else curr.after = val;
      byPrayer[slot.prayer] = curr;
    }
  }
  const sunnahItems: ArchivedSunnahItem[] = Object.entries(byPrayer).map(
    ([prayer, counts]) => ({
      prayer: prayer as PrayerName,
      sunnahBefore: counts?.before ?? 0,
      sunnahAfter: counts?.after ?? 0,
    })
  );

  const nafilahItems: ArchivedNafilahItem[] = [];
  for (const slot of NAFILAH_SLOTS) {
    const rakahs = nafilahMap[slot.volType] ?? 0;
    if (rakahs > 0) {
      const matched = voluntaryPrayerLogs.find(
        (l) => l.appPrayerDay === dateKey && l.type === slot.volType
      );
      nafilahItems.push({
        type: slot.type,
        rakahs,
        logId: matched?.id,
      });
    }
  }

  if (sunnahItems.length === 0 && nafilahItems.length === 0) return null;
  const totalRakahs =
    sunnahItems.reduce((s, i) => s + i.sunnahBefore + i.sunnahAfter, 0) +
    nafilahItems.reduce((s, i) => s + i.rakahs, 0);

  return {
    id,
    dateKey,
    category: 'sunnah_nafilah',
    label: `السنن والنوافل (${toArabicNumbers(totalRakahs)} ركعة)`,
    deletedAtMs: nowMs,
    expiresAtMs: nowMs + WORSHIP_ARCHIVE_TTL_MS,
    snapshot: { category: 'sunnah_nafilah', sunnahItems, nafilahItems },
  };
}

export function buildFastingArchiveEntry(
  dateKey: string,
  fastingLog: FastingLog | undefined,
  nowMs: number = Date.now(),
  id: string = safeUUID()
): WorshipArchiveEntry | null {
  if (!fastingLog || !fastingLog.fasted) return null;
  const summary = summarizeDayFasting(fastingLog);
  return {
    id,
    dateKey,
    category: 'fasting',
    label: summary.summaryText,
    deletedAtMs: nowMs,
    expiresAtMs: nowMs + WORSHIP_ARCHIVE_TTL_MS,
    snapshot: { category: 'fasting', log: fastingLog },
  };
}

export function buildQuranArchiveEntry(
  dateKey: string,
  session: QuranSession,
  nowMs: number = Date.now(),
  id: string = safeUUID()
): WorshipArchiveEntry {
  const typeLabel = QURAN_SESSION_TYPE_LABELS[session.sessionType] ?? 'قرآن';
  const unitLabel = QURAN_UNIT_LABELS[session.unitType] ?? '';
  return {
    id,
    dateKey,
    category: 'quran',
    label: `${typeLabel} · ${toArabicNumbers(session.unitValue)} ${unitLabel}`.trim(),
    deletedAtMs: nowMs,
    expiresAtMs: nowMs + WORSHIP_ARCHIVE_TTL_MS,
    snapshot: { category: 'quran', session },
  };
}

export function hasRestoreSlotConflict(
  entry: WorshipArchiveEntry,
  state: FullWorshipRestoreState
): boolean {
  const { snapshot, dateKey } = entry;
  if (snapshot.category === 'salah') {
    const day = state.prayerLogs[dateKey] || {};
    return snapshot.items.some((item) => {
      const existing = day[item.prayer]?.status;
      return Boolean(existing && existing !== 'not_yet');
    });
  }
  if (snapshot.category === 'sunnah_nafilah') {
    const sunnahDraft = readDaySunnahDraft(state.prayerLogs, dateKey);
    const nafDraft = readDayNafilahDraft(
      state.prayerLogs,
      state.voluntaryPrayerLogs,
      dateKey
    );
    const hasSunnah = snapshot.sunnahItems.some((s) => {
      const currBefore = sunnahDraft[`${s.prayer}_before`] ?? 0;
      const currAfter = sunnahDraft[`${s.prayer}_after`] ?? 0;
      return (s.sunnahBefore > 0 && currBefore > 0) || (s.sunnahAfter > 0 && currAfter > 0);
    });
    const hasNaf = snapshot.nafilahItems.some((n) => {
      const norm = n.type.toLowerCase() as VoluntaryPrayerType;
      return (nafDraft[norm] ?? 0) > 0;
    });
    return hasSunnah || hasNaf;
  }
  if (snapshot.category === 'fasting') {
    return Boolean(state.fastingLogs[dateKey]?.fasted);
  }
  return false;
}
