/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  Check,
  SlidersHorizontal,
  Lightbulb,
  ChevronUp,
  ChevronDown,
  LayoutGrid,
  Moon,
  Download,
} from 'lucide-react';
import { getMoonPhaseInfo } from '../utils/moonPhase';
import { AppSettings, DailyPrayerLogs, FastingLog, PrayerTimes } from '../types';
import type { NativeWidgetKind } from '../services/athanAlarmPlugin';
import WidgetControls from './widgets/WidgetControls';
import { WidgetSimulatorHeader } from './widgets/WidgetSimulatorHeader';
import { AndroidWidgetsShowcase } from './widgets/AndroidWidgetsShowcase';
import { useWidgetSimulatorLogic, WALLPAPERS } from './widgets/useWidgetSimulatorLogic';

export { getMoonPhaseInfo };

interface WidgetSimulatorProps {
  prayerTimes: PrayerTimes | Record<string, string>;
  settings: AppSettings;
  setSettings?: React.Dispatch<React.SetStateAction<AppSettings>>;
  prayerLogs?: Record<string, DailyPrayerLogs>;
  setPrayerLogs?: React.Dispatch<React.SetStateAction<Record<string, DailyPrayerLogs>>>;
  dhikrLogs?: Record<string, Record<string, number>>;
  setDhikrLogs?: React.Dispatch<React.SetStateAction<Record<string, Record<string, number>>>>;
  fastingLogs?: Record<string, FastingLog>;
  setFastingLogs?: React.Dispatch<React.SetStateAction<Record<string, FastingLog>>>;
  currentPrayer?: string;
  nextPrayer?: string;
  timeRemainingStr?: string;
  hijri?: {
    day: number;
    month: number;
    year: number;
    monthName: string;
    fullString: string;
  };
  dayNameArabic?: string;
  gregorianStr?: string;
}

export default function WidgetSimulator({
  prayerTimes,
  settings,
  setSettings,
  prayerLogs,
  setPrayerLogs,
  dhikrLogs,
  setDhikrLogs,
  fastingLogs,
  setFastingLogs,
  currentPrayer = 'Dhuhr',
  nextPrayer = 'Asr',
  timeRemainingStr = '02:15:30',
  hijri,
  dayNameArabic = 'الجمعة',
  gregorianStr = '١٧ يوليو ٢٠٢٦',
}: WidgetSimulatorProps) {
  const [viewMode, setViewMode] = useState<'showcase' | 'studio' | 'ramadan'>('showcase');
  const [showGuide, setShowGuide] = useState<boolean>(false);
  const [customWallpaperUrl, setCustomWallpaperUrl] = useState<string | null>(null);
  const [ramadanStudioBg, setRamadanStudioBg] = useState<string>('#0d4b37');

  const ramadanStudioUrl = (() => {
    const params = new URLSearchParams();
    if (settings.cityName && settings.cityName !== 'مواقيت الصلاة') {
      params.set('city', settings.cityName);
    }
    const clampedOffset = Math.max(-1, Math.min(1, Math.round(settings.hijriOffset || 0)));
    params.set('offset', String(clampedOffset));
    if (ramadanStudioBg) params.set('bg', ramadanStudioBg);
    return `./ramadan-widget.html?${params.toString()}`;
  })();

  const logic = useWidgetSimulatorLogic({
    prayerTimes,
    settings,
    setSettings,
    prayerLogs,
    setPrayerLogs,
    dhikrLogs,
    setDhikrLogs,
    currentPrayer,
    nextPrayer,
    timeRemainingStr,
    hijri,
    dayNameArabic,
    gregorianStr,
    onPinFallbackGuide: () => setShowGuide(true),
  });

  const handleOpenStudioFromShowcase = (kind: NativeWidgetKind) => {
    // Non-destructive: keep user's saved toggles intact and just select target widget
    logic.setActiveNativeWidget(kind);
    setViewMode('studio');
  };

  return (
    <div
      id="widget-simulator-section"
      className="rounded-[var(--radius-card)] border border-line bg-surface-card text-text-primary transition-colors relative overflow-hidden"
      dir="rtl"
    >
      {/* Status Banner */}
      {logic.showToast && (
        <div className="absolute top-4 inset-x-4 z-50 bg-accent text-white font-bold text-xs py-3 px-4 rounded-[var(--radius-row)] shadow-lg flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <Check className="w-4 h-4 shrink-0" />
            <p className="text-right leading-relaxed">{logic.toastMessage}</p>
          </div>
          <button
            type="button"
            onClick={() => logic.setShowToast(false)}
            className="text-white hover:opacity-90 text-xs font-bold bg-black/15 px-2.5 py-1 rounded-lg shrink-0 cursor-pointer whitespace-nowrap"
          >
            حسناً
          </button>
        </div>
      )}

      {/* Header Panel */}
      <WidgetSimulatorHeader
        isFaithBright={logic.isFaithBright}
        wallpapers={WALLPAPERS}
        activeWallpaper={logic.activeWallpaper}
        onSelectWallpaper={logic.setActiveWallpaper}
        customWallpaperUrl={customWallpaperUrl}
        onUploadCustomWallpaper={setCustomWallpaperUrl}
        onClearCustomWallpaper={() => setCustomWallpaperUrl(null)}
        saveState={logic.saveState}
      />

      {/* TOP MODE SWITCHER */}
      <div className="px-4 sm:px-5 pt-3.5 pb-3 border-b border-line bg-surface-raised/35">
        <div className="flex flex-wrap sm:flex-nowrap items-center gap-1.5 p-1 bg-surface-raised rounded-[var(--radius-row)] border border-line max-w-2xl mx-auto">
          <button
            type="button"
            onClick={() => setViewMode('showcase')}
            className={`flex-1 min-h-10 py-2 px-3 rounded-lg text-xs font-extrabold transition-colors flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 ${
              viewMode === 'showcase'
                ? 'bg-accent text-white shadow-sm'
                : 'text-text-secondary hover:text-text-primary'
            }`}
          >
            <LayoutGrid className="w-3.5 h-3.5 shrink-0" />
            <span>معرض الويدجيتات المحدثة</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode('studio')}
            className={`flex-1 min-h-10 py-2 px-3 rounded-lg text-xs font-extrabold transition-colors flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 ${
              viewMode === 'studio'
                ? 'bg-accent text-white shadow-sm'
                : 'text-text-secondary hover:text-text-primary'
            }`}
          >
            <SlidersHorizontal className="w-3.5 h-3.5 shrink-0" />
            <span>تخصيص المحتوى والثيم</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode('ramadan')}
            className={`flex-1 min-h-10 py-2 px-3 rounded-lg text-xs font-extrabold transition-colors flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 ${
              viewMode === 'ramadan'
                ? 'bg-accent text-white shadow-sm'
                : 'text-text-secondary hover:text-text-primary'
            }`}
          >
            <Moon className="w-3.5 h-3.5 shrink-0" />
            <span>ويدجيت رمضان</span>
          </button>
        </div>
      </div>

      {viewMode === 'ramadan' ? (
        <div className="p-4 sm:p-5 space-y-3">
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <p className="text-xs font-bold text-text-secondary">
              ملف HTML مستقل يعمل دون إنترنت مع إمساكية 1448 هـ للمحافظات المصرية، وتصدير PNG وكود التشغيل.
            </p>
            <a
              href="./ramadan-widget.html"
              download="ramadan-widget.html"
              className="inline-flex items-center gap-1.5 min-h-9 px-3.5 rounded-lg bg-accent text-white text-xs font-bold hover:opacity-95 transition-opacity whitespace-nowrap shrink-0"
            >
              <Download className="w-3.5 h-3.5 shrink-0" />
              <span>تحميل ملف HTML</span>
            </a>
          </div>
          <div className="w-full rounded-[var(--radius-row)] border border-line overflow-hidden bg-[#f3f1ec]">
            <iframe
              key={ramadanStudioUrl}
              src={ramadanStudioUrl}
              title="ويدجيت العد التنازلي لرمضان"
              className="w-full border-0 min-h-[780px]"
            />
          </div>
        </div>
      ) : viewMode === 'showcase' ? (
        <AndroidWidgetsShowcase
          currentWallpaper={logic.currentWallpaper}
          customWallpaperUrl={customWallpaperUrl}
          widgetTheme={logic.widgetTheme}
          setWidgetTheme={logic.setWidgetTheme}
          getWidgetThemeClass={logic.getWidgetThemeClass}
          internalTime={logic.internalTime}
          prayerTimes={prayerTimes}
          currentPrayer={currentPrayer}
          nextPrayer={nextPrayer}
          timeRemainingStr={timeRemainingStr}
          getFormattedTimeRemaining={logic.getFormattedTimeRemaining}
          getChronometerClock={logic.getChronometerClock}
          getPrayerProgressPercent={logic.getPrayerProgressPercent}
          getArabicName={logic.getArabicName}
          currentDayDigit={logic.currentDayDigit}
          currentMonthName={logic.currentMonthName}
          currentYear={logic.currentYear}
          dayNameArabic={dayNameArabic}
          settings={settings}
          subhaCount={logic.subhaCount}
          setSubhaCount={logic.setSubhaCount}
          currentDhikrText={logic.currentDhikrText}
          adhkarPeriodLabel={logic.adhkarPeriodLabel}
          onCycleDhikr={logic.cycleDhikr}
          prayedTodayMap={logic.prayedTodayMap}
          dailyPrayedCount={logic.dailyPrayedCount}
          contextBadge={logic.contextBadge}
          currentObligatoryPrayer={logic.currentObligatoryPrayer}
          onToggleMarkPrayed={logic.togglePrayerPrayed}
          isKhushuPreviewActive={logic.isKhushuPreviewActive}
          setIsKhushuPreviewActive={logic.setIsKhushuPreviewActive}
          showDate={logic.showDate}
          showMoonPhase={logic.showMoonPhase}
          showDhikr={logic.showDhikr}
          showSubhaBtn={logic.showSubhaBtn}
          showKhushuBtn={logic.showKhushuBtn}
          showMarkPrayedBtn={logic.showMarkPrayedBtn}
          showProgressBar={logic.showProgressBar}
          showDailyCompletion={logic.showDailyCompletion}
          showContextBadge={logic.showContextBadge}
          showLiveChronometer={logic.showLiveChronometer}
          clockStyle={logic.clockStyle}
          prayerDisplay={logic.prayerDisplay}
          onOpenStudio={handleOpenStudioFromShowcase}
          onRequestPinWidget={logic.handleRequestPinWidget}
          fastingLogs={fastingLogs}
          setFastingLogs={setFastingLogs}
          onOpenRamadanStudio={({ bg }) => {
            setRamadanStudioBg(bg);
            setViewMode('ramadan');
          }}
        />
      ) : (
        <div className="p-4 sm:p-5 space-y-4">
          <WidgetControls
            isFaithBright={logic.isFaithBright}
            activeNativeWidget={logic.activeNativeWidget}
            setActiveNativeWidget={logic.setActiveNativeWidget}
            widgetTheme={logic.widgetTheme}
            setWidgetTheme={logic.setWidgetTheme}
            clockStyle={logic.clockStyle}
            setClockStyle={logic.setClockStyle}
            prayerDisplay={logic.prayerDisplay}
            setPrayerDisplay={logic.setPrayerDisplay}
            showMoonPhase={logic.showMoonPhase}
            setShowMoonPhase={logic.setShowMoonPhase}
            showDate={logic.showDate}
            setShowDate={logic.setShowDate}
            showKhushuBtn={logic.showKhushuBtn}
            setShowKhushuBtn={logic.setShowKhushuBtn}
            showMarkPrayedBtn={logic.showMarkPrayedBtn}
            setShowMarkPrayedBtn={logic.setShowMarkPrayedBtn}
            showLiveChronometer={logic.showLiveChronometer}
            setShowLiveChronometer={logic.setShowLiveChronometer}
            showDailyCompletion={logic.showDailyCompletion}
            setShowDailyCompletion={logic.setShowDailyCompletion}
            showContextBadge={logic.showContextBadge}
            setShowContextBadge={logic.setShowContextBadge}
            showDhikr={logic.showDhikr}
            setShowDhikr={logic.setShowDhikr}
            showSubhaBtn={logic.showSubhaBtn}
            setShowSubhaBtn={logic.setShowSubhaBtn}
            showProgressBar={logic.showProgressBar}
            setShowProgressBar={logic.setShowProgressBar}
            onRequestPinWidget={logic.handleRequestPinWidget}
            onSyncNow={logic.handlePinWidget}
          />

          <button
            type="button"
            onClick={() => setViewMode('showcase')}
            className="w-full min-h-10 py-2 px-3 rounded-[var(--radius-row)] border border-line bg-surface-raised/60 hover:bg-surface-raised text-xs font-bold text-accent-text flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <LayoutGrid className="w-3.5 h-3.5 shrink-0" />
            <span>العودة لمعاينة التصاميم المحدثة</span>
          </button>
        </div>
      )}

      {/* MANUAL GUIDE CARD */}
      <div className="px-4 sm:px-5 pb-5">
        <div className="rounded-[var(--radius-row)] border border-line bg-surface-raised/60 p-3.5 space-y-2">
          <button
            type="button"
            onClick={() => setShowGuide(!showGuide)}
            className="w-full flex items-center justify-between gap-2 text-right cursor-pointer"
          >
            <div className="flex items-center gap-2 min-w-0">
              <Lightbulb className="w-4 h-4 text-gold-text shrink-0" />
              <span className="text-xs font-bold text-text-primary">
                كيف تضيف الويدجيت (ومنها ويدجيت رمضان) يدوياً على الشاشة الرئيسية؟
              </span>
            </div>
            <span className="text-xs font-bold text-text-muted flex items-center gap-1 whitespace-nowrap shrink-0">
              <span>{showGuide ? 'إخفاء' : 'عرض الخطوات'}</span>
              {showGuide ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            </span>
          </button>
          {showGuide && (
            <div className="pt-2.5 border-t border-line grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-right">
              <div className="p-3 rounded-[var(--radius-row)] bg-surface-card border border-line text-xs">
                <span className="font-bold text-gold-text block mb-1">١. اضغط مطولاً</span>
                <p className="text-text-secondary leading-relaxed">
                  على أي مساحة فارغة في شاشة هاتفك الرئيسية.
                </p>
              </div>
              <div className="p-3 rounded-[var(--radius-row)] bg-surface-card border border-line text-xs">
                <span className="font-bold text-gold-text block mb-1">٢. اختر أدوات (Widgets)</span>
                <p className="text-text-secondary leading-relaxed">
                  ابحث عن تطبيق هِمَّتي لتظهر لك الأشكال الأربعة (٤×٣، ٢×٢، ٤×١، ٤×٢).
                </p>
              </div>
              <div className="p-3 rounded-[var(--radius-row)] bg-surface-card border border-line text-xs">
                <span className="font-bold text-gold-text block mb-1">٣. اسحب الشكل المناسب</span>
                <p className="text-text-secondary leading-relaxed">
                  اسحب الويدجيت لشاشتك، واضغط على أي صلاة لتوثيقها أو التسبيح مباشرة.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
