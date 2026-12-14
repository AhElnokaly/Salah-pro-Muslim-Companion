/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Clock, Check, Copy } from 'lucide-react';

export const FRIDAY_DUAS = [
  'اللَّهُمَّ فِي يَوْمِ الْجُمُعَةِ ارْحَمْ مَوْتَانَا، وَاشْفِ مَرْضَانَا، وَفَرِّجْ هُمُومَنَا، وَاغْفِرْ لَنَا وَلِوَالِدَيْنَا.',
  'اللَّهُمَّ آتِ نُفُوسَنَا تَقْوَاهَا، وَزَكِّهَا أَنْتَ خَيْرُ مَنْ زَكَّاهَا، أَنْتَ وَلِيُّهَا وَمَوْلاَهَا.',
  'اللَّهُمَّ اكْفِنَا بِحَلاَلِكَ عَنْ حَرَامِكَ، وَأَغْنِنَا بِفَضْلِكَ عَمَّنْ سِوَاكَ، وَاهْدِنَا لِأَحْسَنِ الأَخْلاَقِ.',
  'اللَّهُمَّ صَلِّ وَسَلِّمْ وَبَارِكْ عَلَى نَبِيِّنَا مُحَمَّدٍ وَعَلَى آلِهِ وَصَحْبِهِ أَجْمَعِينَ.',
];

interface FridayHourOfDuaAlertProps {
  isHourOfAcceptanceTime: boolean;
}

export function FridayHourOfDuaAlert({ isHourOfAcceptanceTime }: FridayHourOfDuaAlertProps) {
  const [copiedDuaIndex, setCopiedDuaIndex] = useState<number | null>(null);

  const handleCopyDua = (duaText: string, index: number) => {
    navigator.clipboard.writeText(duaText);
    setCopiedDuaIndex(index);
    setTimeout(() => setCopiedDuaIndex(null), 2000);
  };

  return (
    <div
      dir="rtl"
      className={`p-4 rounded-[var(--radius-row)] border transition-colors text-right ${
        isHourOfAcceptanceTime
          ? 'bg-gold/10 border-gold/35 text-text-primary'
          : 'bg-surface-raised/60 border-line text-text-primary'
      }`}
    >
      <div className="flex items-center justify-between gap-2 border-b border-line pb-2.5">
        <div className="flex items-center gap-2 min-w-0">
          <Clock className="w-4 h-4 text-gold-text shrink-0" />
          <h4 className="text-xs sm:text-sm font-bold text-text-primary truncate">
            {isHourOfAcceptanceTime
              ? 'حانت الآن ساعة الاستجابة المباركة'
              : 'ساعة الاستجابة يوم الجمعة'}
          </h4>
        </div>
        <span className="text-[11px] font-bold text-gold-text bg-gold/10 border border-gold/25 px-2.5 py-0.5 rounded-lg whitespace-nowrap shrink-0">
          آخر ساعة قبل المغرب
        </span>
      </div>

      <p className="text-xs text-text-secondary mt-2.5 leading-relaxed">
        «فِيهِ سَاعَةٌ لاَ يُوَافِقُهَا عَبْدٌ مُسْلِمٌ، وَهُوَ قَائِمٌ يُصَلِّي، يَسْأَلُ اللَّهَ تَعَالَى شَيْئًا، إِلاَّ أَعْطَاهُ إِيَّاهُ»
      </p>

      {/* Quick Duas List */}
      <div className="mt-3 space-y-2 pt-2.5 border-t border-line">
        <span className="text-xs font-bold text-text-muted block">
          أدعية مأثورة جامعة لمساء يوم الجمعة:
        </span>

        <div className="grid grid-cols-1 gap-2">
          {FRIDAY_DUAS.map((dua, idx) => (
            <div
              key={idx}
              className="p-3 bg-surface-card rounded-[var(--radius-row)] border border-line flex items-center justify-between gap-2.5 text-xs"
            >
              <p className="font-semibold text-text-primary leading-relaxed text-right flex-1 select-text">
                {dua}
              </p>
              <button
                type="button"
                onClick={() => handleCopyDua(dua, idx)}
                aria-label="نسخ الدعاء"
                title="نسخ الدعاء"
                className="w-9 h-9 rounded-lg bg-surface-raised hover:bg-line/50 border border-line text-text-secondary hover:text-text-primary flex items-center justify-center cursor-pointer shrink-0 transition-colors"
              >
                {copiedDuaIndex === idx ? (
                  <Check className="w-3.5 h-3.5 text-accent-text" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
