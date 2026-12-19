/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface FeatureDefinition {
  id: string;
  name: string;
  category: 'الصلاة' | 'القرآن والأذكار' | 'القيام والصيام' | 'الخدمات الذكية';
  description: string;
  completionCriteria: string;
  iconName: string;
  color: {
    bg: string;
    text: string;
    border: string;
    badge: string;
  };
}

export const FEATURES_LIST: FeatureDefinition[] = [
  {
    id: 'home',
    name: 'الرئيسية ومواقيت الصلاة',
    category: 'الصلاة',
    description: 'متابعة المواقيت والعد التنازلي والاستماع للأذان',
    completionCriteria: 'تسجيل الصلوات الـ ٥ اليومية في وقتها ١٠٠٪',
    iconName: 'Clock',
    color: {
      bg: 'bg-accent/10',
      text: 'text-accent-text',
      border: 'border-accent/25',
      badge: 'text-accent-text',
    },
  },
  {
    id: 'salah',
    name: 'سجل الصلاة والسنن والفوائت',
    category: 'الصلاة',
    description: 'تتبع صلاة الجماعة، السنن الرواتب، وقضاء الفوائت',
    completionCriteria: 'تسجيل الـ ٥ فرائض + ١٢ ركعة سنة راتبة يومياً',
    iconName: 'Sliders',
    color: {
      bg: 'bg-info/10',
      text: 'text-info',
      border: 'border-info/25',
      badge: 'text-info',
    },
  },
  {
    id: 'quran',
    name: 'المصحف الشريف والختمات',
    category: 'القرآن والأذكار',
    description: 'متابعة أجزاء القرآن، قراءة الورد اليومي، وسورة الكهف',
    completionCriteria: 'إتمام الورد القرآني اليومي المخصص بالكامل',
    iconName: 'BookOpen',
    color: {
      bg: 'bg-gold/10',
      text: 'text-gold-text',
      border: 'border-gold/25',
      badge: 'text-gold-text',
    },
  },
  {
    id: 'adhkar',
    name: 'حصن المسلم والمسبحة',
    category: 'القرآن والأذكار',
    description: 'أذكار الصباح والمساء، أذكار النوم، والمسبحة اللمسية',
    completionCriteria: 'إتمام أذكار الصباح أو المساء بجميع تكراراتها ١٠٠٪',
    iconName: 'Sparkles',
    color: {
      bg: 'bg-accent/10',
      text: 'text-accent-text',
      border: 'border-accent/25',
      badge: 'text-accent-text',
    },
  },
  {
    id: 'khushu',
    name: 'قيام الليل والثلث الأخير',
    category: 'القيام والصيام',
    description: 'الحساب الفلكي لساعة السحر وتتبع صلاة القيام والوتر',
    completionCriteria: 'تسجيل أداء صلاة القيام والوتر واستغفار السحر',
    iconName: 'Moon',
    color: {
      bg: 'bg-info/10',
      text: 'text-info',
      border: 'border-info/25',
      badge: 'text-info',
    },
  },
  {
    id: 'fasting',
    name: 'تتبع الصيام والأيام البيض',
    category: 'القيام والصيام',
    description: 'صيام الإثنين والخميس، الأيام البيض، وسجل القضاء',
    completionCriteria: 'إتمام صيام يوم كامل (تطوع أو فرض/قضاء)',
    iconName: 'Calendar',
    color: {
      bg: 'bg-gold/10',
      text: 'text-gold-text',
      border: 'border-gold/25',
      badge: 'text-gold-text',
    },
  },
  {
    id: 'qibla',
    name: 'بوصلة القبلة الفلكية ٣٦٠°',
    category: 'الخدمات الذكية',
    description: 'تحديد اتجاه الكعبة المشرفة بدقة فلكية',
    completionCriteria: 'التحقق والمحاذاة المباشرة مع اتجاه الكعبة المشرفة',
    iconName: 'Compass',
    color: {
      bg: 'bg-accent/10',
      text: 'text-accent-text',
      border: 'border-accent/25',
      badge: 'text-accent-text',
    },
  },
  {
    id: 'calendar',
    name: 'التقويم الهجري والمناسبات',
    category: 'الخدمات الذكية',
    description: 'عرض النتيجة الهجرية والميلادية والمناسبات القادمة',
    completionCriteria: 'استعراض مناسبات الشهر الهجري ومتابعة الأحداث',
    iconName: 'CalendarDays',
    color: {
      bg: 'bg-gold/10',
      text: 'text-gold-text',
      border: 'border-gold/25',
      badge: 'text-gold-text',
    },
  },
  {
    id: 'widgets',
    name: 'مصمم الودجت والخلفيات',
    category: 'الخدمات الذكية',
    description: 'تخصيص ودجت الشاشة الرئيسية وتنزيل خلفيات المساجد',
    completionCriteria: 'حفظ وتصدير تصميم ودجت للهاتف أو تنزيل خلفية',
    iconName: 'Smartphone',
    color: {
      bg: 'bg-info/10',
      text: 'text-info',
      border: 'border-info/25',
      badge: 'text-info',
    },
  },
  {
    id: 'alarms',
    name: 'منبهات العبادات والمؤذنين',
    category: 'الخدمات الذكية',
    description: 'تنبيهات الأذان، أذكار الصباح والمساء، وصلاة الضحى',
    completionCriteria: 'تفعيل وتخصيص كافة تنبيهات العبادات اليومية',
    iconName: 'Bell',
    color: {
      bg: 'bg-gold/10',
      text: 'text-gold-text',
      border: 'border-gold/25',
      badge: 'text-gold-text',
    },
  },
  {
    id: 'friday',
    name: 'وضع الجمعة وسورة الكهف',
    category: 'القرآن والأذكار',
    description: 'قراءة سورة الكهف والصلاة على النبي ﷺ يوم الجمعة',
    completionCriteria: 'إتمام قراءة سورة الكهف + ١٠٠ صلاة على النبي ﷺ',
    iconName: 'Heart',
    color: {
      bg: 'bg-accent/10',
      text: 'text-accent-text',
      border: 'border-accent/25',
      badge: 'text-accent-text',
    },
  },
];
