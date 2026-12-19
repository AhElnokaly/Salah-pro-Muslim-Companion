/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Play, Square, Volume2, VolumeX } from 'lucide-react';
import type { AlarmSoundType } from '../../types';
import { DAYS_ARABIC_ORDERED } from '../../utils/alarmUtils';
import { SOUND_OPTIONS } from './alarmModalConstants';

interface AlarmSoundAndDaysSectionProps {
  days: number[];
  setDays: React.Dispatch<React.SetStateAction<number[]>>;
  soundType: AlarmSoundType;
  setSoundType: (sound: AlarmSoundType) => void;
  testPlaying: boolean;
  onTestSound: () => void;
}

export const AlarmSoundAndDaysSection: React.FC<AlarmSoundAndDaysSectionProps> = ({
  days,
  setDays,
  soundType,
  setSoundType,
  testPlaying,
  onTestSound,
}) => {
  const handleToggleDay = (d: number) => {
    if (days.includes(d)) {
      if (days.length > 1) {
        setDays(days.filter(item => item !== d));
      }
    } else {
      setDays([...days, d]);
    }
  };

  return (
    <>
      {/* Days Repetition */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-xs font-black text-text-primary">
            أيام التكرار:
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setDays([0, 1, 2, 3, 4, 5, 6])}
              className="text-[11px] font-bold text-accent-text hover:underline cursor-pointer"
            >
              كل يوم
            </button>
            <span className="text-line">|</span>
            <button
              type="button"
              onClick={() => setDays([5])}
              className="text-[11px] font-bold text-accent-text hover:underline cursor-pointer"
            >
              الجمعة فقط
            </button>
          </div>
        </div>
        <div className="grid grid-cols-7 gap-1 sm:gap-1.5">
          {DAYS_ARABIC_ORDERED.map((item) => {
            const isSelected = days.includes(item.day);
            return (
              <button
                key={item.day}
                type="button"
                onClick={() => handleToggleDay(item.day)}
                className={`min-h-10 py-2 text-center rounded-[var(--radius-row)] text-xs font-black border transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-accent border-accent text-white'
                    : 'bg-surface-raised border-line text-text-secondary hover:border-accent/40'
                }`}
              >
                {item.short}
              </button>
            );
          })}
        </div>
      </div>

      {/* Sound & Alert Melody */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-xs font-black text-text-primary">
            نغمة التنبيه / الصوت:
          </span>
          <button
            type="button"
            onClick={onTestSound}
            className={`min-h-9 inline-flex items-center gap-1.5 px-3 py-1 rounded-[var(--radius-row)] text-xs font-black transition-colors cursor-pointer ${
              testPlaying
                ? 'bg-danger text-white'
                : 'bg-accent/10 border border-accent/25 text-accent-text hover:bg-accent/15'
            }`}
          >
            {testPlaying ? (
              <>
                <Square className="w-3.5 h-3.5 fill-current" />
                <span>إيقاف التجربة</span>
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>تجربة الصوت</span>
              </>
            )}
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-48 overflow-y-auto pr-0.5">
          {SOUND_OPTIONS.map((opt) => {
            const isSelected = soundType === opt.type;
            const IconComp = opt.type === 'silent' ? VolumeX : Volume2;
            return (
              <button
                key={opt.type}
                type="button"
                onClick={() => setSoundType(opt.type)}
                className={`p-2.5 rounded-[var(--radius-row)] text-right border transition-colors flex flex-col justify-center cursor-pointer ${
                  isSelected
                    ? 'bg-accent/10 border-accent text-accent-text font-black'
                    : 'bg-surface-raised border-line text-text-primary hover:border-accent/40'
                }`}
              >
                <div className="text-xs font-black flex items-center gap-1.5">
                  <IconComp className="w-3.5 h-3.5 shrink-0" />
                  <span>{opt.label}</span>
                </div>
                <div className="text-[11px] text-text-muted font-normal mt-0.5 pr-5">{opt.desc}</div>
              </button>
            );
          })}
        </div>
      </div>
    </>
  );
};
