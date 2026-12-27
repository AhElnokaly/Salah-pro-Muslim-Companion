/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { BellOff, Settings, Landmark, Moon, AlertTriangle } from 'lucide-react';
import { KhushuModeType } from '../../services/khushuModePlugin';
import { toArabicNumbers } from '../../utils/hijri';
import { IqamaWindowInfo } from '../../domain/khushu/khushuFlowUtils';
import {
  PENDING_MANUAL_RESTORE_BUTTON_LABEL,
  shouldShowPendingManualRestore,
} from '../../hooks/useKhushuMode';

interface KhushuModeDashboardCardProps {
  isActive: boolean;
  mode: KhushuModeType;
  durationMinutes: number;
  formatRemainingTime: () => string;
  onOpenSheet: () => void;
  onQuickActivate: (duration?: number) => Promise<boolean>;
  onDeactivate: () => Promise<void>;
  isLoading: boolean;
  appStyle?: string;
  iqamaInfo?: IqamaWindowInfo | null;
  autoWithIqama?: boolean;
  pendingManualRestore?: boolean;
}

export const KhushuModeDashboardCard: React.FC<KhushuModeDashboardCardProps> = ({
  isActive,
  mode,
  durationMinutes,
  formatRemainingTime,
  onOpenSheet,
  onQuickActivate,
  onDeactivate,
  isLoading,
  iqamaInfo,
  autoWithIqama,
  pendingManualRestore = false,
}) => {
  const showPendingManualRestore = shouldShowPendingManualRestore(isActive, pendingManualRestore);
  const isInIqamaWindow = !isActive && !showPendingManualRestore && !!iqamaInfo?.isInAdhanIqamaWindow;

  return (
    <div
      id="khushu-mode-card"
      dir="rtl"
      className={`w-full rounded-[var(--radius-card)] p-3.5 sm:p-4 backdrop-blur-md border shadow-md transition-all duration-300 ${
        showPendingManualRestore
          ? 'bg-danger/10 border-danger/35'
          : isInIqamaWindow
          ? 'bg-accent/10 border-accent/40'
          : 'bg-surface-card border-line'
      }`}
    >
      {isActive ? (
        /* Active Khushu State */
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="relative shrink-0">
              <div className="w-10 h-10 rounded-[var(--radius-row)] bg-accent/15 text-accent-text border border-accent/30 flex items-center justify-center">
                <BellOff className="w-5 h-5" aria-hidden="true" />
              </div>
              <span className="absolute -top-1 -end-1 inline-flex rounded-full h-2.5 w-2.5 bg-accent border border-surface-card" />
            </div>

            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs font-bold text-text-primary">وضع الخشوع نشط</span>
                <span className="text-[10px] bg-accent/15 text-accent-text border border-accent/30 px-2 py-0.5 rounded-md font-bold">
                  {mode === 'dnd' ? 'عدم إزعاج' : 'صامت'}
                </span>
              </div>
              <div className="flex items-center gap-1.5 mt-0.5">
                <span className="text-xs text-text-muted">الوقت المتبقي:</span>
                <span className="text-sm font-black tracking-wider text-accent-text tabular-nums">
                  {formatRemainingTime()}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onDeactivate}
              disabled={isLoading}
              className="min-h-10 px-3 py-1.5 rounded-[var(--radius-row)] bg-danger/15 hover:bg-danger/25 text-danger border border-danger/35 text-xs font-bold transition-all active:scale-95 cursor-pointer whitespace-nowrap"
            >
              {isLoading ? '...' : 'استعادة'}
            </button>
            <button
              type="button"
              onClick={onOpenSheet}
              className="min-h-10 min-w-10 rounded-[var(--radius-row)] bg-surface-raised border border-line text-text-secondary hover:text-text-primary transition-colors flex items-center justify-center cursor-pointer"
              title="تعديل الإعدادات"
              aria-label="تعديل إعدادات وضع الخشوع"
            >
              <Settings className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      ) : showPendingManualRestore ? (
        /* Pending Manual Restore Recovery State */
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-[var(--radius-row)] bg-danger/15 text-danger border border-danger/30 flex items-center justify-center shrink-0">
              <AlertTriangle className="w-5 h-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <div className="text-xs font-bold text-text-primary">
                لم تكتمل استعادة صوت الموبايل
              </div>
              <p className="text-[11px] text-text-secondary truncate mt-0.5">
                فشلت محاولة الاستعادة السابقة. اضغط للاستعادة الآن.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              id="btn-card-restore-pending-khushu"
              onClick={onDeactivate}
              disabled={isLoading}
              className="min-h-10 px-3 py-1.5 rounded-[var(--radius-row)] bg-danger/15 hover:bg-danger/25 text-danger border border-danger/35 text-xs font-bold transition-all active:scale-95 cursor-pointer whitespace-nowrap"
            >
              {isLoading ? '...' : PENDING_MANUAL_RESTORE_BUTTON_LABEL}
            </button>
            <button
              type="button"
              onClick={onOpenSheet}
              className="min-h-10 min-w-10 rounded-[var(--radius-row)] bg-surface-raised border border-line text-text-secondary hover:text-text-primary transition-colors flex items-center justify-center cursor-pointer"
              title="خيارات"
              aria-label="خيارات وضع الخشوع"
            >
              <Settings className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      ) : isInIqamaWindow && iqamaInfo ? (
        /* Adhan -> Iqama Reminder State (Active window) */
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="relative shrink-0">
              <div className="w-10 h-10 rounded-[var(--radius-row)] bg-gold/15 text-gold-text border border-gold/30 flex items-center justify-center">
                <Landmark className="w-5 h-5" aria-hidden="true" />
              </div>
              <span className="absolute -top-1 -end-1 inline-flex rounded-full h-2.5 w-2.5 bg-gold border border-surface-card" />
            </div>

            <div className="min-w-0">
              <div className="text-xs font-bold text-text-primary flex items-center gap-2 flex-wrap">
                <span>أُذّن لصلاة {iqamaInfo.prayerName}</span>
                <span className="text-[10px] bg-gold/15 text-gold-text border border-gold/30 px-1.5 py-0.5 rounded-md font-bold tabular-nums">
                  الإقامة بعد {toArabicNumbers(iqamaInfo.minutesToIqama)} د
                </span>
              </div>
              <p className="text-[11px] text-text-secondary truncate mt-0.5">
                {autoWithIqama
                  ? 'سيتفعل وضع الخشوع تلقائياً مع الإقامة'
                  : 'استعد للصلاة واكتم الهاتف الآن لحضور القلب'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => onQuickActivate(iqamaInfo.suggestedDuration)}
              disabled={isLoading}
              className="min-h-10 px-3.5 py-1.5 rounded-[var(--radius-row)] bg-accent hover:opacity-90 text-white text-xs font-bold transition-all active:scale-95 cursor-pointer flex items-center gap-1 whitespace-nowrap"
            >
              <span>{isLoading ? '...' : 'تفعيل الخشوع'}</span>
              <span className="text-[10px] opacity-85 tabular-nums">({toArabicNumbers(iqamaInfo.suggestedDuration)}د)</span>
            </button>
            <button
              type="button"
              onClick={onOpenSheet}
              className="min-h-10 min-w-10 rounded-[var(--radius-row)] bg-surface-raised border border-line text-text-secondary hover:text-text-primary transition-colors flex items-center justify-center cursor-pointer"
              title="خيارات"
              aria-label="خيارات وضع الخشوع"
            >
              <Settings className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      ) : (
        /* Inactive State - Quick Access */
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-[var(--radius-row)] bg-surface-raised text-text-muted border border-line flex items-center justify-center shrink-0">
              <Moon className="w-5 h-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <div className="text-xs font-bold text-text-primary">
                وضع الخشوع للصلاة
              </div>
              <p className="text-[11px] text-text-secondary truncate mt-0.5">
                كتم مشتتات الهاتف لضمان السكينة واستعادتها تلقائياً
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => onQuickActivate()}
              disabled={isLoading}
              className="min-h-10 px-3 py-1.5 rounded-[var(--radius-row)] bg-accent hover:opacity-90 text-white text-xs font-bold transition-all active:scale-95 cursor-pointer flex items-center gap-1 whitespace-nowrap"
            >
              <span>{isLoading ? '...' : 'كتم'}</span>
              <span className="text-[10px] opacity-85 tabular-nums">({toArabicNumbers(durationMinutes)}د)</span>
            </button>
            <button
              type="button"
              onClick={onOpenSheet}
              className="min-h-10 px-2.5 py-1.5 rounded-[var(--radius-row)] bg-surface-raised hover:bg-surface-page text-text-secondary hover:text-text-primary border border-line text-xs font-medium transition-all cursor-pointer whitespace-nowrap"
            >
              خيارات
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default KhushuModeDashboardCard;
