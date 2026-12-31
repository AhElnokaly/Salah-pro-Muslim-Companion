/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { 
  Volume2, 
  VolumeX, 
  Bell, 
  Smartphone, 
  Play, 
  Pause, 
  Music,
  ChevronDown,
  Plus,
  Minus,
  Sun,
  Moon,
  AlertTriangle
} from 'lucide-react';
import { PrayerName } from '../../types';
import { toArabicNumbers } from '../../utils/hijri';
import { AudioTrack } from '../../utils/audioStorage';

export interface PrayerTimeRowItemProps {
  pName: PrayerName | 'Sunrise';
  pTime: string;
  isNext: boolean;
  sMode: 'adhan' | 'beep' | 'vibrate' | 'silent';
  arabicName: string;
  isPlaying: boolean;
  currentPlayingPrayer: string | null;
  activeHijriMonth: number;
  prayerOffset: number;
  activeMuezzinId: string;
  muezzins: AudioTrack[];
  downloadedTrackIds: Set<string>;
  prayerVolume: number;
  isDuhaProhibited?: boolean;
  onCycleSoundMode: () => void;
  onTogglePlayAthan: () => void;
  onOpenDuhaModal: () => void;
  onOpenNightPrayersModal: () => void;
  onUpdateOffset?: (amount: number) => void;
  onOpenPrayerSettings?: () => void;
  onSelectMuezzin: (muezzinId: string) => void;
  onUpdateVolume: (volume: number) => void;
}

export const PrayerTimeRowItem: React.FC<PrayerTimeRowItemProps> = ({
  pName,
  pTime,
  isNext,
  sMode,
  arabicName,
  isPlaying,
  currentPlayingPrayer,
  activeHijriMonth,
  prayerOffset,
  activeMuezzinId,
  muezzins,
  downloadedTrackIds,
  prayerVolume,
  isDuhaProhibited = false,
  onCycleSoundMode,
  onTogglePlayAthan,
  onOpenDuhaModal,
  onOpenNightPrayersModal,
  onUpdateOffset,
  onOpenPrayerSettings,
  onSelectMuezzin,
  onUpdateVolume,
}) => {
  const isCurrentlyPlaying = isPlaying && currentPlayingPrayer === pName;
  const isFajr = pName === 'Fajr';

  const availableMuezzins = React.useMemo(() => {
    const list = muezzins.filter(m => isFajr ? m.isFajr : !m.isFajr);
    return list.length > 0 ? list : muezzins;
  }, [muezzins, isFajr]);

  const effectiveMuezzinId = availableMuezzins.some(m => m.id === activeMuezzinId)
    ? activeMuezzinId
    : (availableMuezzins[0]?.id || (isFajr ? 'archive_036' : 'archive_044'));

  const getSoundIcon = () => {
    if (sMode === 'adhan') return <Volume2 className="w-3.5 h-3.5 text-accent-text shrink-0" />;
    if (sMode === 'beep') return <Bell className="w-3.5 h-3.5 text-gold-text shrink-0" />;
    if (sMode === 'vibrate') return <Smartphone className="w-3.5 h-3.5 text-info shrink-0" />;
    return <VolumeX className="w-3.5 h-3.5 text-text-muted shrink-0" />;
  };

  const getSoundText = () => {
    if (sMode === 'adhan') return pName === 'Sunrise' ? 'تنبيه الشروق' : 'أذان كامل';
    if (sMode === 'beep') return 'رنين التنبيه';
    if (sMode === 'vibrate') return 'اهتزاز';
    return 'صامت';
  };

  const getShortMuezzinName = (id: string) => {
    const found = muezzins.find(m => m.id === id);
    if (found) {
      const isDownloaded = downloadedTrackIds.has(id) || id.startsWith('custom_') || Boolean(found.isCustom);
      return isDownloaded ? `${found.name} (محلي)` : found.name;
    }
    return id;
  };

  return (
    <div 
      id={`prayer_card_${pName}`}
      className={`bg-surface-card rounded-[var(--radius-card)] p-4 border transition-all duration-300 flex flex-col gap-3 ${
        isNext 
          ? 'border-accent ring-1 ring-accent/25 shadow-sm' 
          : 'border-line hover:border-accent/35 shadow-xs'
      }`}
    >
      {/* Row 1: Info & Sound Settings */}
      <div className="flex items-center justify-between w-full gap-2">
        {/* Right side: Name & Next Badge */}
        <div className="flex items-center gap-2 min-w-0">
          <span className={`text-xs sm:text-sm font-black flex items-center gap-2 ${isNext ? 'text-accent-text' : 'text-text-primary'}`}>
            <span>{arabicName}</span>
            {isNext && (
              <span className="text-[11px] bg-accent/15 text-accent-text border border-accent/25 px-2 py-0.5 rounded-md font-black whitespace-nowrap">
                القادمة
              </span>
            )}
          </span>
        </div>

        {/* Left side: Time, Sound Mode, and Play Test */}
        <div className="flex items-center gap-2 shrink-0">
          <span className="text-xs sm:text-sm font-black font-mono text-text-primary">
            {toArabicNumbers(pTime)}
          </span>

          {/* Sound Mode Selector Button */}
          <button
            id={`sound_mode_btn_${pName}`}
            type="button"
            onClick={onCycleSoundMode}
            className="py-1.5 px-2.5 min-h-9 bg-surface-raised hover:bg-surface-page rounded-[var(--radius-row)] transition-all border border-line cursor-pointer flex items-center gap-1.5 justify-center min-w-[80px] sm:min-w-[90px] active:scale-95"
            title="اضغط لتغيير وضع الصوت والتنبيه"
            aria-label={`تغيير وضع تنبيه ${arabicName}`}
          >
            {getSoundIcon()}
            <span className="text-[11px] font-black text-text-secondary whitespace-nowrap">{getSoundText()}</span>
          </button>

          {/* Play Test Button for Adhan / Sunrise Sound */}
          <button
            id={`play_athan_btn_${pName}`}
            type="button"
            onClick={onTogglePlayAthan}
            className={`w-9 h-9 rounded-[var(--radius-row)] transition-all flex items-center justify-center cursor-pointer shrink-0 active:scale-90 ${
              isCurrentlyPlaying
                ? 'bg-danger text-white shadow-sm'
                : 'bg-accent/15 text-accent-text border border-accent/30 hover:bg-accent/25'
            }`}
            title={isCurrentlyPlaying ? "إيقاف سماع الصوت" : "تجربة سماع الصوت"}
            aria-label={isCurrentlyPlaying ? `إيقاف صوت أذان ${arabicName}` : `تجربة الاستماع لصوت أذان ${arabicName}`}
          >
            {isCurrentlyPlaying ? (
              <Pause className="w-3.5 h-3.5" />
            ) : (
              <Play className="w-3.5 h-3.5 fill-current ms-0.5" />
            )}
          </button>
        </div>
      </div>

      {/* Quick Voluntary Prayer Action Buttons */}
      {pName === 'Sunrise' && (
        <button
          id="duha_quick_log_btn"
          type="button"
          disabled={isDuhaProhibited}
          onClick={onOpenDuhaModal}
          className={`w-full py-2.5 px-3 min-h-[40px] rounded-[var(--radius-row)] text-xs font-black transition-all flex items-center justify-center gap-2 border mt-0.5 ${
            isDuhaProhibited
              ? 'bg-danger/10 text-danger border-danger/35 cursor-not-allowed opacity-85'
              : 'bg-gold/10 hover:bg-gold/20 text-gold-text border-gold/30 cursor-pointer active:scale-[0.98]'
          }`}
          aria-label="تسجيل صلاة الضحى"
        >
          {isDuhaProhibited ? (
            <>
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>صلاة الضحى متوقفة مؤقتاً (وقت نهي شرعي)</span>
            </>
          ) : (
            <>
              <Sun className="w-4 h-4 shrink-0" />
              <span>تسجيل صلاة الضحى (صلاة الأوابين)</span>
            </>
          )}
        </button>
      )}

      {pName === 'Isha' && (
        <button
          id="night_prayers_quick_log_btn"
          type="button"
          onClick={onOpenNightPrayersModal}
          className="w-full py-2.5 px-3 min-h-[40px] bg-info/10 hover:bg-info/20 text-info border border-info/30 rounded-[var(--radius-row)] text-xs font-black cursor-pointer transition-all flex items-center justify-center gap-2 mt-0.5 active:scale-[0.98]"
          aria-label="تسجيل صلوات الليل والقيام والشفع والوتر"
        >
          <Moon className="w-4 h-4 shrink-0" />
          <span>تسجيل صلوات الليل (قيام، شفع، وتر{activeHijriMonth === 9 ? '، تراويح' : ''})</span>
        </button>
      )}

      {/* Row 2: Settings & Adjustments */}
      <div className="border-t border-line pt-3 mt-0.5 flex flex-col gap-2.5">
        {/* First sub-row: Offset & Muezzin */}
        <div className="flex items-center gap-2">
          {/* Mosque Offset Inline +/- Stepper */}
          <div
            id={`offset_container_${pName}`}
            dir="ltr"
            className="flex-1 flex items-center justify-between bg-surface-raised p-1 min-h-[42px] rounded-[var(--radius-row)] border border-line gap-1 min-w-[132px]"
            title="ضبط فرق الدقائق لأقرب مسجد مباشرة"
          >
            <button
              id={`offset_dec_btn_${pName}`}
              type="button"
              onClick={() => {
                if (onUpdateOffset) {
                  onUpdateOffset(-1);
                } else if (onOpenPrayerSettings) {
                  onOpenPrayerSettings();
                } else {
                  window.dispatchEvent(new CustomEvent('open-prayer-settings'));
                }
              }}
              className="w-8 h-8 min-w-8 rounded-[calc(var(--radius-row)-2px)] bg-surface-card hover:bg-surface-page active:scale-95 border border-line text-text-primary flex items-center justify-center cursor-pointer transition-colors shrink-0"
              title="إنقاص دقيقة"
              aria-label={`إنقاص دقيقة من توقيت صلاة ${arabicName}`}
            >
              <Minus className="w-3.5 h-3.5" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => {
                if (prayerOffset !== 0 && onUpdateOffset) {
                  onUpdateOffset(-prayerOffset);
                }
              }}
              disabled={prayerOffset === 0 || !onUpdateOffset}
              className={`flex flex-col items-center justify-center min-w-0 flex-1 leading-tight px-0.5 rounded-md transition-colors ${
                prayerOffset !== 0 && onUpdateOffset
                  ? 'cursor-pointer hover:bg-surface-card/70'
                  : 'cursor-default'
              }`}
              title={prayerOffset !== 0 ? 'اضغط لإرجاع الفرق إلى ٠ دقيقة' : 'فرق المسجد بالدقائق'}
              aria-label={
                prayerOffset !== 0
                  ? `إعادة ضبط فرق المسجد لصلاة ${arabicName} إلى صفر`
                  : `فرق المسجد لصلاة ${arabicName} قياسي`
              }
            >
              <span
                className={`text-xs font-mono font-black tabular-nums whitespace-nowrap ${
                  prayerOffset > 0
                    ? 'text-accent-text'
                    : prayerOffset < 0
                    ? 'text-gold-text'
                    : 'text-text-secondary'
                }`}
              >
                {prayerOffset === 0
                  ? '٠ د'
                  : `${prayerOffset > 0 ? `+${toArabicNumbers(prayerOffset)}` : toArabicNumbers(prayerOffset)} د`}
              </span>
              <span className="text-[10px] font-bold text-text-muted leading-none mt-0.5 truncate max-w-full" dir="rtl">
                ضبط المسجد
              </span>
            </button>

            <button
              id={`offset_inc_btn_${pName}`}
              type="button"
              onClick={() => {
                if (onUpdateOffset) {
                  onUpdateOffset(1);
                } else if (onOpenPrayerSettings) {
                  onOpenPrayerSettings();
                } else {
                  window.dispatchEvent(new CustomEvent('open-prayer-settings'));
                }
              }}
              className="w-8 h-8 min-w-8 rounded-[calc(var(--radius-row)-2px)] bg-surface-card hover:bg-surface-page active:scale-95 border border-line text-text-primary flex items-center justify-center cursor-pointer transition-colors shrink-0"
              title="زيادة دقيقة"
              aria-label={`زيادة دقيقة إلى توقيت صلاة ${arabicName}`}
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>

          {/* Muezzin / Audio Selector */}
          <div 
            id={`muezzin_select_box_${pName}`}
            className="flex-1 flex items-center justify-between bg-surface-raised px-2.5 py-1.5 min-h-[42px] rounded-[var(--radius-row)] border border-line min-w-0 relative"
          >
            <div className="flex items-center gap-1.5 min-w-0 w-full">
              <Music className="w-3.5 h-3.5 text-accent-text shrink-0" />
              <select
                id={`muezzin_select_${pName}`}
                value={effectiveMuezzinId}
                onChange={(e) => onSelectMuezzin(e.target.value)}
                aria-label={`اختيار صوت أذان ${arabicName}`}
                className="bg-transparent text-[11px] sm:text-xs font-black text-text-primary focus:outline-hidden cursor-pointer border-none p-0 pe-4 ms-0.5 min-w-0 flex-1 truncate"
              >
                {availableMuezzins.map((m) => (
                  <option key={m.id} value={m.id} className="bg-surface-card text-text-primary">
                    {getShortMuezzinName(m.id)}
                  </option>
                ))}
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-text-muted absolute left-2 pointer-events-none shrink-0" />
            </div>
          </div>
        </div>

        {/* Second sub-row: Per-Prayer Volume Slider */}
        <div 
          id={`volume_container_${pName}`}
          className="flex items-center justify-between bg-surface-raised px-3 py-2 rounded-[var(--radius-row)] border border-line gap-2"
        >
          <div className="flex items-center gap-2.5 flex-1">
            <Volume2 className="w-3.5 h-3.5 text-accent-text shrink-0" />
            <input
              id={`volume_slider_${pName}`}
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={prayerVolume}
              onChange={(e) => onUpdateVolume(parseFloat(e.target.value))}
              aria-label={`تحديد حجم صوت ${arabicName}`}
              className="flex-1 h-2 accent-emerald-500 bg-surface-page rounded-lg cursor-pointer"
              title="حجم الصوت لهذا التنبيه"
            />
          </div>
          <span className="text-[11px] sm:text-xs font-mono text-text-secondary font-bold min-w-[36px] text-start">
            {toArabicNumbers(Math.round(prayerVolume * 100))}%
          </span>
        </div>
      </div>
    </div>
  );
};

export default PrayerTimeRowItem;
