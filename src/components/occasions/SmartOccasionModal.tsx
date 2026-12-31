/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Moon, Sparkles, Sun, Utensils, Volume2, VolumeX, X } from 'lucide-react';
import { PrayerTimes, QuranKhatma, VoluntaryPrayerLog } from '../../types';
import fridayBackdrop from '../../assets/images/friday_mosque_backdrop.jpg';
import mosqueBannerBackdrop from '../../assets/images/mosque_banner.jpg';
import { toArabicNumbers } from '../../utils/hijri';
import {
  ActiveOccasion,
  getMinutesUntilFajr,
  getMinutesUntilMaghrib,
  isEveningAfterMaghrib,
  isNightAfterIsha,
  OccasionId,
} from './occasionEngine';
import { EidOccasionContent } from './EidOccasionContent';
import { RamadanOccasionContent } from './RamadanOccasionContent';
import { FastingOccasionContent } from './FastingOccasionContent';
import { DhulHijjahOccasionContent } from './DhulHijjahOccasionContent';
import { FridayKahfCard } from '../friday/FridayKahfCard';
import { FridaySunnahChecklist } from '../friday/FridaySunnahChecklist';
import { FridaySalawatCounter } from '../friday/FridaySalawatCounter';
import { FridayHourOfDuaAlert } from '../friday/FridayHourOfDuaAlert';
import { BookOpen, HeartHandshake } from 'lucide-react';

interface SmartOccasionModalProps {
  isOpen: boolean;
  onClose: () => void;
  occasions: ActiveOccasion[];
  now: Date;
  todayStr: string;
  hijri: { day: number; month: number; year: number; monthName: string };
  times?: Partial<PrayerTimes>;
  isTodayFasted: boolean;
  onToggleTodayFasting: () => void;
  voluntaryPrayerLogs: VoluntaryPrayerLog[];
  onLogNafilah: (key: 'taraweeh' | 'Qiyam' | 'Witr', rakahs: number) => void;
  khatmat?: QuranKhatma[];
  onQuickAddQuranPage?: () => void;
  onNavigateTab?: (tab: string) => void;
  // Friday state
  fridayChecklist: Record<string, boolean>;
  onToggleFridayCheck: (key: string) => void;
  fridaySalawatCount: number;
  fridaySalawatGoal: number;
  setFridaySalawatGoal: (goal: number) => void;
  onIncrementFridaySalawat: () => void;
  onResetFridaySalawat: () => void;
  fridaySoundEnabled: boolean;
  onToggleFridaySound: () => void;
  fridayCompletedCount: number;
  fridayTotalCount: number;
  fridayIsHourOfAcceptance: boolean;
  fridayIsAfternoonPhase: boolean;
  fridayMinutesUntilMaghrib: number | null;
  // Eid / Dhul Hijjah / Takbeer state
  eidChecklist: Record<string, boolean>;
  onToggleEidCheck: (key: string) => void;
  dhulHijjahChecklist: Record<string, boolean>;
  onToggleDhulHijjahCheck: (key: string) => void;
  takbeerCount: number;
  onIncrementTakbeer: () => void;
  onResetTakbeer: () => void;
  shawwalFastedCount: number;
}

export function SmartOccasionModal({
  isOpen,
  onClose,
  occasions,
  now,
  todayStr,
  hijri,
  times,
  isTodayFasted,
  onToggleTodayFasting,
  voluntaryPrayerLogs,
  onLogNafilah,
  khatmat = [],
  onQuickAddQuranPage,
  onNavigateTab,
  fridayChecklist,
  onToggleFridayCheck,
  fridaySalawatCount,
  fridaySalawatGoal,
  setFridaySalawatGoal,
  onIncrementFridaySalawat,
  onResetFridaySalawat,
  fridaySoundEnabled,
  onToggleFridaySound,
  fridayCompletedCount,
  fridayTotalCount,
  fridayIsHourOfAcceptance,
  fridayIsAfternoonPhase,
  fridayMinutesUntilMaghrib,
  eidChecklist,
  onToggleEidCheck,
  dhulHijjahChecklist,
  onToggleDhulHijjahCheck,
  takbeerCount,
  onIncrementTakbeer,
  onResetTakbeer,
  shawwalFastedCount,
}: SmartOccasionModalProps) {
  const [selectedOccasionId, setSelectedOccasionId] = useState<OccasionId | null>(
    occasions[0]?.id ?? null
  );
  const [fridayTab, setFridayTab] = useState<'sunnah' | 'dua'>(() =>
    fridayIsAfternoonPhase ? 'dua' : 'sunnah'
  );

  // Sync default selected occasion whenever modal opens
  useEffect(() => {
    if (isOpen && occasions.length > 0) {
      setSelectedOccasionId(occasions[0].id);
      setFridayTab(fridayIsAfternoonPhase ? 'dua' : 'sunnah');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  // Escape & scroll lock
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen || occasions.length === 0) return null;

  const activeOccasion =
    occasions.find((o) => o.id === selectedOccasionId) ?? occasions[0];

  const isFridaySelected = activeOccasion.id === 'friday';
  const minsToMaghrib = getMinutesUntilMaghrib(now, times);
  const minsToFajr = getMinutesUntilFajr(now, times);
  const isNightFocus = isEveningAfterMaghrib(now, times) || isNightAfterIsha(now, times);

  const headerBackdrop = isFridaySelected ? fridayBackdrop : mosqueBannerBackdrop;

  const HeaderIcon =
    activeOccasion.id === 'ramadan'
      ? Moon
      : activeOccasion.id === 'arafah' || activeOccasion.id === 'dhul_hijjah'
        ? Sun
        : activeOccasion.fastKind
          ? Utensils
          : Sparkles;

  const handleNavigate = onNavigateTab
    ? (tab: string) => {
        onClose();
        onNavigateTab(tab);
      }
    : undefined;

  const getFridayEncouragement = () => {
    if (fridaySalawatCount >= 1000) return 'تبارك الرحمن! من المقرّبين مجلساً يوم القيامة ﷺ';
    if (fridaySalawatCount >= 500) return 'يا له من نور ساطع! صلوات تسرّ الخاطر ﷺ';
    if (fridaySalawatCount >= 300) return 'رائع جداً! حققت هدف الجمعة ونوّرت يومك بالصلاة عليه ﷺ';
    if (fridaySalawatCount >= 100) return 'مبارك! مائة صلاة ترفعك مائة درجة ﷺ';
    if (fridaySalawatCount >= 50) return 'ما شاء الله، رطّب الله لسانك وقلبك بالصلاة والسلام ﷺ';
    return 'صلّ عليه لتُكفى همّك ويُغفر ذنبك ﷺ';
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={activeOccasion.barTitle}
      dir="rtl"
      className="fixed inset-0 z-50 bg-black/65 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        id="smart-occasion-modal"
        onClick={(e) => e.stopPropagation()}
        className="w-full sm:max-w-lg max-h-[88dvh] rounded-t-[24px] sm:rounded-[var(--radius-card)] border border-line bg-surface-card text-text-primary shadow-2xl flex flex-col overflow-hidden hemmaty-page-enter-up"
      >
        {/* Sticky Header */}
        <div className="relative overflow-hidden border-b border-line px-4 pt-2.5 pb-3.5 sm:px-5 sm:pt-4 sm:pb-4 space-y-3 shrink-0">
          <div className="absolute inset-0 select-none opacity-15 dark:opacity-20 pointer-events-none overflow-hidden shrink-0">
            <img
              src={headerBackdrop}
              alt="خلفية المناسبة الإسلامية"
              className="w-full h-full object-cover object-center"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-surface-card via-surface-card/75 to-surface-card/30" />
          </div>

          <div className="relative z-10 flex justify-center sm:hidden" aria-hidden="true">
            <span className="w-10 h-1 rounded-full bg-text-muted/35" />
          </div>

          <div className="relative z-10 flex items-start justify-between gap-2.5">
            <div className="flex items-start gap-2.5 min-w-0">
              <div
                className={`w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 ${
                  activeOccasion.tone === 'gold'
                    ? 'bg-gold/15 border-gold/35 text-gold-text'
                    : activeOccasion.tone === 'info'
                      ? 'bg-info/15 border-info/35 text-info'
                      : 'bg-accent/12 border-accent/25 text-accent-text'
                }`}
              >
                <HeaderIcon className="w-4.5 h-4.5" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <h3 className="text-base font-extrabold text-text-primary leading-tight">
                  {activeOccasion.barTitle}
                </h3>
                <p className="text-xs text-text-secondary font-medium mt-0.5 leading-snug">
                  {isFridaySelected && fridayIsHourOfAcceptance && fridayMinutesUntilMaghrib !== null
                    ? `باقي ${toArabicNumbers(fridayMinutesUntilMaghrib)} دقيقة على أذان المغرب — أكثر من الدعاء`
                    : `${toArabicNumbers(hijri.day)} ${hijri.monthName} ${toArabicNumbers(hijri.year)} هـ`}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              {isFridaySelected && (
                <button
                  type="button"
                  onClick={onToggleFridaySound}
                  aria-label={fridaySoundEnabled ? 'كتم التنبيهات الصوتية' : 'تفعيل التنبيهات الصوتية'}
                  className="w-9 h-9 rounded-xl bg-surface-raised border border-line text-text-secondary hover:text-text-primary flex items-center justify-center transition-colors cursor-pointer shrink-0"
                >
                  {fridaySoundEnabled ? (
                    <Volume2 className="w-4 h-4 text-accent-text" />
                  ) : (
                    <VolumeX className="w-4 h-4 text-text-muted" />
                  )}
                </button>
              )}
              <button
                type="button"
                onClick={onClose}
                aria-label="إغلاق نافذة المناسبة"
                className="w-9 h-9 rounded-xl bg-surface-raised border border-line text-text-secondary hover:text-text-primary flex items-center justify-center transition-colors cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Overlapping Occasions Switcher (only shown when 2+ occasions are active today) */}
          {occasions.length > 1 && (
            <div
              role="tablist"
              aria-label="المناسبات النشطة اليوم"
              className="relative z-10 flex items-center gap-1.5 overflow-x-auto pb-0.5"
            >
              {occasions.map((occ) => {
                const selected = occ.id === activeOccasion.id;
                return (
                  <button
                    key={`${occ.id}_${occ.fastKind ?? ''}`}
                    role="tab"
                    type="button"
                    aria-selected={selected}
                    onClick={() => setSelectedOccasionId(occ.id)}
                    className={`min-h-8 px-3 py-1 rounded-full text-xs font-bold whitespace-nowrap shrink-0 border transition-colors cursor-pointer ${
                      selected
                        ? occ.tone === 'gold'
                          ? 'bg-gold text-surface-page border-gold'
                          : 'bg-accent text-white border-accent'
                        : 'bg-surface-card/85 text-text-secondary border-line hover:text-text-primary'
                    }`}
                  >
                    {occ.shortLabel}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5">
          {(activeOccasion.id === 'eid_fitr' ||
            activeOccasion.id === 'eid_adha' ||
            activeOccasion.id === 'tashreeq') && (
            <EidOccasionContent
              mode={activeOccasion.id}
              checklist={eidChecklist}
              onToggleCheck={onToggleEidCheck}
              takbeerCount={takbeerCount}
              onIncrementTakbeer={onIncrementTakbeer}
              onResetTakbeer={onResetTakbeer}
              hijriDay={hijri.day}
            />
          )}

          {activeOccasion.id === 'ramadan' && (
            <RamadanOccasionContent
              hijriDay={hijri.day}
              todayStr={todayStr}
              isNightFocus={isNightFocus}
              minutesUntilMaghrib={minsToMaghrib}
              minutesUntilFajr={minsToFajr}
              isTodayFasted={isTodayFasted}
              onToggleTodayFasting={onToggleTodayFasting}
              voluntaryPrayerLogs={voluntaryPrayerLogs}
              onLogNafilah={onLogNafilah}
              khatmat={khatmat}
              onQuickAddQuranPage={onQuickAddQuranPage}
              onNavigateTab={handleNavigate}
            />
          )}

          {activeOccasion.id === 'dhul_hijjah' && (
            <DhulHijjahOccasionContent
              hijriDay={hijri.day}
              checklist={dhulHijjahChecklist}
              onToggleCheck={onToggleDhulHijjahCheck}
              takbeerCount={takbeerCount}
              onIncrementTakbeer={onIncrementTakbeer}
              onResetTakbeer={onResetTakbeer}
            />
          )}

          {(activeOccasion.id === 'arafah' ||
            activeOccasion.id === 'ashura' ||
            activeOccasion.id === 'white_days' ||
            activeOccasion.id === 'shawwal_six' ||
            activeOccasion.id === 'mon_thu') && (
            <FastingOccasionContent
              kind={activeOccasion.fastKind ?? 'mon_thu'}
              now={now}
              isEve={activeOccasion.isEve}
              isTodayFasted={isTodayFasted}
              onToggleTodayFasting={onToggleTodayFasting}
              minutesUntilMaghrib={minsToMaghrib}
              minutesUntilFajr={minsToFajr}
              shawwalFastedCount={shawwalFastedCount}
              takbeerCount={takbeerCount}
              onIncrementTakbeer={activeOccasion.id === 'arafah' ? onIncrementTakbeer : undefined}
            />
          )}

          {activeOccasion.id === 'friday' && (
            <div className="space-y-4">
              <div
                role="tablist"
                aria-label="أقسام سنن الجمعة"
                className="grid grid-cols-2 gap-1.5 p-1 rounded-[var(--radius-row)] bg-surface-raised border border-line"
              >
                <button
                  role="tab"
                  type="button"
                  aria-selected={fridayTab === 'sunnah'}
                  onClick={() => setFridayTab('sunnah')}
                  className={`min-h-10 px-3 py-1.5 rounded-lg text-xs font-extrabold flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                    fridayTab === 'sunnah'
                      ? 'bg-surface-card text-accent-text shadow-xs border border-line'
                      : 'text-text-secondary hover:text-text-primary border border-transparent'
                  }`}
                >
                  <BookOpen className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>السنن والكهف</span>
                  <span className="text-[11px] font-bold tabular-nums opacity-80">
                    {toArabicNumbers(fridayCompletedCount)}/{toArabicNumbers(fridayTotalCount)}
                  </span>
                </button>

                <button
                  role="tab"
                  type="button"
                  aria-selected={fridayTab === 'dua'}
                  onClick={() => setFridayTab('dua')}
                  className={`min-h-10 px-3 py-1.5 rounded-lg text-xs font-extrabold flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                    fridayTab === 'dua'
                      ? fridayIsHourOfAcceptance
                        ? 'bg-gold/15 text-gold-text shadow-xs border border-gold/40'
                        : 'bg-surface-card text-accent-text shadow-xs border border-line'
                      : 'text-text-secondary hover:text-text-primary border border-transparent'
                  }`}
                >
                  <HeartHandshake className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>الصلاة والدعاء</span>
                  {fridayIsHourOfAcceptance ? (
                    <span className="w-2 h-2 rounded-full bg-gold shrink-0" aria-label="ساعة الاستجابة نشطة الآن" />
                  ) : fridaySalawatCount > 0 ? (
                    <span className="text-[11px] font-bold tabular-nums opacity-80">
                      {toArabicNumbers(fridaySalawatCount)}
                    </span>
                  ) : null}
                </button>
              </div>

              {fridayTab === 'sunnah' ? (
                <div className="space-y-4">
                  <FridayKahfCard
                    isKahfRead={!!fridayChecklist['kahf']}
                    onToggleKahf={() => onToggleFridayCheck('kahf')}
                    onNavigateTab={handleNavigate}
                  />
                  <FridaySunnahChecklist
                    checklist={fridayChecklist}
                    onToggleCheck={onToggleFridayCheck}
                  />
                </div>
              ) : fridayIsAfternoonPhase ? (
                <div className="space-y-4">
                  <FridayHourOfDuaAlert isHourOfAcceptanceTime={fridayIsHourOfAcceptance} />
                  <FridaySalawatCounter
                    salawatCount={fridaySalawatCount}
                    salawatGoal={fridaySalawatGoal}
                    setSalawatGoal={setFridaySalawatGoal}
                    onIncrementSalawat={onIncrementFridaySalawat}
                    onResetSalawat={onResetFridaySalawat}
                    encouragementText={getFridayEncouragement()}
                  />
                </div>
              ) : (
                <div className="space-y-4">
                  <FridaySalawatCounter
                    salawatCount={fridaySalawatCount}
                    salawatGoal={fridaySalawatGoal}
                    setSalawatGoal={setFridaySalawatGoal}
                    onIncrementSalawat={onIncrementFridaySalawat}
                    onResetSalawat={onResetFridaySalawat}
                    encouragementText={getFridayEncouragement()}
                  />
                  <FridayHourOfDuaAlert isHourOfAcceptanceTime={fridayIsHourOfAcceptance} />
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
