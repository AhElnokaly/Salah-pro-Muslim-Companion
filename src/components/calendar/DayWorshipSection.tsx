/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  Check,
  ChevronDown,
  ChevronLeft,
  Clock,
  Heart,
  Minus,
  Pencil,
  Plus,
  Sparkles,
  Sun,
  Trash2,
  X,
} from 'lucide-react';
import type {
  AppSettings,
  FastingLog,
  PendingQadaPrayer,
  PrayerLog,
  PrayerStatus,
  QuranKhatma,
  QuranSession,
  RamadanQadaTracker,
  VoluntaryPrayerLog,
  VoluntaryPrayerType,
} from '../../types';
import {
  addQuranPages,
  addQuranSession,
  addWorshipArchiveEntry,
  deleteQuranSession,
  loadWorshipArchive,
  logPrayerStatus,
  removeWorshipArchiveEntry,
  restoreArchivedWorshipEntry,
  saveWorshipArchive,
  setAdhkarStation,
  setFasting,
  setSunnahRakahs,
  updateNafilah,
  updateQuranSession,
  type AdhkarStationId,
  type WorshipArchiveEntry,
} from '../../domain/worshipLogging';
import { getSevenStationsProgress } from '../../utils/adhkarCalc';
import { toArabicNumbers } from '../../utils/hijri';
import { formatDateKey } from '../../utils/prayerDayBoundary';
import { isForbiddenFastDay } from './calendarHelpers';
import DayWorshipArchivePanel from './DayWorshipArchivePanel';
import {
  FAST_TYPE_OPTIONS,
  NAFILAH_SLOTS,
  OBLIGATORY_PRAYER_META,
  QURAN_SESSION_TYPE_LABELS,
  QURAN_UNIT_LABELS,
  SUNNAH_SLOTS,
  buildFastingArchiveEntry,
  buildQuranArchiveEntry,
  buildSalahArchiveEntry,
  buildSunnahNafilahArchiveEntry,
  getDayPermissionMode,
  getPrayerStatusOptions,
  hasRestoreSlotConflict,
  readDayNafilahDraft,
  readDaySalahDraft,
  readDaySunnahDraft,
  shouldScrollRowHeaderIntoView,
  stepNafilahRakahs,
  summarizeDayFasting,
  summarizeDayQuran,
  summarizeDaySalah,
  summarizeDaySunnahNafilah,
  type ObligatoryPrayerKey,
  type WorshipRowCategory,
} from './dayWorshipHelpers';

interface DayWorshipSectionProps {
  dateKey: string;
  hijriDay: number;
  hijriMonth: number;
  settings: AppSettings;
  prayerLogs: Record<string, Record<string, PrayerLog>>;
  setPrayerLogs?: React.Dispatch<React.SetStateAction<Record<string, Record<string, PrayerLog>>>>;
  pendingQadaPrayers: PendingQadaPrayer[];
  setPendingQadaPrayers?: React.Dispatch<React.SetStateAction<PendingQadaPrayer[]>>;
  voluntaryPrayerLogs: VoluntaryPrayerLog[];
  setVoluntaryPrayerLogs?: React.Dispatch<React.SetStateAction<VoluntaryPrayerLog[]>>;
  fastingLogs: Record<string, FastingLog>;
  setFastingLogs?: React.Dispatch<React.SetStateAction<Record<string, FastingLog>>>;
  ramadanQada: RamadanQadaTracker;
  setRamadanQada?: React.Dispatch<React.SetStateAction<RamadanQadaTracker>>;
  dhikrLogs: Record<string, Record<string, number>>;
  setDhikrLogs?: React.Dispatch<React.SetStateAction<Record<string, Record<string, number>>>>;
  quranSessions: QuranSession[];
  setQuranSessions?: React.Dispatch<React.SetStateAction<QuranSession[]>>;
  khatmat: QuranKhatma[];
  setKhatmat?: React.Dispatch<React.SetStateAction<QuranKhatma[]>>;
  onNavigateTab?: (tab: string) => void;
}

export default function DayWorshipSection({
  dateKey,
  hijriDay,
  hijriMonth,
  settings,
  prayerLogs,
  setPrayerLogs,
  pendingQadaPrayers,
  setPendingQadaPrayers,
  voluntaryPrayerLogs,
  setVoluntaryPrayerLogs,
  fastingLogs,
  setFastingLogs,
  ramadanQada,
  setRamadanQada,
  dhikrLogs,
  setDhikrLogs,
  quranSessions,
  setQuranSessions,
  khatmat,
  setKhatmat,
  onNavigateTab,
}: DayWorshipSectionProps) {
  const todayKey = formatDateKey(new Date());
  const mode = getDayPermissionMode(dateKey, todayKey);
  const isFuture = mode === 'future';
  const isPast = mode === 'past';
  const canMutate = Boolean(
    !isFuture &&
      setPrayerLogs &&
      setPendingQadaPrayers &&
      setVoluntaryPrayerLogs &&
      setFastingLogs &&
      setRamadanQada &&
      setQuranSessions &&
      setKhatmat
  );

  const [expandedRow, setExpandedRow] = useState<WorshipRowCategory | null>(null);
  const [pendingDeleteRow, setPendingDeleteRow] = useState<string | null>(null);
  const [feedbackError, setFeedbackError] = useState<string | null>(null);
  const [archiveEntries, setArchiveEntries] = useState<WorshipArchiveEntry[]>(() =>
    loadWorshipArchive()
  );
  const rowRefs = useRef<Partial<Record<WorshipRowCategory, HTMLDivElement | null>>>({});
  const pendingScrollRafRef = useRef<number | null>(null);

  // Drafts — changes only apply when clicking حفظ
  const [salahDraft, setSalahDraft] = useState<Record<ObligatoryPrayerKey, PrayerStatus>>(() =>
    readDaySalahDraft(prayerLogs, dateKey)
  );
  const [sunnahDraft, setSunnahDraft] = useState<Record<string, number>>(() =>
    readDaySunnahDraft(prayerLogs, dateKey)
  );
  const [nafilahDraft, setNafilahDraft] = useState<Record<VoluntaryPrayerType, number>>(() =>
    readDayNafilahDraft(prayerLogs, voluntaryPrayerLogs, dateKey)
  );
  const [fastTypeDraft, setFastTypeDraft] = useState<NonNullable<FastingLog['fastType']>>('Sunnah');
  const [fastReasonDraft, setFastReasonDraft] = useState<string>('');

  // Quran editing & adding draft state
  const [editingQuranId, setEditingQuranId] = useState<string | null>(null);
  const [editQuranType, setEditQuranType] = useState<'read' | 'memorize' | 'review'>('read');
  const [editQuranUnit, setEditQuranUnit] = useState<'pages' | 'juz' | 'surah' | 'verses'>('pages');
  const [editQuranValue, setEditQuranValue] = useState<string>('1');
  const [newQuranType, setNewQuranType] = useState<'read' | 'memorize' | 'review'>('read');
  const [newQuranUnit, setNewQuranUnit] = useState<'pages' | 'juz' | 'surah' | 'verses'>('pages');
  const [newQuranValue, setNewQuranValue] = useState<string>('2');
  const [linkActiveKhatma, setLinkActiveKhatma] = useState<boolean>(true);

  useEffect(() => {
    setExpandedRow(null);
    setPendingDeleteRow(null);
    setFeedbackError(null);
    setEditingQuranId(null);
  }, [dateKey]);

  useEffect(() => {
    return () => {
      if (pendingScrollRafRef.current !== null && typeof window !== 'undefined') {
        window.cancelAnimationFrame(pendingScrollRafRef.current);
      }
    };
  }, []);

  const dayPrayerLog = prayerLogs[dateKey] || {};
  const savedSalah = useMemo(() => readDaySalahDraft(prayerLogs, dateKey), [prayerLogs, dateKey]);
  const savedSunnah = useMemo(() => readDaySunnahDraft(prayerLogs, dateKey), [prayerLogs, dateKey]);
  const savedNafilah = useMemo(
    () => readDayNafilahDraft(prayerLogs, voluntaryPrayerLogs, dateKey),
    [prayerLogs, voluntaryPrayerLogs, dateKey]
  );
  const savedFasting = fastingLogs[dateKey];
  const dayQuranSessions = useMemo(
    () => quranSessions.filter((s) => s.date === dateKey),
    [quranSessions, dateKey]
  );
  const dhikrStations = useMemo(
    () => getSevenStationsProgress(dhikrLogs[dateKey] ?? {}),
    [dhikrLogs, dateKey]
  );

  const salahSummary = summarizeDaySalah(savedSalah);
  const sunnahSummary = summarizeDaySunnahNafilah(savedSunnah, savedNafilah);
  const fastingSummary = summarizeDayFasting(savedFasting);
  const quranSummary = summarizeDayQuran(dayQuranSessions);
  const forbiddenFast = isForbiddenFastDay(hijriDay, hijriMonth);
  const activeKhatma = khatmat.find((k) => k.status === 'active');

  const openRow = (row: WorshipRowCategory) => {
    setFeedbackError(null);
    setPendingDeleteRow(null);
    if (expandedRow === row) {
      closeActiveRow(row);
      return;
    }

    if (row === 'salah') {
      setSalahDraft(readDaySalahDraft(prayerLogs, dateKey));
    } else if (row === 'sunnah_nafilah') {
      setSunnahDraft(readDaySunnahDraft(prayerLogs, dateKey));
      setNafilahDraft(readDayNafilahDraft(prayerLogs, voluntaryPrayerLogs, dateKey));
    } else if (row === 'fasting') {
      setFastTypeDraft(savedFasting?.fastType ?? 'Sunnah');
      setFastReasonDraft(savedFasting?.reason ?? '');
    } else if (row === 'quran') {
      setEditingQuranId(null);
      setNewQuranType('read');
      setNewQuranUnit('pages');
      setNewQuranValue('2');
      setLinkActiveKhatma(Boolean(activeKhatma));
    }
    setExpandedRow(row);
  };

  const closeActiveRow = (rowOrEvent?: WorshipRowCategory | React.SyntheticEvent) => {
    const rowToAnchor = typeof rowOrEvent === 'string' ? rowOrEvent : expandedRow;
    setExpandedRow(null);
    setPendingDeleteRow(null);
    setEditingQuranId(null);
    setFeedbackError(null);

    if (
      rowToAnchor &&
      typeof window !== 'undefined' &&
      typeof window.requestAnimationFrame === 'function'
    ) {
      if (pendingScrollRafRef.current !== null) {
        window.cancelAnimationFrame(pendingScrollRafRef.current);
      }
      pendingScrollRafRef.current = window.requestAnimationFrame(() => {
        pendingScrollRafRef.current = null;
        const el = rowRefs.current[rowToAnchor];
        if (!el || typeof el.getBoundingClientRect !== 'function') return;
        const rect = el.getBoundingClientRect();
        if (shouldScrollRowHeaderIntoView(rect, window.innerHeight)) {
          if (typeof el.scrollIntoView === 'function') {
            el.scrollIntoView({ behavior: 'auto', block: 'start' });
          }
        }
      });
    }
  };

  const pushArchive = (entry: WorshipArchiveEntry) => {
    const next = saveWorshipArchive(addWorshipArchiveEntry(archiveEntries, entry));
    setArchiveEntries(next);
  };

  // --- Save & Delete Handlers (all routed through src/domain/worshipLogging) ---

  const handleSaveSalah = () => {
    if (!setPrayerLogs || !setPendingQadaPrayers) return;
    let nextPrayerLogs = prayerLogs;
    let nextPendingQada = pendingQadaPrayers;

    for (const meta of OBLIGATORY_PRAYER_META) {
      const targetStatus = salahDraft[meta.key];
      const currentStatus = savedSalah[meta.key];
      if (targetStatus === currentStatus) continue;

      const res = logPrayerStatus(
        { prayerLogs: nextPrayerLogs, pendingQadaPrayers: nextPendingQada },
        dateKey,
        {
          prayer: meta.key,
          status: targetStatus,
          gender: settings.gender,
          hijriOffset: settings.hijriOffset,
          todayStr: todayKey,
        }
      );
      if (!res.ok) {
        setFeedbackError(res.message);
        return;
      }
      nextPrayerLogs = res.state.prayerLogs;
      nextPendingQada = res.state.pendingQadaPrayers;
    }

    setPrayerLogs(nextPrayerLogs);
    setPendingQadaPrayers(nextPendingQada);
    closeActiveRow();
  };

  const handleDeleteSalah = () => {
    if (!setPrayerLogs || !setPendingQadaPrayers) return;
    const archive = buildSalahArchiveEntry(dateKey, dayPrayerLog, pendingQadaPrayers);
    if (!archive) {
      closeActiveRow();
      return;
    }

    let nextPrayerLogs = prayerLogs;
    let nextPendingQada = pendingQadaPrayers;
    for (const item of archive.snapshot.category === 'salah' ? archive.snapshot.items : []) {
      const res = logPrayerStatus(
        { prayerLogs: nextPrayerLogs, pendingQadaPrayers: nextPendingQada },
        dateKey,
        {
          prayer: item.prayer,
          status: 'not_yet',
          todayStr: todayKey,
        }
      );
      if (!res.ok) {
        setFeedbackError(res.message);
        return;
      }
      nextPrayerLogs = res.state.prayerLogs;
      nextPendingQada = res.state.pendingQadaPrayers;
    }

    pushArchive(archive);
    setPrayerLogs(nextPrayerLogs);
    setPendingQadaPrayers(nextPendingQada);
    closeActiveRow();
  };

  const handleSaveSunnahNafilah = () => {
    if (!setPrayerLogs || !setVoluntaryPrayerLogs) return;
    let nextPrayerLogs = prayerLogs;
    let nextVoluntary = voluntaryPrayerLogs;

    for (const slot of SUNNAH_SLOTS) {
      const targetVal = sunnahDraft[slot.id] ?? 0;
      const currentVal = savedSunnah[slot.id] ?? 0;
      if (targetVal === currentVal) continue;

      const res = setSunnahRakahs({ prayerLogs: nextPrayerLogs }, dateKey, {
        prayer: slot.prayer,
        sunnahType: slot.type,
        rakahs: targetVal,
        max: slot.max,
        todayStr: todayKey,
      });
      if (!res.ok) {
        setFeedbackError(res.message);
        return;
      }
      nextPrayerLogs = res.state.prayerLogs;
    }

    for (const slot of NAFILAH_SLOTS) {
      const targetVal = nafilahDraft[slot.volType] ?? 0;
      const currentVal = savedNafilah[slot.volType] ?? 0;
      if (targetVal === currentVal) continue;

      const res = updateNafilah(
        { prayerLogs: nextPrayerLogs, voluntaryPrayerLogs: nextVoluntary },
        dateKey,
        {
          type: slot.type,
          rakahs: targetVal,
          todayStr: todayKey,
        }
      );
      if (!res.ok) {
        setFeedbackError(res.message);
        return;
      }
      nextPrayerLogs = res.state.prayerLogs;
      nextVoluntary = res.state.voluntaryPrayerLogs ?? nextVoluntary;
    }

    setPrayerLogs(nextPrayerLogs);
    setVoluntaryPrayerLogs(nextVoluntary);
    closeActiveRow();
  };

  const handleDeleteSunnahNafilah = () => {
    if (!setPrayerLogs || !setVoluntaryPrayerLogs) return;
    const archive = buildSunnahNafilahArchiveEntry(
      dateKey,
      savedSunnah,
      savedNafilah,
      voluntaryPrayerLogs
    );
    if (!archive) {
      closeActiveRow();
      return;
    }

    let nextPrayerLogs = prayerLogs;
    let nextVoluntary = voluntaryPrayerLogs;
    for (const slot of SUNNAH_SLOTS) {
      if ((savedSunnah[slot.id] ?? 0) > 0) {
        const res = setSunnahRakahs({ prayerLogs: nextPrayerLogs }, dateKey, {
          prayer: slot.prayer,
          sunnahType: slot.type,
          rakahs: 0,
          max: slot.max,
          todayStr: todayKey,
        });
        if (res.ok) nextPrayerLogs = res.state.prayerLogs;
      }
    }
    for (const slot of NAFILAH_SLOTS) {
      if ((savedNafilah[slot.volType] ?? 0) > 0) {
        const res = updateNafilah(
          { prayerLogs: nextPrayerLogs, voluntaryPrayerLogs: nextVoluntary },
          dateKey,
          {
            type: slot.type,
            rakahs: 0,
            todayStr: todayKey,
          }
        );
        if (res.ok) {
          nextPrayerLogs = res.state.prayerLogs;
          nextVoluntary = res.state.voluntaryPrayerLogs ?? nextVoluntary;
        }
      }
    }

    pushArchive(archive);
    setPrayerLogs(nextPrayerLogs);
    setVoluntaryPrayerLogs(nextVoluntary);
    closeActiveRow();
  };

  const handleSaveFasting = () => {
    if (!setFastingLogs || !setRamadanQada) return;
    const res = setFasting({ fastingLogs, ramadanQada }, dateKey, {
      fasted: true,
      fastType: fastTypeDraft,
      reason: fastReasonDraft.trim() || undefined,
      hijriOffset: settings.hijriOffset,
      todayStr: todayKey,
    });
    if (!res.ok) {
      setFeedbackError(res.message);
      return;
    }
    setFastingLogs(res.state.fastingLogs);
    setRamadanQada(res.state.ramadanQada);
    closeActiveRow();
  };

  const handleDeleteFasting = () => {
    if (!setFastingLogs || !setRamadanQada) return;
    const archive = buildFastingArchiveEntry(dateKey, savedFasting);
    const res = setFasting({ fastingLogs, ramadanQada }, dateKey, {
      fasted: false,
      todayStr: todayKey,
    });
    if (!res.ok) {
      setFeedbackError(res.message);
      return;
    }
    if (archive) pushArchive(archive);
    setFastingLogs(res.state.fastingLogs);
    setRamadanQada(res.state.ramadanQada);
    closeActiveRow();
  };

  const handleAddNewQuranSession = () => {
    if (!setQuranSessions || !setKhatmat) return;
    const amount = Number(newQuranValue);
    if (!Number.isFinite(amount) || amount <= 0) {
      setFeedbackError('يرجى إدخال قيمة صحيحة أكبر من صفر.');
      return;
    }

    const res =
      newQuranUnit === 'pages'
        ? addQuranPages({ quranSessions, khatmat }, dateKey, {
            pages: amount,
            sessionType: newQuranType,
            syncActiveKhatma: linkActiveKhatma && newQuranType === 'read',
            todayStr: todayKey,
          })
        : addQuranSession({ quranSessions, khatmat }, dateKey, {
            sessionType: newQuranType,
            unitType: newQuranUnit,
            unitValue: amount,
            syncActiveKhatma: linkActiveKhatma && newQuranType === 'read',
            todayStr: todayKey,
          });

    if (!res.ok) {
      setFeedbackError(res.message);
      return;
    }
    setQuranSessions(res.state.quranSessions);
    if (res.state.khatmat) setKhatmat(res.state.khatmat);
    setNewQuranValue('2');
    setFeedbackError(null);
  };

  const handleSaveEditedQuranSession = (sessionId: string) => {
    if (!setQuranSessions || !setKhatmat) return;
    const amount = Number(editQuranValue);
    const res = updateQuranSession(
      { quranSessions, khatmat },
      sessionId,
      {
        sessionType: editQuranType,
        unitType: editQuranUnit,
        unitValue: amount,
        todayStr: todayKey,
      }
    );
    if (!res.ok) {
      setFeedbackError(res.message);
      return;
    }
    setQuranSessions(res.state.quranSessions);
    if (res.state.khatmat) setKhatmat(res.state.khatmat);
    setEditingQuranId(null);
    setFeedbackError(null);
  };

  const handleDeleteQuranSession = (session: QuranSession) => {
    if (!setQuranSessions || !setKhatmat) return;
    const res = deleteQuranSession({ quranSessions, khatmat }, session.id);
    if (!res.ok) {
      setFeedbackError(res.message);
      return;
    }
    pushArchive(buildQuranArchiveEntry(dateKey, res.deletedSession));
    setQuranSessions(res.state.quranSessions);
    if (res.state.khatmat) setKhatmat(res.state.khatmat);
    setPendingDeleteRow(null);
    if (editingQuranId === session.id) setEditingQuranId(null);
  };

  const handleRestoreFromArchive = (
    entry: WorshipArchiveEntry,
    forceOverwrite: boolean
  ): { needsConfirm?: boolean; errorMessage?: string } => {
    if (
      !setPrayerLogs ||
      !setPendingQadaPrayers ||
      !setVoluntaryPrayerLogs ||
      !setFastingLogs ||
      !setRamadanQada ||
      !setQuranSessions ||
      !setKhatmat
    ) {
      return { errorMessage: 'تعذر الاسترجاع في وضع القراءة فقط.' };
    }

    const currentFull = {
      prayerLogs,
      pendingQadaPrayers,
      voluntaryPrayerLogs,
      fastingLogs,
      ramadanQada,
      quranSessions,
      khatmat,
    };

    if (!forceOverwrite && hasRestoreSlotConflict(entry, currentFull)) {
      return { needsConfirm: true };
    }

    const res = restoreArchivedWorshipEntry(currentFull, entry, {
      hijriOffset: settings.hijriOffset,
      todayStr: todayKey,
    });
    if (!res.ok) {
      return { errorMessage: res.message ?? 'تعذر استرجاع السجل.' };
    }

    setPrayerLogs(res.state.prayerLogs);
    setPendingQadaPrayers(res.state.pendingQadaPrayers);
    setVoluntaryPrayerLogs(res.state.voluntaryPrayerLogs);
    setFastingLogs(res.state.fastingLogs);
    setRamadanQada(res.state.ramadanQada);
    setQuranSessions(res.state.quranSessions);
    setKhatmat(res.state.khatmat);

    const updatedArchive = saveWorshipArchive(
      removeWorshipArchiveEntry(archiveEntries, entry.id)
    );
    setArchiveEntries(updatedArchive);
    return {};
  };

  const handleToggleAdhkarStation = (stationId: AdhkarStationId, completed: boolean) => {
    if (!setDhikrLogs) return;
    const check = setAdhkarStation({ dhikrLogs }, dateKey, {
      stationId,
      completed,
      todayStr: todayKey,
    });
    if (!check.ok) {
      setFeedbackError(check.message);
      return;
    }
    setFeedbackError(null);
    setDhikrLogs((prev) => {
      const next = setAdhkarStation({ dhikrLogs: prev }, dateKey, {
        stationId,
        completed,
        todayStr: todayKey,
      });
      return next.ok ? next.state.dhikrLogs : prev;
    });
  };

  const renderRowHeader = (
    row: WorshipRowCategory,
    icon: React.ReactNode,
    title: string,
    summary: string,
    isEmpty: boolean,
    readOnlyNote?: string
  ) => {
    const isExpanded = expandedRow === row;
    const canMutateRow = row === 'adhkar' ? Boolean(!isFuture && setDhikrLogs) : canMutate;
    const showReadOnly = Boolean(readOnlyNote) || !canMutateRow;

    return (
      <div className="flex items-center justify-between gap-2 min-w-0">
        <button
          type="button"
          onClick={() => openRow(row)}
          aria-expanded={isExpanded}
          className="flex-1 min-w-0 min-h-11 py-1.5 flex items-center gap-2.5 text-start cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current"
        >
          <span className="w-8 h-8 rounded-[var(--radius-row)] bg-surface-raised border border-line flex items-center justify-center text-accent-text shrink-0">
            {icon}
          </span>
          <div className="min-w-0 flex-1">
            <div className="text-xs font-bold text-text-primary truncate">{title}</div>
            <div className="text-[13px] text-text-secondary truncate tabular-nums">{summary}</div>
          </div>
        </button>

        <div className="shrink-0 flex items-center gap-1.5">
          {showReadOnly ? (
            <span className="text-[13px] font-medium text-text-muted px-2">
              {readOnlyNote ?? 'عرض فقط'}
            </span>
          ) : isEmpty ? (
            <button
              type="button"
              onClick={() => openRow(row)}
              className="min-h-11 px-3 py-2 rounded-[var(--radius-row)] border border-line bg-surface-raised text-accent-text text-xs font-bold flex items-center gap-1 cursor-pointer hover:border-text-muted transition-colors"
            >
              <Plus className="w-3.5 h-3.5 shrink-0" />
              <span>إضافة</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => openRow(row)}
              aria-label={`تعديل ${title}`}
              className="min-h-11 min-w-11 px-2.5 rounded-[var(--radius-row)] border border-line bg-surface-raised text-text-secondary text-xs font-bold flex items-center justify-center gap-1 cursor-pointer hover:text-text-primary transition-colors"
            >
              <Pencil className="w-3.5 h-3.5 shrink-0" />
              <span className="sr-only sm:not-sr-only">تعديل</span>
            </button>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="border-t border-line pt-3.5 space-y-3">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <h4 className="text-xs font-bold text-text-primary">عبادات هذا اليوم</h4>
        {isFuture && (
          <span className="text-[13px] font-semibold text-text-muted">
            يوم قادم · عرض فقط
          </span>
        )}
      </div>

      {feedbackError && (
        <div className="p-2.5 rounded-[var(--radius-row)] border border-danger/40 bg-surface-raised text-xs font-semibold text-danger">
          {feedbackError}
        </div>
      )}

      <div className="divide-y divide-line border border-line rounded-[var(--radius-row)] bg-surface-card overflow-hidden">
        {/* 1. Obligatory Prayers */}
        <div
          ref={(el) => {
            rowRefs.current.salah = el;
          }}
          className="px-3 py-1.5 scroll-mt-20"
        >
          {renderRowHeader(
            'salah',
            <Clock className="w-4 h-4" />,
            'الصلوات المفروضة',
            salahSummary.summaryText,
            !salahSummary.hasAnyLogged,
            isFuture ? 'عرض فقط' : undefined
          )}

          {expandedRow === 'salah' && (
            <div className="pt-2 pb-2.5 space-y-3 border-t border-line mt-1.5">
              {isFuture ? (
                <div className="grid grid-cols-1 gap-1.5 text-xs text-text-secondary">
                  {OBLIGATORY_PRAYER_META.map((meta) => {
                    const st = savedSalah[meta.key];
                    const optLabel =
                      getPrayerStatusOptions(settings.gender).find((o) => o.status === st)?.label ?? 'غير مسجل';
                    return (
                      <div key={meta.key} className="flex items-center justify-between py-1">
                        <span className="font-semibold text-text-primary">{meta.label}</span>
                        <span>{optLabel}</span>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <>
                  <div className="space-y-2.5">
                    {OBLIGATORY_PRAYER_META.map((meta) => {
                      const current = salahDraft[meta.key];
                      const options = getPrayerStatusOptions(settings.gender).filter(
                        (opt) => !opt.femaleOnly || settings.gender === 'female'
                      );
                      return (
                        <div key={meta.key} className="space-y-1.5">
                          <div className="text-xs font-bold text-text-primary">{meta.label}</div>
                          <div className="flex flex-wrap gap-1.5">
                            {options.map((opt) => {
                              const isSelected = current === opt.status;
                              return (
                                <button
                                  key={opt.status}
                                  type="button"
                                  onClick={() =>
                                    setSalahDraft((prev) => ({
                                      ...prev,
                                      [meta.key]: opt.status,
                                    }))
                                  }
                                  className={`min-h-11 px-2.5 py-1.5 rounded-[var(--radius-row)] border text-[13px] font-bold cursor-pointer transition-colors ${
                                    isSelected
                                      ? 'bg-accent text-white border-accent'
                                      : 'bg-surface-page text-text-secondary border-line hover:text-text-primary'
                                  }`}
                                >
                                  {opt.label}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {pendingDeleteRow === 'salah' ? (
                    <div className="p-2.5 rounded-[var(--radius-row)] bg-surface-raised border border-line flex items-center justify-between gap-2 flex-wrap">
                      <span className="text-xs font-semibold text-danger">
                        تأكيد حذف سجل الصلوات ونقله للأرشيف؟
                      </span>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={handleDeleteSalah}
                          className="min-h-11 px-3 py-2 rounded-[var(--radius-row)] bg-danger text-white text-xs font-bold cursor-pointer"
                        >
                          تأكيد الحذف
                        </button>
                        <button
                          type="button"
                          onClick={() => setPendingDeleteRow(null)}
                          className="min-h-11 px-3 py-2 rounded-[var(--radius-row)] border border-line bg-surface-card text-text-secondary text-xs font-bold cursor-pointer"
                        >
                          تراجع
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between gap-2 pt-1 flex-wrap">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={handleSaveSalah}
                          className="min-h-11 px-4 py-2 rounded-[var(--radius-row)] bg-accent text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                        >
                          <Check className="w-3.5 h-3.5 shrink-0" />
                          <span>حفظ</span>
                        </button>
                        <button
                          type="button"
                          onClick={closeActiveRow}
                          className="min-h-11 px-3 py-2 rounded-[var(--radius-row)] border border-line bg-surface-page text-text-secondary text-xs font-bold flex items-center gap-1 cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5 shrink-0" />
                          <span>إلغاء</span>
                        </button>
                      </div>

                      {salahSummary.hasAnyLogged && (
                        <button
                          type="button"
                          onClick={() => setPendingDeleteRow('salah')}
                          className="min-h-11 px-3 py-2 rounded-[var(--radius-row)] border border-line bg-surface-page text-danger text-xs font-bold flex items-center gap-1 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5 shrink-0" />
                          <span>حذف</span>
                        </button>
                      )}
                    </div>
                  )}
                </>
              )}
            </div>
          )}
        </div>

        {/* 2. Sunnah & Nafilah */}
        <div
          ref={(el) => {
            rowRefs.current.sunnah_nafilah = el;
          }}
          className="px-3 py-1.5 scroll-mt-20"
        >
          {renderRowHeader(
            'sunnah_nafilah',
            <Sparkles className="w-4 h-4" />,
            'السنن والنوافل',
            sunnahSummary.summaryText,
            sunnahSummary.totalRakahs === 0,
            isFuture ? 'عرض فقط' : undefined
          )}

          {expandedRow === 'sunnah_nafilah' && (
            <div className="pt-2 pb-2.5 space-y-3 border-t border-line mt-1.5">
              {isFuture ? (
                <p className="text-xs text-text-secondary">{sunnahSummary.summaryText}</p>
              ) : (
                <>
                  <div className="space-y-2">
                    <div className="text-[13px] font-bold text-text-secondary">السنن الرواتب</div>
                    {SUNNAH_SLOTS.map((slot) => {
                      const val = sunnahDraft[slot.id] ?? 0;
                      return (
                        <div
                          key={slot.id}
                          className="flex items-center justify-between gap-2 min-w-0"
                        >
                          <span className="text-xs font-semibold text-text-primary truncate">
                            {slot.label}
                          </span>
                          <div className="flex items-center gap-1.5 shrink-0" dir="ltr">
                            <button
                              type="button"
                              onClick={() =>
                                setSunnahDraft((prev) => ({
                                  ...prev,
                                  [slot.id]: Math.max(0, (prev[slot.id] ?? 0) - 2),
                                }))
                              }
                              aria-label={`إنقاص ${slot.label}`}
                              className="min-h-11 min-w-11 rounded-[var(--radius-row)] border border-line bg-surface-page text-text-primary flex items-center justify-center cursor-pointer"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <span className="w-8 text-center text-xs font-bold text-text-primary tabular-nums">
                              {toArabicNumbers(val)}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                setSunnahDraft((prev) => ({
                                  ...prev,
                                  [slot.id]: Math.min(slot.max, (prev[slot.id] ?? 0) + 2),
                                }))
                              }
                              aria-label={`زيادة ${slot.label}`}
                              className="min-h-11 min-w-11 rounded-[var(--radius-row)] border border-line bg-surface-page text-text-primary flex items-center justify-center cursor-pointer"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <div className="space-y-2 pt-2 border-t border-line">
                    <div className="text-[13px] font-bold text-text-secondary">النوافل</div>
                    {NAFILAH_SLOTS.map((slot) => {
                      const val = nafilahDraft[slot.volType] ?? 0;
                      return (
                        <div
                          key={slot.volType}
                          className="flex items-center justify-between gap-2 min-w-0"
                        >
                          <span className="text-xs font-semibold text-text-primary truncate">
                            {slot.label}
                          </span>
                          <div className="flex items-center gap-1.5 shrink-0" dir="ltr">
                            <button
                              type="button"
                              onClick={() =>
                                setNafilahDraft((prev) => ({
                                  ...prev,
                                  [slot.volType]: stepNafilahRakahs(
                                    slot.volType,
                                    prev[slot.volType] ?? 0,
                                    -1,
                                    slot.max
                                  ),
                                }))
                              }
                              aria-label={`إنقاص ${slot.label}`}
                              className="min-h-11 min-w-11 rounded-[var(--radius-row)] border border-line bg-surface-page text-text-primary flex items-center justify-center cursor-pointer"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <span className="w-8 text-center text-xs font-bold text-text-primary tabular-nums">
                              {toArabicNumbers(val)}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                setNafilahDraft((prev) => ({
                                  ...prev,
                                  [slot.volType]: stepNafilahRakahs(
                                    slot.volType,
                                    prev[slot.volType] ?? 0,
                                    1,
                                    slot.max
                                  ),
                                }))
                              }
                              aria-label={`زيادة ${slot.label}`}
                              className="min-h-11 min-w-11 rounded-[var(--radius-row)] border border-line bg-surface-page text-text-primary flex items-center justify-center cursor-pointer"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {pendingDeleteRow === 'sunnah_nafilah' ? (
                    <div className="p-2.5 rounded-[var(--radius-row)] bg-surface-raised border border-line flex items-center justify-between gap-2 flex-wrap">
                      <span className="text-xs font-semibold text-danger">
                        تأكيد حذف السنن والنوافل ونقلها للأرشيف؟
                      </span>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={handleDeleteSunnahNafilah}
                          className="min-h-11 px-3 py-2 rounded-[var(--radius-row)] bg-danger text-white text-xs font-bold cursor-pointer"
                        >
                          تأكيد الحذف
                        </button>
                        <button
                          type="button"
                          onClick={() => setPendingDeleteRow(null)}
                          className="min-h-11 px-3 py-2 rounded-[var(--radius-row)] border border-line bg-surface-card text-text-secondary text-xs font-bold cursor-pointer"
                        >
                          تراجع
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between gap-2 pt-1 flex-wrap">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={handleSaveSunnahNafilah}
                          className="min-h-11 px-4 py-2 rounded-[var(--radius-row)] bg-accent text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                        >
                          <Check className="w-3.5 h-3.5 shrink-0" />
                          <span>حفظ</span>
                        </button>
                        <button
                          type="button"
                          onClick={closeActiveRow}
                          className="min-h-11 px-3 py-2 rounded-[var(--radius-row)] border border-line bg-surface-page text-text-secondary text-xs font-bold flex items-center gap-1 cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5 shrink-0" />
                          <span>إلغاء</span>
                        </button>
                      </div>

                      {sunnahSummary.totalRakahs > 0 && (
                        <button
                          type="button"
                          onClick={() => setPendingDeleteRow('sunnah_nafilah')}
                          className="min-h-11 px-3 py-2 rounded-[var(--radius-row)] border border-line bg-surface-page text-danger text-xs font-bold flex items-center gap-1 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5 shrink-0" />
                          <span>حذف</span>
                        </button>
                      )}
                    </div>
                  )}
                </>
              )}
            </div>
          )}
        </div>

        {/* 3. Fasting */}
        <div
          ref={(el) => {
            rowRefs.current.fasting = el;
          }}
          className="px-3 py-1.5 scroll-mt-20"
        >
          {renderRowHeader(
            'fasting',
            <Sun className="w-4 h-4" />,
            'الصيام',
            fastingSummary.summaryText,
            !fastingSummary.isFasted,
            isFuture ? 'عرض فقط' : undefined
          )}

          {expandedRow === 'fasting' && (
            <div className="pt-2 pb-2.5 space-y-3 border-t border-line mt-1.5">
              {isFuture ? (
                <p className="text-xs text-text-secondary">{fastingSummary.summaryText}</p>
              ) : (
                <>
                  {forbiddenFast && (
                    <p className="text-xs font-semibold text-danger">
                      يوم عيد أو تشريق — لا يجوز صيامه شرعاً.
                    </p>
                  )}

                  <div className="space-y-1.5">
                    <div className="text-xs font-bold text-text-primary">نوع الصيام</div>
                    <div className="flex flex-wrap gap-1.5">
                      {FAST_TYPE_OPTIONS.map((opt) => {
                        const selected = fastTypeDraft === opt.value;
                        return (
                          <button
                            key={opt.value}
                            type="button"
                            onClick={() => setFastTypeDraft(opt.value)}
                            className={`min-h-11 px-3 py-2 rounded-[var(--radius-row)] border text-xs font-bold cursor-pointer transition-colors ${
                              selected
                                ? 'bg-accent text-white border-accent'
                                : 'bg-surface-page text-text-secondary border-line hover:text-text-primary'
                            }`}
                          >
                            {opt.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label
                      htmlFor={`fast-reason-${dateKey}`}
                      className="text-xs font-bold text-text-secondary block"
                    >
                      ملاحظة (اختياري)
                    </label>
                    <input
                      id={`fast-reason-${dateKey}`}
                      type="text"
                      value={fastReasonDraft}
                      onChange={(e) => setFastReasonDraft(e.target.value)}
                      placeholder="مثال: صيام الإثنين أو قضاء رمضان"
                      className="w-full min-h-11 px-3 py-2 rounded-[var(--radius-row)] border border-line bg-surface-page text-xs text-text-primary"
                    />
                  </div>

                  {pendingDeleteRow === 'fasting' ? (
                    <div className="p-2.5 rounded-[var(--radius-row)] bg-surface-raised border border-line flex items-center justify-between gap-2 flex-wrap">
                      <span className="text-xs font-semibold text-danger">
                        تأكيد حذف الصيام ونقله للأرشيف؟
                      </span>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={handleDeleteFasting}
                          className="min-h-11 px-3 py-2 rounded-[var(--radius-row)] bg-danger text-white text-xs font-bold cursor-pointer"
                        >
                          تأكيد الحذف
                        </button>
                        <button
                          type="button"
                          onClick={() => setPendingDeleteRow(null)}
                          className="min-h-11 px-3 py-2 rounded-[var(--radius-row)] border border-line bg-surface-card text-text-secondary text-xs font-bold cursor-pointer"
                        >
                          تراجع
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between gap-2 pt-1 flex-wrap">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={handleSaveFasting}
                          disabled={forbiddenFast}
                          className="min-h-11 px-4 py-2 rounded-[var(--radius-row)] bg-accent text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-40"
                        >
                          <Check className="w-3.5 h-3.5 shrink-0" />
                          <span>حفظ</span>
                        </button>
                        <button
                          type="button"
                          onClick={closeActiveRow}
                          className="min-h-11 px-3 py-2 rounded-[var(--radius-row)] border border-line bg-surface-page text-text-secondary text-xs font-bold flex items-center gap-1 cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5 shrink-0" />
                          <span>إلغاء</span>
                        </button>
                      </div>

                      {fastingSummary.isFasted && (
                        <button
                          type="button"
                          onClick={() => setPendingDeleteRow('fasting')}
                          className="min-h-11 px-3 py-2 rounded-[var(--radius-row)] border border-line bg-surface-page text-danger text-xs font-bold flex items-center gap-1 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5 shrink-0" />
                          <span>حذف</span>
                        </button>
                      )}
                    </div>
                  )}
                </>
              )}
            </div>
          )}
        </div>

        {/* 4. Quran */}
        <div
          ref={(el) => {
            rowRefs.current.quran = el;
          }}
          className="px-3 py-1.5 scroll-mt-20"
        >
          {renderRowHeader(
            'quran',
            <BookOpen className="w-4 h-4" />,
            'القرآن الكريم',
            quranSummary.summaryText,
            !quranSummary.hasSessions,
            isFuture ? 'عرض فقط' : undefined
          )}

          {expandedRow === 'quran' && (
            <div className="pt-2 pb-2.5 space-y-3 border-t border-line mt-1.5">
              {dayQuranSessions.length > 0 && (
                <div className="space-y-2">
                  {dayQuranSessions.map((session) => {
                    const isEditing = editingQuranId === session.id;
                    const isDeleting = pendingDeleteRow === `quran:${session.id}`;
                    const typeLabel =
                      QURAN_SESSION_TYPE_LABELS[session.sessionType] ?? 'تلاوة';
                    const unitLabel = QURAN_UNIT_LABELS[session.unitType] ?? '';

                    return (
                      <div
                        key={session.id}
                        className="p-2.5 rounded-[var(--radius-row)] bg-surface-page border border-line space-y-2"
                      >
                        {!isEditing ? (
                          <div className="flex items-center justify-between gap-2 flex-wrap">
                            <div className="min-w-0">
                              <span className="text-xs font-bold text-text-primary tabular-nums">
                                {typeLabel} · {toArabicNumbers(session.unitValue)} {unitLabel}
                              </span>
                            </div>

                            {!isFuture && canMutate && !isDeleting && (
                              <div className="flex items-center gap-1.5 shrink-0">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setEditingQuranId(session.id);
                                    setEditQuranType(session.sessionType);
                                    setEditQuranUnit(session.unitType);
                                    setEditQuranValue(String(session.unitValue));
                                    setPendingDeleteRow(null);
                                  }}
                                  aria-label="تعديل جلسة القرآن"
                                  className="min-h-11 min-w-11 px-2.5 rounded-[var(--radius-row)] border border-line bg-surface-card text-text-secondary flex items-center justify-center cursor-pointer"
                                >
                                  <Pencil className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setPendingDeleteRow(`quran:${session.id}`)}
                                  aria-label="حذف جلسة القرآن"
                                  className="min-h-11 min-w-11 px-2.5 rounded-[var(--radius-row)] border border-line bg-surface-card text-danger flex items-center justify-center cursor-pointer"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            )}
                          </div>
                        ) : (
                          <div className="space-y-2">
                            <div className="grid grid-cols-3 gap-1.5">
                              {(['read', 'memorize', 'review'] as const).map((t) => (
                                <button
                                  key={t}
                                  type="button"
                                  onClick={() => setEditQuranType(t)}
                                  className={`min-h-11 px-2 py-1.5 rounded-[var(--radius-row)] border text-xs font-bold cursor-pointer ${
                                    editQuranType === t
                                      ? 'bg-accent text-white border-accent'
                                      : 'bg-surface-card text-text-secondary border-line'
                                  }`}
                                >
                                  {QURAN_SESSION_TYPE_LABELS[t]}
                                </button>
                              ))}
                            </div>

                            <div className="flex items-center gap-2">
                              <input
                                type="number"
                                min={session.isCorrection ? undefined : 1}
                                value={editQuranValue}
                                onChange={(e) => setEditQuranValue(e.target.value)}
                                aria-label="الكمية"
                                className="w-24 min-h-11 px-3 py-2 rounded-[var(--radius-row)] border border-line bg-surface-card text-xs font-bold text-text-primary tabular-nums"
                              />
                              <select
                                value={editQuranUnit}
                                onChange={(e) =>
                                  setEditQuranUnit(
                                    e.target.value as 'pages' | 'juz' | 'surah' | 'verses'
                                  )
                                }
                                aria-label="الوحدة"
                                className="flex-1 min-h-11 px-2.5 py-2 rounded-[var(--radius-row)] border border-line bg-surface-card text-xs font-bold text-text-primary"
                              >
                                <option value="pages">صفحة</option>
                                <option value="juz">جزء</option>
                                <option value="surah">سورة</option>
                                <option value="verses">آية</option>
                              </select>
                            </div>

                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => handleSaveEditedQuranSession(session.id)}
                                className="min-h-11 px-3 py-2 rounded-[var(--radius-row)] bg-accent text-white text-xs font-bold flex items-center gap-1 cursor-pointer"
                              >
                                <Check className="w-3.5 h-3.5 shrink-0" />
                                <span>حفظ</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => setEditingQuranId(null)}
                                className="min-h-11 px-3 py-2 rounded-[var(--radius-row)] border border-line bg-surface-card text-text-secondary text-xs font-bold cursor-pointer"
                              >
                                إلغاء
                              </button>
                            </div>
                          </div>
                        )}

                        {isDeleting && (
                          <div className="pt-2 border-t border-line flex items-center justify-between gap-2 flex-wrap">
                            <span className="text-xs font-semibold text-danger">
                              حذف الجلسة ونقلها للأرشيف؟
                            </span>
                            <div className="flex items-center gap-2 shrink-0">
                              <button
                                type="button"
                                onClick={() => handleDeleteQuranSession(session)}
                                className="min-h-11 px-3 py-2 rounded-[var(--radius-row)] bg-danger text-white text-xs font-bold cursor-pointer"
                              >
                                تأكيد الحذف
                              </button>
                              <button
                                type="button"
                                onClick={() => setPendingDeleteRow(null)}
                                className="min-h-11 px-3 py-2 rounded-[var(--radius-row)] border border-line bg-surface-card text-text-secondary text-xs font-bold cursor-pointer"
                              >
                                تراجع
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}

              {!isFuture && canMutate && (
                <div className="p-2.5 rounded-[var(--radius-row)] bg-surface-raised border border-line space-y-2.5">
                  <div className="text-xs font-bold text-text-primary">إضافة جلسة جديدة</div>
                  <div className="grid grid-cols-3 gap-1.5">
                    {(['read', 'memorize', 'review'] as const).map((t) => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => setNewQuranType(t)}
                        className={`min-h-11 px-2 py-1.5 rounded-[var(--radius-row)] border text-xs font-bold cursor-pointer ${
                          newQuranType === t
                            ? 'bg-accent text-white border-accent'
                            : 'bg-surface-card text-text-secondary border-line'
                        }`}
                      >
                        {QURAN_SESSION_TYPE_LABELS[t]}
                      </button>
                    ))}
                  </div>

                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      min={1}
                      value={newQuranValue}
                      onChange={(e) => setNewQuranValue(e.target.value)}
                      aria-label="عدد الوحدات الجديدة"
                      className="w-24 min-h-11 px-3 py-2 rounded-[var(--radius-row)] border border-line bg-surface-card text-xs font-bold text-text-primary tabular-nums"
                    />
                    <select
                      value={newQuranUnit}
                      onChange={(e) =>
                        setNewQuranUnit(
                          e.target.value as 'pages' | 'juz' | 'surah' | 'verses'
                        )
                      }
                      aria-label="وحدة الجلسة الجديدة"
                      className="flex-1 min-h-11 px-2.5 py-2 rounded-[var(--radius-row)] border border-line bg-surface-card text-xs font-bold text-text-primary"
                    >
                      <option value="pages">صفحة</option>
                      <option value="juz">جزء</option>
                      <option value="surah">سورة</option>
                      <option value="verses">آية</option>
                    </select>
                  </div>

                  {activeKhatma && newQuranType === 'read' && (
                    <label className="flex items-center gap-2 text-xs text-text-secondary cursor-pointer min-h-11">
                      <input
                        type="checkbox"
                        checked={linkActiveKhatma}
                        onChange={(e) => setLinkActiveKhatma(e.target.checked)}
                        className="w-4 h-4 accent-[var(--accent)]"
                      />
                      <span>ربط بالختمة الجارية ({activeKhatma.name})</span>
                    </label>
                  )}

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleAddNewQuranSession}
                      className="min-h-11 px-4 py-2 rounded-[var(--radius-row)] bg-accent text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                    >
                      <Check className="w-3.5 h-3.5 shrink-0" />
                      <span>حفظ</span>
                    </button>
                    <button
                      type="button"
                      onClick={closeActiveRow}
                      className="min-h-11 px-3 py-2 rounded-[var(--radius-row)] border border-line bg-surface-card text-text-secondary text-xs font-bold flex items-center gap-1 cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5 shrink-0" />
                      <span>إغلاق</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* 5. Adhkar (Editable per-station for past days; summary + link for today; read-only for future) */}
        <div
          ref={(el) => {
            rowRefs.current.adhkar = el;
          }}
          className="px-3 py-1.5 scroll-mt-20"
        >
          {renderRowHeader(
            'adhkar',
            <Heart className="w-4 h-4" />,
            'الأذكار اليومية',
            `${toArabicNumbers(dhikrStations.completedStationsCount)} من ${toArabicNumbers(7)} محطات`,
            isPast && Boolean(setDhikrLogs) ? dhikrStations.completedStationsCount === 0 : false,
            isFuture
              ? 'عرض فقط'
              : mode === 'today'
              ? 'متابعة'
              : setDhikrLogs
              ? undefined
              : 'عرض فقط'
          )}

          {expandedRow === 'adhkar' && (
            <div className="pt-2 pb-2.5 space-y-2 border-t border-line mt-1.5">
              {isPast && setDhikrLogs ? (
                <div className="space-y-1.5">
                  {dhikrStations.stations.map((st) => (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => handleToggleAdhkarStation(st.id, !st.isDone)}
                      aria-pressed={st.isDone}
                      className={`w-full min-h-11 px-3 py-2 rounded-[var(--radius-row)] border flex items-center justify-between gap-2 text-start cursor-pointer transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current ${
                        st.isDone
                          ? 'border-accent bg-surface-raised'
                          : 'border-line bg-surface-page hover:border-text-muted'
                      }`}
                    >
                      <span className="flex items-center gap-2 min-w-0 flex-1">
                        <span
                          className={`w-5 h-5 rounded-[var(--radius-row)] border flex items-center justify-center shrink-0 ${
                            st.isDone
                              ? 'bg-accent border-accent text-white'
                              : 'bg-surface-card border-line text-transparent'
                          }`}
                        >
                          <Check className="w-3.5 h-3.5" />
                        </span>
                        <span className="text-[13px] font-bold text-text-primary truncate">
                          {st.title}
                        </span>
                      </span>
                      <span
                        className={`text-[13px] font-bold shrink-0 ${
                          st.isDone ? 'text-accent-text' : 'text-text-muted'
                        }`}
                      >
                        {st.isDone ? 'مكتمل' : 'غير مكتمل'}
                      </span>
                    </button>
                  ))}
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-2 gap-1.5">
                    {dhikrStations.stations.map((st) => (
                      <div
                        key={st.id}
                        className="px-2.5 py-2 rounded-[var(--radius-row)] bg-surface-page border border-line flex items-center justify-between gap-1.5"
                      >
                        <span className="text-[13px] font-semibold text-text-primary truncate">
                          {st.shortName}
                        </span>
                        <span
                          className={`text-[13px] font-bold tabular-nums ${
                            st.isDone ? 'text-accent-text' : 'text-text-muted'
                          }`}
                        >
                          {toArabicNumbers(st.percent)}%
                        </span>
                      </div>
                    ))}
                  </div>

                  {mode === 'today' && onNavigateTab && (
                    <button
                      type="button"
                      onClick={() => onNavigateTab('adhkar')}
                      className="w-full min-h-11 px-3 py-2 rounded-[var(--radius-row)] bg-accent text-white text-[13px] font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <span>فتح صفحة الأذكار لليوم</span>
                      <ChevronLeft className="w-4 h-4 shrink-0" />
                    </button>
                  )}
                </>
              )}
            </div>
          )}
        </div>
      </div>

      <DayWorshipArchivePanel
        entries={archiveEntries}
        onRestore={handleRestoreFromArchive}
      />
    </div>
  );
}
