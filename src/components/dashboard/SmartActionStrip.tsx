/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import {
  Moon,
  ShieldCheck,
  Settings,
  VolumeX,
  RotateCcw,
  X,
} from 'lucide-react';
import { KhushuModeType } from '../../services/khushuModePlugin';
import { toArabicNumbers } from '../../utils/hijri';
import { IqamaWindowInfo } from '../../domain/khushu/khushuFlowUtils';

interface SmartActionStripProps {
  isKhushuActive: boolean;
  khushuMode: KhushuModeType;
  khushuDuration: number;
  formatKhushuRemainingTime: () => string;
  onOpenKhushuSheet: () => void;
  onQuickActivateKhushu: (duration?: number) => Promise<boolean>;
  onDeactivateKhushu: () => Promise<void>;
  isKhushuLoading: boolean;
  iqamaInfo?: IqamaWindowInfo | null;
  showBackupPill: boolean;
  onExportBackup: () => void;
  onDismissBackup: () => void;
  hideKhushu?: boolean;
}

export const SmartActionStrip: React.FC<SmartActionStripProps> = ({
  isKhushuActive,
  khushuMode: _khushuMode,
  khushuDuration,
  formatKhushuRemainingTime,
  onOpenKhushuSheet,
  onQuickActivateKhushu,
  onDeactivateKhushu,
  isKhushuLoading,
  iqamaInfo,
  showBackupPill,
  onExportBackup,
  onDismissBackup,
  hideKhushu = false,
}) => {
  const isInIqamaWindow = !isKhushuActive && !!iqamaInfo?.isInAdhanIqamaWindow;
  if (hideKhushu && !showBackupPill) return null;

  return (
    <div
      id="smart-dashboard-action-strip"
      className="w-full flex items-center gap-2 overflow-x-auto no-scrollbar py-0.5 px-0.5"
      dir="rtl"
    >
      {/* 1. KHUSHU PILL (Primary Smart Action) */}
      {!hideKhushu && (isKhushuActive ? (
        <div className="min-h-10 px-3 rounded-full bg-surface-card hover:bg-surface-raised text-accent border border-accent/40 text-xs font-semibold shrink-0 flex items-center gap-2 transition-colors">
          <span className="inline-flex rounded-full h-2 w-2 bg-accent shrink-0" aria-hidden="true" />
          <div className="flex items-center gap-1">
            <VolumeX className="w-3.5 h-3.5 text-accent shrink-0" aria-hidden="true" />
            <span>الخشوع نشط</span>
          </div>
          <span className="font-mono text-xs font-semibold text-accent bg-surface-raised px-1.5 py-0.5 rounded-md tabular-nums">
            {formatKhushuRemainingTime()}
          </span>
          <button
            type="button"
            onClick={onDeactivateKhushu}
            disabled={isKhushuLoading}
            className="ms-0.5 px-2 py-0.5 rounded-full bg-danger/15 hover:bg-danger/25 text-danger text-xs font-semibold cursor-pointer transition-colors flex items-center gap-0.5"
            title="إنهاء وضع الخشوع واستعادة الصوت"
          >
            <RotateCcw className="w-3 h-3 shrink-0" aria-hidden="true" />
            <span>استعادة</span>
          </button>
        </div>
      ) : isInIqamaWindow && iqamaInfo ? (
        <div className="min-h-10 px-3 rounded-full bg-surface-card hover:bg-surface-raised border border-gold/40 text-gold-text text-xs font-semibold shrink-0 flex items-center gap-1.5 transition-colors">
          <button
            type="button"
            onClick={() => onQuickActivateKhushu(iqamaInfo.suggestedDuration)}
            disabled={isKhushuLoading}
            className="flex items-center gap-1.5 cursor-pointer hover:text-text-primary transition-colors"
          >
            <span className="inline-flex rounded-full h-2 w-2 bg-gold shrink-0" aria-hidden="true" />
            <span>أذان {iqamaInfo.prayerName}</span>
            <span className="text-xs font-semibold bg-surface-raised text-gold-text px-1.5 py-0.5 rounded-full tabular-nums">
              كتم ({toArabicNumbers(iqamaInfo.suggestedDuration)}د)
            </span>
          </button>
          <button
            type="button"
            onClick={onOpenKhushuSheet}
            className="w-6 h-6 rounded-full flex items-center justify-center text-gold hover:text-text-primary hover:bg-surface-raised transition-colors cursor-pointer"
            title="خيارات الخشوع"
            aria-label="خيارات الخشوع"
          >
            <Settings className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          </button>
        </div>
      ) : (
        <div className="min-h-10 px-3 rounded-full border border-line bg-surface-card hover:bg-surface-raised text-text-primary text-xs font-semibold shrink-0 transition-colors flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => onQuickActivateKhushu()}
            disabled={isKhushuLoading}
            className="flex items-center gap-1.5 cursor-pointer hover:text-accent transition-colors"
            title="كتم مشتتات الهاتف أثناء الصلاة"
          >
            <Moon className="w-3.5 h-3.5 text-gold shrink-0" aria-hidden="true" />
            <span>كتم الخشوع</span>
            <span className="text-xs text-text-secondary font-mono bg-surface-raised px-1.5 py-0.5 rounded-md tabular-nums">
              {toArabicNumbers(khushuDuration)}د
            </span>
          </button>
          <button
            type="button"
            onClick={onOpenKhushuSheet}
            className="w-6 h-6 rounded-full flex items-center justify-center text-text-secondary hover:text-text-primary hover:bg-surface-raised transition-colors cursor-pointer"
            title="إعدادات وضع الخشوع"
            aria-label="إعدادات وضع الخشوع"
          >
            <Settings className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          </button>
        </div>
      ))}

      {/* 2. CONDITIONAL BACKUP REMINDER PILL */}
      {showBackupPill && (
        <div className="min-h-10 px-3 rounded-full bg-surface-card hover:bg-surface-raised border border-accent/30 text-accent-text text-xs font-semibold shrink-0 flex items-center gap-1.5 transition-colors">
          <button
            type="button"
            onClick={onExportBackup}
            className="flex items-center gap-1.5 hover:text-text-primary transition-colors cursor-pointer"
            title="حفظ نسخة احتياطية من سجل عباداتك"
          >
            <ShieldCheck className="w-3.5 h-3.5 text-accent shrink-0" aria-hidden="true" />
            <span>نسخة احتياطية</span>
          </button>
          <button
            type="button"
            onClick={onDismissBackup}
            className="w-5 h-5 rounded-full flex items-center justify-center text-text-secondary hover:text-text-primary hover:bg-surface-raised transition-colors cursor-pointer"
            title="إغلاق التنبيه"
            aria-label="إغلاق تنبيه النسخ الاحتياطي"
          >
            <X className="w-3 h-3 shrink-0" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
};
