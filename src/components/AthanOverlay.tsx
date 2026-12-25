import React, { useState, useEffect } from 'react';
import { Capacitor } from '@capacitor/core';
import { motion, AnimatePresence } from 'motion/react';
import { Volume2, VolumeX, X, Sparkles, RotateCcw, AlertTriangle, Moon, Sunrise, ChevronDown } from 'lucide-react';
import { defaultMuezzins, getCustomAudios, archiveMuezzins, getDownloadedTrackIds } from '../utils/audioStorage';
import type { MuezzinOption } from '../types';
import MosqueBackdrop, { BackdropType } from './MosqueBackdrop';
import { resolveMuezzinId } from '../utils/muezzinResolver';
import { getRingCoordinatorEnabled } from '../services/athanAlarmPlugin';
import companionIcon from '../assets/images/hemmaty_logo.png';
import { toArabicNumbers } from '../utils/hijri';

export interface ShouldAttachBackgroundRetryOptions {
  isOpen: boolean;
  isPlaying: boolean;
  showDua: boolean;
  isNativePlatform: boolean;
  ringCoordinatorEnabled: boolean;
  flagResolved?: boolean;
}

export function shouldAttachBackgroundRetryListener({
  isOpen,
  isPlaying,
  showDua,
  isNativePlatform,
  ringCoordinatorEnabled,
  flagResolved = true,
}: ShouldAttachBackgroundRetryOptions): boolean {
  if (!isOpen || isPlaying || showDua) return false;
  if (isNativePlatform && (!flagResolved || ringCoordinatorEnabled)) return false;
  return true;
}

export function setupAthanBackgroundRetry(params: {
  targetWindow: Pick<Window, 'addEventListener' | 'removeEventListener'> | undefined;
  isOpen: boolean;
  isPlaying: boolean;
  showDua: boolean;
  isNativePlatform: boolean;
  ringCoordinatorEnabled: boolean;
  flagResolved?: boolean;
  onRetry: () => void;
}): () => void {
  if (
    !params.targetWindow ||
    !shouldAttachBackgroundRetryListener({
      isOpen: params.isOpen,
      isPlaying: params.isPlaying,
      showDua: params.showDua,
      isNativePlatform: params.isNativePlatform,
      ringCoordinatorEnabled: params.ringCoordinatorEnabled,
      flagResolved: params.flagResolved,
    })
  ) {
    return () => {};
  }

  const handleUserGesture = (e: Event) => {
    const target = (e as PointerEvent).target as HTMLElement | null;
    if (
      target &&
      (target.tagName === 'SELECT' ||
        target.tagName === 'OPTION' ||
        target.tagName === 'BUTTON' ||
        target.closest?.('select') ||
        target.closest?.('button'))
    ) {
      return;
    }
    params.onRetry();
  };

  params.targetWindow.addEventListener('pointerdown', handleUserGesture, { once: true });
  return () => {
    params.targetWindow?.removeEventListener('pointerdown', handleUserGesture);
  };
}

export function shouldLockOverlayWebControls(
  isNativePlatform: boolean,
  ringCoordinatorEnabled: boolean,
  isSimulation: boolean = false
): boolean {
  if (isSimulation) return false;
  return Boolean(isNativePlatform && ringCoordinatorEnabled);
}

export interface HandleOverlayMuezzinChangeParams {
  newId: string;
  controlsLocked: boolean;
  updateOverride: (id: string | null) => void;
  stopAthan: () => void;
  togglePlayAthan: (muezzinId?: string) => void;
  scheduleToggle?: (fn: () => void) => void;
}

export function handleOverlayMuezzinChange({
  newId,
  controlsLocked,
  updateOverride,
  stopAthan,
  togglePlayAthan,
  scheduleToggle = (fn) => {
    setTimeout(fn, 50);
  },
}: HandleOverlayMuezzinChangeParams): void {
  if (controlsLocked) {
    return;
  }
  updateOverride(newId);
  stopAthan();
  scheduleToggle(() => {
    togglePlayAthan(newId);
  });
}

interface AthanOverlayProps {
  isOpen: boolean;
  onClose: () => void;
  prayerName: string;
  prayerTime: string;
  audioRef: React.MutableRefObject<HTMLAudioElement | null>;
  isPlaying: boolean;
  currentPhraseIdx: number;
  overrideMuezzinId?: string | null;
  setOverrideMuezzinId?: (id: string | null) => void;
  togglePlayAthan: (muezzinId?: string) => void;
  stopAthan: () => void;
  audioError?: string | null;
  onRetryWithLocal?: () => void;
}

export default function AthanOverlay({
  isOpen,
  onClose,
  prayerName,
  prayerTime,
  audioRef,
  isPlaying,
  currentPhraseIdx,
  overrideMuezzinId,
  setOverrideMuezzinId,
  togglePlayAthan,
  stopAthan,
  audioError,
  onRetryWithLocal,
}: AthanOverlayProps) {
  const [localOverride, setLocalOverride] = useState<string | null>(null);
  const currentOverride = overrideMuezzinId !== undefined ? overrideMuezzinId : localOverride;
  const updateOverride = (id: string | null) => {
    setLocalOverride(id);
    setOverrideMuezzinId?.(id);
  };

  const handleClose = () => {
    updateOverride(null);
    onClose();
  };

  const [isMuted, setIsMuted] = useState(false);
  const [showDua, setShowDua] = useState(false);
  const [hasStartedPlaying, setHasStartedPlaying] = useState(false);
  const [muezzinOptions, setMuezzinOptions] = useState<MuezzinOption[]>(defaultMuezzins as MuezzinOption[]);
  const [downloadedTrackIds, setDownloadedTrackIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (!isOpen) {
      updateOverride(null);
    }
  }, [isOpen]);

  useEffect(() => {
    getCustomAudios().then(tracks => {
      setMuezzinOptions([...defaultMuezzins, ...archiveMuezzins, ...tracks]);
    }).catch(err => {
      console.error('Failed to load custom muezzins in overlay:', err);
    });
    getDownloadedTrackIds().then(setDownloadedTrackIds).catch(console.error);
  }, [isOpen]);

  const isSunrise = prayerName === 'الشروق' || prayerName === 'تنبيه شروق الشمس' || prayerName === 'Sunrise';

  const prayerKeyMap: Record<string, string> = {
    'الفجر': 'Fajr',
    'الشروق': 'Sunrise',
    'تنبيه شروق الشمس': 'Sunrise',
    'الظهر': 'Dhuhr',
    'العصر': 'Asr',
    'المغرب': 'Maghrib',
    'العشاء': 'Isha',
  };
  const pKey = prayerKeyMap[prayerName] || prayerName;
  const activeMuezzinId = currentOverride || resolveMuezzinId(pKey);

  const activeMuezzin = React.useMemo(() => {
    return muezzinOptions.find(m => m.id === activeMuezzinId);
  }, [activeMuezzinId, muezzinOptions]);

  const isFajrTrack = activeMuezzin?.isFajr ?? false;

  const overlayPhrases = React.useMemo(() => {
    if (isSunrise) {
      return [
        { arabic: 'أَشْرَقَتِ الشَّمْسُ وَأَشْرَقَ المُلْكُ لِلَّهِ رَبِّ العَالَمِينَ', english: 'The sun has risen and the kingdom belongs to Allah' },
        { arabic: 'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ ، سُبْحَانَ اللَّهِ العَظِيمِ', english: 'Glory be to Allah and His praise, Glory be to Allah the Supreme' },
      ];
    }

    const phrases = [
      { arabic: 'الله أكبر .. الله أكبر', english: 'Allah is the Greatest, Allah is the Greatest' },
      { arabic: 'الله أكبر .. الله أكبر', english: 'Allah is the Greatest, Allah is the Greatest' },
      { arabic: 'أشهد أن لا إله إلا الله', english: 'I bear witness that there is no deity but Allah' },
      { arabic: 'أشهد أن لا إله إلا الله', english: 'I bear witness that there is no deity but Allah' },
      { arabic: 'أشهد أن محمداً رسول الله', english: 'I bear witness that Muhammad is the Messenger of Allah' },
      { arabic: 'أشهد أن محمداً رسول الله', english: 'I bear witness that Muhammad is the Messenger of Allah' },
      { arabic: 'حي على الصلاة', english: 'Hasten to prayer' },
      { arabic: 'حي على الصلاة', english: 'Hasten to prayer' },
      { arabic: 'حي على الفلاح', english: 'Hasten to success' },
      { arabic: 'حي على الفلاح', english: 'Hasten to success' },
    ];

    if (isFajrTrack) {
      phrases.push(
        { arabic: 'الصلاة خير من النوم', english: 'Prayer is better than sleep' },
        { arabic: 'الصلاة خير من النوم', english: 'Prayer is better than sleep' }
      );
    }

    phrases.push(
      { arabic: 'الله أكبر .. الله أكبر', english: 'Allah is the Greatest, Allah is the Greatest' },
      { arabic: 'لا إله إلا الله', english: 'There is no deity but Allah' }
    );

    return phrases;
  }, [isFajrTrack, isSunrise]);

  useEffect(() => {
    if (isOpen) {
      setShowDua(false);
      setHasStartedPlaying(false);
    }
  }, [isOpen]);

  useEffect(() => {
    if (isOpen && isPlaying) {
      setHasStartedPlaying(true);
    }
  }, [isOpen, isPlaying]);

  const [nativeCoordinatorFlag, setNativeCoordinatorFlag] = useState<{
    resolved: boolean;
    enabled: boolean;
  }>(() => ({
    resolved: !Capacitor.isNativePlatform(),
    enabled: false,
  }));

  useEffect(() => {
    if (!Capacitor.isNativePlatform()) {
      setNativeCoordinatorFlag({ resolved: true, enabled: false });
      return;
    }
    let cancelled = false;
    getRingCoordinatorEnabled()
      .then((enabled) => {
        if (!cancelled) {
          setNativeCoordinatorFlag({ resolved: true, enabled: Boolean(enabled) });
        }
      })
      .catch(() => {
        if (!cancelled) {
          setNativeCoordinatorFlag({ resolved: true, enabled: false });
        }
      });
    return () => {
      cancelled = true;
    };
  }, [isOpen]);

  const [isSimulationSession, setIsSimulationSession] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const onSimulation = (e: Event) => {
      const detail = (e as CustomEvent<{ autoAthan?: boolean } | null>).detail;
      setIsSimulationSession(!detail?.autoAthan);
    };
    const onNativeOverlay = (e: Event) => {
      const detail = (e as CustomEvent<{ isTest?: boolean } | null>).detail;
      setIsSimulationSession(Boolean(detail?.isTest));
    };
    window.addEventListener('trigger-athan-simulation', onSimulation);
    window.addEventListener('hemmaty-native-open-athan-overlay', onNativeOverlay);
    return () => {
      window.removeEventListener('trigger-athan-simulation', onSimulation);
      window.removeEventListener('hemmaty-native-open-athan-overlay', onNativeOverlay);
    };
  }, []);

  useEffect(() => {
    if (!isOpen) {
      setIsSimulationSession(false);
    }
  }, [isOpen]);

  const controlsLocked = shouldLockOverlayWebControls(
    Capacitor.isNativePlatform(),
    nativeCoordinatorFlag.enabled,
    isSimulationSession
  );

  useEffect(() => {
    return setupAthanBackgroundRetry({
      targetWindow: typeof window !== 'undefined' ? window : undefined,
      isOpen,
      isPlaying,
      showDua,
      isNativePlatform: Capacitor.isNativePlatform(),
      ringCoordinatorEnabled: nativeCoordinatorFlag.enabled,
      flagResolved: nativeCoordinatorFlag.resolved,
      onRetry: () => {
        if (onRetryWithLocal) {
          onRetryWithLocal();
        } else {
          togglePlayAthan(activeMuezzinId);
        }
      },
    });
  }, [
    isOpen,
    isPlaying,
    showDua,
    activeMuezzinId,
    onRetryWithLocal,
    togglePlayAthan,
    nativeCoordinatorFlag.enabled,
    nativeCoordinatorFlag.resolved,
  ]);

  useEffect(() => {
    if (isOpen && hasStartedPlaying && !isPlaying && !isSunrise) {
      setShowDua(true);
    }
  }, [isOpen, isPlaying, hasStartedPlaying, isSunrise]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.muted = isMuted;
    }
  }, [isMuted, audioRef, isPlaying]);

  if (!isOpen) return null;

  const activePhraseIdx = currentPhraseIdx >= 0 && currentPhraseIdx < overlayPhrases.length ? currentPhraseIdx : 0;
  const activePhrase = overlayPhrases[activePhraseIdx];

  const getMosqueBackdropKey = (muezzinId: string): BackdropType => {
    if (isSunrise) return 'gold';
    switch (muezzinId) {
      case 'makkah':
      case 'fajr_makkah':
        return 'kaaba';
      case 'medina':
      case 'fajr_medina':
        return 'emerald';
      case 'aqsa':
      case 'fajr_aqsa':
        return 'banner';
      case 'fajr_yusuf':
        return 'night_sky';
      default:
        return 'classic';
    }
  };

  const backdropType = getMosqueBackdropKey(activeMuezzinId);

  const handleRetry = () => {
    if (controlsLocked) return;
    if (onRetryWithLocal) {
      onRetryWithLocal();
    } else {
      togglePlayAthan(activeMuezzinId);
    }
  };

  const formattedTime = prayerTime ? toArabicNumbers(prayerTime) : '';

  return (
    <div
      id="athan-minimalist-overlay"
      role="dialog"
      aria-modal="true"
      aria-label={isSunrise ? 'تنبيه شروق الشمس' : `نداء صلاة ${prayerName}`}
      className="fixed inset-0 z-50 h-[100dvh] bg-[#06110e] flex flex-col justify-between px-4 py-4 sm:px-8 sm:py-6 text-white font-sans overflow-hidden"
      dir="rtl"
    >
      {/* Mosque Backdrop */}
      <div className="absolute inset-0 scale-105 opacity-55 pointer-events-none overflow-hidden">
        <MosqueBackdrop type={backdropType} renderMode="illustrated" opacity={65} />
      </div>

      {/* Unified Calm Emerald-Slate Atmospheric Scrim */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#06110e]/85 via-[#071512]/78 to-[#040b09]/95 pointer-events-none" />

      {/* Top Bar: Brand Logo + Prayer Title + Quiet Controls */}
      <header className="relative z-10 w-full max-w-xl mx-auto flex items-center justify-between gap-3 pb-3 border-b border-white/10 shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-9 h-9 rounded-[var(--radius-row)] overflow-hidden border border-white/12 bg-white/[0.06] shrink-0">
            <img
              src={companionIcon}
              alt="هِمَّتِي"
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).src = '/images/logo.jpg';
              }}
              className="w-full h-full object-cover select-none"
              referrerPolicy="no-referrer"
            />
          </div>
          <div className="min-w-0 text-right">
            <span className="text-[11px] font-bold text-emerald-300/90 block leading-tight">
              {isSunrise ? 'تنبيه الشروق' : 'نداء الصلاة'}
            </span>
            <h2 className="text-sm font-black text-white leading-tight truncate flex items-center gap-2">
              <span>{isSunrise ? 'شروق الشمس' : `صلاة ${prayerName}`}</span>
              {formattedTime && (
                <span className="text-xs font-bold text-amber-200/90 tabular-nums">
                  {formattedTime}
                </span>
              )}
            </h2>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setIsMuted(!isMuted)}
            className="min-h-10 min-w-10 rounded-[var(--radius-row)] bg-white/[0.06] hover:bg-white/[0.12] border border-white/12 cursor-pointer transition-colors text-white/85 hover:text-white flex items-center justify-center"
            title={isMuted ? 'إلغاء الكتم' : 'كتم الصوت'}
            aria-label={isMuted ? 'إلغاء كتم صوت الأذان' : 'كتم صوت الأذان'}
          >
            {isMuted ? (
              <VolumeX className="w-4 h-4 text-rose-300" aria-hidden="true" />
            ) : (
              <Volume2 className="w-4 h-4 text-emerald-300" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              stopAthan();
              handleClose();
            }}
            className="min-h-10 min-w-10 rounded-[var(--radius-row)] bg-white/[0.06] hover:bg-rose-500/20 border border-white/12 hover:border-rose-400/40 cursor-pointer transition-colors text-white/85 hover:text-rose-200 flex items-center justify-center"
            title="إغلاق"
            aria-label="إغلاق نافذة الأذان"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </header>

      {/* Main Content Area: Balanced Centerpiece inside 100dvh */}
      <main className="relative z-10 flex-1 min-h-0 flex flex-col items-center justify-center text-center gap-4 sm:gap-5 w-full max-w-lg mx-auto py-2">
        {/* Serene Focal Orb with Compositor-Only Breathing Rings */}
        <div className="relative flex items-center justify-center w-24 h-24 sm:w-28 sm:h-28 shrink-0">
          {isPlaying && !isMuted && (
            <>
              <motion.span
                aria-hidden="true"
                initial={{ scale: 0.9, opacity: 0.45 }}
                animate={{ scale: 1.5, opacity: 0 }}
                transition={{ duration: 2.6, repeat: Infinity, ease: 'easeOut' }}
                className="absolute inset-2 rounded-full border border-emerald-400/40 pointer-events-none"
              />
              <motion.span
                aria-hidden="true"
                initial={{ scale: 0.9, opacity: 0.35 }}
                animate={{ scale: 1.38, opacity: 0 }}
                transition={{ duration: 2.6, repeat: Infinity, delay: 1.1, ease: 'easeOut' }}
                className="absolute inset-2 rounded-full border border-amber-300/35 pointer-events-none"
              />
            </>
          )}
          <div className="relative w-18 h-18 sm:w-20 sm:h-20 rounded-full bg-white/[0.06] border border-white/15 backdrop-blur-sm flex items-center justify-center text-amber-200">
            {isSunrise ? (
              <Sunrise className="w-8 h-8 sm:w-9 sm:h-9" aria-hidden="true" />
            ) : (
              <Moon className="w-8 h-8 sm:w-9 sm:h-9" aria-hidden="true" />
            )}
          </div>
        </div>

        {/* Big Focal Phrase or Post-Athan Dua (no nested card clutter) */}
        <AnimatePresence mode="wait">
          {!showDua ? (
            <motion.div
              key={`phrase-${activePhraseIdx}`}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
              className="space-y-2.5 w-full min-h-[104px] flex flex-col justify-center px-2"
            >
              <p className="text-2xl sm:text-3xl md:text-4xl font-black text-amber-100 leading-relaxed tracking-normal">
                {activePhrase?.arabic}
              </p>
              <p className="text-xs text-white/55 font-medium max-w-md mx-auto leading-relaxed">
                {activePhrase?.english}
              </p>
            </motion.div>
          ) : (
            <motion.div
              key="post-athan-dua"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              className="w-full max-w-md py-4 px-5 bg-white/[0.05] border border-white/12 rounded-[var(--radius-card)] backdrop-blur-sm text-right space-y-3"
            >
              <div className="flex items-center gap-1.5 text-amber-200">
                <Sparkles className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span className="text-[11px] font-extrabold">دعاء ما بعد الأذان</span>
              </div>
              <p className="text-sm font-bold text-white/95 leading-relaxed">
                &ldquo;اللَّهُمَّ رَبَّ هَذِهِ الدَّعْوَةِ التَّامَّةِ، وَالصَّلَاةِ الْقَائِمَةِ، آتِ مُحَمَّدًا الْوَسِيلَةَ وَالْفَضِيلَةَ، وَابْعَثْهُ مَقَامًا مَحْمُودًا الَّذِي وَعَدْتَهُ.&rdquo;
              </p>
              <p className="text-[11px] text-emerald-300/90 font-medium leading-relaxed border-t border-white/10 pt-2.5">
                حلت لك شفاعة الحبيب المصطفى ﷺ يوم القيامة بإذن الله.
              </p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Playback Action & Muezzin Picker */}
        <div className="w-full max-w-sm space-y-2.5">
          {audioError && (
            <div className="w-full p-3.5 bg-amber-500/15 border border-amber-400/35 rounded-[var(--radius-row)] text-right text-amber-100 text-xs space-y-2">
              <div className="flex items-center gap-2 font-bold text-amber-200">
                <AlertTriangle className="w-4 h-4 text-amber-300 shrink-0" aria-hidden="true" />
                <span>تعذر تشغيل الصوت</span>
              </div>
              <p className="leading-relaxed text-[11px] text-amber-100/90">{audioError}</p>
              <button
                type="button"
                onClick={handleRetry}
                disabled={controlsLocked}
                aria-disabled={controlsLocked}
                className="w-full min-h-10 py-2 px-4 bg-amber-400 hover:bg-amber-300 text-slate-950 font-black rounded-[var(--radius-row)] text-xs flex items-center justify-center gap-2 cursor-pointer transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <RotateCcw className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>إعادة المحاولة</span>
              </button>
            </div>
          )}

          {!isPlaying && !audioError && !showDua && (
            <button
              type="button"
              onClick={handleRetry}
              disabled={controlsLocked}
              aria-disabled={controlsLocked}
              className="w-full min-h-12 py-3 px-5 bg-emerald-500 hover:bg-emerald-400 active:scale-[0.99] text-[#06110e] font-black rounded-[var(--radius-row)] text-sm flex items-center justify-center gap-2 shadow-lg shadow-emerald-950/40 transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Volume2 className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>تشغيل صوت الأذان</span>
            </button>
          )}

          {!isSunrise && (
            <div className="space-y-1.5 text-right">
              <div className="flex items-center justify-between px-1">
                <label
                  htmlFor="athan-muezzin-select"
                  className="text-[11px] font-bold text-white/70"
                >
                  المؤذن
                </label>
                {isSimulationSession && (
                  <span className="text-[10.5px] font-bold text-emerald-300/90">
                    وضع التجربة والمعاينة
                  </span>
                )}
              </div>
              <div className="relative flex items-center rounded-[var(--radius-row)] bg-white/[0.07] hover:bg-white/[0.1] border border-white/15 focus-within:border-emerald-400/60 transition-colors">
                <select
                  id="athan-muezzin-select"
                  dir="rtl"
                  value={activeMuezzinId}
                  disabled={controlsLocked}
                  aria-disabled={controlsLocked}
                  onChange={(e) => {
                    handleOverlayMuezzinChange({
                      newId: e.target.value,
                      controlsLocked,
                      updateOverride,
                      stopAthan,
                      togglePlayAthan,
                    });
                  }}
                  aria-label="اختيار صوت المؤذن"
                  className="w-full appearance-none bg-transparent text-amber-200 font-bold text-xs py-3 pr-3.5 pl-9 cursor-pointer outline-none border-none text-right truncate focus:ring-0 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {muezzinOptions.map(m => {
                    const isDownloaded = downloadedTrackIds.has(m.id) || m.id.startsWith('custom_');
                    const tag = isDownloaded ? '[محفوظ] ' : '';
                    return (
                      <option key={m.id} value={m.id} className="bg-[#0b1a16] text-white">
                        {tag + m.name}
                      </option>
                    );
                  })}
                </select>
                <ChevronDown
                  className="w-4 h-4 text-amber-200/80 pointer-events-none absolute left-3 shrink-0"
                  aria-hidden="true"
                />
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Footer: Gentle Reminder + Unified Primary CTA */}
      <footer className="relative z-10 w-full max-w-xl mx-auto border-t border-white/10 pt-3.5 flex flex-col sm:flex-row justify-between items-center gap-3 shrink-0">
        <p className="text-[11px] text-white/65 font-medium text-center sm:text-right leading-relaxed max-w-sm">
          {isSunrise
            ? '«من صلى الفجر في جماعة ثم قعد يذكر الله حتى تطلع الشمس ثم صلى ركعتين كانت له كأجر حجة وعمرة تامّتين».'
            : 'صلاة الجماعة تفضل صلاة الفذ بسبعٍ وعشرين درجة. تقبل الله طاعتك.'}
        </p>
        <button
          type="button"
          onClick={() => {
            stopAthan();
            handleClose();
          }}
          className="w-full sm:w-auto min-h-11 py-2.5 px-7 bg-accent hover:bg-accent/90 text-white font-black rounded-[var(--radius-row)] text-xs transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          {isSunrise ? 'تمت القراءة · إغلاق' : 'العودة للتطبيق'}
        </button>
      </footer>
    </div>
  );
}
