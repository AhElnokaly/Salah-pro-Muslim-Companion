import { j as jsxRuntimeExports, a9 as Trophy, Z as Zap, J as CircleCheck, bv as Crown, N as HeartHandshake, bw as Grid3x3, bx as Table, b0 as Target, u as Search, H as Heart, B as Bell, ae as Smartphone, by as CalendarDays, C as Compass, w as Calendar, e as Moon, a as Sparkles, t as BookOpen, ad as SlidersVertical, z as Clock, b2 as CirclePlus, au as Award, b as ChevronLeft, bz as ThumbsUp, L as Lightbulb, r as reactExports } from "./vendor-core-QUfwNuuy.js";
import { b0 as loadAnalyticsData, b1 as getTodayDateString, b2 as getDatesInRange, b3 as getWomenExcuseMode, t as toArabicNumbers, T as ToggleSwitch, au as trackFeatureCompletion, b4 as setWomenExcuseMode } from "./index-xYdAOnAt.js";
import "./vendor-libs-DdQOCVbi.js";
import "./vendor-capacitor-yPE3jE13.js";
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
const FEATURES_LIST = [
  {
    id: "home",
    name: "الرئيسية ومواقيت الصلاة",
    category: "الصلاة",
    description: "متابعة المواقيت والعد التنازلي والاستماع للأذان",
    completionCriteria: "تسجيل الصلوات الـ ٥ اليومية في وقتها ١٠٠٪",
    iconName: "Clock",
    color: {
      bg: "bg-accent/10",
      text: "text-accent-text",
      border: "border-accent/25",
      badge: "text-accent-text"
    }
  },
  {
    id: "salah",
    name: "سجل الصلاة والسنن والفوائت",
    category: "الصلاة",
    description: "تتبع صلاة الجماعة، السنن الرواتب، وقضاء الفوائت",
    completionCriteria: "تسجيل الـ ٥ فرائض + ١٢ ركعة سنة راتبة يومياً",
    iconName: "Sliders",
    color: {
      bg: "bg-info/10",
      text: "text-info",
      border: "border-info/25",
      badge: "text-info"
    }
  },
  {
    id: "quran",
    name: "المصحف الشريف والختمات",
    category: "القرآن والأذكار",
    description: "متابعة أجزاء القرآن، قراءة الورد اليومي، وسورة الكهف",
    completionCriteria: "إتمام الورد القرآني اليومي المخصص بالكامل",
    iconName: "BookOpen",
    color: {
      bg: "bg-gold/10",
      text: "text-gold-text",
      border: "border-gold/25",
      badge: "text-gold-text"
    }
  },
  {
    id: "adhkar",
    name: "حصن المسلم والمسبحة",
    category: "القرآن والأذكار",
    description: "أذكار الصباح والمساء، أذكار النوم، والمسبحة اللمسية",
    completionCriteria: "إتمام أذكار الصباح أو المساء بجميع تكراراتها ١٠٠٪",
    iconName: "Sparkles",
    color: {
      bg: "bg-accent/10",
      text: "text-accent-text",
      border: "border-accent/25",
      badge: "text-accent-text"
    }
  },
  {
    id: "khushu",
    name: "قيام الليل والثلث الأخير",
    category: "القيام والصيام",
    description: "الحساب الفلكي لساعة السحر وتتبع صلاة القيام والوتر",
    completionCriteria: "تسجيل أداء صلاة القيام والوتر واستغفار السحر",
    iconName: "Moon",
    color: {
      bg: "bg-info/10",
      text: "text-info",
      border: "border-info/25",
      badge: "text-info"
    }
  },
  {
    id: "fasting",
    name: "تتبع الصيام والأيام البيض",
    category: "القيام والصيام",
    description: "صيام الإثنين والخميس، الأيام البيض، وسجل القضاء",
    completionCriteria: "إتمام صيام يوم كامل (تطوع أو فرض/قضاء)",
    iconName: "Calendar",
    color: {
      bg: "bg-gold/10",
      text: "text-gold-text",
      border: "border-gold/25",
      badge: "text-gold-text"
    }
  },
  {
    id: "qibla",
    name: "بوصلة القبلة الفلكية ٣٦٠°",
    category: "الخدمات الذكية",
    description: "تحديد اتجاه الكعبة المشرفة بدقة فلكية",
    completionCriteria: "التحقق والمحاذاة المباشرة مع اتجاه الكعبة المشرفة",
    iconName: "Compass",
    color: {
      bg: "bg-accent/10",
      text: "text-accent-text",
      border: "border-accent/25",
      badge: "text-accent-text"
    }
  },
  {
    id: "calendar",
    name: "التقويم الهجري والمناسبات",
    category: "الخدمات الذكية",
    description: "عرض النتيجة الهجرية والميلادية والمناسبات القادمة",
    completionCriteria: "استعراض مناسبات الشهر الهجري ومتابعة الأحداث",
    iconName: "CalendarDays",
    color: {
      bg: "bg-gold/10",
      text: "text-gold-text",
      border: "border-gold/25",
      badge: "text-gold-text"
    }
  },
  {
    id: "widgets",
    name: "مصمم الودجت والخلفيات",
    category: "الخدمات الذكية",
    description: "تخصيص ودجت الشاشة الرئيسية وتنزيل خلفيات المساجد",
    completionCriteria: "حفظ وتصدير تصميم ودجت للهاتف أو تنزيل خلفية",
    iconName: "Smartphone",
    color: {
      bg: "bg-info/10",
      text: "text-info",
      border: "border-info/25",
      badge: "text-info"
    }
  },
  {
    id: "alarms",
    name: "منبهات العبادات والمؤذنين",
    category: "الخدمات الذكية",
    description: "تنبيهات الأذان، أذكار الصباح والمساء، وصلاة الضحى",
    completionCriteria: "تفعيل وتخصيص كافة تنبيهات العبادات اليومية",
    iconName: "Bell",
    color: {
      bg: "bg-gold/10",
      text: "text-gold-text",
      border: "border-gold/25",
      badge: "text-gold-text"
    }
  },
  {
    id: "friday",
    name: "وضع الجمعة وسورة الكهف",
    category: "القرآن والأذكار",
    description: "قراءة سورة الكهف والصلاة على النبي ﷺ يوم الجمعة",
    completionCriteria: "إتمام قراءة سورة الكهف + ١٠٠ صلاة على النبي ﷺ",
    iconName: "Heart",
    color: {
      bg: "bg-accent/10",
      text: "text-accent-text",
      border: "border-accent/25",
      badge: "text-accent-text"
    }
  }
];
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
const BADGE_TIERS_MAP = {
  0: {
    tierLevel: 0,
    tierKey: "gray",
    title: "لم يبدأ / قيد الانتظار",
    shortLabel: "٠٪ قيد البداية",
    percentageThreshold: 0,
    colorClasses: {
      bg: "bg-surface-raised",
      text: "text-text-muted",
      border: "border-line",
      badgeBg: "bg-surface-card text-text-secondary border border-line",
      glow: "shadow-none",
      iconColor: "text-text-muted"
    },
    quranQuote: "وَفِي ذَٰلِكَ فَلْيَتَنَافَسِ الْمُتَنَافِسُونَ"
  },
  1: {
    tierLevel: 1,
    tierKey: "bronze",
    title: "وسام برونزي",
    shortLabel: "برونزي (حتى ١٠٪)",
    percentageThreshold: 0.1,
    colorClasses: {
      bg: "bg-gold/10",
      text: "text-gold-text",
      border: "border-gold/30",
      badgeBg: "bg-gold/15 text-gold-text border border-gold/35 font-black",
      glow: "shadow-none",
      iconColor: "text-gold-text"
    },
    quranQuote: "إِنَّ اللَّهَ يُحِبُّ الْمُحْسِنِينَ"
  },
  2: {
    tierLevel: 2,
    tierKey: "copper",
    title: "وسام نحاسي",
    shortLabel: "نحاسي (١٠٪ - ٢٥٪)",
    percentageThreshold: 10,
    colorClasses: {
      bg: "bg-gold/15",
      text: "text-gold-text",
      border: "border-gold/40",
      badgeBg: "bg-gold/20 text-gold-text border border-gold/40 font-black",
      glow: "shadow-none",
      iconColor: "text-gold-text"
    },
    quranQuote: "وَالَّذِينَ جَاهَدُوا فِينَا لَنَهْدِيَنَّهُمْ سُبُلَنَا"
  },
  3: {
    tierLevel: 3,
    tierKey: "silver",
    title: "وسام فضي",
    shortLabel: "فضي (٢٥٪ - ٥٠٪)",
    percentageThreshold: 25,
    colorClasses: {
      bg: "bg-info/10",
      text: "text-info",
      border: "border-info/30",
      badgeBg: "bg-info/15 text-info border border-info/35 font-black",
      glow: "shadow-none",
      iconColor: "text-info"
    },
    quranQuote: "وَسَارِعُوا إِلَىٰ مَغْفِرَةٍ مِّن رَّبِّكُمْ"
  },
  4: {
    tierLevel: 4,
    tierKey: "gold",
    title: "وسام ذهبي",
    shortLabel: "ذهبي (٥٠٪ - ٧٥٪)",
    percentageThreshold: 50,
    colorClasses: {
      bg: "bg-gold/15",
      text: "text-gold-text",
      border: "border-gold/50",
      badgeBg: "bg-gold/25 text-gold-text border border-gold/50 font-black",
      glow: "shadow-none",
      iconColor: "text-gold-text"
    },
    quranQuote: "فَاسْتَبِقُوا الْخَيْرَاتِ"
  },
  5: {
    tierLevel: 5,
    tierKey: "crystal",
    title: "تاج بلوري ناصع",
    shortLabel: "بلوري (٧٥٪ - ١٠٠٪)",
    percentageThreshold: 75,
    colorClasses: {
      bg: "bg-accent/15",
      text: "text-accent-text",
      border: "border-accent/50",
      badgeBg: "bg-accent text-text-on-accent font-black border border-accent",
      glow: "shadow-none",
      iconColor: "text-accent-text"
    },
    quranQuote: "أُولَٰئِكَ هُمُ السَّابِقُونَ ۝ أُولَٰئِكَ الْمُقَرَّبُونَ"
  },
  6: {
    tierLevel: 6,
    tierKey: "luminous",
    title: "وسام مضيء متألق",
    shortLabel: "مضيء (أكثر من ١٠٠٪)",
    percentageThreshold: 100.1,
    colorClasses: {
      bg: "bg-accent/20",
      text: "text-accent-text",
      border: "border-gold/60",
      badgeBg: "bg-gold text-surface-page font-black border border-gold",
      glow: "shadow-none",
      iconColor: "text-gold-text"
    },
    quranQuote: "لِّلَّذِينَ أَحْسَنُوا الْحُسْنَىٰ وَزِيَادَةٌ"
  }
};
function getBadgeTierForRate(rate, _completionCount = 0) {
  if (rate > 100) return BADGE_TIERS_MAP[6];
  if (rate >= 75) return BADGE_TIERS_MAP[5];
  if (rate >= 50) return BADGE_TIERS_MAP[4];
  if (rate >= 25) return BADGE_TIERS_MAP[3];
  if (rate >= 10) return BADGE_TIERS_MAP[2];
  if (rate > 0) return BADGE_TIERS_MAP[1];
  return BADGE_TIERS_MAP[0];
}
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
function getCardSummaries(selectedPeriod = "weekly") {
  const data = loadAnalyticsData();
  const todayStr = getTodayDateString();
  const last7Days = getDatesInRange(7);
  const last30Days = getDatesInRange(30);
  const isWomenExcuse = getWomenExcuseMode();
  return FEATURES_LIST.map((feature) => {
    const record = data[feature.id] || {
      usageLogs: {},
      completionLogs: {},
      totalUsage: 0,
      totalCompletion: 0
    };
    const todayCount = record.usageLogs[todayStr] || 0;
    const todayCompletion = record.completionLogs[todayStr] || 0;
    let weeklyCount = 0;
    let weeklyCompletion = 0;
    last7Days.forEach((d) => {
      weeklyCount += record.usageLogs[d] || 0;
      weeklyCompletion += record.completionLogs[d] || 0;
    });
    let monthlyCount = 0;
    let monthlyCompletion = 0;
    last30Days.forEach((d) => {
      monthlyCount += record.usageLogs[d] || 0;
      monthlyCompletion += record.completionLogs[d] || 0;
    });
    const lifetimeCount = record.totalUsage || 0;
    const lifetime100Completion = record.totalCompletion || 0;
    let completionRate = 0;
    if (feature.id === "home" || feature.id === "salah") {
      if (selectedPeriod === "daily") {
        const target = 5;
        completionRate = isWomenExcuse ? 100 : Math.min(100, Math.round(todayCompletion / target * 100));
      } else if (selectedPeriod === "weekly") {
        const target = 35;
        completionRate = isWomenExcuse ? 100 : Math.min(100, Math.round(weeklyCompletion / target * 100));
      } else {
        const target = 150;
        completionRate = isWomenExcuse ? 100 : Math.min(100, Math.round(monthlyCompletion / target * 100));
      }
      if (completionRate === 0 && (weeklyCount > 0 || lifetimeCount > 0)) {
        completionRate = isWomenExcuse ? 100 : Math.min(100, Math.round((weeklyCompletion || 1) / Math.max(1, weeklyCount) * 100));
      }
    } else if (feature.id === "fasting") {
      const targetWeeklyFasts = 2;
      if (weeklyCompletion >= targetWeeklyFasts) {
        completionRate = 100;
      } else {
        completionRate = isWomenExcuse ? 100 : Math.min(100, Math.round(weeklyCompletion / targetWeeklyFasts * 100));
      }
      if (completionRate === 0 && lifetime100Completion > 0) {
        completionRate = 50;
      }
    } else if (feature.id === "adhkar" || feature.id === "quran" || feature.id === "khushu") {
      const activeCount = selectedPeriod === "daily" ? todayCount : selectedPeriod === "weekly" ? weeklyCount : monthlyCount;
      const activeComp = selectedPeriod === "daily" ? todayCompletion : selectedPeriod === "weekly" ? weeklyCompletion : monthlyCompletion;
      if (activeCount > 0) {
        completionRate = Math.min(100, Math.round(activeComp / activeCount * 100));
        if (completionRate === 0 && activeComp > 0) completionRate = 100;
      } else if (lifetimeCount > 0) {
        completionRate = Math.min(100, Math.round(lifetime100Completion / lifetimeCount * 100));
      }
      if (isWomenExcuse && feature.id === "quran") {
        completionRate = Math.max(completionRate, 100);
      }
    } else {
      const activeCount = selectedPeriod === "daily" ? todayCount : selectedPeriod === "weekly" ? weeklyCount : monthlyCount;
      const activeComp = selectedPeriod === "daily" ? todayCompletion : selectedPeriod === "weekly" ? weeklyCompletion : monthlyCompletion;
      if (activeCount > 0) {
        completionRate = Math.min(100, Math.round(activeComp / activeCount * 100));
      } else if (lifetimeCount > 0) {
        completionRate = Math.min(100, Math.round(lifetime100Completion / lifetimeCount * 100));
      }
    }
    completionRate = Math.max(0, Math.min(100, completionRate));
    const badgeTier = getBadgeTierForRate(completionRate, lifetime100Completion);
    const isCompleted100 = completionRate >= 100 || selectedPeriod === "daily" && todayCompletion > 0;
    const ctaLabel = isCompleted100 ? "مُتقَن ١٠٠٪" : todayCount > 0 ? "مُتابع اليوم" : "غير مُستخدم اليوم";
    let buttonText = isCompleted100 ? "مُكتمل بنجاح" : "انطلق الآن";
    const badgeStyle = isCompleted100 ? "bg-accent text-text-on-accent font-black" : "bg-surface-raised hover:border-accent/50 text-text-primary border border-line font-black";
    if (feature.id === "adhkar") {
      buttonText = isCompleted100 ? "النتيجة: ١٠٠٪ — الأذكار" : "افتح الأذكار";
    } else if (feature.id === "quran") {
      buttonText = isCompleted100 ? "النتيجة: ١٠٠٪ — القرآن" : "اقرأ القرآن";
    } else if (feature.id === "salah" || feature.id === "home") {
      buttonText = isCompleted100 ? "النتيجة: ١٠٠٪ — الصلاة" : "سجّل صلاتك";
    } else if (feature.id === "khushu") {
      buttonText = isCompleted100 ? "النتيجة: ١٠٠٪ — القيام" : "احسب القيام";
    } else if (feature.id === "fasting") {
      buttonText = isCompleted100 ? "النتيجة: ١٠٠٪ — الصيام" : "سجل الصيام";
    }
    let lastUsedText = "لم يُستخدم";
    const lastUsedVal = record.lastUsedAt || record.lastUsed;
    if (lastUsedVal) {
      const d = new Date(lastUsedVal);
      const isToday = getTodayDateString(d) === todayStr;
      lastUsedText = isToday ? "اليوم" : `${d.getDate()}/${d.getMonth() + 1}`;
    }
    return {
      feature,
      todayCount,
      todayCompletion,
      weeklyCount,
      weeklyCompletion,
      monthlyCount,
      monthlyCompletion,
      lifetimeCount,
      lifetime100Completion,
      completionRate,
      badgeTier,
      smartCTA: {
        label: ctaLabel,
        isCompleted100,
        buttonText,
        badgeStyle
      },
      lastUsedText
    };
  });
}
function getAnalyticsForPeriod(period) {
  const data = loadAnalyticsData();
  let daysToAggregate = 1;
  if (period === "weekly") daysToAggregate = 7;
  if (period === "monthly") daysToAggregate = 30;
  const validDates = period === "all" ? null : getDatesInRange(daysToAggregate);
  return FEATURES_LIST.map((feature) => {
    const record = data[feature.id] || {
      usageLogs: {},
      completionLogs: {},
      totalUsage: 0,
      totalCompletion: 0
    };
    let usageCount = 0;
    let completionCount = 0;
    if (period === "all") {
      usageCount = record.totalUsage || 0;
      completionCount = record.totalCompletion || 0;
    } else {
      validDates == null ? void 0 : validDates.forEach((date) => {
        usageCount += record.usageLogs[date] || 0;
        completionCount += record.completionLogs[date] || 0;
      });
    }
    let rate = 0;
    if (usageCount > 0) {
      rate = Math.min(100, Math.round(completionCount / usageCount * 100));
    } else if (completionCount > 0) {
      rate = 100;
    }
    let masteryBadge = {
      label: "لم يبدأ بعد",
      color: "bg-surface-raised text-text-muted border border-line"
    };
    if (completionCount >= (period === "daily" ? 1 : period === "weekly" ? 5 : 20) || rate >= 80) {
      masteryBadge = {
        label: "مُتقن ١٠٠٪",
        color: "bg-accent/15 text-accent-text border border-accent/30"
      };
    } else if (completionCount > 0 || rate >= 40) {
      masteryBadge = {
        label: "مواظب جيد",
        color: "bg-info/15 text-info border border-info/30"
      };
    } else if (usageCount > 0) {
      masteryBadge = {
        label: "تصفح فقط",
        color: "bg-gold/15 text-gold-text border border-gold/30"
      };
    }
    let lastUsedText = "لم يُستخدم";
    const lastUsedVal = record.lastUsedAt || record.lastUsed;
    if (lastUsedVal) {
      const d = new Date(lastUsedVal);
      const isToday = getTodayDateString(d) === getTodayDateString();
      lastUsedText = isToday ? "اليوم" : `${d.getDate()}/${d.getMonth() + 1}`;
    }
    return {
      feature,
      usageCount,
      completionCount,
      completionRate: rate,
      lastUsedText,
      masteryBadge
    };
  });
}
function getTopFeaturePraise(period = "weekly") {
  const summary = getAnalyticsForPeriod(period);
  const specificFeatures = summary.filter((s) => s.feature.id !== "home");
  const sorted = (specificFeatures.length > 0 ? specificFeatures : summary).sort(
    (a, b) => b.usageCount + b.completionCount * 2 - (a.usageCount + a.completionCount * 2)
  );
  const top = sorted[0];
  if (!top || top.usageCount === 0) return null;
  let praiseTitle = "أداء إيماني متميز";
  let praiseMessage = `أنت مواظب على ميزة (${top.feature.name}) حيث استخدمتها ${top.usageCount} مرة وأتممتها بالكامل ${top.completionCount} مرة هذا الأسبوع.`;
  let badgeLabel = "الأكثر استمراراً";
  switch (top.feature.id) {
    case "adhkar":
      praiseTitle = "عاطر بذكر الله";
      praiseMessage = `المسبحة وحصن المسلم هي الأكثر صحبة لك بـ ${top.usageCount} استخداماً (أَلا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ).`;
      badgeLabel = "بطل الأذكار";
      break;
    case "quran":
      praiseTitle = "صاحب القرآن الكريم";
      praiseMessage = `المصحف الشريف والورد اليومي هو الأكثر ملازمة لك بـ ${top.usageCount} جلسة قراءة (خَيْرُكُمْ مَنْ تَعَلَّمَ الْقُرْآنَ وَعَلَّمَهُ).`;
      badgeLabel = "قارئ القرآن";
      break;
    case "salah":
      praiseTitle = "قرة العين في الصلاة";
      praiseMessage = `سجل الصلاة والسنن الرواتب يترأس جدولك الإيماني بـ ${top.completionCount} صلاة مكتملة.`;
      badgeLabel = "حافظ الصلاة";
      break;
    case "khushu":
      praiseTitle = "من أهل قيام الليل وساعة السحر";
      praiseMessage = `قيام الليل والتهجد واستغفار الثلث الأخير هو طابعك المميز بـ ${top.usageCount} تسجيل قيام (وَبِالأَسْحَارِ هُمْ يَسْتَغْفِرُونَ).`;
      badgeLabel = "قائم الليل";
      break;
    case "fasting":
      praiseTitle = "من أهل باب الريان";
      praiseMessage = `صيام التطوع والأيام البيض يزين صحيفتك بـ ${top.completionCount} يوم صيام.`;
      badgeLabel = "صائم التطوع";
      break;
    default:
      praiseTitle = `تميز في (${top.feature.name})`;
      praiseMessage = `استمرارك على خدمة ${top.feature.name} بـ ${top.usageCount} مرة يعكس حرصك الإيماني العالي.`;
      break;
  }
  return {
    feature: top.feature,
    usageCount: top.usageCount,
    completionCount: top.completionCount,
    praiseTitle,
    praiseMessage,
    badgeLabel
  };
}
function getTimeAgoCode(lastUsedAt) {
  if (!lastUsedAt) {
    return { code: "01w", label: "أسبوع" };
  }
  const diffMs = Math.max(0, Date.now() - new Date(lastUsedAt).getTime());
  const diffHours = Math.floor(diffMs / (1e3 * 60 * 60));
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays <= 1) {
    return { code: "01d", label: "يوم واحد" };
  } else if (diffDays < 7) {
    const formatted = String(diffDays).padStart(2, "0");
    return { code: `${formatted}d`, label: `${diffDays} أيام` };
  } else if (diffDays < 30) {
    const weeks = Math.max(1, Math.floor(diffDays / 7));
    const formatted = String(weeks).padStart(2, "0");
    return { code: `${formatted}w`, label: `${weeks} أسابيع` };
  } else {
    const months = Math.max(1, Math.floor(diffDays / 30));
    const formatted = String(months).padStart(2, "0");
    return { code: `${formatted}m`, label: `${months} أشهر` };
  }
}
function getSmartFeatureNudges(period = "weekly") {
  const summary = getAnalyticsForPeriod(period);
  const data = loadAnalyticsData();
  const topPraise = getTopFeaturePraise(period);
  const nudges = [];
  const neglected = summary.filter((s) => s.feature.id !== "home" && s.feature.id !== ((topPraise == null ? void 0 : topPraise.feature.id) || "")).sort((a, b) => a.usageCount + a.completionCount * 2 - (b.usageCount + b.completionCount * 2));
  neglected.slice(0, 3).forEach((item) => {
    const feat = item.feature;
    const record = data[feat.id];
    const timeAgo = getTimeAgoCode((record == null ? void 0 : record.lastUsedAt) || (record == null ? void 0 : record.lastUsed));
    let nudgeTitle = `تنشيط ميزة (${feat.name})`;
    let nudgeMessage = `لم تستخدم ميزة (${feat.name}) منذ (${timeAgo.label}). جرّبها الآن وتابع وردك الإيماني.`;
    let buttonLabel = `فتح (${feat.name})`;
    const badgeText = `منذ ${timeAgo.label}`;
    const iconName = feat.iconName;
    if (feat.id === "quran") {
      nudgeTitle = "الورد القرآني والتلاوة";
      nudgeMessage = `لم تسجل قراءة القرآن الكريم منذ (${timeAgo.label}). ابدأ الآن بتسجيل صفحات وردك اليومي.`;
      buttonLabel = "تسجيل صفحات القرآن";
    } else if (feat.id === "adhkar") {
      nudgeTitle = "حصن المسلم والمسبحة اللمسية";
      nudgeMessage = `لم تستخدم المسبحة والأذكار منذ (${timeAgo.label}). خصص دقيقتين لختم ورد أذكار اليوم.`;
      buttonLabel = "فتح المسبحة والأذكار";
    } else if (feat.id === "khushu") {
      nudgeTitle = "قيام الليل وحاسبة السحر";
      nudgeMessage = `لم تسجل صلاة القيام أو حساب الثلث الأخير منذ (${timeAgo.label}). احسب وقت السحر ووثّق الوتر والتهجد.`;
      buttonLabel = "حساب ثلث الليل والقيام";
    } else if (feat.id === "fasting") {
      nudgeTitle = "صيام التطوع والأيام البيض";
      nudgeMessage = `لم تتفقد تقويم الصيام والأيام البيض منذ (${timeAgo.label}). استعرض أيام الصيام المستحبة ووثق صيامك.`;
      buttonLabel = "استعراض تقويم الصيام";
    } else if (feat.id === "salah") {
      nudgeTitle = "سجل السنن الرواتب والفوائت";
      nudgeMessage = `لم تسجل السنن الرواتب والفوائت منذ (${timeAgo.label}). افتح سجل الصلاة لتوثيق الـ ١٢ ركعة راتبة.`;
      buttonLabel = "فتح سجل السنن والفوائت";
    } else if (feat.id === "widgets") {
      nudgeTitle = "مصمم الودجت والخلفيات";
      nudgeMessage = `لم تخصص ودجت الشاشة أو الخلفيات منذ (${timeAgo.label}). صمّم ودجت إسلامياً لهاتفك الآن.`;
      buttonLabel = "تصميم الودجت والخلفيات";
    } else if (feat.id === "qibla") {
      nudgeTitle = "بوصلة القبلة الفلكية";
      nudgeMessage = `لم تفتح بوصلة القبلة منذ (${timeAgo.label}). تحقق من اتجاه القبلة الدقيق لموقعك الحالي.`;
      buttonLabel = "تحديد اتجاه القبلة";
    } else if (feat.id === "alarms") {
      nudgeTitle = "تنبيهات العبادات والمؤذنين";
      nudgeMessage = `لم تراجع تنبيهات العبادات والأذان منذ (${timeAgo.label}). خصص أصوات المؤذنين ومنبه الضحى.`;
      buttonLabel = "تخصيص منبهات الأذان والعبادات";
    } else if (feat.id === "calendar") {
      nudgeTitle = "التقويم الهجري والمناسبات";
      nudgeMessage = `لم تستعرض النتيجة الهجرية والمناسبات منذ (${timeAgo.label}). تفقّد الأيام الفاضلة للشهر الحالي.`;
      buttonLabel = "استعراض التقويم الهجري";
    } else if (feat.id === "friday") {
      nudgeTitle = "وضع الجمعة وسورة الكهف";
      nudgeMessage = `لم تفتح صفحة سنن يوم الجمعة وسورة الكهف منذ (${timeAgo.label}). احرص على قراءة سورة الكهف والصلاة على النبي ﷺ.`;
      buttonLabel = "سورة الكهف وسنن الجمعة";
    }
    nudges.push({
      feature: feat,
      nudgeTitle,
      nudgeMessage,
      buttonLabel,
      targetTab: feat.id,
      badgeText,
      iconName
    });
  });
  return nudges;
}
const PERIOD_OPTIONS = [
  { id: "daily", label: "اليوم" },
  { id: "weekly", label: "الأسبوع" },
  { id: "monthly", label: "الشهر" },
  { id: "all", label: "الإجمالي" }
];
function AnalyticsHero({
  period,
  setPeriod,
  womenExcuse,
  onToggleExcuse,
  totalLifetimeUsage,
  totalLifetime100,
  totalTodayUsage,
  totalTodayCompletion,
  crystalCount
}) {
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-4", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "bg-surface-card rounded-[var(--radius-card)] p-4 sm:p-6 border border-line space-y-4", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col md:flex-row items-start md:items-center justify-between gap-4", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1.5 min-w-0", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2.5", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-10 h-10 rounded-[var(--radius-row)] bg-accent/15 border border-accent/30 flex items-center justify-center shrink-0", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Trophy, { className: "w-5 h-5 text-gold-text" }) }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[11px] font-black text-accent-text block", children: "نظام الأوسمة والإتقان الإيماني" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("h1", { className: "text-lg sm:text-xl font-black text-text-primary leading-tight", children: "لوحة تحليلات وإنجاز الخدمات الإيمانية" })
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-text-muted font-medium leading-relaxed max-w-2xl", children: "بطاقات تفاعلية وأوسمة إيمانية متدرجة (برونزي، فضي، ذهبي، بلوري) مع تتبع تلقائي ومراعاة الظروف الشرعية." })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "bg-surface-raised p-1 rounded-[var(--radius-row)] border border-line flex items-center gap-1 shrink-0 self-stretch md:self-auto justify-between", children: PERIOD_OPTIONS.map((p) => /* @__PURE__ */ jsxRuntimeExports.jsx(
        "button",
        {
          type: "button",
          onClick: () => setPeriod(p.id),
          className: `min-h-9 py-1.5 px-3 sm:px-4 rounded-lg text-xs font-black transition-colors cursor-pointer flex-1 md:flex-initial whitespace-nowrap ${period === p.id ? "bg-accent text-text-on-accent" : "text-text-secondary hover:text-text-primary"}`,
          children: p.label
        },
        p.id
      )) })
    ] }) }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-surface-card rounded-[var(--radius-row)] p-4 border border-line flex items-center gap-3", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-10 h-10 bg-info/10 text-info rounded-[var(--radius-row)] border border-info/25 flex items-center justify-center shrink-0", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Zap, { className: "w-5 h-5" }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-[11px] font-bold text-text-muted block truncate", children: [
            "استخدامات ",
            period === "daily" ? "اليوم" : period === "weekly" ? "الأسبوع" : period === "monthly" ? "الشهر" : "الإجمالي"
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-baseline gap-1 tabular-nums", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xl font-black text-text-primary", children: toArabicNumbers(period === "daily" ? totalTodayUsage : totalLifetimeUsage) }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[11px] font-bold text-text-muted", children: "مرة" })
          ] })
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-surface-card rounded-[var(--radius-row)] p-4 border border-line flex items-center gap-3", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-10 h-10 bg-accent/10 text-accent-text rounded-[var(--radius-row)] border border-accent/25 flex items-center justify-center shrink-0", children: /* @__PURE__ */ jsxRuntimeExports.jsx(CircleCheck, { className: "w-5 h-5" }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[11px] font-bold text-text-muted block truncate", children: "الإتقان الكامل ١٠٠٪" }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-baseline gap-1 tabular-nums", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xl font-black text-accent-text", children: toArabicNumbers(period === "daily" ? totalTodayCompletion : totalLifetime100) }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[11px] font-bold text-text-muted", children: "مرة" })
          ] })
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-surface-card rounded-[var(--radius-row)] p-4 border border-line flex items-center gap-3", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-10 h-10 bg-gold/10 text-gold-text rounded-[var(--radius-row)] border border-gold/25 flex items-center justify-center shrink-0", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Crown, { className: "w-5 h-5" }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[11px] font-bold text-text-muted block truncate", children: "الأوسمة البلورية" }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-baseline gap-1 tabular-nums", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xl font-black text-gold-text", children: toArabicNumbers(crystalCount) }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-[11px] font-bold text-text-muted", children: [
              "من ",
              toArabicNumbers(FEATURES_LIST.length)
            ] })
          ] })
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: `rounded-[var(--radius-row)] p-4 border flex items-center justify-between gap-2.5 transition-colors ${womenExcuse ? "bg-info/10 border-info/35" : "bg-surface-card border-line"}`, children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2.5 min-w-0", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-10 h-10 rounded-[var(--radius-row)] bg-info/10 border border-info/25 flex items-center justify-center shrink-0", children: /* @__PURE__ */ jsxRuntimeExports.jsx(HeartHandshake, { className: "w-5 h-5 text-info" }) }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-0.5 min-w-0", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs font-black text-text-primary block truncate", children: "رخصة العذر الشرعي" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-[11px] text-text-muted font-medium truncate", children: "استثناء أيام العذر للمرأة" })
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          ToggleSwitch,
          {
            checked: womenExcuse,
            onChange: onToggleExcuse,
            activeColor: "bg-info",
            ariaLabel: "تفعيل رخصة العذر الشرعي"
          }
        )
      ] })
    ] })
  ] });
}
const VIEW_TABS = [
  { id: "cards", label: "بطاقات الخدمات", icon: Grid3x3 },
  { id: "badges", label: "معرض الأوسمة", icon: Trophy },
  { id: "table", label: "الجدول التفصيلي", icon: Table },
  { id: "nudges", label: "التوجيهات الذكية", icon: Target }
];
const CATEGORIES = [
  { id: "all", label: "الكل" },
  { id: "الصلاة", label: "الصلاة" },
  { id: "القرآن والأذكار", label: "القرآن والأذكار" },
  { id: "القيام والصيام", label: "القيام والصيام" },
  { id: "الخدمات الذكية", label: "الخدمات الذكية" }
];
function AnalyticsToolbar({
  viewMode,
  setViewMode,
  selectedCategory,
  setSelectedCategory,
  searchQuery,
  setSearchQuery
}) {
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-surface-card rounded-[var(--radius-card)] p-3.5 sm:p-4 border border-line space-y-3", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "bg-surface-raised p-1 rounded-[var(--radius-row)] border border-line flex items-center gap-1 overflow-x-auto no-scrollbar", children: VIEW_TABS.map((v) => {
      const Icon = v.icon;
      const active = viewMode === v.id;
      return /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "button",
        {
          type: "button",
          onClick: () => setViewMode(v.id),
          className: `min-h-10 py-2 px-3.5 rounded-lg text-xs font-black transition-colors cursor-pointer flex items-center gap-1.5 shrink-0 whitespace-nowrap ${active ? "bg-accent text-text-on-accent" : "text-text-secondary hover:text-text-primary"}`,
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { className: "w-4 h-4 shrink-0" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: v.label })
          ]
        },
        v.id
      );
    }) }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex items-center gap-1.5 overflow-x-auto pb-0.5 no-scrollbar", children: CATEGORIES.map((cat) => {
        const active = selectedCategory === cat.id;
        return /* @__PURE__ */ jsxRuntimeExports.jsx(
          "button",
          {
            type: "button",
            onClick: () => setSelectedCategory(cat.id),
            className: `min-h-9 py-1.5 px-3 rounded-[var(--radius-row)] text-xs font-bold transition-colors cursor-pointer shrink-0 whitespace-nowrap border ${active ? "bg-accent text-text-on-accent border-accent" : "bg-surface-raised text-text-secondary border-line hover:text-text-primary"}`,
            children: cat.label
          },
          cat.id
        );
      }) }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "relative shrink-0 sm:w-56", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Search, { className: "w-4 h-4 text-text-muted absolute end-3 top-1/2 -translate-y-1/2 pointer-events-none" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "input",
          {
            type: "text",
            placeholder: "بحث عن ميزة...",
            value: searchQuery,
            onChange: (e) => setSearchQuery(e.target.value),
            className: "w-full min-h-10 bg-surface-raised border border-line text-text-primary placeholder:text-text-muted rounded-[var(--radius-row)] pe-9 ps-3 py-2 text-xs font-bold outline-hidden focus:ring-2 focus:ring-accent/40"
          }
        )
      ] })
    ] })
  ] });
}
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
const ICON_MAP = {
  Clock,
  Sliders: SlidersVertical,
  BookOpen,
  Sparkles,
  Moon,
  Calendar,
  Compass,
  CalendarDays,
  Smartphone,
  Bell,
  Heart
};
function FeatureCardsView({ filteredCards, onSelectTab }) {
  return /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4", children: filteredCards.map((item) => {
    const IconComp = ICON_MAP[item.feature.iconName] || Clock;
    const tier = item.badgeTier;
    return /* @__PURE__ */ jsxRuntimeExports.jsxs(
      "div",
      {
        className: `bg-surface-card rounded-[var(--radius-card)] p-4 sm:p-5 border flex flex-col justify-between space-y-4 transition-colors ${tier.colorClasses.border}`,
        children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-2", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-start justify-between gap-2", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-3 min-w-0", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: `p-2.5 rounded-[var(--radius-row)] border ${item.feature.color.bg} ${item.feature.color.border} shrink-0`, children: /* @__PURE__ */ jsxRuntimeExports.jsx(IconComp, { className: `w-5 h-5 ${item.feature.color.text}` }) }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "text-sm font-black text-text-primary leading-snug truncate", children: item.feature.name }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: `text-[11px] font-bold block mt-0.5 ${item.feature.color.badge}`, children: item.feature.category })
                ] })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "button",
                {
                  type: "button",
                  onClick: () => trackFeatureCompletion(item.feature.id),
                  "aria-label": `تسجيل إتقان ١٠٠٪ لبند ${item.feature.name}`,
                  className: "min-w-10 min-h-10 bg-surface-raised hover:border-accent/40 text-text-muted hover:text-accent-text rounded-[var(--radius-row)] border border-line transition-colors cursor-pointer flex items-center justify-center shrink-0 active:scale-[0.96]",
                  title: "تسجيل إتقان ١٠٠٪",
                  children: /* @__PURE__ */ jsxRuntimeExports.jsx(CirclePlus, { className: "w-4 h-4" })
                }
              )
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-[11px] text-text-muted font-medium line-clamp-2 leading-relaxed", children: item.feature.description })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: `p-3 rounded-[var(--radius-row)] border flex flex-col space-y-2 ${tier.colorClasses.bg} ${tier.colorClasses.border}`, children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between gap-2", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-1.5 min-w-0", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(Award, { className: `w-4 h-4 shrink-0 ${tier.colorClasses.iconColor}` }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs font-black text-text-primary truncate", children: tier.title })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: `text-xs font-black tabular-nums whitespace-nowrap shrink-0 ${tier.colorClasses.text}`, children: [
                "%",
                toArabicNumbers(item.completionRate)
              ] })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-full bg-surface-card h-2 rounded-full overflow-hidden border border-line", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
              "div",
              {
                className: "bg-accent h-full rounded-full transition-all duration-500",
                style: { width: `${item.completionRate}%` }
              }
            ) }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-[10.5px] text-text-muted font-medium font-serif truncate", children: [
              "«",
              tier.quranQuote,
              "»"
            ] })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-3 gap-2 text-center bg-surface-raised p-3 rounded-[var(--radius-row)] border border-line tabular-nums", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-0.5", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[10.5px] font-bold text-text-muted block", children: "اليوم" }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-xs font-black text-text-primary block", children: [
                toArabicNumbers(item.todayCount),
                " ",
                /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-[10px] text-accent-text font-bold", children: [
                  "(",
                  toArabicNumbers(item.todayCompletion),
                  ")"
                ] })
              ] })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-0.5 border-e border-s border-line px-1", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[10.5px] font-bold text-text-muted block", children: "الأسبوع" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs font-black text-text-primary block", children: toArabicNumbers(item.weeklyCount) })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-0.5", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[10.5px] font-bold text-text-muted block", children: "الشهر" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs font-black text-text-primary block", children: toArabicNumbers(item.monthlyCount) })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "col-span-1 border-t border-line pt-1.5 mt-1", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[10.5px] font-bold text-text-muted block", children: "الإجمالي" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs font-black text-text-primary block", children: toArabicNumbers(item.lifetimeCount) })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "col-span-2 border-t border-line pt-1.5 mt-1 pe-1", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[10.5px] font-bold text-accent-text block", children: "الإتقان الكامل ١٠٠٪" }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-xs font-black text-accent-text block", children: [
                toArabicNumbers(item.lifetime100Completion),
                " مرة"
              ] })
            ] })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "button",
            {
              type: "button",
              onClick: () => onSelectTab(item.feature.id),
              className: `w-full min-h-11 py-2.5 px-4 rounded-[var(--radius-row)] text-xs transition-colors active:scale-[0.98] cursor-pointer flex items-center justify-between gap-2 ${item.smartCTA.badgeStyle}`,
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "truncate", children: item.smartCTA.buttonText }),
                /* @__PURE__ */ jsxRuntimeExports.jsx(ChevronLeft, { className: "w-4 h-4 shrink-0" })
              ]
            }
          )
        ]
      },
      item.feature.id
    );
  }) });
}
function BadgesGalleryView({
  filteredCards,
  cardSummaries,
  selectedTierFilter,
  setSelectedTierFilter,
  crystalCount,
  goldCount,
  silverCount,
  bronzeCount,
  onSelectTab
}) {
  const filters = [
    { tier: "all", label: `الكل (${toArabicNumbers(cardSummaries.length)})` },
    { tier: 5, label: `البلوري (${toArabicNumbers(crystalCount)})` },
    { tier: 4, label: `الذهبي (${toArabicNumbers(goldCount)})` },
    { tier: 3, label: `الفضي (${toArabicNumbers(silverCount)})` },
    { tier: 1, label: `البرونزي (${toArabicNumbers(bronzeCount)})` }
  ];
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-5", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "bg-surface-card rounded-[var(--radius-card)] p-4 sm:p-5 border border-line space-y-4", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col md:flex-row items-start md:items-center justify-between gap-3", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Trophy, { className: "w-5 h-5 text-gold-text shrink-0" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "text-base font-black text-text-primary", children: "معرض الشارات والأوسمة الإيمانية" })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-text-muted font-medium", children: "احرز الأوسمة الذهبية والبلورية بالاستمرار على العبادات وتوثيق إنجازاتك اليومية." })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-full md:w-auto flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5 shrink-0", children: filters.map((f) => {
        const active = selectedTierFilter === f.tier;
        return /* @__PURE__ */ jsxRuntimeExports.jsx(
          "button",
          {
            type: "button",
            onClick: () => setSelectedTierFilter(f.tier),
            className: `min-h-9 py-1.5 px-3 rounded-[var(--radius-row)] text-xs font-black transition-colors cursor-pointer shrink-0 whitespace-nowrap border ${active ? "bg-accent text-text-on-accent border-accent" : "bg-surface-raised text-text-secondary border-line hover:text-text-primary"}`,
            children: f.label
          },
          String(f.tier)
        );
      }) })
    ] }) }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4", children: filteredCards.map((item) => {
      const tier = item.badgeTier;
      return /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "div",
        {
          className: `rounded-[var(--radius-card)] p-4 sm:p-5 border space-y-3.5 flex flex-col justify-between bg-surface-card ${tier.colorClasses.border}`,
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-start justify-between gap-3", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-3 min-w-0", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: `p-3 rounded-[var(--radius-row)] border shrink-0 ${tier.colorClasses.bg} ${tier.colorClasses.border}`, children: /* @__PURE__ */ jsxRuntimeExports.jsx(Award, { className: `w-6 h-6 ${tier.colorClasses.iconColor}` }) }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[11px] font-bold text-text-muted block truncate", children: item.feature.name }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "text-sm font-black text-text-primary mt-0.5", children: tier.title })
                ] })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: `text-xs font-black tabular-nums whitespace-nowrap shrink-0 ${tier.colorClasses.text}`, children: [
                "%",
                toArabicNumbers(item.completionRate)
              ] })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-2", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between text-[11px] font-bold text-text-secondary tabular-nums", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "التقدم للتاج البلوري (١٠٠٪)" }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
                  toArabicNumbers(item.lifetime100Completion),
                  " إتقان كامل"
                ] })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-full bg-surface-raised h-2.5 rounded-full overflow-hidden border border-line", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
                "div",
                {
                  className: "bg-accent h-full rounded-full transition-all duration-500",
                  style: { width: `${item.completionRate}%` }
                }
              ) })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-[11px] text-text-muted font-medium text-center font-serif", children: [
              "«",
              tier.quranQuote,
              "»"
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs(
              "button",
              {
                type: "button",
                onClick: () => onSelectTab(item.feature.id),
                className: "w-full min-h-10 py-2 px-3 bg-surface-raised hover:border-accent/50 text-text-primary font-black text-xs rounded-[var(--radius-row)] border border-line transition-colors cursor-pointer flex items-center justify-center gap-1.5",
                children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "truncate", children: [
                    "الانتقال إلى ",
                    item.feature.name
                  ] }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx(ChevronLeft, { className: "w-4 h-4 shrink-0" })
                ]
              }
            )
          ]
        },
        item.feature.id
      );
    }) })
  ] });
}
function AnalyticsTableView({ filteredCards, onSelectTab }) {
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-surface-card rounded-[var(--radius-card)] border border-line overflow-hidden", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-4 sm:p-5 bg-surface-raised border-b border-line flex items-center justify-between gap-2", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "text-sm sm:text-base font-black text-text-primary", children: "جدول المتابعة والإحصائيات المباشرة" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-[11px] text-text-muted font-medium", children: "عرض مكثف للخدمات والأرقام المتراكمة" })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-xs font-black text-accent-text tabular-nums whitespace-nowrap shrink-0", children: [
        toArabicNumbers(filteredCards.length),
        " خدمة"
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "overflow-x-auto", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("table", { className: "w-full text-right border-collapse", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("thead", { children: /* @__PURE__ */ jsxRuntimeExports.jsxs("tr", { className: "bg-surface-raised text-text-muted text-[11px] font-black border-b border-line", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "p-3.5 pe-5", children: "الخدمة الإيمانية" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "p-3.5 text-center", children: "اليوم" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "p-3.5 text-center", children: "الأسبوع" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "p-3.5 text-center", children: "الشهر" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "p-3.5 text-center", children: "الإجمالي" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "p-3.5 text-center", children: "الإتقان ١٠٠٪" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "p-3.5 text-center", children: "وسام المستوى" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "p-3.5 text-start ps-5", children: "الإجراء" })
      ] }) }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("tbody", { className: "divide-y divide-line", children: filteredCards.map((item) => {
        const Icon = ICON_MAP[item.feature.iconName] || Clock;
        return /* @__PURE__ */ jsxRuntimeExports.jsxs("tr", { className: "hover:bg-surface-raised/60 transition-colors", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "p-3.5 pe-5", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-3", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: `p-2 rounded-[var(--radius-row)] border ${item.feature.color.bg} ${item.feature.color.border} shrink-0`, children: /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { className: `w-4 h-4 ${item.feature.color.text}` }) }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("h4", { className: "text-xs font-black text-text-primary", children: item.feature.name }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[11px] text-text-muted block", children: item.feature.category })
            ] })
          ] }) }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "p-3.5 text-center font-black text-xs text-text-primary tabular-nums", children: toArabicNumbers(item.todayCount) }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "p-3.5 text-center font-black text-xs text-text-primary tabular-nums", children: toArabicNumbers(item.weeklyCount) }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "p-3.5 text-center font-black text-xs text-text-primary tabular-nums", children: toArabicNumbers(item.monthlyCount) }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "p-3.5 text-center font-black text-xs text-text-primary tabular-nums", children: toArabicNumbers(item.lifetimeCount) }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "p-3.5 text-center font-black text-xs text-accent-text tabular-nums", children: toArabicNumbers(item.lifetime100Completion) }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "p-3.5 text-center", children: /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: `text-[11px] font-black px-2.5 py-1 rounded-[var(--radius-row)] whitespace-nowrap ${item.badgeTier.colorClasses.badgeBg}`, children: item.badgeTier.title }) }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "p-3.5 text-start ps-5", children: /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "button",
            {
              type: "button",
              onClick: () => onSelectTab(item.feature.id),
              className: "min-h-9 py-1.5 px-3 bg-accent hover:opacity-95 text-text-on-accent font-black text-xs rounded-[var(--radius-row)] transition-opacity cursor-pointer inline-flex items-center gap-1 whitespace-nowrap",
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "فتح الميزة" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx(ChevronLeft, { className: "w-3.5 h-3.5 shrink-0" })
              ]
            }
          ) })
        ] }, item.feature.id);
      }) })
    ] }) })
  ] });
}
function SmartNudgesView({
  topPraise,
  smartNudges,
  onSelectTab
}) {
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-5", children: [
    topPraise && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "bg-surface-card p-4 sm:p-5 rounded-[var(--radius-card)] border border-gold/35 space-y-3", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-start gap-3.5 min-w-0", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-11 h-11 bg-gold/15 text-gold-text rounded-[var(--radius-row)] border border-gold/30 flex items-center justify-center shrink-0", children: /* @__PURE__ */ jsxRuntimeExports.jsx(ThumbsUp, { className: "w-5 h-5" }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1 min-w-0", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-wrap items-center gap-2", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[11px] font-black text-gold-text", children: topPraise.badgeLabel }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "text-sm sm:text-base font-black text-text-primary", children: topPraise.praiseTitle })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs sm:text-sm text-text-secondary font-medium leading-relaxed", children: topPraise.praiseMessage })
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "button",
        {
          type: "button",
          onClick: () => onSelectTab(topPraise.feature.id),
          className: "min-h-11 py-2.5 px-4 bg-accent hover:opacity-95 active:scale-[0.98] text-text-on-accent font-black text-xs rounded-[var(--radius-row)] transition-opacity cursor-pointer flex items-center gap-2 shrink-0 self-stretch sm:self-auto justify-center",
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
              "متابعة ",
              topPraise.feature.name
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(ChevronLeft, { className: "w-4 h-4 shrink-0" })
          ]
        }
      )
    ] }) }),
    smartNudges.length > 0 && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-surface-card p-4 sm:p-5 rounded-[var(--radius-card)] border border-line space-y-4", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between gap-2 border-b border-line pb-3", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2.5", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-9 h-9 rounded-[var(--radius-row)] bg-info/10 border border-info/25 flex items-center justify-center shrink-0", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Target, { className: "w-4 h-4 text-info" }) }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "text-sm sm:text-base font-black text-text-primary", children: "توجيهات مخصصة للمزايا الأقل استخداماً" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-[11px] text-text-muted font-medium", children: "اقتراحات ذكية لتعزيز المواظبة اليومية" })
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[11px] font-black text-info whitespace-nowrap shrink-0", children: "توجيه مخصص" })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "grid grid-cols-1 md:grid-cols-3 gap-3.5", children: smartNudges.map((nudge, idx) => {
        const IconComp = ICON_MAP[nudge.iconName] || Lightbulb;
        return /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "div",
          {
            className: "bg-surface-raised rounded-[var(--radius-row)] p-4 border border-line flex flex-col justify-between space-y-3 hover:border-accent/40 transition-colors",
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-2", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between gap-2", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2 min-w-0", children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: `p-2 rounded-[var(--radius-row)] border shrink-0 ${nudge.feature.color.bg} ${nudge.feature.color.border}`, children: /* @__PURE__ */ jsxRuntimeExports.jsx(IconComp, { className: `w-4 h-4 ${nudge.feature.color.text}` }) }),
                    /* @__PURE__ */ jsxRuntimeExports.jsx("h4", { className: "text-xs font-black text-text-primary truncate", children: nudge.nudgeTitle })
                  ] }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[10.5px] font-bold text-info whitespace-nowrap shrink-0", children: nudge.badgeText })
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-[11px] text-text-secondary font-medium leading-relaxed", children: nudge.nudgeMessage })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs(
                "button",
                {
                  type: "button",
                  onClick: () => onSelectTab(nudge.targetTab),
                  className: "w-full min-h-10 mt-2 py-2.5 px-3 bg-accent hover:opacity-95 text-text-on-accent font-black text-xs rounded-[var(--radius-row)] transition-opacity active:scale-[0.98] cursor-pointer flex items-center justify-between gap-1.5",
                  children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "truncate", children: nudge.buttonLabel }),
                    /* @__PURE__ */ jsxRuntimeExports.jsx(ChevronLeft, { className: "w-4 h-4 shrink-0" })
                  ]
                }
              )
            ]
          },
          idx
        );
      }) })
    ] })
  ] });
}
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
function countBadgeTiers(cards) {
  let crystalCount = 0;
  let goldCount = 0;
  let silverCount = 0;
  let bronzeCount = 0;
  for (const card of cards) {
    switch (card.badgeTier.tierLevel) {
      case 5:
        crystalCount++;
        break;
      case 4:
        goldCount++;
        break;
      case 3:
        silverCount++;
        break;
      case 1:
        bronzeCount++;
        break;
    }
  }
  return { crystalCount, goldCount, silverCount, bronzeCount };
}
function AnalyticsDashboard({ onSelectTab }) {
  const [period, setPeriod] = reactExports.useState("weekly");
  const [viewMode, setViewMode] = reactExports.useState("cards");
  const [selectedCategory, setSelectedCategory] = reactExports.useState("all");
  const [selectedTierFilter, setSelectedTierFilter] = reactExports.useState("all");
  const [searchQuery, setSearchQuery] = reactExports.useState("");
  const [cardSummaries, setCardSummaries] = reactExports.useState([]);
  const [topPraise, setTopPraise] = reactExports.useState(null);
  const [smartNudges, setSmartNudges] = reactExports.useState([]);
  const [womenExcuse, setWomenExcuse] = reactExports.useState(false);
  const refreshData = () => {
    const cards = getCardSummaries(period);
    setCardSummaries(cards);
    setTopPraise(getTopFeaturePraise(period));
    setSmartNudges(getSmartFeatureNudges(period));
    setWomenExcuse(getWomenExcuseMode());
  };
  reactExports.useEffect(() => {
    refreshData();
    const handleUpdate = () => {
      refreshData();
    };
    window.addEventListener("analytics-updated", handleUpdate);
    return () => {
      window.removeEventListener("analytics-updated", handleUpdate);
    };
  }, [period]);
  const handleToggleExcuse = (active) => {
    setWomenExcuse(active);
    setWomenExcuseMode(active);
  };
  const handleNavigateFeatureTab = (tab, subTab) => {
    if (tab === "friday") {
      const isFriday = (/* @__PURE__ */ new Date()).getDay() === 5;
      onSelectTab(isFriday ? "home" : "quran");
      return;
    }
    onSelectTab(tab, subTab);
  };
  const filteredCards = cardSummaries.filter((item) => {
    const matchesCategory = selectedCategory === "all" || item.feature.category === selectedCategory;
    const matchesSearch = !searchQuery || item.feature.name.includes(searchQuery) || item.feature.description.includes(searchQuery) || item.feature.completionCriteria.includes(searchQuery);
    const matchesTier = selectedTierFilter === "all" || item.badgeTier.tierLevel === selectedTierFilter;
    return matchesCategory && matchesSearch && matchesTier;
  });
  const totalLifetimeUsage = cardSummaries.reduce((acc, curr) => acc + curr.lifetimeCount, 0);
  const totalLifetime100 = cardSummaries.reduce((acc, curr) => acc + curr.lifetime100Completion, 0);
  const totalTodayUsage = cardSummaries.reduce((acc, curr) => acc + curr.todayCount, 0);
  const totalTodayCompletion = cardSummaries.reduce((acc, curr) => acc + curr.todayCompletion, 0);
  const { crystalCount, goldCount, silverCount, bronzeCount } = countBadgeTiers(cardSummaries);
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-5 text-right pb-12", id: "analytics-dashboard-root", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      AnalyticsHero,
      {
        period,
        setPeriod,
        womenExcuse,
        onToggleExcuse: handleToggleExcuse,
        totalLifetimeUsage,
        totalLifetime100,
        totalTodayUsage,
        totalTodayCompletion,
        crystalCount
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      AnalyticsToolbar,
      {
        viewMode,
        setViewMode,
        selectedCategory,
        setSelectedCategory,
        searchQuery,
        setSearchQuery
      }
    ),
    viewMode === "cards" && /* @__PURE__ */ jsxRuntimeExports.jsx(
      FeatureCardsView,
      {
        filteredCards,
        onSelectTab: handleNavigateFeatureTab
      }
    ),
    viewMode === "badges" && /* @__PURE__ */ jsxRuntimeExports.jsx(
      BadgesGalleryView,
      {
        filteredCards,
        cardSummaries,
        selectedTierFilter,
        setSelectedTierFilter,
        crystalCount,
        goldCount,
        silverCount,
        bronzeCount,
        onSelectTab: handleNavigateFeatureTab
      }
    ),
    viewMode === "table" && /* @__PURE__ */ jsxRuntimeExports.jsx(
      AnalyticsTableView,
      {
        filteredCards,
        onSelectTab: handleNavigateFeatureTab
      }
    ),
    viewMode === "nudges" && /* @__PURE__ */ jsxRuntimeExports.jsx(
      SmartNudgesView,
      {
        topPraise,
        smartNudges,
        onSelectTab: handleNavigateFeatureTab
      }
    )
  ] });
}
export {
  AnalyticsDashboard as default
};
