/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { TrendingUp, CheckCircle2, BookOpen, Sparkles, Moon } from 'lucide-react';
import { PrayerLog, QuranSession, FastingLog } from '../../types';
import { toArabicNumbers } from '../../utils/hijri';

interface WorshipProgressHubProps {
  statsPeriod: 'weekly' | 'monthly';
  setStatsPeriod: (period: 'weekly' | 'monthly') => void;
  prayerLogs: Record<string, Record<string, PrayerLog>>;
  fastingLogs: Record<string, FastingLog>;
  dhikrLogs: Record<string, Record<string, number>>;
  quranSessions: QuranSession[];
}

export default function WorshipProgressHub({
  statsPeriod,
  setStatsPeriod,
  prayerLogs,
  fastingLogs,
  dhikrLogs,
  quranSessions,
}: WorshipProgressHubProps) {
  const periodDays = statsPeriod === 'weekly' ? 7 : 30;
  const now = new Date();
  now.setHours(0, 0, 0, 0);

  // Generate dates in the range
  const dates: string[] = [];
  for (let i = 0; i < periodDays; i++) {
    const d = new Date();
    d.setDate(now.getDate() - i);
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    dates.push(`${yyyy}-${mm}-${dd}`);
  }

  // 1. Prayer stats
  const totalPrayersPossible = periodDays * 5;
  let prayersDone = 0;
  dates.forEach(dateStr => {
    const dayLog = prayerLogs[dateStr] || {};
    const prayers: ('Fajr' | 'Dhuhr' | 'Asr' | 'Maghrib' | 'Isha')[] = [
      'Fajr',
      'Dhuhr',
      'Asr',
      'Maghrib',
      'Isha',
    ];
    prayers.forEach(p => {
      const log = dayLog[p];
      if (log && (log.status === 'A' || log.status === 'B')) {
        prayersDone++;
      }
    });
  });
  const prayerPercent =
    totalPrayersPossible > 0 ? Math.round((prayersDone / totalPrayersPossible) * 100) : 0;

  // 2. Quran pages read
  let quranPages = 0;
  const startDate = new Date();
  startDate.setDate(now.getDate() - periodDays);
  quranSessions.forEach(session => {
    const sessionDate = new Date(session.date);
    if (sessionDate >= startDate) {
      if (session.unitType === 'pages') {
        quranPages += session.unitValue || 0;
      } else if (session.unitType === 'juz') {
        quranPages += (session.unitValue || 0) * 20;
      } else if (session.unitType === 'surah') {
        quranPages += 5;
      }
    }
  });

  // 3. Dhikr counts
  let totalDhikr = 0;
  dates.forEach(dateStr => {
    const dayLog = dhikrLogs[dateStr] || {};
    Object.values(dayLog).forEach(count => {
      totalDhikr += count;
    });
  });

  // 4. Fasting days
  let fastingDays = 0;
  dates.forEach(dateStr => {
    const dayLog = fastingLogs[dateStr];
    if (dayLog && dayLog.fasted) {
      fastingDays++;
    }
  });

  const hasNoActivity =
    prayersDone === 0 && quranPages === 0 && totalDhikr === 0 && fastingDays === 0;

  return (
    <div className="bg-surface-card rounded-[var(--radius-card)] p-4 border border-line space-y-4 transition-colors duration-300 shadow-sm">
      {/* Header */}
      <div className="flex justify-between items-center gap-2 border-b border-line pb-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-[var(--radius-row)] bg-accent/15 text-accent-text flex items-center justify-center shrink-0">
            <TrendingUp className="w-4 h-4" />
          </div>
          <div className="text-right min-w-0">
            <h3 className="text-sm font-black text-text-primary leading-none truncate">
              مؤشر التقدم والعبادات
            </h3>
            <p className="text-[11px] text-text-muted font-bold mt-1 truncate">
              حصاد طاعاتك ودرجة التزامك بالأوراد
            </p>
          </div>
        </div>

        {/* Segmented Period Switcher */}
        <div className="bg-surface-raised border border-line p-0.5 rounded-[var(--radius-row)] flex shrink-0">
          <button
            type="button"
            onClick={() => setStatsPeriod('weekly')}
            className={`min-h-9 py-1 px-3 rounded-[var(--radius-row)] text-[11px] font-black transition-all cursor-pointer ${
              statsPeriod === 'weekly'
                ? 'bg-accent text-white shadow-xs'
                : 'text-text-muted hover:text-text-primary'
            }`}
          >
            أسبوعي
          </button>
          <button
            type="button"
            onClick={() => setStatsPeriod('monthly')}
            className={`min-h-9 py-1 px-3 rounded-[var(--radius-row)] text-[11px] font-black transition-all cursor-pointer ${
              statsPeriod === 'monthly'
                ? 'bg-accent text-white shadow-xs'
                : 'text-text-muted hover:text-text-primary'
            }`}
          >
            شهري
          </button>
        </div>
      </div>

      {/* Stats Cards Grid */}
      <div className="grid grid-cols-2 gap-3">
        {/* Prayers */}
        <div className="p-3.5 bg-accent/10 border border-accent/25 rounded-[var(--radius-row)] flex flex-col justify-between space-y-3">
          <div className="flex justify-between items-center gap-2">
            <span className="text-[11px] font-black text-accent-text">الصلوات المفروضة</span>
            <CheckCircle2 className="w-4 h-4 text-accent-text shrink-0" />
          </div>
          <div>
            <div className="text-lg font-black text-text-primary font-mono">
              {toArabicNumbers(prayersDone)} / {toArabicNumbers(totalPrayersPossible)}
            </div>
            <div className="text-[11px] font-bold text-accent-text mt-1">
              معدل الالتزام: {toArabicNumbers(prayerPercent)}%
            </div>
          </div>
        </div>

        {/* Quran */}
        <div className="p-3.5 bg-gold/10 border border-gold/25 rounded-[var(--radius-row)] flex flex-col justify-between space-y-3">
          <div className="flex justify-between items-center gap-2">
            <span className="text-[11px] font-black text-gold-text">قراءة القرآن الكريم</span>
            <BookOpen className="w-4 h-4 text-gold-text shrink-0" />
          </div>
          <div>
            <div className="text-lg font-black text-text-primary font-mono">
              {toArabicNumbers(quranPages)} <span className="text-xs font-bold font-sans">صفحة</span>
            </div>
            <div className="text-[11px] font-bold text-gold-text mt-1">
              خلال آخر {statsPeriod === 'weekly' ? '٧ أيام' : '٣٠ يوماً'}
            </div>
          </div>
        </div>

        {/* Adhkar */}
        <div className="p-3.5 bg-info/10 border border-info/25 rounded-[var(--radius-row)] flex flex-col justify-between space-y-3">
          <div className="flex justify-between items-center gap-2">
            <span className="text-[11px] font-black text-info">الأذكار والتسابيح</span>
            <Sparkles className="w-4 h-4 text-info shrink-0" />
          </div>
          <div>
            <div className="text-lg font-black text-text-primary font-mono">
              {toArabicNumbers(totalDhikr)} <span className="text-xs font-bold font-sans">ذكر</span>
            </div>
            <div className="text-[11px] font-bold text-info mt-1">
              إجمالي تكرارات الذكر
            </div>
          </div>
        </div>

        {/* Fasting */}
        <div className="p-3.5 bg-surface-raised border border-line rounded-[var(--radius-row)] flex flex-col justify-between space-y-3">
          <div className="flex justify-between items-center gap-2">
            <span className="text-[11px] font-black text-text-primary">صيام التطوع والفرض</span>
            <Moon className="w-4 h-4 text-accent-text shrink-0" />
          </div>
          <div>
            <div className="text-lg font-black text-text-primary font-mono">
              {toArabicNumbers(fastingDays)}{' '}
              <span className="text-xs font-bold font-sans">
                {fastingDays === 1 ? 'يوم' : fastingDays === 2 ? 'يومان' : 'أيام'}
              </span>
            </div>
            <div className="text-[11px] font-bold text-text-muted mt-1">
              تقبل الله طاعاتكم
            </div>
          </div>
        </div>
      </div>

      {/* Encouraging non-judgmental prompt */}
      <div className="p-3.5 rounded-[var(--radius-row)] bg-surface-raised border border-line text-[11px] leading-relaxed font-medium text-text-secondary flex items-start gap-2.5">
        <Sparkles className="w-4 h-4 text-gold-text shrink-0 mt-0.5" />
        {hasNoActivity ? (
          <span>
            <b className="text-text-primary">بداية جديدة مباركة:</b> ابدأ بتسجيل صلواتك وقراءتك للقرآن اليوم لتشاهد حصاد التزامك ينمو هنا يوماً بعد يوم بهدوء وتوفيق.
          </span>
        ) : (
          <span>
            <b className="text-text-primary">ما شاء الله:</b> طاعات مستمرة مباركة. الاستمرار على العمل وإن قلّ هو أحب الأعمال إلى الله، وخطواتك المتزنة تصنع فارقاً عظيماً في يومك.
          </span>
        )}
      </div>
    </div>
  );
}
