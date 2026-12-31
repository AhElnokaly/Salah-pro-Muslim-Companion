import React from 'react';
import { Moon, Sun } from 'lucide-react';
import { CardBlockSize, CardBlockAccent } from '../../../types';

interface GreetingBlockProps {
  size?: CardBlockSize;
  accent?: CardBlockAccent;
  now: Date;
  userName?: string;
}

const GreetingBlock: React.FC<GreetingBlockProps> = ({
  size = 'compact',
  now,
  userName
}) => {
  const hr = now.getHours();
  const isDaytime = hr >= 4 && hr < 19;
  let greetingText = 'ليلتك هادئة بذكر الله';
  if (hr >= 4 && hr < 12) greetingText = 'صباحك بذكر الله أجمل';
  else if (hr >= 12 && hr < 16) greetingText = 'يومك مبارك وسعيد';
  else if (hr >= 16 && hr < 19) greetingText = 'مساؤك عامر بالرضا والطاعة';

  const trimmedName = userName?.trim();
  const personalizedText = trimmedName ? `${greetingText} يا ${trimmedName}` : greetingText;

  const sizeClasses = {
    compact: 'text-xs',
    normal: 'text-xs sm:text-sm',
    large: 'text-sm'
  }[size];

  const Icon = isDaytime ? Sun : Moon;

  return (
    <span className={`inline-flex items-center gap-1.5 font-semibold text-white dark:text-gold text-center leading-tight ${sizeClasses}`}>
      <Icon className="w-3 h-3 text-white dark:text-gold shrink-0" aria-hidden="true" />
      <span>{personalizedText}</span>
    </span>
  );
};

export default GreetingBlock;
