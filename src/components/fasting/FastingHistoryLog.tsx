/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { History, Info, Trash2 } from 'lucide-react';
import { FastingLog } from '../../types';
import { toArabicNumbers } from '../../utils/hijri';

interface FastingHistoryLogProps {
  fastingLogsList: FastingLog[];
  onDeleteLog: (dateStr: string) => void;
}

export default function FastingHistoryLog({
  fastingLogsList,
  onDeleteLog
}: FastingHistoryLogProps) {
  return (
    <div className="bg-surface-card rounded-[var(--radius-card)] p-4 border border-line space-y-3.5 transition-colors duration-300 shadow-xs">
      <h3 className="text-base font-black text-text-primary flex items-center gap-2">
        <History className="w-5 h-5 text-accent-text shrink-0" />
        <span>سجل صيامك التاريخي</span>
      </h3>

      {fastingLogsList.length === 0 ? (
        <div className="text-center py-8 text-text-muted">
          <Info className="w-8 h-8 mx-auto mb-2 opacity-50" />
          <p className="text-xs font-bold">لا توجد أيام صيام مسجلة حتى الآن.</p>
          <p className="text-[11px] mt-1">ابدأ بتسجيل صيام اليوم لتراه هنا!</p>
        </div>
      ) : (
        <div className="space-y-2 max-h-[260px] overflow-y-auto pe-1">
          {[...fastingLogsList].sort((a, b) => b.date.localeCompare(a.date)).map((log) => (
            <div 
              key={log.date}
              className="flex justify-between items-center p-3 bg-surface-raised border border-line rounded-[var(--radius-row)] gap-2"
            >
              <div className="space-y-0.5 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-xs font-extrabold text-text-primary">
                    {log.fastType === 'Sunnah' && 'صيام نافلة (سنة)'}
                    {log.fastType === 'Qada' && 'قضاء رمضان'}
                    {log.fastType === 'Ramadan' && 'صيام رمضان الفريضة'}
                    {log.fastType === 'Kaffarah' && 'صيام كفارة'}
                    {log.fastType === 'Nazar' && 'صيام نذر'}
                  </span>
                  <span className="text-[11px] font-bold text-text-muted font-mono">
                    ({toArabicNumbers(log.date)})
                  </span>
                </div>
                <p className="text-[11px] text-text-muted font-semibold">
                  الموافق للهجري: {toArabicNumbers(log.hijriDate || '')}
                </p>
                {log.reason && (
                  <p className="text-[11px] text-gold-text font-medium">
                    ملاحظة: {log.reason}
                  </p>
                )}
              </div>

              <button
                type="button"
                onClick={() => onDeleteLog(log.date)}
                aria-label={`حذف سجل صيام يوم ${toArabicNumbers(log.date)}`}
                className="min-w-[36px] min-h-[36px] p-2 hover:bg-danger/15 rounded-lg text-danger cursor-pointer transition-colors flex items-center justify-center shrink-0"
                title="حذف هذا السجل"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
