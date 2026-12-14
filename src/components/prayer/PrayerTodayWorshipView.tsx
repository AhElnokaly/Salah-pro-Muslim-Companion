import React from 'react';
import { Sparkles, AlertTriangle, Clock } from 'lucide-react';
import { AppSettings, PrayerLog, PrayerName, PrayerStatus } from '../../types';
import { toArabicNumbers } from '../../utils/hijri';
import type { ProhibitedPrayerWindow } from '../../utils/prohibitedPrayerWindows';
import { FIVE_DAILY_PRAYERS } from './prayerUtils';
import PrayerDayNavigationHeader from './PrayerDayNavigationHeader';
import DailyPrayerCard from './DailyPrayerCard';
import NafilahWorshipCards from './NafilahWorshipCards';

interface PrayerTodayWorshipViewProps {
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
  onOpenQada?: () => void;
}

export const PrayerTodayWorshipView: React.FC<PrayerTodayWorshipViewProps> = ({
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
  activeProhibitedWindow,
  onNavigateTab,
  onOpenQada,
}) => {
  // Calculate total sunnahs prayed on selected date
  const duhaRakahs = dayLogs['Duha']?.status === 'A' ? (dayLogs['Duha']?.extraRakahs || 0) : 0;
  const qiyamRakahs = dayLogs['Qiyam']?.status === 'A' ? (dayLogs['Qiyam']?.extraRakahs || 0) : 0;
  const witrRakahs = dayLogs['Witr']?.status === 'A' ? (dayLogs['Witr']?.extraRakahs || 0) : 0;

  const totalSunnahsToday = FIVE_DAILY_PRAYERS.reduce((sum, p) => {
    const log = dayLogs[p];
    return sum + (log?.sunnahBefore || 0) + (log?.sunnahAfter || 0);
  }, 0) + duhaRakahs + qiyamRakahs + witrRakahs;

  const getStatusBtnClass = (prayer: PrayerName, status: PrayerStatus) => {
    const currentStatus = dayLogs[prayer]?.status;
    const isSelected = currentStatus === status;

    if (status === 'A') {
      return isSelected 
        ? 'bg-accent text-white border-accent font-black shadow-xs' 
        : 'bg-accent/5 hover:bg-accent/10 text-accent-text border-accent/25';
    }
    if (status === 'B') {
      return isSelected 
        ? 'bg-gold text-surface-page border-gold font-black shadow-xs' 
        : 'bg-gold/5 hover:bg-gold/10 text-gold-text border-gold/25';
    }
    if (status === 'D') {
      return isSelected 
        ? 'bg-danger text-white border-danger font-black shadow-xs' 
        : 'bg-danger/5 hover:bg-danger/10 text-danger border-danger/25';
    }
    if (status === 'E') {
      return isSelected 
        ? 'bg-info text-surface-page border-info font-black shadow-xs' 
        : 'bg-info/5 hover:bg-info/10 text-info border-info/25';
    }
    return '';
  };

  return (
    <div className="space-y-5">
      {/* Day Navigation Header (أسهم التنقل بين الأيام) */}
      <PrayerDayNavigationHeader
        selectedDateOffset={selectedDateOffset}
        setSelectedDateOffset={setSelectedDateOffset}
        targetDate={targetDate}
        hijri={hijri}
        setLogSuccessMessage={setLogSuccessMessage}
      />

      {/* Prohibited Prayer Window Sharia Alert Banner (for Today) */}
      {selectedDateOffset === 0 && activeProhibitedWindow && (
        <div
          role="status"
          className="bg-danger/10 border border-danger/35 rounded-[var(--radius-card)] p-4 space-y-2.5 text-right"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-[var(--radius-row)] bg-danger/15 text-danger flex items-center justify-center shrink-0">
                <AlertTriangle className="w-4.5 h-4.5" />
              </div>
              <div className="space-y-0.5 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h4 className="text-xs sm:text-sm font-black text-danger">
                    {activeProhibitedWindow.title}
                  </h4>
                  <span className="text-[10px] font-black text-danger bg-danger/15 border border-danger/25 px-2 py-0.5 rounded-md whitespace-nowrap">
                    {activeProhibitedWindow.badgeText}
                  </span>
                </div>
                <p className="text-[11px] text-text-secondary leading-relaxed font-semibold">
                  {activeProhibitedWindow.subtitle}
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap pt-1">
            {onNavigateTab && (
              <button
                type="button"
                onClick={() => onNavigateTab(activeProhibitedWindow.actionTab)}
                className="py-2 px-3 min-h-[36px] bg-danger/15 hover:bg-danger/25 text-danger border border-danger/30 rounded-[var(--radius-row)] text-[11px] font-black cursor-pointer transition-colors whitespace-nowrap"
              >
                {activeProhibitedWindow.actionText}
              </button>
            )}
            {onOpenQada && (
              <button
                type="button"
                onClick={onOpenQada}
                className="py-2 px-3 min-h-[36px] bg-surface-card hover:bg-surface-raised text-text-primary border border-line rounded-[var(--radius-row)] text-[11px] font-black cursor-pointer transition-colors flex items-center gap-1.5 whitespace-nowrap"
              >
                <Clock className="w-3.5 h-3.5 text-gold-text shrink-0" />
                <span>قضاء الفوائت (جائز في كل وقت)</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* Hadith Quote Card */}
      <div className="bg-surface-card border border-line p-4 rounded-[var(--radius-card)] space-y-2.5 text-right shadow-xs">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-gold/15 text-gold-text flex items-center justify-center shrink-0">
            <Sparkles className="w-4 h-4" />
          </div>
          <span className="text-xs font-black text-gold-text">فضل الرواتب والسنن:</span>
        </div>
        <p className="text-[11px] text-text-secondary leading-relaxed font-semibold">
          قال رسول الله ﷺ: «مَنْ صَلَّى فِي يَوْمٍ وَلَيْلَةٍ ثِنْتَيْ عَشْرَةَ رَكْعَةً بُنِيَ لَهُ بَيْتٌ فِي الْجَنَّةِ» [رواه مسلم].
        </p>
        <div className="flex justify-between items-center pt-2.5 border-t border-line text-[11px] text-text-muted font-extrabold">
          <span>سنن الرواتب التي صليتها اليوم:</span>
          <span className="text-gold-text font-black bg-gold/15 border border-gold/25 px-2.5 py-0.5 rounded-lg whitespace-nowrap">
            {toArabicNumbers(totalSunnahsToday)} / ١٢ ركعة
          </span>
        </div>
      </div>

      {/* Interactive Player Live Subtitles Lyric Subcard */}
      {isPlaying && currentPhraseIdx !== -1 && (
        <div className="bg-surface-raised p-4 rounded-[var(--radius-card)] border border-dashed border-accent/35 text-center space-y-1">
          <span className="text-[10px] font-black text-text-muted block">يردد المذياع الآن:</span>
          <p className="text-sm font-black text-accent-text">
            {athanPhrases.filter(p => !p.isFajrOnly || currentPlayingPrayer === 'Fajr')[currentPhraseIdx]?.text}
          </p>
        </div>
      )}

      {/* Interactive Prayer Cards List */}
      <div className="space-y-4">
        {/* 1. Fajr Prayer */}
        <DailyPrayerCard
          prayer="Fajr"
          targetTimestamp={targetTimestamp}
          log={dayLogs['Fajr']}
          timeStr={times['Fajr']}
          settings={settings}
          handleLogPrayerStatus={handleLogPrayerStatus}
          handleUpdateSunnah={handleUpdateSunnah}
          getStatusBtnClass={getStatusBtnClass}
        />

        {/* 2. Duha Prayer (Sunnah) */}
        <NafilahWorshipCards
          type="duha"
          dayLogs={dayLogs}
          handleUpdateNafilah={handleUpdateNafilah}
          setShowDuhaModal={setShowDuhaModal}
          activeProhibitedWindow={selectedDateOffset === 0 ? activeProhibitedWindow : null}
          onNavigateTab={onNavigateTab}
        />

        {/* Fard Prayers (Dhuhr, Asr, Maghrib, Isha) */}
        {(['Dhuhr', 'Asr', 'Maghrib', 'Isha'] as PrayerName[]).map((prayer) => (
          <DailyPrayerCard
            key={prayer}
            prayer={prayer}
            targetTimestamp={targetTimestamp}
            log={dayLogs[prayer]}
            timeStr={times[prayer]}
            settings={settings}
            handleLogPrayerStatus={handleLogPrayerStatus}
            handleUpdateSunnah={handleUpdateSunnah}
            getStatusBtnClass={getStatusBtnClass}
          />
        ))}

        {/* 3. Qiyam al-Layl (Nafilah) */}
        <NafilahWorshipCards
          type="qiyam"
          dayLogs={dayLogs}
          handleUpdateNafilah={handleUpdateNafilah}
        />

        {/* 4. Shaf' & Witr (Nafilah) */}
        <NafilahWorshipCards
          type="witr"
          dayLogs={dayLogs}
          handleUpdateNafilah={handleUpdateNafilah}
        />
      </div>
    </div>
  );
};
