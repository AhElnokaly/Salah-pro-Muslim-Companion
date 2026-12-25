/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { motion } from 'motion/react';
import { Volume2, VolumeX, Copy, Check, ChevronLeft } from 'lucide-react';
import { SearchResultItem } from '../../data/spiritualSearchData';

export interface SearchResultCardProps {
  item: SearchResultItem;
  playingId: string | null;
  copiedId: string | null;
  onItemClick: (item: SearchResultItem) => void;
  onPlayAudio: (id: string, text: string) => void;
  onCopyText: (id: string, text: string) => void;
}

export const SearchResultCard: React.FC<SearchResultCardProps> = ({
  item,
  playingId,
  copiedId,
  onItemClick,
  onPlayAudio,
  onCopyText,
}) => {
  const isPlaying = playingId === item.id;
  const isCopied = copiedId === item.id;

  return (
    <motion.div
      initial={{ opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      className="p-3.5 bg-surface-raised hover:border-accent/40 border border-line rounded-[var(--radius-row)] transition-colors group space-y-2"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-0.5 flex-1 cursor-pointer" onClick={() => onItemClick(item)}>
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-[11px] font-black px-2 py-0.5 rounded-md bg-accent/10 text-accent-text border border-accent/20">
              {item.typeLabel}
            </span>
            {item.metadata && (
              <span className="text-[11px] text-text-muted font-bold">
                • {item.metadata}
              </span>
            )}
          </div>

          <h4 className="text-xs font-black text-text-primary group-hover:text-accent-text transition-colors mt-1">
            {item.title}
          </h4>

          {item.subtitle && (
            <p className="text-[11px] text-text-secondary font-semibold">
              {item.subtitle}
            </p>
          )}
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {item.content && (
            <>
              <button
                type="button"
                onClick={() => onPlayAudio(item.id, item.content || item.title)}
                className={`w-9 h-9 rounded-[var(--radius-row)] border flex items-center justify-center transition-colors cursor-pointer ${
                  isPlaying
                    ? 'bg-gold text-zinc-950 border-gold'
                    : 'bg-surface-card border-line text-text-secondary hover:text-text-primary'
                }`}
                title="قراءة صوتية مباركة"
                aria-label={isPlaying ? `إيقاف القراءة الصوتية لـ ${item.title}` : `تشغيل قراءة صوتية مباركة لـ ${item.title}`}
              >
                {isPlaying ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              </button>

              <button
                type="button"
                onClick={() => onCopyText(item.id, item.content || item.title)}
                className="w-9 h-9 rounded-[var(--radius-row)] bg-surface-card border border-line text-text-secondary hover:text-accent-text flex items-center justify-center transition-colors cursor-pointer"
                title="نسخ النص"
                aria-label={`نسخ نص ${item.title}`}
              >
                {isCopied ? <Check className="w-4 h-4 text-accent-text" /> : <Copy className="w-4 h-4" />}
              </button>
            </>
          )}

          <button
            type="button"
            onClick={() => onItemClick(item)}
            className="min-h-9 px-3 rounded-[var(--radius-row)] bg-accent hover:opacity-90 text-white transition-opacity cursor-pointer flex items-center gap-1 text-[11px] font-black whitespace-nowrap"
            title="انتقال للقسم"
            aria-label={`عرض تفاصيل ${item.title}`}
          >
            <span>عرض</span>
            <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {item.content && (
        <div
          onClick={() => onItemClick(item)}
          className="p-2.5 bg-surface-card rounded-[var(--radius-row)] text-xs text-text-primary font-semibold leading-relaxed border border-line cursor-pointer line-clamp-3"
        >
          {item.content}
        </div>
      )}
    </motion.div>
  );
};

export default SearchResultCard;
