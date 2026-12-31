import React, { useState, useEffect } from 'react';
import { Sparkles, Moon, Sun, AlertTriangle, Clock, ArrowLeft, HeartHandshake } from 'lucide-react';
import { PrayerTimes } from '../types';
import { toArabicNumbers } from '../utils/hijri';
import { parseTimeToMinutes } from '../utils/prayerCalc';
import { getProhibitedPrayerWindows } from '../utils/prohibitedPrayerWindows';
import bannerBackdrop from '../assets/images/mosque_banner.jpg';

interface SacredHoursBannerProps {
  prayerTimes?: PrayerTimes;
  now: Date;
  onNavigateTab: (tab: string) => void;
  appStyle?: string;
}

export default function SacredHoursBanner({
  prayerTimes,
  now,
  onNavigateTab,
  appStyle = 'default'
}: SacredHoursBannerProps) {
  const [activeHourType, setActiveHourType] = useState<
    'qiyam' | 'friday_response' | 'athan_iqama' | 'forbidden' | 'normal'
  >('normal');
  const [hourDetails, setHourDetails] = useState<{
    title: string;
    subtitle: string;
    badgeText: string;
    actionText?: string;
    actionTab?: string;
    theme: 'indigo' | 'amber' | 'emerald' | 'rose';
    icon: string;
  } | null>(null);

  useEffect(() => {
    if (!prayerTimes) {
      setHourDetails(null);
      return;
    }

    const currentMs = now.getTime();
    const day = now.getDay(); // 0 = Sun, 5 = Fri

    // Parse prayer date objects for today
    const parseTime = (timeStr: string) => {
      if (!timeStr) return null;
      const totalMins = parseTimeToMinutes(timeStr);
      const d = new Date(now);
      d.setHours(Math.floor(totalMins / 60), totalMins % 60, 0, 0);
      return d;
    };

    const fajrDate = parseTime(prayerTimes.Fajr);
    const sunriseDate = parseTime(prayerTimes.Sunrise);
    const dhuhrDate = parseTime(prayerTimes.Dhuhr);
    const asrDate = parseTime(prayerTimes.Asr);
    const maghribDate = parseTime(prayerTimes.Maghrib);
    const ishaDate = parseTime(prayerTimes.Isha);

    if (!fajrDate || !maghribDate || !sunriseDate || !dhuhrDate || !asrDate) {
      return;
    }

    // 1. Calculate 3rd Night (الثلth الأخير من الليل)
    // Night is from Maghrib to Fajr (next morning)
    let nightStart = maghribDate.getTime();
    let nightEnd = fajrDate.getTime();
    if (currentMs < fajrDate.getTime()) {
      // It's early morning before Fajr, night started yesterday Maghrib
      nightStart = maghribDate.getTime() - 24 * 60 * 60 * 1000;
    } else if (currentMs > maghribDate.getTime()) {
      // It's late evening after Maghrib, night ends tomorrow Fajr
      nightEnd = fajrDate.getTime() + 24 * 60 * 60 * 1000;
    }

    const nightDuration = nightEnd - nightStart;
    const thirdNightStartMs = nightEnd - nightDuration / 3;

    const isInThirdNight = currentMs >= thirdNightStartMs && currentMs < nightEnd;

    // 2. Check Forbidden Nafl Times via shared pure utility (أوقات النهي الشرعي عن النافلة)
    const { activeWindow: activeProhibited } = getProhibitedPrayerWindows(prayerTimes, now);

    // 3. Friday Hour of Acceptance (ساعة الاستجابة يوم الجمعة)
    const isFridayAsrWindow = day === 5 && currentMs >= asrDate.getTime() && currentMs < maghribDate.getTime();

    // 4. Inter-Athan-Iqama window (20 mins after any Fard Athan)
    const isAthanIqamaWindow =
      (currentMs >= fajrDate.getTime() && currentMs < fajrDate.getTime() + 20 * 60 * 1000) ||
      (currentMs >= dhuhrDate.getTime() && currentMs < dhuhrDate.getTime() + 20 * 60 * 1000) ||
      (currentMs >= asrDate.getTime() && currentMs < asrDate.getTime() + 20 * 60 * 1000) ||
      (currentMs >= maghribDate.getTime() && currentMs < maghribDate.getTime() + 20 * 60 * 1000) ||
      (ishaDate && currentMs >= ishaDate.getTime() && currentMs < ishaDate.getTime() + 20 * 60 * 1000);

    // Set Priority Banner
    if (isInThirdNight) {
      setActiveHourType('qiyam');
      setHourDetails({
        title: 'الثلث الأخير من الليل قائم الآن',
        subtitle: 'يتنزل ربنا تبارك وتعالى إلى السماء الدنيا ويقول: هل من داعٍ فأستجيب له؟',
        badgeText: 'ساعة استجابة واستغفار',
        actionText: 'سجل صلاة التهجد والوتر',
        actionTab: 'khushu',
        theme: 'indigo',
        icon: 'qiyam'
      });
    } else if (isFridayAsrWindow) {
      setActiveHourType('friday_response');
      setHourDetails({
        title: 'ساعة الاستجابة يوم الجمعة',
        subtitle: 'فيه ساعة لا يوافقها عبد مسلم يدعو الله إلا أعطاه إياه، أكثِر من الدعاء والصلاة على النبي ﷺ',
        badgeText: 'ساعة استجابة الجمعة',
        actionText: 'أدعية وأذكار الجمعة',
        actionTab: 'adhkar',
        theme: 'amber',
        icon: 'friday_response'
      });
    } else if (activeProhibited) {
      setActiveHourType('forbidden');
      setHourDetails({
        title: activeProhibited.title,
        subtitle: activeProhibited.subtitle,
        badgeText: activeProhibited.badgeText,
        actionText: activeProhibited.actionText,
        actionTab: activeProhibited.actionTab,
        theme: 'rose',
        icon: activeProhibited.id
      });
    } else if (isAthanIqamaWindow) {
      setActiveHourType('athan_iqama');
      setHourDetails({
        title: 'بين الأذان والإقامة',
        subtitle: 'قال رسول الله ﷺ: «الدُّعَاءُ لا يُرَدُّ بَيْنَ الأَذَانِ وَالإِقَامَةِ»، اغتنم هذه الدقائق بالدعاء.',
        badgeText: 'نافذة استجابة الدعاء',
        actionText: 'افتح أدعية الكتاب والسنة',
        actionTab: 'adhkar',
        theme: 'emerald',
        icon: 'athan_iqama'
      });
    } else {
      setActiveHourType('normal');
      setHourDetails(null);
    }
  }, [prayerTimes, now]);

  if (!hourDetails) return null;

  const themeStyles = {
    indigo: {
      border: 'border-info/35',
      badge: 'bg-info/15 text-info border-info/30',
      iconWrap: 'bg-info/15 text-info',
      btn: 'bg-info hover:bg-info/90 text-surface-page',
      IconComp: Moon,
    },
    amber: {
      border: 'border-gold/35',
      badge: 'bg-gold/15 text-gold-text border-gold/30',
      iconWrap: 'bg-gold/15 text-gold',
      btn: 'bg-gold hover:bg-gold/90 text-surface-page',
      IconComp: Sparkles,
    },
    emerald: {
      border: 'border-accent/35',
      badge: 'bg-accent/15 text-accent-text border-accent/30',
      iconWrap: 'bg-accent/15 text-accent',
      btn: 'bg-accent hover:bg-accent/90 text-surface-page',
      IconComp: HeartHandshake,
    },
    rose: {
      border: 'border-danger/35',
      badge: 'bg-danger/15 text-danger border-danger/30',
      iconWrap: 'bg-danger/15 text-danger',
      btn: 'bg-danger hover:bg-danger/90 text-surface-page',
      IconComp: AlertTriangle,
    },
  }[hourDetails.theme];

  const IconComp = themeStyles.IconComp;

  return (
    <div
      className={`p-4 rounded-card border bg-surface-card text-text-primary shadow-sm transition-colors duration-300 relative overflow-hidden ${themeStyles.border}`}
      dir="rtl"
    >
      {/* Ambient Mosque Night Sky Background */}
      <div className="absolute inset-0 select-none opacity-10 dark:opacity-15 pointer-events-none overflow-hidden shrink-0">
        <img
          src={bannerBackdrop}
          alt="Sacred Hours Mosque"
          className="w-full h-full object-cover object-bottom shrink-0"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-surface-card/90 via-surface-card/65 to-surface-card/90" />
      </div>

      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 relative z-10">
        <div className="space-y-1.5 flex-1">
          <div className="flex items-center gap-2 flex-wrap">
            <span className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${themeStyles.iconWrap}`}>
              <IconComp className="w-4 h-4" />
            </span>
            <span className="text-sm font-bold text-text-primary">{hourDetails.title}</span>
            <span className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${themeStyles.badge}`}>
              {hourDetails.badgeText}
            </span>
          </div>
          <p className="text-xs text-text-secondary font-medium leading-relaxed max-w-2xl">
            {hourDetails.subtitle}
          </p>
        </div>

        {hourDetails.actionText && hourDetails.actionTab && (
          <button
            type="button"
            onClick={() => onNavigateTab(hourDetails.actionTab!)}
            className={`shrink-0 px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer flex items-center gap-1.5 ${themeStyles.btn}`}
          >
            <span>{hourDetails.actionText}</span>
            <ArrowLeft className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
    </div>
  );
}
