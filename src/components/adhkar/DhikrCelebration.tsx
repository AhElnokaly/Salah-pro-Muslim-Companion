/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { CheckCircle2 } from 'lucide-react';
import { motion } from 'motion/react';

export interface DhikrCelebrationProps {
  categoryArabicName: string;
  isAfterPrayer?: boolean;
  postPrayerName?: string;
  onReturn: () => void;
}

export const DhikrCelebration: React.FC<DhikrCelebrationProps> = ({
  categoryArabicName,
  isAfterPrayer = false,
  postPrayerName,
  onReturn,
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.2 }}
      className="bg-surface-card rounded-[var(--radius-card)] p-6 sm:p-8 border border-line text-center space-y-5 flex flex-col items-center"
    >
      <div className="inline-flex p-4 bg-accent text-white rounded-full">
        <CheckCircle2 className="w-10 h-10" />
      </div>
      <div className="space-y-2.5">
        <h3 className="text-xl sm:text-2xl font-black text-text-primary">
          تقبل الله طاعاتكم وغفر ذنوبكم
        </h3>
        <p className="text-sm text-text-secondary max-w-sm leading-relaxed font-semibold">
          لقد أتممت قراءة {categoryArabicName}{' '}
          {isAfterPrayer && postPrayerName ? `لصلاة (${postPrayerName})` : ''} بنجاح، جعلها الله حصناً حصيناً وحفظاً مباركاً.
        </p>
        <p className="text-xs text-accent-text italic font-bold bg-accent/10 border border-accent/25 py-2 px-4 rounded-[var(--radius-row)] inline-block mt-1">
          &quot;ألا بذكرِ الله تطمئنُّ القلوب&quot;
        </p>
      </div>
      <button
        type="button"
        onClick={onReturn}
        className="min-h-11 py-2.5 px-6 bg-accent hover:bg-accent/90 text-white font-extrabold rounded-[var(--radius-row)] text-xs transition-colors cursor-pointer whitespace-nowrap"
      >
        العودة لمحطات الأذكار الأخرى
      </button>
    </motion.div>
  );
};

export default DhikrCelebration;
