/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { AppSettings, SettingsSubTabId } from '../../types';
import { SmartNotificationsSettings } from '../../domain/smartNotifications/smartNotificationTypes';

export const MAX_PINNED_SETTINGS = 3;
export const PINNED_SETTINGS_STORAGE_KEY = 'hemmaty_pinned_settings_v1';
export const PRESET_SNAPSHOT_STORAGE_KEY = 'hemmaty_settings_preset_snapshot_v1';

export type SettingsPresetId = 'travel' | 'quiet' | 'ramadan';

export interface SettingDirectoryEntry {
  /** Stable unique ID formatted as `${section}:${cardKey}` */
  id: string;
  /** Concise Arabic title matching the expandable card */
  title: string;
  /** Extra Arabic/English search terms for instant matching */
  keywords: string[];
  /** Short hint shown in search results and favorites */
  summary: string;
  /** Target settings subTab to navigate to */
  subTab: SettingsSubTabId;
  /** Human-readable section name shown as context */
  sectionLabel: string;
  /** Key used inside the tab's expanded state map */
  cardKey: string;
  /** Whether the card has a direct on/off toggle */
  hasToggle: boolean;
}

export const SETTINGS_DIRECTORY: readonly SettingDirectoryEntry[] = [
  // Prayer & Madhab
  {
    id: 'prayer:userName',
    title: 'الاسم الشخصي',
    keywords: ['اسم', 'اسمي', 'تحية', 'شخصي', 'name'],
    summary: 'مخاطبتك باسمك في التحيات والتذكيرات',
    subTab: 'prayer',
    sectionLabel: 'المواقيت والتقويم',
    cardKey: 'userName',
    hasToggle: false,
  },
  {
    id: 'prayer:calcMethod',
    title: 'طريقة الحساب الرياضي للمواقيت',
    keywords: ['حساب', 'هيئة', 'ام القرى', 'رابطة', 'فجر', 'عشاء', 'مواقيت', 'method', 'isna'],
    summary: 'تحديد الجهة الفلكية لحساب الفجر والعشاء',
    subTab: 'prayer',
    sectionLabel: 'المواقيت والتقويم',
    cardKey: 'calcMethod',
    hasToggle: false,
  },
  {
    id: 'prayer:madhab',
    title: 'مذهب صلاة العصر',
    keywords: ['مذهب', 'عصر', 'حنفي', 'شافعي', 'مالكي', 'حنبلي', 'جمهور', 'madhab'],
    summary: 'الجمهور أو المذهب الحنفي لدخول العصر',
    subTab: 'prayer',
    sectionLabel: 'المواقيت والتقويم',
    cardKey: 'madhab',
    hasToggle: false,
  },
  {
    id: 'prayer:gender',
    title: 'الوضع الفقهي (رخصة العذر الشرعي)',
    keywords: ['وضع فقهي', 'رخصة', 'عذر', 'مراة', 'امرأة', 'رجل', 'ذكر', 'انثى', 'حيض'],
    summary: 'تفعيل رخصة العذر الشرعي أو الوضع العادي',
    subTab: 'prayer',
    sectionLabel: 'المواقيت والتقويم',
    cardKey: 'gender',
    hasToggle: true,
  },
  {
    id: 'prayer:offsets',
    title: 'التعديل اليدوي للمواقيت (بالدقائق)',
    keywords: ['تعديل يدوي', 'دقائق', 'تقديم', 'تأخير', 'فارق', 'مسجد', 'offset'],
    summary: 'زيادة أو إنقاص دقائق لكل صلاة يدوياً',
    subTab: 'prayer',
    sectionLabel: 'المواقيت والتقويم',
    cardKey: 'offsets',
    hasToggle: false,
  },

  // Calendar
  {
    id: 'calendar:hijriOffset',
    title: 'تعديل التاريخ الهجري (رؤية الهلال)',
    keywords: ['هجري', 'هلال', 'تقويم', 'رمضان', 'تاريخ', 'عيد', 'hijri'],
    summary: 'تقديم أو تأخير اليوم الهجري حسب الرؤية',
    subTab: 'calendar',
    sectionLabel: 'المواقيت والتقويم',
    cardKey: 'hijriOffset',
    hasToggle: false,
  },
  {
    id: 'calendar:hijriNotice',
    title: 'تنبيهات ثبوت الهلال والمناسبات الهجرية',
    keywords: ['هلال', 'مناسبات', 'شهر هجري', 'تنبيه هجري', 'رمضان', 'عيد'],
    summary: 'إظهار شريط لطيف عند اقتراب بداية الشهور',
    subTab: 'calendar',
    sectionLabel: 'المواقيت والتقويم',
    cardKey: 'hijriNotice',
    hasToggle: true,
  },

  // Location & GPS
  {
    id: 'location:current',
    title: 'الموقع والمدينة الحالية',
    keywords: ['مدينة', 'موقع', 'قبلة', 'خط عرض', 'خط طول', 'country', 'city'],
    summary: 'عرض المدينة والإحداثيات وزاوية القبلة',
    subTab: 'location',
    sectionLabel: 'الموقع والـ GPS',
    cardKey: 'current',
    hasToggle: false,
  },
  {
    id: 'location:gps',
    title: 'التحديد التلقائي للموقع (GPS)',
    keywords: ['gps', 'جي بي اس', 'تلقائي', 'تحديد', 'موقع', 'سفر'],
    summary: 'تحديث الإحداثيات تلقائياً من حساس الجهاز',
    subTab: 'location',
    sectionLabel: 'الموقع والـ GPS',
    cardKey: 'gps',
    hasToggle: false,
  },
  {
    id: 'location:shortcuts',
    title: 'اختصارات المدن والمحافظات الكبرى',
    keywords: ['القاهرة', 'الاسكندرية', 'مكة', 'المدينة', 'الرياض', 'دبي', 'مدن', 'سفر'],
    summary: 'اختيار سريع للمدن العربية الكبرى بنقرة',
    subTab: 'location',
    sectionLabel: 'الموقع والـ GPS',
    cardKey: 'shortcuts',
    hasToggle: false,
  },
  {
    id: 'location:search',
    title: 'قائمة جميع المدن العربية والعالمية',
    keywords: ['بحث مدينة', 'قائمة مدن', 'دولة', 'محافظة'],
    summary: 'ابحث واختر أي مدينة عربية أو عالمية',
    subTab: 'location',
    sectionLabel: 'الموقع والـ GPS',
    cardKey: 'search',
    hasToggle: false,
  },
  {
    id: 'location:manual',
    title: 'إدخال إحداثيات جغرافية مخصصة',
    keywords: ['احداثيات', 'مخصص', 'lat', 'lng', 'صحراء', 'سفر'],
    summary: 'إدخال خط العرض والطول يدوياً',
    subTab: 'location',
    sectionLabel: 'الموقع والـ GPS',
    cardKey: 'manual',
    hasToggle: false,
  },
  {
    id: 'location:guide',
    title: 'دليل تفعيل إذن الموقع وحل المشاكل',
    keywords: ['مشكلة', 'اذن الموقع', 'دليل', 'اندرويد', 'ايفون', 'متصفح'],
    summary: 'خطوات السماح بالـ GPS على جهازك',
    subTab: 'location',
    sectionLabel: 'الموقع والـ GPS',
    cardKey: 'guide',
    hasToggle: false,
  },

  // Adhan & Sound
  {
    id: 'adhan:autoPlay',
    title: 'الأذان التلقائي ومستوى الصوت',
    keywords: ['اذان', 'صوت', 'تلقائي', 'كتم', 'صامت', 'volume', 'athan'],
    summary: 'تشغيل الأذان تلقائياً وضبط شدة الصوت',
    subTab: 'adhan',
    sectionLabel: 'الأذان والمؤذنون',
    cardKey: 'autoPlay',
    hasToggle: true,
  },
  {
    id: 'adhan:prayerToggles',
    title: 'تفعيل الأذان لكل صلاة على حدة',
    keywords: ['فجر', 'ظهر', 'عصر', 'مغرب', 'عشاء', 'شروق', 'كتم صلاة', 'اذان'],
    summary: 'اختيار الصلوات التي يصدر لها أذان',
    subTab: 'adhan',
    sectionLabel: 'الأذان والمؤذنون',
    cardKey: 'prayerToggles',
    hasToggle: false,
  },
  {
    id: 'adhan:fajrMuezzin',
    title: 'مؤذن أذان الفجر (التثويب)',
    keywords: ['مؤذن', 'فجر', 'تثويب', 'صوت الفجر', 'muezzin'],
    summary: 'اختيار ومعاينة صوت مؤذن صلاة الفجر',
    subTab: 'adhan',
    sectionLabel: 'الأذان والمؤذنون',
    cardKey: 'fajrMuezzin',
    hasToggle: false,
  },
  {
    id: 'adhan:generalMuezzin',
    title: 'مؤذن بقية الصلوات',
    keywords: ['مؤذن', 'مكة', 'القاهرة', 'الحصري', 'صوت الاذان', 'muezzin'],
    summary: 'اختيار مؤذن الظهر والعصر والمغرب والعشاء',
    subTab: 'adhan',
    sectionLabel: 'الأذان والمؤذنون',
    cardKey: 'generalMuezzin',
    hasToggle: false,
  },
  {
    id: 'adhan:background',
    title: 'تنبيهات الخلفية وشاشة القفل',
    keywords: ['خلفية', 'بطارية', 'شاشة القفل', 'اشعار', 'اندرويد'],
    summary: 'أذونات الظهور واستقرار الأذان في الخلفية',
    subTab: 'adhan',
    sectionLabel: 'الأذان والمؤذنون',
    cardKey: 'background',
    hasToggle: false,
  },
  {
    id: 'adhan:offlineStorage',
    title: 'التخزين المحلي للأذان (أوفلاين)',
    keywords: ['اوفلاين', 'بدون انترنت', 'تحميل', 'تخزين', 'offline'],
    summary: 'حفظ أصوات الأذان محلياً للعمل بلا نت',
    subTab: 'adhan',
    sectionLabel: 'الأذان والمؤذنون',
    cardKey: 'offlineStorage',
    hasToggle: false,
  },
  {
    id: 'adhan:customAudio',
    title: 'إضافة صوت مؤذن أو ذكر خاص',
    keywords: ['رفع صوت', 'mp3', 'm4a', 'رابط', 'مؤذن خاص', 'custom audio'],
    summary: 'إضافة ملف صوتي خاص للأذان والمنبهات',
    subTab: 'adhan',
    sectionLabel: 'الأذان والمؤذنون',
    cardKey: 'customAudio',
    hasToggle: false,
  },

  // Smart Notifications
  {
    id: 'smart:separateChannels',
    title: 'فصل القنوات (الأذان فوري والباقي هادئ)',
    keywords: ['قنوات', 'فصل', 'اذعاج', 'ازعاج', 'اشعارات', 'هادئ'],
    summary: 'إبقاء الأذان فورياً وتنظيم التذكيرات الاختيارية',
    subTab: 'smartNotifications',
    sectionLabel: 'الإشعارات الذكية',
    cardKey: 'separateChannels',
    hasToggle: true,
  },
  {
    id: 'smart:dailyDigest',
    title: 'ملخص يومي واحد بدل التنبيهات المتفرقة',
    keywords: ['ملخص', 'يومي', 'تجميع', 'تنبيهات', 'ازعاج', 'digest'],
    summary: 'رسالة واحدة يومياً تجمع الأذكار والأوراد',
    subTab: 'smartNotifications',
    sectionLabel: 'الإشعارات الذكية',
    cardKey: 'dailyDigest',
    hasToggle: true,
  },
  {
    id: 'smart:autoSuppress',
    title: 'إسكات تلقائي ذكي للمنجَز',
    keywords: ['اسكات', 'منجز', 'ذكي', 'عدم تكرار', 'suppress'],
    summary: 'إلغاء التذكير بما أنجزته اليوم بالفعل',
    subTab: 'smartNotifications',
    sectionLabel: 'الإشعارات الذكية',
    cardKey: 'autoSuppress',
    hasToggle: true,
  },
  {
    id: 'smart:quietHours',
    title: 'ساعات الهدوء والحد اليومي الاختياري',
    keywords: ['هدوء', 'ساعات الهدوء', 'نوم', 'صامت', 'حد يومي', 'quiet'],
    summary: 'إيقاف التنبيهات الاختيارية وقت النوم',
    subTab: 'smartNotifications',
    sectionLabel: 'الإشعارات الذكية',
    cardKey: 'quietHours',
    hasToggle: true,
  },
  {
    id: 'smart:ongoingPrayerBar',
    title: 'شريط الصلاة الحي الدائم',
    keywords: ['شريط', 'ثابت', 'ستارة', 'عد تنازلي', 'ثواني', 'ongoing'],
    summary: 'إشعار مستمر يعرض الصلاة القادمة وعدّها',
    subTab: 'smartNotifications',
    sectionLabel: 'الإشعارات الذكية',
    cardKey: 'ongoingPrayerBar',
    hasToggle: true,
  },
  {
    id: 'smart:readingPortion',
    title: 'ورد القراءة اليومي المصغر',
    keywords: ['قران', 'قرآن', 'ورد', 'قراءة', 'صفحات', 'ختمة', 'رمضان'],
    summary: 'تذكير يومي بصفحات القرآن والسورة الحالية',
    subTab: 'smartNotifications',
    sectionLabel: 'الإشعارات الذكية',
    cardKey: 'readingPortion',
    hasToggle: true,
  },
  {
    id: 'smart:listeningPortion',
    title: 'ورد الاستماع القرآني اليومي',
    keywords: ['استماع', 'تلاوة', 'قارئ', 'ايات', 'آيات', 'قران', 'قرآن'],
    summary: 'مقطع صوتي يومي قصير للتدبر والاستماع',
    subTab: 'smartNotifications',
    sectionLabel: 'الإشعارات الذكية',
    cardKey: 'listeningPortion',
    hasToggle: true,
  },
  {
    id: 'smart:contextualAdhkar',
    title: 'أذكار الصباح والمساء المقتبسة',
    keywords: ['اذكار', 'أذكار', 'صباح', 'مساء', 'دعاء', 'اقتباس'],
    summary: 'تضمين نص الذكر مباشرة في الإشعار',
    subTab: 'smartNotifications',
    sectionLabel: 'الإشعارات الذكية',
    cardKey: 'contextualAdhkar',
    hasToggle: true,
  },

  // Theme & Appearance
  {
    id: 'theme:theme',
    title: 'مظهر وسمة واجهة التطبيق',
    keywords: ['مظهر', 'سمة', 'ليلي', 'نهاري', 'داكن', 'مضيء', 'theme', 'dark', 'light'],
    summary: 'الوضع المضيء أو الليلي أو التلقائي',
    subTab: 'theme',
    sectionLabel: 'المظهر والشاشة',
    cardKey: 'theme',
    hasToggle: false,
  },
  {
    id: 'theme:clockStyle',
    title: 'شكل وعرض الساعة',
    keywords: ['ساعة', 'عقارب', 'رقمية', 'clock', 'analog', 'digital'],
    summary: 'ساعة رقمية حديثة أو عقارب تقليدية',
    subTab: 'theme',
    sectionLabel: 'المظهر والشاشة',
    cardKey: 'clockStyle',
    hasToggle: true,
  },
  {
    id: 'theme:appStyle',
    title: 'شكل وأسلوب التطبيق',
    keywords: ['اسلوب', 'نمط', 'زجاجي', 'ايماني', 'تصميم', 'style'],
    summary: 'النمط الإيماني المشرق أو الزجاجي الداكن',
    subTab: 'theme',
    sectionLabel: 'المظهر والشاشة',
    cardKey: 'appStyle',
    hasToggle: true,
  },
  {
    id: 'theme:backdrop',
    title: 'خلفية كارت الصلاة الرئيسي',
    keywords: ['خلفية', 'مسجد', 'صورة', 'شفافية', 'خط ذهبي', 'backdrop'],
    summary: 'صورة المسجد ودرجة الشفافية في الرئيسية',
    subTab: 'theme',
    sectionLabel: 'المظهر والشاشة',
    cardKey: 'backdrop',
    hasToggle: false,
  },

  // Dashboard Sections
  {
    id: 'dashboard:heroCard',
    title: 'بطاقة الصلاة الرئيسية (Hero)',
    keywords: ['بطاقة رئيسية', 'صلاة قادمة', 'hero', 'رئيسية'],
    summary: 'بطاقة الصلاة القادمة والعداد التنازلي (أساسية)',
    subTab: 'dashboard',
    sectionLabel: 'أقسام الرئيسية',
    cardKey: 'heroCard',
    hasToggle: false,
  },
  {
    id: 'dashboard:progressCard',
    title: 'شريط/دائرة التقدم الشامل',
    keywords: ['تقدم', 'انجاز', 'دائرة', 'شريط', 'رئيسية'],
    summary: 'مؤشرات إنجاز الصلوات والأذكار والقرآن (أساسية)',
    subTab: 'dashboard',
    sectionLabel: 'أقسام الرئيسية',
    cardKey: 'progressCard',
    hasToggle: false,
  },
  {
    id: 'dashboard:quranSummary',
    title: 'ملخص قراءة القرآن (شريط سريع)',
    keywords: ['ملخص قران', 'ختمة', 'رئيسية', 'بطاقة'],
    summary: 'إظهار أو إخفاء شريط صفحات الختمة',
    subTab: 'dashboard',
    sectionLabel: 'أقسام الرئيسية',
    cardKey: 'quranSummary',
    hasToggle: true,
  },
  {
    id: 'dashboard:khushuSummary',
    title: 'ملخص السنن والقيام (شريط سريع)',
    keywords: ['سنن', 'قيام', 'ضحى', 'ملخص', 'رئيسية'],
    summary: 'إظهار أو إخفاء شريط السنن والقيام',
    subTab: 'dashboard',
    sectionLabel: 'أقسام الرئيسية',
    cardKey: 'khushuSummary',
    hasToggle: true,
  },
  {
    id: 'dashboard:companionInsights',
    title: 'بطاقة الرؤى والتحليلات الروحية',
    keywords: ['رؤى', 'تحليلات', 'نصائح', 'رئيسية'],
    summary: 'إظهار أو إخفاء بطاقة التوجيهات اليومية',
    subTab: 'dashboard',
    sectionLabel: 'أقسام الرئيسية',
    cardKey: 'companionInsights',
    hasToggle: true,
  },
  {
    id: 'dashboard:sacredHours',
    title: 'تنبيه الأوقات المباركة',
    keywords: ['مباركة', 'ضحى', 'ثلث اخير', 'ساعة اجابة', 'رئيسية'],
    summary: 'تنبيه عند حلول وقت مبارك كالضحى والثلث الأخير',
    subTab: 'dashboard',
    sectionLabel: 'أقسام الرئيسية',
    cardKey: 'sacredHours',
    hasToggle: true,
  },
  {
    id: 'dashboard:featureDiscovery',
    title: 'دليل اكتشاف الميزات',
    keywords: ['دليل', 'ميزات', 'تعليمي', 'رئيسية'],
    summary: 'بطاقة اختيارية للتعرف على مزايا التطبيق',
    subTab: 'dashboard',
    sectionLabel: 'أقسام الرئيسية',
    cardKey: 'featureDiscovery',
    hasToggle: true,
  },
  {
    id: 'dashboard:pinnedFavorite',
    title: 'المفضلة المثبتة',
    keywords: ['مفضلة', 'مثبتة', 'ودجة', 'رئيسية'],
    summary: 'إظهار ودجت الأدعية والأذكار المفضلة',
    subTab: 'dashboard',
    sectionLabel: 'أقسام الرئيسية',
    cardKey: 'pinnedFavorite',
    hasToggle: true,
  },

  // Qada, Duas & Backup
  {
    id: 'qada:fastingQada',
    title: 'قضاء صيام رمضان',
    keywords: ['قضاء', 'صيام', 'رمضان', 'فدية', 'متبقية'],
    summary: 'ملخص أيام الصيام المتبقية والمقضية',
    subTab: 'qada',
    sectionLabel: 'القضاء والأدعية',
    cardKey: 'fastingQada',
    hasToggle: false,
  },
  {
    id: 'qada:prayerQada',
    title: 'قضاء الصلوات والفرائض الفائتة',
    keywords: ['فوائت', 'قضاء', 'صلوات فائتة'],
    summary: 'عرض آخر الصلوات الفائتة المسجلة',
    subTab: 'qada',
    sectionLabel: 'القضاء والأدعية',
    cardKey: 'prayerQada',
    hasToggle: false,
  },
  {
    id: 'duas:addDua',
    title: 'إضافة دعاء مخصص جديد',
    keywords: ['دعاء', 'اضافة دعاء', 'ادعية', 'مخصص'],
    summary: 'كتابة دعاء شخصي وعرضه في الرئيسية',
    subTab: 'duas',
    sectionLabel: 'القضاء والأدعية',
    cardKey: 'addDua',
    hasToggle: false,
  },
  {
    id: 'duas:savedDuas',
    title: 'قائمة أدعيتك المحفوظة',
    keywords: ['ادعية محفوظة', 'قائمة الدعاء', 'حذف دعاء'],
    summary: 'إدارة وعرض أدعيتك المحفوظة في الرئيسية',
    subTab: 'duas',
    sectionLabel: 'القضاء والأدعية',
    cardKey: 'savedDuas',
    hasToggle: false,
  },
  {
    id: 'backup:export',
    title: 'إنشاء نسخة احتياطية وتصديرها',
    keywords: ['نسخ', 'تصدير', 'حفظ', 'backup', 'export', 'json'],
    summary: 'تنزيل ملف JSON لجميع سجلاتك',
    subTab: 'backup',
    sectionLabel: 'النسخ الاحتياطي',
    cardKey: 'export',
    hasToggle: false,
  },
  {
    id: 'backup:import',
    title: 'استيراد واسترجاع السجلات السابقة',
    keywords: ['استيراد', 'استرجاع', 'استعادة', 'import', 'restore', 'json'],
    summary: 'استرجاع بياناتك من ملف نسخة احتياطية',
    subTab: 'backup',
    sectionLabel: 'النسخ الاحتياطي',
    cardKey: 'import',
    hasToggle: false,
  },
  {
    id: 'backup:version',
    title: 'معلومات الإصدار المثبت',
    keywords: ['اصدار', 'تحديث', 'بناء', 'version'],
    summary: 'عرض رقم الإصدار الحالي وسجل التحديثات',
    subTab: 'backup',
    sectionLabel: 'النسخ الاحتياطي',
    cardKey: 'version',
    hasToggle: false,
  },
];

/**
 * Normalizes Arabic text for forgiving search matching (removes diacritics,
 * unifies hamzas, taa marbuta, and alif maqsura).
 */
export function normalizeArabicSearch(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[\u064B-\u065F\u0670]/g, '')
    .replace(/[أإآ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/ؤ/g, 'و')
    .replace(/ئ/g, 'ي')
    .replace(/\s+/g, ' ');
}

/**
 * Returns matching directory entries for a search query, ranked with title
 * prefix/substring matches first.
 */
export function searchSettingsDirectory(
  query: string,
  entries: readonly SettingDirectoryEntry[] = SETTINGS_DIRECTORY
): SettingDirectoryEntry[] {
  const normalized = normalizeArabicSearch(query);
  if (!normalized) return [];

  const tokens = normalized.split(' ').filter(Boolean);

  return entries
    .map((entry) => {
      const titleNorm = normalizeArabicSearch(entry.title);
      const summaryNorm = normalizeArabicSearch(entry.summary);
      const sectionNorm = normalizeArabicSearch(entry.sectionLabel);
      const keywordsNorm = entry.keywords.map(normalizeArabicSearch).join(' ');
      const haystack = `${titleNorm} ${summaryNorm} ${sectionNorm} ${keywordsNorm}`;

      const matchesAll = tokens.every((t) => haystack.includes(t));
      if (!matchesAll) return null;

      let score = 1;
      if (titleNorm.startsWith(normalized)) score += 6;
      else if (titleNorm.includes(normalized)) score += 4;
      if (keywordsNorm.includes(normalized)) score += 2;
      return { entry, score };
    })
    .filter((item): item is { entry: SettingDirectoryEntry; score: number } => item !== null)
    .sort((a, b) => b.score - a.score)
    .map((item) => item.entry);
}

/**
 * Toggles a setting ID in the pinned favorites list with a maximum limit.
 */
export function togglePinnedSetting(
  currentIds: readonly string[],
  id: string,
  maxCount: number = MAX_PINNED_SETTINGS
): { next: string[]; status: 'pinned' | 'unpinned' | 'limit_reached' } {
  if (currentIds.includes(id)) {
    return {
      next: currentIds.filter((item) => item !== id),
      status: 'unpinned',
    };
  }
  if (currentIds.length >= maxCount) {
    return {
      next: [...currentIds],
      status: 'limit_reached',
    };
  }
  return {
    next: [...currentIds, id],
    status: 'pinned',
  };
}

/**
 * Filters a pinned ID array to valid directory entries in their saved order.
 */
export function resolvePinnedEntries(
  pinnedIds: readonly string[],
  entries: readonly SettingDirectoryEntry[] = SETTINGS_DIRECTORY
): SettingDirectoryEntry[] {
  const byId = new Map(entries.map((entry) => [entry.id, entry]));
  return pinnedIds
    .map((id) => byId.get(id))
    .filter((entry): entry is SettingDirectoryEntry => entry !== undefined);
}

export interface PresetConfigSnapshot {
  presetId: SettingsPresetId;
  savedAt: string;
  autoPlayAthan: boolean;
  audioVolume: number;
  adhanEnabled: AppSettings['adhanEnabled'];
  notifyHijriMonthStart: boolean;
  smartNotifications: SmartNotificationsSettings;
}

export interface SettingsPresetMeta {
  id: SettingsPresetId;
  title: string;
  shortDesc: string;
  appliedSummary: string;
}

export const SETTINGS_PRESETS: readonly SettingsPresetMeta[] = [
  {
    id: 'quiet',
    title: 'الوضع الهادئ',
    shortDesc: 'إشعارات صامتة بلا إزعاج',
    appliedSummary: 'تم كتم الأذان التلقائي وتفعيل ساعات الهدوء والملخص اليومي مع حد تنبيه واحد يومياً.',
  },
  {
    id: 'travel',
    title: 'وضع السفر',
    shortDesc: 'تركيز على الصلاة والموقع',
    appliedSummary: 'تم إبقاء شريط الصلاة والأذان بمستوى متوسط وإيقاف التنبيهات غير الضرورية أثناء السفر.',
  },
  {
    id: 'ramadan',
    title: 'وضع رمضان',
    shortDesc: 'تركيز أعلى على القرآن والأذكار',
    appliedSummary: 'تم رفع ورد القراءة إلى ١٠ صفحات وتفعيل الأذان الكامل وأذكار الصباح والمساء وتنبيهات الهلال.',
  },
];

export interface PresetRuntimeState {
  autoPlayAthan: boolean;
  audioVolume: number;
  adhanEnabled: AppSettings['adhanEnabled'];
  notifyHijriMonthStart: boolean;
  smartNotifications: SmartNotificationsSettings;
}

/**
 * Pure transformer that computes the new settings values for a one-tap preset
 * without mutating the input snapshot.
 */
export function buildPresetState(
  presetId: SettingsPresetId,
  current: PresetRuntimeState
): PresetRuntimeState {
  const baseSmart = current.smartNotifications;
  if (presetId === 'quiet') {
    return {
      autoPlayAthan: false,
      audioVolume: Math.min(current.audioVolume, 0.3),
      adhanEnabled: { ...current.adhanEnabled },
      notifyHijriMonthStart: current.notifyHijriMonthStart,
      smartNotifications: {
        ...baseSmart,
        ongoingPrayerBar: { ...baseSmart.ongoingPrayerBar, enabled: true, showSeconds: false },
        readingPortion: { ...baseSmart.readingPortion, enabled: false },
        listeningPortion: { ...baseSmart.listeningPortion, enabled: false },
        contextualAdhkar: { ...baseSmart.contextualAdhkar, enabled: false },
        deliveryControl: {
          ...baseSmart.deliveryControl,
          separateChannels: true,
          dailyDigestEnabled: true,
          autoSuppressCompleted: true,
          quietHoursEnabled: true,
          maxDailyOptional: 1,
        },
      },
    };
  }

  if (presetId === 'travel') {
    return {
      autoPlayAthan: true,
      audioVolume: 0.5,
      adhanEnabled: {
        Fajr: true,
        Sunrise: false,
        Dhuhr: true,
        Asr: true,
        Maghrib: true,
        Isha: true,
      },
      notifyHijriMonthStart: current.notifyHijriMonthStart,
      smartNotifications: {
        ...baseSmart,
        ongoingPrayerBar: { ...baseSmart.ongoingPrayerBar, enabled: true, showLocation: true, showSeconds: false },
        readingPortion: { ...baseSmart.readingPortion, enabled: false },
        listeningPortion: { ...baseSmart.listeningPortion, enabled: false },
        contextualAdhkar: { ...baseSmart.contextualAdhkar, enabled: true },
        deliveryControl: {
          ...baseSmart.deliveryControl,
          separateChannels: true,
          dailyDigestEnabled: true,
          autoSuppressCompleted: true,
          quietHoursEnabled: true,
          maxDailyOptional: 2,
        },
      },
    };
  }

  // ramadan
  return {
    autoPlayAthan: true,
    audioVolume: 0.85,
    adhanEnabled: {
      Fajr: true,
      Sunrise: true,
      Dhuhr: true,
      Asr: true,
      Maghrib: true,
      Isha: true,
    },
    notifyHijriMonthStart: true,
    smartNotifications: {
      ...baseSmart,
      ongoingPrayerBar: { ...baseSmart.ongoingPrayerBar, enabled: true, showHijriDate: true, showSeconds: true },
      readingPortion: { ...baseSmart.readingPortion, enabled: true, dailyPagesGoal: 10 },
      listeningPortion: { ...baseSmart.listeningPortion, enabled: true },
      contextualAdhkar: { ...baseSmart.contextualAdhkar, enabled: true, includeQuotes: true },
      deliveryControl: {
        ...baseSmart.deliveryControl,
        separateChannels: true,
        dailyDigestEnabled: true,
        autoSuppressCompleted: true,
        quietHoursEnabled: false,
        maxDailyOptional: 5,
      },
    },
  };
}

/**
 * Helper to determine if a card should be visible when "enabled only" filter is active.
 */
export function shouldShowCardWithFilter(
  enabledOnly: boolean,
  hasToggle: boolean,
  checked?: boolean
): boolean {
  if (!enabledOnly) return true;
  return hasToggle && checked === true;
}
