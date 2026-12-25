/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import type { AlarmSoundType } from '../../types';

export interface SoundOption {
  type: AlarmSoundType;
  label: string;
  desc: string;
  category: 'dhikr' | 'reminder' | 'athan';
}

export const NON_ATHAN_SOUND_OPTIONS: SoundOption[] = [
  { type: 'tasbeeh', label: 'سبحان الله وبحمده', desc: 'تسبيح نقي بصوت هادئ (حصن المسلم)', category: 'dhikr' },
  { type: 'tasbeeh_adad', label: 'سبحان الله وبحمده عدد خلقه', desc: 'التسبيح المضاعف المبارك', category: 'dhikr' },
  { type: 'baqiyat', label: 'الباقيات الصالحات', desc: 'سبحان الله والحمد لله ولا إله إلا الله والله أكبر', category: 'dhikr' },
  { type: 'hawqala', label: 'الحوقلة (كنز الجنة)', desc: 'لا حول ولا قوة إلا بالله', category: 'dhikr' },
  { type: 'tahlil', label: 'التهليل والتوحيد', desc: 'لا إله إلا الله وحده لا شريك له', category: 'dhikr' },
  { type: 'sayyid_istighfar', label: 'سيد الاستغفار', desc: 'اللهم أنت ربي لا إله إلا أنت...', category: 'dhikr' },
  { type: 'istighfar', label: 'استغفار الأسحار', desc: 'أستغفر الله وأتوب إليه', category: 'dhikr' },
  { type: 'hasbiyallah', label: 'حسبي الله لا إله إلا هو', desc: 'عليه توكلت وهو رب العرش العظيم', category: 'dhikr' },
  { type: 'dhun_nun', label: 'دعاء ذي النون', desc: 'لا إله إلا أنت سبحانك إني كنت من الظالمين', category: 'dhikr' },
  { type: 'radeetu', label: 'رضيت بالله رباً', desc: 'وبالإسلام ديناً وبمحمد ﷺ نبياً', category: 'dhikr' },
  { type: 'salawat', label: 'الصلاة على النبي ﷺ', desc: 'صلوات طيبة مباركة', category: 'dhikr' },
  { type: 'ayat_kursi', label: 'آية الكرسي المباركة', desc: 'تلاوة عطرة خاشعة لسيدة آي القرآن الكريم', category: 'dhikr' },
  { type: 'duaa', label: 'دعاء قرآني خاشع', desc: 'دعاء وتضرع مبارك', category: 'dhikr' },
  { type: 'takbeer', label: 'تكبيرات العيد والحرمين', desc: 'تكبيرات العيد والحرم المكي', category: 'reminder' },
  { type: 'reminder', label: 'نغمة التذكير الافتراضية', desc: 'نغمة المنبه الأساسية', category: 'reminder' },
  { type: 'speech', label: 'نطق عنوان التنبيه', desc: 'نطق بصوت إيماني هادئ', category: 'reminder' },
  { type: 'beep', label: 'رنين تنبيه لطيف', desc: 'نغمة هادئة وسريعة', category: 'reminder' },
  { type: 'silent', label: 'إشعار مرئي فقط', desc: 'بدون صوت مسموع', category: 'reminder' },
];

export const SOUND_OPTIONS: SoundOption[] = [
  ...NON_ATHAN_SOUND_OPTIONS,
  { type: 'alsalatu_khayr', label: 'الصلاة خير من النوم', desc: 'نداء الفجر الخاشع', category: 'athan' },
  { type: 'hayya', label: 'حي على الصلاة', desc: 'نداء الأذان المبارك', category: 'athan' },
  { type: 'adhan', label: 'الأذان كاملاً', desc: 'أذان نقي كامل', category: 'athan' },
];

export const PRESET_NAMES = [
  'تنبيه قبل الصلاة',
  'أذكار بعد الصلاة والسنن',
  'صلاة الضحى (صلاة الأوابين)',
  'قيام الليل والتهجد',
  'سحر الاستغفار والثلث الأخير',
  'ساعة الاستجابة يوم الجمعة',
  'سورة الكهف يوم الجمعة',
  'التبكير لصلاة الجمعة',
  'أذكار الصباح بعد الفجر',
  'أذكار المساء قبل الغروب',
  'الورد القرآني اليومي',
  'أذكار النوم وسورة الملك',
  'صيام الإثنين والخميس',
  'جلسة الشروق وركعتي الإشراق'
];

export const MINUTE_PRESETS = [5, 10, 15, 20, 30, 45, 60];
