/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Info, ChevronLeft, Star, Sparkles, Eye, Sun, BookOpen, Moon, Compass, Waves } from 'lucide-react';
import { MoonPhaseDetails, LunarMansion, LUNAR_MANSIONS } from './lunarMansionsData';

interface MoonSubTabsProps {
  activeSubTab: 'overview' | 'mansions' | 'islamic' | 'phenomena';
  currentPhase: MoonPhaseDetails;
  targetHijriDay: number;
  currentMansion: LunarMansion;
  toArabicNumbers: (val: string | number) => string;
  onNavigateTab?: (tab: string) => void;
}

const PHASE_CYCLE = [
  { name: 'المحاق', days: '١ - ٣٠', illumination: 4, desc: 'رؤية الهلال وولادته' },
  { name: 'الهلال المتزايد', days: '٢ - ٦', illumination: 22, desc: 'أول أيام الشهر' },
  { name: 'التربيع الأول', days: '٧ - ٨', illumination: 50, desc: 'ربع الشهر' },
  { name: 'الأحدب المتزايد', days: '٩ - ١٢', illumination: 78, desc: 'اقتراب البدر' },
  { name: 'البدر المكتمل', days: '١٣ - ١٥', illumination: 100, desc: 'أيام البيض' },
  { name: 'الأحدب المتناقص', days: '١٦ - ١٩', illumination: 75, desc: 'بعد البدر' },
  { name: 'التربيع الأخير', days: '٢٠ - ٢٣', illumination: 50, desc: 'ثلاثة أرباع الشهر' },
  { name: 'الهلال المتناقص', days: '٢٤ - ٢٩', illumination: 20, desc: 'آخر الشهر الهجري' },
];

export default function MoonSubTabs({
  activeSubTab,
  currentPhase,
  targetHijriDay,
  currentMansion,
  toArabicNumbers,
  onNavigateTab,
}: MoonSubTabsProps) {
  return (
    <>
      {/* SUBTAB 1: OVERVIEW & FASTING ACTION */}
      {activeSubTab === 'overview' && (
        <div className="space-y-4">
          <div className="bg-surface-card border border-line rounded-[var(--radius-card)] p-4 sm:p-5 space-y-4">
            <div className="flex items-center justify-between gap-2 border-b border-line pb-3">
              <h3 className="text-sm font-black text-gold-text flex items-center gap-2">
                <Info className="w-4 h-4 shrink-0" />
                <span>تفاصيل الطور الحالي: {currentPhase.name}</span>
              </h3>
              <span className="text-xs font-bold text-text-muted tabular-nums whitespace-nowrap">
                اليوم {toArabicNumbers(targetHijriDay)} من الشهر
              </span>
            </div>

            <p className="text-xs sm:text-sm text-text-secondary leading-relaxed font-medium">
              {currentPhase.desc}
            </p>

            <div className="bg-surface-raised border border-line rounded-[var(--radius-row)] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-1">
                <span className="text-xs font-black text-gold-text block">التوجيه العبادي والروحي:</span>
                <p className="text-xs text-text-primary font-bold leading-relaxed">{currentPhase.fastingNote}</p>
              </div>

              {onNavigateTab && (
                <button
                  type="button"
                  onClick={() => onNavigateTab('fasting')}
                  className="min-h-10 px-4 py-2 bg-accent hover:opacity-95 text-text-on-accent rounded-[var(--radius-row)] text-xs font-black transition-opacity cursor-pointer flex items-center justify-center gap-1.5 shrink-0 whitespace-nowrap"
                >
                  <span>سجل صيام النوافل</span>
                  <ChevronLeft className="w-4 h-4 shrink-0" />
                </button>
              )}
            </div>
          </div>

          {/* 8 MOON PHASES CYCLE SUMMARY GRID */}
          <div className="bg-surface-card border border-line rounded-[var(--radius-card)] p-4 sm:p-5 space-y-3">
            <h4 className="text-xs font-black text-text-secondary">أطوار القمر الثمانية الرئيسية في الإسلام:</h4>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {PHASE_CYCLE.map((item, idx) => (
                <div key={idx} className="bg-surface-raised border border-line rounded-[var(--radius-row)] p-3 text-center space-y-1.5 flex flex-col items-center">
                  <div className="w-9 h-9 rounded-full bg-surface-page border border-line relative overflow-hidden">
                    <div
                      className="absolute inset-0 bg-[#f8fafc] opacity-90"
                      style={{ clipPath: `polygon(0 0, ${item.illumination}% 0, ${item.illumination}% 100%, 0 100%)` }}
                    />
                  </div>
                  <span className="text-xs font-black text-gold-text block">{item.name}</span>
                  <span className="text-[11px] text-text-muted tabular-nums block">أيام {toArabicNumbers(item.days)}</span>
                  <span className="text-[11px] text-text-secondary block">{item.desc}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* SUBTAB 2: THE 28 LUNAR MANSIONS */}
      {activeSubTab === 'mansions' && (
        <div className="space-y-4">
          <div className="bg-surface-card border border-line rounded-[var(--radius-card)] p-4 sm:p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-3">
              <div>
                <h3 className="text-sm font-black text-gold-text flex items-center gap-2">
                  <Star className="w-4 h-4 shrink-0" />
                  <span>المنزلة الحالية: منزلة {currentMansion.name}</span>
                </h3>
                <p className="text-xs text-text-muted font-medium">{currentMansion.transliteration} • {currentMansion.stars}</p>
              </div>
              <span className="text-xs font-black text-gold-text tabular-nums whitespace-nowrap">
                المنزلة {toArabicNumbers(currentMansion.id)} من ٢٨
              </span>
            </div>

            <div className="grid sm:grid-cols-2 gap-3.5">
              <div className="space-y-1.5 bg-surface-raised p-4 rounded-[var(--radius-row)] border border-line">
                <span className="text-xs font-black text-gold-text flex items-center gap-1.5">
                  <BookOpen className="w-3.5 h-3.5 shrink-0" />
                  <span>المعنى والموقع الفلكي:</span>
                </span>
                <p className="text-xs text-text-secondary leading-relaxed">{currentMansion.meaning}</p>
              </div>

              <div className="space-y-1.5 bg-surface-raised p-4 rounded-[var(--radius-row)] border border-line">
                <span className="text-xs font-black text-accent-text flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 shrink-0" />
                  <span>التراث العربي والأثر الفلاحي:</span>
                </span>
                <p className="text-xs text-text-secondary leading-relaxed">{currentMansion.heritageNote}</p>
              </div>
            </div>

            {/* POETRY BOX */}
            <div className="bg-surface-raised border border-gold/30 rounded-[var(--radius-row)] p-4 text-center space-y-2">
              <span className="text-[11px] font-black text-gold-text block">من شعر العرب في هذه المنزلة</span>
              <p className="text-sm font-serif font-bold text-text-primary leading-loose" dir="rtl">
                «{currentMansion.poetry}»
              </p>
              <span className="text-[11px] text-text-muted font-bold block">— {currentMansion.poet}</span>
            </div>
          </div>

          {/* ALL 28 MANSIONS EXPLORER */}
          <div className="bg-surface-card border border-line rounded-[var(--radius-card)] p-4 sm:p-5 space-y-3">
            <h4 className="text-xs font-black text-text-secondary">دليل منازل القمر الـ ٢٨ كاملة:</h4>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 max-h-80 overflow-y-auto pe-1">
              {LUNAR_MANSIONS.map((mansion) => {
                const isCurrent = mansion.id === currentMansion.id;
                return (
                  <div
                    key={mansion.id}
                    className={`p-3 rounded-[var(--radius-row)] border transition-colors text-right ${
                      isCurrent
                        ? 'bg-accent text-text-on-accent border-accent font-black'
                        : 'bg-surface-raised text-text-secondary border-line'
                    }`}
                  >
                    <div className="flex justify-between items-center text-[11px] tabular-nums">
                      <span>منزلة {toArabicNumbers(mansion.id)}</span>
                      <span className={isCurrent ? 'text-text-on-accent/80' : 'text-text-muted'}>{mansion.season}</span>
                    </div>
                    <span className="text-xs font-black block mt-0.5">{mansion.name}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* SUBTAB 3: ISLAMIC OBSERVANCES & HILAL */}
      {activeSubTab === 'islamic' && (
        <div className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="bg-surface-card border border-line rounded-[var(--radius-card)] p-4 sm:p-5 space-y-3">
              <div className="flex items-center gap-2 text-gold-text font-black text-sm border-b border-line pb-2.5">
                <Sparkles className="w-4 h-4 shrink-0" />
                <span>أيام البيض (١٣، ١٤، ١٥ هجرياً)</span>
              </div>
              <p className="text-xs text-text-secondary leading-relaxed">
                عن أبي هريرة رضي الله عنه قال: «أَوْصَانِي خَلِيلِي صَلَّى اللهُ عَلَيْهِ وَسَلَّمَ بِثَلاَثٍ: صِيَامِ ثَلاَثَةِ أَيَّامٍ مِنْ كُلِّ شَهْرٍ...».
              </p>
              <div className="bg-surface-raised p-3.5 rounded-[var(--radius-row)] border border-line space-y-1.5 text-xs tabular-nums">
                <div className="flex justify-between text-text-secondary">
                  <span>اليوم الأول (١٣):</span>
                  <span className="font-black text-gold-text">{targetHijriDay === 13 ? 'اليوم' : 'متوقع قريباً'}</span>
                </div>
                <div className="flex justify-between text-text-secondary">
                  <span>اليوم الثاني (١٤):</span>
                  <span className="font-black text-gold-text">{targetHijriDay === 14 ? 'اليوم' : 'منتصف الشهر'}</span>
                </div>
                <div className="flex justify-between text-text-secondary">
                  <span>اليوم الثالث (١٥):</span>
                  <span className="font-black text-gold-text">{targetHijriDay === 15 ? 'اليوم' : 'ختام البيض'}</span>
                </div>
              </div>
            </div>

            <div className="bg-surface-card border border-line rounded-[var(--radius-card)] p-4 sm:p-5 space-y-3">
              <div className="flex items-center gap-2 text-accent-text font-black text-sm border-b border-line pb-2.5">
                <Eye className="w-4 h-4 shrink-0" />
                <span>استطلاع الهلال والأشهر الحُرُم</span>
              </div>
              <p className="text-xs text-text-secondary leading-relaxed">
                سُنّة الدعاء عند رؤية الهلال: «اللَّهُمَّ أَهِلَّهُ عَلَيْنَا بِالأَمْنِ وَالإِيمَانِ وَالسَّلاَمَةِ وَالإِسْلاَمِ، رَبِّي وَرَبُّكَ اللَّهُ».
              </p>
              <div className="bg-surface-raised p-3.5 rounded-[var(--radius-row)] border border-line text-xs space-y-1">
                <span className="font-black text-info block">الأشهر الحرم الأربعة:</span>
                <p className="text-[11px] text-text-secondary">
                  ذو القعدة • ذو الحجة • المحرم • رجب. يعظم فيها أجر الطاعات وتضاعف الحسنات.
                </p>
              </div>
            </div>
          </div>

          <div className="bg-surface-card border border-line rounded-[var(--radius-card)] p-4 sm:p-5 space-y-3">
            <h4 className="text-xs font-black text-gold-text flex items-center gap-2">
              <Sun className="w-4 h-4 shrink-0" />
              <span>صلاة الخسوف والكسوف عند الظواهر القمرية:</span>
            </h4>
            <p className="text-xs text-text-secondary leading-relaxed">
              قال النبي ﷺ: «إنَّ الشَّمْسَ والقَمَرَ آيَتانِ مِنْ آياتِ اللَّهِ، لا يَخْسِفانِ لِمَوْتِ أحَدٍ ولا لِحَياتِهِ، فَإذا رأَيْتُمُوهُما فادْعُوا اللَّهَ وكَبِّرُوا وصَلُّوا وتَصَدَّقُوا».
            </p>
            <div className="grid sm:grid-cols-3 gap-2.5 text-center text-xs">
              <div className="bg-surface-raised p-3 rounded-[var(--radius-row)] border border-line">
                <span className="font-black text-gold-text block">صفة الصلاة</span>
                <span className="text-[11px] text-text-muted mt-1 block">ركعتان في كل ركعة قيامان وقراءتان وركوعان</span>
              </div>
              <div className="bg-surface-raised p-3 rounded-[var(--radius-row)] border border-line">
                <span className="font-black text-gold-text block">وقتها</span>
                <span className="text-[11px] text-text-muted mt-1 block">من بداية انكساف القمر حتى انجلاؤه ورجوعه</span>
              </div>
              <div className="bg-surface-raised p-3 rounded-[var(--radius-row)] border border-line">
                <span className="font-black text-gold-text block">المستحبات</span>
                <span className="text-[11px] text-text-muted mt-1 block">الإكثار من التكبير والاستغفار والصدقة</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SUBTAB 4: PHENOMENA & HERITAGE */}
      {activeSubTab === 'phenomena' && (
        <div className="space-y-4">
          <div className="bg-surface-card border border-line rounded-[var(--radius-card)] p-4 sm:p-5 space-y-4">
            <h3 className="text-sm font-black text-gold-text flex items-center gap-2 border-b border-line pb-2.5">
              <BookOpen className="w-4 h-4 shrink-0" />
              <span>الظواهر الفلكية القمرية والتراث العربي</span>
            </h3>

            <div className="grid sm:grid-cols-2 gap-3">
              <div className="bg-surface-raised p-4 rounded-[var(--radius-row)] border border-line space-y-1.5">
                <span className="text-xs font-black text-gold-text flex items-center gap-1.5">
                  <Moon className="w-3.5 h-3.5 shrink-0" />
                  <span>القمر العملاق (Supermoon)</span>
                </span>
                <p className="text-xs text-text-secondary leading-relaxed">
                  حدث فلكي يقع عندما يكون القمر في أقرب نقطة له من الأرض (الحضيض)، فيبدو أكبر حجماً بـ ١٤٪ وأشد ضياءً بـ ٣٠٪.
                </p>
              </div>

              <div className="bg-surface-raised p-4 rounded-[var(--radius-row)] border border-line space-y-1.5">
                <span className="text-xs font-black text-danger flex items-center gap-1.5">
                  <Moon className="w-3.5 h-3.5 shrink-0" />
                  <span>القمر الدموي (Blood Moon)</span>
                </span>
                <p className="text-xs text-text-secondary leading-relaxed">
                  ظاهرة تقع أثناء الخسوف الكلي حيث يمر القمر بظل الأرض وينعكس عليه الضوء الأحمر عبر الغلاف الجوي للأرض.
                </p>
              </div>

              <div className="bg-surface-raised p-4 rounded-[var(--radius-row)] border border-line space-y-1.5">
                <span className="text-xs font-black text-info flex items-center gap-1.5">
                  <Waves className="w-3.5 h-3.5 shrink-0" />
                  <span>أثر المد والجزر</span>
                </span>
                <p className="text-xs text-text-secondary leading-relaxed">
                  تصل قوة جاذبية القمر لقمّتها في ليلتي المحاق والبدر المكتمل، مما يؤدي لأعلى ارتفاع في منسوب مياه البحار (المد العالي).
                </p>
              </div>

              <div className="bg-surface-raised p-4 rounded-[var(--radius-row)] border border-line space-y-1.5">
                <span className="text-xs font-black text-accent-text flex items-center gap-1.5">
                  <Compass className="w-3.5 h-3.5 shrink-0" />
                  <span>القمر في الملاحة والأسفار</span>
                </span>
                <p className="text-xs text-text-secondary leading-relaxed">
                  اعتمدت العرب والمسافرون قديماً على منازل القمر الـ ٢٨ لتحديد الاتجاهات في الفيافي والبحار ومعرفة نضج المحاصيل.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
