/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  Check,
  Zap,
  Star,
  Clock,
  CircleDot,
  Gem,
  Smartphone,
  SlidersHorizontal,
  ArrowRight,
  Pin,
  Lightbulb,
  ChevronUp,
  ChevronDown,
  LayoutGrid,
} from 'lucide-react';
import { getMoonPhaseInfo } from '../utils/moonPhase';
import { AppSettings, DailyPrayerLogs, PrayerTimes } from '../types';
import WidgetControls from './widgets/WidgetControls';
import { WidgetSimulatorHeader } from './widgets/WidgetSimulatorHeader';
import { WidgetPhoneFrame } from './widgets/WidgetPhoneFrame';
import { AndroidWidgetsShowcase } from './widgets/AndroidWidgetsShowcase';
import { useWidgetSimulatorLogic, WALLPAPERS } from './widgets/useWidgetSimulatorLogic';

export { getMoonPhaseInfo };

interface WidgetSimulatorProps {
  prayerTimes: PrayerTimes | Record<string, string>;
  settings: AppSettings;
  setSettings?: React.Dispatch<React.SetStateAction<AppSettings>>;
  prayerLogs?: Record<string, DailyPrayerLogs>;
  setPrayerLogs?: React.Dispatch<React.SetStateAction<Record<string, DailyPrayerLogs>>>;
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
  currentPrayer = 'Dhuhr',
  nextPrayer = 'Asr',
  timeRemainingStr = '02:15:30',
  hijri,
  dayNameArabic = 'الجمعة',
  gregorianStr = '١٧ يوليو ٢٠٢٦',
}: WidgetSimulatorProps) {
  const [viewMode, setViewMode] = useState<'showcase' | 'studio'>('showcase');
  const [mobileTab, setMobileTab] = useState<'preview' | 'customize'>('preview');
  const [showGuide, setShowGuide] = useState<boolean>(false);

  const logic = useWidgetSimulatorLogic({
    prayerTimes,
    settings,
    setSettings,
    prayerLogs,
    setPrayerLogs,
    currentPrayer,
    nextPrayer,
    timeRemainingStr,
    hijri,
    dayNameArabic,
    gregorianStr,
  });

  const handleOpenStudioFromShowcase = (
    preset?: 'hero' | 'digital' | 'spiritual' | 'minimal' | 'material'
  ) => {
    if (preset) {
      logic.applyPreset(preset);
    }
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
      />

      {/* TOP MODE SWITCHER: 4-Widget Android Showcase vs Detailed Studio */}
      <div className="px-4 sm:px-5 pt-3.5 pb-3 border-b border-line bg-surface-raised/35">
        <div className="flex items-center gap-1.5 p-1 bg-surface-raised rounded-[var(--radius-row)] border border-line max-w-xl mx-auto">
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
            <span>معرض الأشكال الـ ٤ (معاينة قبل التحميل)</span>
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
            <span>استوديو التخصيص التفصيلي</span>
          </button>
        </div>
      </div>

      {viewMode === 'showcase' ? (
        <AndroidWidgetsShowcase
          currentWallpaper={logic.currentWallpaper}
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
          onCycleDhikr={logic.cycleDhikr}
          prayedTodayMap={logic.prayedTodayMap}
          currentObligatoryPrayer={logic.currentObligatoryPrayer}
          onToggleMarkPrayed={logic.togglePrayerPrayed}
          isKhushuPreviewActive={logic.isKhushuPreviewActive}
          setIsKhushuPreviewActive={logic.setIsKhushuPreviewActive}
          showLiveChronometer={logic.showLiveChronometer}
          onOpenStudio={handleOpenStudioFromShowcase}
          onPinWidget={logic.handlePinWidget}
        />
      ) : (
        <>
          {/* 1-TAP PRESET STRIP */}
          <div className="px-4 sm:px-5 pt-3.5 pb-3 border-b border-line">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-gold-text flex items-center gap-1.5">
                <Zap className="w-3.5 h-3.5 shrink-0" />
                <span>قوالب جاهزة بضغطة زر:</span>
              </span>
              <span className="text-[11px] font-medium text-text-muted">تطبيق نمط فوري</span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <button
                type="button"
                onClick={() => logic.applyPreset('hero')}
                className="p-2.5 rounded-[var(--radius-row)] bg-gold/10 hover:bg-gold/15 border border-gold/30 text-right transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-1.5">
                  <Star className="w-3.5 h-3.5 text-gold-text shrink-0" />
                  <span className="text-xs font-bold text-gold-text truncate">الهيرو كارد الأصلي</span>
                </div>
                <p className="text-[11px] text-text-muted mt-0.5 truncate">مطابق للبطاقة الرئيسية</p>
              </button>

              <button
                type="button"
                onClick={() => logic.applyPreset('digital')}
                className="p-2.5 rounded-[var(--radius-row)] bg-surface-raised hover:bg-line/40 border border-line text-right transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-text-primary shrink-0" />
                  <span className="text-xs font-bold text-text-primary truncate">الساعة الكلاسيكية</span>
                </div>
                <p className="text-[11px] text-text-muted mt-0.5 truncate">ساعة رقمية بارزة</p>
              </button>

              <button
                type="button"
                onClick={() => logic.applyPreset('spiritual')}
                className="p-2.5 rounded-[var(--radius-row)] bg-accent/10 hover:bg-accent/15 border border-accent/30 text-right transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-1.5">
                  <CircleDot className="w-3.5 h-3.5 text-accent-text shrink-0" />
                  <span className="text-xs font-bold text-accent-text truncate">الأذكار والتسبيح</span>
                </div>
                <p className="text-[11px] text-text-muted mt-0.5 truncate">سبحة تفاعلية وذكر</p>
              </button>

              <button
                type="button"
                onClick={() => logic.applyPreset('minimal')}
                className="p-2.5 rounded-[var(--radius-row)] bg-info/10 hover:bg-info/15 border border-info/30 text-right transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-1.5">
                  <Gem className="w-3.5 h-3.5 text-info shrink-0" />
                  <span className="text-xs font-bold text-info truncate">الزجاجي المصغر</span>
                </div>
                <p className="text-[11px] text-text-muted mt-0.5 truncate">مربع ٢×٢ للصلاة القادمة</p>
              </button>
            </div>
          </div>

          {/* MOBILE SEGMENTED VIEW SWITCHER */}
          <div className="flex items-center justify-center p-1 bg-surface-raised rounded-[var(--radius-row)] mx-4 mt-3 md:hidden border border-line">
            <button
              type="button"
              onClick={() => setMobileTab('preview')}
              className={`flex-1 min-h-10 py-2 px-3 rounded-lg text-xs font-bold transition-colors flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap ${
                mobileTab === 'preview'
                  ? 'bg-accent text-white'
                  : 'text-text-secondary hover:text-text-primary'
              }`}
            >
              <Smartphone className="w-3.5 h-3.5 shrink-0" />
              <span>المعاينة الحية</span>
            </button>
            <button
              type="button"
              onClick={() => setMobileTab('customize')}
              className={`flex-1 min-h-10 py-2 px-3 rounded-lg text-xs font-bold transition-colors flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap ${
                mobileTab === 'customize'
                  ? 'bg-accent text-white'
                  : 'text-text-secondary hover:text-text-primary'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5 shrink-0" />
              <span>خيارات التخصيص</span>
            </button>
          </div>

          {/* TWO COLUMN GRID LAB */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-5 p-4 sm:p-5">
            <div className={`${mobileTab === 'customize' ? 'block' : 'hidden'} md:block md:col-span-7 space-y-4`}>
              <WidgetControls
                isFaithBright={logic.isFaithBright}
                widgetType={logic.widgetType}
                setWidgetType={logic.setWidgetType}
                widgetTheme={logic.widgetTheme}
                setWidgetTheme={logic.setWidgetTheme}
                cardSize={logic.cardSize}
                setCardSize={logic.setCardSize}
                showKhushuBtn={logic.showKhushuBtn}
                setShowKhushuBtn={logic.setShowKhushuBtn}
                showMarkPrayedBtn={logic.showMarkPrayedBtn}
                setShowMarkPrayedBtn={logic.setShowMarkPrayedBtn}
                showLiveChronometer={logic.showLiveChronometer}
                setShowLiveChronometer={logic.setShowLiveChronometer}
                clockStyle={logic.clockStyle}
                setClockStyle={logic.setClockStyle}
                prayerDisplay={logic.prayerDisplay}
                setPrayerDisplay={logic.setPrayerDisplay}
                showMoonPhase={logic.showMoonPhase}
                setShowMoonPhase={logic.setShowMoonPhase}
                showDate={logic.showDate}
                setShowDate={logic.setShowDate}
                showDhikr={logic.showDhikr}
                setShowDhikr={logic.setShowDhikr}
                showAyah={logic.showAyah}
                setShowAyah={logic.setShowAyah}
                showQibla={logic.showQibla}
                setShowQibla={logic.setShowQibla}
                showSubhaBtn={logic.showSubhaBtn}
                setShowSubhaBtn={logic.setShowSubhaBtn}
                showProgressBar={logic.showProgressBar}
                setShowProgressBar={logic.setShowProgressBar}
                handlePinWidget={logic.handlePinWidget}
                handleDownloadWidgetSVG={logic.handleDownloadWidgetSVG}
              />

              <div className="md:hidden pt-2">
                <button
                  type="button"
                  onClick={() => setMobileTab('preview')}
                  className="w-full min-h-10 py-2.5 px-3 rounded-[var(--radius-row)] bg-surface-raised hover:bg-line/40 text-xs font-bold text-accent-text border border-line flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Smartphone className="w-3.5 h-3.5 shrink-0" />
                  <span>معاينة التغييرات على شاشة الجوال</span>
                  <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                </button>
              </div>
            </div>

            <div className={`${mobileTab === 'preview' ? 'flex flex-col items-center' : 'hidden'} md:flex md:flex-col md:items-center md:col-span-5 space-y-3`}>
              <WidgetPhoneFrame
                currentWallpaper={logic.currentWallpaper}
                internalTime={logic.internalTime}
                widgetType={logic.widgetType}
                widgetTheme={logic.widgetTheme}
                cardSize={logic.cardSize}
                showKhushuBtn={logic.showKhushuBtn}
                showMarkPrayedBtn={logic.showMarkPrayedBtn}
                showLiveChronometer={logic.showLiveChronometer}
                prayedTodayMap={logic.prayedTodayMap}
                currentObligatoryPrayer={logic.currentObligatoryPrayer}
                onToggleMarkPrayed={logic.togglePrayerPrayed}
                currentDhikrText={logic.currentDhikrText}
                onCycleDhikr={logic.cycleDhikr}
                getWidgetThemeClass={logic.getWidgetThemeClass}
                showDate={logic.showDate}
                dayNameArabic={dayNameArabic}
                currentDayDigit={logic.currentDayDigit}
                currentMonthName={logic.currentMonthName}
                currentYear={logic.currentYear}
                showMoonPhase={logic.showMoonPhase}
                clockStyle={logic.clockStyle}
                hrDeg={logic.hrDeg}
                minDeg={logic.minDeg}
                secDeg={logic.secDeg}
                prayerDisplay={logic.prayerDisplay}
                nextPrayer={nextPrayer}
                currentPrayer={currentPrayer}
                prayerTimes={prayerTimes}
                showProgressBar={logic.showProgressBar}
                timeRemainingStr={timeRemainingStr}
                getFormattedTimeRemaining={logic.getFormattedTimeRemaining}
                getChronometerClock={logic.getChronometerClock}
                getPrayerProgressPercent={logic.getPrayerProgressPercent}
                getArabicName={logic.getArabicName}
                showDhikr={logic.showDhikr}
                showAyah={logic.showAyah}
                showQibla={logic.showQibla}
                settings={settings}
                showSubhaBtn={logic.showSubhaBtn}
                subhaCount={logic.subhaCount}
                setSubhaCount={logic.setSubhaCount}
                gregorianStr={gregorianStr}
                getCompactCountdown={logic.getCompactCountdown}
              />

              <div className="w-full max-w-[230px] md:hidden">
                <button
                  type="button"
                  onClick={() => setMobileTab('customize')}
                  className="w-full min-h-10 py-2 px-3 rounded-[var(--radius-row)] bg-surface-raised hover:bg-line/40 text-xs font-bold text-accent-text border border-line flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <SlidersHorizontal className="w-3.5 h-3.5 shrink-0" />
                  <span>تخصيص الألوان والمحتويات</span>
                </button>
              </div>
            </div>
          </div>

          {/* PROMINENT ACTION BUTTON */}
          <div className="px-4 sm:px-5 pb-3">
            <button
              type="button"
              onClick={logic.handlePinWidget}
              className="w-full min-h-11 py-3.5 px-4 bg-accent hover:opacity-95 active:scale-[0.99] text-white font-extrabold text-sm rounded-[var(--radius-row)] transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <Pin className="w-4 h-4 shrink-0" />
              <span>تطبيق وتحديث على شاشة هاتفي الآن</span>
            </button>
          </div>
        </>
      )}

      {/* INTERACTIVE GUIDE CARD */}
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
                كيف تضيف الويدجيت (الأشكال الـ ٤) على الشاشة الرئيسية لجوالك؟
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
                  اسحب الويدجيت وضعه على شاشتك، واضغط ✓ صليت أو التسبيح مباشرة من الشاشة.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
