/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { X, BookOpen, RotateCcw, Sparkles } from 'lucide-react';
import { MemorizationRoutine } from '../../types';
import { safeUUID } from '../../utils/uuid';
import { SURAHS_LIST } from '../../data/quranData';

export interface AddRoutineModalProps {
  todayStr: string;
  onClose: () => void;
  onSave: (routine: MemorizationRoutine) => void;
  onOpenCardMaker?: () => void;
}

export const AddRoutineModal: React.FC<AddRoutineModalProps> = ({
  todayStr,
  onClose,
  onSave,
  onOpenCardMaker,
}) => {
  const [type, setType] = useState<'memorize' | 'review'>('memorize');
  const [unitType, setUnitType] = useState<'verses' | 'pages' | 'juz'>('pages');
  const [unitValue, setUnitValue] = useState<number>(1);
  const [selectedSurah, setSelectedSurah] = useState<string>(SURAHS_LIST[0]?.name || 'الفاتحة');
  const [reminderTime, setReminderTime] = useState<string>('06:30');
  const [notificationEnabled] = useState<boolean>(true);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newRoutine: MemorizationRoutine = {
      id: safeUUID(),
      type,
      unitType,
      unitValue: Math.max(1, unitValue),
      surahOrJuz: selectedSurah,
      reminderDays: [0, 1, 2, 3, 4, 5, 6],
      reminderTime,
      notificationEnabled,
      createdAt: todayStr,
    };
    onSave(newRoutine);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 overflow-y-auto"
      dir="rtl"
    >
      <div className="bg-surface-card border border-line rounded-[var(--radius-card)] w-full max-w-md p-5 shadow-xl my-auto space-y-4">
        <div className="flex items-center justify-between border-b border-line pb-3">
          <div className="flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-accent-text" />
            <h3 className="text-base font-black text-text-primary">
              إضافة ورد حفظ أو مراجعة
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق"
            className="p-1.5 rounded-[var(--radius-row)] hover:bg-surface-raised text-text-muted hover:text-text-primary transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 text-right">
          {/* Routine Type (Memorize / Review) */}
          <div className="space-y-1">
            <label className="text-xs font-bold text-text-secondary block">
              نوع الورد:
            </label>
            <div className="grid grid-cols-2 gap-2 p-1 bg-surface-raised border border-line rounded-[var(--radius-row)]">
              <button
                type="button"
                onClick={() => setType('memorize')}
                className={`py-2 rounded-[var(--radius-row)] text-xs font-black transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                  type === 'memorize'
                    ? 'bg-surface-card text-accent-text shadow-xs border border-accent/25'
                    : 'text-text-muted hover:text-text-secondary'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>حفظ جديد</span>
              </button>
              <button
                type="button"
                onClick={() => setType('review')}
                className={`py-2 rounded-[var(--radius-row)] text-xs font-black transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                  type === 'review'
                    ? 'bg-surface-card text-info shadow-xs border border-info/25'
                    : 'text-text-muted hover:text-text-secondary'
                }`}
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>تثبيت ومراجعة</span>
              </button>
            </div>
          </div>

          {/* Target Surah */}
          <div className="space-y-1">
            <label className="text-xs font-bold text-text-secondary block">
              السورة الكريمة:
            </label>
            <select
              value={selectedSurah}
              onChange={(e) => setSelectedSurah(e.target.value)}
              className="w-full bg-surface-raised border border-line rounded-[var(--radius-row)] p-2.5 text-xs font-bold text-text-primary focus:outline-none focus:border-accent"
            >
              {SURAHS_LIST.map((s) => (
                <option key={s.number} value={s.name}>
                  سورة {s.name} ({s.versesCount || s.numberOfAyahs} آية)
                </option>
              ))}
            </select>
          </div>

          {/* Unit Type & Quantity */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-bold text-text-secondary block">
                الوحدة:
              </label>
              <select
                value={unitType}
                onChange={(e) => setUnitType(e.target.value as 'verses' | 'pages' | 'juz')}
                className="w-full bg-surface-raised border border-line rounded-[var(--radius-row)] p-2.5 text-xs font-bold text-text-primary focus:outline-none focus:border-accent"
              >
                <option value="pages">صفحات</option>
                <option value="verses">آيات</option>
                <option value="juz">أجزاء</option>
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-text-secondary block">
                الكمية اليومية:
              </label>
              <input
                type="number"
                min="1"
                max="50"
                value={unitValue}
                onChange={(e) => setUnitValue(parseInt(e.target.value, 10) || 1)}
                className="w-full bg-surface-raised border border-line rounded-[var(--radius-row)] p-2.5 text-xs font-bold text-text-primary text-center focus:outline-none focus:border-accent"
              />
            </div>
          </div>

          {/* Reminder Time */}
          <div className="space-y-1">
            <label className="text-xs font-bold text-text-secondary block">
              موعد التذكير اليومي:
            </label>
            <input
              type="time"
              value={reminderTime}
              onChange={(e) => setReminderTime(e.target.value)}
              className="w-full bg-surface-raised border border-line rounded-[var(--radius-row)] p-2.5 text-xs font-bold text-text-primary text-center focus:outline-none focus:border-accent"
            />
          </div>

          <div className="flex items-center justify-between pt-2">
            {onOpenCardMaker && (
              <button
                type="button"
                onClick={onOpenCardMaker}
                className="text-xs font-bold text-accent-text hover:underline flex items-center gap-1 cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>تصميم بطاقة آية</span>
              </button>
            )}

            <div className="flex items-center gap-2 ms-auto">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-[var(--radius-row)] text-xs font-bold text-text-secondary bg-surface-raised hover:bg-surface-page border border-line transition-colors cursor-pointer"
              >
                إلغاء
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-[var(--radius-row)] text-xs font-black bg-accent hover:bg-accent/90 text-white shadow-xs transition-colors cursor-pointer"
              >
                حفظ الورد
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddRoutineModal;
