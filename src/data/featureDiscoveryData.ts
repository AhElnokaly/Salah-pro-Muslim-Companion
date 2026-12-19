/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import {
  Sliders,
  Moon,
  BookOpen,
  Sparkles,
  Compass,
  Calendar,
  Smartphone,
  Bell,
  MapPin,
} from 'lucide-react';

export interface FeatureItem {
  id: string;
  subTab?: string;
  category: 'salah' | 'quran' | 'fasting' | 'services';
  categoryLabel: string;
  title: string;
  subtitle: string;
  badge: string;
  badgeColor: string;
  icon: React.ElementType;
  gradient: string;
  bullets: string[];
}

export const ALL_FEATURES: FeatureItem[] = [
  {
    id: 'salah',
    category: 'salah',
    categoryLabel: 'الصلاة والأذان',
    title: 'سجل الصلاة والسنن الرواتب',
    subtitle: 'تتبع صلاة الجماعة، السنن القبلية والبعدية، وقضاء الفوائت',
    badge: 'سجل إيماني',
    badgeColor: 'bg-accent/15 text-accent-text',
    icon: Sliders,
    gradient: 'from-emerald-600 to-teal-700',
    bullets: ['تسجيل صلاة الجماعة والسنن', 'حاسبة أوتوماتيكية لقضاء الصلوات الفائتة'],
  },
  {
    id: 'khushu',
    category: 'fasting',
    categoryLabel: 'القيام والصيام',
    title: 'قيام الليل والثلث الأخير',
    subtitle: 'الحساب الفلكي الدقيق لساعات إجابة الدعاء بدقة ثانية',
    badge: 'دقة فلكية',
    badgeColor: 'bg-info/15 text-info',
    icon: Moon,
    gradient: 'from-blue-600 to-cyan-700',
    bullets: ['تحديد بداية ثلث الليل الأخير بدقة', 'عداد استغفار السحر وأدعية القيام'],
  },
  {
    id: 'quran',
    category: 'quran',
    categoryLabel: 'القرآن والأذكار',
    title: 'مساعد المصحف والختمات',
    subtitle: 'متابعة الورد القرآني، حفظ الصفحة، وسورة الكهف للجمعة',
    badge: 'تلاوة وختمات',
    badgeColor: 'bg-gold/15 text-gold-text',
    icon: BookOpen,
    gradient: 'from-amber-600 to-yellow-600',
    bullets: ['تتبع أجزاء الختمة وتحديد الصفحة', 'تنبيه ورابط مباشر لسورة الكهف يوم الجمعة'],
  },
  {
    id: 'adhkar',
    category: 'quran',
    categoryLabel: 'القرآن والأذكار',
    title: 'حصن المسلم والمسبحة الذكية',
    subtitle: 'أذكار الصباح والمساء ومسبحة لمسية تفاعلية باهتزاز',
    badge: 'اهتزاز وتفاعل',
    badgeColor: 'bg-accent/15 text-accent-text',
    icon: Sparkles,
    gradient: 'from-teal-600 to-emerald-600',
    bullets: ['عداد تسبيح تفاعلي بالصوت واللمس', 'أذكار الصباح والمساء والنوم المؤكدة'],
  },
  {
    id: 'qibla',
    category: 'services',
    categoryLabel: 'الخدمات الذكية',
    title: 'اتجاه القبلة الفلكية ٣٦٠°',
    subtitle: 'بوصلة حية ثلاثية الأبعاد تحدد الكعبة الشريفة بدون إنترنت',
    badge: 'بوصلة GPS',
    badgeColor: 'bg-accent/15 text-accent-text',
    icon: Compass,
    gradient: 'from-emerald-600 to-teal-600',
    bullets: ['تحديد زاوية الكعبة بدقة 100%', 'تعمل بدون اتصال بالإنترنت بالسفر'],
  },
  {
    id: 'fasting',
    category: 'fasting',
    categoryLabel: 'القيام والصيام',
    title: 'تتبع الصيام والأيام البيض',
    subtitle: 'صيام الإثنين والخميس، الأيام البيض، وسجل القضاء',
    badge: 'تطوع ورمضان',
    badgeColor: 'bg-danger/15 text-danger',
    icon: Calendar,
    gradient: 'from-rose-600 to-amber-600',
    bullets: ['مواعيد الأيام البيض (13-14-15)', 'ساعات الصيام المتبقية حتى الإفطار'],
  },
  {
    id: 'widgets',
    category: 'services',
    categoryLabel: 'الخدمات الذكية',
    title: 'مصمم الودجت وخلفيات المساجد',
    subtitle: 'تصميم ودجت الشاشة للهاتف وتنزيل خلفيات مساجد الحرمين',
    badge: 'تخصيص الهاتف',
    badgeColor: 'bg-info/15 text-info',
    icon: Smartphone,
    gradient: 'from-cyan-600 to-blue-600',
    bullets: ['أشكال ودجت متنوعة للساعة والأذكار', 'خلفيات عالية الجودة للتنزيل'],
  },
  {
    id: 'alarms',
    category: 'services',
    categoryLabel: 'الخدمات الذكية',
    title: 'منبهات العبادات وأصوات المؤذنين',
    subtitle: 'اختيار صوت أذان الحرم المكي أو المدني والتنبيهات المخصصة',
    badge: 'أصوات الحرمين',
    badgeColor: 'bg-gold/15 text-gold-text',
    icon: Bell,
    gradient: 'from-orange-600 to-amber-600',
    bullets: ['تخصيص صوت أذان منفصل لكل صلاة', 'تنبيهات صلاة الضحى والورد اليومي'],
  },
  {
    id: 'calendar',
    category: 'services',
    categoryLabel: 'الخدمات الذكية',
    title: 'التقويم الهجري والمناسبات',
    subtitle: 'النتيجة الهجرية والميلادية والمناسبات الإسلامية القادمة',
    badge: 'التقويم الإسلامي',
    badgeColor: 'bg-gold/15 text-gold-text',
    icon: Calendar,
    gradient: 'from-amber-600 to-yellow-600',
    bullets: ['النتيجة المزدوجة هجري وميلادي', 'ضبط وتعديل الرؤية الهجرية'],
  },
  {
    id: 'settings',
    subTab: 'location',
    category: 'services',
    categoryLabel: 'الضبط والتخصيص',
    title: 'تحديد الموقع بالـ GPS والمدن',
    subtitle: 'ضبط إحداثيات موقعك بدقة بالـ GPS واختيار المذهب الفلكي',
    badge: 'إعدادات الموقع',
    badgeColor: 'bg-surface-raised text-text-secondary',
    icon: MapPin,
    gradient: 'from-zinc-700 to-zinc-800',
    bullets: ['تحديث موقعك بالـ GPS بنقرة زر', 'جميع مدن ومحافظات العالم العربي'],
  },
];
