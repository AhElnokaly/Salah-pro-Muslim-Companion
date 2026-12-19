import React, { useState, useCallback, useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { RotateCcw, X, Copy, Check, RefreshCw } from 'lucide-react';
import companionIcon from '../assets/images/hemmaty_logo.png';
import { toArabicNumbers } from '../utils/hijri';

export const SPIRITUAL_CAPSULES = [
  {
    text: 'أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ',
    source: 'سورة الرعد · الآية ٢٨',
    category: 'طمأنينة القلب',
  },
  {
    text: 'وَقَالَ رَبُّكُمُ ادْعُونِي أَسْتَجِبْ لَكُمْ',
    source: 'سورة غافر · الآية ٦٠',
    category: 'يقين بالإجابة',
  },
  {
    text: 'فَاذْكُرُونِي أَذْكُرْكُمْ وَاشْكُرُوا لِي وَلَا تَكْفُرُونِ',
    source: 'سورة البقرة · الآية ١٥٢',
    category: 'الذكر والشكر',
  },
  {
    text: 'وَمَن يَتَّقِ اللَّهَ يَجْعَل لَّهُ مَخْرَجًا وَيَرْزُقْهُ مِنْ حَيْثُ لَا يَحْتَسِبُ',
    source: 'سورة الطلاق · الآية ٢–٣',
    category: 'سعة الرزق والفرج',
  },
  {
    text: 'إِنَّ مَعَ الْعُسْرِ يُسْرًا',
    source: 'سورة الشرح · الآية ٦',
    category: 'بشرى وتيسير',
  },
  {
    text: 'وَمَن يَتَوَكَّلْ عَلَى اللَّهِ فَهُوَ حَسْبُهُ',
    source: 'سورة الطلاق · الآية ٣',
    category: 'التوكل على الله',
  },
  {
    text: 'وَاصْبِرْ لِحُكْمِ رَبِّكَ فَإِنَّكَ بِأَعْيُنِنَا',
    source: 'سورة الطور · الآية ٤٨',
    category: 'معية الله ولطفه',
  },
  {
    text: 'كَلِمَتَانِ خَفِيفَتَانِ عَلَى اللِّسَانِ، ثَقِيلَتَانِ فِي الْمِيزَانِ، حَبِيبَتَانِ إِلَى الرَّحْمَنِ: سُبْحَانَ اللَّهِ وَبِحَمْدِهِ، سُبْحَانَ اللَّهِ الْعَظِيمِ',
    source: 'متفق عليه',
    category: 'كنز الميزان',
  },
  {
    text: 'مَنْ لَزِمَ الاِسْتِغْفَارَ جَعَلَ اللَّهُ لَهُ مِنْ كُلِّ ضِيقٍ مَخْرَجًا، وَمِنْ كُلِّ هَمٍّ فَرَجًا، وَرَزَقَهُ مِنْ حَيْثُ لاَ يَحْتَسِبُ',
    source: 'رواه أبو داود',
    category: 'مفتاح الفرج',
  },
  {
    text: 'اللَّهُمَّ إِنِّي أَسْأَلُكَ الْعَفْوَ وَالْعَافِيَةَ فِي الدُّنْيَا وَالْآخِرَةِ',
    source: 'دعاء مأثور',
    category: 'العفو والعافية',
  },
];

const DHIKR_PHRASES = [
  'سُبْحَانَ اللَّهِ',
  'الْحَمْدُ لِلَّهِ',
  'لَا إِلَٰهَ إِلَّا اللَّهُ',
  'اللَّهُ أَكْبَرُ',
  'أَسْتَغْفِرُ اللَّهَ',
] as const;

const CYCLE_TARGET = 33;

interface SpiritualPortalModalProps {
  isOpen: boolean;
  onClose: () => void;
  setToastMessage?: (msg: string) => void;
}

export const SpiritualPortalModal: React.FC<SpiritualPortalModalProps> = ({
  isOpen,
  onClose,
  setToastMessage,
}) => {
  const [sessionTasbihCount, setSessionTasbihCount] = useState<number>(0);
  const [activeDhikrPhrase, setActiveDhikrPhrase] = useState<string>(DHIKR_PHRASES[0]);
  const [currentCapsuleIndex, setCurrentCapsuleIndex] = useState<number>(0);
  const [copied, setCopied] = useState(false);
  const [ripples, setRipples] = useState<number[]>([]);

  const handleTap = useCallback(() => {
    setSessionTasbihCount((prev) => prev + 1);

    const rippleId = Date.now() + Math.random();
    setRipples((prev) => [...prev.slice(-2), rippleId]);
    window.setTimeout(() => {
      setRipples((prev) => prev.filter((id) => id !== rippleId));
    }, 520);

    if (typeof navigator !== 'undefined' && navigator.vibrate) {
      try {
        navigator.vibrate(25);
      } catch {
        // Ignore vibration failure
      }
    }
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const currentCapsule = SPIRITUAL_CAPSULES[currentCapsuleIndex];
  const cycleCount = sessionTasbihCount % CYCLE_TARGET;
  const completedCycles = Math.floor(sessionTasbihCount / CYCLE_TARGET);
  const ringProgress =
    sessionTasbihCount > 0 && cycleCount === 0 ? 1 : cycleCount / CYCLE_TARGET;
  const ringRadius = 56;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringDashOffset = ringCircumference * (1 - ringProgress);

  return (
    <AnimatePresence>
      <div
        className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-3 sm:p-4 overflow-hidden"
        dir="rtl"
        onClick={onClose}
      >
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="المسبحة الحرة والنفحات الإيمانية"
          initial={{ scale: 0.96, opacity: 0, y: 10 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.96, opacity: 0, y: 10 }}
          transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
          onClick={(e) => e.stopPropagation()}
          className="bg-surface-card border border-line rounded-[var(--radius-card)] p-4 sm:p-5 max-w-sm w-full max-h-[calc(100dvh-1.5rem)] shadow-2xl relative text-right flex flex-col justify-between gap-3.5 text-text-primary overflow-hidden"
        >
          {/* Header: Brand icon + title + close */}
          <div className="w-full flex items-center justify-between gap-3 pb-3 border-b border-line shrink-0">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-[var(--radius-row)] overflow-hidden border border-line bg-surface-raised shrink-0">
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
              <div className="min-w-0">
                <h2 className="text-sm font-black text-text-primary leading-tight truncate">
                  المسبحة الحرة
                </h2>
                <p className="text-[11px] text-text-muted font-medium truncate">
                  ذكر هادئ وسكينة للقلب
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="إغلاق المسبحة الحرة"
              className="min-h-10 min-w-10 rounded-[var(--radius-row)] bg-surface-raised border border-line text-text-secondary hover:text-text-primary flex items-center justify-center transition-colors cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          {/* Center: Minimal Tasbih Orb with Subtle Expanding Ripple */}
          <div className="flex flex-col items-center gap-3 shrink-0 py-1">
            <p className="text-base font-black text-accent-text text-center leading-snug">
              {activeDhikrPhrase}
            </p>

            <div className="relative flex items-center justify-center w-36 h-36">
              {/* Compositor-only expanding visual ripples (zero audio) */}
              <AnimatePresence>
                {ripples.map((id) => (
                  <motion.span
                    key={id}
                    aria-hidden="true"
                    initial={{ scale: 0.88, opacity: 0.55 }}
                    animate={{ scale: 1.38, opacity: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                    className="absolute inset-2 rounded-full border-2 border-accent pointer-events-none"
                  />
                ))}
              </AnimatePresence>

              {/* Progress SVG ring */}
              <svg
                className="w-36 h-36 -rotate-90 pointer-events-none absolute inset-0"
                viewBox="0 0 132 132"
                aria-hidden="true"
              >
                <circle
                  cx="66"
                  cy="66"
                  r={ringRadius}
                  fill="transparent"
                  stroke="currentColor"
                  strokeWidth="3.5"
                  className="text-line"
                />
                <circle
                  cx="66"
                  cy="66"
                  r={ringRadius}
                  fill="transparent"
                  stroke="currentColor"
                  strokeWidth="4"
                  strokeLinecap="round"
                  strokeDasharray={ringCircumference}
                  strokeDashoffset={ringDashOffset}
                  className="text-accent transition-[stroke-dashoffset] duration-150"
                />
              </svg>

              {/* Tap surface */}
              <motion.button
                type="button"
                whileTap={{ scale: 0.94 }}
                transition={{ duration: 0.12 }}
                onClick={handleTap}
                aria-label={`${activeDhikrPhrase}، العداد ${toArabicNumbers(sessionTasbihCount)}`}
                className="relative w-28 h-28 rounded-full bg-surface-raised hover:bg-surface-page border border-line flex flex-col items-center justify-center cursor-pointer select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <motion.span
                  key={sessionTasbihCount}
                  initial={{ scale: 1.16, opacity: 0.75 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                  className="text-3xl font-black text-text-primary tabular-nums leading-none"
                >
                  {toArabicNumbers(sessionTasbihCount)}
                </motion.span>
                <span className="text-[11px] font-bold text-text-muted mt-1.5">
                  اضغط للذكر
                </span>
              </motion.button>
            </div>

            {/* Quiet unboxed counter metadata + optional reset */}
            <div className="flex items-center justify-center gap-2 text-[11px] text-text-muted font-medium tabular-nums min-h-6">
              <span>الدورة {toArabicNumbers(completedCycles + 1)}</span>
              <span aria-hidden="true">·</span>
              <span>
                {toArabicNumbers(
                  sessionTasbihCount > 0 && cycleCount === 0 ? CYCLE_TARGET : cycleCount
                )}{' '}
                / {toArabicNumbers(CYCLE_TARGET)}
              </span>
              {sessionTasbihCount > 0 && (
                <>
                  <span aria-hidden="true">·</span>
                  <button
                    type="button"
                    onClick={() => setSessionTasbihCount(0)}
                    className="inline-flex items-center gap-1 text-text-secondary hover:text-danger transition-colors cursor-pointer font-bold"
                  >
                    <RotateCcw className="w-3 h-3" aria-hidden="true" />
                    <span>تصفير</span>
                  </button>
                </>
              )}
            </div>

            {/* Compact Phrase Switcher */}
            <div className="w-full flex flex-wrap items-center justify-center gap-1.5">
              {DHIKR_PHRASES.map((phrase) => {
                const isActive = activeDhikrPhrase === phrase;
                return (
                  <button
                    key={phrase}
                    type="button"
                    onClick={() => {
                      setActiveDhikrPhrase(phrase);
                      setSessionTasbihCount(0);
                    }}
                    className={`min-h-8 px-2.5 py-1 rounded-[var(--radius-row)] text-[11px] transition-colors cursor-pointer whitespace-nowrap border ${
                      isActive
                        ? 'bg-accent/12 border-accent text-accent-text font-black'
                        : 'bg-transparent border-line text-text-secondary hover:text-text-primary hover:bg-surface-raised font-semibold'
                    }`}
                  >
                    {phrase}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Hairline-separated Spiritual Capsule (no nested card box) */}
          <div className="w-full pt-3 border-t border-line text-center space-y-2 shrink-0">
            <p className="text-[11px] text-text-muted font-medium">
              {currentCapsule.category} · {currentCapsule.source}
            </p>
            <p className="text-xs font-bold text-text-primary leading-relaxed px-1 select-text line-clamp-3">
              «{currentCapsule.text}»
            </p>
            <div className="flex items-center justify-center gap-2 pt-0.5">
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText(
                    `${currentCapsule.text} - ${currentCapsule.source}`
                  );
                  setCopied(true);
                  window.setTimeout(() => setCopied(false), 1800);
                  setToastMessage?.('تم نسخ النفحة الإيمانية بنجاح');
                }}
                aria-label="نسخ نص النفحة الإيمانية"
                className="min-h-9 px-3 bg-surface-raised hover:bg-surface-page text-text-secondary hover:text-text-primary border border-line rounded-[var(--radius-row)] transition-colors cursor-pointer inline-flex items-center gap-1.5 text-[11px] font-bold"
              >
                {copied ? (
                  <Check className="w-3.5 h-3.5 text-accent-text" aria-hidden="true" />
                ) : (
                  <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                )}
                <span>{copied ? 'تم النسخ' : 'نسخ'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setCurrentCapsuleIndex((prev) => (prev + 1) % SPIRITUAL_CAPSULES.length);
                }}
                className="min-h-9 px-3 bg-surface-raised hover:bg-surface-page text-accent-text border border-line rounded-[var(--radius-row)] transition-colors cursor-pointer inline-flex items-center gap-1.5 text-[11px] font-bold"
              >
                <RefreshCw className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>نفحة أخرى</span>
              </button>
            </div>
          </div>

          {/* Primary Return Action */}
          <button
            type="button"
            onClick={onClose}
            className="w-full min-h-11 py-2.5 bg-accent hover:bg-accent/90 text-white font-black text-xs rounded-[var(--radius-row)] transition-colors cursor-pointer text-center shrink-0"
          >
            العودة للتطبيق
          </button>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default SpiritualPortalModal;
