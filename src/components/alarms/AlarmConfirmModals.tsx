/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { createPortal } from 'react-dom';
import { Trash2, RotateCcw } from 'lucide-react';
import { AlarmConfig } from '../../types';

interface AlarmDeleteConfirmModalProps {
  alarmToDelete: AlarmConfig | null;
  onClose: () => void;
  onConfirm: () => void;
}

export const AlarmDeleteConfirmModal: React.FC<AlarmDeleteConfirmModalProps> = ({
  alarmToDelete,
  onClose,
  onConfirm,
}) => {
  if (!alarmToDelete) return null;

  const modalContent = (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full max-w-sm bg-surface-card rounded-[var(--radius-card)] p-5 sm:p-6 border border-line shadow-2xl space-y-4 text-center"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-12 h-12 rounded-[var(--radius-row)] bg-danger/10 border border-danger/25 text-danger mx-auto flex items-center justify-center">
          <Trash2 className="w-6 h-6" />
        </div>

        <div className="space-y-1">
          <h3 className="text-base font-black text-text-primary">
            حذف المنبه
          </h3>
          <p className="text-xs font-medium text-text-secondary">
            هل أنت متأكد من رغبتك في حذف تنبيه <span className="text-danger font-black">"{alarmToDelete.title}"</span>؟
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="min-h-11 py-2.5 px-4 rounded-[var(--radius-row)] text-xs font-black text-text-secondary bg-surface-raised border border-line hover:text-text-primary transition-colors cursor-pointer"
          >
            إلغاء
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="min-h-11 py-2.5 px-4 rounded-[var(--radius-row)] text-xs font-black text-white bg-danger hover:bg-danger/90 transition-colors cursor-pointer"
          >
            نعم، احذف
          </button>
        </div>
      </div>
    </div>
  );

  if (typeof document !== 'undefined') {
    return createPortal(modalContent, document.body);
  }

  return modalContent;
};

interface AlarmRestoreConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

export const AlarmRestoreConfirmModal: React.FC<AlarmRestoreConfirmModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
}) => {
  if (!isOpen) return null;

  const modalContent = (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full max-w-sm bg-surface-card rounded-[var(--radius-card)] p-5 sm:p-6 border border-line shadow-2xl space-y-4 text-center"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-12 h-12 rounded-[var(--radius-row)] bg-gold/10 border border-gold/25 text-gold-text mx-auto flex items-center justify-center">
          <RotateCcw className="w-6 h-6" />
        </div>

        <div className="space-y-1">
          <h3 className="text-base font-black text-text-primary">
            استعادة التنبيهات الافتراضية
          </h3>
          <p className="text-xs font-medium text-text-secondary">
            هل تريد استعادة قائمة التنبيهات الافتراضية (صلاة الضحى، أذكار الصباح، أذكار المساء، قيام الليل)؟
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="min-h-11 py-2.5 px-4 rounded-[var(--radius-row)] text-xs font-black text-text-secondary bg-surface-raised border border-line hover:text-text-primary transition-colors cursor-pointer"
          >
            إلغاء
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="min-h-11 py-2.5 px-4 rounded-[var(--radius-row)] text-xs font-black text-white bg-accent hover:bg-accent/90 transition-colors cursor-pointer"
          >
            استعادة الآن
          </button>
        </div>
      </div>
    </div>
  );

  if (typeof document !== 'undefined') {
    return createPortal(modalContent, document.body);
  }

  return modalContent;
};
