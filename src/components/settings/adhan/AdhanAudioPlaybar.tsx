import React from 'react';
import {
  RotateCcw,
  RotateCw,
  Play,
  Pause,
  X,
  Sparkles,
  AlertTriangle,
  CheckCircle2,
  Lightbulb,
  Volume2,
} from 'lucide-react';
import { toArabicNumbers } from '../../../utils/hijri';

interface PlayingAudioState {
  id: string;
  url: string;
  name: string;
  isFajr: boolean;
}

interface AdhanAudioPlaybarProps {
  playingAudio: PlayingAudioState;
  audioIsPlaying: boolean;
  audioCurrentTime: number;
  audioDuration: number;
  playbackSpeed: number;
  audioError: string | null;
  audioSuccessMessage: string | null;
  onStopAudio: () => void;
  onTogglePlay: (id: string, url: string) => void;
  onSkip: (seconds: number) => void;
  onSeek: (time: number) => void;
  onSpeedChange: (speed: number) => void;
}

export const AdhanAudioPlaybar: React.FC<AdhanAudioPlaybarProps> = ({
  playingAudio,
  audioIsPlaying,
  audioCurrentTime,
  audioDuration,
  playbackSpeed,
  audioError,
  audioSuccessMessage,
  onStopAudio,
  onTogglePlay,
  onSkip,
  onSeek,
  onSpeedChange,
}) => {
  const formatTime = (secs: number) => {
    if (isNaN(secs)) return '00:00';
    const minutes = Math.floor(secs / 60);
    const seconds = Math.floor(secs % 60);
    const pad = (n: number) => (n < 10 ? `0${n}` : `${n}`);
    return `${pad(minutes)}:${pad(seconds)}`;
  };

  return (
    <div className="p-4 sm:p-5 bg-surface-card rounded-[var(--radius-card)] border border-accent/35 space-y-3.5 text-right">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-black text-accent-text">
          <Volume2 className="w-4 h-4 shrink-0" />
          <span>مشغل الصوت التفاعلي للتحكم والتحقق</span>
        </div>
        <button
          type="button"
          onClick={onStopAudio}
          className="min-h-9 px-2.5 text-xs font-black text-text-muted hover:text-text-primary hover:bg-surface-raised rounded-[var(--radius-row)] cursor-pointer flex items-center gap-1 transition-colors"
          title="إغلاق المشغل"
          aria-label="إغلاق المشغل"
        >
          <span>إغلاق</span>
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="space-y-1.5">
        <h4 className="text-sm font-black text-text-primary leading-tight">
          {playingAudio.name}
        </h4>
        {playingAudio.isFajr && (
          <p className="text-xs text-accent-text font-medium flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 shrink-0" />
            <span>هذا الأذان مخصص لصلاة الفجر، يمكنك التقديم والتحقق من عبارة «الصلاة خير من النوم».</span>
          </p>
        )}
        {audioError && (
          <p className="text-xs text-danger font-bold bg-danger/10 p-2.5 rounded-[var(--radius-row)] border border-danger/25 flex items-center gap-1.5">
            <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
            <span>{audioError}</span>
          </p>
        )}
        {audioSuccessMessage && (
          <p className="text-xs text-accent-text font-bold bg-accent/10 p-2.5 rounded-[var(--radius-row)] border border-accent/25 flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
            <span>{audioSuccessMessage}</span>
          </p>
        )}
      </div>

      {/* Scrubber / Timeline Slider */}
      <div className="space-y-1">
        <input
          type="range"
          min="0"
          max={audioDuration || 100}
          step="0.1"
          value={audioCurrentTime}
          onChange={(e) => onSeek(parseFloat(e.target.value))}
          className="w-full accent-accent cursor-pointer h-2 bg-surface-raised rounded-lg"
        />
        <div className="flex items-center justify-between text-[11px] font-mono font-bold tabular-nums text-text-muted">
          <span>{toArabicNumbers(formatTime(audioCurrentTime))}</span>
          <span>{toArabicNumbers(formatTime(audioDuration))}</span>
        </div>
      </div>

      {/* Controls */}
      <div className="flex items-center justify-between pt-1 flex-wrap gap-2">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onSkip(-10)}
            aria-label="تراجع في مقطع الأذان 10 ثوانٍ"
            className="min-h-10 py-1.5 px-3 rounded-[var(--radius-row)] bg-surface-raised border border-line hover:border-accent/40 text-text-primary flex items-center gap-1 cursor-pointer transition-colors text-xs font-bold tabular-nums"
            title="تراجع ١٠ ثوانٍ"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>١٠ث -</span>
          </button>

          <button
            type="button"
            onClick={() => onTogglePlay(playingAudio.id, playingAudio.url)}
            aria-label={audioIsPlaying ? 'إيقاف مؤقت لصوت الأذان' : 'تشغيل صوت الأذان'}
            className="w-11 h-11 rounded-full bg-accent hover:bg-accent/90 text-white flex items-center justify-center cursor-pointer transition-colors"
            title={audioIsPlaying ? 'إيقاف مؤقت' : 'تشغيل'}
          >
            {audioIsPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={() => onSkip(10)}
            aria-label="تقديم في مقطع الأذان 10 ثوانٍ"
            className="min-h-10 py-1.5 px-3 rounded-[var(--radius-row)] bg-surface-raised border border-line hover:border-accent/40 text-text-primary flex items-center gap-1 cursor-pointer transition-colors text-xs font-bold tabular-nums"
            title="تقدم ١٠ ثوانٍ"
          >
            <span>١٠ث +</span>
            <RotateCw className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Speed Rates */}
        <div className="flex items-center gap-1 bg-surface-raised p-1 rounded-[var(--radius-row)] border border-line">
          {[1.0, 1.25, 1.5, 2.0].map((speed) => {
            const isActive = playbackSpeed === speed;
            return (
              <button
                key={speed}
                type="button"
                onClick={() => onSpeedChange(speed)}
                className={`min-h-8 px-2.5 py-1 rounded-[var(--radius-row)] text-[11px] font-bold font-mono tabular-nums transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-accent text-white shadow-xs'
                    : 'text-text-secondary hover:text-text-primary'
                }`}
              >
                {speed === 1.0 ? 'طبيعي' : `${speed}x`}
              </button>
            );
          })}
        </div>
      </div>

      <div className="text-[11px] text-text-muted leading-relaxed font-medium bg-surface-raised p-3 rounded-[var(--radius-row)] border border-line flex items-start gap-2">
        <Lightbulb className="w-4 h-4 text-gold-text shrink-0 mt-0.5" />
        <span>
          <strong>تلميح:</strong> يمكنك السحب على شريط الوقت للتقديم والتأخير، أو زيادة السرعة (مثل 1.5x) لتسريع الفحص والتأكد من عبارة «الصلاة خير من النوم».
        </span>
      </div>
    </div>
  );
};
