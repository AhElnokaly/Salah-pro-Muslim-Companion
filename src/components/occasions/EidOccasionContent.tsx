/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  Check,
  Copy,
  HandHeart,
  HeartHandshake,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  Trophy,
} from 'lucide-react';
import { toArabicNumbers } from '../../utils/hijri';

export const EID_FITR_SUNNAHS = [
  { key: 'ghusl', label: 'الاغتسال والتطيب ولبس أحسن الثياب', desc: 'استعداداً لصلاة العيد وإظهاراً للفرحة' },
  { key: 'eat_dates', label: 'الأكل قبل الخروج لصلاة العيد', desc: 'سُنة أن يفطر على تمرات وتراً' },
  { key: 'zakat_fitr', label: 'التحقق من إخراج زكاة الفطر', desc: 'تُؤدى قبل صلاة العيد طهرةً للصائم' },
  { key: 'prayer', label: 'شهود صلاة العيد والاستماع للخطبة', desc: 'مع مخالفة الطريق في الذهاب والإياب' },
  { key: 'silah', label: 'صلة الرحم وتهنئة الأهل والأحباب', desc: 'تقبّل الله منا ومنكم صالح الأعمال' },
];

export const EID_ADHA_SUNNAHS = [
  { key: 'ghusl', label: 'الاغتسال والتطيب ولبس أحسن الثياب', desc: 'تعظيماً لشعائر الله في يوم النحر' },
  { key: 'delay_meal', label: 'تأخير الأكل إلى ما بعد الصلاة', desc: 'يُستحب لمن يضحي أن يأكل من أضحيته' },
  { key: 'prayer', label: 'شهود صلاة العيد والتكبير', desc: 'مع مخالفة الطريق في الذهاب والإياب' },
  { key: 'udhiyah', label: 'الأضحية وتوزيعها على المستحقين', desc: 'إطعاماً للفقراء وإدخالاً للسرور' },
  { key: 'silah', label: 'صلة الرحم وتهنئة الأهل والأحباب', desc: 'كل عام وأنتم إلى الله أقرب' },
];

export const TASHREEQ_SUNNAHS = [
  { key: 'takbeer', label: 'التكبير أدبار الصلوات المكتوبة', desc: 'التكبير المقيد حتى عصر ثالث أيام التشريق' },
  { key: 'dhikr', label: 'الإكثار من الذكر والدعاء', desc: '«أيام التشريق أيام أكل وشرب وذكر لله»' },
  { key: 'gratitude', label: 'شكر النعمة وإدخال السرور', desc: 'تُعد أيام عيد وضيافة للمسلمين' },
  { key: 'silah', label: 'صلة الرحم والمحافظة على الجماعة', desc: 'استمرار روح الطاعة بعد العيد' },
];

const TAKBEER_TEXT =
  'اللهُ أَكْبَرُ، اللهُ أَكْبَرُ، اللهُ أَكْبَرُ، لاَ إِلَهَ إِلاَّ اللهُ، واللهُ أَكْبَرُ، اللهُ أَكْبَرُ، وَلِلَّهِ الْحَمْدُ.';

const TASHREEQ_DUA = 'رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ.';

interface EidOccasionContentProps {
  mode: 'eid_fitr' | 'eid_adha' | 'tashreeq';
  checklist: Record<string, boolean>;
  onToggleCheck: (key: string) => void;
  takbeerCount: number;
  onIncrementTakbeer: () => void;
  onResetTakbeer: () => void;
  hijriDay: number;
}

export function EidOccasionContent({
  mode,
  checklist,
  onToggleCheck,
  takbeerCount,
  onIncrementTakbeer,
  onResetTakbeer,
  hijriDay,
}: EidOccasionContentProps) {
  const [activeTab, setActiveTab] = useState<'sunnah' | 'takbeer'>('sunnah');
  const [copied, setCopied] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  const items =
    mode === 'eid_fitr'
      ? EID_FITR_SUNNAHS
      : mode === 'eid_adha'
        ? EID_ADHA_SUNNAHS
        : TASHREEQ_SUNNAHS;

  const doneCount = items.filter((i) => Boolean(checklist[i.key])).length;
  const pct = Math.round((doneCount / items.length) * 100);
  const isFastingForbiddenDay =
    (mode === 'eid_fitr' && hijriDay === 1) || mode === 'eid_adha' || mode === 'tashreeq';

  const handleCopyTakbeer = () => {
    navigator.clipboard.writeText(TAKBEER_TEXT);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-4" dir="rtl">
      <div
        role="tablist"
        aria-label="أقسام مناسبة العيد"
        className="grid grid-cols-2 gap-1.5 p-1 rounded-[var(--radius-row)] bg-surface-raised border border-line"
      >
        <button
          role="tab"
          type="button"
          aria-selected={activeTab === 'sunnah'}
          onClick={() => setActiveTab('sunnah')}
          className={`min-h-10 px-3 py-1.5 rounded-lg text-xs font-extrabold flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
            activeTab === 'sunnah'
              ? 'bg-surface-card text-gold-text shadow-xs border border-gold/35'
              : 'text-text-secondary hover:text-text-primary border border-transparent'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>{mode === 'tashreeq' ? 'أعمال التشريق' : 'سنن العيد'}</span>
          <span className="text-[11px] font-bold tabular-nums opacity-80">
            {toArabicNumbers(doneCount)}/{toArabicNumbers(items.length)}
          </span>
        </button>

        <button
          role="tab"
          type="button"
          aria-selected={activeTab === 'takbeer'}
          onClick={() => setActiveTab('takbeer')}
          className={`min-h-10 px-3 py-1.5 rounded-lg text-xs font-extrabold flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
            activeTab === 'takbeer'
              ? 'bg-surface-card text-gold-text shadow-xs border border-gold/35'
              : 'text-text-secondary hover:text-text-primary border border-transparent'
          }`}
        >
          <HeartHandshake className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>التكبيرات</span>
          {takbeerCount > 0 && (
            <span className="text-[11px] font-bold tabular-nums opacity-80">
              {toArabicNumbers(takbeerCount)}
            </span>
          )}
        </button>
      </div>

      {activeTab === 'sunnah' ? (
        <div className="space-y-3">
          {isFastingForbiddenDay && (
            <div className="p-3 rounded-[var(--radius-row)] bg-gold/10 border border-gold/35 flex items-start gap-2.5 text-right">
              <ShieldAlert className="w-4 h-4 text-gold-text shrink-0 mt-0.5" aria-hidden="true" />
              <p className="text-xs font-semibold text-text-primary leading-relaxed">
                {mode === 'tashreeq'
                  ? 'أيام التشريق أيام أكل وشرب وذكر لله؛ يُنهى عن الصيام فيها.'
                  : 'يوم العيد يوم فرحة وضيافة؛ يحرم صيام أول أيام العيد.'}
              </p>
            </div>
          )}

          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-text-primary flex items-center gap-1.5">
              <Trophy className="w-4 h-4 text-gold-text shrink-0" aria-hidden="true" />
              <span>
                {mode === 'tashreeq' ? 'سنن وأعمال أيام التشريق' : 'قائمة سنن العيد'} (
                {toArabicNumbers(doneCount)} / {toArabicNumbers(items.length)})
              </span>
            </span>
            <span className="text-xs tabular-nums font-extrabold text-gold-text">
              ٪{toArabicNumbers(pct)}
            </span>
          </div>

          <div className="w-full h-2 bg-surface-raised border border-line/60 rounded-full overflow-hidden">
            <div
              className="h-full bg-gold transition-all duration-500 rounded-full"
              style={{ width: `${pct}%` }}
            />
          </div>

          <div className="grid grid-cols-1 gap-2">
            {items.map((item) => {
              const checked = Boolean(checklist[item.key]);
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => onToggleCheck(item.key)}
                  className={`min-h-11 p-3 rounded-[var(--radius-row)] border flex items-center gap-3 text-right transition-colors cursor-pointer ${
                    checked
                      ? 'bg-gold/10 border-gold/35 text-text-primary'
                      : 'bg-surface-raised/60 border-line text-text-primary hover:bg-surface-raised'
                  }`}
                >
                  <div
                    className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                      checked
                        ? 'bg-gold border-gold text-surface-page'
                        : 'bg-surface-card border-line text-transparent'
                    }`}
                  >
                    {checked && <Check className="w-3.5 h-3.5" />}
                  </div>
                  <div className="min-w-0 flex-1">
                    <span
                      className={`text-xs font-bold block leading-snug ${
                        checked ? 'text-gold-text' : 'text-text-primary'
                      }`}
                    >
                      {item.label}
                    </span>
                    <span className="text-[11px] text-text-muted font-medium block mt-0.5">
                      {item.desc}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="space-y-3.5">
          <div className="p-4 rounded-[var(--radius-row)] bg-gold/10 border border-gold/30 space-y-2.5 text-right">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-gold-text">صيغة التكبيرات</span>
              <button
                type="button"
                onClick={handleCopyTakbeer}
                className="min-h-8 px-2.5 rounded-lg bg-surface-card border border-line text-text-secondary hover:text-text-primary text-[11px] font-bold flex items-center gap-1 cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-accent-text" />
                    <span>تم النسخ</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>نسخ</span>
                  </>
                )}
              </button>
            </div>
            <p className="text-sm font-bold text-text-primary leading-loose select-text">
              {TAKBEER_TEXT}
            </p>
          </div>

          <div className="p-5 rounded-[var(--radius-card)] border border-line bg-surface-raised/70 text-center space-y-3">
            <span className="text-xs font-bold text-text-secondary block">عداد التكبير اليوم</span>
            <div className="text-4xl font-black text-gold-text tabular-nums">
              {toArabicNumbers(takbeerCount)}
            </div>

            {confirmReset ? (
              <div className="flex items-center justify-between gap-2 p-2.5 rounded-[var(--radius-row)] bg-danger/10 border border-danger/30">
                <span className="text-xs font-bold text-text-primary">تصفير عداد التكبير؟</span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      onResetTakbeer();
                      setConfirmReset(false);
                    }}
                    className="min-h-8 px-3 rounded-lg bg-danger text-white text-xs font-bold cursor-pointer"
                  >
                    تأكيد
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="min-h-8 px-3 rounded-lg bg-surface-card border border-line text-text-secondary text-xs font-bold cursor-pointer"
                  >
                    إلغاء
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={onIncrementTakbeer}
                  className="flex-1 min-h-11 py-2.5 px-4 bg-gold hover:opacity-95 text-surface-page font-extrabold text-sm rounded-[var(--radius-row)] active:scale-[0.98] transition-transform cursor-pointer flex items-center justify-center gap-2"
                >
                  <Sparkles className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>الله أكبر (+١)</span>
                </button>
                {takbeerCount > 0 && (
                  <button
                    type="button"
                    onClick={() => setConfirmReset(true)}
                    aria-label="تصفير عداد التكبير"
                    className="min-h-11 px-3.5 rounded-[var(--radius-row)] border border-line bg-surface-card text-danger hover:bg-danger/10 cursor-pointer flex items-center justify-center shrink-0"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>
                )}
              </div>
            )}
          </div>

          {mode === 'tashreeq' && (
            <div className="p-3.5 rounded-[var(--radius-row)] bg-surface-raised/60 border border-line text-right space-y-1">
              <span className="text-[11px] font-bold text-text-muted flex items-center gap-1.5">
                <HandHeart className="w-3.5 h-3.5 text-accent-text" aria-hidden="true" />
                <span>دعاء مأثور</span>
              </span>
              <p className="text-xs font-bold text-text-primary leading-relaxed select-text">
                {TASHREEQ_DUA}
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
