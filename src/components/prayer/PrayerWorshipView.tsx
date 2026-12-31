import React from 'react';
import { Calendar, Clock, BarChart3 } from 'lucide-react';
import { AppSettings, PrayerLog, PrayerName, PrayerStatus, VoluntaryPrayerLog } from '../../types';
import { toArabicNumbers } from '../../utils/hijri';
import type { ProhibitedPrayerWindow } from '../../utils/prohibitedPrayerWindows';
import { PrayerTodayWorshipView } from './PrayerTodayWorshipView';
import { PrayerQadaView } from './PrayerQadaView';
import { PrayerHeatmapStats } from '../PrayerHeatmapStats';

interface PrayerWorshipViewProps {
  worshipTab: 'today' | 'qada' | 'heatmap';
  setWorshipTab: (tab: 'today' | 'qada' | 'heatmap') => void;
  // Today view props
  selectedDateOffset: number;
  setSelectedDateOffset: React.Dispatch<React.SetStateAction<number>>;
  targetDate: Date;
  hijri: {
    day: number;
    month: number;
    year: number;
    monthName: string;
    fullString: string;
  };
  targetTimestamp: number;
  dayLogs: Record<string, PrayerLog>;
  times: Record<PrayerName, string>;
  settings: AppSettings;
  handleLogPrayerStatus: (prayer: PrayerName, status: PrayerStatus) => void;
  handleUpdateSunnah: (prayer: PrayerName, type: 'before' | 'after', amount: number) => void;
  handleUpdateNafilah: (prayerKey: 'Duha' | 'Qiyam' | 'Witr', rakahs: number) => void;
  setShowDuhaModal: (show: boolean) => void;
  setLogSuccessMessage: (msg: string) => void;
  isPlaying: boolean;
  currentPhraseIdx: number;
  athanPhrases: { text: string; duration: number; isFajrOnly?: boolean }[];
  currentPlayingPrayer: PrayerName | null;
  activeProhibitedWindow?: ProhibitedPrayerWindow | null;
  onNavigateTab?: (tab: string, subTab?: string) => void;
  // Qada view props
  totalQadaCount: number;
  handleAddFullDayQada: () => void;
  handleResetAllQada: () => void;
  showResetQadaConfirm?: boolean;
  onCancelResetQada?: () => void;
  onConfirmResetQada?: () => void;
  qadaPace: number;
  setQadaPace: (pace: number) => void;
  qadaCounts: Record<PrayerName, number>;
  handlePerformQada: (prayer: PrayerName) => void;
  handleAddManualQada: (prayer: PrayerName) => void;
  // Heatmap view props
  prayerLogs: Record<string, Record<string, PrayerLog>>;
  voluntaryPrayerLogs?: VoluntaryPrayerLog[];
}

export const PrayerWorshipView: React.FC<PrayerWorshipViewProps> = ({
  worshipTab,
  setWorshipTab,
  selectedDateOffset,
  setSelectedDateOffset,
  targetDate,
  hijri,
  targetTimestamp,
  dayLogs,
  times,
  settings,
  handleLogPrayerStatus,
  handleUpdateSunnah,
  handleUpdateNafilah,
  setShowDuhaModal,
  setLogSuccessMessage,
  isPlaying,
  currentPhraseIdx,
  athanPhrases,
  currentPlayingPrayer,
  activeProhibitedWindow = null,
  onNavigateTab,
  totalQadaCount,
  handleAddFullDayQada,
  handleResetAllQada,
  showResetQadaConfirm = false,
  onCancelResetQada,
  onConfirmResetQada,
  qadaPace,
  setQadaPace,
  qadaCounts,
  handlePerformQada,
  handleAddManualQada,
  prayerLogs,
  voluntaryPrayerLogs,
}) => {
  return (
    <div className="space-y-5">
      {/* Sub-Navigation for Worship */}
      <div
        role="tablist"
        aria-label="تبويبات سجل الصلاة والعبادة"
        className="flex bg-surface-raised p-1.5 rounded-[var(--radius-card)] border border-line gap-1 text-xs font-bold"
      >
        <button
          type="button"
          role="tab"
          aria-selected={worshipTab === 'today'}
          aria-label="عرض سجل اليوم والسنن"
          onClick={() => setWorshipTab('today')}
          className={`flex-1 py-2.5 px-2 min-h-[40px] rounded-[var(--radius-row)] transition-all flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap border ${
            worshipTab === 'today'
              ? 'bg-surface-card text-accent-text border-line shadow-xs font-black'
              : 'border-transparent text-text-muted hover:text-text-primary'
          }`}
        >
          <Calendar className="w-3.5 h-3.5 shrink-0" />
          <span>اليوم والسنن</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={worshipTab === 'qada'}
          aria-label={`عرض سجل الفوائت وقضائها${totalQadaCount > 0 ? ` (${toArabicNumbers(totalQadaCount)} صلاة متبقية)` : ''}`}
          onClick={() => setWorshipTab('qada')}
          className={`flex-1 py-2.5 px-2 min-h-[40px] rounded-[var(--radius-row)] transition-all flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap border relative ${
            worshipTab === 'qada'
              ? 'bg-surface-card text-gold-text border-line shadow-xs font-black'
              : 'border-transparent text-text-muted hover:text-text-primary'
          }`}
        >
          <Clock className="w-3.5 h-3.5 shrink-0" />
          <span>الفوائت وقضائها</span>
          {totalQadaCount > 0 && (
            <span className="min-w-[18px] h-[18px] px-1 rounded-full bg-danger text-white text-[10px] flex items-center justify-center font-mono font-black">
              {toArabicNumbers(totalQadaCount)}
            </span>
          )}
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={worshipTab === 'heatmap'}
          aria-label="عرض خريطة الالتزام البيانية"
          onClick={() => setWorshipTab('heatmap')}
          className={`flex-1 py-2.5 px-2 min-h-[40px] rounded-[var(--radius-row)] transition-all flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap border ${
            worshipTab === 'heatmap'
              ? 'bg-surface-card text-accent-text border-line shadow-xs font-black'
              : 'border-transparent text-text-muted hover:text-text-primary'
          }`}
        >
          <BarChart3 className="w-3.5 h-3.5 shrink-0" />
          <span>خريطة الالتزام</span>
        </button>
      </div>

      {/* SubTab 1: Today Worship View */}
      {worshipTab === 'today' && (
        <PrayerTodayWorshipView
          selectedDateOffset={selectedDateOffset}
          setSelectedDateOffset={setSelectedDateOffset}
          targetDate={targetDate}
          hijri={hijri}
          targetTimestamp={targetTimestamp}
          dayLogs={dayLogs}
          times={times}
          settings={settings}
          handleLogPrayerStatus={handleLogPrayerStatus}
          handleUpdateSunnah={handleUpdateSunnah}
          handleUpdateNafilah={handleUpdateNafilah}
          setShowDuhaModal={setShowDuhaModal}
          setLogSuccessMessage={setLogSuccessMessage}
          isPlaying={isPlaying}
          currentPhraseIdx={currentPhraseIdx}
          athanPhrases={athanPhrases}
          currentPlayingPrayer={currentPlayingPrayer}
          activeProhibitedWindow={activeProhibitedWindow}
          onNavigateTab={onNavigateTab}
          onOpenQada={() => setWorshipTab('qada')}
        />
      )}

      {/* SubTab 2: Qada Missed Prayers View */}
      {worshipTab === 'qada' && (
        <PrayerQadaView
          totalQadaCount={totalQadaCount}
          handleAddFullDayQada={handleAddFullDayQada}
          handleResetAllQada={handleResetAllQada}
          showResetQadaConfirm={showResetQadaConfirm}
          onCancelResetQada={onCancelResetQada}
          onConfirmResetQada={onConfirmResetQada}
          qadaPace={qadaPace}
          setQadaPace={setQadaPace}
          qadaCounts={qadaCounts}
          handlePerformQada={handlePerformQada}
          handleAddManualQada={handleAddManualQada}
        />
      )}

      {/* SubTab 3: Prayer Heatmap & Monthly Commitment View */}
      {worshipTab === 'heatmap' && (
        <div className="space-y-4">
          <PrayerHeatmapStats 
            prayerLogs={prayerLogs} 
            voluntaryPrayerLogs={voluntaryPrayerLogs} 
          />
        </div>
      )}
    </div>
  );
};
