/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState, useRef } from 'react';
import { Play, Square, Volume2, VolumeX, Upload, Music2, Check } from 'lucide-react';
import type { AlarmSoundType, MuezzinOption } from '../../types';
import { DAYS_ARABIC_ORDERED } from '../../utils/alarmUtils';
import { getCustomAudios, saveCustomAudio } from '../../utils/audioStorage';
import { SOUND_OPTIONS } from './alarmModalConstants';

interface AlarmSoundAndDaysSectionProps {
  days: number[];
  setDays: React.Dispatch<React.SetStateAction<number[]>>;
  soundType: AlarmSoundType;
  setSoundType: (sound: AlarmSoundType) => void;
  customSoundId?: string;
  setCustomSoundId?: (id?: string, label?: string) => void;
  testPlaying: boolean;
  testProgress?: { current: number; duration: number };
  onTestSound: () => void;
}

const formatPreviewTime = (sec: number) => {
  if (!Number.isFinite(sec) || sec <= 0) return '0:00';
  const s = Math.floor(sec);
  return `${Math.floor(s / 60)}:${(s % 60).toString().padStart(2, '0')}`;
};

export const AlarmSoundAndDaysSection: React.FC<AlarmSoundAndDaysSectionProps> = ({
  days,
  setDays,
  soundType,
  setSoundType,
  customSoundId,
  setCustomSoundId,
  testPlaying,
  testProgress,
  onTestSound,
}) => {
  const [customAudios, setCustomAudios] = useState<MuezzinOption[]>([]);
  const [uploadingCustom, setUploadingCustom] = useState(false);
  const [customUploadError, setCustomUploadError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const loadCustomAudios = () => {
    getCustomAudios()
      .then((tracks) => setCustomAudios(tracks as MuezzinOption[]))
      .catch(() => setCustomAudios([]));
  };

  useEffect(() => {
    loadCustomAudios();
    window.addEventListener('hemmaty-custom-audios-changed', loadCustomAudios);
    return () => {
      window.removeEventListener('hemmaty-custom-audios-changed', loadCustomAudios);
    };
  }, []);

  const handleQuickUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    setCustomUploadError(null);
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 18 * 1024 * 1024) {
      setCustomUploadError('الحد الأقصى لحجم الملف ١٨ ميجابايت.');
      return;
    }
    setUploadingCustom(true);
    try {
      const cleanedName = file.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').trim().slice(0, 48) || 'صوت مخصص';
      const saved = await saveCustomAudio(cleanedName, file.name, file, null, false);
      loadCustomAudios();
      setSoundType('custom_audio');
      setCustomSoundId?.(saved.id, saved.name);
      window.dispatchEvent(new CustomEvent('hemmaty-custom-audios-changed'));
      if (fileInputRef.current) fileInputRef.current.value = '';
    } catch {
      setCustomUploadError('تعذر حفظ الملف الصوتي.');
    } finally {
      setUploadingCustom(false);
    }
  };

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
      <div className="space-y-2.5">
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

        {/* Custom Uploaded Audio Section */}
        <div className="p-2.5 rounded-[var(--radius-row)] bg-surface-raised border border-line space-y-2">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <span className="text-[11px] font-black text-text-primary flex items-center gap-1.5">
              <Music2 className="w-3.5 h-3.5 text-accent-text shrink-0" aria-hidden="true" />
              <span>مؤذن أو ذكر صوتي خاص من جهازك</span>
            </span>
            <div>
              <input
                ref={fileInputRef}
                id="alarm-quick-custom-audio"
                type="file"
                accept="audio/*,.mp3,.m4a,.wav,.ogg,.aac"
                onChange={handleQuickUpload}
                className="hidden"
              />
              <label
                htmlFor="alarm-quick-custom-audio"
                className="min-h-8 px-2.5 py-1 rounded-lg bg-accent/10 hover:bg-accent/20 border border-accent/25 text-accent-text text-[11px] font-black inline-flex items-center gap-1 cursor-pointer transition-colors"
              >
                <Upload className="w-3 h-3 shrink-0" aria-hidden="true" />
                <span>{uploadingCustom ? 'جارٍ الحفظ...' : 'رفع ملف صوتي'}</span>
              </label>
            </div>
          </div>

          {customUploadError && (
            <p className="text-[11px] text-danger font-bold">{customUploadError}</p>
          )}

          {customAudios.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
              {customAudios.map((track) => {
                const active = soundType === 'custom_audio' && customSoundId === track.id;
                return (
                  <button
                    key={track.id}
                    type="button"
                    onClick={() => {
                      setSoundType('custom_audio');
                      setCustomSoundId?.(track.id, track.name);
                    }}
                    className={`p-2 rounded-lg text-right border text-[11px] font-bold flex items-center gap-1.5 cursor-pointer transition-colors truncate ${
                      active
                        ? 'bg-accent/10 border-accent text-accent-text font-black'
                        : 'bg-surface-card border-line text-text-primary hover:border-accent/40'
                    }`}
                  >
                    {active ? (
                      <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    ) : (
                      <Music2 className="w-3.5 h-3.5 shrink-0 text-text-muted" aria-hidden="true" />
                    )}
                    <span className="truncate">{track.name}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {testPlaying && (
          <div className="p-2.5 rounded-[var(--radius-row)] bg-accent/10 border border-accent/25 space-y-1.5">
            <div className="flex items-center justify-between gap-2 text-[11px] font-bold text-accent-text tabular-nums">
              <span>جارٍ تشغيل المقطع كاملاً...</span>
              <span>
                {testProgress && testProgress.duration > 0
                  ? `${formatPreviewTime(testProgress.current)} / ${formatPreviewTime(testProgress.duration)}`
                  : 'استماع كامل'}
              </span>
            </div>
            {testProgress && testProgress.duration > 0 && (
              <div className="w-full h-1.5 rounded-full bg-surface-card overflow-hidden">
                <div
                  className="h-full bg-accent transition-[width] duration-150"
                  style={{ width: `${Math.min(100, (testProgress.current / testProgress.duration) * 100)}%` }}
                />
              </div>
            )}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-48 overflow-y-auto pr-0.5">
          {SOUND_OPTIONS.map((opt) => {
            const isSelected = soundType === opt.type;
            const IconComp = opt.type === 'silent' ? VolumeX : Volume2;
            return (
              <button
                key={opt.type}
                type="button"
                onClick={() => {
                  setSoundType(opt.type);
                  setCustomSoundId?.(undefined, undefined);
                }}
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
