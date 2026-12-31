/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect } from 'react';
import confetti from 'canvas-confetti';
import { Share2, X, Award } from 'lucide-react';
import { QuranKhatma } from '../../types';
import darkMosqueBackdrop from '../../assets/images/mosque_backdrop_dark.jpg';

interface KhatmaCelebrationModalProps {
  khatma: QuranKhatma;
  onClose: () => void;
  onShareKhatma: () => void;
}

export default function KhatmaCelebrationModal({
  khatma,
  onClose,
  onShareKhatma,
}: KhatmaCelebrationModalProps) {
  useEffect(() => {
    const count = 200;
    const defaults = {
      origin: { y: 0.6 },
    };

    function fire(particleRatio: number, opts: confetti.Options) {
      confetti({
        ...defaults,
        ...opts,
        particleCount: Math.floor(count * particleRatio),
        colors: ['#10B981', '#F59E0B', '#107B57', '#FBBF24', '#D97706'],
      });
    }

    fire(0.25, { spread: 26, startVelocity: 55 });
    fire(0.2, { spread: 60 });
    fire(0.35, { spread: 100, decay: 0.91, scalar: 0.8 });
    fire(0.1, { spread: 120, startVelocity: 25, decay: 0.92, scalar: 1.2 });
    fire(0.1, { spread: 120, startVelocity: 45 });
  }, []);

  return (
    <div
      className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
      dir="rtl"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="نافذة مباركة ختم القرآن الكريم"
        onClick={(e) => e.stopPropagation()}
        className="bg-surface-card border border-gold/40 rounded-[var(--radius-card)] w-full max-w-md p-6 text-center text-text-primary space-y-5 shadow-2xl relative overflow-hidden"
      >
        {/* Celebratory Mosque Background Watermark */}
        <div className="absolute inset-0 pointer-events-none opacity-15 overflow-hidden select-none shrink-0">
          <img
            src={darkMosqueBackdrop}
            alt="خلفية المسجد"
            className="w-full h-full object-cover object-center shrink-0"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-surface-card via-transparent to-surface-card" />
        </div>

        {/* Close button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="إغلاق نافذة مباركة ختم القرآن الكريم"
          className="absolute top-4 left-4 p-1.5 rounded-full text-text-muted hover:text-text-primary bg-surface-raised/80 cursor-pointer transition-colors z-10"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header Icon */}
        <div className="relative z-10 w-16 h-16 rounded-[var(--radius-card)] bg-gold/15 border border-gold/40 text-gold-text flex items-center justify-center mx-auto shadow-inner">
          <Award className="w-8 h-8" />
        </div>

        {/* Main Title */}
        <div className="relative z-10 space-y-1">
          <h2 className="text-xl sm:text-2xl font-bold text-gold-text font-serif">
            بارك الله لك، ختمة مباركة
          </h2>
          <p className="text-xs text-accent-text font-medium">
            تم بحمد الله وتوفيقه إتمام {khatma.name || 'الختمة الشريفة'}
          </p>
        </div>

        {/* Quran Completion Traditional Dua Text */}
        <div className="relative z-10 bg-surface-raised/90 border border-gold/30 p-4 rounded-[var(--radius-row)] text-xs sm:text-sm text-text-primary font-serif leading-relaxed space-y-2 shadow-inner">
          <p className="font-bold text-gold-text">
            « اللَّهُمَّ ارْحَمْنِي بِالْقُرْآنِ وَاجْعَلْهُ لِي إِمَامًا وَنُورًا وَهُدًى وَرَحْمَةً »
          </p>
          <p className="text-[11px] text-text-secondary leading-normal">
            « اللَّهُمَّ ذَكِّرْنِي مِنْهُ مَا نَسِيتُ وَعَلِّمْنِي مِنْهُ مَا جَهِلْتُ وَارْزُقْنِي تِلَاوَتَهُ آنَاءَ اللَّيْلِ وَأَطْرَافَ النَّهَارِ وَاجْعَلْهُ لِي حُجَّةً يَا رَبَّ الْعَالَمِينَ »
          </p>
        </div>

        {/* Action Buttons */}
        <div className="relative z-10 flex items-center gap-3 pt-2">
          <button
            type="button"
            onClick={onShareKhatma}
            className="flex-1 py-3 bg-gold hover:bg-gold/90 text-zinc-950 font-extrabold rounded-[var(--radius-row)] text-xs sm:text-sm flex items-center justify-center gap-2 shadow-lg transition-all cursor-pointer"
          >
            <Share2 className="w-4 h-4" />
            <span>شارك إنجازك (بطاقة)</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            className="py-3 px-5 bg-surface-raised hover:bg-surface-page text-text-primary font-bold rounded-[var(--radius-row)] text-xs transition-all cursor-pointer border border-line"
          >
            إغلاق
          </button>
        </div>
      </div>
    </div>
  );
}
