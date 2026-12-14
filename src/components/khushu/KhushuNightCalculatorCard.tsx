/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import {
  Clock,
  Sparkles,
  Bell,
  Volume2,
  VolumeX,
  CloudRain,
  Wind,
  Waves,
} from 'lucide-react';
import { toArabicNumbers } from '../../utils/hijri';

interface NightCalcData {
  nightDurationHours: string;
  midnightStr: string;
  lastThirdStartStr: string;
  isCurrentlyInLastThird: boolean;
  maghribStr?: string;
  fajrStr?: string;
}

interface KhushuNightCalculatorCardProps {
  nightCalc: NightCalcData;
  activeAmbient: 'none' | 'rain' | 'breeze' | 'stream';
  onAddTahajjudAlarm: (minutesBeforeFajr: number, label: string) => void;
  onPlayAmbientAudio: (type: 'rain' | 'breeze' | 'stream') => void;
  onStopAmbientAudio: () => void;
}

export const KhushuNightCalculatorCard: React.FC<KhushuNightCalculatorCardProps> = ({
  nightCalc,
  activeAmbient,
  onAddTahajjudAlarm,
  onPlayAmbientAudio,
  onStopAmbientAudio,
}) => {
  return (
    <div className="bg-surface-card rounded-[var(--radius-card)] p-4 sm:p-5 border border-line space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-10 h-10 rounded-[var(--radius-row)] bg-info/10 text-info border border-info/25 flex items-center justify-center shrink-0">
            <Clock className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <h3 className="text-sm font-black text-text-primary">
              حاسبة ثلث الليل الآخر ومنتصف الليل الشرعي
            </h3>
            <p className="text-[11px] text-text-muted font-semibold">
              حساب دقيق لوقت النزول الإلهي وموعد إجابة الدعاء حسب موقعك الجغرافي
            </p>
          </div>
        </div>

        {nightCalc.isCurrentlyInLastThird ? (
          <span className="text-xs font-black text-gold-text flex items-center gap-1 whitespace-nowrap shrink-0">
            <Sparkles className="w-3.5 h-3.5 shrink-0" />
            <span>ثلث الليل الآن</span>
          </span>
        ) : (
          <span className="text-[11px] font-bold text-info whitespace-nowrap shrink-0">
            محسوب تلقائياً
          </span>
        )}
      </div>

      {/* Live Status Alert Box */}
      {nightCalc.isCurrentlyInLastThird ? (
        <div className="p-4 bg-gold/10 border border-gold/30 rounded-[var(--radius-row)] space-y-1.5 text-center">
          <span className="text-xs font-black text-gold-text flex items-center justify-center gap-1.5">
            <Sparkles className="w-4 h-4 shrink-0" />
            <span>أنت الآن في وقت ثلث الليل الآخر المبارك</span>
          </span>
          <p className="text-[11px] text-text-primary font-bold leading-relaxed">
            «يَنْزِلُ رَبُّنَا تَبَارَك وَتَعَالَى كُلَّ لَيْلَةٍ إِلَى السَّمَاءِ الدُّنْيَا حِينَ يَبْقَى ثُلُثُ اللَّيْلِ الآخِرُ يَقُولُ: مَنْ يَدْعُونِي فَأَسْتَجِيبَ لَهُ؟ مَنْ يَسْأَلُنِي فَأُعْطِيَهُ؟ مَنْ يَسْتَغْفِرُنِي فَأَغْفِرَ لَهُ؟»
          </p>
        </div>
      ) : (
        <div className="p-3.5 bg-surface-raised border border-line rounded-[var(--radius-row)] flex items-center justify-between text-xs">
          <span className="font-bold text-text-secondary">طول ليلة اليوم</span>
          <span className="font-black text-info tabular-nums">
            {toArabicNumbers(nightCalc.nightDurationHours)} ساعة
          </span>
        </div>
      )}

      {/* Timings Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center">
        <div className="p-3 bg-surface-raised rounded-[var(--radius-row)] border border-line">
          <span className="text-[11px] text-text-muted font-bold block mb-1">غروب الشمس (المغرب)</span>
          <span className="text-xs font-black text-text-primary tabular-nums">
            {toArabicNumbers(nightCalc.maghribStr || '')}
          </span>
        </div>

        <div className="p-3 bg-info/10 rounded-[var(--radius-row)] border border-info/25">
          <span className="text-[11px] text-info font-bold block mb-1">منتصف الليل الشرعي</span>
          <span className="text-xs font-black text-info tabular-nums">
            {nightCalc.midnightStr}
          </span>
        </div>

        <div className="p-3 bg-gold/10 rounded-[var(--radius-row)] border border-gold/25">
          <span className="text-[11px] text-gold-text font-black block mb-1">بداية ثلث الليل الآخر</span>
          <span className="text-xs font-black text-gold-text tabular-nums">
            {nightCalc.lastThirdStartStr}
          </span>
        </div>

        <div className="p-3 bg-surface-raised rounded-[var(--radius-row)] border border-line">
          <span className="text-[11px] text-text-muted font-bold block mb-1">أذان الفجر الصادق</span>
          <span className="text-xs font-black text-text-primary tabular-nums">
            {toArabicNumbers(nightCalc.fajrStr || '')}
          </span>
        </div>
      </div>

      {/* Quick Tahajjud Alarm Launcher */}
      <div className="pt-3 border-t border-line space-y-2.5">
        <span className="text-xs font-black text-text-primary flex items-center gap-1.5">
          <Bell className="w-4 h-4 text-gold-text shrink-0" />
          <span>ضبط منبه التهجد الذكي بنقرة واحدة</span>
        </span>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          <button
            type="button"
            onClick={() => onAddTahajjudAlarm(45, '٤٥ دقيقة قبل الفجر')}
            className="min-h-11 py-2 px-3 bg-info/10 hover:bg-info/20 text-info text-xs font-bold rounded-[var(--radius-row)] border border-info/25 transition-colors cursor-pointer flex items-center justify-center gap-1.5 tabular-nums"
          >
            <Clock className="w-3.5 h-3.5 shrink-0" />
            <span>قبل الفجر بـ {toArabicNumbers(45)} دقيقة</span>
          </button>
          <button
            type="button"
            onClick={() => onAddTahajjudAlarm(30, '٣٠ دقيقة قبل الفجر')}
            className="min-h-11 py-2 px-3 bg-gold/10 hover:bg-gold/20 text-gold-text text-xs font-bold rounded-[var(--radius-row)] border border-gold/25 transition-colors cursor-pointer flex items-center justify-center gap-1.5 tabular-nums"
          >
            <Clock className="w-3.5 h-3.5 shrink-0" />
            <span>قبل الفجر بـ {toArabicNumbers(30)} دقيقة</span>
          </button>
          <button
            type="button"
            onClick={() => onAddTahajjudAlarm(15, '١٥ دقيقة قبل الفجر')}
            className="min-h-11 py-2 px-3 bg-accent/10 hover:bg-accent/20 text-accent-text text-xs font-bold rounded-[var(--radius-row)] border border-accent/25 transition-colors cursor-pointer flex items-center justify-center gap-1.5 tabular-nums"
          >
            <Clock className="w-3.5 h-3.5 shrink-0" />
            <span>قبل الفجر بـ {toArabicNumbers(15)} دقيقة</span>
          </button>
        </div>
      </div>

      {/* Ambient Background Audio Controls */}
      <div className="pt-3 border-t border-line space-y-2.5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-black text-text-primary flex items-center gap-1.5">
            <Volume2 className="w-4 h-4 text-accent-text shrink-0" />
            <span>صوتيات خفيفة لخشوع التهجد (بدون إنترنت)</span>
          </span>

          {activeAmbient !== 'none' && (
            <button
              type="button"
              onClick={onStopAmbientAudio}
              className="min-h-9 text-xs font-black text-danger bg-danger/10 px-3 py-1 rounded-[var(--radius-row)] border border-danger/25 flex items-center gap-1.5 cursor-pointer"
            >
              <VolumeX className="w-3.5 h-3.5 shrink-0" />
              <span>إيقاف الصوت</span>
            </button>
          )}
        </div>

        <div className="grid grid-cols-3 gap-2">
          <button
            type="button"
            onClick={() => onPlayAmbientAudio('rain')}
            className={`min-h-11 py-2 px-2 rounded-[var(--radius-row)] text-xs font-bold transition-colors cursor-pointer border flex items-center justify-center gap-1.5 ${
              activeAmbient === 'rain'
                ? 'bg-info text-white border-info'
                : 'bg-surface-raised text-text-secondary border-line hover:text-text-primary'
            }`}
          >
            <CloudRain className="w-4 h-4 shrink-0" />
            <span>مطر خفيف</span>
          </button>

          <button
            type="button"
            onClick={() => onPlayAmbientAudio('breeze')}
            className={`min-h-11 py-2 px-2 rounded-[var(--radius-row)] text-xs font-bold transition-colors cursor-pointer border flex items-center justify-center gap-1.5 ${
              activeAmbient === 'breeze'
                ? 'bg-accent text-white border-accent'
                : 'bg-surface-raised text-text-secondary border-line hover:text-text-primary'
            }`}
          >
            <Wind className="w-4 h-4 shrink-0" />
            <span>نسيم السحر</span>
          </button>

          <button
            type="button"
            onClick={() => onPlayAmbientAudio('stream')}
            className={`min-h-11 py-2 px-2 rounded-[var(--radius-row)] text-xs font-bold transition-colors cursor-pointer border flex items-center justify-center gap-1.5 ${
              activeAmbient === 'stream'
                ? 'bg-accent text-white border-accent'
                : 'bg-surface-raised text-text-secondary border-line hover:text-text-primary'
            }`}
          >
            <Waves className="w-4 h-4 shrink-0" />
            <span>جداول الماء</span>
          </button>
        </div>
      </div>
    </div>
  );
};
