import React from 'react';
import {
  Check,
  Download,
  Trash2,
  Play,
  Pause,
  Loader2,
  CheckCircle2,
  Zap,
  Globe,
} from 'lucide-react';
import { MuezzinOption } from '../../../types';

interface MuezzinTrackItemProps {
  muezzin: MuezzinOption;
  isSelected: boolean;
  isDownloaded: boolean;
  isDownloading: boolean;
  isPlaying: boolean;
  onSelect: (id: string) => void;
  onDownload: (track: MuezzinOption) => void;
  onDelete: (trackId: string) => void;
  onTogglePlay: (id: string, url: string) => void;
}

export const MuezzinTrackItem: React.FC<MuezzinTrackItemProps> = ({
  muezzin,
  isSelected,
  isDownloaded,
  isDownloading,
  isPlaying,
  onSelect,
  onDownload,
  onDelete,
  onTogglePlay,
}) => {
  return (
    <div
      onClick={() => onSelect(muezzin.id)}
      className={`p-3 rounded-[var(--radius-row)] border flex items-center justify-between cursor-pointer transition-colors gap-2 ${
        isSelected
          ? 'border-accent bg-accent/10'
          : 'border-line bg-surface-raised hover:border-accent/40'
      }`}
    >
      <div className="flex items-center gap-2 min-w-0 flex-wrap">
        {isSelected && <Check className="w-3.5 h-3.5 text-accent-text shrink-0" />}
        <span className="text-xs font-black text-text-primary">{muezzin.name}</span>
        {isDownloaded ? (
          <span className="px-2 py-0.5 rounded-[var(--radius-row)] text-[10px] font-black bg-accent/10 text-accent-text border border-accent/25 inline-flex items-center gap-1 whitespace-nowrap">
            <Zap className="w-2.5 h-2.5 shrink-0" />
            <span>أوفلاين</span>
          </span>
        ) : (
          <span className="px-2 py-0.5 rounded-[var(--radius-row)] text-[10px] font-bold bg-surface-card text-text-muted border border-line inline-flex items-center gap-1 whitespace-nowrap">
            <Globe className="w-2.5 h-2.5 shrink-0" />
            <span>أونلاين</span>
          </span>
        )}
      </div>

      <div className="flex items-center gap-1.5 shrink-0" onClick={(e) => e.stopPropagation()}>
        {isDownloaded ? (
          <div className="min-h-9 flex items-center gap-1.5 bg-accent/10 text-accent-text border border-accent/25 px-2.5 py-1 rounded-[var(--radius-row)] text-[11px] font-bold">
            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
            <span className="hidden sm:inline">محفوظ أوفلاين</span>
            {!muezzin.id.startsWith('custom_') && (
              <button
                type="button"
                onClick={() => onDelete(muezzin.id)}
                aria-label={`حذف الأذان المحفوظ للمؤذن ${muezzin.name}`}
                className="p-1 hover:text-danger transition-colors cursor-pointer"
                title="حذف النسخة المحفوظة أوفلاين"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        ) : (
          <button
            type="button"
            onClick={() => onDownload(muezzin)}
            disabled={isDownloading}
            aria-label={`تحميل أذان المؤذن ${muezzin.name} أوفلاين`}
            className="min-h-9 flex items-center gap-1 bg-surface-card hover:border-accent/40 text-text-secondary hover:text-accent-text px-2.5 py-1 rounded-[var(--radius-row)] text-[11px] font-bold transition-colors border border-line cursor-pointer disabled:opacity-50"
            title="تحميل الأذان لحفظه والعمل أوفلاين بدون إنترنت"
          >
            {isDownloading ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin text-accent-text" />
            ) : (
              <Download className="w-3.5 h-3.5" />
            )}
            <span className="hidden sm:inline">
              {isDownloading ? 'جارٍ الحفظ...' : 'تحميل أوفلاين'}
            </span>
          </button>
        )}
        <button
          type="button"
          onClick={() => onTogglePlay(muezzin.id, muezzin.url || muezzin.src || '')}
          aria-label={
            isPlaying
              ? `إيقاف صوت أذان ${muezzin.name}`
              : `استماع واختبار صوت أذان ${muezzin.name}`
          }
          className={`w-9 h-9 rounded-[var(--radius-row)] text-white flex items-center justify-center transition-colors cursor-pointer ${
            isPlaying ? 'bg-danger hover:bg-danger/90' : 'bg-accent hover:bg-accent/90'
          }`}
          title="اختبر صوت المؤذن"
        >
          {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
        </button>
      </div>
    </div>
  );
};
