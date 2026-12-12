import React from 'react';
import { CardBlockSize, CardBlockAccent } from '../../../types';

interface EventTagBlockProps {
  size?: CardBlockSize;
  accent?: CardBlockAccent;
  getIslamicEventLabel: () => { text: string; icon?: string } | null;
}

const stripEmojis = (text: string): string =>
  text.replace(/\p{Extended_Pictographic}\uFE0F?\s*/gu, '').trim();

const EventTagBlock: React.FC<EventTagBlockProps> = ({
  size = 'compact',
  getIslamicEventLabel
}) => {
  const ev = getIslamicEventLabel();
  if (!ev) return null;

  const cleanText = stripEmojis(ev.text);
  if (!cleanText) return null;

  const sizeClasses = {
    compact: 'text-xs px-2.5 py-0.5',
    normal: 'text-xs px-3 py-0.5',
    large: 'text-xs sm:text-sm px-3.5 py-1'
  }[size];

  return (
    <div className="bg-black/25 border border-white/10 rounded-full text-center my-0.5">
      <span className={`font-semibold text-white dark:text-gold block leading-tight ${sizeClasses}`}>{cleanText}</span>
    </div>
  );
};

export default EventTagBlock;
