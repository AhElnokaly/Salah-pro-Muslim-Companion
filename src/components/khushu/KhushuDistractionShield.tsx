import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Shield, Volume2, X, Sparkles, Moon } from 'lucide-react';
import { toArabicNumbers } from '../../utils/hijri';

interface KhushuDistractionShieldProps {
  isActive: boolean;
  remainingSeconds: number;
  durationMinutes: number;
  mode: 'silent' | 'dnd';
  onDeactivate: () => void;
  onDismiss: () => void;
}

const KHUSHU_AYAT = [
  { ayah: 'قَدْ أَفْلَحَ الْمُؤْمِنُونَ • الَّذِينَ هُمْ فِي صَلَاتِهِمْ خَاشِعُونَ', surah: 'سورة المؤمنون' },
  { ayah: 'وَاسْتَعِينُوا بِالصَّبْرِ وَالصَّلَاةِ ۚ وَإِنَّهَا لَكَبِيرَةٌ إِلَّا عَلَى الْخَاشِعِينَ', surah: 'سورة البقرة' },
  { ayah: 'أَلَمْ يَأْنِ لِلَّذِينَ آمَنُوا أَن تَخْشَعَ قُلُوبُهُمْ لِذِكْرِ اللَّهِ', surah: 'سورة الحديد' },
  { ayah: 'حَافِظُوا عَلَى الصَّلَوَاتِ وَالصَّلَاةِ الْوُسْطَىٰ وَقُومُوا لِلَّهِ قَانِتِينَ', surah: 'سورة البقرة' },
];

export const KhushuDistractionShield: React.FC<KhushuDistractionShieldProps> = ({
  isActive,
  remainingSeconds,
  durationMinutes,
  mode,
  onDeactivate,
  onDismiss,
}) => {
  const [selectedAyahIndex, setSelectedAyahIndex] = useState(0);

  useEffect(() => {
    const randomIndex = Math.floor(Math.random() * KHUSHU_AYAT.length);
    setSelectedAyahIndex(randomIndex);
  }, [isActive]);

  if (!isActive) return null;

  const mins = Math.floor(remainingSeconds / 60);
  const secs = remainingSeconds % 60;
  const timeFormatted = `${toArabicNumbers(mins)}:${toArabicNumbers(secs < 10 ? `0${secs}` : secs)}`;
  const currentAyah = KHUSHU_AYAT[selectedAyahIndex] || KHUSHU_AYAT[0];

  const shieldContent = (
    <div
      id="khushu-distraction-shield"
      className="fixed inset-0 z-[60] bg-[#0b0f10]/98 backdrop-blur-xl text-[#f3f5f6] flex flex-col items-center justify-between p-6 select-none overflow-y-auto overscroll-contain"
      dir="rtl"
    >
      {/* Top Bar */}
      <div className="w-full flex items-center justify-between max-w-md pt-4 shrink-0">
        <div className="flex items-center gap-2 text-accent text-xs font-bold">
          <Shield className="w-4 h-4 shrink-0" />
          <span>وضع الخشوع قائم · {mode === 'dnd' ? 'عدم الإزعاج' : 'صامت'}</span>
        </div>
        <button
          type="button"
          id="btn-dismiss-shield"
          onClick={onDismiss}
          className="min-h-10 min-w-10 p-2 rounded-[var(--radius-row)] bg-[#14191b] border border-[#252e32] text-[#a3adb3] hover:text-[#f3f5f6] transition-colors flex items-center justify-center cursor-pointer"
          title="متابعة استخدام التطبيق"
          aria-label="إغلاق الشاشة"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Central Content */}
      <div className="w-full max-w-md flex flex-col items-center text-center my-auto py-8 shrink-0">
        <div className="relative mb-6">
          <div className="w-20 h-20 rounded-full bg-[#14191b] border border-[#252e32] flex items-center justify-center">
            <Moon className="w-10 h-10 text-accent" />
          </div>
          <div className="absolute -bottom-1 -right-1 p-1.5 rounded-full bg-accent text-white">
            <Sparkles className="w-3.5 h-3.5" />
          </div>
        </div>

        {/* Verse Card */}
        <div className="bg-[#14191b] border border-[#252e32] rounded-[var(--radius-card)] p-6 mb-8 w-full">
          <p className="text-xl md:text-2xl leading-loose text-gold mb-3 font-bold">
            «{currentAyah.ayah}»
          </p>
          <span className="text-xs text-[#8b969c] block">— {currentAyah.surah}</span>
        </div>

        {/* Countdown */}
        <div className="flex flex-col items-center mb-6 tabular-nums">
          <span className="text-xs text-[#a3adb3] mb-1">الوقت المتبقي لانتهاء الصلاة</span>
          <div className="text-5xl md:text-6xl font-black tracking-wider text-accent">
            {timeFormatted}
          </div>
          <span className="text-xs text-[#8b969c] mt-2">
            من إجمالي {toArabicNumbers(durationMinutes)} دقيقة
          </span>
        </div>
      </div>

      {/* Bottom Actions */}
      <div className="w-full max-w-md flex flex-col gap-3 pb-4 shrink-0">
        <button
          type="button"
          id="btn-end-khushu-shield"
          onClick={onDeactivate}
          className="w-full min-h-11 py-3.5 rounded-[var(--radius-row)] bg-danger/15 hover:bg-danger/25 border border-danger/40 text-danger text-sm font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer"
        >
          <Volume2 className="w-4 h-4 shrink-0" />
          <span>إنهاء وضع الخشوع واستعادة الصوت الآن</span>
        </button>

        <button
          type="button"
          id="btn-continue-shield"
          onClick={onDismiss}
          className="w-full min-h-10 py-2.5 rounded-[var(--radius-row)] bg-[#14191b] hover:bg-[#1d2427] border border-[#252e32] text-[#a3adb3] hover:text-[#f3f5f6] text-xs font-bold transition-colors cursor-pointer"
        >
          متابعة استخدام التطبيق (يبقى الهاتف صامتاً)
        </button>
      </div>
    </div>
  );

  if (typeof document !== 'undefined') {
    return createPortal(shieldContent, document.body);
  }

  return shieldContent;
};
