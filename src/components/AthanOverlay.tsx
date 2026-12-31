import React, { useState, useEffect } from 'react';
import { Capacitor } from '@capacitor/core';
import { motion, AnimatePresence } from 'motion/react';
import { Volume2, VolumeX, X, Sparkles, RotateCcw, AlertTriangle, Moon, Sunrise, ChevronDown, Settings, BookOpen, Timer, Maximize2, Square, Bell } from 'lucide-react';
import { defaultMuezzins, getCustomAudios, archiveMuezzins, getDownloadedTrackIds } from '../utils/audioStorage';
import type { MuezzinOption } from '../types';
import MosqueBackdrop, { BackdropType } from './MosqueBackdrop';
import { resolveMuezzinId } from '../utils/muezzinResolver';
import { getRingCoordinatorEnabled } from '../services/athanAlarmPlugin';
import companionIcon from '../assets/images/hemmaty_logo.png';
import { toArabicNumbers } from '../utils/hijri';
import { safeGetItem, safeSetItem } from '../utils/storage';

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
  const [displayMode, setDisplayMode] = useState<'card' | 'banner' | 'fullscreen'>(() => {
    const saved = safeGetItem('hemmaty_athan_display_mode');
    return saved === 'banner' || saved === 'fullscreen' || saved === 'card' ? saved : 'fullscreen';
  });
  const [showIqamaTimer, setShowIqamaTimer] = useState(false);
  const [iqamaSecondsLeft, setIqamaSecondsLeft] = useState(15 * 60);

  useEffect(() => {
    const onModeChange = (e: Event) => {
      const next = (e as CustomEvent<string>).detail;
      if (next === 'card' || next === 'banner' || next === 'fullscreen') {
        setDisplayMode(next);
      }
    };
    window.addEventListener('hemmaty-athan-display-mode-changed', onModeChange);
    return () => window.removeEventListener('hemmaty-athan-display-mode-changed', onModeChange);
  }, []);

  useEffect(() => {
    if (!isOpen) {
      setShowIqamaTimer(false);
      setIqamaSecondsLeft(15 * 60);
      return;
    }
    const saved = safeGetItem('hemmaty_athan_display_mode');
    if (saved === 'card' || saved === 'banner' || saved === 'fullscreen') {
      setDisplayMode(saved);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen || !showIqamaTimer) return;
    const id = window.setInterval(() => {
      setIqamaSecondsLeft((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => window.clearInterval(id);
  }, [isOpen, showIqamaTimer]);

  const cycleDisplayMode = () => {
    const order: Array<'fullscreen' | 'card' | 'banner'> = ['fullscreen', 'card', 'banner'];
    const next = order[(order.indexOf(displayMode) + 1) % order.length];
    setDisplayMode(next);
    safeSetItem('hemmaty_athan_display_mode', next);
    window.dispatchEvent(new CustomEvent('hemmaty-athan-display-mode-changed', { detail: next }));
  };

  const formatIqamaClock = (sec: number) => {
    const m = Math.floor(sec / 60);
    const r = sec % 60;
    return `${toArabicNumbers(String(m).padStart(2, '0'))}:${toArabicNumbers(String(r).padStart(2, '0'))}`;
  };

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

  const handleOpenAthanSettings = () => {
    stopAthan();
    handleClose();
    window.dispatchEvent(
      new CustomEvent('change-settings-subtab', {
        detail: { subTab: 'adhan' },
      })
    );
  };

  if (displayMode === 'banner') {
    return (
      <div
        id="athan-minimalist-overlay"
        role="dialog"
        aria-modal="false"
        aria-label={isSunrise ? 'تنبيه شروق الشمس' : `نداء صلاة ${prayerName}`}
        className="fixed inset-x-0 top-3 z-50 px-3 sm:px-6 pointer-events-none font-sans"
        dir="rtl"
      >
        <motion.div
          initial={{ opacity: 0, y: -24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.26, ease: [0.16, 1, 0.3, 1] }}
          className="pointer-events-auto max-w-lg mx-auto rounded-[var(--radius-card)] bg-[#061813]/95 backdrop-blur-md border border-amber-300/35 shadow-2xl p-3.5 text-white space-y-2.5"
        >
          <div className="flex items-center justify-between gap-2.5">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-10 h-10 rounded-[var(--radius-row)] overflow-hidden border border-amber-200/30 shrink-0">
                <img
                  src={companionIcon}
                  alt="هِمَّتِي"
                  onError={(e) => {
                    (e.currentTarget as HTMLImageElement).src = '/images/logo.jpg';
                  }}
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
              </div>
              <div className="min-w-0">
                <div className="text-[10.5px] font-bold text-amber-200/90 flex items-center gap-1.5">
                  <span>{isSunrise ? 'تنبيه الشروق' : `نداء صلاة ${prayerName}`}</span>
                  {formattedTime && <span className="tabular-nums text-amber-300">{formattedTime}</span>}
                </div>
                <p className="text-xs font-black text-white truncate">
                  {showIqamaTimer
                    ? `متبقي على الإقامة: ${formatIqamaClock(iqamaSecondsLeft)}`
                    : activePhrase?.arabic}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              {!isSunrise && (
                <button
                  type="button"
                  onClick={() => setShowIqamaTimer((v) => !v)}
                  aria-label="عداد الإقامة"
                  className={`w-8 h-8 rounded-lg border flex items-center justify-center cursor-pointer ${
                    showIqamaTimer ? 'bg-amber-400/20 border-amber-300/45 text-amber-200' : 'bg-white/10 border-white/10 text-white/80'
                  }`}
                >
                  <Timer className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              )}
              <button
                type="button"
                onClick={cycleDisplayMode}
                title="تبديل نمط العرض"
                aria-label="تبديل نمط شاشة الأذان"
                className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 border border-white/10 flex items-center justify-center cursor-pointer text-amber-200"
              >
                <Maximize2 className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => setIsMuted(!isMuted)}
                aria-label={isMuted ? 'إلغاء كتم الصوت' : 'كتم الصوت'}
                className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer"
              >
                {isMuted ? <VolumeX className="w-3.5 h-3.5 text-rose-300" /> : <Volume2 className="w-3.5 h-3.5 text-emerald-300" />}
              </button>
              <button
                type="button"
                onClick={() => {
                  stopAthan();
                  handleClose();
                }}
                aria-label="إغلاق نافذة الأذان"
                className="w-8 h-8 rounded-lg bg-white/10 hover:bg-rose-500/30 flex items-center justify-center cursor-pointer"
              >
                <X className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>

          {!isSunrise && (
            <div className="flex items-center gap-2">
              <select
                id="athan-muezzin-select"
                dir="rtl"
                value={activeMuezzinId}
                disabled={controlsLocked}
                onChange={(e) =>
                  handleOverlayMuezzinChange({
                    newId: e.target.value,
                    controlsLocked,
                    updateOverride,
                    stopAthan,
                    togglePlayAthan,
                  })
                }
                aria-label="اختيار صوت المؤذن"
                className="flex-1 min-w-0 bg-white/10 border border-white/15 rounded-lg text-[11px] font-bold text-amber-200 px-2.5 py-1.5 outline-none"
              >
                {muezzinOptions.map((m) => (
                  <option key={m.id} value={m.id} className="bg-[#0b1a16] text-white">
                    {m.name}
                  </option>
                ))}
              </select>
              {!isPlaying && !audioError && (
                <button
                  type="button"
                  onClick={handleRetry}
                  disabled={controlsLocked}
                  className="px-3 py-1.5 rounded-lg bg-emerald-500 text-[#040d0a] text-[11px] font-black cursor-pointer whitespace-nowrap shrink-0"
                >
                  تشغيل
                </button>
              )}
              <button
                type="button"
                onClick={handleOpenAthanSettings}
                aria-label="فتح إعدادات الأذان"
                className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white/80 cursor-pointer shrink-0"
              >
                <Settings className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          )}
        </motion.div>
      </div>
    );
  }

  const isCardMode = displayMode === 'card';

  return (
    <div
      id="athan-minimalist-overlay"
      role="dialog"
      aria-modal="true"
      aria-label={isSunrise ? 'تنبيه شروق الشمس' : `نداء صلاة ${prayerName}`}
      className={
        isCardMode
          ? 'fixed inset-0 z-50 h-[100dvh] bg-black/55 backdrop-blur-xs flex items-center justify-center p-4 text-white font-sans overflow-hidden'
          : 'fixed inset-0 z-50 h-[100dvh] bg-[#040d0a] flex flex-col justify-between px-4 py-3.5 sm:px-8 sm:py-5 text-white font-sans overflow-hidden'
      }
      dir="rtl"
    >
      <div
        className={
          isCardMode
            ? 'relative w-full max-w-md max-h-[90dvh] rounded-[28px] border border-amber-200/30 bg-[#040d0a] shadow-2xl flex flex-col justify-between px-4 py-4 overflow-hidden'
            : 'contents'
        }
      >
      {/* Mosque Backdrop */}
      <div className="absolute inset-0 scale-105 opacity-60 pointer-events-none overflow-hidden">
        <MosqueBackdrop type={backdropType} renderMode="illustrated" opacity={72} />
      </div>

      {/* Serene Layered Sanctuary Vignette & Atmospheric Light */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#040d0a]/88 via-[#061813]/72 to-[#030907]/96 pointer-events-none" />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,rgba(217,179,102,0.14),transparent_58%)] pointer-events-none"
      />

      {/* Top Bar: Brand Logo + Prayer Title + Primary Quick Controls */}
      <header className="relative z-10 w-full max-w-xl mx-auto pb-3 border-b border-amber-200/15 shrink-0 space-y-2.5">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0 flex-1">
            <div className="w-10 h-10 rounded-[var(--radius-row)] overflow-hidden border border-amber-200/30 bg-white/[0.06] shrink-0">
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
            <div className="min-w-0 flex-1 text-right">
              <span className="text-[11px] font-bold text-amber-200/90 block leading-tight whitespace-nowrap truncate">
                {isSunrise ? 'تنبيه الشروق' : 'حان الآن نداء الصلاة'}
              </span>
              <h2 className="text-sm sm:text-base font-black text-white leading-snug flex items-center gap-2 min-w-0">
                <span className="truncate">{isSunrise ? 'شروق الشمس' : `صلاة ${prayerName}`}</span>
                {formattedTime && (
                  <span className="text-xs font-bold text-amber-300 tabular-nums shrink-0">
                    {formattedTime}
                  </span>
                )}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setIsMuted(!isMuted)}
              className="min-h-10 min-w-10 rounded-[var(--radius-row)] bg-white/[0.07] hover:bg-white/[0.14] border border-white/15 cursor-pointer transition-colors text-white/90 hover:text-white flex items-center justify-center"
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
              className="min-h-10 min-w-10 rounded-[var(--radius-row)] bg-white/[0.07] hover:bg-rose-500/20 border border-white/15 hover:border-rose-400/40 cursor-pointer transition-colors text-white/90 hover:text-rose-200 flex items-center justify-center"
              title="إغلاق"
              aria-label="إغلاق نافذة الأذان"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Quiet Labeled Secondary Toolbar */}
        <div
          className={`grid gap-1.5 ${isSunrise ? 'grid-cols-2' : 'grid-cols-4'}`}
          role="toolbar"
          aria-label="أدوات شاشة الأذان"
        >
          {!isSunrise && (
            <button
              type="button"
              onClick={() => setShowIqamaTimer((v) => !v)}
              className={`min-h-9 px-2 py-1.5 rounded-[var(--radius-row)] border cursor-pointer transition-colors flex items-center justify-center gap-1 text-[11px] font-bold whitespace-nowrap ${
                showIqamaTimer
                  ? 'bg-amber-300/20 border-amber-300/45 text-amber-100'
                  : 'bg-white/[0.05] hover:bg-white/[0.11] border-white/10 text-white/80 hover:text-amber-100'
              }`}
              title={showIqamaTimer ? 'إخفاء عداد الإقامة' : 'تفعيل عداد الإقامة (١٥ دقيقة)'}
              aria-label={showIqamaTimer ? 'إخفاء عداد الإقامة' : 'إظهار عداد الإقامة'}
            >
              <Timer className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>الإقامة</span>
            </button>
          )}

          {!isSunrise && (
            <button
              type="button"
              onClick={() => setShowDua((v) => !v)}
              className={`min-h-9 px-2 py-1.5 rounded-[var(--radius-row)] border cursor-pointer transition-colors flex items-center justify-center gap-1 text-[11px] font-bold whitespace-nowrap ${
                showDua
                  ? 'bg-amber-300/20 border-amber-300/45 text-amber-100'
                  : 'bg-white/[0.05] hover:bg-white/[0.11] border-white/10 text-white/80 hover:text-amber-100'
              }`}
              title={showDua ? 'عرض كلمات الأذان' : 'دعاء ما بعد الأذان'}
              aria-label={showDua ? 'العودة لكلمات الأذان' : 'عرض دعاء ما بعد الأذان'}
            >
              <BookOpen className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{showDua ? 'النداء' : 'الدعاء'}</span>
            </button>
          )}

          <button
            type="button"
            onClick={cycleDisplayMode}
            className="min-h-9 px-2 py-1.5 rounded-[var(--radius-row)] bg-white/[0.05] hover:bg-white/[0.11] border border-white/10 cursor-pointer transition-colors text-white/80 hover:text-amber-100 flex items-center justify-center gap-1 text-[11px] font-bold whitespace-nowrap"
            title={`تبديل نمط العرض (الحالي: ${displayMode === 'card' ? 'بطاقة عائمة' : 'شاشة كاملة'})`}
            aria-label="تبديل نمط عرض شاشة الأذان"
          >
            {displayMode === 'card' ? (
              <Maximize2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            ) : (
              <Square className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            )}
            <span>العرض</span>
          </button>

          <button
            type="button"
            onClick={handleOpenAthanSettings}
            className="min-h-9 px-2 py-1.5 rounded-[var(--radius-row)] bg-white/[0.05] hover:bg-white/[0.11] border border-white/10 cursor-pointer transition-colors text-white/80 hover:text-emerald-200 flex items-center justify-center gap-1 text-[11px] font-bold whitespace-nowrap"
            title="إعدادات ومظهر شاشة الأذان"
            aria-label="فتح إعدادات شاشة الأذان"
          >
            <Settings className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>الإعدادات</span>
          </button>
        </div>
      </header>

      {/* Main Content Area: Architectural Geometric Sanctuary Centerpiece inside 100dvh */}
      <main className="relative z-10 flex-1 min-h-0 flex flex-col items-center justify-center text-center gap-4 sm:gap-5 w-full max-w-lg mx-auto py-2">
        {/* Islamic Geometric 8-Point Star Rosette & Breathing Aura */}
        <div className="relative flex items-center justify-center w-36 h-36 sm:w-40 sm:h-40 shrink-0">
          {isPlaying && !isMuted && (
            <>
              <motion.span
                aria-hidden="true"
                initial={{ scale: 0.85, opacity: 0.5 }}
                animate={{ scale: 1.48, opacity: 0 }}
                transition={{ duration: 2.8, repeat: Infinity, ease: 'easeOut' }}
                className="absolute inset-4 rounded-full border border-amber-300/45 pointer-events-none"
              />
              <motion.span
                aria-hidden="true"
                initial={{ scale: 0.85, opacity: 0.4 }}
                animate={{ scale: 1.32, opacity: 0 }}
                transition={{ duration: 2.8, repeat: Infinity, delay: 1.25, ease: 'easeOut' }}
                className="absolute inset-4 rounded-full border border-emerald-400/45 pointer-events-none"
              />
            </>
          )}

          {/* Subtle Slow-Rotating 8-Point Star Ornament */}
          <motion.svg
            aria-hidden="true"
            viewBox="0 0 160 160"
            animate={isPlaying && !isMuted ? { rotate: 360 } : { rotate: 0 }}
            transition={{ duration: 48, repeat: Infinity, ease: 'linear' }}
            className="absolute inset-0 w-full h-full text-amber-200/25 pointer-events-none"
          >
            <rect x="34" y="34" width="92" height="92" rx="6" fill="none" stroke="currentColor" strokeWidth="1.2" />
            <rect
              x="34"
              y="34"
              width="92"
              height="92"
              rx="6"
              transform="rotate(45 80 80)"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.2"
            />
            <circle cx="80" cy="80" r="56" fill="none" stroke="currentColor" strokeWidth="0.9" strokeDasharray="3 5" />
          </motion.svg>

          <div className="relative w-20 h-20 sm:w-22 sm:h-22 rounded-full bg-gradient-to-b from-amber-300/18 via-emerald-900/50 to-[#040d0a]/90 border border-amber-200/40 shadow-[0_0_40px_rgba(217,179,102,0.22)] backdrop-blur-sm flex items-center justify-center text-amber-200">
            {isSunrise ? (
              <Sunrise className="w-9 h-9 sm:w-10 sm:h-10" aria-hidden="true" />
            ) : (
              <Moon className="w-9 h-9 sm:w-10 sm:h-10" aria-hidden="true" />
            )}
          </div>
        </div>

        {/* Big Focal Phrase or Post-Athan Dua */}
        <AnimatePresence mode="wait">
          {!showDua ? (
            <motion.div
              key={`phrase-${activePhraseIdx}`}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.34, ease: [0.16, 1, 0.3, 1] }}
              className="space-y-2.5 w-full min-h-[108px] flex flex-col justify-center px-2"
            >
              <p className="text-2xl sm:text-3xl md:text-4xl font-black text-amber-100 leading-relaxed tracking-normal drop-shadow-[0_2px_14px_rgba(251,191,36,0.22)]">
                {activePhrase?.arabic}
              </p>
              <p className="text-xs text-white/60 font-medium max-w-md mx-auto leading-relaxed">
                {activePhrase?.english}
              </p>

              {/* Gentle Audio Wave Bars while playing */}
              {isPlaying && !isMuted && (
                <div className="flex items-end justify-center gap-1 h-4 pt-1" aria-hidden="true">
                  {[0.4, 0.85, 0.6, 1, 0.7, 0.9, 0.45].map((h, i) => (
                    <motion.span
                      key={i}
                      initial={{ scaleY: 0.3, opacity: 0.55 }}
                      animate={{ scaleY: [0.3, h, 0.35], opacity: [0.55, 1, 0.55] }}
                      transition={{
                        duration: 1.1 + (i % 3) * 0.25,
                        repeat: Infinity,
                        delay: i * 0.08,
                        ease: 'easeInOut',
                      }}
                      className="w-1 h-full rounded-full bg-amber-300/80 origin-bottom"
                    />
                  ))}
                </div>
              )}
            </motion.div>
          ) : (
            <motion.div
              key="post-athan-dua"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              className="w-full max-w-md py-4 px-5 bg-white/[0.06] border border-amber-200/25 rounded-[var(--radius-card)] backdrop-blur-md text-right space-y-3"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 text-amber-200">
                  <Sparkles className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span className="text-[11px] font-extrabold">دعاء ما بعد الأذان</span>
                </div>
                <button
                  type="button"
                  onClick={() => setShowDua(false)}
                  className="text-[11px] font-bold text-white/65 hover:text-white cursor-pointer"
                >
                  عرض النداء
                </button>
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

        {/* Optional Live Iqama Countdown Bar */}
        {!isSunrise && showIqamaTimer && (
          <div className="w-full max-w-sm px-4 py-2.5 rounded-[var(--radius-row)] bg-amber-400/15 border border-amber-300/35 flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-amber-100 flex items-center gap-1.5">
              <Timer className="w-3.5 h-3.5 text-amber-300 shrink-0" aria-hidden="true" />
              <span>متبقي على الإقامة</span>
            </span>
            <span className="text-lg font-black text-amber-300 tabular-nums">
              {iqamaSecondsLeft > 0 ? formatIqamaClock(iqamaSecondsLeft) : 'حان وقت الإقامة'}
            </span>
          </div>
        )}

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
              className="w-full min-h-12 py-3 px-5 bg-emerald-500 hover:bg-emerald-400 active:scale-[0.99] text-[#040d0a] font-black rounded-[var(--radius-row)] text-sm flex items-center justify-center gap-2 shadow-lg shadow-emerald-950/40 transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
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
                  <span className="text-[10.5px] font-bold text-amber-200/90">
                    وضع التجربة والمعاينة
                  </span>
                )}
              </div>
              <div className="relative flex items-center rounded-[var(--radius-row)] bg-white/[0.07] hover:bg-white/[0.1] border border-amber-200/20 focus-within:border-amber-300/60 transition-colors">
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
      <footer className="relative z-10 w-full max-w-xl mx-auto border-t border-amber-200/15 pt-3 flex flex-col sm:flex-row justify-between items-center gap-2.5 shrink-0">
        <p className="text-[11px] text-white/65 font-medium text-center sm:text-right leading-relaxed max-w-sm">
          {isSunrise
            ? '«من صلى الفجر في جماعة ثم قعد يذكر الله حتى تطلع الشمس ثم صلى ركعتين كانت له كأجر حجة وعمرة تامّتين».'
            : 'صلاة الجماعة تفضل صلاة الفذ بسبعٍ وعشرين درجة. تقبل الله طاعتك.'}
        </p>
        <div className="flex items-center gap-2 w-full sm:w-auto shrink-0">
          <button
            type="button"
            onClick={() => {
              stopAthan();
              handleClose();
            }}
            className={`w-full sm:w-auto min-h-11 py-2.5 px-7 font-black rounded-[var(--radius-row)] text-xs transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              !isPlaying && !audioError && !showDua
                ? 'bg-white/[0.1] hover:bg-white/[0.18] border border-white/15 text-white'
                : 'bg-accent hover:bg-accent/90 text-white'
            }`}
          >
            {isSunrise ? 'تمت القراءة · إغلاق' : 'العودة للتطبيق'}
          </button>
        </div>
      </footer>
      </div>
    </div>
  );
}
