/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Check, Copy, HeartHandshake, RotateCcw, Sparkles, Trophy } from 'lucide-react';
import { toArabicNumbers } from '../../utils/hijri';

export const DHUL_HIJJAH_DEEDS = [
  { key: 'fasting', label: 'الصيام (ما تيسّر من التسع)', desc: 'من أعظم الأعمال الصالحة في هذه الأيام' },
  { key: 'takbeer', label: 'التكبير والتهليل والتحميد', desc: 'أكثروا فيها من التكبير المطلق' },
  { key: 'quran', label: 'تلاوة القرآن وورد الذكر', desc: 'المضاعفة والبركة في عشر ذي الحجة' },
  { key: 'charity', label: 'صدقة وإطعام أو معروف', desc: 'أحب العمل الصالح إلى الله في هذه الأيام' },
  { key: 'prayers', label: 'المحافظة على الفرائض والسنن', desc: 'بأوقاتها وفي جماعة ما أمكن' },
  { key: 'silah', label: 'صلة الرحم وبر الوالدين', desc: 'تثبيت أواصر المودة والرحمة' },
];

const TAKBEER_TEXT =
  'اللهُ أَكْبَرُ، اللهُ أَكْبَرُ، اللهُ أَكْبَرُ، لاَ إِلَهَ إِلاَّ اللهُ، واللهُ أَكْبَرُ، اللهُ أَكْبَرُ، وَلِلَّهِ الْحَمْدُ.';

interface DhulHijjahOccasionContentProps {
  hijriDay: number;
  checklist: Record<string, boolean>;
  onToggleCheck: (key: string) => void;
  takbeerCount: number;
  onIncrementTakbeer: () => void;
  onResetTakbeer: () => void;
}

export function DhulHijjahOccasionContent({
  hijriDay,
  checklist,
  onToggleCheck,
  takbeerCount,
  onIncrementTakbeer,
  onResetTakbeer,
}: DhulHijjahOccasionContentProps) {
  const [activeTab, setActiveTab] = useState<'deeds' | 'takbeer'>('deeds');
  const [copied, setCopied] = useState(false);

  const doneCount = DHUL_HIJJAH_DEEDS.filter((d) => Boolean(checklist[d.key])).length;
  const pct = Math.round((doneCount / DHUL_HIJJAH_DEEDS.length) * 100);
  const daysToArafah = Math.max(0, 9 - hijriDay);

  const handleCopy = () => {
    navigator.clipboard.writeText(TAKBEER_TEXT);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-4" dir="rtl">
      <div
        role="tablist"
        aria-label="أقسام عشر ذي الحجة"
        className="grid grid-cols-2 gap-1.5 p-1 rounded-[var(--radius-row)] bg-surface-raised border border-line"
      >
        <button
          role="tab"
          type="button"
          aria-selected={activeTab === 'deeds'}
          onClick={() => setActiveTab('deeds')}
          className={`min-h-10 px-3 py-1.5 rounded-lg text-xs font-extrabold flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
            activeTab === 'deeds'
              ? 'bg-surface-card text-accent-text shadow-xs border border-line'
              : 'text-text-secondary hover:text-text-primary border border-transparent'
          }`}
        >
          <Trophy className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>أعمال العشر</span>
          <span className="text-[11px] font-bold tabular-nums opacity-80">
            {toArabicNumbers(doneCount)}/{toArabicNumbers(DHUL_HIJJAH_DEEDS.length)}
          </span>
        </button>

        <button
          role="tab"
          type="button"
          aria-selected={activeTab === 'takbeer'}
          onClick={() => setActiveTab('takbeer')}
          className={`min-h-10 px-3 py-1.5 rounded-lg text-xs font-extrabold flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
            activeTab === 'takbeer'
              ? 'bg-surface-card text-accent-text shadow-xs border border-line'
              : 'text-text-secondary hover:text-text-primary border border-transparent'
          }`}
        >
          <HeartHandshake className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>التكبير المطلق</span>
          {takbeerCount > 0 && (
            <span className="text-[11px] font-bold tabular-nums opacity-80">
              {toArabicNumbers(takbeerCount)}
            </span>
          )}
        </button>
      </div>

      {activeTab === 'deeds' ? (
        <div className="space-y-3">
          {daysToArafah > 0 && (
            <div className="px-3.5 py-2.5 rounded-[var(--radius-row)] bg-gold/10 border border-gold/30 flex items-center justify-between text-xs font-bold">
              <span className="text-text-primary">الوقت المتبقي ليوم عرفة</span>
              <span className="text-gold-text tabular-nums">
                {daysToArafah === 1 ? 'غداً بإذن الله' : `${toArabicNumbers(daysToArafah)} أيام`}
              </span>
            </div>
          )}

          <div className="flex items-center justify-between text-xs font-bold">
            <span className="text-text-primary">
              أعمال اليوم ({toArabicNumbers(doneCount)} / {toArabicNumbers(DHUL_HIJJAH_DEEDS.length)})
            </span>
            <span className="text-accent-text tabular-nums">٪{toArabicNumbers(pct)}</span>
          </div>

          <div className="w-full h-2 bg-surface-raised border border-line/60 rounded-full overflow-hidden">
            <div
              className="h-full bg-accent rounded-full transition-all duration-500"
              style={{ width: `${pct}%` }}
            />
          </div>

          <div className="grid grid-cols-1 gap-2">
            {DHUL_HIJJAH_DEEDS.map((item) => {
              const checked = Boolean(checklist[item.key]);
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => onToggleCheck(item.key)}
                  className={`min-h-11 p-3 rounded-[var(--radius-row)] border flex items-center gap-3 text-right transition-colors cursor-pointer ${
                    checked
                      ? 'bg-accent/10 border-accent/35'
                      : 'bg-surface-raised/60 border-line hover:bg-surface-raised'
                  }`}
                >
                  <div
                    className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 ${
                      checked
                        ? 'bg-accent border-accent text-white'
                        : 'bg-surface-card border-line text-transparent'
                    }`}
                  >
                    {checked && <Check className="w-3.5 h-3.5" />}
                  </div>
                  <div className="min-w-0 flex-1">
                    <span
                      className={`text-xs font-bold block ${
                        checked ? 'text-accent-text' : 'text-text-primary'
                      }`}
                    >
                      {item.label}
                    </span>
                    <span className="text-[11px] text-text-muted block mt-0.5">{item.desc}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="space-y-3.5">
          <div className="p-4 rounded-[var(--radius-row)] bg-accent/10 border border-accent/25 space-y-2 text-right">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-accent-text">صيغة التكبير</span>
              <button
                type="button"
                onClick={handleCopy}
                className="min-h-8 px-2.5 rounded-lg bg-surface-card border border-line text-text-secondary text-[11px] font-bold flex items-center gap-1 cursor-pointer"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-accent-text" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'تم النسخ' : 'نسخ'}</span>
              </button>
            </div>
            <p className="text-sm font-bold text-text-primary leading-loose select-text">
              {TAKBEER_TEXT}
            </p>
          </div>

          <div className="p-5 rounded-[var(--radius-card)] border border-line bg-surface-raised/70 text-center space-y-3">
            <span className="text-xs font-bold text-text-secondary block">عداد التكبير اليوم</span>
            <div className="text-4xl font-black text-accent-text tabular-nums">
              {toArabicNumbers(takbeerCount)}
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={onIncrementTakbeer}
                className="flex-1 min-h-11 py-2.5 px-4 bg-accent text-white font-extrabold text-sm rounded-[var(--radius-row)] active:scale-[0.98] transition-transform cursor-pointer flex items-center justify-center gap-2"
              >
                <Sparkles className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>الله أكبر (+١)</span>
              </button>
              {takbeerCount > 0 && (
                <button
                  type="button"
                  onClick={onResetTakbeer}
                  aria-label="تصفير عداد التكبير"
                  className="min-h-11 px-3.5 rounded-[var(--radius-row)] border border-line bg-surface-card text-danger hover:bg-danger/10 cursor-pointer flex items-center justify-center shrink-0"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
