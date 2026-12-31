/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Bell, Plus, RotateCcw } from 'lucide-react';

interface AlarmEmptyStateProps {
  onOpenAddModal: () => void;
  onRestoreDefaults: () => void;
}

export const AlarmEmptyState: React.FC<AlarmEmptyStateProps> = ({
  onOpenAddModal,
  onRestoreDefaults,
}) => {
  return (
    <div className="text-center py-14 px-4 bg-surface-card rounded-[var(--radius-card)] border border-dashed border-line space-y-4">
      <div className="w-14 h-14 mx-auto rounded-full bg-accent/10 border border-accent/25 flex items-center justify-center text-accent-text">
        <Bell className="w-7 h-7" />
      </div>
      <div className="space-y-1">
        <h3 className="text-base font-black text-text-primary">
          لا توجد تنبيهات حالياً
        </h3>
        <p className="text-xs font-medium text-text-muted max-w-sm mx-auto">
          أضف تنبيهاً جديداً قبل أو بعد الصلوات، أو استعد التنبيهات المقترحة بنقرة زر واحدة
        </p>
      </div>
      <div className="flex items-center justify-center gap-3 pt-2 flex-wrap">
        <button
          type="button"
          onClick={onOpenAddModal}
          className="min-h-11 inline-flex items-center gap-1.5 px-4 py-2 bg-accent hover:bg-accent/90 text-white rounded-[var(--radius-row)] text-xs font-black transition-colors cursor-pointer whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          <span>إضافة تنبيه مخصص</span>
        </button>
        <button
          type="button"
          onClick={onRestoreDefaults}
          className="min-h-11 inline-flex items-center gap-1.5 px-4 py-2 bg-surface-raised border border-line hover:bg-surface-page text-text-primary rounded-[var(--radius-row)] text-xs font-black transition-colors cursor-pointer whitespace-nowrap"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>استعادة الافتراضية</span>
        </button>
      </div>
    </div>
  );
};

export default AlarmEmptyState;
