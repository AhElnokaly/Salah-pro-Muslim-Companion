/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Activity, X, ShieldAlert, ChevronLeft } from 'lucide-react';
import { AthanDiagnosticsSection } from './settings/adhan/AthanDiagnosticsSection';
import { APP_VERSION } from '../version';

interface AthanDiagnosticsModalProps {
  isOpen: boolean;
  onClose: () => void;
  setToastMessage?: (msg: string | null) => void;
  onOpenFullDiagnostics?: () => void;
}

export const AthanDiagnosticsModal: React.FC<AthanDiagnosticsModalProps> = ({
  isOpen,
  onClose,
  setToastMessage,
  onOpenFullDiagnostics,
}) => {
  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/75 backdrop-blur-sm">
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="نافذة فحص وتشخيص الأذان والتنبيهات"
          initial={{ opacity: 0, scale: 0.95, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 16 }}
          transition={{ type: 'spring', damping: 25, stiffness: 280 }}
          className="bg-surface-card border border-line w-full max-w-2xl rounded-[var(--radius-card)] shadow-2xl overflow-hidden flex flex-col max-h-[92vh]"
          dir="rtl"
        >
          {/* Modal Header */}
          <div className="p-4 sm:p-5 border-b border-line flex items-center justify-between bg-surface-raised shrink-0">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-[var(--radius-row)] bg-info/15 text-info flex items-center justify-center shrink-0">
                <Activity className="w-5 h-5" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <h3 className="text-sm sm:text-base font-black text-text-primary flex items-center gap-2 flex-wrap">
                  <span>فحص وتشخيص الأذان والتنبيهات</span>
                  <span className="text-[11px] px-2 py-0.5 rounded-md bg-surface-card border border-line text-info font-bold font-mono">
                    v{APP_VERSION.version} ({APP_VERSION.commitHash})
                  </span>
                </h3>
                <p className="text-xs text-text-muted font-medium truncate">
                  مراقبة استيقاظ المنبهات، سجل الأحداث، وحالة قيود البطارية
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="w-9 h-9 rounded-[var(--radius-row)] bg-surface-card border border-line text-text-secondary hover:text-text-primary flex items-center justify-center transition-colors cursor-pointer shrink-0"
              aria-label="إغلاق نافذة التشخيص"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          {/* Modal Content */}
          <div className="p-4 sm:p-5 overflow-y-auto space-y-4 flex-1">
            <AthanDiagnosticsSection setToastMessage={setToastMessage} />
          </div>

          {/* Modal Footer */}
          <div className="p-3 sm:p-4 border-t border-line bg-surface-raised flex items-center justify-between gap-2 shrink-0 flex-wrap">
            <span className="text-[11px] text-text-muted font-medium flex items-center gap-1.5">
              <ShieldAlert className="w-3.5 h-3.5 text-info shrink-0" aria-hidden="true" />
              <span>بيانات تشخيص حية مقروءة مباشرة من نظام الجهاز</span>
            </span>
            <div className="flex items-center gap-2 ms-auto">
              {onOpenFullDiagnostics && (
                <button
                  type="button"
                  onClick={onOpenFullDiagnostics}
                  className="min-h-10 px-3.5 py-2 rounded-[var(--radius-row)] bg-info/15 hover:bg-info/25 text-info border border-info/30 text-xs font-black transition-colors cursor-pointer flex items-center gap-1 whitespace-nowrap"
                >
                  <span>فتح صفحة التشخيص الشاملة</span>
                  <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              )}
              <button
                type="button"
                onClick={onClose}
                className="min-h-10 px-4 py-2 rounded-[var(--radius-row)] bg-surface-card border border-line hover:bg-surface-page text-text-primary text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
              >
                إغلاق
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default AthanDiagnosticsModal;
