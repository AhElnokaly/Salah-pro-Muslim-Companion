/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import morningSunriseImg from '../../../assets/images/adhkar_morning_sunrise_1797245422364.jpg';
import eveningTwilightImg from '../../../assets/images/adhkar_evening_twilight_1797245423039.jpg';
import prayerMihrabImg from '../../../assets/images/adhkar_prayer_mihrab_1797245424294.jpg';
import favoritesLanternImg from '../../../assets/images/adhkar_favorites_lantern_1797245425041.jpg';
import sleepNightImg from '../../../assets/images/adhkar_sleep_night_1797245424650.jpg';
import duaFloralImg from '../../../assets/images/adhkar_dua_floral_1797245425889.jpg';

export type AdhkarGroupId = 'all' | 'daily' | 'worship' | 'duas';

export type AdhkarIconKey =
  | 'star'
  | 'sunrise'
  | 'sunset'
  | 'prayer'
  | 'moon'
  | 'sun'
  | 'sparkles'
  | 'droplets'
  | 'home'
  | 'footprints'
  | 'mosque'
  | 'bell'
  | 'cloud'
  | 'plane'
  | 'utensils'
  | 'heart_pulse'
  | 'heart'
  | 'shield'
  | 'compass'
  | 'kaaba'
  | 'book'
  | 'shirt'
  | 'flame';

export interface AdhkarCardVisual {
  image: string;
  imageAlt: string;
  iconKey: AdhkarIconKey;
  group: Exclude<AdhkarGroupId, 'all'>;
  accentLabel: string;
  cardBorderClass: string;
  headerTintClass: string;
  iconBoxClass: string;
  badgeClass: string;
  progressBarClass: string;
  fallbackBgClass: string;
}

export const CORE_ESSENTIAL_IDS = ['morning', 'evening', 'after_prayer', 'sleep', 'ayat_kursi'] as const;

export const FAVORITES_VISUAL: AdhkarCardVisual = {
  image: favoritesLanternImg,
  imageAlt: 'فانوس إسلامي دافئ وكتاب أذكار مفضل',
  iconKey: 'star',
  group: 'daily',
  accentLabel: 'المفضلة المميزة',
  cardBorderClass: 'border-amber-500/45',
  headerTintClass: 'bg-gradient-to-l from-amber-500/[0.10] via-surface-card to-yellow-500/[0.04]',
  iconBoxClass: 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/35',
  badgeClass: 'bg-amber-500/15 text-amber-800 dark:text-amber-200 border-amber-500/30',
  progressBarClass: 'bg-amber-500',
  fallbackBgClass: 'bg-gradient-to-br from-amber-600 to-amber-800',
};

const EMERALD_THEME = {
  cardBorderClass: 'border-emerald-500/35 hover:border-emerald-500/60',
  headerTintClass: 'bg-gradient-to-l from-emerald-500/[0.09] via-surface-card to-teal-500/[0.03]',
  iconBoxClass: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30',
  badgeClass: 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 border-emerald-500/25',
  progressBarClass: 'bg-emerald-500',
  fallbackBgClass: 'bg-gradient-to-br from-emerald-600 to-teal-800',
};

const GOLD_THEME = {
  cardBorderClass: 'border-amber-500/35 hover:border-amber-500/60',
  headerTintClass: 'bg-gradient-to-l from-amber-500/[0.09] via-surface-card to-orange-500/[0.03]',
  iconBoxClass: 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30',
  badgeClass: 'bg-amber-500/12 text-amber-800 dark:text-amber-300 border-amber-500/25',
  progressBarClass: 'bg-amber-500',
  fallbackBgClass: 'bg-gradient-to-br from-amber-500 to-orange-700',
};

const SKY_THEME = {
  cardBorderClass: 'border-sky-500/35 hover:border-sky-500/60',
  headerTintClass: 'bg-gradient-to-l from-sky-500/[0.09] via-surface-card to-cyan-500/[0.03]',
  iconBoxClass: 'bg-sky-500/15 text-sky-700 dark:text-sky-300 border-sky-500/30',
  badgeClass: 'bg-sky-500/12 text-sky-800 dark:text-sky-300 border-sky-500/25',
  progressBarClass: 'bg-sky-500',
  fallbackBgClass: 'bg-gradient-to-br from-sky-600 to-cyan-800',
};

const NIGHT_INDIGO_THEME = {
  cardBorderClass: 'border-indigo-500/35 hover:border-indigo-500/60',
  headerTintClass: 'bg-gradient-to-l from-indigo-500/[0.09] via-surface-card to-slate-500/[0.04]',
  iconBoxClass: 'bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border-indigo-500/30',
  badgeClass: 'bg-indigo-500/12 text-indigo-700 dark:text-indigo-300 border-indigo-500/25',
  progressBarClass: 'bg-indigo-500',
  fallbackBgClass: 'bg-gradient-to-br from-indigo-700 to-slate-900',
};

const ROSE_THEME = {
  cardBorderClass: 'border-rose-500/35 hover:border-rose-500/60',
  headerTintClass: 'bg-gradient-to-l from-rose-500/[0.09] via-surface-card to-amber-500/[0.03]',
  iconBoxClass: 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/30',
  badgeClass: 'bg-rose-500/12 text-rose-700 dark:text-rose-300 border-rose-500/25',
  progressBarClass: 'bg-rose-500',
  fallbackBgClass: 'bg-gradient-to-br from-rose-600 to-rose-900',
};

const TEAL_THEME = {
  cardBorderClass: 'border-teal-500/35 hover:border-teal-500/60',
  headerTintClass: 'bg-gradient-to-l from-teal-500/[0.09] via-surface-card to-emerald-500/[0.03]',
  iconBoxClass: 'bg-teal-500/15 text-teal-700 dark:text-teal-300 border-teal-500/30',
  badgeClass: 'bg-teal-500/12 text-teal-700 dark:text-teal-300 border-teal-500/25',
  progressBarClass: 'bg-teal-500',
  fallbackBgClass: 'bg-gradient-to-br from-teal-600 to-emerald-800',
};

const VIOLET_THEME = {
  cardBorderClass: 'border-violet-500/35 hover:border-violet-500/60',
  headerTintClass: 'bg-gradient-to-l from-violet-500/[0.09] via-surface-card to-indigo-500/[0.03]',
  iconBoxClass: 'bg-violet-500/15 text-violet-700 dark:text-violet-300 border-violet-500/30',
  badgeClass: 'bg-violet-500/12 text-violet-700 dark:text-violet-300 border-violet-500/25',
  progressBarClass: 'bg-violet-500',
  fallbackBgClass: 'bg-gradient-to-br from-violet-700 to-indigo-900',
};

const VISUAL_MAP: Record<string, AdhkarCardVisual> = {
  morning: {
    image: morningSunriseImg,
    imageAlt: 'شروق الشمس فوق فناء مسجد أندلسي هادئ',
    iconKey: 'sunrise',
    group: 'daily',
    accentLabel: 'من الفجر للضحى',
    ...GOLD_THEME,
  },
  evening: {
    image: eveningTwilightImg,
    imageAlt: 'سماء الغسق والهلال فوق مئذنة المسجد',
    iconKey: 'sunset',
    group: 'daily',
    accentLabel: 'من العصر للمساء',
    ...NIGHT_INDIGO_THEME,
  },
  after_prayer: {
    image: prayerMihrabImg,
    imageAlt: 'محراب مسجد هادئ بلمسات زمردية وذهبية',
    iconKey: 'prayer',
    group: 'worship',
    accentLabel: 'عقب الفرائض الخمس',
    ...EMERALD_THEME,
  },
  sleep: {
    image: sleepNightImg,
    imageAlt: 'سماء ليلية مرصعة بالنجوم فوق قبة المسجد',
    iconKey: 'moon',
    group: 'daily',
    accentLabel: 'سكينة قبل المنام',
    ...VIOLET_THEME,
  },
  ayat_kursi: {
    image: favoritesLanternImg,
    imageAlt: 'آية الكرسي المباركة بإضاءة ذهبية هادئة',
    iconKey: 'sparkles',
    group: 'worship',
    accentLabel: 'سيدة آي القرآن',
    ...GOLD_THEME,
  },
  wake: {
    image: morningSunriseImg,
    imageAlt: 'نور الفجر وإشراقة يوم جديد',
    iconKey: 'sun',
    group: 'daily',
    accentLabel: 'بداية اليوم',
    ...GOLD_THEME,
  },
  insomnia: {
    image: sleepNightImg,
    imageAlt: 'هدوء الليل والسكينة عند الأرق',
    iconKey: 'moon',
    group: 'duas',
    accentLabel: 'الطمأنينة الليلية',
    ...NIGHT_INDIGO_THEME,
  },
  dress: {
    image: '/images/gold_theme.jpg',
    imageAlt: 'نقش ذهبي أنيق يرمز للشكر والنعمة',
    iconKey: 'shirt',
    group: 'daily',
    accentLabel: 'شكر النعمة',
    ...GOLD_THEME,
  },
  toilet: {
    image: duaFloralImg,
    imageAlt: 'نافورة فناء إسلامي للطهارة والنظافة',
    iconKey: 'shield',
    group: 'daily',
    accentLabel: 'الآداب اليومية',
    ...TEAL_THEME,
  },
  wudu: {
    image: duaFloralImg,
    imageAlt: 'مياه طاهرة في فناء مسجد مضيء',
    iconKey: 'droplets',
    group: 'worship',
    accentLabel: 'الطهارة والوضوء',
    ...SKY_THEME,
  },
  home: {
    image: '/images/mosque_light.jpg',
    imageAlt: 'بركة المنزل عند الدخول والخروج',
    iconKey: 'home',
    group: 'daily',
    accentLabel: 'تحصين البيت',
    ...EMERALD_THEME,
  },
  walk: {
    image: '/images/mosque_light.jpg',
    imageAlt: 'المشي إلى المسجد في طمأنينة ونور',
    iconKey: 'footprints',
    group: 'worship',
    accentLabel: 'الخطى إلى المسجد',
    ...TEAL_THEME,
  },
  mosque: {
    image: prayerMihrabImg,
    imageAlt: 'دخول رحاب المسجد العامر بالذكر',
    iconKey: 'mosque',
    group: 'worship',
    accentLabel: 'آداب المسجد',
    ...EMERALD_THEME,
  },
  adhan: {
    image: '/images/mosque_banner.jpg',
    imageAlt: 'مئذنة يصدح منها النداء للصلاة',
    iconKey: 'bell',
    group: 'worship',
    accentLabel: 'إجابة المؤذن',
    ...SKY_THEME,
  },
  istiftah: {
    image: '/images/madinah_mosque.jpg',
    imageAlt: 'الوقوف بين يدي الله في الصلاة',
    iconKey: 'prayer',
    group: 'worship',
    accentLabel: 'بداية الصلاة',
    ...TEAL_THEME,
  },
  ruku: {
    image: prayerMihrabImg,
    imageAlt: 'الخشوع في الركوع والسجود والتشهد',
    iconKey: 'prayer',
    group: 'worship',
    accentLabel: 'أذكار الصلاة',
    ...EMERALD_THEME,
  },
  rain: {
    image: '/images/mosque_dark.jpg',
    imageAlt: 'المطر والغيث والسكينة تحت السماء',
    iconKey: 'cloud',
    group: 'duas',
    accentLabel: 'المطر والظواهر',
    ...SKY_THEME,
  },
  travel: {
    image: '/images/classic_theme.jpg',
    imageAlt: 'رحلة السفر وحفظ الله في الطريق',
    iconKey: 'plane',
    group: 'duas',
    accentLabel: 'أمان السفر',
    ...SKY_THEME,
  },
  food: {
    image: favoritesLanternImg,
    imageAlt: 'البركة والحمد على الطعام والشراب',
    iconKey: 'utensils',
    group: 'daily',
    accentLabel: 'آداب المائدة',
    ...GOLD_THEME,
  },
  sick: {
    image: duaFloralImg,
    imageAlt: 'الرقية الشرعية وأدعية الشفاء والعافية',
    iconKey: 'heart_pulse',
    group: 'duas',
    accentLabel: 'الشفاء والرقية',
    ...ROSE_THEME,
  },
  worry: {
    image: eveningTwilightImg,
    imageAlt: 'تفريج الكرب والهم واللجوء إلى الله',
    iconKey: 'heart',
    group: 'duas',
    accentLabel: 'تفريج الكرب',
    ...VIOLET_THEME,
  },
  anger: {
    image: '/images/aqsa_mosque.jpg',
    imageAlt: 'الاستعاذة والسكينة عند الغضب',
    iconKey: 'flame',
    group: 'duas',
    accentLabel: 'ضبط النفس',
    ...ROSE_THEME,
  },
  istikhara: {
    image: '/images/madinah_mosque.jpg',
    imageAlt: 'دعاء الاستخارة وتفويض الأمر لله',
    iconKey: 'compass',
    group: 'duas',
    accentLabel: 'طلب الخيرة',
    ...NIGHT_INDIGO_THEME,
  },
  hajj: {
    image: '/images/makkah_kaaba.jpg',
    imageAlt: 'الكعبة المشرفة والمناسك المباركة',
    iconKey: 'kaaba',
    group: 'worship',
    accentLabel: 'الحج والعمرة',
    ...GOLD_THEME,
  },
  funeral: {
    image: sleepNightImg,
    imageAlt: 'الدعاء للميت وزيارة القبور بخشوع',
    iconKey: 'book',
    group: 'duas',
    accentLabel: 'الدعاء للميت',
    ...NIGHT_INDIGO_THEME,
  },
  salawat: {
    image: '/images/madinah_mosque.jpg',
    imageAlt: 'المسجد النبوي الشريف والصلاة على النبي',
    iconKey: 'sparkles',
    group: 'worship',
    accentLabel: 'الصلاة على النبي ﷺ',
    ...EMERALD_THEME,
  },
  misc: {
    image: '/images/friday_mosque.jpg',
    imageAlt: 'أذكار جامعة وكفارة المجلس',
    iconKey: 'book',
    group: 'daily',
    accentLabel: 'أذكار جامعة',
    ...TEAL_THEME,
  },
};

export function getAdhkarCardVisual(categoryId: string): AdhkarCardVisual {
  return (
    VISUAL_MAP[categoryId] || {
      image: prayerMihrabImg,
      imageAlt: 'أذكار وأدعية مأثورة',
      iconKey: 'book',
      group: 'daily',
      accentLabel: 'أذكار مأثورة',
      ...EMERALD_THEME,
    }
  );
}
