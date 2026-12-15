/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Sparkles } from 'lucide-react';
import { QuranKhatma, QuranSession } from '../types';
import MemorizationTab from './quran/MemorizationTab';
import QuranHistoryTab from './quran/QuranHistoryTab';
import { KhatmaMainTab } from './quran/KhatmaMainTab';
import { QuranModalsContainer } from './quran/QuranModalsContainer';
import { useQuranTrackerLogic } from './quran/useQuranTrackerLogic';

interface QuranTrackerProps {
  khatmat: QuranKhatma[];
  setKhatmat: React.Dispatch<React.SetStateAction<QuranKhatma[]>>;
  quranSessions: QuranSession[];
  setQuranSessions: React.Dispatch<React.SetStateAction<QuranSession[]>>;
  annualKhatmaGoal?: number;
  setAnnualKhatmaGoal?: (goal: number) => void;
}

export default function QuranTracker({
  khatmat,
  setKhatmat,
  quranSessions,
  setQuranSessions,
  annualKhatmaGoal: propAnnualGoal = 12,
  setAnnualKhatmaGoal: propSetAnnualGoal,
}: QuranTrackerProps) {
  const logic = useQuranTrackerLogic({
    khatmat,
    setKhatmat,
    quranSessions,
    setQuranSessions,
    propAnnualGoal,
    propSetAnnualGoal,
  });

  return (
    <div id="quran-tracker-root" className="space-y-5 text-right" dir="rtl">
      {/* CENTER TOP HEADER BAR & UNIFIED SEGMENTED TABS */}
      <div className="flex items-center justify-between gap-2">
        <div
          role="tablist"
          aria-label="أقسام القرآن الكريم"
          className="flex flex-1 items-center gap-1 p-1 bg-surface-raised border border-line rounded-[var(--radius-row)]"
        >
          {[
            { id: 'khatma' as const, label: 'الختمة' },
            { id: 'memorization' as const, label: 'الحفظ والمراجعة' },
            { id: 'history' as const, label: 'السجل' },
          ].map((tab) => {
            const active = logic.activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => logic.setActiveTab(tab.id)}
                className={`flex-1 min-h-10 py-2 px-2.5 text-xs font-black rounded-lg transition-all cursor-pointer whitespace-nowrap border ${
                  active
                    ? 'bg-surface-card text-accent-text border-line shadow-xs'
                    : 'border-transparent text-text-muted hover:text-text-primary'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Standalone Button: Verse Card Maker */}
        <button
          type="button"
          onClick={() => logic.setShowVerseCardMaker(true)}
          className="min-h-11 py-2 px-3 bg-gold/10 hover:bg-gold/20 text-gold-text border border-gold/30 rounded-[var(--radius-row)] text-xs font-black flex items-center gap-1.5 transition-all cursor-pointer shrink-0"
          aria-label="صانع البطاقات"
        >
          <Sparkles className="w-4 h-4 shrink-0" />
          <span className="hidden sm:inline">صانع البطاقات</span>
        </button>
      </div>

      {/* ==================== TAB CONTENT WITH SMOOTH TRANSITIONS ==================== */}
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={logic.activeTab}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
        >
          {logic.activeTab === 'khatma' && (
            <KhatmaMainTab
              currentHijriYear={logic.currentHijriYear}
              annualGoal={logic.annualGoal}
              currentYearKhatmatCount={logic.currentYearKhatmatCount}
              previousHijriYears={logic.previousHijriYears}
              khatmatByHijriYear={logic.khatmatByHijriYear}
              onOpenGoalModal={() => {
                logic.setGoalInput(logic.annualGoal);
                logic.setShowGoalModal(true);
              }}
              activeKhatma={logic.activeKhatma}
              setKhatmat={setKhatmat}
              quranSessions={quranSessions}
              setQuranSessions={setQuranSessions}
              onOpenAddKhatma={() => logic.setShowAddKhatma(true)}
              onOpenUpdatePage={(khatmaId, currentPage) => {
                logic.setUpdatingKhatmaId(khatmaId);
                logic.setNewPageVal(currentPage);
              }}
              onOpenCatchUpModal={() => logic.setShowCatchUpModal(true)}
              showCatchUpSuccessToast={logic.showCatchUpSuccessToast}
              setShowCatchUpSuccessToast={logic.setShowCatchUpSuccessToast}
              setPendingUserChoiceKhatma={logic.setPendingUserChoiceKhatma}
              setCelebrationKhatma={logic.setCelebrationKhatma}
            />
          )}

          {logic.activeTab === 'memorization' && (
            <MemorizationTab
              quranSessions={quranSessions}
              setQuranSessions={setQuranSessions}
              juzProgressList={logic.juzProgressList}
              setJuzProgressList={logic.setJuzProgressList}
              routines={logic.routines}
              setRoutines={logic.setRoutines}
            />
          )}

          {logic.activeTab === 'history' && (
            <QuranHistoryTab
              quranSessions={quranSessions}
              setQuranSessions={setQuranSessions}
            />
          )}
        </motion.div>
      </AnimatePresence>

      {/* ALL MODALS & CELEBRATIONS */}
      <QuranModalsContainer
        showGoalModal={logic.showGoalModal}
        onCloseGoalModal={() => logic.setShowGoalModal(false)}
        currentHijriYear={logic.currentHijriYear}
        goalInput={logic.goalInput}
        setGoalInput={logic.setGoalInput}
        onSaveGoal={logic.handleSaveGoal}
        showAddKhatma={logic.showAddKhatma}
        onCloseAddKhatma={() => logic.setShowAddKhatma(false)}
        khatmaName={logic.khatmaName}
        setKhatmaName={logic.setKhatmaName}
        durationDays={logic.durationDays}
        setDurationDays={logic.setDurationDays}
        onCreateKhatma={logic.handleCreateKhatma}
        updatingKhatmaId={logic.updatingKhatmaId}
        onCloseUpdatePage={() => logic.setUpdatingKhatmaId(null)}
        newPageVal={logic.newPageVal}
        setNewPageVal={logic.setNewPageVal}
        onUpdatePage={logic.handleUpdatePage}
        showCatchUpModal={logic.showCatchUpModal}
        onCloseCatchUpModal={() => logic.setShowCatchUpModal(false)}
        activeKhatma={logic.activeKhatma}
        onApplyExtendDays={(addDays) => {
          if (logic.activeKhatma) {
            setKhatmat((prev) =>
              prev.map((k) => (k.id === logic.activeKhatma?.id ? { ...k, durationDays: k.durationDays + addDays } : k))
            );
            logic.setShowCatchUpSuccessToast(true);
            logic.setShowCatchUpModal(false);
          }
        }}
        celebrationKhatma={logic.celebrationKhatma}
        onCloseCelebration={() => logic.setCelebrationKhatma(null)}
        onShareKhatma={() => {
          logic.setCelebrationKhatma(null);
          logic.setShowVerseCardMaker(true);
        }}
        pendingUserChoiceKhatma={logic.pendingUserChoiceKhatma}
        onChooseYear={(chosenYr) => {
          if (logic.pendingUserChoiceKhatma) {
            setKhatmat((prev) =>
              prev.map((k) =>
                k.id === logic.pendingUserChoiceKhatma?.khatma.id ? { ...k, attributedHijriYear: chosenYr } : k
              )
            );
            logic.setPendingUserChoiceKhatma(null);
          }
        }}
        showVerseCardMaker={logic.showVerseCardMaker}
        onCloseVerseCardMaker={() => logic.setShowVerseCardMaker(false)}
      />
    </div>
  );
}
