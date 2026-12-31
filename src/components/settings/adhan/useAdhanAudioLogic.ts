/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useRef } from 'react';
import { MuezzinOption } from '../../../types';
import {
  defaultMuezzins,
  getCustomAudios,
  getAudioUrl,
  archiveMuezzins,
  downloadAndSaveAudio,
  deleteDownloadedAudio,
  getDownloadedTrackIds,
  getAudioStorageStats,
  AudioTrack,
  LOCAL_FALLBACK_AUDIO,
} from '../../../utils/audioStorage';
import { stopAudioSafely } from '../../../utils/audioUtils';

interface UseAdhanAudioLogicProps {
  audioVolume: number;
}

export function useAdhanAudioLogic({ audioVolume }: UseAdhanAudioLogicProps) {
  // Audio Testing States & Refs
  const [playingAudio, setPlayingAudio] = useState<{
    id: string;
    url: string;
    name: string;
    isFajr: boolean;
  } | null>(null);
  const [audioIsPlaying, setAudioIsPlaying] = useState(false);
  const [audioCurrentTime, setAudioCurrentTime] = useState(0);
  const [audioDuration, setAudioDuration] = useState(0);
  const [playbackSpeed, setPlaybackSpeed] = useState(1.0);
  const [audioError, setAudioError] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioReqRef = useRef<number>(0);

  const [customMuezzins, setCustomMuezzins] = useState<MuezzinOption[]>([]);
  const [downloadedTrackIds, setDownloadedTrackIds] = useState<Set<string>>(new Set());
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [audioSuccessMessage, setAudioSuccessMessage] = useState<string | null>(null);
  const [storageStats, setStorageStats] = useState<{ count: number; totalMB: string }>({
    count: 0,
    totalMB: '0.0',
  });
  const [isBulkDownloading, setIsBulkDownloading] = useState(false);
  const [bulkProgress, setBulkProgress] = useState<{ current: number; total: number } | null>(null);

  const refreshStorageData = () => {
    getDownloadedTrackIds().then(setDownloadedTrackIds).catch(console.error);
    getAudioStorageStats().then(setStorageStats).catch(console.error);
  };

  const refreshCustomAudios = () => {
    getCustomAudios()
      .then((tracks) => {
        setCustomMuezzins(tracks as MuezzinOption[]);
      })
      .catch((err) => {
        console.error('Failed to load custom muezzins in Settings:', err);
      });
  };

  useEffect(() => {
    refreshCustomAudios();
    refreshStorageData();
    const onCustomChanged = () => refreshCustomAudios();
    window.addEventListener('hemmaty-custom-audios-changed', onCustomChanged);
    return () => {
      window.removeEventListener('hemmaty-custom-audios-changed', onCustomChanged);
    };
  }, []);

  // Update volume on audioRef when audioVolume changes
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = audioVolume;
    }
  }, [audioVolume]);

  const stopAndCleanupAudio = (audio: HTMLAudioElement | null) => {
    if (!audio) return;
    stopAudioSafely(audio);
  };

  // Clean up audio on unmount
  useEffect(() => {
    return () => {
      audioReqRef.current++;
      stopAndCleanupAudio(audioRef.current);
      audioRef.current = null;
    };
  }, []);

  const handleDownloadTrack = async (track: MuezzinOption) => {
    setDownloadingId(track.id);
    setAudioError(null);
    setAudioSuccessMessage(null);
    try {
      const audioTrack: AudioTrack = {
        id: track.id,
        name: track.name,
        url: track.url || track.src || '',
        isFajr: track.isFajr || false,
        isCustom: track.isCustom,
      };
      await downloadAndSaveAudio(audioTrack);
      refreshStorageData();
      setAudioSuccessMessage(`تم تحميل وتخزين "${track.name}" بنجاح للعمل أوفلاين بدون إنترنت!`);
    } catch (err) {
      console.error('Download failed:', err);
      const errMsg = err instanceof Error ? err.message : 'خطأ في الشبكة';
      setAudioError('فشل تحميل الصوت أوفلاين: ' + errMsg);
    } finally {
      setDownloadingId(null);
    }
  };

  const handleDeleteDownloadedTrack = async (trackId: string) => {
    try {
      await deleteDownloadedAudio(trackId);
      refreshStorageData();
      setAudioSuccessMessage('تم حذف النسخة المحفوظة أوفلاين بنجاح.');
    } catch (err) {
      console.error('Delete failed:', err);
    }
  };

  const handleBatchDownloadDefaults = async () => {
    setIsBulkDownloading(true);
    setAudioError(null);
    setAudioSuccessMessage(null);
    try {
      const toDownload = defaultMuezzins.filter((m) => !downloadedTrackIds.has(m.id));
      if (toDownload.length === 0) {
        setAudioSuccessMessage('جميع الأذانات الأساسية محفوظة أوفلاين بالفعل.');
        setIsBulkDownloading(false);
        return;
      }
      setBulkProgress({ current: 0, total: toDownload.length });
      let downloadedCount = 0;
      for (let i = 0; i < toDownload.length; i++) {
        try {
          await downloadAndSaveAudio(toDownload[i]);
          downloadedCount++;
        } catch (e) {
          console.warn(`Failed to download ${toDownload[i].name}`, e);
        }
        setBulkProgress({ current: i + 1, total: toDownload.length });
      }
      refreshStorageData();
      setAudioSuccessMessage(`تم تحميل وتخزين ${downloadedCount} صوت أذان بنجاح للعمل أوفلاين.`);
    } catch (err) {
      const errMsg = err instanceof Error ? err.message : 'خطأ في الاتصال';
      setAudioError('حدث خطأ أثناء التحميل: ' + errMsg);
    } finally {
      setIsBulkDownloading(false);
      setBulkProgress(null);
    }
  };

  const muezzins = [...defaultMuezzins, ...archiveMuezzins, ...customMuezzins];

  const togglePlayAudio = async (id: string, url: string) => {
    const req = ++audioReqRef.current;
    const muezzin = muezzins.find((m) => m.id === id);
    const name = muezzin ? muezzin.name : 'أذان مخصص';
    const isFajr = muezzin ? muezzin.isFajr : false;

    setAudioError(null);

    if (playingAudio && playingAudio.id === id) {
      if (audioRef.current) {
        if (audioIsPlaying) {
          audioRef.current.pause();
        } else {
          audioRef.current.play().catch((e: any) => {
            if (e?.name === 'AbortError') return;
            if (req !== audioReqRef.current) return;
            console.error('Error playing audio', e);
            setAudioError('فشل تشغيل الملف الصوتي. يرجى التأكد من أن صيغة الملف مدعومة وصالحة.');
          });
        }
      }
    } else {
      if (audioRef.current) {
        stopAndCleanupAudio(audioRef.current);
      }

      setPlayingAudio({ id, url, name, isFajr });
      setAudioCurrentTime(0);
      setAudioDuration(0);

      const playAudioTrack = (srcUrl: string, isFallback = false) => {
        if (req !== audioReqRef.current) return;

        let safeUrl = srcUrl;
        if (!safeUrl || typeof safeUrl !== 'string' || safeUrl.trim() === '' || safeUrl.startsWith('db://')) {
          safeUrl = isFajr ? LOCAL_FALLBACK_AUDIO.fajr : LOCAL_FALLBACK_AUDIO.general;
        }

        if (audioRef.current) {
          stopAndCleanupAudio(audioRef.current);
        }

        const audio = new Audio(safeUrl);
        audioRef.current = audio;
        audio.volume = audioVolume;
        audio.playbackRate = playbackSpeed;

        audio.onplay = () => {
          if (audioRef.current !== audio || req !== audioReqRef.current) return;
          setAudioIsPlaying(true);
          setAudioError(null);
        };

        audio.onpause = () => {
          if (audioRef.current !== audio || req !== audioReqRef.current) return;
          setAudioIsPlaying(false);
        };

        audio.onended = () => {
          if (audioRef.current !== audio || req !== audioReqRef.current) return;
          setAudioIsPlaying(false);
          setAudioCurrentTime(0);
        };

        audio.ontimeupdate = () => {
          if (audioRef.current !== audio || req !== audioReqRef.current) return;
          setAudioCurrentTime(audio.currentTime);
        };

        audio.ondurationchange = () => {
          if (audioRef.current !== audio || req !== audioReqRef.current) return;
          if (audio.duration && !isNaN(audio.duration) && isFinite(audio.duration)) {
            setAudioDuration(audio.duration);
          }
        };

        audio.onloadedmetadata = () => {
          if (audioRef.current !== audio || req !== audioReqRef.current) return;
          if (audio.duration && !isNaN(audio.duration) && isFinite(audio.duration)) {
            setAudioDuration(audio.duration);
          }
        };

        audio.onerror = () => {
          if (audioRef.current !== audio || req !== audioReqRef.current) return;
          if (!isFallback) {
            const fallbackUrl = isFajr ? LOCAL_FALLBACK_AUDIO.fajr : LOCAL_FALLBACK_AUDIO.general;
            playAudioTrack(fallbackUrl, true);
          } else {
            setAudioError('تعذر تشغيل الملف الصوتي.');
          }
        };

        audio.play().catch((e: any) => {
          if (e?.name === 'AbortError') return;
          if (audioRef.current !== audio || req !== audioReqRef.current) return;

          console.warn('Audio play error:', e);
          if (e.name === 'NotAllowedError') {
            setAudioError('يرجى الضغط على زر التشغيل لبدء الصوت (بسبب قيود التشغيل التلقائي بالمتصفح).');
          } else if (!isFallback) {
            const fallbackUrl = isFajr ? LOCAL_FALLBACK_AUDIO.fajr : LOCAL_FALLBACK_AUDIO.general;
            playAudioTrack(fallbackUrl, true);
          } else {
            setAudioError('تعذر تشغيل الملف الصوتي.');
          }
        });
      };

      getAudioUrl(url, id)
        .then((resolvedUrl) => {
          if (req !== audioReqRef.current) return;
          playAudioTrack(resolvedUrl, false);
        })
        .catch((err) => {
          if (req !== audioReqRef.current) return;
          console.error('Failed to resolve settings audio:', err);
          const fallbackUrl = isFajr ? LOCAL_FALLBACK_AUDIO.fajr : LOCAL_FALLBACK_AUDIO.general;
          playAudioTrack(fallbackUrl, true);
        });
    }
  };

  const handleSkip = (seconds: number) => {
    if (audioRef.current) {
      let newTime = audioRef.current.currentTime + seconds;
      if (newTime < 0) newTime = 0;
      if (newTime > audioDuration) newTime = audioDuration;
      audioRef.current.currentTime = newTime;
      setAudioCurrentTime(newTime);
    }
  };

  const handleSeek = (time: number) => {
    if (audioRef.current) {
      audioRef.current.currentTime = time;
      setAudioCurrentTime(time);
    }
  };

  const handleSpeedChange = (speed: number) => {
    setPlaybackSpeed(speed);
    if (audioRef.current) {
      audioRef.current.playbackRate = speed;
    }
  };

  const handleStopAudio = () => {
    audioReqRef.current++;
    if (audioRef.current) {
      stopAndCleanupAudio(audioRef.current);
      audioRef.current = null;
    }
    setPlayingAudio(null);
    setAudioIsPlaying(false);
    setAudioCurrentTime(0);
    setAudioDuration(0);
    setAudioError(null);
  };

  return {
    muezzins,
    customMuezzins,
    refreshCustomAudios,
    playingAudio,
    audioIsPlaying,
    audioCurrentTime,
    audioDuration,
    playbackSpeed,
    audioError,
    audioSuccessMessage,
    downloadedTrackIds,
    downloadingId,
    storageStats,
    isBulkDownloading,
    bulkProgress,
    togglePlayAudio,
    handleSkip,
    handleSeek,
    handleSpeedChange,
    handleStopAudio,
    handleDownloadTrack,
    handleDeleteDownloadedTrack,
    handleBatchDownloadDefaults,
  };
}

export default useAdhanAudioLogic;
