/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface BadgeTierInfo {
  tierLevel: 0 | 1 | 2 | 3 | 4 | 5 | 6;
  tierKey: 'gray' | 'bronze' | 'copper' | 'silver' | 'gold' | 'crystal' | 'luminous';
  title: string;
  shortLabel: string;
  percentageThreshold: number;
  colorClasses: {
    bg: string;
    text: string;
    border: string;
    badgeBg: string;
    glow: string;
    iconColor: string;
  };
  quranQuote: string;
}

export const BADGE_TIERS_MAP: Record<number, BadgeTierInfo> = {
  0: {
    tierLevel: 0,
    tierKey: 'gray',
    title: 'لم يبدأ / قيد الانتظار',
    shortLabel: '٠٪ قيد البداية',
    percentageThreshold: 0,
    colorClasses: {
      bg: 'bg-surface-raised',
      text: 'text-text-muted',
      border: 'border-line',
      badgeBg: 'bg-surface-card text-text-secondary border border-line',
      glow: 'shadow-none',
      iconColor: 'text-text-muted',
    },
    quranQuote: 'وَفِي ذَٰلِكَ فَلْيَتَنَافَسِ الْمُتَنَافِسُونَ',
  },
  1: {
    tierLevel: 1,
    tierKey: 'bronze',
    title: 'وسام برونزي',
    shortLabel: 'برونزي (حتى ١٠٪)',
    percentageThreshold: 0.1,
    colorClasses: {
      bg: 'bg-gold/10',
      text: 'text-gold-text',
      border: 'border-gold/30',
      badgeBg: 'bg-gold/15 text-gold-text border border-gold/35 font-black',
      glow: 'shadow-none',
      iconColor: 'text-gold-text',
    },
    quranQuote: 'إِنَّ اللَّهَ يُحِبُّ الْمُحْسِنِينَ',
  },
  2: {
    tierLevel: 2,
    tierKey: 'copper',
    title: 'وسام نحاسي',
    shortLabel: 'نحاسي (١٠٪ - ٢٥٪)',
    percentageThreshold: 10,
    colorClasses: {
      bg: 'bg-gold/15',
      text: 'text-gold-text',
      border: 'border-gold/40',
      badgeBg: 'bg-gold/20 text-gold-text border border-gold/40 font-black',
      glow: 'shadow-none',
      iconColor: 'text-gold-text',
    },
    quranQuote: 'وَالَّذِينَ جَاهَدُوا فِينَا لَنَهْدِيَنَّهُمْ سُبُلَنَا',
  },
  3: {
    tierLevel: 3,
    tierKey: 'silver',
    title: 'وسام فضي',
    shortLabel: 'فضي (٢٥٪ - ٥٠٪)',
    percentageThreshold: 25,
    colorClasses: {
      bg: 'bg-info/10',
      text: 'text-info',
      border: 'border-info/30',
      badgeBg: 'bg-info/15 text-info border border-info/35 font-black',
      glow: 'shadow-none',
      iconColor: 'text-info',
    },
    quranQuote: 'وَسَارِعُوا إِلَىٰ مَغْفِرَةٍ مِّن رَّبِّكُمْ',
  },
  4: {
    tierLevel: 4,
    tierKey: 'gold',
    title: 'وسام ذهبي',
    shortLabel: 'ذهبي (٥٠٪ - ٧٥٪)',
    percentageThreshold: 50,
    colorClasses: {
      bg: 'bg-gold/15',
      text: 'text-gold-text',
      border: 'border-gold/50',
      badgeBg: 'bg-gold/25 text-gold-text border border-gold/50 font-black',
      glow: 'shadow-none',
      iconColor: 'text-gold-text',
    },
    quranQuote: 'فَاسْتَبِقُوا الْخَيْرَاتِ',
  },
  5: {
    tierLevel: 5,
    tierKey: 'crystal',
    title: 'تاج بلوري ناصع',
    shortLabel: 'بلوري (٧٥٪ - ١٠٠٪)',
    percentageThreshold: 75,
    colorClasses: {
      bg: 'bg-accent/15',
      text: 'text-accent-text',
      border: 'border-accent/50',
      badgeBg: 'bg-accent text-text-on-accent font-black border border-accent',
      glow: 'shadow-none',
      iconColor: 'text-accent-text',
    },
    quranQuote: 'أُولَٰئِكَ هُمُ السَّابِقُونَ ۝ أُولَٰئِكَ الْمُقَرَّبُونَ',
  },
  6: {
    tierLevel: 6,
    tierKey: 'luminous',
    title: 'وسام مضيء متألق',
    shortLabel: 'مضيء (أكثر من ١٠٠٪)',
    percentageThreshold: 100.1,
    colorClasses: {
      bg: 'bg-accent/20',
      text: 'text-accent-text',
      border: 'border-gold/60',
      badgeBg: 'bg-gold text-surface-page font-black border border-gold',
      glow: 'shadow-none',
      iconColor: 'text-gold-text',
    },
    quranQuote: 'لِّلَّذِينَ أَحْسَنُوا الْحُسْنَىٰ وَزِيَادَةٌ',
  },
};

export function getBadgeTierForRate(rate: number, _completionCount: number = 0): BadgeTierInfo {
  if (rate > 100) return BADGE_TIERS_MAP[6];
  if (rate >= 75) return BADGE_TIERS_MAP[5];
  if (rate >= 50) return BADGE_TIERS_MAP[4];
  if (rate >= 25) return BADGE_TIERS_MAP[3];
  if (rate >= 10) return BADGE_TIERS_MAP[2];
  if (rate > 0) return BADGE_TIERS_MAP[1];
  return BADGE_TIERS_MAP[0];
}
