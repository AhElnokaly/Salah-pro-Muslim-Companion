import React, { useState, useRef, useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Sparkles, RotateCcw, X, Copy, Check } from 'lucide-react';
import companionIcon from '../assets/images/hemmaty_logo.png';
import { toArabicNumbers } from '../utils/hijri';

export const SPIRITUAL_CAPSULES = [
  {
    text: 'أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ',
    source: 'سورة الرعد - الآية ٢٨',
    category: 'طمأنينة وطمأنة الروح',
  },
  {
    text: 'وَقَالَ رَبُّكُمُ ادْعُونِي أَسْتَجِبْ لَكُمْ',
    source: 'سورة غافر - الآية ٦٠',
    category: 'يقين بالإجابة والفرج',
  },
  {
    text: 'فَاذْكُرُونِي أَذْكُرْكُمْ وَاشْكُرُوا لِي وَلَا تَكْفُرُونِ',
    source: 'سورة البقرة - الآية ١٥٢',
    category: 'ذكر رباني وشكر النعمة',
  },
  {
    text: 'وَمَن يَتَّقِ اللَّهَ يَجْعَل لَّهُ مَخْرَجًا وَيَرْزُقْهُ مِنْ حَيْثُ لَا يَحْتَسِبُ',
    source: 'سورة الطلاق - الآية ٢ - ٣',
    category: 'سعة الرزق والفرج العاجل',
  },
  {
    text: 'إِنَّ مَعَ الْعُسْرِ يُسْرًا',
    source: 'سورة الشرح - الآية ٦',
    category: 'بشرى وتيسير العسير',
  },
  {
    text: 'وَمَن يَتَوَكَّلْ عَلَى اللَّهِ فَهُوَ حَسْبُهُ',
    source: 'سورة الطلاق - الآية ٣',
    category: 'قوة التوكل والاعتماد على الله',
  },
  {
    text: 'وَاصْبِرْ لِحُكْمِ رَبِّكَ فَإِنَّكَ بِأَعْيُنِنَا',
    source: 'سورة الطور - الآية ٤٨',
    category: 'معية الله ورحمته ولطفه',
  },
  {
    text: 'كَلِمَتَانِ خَفِيفَتَانِ عَلَى اللِّسَانِ، ثَقِيلَتَانِ فِي الْمِيزَانِ، حَبِيبَتَانِ إِلَى الرَّحْمَنِ: سُبْحَانَ اللَّهِ وَبِحَمْدِهِ، سُبْحَانَ اللَّهِ الْعَظِيمِ',
    source: 'حديث شريف - متفق عليه',
    category: 'كنز الميزان والذكر العظيم',
  },
  {
    text: 'مَنْ لَزِمَ الاِسْتِغْفَارَ جَعَلَ اللَّهُ لَهُ مِنْ كُلِّ ضِيقٍ مَخْرَجًا، وَمِنْ كُلِّ هَمٍّ فَرَجًا، وَرَزَقَهُ مِنْ حَيْثُ لاَ يَحْتَسِبُ',
    source: 'حديث شريف - رواه أبو داود',
    category: 'مفتاح الفرج والنماء',
  },
  {
    text: 'اللَّهُمَّ إِنِّي أَسْأَلُكَ الْعَفْوَ وَالْعَافِيَةَ فِي الدُّنْيَا وَالْآخِرَةِ',
    source: 'من دعاء النبي ﷺ الكنز',
    category: 'الستر والسلامة الشاملة',
  },
];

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
  const [activeDhikrPhrase, setActiveDhikrPhrase] = useState<string>('سُبْحَانَ اللَّهِ');
  const [currentCapsuleIndex, setCurrentCapsuleIndex] = useState<number>(0);
  const [copied, setCopied] = useState(false);

  const audioCtxRef = useRef<AudioContext | null>(null);

  const playSpiritualChime = (pitch: number = 523.25) => {
    try {
      if (!audioCtxRef.current) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) {
          audioCtxRef.current = new AudioCtx();
        }
      }
      if (!audioCtxRef.current) return;
      if (audioCtxRef.current.state === 'suspended') {
        audioCtxRef.current.resume();
      }
      const ctx = audioCtxRef.current;
      const now = ctx.currentTime;
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const gainNode = ctx.createGain();
      const delayNode = ctx.createDelay();
      const delayGain = ctx.createGain();
      const filter = ctx.createBiquadFilter();

      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(pitch, now);
      osc1.frequency.exponentialRampToValueAtTime(pitch / 2, now + 1.5);

      osc2.type = 'triangle';
      osc2.frequency.setValueAtTime(pitch / 2, now);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1200, now);

      gainNode.gain.setValueAtTime(0.25, now);
      gainNode.gain.exponentialRampToValueAtTime(0.001, now + 1.8);

      delayNode.delayTime.value = 0.3;
      delayGain.gain.value = 0.15;

      osc1.connect(filter);
      osc2.connect(filter);
      filter.connect(gainNode);

      gainNode.connect(delayNode);
      delayNode.connect(delayGain);
      delayGain.connect(delayNode);
      delayGain.connect(ctx.destination);

      gainNode.connect(ctx.destination);

      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + 1.8);
      osc2.stop(now + 1.8);
    } catch (err) {
      console.warn('AudioContext chime error:', err);
    }
  };

  useEffect(() => {
    return () => {
      if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
        audioCtxRef.current.close().catch(() => {});
        audioCtxRef.current = null;
      }
    };
  }, []);

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div
        className="fixed inset-0 bg-black/75 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto"
        dir="rtl"
      >
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="بوابة النفحات الإيمانية والسكينة"
          initial={{ scale: 0.94, opacity: 0, y: 16 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.94, opacity: 0, y: 16 }}
          transition={{ type: 'spring', damping: 25, stiffness: 320 }}
          className="bg-surface-card border border-line rounded-[var(--radius-card)] p-5 sm:p-6 max-w-sm w-full shadow-2xl relative text-right flex flex-col items-center gap-4 text-text-primary overflow-hidden"
        >
          {/* Subtle top emerald atmosphere */}
          <div className="absolute top-0 inset-x-0 h-32 bg-radial-[at_top] from-accent/15 via-transparent to-transparent pointer-events-none" />

          {/* Header */}
          <div className="w-full flex items-center justify-between z-10">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-[var(--radius-row)] bg-accent/15 text-accent-text flex items-center justify-center shrink-0">
                <Sparkles className="w-4 h-4" aria-hidden="true" />
              </div>
              <span className="text-xs font-black text-accent-text">بوابة النفحات الإيمانية</span>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="إغلاق بوابة النفحات الإيمانية"
              className="w-9 h-9 rounded-[var(--radius-row)] bg-surface-raised border border-line text-text-secondary hover:text-text-primary flex items-center justify-center transition-colors cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          {/* Brand Avatar */}
          <div className="relative z-10 flex flex-col items-center">
            <div className="w-16 h-16 rounded-[var(--radius-row)] overflow-hidden border border-accent/40 bg-surface-raised shadow-md shrink-0">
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

            <h3 className="text-sm font-black text-text-primary mt-2.5 text-center">
              سكينة الروح والوجدان
            </h3>
            <p className="text-[11px] text-text-muted font-bold text-center mt-0.5">
              «أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ»
            </p>
          </div>

          {/* 1. Interactive Tasbih Bead */}
          <div className="w-full bg-surface-raised border border-line rounded-[var(--radius-card)] p-4 flex flex-col items-center gap-3 z-10">
            <span className="text-[11px] font-black text-accent-text">مسبحة السكينة التفاعلية</span>

            <div className="relative flex items-center justify-center w-24 h-24">
              <motion.button
                type="button"
                whileTap={{ scale: 0.92 }}
                onClick={() => {
                  const nextCount = sessionTasbihCount + 1;
                  setSessionTasbihCount(nextCount);
                  if (navigator.vibrate) {
                    navigator.vibrate(45);
                  }
                  const pitch = 392.0 * Math.pow(1.059463, (nextCount - 1) % 33);
                  playSpiritualChime(pitch);
                }}
                aria-label={`${activeDhikrPhrase}، العداد ${toArabicNumbers(sessionTasbihCount)}`}
                className="relative w-24 h-24 rounded-full bg-accent hover:opacity-95 border-2 border-white/20 flex flex-col items-center justify-center cursor-pointer shadow-lg select-none focus:outline-none"
              >
                <span className="text-[10px] font-black text-white/90">اضغط وسبّح</span>
                <span className="text-2xl font-black text-white mt-0.5 tabular-nums">
                  {toArabicNumbers(sessionTasbihCount)}
                </span>
              </motion.button>
            </div>

            {/* Phrase switcher */}
            <div className="w-full flex flex-wrap items-center justify-center gap-1.5 pt-1">
              {[
                'سُبْحَانَ اللَّهِ',
                'الْحَمْدُ لِلَّهِ',
                'لَا إِلَٰهَ إِلَّا اللَّهُ',
                'اللَّهُ أَكْبَرُ',
                'أَسْتَغْفِرُ اللَّهَ',
              ].map((phrase) => (
                <button
                  key={phrase}
                  type="button"
                  onClick={() => {
                    setActiveDhikrPhrase(phrase);
                    setSessionTasbihCount(0);
                    playSpiritualChime(523.25);
                  }}
                  className={`px-2.5 py-1 rounded-[var(--radius-row)] text-[11px] font-bold transition-colors cursor-pointer ${
                    activeDhikrPhrase === phrase
                      ? 'bg-accent text-white font-black'
                      : 'bg-surface-card text-text-secondary hover:text-text-primary border border-line'
                  }`}
                >
                  {phrase}
                </button>
              ))}
            </div>

            {sessionTasbihCount > 0 && (
              <button
                type="button"
                onClick={() => {
                  setSessionTasbihCount(0);
                  playSpiritualChime(329.63);
                }}
                className="text-[11px] font-bold text-text-muted hover:text-danger transition-colors flex items-center gap-1 cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" aria-hidden="true" />
                <span>تصفير العداد</span>
              </button>
            )}
          </div>

          {/* 2. Daily Spiritual Capsule */}
          <div className="w-full bg-accent/5 border border-accent/25 rounded-[var(--radius-card)] p-4 relative text-center z-10">
            <span className="text-[11px] font-black text-accent-text block mb-1.5">
              {SPIRITUAL_CAPSULES[currentCapsuleIndex].category}
            </span>
            <p className="text-xs font-black text-text-primary leading-relaxed px-1 py-1 select-text">
              {SPIRITUAL_CAPSULES[currentCapsuleIndex].text}
            </p>
            <span className="text-[11px] text-text-muted font-bold block mt-1.5">
              — {SPIRITUAL_CAPSULES[currentCapsuleIndex].source}
            </span>

            <div className="flex items-center justify-center gap-2 mt-3.5 pt-3 border-t border-accent/15">
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard.writeText(
                    `${SPIRITUAL_CAPSULES[currentCapsuleIndex].text} - ${SPIRITUAL_CAPSULES[currentCapsuleIndex].source}`
                  );
                  setCopied(true);
                  setTimeout(() => setCopied(false), 1800);
                  if (setToastMessage) {
                    setToastMessage('تم نسخ النفحة الإيمانية بنجاح');
                  }
                }}
                aria-label="نسخ نص النفحة الإيمانية"
                className="min-h-10 px-3 bg-surface-card hover:bg-surface-raised text-text-secondary hover:text-text-primary border border-line rounded-[var(--radius-row)] transition-colors cursor-pointer flex items-center gap-1.5 text-xs font-bold"
                title="نسخ النفحة الإيمانية"
              >
                {copied ? (
                  <Check className="w-3.5 h-3.5 text-accent-text" aria-hidden="true" />
                ) : (
                  <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                )}
                <span>نسخ</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  const nextIndex = (currentCapsuleIndex + 1) % SPIRITUAL_CAPSULES.length;
                  setCurrentCapsuleIndex(nextIndex);
                  playSpiritualChime(587.33);
                }}
                className="min-h-10 px-3.5 bg-accent/15 hover:bg-accent/25 text-accent-text rounded-[var(--radius-row)] transition-colors cursor-pointer flex items-center gap-1.5 text-xs font-black"
              >
                <Sparkles className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>نفحة أخرى</span>
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-full min-h-11 py-2.5 bg-accent hover:opacity-90 text-white font-black text-xs rounded-[var(--radius-row)] transition-opacity cursor-pointer text-center z-10"
          >
            العودة للتطبيق ومواصلة الذكر
          </button>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default SpiritualPortalModal;
