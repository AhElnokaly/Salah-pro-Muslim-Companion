import React from 'react';
import { Bell, MapPin, ChevronLeft, Calendar, Compass, X } from 'lucide-react';
import { PrayerName, DailyPrayerLogs, DashboardTab, QuranKhatma, AppSettings } from '../../types';
import GettingStartedChecklist from '../GettingStartedChecklist';
import SacredHoursBanner from '../SacredHoursBanner';
import { subtractDays, formatDateKey } from '../../utils/prayerDayBoundary';
import { safeSetItem, safeGetItem } from '../../utils/storage';

interface DashboardBannersProps {
  now: Date;
  todayStr: string;
  prayerLogs: Record<string, DailyPrayerLogs>;
  getArabicPrayerName: (p: PrayerName, date?: Date) => string;
  setActiveTab?: (tab: DashboardTab) => void;
  locationToast: { msg: string; type: 'success' | 'error' } | null;
  setLocationToast: (toast: { msg: string; type: 'success' | 'error' } | null) => void;
  dhikrLogs?: Record<string, number>;
  khatmat?: QuranKhatma[];
  dismissedTravelBanner: boolean;
  setDismissedTravelBanner: (dismissed: boolean) => void;
  needsBackup: boolean;
  dismissedBackupBanner: boolean;
  setDismissedBackupBanner: (dismissed: boolean) => void;
  handleExportBackup: () => void;
  hijri: { day: number; month: number; year: number; monthName?: string };
  times: Record<string, string>;
  currentStyle: string;
  dashboardSections: { sacredHours?: boolean; [key: string]: boolean | undefined };
  settings?: AppSettings;
  onOpenHijriAdjust?: () => void;
  hideStandaloneActionBanners?: boolean;
}

export const DashboardBanners: React.FC<DashboardBannersProps> = ({
  now,
  todayStr,
  prayerLogs,
  getArabicPrayerName,
  setActiveTab,
  locationToast,
  setLocationToast,
  dhikrLogs,
  khatmat,
  dismissedTravelBanner,
  setDismissedTravelBanner,
  needsBackup,
  dismissedBackupBanner,
  setDismissedBackupBanner,
  handleExportBackup,
  hijri,
  times,
  currentStyle,
  dashboardSections,
  settings,
  onOpenHijriAdjust,
  hideStandaloneActionBanners = true,
}) => {
  const yesterdayDate = subtractDays(now, 1);
  const yesterdayStr = formatDateKey(yesterdayDate);
  const yesterdayLogs = prayerLogs[yesterdayStr] || {};
  const fiveDaily: PrayerName[] = ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];

  const missingPrayers = fiveDaily.filter(p => {
    const status = yesterdayLogs[p]?.status;
    return !status || status === 'not_yet' || status === 'future';
  });

  const bannerTitle = missingPrayers.length === 1
    ? `هل نسيت تسجيل صلاة ${getArabicPrayerName(missingPrayers[0], yesterdayDate)}؟`
    : 'هل نسيت تسجيل صلوات اليوم السابق؟';

  let installedAt = typeof window !== 'undefined' ? safeGetItem('salah_installed_at') : null;
  if (!installedAt && typeof window !== 'undefined') {
    installedAt = Date.now().toString();
    safeSetItem('salah_installed_at', installedAt);
  }
  const daysSinceInstalled = installedAt ? (Date.now() - Number(installedAt)) / (1000 * 60 * 60 * 24) : 0;
  const showChecklist = daysSinceInstalled <= 7;

  // Check if Hijri Month Start / Season verification banner should be shown
  const isHijriNotificationEnabled = settings?.notifyHijriMonthStart !== false;
  const isMonthBoundary = hijri.day >= 29 || hijri.day <= 2;
  
  // Storage key for dismissal of this month's transition
  const hijriDismissKey = `salah_dismissed_hijri_banner_${hijri.year}_${hijri.month}_${hijri.day <= 2 ? 'start' : 'end'}`;
  const [dismissedHijriBanner, setDismissedHijriBanner] = React.useState<boolean>(() => {
    return safeGetItem(hijriDismissKey) === 'true';
  });

  // Determine seasonal message
  let seasonalInfo: { title: string; desc: string; badge: string; isMajor: boolean } | null = null;
  if (isHijriNotificationEnabled && isMonthBoundary && !dismissedHijriBanner) {
    // Ramadan transition (end of Shaban or beginning of Ramadan)
    if ((hijri.month === 8 && hijri.day >= 29) || (hijri.month === 9 && hijri.day <= 2)) {
      seasonalInfo = {
        title: hijri.month === 8 ? 'ترقب هلال شهر رمضان المبارك' : 'مبارك عليكم شهر رمضان المبارك',
        desc: 'هل ثبتت رؤية الهلال في بلدك؟ تأكد من مطابقة تاريخك الهجري مع الرؤية الشرعية لضبط الصيام والقيام.',
        badge: 'موسم مبارك',
        isMajor: true,
      };
    }
    // Eid al-Fitr transition (end of Ramadan or beginning of Shawwal)
    else if ((hijri.month === 9 && hijri.day >= 29) || (hijri.month === 10 && hijri.day <= 2)) {
      seasonalInfo = {
        title: hijri.month === 9 ? 'ترقب هلال شهر شوال وعيد الفطر' : 'عيد فطر مبارك وتقبل الله طاعتكم',
        desc: 'هل أُعلنت رؤية هلال شوال في منطقتك؟ اضبط التاريخ بدقة لثبوت يوم العيد وإخراج زكاة الفطر.',
        badge: 'عيد الفطر',
        isMajor: true,
      };
    }
    // Dhu al-Hijjah / Hajj & Arafah transition (end of Dhu al-Qadah or beginning of Dhu al-Hijjah)
    else if ((hijri.month === 11 && hijri.day >= 29) || (hijri.month === 12 && hijri.day <= 2)) {
      seasonalInfo = {
        title: hijri.month === 11 ? 'ترقب هلال شهر ذي الحجة والعشر الأوائل' : 'أهلاً بالعشر الأوائل من ذي الحجة',
        desc: 'اضبط التاريخ الهجري لضمان موافقة صيام التسع ويوم عرفة والأضحى لإعلان بلدك الشرعي.',
        badge: 'عشر ذي الحجة',
        isMajor: true,
      };
    }
    // Muharram / New Hijri Year
    else if ((hijri.month === 12 && hijri.day >= 29) || (hijri.month === 1 && hijri.day <= 2)) {
      seasonalInfo = {
        title: 'إطلالة العام الهجري الجديد',
        desc: 'بداية شهر محرم الحرام، تحقق من توافق تقويمك مع إعلان الرؤية الشرعية وصيام عاشوراء.',
        badge: 'رأس السنة الهجرية',
        isMajor: true,
      };
    }
    // Other months regular start
    else {
      seasonalInfo = {
        title: `ثبوت هلال شهر ${hijri.monthName || 'الهجري الجديد'}`,
        desc: 'هل ترغب بالتحقق من مطابقة التاريخ مع رؤية الهلال المحلية في بلدك؟',
        badge: 'بداية الشهر',
        isMajor: false,
      };
    }
  }

  return (
    <>
      {/* Smart Hijri Month Transition & Season Verification Banner */}
      {seasonalInfo && (
        <div
          id="hijri-month-transition-banner"
          className="w-full bg-surface-card border border-info/35 rounded-card p-3 sm:p-3.5 flex items-center justify-between gap-3 shadow-sm transition-colors"
        >
          <div className="flex items-start gap-2.5 min-w-0">
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-row bg-info/15 text-info flex items-center justify-center shrink-0 mt-0.5">
              <Calendar className="w-4 h-4" />
            </div>
            <div className="space-y-0.5 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <p className="text-xs sm:text-sm font-bold text-text-primary leading-snug">
                  {seasonalInfo.title}
                </p>
                <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-info/15 text-info border border-info/30">
                  {seasonalInfo.badge}
                </span>
              </div>
              <p className="text-[11px] sm:text-xs text-text-secondary font-medium leading-relaxed">
                {seasonalInfo.desc}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              id="adjust-hijri-from-banner-btn"
              type="button"
              onClick={() => {
                if (onOpenHijriAdjust) {
                  onOpenHijriAdjust();
                } else {
                  window.dispatchEvent(new CustomEvent('open-hijri-adjust'));
                }
              }}
              className="py-1.5 px-3 bg-info hover:bg-info/90 text-surface-page font-semibold text-xs rounded-xl transition-colors cursor-pointer flex items-center gap-1 whitespace-nowrap"
            >
              <span>اضبط التاريخ</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setDismissedHijriBanner(true);
                safeSetItem(hijriDismissKey, 'true');
              }}
              title="إغلاق التنبيه لهذا الشهر"
              aria-label="إغلاق تنبيه التاريخ الهجري"
              className="text-xs text-text-muted hover:text-text-primary p-1.5 rounded-lg transition-colors cursor-pointer"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}
      {/* Yesterday's Unlogged Obligatory Prayers Notice Banner */}
      {missingPrayers.length > 0 && !hideStandaloneActionBanners && (
        <div 
          id="yesterday-unlogged-prayers-banner"
          className="w-full bg-surface-card border border-gold/35 rounded-card p-3 sm:p-3.5 flex items-center justify-between gap-3 shadow-sm text-right transition-colors"
        >
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-row bg-gold/15 text-gold flex items-center justify-center shrink-0">
              <Bell className="w-4 h-4" />
            </div>
            <p className="text-xs sm:text-sm font-bold text-text-primary leading-snug truncate">
              {bannerTitle}
            </p>
          </div>
          <button
            type="button"
            id="btn-log-yesterday-prayers"
            onClick={() => {
              if (setActiveTab) {
                setActiveTab('salah');
                window.dispatchEvent(new CustomEvent('open-prayer-worship-yesterday'));
              }
            }}
            className="py-1.5 px-3 bg-gold hover:bg-gold/90 text-surface-page font-semibold text-xs rounded-xl shrink-0 cursor-pointer transition-colors flex items-center gap-1"
          >
            <span>سجّلها الآن</span>
            <ChevronLeft className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Location GPS Sync Toast Notification Banner */}
      {locationToast && (
        <div className={`p-3.5 rounded-card text-xs font-semibold shadow-sm flex items-center justify-between gap-3 border bg-surface-card transition-colors ${
          locationToast.type === 'success'
            ? 'border-accent/35 text-accent-text'
            : 'border-danger/35 text-danger'
        }`}>
          <div className="flex items-center gap-2">
            <MapPin className="w-4 h-4 shrink-0" />
            <span>{locationToast.msg}</span>
          </div>
          <button
            type="button"
            onClick={() => setLocationToast(null)}
            aria-label="إغلاق إشعار الموقع الجغرافي"
            className="text-xs text-text-muted hover:text-text-primary p-1 cursor-pointer shrink-0"
          >
            <X className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      )}

      {/* Progressive Onboarding Dashboard Checklist (Auto-hides after 7 days) */}
      {showChecklist && (
        <GettingStartedChecklist
          hasLoggedPrayer={Object.keys(prayerLogs).some(k => Object.values((prayerLogs[k] || {}) as DailyPrayerLogs).some(p => p && (p.status === 'A' || p.status === 'B')))}
          hasUsedTasbih={Object.keys(dhikrLogs || {}).length > 0}
          hasVisitedQibla={safeGetItem('salah_visited_qibla') === 'true'}
          hasStartedKhatma={(khatmat || []).length > 0}
          onNavigateTab={(tab) => setActiveTab && setActiveTab(tab as DashboardTab)}
        />
      )}

      {/* Travel Mode Info Banner */}
      {!dismissedTravelBanner && !hideStandaloneActionBanners && (
        <div className="bg-surface-card border border-gold/35 rounded-card p-3.5 flex items-center justify-between gap-3 text-xs font-semibold text-text-primary shadow-sm">
          <div className="flex items-center gap-2.5">
            <span className="w-7 h-7 rounded-lg bg-gold/15 text-gold flex items-center justify-center shrink-0">
              <Compass className="w-4 h-4" aria-hidden="true" />
            </span>
            <span className="text-text-secondary">في سفر أو تنقل؟ يجوز لك قصر الصلاة الرباعية وجمعها رخصةً وتيسيراً.</span>
          </div>
          <button
            onClick={() => {
              safeSetItem('salah_dismissed_travel_banner', todayStr);
              setDismissedTravelBanner(true);
            }}
            className="text-[11px] bg-surface-raised hover:bg-line/50 border border-line text-text-primary px-3 py-1 rounded-xl transition-colors shrink-0 cursor-pointer"
          >
            لا تذكرني اليوم
          </button>
        </div>
      )}

      {/* Backup Reminder Banner */}
      {needsBackup && !dismissedBackupBanner && !hideStandaloneActionBanners && (
        <div className="bg-surface-card border border-info/35 rounded-card p-3.5 flex items-center justify-between gap-3 text-xs font-semibold text-text-primary">
          <div className="flex items-center gap-2.5">
            <span>لم تُنشئ نسخة احتياطية من سجل عباداتك منذ فترة — احمِ بياناتك.</span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleExportBackup}
              className="text-[11px] bg-info text-surface-page hover:bg-info/90 px-3 py-1 rounded-xl font-semibold transition-colors cursor-pointer"
            >
              نسخة احتياطية
            </button>
            <button
              type="button"
              onClick={() => setDismissedBackupBanner(true)}
              aria-label="إغلاق تنبيه النسخ الاحتياطي"
              className="text-[11px] text-text-muted hover:text-text-primary p-1 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      {/* Last 10 Days of Ramadan Focus Card */}
      {hijri.month === 9 && hijri.day >= 21 && (
        <div className="bg-surface-card p-4 rounded-card border border-gold/35 space-y-2 shadow-sm">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <h3 className="text-xs sm:text-sm font-bold text-gold-text">العشر الأواخر من رمضان المبارك</h3>
            </div>
            {hijri.day % 2 === 1 && (
              <span className="bg-gold text-surface-page text-[11px] font-bold px-2.5 py-0.5 rounded-full">
                ليلة مرجوة
              </span>
            )}
          </div>
          <p className="text-xs text-text-secondary font-medium leading-relaxed">
            {hijri.day % 2 === 1
              ? 'هذه الليلة من الليالي الوترية المرجوة لليلة القدر المباركة — أكثر من الدعاء "اللهم إنك عفو تحب العفو فاعف عني" والقيام.'
              : 'شمر واجتهد في قيام الليل والطاعات ففي هذه الليالي المباركة ليلة القدر خير من ألف شهر.'}
          </p>
        </div>
      )}

      {/* Sacred Hours Banner */}
      {dashboardSections.sacredHours && (
        <SacredHoursBanner
          prayerTimes={times}
          now={now}
          onNavigateTab={(tab) => setActiveTab && setActiveTab(tab as DashboardTab)}
          appStyle={currentStyle}
        />
      )}
    </>
  );
};
