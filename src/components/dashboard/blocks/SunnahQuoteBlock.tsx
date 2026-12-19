import React from 'react';
import { Lightbulb } from 'lucide-react';
import { CardBlockSize, CardBlockAccent } from '../../../types';

interface SunnahQuoteBlockProps {
  size?: CardBlockSize;
  accent?: CardBlockAccent;
  now: Date;
}

const SunnahQuoteBlock: React.FC<SunnahQuoteBlockProps> = ({
  now
}) => {
  const hr = now.getHours();
  let quote = "احرص على ركعة الوتر قبل النوم ليكون مسك ختام يومك المبارك.";
  if (hr >= 4 && hr < 11) quote = "سنة الضحى صلاة الأوابين، تجزئ عن ٣٦٠ صدقة من مفاصل جسدك.";
  else if (hr >= 11 && hr < 15) quote = "رواتب الظهر: أربع ركعات قبلها وركعتان بعدها تبني لك بيتًا في الجنة.";
  else if (hr >= 15 && hr < 18) quote = "أربع ركعات قبل العصر رحم الله امرءاً صلى قبل العصر أربعاً.";

  return (
    <div className="text-xs font-medium text-white/95 bg-black/20 border border-white/10 rounded-xl px-2.5 py-1.5 w-full leading-snug flex items-center justify-center gap-1.5 text-center my-0">
      <Lightbulb className="w-3 h-3 text-white dark:text-gold shrink-0" aria-hidden="true" />
      <span className="leading-snug">{quote}</span>
    </div>
  );
};

export default SunnahQuoteBlock;
