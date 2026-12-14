/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Volume2, VolumeX, Sparkles } from 'lucide-react';
import { AppSettings } from '../types';
import { safeSetItem, safeGetItem, safeGetJSON } from '../utils/storage';
import fridayBackdrop from '../assets/images/friday_mosque_backdrop.jpg';
import { FridayKahfCard } from './friday/FridayKahfCard';
import { FridayHourOfDuaAlert } from './friday/FridayHourOfDuaAlert';
import { FridaySunnahChecklist } from './friday/FridaySunnahChecklist';
import { FridaySalawatCounter } from './friday/FridaySalawatCounter';

interface FridayModeProps {
  settings: AppSettings;
  todayPrayerTimes?: Record<string, string>;
  onNavigateTab?: (tab: string) => void;
}

export default function FridayMode({ settings: _settings, onNavigateTab }: FridayModeProps) {
  const [checklist, setChecklist] = useState<Record<string, boolean>>(() => {
    const todayStr = new Date().toISOString().split('T')[0];
    const savedDate = safeGetItem('mc_friday_checklist_date');

    if (savedDate === todayStr) {
      return safeGetJSON<Record<string, boolean>>('mc_friday_checklist', {
        ghusl: false,
        perfume: false,
        kahf: false,
        early: false,
        dua: false,
      });
    }
    return {
      ghusl: false,
      perfume: false,
      kahf: false,
      early: false,
      dua: false,
    };
  });

  const [salawatCount, setSalawatCount] = useState<number>(() => {
    const saved = safeGetItem('mc_friday_salawat_count');
    const savedDate = safeGetItem('mc_friday_salawat_date');
    const todayStr = new Date().toISOString().split('T')[0];

    if (saved && savedDate === todayStr) {
      return parseInt(saved, 10) || 0;
    }
    return 0;
  });

  const [salawatGoal, setSalawatGoal] = useState<number>(300);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(() => {
    return safeGetItem('mc_friday_sound') !== 'false';
  });

  useEffect(() => {
    const todayStr = new Date().toISOString().split('T')[0];
    safeSetItem('mc_friday_checklist', JSON.stringify(checklist));
    safeSetItem('mc_friday_checklist_date', todayStr);
  }, [checklist]);

  useEffect(() => {
    const todayStr = new Date().toISOString().split('T')[0];
    safeSetItem('mc_friday_salawat_count', salawatCount.toString());
    safeSetItem('mc_friday_salawat_date', todayStr);
  }, [salawatCount]);

  useEffect(() => {
    safeSetItem('mc_friday_sound', soundEnabled.toString());
  }, [soundEnabled]);

  const playSubtleClick = () => {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const audioCtx = new AudioCtx();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.type = 'sine';
      osc.frequency.setValueAtTime(800, audioCtx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(1200, audioCtx.currentTime + 0.08);
      gain.gain.setValueAtTime(0.08, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.08);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.08);
    } catch {
      // Ignore audio errors
    }
  };

  const handleToggleCheck = (key: string) => {
    setChecklist((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));

    if (soundEnabled) {
      playSubtleClick();
    }
  };

  const handleIncrementSalawat = () => {
    setSalawatCount((prev) => prev + 1);

    if (soundEnabled) {
      try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return;
        const audioCtx = new AudioCtx();
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.type = 'sine';
        osc.frequency.setValueAtTime(1046.5, audioCtx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(1318.5, audioCtx.currentTime + 0.12);
        gain.gain.setValueAtTime(0.05, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.005, audioCtx.currentTime + 0.15);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.15);
      } catch {
        // Ignore audio errors
      }
    }

    if ('vibrate' in navigator) {
      navigator.vibrate(12);
    }
  };

  const handleResetSalawat = () => {
    setSalawatCount(0);
  };

  const getEncouragement = () => {
    if (salawatCount >= 1000) return 'تبارك الرحمن! من المقرّبين مجلساً يوم القيامة ﷺ';
    if (salawatCount >= 500) return 'يا له من نور ساطع! صلوات تسرّ الخاطر ﷺ';
    if (salawatCount >= 300) return 'رائع جداً! حققت هدف الجمعة ونوّرت يومك بالصلاة عليه ﷺ';
    if (salawatCount >= 100) return 'مبارك! مائة صلاة ترفعك مائة درجة ﷺ';
    if (salawatCount >= 50) return 'ما شاء الله، رطّب الله لسانك وقلبك بالصلاة والسلام ﷺ';
    return 'صلّ عليه لتُكفى همّك ويُغفر ذنبك ﷺ';
  };

  const isTodayFriday = new Date().getDay() === 5;
  const currentHour = new Date().getHours();
  const isHourOfAcceptanceTime = isTodayFriday && currentHour >= 16 && currentHour < 19;

  return (
    <div
      id="friday-mode-root"
      dir="rtl"
      className="rounded-[var(--radius-card)] p-5 sm:p-6 border border-line bg-surface-card text-text-primary relative overflow-hidden transition-colors space-y-5"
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
      <div className="relative z-10 flex justify-between items-start gap-3 pb-3.5 border-b border-line">
        <div className="flex items-start gap-3 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-accent/10 border border-accent/25 text-accent-text flex items-center justify-center shrink-0">
            <Sparkles className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <h3 className="text-base sm:text-lg font-extrabold text-text-primary leading-tight">
              {isTodayFriday ? 'يوم الجمعة المبارك' : 'سنن وآداب يوم الجمعة'}
            </h3>
            <p className="text-xs text-text-secondary font-medium mt-1 leading-relaxed">
              «إن من أفضل أيامكم يوم الجمعة، فأكثروا عليّ من الصلاة فيه»
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setSoundEnabled(!soundEnabled)}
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

      {/* Content */}
      <div className="relative z-10 space-y-5">
        <FridayKahfCard
          isKahfRead={!!checklist['kahf']}
          onToggleKahf={() => handleToggleCheck('kahf')}
          onNavigateTab={onNavigateTab}
        />

        <FridayHourOfDuaAlert isHourOfAcceptanceTime={isHourOfAcceptanceTime} />

        <FridaySunnahChecklist
          checklist={checklist}
          onToggleCheck={handleToggleCheck}
        />

        <FridaySalawatCounter
          salawatCount={salawatCount}
          salawatGoal={salawatGoal}
          setSalawatGoal={setSalawatGoal}
          onIncrementSalawat={handleIncrementSalawat}
          onResetSalawat={handleResetSalawat}
          encouragementText={getEncouragement()}
        />
      </div>
    </div>
  );
}
