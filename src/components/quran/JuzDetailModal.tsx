/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { BookOpen, X, Check, Plus, Sparkles, Scale, RotateCw } from 'lucide-react';
import { JuzProgress } from '../../types';
import { toArabicNumbers } from '../../utils/hijri';
import { JUZ_NAMES } from '../../data/quranData';

export interface JuzDetailModalProps {
  selectedJuzDetail: JuzProgress;
  onClose: () => void;
  onToggleStatus: () => void;
  onLogReview: (rating: 'excellent' | 'medium' | 'needs_repeat') => void;
}

export const JuzDetailModal: React.FC<JuzDetailModalProps> = ({
  selectedJuzDetail,
  onClose,
  onToggleStatus,
  onLogReview,
}) => {
  const isMemorized = selectedJuzDetail.status === 'memorized';
  const juzName = JUZ_NAMES[selectedJuzDetail.juzNumber - 1] || '';

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="juz-detail-title"
        className="bg-surface-card border border-line rounded-[var(--radius-card)] w-full max-w-sm p-5 space-y-4 shadow-xl"
      >
        <div className="flex items-center justify-between pb-2 border-b border-line">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-[var(--radius-row)] bg-accent/15 text-accent-text flex items-center justify-center shrink-0">
              <BookOpen className="w-4 h-4" />
            </div>
            <h3 id="juz-detail-title" className="font-bold text-base text-text-primary">
              تفاصيل الجزء {toArabicNumbers(selectedJuzDetail.juzNumber)}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق تفاصيل الجزء"
            className="p-1 rounded-full text-text-muted hover:text-text-primary cursor-pointer transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="text-xs text-text-secondary font-medium">
          مطلع الجزء: <span className="font-bold text-text-primary">{juzName}</span>
        </div>

        <div className="space-y-3 bg-surface-raised p-3.5 rounded-[var(--radius-row)] border border-line text-xs">
          <div className="flex items-center justify-between gap-2">
            <span className="text-text-secondary">حالة الحفظ:</span>
            <button
              type="button"
              onClick={onToggleStatus}
              aria-label={isMemorized ? 'تعليم الجزء كغير محفوظ' : 'تعليم الجزء كمحفوظ'}
              className={`px-3 py-1.5 rounded-[var(--radius-row)] font-bold cursor-pointer transition-all inline-flex items-center gap-1.5 ${
                isMemorized
                  ? 'bg-accent text-white'
                  : 'bg-surface-card border border-line text-text-secondary hover:text-text-primary'
              }`}
            >
              {isMemorized ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>محفوظ</span>
                </>
              ) : (
                <>
                  <Plus className="w-3.5 h-3.5" />
                  <span>تعليم كمحفوظ</span>
                </>
              )}
            </button>
          </div>

          {isMemorized && (
            <>
              <div className="flex items-center justify-between pt-2 border-t border-line">
                <span className="text-text-secondary">آخر مراجعة:</span>
                <span className="font-bold text-text-primary">
                  {selectedJuzDetail.lastReviewedDate || selectedJuzDetail.memorizedDate || 'لم تسجل'}
                </span>
              </div>

              <div className="pt-2">
                <div className="font-semibold mb-2 text-text-primary">
                  سجل مراجعة الجزء الآن وقَيّم الحفظ:
                </div>
                <div className="grid grid-cols-3 gap-1.5">
                  <button
                    type="button"
                    onClick={() => onLogReview('excellent')}
                    aria-label="تقييم الحفظ ممتاز"
                    className="py-2 px-1 bg-accent/15 hover:bg-accent/25 text-accent-text border border-accent/25 font-bold rounded-[var(--radius-row)] text-[11px] cursor-pointer inline-flex items-center justify-center gap-1 transition-colors"
                  >
                    <Sparkles className="w-3 h-3 shrink-0" />
                    <span>ممتاز</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onLogReview('medium')}
                    aria-label="تقييم الحفظ متوسط"
                    className="py-2 px-1 bg-gold/15 hover:bg-gold/25 text-gold-text border border-gold/30 font-bold rounded-[var(--radius-row)] text-[11px] cursor-pointer inline-flex items-center justify-center gap-1 transition-colors"
                  >
                    <Scale className="w-3 h-3 shrink-0" />
                    <span>متوسط</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onLogReview('needs_repeat')}
                    aria-label="تقييم الحفظ يحتاج تكرار قريب"
                    className="py-2 px-1 bg-danger/10 hover:bg-danger/20 text-danger border border-danger/25 font-bold rounded-[var(--radius-row)] text-[11px] cursor-pointer inline-flex items-center justify-center gap-1 transition-colors"
                  >
                    <RotateCw className="w-3 h-3 shrink-0" />
                    <span>تكرار قريب</span>
                  </button>
                </div>
              </div>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="إغلاق"
          className="w-full py-2.5 bg-surface-raised hover:bg-surface-page text-text-secondary border border-line font-bold rounded-[var(--radius-row)] text-xs cursor-pointer transition-colors"
        >
          إغلاق
        </button>
      </div>
    </div>
  );
};

export default JuzDetailModal;
