import React, { useState, useEffect } from 'react';
import { Capacitor } from '@capacitor/core';
import { Volume2, VolumeX, X, Sparkles, RotateCcw, AlertTriangle, Moon, Sunrise } from 'lucide-react';
import { defaultMuezzins, getCustomAudios, archiveMuezzins, getDownloadedTrackIds } from '../utils/audioStorage';
import type { MuezzinOption } from '../types';
import MosqueBackdrop, { BackdropType } from './MosqueBackdrop';
import { resolveMuezzinId } from '../utils/muezzinResolver';
import { getRingCoordinatorEnabled } from '../services/athanAlarmPlugin';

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
    if (onRetryWithLocal) {
      onRetryWithLocal();
    } else {
      togglePlayAthan(activeMuezzinId);
    }
  };

  return (
    <div
      id="athan-minimalist-overlay"
      className="fixed inset-0 z-50 bg-[#070b11] flex flex-col justify-between p-6 sm:p-10 text-white font-sans overflow-hidden"
      dir="rtl"
    >
      {/* Mosque Backdrop */}
      <div className="absolute inset-0 scale-105 opacity-70 pointer-events-none overflow-hidden">
        <MosqueBackdrop type={backdropType} renderMode="illustrated" opacity={70} />
      </div>

      {/* Spiritual gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-[#04060a] via-[#070b11]/80 to-[#0b121c]/85 pointer-events-none" />

      {/* Top Bar */}
      <div className="flex justify-between items-center z-10 w-full max-w-2xl mx-auto">
        <div className="text-right">
          <span className="text-[11px] tracking-wider text-emerald-400/80 font-black block">
            {isSunrise ? 'تنبيه الشروق' : 'نداء الصلاة'}
          </span>
          <h2 className="text-sm font-black text-white/95">
            {isSunrise ? 'شروق الشمس (نهاية وقت الفجر)' : `صلاة ${prayerName}`}
          </h2>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setIsMuted(!isMuted)}
            className="min-h-10 min-w-10 p-2.5 rounded-full bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 cursor-pointer transition-colors text-white/80 hover:text-white flex items-center justify-center"
            title={isMuted ? 'إلغاء الكتم' : 'كتم الصوت'}
            aria-label={isMuted ? 'إلغاء كتم صوت الأذان' : 'كتم صوت الأذان'}
          >
            {isMuted ? <VolumeX className="w-4 h-4 text-danger" /> : <Volume2 className="w-4 h-4 text-emerald-400" />}
          </button>

          <button
            type="button"
            onClick={() => {
              stopAthan();
              handleClose();
            }}
            className="min-h-10 min-w-10 p-2.5 rounded-full bg-white/[0.06] hover:bg-danger/20 border border-white/10 hover:border-danger/35 cursor-pointer transition-colors text-white/80 hover:text-danger flex items-center justify-center"
            title="إغلاق"
            aria-label="إغلاق نافذة الأذان"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex flex-col items-center justify-center text-center my-auto z-10 space-y-6 w-full max-w-xl mx-auto">
        <div className="w-16 h-16 rounded-full bg-white/[0.05] border border-white/12 flex items-center justify-center text-amber-300 shadow-inner">
          {isSunrise ? <Sunrise className="w-7 h-7" /> : <Moon className="w-7 h-7" />}
        </div>

        {/* Big Focal Phrase */}
        {!showDua ? (
          <div className="space-y-4 w-full py-4 min-h-[140px] flex flex-col justify-center">
            <span className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-amber-200 tracking-wide block transition-all duration-500 leading-relaxed">
              {activePhrase?.arabic}
            </span>
            <span className="text-xs text-white/45 font-medium tracking-wide max-w-md mx-auto block leading-normal">
              {activePhrase?.english}
            </span>
          </div>
        ) : (
          <div className="space-y-4 w-full max-w-md py-6 px-7 bg-white/[0.04] border border-white/10 rounded-[var(--radius-card)] text-right shadow-xl">
            <div className="flex items-center gap-1.5 text-amber-300">
              <Sparkles className="w-3.5 h-3.5 shrink-0" />
              <span className="text-[11px] tracking-wider font-extrabold block">دعاء ما بعد الأذان المبارك</span>
            </div>
            <p className="text-sm font-bold text-white/95 leading-relaxed">
              &ldquo;اللَّهُمَّ رَبَّ هَذِهِ الدَّعْوَةِ التَّامَّةِ، وَالصَّلَاةِ الْقَائِمَةِ، آتِ مُحَمَّدًا الْوَسِيلَةَ وَالْفَضِيلَةَ، وَابْعَثْهُ مَقَامًا مَحْمُودًا الَّذِي وَعَدْتَهُ.&rdquo;
            </p>
            <p className="text-[11px] text-emerald-400/90 font-medium leading-relaxed border-t border-white/10 pt-2.5">
              حلت لك شفاعة الحبيب المصطفى ﷺ يوم القيامة بإذن الله.
            </p>
          </div>
        )}

        {/* Audio Error Alert & Retry Action */}
        <div className="space-y-3 w-full max-w-md pt-2">
          {audioError && (
            <div className="w-full p-4 bg-amber-500/15 border border-amber-500/35 rounded-[var(--radius-row)] text-right text-amber-200 text-xs space-y-2 shadow-lg">
              <div className="flex items-center gap-2 font-bold text-amber-300">
                <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
                <span>تنبيه خطأ تشغيل الصوت:</span>
              </div>
              <p className="leading-relaxed text-[11px] opacity-95">{audioError}</p>
              <button
                type="button"
                onClick={handleRetry}
                className="mt-2 w-full min-h-10 py-2.5 px-4 bg-amber-500 hover:bg-amber-600 text-zinc-950 font-black rounded-[var(--radius-row)] text-xs flex items-center justify-center gap-2 cursor-pointer transition-colors"
              >
                <RotateCcw className="w-4 h-4 shrink-0" />
                <span>إعادة المحاولة (تحميل وتشغيل الصوت المدمج)</span>
              </button>
            </div>
          )}

          {!isPlaying && !audioError && (
            <button
              type="button"
              onClick={handleRetry}
              className="w-full min-h-11 py-3 px-5 bg-accent hover:bg-accent/90 text-white font-black rounded-[var(--radius-row)] text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <Volume2 className="w-4 h-4 shrink-0" />
              <span>انقر هنا لتشغيل الصوت فوراً</span>
            </button>
          )}

          {!isSunrise && (
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-[var(--radius-row)] bg-white/[0.06] border border-white/12 text-xs text-amber-300 font-bold mx-auto">
              <span className="text-white/60 font-medium">المؤذن:</span>
              <select
                value={activeMuezzinId}
                onChange={(e) => {
                  const newId = e.target.value;
                  updateOverride(newId);
                  stopAthan();
                  setTimeout(() => {
                    togglePlayAthan(newId);
                  }, 50);
                }}
                aria-label="اختيار صوت المؤذن"
                className="bg-transparent text-amber-300 font-bold cursor-pointer outline-none border-none pe-1 focus:ring-0"
              >
                {muezzinOptions.map(m => {
                  const isDownloaded = downloadedTrackIds.has(m.id) || m.id.startsWith('custom_');
                  const tag = isDownloaded ? '[محفوظ] ' : '';
                  return (
                    <option key={m.id} value={m.id} className="bg-zinc-900 text-white">
                      {tag + m.name}
                    </option>
                  );
                })}
              </select>
            </div>
          )}
        </div>
      </div>

      {/* Footer */}
      <div className="mt-auto z-10 w-full max-w-2xl mx-auto border-t border-white/10 pt-5 flex flex-col sm:flex-row justify-between items-center gap-4">
        <span className="text-[11px] text-white/55 font-medium text-center sm:text-right max-w-sm leading-relaxed">
          {isSunrise
            ? 'قال النبي ﷺ: "من صلى الفجر في جماعة ثم قعد يذكر الله حتى تطلع الشمس ثم صلى ركعتين كانت له كأجر حجة وعمرة تامّتين".'
            : 'حضورك في الصف الأول صلاة جماعة تزيد عن صلاتك منفرداً بسبعٍ وعشرين درجة مباركة. تقبل الله طاعتك.'}
        </span>
        <button
          type="button"
          onClick={() => {
            stopAthan();
            handleClose();
          }}
          className="w-full sm:w-auto min-h-11 py-2.5 px-8 bg-white text-zinc-950 font-black rounded-full text-xs transition-colors cursor-pointer hover:bg-zinc-100 whitespace-nowrap shrink-0"
        >
          {isSunrise ? 'تمت القراءة / إغلاق' : 'تم الاستماع (الذهاب للمصلى)'}
        </button>
      </div>
    </div>
  );
}
