import { safeGetItem, safeSetItem } from '../utils/storage';

export type ChangelogCategory = 'feature' | 'improvement' | 'fix';

export interface ChangelogItem {
  category: ChangelogCategory;
  text: string;
}

export interface ReleaseNote {
  version: string;
  buildNumber: number;
  date: string;
  title: string;
  isCurrent?: boolean;
  highlights: ChangelogItem[];
}

export const RELEASE_HISTORY: ReleaseNote[] = [
  {
    version: '2.3.1',
    buildNumber: 231,
    date: '30 ديسمبر 2026',
    title: 'إصلاح بناء أندرويد واستقرار استعادة وضع الخشوع',
    isCurrent: true,
    highlights: [
      { category: 'fix', text: 'إصلاح خطأ ترجمة Kotlin في استقبال استعادة وضع الخشوع (KhushuRestoreReceiver) لإتمام بناء APK بنجاح' },
      { category: 'improvement', text: 'تحسين موثوقية استعادة وضع الرنين وعدم الإزعاج بعد انتهاء وضع الخشوع وإعادة المحاولات المحدودة' },
      { category: 'improvement', text: 'تحديث حزمة اختبارات تداخل وضع الخشوع ودعم تشغيل كل اختبار منفرداً مع تقارير أوضح' }
    ]
  },
  {
    version: '2.3.0',
    buildNumber: 230,
    date: '27 ديسمبر 2026',
    title: 'معاينات مطابقة للويدجيت، طور القمر في العريض، مزامنة الختمة الحقيقية، وتطوير ويدجيت الذكر ورمضان',
    isCurrent: false,
    highlights: [
      { category: 'feature', text: 'إضافة معاينات دقيقة ومطابقة للواقع لجميع ويدجيتات الشاشة الرئيسية في منتقي أندرويد وOne UI (وداعاً للمربعات البيضاء أو النصوص المتداخلة)' },
      { category: 'feature', text: 'إظهار طور القمر الحي داخل الويدجيت العريض (نموذج ب) بجانب التاريخ الهجري' },
      { category: 'fix', text: 'إصلاح مزامنة ويدجيت القرآن والختمة ليقرأ مباشرة من الختمة النشطة الحقيقية المحفوظة في قاعدة بيانات التطبيق' },
      { category: 'improvement', text: 'إعادة توازن خط وتوزيع عداد ويدجيت رمضان والمناسبات لملء الجزء العلوي بتناسق وإراحة الجزء السفلي' },
      { category: 'improvement', text: 'تحسين تصميم ويدجيت الأذكار والتسبيح وإبراز الشريط السريع (شريط العبادة اليومي) بهوية مختلفة عن شريط الصلاة المتدرج' },
      { category: 'feature', text: 'استرجاع الاهتزاز الخفيف عند كل نقرة مع نبضة مميزة عند اكتمال الذكر، وإضافة اختصارات التطبيق وويدجيت التسبيح المصغّر وهدف اليوم وقفل اللمس' }
    ]
  },
  {
    version: '2.2.0',
    buildNumber: 220,
    date: '27 ديسمبر 2026',
    title: 'تخصيص ملمس السبحة، أنماط شاشة الأذان، فتح الويدجيت بالنقر المزدوج، والوضع التفاعلي للأذكار',
    isCurrent: false,
    highlights: [
      { category: 'feature', text: 'إضافة ملمس حسي متدرج على زر التسبيح نفسه (ناعم، خشبي، حجري، هندسي) مع تزامن الألوان والملمس في جميع شاشات الأذكار' },
      { category: 'improvement', text: 'قصر الاهتزاز على نبضة مميزة عند اكتمال الذكر أو الدورة فقط لراحة أكبر أثناء التسبيح' },
      { category: 'feature', text: 'تفعيل أنماط عرض شاشة الأذان الثلاثة (بطاقة عائمة، شريط علوي، شاشة كاملة) مع عداد الإقامة الحي' },
      { category: 'feature', text: 'إضافة العدّ بدون يدين عبر أزرار الصوت، اللمس الواسع، التشغيل المتتابع للأذكار، وحفظ موضع القراءة تلقائياً' },
      { category: 'feature', text: 'غرسة الذكر التفاعلية، تذكير أذكار المساء اللطيف، وبطاقة مشاركة حصاد الذكر الأسبوعي' },
      { category: 'fix', text: 'حماية الويدجيت من الفتح بالخطأ عبر النقر المزدوج، وتحسين توازن خط وتوزيع عداد ويدجيت رمضان والمناسبات' }
    ]
  },
  {
    version: '2.1.1',
    buildNumber: 211,
    date: '21 ديسمبر 2026',
    title: 'معاينة الصوت الكاملة، تطوير محاكي الويدجيت، والتذكير الذكي بالأذكار',
    isCurrent: false,
    highlights: [
      { category: 'fix', text: 'تشغيل مقاطع تجربة أصوات المنبهات والأذكار كاملة دون قطع مع شريط تقدّم وعداد وقت' },
      { category: 'feature', text: 'تطوير محاكي الويدجيت: رفع خلفية هاتفك، وضع إطار الهاتف، تكبير خط القراءة، وفحص التباين وحالات العرض' },
      { category: 'feature', text: 'تحسين التذكير الدوري بالأذكار بالتوزيع الانسيابي الذكي (Flow Mode) ووضع الاهتزاز الهادئ' },
      { category: 'improvement', text: 'تحسين السبحة الإلكترونية بصوت نقرة هادئ اختياري، اهتزاز مميز عند إتمام الدورة، ومساحة لمس واسعة' },
      { category: 'improvement', text: 'تحديث جولة استكشاف المزايا بانتقالات سلسة وشريط تقدّم وفهرس سريع لكل الأقسام' }
    ]
  },
  {
    version: '1.2.1',
    buildNumber: 121,
    date: '29 سبتمبر 2026',
    title: 'تخصيص أصوات الأذان وتضمين الأصوات المحلية وسقف ركعات السنن',
    isCurrent: false,
    highlights: [
      { category: 'fix', text: 'إصلاح اختيار أصوات الأذان وحفظها لكل صلاة بشكل مستقل مع التبديل الفوري دون تراجع' },
      { category: 'feature', text: 'تضمين باقة أصوات الأذان والتكبيرات والتنبيهات المدمجة محلياً لتشغيل فوري 100% دون الحاجة لإنترنت' },
      { category: 'improvement', text: 'فصل أصوات أذان الفجر عن بقية الصلوات في قوائم الاختيار لمنع تداخل أذان الفجر مع سائر الأوقات' },
      { category: 'fix', text: 'إلزام الحد الأقصى لركعات السنن القبلية والبعدية وتعطيل أزرار الزيادة عند اكتمال الركعات' }
    ]
  },
  {
    version: '1.2.0',
    buildNumber: 120,
    date: '28 سبتمبر 2026',
    title: 'تحديث إدارة أولوية المنبهات، وضوابط السنن، وإذن الإشعارات الأصلي',
    isCurrent: false,
    highlights: [
      { category: 'feature', text: 'ترتيب أولوية المنبهات المخصصة الذكي مع منع التداخل الصوتي والتعامل التلقائي مع الصوت الصامت للإنذارات الثانوية' },
      { category: 'fix', text: 'فصل واستبعاد شروق الشمس من قائمة صلوات الأذان الرئيسية وتخصيص تنبيهه' },
      { category: 'fix', text: 'دعم فحص وطلب إذن الإشعارات الأصلي في تطبيقات أندرويد مع تحديث فوري للحالة' },
      { category: 'improvement', text: 'تطبيق سقف الحد الأقصى لركعات السنن القبلية والبعدية عند التسجيل السريع' },
      { category: 'improvement', text: 'تحديث الأيقونات وتوافق مقاساتها وصيغتها الرسمية مع متطلبات النظام' }
    ]
  },
  {
    version: '1.1.1',
    buildNumber: 111,
    date: '26 سبتمبر 2026',
    title: 'تحديث استقرار البناء الشامل وتكامل مؤشرات الإتقان الإيماني والويدجت',
    isCurrent: false,
    highlights: [
      { category: 'improvement', text: 'معالجة شاملة لكافة أخطاء الربط البرمجي ودقة حساب مؤشر الإتقان الإيماني التراكمي (يومي/أسبوعي/شهري)' },
      { category: 'fix', text: 'تكامل صلاحيات المنبهات الدقيقة وإعدادات الإشعارات لنظام أندرويد وتزامن بيانات الويدجت' },
      { category: 'feature', text: 'اكتمال بيانات منازل القمر الـ 28 وأطوار القمر الثمانية مع التوجيه العبادي وصيام النوافل' }
    ]
  },
  {
    version: '1.1.0',
    buildNumber: 110,
    date: '22 سبتمبر 2026',
    title: 'تكامل المنبهات المخصصة على مستوى النظام والعداد الحي الدقيق للصلاة',
    isCurrent: false,
    highlights: [
      { category: 'feature', text: 'ربط المنبهات المخصصة (الثابتة والمرتبطة بالصلوات) بنظام AlarmManager الأصلي لأندرويد مع خيارات الصوت والاهتزاز والخشوع التلقائي' },
      { category: 'fix', text: 'معالجة تجمد عداد الوقت المتبقي في إشعار الصلاة الحي عند إغلاق التطبيق عبر العداد الأصلي المباشر (Native Chronometer)' },
      { category: 'improvement', text: 'تزامن فوري للمنبهات المخصصة والتنبيهات الروحية بمجرد التعديل أو الحذف دون الحاجة لإعادة تشغيل التطبيق' }
    ]
  },
  {
    version: '1.0.9',
    buildNumber: 109,
    date: '20 سبتمبر 2026',
    title: 'تحديث الخشوع التلقائي مع الإقامة وتخصيص الويدجت الشامل',
    highlights: [
      { category: 'feature', text: 'تفعيل وضع الخشوع التلقائي مع موعد الإقامة لإسكات الهاتف أثناء الصلاة واستعادة وضع الرنين تلقائياً عبر المنبه الدقيق' },
      { category: 'feature', text: 'تخصيص كامل لويدجت الشاشة الرئيسية (6 سمات لونية فاخرة، التحكم في ظهور العناصر، ومزامنة فورية بنقرة واحدة)' },
      { category: 'improvement', text: 'تطوير دقة فحص التحديثات ومنع التنبيهات المكررة مع دعم التثبيت المباشر للـ APK' }
    ]
  },
  {
    version: '1.0.8',
    buildNumber: 108,
    date: '18 سبتمبر 2026',
    title: 'تحديث التثبيت التلقائي المباشر من داخل التطبيق',
    highlights: [
      { category: 'feature', text: 'تحديث وتثبيت الإصدارات الجديدة بضغطة زر مباشرة من داخل التطبيق دون فتح المتصفح مع مؤشر تقدم حقيقي' },
      { category: 'improvement', text: 'استدعاء مثبت الحزم الرسمي لأندرويد (Package Installer) تلقائياً فور اكتمال التنزيل' },
      { category: 'fix', text: 'إضافة الصلاحيات ومسارات التخزين المؤقتة المعتمدة للتثبيت السلس فوق الإصدار الحالي' }
    ]
  },
  {
    version: '1.0.7',
    buildNumber: 107,
    date: '18 سبتمبر 2026',
    title: 'تحديث توافق الويدجت وتزامن المظهر الزمني الذكي',
    highlights: [
      { category: 'feature', text: 'تحديث وتثبيت الإصدارات الجديدة مباشرة من داخل التطبيق دون فتح المتصفح أو الخروج للشاشات الخارجية' },
      { category: 'feature', text: 'خلفية ديناميكية ذكية للويدجت تتغير تلقائياً حسب وقت اليوم (سكينة الفجر، المسجد النهاري، الشفق المسائي، المسجد الليلي، والجمعة المباركة)' },
      { category: 'fix', text: 'إصلاح توافق الويدجت التام مع واجهات سامسونج One UI ومنع خطأ تعذر الإضافة' },
      { category: 'fix', text: 'تثبيت مفتاح التوقيع الرقمي الدائم (Keystore) لضمان التحديث التلقائي المستقبلي دون الحاجة لحذف التطبيق' },
      { category: 'improvement', text: 'تعزيز استقرار كروت الصلاة وتسجيل العبادات اليومية ودقة حساب المواعيد' }
    ]
  },
  {
    version: '1.0.6',
    buildNumber: 106,
    date: '18 سبتمبر 2026',
    title: 'تحديث الويدجت التفاعلي ونظام الإشعارات اللحظية',
    highlights: [
      { category: 'feature', text: 'إعادة تصميم الويدجت الخارجي (Widget) بالكامل ليطابق التصميم الفاخر داخل التطبيق مع أطوار القمر والساعة الرقمية' },
      { category: 'feature', text: 'شريط تفاعلي في الويدجت للسبحة الإلكترونية وتفعيل وضع الخشوع مباشرة من الشاشة الرئيسية دون فتح التطبيق' },
      { category: 'improvement', text: 'تحديث دقيق ولحظي لعداد الإشعار المستمر في شريط أندرويد ليعمل بتناغم وسلاسة' },
      { category: 'improvement', text: 'تحسينات في الأداء والتوافق مع أحدث إصدارات نظام أندرويد 14 و 15' }
    ]
  },
  {
    version: '1.0.5',
    buildNumber: 105,
    date: '26 أغسطس 2026',
    title: 'تحديث الثيمات الروحانية ونظام ما الجديد',
    highlights: [
      { category: 'feature', text: 'إطلاق ثيمات روحانية فائقة الجودة لبطاقات المعالم الشريفة (الكعبة المشرفة، المسجد النبوي، المسجد الأقصى، الكلاسيكي الفاخر، والذهبي الملكي)' },
      { category: 'feature', text: 'نظام إشعار تلقائي "ما الجديد" يظهر فوراً مع كل تحديث جديد للتطبيق' },
      { category: 'improvement', text: 'إصلاح اقتطاع العناوين وضبط خطوط الالتفاف للبطاقات الروحانية' },
      { category: 'improvement', text: 'نظام رجوع ذكي هرمي لزر أندرويد (إغلاق القوائم والنوافذ أولاً ثم التأكيد للخروج)' },
      { category: 'fix', text: 'تحسين استقرار الأداء والألوان في الوضعين الداكن والفاتح' }
    ]
  },
  {
    version: '1.0.4',
    buildNumber: 104,
    date: '20 أغسطس 2026',
    title: 'إصدار الاستقرار وتوافق RTL الكامل',
    highlights: [
      { category: 'improvement', text: 'ضبط ومحاذاة اتجاه النصوص اليمينية بالكامل في القائمة الجانبية والشاشات' },
      { category: 'feature', text: 'إعادة تصميم وتنسيق بطاقات جولة استكشاف المزايا بصرياً' },
      { category: 'feature', text: 'إضافة شارة رقم الإصدار وتفاصيل البناء في القائمة الجانبية' },
      { category: 'fix', text: 'دعم التحديث التلقائي وبناء الـ APK المتزامن مع GitHub Actions' }
    ]
  }
];

export const CURRENT_RELEASE = RELEASE_HISTORY[0];

const STORAGE_KEY = 'hemmaty_last_seen_version';

export function compareSemverVersions(v1: string, v2: string): number {
  const clean1 = v1.trim().replace(/^v/i, '');
  const clean2 = v2.trim().replace(/^v/i, '');

  const parts1 = clean1.split(/[.-]/).map(p => {
    const num = parseInt(p, 10);
    return isNaN(num) ? 0 : num;
  });
  const parts2 = clean2.split(/[.-]/).map(p => {
    const num = parseInt(p, 10);
    return isNaN(num) ? 0 : num;
  });

  const maxLen = Math.max(parts1.length, parts2.length);
  for (let i = 0; i < maxLen; i++) {
    const num1 = parts1[i] ?? 0;
    const num2 = parts2[i] ?? 0;
    if (num1 > num2) return 1;
    if (num1 < num2) return -1;
  }
  return 0;
}

export function getUnreadVersionStatus(): { isNew: boolean; lastSeenVersion: string | null } {
  const lastSeen = safeGetItem(STORAGE_KEY);
  if (!lastSeen) {
    // First launch of fresh install: record current version so user is not prompted for the version they just installed
    safeSetItem(STORAGE_KEY, CURRENT_RELEASE.version);
    return { isNew: false, lastSeenVersion: CURRENT_RELEASE.version };
  }
  const isNew = compareSemverVersions(CURRENT_RELEASE.version, lastSeen) > 0;
  return { isNew, lastSeenVersion: lastSeen };
}

export function markCurrentVersionAsSeen(): void {
  safeSetItem(STORAGE_KEY, CURRENT_RELEASE.version);
}
