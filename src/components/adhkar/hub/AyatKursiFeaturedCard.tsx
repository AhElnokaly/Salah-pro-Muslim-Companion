/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import {
  Sparkles,
  Play,
  Pause,
  ShieldCheck,
  ChevronLeft,
  Copy,
  Check,
  Headphones,
  AlertTriangle,
} from 'lucide-react';
import { DhikrCategory } from '../../../utils/adhkarData';

interface AyatKursiFeaturedCardProps {
  onSelectCategory: (category: DhikrCategory) => void;
  ayatKursiCategory: DhikrCategory;
}

const AYAT_KURSI_AUDIO_URL = 'https://everyayah.com/data/Alafasy_128kbps/002255.mp3';

export const AyatKursiFeaturedCard: React.FC<AyatKursiFeaturedCardProps> = ({
  onSelectCategory,
  ayatKursiCategory,
}) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isCopied, setIsCopied] = useState(false);
  const [audioError, setAudioError] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, []);

  const togglePlayAudio = (e: React.MouseEvent) => {
    e.stopPropagation();
    setAudioError(false);

    if (isPlaying && audioRef.current) {
      audioRef.current.pause();
      setIsPlaying(false);
      return;
    }

    if (!audioRef.current) {
      const audio = new Audio(AYAT_KURSI_AUDIO_URL);
      audio.onended = () => setIsPlaying(false);
      audio.onerror = () => {
        if (audio.src !== window.location.origin + '/audio/ayat_kursi.mp3') {
          audio.src = '/audio/ayat_kursi.mp3';
          audio.play().then(() => setIsPlaying(true)).catch(() => {
            setIsPlaying(false);
            setAudioError(true);
          });
        } else {
          setIsPlaying(false);
          setAudioError(true);
        }
      };
      audioRef.current = audio;
    }

    audioRef.current
      .play()
      .then(() => {
        setIsPlaying(true);
      })
      .catch((err) => {
        console.warn('Ayat al-kursi remote audio play error, attempting local fallback:', err);
        if (audioRef.current) {
          audioRef.current.src = '/audio/ayat_kursi.mp3';
          audioRef.current
            .play()
            .then(() => {
              setIsPlaying(true);
            })
            .catch(() => {
              setIsPlaying(false);
              setAudioError(true);
            });
        }
      });
  };

  const handleCopyVerse = (e: React.MouseEvent) => {
    e.stopPropagation();
    const verseText =
      '«اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ ۚ لَا تَأْخُذُهُ سِنَةٌ وَلَا نَوْمٌ ۚ لَّهُ مَا فِي السَّمَاوَاتِ وَمَا فِي الْأَرْضِ ۗ مَن ذَا الَّذِي يَشْفَعُ عِندَهُ إِلَّا بِإِذْنِهِ ۚ يَعْلَمُ مَا بَيْنَ أَيْدِيهِمْ وَمَا خَلْفَهُمْ ۖ وَلَا يُحِيطُونَ بِشَيْءٍ مِّنْ عِلْمِهِ إِلَّا بِمَا شَاءَ ۚ وَسِعَ كُرْسِيُّهُ السَّمَاوَاتِ وَالْأَرْضَ ۖ وَلَا يَئُودُهُ حِفْظُهُمَا ۚ وَهُوَ الْعَلِيُّ الْعَظِيمُ»';
    if (navigator.clipboard) {
      navigator.clipboard.writeText(verseText);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    }
  };

  return (
    <div
      onClick={() => onSelectCategory(ayatKursiCategory)}
      className="rounded-[var(--radius-card)] bg-gradient-to-br from-amber-500/[0.07] via-surface-card to-emerald-500/[0.04] text-text-primary p-3.5 sm:p-4 border border-amber-500/40 cursor-pointer group transition-all hover:border-amber-500 shadow-xs space-y-3"
    >
      {/* Header & Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-[var(--radius-row)] bg-amber-500/15 border border-amber-500/30 text-amber-700 dark:text-amber-300 flex items-center justify-center shrink-0">
            <Sparkles className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <h3 className="text-base sm:text-lg font-black text-amber-700 dark:text-amber-300 flex items-center gap-2 flex-wrap">
              <span>آية الكرسي المباركة</span>
              <span className="text-xs font-bold text-emerald-700 dark:text-emerald-400">(سورة البقرة · الآية ٢٥٥)</span>
            </h3>
            <p className="text-xs text-text-secondary font-medium">
              أعظم آية في كتاب الله تعالى · سيدة آي القرآن الكريم وحصن المسلم الحصين
            </p>
          </div>
        </div>

        {/* Audio Recitation & Copy Buttons */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={togglePlayAudio}
            className={`min-h-10 px-3.5 py-2 rounded-[var(--radius-row)] text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer border whitespace-nowrap ${
              isPlaying
                ? 'bg-amber-500 text-zinc-950 border-amber-500 font-black'
                : 'bg-amber-500/12 hover:bg-amber-500/20 text-amber-800 dark:text-amber-300 border-amber-500/35'
            }`}
            title="استماع لتلاوة آية الكرسي بصوت الشيخ مشاري العفاسي"
          >
            {isPlaying ? (
              <Pause className="w-3.5 h-3.5 shrink-0" />
            ) : (
              <Play className="w-3.5 h-3.5 fill-current shrink-0" />
            )}
            <span>{isPlaying ? 'إيقاف التلاوة' : 'استماع خاشع'}</span>
            {!isPlaying && <Headphones className="w-3.5 h-3.5 shrink-0" />}
          </button>

          <button
            type="button"
            onClick={handleCopyVerse}
            aria-label="نسخ الآية الكريمة"
            className="min-h-10 min-w-10 p-2 rounded-[var(--radius-row)] bg-surface-raised hover:bg-surface-page text-text-secondary hover:text-text-primary border border-line transition-colors cursor-pointer flex items-center justify-center shrink-0"
            title="نسخ الآية الكريمة"
          >
            {isCopied ? <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400" /> : <Copy className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Main Verse Display */}
      <div className="p-4 rounded-[var(--radius-row)] bg-surface-raised/90 border border-amber-500/20 text-right">
        <p className="text-base sm:text-lg md:text-xl font-extrabold text-text-primary leading-loose select-all">
          «اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ ۚ لَا تَأْخُذُهُ سِنَةٌ وَلَا نَوْمٌ ۚ لَّهُ مَا فِي السَّمَاوَاتِ وَمَا فِي الْأَرْضِ ۗ مَن ذَا الَّذِي يَشْفَعُ عِندَهُ إِلَّا بِإِذْنِهِ ۚ يَعْلَمُ مَا بَيْنَ أَيْدِيهِمْ وَمَا خَلْفَهُمْ ۖ وَلَا يُحِيطُونَ بِشَيْءٍ مِّنْ عِلْمِهِ إِلَّا بِمَا شَاءَ ۚ وَسِعَ كُرْسِيُّهُ السَّمَاوَاتِ وَالْأَرْضَ ۖ وَلَا يَئُودُهُ حِفْظُهُمَا ۚ وَهُوَ الْعَلِيُّ الْعَظِيمُ»
        </p>

        {audioError && (
          <p className="text-xs text-gold-text mt-2 font-medium flex items-center gap-1.5">
            <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
            <span>تعذر تشغيل الصوت عبر الإنترنت، يمكنك قراءة الآية الكريمة وترديدها.</span>
          </p>
        )}
      </div>

      {/* Virtues row */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 pt-2.5 border-t border-line text-xs font-bold">
        <div className="flex flex-wrap items-center gap-2 text-text-secondary">
          <span className="inline-flex items-center gap-1 text-accent-text">
            <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
            <span>حفظ وحرز من الشياطين</span>
          </span>
          <span aria-hidden="true">·</span>
          <span>موجبة للجنة دبر كل صلاة</span>
          <span aria-hidden="true">·</span>
          <span>حفظ عند النوم حتى الصباح</span>
        </div>

        <div className="flex items-center gap-1 text-gold-text font-extrabold whitespace-nowrap shrink-0">
          <span>قراءة الآية والتحصين الشامل</span>
          <ChevronLeft className="w-4 h-4 shrink-0" />
        </div>
      </div>
    </div>
  );
};

export default AyatKursiFeaturedCard;
