/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Volume2, VolumeX, Sparkles, X, BookOpen, HeartHandshake } from 'lucide-react';
import { AppSettings, PrayerTimes } from '../types';
import { toArabicNumbers } from '../utils/hijri';
import fridayBackdrop from '../assets/images/friday_mosque_backdrop.jpg';
import { FridayKahfCard } from './friday/FridayKahfCard';
import { FridayHourOfDuaAlert } from './friday/FridayHourOfDuaAlert';
import { FridaySunnahChecklist } from './friday/FridaySunnahChecklist';
import { FridaySalawatCounter } from './friday/FridaySalawatCounter';
import { useFridayState } from './friday/useFridayState';

type FridayTabId = 'sunnah' | 'dua';

interface FridayModeProps {
  settings: AppSettings;
  todayPrayerTimes?: Partial<PrayerTimes>;
  now?: Date;
  onNavigateTab?: (tab: string) => void;
  variant?: 'inline' | 'modal';
  isOpen?: boolean;
  onClose?: () => void;
  // Optional externally managed state (shared with FridayTriggerBar)
  checklist?: Record<string, boolean>;
  onToggleCheck?: (key: string) => void;
  salawatCount?: number;
  salawatGoal?: number;
  setSalawatGoal?: (goal: number) => void;
  onIncrementSalawat?: () => void;
  onResetSalawat?: () => void;
  soundEnabled?: boolean;
  onToggleSound?: () => void;
  completedCount?: number;
  totalCount?: number;
  isHourOfAcceptanceTime?: boolean;
  isAfternoonPhase?: boolean;
  minutesUntilMaghrib?: number | null;
  isThursdayNight?: boolean;
}

export default function FridayMode({
  settings: _settings,
  todayPrayerTimes,
  now,
  onNavigateTab,
  variant = 'inline',
  isOpen = true,
  onClose,
  checklist: extChecklist,
  onToggleCheck: extOnToggleCheck,
  salawatCount: extSalawatCount,
  salawatGoal: extSalawatGoal,
  setSalawatGoal: extSetSalawatGoal,
  onIncrementSalawat: extOnIncrementSalawat,
  onResetSalawat: extOnResetSalawat,
  soundEnabled: extSoundEnabled,
  onToggleSound: extOnToggleSound,
  completedCount: extCompletedCount,
  totalCount: extTotalCount,
  isHourOfAcceptanceTime: extIsHourOfAcceptance,
  isAfternoonPhase: extIsAfternoonPhase,
  minutesUntilMaghrib: extMinutesUntilMaghrib,
  isThursdayNight: extIsThursdayNight,
}: FridayModeProps) {
  const effectiveNow = now ?? new Date();
  const internalState = useFridayState(effectiveNow, todayPrayerTimes);

  const checklist = extChecklist ?? internalState.checklist;
  const onToggleCheck = extOnToggleCheck ?? internalState.handleToggleCheck;
  const salawatCount = extSalawatCount ?? internalState.salawatCount;
  const salawatGoal = extSalawatGoal ?? internalState.salawatGoal;
  const setSalawatGoal = extSetSalawatGoal ?? internalState.setSalawatGoal;
  const onIncrementSalawat = extOnIncrementSalawat ?? internalState.handleIncrementSalawat;
  const onResetSalawat = extOnResetSalawat ?? internalState.handleResetSalawat;
  const soundEnabled = extSoundEnabled ?? internalState.soundEnabled;
  const onToggleSound = extOnToggleSound ?? internalState.toggleSound;
  const completedCount = extCompletedCount ?? internalState.completedCount;
  const totalCount = extTotalCount ?? internalState.totalCount;
  const isHourOfAcceptanceTime = extIsHourOfAcceptance ?? internalState.isHourOfAcceptanceTime;
  const isAfternoonPhase = extIsAfternoonPhase ?? internalState.isAfternoonPhase;
  const minutesUntilMaghrib = extMinutesUntilMaghrib ?? internalState.minutesUntilMaghrib;
  const isThursdayNight = extIsThursdayNight ?? internalState.isThursdayNight;

  const [activeTab, setActiveTab] = useState<FridayTabId>(() =>
    isAfternoonPhase ? 'dua' : 'sunnah'
  );

  // Pick the most relevant tab each time the modal opens
  useEffect(() => {
    if (variant === 'modal' && isOpen) {
      setActiveTab(isAfternoonPhase ? 'dua' : 'sunnah');
    }
  }, [variant, isOpen, isAfternoonPhase]);

  // Escape key & body scroll lock in modal mode
  useEffect(() => {
    if (variant !== 'modal' || !isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && onClose) {
        onClose();
      }
    };

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [variant, isOpen, onClose]);

  const getEncouragement = () => {
    if (salawatCount >= 1000) return 'تبارك الرحمن! من المقرّبين مجلساً يوم القيامة ﷺ';
    if (salawatCount >= 500) return 'يا له من نور ساطع! صلوات تسرّ الخاطر ﷺ';
    if (salawatCount >= 300) return 'رائع جداً! حققت هدف الجمعة ونوّرت يومك بالصلاة عليه ﷺ';
    if (salawatCount >= 100) return 'مبارك! مائة صلاة ترفعك مائة درجة ﷺ';
    if (salawatCount >= 50) return 'ما شاء الله، رطّب الله لسانك وقلبك بالصلاة والسلام ﷺ';
    return 'صلّ عليه لتُكفى همّك ويُغفر ذنبك ﷺ';
  };

  const handleNavigate = onNavigateTab
    ? (tab: string) => {
        if (variant === 'modal' && onClose) {
          onClose();
        }
        onNavigateTab(tab);
      }
    : undefined;

  const headerTitle = isHourOfAcceptanceTime
    ? 'ساعة الاستجابة المباركة'
    : isThursdayNight
      ? 'سنن ليلة الجمعة'
      : 'سنن الجمعة المباركة';

  const headerSubtitle =
    isHourOfAcceptanceTime && minutesUntilMaghrib !== null
      ? `باقي ${toArabicNumbers(minutesUntilMaghrib)} دقيقة على أذان المغرب — أكثر من الدعاء`
      : '«إن من أفضل أيامكم يوم الجمعة، فأكثروا عليّ من الصلاة فيه»';

  const tabsSwitcher = (
    <div
      role="tablist"
      aria-label="أقسام سنن الجمعة"
      className="grid grid-cols-2 gap-1.5 p-1 rounded-[var(--radius-row)] bg-surface-raised border border-line"
    >
      <button
        role="tab"
        type="button"
        id="friday-tab-sunnah"
        aria-selected={activeTab === 'sunnah'}
        aria-controls="friday-panel-sunnah"
        onClick={() => setActiveTab('sunnah')}
        className={`min-h-10 px-3 py-1.5 rounded-lg text-xs font-extrabold flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
          activeTab === 'sunnah'
            ? 'bg-surface-card text-accent-text shadow-xs border border-line'
            : 'text-text-secondary hover:text-text-primary border border-transparent'
        }`}
      >
        <BookOpen className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span>السنن والكهف</span>
        <span className="text-[11px] font-bold tabular-nums opacity-80">
          {toArabicNumbers(completedCount)}/{toArabicNumbers(totalCount)}
        </span>
      </button>

      <button
        role="tab"
        type="button"
        id="friday-tab-dua"
        aria-selected={activeTab === 'dua'}
        aria-controls="friday-panel-dua"
        onClick={() => setActiveTab('dua')}
        className={`min-h-10 px-3 py-1.5 rounded-lg text-xs font-extrabold flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap relative ${
          activeTab === 'dua'
            ? isHourOfAcceptanceTime
              ? 'bg-gold/15 text-gold-text shadow-xs border border-gold/40'
              : 'bg-surface-card text-accent-text shadow-xs border border-line'
            : 'text-text-secondary hover:text-text-primary border border-transparent'
        }`}
      >
        <HeartHandshake className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span>الصلاة والدعاء</span>
        {isHourOfAcceptanceTime ? (
          <span
            className="w-2 h-2 rounded-full bg-gold shrink-0"
            aria-label="ساعة الاستجابة نشطة الآن"
          />
        ) : salawatCount > 0 ? (
          <span className="text-[11px] font-bold tabular-nums opacity-80">
            {toArabicNumbers(salawatCount)}
          </span>
        ) : null}
      </button>
    </div>
  );

  const tabBody = (
    <>
      {activeTab === 'sunnah' ? (
        <div
          role="tabpanel"
          id="friday-panel-sunnah"
          aria-labelledby="friday-tab-sunnah"
          className="space-y-4"
        >
          <FridayKahfCard
            isKahfRead={!!checklist['kahf']}
            onToggleKahf={() => onToggleCheck('kahf')}
            onNavigateTab={handleNavigate}
          />
          <FridaySunnahChecklist
            checklist={checklist}
            onToggleCheck={onToggleCheck}
          />
        </div>
      ) : (
        <div
          role="tabpanel"
          id="friday-panel-dua"
          aria-labelledby="friday-tab-dua"
          className="space-y-4"
        >
          {isAfternoonPhase ? (
            <>
              <FridayHourOfDuaAlert isHourOfAcceptanceTime={isHourOfAcceptanceTime} />
              <FridaySalawatCounter
                salawatCount={salawatCount}
                salawatGoal={salawatGoal}
                setSalawatGoal={setSalawatGoal}
                onIncrementSalawat={onIncrementSalawat}
                onResetSalawat={onResetSalawat}
                encouragementText={getEncouragement()}
              />
            </>
          ) : (
            <>
              <FridaySalawatCounter
                salawatCount={salawatCount}
                salawatGoal={salawatGoal}
                setSalawatGoal={setSalawatGoal}
                onIncrementSalawat={onIncrementSalawat}
                onResetSalawat={onResetSalawat}
                encouragementText={getEncouragement()}
              />
              <FridayHourOfDuaAlert isHourOfAcceptanceTime={isHourOfAcceptanceTime} />
            </>
          )}
        </div>
      )}
    </>
  );

  if (variant === 'modal') {
    if (!isOpen) return null;

    return (
      <div
        role="dialog"
        aria-modal="true"
        aria-label={headerTitle}
        dir="rtl"
        className="fixed inset-0 z-50 bg-black/65 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
        onClick={onClose}
      >
        <div
          id="friday-mode-root"
          onClick={(e) => e.stopPropagation()}
          className="w-full sm:max-w-lg max-h-[88dvh] rounded-t-[24px] sm:rounded-[var(--radius-card)] border border-line bg-surface-card text-text-primary shadow-2xl flex flex-col overflow-hidden hemmaty-page-enter-up"
        >
          {/* Sticky Header with canonical backdrop image */}
          <div className="relative overflow-hidden border-b border-line px-4 pt-2.5 pb-3.5 sm:px-5 sm:pt-4 sm:pb-4 space-y-3 shrink-0">
            <div className="absolute inset-0 select-none opacity-15 dark:opacity-20 pointer-events-none overflow-hidden shrink-0">
              <img
                src={fridayBackdrop}
                alt="خلفية المسجد يوم الجمعة"
                className="w-full h-full object-cover object-center"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-surface-card via-surface-card/75 to-surface-card/30" />
            </div>

            {/* Mobile sheet handle */}
            <div className="relative z-10 flex justify-center sm:hidden" aria-hidden="true">
              <span className="w-10 h-1 rounded-full bg-text-muted/35" />
            </div>

            <div className="relative z-10 flex items-start justify-between gap-2.5">
              <div className="flex items-start gap-2.5 min-w-0">
                <div
                  className={`w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 ${
                    isHourOfAcceptanceTime
                      ? 'bg-gold/15 border-gold/35 text-gold-text'
                      : 'bg-accent/12 border-accent/25 text-accent-text'
                  }`}
                >
                  <Sparkles className="w-4.5 h-4.5" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-base font-extrabold text-text-primary leading-tight">
                    {headerTitle}
                  </h3>
                  <p className="text-xs text-text-secondary font-medium mt-0.5 leading-snug">
                    {headerSubtitle}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={onToggleSound}
                  aria-label={soundEnabled ? 'كتم التنبيهات الصوتية' : 'تفعيل التنبيهات الصوتية'}
                  title={soundEnabled ? 'كتم التنبيهات الصوتية' : 'تفعيل التنبيهات الصوتية'}
                  className="w-9 h-9 rounded-xl bg-surface-raised border border-line text-text-secondary hover:text-text-primary flex items-center justify-center transition-colors cursor-pointer shrink-0"
                >
                  {soundEnabled ? (
                    <Volume2 className="w-4 h-4 text-accent-text" />
                  ) : (
                    <VolumeX className="w-4 h-4 text-text-muted" />
                  )}
                </button>
                {onClose && (
                  <button
                    type="button"
                    onClick={onClose}
                    aria-label="إغلاق نافذة سنن الجمعة"
                    className="w-9 h-9 rounded-xl bg-surface-raised border border-line text-text-secondary hover:text-text-primary flex items-center justify-center transition-colors cursor-pointer shrink-0"
                  >
                    <X className="w-4 h-4" aria-hidden="true" />
                  </button>
                )}
              </div>
            </div>

            <div className="relative z-10">{tabsSwitcher}</div>
          </div>

          {/* Scrollable Body */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-5">{tabBody}</div>
        </div>
      </div>
    );
  }

  // Backward-compatible inline mode
  return (
    <div
      id="friday-mode-root"
      dir="rtl"
      className="rounded-[var(--radius-card)] p-5 sm:p-6 border border-line bg-surface-card text-text-primary relative overflow-hidden transition-colors space-y-4"
    >
      {/* Background Decorative Image adhering to AGENTS.md canonical asset rules */}
      <div className="absolute inset-0 select-none opacity-10 dark:opacity-15 pointer-events-none overflow-hidden shrink-0">
        <img
          src={fridayBackdrop}
          alt="خلفية المسجد يوم الجمعة"
          className="w-full h-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-surface-card via-surface-card/70 to-transparent" />
      </div>

      {/* Header */}
      <div className="relative z-10 flex justify-between items-start gap-3 pb-3 border-b border-line">
        <div className="flex items-start gap-3 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-accent/10 border border-accent/25 text-accent-text flex items-center justify-center shrink-0">
            <Sparkles className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <h3 className="text-base sm:text-lg font-extrabold text-text-primary leading-tight">
              {headerTitle}
            </h3>
            <p className="text-xs text-text-secondary font-medium mt-1 leading-relaxed">
              {headerSubtitle}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onToggleSound}
          aria-label={soundEnabled ? 'كتم التنبيهات الصوتية' : 'تفعيل التنبيهات الصوتية'}
          title={soundEnabled ? 'كتم التنبيهات الصوتية' : 'تفعيل التنبيهات الصوتية'}
          className="w-10 h-10 rounded-xl bg-surface-raised border border-line text-text-secondary hover:text-text-primary flex items-center justify-center transition-colors cursor-pointer shrink-0"
        >
          {soundEnabled ? (
            <Volume2 className="w-4 h-4 text-accent-text" />
          ) : (
            <VolumeX className="w-4 h-4 text-text-muted" />
          )}
        </button>
      </div>

      <div className="relative z-10">{tabsSwitcher}</div>
      <div className="relative z-10">{tabBody}</div>
    </div>
  );
}
