/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import {
  Moon,
  CheckCircle2,
  Maximize2,
  Sparkles,
  BookHeart,
  NotebookPen,
} from 'lucide-react';
import { AppSettings, PrayerLog, AlarmConfig, VoluntaryPrayerLog } from '../types';
import { calculatePrayerTimes, parseTimeToMinutes, getTimezoneOffsetForLocation } from '../utils/prayerCalc';
import { toArabicNumbers, getHijriDate } from '../utils/hijri';
import { trackFeatureCompletion } from '../utils/analyticsStorage';
import { safeSetItem, safeSetJSON, safeGetItem, safeGetJSON } from '../utils/storage';
import { formatDateKey } from '../utils/prayerDayBoundary';
import { updateNafilah } from '../domain/worshipLogging';
import {
  QIYAM_DUAS,
  QiyamJournalEntry,
  KhushuStepItem,
} from './khushu/khushuConstants';
import { useKhushuAudio } from './khushu/useKhushuAudio';
import { calculateNightThirds } from './khushu/nightCalcUtils';
import { KhushuFocusModeModal } from './khushu/KhushuFocusModeModal';
import { KhushuNightCalculatorCard } from './khushu/KhushuNightCalculatorCard';
import { KhushuDailyLogCard } from './khushu/KhushuDailyLogCard';
import { KhushuGuidelinesCard } from './khushu/KhushuGuidelinesCard';
import { KhushuSurahsCard } from './khushu/KhushuSurahsCard';
import { KhushuDuasCard } from './khushu/KhushuDuasCard';
import { KhushuGuidesAndJournal } from './khushu/KhushuGuidesAndJournal';

export interface ApplyQiyamLogParams {
  qCount: number;
  wCount: number;
  khushuRating: number;
  surahsRead: string;
  dateStr: string;
}

export function applyQiyamLogUpdate(
  currentState: {
    prayerLogs: Record<string, Record<string, PrayerLog>>;
    voluntaryPrayerLogs: VoluntaryPrayerLog[];
  },
  params: ApplyQiyamLogParams
): {
  ok: boolean;
  prayerLogs: Record<string, Record<string, PrayerLog>>;
  voluntaryPrayerLogs: VoluntaryPrayerLog[];
} {
  const res = updateNafilah(
    {
      prayerLogs: currentState.prayerLogs,
      voluntaryPrayerLogs: currentState.voluntaryPrayerLogs,
    },
    params.dateStr,
    {
      type: 'Qiyam',
      rakahs: params.qCount,
      todayStr: params.dateStr,
    }
  );

  if (!res.ok) {
    return {
      ok: false,
      prayerLogs: currentState.prayerLogs,
      voluntaryPrayerLogs: currentState.voluntaryPrayerLogs,
    };
  }

  const dayLogs = res.state.prayerLogs[params.dateStr] || {};
  const qiyamEntry = dayLogs['Qiyam'];
  const nextPrayerLogs = qiyamEntry
    ? {
        ...res.state.prayerLogs,
        [params.dateStr]: {
          ...dayLogs,
          Qiyam: {
            ...qiyamEntry,
            notes: `قيام: ${params.qCount} ركعات، وتر: ${params.wCount} ركعات. الخشوع: ${params.khushuRating}/5. السور: ${params.surahsRead || 'لم تحدد'}`,
          },
        },
      }
    : res.state.prayerLogs;

  return {
    ok: true,
    prayerLogs: nextPrayerLogs,
    voluntaryPrayerLogs:
      res.state.voluntaryPrayerLogs ?? currentState.voluntaryPrayerLogs,
  };
}

interface KhushuQiyamTrackerProps {
  settings: AppSettings;
  prayerLogs: Record<string, Record<string, PrayerLog>>;
  setPrayerLogs: React.Dispatch<React.SetStateAction<Record<string, Record<string, PrayerLog>>>>;
  voluntaryPrayerLogs?: VoluntaryPrayerLog[];
  setVoluntaryPrayerLogs?: React.Dispatch<React.SetStateAction<VoluntaryPrayerLog[]>>;
  setCustomAlarms?: React.Dispatch<React.SetStateAction<AlarmConfig[]>>;
  onNavigateTab?: (tab: string) => void;
}

export default function KhushuQiyamTracker({
  settings,
  prayerLogs,
  setPrayerLogs,
  voluntaryPrayerLogs = [],
  setVoluntaryPrayerLogs,
  setCustomAlarms,
}: KhushuQiyamTrackerProps) {
  const [currentTime, setCurrentTime] = useState(new Date());
  const [activeSubTab, setActiveSubTab] = useState<'night' | 'khushu' | 'journal'>('night');
  const [copiedDuaId, setCopiedDuaId] = useState<string | null>(null);
  const [logSuccessMsg, setLogSuccessMsg] = useState<string>('');

  const [isFocusModeActive, setIsFocusModeActive] = useState<boolean>(false);
  const [liveRakahCounter, setLiveRakahCounter] = useState<number>(2);
  const [selectedFocusDua, setSelectedFocusDua] = useState<string>(QIYAM_DUAS[1].arabic);

  const [stepCategoryFilter, setStepCategoryFilter] = useState<'all' | 'preparation' | 'during' | 'post'>('all');
  const [selectedStepDetail, setSelectedStepDetail] = useState<KhushuStepItem | null>(null);

  const [completedKhushuSteps, setCompletedKhushuSteps] = useState<Set<string>>(() => {
    try {
      const saved = safeGetJSON<string[]>('khushu_completed_steps', []);
      return new Set(saved);
    } catch {
      return new Set();
    }
  });

  const [khushuResetMode, setKhushuResetMode] = useState<'prayer' | 'daily'>(() => {
    return (safeGetItem('khushu_reset_mode') as 'prayer' | 'daily') || 'prayer';
  });

  const [qiyamRakahs, setQiyamRakahs] = useState<number>(2);
  const [witrRakahs, setWitrRakahs] = useState<number>(1);
  const [khushuRating, setKhushuRating] = useState<number>(5);
  const [surahsRead, setSurahsRead] = useState<string>('');
  const [personalNotes, setPersonalNotes] = useState<string>('');

  const [duaCategoryFilter, setDuaCategoryFilter] = useState<'all' | 'istiftah' | 'qunut' | 'istighfar' | 'munajat'>('all');

  const { activeAmbient, playAmbientAudio, stopAmbientAudio } = useKhushuAudio();

  const [qiyamJournalHistory, setQiyamJournalHistory] = useState<QiyamJournalEntry[]>(() => {
    try {
      return safeGetJSON<QiyamJournalEntry[]>('qiyam_journal_history', []);
    } catch {
      return [];
    }
  });

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    try {
      safeSetJSON('khushu_completed_steps', Array.from(completedKhushuSteps));
    } catch (e) {
      console.error(e);
    }
  }, [completedKhushuSteps]);

  const handleModeChange = (mode: 'prayer' | 'daily') => {
    setKhushuResetMode(mode);
    safeSetItem('khushu_reset_mode', mode);
  };

  const handleResetKhushuSteps = () => {
    setCompletedKhushuSteps(new Set());
    safeSetJSON('khushu_completed_steps', []);
  };

  const getTimesForDate = (date: Date) => {
    const tzOffset = getTimezoneOffsetForLocation(date, settings.timezoneId);
    return calculatePrayerTimes(
      date,
      settings.latitude,
      settings.longitude,
      tzOffset,
      settings.calcMethod,
      settings.madhab,
      settings.prayerOffsets || {}
    );
  };

  useEffect(() => {
    const todayKey = formatDateKey(currentTime);
    const lastResetDate = safeGetItem('khushu_last_reset_date');
    const lastResetPrayer = safeGetItem('khushu_last_reset_prayer');

    if (khushuResetMode === 'daily') {
      if (lastResetDate !== todayKey) {
        setCompletedKhushuSteps(new Set());
        safeSetItem('khushu_last_reset_date', todayKey);
      }
    } else if (khushuResetMode === 'prayer') {
      const todayTimes = getTimesForDate(currentTime);
      const nowMinutes = currentTime.getHours() * 60 + currentTime.getMinutes();

      const prayerOrder = [
        { name: 'Fajr', time: parseTimeToMinutes(todayTimes.Fajr) },
        { name: 'Dhuhr', time: parseTimeToMinutes(todayTimes.Dhuhr) },
        { name: 'Asr', time: parseTimeToMinutes(todayTimes.Asr) },
        { name: 'Maghrib', time: parseTimeToMinutes(todayTimes.Maghrib) },
        { name: 'Isha', time: parseTimeToMinutes(todayTimes.Isha) },
      ];

      let currentActivePrayer = 'Isha';
      for (let i = prayerOrder.length - 1; i >= 0; i--) {
        if (nowMinutes >= prayerOrder[i].time) {
          currentActivePrayer = prayerOrder[i].name;
          break;
        }
      }

      const compositeKey = `${todayKey}_${currentActivePrayer}`;
      if (lastResetPrayer !== compositeKey) {
        setCompletedKhushuSteps(new Set());
        safeSetItem('khushu_last_reset_prayer', compositeKey);
        safeSetItem('khushu_last_reset_date', todayKey);
      }
    }
  }, [currentTime, khushuResetMode, settings]);

  const nightCalc = calculateNightThirds(currentTime, settings);
  const hijri = getHijriDate(currentTime, settings.hijriOffset);
  const todayStr = formatDateKey(currentTime);

  const toggleKhushuStep = (id: string) => {
    setCompletedKhushuSteps((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
        trackFeatureCompletion('khushu_step');
      }
      return next;
    });
  };

  const handleCopyDua = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedDuaId(id);
    setTimeout(() => setCopiedDuaId(null), 2500);
  };

  const handleAddTahajjudAlarm = (minutesBeforeFajr: number, label: string) => {
    if (!setCustomAlarms) return;

    const todayTimes = getTimesForDate(currentTime);
    const fajrMinutes = parseTimeToMinutes(todayTimes.Fajr);
    let targetMinutes = fajrMinutes - minutesBeforeFajr;
    if (targetMinutes < 0) targetMinutes += 24 * 60;

    const h = Math.floor(targetMinutes / 60).toString().padStart(2, '0');
    const m = (targetMinutes % 60).toString().padStart(2, '0');
    const alarmTime = `${h}:${m}`;

    const newAlarm: AlarmConfig = {
      id: `tahajjud_${Date.now()}`,
      title: `منبه التهجد (${label})`,
      time: alarmTime,
      type: 'fixed',
      enabled: true,
      soundType: 'adhan',
      notifyMode: 'both',
      days: [0, 1, 2, 3, 4, 5, 6],
    };

    setCustomAlarms((prev) => [...prev, newAlarm]);
    setLogSuccessMsg(`تم ضبط منبه التهجد بنجاح في الساعة ${toArabicNumbers(alarmTime)}`);
    setTimeout(() => setLogSuccessMsg(''), 4000);
  };

  const handleSaveQiyam = (qCount: number, wCount: number) => {
    const dStr = todayStr;
    const params: ApplyQiyamLogParams = {
      qCount,
      wCount,
      khushuRating,
      surahsRead,
      dateStr: dStr,
    };

    const check = applyQiyamLogUpdate({ prayerLogs, voluntaryPrayerLogs }, params);
    if (!check.ok) return;

    setPrayerLogs((prev) => {
      const updated = applyQiyamLogUpdate({ prayerLogs: prev, voluntaryPrayerLogs }, params);
      return updated.ok ? updated.prayerLogs : prev;
    });

    if (setVoluntaryPrayerLogs) {
      setVoluntaryPrayerLogs((prevVol) => {
        const updated = applyQiyamLogUpdate({ prayerLogs, voluntaryPrayerLogs: prevVol }, params);
        return updated.ok ? updated.voluntaryPrayerLogs : prevVol;
      });
    }

    const newEntry: QiyamJournalEntry = {
      date: dStr,
      hijriDate: hijri.fullString,
      rakahs: qCount,
      witrRakahs: wCount,
      rating: khushuRating,
      surahs: surahsRead,
      notes: personalNotes,
    };

    const updatedJournal = [newEntry, ...qiyamJournalHistory.filter((e) => e.date !== dStr)];
    setQiyamJournalHistory(updatedJournal);

    try {
      safeSetJSON('qiyam_journal_history', updatedJournal);
      trackFeatureCompletion('qiyam_tracker');
      setLogSuccessMsg('تم حفظ وتوثيق قيام الليلة بنجاح! تقبل الله طاعتك');
      setTimeout(() => setLogSuccessMsg(''), 4000);
    } catch (e) {
      console.error(e);
    }
  };

  const getQiyamStats = () => {
    let qiyamDaysCount = 0;
    let totalRakahsSum = 0;

    for (let i = 0; i < 30; i++) {
      const d = new Date();
      d.setDate(currentTime.getDate() - i);
      const dStr = d.toISOString().split('T')[0];
      const log = prayerLogs[dStr];
      if (log && log['Qiyam'] && log['Qiyam'].status === 'A') {
        qiyamDaysCount++;
        totalRakahsSum += log['Qiyam'].extraRakahs || 2;
      }
    }

    return { qiyamDaysCount, totalRakahsSum };
  };

  const { qiyamDaysCount } = getQiyamStats();

  return (
    <div className="space-y-4 text-right pb-12" dir="rtl">
      {/* 1. HERO CARD & LIVE FOCUS MODE TRIGGER */}
      <div className="rounded-[var(--radius-card)] bg-surface-card p-4 sm:p-5 border border-line space-y-3.5">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-12 h-12 rounded-[var(--radius-row)] bg-info/10 text-info border border-info/25 flex items-center justify-center shrink-0">
              <Moon className="w-6 h-6" />
            </div>
            <div className="min-w-0">
              <h2 className="text-base sm:text-lg font-black text-text-primary flex items-center gap-2 flex-wrap">
                <span>الخشوع وقيام الليل والتهجد</span>
                <span className="text-xs text-gold-text font-bold">· شرف المؤمن</span>
              </h2>
              <p className="text-xs text-text-secondary font-medium">
                حاسبة ثلث الليل الآخر، وضع الخلوة والتركيز المباشر، ودليل الخشوع والمناجاة
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setIsFocusModeActive(true)}
              className="min-h-11 px-4 py-2.5 bg-accent hover:bg-accent/90 text-white font-black text-xs rounded-[var(--radius-row)] transition-colors cursor-pointer flex items-center gap-2 whitespace-nowrap"
            >
              <Maximize2 className="w-4 h-4 shrink-0" />
              <span>وضع الخلوة والتهجد الحية</span>
            </button>

            <div className="text-start bg-surface-raised px-3 py-2 rounded-[var(--radius-row)] border border-line hidden sm:block tabular-nums">
              <span className="text-xs text-accent-text font-bold block">{hijri.fullString}</span>
              <span className="text-[11px] text-text-muted font-bold">{toArabicNumbers(todayStr)}</span>
            </div>
          </div>
        </div>

        {/* Hadith Quote Banner */}
        <div className="p-4 bg-surface-raised border border-line rounded-[var(--radius-row)] space-y-1.5">
          <p className="text-xs sm:text-sm font-black text-gold-text leading-relaxed flex items-start gap-2">
            <Sparkles className="w-4 h-4 shrink-0 mt-1" />
            <span>
              «عَلَيْكُمْ بِقِيَامِ اللَّيْلِ فَإِنَّهُ دَأَبُ الصَّالِحِينَ قَبْلَكُمْ، وَقُرْبَةٌ إِلَى رَبِّكُمْ، وَمَكْفَرَةٌ لِلسَّيِّئَاتِ»
            </span>
          </p>
          <span className="text-[11px] text-text-muted block font-bold">
            [جامع الترمذي] — قيام الليل نورٌ في الوجه وسكينةٌ في القلب وطمأنينةٌ في الروح.
          </span>
        </div>
      </div>

      <KhushuFocusModeModal
        isOpen={isFocusModeActive}
        onClose={() => setIsFocusModeActive(false)}
        liveRakahCounter={liveRakahCounter}
        setLiveRakahCounter={setLiveRakahCounter}
        selectedFocusDua={selectedFocusDua}
        setSelectedFocusDua={setSelectedFocusDua}
        activeAmbient={activeAmbient}
        playAmbientAudio={playAmbientAudio}
        onSaveAndTransfer={handleSaveQiyam}
        witrRakahs={witrRakahs}
      />

      {logSuccessMsg && (
        <div className="p-3.5 bg-accent/10 border border-accent/30 text-accent-text rounded-[var(--radius-row)] text-xs font-black flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{logSuccessMsg}</span>
        </div>
      )}

      {/* Segmented Navigation Tabs */}
      <div
        role="tablist"
        aria-label="أقسام الخشوع وقيام الليل"
        className="flex items-center gap-1 p-1 bg-surface-raised border border-line rounded-[var(--radius-row)]"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeSubTab === 'night'}
          onClick={() => setActiveSubTab('night')}
          className={`flex-1 min-h-10 py-2 px-2 rounded-lg text-xs font-black transition-all cursor-pointer flex items-center justify-center gap-1.5 whitespace-nowrap border ${
            activeSubTab === 'night'
              ? 'bg-surface-card text-accent-text border-line shadow-xs'
              : 'border-transparent text-text-muted hover:text-text-primary'
          }`}
        >
          <Moon className="w-3.5 h-3.5 shrink-0" />
          <span>الليل والتسجيل</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeSubTab === 'khushu'}
          onClick={() => setActiveSubTab('khushu')}
          className={`flex-1 min-h-10 py-2 px-2 rounded-lg text-xs font-black transition-all cursor-pointer flex items-center justify-center gap-1.5 whitespace-nowrap border ${
            activeSubTab === 'khushu'
              ? 'bg-surface-card text-accent-text border-line shadow-xs'
              : 'border-transparent text-text-muted hover:text-text-primary'
          }`}
        >
          <BookHeart className="w-3.5 h-3.5 shrink-0" />
          <span>الخشوع والأدعية</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeSubTab === 'journal'}
          onClick={() => setActiveSubTab('journal')}
          className={`flex-1 min-h-10 py-2 px-2 rounded-lg text-xs font-black transition-all cursor-pointer flex items-center justify-center gap-1.5 whitespace-nowrap border ${
            activeSubTab === 'journal'
              ? 'bg-surface-card text-accent-text border-line shadow-xs'
              : 'border-transparent text-text-muted hover:text-text-primary'
          }`}
        >
          <NotebookPen className="w-3.5 h-3.5 shrink-0" />
          <span>الخطط والمفكرة</span>
          {qiyamJournalHistory.length > 0 && (
            <span className="px-1.5 py-0.5 rounded-md bg-accent/15 text-accent-text text-[10px] font-black tabular-nums">
              {toArabicNumbers(qiyamJournalHistory.length)}
            </span>
          )}
        </button>
      </div>

      <div key={activeSubTab} className="space-y-4 hemmaty-page-enter-up">
        {activeSubTab === 'night' && (
          <>
            <KhushuNightCalculatorCard
              nightCalc={nightCalc}
              activeAmbient={activeAmbient}
              onAddTahajjudAlarm={handleAddTahajjudAlarm}
              onPlayAmbientAudio={playAmbientAudio}
              onStopAmbientAudio={stopAmbientAudio}
            />

            <KhushuDailyLogCard
              qiyamDaysCount={qiyamDaysCount}
              qiyamRakahs={qiyamRakahs}
              setQiyamRakahs={setQiyamRakahs}
              witrRakahs={witrRakahs}
              setWitrRakahs={setWitrRakahs}
              khushuRating={khushuRating}
              setKhushuRating={setKhushuRating}
              surahsRead={surahsRead}
              setSurahsRead={setSurahsRead}
              personalNotes={personalNotes}
              setPersonalNotes={setPersonalNotes}
              onSaveQiyam={handleSaveQiyam}
            />
          </>
        )}

        {activeSubTab === 'khushu' && (
          <>
            <KhushuGuidelinesCard
              khushuResetMode={khushuResetMode}
              onModeChange={handleModeChange}
              completedKhushuSteps={completedKhushuSteps}
              onResetKhushuSteps={handleResetKhushuSteps}
              stepCategoryFilter={stepCategoryFilter}
              setStepCategoryFilter={setStepCategoryFilter}
              onToggleKhushuStep={toggleKhushuStep}
              selectedStepDetail={selectedStepDetail}
              setSelectedStepDetail={setSelectedStepDetail}
            />

            <KhushuSurahsCard
              onAddSurahToReading={(surahName) => {
                setSurahsRead((prev) => (prev ? `${prev}، ${surahName}` : surahName));
                setLogSuccessMsg(`تم إدراج ${surahName} في قائمة تلاوتك لليوم`);
              }}
            />

            <KhushuDuasCard
              duaCategoryFilter={duaCategoryFilter}
              setDuaCategoryFilter={setDuaCategoryFilter}
              copiedDuaId={copiedDuaId}
              onCopyDua={handleCopyDua}
            />
          </>
        )}

        {activeSubTab === 'journal' && (
          <KhushuGuidesAndJournal
            onSelectPlan={(planTitle) => {
              setLogSuccessMsg(`تم اختيار ${planTitle}! استعن بالله وتبتل في محرابك.`);
            }}
            qiyamJournalHistory={qiyamJournalHistory}
          />
        )}
      </div>
    </div>
  );
}
