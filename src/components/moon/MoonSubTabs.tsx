/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { ChevronLeft, Star, Sparkles, BookOpen } from 'lucide-react';
import { MoonPhaseDetails, LunarMansion, LUNAR_MANSIONS } from './lunarMansionsData';
import MoonPhaseArtwork from './MoonPhaseArtwork';

interface MoonSubTabsProps {
  activeSubTab: 'worship' | 'mansions';
  currentPhase: MoonPhaseDetails;
  targetHijriDay: number;
  currentMansion: LunarMansion;
  toArabicNumbers: (val: string | number) => string;
  onNavigateTab?: (tab: string) => void;
  onJumpToHijriDay?: (targetDay: number) => void;
}

const PHASE_CYCLE = [
  { name: 'المحاق', days: '١', sampleDay: 1 },
  { name: 'هلال متزايد', days: '٢ - ٦', sampleDay: 4 },
  { name: 'تربيع أول', days: '٧ - ٩', sampleDay: 8 },
  { name: 'أحدب متزايد', days: '١٠ - ١٢', sampleDay: 11 },
  { name: 'البدر المكتمل', days: '١٣ - ١٥', sampleDay: 14 },
  { name: 'أحدب متناقص', days: '١٦ - ١٩', sampleDay: 18 },
  { name: 'تربيع أخير', days: '٢٠ - ٢٣', sampleDay: 22 },
  { name: 'العرجون القديم', days: '٢٤ - ٢٩', sampleDay: 27 },
];

export default function MoonSubTabs({
  activeSubTab,
  currentPhase,
  targetHijriDay,
  currentMansion,
  toArabicNumbers,
  onNavigateTab,
  onJumpToHijriDay,
}: MoonSubTabsProps) {
  return (
    <>
      {activeSubTab === 'worship' && (
        <div className="space-y-4">
          {/* Worship & Hilal Dua Slim Card */}
          <div className="bg-surface-card border border-line rounded-[var(--radius-card)] p-4 space-y-3">
            <div className="flex items-center justify-between gap-2 border-b border-line pb-2.5">
              <h3 className="text-sm font-black text-gold-text flex items-center gap-2">
                <Sparkles className="w-4 h-4 shrink-0" />
                <span>العبادة والرؤية ({currentPhase.name})</span>
              </h3>
              <span className="text-[11px] font-bold text-text-muted tabular-nums whitespace-nowrap">
                اليوم {toArabicNumbers(targetHijriDay)}
              </span>
            </div>

            <p className="text-xs text-text-secondary leading-relaxed font-medium">
              {currentPhase.desc}
            </p>

            <div className="bg-surface-raised border border-line rounded-[var(--radius-row)] p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-1">
                <span className="text-xs font-black text-accent-text block">التوجيه العبادي اليوم:</span>
                <p className="text-xs text-text-primary font-bold leading-relaxed">{currentPhase.fastingNote}</p>
              </div>

              {onNavigateTab && (
                <button
                  type="button"
                  onClick={() => onNavigateTab('fasting')}
                  className="min-h-10 px-4 py-2 bg-accent hover:opacity-95 text-text-on-accent rounded-[var(--radius-row)] text-xs font-black transition-opacity cursor-pointer flex items-center justify-center gap-1.5 shrink-0 whitespace-nowrap"
                >
                  <span>سجل الصيام</span>
                  <ChevronLeft className="w-4 h-4 shrink-0" />
                </button>
              )}
            </div>

            <div className="bg-surface-raised border border-gold/25 rounded-[var(--radius-row)] p-3 space-y-1">
              <span className="text-[11px] font-black text-gold-text block">دعاء رؤية الهلال:</span>
              <p className="text-xs text-text-primary leading-relaxed font-semibold">
                «اللَّهُمَّ أَهِلَّهُ عَلَيْنَا بِالأَمْنِ وَالإِيمَانِ وَالسَّلاَمَةِ وَالإِسْلاَمِ، رَبِّي وَرَبُّكَ اللَّهُ».
              </p>
            </div>
          </div>

          {/* Interactive 8 Moon Phases Strip with Realistic SVG Previews */}
          <div className="bg-surface-card border border-line rounded-[var(--radius-card)] p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h4 className="text-xs font-black text-text-secondary">أطوار الشهر القمري (اضغط للمعاينة):</h4>
              <span className="text-[11px] font-bold text-text-muted">٨ أطوار</span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {PHASE_CYCLE.map((item) => {
                const isActive = currentPhase.name.includes(item.name.split(' ')[0]);
                return (
                  <button
                    key={item.sampleDay}
                    type="button"
                    onClick={() => onJumpToHijriDay?.(item.sampleDay)}
                    className={`rounded-[var(--radius-row)] p-2.5 border text-center flex flex-col items-center gap-1.5 transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-[#0b1830] border-amber-400/50 text-white shadow-xs'
                        : 'bg-surface-raised border-line hover:border-accent/40 text-text-primary'
                    }`}
                  >
                    <div className="w-11 h-11 rounded-full bg-[#071124] flex items-center justify-center border border-slate-700/60 shrink-0">
                      <MoonPhaseArtwork
                        hijriDay={item.sampleDay}
                        size={36}
                        isAyyamBeed={item.sampleDay === 14}
                      />
                    </div>
                    <span className={`text-xs font-black leading-tight ${isActive ? 'text-amber-300' : 'text-text-primary'}`}>
                      {item.name}
                    </span>
                    <span className={`text-[11px] tabular-nums ${isActive ? 'text-slate-300' : 'text-text-muted'}`}>
                      أيام {toArabicNumbers(item.days)}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {activeSubTab === 'mansions' && (
        <div className="space-y-4">
          <div className="bg-surface-card border border-line rounded-[var(--radius-card)] p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-2.5">
              <div>
                <h3 className="text-sm font-black text-gold-text flex items-center gap-2">
                  <Star className="w-4 h-4 shrink-0" />
                  <span>منزلة {currentMansion.name}</span>
                </h3>
                <p className="text-xs text-text-muted font-medium">
                  {currentMansion.stars} · {currentMansion.season}
                </p>
              </div>
              <span className="text-xs font-black text-gold-text tabular-nums whitespace-nowrap">
                {toArabicNumbers(currentMansion.id)} من ٢٨
              </span>
            </div>

            <div className="bg-surface-raised p-3.5 rounded-[var(--radius-row)] border border-line space-y-1">
              <span className="text-xs font-black text-accent-text flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5 shrink-0" />
                <span>الوصف الفلكي:</span>
              </span>
              <p className="text-xs text-text-secondary leading-relaxed">{currentMansion.meaning}</p>
            </div>
          </div>

          <div className="bg-surface-card border border-line rounded-[var(--radius-card)] p-4 space-y-3">
            <h4 className="text-xs font-black text-text-secondary">دليل المنازل القمرية (اضغط للمعاينة):</h4>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 max-h-72 overflow-y-auto pe-1">
              {LUNAR_MANSIONS.map((mansion) => {
                const isCurrent = mansion.id === currentMansion.id;
                return (
                  <button
                    key={mansion.id}
                    type="button"
                    onClick={() => onJumpToHijriDay?.(mansion.id)}
                    className={`p-2.5 min-h-11 rounded-[var(--radius-row)] border transition-colors text-right cursor-pointer ${
                      isCurrent
                        ? 'bg-accent text-text-on-accent border-accent font-black'
                        : 'bg-surface-raised text-text-secondary border-line hover:border-accent/40'
                    }`}
                  >
                    <div className="flex justify-between items-center text-[11px] tabular-nums">
                      <span>{toArabicNumbers(mansion.id)}</span>
                      <span className={isCurrent ? 'text-text-on-accent/85' : 'text-text-muted'}>{mansion.season}</span>
                    </div>
                    <span className="text-xs font-black block mt-0.5 truncate">{mansion.name}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
