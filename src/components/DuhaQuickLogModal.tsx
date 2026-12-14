/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Check, X, Sun, Sunrise, Volume2, VolumeX, Sparkles, RotateCcw, AlertTriangle } from 'lucide-react';
import { PrayerLog, VoluntaryPrayerLog } from '../types';
import { toArabicNumbers } from '../utils/hijri';
import { formatDateKey } from '../utils/prayerDayBoundary';
import { defaultMuezzins, getAudioUrlSync } from '../utils/audioStorage';
import { resolveMuezzinId } from '../utils/muezzinResolver';
import { updateNafilah } from '../domain/worshipLogging';
import type { ProhibitedPrayerWindow } from '../utils/prohibitedPrayerWindows';

export interface DuhaQuickLogModalProps {
  isOpen: boolean;
  onClose: () => void;
  dateStr?: string;
  prayerLogs: Record<string, Record<string, PrayerLog>>;
  setPrayerLogs: React.Dispatch<React.SetStateAction<Record<string, Record<string, PrayerLog>>>>;
  voluntaryPrayerLogs?: VoluntaryPrayerLog[];
  setVoluntaryPrayerLogs?: React.Dispatch<React.SetStateAction<VoluntaryPrayerLog[]>>;
  onSuccess?: (msg: string) => void;
  activeProhibitedWindow?: ProhibitedPrayerWindow | null;
}

export const DuhaQuickLogModal: React.FC<DuhaQuickLogModalProps> = ({
  isOpen,
  onClose,
  dateStr = formatDateKey(new Date()),
  prayerLogs,
  setPrayerLogs,
  voluntaryPrayerLogs = [] as VoluntaryPrayerLog[],
  setVoluntaryPrayerLogs,
  onSuccess,
  activeProhibitedWindow,
}) => {
  const [duhaRakaat, setDuhaRakaat] = useState<number>(2);
  const [isPlayingAudio, setIsPlayingAudio] = useState<boolean>(false);
  const audioRef = React.useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    if (isOpen) {
      const vol = voluntaryPrayerLogs.find(l => l.appPrayerDay === dateStr && l.type === 'duha');
      const dayLog = prayerLogs[dateStr]?.['Duha'];
      if (vol && vol.rakaat) {
        setDuhaRakaat(vol.rakaat);
      } else if (dayLog && dayLog.extraRakahs) {
        setDuhaRakaat(dayLog.extraRakahs);
      } else {
        setDuhaRakaat(2);
      }
    } else {
      if (audioRef.current) {
        audioRef.current.pause();
        setIsPlayingAudio(false);
      }
    }
  }, [isOpen, dateStr, prayerLogs, voluntaryPrayerLogs]);

  if (!isOpen) return null;

  const isProhibited = Boolean(activeProhibitedWindow);

  const toggleSoundTest = () => {
    if (isPlayingAudio) {
      if (audioRef.current) {
        audioRef.current.pause();
      }
      setIsPlayingAudio(false);
    } else {
      const sunriseMuezzinKey = resolveMuezzinId('Sunrise');
      const muezzinObj = defaultMuezzins.find(m => m.id === sunriseMuezzinKey) || defaultMuezzins[0];
      const audioUrl = getAudioUrlSync(muezzinObj?.url || './audio/azan1.mp3');

      if (!audioRef.current) {
        audioRef.current = new Audio(audioUrl);
      } else {
        audioRef.current.src = audioUrl;
      }

      audioRef.current.play()
        .then(() => setIsPlayingAudio(true))
        .catch(() => setIsPlayingAudio(false));

      audioRef.current.onended = () => setIsPlayingAudio(false);
    }
  };

  const handleSave = (rakaat: number) => {
    if (rakaat > 0 && isProhibited) return;

    const todayStr = formatDateKey(new Date());
    const check = updateNafilah(
      { prayerLogs, voluntaryPrayerLogs },
      dateStr,
      { type: 'Duha', rakahs: rakaat, todayStr }
    );
    if (!check.ok) return;

    setPrayerLogs(prev => {
      const res = updateNafilah(
        { prayerLogs: prev, voluntaryPrayerLogs },
        dateStr,
        { type: 'Duha', rakahs: rakaat, todayStr }
      );
      return res.ok ? res.state.prayerLogs : prev;
    });

    if (setVoluntaryPrayerLogs) {
      setVoluntaryPrayerLogs(prevVol => {
        const res = updateNafilah(
          { prayerLogs, voluntaryPrayerLogs: prevVol },
          dateStr,
          { type: 'Duha', rakahs: rakaat, todayStr }
        );
        return res.ok && res.state.voluntaryPrayerLogs ? res.state.voluntaryPrayerLogs : prevVol;
      });
    }

    const msg = rakaat > 0 
      ? `تم تسجيل صلاة الضحى (${toArabicNumbers(rakaat)} ركعات) بنجاح.`
      : `تم إلغاء تسجيل صلاة الضحى`;
    if (onSuccess) onSuccess(msg);
    onClose();
  };

  const isLogged = duhaRakaat > 0 && prayerLogs[dateStr]?.['Duha']?.status === 'A';

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-md z-50 flex items-end sm:items-center justify-center p-0 sm:p-4" dir="rtl">
      <div
        role="dialog"
        aria-modal="true"
        aria-label="نافذة تسجيل صلاة الضحى والشروق"
        className="bg-surface-card w-full max-w-md rounded-t-[var(--radius-card)] sm:rounded-[var(--radius-card)] p-5 sm:p-6 border border-line shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto"
      >
        {/* Header & Top Action Bar */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 text-xs font-black text-gold-text">
            <Sun className="w-4 h-4 shrink-0" />
            <span>الشروق وسنة الضحى</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-[var(--radius-row)] bg-surface-raised border border-line text-text-muted hover:text-text-primary transition-all cursor-pointer flex items-center justify-center shrink-0"
            aria-label="إغلاق نافذة تسجيل صلاة الضحى"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Hero Badge & Title (Centered) */}
        <div className="text-center space-y-2 py-1">
          <div className={`w-14 h-14 rounded-[var(--radius-card)] flex items-center justify-center mx-auto border ${isProhibited ? 'bg-danger/15 text-danger border-danger/30' : 'bg-gold/15 text-gold-text border-gold/25'}`}>
            <Sun className="w-7 h-7" />
          </div>

          <div>
            <h3 className="text-base sm:text-lg font-black text-text-primary tracking-tight">
              شروق الشمس وصلاة الضحى
            </h3>
            <p className="text-[11px] text-gold-text font-bold block mt-1">
              صلاة الأوابين — يبدأ وقتها بعد الشروق بـ ١٥ دقيقة
            </p>
          </div>
        </div>

        {/* Prohibited Window Notice */}
        {activeProhibitedWindow && (
          <div className="p-3 bg-danger/10 border border-danger/35 rounded-[var(--radius-row)] flex items-start gap-2.5 text-right text-danger">
            <AlertTriangle className="w-4.5 h-4.5 shrink-0 mt-0.5" />
            <div className="space-y-0.5 text-xs">
              <p className="font-black">{activeProhibitedWindow.title}</p>
              <p className="text-[11px] text-text-secondary font-semibold leading-relaxed">
                {activeProhibitedWindow.subtitle}
              </p>
            </div>
          </div>
        )}

        {/* Educational Info Card */}
        <div className="p-4 bg-surface-raised border border-line rounded-[var(--radius-row)] space-y-3 text-xs">
          <div className="flex items-start gap-2.5 text-right">
            <Sunrise className="w-4 h-4 text-gold-text shrink-0 mt-0.5" />
            <div className="space-y-0.5">
              <span className="font-black text-gold-text block text-xs">
                شروق الشمس (نهاية وقت صلاة الفجر):
              </span>
              <p className="text-[11px] text-text-secondary font-semibold leading-relaxed">
                يمثل شروق الشمس نهاية وقت صلاة الفجر شرعاً، وتُستحب بعد الشروق بـ ١٥-٢٠ دقيقة صلاة الضحى.
              </p>
            </div>
          </div>

          <div className="pt-2.5 border-t border-line flex items-start gap-2.5 text-right">
            <Sparkles className="w-4 h-4 text-accent-text shrink-0 mt-0.5" />
            <div className="space-y-0.5">
              <span className="font-black text-accent-text block text-xs">
                فضل صلاة الضحى:
              </span>
              <p className="text-[11px] text-text-secondary font-semibold leading-relaxed">
                سنة مؤكدة مباركة تُعادل صدقة عن كل سلامى (مفصل) في جسد الإنسان (٣٦٠ صدقة يومياً)، أقلها ركعتان وأكثرها ثمان ركعات.
              </p>
            </div>
          </div>
        </div>

        {/* Audio Sound Test Button */}
        <button
          type="button"
          onClick={toggleSoundTest}
          className="w-full py-2.5 px-4 min-h-[40px] bg-surface-raised hover:bg-surface-page text-text-primary border border-line font-extrabold rounded-[var(--radius-row)] text-xs transition-all cursor-pointer flex items-center justify-center gap-2"
        >
          {isPlayingAudio ? (
            <>
              <VolumeX className="w-4 h-4 text-danger shrink-0" />
              <span>إيقاف صوت تنبيه الشروق</span>
            </>
          ) : (
            <>
              <Volume2 className="w-4 h-4 text-gold-text shrink-0" />
              <span>تجربة سماع صوت تنبيه الشروق</span>
            </>
          )}
        </button>

        {/* Interactive Rakaat Selector */}
        <div className="space-y-2 pt-1">
          <label className="text-xs font-black text-text-primary block text-right">
            اختر عدد الركعات التي صليتها:
          </label>
          <div className="grid grid-cols-4 gap-2">
            {[2, 4, 6, 8].map((r) => {
              const isSelected = duhaRakaat === r;
              return (
                <button
                  key={r}
                  type="button"
                  disabled={isProhibited}
                  onClick={() => setDuhaRakaat(r)}
                  className={`py-2.5 min-h-[44px] text-xs font-black rounded-[var(--radius-row)] border transition-all cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed flex flex-col items-center justify-center gap-1 whitespace-nowrap ${
                    isSelected
                      ? 'bg-gold text-surface-page border-gold shadow-sm'
                      : 'bg-surface-raised border-line text-text-secondary hover:text-text-primary'
                  }`}
                >
                  <span>{toArabicNumbers(r)} {r === 2 ? 'ركعتان' : 'ركعات'}</span>
                  {isSelected && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                </button>
              );
            })}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="pt-1 space-y-2">
          <button
            type="button"
            disabled={isProhibited}
            onClick={() => handleSave(duhaRakaat)}
            className="w-full py-3 min-h-[44px] bg-gold hover:opacity-90 disabled:opacity-45 disabled:cursor-not-allowed text-surface-page font-black text-xs sm:text-sm rounded-[var(--radius-row)] cursor-pointer transition-opacity flex items-center justify-center gap-2 shadow-sm"
          >
            <Check className="w-4 h-4 shrink-0" />
            <span>
              {isProhibited
                ? 'التسجيل متوقف في وقت النهي الشرعي'
                : `تسجيل صلاة الضحى (${toArabicNumbers(duhaRakaat)} ركعات)`}
            </span>
          </button>

          {isLogged && (
            <button
              type="button"
              onClick={() => handleSave(0)}
              className="w-full py-2.5 min-h-[40px] bg-danger/10 hover:bg-danger/20 text-danger border border-danger/25 font-bold rounded-[var(--radius-row)] text-xs transition-all cursor-pointer flex items-center justify-center gap-1.5"
            >
              <RotateCcw className="w-3.5 h-3.5 shrink-0" />
              <span>إلغاء تسجيل صلاة الضحى</span>
            </button>
          )}

          <button
            type="button"
            onClick={onClose}
            className="w-full py-2.5 min-h-[40px] bg-surface-raised hover:bg-surface-page border border-line text-text-secondary hover:text-text-primary font-extrabold rounded-[var(--radius-row)] text-xs transition-all cursor-pointer"
          >
            إغلاق
          </button>
        </div>
      </div>
    </div>
  );
};
