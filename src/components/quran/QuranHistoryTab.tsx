/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Calendar, BookOpen, BookmarkCheck, RotateCw, Share2, Trash2 } from 'lucide-react';
import ExpandableCard from './ExpandableCard';
import VerseCardMaker from './VerseCardMaker';
import { QuranSession } from '../../types';
import { getHijriDate, toArabicNumbers } from '../../utils/hijri';

interface QuranHistoryTabProps {
  quranSessions: QuranSession[];
  setQuranSessions: React.Dispatch<React.SetStateAction<QuranSession[]>>;
}

export default function QuranHistoryTab({
  quranSessions,
  setQuranSessions,
}: QuranHistoryTabProps) {
  const [filterType, setFilterType] = useState<'all' | 'read' | 'memorize' | 'review'>('all');
  const [showVerseCardMaker, setShowVerseCardMaker] = useState(false);

  const filteredSessions = quranSessions.filter(s => {
    if (filterType === 'all') return true;
    return s.sessionType === filterType;
  });

  const groupedByDate: Record<string, QuranSession[]> = {};
  filteredSessions.forEach(s => {
    if (!groupedByDate[s.date]) groupedByDate[s.date] = [];
    groupedByDate[s.date].push(s);
  });

  const sortedDates = Object.keys(groupedByDate).sort((a, b) => b.localeCompare(a));

  const handleDeleteSession = (id: string) => {
    setQuranSessions(prev => prev.filter(s => s.id !== id));
  };

  return (
    <div className="space-y-4" dir="rtl">
      {/* FILTER BAR */}
      <div className="grid grid-cols-4 gap-1.5 bg-surface-raised p-1 rounded-[var(--radius-row)] border border-line">
        <button
          type="button"
          onClick={() => setFilterType('all')}
          className={`py-2 px-2 rounded-[var(--radius-row)] text-xs font-bold transition-all cursor-pointer flex items-center justify-center ${
            filterType === 'all'
              ? 'bg-accent text-white shadow-xs'
              : 'text-text-secondary hover:text-text-primary'
          }`}
        >
          الكل
        </button>

        <button
          type="button"
          onClick={() => setFilterType('read')}
          className={`py-2 px-2 rounded-[var(--radius-row)] text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1 ${
            filterType === 'read'
              ? 'bg-accent text-white shadow-xs'
              : 'text-text-secondary hover:text-text-primary'
          }`}
        >
          <BookOpen className="w-3.5 h-3.5 shrink-0" />
          <span>قراءة</span>
        </button>

        <button
          type="button"
          onClick={() => setFilterType('memorize')}
          className={`py-2 px-2 rounded-[var(--radius-row)] text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1 ${
            filterType === 'memorize'
              ? 'bg-accent text-white shadow-xs'
              : 'text-text-secondary hover:text-text-primary'
          }`}
        >
          <BookmarkCheck className="w-3.5 h-3.5 shrink-0" />
          <span>حفظ</span>
        </button>

        <button
          type="button"
          onClick={() => setFilterType('review')}
          className={`py-2 px-2 rounded-[var(--radius-row)] text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1 ${
            filterType === 'review'
              ? 'bg-accent text-white shadow-xs'
              : 'text-text-secondary hover:text-text-primary'
          }`}
        >
          <RotateCw className="w-3.5 h-3.5 shrink-0" />
          <span>مراجعة</span>
        </button>
      </div>

      {/* DAILY LOG CARDS */}
      {sortedDates.length === 0 ? (
        <div className="p-8 text-center bg-surface-card border border-line rounded-[var(--radius-card)] text-text-muted text-xs">
          لا توجد جلسات مسجلة في السجل لهذا التصنيف بعد.
        </div>
      ) : (
        sortedDates.map((dateStr, idx) => {
          const sessions = groupedByDate[dateStr];
          const dateObj = new Date(dateStr);
          const hijri = getHijriDate(dateObj);

          const readCount = sessions
            .filter(s => s.sessionType === 'read')
            .reduce((a, b) => a + Math.max(0, b.unitValue), 0);
          const memoCount = sessions
            .filter(s => s.sessionType === 'memorize')
            .reduce((a, b) => a + Math.max(0, b.unitValue), 0);
          const reviewCount = sessions
            .filter(s => s.sessionType === 'review')
            .reduce((a, b) => a + Math.max(0, b.unitValue), 0);

          const summaryParts: string[] = [];
          if (readCount > 0) summaryParts.push(`قراءة: ${toArabicNumbers(readCount)} صفحة`);
          if (memoCount > 0) summaryParts.push(`حفظ: ${toArabicNumbers(memoCount)} وحدة`);
          if (reviewCount > 0) summaryParts.push(`مراجعة: ${toArabicNumbers(reviewCount)} وحدة`);

          return (
            <ExpandableCard
              key={dateStr}
              defaultExpanded={idx === 0}
              title={hijri.fullString}
              subtitle={summaryParts.join(' · ') || 'نشاط قرآني'}
              icon={<Calendar className="w-4 h-4 text-accent-text" />}
            >
              <div className="space-y-2 pt-1 divide-y divide-line">
                {sessions.map(s => (
                  <div
                    key={s.id}
                    className="pt-2 flex items-center justify-between gap-2 text-xs text-text-primary"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      {s.sessionType === 'read' ? (
                        <BookOpen className="w-3.5 h-3.5 text-accent-text shrink-0" />
                      ) : s.sessionType === 'memorize' ? (
                        <BookmarkCheck className="w-3.5 h-3.5 text-info shrink-0" />
                      ) : (
                        <RotateCw className="w-3.5 h-3.5 text-gold-text shrink-0" />
                      )}
                      <span className="font-bold shrink-0">
                        {s.sessionType === 'read'
                          ? 'قراءة'
                          : s.sessionType === 'memorize'
                          ? 'حفظ جديد'
                          : 'مراجعة'}
                        :
                      </span>
                      <span className="text-text-secondary truncate">
                        {toArabicNumbers(s.unitValue)}{' '}
                        {s.unitType === 'pages' ? 'صفحة' : s.unitType === 'verses' ? 'آية' : 'جزء'}
                        {s.surahOrJuzName ? ` (${s.surahOrJuzName})` : ''}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {(s.sessionType === 'memorize' || s.sessionType === 'review') && (
                        <button
                          type="button"
                          onClick={() => setShowVerseCardMaker(true)}
                          className="text-accent-text hover:underline font-bold flex items-center gap-1 cursor-pointer"
                        >
                          <Share2 className="w-3.5 h-3.5" />
                          <span>بطاقة</span>
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => handleDeleteSession(s.id)}
                        aria-label={`حذف جلسة ${
                          s.sessionType === 'read'
                            ? 'القراءة'
                            : s.sessionType === 'memorize'
                            ? 'الحفظ'
                            : 'المراجعة'
                        }${s.surahOrJuzName ? ` لـ ${s.surahOrJuzName}` : ''}`}
                        className="text-text-muted hover:text-danger p-1 cursor-pointer transition-colors"
                        title="حذف الجلسة"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </ExpandableCard>
          );
        })
      )}

      {/* VERSE CARD MAKER MODAL */}
      {showVerseCardMaker && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 overflow-y-auto">
          <div className="bg-surface-card border border-line rounded-[var(--radius-card)] w-full max-w-lg p-5 shadow-xl my-auto">
            <VerseCardMaker onClose={() => setShowVerseCardMaker(false)} isModal={true} />
          </div>
        </div>
      )}
    </div>
  );
}
