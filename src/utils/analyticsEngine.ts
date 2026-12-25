/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { FeatureDefinition, FEATURES_LIST } from '../data/featuresList';
import { BadgeTierInfo, getBadgeTierForRate } from '../data/badgeTiers';
import {
  loadAnalyticsData,
  getTodayDateString,
  getDatesInRange,
  getWomenExcuseMode,
} from './analyticsStorage';

export interface CardFeatureSummaryItem {
  feature: FeatureDefinition;
  todayCount: number;
  todayCompletion: number;
  weeklyCount: number;
  weeklyCompletion: number;
  monthlyCount: number;
  monthlyCompletion: number;
  lifetimeCount: number;
  lifetime100Completion: number;
  completionRate: number; // 0 to 100
  badgeTier: BadgeTierInfo;
  smartCTA: {
    label: string;
    isCompleted100: boolean;
    buttonText: string;
    badgeStyle: string;
  };
  lastUsedText: string;
}

export function getCardSummaries(
  selectedPeriod: 'daily' | 'weekly' | 'monthly' | 'all' = 'weekly'
): CardFeatureSummaryItem[] {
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
      totalCompletion: 0,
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

    // Calculate smart rate based on feature domain
    let completionRate = 0;

    if (feature.id === 'home' || feature.id === 'salah') {
      if (selectedPeriod === 'daily') {
        const target = 5;
        completionRate = isWomenExcuse ? 100 : Math.min(100, Math.round((todayCompletion / target) * 100));
      } else if (selectedPeriod === 'weekly') {
        const target = 35;
        completionRate = isWomenExcuse ? 100 : Math.min(100, Math.round((weeklyCompletion / target) * 100));
      } else {
        const target = 150;
        completionRate = isWomenExcuse ? 100 : Math.min(100, Math.round((monthlyCompletion / target) * 100));
      }
      if (completionRate === 0 && (weeklyCount > 0 || lifetimeCount > 0)) {
        completionRate = isWomenExcuse
          ? 100
          : Math.min(100, Math.round(((weeklyCompletion || 1) / Math.max(1, weeklyCount)) * 100));
      }
    } else if (feature.id === 'fasting') {
      const targetWeeklyFasts = 2;
      if (weeklyCompletion >= targetWeeklyFasts) {
        completionRate = 100;
      } else {
        completionRate = isWomenExcuse ? 100 : Math.min(100, Math.round((weeklyCompletion / targetWeeklyFasts) * 100));
      }
      if (completionRate === 0 && lifetime100Completion > 0) {
        completionRate = 50;
      }
    } else if (feature.id === 'adhkar' || feature.id === 'quran' || feature.id === 'khushu') {
      const activeCount =
        selectedPeriod === 'daily' ? todayCount : selectedPeriod === 'weekly' ? weeklyCount : monthlyCount;
      const activeComp =
        selectedPeriod === 'daily' ? todayCompletion : selectedPeriod === 'weekly' ? weeklyCompletion : monthlyCompletion;
      if (activeCount > 0) {
        completionRate = Math.min(100, Math.round((activeComp / activeCount) * 100));
        if (completionRate === 0 && activeComp > 0) completionRate = 100;
      } else if (lifetimeCount > 0) {
        completionRate = Math.min(100, Math.round((lifetime100Completion / lifetimeCount) * 100));
      }
      if (isWomenExcuse && feature.id === 'quran') {
        completionRate = Math.max(completionRate, 100);
      }
    } else {
      const activeCount =
        selectedPeriod === 'daily' ? todayCount : selectedPeriod === 'weekly' ? weeklyCount : monthlyCount;
      const activeComp =
        selectedPeriod === 'daily' ? todayCompletion : selectedPeriod === 'weekly' ? weeklyCompletion : monthlyCompletion;
      if (activeCount > 0) {
        completionRate = Math.min(100, Math.round((activeComp / activeCount) * 100));
      } else if (lifetimeCount > 0) {
        completionRate = Math.min(100, Math.round((lifetime100Completion / lifetimeCount) * 100));
      }
    }

    completionRate = Math.max(0, Math.min(100, completionRate));

    const badgeTier = getBadgeTierForRate(completionRate, lifetime100Completion);

    const isCompleted100 = completionRate >= 100 || (selectedPeriod === 'daily' && todayCompletion > 0);
    const ctaLabel = isCompleted100 ? 'مُتقَن ١٠٠٪' : todayCount > 0 ? 'مُتابع اليوم' : 'غير مُستخدم اليوم';
    let buttonText = isCompleted100 ? 'مُكتمل بنجاح' : 'انطلق الآن';
    const badgeStyle = isCompleted100
      ? 'bg-accent text-text-on-accent font-black'
      : 'bg-surface-raised hover:border-accent/50 text-text-primary border border-line font-black';

    if (feature.id === 'adhkar') {
      buttonText = isCompleted100 ? 'النتيجة: ١٠٠٪ — الأذكار' : 'افتح الأذكار';
    } else if (feature.id === 'quran') {
      buttonText = isCompleted100 ? 'النتيجة: ١٠٠٪ — القرآن' : 'اقرأ القرآن';
    } else if (feature.id === 'salah' || feature.id === 'home') {
      buttonText = isCompleted100 ? 'النتيجة: ١٠٠٪ — الصلاة' : 'سجّل صلاتك';
    } else if (feature.id === 'khushu') {
      buttonText = isCompleted100 ? 'النتيجة: ١٠٠٪ — القيام' : 'احسب القيام';
    } else if (feature.id === 'fasting') {
      buttonText = isCompleted100 ? 'النتيجة: ١٠٠٪ — الصيام' : 'سجل الصيام';
    }

    let lastUsedText = 'لم يُستخدم';
    const lastUsedVal = record.lastUsedAt || record.lastUsed;
    if (lastUsedVal) {
      const d = new Date(lastUsedVal);
      const isToday = getTodayDateString(d) === todayStr;
      lastUsedText = isToday ? 'اليوم' : `${d.getDate()}/${d.getMonth() + 1}`;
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
        badgeStyle,
      },
      lastUsedText,
    };
  });
}

export interface PeriodSummaryItem {
  feature: FeatureDefinition;
  usageCount: number;
  completionCount: number;
  completionRate: number;
  lastUsedText: string;
  masteryBadge: {
    label: string;
    color: string;
  };
}

export function getAnalyticsForPeriod(period: 'daily' | 'weekly' | 'monthly' | 'all'): PeriodSummaryItem[] {
  const data = loadAnalyticsData();
  let daysToAggregate = 1;
  if (period === 'weekly') daysToAggregate = 7;
  if (period === 'monthly') daysToAggregate = 30;

  const validDates = period === 'all' ? null : getDatesInRange(daysToAggregate);

  return FEATURES_LIST.map((feature) => {
    const record = data[feature.id] || {
      usageLogs: {},
      completionLogs: {},
      totalUsage: 0,
      totalCompletion: 0,
    };

    let usageCount = 0;
    let completionCount = 0;

    if (period === 'all') {
      usageCount = record.totalUsage || 0;
      completionCount = record.totalCompletion || 0;
    } else {
      validDates?.forEach((date) => {
        usageCount += record.usageLogs[date] || 0;
        completionCount += record.completionLogs[date] || 0;
      });
    }

    let rate = 0;
    if (usageCount > 0) {
      rate = Math.min(100, Math.round((completionCount / usageCount) * 100));
    } else if (completionCount > 0) {
      rate = 100;
    }

    let masteryBadge = {
      label: 'لم يبدأ بعد',
      color: 'bg-surface-raised text-text-muted border border-line',
    };

    if (completionCount >= (period === 'daily' ? 1 : period === 'weekly' ? 5 : 20) || rate >= 80) {
      masteryBadge = {
        label: 'مُتقن ١٠٠٪',
        color: 'bg-accent/15 text-accent-text border border-accent/30',
      };
    } else if (completionCount > 0 || rate >= 40) {
      masteryBadge = {
        label: 'مواظب جيد',
        color: 'bg-info/15 text-info border border-info/30',
      };
    } else if (usageCount > 0) {
      masteryBadge = {
        label: 'تصفح فقط',
        color: 'bg-gold/15 text-gold-text border border-gold/30',
      };
    }

    let lastUsedText = 'لم يُستخدم';
    const lastUsedVal = record.lastUsedAt || record.lastUsed;
    if (lastUsedVal) {
      const d = new Date(lastUsedVal);
      const isToday = getTodayDateString(d) === getTodayDateString();
      lastUsedText = isToday ? 'اليوم' : `${d.getDate()}/${d.getMonth() + 1}`;
    }

    return {
      feature,
      usageCount,
      completionCount,
      completionRate: rate,
      lastUsedText,
      masteryBadge,
    };
  });
}

export interface FeaturePraiseInfo {
  feature: FeatureDefinition;
  usageCount: number;
  completionCount: number;
  praiseTitle: string;
  praiseMessage: string;
  badgeLabel: string;
}

export interface FeatureNudgeInfo {
  feature: FeatureDefinition;
  nudgeTitle: string;
  nudgeMessage: string;
  buttonLabel: string;
  targetTab: string;
  badgeText: string;
  iconName: string;
}

export function getTopFeaturePraise(
  period: 'daily' | 'weekly' | 'monthly' | 'all' = 'weekly'
): FeaturePraiseInfo | null {
  const summary = getAnalyticsForPeriod(period);
  const specificFeatures = summary.filter((s) => s.feature.id !== 'home');
  const sorted = (specificFeatures.length > 0 ? specificFeatures : summary).sort(
    (a, b) => b.usageCount + b.completionCount * 2 - (a.usageCount + a.completionCount * 2)
  );

  const top = sorted[0];
  if (!top || top.usageCount === 0) return null;

  let praiseTitle = 'أداء إيماني متميز';
  let praiseMessage = `أنت مواظب على ميزة (${top.feature.name}) حيث استخدمتها ${top.usageCount} مرة وأتممتها بالكامل ${top.completionCount} مرة هذا الأسبوع.`;
  let badgeLabel = 'الأكثر استمراراً';

  switch (top.feature.id) {
    case 'adhkar':
      praiseTitle = 'عاطر بذكر الله';
      praiseMessage = `المسبحة وحصن المسلم هي الأكثر صحبة لك بـ ${top.usageCount} استخداماً (أَلا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ).`;
      badgeLabel = 'بطل الأذكار';
      break;
    case 'quran':
      praiseTitle = 'صاحب القرآن الكريم';
      praiseMessage = `المصحف الشريف والورد اليومي هو الأكثر ملازمة لك بـ ${top.usageCount} جلسة قراءة (خَيْرُكُمْ مَنْ تَعَلَّمَ الْقُرْآنَ وَعَلَّمَهُ).`;
      badgeLabel = 'قارئ القرآن';
      break;
    case 'salah':
      praiseTitle = 'قرة العين في الصلاة';
      praiseMessage = `سجل الصلاة والسنن الرواتب يترأس جدولك الإيماني بـ ${top.completionCount} صلاة مكتملة.`;
      badgeLabel = 'حافظ الصلاة';
      break;
    case 'khushu':
      praiseTitle = 'من أهل قيام الليل وساعة السحر';
      praiseMessage = `قيام الليل والتهجد واستغفار الثلث الأخير هو طابعك المميز بـ ${top.usageCount} تسجيل قيام (وَبِالأَسْحَارِ هُمْ يَسْتَغْفِرُونَ).`;
      badgeLabel = 'قائم الليل';
      break;
    case 'fasting':
      praiseTitle = 'من أهل باب الريان';
      praiseMessage = `صيام التطوع والأيام البيض يزين صحيفتك بـ ${top.completionCount} يوم صيام.`;
      badgeLabel = 'صائم التطوع';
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
    badgeLabel,
  };
}

export const getTopPraise = getTopFeaturePraise;

export function getTimeAgoCode(lastUsedAt?: string): { code: string; label: string } {
  if (!lastUsedAt) {
    return { code: '01w', label: 'أسبوع' };
  }
  const diffMs = Math.max(0, Date.now() - new Date(lastUsedAt).getTime());
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  const diffDays = Math.floor(diffHours / 24);

  if (diffDays <= 1) {
    return { code: '01d', label: 'يوم واحد' };
  } else if (diffDays < 7) {
    const formatted = String(diffDays).padStart(2, '0');
    return { code: `${formatted}d`, label: `${diffDays} أيام` };
  } else if (diffDays < 30) {
    const weeks = Math.max(1, Math.floor(diffDays / 7));
    const formatted = String(weeks).padStart(2, '0');
    return { code: `${formatted}w`, label: `${weeks} أسابيع` };
  } else {
    const months = Math.max(1, Math.floor(diffDays / 30));
    const formatted = String(months).padStart(2, '0');
    return { code: `${formatted}m`, label: `${months} أشهر` };
  }
}

export function getSmartFeatureNudges(
  period: 'daily' | 'weekly' | 'monthly' | 'all' = 'weekly'
): FeatureNudgeInfo[] {
  const summary = getAnalyticsForPeriod(period);
  const data = loadAnalyticsData();
  const topPraise = getTopFeaturePraise(period);

  const nudges: FeatureNudgeInfo[] = [];

  const neglected = summary
    .filter((s) => s.feature.id !== 'home' && s.feature.id !== (topPraise?.feature.id || ''))
    .sort((a, b) => a.usageCount + a.completionCount * 2 - (b.usageCount + b.completionCount * 2));

  neglected.slice(0, 3).forEach((item) => {
    const feat = item.feature;
    const record = data[feat.id];
    const timeAgo = getTimeAgoCode(record?.lastUsedAt || record?.lastUsed);

    let nudgeTitle = `تنشيط ميزة (${feat.name})`;
    let nudgeMessage = `لم تستخدم ميزة (${feat.name}) منذ (${timeAgo.label}). جرّبها الآن وتابع وردك الإيماني.`;
    let buttonLabel = `فتح (${feat.name})`;
    const badgeText = `منذ ${timeAgo.label}`;
    const iconName = feat.iconName;

    if (feat.id === 'quran') {
      nudgeTitle = 'الورد القرآني والتلاوة';
      nudgeMessage = `لم تسجل قراءة القرآن الكريم منذ (${timeAgo.label}). ابدأ الآن بتسجيل صفحات وردك اليومي.`;
      buttonLabel = 'تسجيل صفحات القرآن';
    } else if (feat.id === 'adhkar') {
      nudgeTitle = 'حصن المسلم والمسبحة اللمسية';
      nudgeMessage = `لم تستخدم المسبحة والأذكار منذ (${timeAgo.label}). خصص دقيقتين لختم ورد أذكار اليوم.`;
      buttonLabel = 'فتح المسبحة والأذكار';
    } else if (feat.id === 'khushu') {
      nudgeTitle = 'قيام الليل وحاسبة السحر';
      nudgeMessage = `لم تسجل صلاة القيام أو حساب الثلث الأخير منذ (${timeAgo.label}). احسب وقت السحر ووثّق الوتر والتهجد.`;
      buttonLabel = 'حساب ثلث الليل والقيام';
    } else if (feat.id === 'fasting') {
      nudgeTitle = 'صيام التطوع والأيام البيض';
      nudgeMessage = `لم تتفقد تقويم الصيام والأيام البيض منذ (${timeAgo.label}). استعرض أيام الصيام المستحبة ووثق صيامك.`;
      buttonLabel = 'استعراض تقويم الصيام';
    } else if (feat.id === 'salah') {
      nudgeTitle = 'سجل السنن الرواتب والفوائت';
      nudgeMessage = `لم تسجل السنن الرواتب والفوائت منذ (${timeAgo.label}). افتح سجل الصلاة لتوثيق الـ ١٢ ركعة راتبة.`;
      buttonLabel = 'فتح سجل السنن والفوائت';
    } else if (feat.id === 'widgets') {
      nudgeTitle = 'مصمم الودجت والخلفيات';
      nudgeMessage = `لم تخصص ودجت الشاشة أو الخلفيات منذ (${timeAgo.label}). صمّم ودجت إسلامياً لهاتفك الآن.`;
      buttonLabel = 'تصميم الودجت والخلفيات';
    } else if (feat.id === 'qibla') {
      nudgeTitle = 'بوصلة القبلة الفلكية';
      nudgeMessage = `لم تفتح بوصلة القبلة منذ (${timeAgo.label}). تحقق من اتجاه القبلة الدقيق لموقعك الحالي.`;
      buttonLabel = 'تحديد اتجاه القبلة';
    } else if (feat.id === 'alarms') {
      nudgeTitle = 'تنبيهات العبادات والمؤذنين';
      nudgeMessage = `لم تراجع تنبيهات العبادات والأذان منذ (${timeAgo.label}). خصص أصوات المؤذنين ومنبه الضحى.`;
      buttonLabel = 'تخصيص منبهات الأذان والعبادات';
    } else if (feat.id === 'calendar') {
      nudgeTitle = 'التقويم الهجري والمناسبات';
      nudgeMessage = `لم تستعرض النتيجة الهجرية والمناسبات منذ (${timeAgo.label}). تفقّد الأيام الفاضلة للشهر الحالي.`;
      buttonLabel = 'استعراض التقويم الهجري';
    } else if (feat.id === 'friday') {
      nudgeTitle = 'وضع الجمعة وسورة الكهف';
      nudgeMessage = `لم تفتح صفحة سنن يوم الجمعة وسورة الكهف منذ (${timeAgo.label}). احرص على قراءة سورة الكهف والصلاة على النبي ﷺ.`;
      buttonLabel = 'سورة الكهف وسنن الجمعة';
    }

    nudges.push({
      feature: feat,
      nudgeTitle,
      nudgeMessage,
      buttonLabel,
      targetTab: feat.id,
      badgeText,
      iconName,
    });
  });

  return nudges;
}

export function getSpiritualRecommendations(): {
  title: string;
  text: string;
  actionTab: string;
  type: 'success' | 'warning' | 'tip';
}[] {
  const summary = getAnalyticsForPeriod('weekly');
  const tips: { title: string; text: string; actionTab: string; type: 'success' | 'warning' | 'tip' }[] = [];

  const adhkarItem = summary.find((s) => s.feature.id === 'adhkar');
  const salahItem = summary.find((s) => s.feature.id === 'salah');
  const quranItem = summary.find((s) => s.feature.id === 'quran');
  const khushuItem = summary.find((s) => s.feature.id === 'khushu');
  const fastingItem = summary.find((s) => s.feature.id === 'fasting');

  if (adhkarItem && adhkarItem.usageCount > 0 && adhkarItem.completionCount === 0) {
    tips.push({
      title: 'إتمام الأذكار بالكامل',
      text: 'تتصفح الأذكار بانتظام، لكن لم تسجل إتمامها كاملاً بعد. جرّب المسبحة اللمسية لإنجاز الورد اليومي.',
      actionTab: 'adhkar',
      type: 'warning',
    });
  } else if (adhkarItem && adhkarItem.completionCount >= 3) {
    tips.push({
      title: 'مداومة ممتازة على الأذكار',
      text: 'أتممت ورد الأذكار كاملاً أكثر من ٣ مرات هذا الأسبوع. استمر على هذا الحصن المنيع.',
      actionTab: 'adhkar',
      type: 'success',
    });
  }

  if (salahItem && salahItem.completionRate < 50) {
    tips.push({
      title: 'السنن الرواتب والفرائض',
      text: 'حافظ على توثيق السنن الرواتب (١٢ ركعة) مع كل صلاة يومياً.',
      actionTab: 'salah',
      type: 'tip',
    });
  }

  if (!khushuItem || khushuItem.usageCount === 0) {
    tips.push({
      title: 'شرف المؤمن قيام الليل',
      text: 'لم تسجل قيام الليل هذا الأسبوع. جرّب حاسبة الثلث الأخير وركعتين في السحر.',
      actionTab: 'khushu',
      type: 'tip',
    });
  }

  if (quranItem && quranItem.completionCount === 0) {
    tips.push({
      title: 'الورد القرآني اليومي',
      text: 'خصص ١٠ دقائق يومياً لإتمام وردك وتوثيق الختمة القرآنية.',
      actionTab: 'quran',
      type: 'tip',
    });
  }

  if (fastingItem && fastingItem.usageCount === 0) {
    tips.push({
      title: 'صيام التطوع والأيام البيض',
      text: 'تفقد مواعيد الأيام البيض للشهر الحالي واستعد لصيام الإثنين والخميس.',
      actionTab: 'fasting',
      type: 'tip',
    });
  }

  return tips.slice(0, 3);
}

export const getSmartNudges = getSmartFeatureNudges;
