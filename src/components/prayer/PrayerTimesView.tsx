/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import { AlertTriangle } from 'lucide-react';
import { AppSettings, ClockFace, PrayerName, PrayerLog, PrayerStatus } from '../../types';
import { getArabicPrayerName } from '../../utils/prayerCalc';
import { getHijriDate } from '../../utils/hijri';
import { safeSetItem, safeGetJSON } from '../../utils/storage';
import { StorageFacade } from '../../domain/storage/StorageFacade';
import { AudioTrack, getAudioUrl, LOCAL_FALLBACK_AUDIO, revokeAudioBlobUrl } from '../../utils/audioStorage';
import { stopAudioSafely } from '../../utils/audioUtils';
import { resolvePreviewSource, describePreviewSource, PreviewSourceKind } from '../../utils/previewSource';
import { resolveMuezzinId } from '../../utils/muezzinResolver';
import { syncPrayerMuezzinsToNative } from '../../services/athanAlarmPlugin';
import type { ProhibitedPrayerWindow } from '../../utils/prohibitedPrayerWindows';
import { getExactCountdown } from './prayerUtils';
import { PrayerCityCountdownCard } from './PrayerCityCountdownCard';
import { PrayerTimeRowItem } from './PrayerTimeRowItem';
import { PrayerCalcMethodCard } from './PrayerCalcMethodCard';
import { HolyCitiesPrayerTimesCard } from './HolyCitiesPrayerTimesCard';

interface PrayerTimesViewProps {
  currentTime: Date;
  targetDate?: Date;
  hijri?: {
    day: number;
    month: number;
    year: number;
    monthName: string;
    fullString: string;
  };
  times: Record<PrayerName, string>;
  clockFace: ClockFace;
  setClockFace: (face: ClockFace) => void;
  soundModes?: Record<string, 'adhan' | 'beep' | 'vibrate' | 'silent'>;
  setSoundModes?: React.Dispatch<React.SetStateAction<Record<string, 'adhan' | 'beep' | 'vibrate' | 'silent'>>>;
  muezzins: AudioTrack[];
  downloadedTrackIds?: Set<string>;
  prayerMuezzins?: Record<string, string>;
  setPrayerMuezzins?: React.Dispatch<React.SetStateAction<Record<string, string>>>;
  fajrMuezzin?: string;
  setFajrMuezzin?: (id: string) => void;
  currentMuezzin?: string;
  setCurrentMuezzin?: (id: string) => void;
  isPlaying: boolean;
  currentPlayingPrayer: PrayerName | null;
  togglePlayAthan: (prayerName?: PrayerName, forcedMuezzinId?: string) => void;
  settings: AppSettings;
  setSettings?: React.Dispatch<React.SetStateAction<AppSettings>>;
  handleUpdateOffset?: (prayer: PrayerName | 'Sunrise', amount: number) => void;
  handleUpdateVolume?: (prayer: string, value: number) => void;
  audioVolume?: number;
  setLogSuccessMessage?: (msg: string) => void;
  setShowDuhaModal?: (show: boolean) => void;
  setShowNightPrayersModal?: (show: boolean) => void;
  targetTimestamp?: number;
  dayLogs?: Record<string, PrayerLog>;
  handleLogPrayerStatus?: (prayer: PrayerName, status: PrayerStatus) => void;
  onNavigateTab?: (tab: string, subTab?: string) => void;
  activeProhibitedWindow?: ProhibitedPrayerWindow | null;
}

export const PrayerTimesView: React.FC<PrayerTimesViewProps> = ({
  currentTime,
  targetDate,
  hijri,
  times,
  clockFace,
  setClockFace,
  soundModes,
  setSoundModes,
  muezzins,
  downloadedTrackIds = new Set<string>(),
  prayerMuezzins: propPrayerMuezzins,
  setPrayerMuezzins: propSetPrayerMuezzins,
  fajrMuezzin: propFajrMuezzin,
  setFajrMuezzin: propSetFajrMuezzin,
  currentMuezzin: propCurrentMuezzin,
  setCurrentMuezzin: propSetCurrentMuezzin,
  isPlaying,
  currentPlayingPrayer,
  togglePlayAthan,
  settings,
  setSettings,
  handleUpdateOffset,
  handleUpdateVolume,
  audioVolume = 1,
  setLogSuccessMessage = (_msg: string) => {},
  setShowDuhaModal = (_show: boolean) => {},
  setShowNightPrayersModal = (_show: boolean) => {},
  onNavigateTab,
  activeProhibitedWindow,
}) => {
  const activeTargetDate = targetDate || new Date();
  const activeHijri = hijri || getHijriDate(activeTargetDate, settings.hijriOffset);

  const [localSoundModes, setLocalSoundModes] = useState<Record<string, 'adhan' | 'beep' | 'vibrate' | 'silent'>>(() => {
    return safeGetJSON<Record<string, 'adhan' | 'beep' | 'vibrate' | 'silent'>>('salah_sound_modes', {});
  });

  const activeSoundModes = soundModes || localSoundModes;

  const [localPrayerMuezzins, setLocalPrayerMuezzins] = useState<Record<string, string>>(() => ({
    Fajr: resolveMuezzinId('Fajr'),
    Sunrise: resolveMuezzinId('Sunrise'),
    Dhuhr: resolveMuezzinId('Dhuhr'),
    Asr: resolveMuezzinId('Asr'),
    Maghrib: resolveMuezzinId('Maghrib'),
    Isha: resolveMuezzinId('Isha'),
  }));

  const activePrayerMuezzins = propPrayerMuezzins || localPrayerMuezzins;
  const activeFajrMuezzin = propFajrMuezzin || activePrayerMuezzins.Fajr || resolveMuezzinId('Fajr');
  const activeCurrentMuezzin = propCurrentMuezzin || activePrayerMuezzins.Dhuhr || resolveMuezzinId('Dhuhr');

  const previewAudioRef = useRef<HTMLAudioElement | null>(null);
  const previewReqRef = useRef<number>(0);
  const previewBlobUrlRef = useRef<string | null>(null);
  const releasePreviewBlob = () => {
    revokeAudioBlobUrl(previewBlobUrlRef.current);
    previewBlobUrlRef.current = null;
  };
  const [playingPrayer, setPlayingPrayer] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      previewReqRef.current++;
      if (previewAudioRef.current) {
        stopAudioSafely(previewAudioRef.current);
        previewAudioRef.current = null;
      }
      revokeAudioBlobUrl(previewBlobUrlRef.current);
      previewBlobUrlRef.current = null;
    };
  }, []);

  const handleRowTogglePlay = async (
    pName: PrayerName | 'Sunrise', 
    arabicName: string, 
    activeMuezzinId: string, 
    prayerVol: number
  ) => {
    const req = ++previewReqRef.current;

    if (playingPrayer === pName) {
      previewReqRef.current++;
      if (previewAudioRef.current) {
        stopAudioSafely(previewAudioRef.current);
        previewAudioRef.current = null;
      }
      releasePreviewBlob();
      setPlayingPrayer(null);
      setLogSuccessMessage(`تم إيقاف صوت ${arabicName}`);
      return;
    }

    if (previewAudioRef.current) {
      stopAudioSafely(previewAudioRef.current);
      previewAudioRef.current = null;
    }
    releasePreviewBlob();

    setPlayingPrayer(pName);

    if (isPlaying && togglePlayAthan) {
      togglePlayAthan();
    }

    const isFajr = pName === 'Fajr';
    const track = muezzins.find(m => m.id === activeMuezzinId) || muezzins[0];
    const fallbackPath = isFajr ? LOCAL_FALLBACK_AUDIO.fajr : LOCAL_FALLBACK_AUDIO.general;
    const initialUrl = track?.url || fallbackPath;
    const needsResolve = !initialUrl.startsWith('/audio/');
    let sourceKind: PreviewSourceKind = needsResolve ? 'default' : 'bundled';

    let finalSrc = needsResolve ? fallbackPath : initialUrl;
    const audio = new Audio(finalSrc);
    audio.volume = Math.max(0, Math.min(1, prayerVol));

    audio.onended = () => {
      if (previewAudioRef.current !== audio || req !== previewReqRef.current) return;
      setPlayingPrayer(null);
      releasePreviewBlob();
    };

    audio.onerror = () => {
      if (previewAudioRef.current !== audio || req !== previewReqRef.current) return;
      if (!finalSrc.startsWith('/audio/')) {
        const fallbackSrc = isFajr ? LOCAL_FALLBACK_AUDIO.fajr : LOCAL_FALLBACK_AUDIO.general;
        finalSrc = fallbackSrc;
        audio.src = fallbackSrc;
        audio.play().then(() => {
          if (previewAudioRef.current !== audio || req !== previewReqRef.current) return;
          setLogSuccessMessage(`جارٍ تشغيل صوت ${arabicName} للتجربة (${describePreviewSource('default')})...`);
        }).catch((err: any) => {
          if (err?.name === 'AbortError' || previewAudioRef.current !== audio || req !== previewReqRef.current) return;
          setPlayingPrayer(null);
          setLogSuccessMessage('تعذر تشغيل الصوت تلقائياً.');
        });
      } else {
        setPlayingPrayer(null);
        setLogSuccessMessage('تعذر تشغيل الصوت تلقائياً.');
      }
    };

    previewAudioRef.current = audio;

    if (needsResolve) {
      const resolved = await resolvePreviewSource(
        track ? { id: track.id, url: initialUrl } : { url: initialUrl },
        isFajr,
        getAudioUrl,
        LOCAL_FALLBACK_AUDIO,
        typeof navigator !== 'undefined' ? navigator.onLine : true
      );
      if (req !== previewReqRef.current || previewAudioRef.current !== audio) {
        if (resolved.kind === 'local') revokeAudioBlobUrl(resolved.src);
        return;
      }
      finalSrc = resolved.src;
      sourceKind = resolved.kind;
      previewBlobUrlRef.current = resolved.kind === 'local' ? resolved.src : null;
      audio.src = resolved.src;
    }

    try {
      await audio.play();
      if (req !== previewReqRef.current || previewAudioRef.current !== audio) return;
      setLogSuccessMessage(`جارٍ تشغيل صوت ${arabicName} للتجربة (${describePreviewSource(sourceKind)})...`);
    } catch (err: any) {
      if (err?.name === 'AbortError') return;
      if (req !== previewReqRef.current || previewAudioRef.current !== audio) return;

      console.warn('Direct preview play error:', err);
      if (!finalSrc.startsWith('/audio/')) {
        const fallbackSrc = isFajr ? LOCAL_FALLBACK_AUDIO.fajr : LOCAL_FALLBACK_AUDIO.general;
        audio.src = fallbackSrc;
        audio.play().then(() => {
          if (req !== previewReqRef.current || previewAudioRef.current !== audio) return;
          setLogSuccessMessage(`جارٍ تشغيل صوت ${arabicName} للتجربة (${describePreviewSource('default')})...`);
        }).catch((fallbackErr: any) => {
          if (fallbackErr?.name === 'AbortError' || req !== previewReqRef.current || previewAudioRef.current !== audio) return;
          setPlayingPrayer(null);
          setLogSuccessMessage('انقر مرة أخرى للسماح بتشغيل الصوت.');
        });
      } else {
        setPlayingPrayer(null);
        setLogSuccessMessage('انقر مرة أخرى للسماح بتشغيل الصوت.');
      }
    }
  };

  const updateSoundModes = (updater: (prev: Record<string, 'adhan' | 'beep' | 'vibrate' | 'silent'>) => Record<string, 'adhan' | 'beep' | 'vibrate' | 'silent'>) => {
    if (setSoundModes) {
      setSoundModes(updater);
    }
    setLocalSoundModes(prev => {
      const next = updater(prev);
      safeSetItem('salah_sound_modes', JSON.stringify(next));
      return next;
    });
  };

  const updatePrayerMuezzin = async (pName: string, val: string) => {
    if (propSetPrayerMuezzins) {
      propSetPrayerMuezzins(prev => ({ ...prev, [pName]: val }));
    }
    setLocalPrayerMuezzins(prev => ({ ...prev, [pName]: val }));
    safeSetItem(`salah_muezzin_${pName}`, val);

    if (pName === 'Fajr') {
      if (propSetFajrMuezzin) propSetFajrMuezzin(val);
      safeSetItem('salah_fajr_muezzin', val);
    }

    try {
      const res = await syncPrayerMuezzinsToNative();
      if (res && res.failed && res.failed.some(f => f.muezzinId === val)) {
        setLogSuccessMessage(`تعذر مزامنة صوت الأذان (${pName}) مع النظام، سيتم استخدام الصوت الاحتياطي.`);
      } else {
        const arabicPrayer = getArabicPrayerName(pName as PrayerName);
        setLogSuccessMessage(`تم حفظ ومزامنة صوت أذان ${arabicPrayer} بنجاح.`);
      }
    } catch (e) {
      console.warn('[PrayerTimesView] Error syncing prayer muezzin to native:', e);
      setLogSuccessMessage(`تعذر مزامنة صوت الأذان (${pName}) مع النظام.`);
    }
  };

  const onUpdateOffset = (prayer: PrayerName | 'Sunrise', amount: number) => {
    if (handleUpdateOffset) {
      handleUpdateOffset(prayer, amount);
    } else if (setSettings) {
      setSettings(prev => {
        const currentOffsets = prev.prayerOffsets || {};
        const current = currentOffsets[prayer as PrayerName] || 0;
        const newOffset = current + amount;
        const updated = {
          ...prev,
          prayerOffsets: {
            ...currentOffsets,
            [prayer]: newOffset
          }
        };
        StorageFacade.saveSettings(updated);
        return updated;
      });
    }
  };

  const onUpdateVolume = (prayer: string, value: number) => {
    if (handleUpdateVolume) {
      handleUpdateVolume(prayer, value);
    } else if (setSettings) {
      setSettings(prev => {
        const updated = {
          ...prev,
          prayerVolumes: {
            ...(prev.prayerVolumes || {}),
            [prayer]: value
          }
        };
        StorageFacade.saveSettings(updated);
        return updated;
      });
    }
  };

  const { countdownStr, arabicNextName, nextPrayerName } = getExactCountdown(times, currentTime);

  return (
    <div className="space-y-5">
      {/* Clock & Countdown Header Card */}
      <PrayerCityCountdownCard
        currentTime={currentTime}
        activeHijri={activeHijri}
        cityName={settings.cityName}
        clockFace={clockFace}
        setClockFace={setClockFace}
        arabicNextName={arabicNextName}
        countdownStr={countdownStr}
        nextPrayerTimeStr={times[nextPrayerName as PrayerName] || ''}
      />

      {/* Active Prohibited Window Alert */}
      {activeProhibitedWindow && (
        <div
          role="status"
          className="bg-danger/10 border border-danger/35 rounded-[var(--radius-card)] p-4 flex items-start justify-between gap-3 text-right"
        >
          <div className="flex items-start gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-[var(--radius-row)] bg-danger/15 text-danger flex items-center justify-center shrink-0">
              <AlertTriangle className="w-4 h-4" />
            </div>
            <div className="space-y-0.5 min-w-0">
              <h4 className="text-xs font-black text-danger">{activeProhibitedWindow.title}</h4>
              <p className="text-[11px] text-text-secondary font-semibold leading-relaxed">
                {activeProhibitedWindow.subtitle}
              </p>
            </div>
          </div>
          {onNavigateTab && (
            <button
              type="button"
              onClick={() => onNavigateTab(activeProhibitedWindow.actionTab)}
              className="py-1.5 px-3 bg-danger/15 hover:bg-danger/25 text-danger border border-danger/30 rounded-[var(--radius-row)] text-[11px] font-black cursor-pointer whitespace-nowrap shrink-0"
            >
              الأذكار
            </button>
          )}
        </div>
      )}

      {/* List of Prayer Times with Sound Mode Switcher */}
      <div className="space-y-3">
        {(['Fajr', 'Sunrise', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'] as (PrayerName | 'Sunrise')[]).map((pName) => {
          const pTime = times[pName as PrayerName];
          const isNext = pName === nextPrayerName;
          const sMode = activeSoundModes[pName] || 'adhan';
          const arabicName = getArabicPrayerName(pName as PrayerName) || (pName === 'Sunrise' ? 'الشروق' : pName);
          const prayerOffset = (settings.prayerOffsets || {})[pName as PrayerName] || 0;
          const activeMuezzinId = activePrayerMuezzins[pName] || (pName === 'Fajr' ? activeFajrMuezzin : activeCurrentMuezzin);
          const prayerVolume = settings.prayerVolumes?.[pName] ?? audioVolume;

          const handleCycleSoundMode = () => {
            const cycle: ('adhan' | 'beep' | 'vibrate' | 'silent')[] = ['adhan', 'beep', 'vibrate', 'silent'];
            const nextIdx = (cycle.indexOf(sMode) + 1) % cycle.length;
            const nextMode = cycle[nextIdx];
            updateSoundModes(prev => ({ ...prev, [pName]: nextMode }));

            const modesText = {
              adhan: 'الأذان الكامل',
              beep: 'رنين التنبيه',
              vibrate: 'الاهتزاز فقط',
              silent: 'الوضع الصامت'
            };
            setLogSuccessMessage(`تم تغيير وضع تنبيه صلاة ${arabicName} إلى: ${modesText[nextMode]}`);
          };

          const isItemPlaying = playingPrayer === pName || (isPlaying && currentPlayingPrayer === pName);

          return (
            <PrayerTimeRowItem
              key={pName}
              pName={pName}
              pTime={pTime}
              isNext={isNext}
              sMode={sMode}
              arabicName={arabicName}
              isPlaying={isItemPlaying}
              currentPlayingPrayer={playingPrayer || (currentPlayingPrayer as string | null)}
              activeHijriMonth={activeHijri.month}
              prayerOffset={prayerOffset}
              activeMuezzinId={activeMuezzinId}
              muezzins={muezzins}
              downloadedTrackIds={downloadedTrackIds}
              prayerVolume={prayerVolume}
              isDuhaProhibited={pName === 'Sunrise' && Boolean(activeProhibitedWindow)}
              onCycleSoundMode={handleCycleSoundMode}
              onTogglePlayAthan={() => handleRowTogglePlay(pName, arabicName, activeMuezzinId, prayerVolume)}
              onOpenDuhaModal={() => setShowDuhaModal(true)}
              onOpenNightPrayersModal={() => setShowNightPrayersModal(true)}
              onUpdateOffset={(amount) => onUpdateOffset(pName, amount)}
              onOpenPrayerSettings={() => {
                if (onNavigateTab) {
                  onNavigateTab('settings', 'prayer');
                } else {
                  window.dispatchEvent(new CustomEvent('open-prayer-settings'));
                }
              }}
              onSelectMuezzin={(val) => {
                updatePrayerMuezzin(pName, val);
                setLogSuccessMessage(`تم تحديد الصوت لـ ${arabicName}`);
              }}
              onUpdateVolume={(val) => {
                onUpdateVolume(pName, val);
              }}
            />
          );
        })}
      </div>

      {/* Integrated Calculation Method & Madhab Summary Card (SSOT link to Settings) */}
      <PrayerCalcMethodCard
        settings={settings}
        setSettings={setSettings}
        setLogSuccessMessage={setLogSuccessMessage}
        onNavigateTab={onNavigateTab}
      />

      {/* Holy Cities & Al-Aqsa Card */}
      <HolyCitiesPrayerTimesCard
        activeTargetDate={activeTargetDate}
        currentTime={currentTime}
        calcMethod={settings.calcMethod}
        madhab={settings.madhab}
      />
    </div>
  );
};

export default PrayerTimesView;
