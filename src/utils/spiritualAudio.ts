import { MutableRefObject } from 'react';
import { stopAudioSafely } from './audioUtils';

let spiritualAudioCtx: AudioContext | null = null;

export interface SpiritualPlaybackCallbacks {
  onEnded?: () => void;
  onError?: () => void;
  onTimeUpdate?: (currentTime: number, duration: number) => void;
}

export const playSpiritualChime = (
  pitch: number = 523.25,
  onEnded?: () => void
): void => {
  try {
    if (!spiritualAudioCtx) {
      const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioContextClass) {
        spiritualAudioCtx = new AudioContextClass();
      }
    }
    if (!spiritualAudioCtx) {
      onEnded?.();
      return;
    }
    if (spiritualAudioCtx.state === 'suspended') {
      spiritualAudioCtx.resume();
    }
    
    const now = spiritualAudioCtx.currentTime;
    const osc1 = spiritualAudioCtx.createOscillator();
    const osc2 = spiritualAudioCtx.createOscillator();
    const gainNode = spiritualAudioCtx.createGain();
    const delayNode = spiritualAudioCtx.createDelay();
    const delayGain = spiritualAudioCtx.createGain();
    const filter = spiritualAudioCtx.createBiquadFilter();

    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(pitch, now);
    osc1.frequency.exponentialRampToValueAtTime(pitch / 2, now + 1.5);

    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(pitch / 2, now);
    
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1200, now);

    gainNode.gain.setValueAtTime(0, now);
    gainNode.gain.linearRampToValueAtTime(0.2, now + 0.02);
    gainNode.gain.exponentialRampToValueAtTime(0.001, now + 1.8);

    delayNode.delayTime.setValueAtTime(0.4, now);
    delayGain.gain.setValueAtTime(0.06, now);

    osc1.connect(filter);
    osc2.connect(filter);
    filter.connect(gainNode);
    
    gainNode.connect(delayNode);
    delayNode.connect(delayGain);
    delayGain.connect(spiritualAudioCtx.destination);
    delayGain.connect(delayNode);

    gainNode.connect(spiritualAudioCtx.destination);

    if (onEnded) {
      osc1.onended = () => onEnded();
    }

    osc1.start(now);
    osc2.start(now);
    
    osc1.stop(now + 2.0);
    osc2.stop(now + 2.0);
  } catch (err) {
    console.warn("Spiritual chime audio failed:", err);
    onEnded?.();
  }
};

export const playSpiritualSpeech = async (
  text: string,
  volume: number = 0.8,
  callbacks?: SpiritualPlaybackCallbacks
): Promise<boolean> => {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    callbacks?.onError?.();
    return false;
  }
  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'ar-SA';
    utterance.volume = Math.max(0, Math.min(1, volume));
    utterance.rate = 0.9;
    utterance.pitch = 1.0;

    const voices = window.speechSynthesis.getVoices();
    const arabicVoice = voices.find(v => v.lang.startsWith('ar'));
    if (arabicVoice) {
      utterance.voice = arabicVoice;
    }

    utterance.onend = () => {
      callbacks?.onEnded?.();
    };
    utterance.onerror = () => {
      callbacks?.onError?.();
    };

    window.speechSynthesis.speak(utterance);
    return true;
  } catch (e) {
    console.warn('Spiritual speech synthesis error:', e);
    callbacks?.onError?.();
    return false;
  }
};

export const SPIRITUAL_AUDIO_FILES: Record<string, string> = {
  // Authentic Dhikr & Adhkar (MIT open-source Hisn al-Muslim + existing)
  tasbeeh: '/audio/tasbeeh.mp3',
  tasbeeh_adad: '/audio/tasbeeh_adad.mp3',
  baqiyat: '/audio/baqiyat.mp3',
  hawqala: '/audio/hawqala.mp3',
  tahlil: '/audio/tahlil.mp3',
  sayyid_istighfar: '/audio/sayyid_istighfar.mp3',
  hasbiyallah: '/audio/hasbiyallah.mp3',
  dhun_nun: '/audio/dhun_nun.mp3',
  radeetu: '/audio/radeetu.mp3',
  salawat: '/audio/salawat.mp3',
  istighfar: '/audio/istighfar.mp3',
  duaa: '/audio/duaa.mp3',
  ayat_kursi: '/audio/ayat_kursi.mp3',
  // General reminders & tones
  reminder: '/audio/reminder.mp3',
  beep: '/audio/beep.mp3',
  // Athan / Takbeer calls
  takbeer: '/audio/takbeer.mp3',
  alsalatu_khayr: '/audio/alsalatu-khayr.mp3',
  hayya: '/audio/hayya.mp3',
  adhan: '/audio/adhan.mp3',
};

export const playSpiritualSound = (
  soundType: string,
  title: string,
  volume: number,
  audioRef?: MutableRefObject<HTMLAudioElement | null>,
  notifyMode: string = 'both',
  callbacks?: SpiritualPlaybackCallbacks,
  customSoundId?: string
): void => {
  if (notifyMode === 'silent' || notifyMode === 'vibrate' || soundType === 'silent') {
    callbacks?.onEnded?.();
    return;
  }

  if (soundType === 'speech') {
    void playSpiritualSpeech(title, volume, callbacks);
    return;
  }

  // Handle custom uploaded audio stored in IndexedDB
  const resolvedCustomId =
    soundType === 'custom_audio'
      ? customSoundId
      : soundType.startsWith('custom_')
        ? soundType
        : undefined;

  if (resolvedCustomId) {
    import('./audioStorage')
      .then(({ getAudioUrl }) => getAudioUrl(`db://${resolvedCustomId}`, resolvedCustomId))
      .then((blobUrl) => {
        if (audioRef && audioRef.current) {
          stopAudioSafely(audioRef.current);
        }
        const audio = new Audio();
        audio.preload = 'auto';
        audio.volume = Math.max(0, Math.min(1, volume));
        audio.loop = false;
        if (audioRef) audioRef.current = audio;
        const isCurrent = () => !audioRef || audioRef.current === audio;
        audio.ontimeupdate = () => {
          if (!isCurrent()) return;
          const dur = Number.isFinite(audio.duration) ? audio.duration : 0;
          callbacks?.onTimeUpdate?.(audio.currentTime || 0, dur);
        };
        audio.onloadedmetadata = () => {
          if (!isCurrent()) return;
          const dur = Number.isFinite(audio.duration) ? audio.duration : 0;
          callbacks?.onTimeUpdate?.(audio.currentTime || 0, dur);
        };
        audio.onended = () => {
          if (!isCurrent()) return;
          callbacks?.onEnded?.();
        };
        audio.onerror = () => {
          if (!isCurrent()) return;
          playSpiritualChime(523.25, callbacks?.onEnded ?? callbacks?.onError);
        };
        audio.src = blobUrl;
        audio.load();
        audio.play().catch((e) => {
          if (!isCurrent() || e?.name === 'AbortError') return;
          playSpiritualChime(523.25, callbacks?.onEnded ?? callbacks?.onError);
        });
      })
      .catch(() => {
        playSpiritualChime(523.25, callbacks?.onEnded ?? callbacks?.onError);
      });
    return;
  }

  // Handle chime or synthetic fallback
  if (soundType === 'chime') {
    playSpiritualChime(523.25, callbacks?.onEnded);
    return;
  }

  const audioFilePath = SPIRITUAL_AUDIO_FILES[soundType];

  if (audioFilePath) {
    try {
      // Stop any previous audio cleanly to avoid stale listeners or mid-track interference
      if (audioRef && audioRef.current) {
        stopAudioSafely(audioRef.current);
      }

      const audio = new Audio();
      audio.preload = 'auto';
      audio.volume = Math.max(0, Math.min(1, volume));
      audio.loop = false;

      if (audioRef) {
        audioRef.current = audio;
      }

      const isCurrent = () => !audioRef || audioRef.current === audio;

      audio.ontimeupdate = () => {
        if (!isCurrent()) return;
        const dur = Number.isFinite(audio.duration) ? audio.duration : 0;
        callbacks?.onTimeUpdate?.(audio.currentTime || 0, dur);
      };
      audio.onloadedmetadata = () => {
        if (!isCurrent()) return;
        const dur = Number.isFinite(audio.duration) ? audio.duration : 0;
        callbacks?.onTimeUpdate?.(audio.currentTime || 0, dur);
      };
      audio.onended = () => {
        if (!isCurrent()) return;
        callbacks?.onEnded?.();
      };
      audio.onerror = () => {
        if (!isCurrent()) return;
        console.warn('Real spiritual audio element error, falling back to chime:', audioFilePath);
        playSpiritualChime(523.25, callbacks?.onEnded ?? callbacks?.onError);
      };

      audio.src = audioFilePath;
      audio.load();
      audio.play().catch(e => {
        if (!isCurrent() || e?.name === 'AbortError') return;
        console.warn('Real spiritual audio file playback failed, falling back to chime:', e);
        playSpiritualChime(523.25, callbacks?.onEnded ?? callbacks?.onError);
      });
      return;
    } catch (e) {
      console.warn('Audio initialization error, falling back to chime:', e);
    }
  }

  // If audio element already exists with a source, attempt playing it
  if (audioRef && audioRef.current && audioRef.current.src) {
    try {
      const audio = audioRef.current;
      audio.volume = Math.max(0, Math.min(1, volume));
      audio.loop = false;
      audio.currentTime = 0;
      audio.onended = () => callbacks?.onEnded?.();
      audio.onerror = () => callbacks?.onError?.();
      audio.play().catch(e => {
        if (e?.name === 'AbortError') return;
        console.warn('Audio playback prevented:', e);
        playSpiritualChime(523.25, callbacks?.onEnded);
      });
      return;
    } catch (e) {
      console.warn('Audio ref play error:', e);
    }
  }

  // Default fallback if no file found
  playSpiritualChime(soundType === 'beep' ? 440 : 523.25, callbacks?.onEnded);
};

export const stopSpiritualSound = (
  audioRef?: MutableRefObject<HTMLAudioElement | null>
): void => {
  try {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    if (audioRef && audioRef.current) {
      stopAudioSafely(audioRef.current);
      audioRef.current = null;
    }
  } catch (e) {
    console.warn('Error stopping spiritual sound:', e);
  }
};
