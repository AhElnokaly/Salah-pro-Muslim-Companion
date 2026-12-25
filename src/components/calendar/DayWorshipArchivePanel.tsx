/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Archive, ChevronDown, ChevronUp, RotateCcw } from 'lucide-react';
import type { WorshipArchiveEntry } from '../../domain/worshipLogging';
import { formatDateKey, getDateFromPrayerDay } from '../../utils/prayerDayBoundary';
import { formatGregorianFullDateArabic, toArabicNumbers } from '../../utils/hijri';

interface DayWorshipArchivePanelProps {
  entries: WorshipArchiveEntry[];
  onRestore: (entry: WorshipArchiveEntry, forceOverwrite: boolean) => {
    needsConfirm?: boolean;
    errorMessage?: string;
  };
  nowMs?: number;
}

export default function DayWorshipArchivePanel({
  entries,
  onRestore,
  nowMs = Date.now(),
}: DayWorshipArchivePanelProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [confirmEntryId, setConfirmEntryId] = useState<string | null>(null);
  const [feedbackError, setFeedbackError] = useState<string | null>(null);

  if (!entries || entries.length === 0) {
    return null;
  }

  const handleRestoreClick = (entry: WorshipArchiveEntry, forceOverwrite = false) => {
    setFeedbackError(null);
    const result = onRestore(entry, forceOverwrite);
    if (result.needsConfirm) {
      setConfirmEntryId(entry.id);
      return;
    }
    if (result.errorMessage) {
      setFeedbackError(result.errorMessage);
      return;
    }
    setConfirmEntryId(null);
  };

  return (
    <div className="border-t border-line pt-3 space-y-2.5">
      <button
        type="button"
        onClick={() => {
          setIsOpen((prev) => !prev);
          setConfirmEntryId(null);
          setFeedbackError(null);
        }}
        aria-expanded={isOpen}
        className="w-full min-h-11 px-3 py-2 rounded-[var(--radius-row)] bg-surface-raised border border-line flex items-center justify-between gap-2 text-start cursor-pointer transition-colors hover:border-text-muted focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current"
      >
        <div className="flex items-center gap-2 min-w-0">
          <Archive className="w-4 h-4 text-text-secondary shrink-0" />
          <span className="text-xs font-bold text-text-primary truncate">
            أرشيف المحذوفات (٧ أيام)
          </span>
          <span className="text-xs font-medium text-text-muted tabular-nums shrink-0">
            · {toArabicNumbers(entries.length)}
          </span>
        </div>
        {isOpen ? (
          <ChevronUp className="w-4 h-4 text-text-secondary shrink-0" />
        ) : (
          <ChevronDown className="w-4 h-4 text-text-secondary shrink-0" />
        )}
      </button>

      {isOpen && (
        <div className="space-y-2">
          {feedbackError && (
            <p className="text-xs font-semibold text-danger px-1">
              {feedbackError}
            </p>
          )}

          {entries.map((entry) => {
            const remainingDays = Math.max(
              1,
              Math.ceil((entry.expiresAtMs - nowMs) / (24 * 60 * 60 * 1000))
            );
            const dateLabel =
              entry.dateKey === formatDateKey(new Date(nowMs))
                ? 'اليوم'
                : formatGregorianFullDateArabic(getDateFromPrayerDay(entry.dateKey));
            const isConfirming = confirmEntryId === entry.id;

            return (
              <div
                key={entry.id}
                className="p-3 rounded-[var(--radius-row)] bg-surface-page border border-line space-y-2"
              >
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div className="min-w-0 flex-1 space-y-0.5">
                    <div className="text-xs font-bold text-text-primary truncate">
                      {entry.label}
                    </div>
                    <div className="text-[13px] text-text-secondary flex items-center gap-1.5 flex-wrap">
                      <span>{dateLabel}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">
                        ينتهي خلال {toArabicNumbers(remainingDays)} {remainingDays === 1 ? 'يوم' : 'أيام'}
                      </span>
                    </div>
                  </div>

                  {!isConfirming && (
                    <button
                      type="button"
                      onClick={() => handleRestoreClick(entry, false)}
                      className="min-h-11 px-3 py-2 rounded-[var(--radius-row)] border border-line bg-surface-card text-accent-text text-xs font-bold flex items-center gap-1.5 shrink-0 cursor-pointer hover:bg-surface-raised transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current"
                    >
                      <RotateCcw className="w-3.5 h-3.5 shrink-0" />
                      <span>استرجاع</span>
                    </button>
                  )}
                </div>

                {isConfirming && (
                  <div className="pt-2 border-t border-line flex items-center justify-between gap-2 flex-wrap">
                    <span className="text-xs font-semibold text-gold-text">
                      يوجد سجل مسجل في هذا اليوم؛ استبداله؟
                    </span>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleRestoreClick(entry, true)}
                        className="min-h-11 px-3 py-2 rounded-[var(--radius-row)] bg-accent text-white text-xs font-bold cursor-pointer"
                      >
                        تأكيد الاسترجاع
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmEntryId(null)}
                        className="min-h-11 px-3 py-2 rounded-[var(--radius-row)] border border-line bg-surface-card text-text-secondary text-xs font-bold cursor-pointer"
                      >
                        إلغاء
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
