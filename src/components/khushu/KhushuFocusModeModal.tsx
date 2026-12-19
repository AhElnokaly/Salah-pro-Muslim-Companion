/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Sparkles, Moon, Minus, Plus, X, CloudRain, Wind, Check } from 'lucide-react';
import { toArabicNumbers } from '../../utils/hijri';
import { QIYAM_DUAS } from './khushuConstants';

interface KhushuFocusModeModalProps {
  isOpen: boolean;
  onClose: () => void;
  liveRakahCounter: number;
  setLiveRakahCounter: React.Dispatch<React.SetStateAction<number>>;
  selectedFocusDua: string;
  setSelectedFocusDua: (dua: string) => void;
  activeAmbient: 'none' | 'rain' | 'breeze' | 'stream';
  playAmbientAudio: (type: 'rain' | 'breeze' | 'stream') => void;
  onSaveAndTransfer: (rakahs: number, witr: number) => void;
  witrRakahs: number;
}

export const KhushuFocusModeModal: React.FC<KhushuFocusModeModalProps> = ({
  isOpen,
  onClose,
  liveRakahCounter,
  setLiveRakahCounter,
  selectedFocusDua,
  setSelectedFocusDua,
  activeAmbient,
  playAmbientAudio,
  onSaveAndTransfer,
  witrRakahs,
}) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-[#0b0f10]/98 backdrop-blur-xl text-[#f3f5f6] p-4 sm:p-8 flex flex-col justify-between overflow-y-auto"
      dir="rtl"
    >
      {/* Top Bar */}
      <div className="flex items-center justify-between border-b border-[#252e32] pb-4 max-w-2xl mx-auto w-full">
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-gold shrink-0" />
          <h3 className="text-base font-black text-gold">وضع الخلوة المتبتلة والتهجد المباشر</h3>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="إغلاق وضع الخلوة والتهجد"
          className="min-h-10 min-w-10 p-2 bg-[#14191b] hover:bg-[#1d2427] border border-[#252e32] text-[#f3f5f6] rounded-[var(--radius-row)] transition-colors cursor-pointer flex items-center justify-center"
          title="إغلاق وضع الخلوة"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Central Content */}
      <div className="my-auto max-w-2xl mx-auto w-full space-y-6 py-6 text-center">
        <div className="w-32 h-32 mx-auto rounded-full bg-[#14191b] border-2 border-accent/40 flex flex-col items-center justify-center space-y-1.5">
          <Moon className="w-8 h-8 text-gold" />
          <span className="text-xs font-black text-[#f3f5f6]">بَيْنَ يَدَيِ اللَّهِ</span>
        </div>

        <div className="space-y-2">
          <h4 className="text-lg font-black text-gold">«واستشعر قرب السميع العليم في خلوتك»</h4>
          <p className="text-xs text-[#a3adb3] font-medium max-w-md mx-auto leading-relaxed">
            فرّغ قلبك من الشواغل، وصَلِّ ركعتين خفيفتين افتتاحاً ثم تبتل في محرابك مثنى مثنى.
          </p>
        </div>

        {/* Live Rakah Counter */}
        <div className="p-4 bg-[#14191b] border border-[#252e32] rounded-[var(--radius-card)] max-w-md mx-auto space-y-3">
          <span className="text-xs font-extrabold text-info block">عدّاد ركعات التهجد الحالية</span>
          <div className="flex items-center justify-center gap-6">
            <button
              type="button"
              onClick={() => setLiveRakahCounter((prev) => Math.max(0, prev - 2))}
              aria-label="إنقاص ركعتين من عداد التهجد الحالي"
              className="min-h-11 min-w-11 p-3 bg-[#1d2427] hover:bg-[#252e32] border border-[#252e32] rounded-[var(--radius-row)] text-[#f3f5f6] font-black transition-colors cursor-pointer flex items-center justify-center"
            >
              <Minus className="w-5 h-5" />
            </button>
            <span className="text-3xl font-black text-gold tabular-nums">
              {toArabicNumbers(liveRakahCounter)} ركعة
            </span>
            <button
              type="button"
              onClick={() => setLiveRakahCounter((prev) => prev + 2)}
              aria-label="إضافة ركعتين إلى عداد التهجد الحالي"
              className="min-h-11 min-w-11 p-3 bg-gold hover:bg-gold/90 rounded-[var(--radius-row)] text-white font-black transition-colors cursor-pointer flex items-center justify-center"
            >
              <Plus className="w-5 h-5" />
            </button>
          </div>
          <p className="text-[11px] text-[#8b969c] font-bold">صلاة الليل مثنى مثنى (ركعتان ركعتان)</p>
        </div>

        {/* Live Supplication Box */}
        <div className="p-4 bg-[#14191b] border border-[#252e32] rounded-[var(--radius-card)] text-right space-y-3">
          <span className="text-xs font-black text-accent block text-center">
            دعاء ومناجاة حية للمحراب
          </span>
          <p className="text-sm font-black text-[#f3f5f6] leading-relaxed text-center py-2">
            «{selectedFocusDua}»
          </p>
          <div className="flex justify-center gap-2 flex-wrap pt-1">
            {QIYAM_DUAS.map((d) => (
              <button
                key={d.id}
                type="button"
                onClick={() => setSelectedFocusDua(d.arabic)}
                className={`min-h-9 px-3 py-1.5 text-[11px] font-bold rounded-[var(--radius-row)] border transition-colors cursor-pointer ${
                  selectedFocusDua === d.arabic
                    ? 'bg-accent text-white border-accent'
                    : 'bg-[#1d2427] text-[#a3adb3] border-[#252e32] hover:text-[#f3f5f6]'
                }`}
              >
                {d.title}
              </button>
            ))}
          </div>
        </div>

        {/* Ambient Sound Toggles */}
        <div className="flex items-center justify-center gap-3 pt-1">
          <button
            type="button"
            onClick={() => playAmbientAudio('rain')}
            className={`min-h-10 px-3.5 py-2 rounded-[var(--radius-row)] text-xs font-bold transition-colors cursor-pointer border flex items-center gap-1.5 ${
              activeAmbient === 'rain'
                ? 'bg-info text-white border-info'
                : 'bg-[#14191b] text-[#a3adb3] border-[#252e32] hover:text-[#f3f5f6]'
            }`}
          >
            <CloudRain className="w-4 h-4 shrink-0" />
            <span>مطر خفيف</span>
          </button>
          <button
            type="button"
            onClick={() => playAmbientAudio('breeze')}
            className={`min-h-10 px-3.5 py-2 rounded-[var(--radius-row)] text-xs font-bold transition-colors cursor-pointer border flex items-center gap-1.5 ${
              activeAmbient === 'breeze'
                ? 'bg-accent text-white border-accent'
                : 'bg-[#14191b] text-[#a3adb3] border-[#252e32] hover:text-[#f3f5f6]'
            }`}
          >
            <Wind className="w-4 h-4 shrink-0" />
            <span>نسيم السحر</span>
          </button>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-[#252e32] pt-4 flex flex-wrap items-center justify-between gap-3 text-xs max-w-2xl mx-auto w-full">
        <span className="text-[#a3adb3] font-bold">تقبل الله طاعتك وقيامك</span>
        <button
          type="button"
          onClick={() => {
            onSaveAndTransfer(liveRakahCounter, witrRakahs || 1);
            onClose();
          }}
          className="min-h-11 px-5 py-2.5 bg-accent hover:bg-accent/90 text-white font-black rounded-[var(--radius-row)] cursor-pointer transition-colors flex items-center gap-1.5 whitespace-nowrap"
        >
          <Check className="w-4 h-4 shrink-0" />
          <span>حفظ ونقل لركعات اليوم ({toArabicNumbers(liveRakahCounter)} ركعة)</span>
        </button>
      </div>
    </div>
  );
};
