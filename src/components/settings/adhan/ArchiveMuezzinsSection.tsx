import React from 'react';
import {
  Check,
  Download,
  Trash2,
  Play,
  Pause,
  Loader2,
  CheckCircle2,
  Sparkles,
  ChevronDown,
  ChevronUp,
  Search,
} from 'lucide-react';
import { MuezzinOption } from '../../../types';

interface ArchiveMuezzinsSectionProps {
  titleOpen: string;
  titleClosed: string;
  isOpen: boolean;
  onToggleOpen: () => void;
  searchPlaceholder: string;
  searchValue: string;
  onSearchChange: (value: string) => void;
  muezzins: MuezzinOption[];
  selectedMuezzinId: string;
  onSelectMuezzin: (id: string) => void;
  downloadedTrackIds: Set<string>;
  downloadingId: string | null;
  playingAudioId: string | null;
  audioIsPlaying: boolean;
  onDownloadTrack: (track: MuezzinOption) => void;
  onDeleteDownloadedTrack: (trackId: string) => void;
  onTogglePlayAudio: (id: string, url: string) => void;
}

export const ArchiveMuezzinsSection: React.FC<ArchiveMuezzinsSectionProps> = ({
  titleOpen,
  titleClosed,
  isOpen,
  onToggleOpen,
  searchPlaceholder,
  searchValue,
  onSearchChange,
  muezzins,
  selectedMuezzinId,
  onSelectMuezzin,
  downloadedTrackIds,
  downloadingId,
  playingAudioId,
  audioIsPlaying,
  onDownloadTrack,
  onDeleteDownloadedTrack,
  onTogglePlayAudio,
}) => {
  return (
    <div className="pt-2">
      <button
        type="button"
        onClick={onToggleOpen}
        className="w-full min-h-11 flex items-center justify-between p-3 rounded-[var(--radius-row)] border border-dashed border-line text-xs font-black text-accent-text hover:bg-surface-raised transition-colors cursor-pointer gap-2"
      >
        <span className="flex items-center gap-1.5 text-right">
          <Sparkles className="w-3.5 h-3.5 text-gold-text shrink-0" />
          <span>{isOpen ? titleOpen : titleClosed}</span>
        </span>
        {isOpen ? <ChevronUp className="w-4 h-4 shrink-0" /> : <ChevronDown className="w-4 h-4 shrink-0" />}
      </button>

      {isOpen && (
        <div className="mt-3 space-y-3 bg-surface-raised p-3 rounded-[var(--radius-row)] border border-line">
          {/* Search Input */}
          <div className="relative">
            <input
              type="text"
              placeholder={searchPlaceholder}
              value={searchValue}
              onChange={(e) => onSearchChange(e.target.value)}
              className="w-full min-h-10 p-2.5 pe-10 ps-3 rounded-[var(--radius-row)] border border-line bg-surface-card text-xs font-bold text-text-primary focus:outline-none focus:ring-2 focus:ring-accent/40 transition-colors text-right"
            />
            <Search className="w-4 h-4 text-text-muted absolute end-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>

          <div className="max-h-60 overflow-y-auto space-y-2 pe-1">
            {muezzins.map((m) => {
              const isSelected = selectedMuezzinId === m.id;
              const isDownloaded = downloadedTrackIds.has(m.id);
              const isDownloading = downloadingId === m.id;
              const isPlaying = playingAudioId === m.id && audioIsPlaying;
              return (
                <div
                  key={m.id}
                  onClick={() => onSelectMuezzin(m.id)}
                  className={`p-2.5 rounded-[var(--radius-row)] border flex items-center justify-between cursor-pointer transition-colors text-right gap-2 ${
                    isSelected
                      ? 'border-accent bg-accent/10'
                      : 'border-line bg-surface-card hover:border-accent/40'
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    {isSelected && <Check className="w-3.5 h-3.5 text-accent-text shrink-0" />}
                    <span className="text-xs font-bold text-text-primary truncate">{m.name}</span>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0" onClick={(e) => e.stopPropagation()}>
                    {isDownloaded ? (
                      <div className="flex items-center gap-1 bg-accent/10 text-accent-text border border-accent/25 px-2 py-1 rounded-[var(--radius-row)] text-[11px] font-bold">
                        <CheckCircle2 className="w-3 h-3 shrink-0" />
                        <button
                          type="button"
                          onClick={() => onDeleteDownloadedTrack(m.id)}
                          className="p-0.5 hover:text-danger transition-colors cursor-pointer"
                          title="حذف النسخة المحفوظة"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onDownloadTrack(m)}
                        disabled={isDownloading}
                        className="w-8 h-8 rounded-[var(--radius-row)] bg-surface-raised hover:border-accent/40 text-text-secondary hover:text-accent-text flex items-center justify-center transition-colors border border-line cursor-pointer disabled:opacity-50"
                        title="تحميل للعمل أوفلاين"
                      >
                        {isDownloading ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin text-accent-text" />
                        ) : (
                          <Download className="w-3.5 h-3.5" />
                        )}
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => onTogglePlayAudio(m.id, m.url || m.src || '')}
                      className={`w-8 h-8 rounded-[var(--radius-row)] text-white flex items-center justify-center transition-colors cursor-pointer ${
                        isPlaying ? 'bg-danger hover:bg-danger/90' : 'bg-accent hover:bg-accent/90'
                      }`}
                      title="اختبر صوت المؤذن"
                    >
                      {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
