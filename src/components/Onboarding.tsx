/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  ChevronLeft,
  Compass,
  Heart,
  Info,
  MapPin,
  Moon,
  Search,
  Sparkles,
  Sun,
  User,
} from 'lucide-react';
import { AppSettings, PrayerName } from '../types';
import {
  POPULAR_CITIES,
  CityData,
  calculatePrayerTimes,
  getTimezoneOffsetForLocation,
  parseTimeToMinutes,
} from '../utils/prayerCalc';
import { detectUserLocation, findClosestCity } from '../utils/locationService';
import { getHijriDate, toArabicNumbers } from '../utils/hijri';
import { safeSetItem } from '../utils/storage';
import companionIcon from '../assets/images/hemmaty_logo.png';

interface OnboardingProps {
  onComplete: (
    settings: AppSettings,
    lastPrayerDone: { prayer: PrayerName; wasOnTime: boolean },
    options?: { startTour?: boolean }
  ) => void;
}

const STEP_LABELS = ['الموقع', 'الحساب', 'البداية', 'الجاهزية'] as const;

const CALC_METHOD_LABELS: Record<string, string> = {
  Egypt: 'الهيئة المصرية العامة للمساحة',
  UmmAlQura: 'أم القرى (مكة المكرمة)',
  Gulf: 'منطقة الخليج العربي',
  ISNA: 'الجمعية الإسلامية لأمريكا الشمالية (ISNA)',
  MWL: 'رابطة العالم الإسلامي',
  Karachi: 'جامعة العلوم الإسلامية بكراتشي',
};

const PRAYER_LIST: { key: PrayerName; label: string }[] = [
  { key: 'Fajr', label: 'الفجر' },
  { key: 'Dhuhr', label: 'الظهر' },
  { key: 'Asr', label: 'العصر' },
  { key: 'Maghrib', label: 'المغرب' },
  { key: 'Isha', label: 'العشاء' },
];

function inferCalcMethodForCountry(country?: string): string {
  if (!country) return 'Egypt';
  if (country === 'مصر' || country === 'السودان' || country === 'ليبيا') return 'Egypt';
  if (country === 'السعودية' || country === 'اليمن') return 'UmmAlQura';
  if (
    country === 'الإمارات' ||
    country === 'الكويت' ||
    country === 'قطر' ||
    country === 'البحرين' ||
    country === 'عُمان'
  ) {
    return 'Gulf';
  }
  if (country === 'أمريكا') return 'ISNA';
  return 'MWL';
}

function getInitialTheme(): 'light' | 'dark' {
  if (typeof document !== 'undefined' && document.documentElement.classList.contains('dark')) {
    return 'dark';
  }
  if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: dark)').matches) {
    return 'dark';
  }
  return 'light';
}

export default function Onboarding({ onComplete }: OnboardingProps) {
  const [step, setStep] = useState(1);
  const prevStepRef = useRef(1);

  const [themeMode, setThemeMode] = useState<'light' | 'dark'>(() => getInitialTheme());
  const [loadingLoc, setLoadingLoc] = useState(false);
  const [errorLoc, setErrorLoc] = useState('');
  const [citySearch, setCitySearch] = useState('');
  const [gpsPreview, setGpsPreview] = useState<{
    name: string;
    lat: number;
    lng: number;
    country: string;
    timezone?: string;
    sourceLabel: string;
  } | null>(null);

  // Settings being gathered
  const [selectedCity, setSelectedCity] = useState<CityData>(POPULAR_CITIES[0]);
  const [customCoords, setCustomCoords] = useState({
    lat: POPULAR_CITIES[0].lat,
    lng: POPULAR_CITIES[0].lng,
    name: POPULAR_CITIES[0].arabicName,
  });
  const [suggestedMethod, setSuggestedMethod] = useState('Egypt');
  const [calcMethod, setCalcMethod] = useState('Egypt');
  const [madhab, setMadhab] = useState<'standard' | 'hanafi'>('standard');
  const [hijriOffset, setHijriOffset] = useState(0);
  const [gender, setGender] = useState<'male' | 'female'>('male');
  const [userName, setUserName] = useState('');

  // Smart last prayer state
  const [lastPrayer, setLastPrayer] = useState<PrayerName>('Dhuhr');
  const [userTouchedLastPrayer, setUserTouchedLastPrayer] = useState(false);
  const [wasOnTime, setWasOnTime] = useState(true);

  const stepAnimClass = useMemo(() => {
    if (step > prevStepRef.current) return 'hemmaty-page-enter-forward';
    if (step < prevStepRef.current) return 'hemmaty-page-enter-back';
    return 'hemmaty-page-enter-up';
  }, [step]);

  useEffect(() => {
    prevStepRef.current = step;
  }, [step]);

  useEffect(() => {
    if (typeof document === 'undefined') return;
    if (themeMode === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [themeMode]);

  const filteredCities = useMemo(() => {
    const q = citySearch.trim().toLowerCase();
    if (!q) return POPULAR_CITIES;
    return POPULAR_CITIES.filter(
      (c) =>
        c.arabicName.toLowerCase().includes(q) ||
        c.country.toLowerCase().includes(q) ||
        c.name.toLowerCase().includes(q)
    );
  }, [citySearch]);

  const todayTimes = useMemo(() => {
    const now = new Date();
    const tzOffset = getTimezoneOffsetForLocation(now, selectedCity?.timezone);
    return calculatePrayerTimes(
      now,
      customCoords.lat,
      customCoords.lng,
      tzOffset,
      calcMethod,
      madhab
    );
  }, [customCoords.lat, customCoords.lng, selectedCity?.timezone, calcMethod, madhab]);

  const detectedMostRecentPrayer = useMemo<PrayerName>(() => {
    const now = new Date();
    const nowMinutes = now.getHours() * 60 + now.getMinutes();
    let latest: PrayerName = 'Fajr';
    for (const item of PRAYER_LIST) {
      const prayerMins = parseTimeToMinutes(todayTimes[item.key]);
      if (prayerMins > 0 && nowMinutes >= prayerMins) {
        latest = item.key;
      }
    }
    return latest;
  }, [todayTimes]);

  useEffect(() => {
    if (step === 3 && !userTouchedLastPrayer) {
      setLastPrayer(detectedMostRecentPrayer);
    }
  }, [step, detectedMostRecentPrayer, userTouchedLastPrayer]);

  const liveHijri = useMemo(() => getHijriDate(new Date(), hijriOffset), [hijriOffset]);

  const goToStep = (nextStep: number) => {
    setStep(nextStep);
  };

  const applyLocationSelection = (city: CityData, advance = true) => {
    const recommended = inferCalcMethodForCountry(city.country);
    setSelectedCity(city);
    setCustomCoords({ lat: city.lat, lng: city.lng, name: city.arabicName });
    setSuggestedMethod(recommended);
    setCalcMethod(recommended);
    if (advance) {
      goToStep(2);
    }
  };

  const requestLocation = async () => {
    setLoadingLoc(true);
    setErrorLoc('');
    try {
      const res = await detectUserLocation();
      if (res.source === 'fallback') {
        setErrorLoc(
          res.message || 'لم نتمكن من تحديد موقعك تلقائياً. يرجى البحث عن مدينتك أدناه.'
        );
        return;
      }
      const nearest = findClosestCity(res.latitude, res.longitude);
      setGpsPreview({
        name: res.cityName || nearest.arabicName,
        lat: res.latitude,
        lng: res.longitude,
        country: nearest.country,
        timezone: nearest.timezone,
        sourceLabel: res.source === 'gps' ? 'تحديد دقيق عبر GPS' : 'تحديد تقريبي عبر الشبكة',
      });
    } catch (err) {
      console.error(err);
      setErrorLoc('لم نتمكن من تحديد موقعك تلقائياً. يرجى اختيار مدينتك من القائمة أدناه.');
    } finally {
      setLoadingLoc(false);
    }
  };

  const confirmGpsLocation = () => {
    if (!gpsPreview) return;
    applyLocationSelection(
      {
        name: gpsPreview.name,
        arabicName: gpsPreview.name,
        lat: gpsPreview.lat,
        lng: gpsPreview.lng,
        country: gpsPreview.country,
        timezone: gpsPreview.timezone,
      },
      true
    );
  };

  const handleFinish = (startTour: boolean) => {
    const finalSettings: AppSettings = {
      latitude: customCoords.lat,
      longitude: customCoords.lng,
      cityName: customCoords.name,
      timezoneId: selectedCity?.timezone,
      calcMethod,
      madhab,
      hijriOffset,
      gender,
      userName: userName.trim() || undefined,
      theme: themeMode,
      adhanEnabled: {
        Fajr: true,
        Sunrise: false,
        Dhuhr: true,
        Asr: true,
        Maghrib: true,
        Isha: true,
      },
      hasCompletedOnboarding: true,
    };

    safeSetItem('salah_show_post_onboarding_welcome', 'false');
    onComplete(
      finalSettings,
      { prayer: lastPrayer, wasOnTime },
      { startTour }
    );
  };

  return (
    <div
      id="onboarding-root"
      className="h-[100dvh] w-full overflow-hidden bg-surface-page flex flex-col items-center justify-center p-3 sm:p-4 transition-colors duration-300"
      dir="rtl"
    >
      <div className="w-full max-w-md max-h-[calc(100dvh-1.5rem)] flex flex-col bg-surface-card rounded-[var(--radius-card)] shadow-2xl p-4 sm:p-5 border border-line transition-colors overflow-hidden">
        {/* App Logo, Branding & Quick Theme Preview Toggle */}
        <div className="flex items-center justify-between gap-3 mb-3 pb-3 border-b border-line shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-[var(--radius-row)] overflow-hidden border border-gold/30 shrink-0 bg-surface-raised">
              <img
                src={companionIcon}
                alt="شعار تطبيق هِمَّتِي"
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).src = '/hemmaty_logo.png';
                }}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="min-w-0">
              <h1 className="text-sm font-black text-text-primary leading-tight truncate">
                تطبيق هِمَّتِي الإيماني
              </h1>
              <p className="text-[11px] text-text-muted font-bold truncate">
                رفيقك الذكي لمواقيت الصلاة والطاعات
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setThemeMode((prev) => (prev === 'dark' ? 'light' : 'dark'))}
            aria-label={themeMode === 'dark' ? 'التبديل للوضع النهاري' : 'التبديل للوضع الليلي'}
            className="shrink-0 min-h-9 px-2.5 py-1.5 rounded-lg bg-surface-raised border border-line text-text-secondary hover:text-text-primary hover:border-accent/40 text-[11px] font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            {themeMode === 'dark' ? (
              <>
                <Sun className="w-3.5 h-3.5 text-gold-text shrink-0" />
                <span>نهاري</span>
              </>
            ) : (
              <>
                <Moon className="w-3.5 h-3.5 text-accent-text shrink-0" />
                <span>ليلي</span>
              </>
            )}
          </button>
        </div>

        {/* 4-Step Progress Bar with Clear Step Names */}
        <div className="mb-3.5 shrink-0">
          <div className="grid grid-cols-4 gap-1.5">
            {STEP_LABELS.map((label, index) => {
              const s = index + 1;
              const isDone = s < step;
              const isCurrent = s === step;
              return (
                <div key={label} className="space-y-1">
                  <div
                    className={`h-1.5 rounded-full transition-colors duration-300 ${
                      isDone || isCurrent ? 'bg-accent' : 'bg-surface-raised'
                    }`}
                  />
                  <p
                    className={`text-[10px] font-bold text-center truncate ${
                      isCurrent
                        ? 'text-accent-text'
                        : isDone
                          ? 'text-text-secondary'
                          : 'text-text-muted'
                    }`}
                  >
                    {label}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Step Viewport with RTL Directional Transition */}
        <div key={step} className={`${stepAnimClass} flex-1 min-h-0 flex flex-col overflow-hidden`}>
          {/* STEP 1: Location Setup */}
          {step === 1 && (
            <div id="onboarding-step-1" className="flex-1 min-h-0 flex flex-col gap-3">
              <div className="text-center space-y-1 shrink-0">
                <div className="inline-flex p-2 bg-accent/12 text-accent-text rounded-xl border border-accent/20">
                  <MapPin className="w-5 h-5" />
                </div>
                <h2 className="text-base font-black text-text-primary">تحديد موقعك لمواقيت دقيقة</h2>
                <p className="text-[11px] text-text-secondary leading-snug">
                  لحساب مواقيت الصلاة واتجاه القبلة وطريقة الحساب الأنسب لبلدك.
                </p>
              </div>

              <button
                id="btn-use-gps"
                type="button"
                onClick={requestLocation}
                disabled={loadingLoc}
                className="w-full min-h-11 py-3 px-4 bg-accent hover:bg-accent/90 text-white font-black text-sm rounded-[var(--radius-row)] flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-60"
              >
                <Compass className={`w-5 h-5 shrink-0 ${loadingLoc ? 'animate-spin' : ''}`} />
                <span>{loadingLoc ? 'جاري تحديد موقعك...' : 'تحديد الموقع تلقائياً عبر GPS'}</span>
              </button>

              {gpsPreview && (
                <div className="p-3.5 rounded-[var(--radius-row)] bg-accent/10 border border-accent/30 space-y-2.5 hemmaty-page-enter-up">
                  <div className="flex items-start justify-between gap-2">
                    <div className="space-y-0.5 min-w-0">
                      <span className="text-[10px] font-bold text-accent-text block">
                        {gpsPreview.sourceLabel}
                      </span>
                      <p className="text-sm font-black text-text-primary truncate">
                        {gpsPreview.name} — {gpsPreview.country}
                      </p>
                    </div>
                    <CheckCircle2 className="w-5 h-5 text-accent-text shrink-0 mt-0.5" />
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={confirmGpsLocation}
                      className="flex-1 min-h-10 py-2 px-3 rounded-lg bg-accent text-white text-xs font-black cursor-pointer hover:opacity-95 transition-opacity"
                    >
                      اعتماد الموقع والمتابعة
                    </button>
                    <button
                      type="button"
                      onClick={() => setGpsPreview(null)}
                      className="min-h-10 px-3 py-2 rounded-lg bg-surface-card border border-line text-text-secondary text-xs font-bold cursor-pointer hover:text-text-primary"
                    >
                      إلغاء
                    </button>
                  </div>
                </div>
              )}

              {errorLoc && (
                <div className="p-3 bg-gold/10 text-gold-text rounded-[var(--radius-row)] text-xs flex items-start gap-2 border border-gold/25 leading-relaxed font-semibold">
                  <Info className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{errorLoc}</span>
                </div>
              )}

              <div className="relative flex py-0.5 items-center">
                <div className="flex-grow border-t border-line" />
                <span className="shrink-0 mx-3 text-[11px] text-text-muted font-bold">
                  أو ابحث عن مدينتك
                </span>
                <div className="flex-grow border-t border-line" />
              </div>

              <div className="relative">
                <Search className="w-4 h-4 text-text-muted absolute top-1/2 -translate-y-1/2 start-3 pointer-events-none" />
                <input
                  type="text"
                  value={citySearch}
                  onChange={(e) => setCitySearch(e.target.value)}
                  placeholder="ابحث باسم المدينة أو الدولة (مثلاً: القاهرة، الرياض)..."
                  aria-label="البحث عن المدينة"
                  className="w-full min-h-10 ps-9 pe-3 py-2 bg-surface-raised border border-line rounded-[var(--radius-row)] text-xs font-bold text-text-primary placeholder:text-text-muted focus:outline-none focus:border-accent"
                />
              </div>

              <div className="flex-1 min-h-0 overflow-y-auto pe-1 no-scrollbar grid grid-cols-2 gap-2 content-start">
                {filteredCities.length > 0 ? (
                  filteredCities.map((city) => {
                    const isSelected = selectedCity?.name === city.name;
                    return (
                      <button
                        key={city.name}
                        type="button"
                        onClick={() => applyLocationSelection(city, true)}
                        className={`min-h-11 p-2.5 text-right rounded-[var(--radius-row)] border transition-colors cursor-pointer ${
                          isSelected
                            ? 'bg-accent/12 border-accent text-accent-text'
                            : 'bg-surface-raised hover:bg-accent/10 border-line hover:border-accent/40 text-text-primary'
                        }`}
                      >
                        <div className="text-xs font-extrabold leading-snug truncate">
                          {city.arabicName}
                        </div>
                        <div className="text-[10px] font-semibold text-text-muted truncate">
                          {city.country}
                        </div>
                      </button>
                    );
                  })
                ) : (
                  <div className="col-span-2 py-6 text-center text-xs text-text-muted font-semibold bg-surface-raised/60 rounded-[var(--radius-row)] border border-line">
                    لم يتم العثور على مدينة مطابقة لـ «{citySearch}»
                  </div>
                )}
              </div>
            </div>
          )}

          {/* STEP 2: Name, Calculation Method, Madhab, Hijri & Gender */}
          {step === 2 && (
            <div id="onboarding-step-2" className="flex-1 min-h-0 flex flex-col justify-between gap-2.5">
              <div className="text-center space-y-1 shrink-0">
                <div className="inline-flex p-2 bg-gold/12 text-gold-text rounded-xl border border-gold/20">
                  <Sun className="w-5 h-5" />
                </div>
                <h2 className="text-base font-black text-text-primary">تخصيص حسابك والمواقيت</h2>
                <p className="text-[11px] text-text-secondary">
                  الإعدادات المبدئية لمدينة <strong className="text-text-primary">{customCoords.name}</strong> ويمكنك تعديلها لاحقاً.
                </p>
              </div>

              <div className="space-y-2.5 overflow-y-auto min-h-0 no-scrollbar">
                {/* Optional Personal Name */}
                <div className="space-y-1">
                  <label htmlFor="onboarding-user-name" className="text-[11px] font-black text-text-secondary block">
                    اسمك (اختياري):
                  </label>
                  <input
                    id="onboarding-user-name"
                    type="text"
                    value={userName}
                    onChange={(e) => setUserName(e.target.value)}
                    placeholder="مثلاً: أحمد أو سارة"
                    maxLength={24}
                    className="w-full min-h-10 px-3 py-1.5 bg-surface-raised border border-line rounded-[var(--radius-row)] text-xs font-bold text-text-primary placeholder:text-text-muted focus:outline-none focus:border-accent"
                  />
                </div>

                {/* Calc Method */}
                <div className="space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <label className="text-[11px] font-black text-text-secondary">طريقة الحساب:</label>
                    {calcMethod === suggestedMethod && (
                      <span className="text-[10px] font-bold text-accent-text">
                        موصى به لمدينتك
                      </span>
                    )}
                  </div>
                  <select
                    value={calcMethod}
                    onChange={(e) => setCalcMethod(e.target.value)}
                    className="w-full min-h-10 px-3 py-1.5 bg-surface-raised border border-line rounded-[var(--radius-row)] text-xs text-text-primary font-bold focus:outline-none focus:border-accent"
                  >
                    {Object.entries(CALC_METHOD_LABELS).map(([key, label]) => (
                      <option key={key} value={key}>
                        {label}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Madhab */}
                <div className="space-y-1.5">
                  <label className="text-xs font-black text-text-secondary block">مذهب صلاة العصر:</label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setMadhab('standard')}
                      className={`min-h-11 p-2.5 rounded-[var(--radius-row)] border text-xs font-bold transition-colors cursor-pointer ${
                        madhab === 'standard'
                          ? 'border-accent bg-accent/12 text-accent-text'
                          : 'border-line bg-surface-raised text-text-secondary hover:text-text-primary'
                      }`}
                    >
                      الجمهور (شافعي، مالكي، حنبلي)
                    </button>
                    <button
                      type="button"
                      onClick={() => setMadhab('hanafi')}
                      className={`min-h-11 p-2.5 rounded-[var(--radius-row)] border text-xs font-bold transition-colors cursor-pointer ${
                        madhab === 'hanafi'
                          ? 'border-accent bg-accent/12 text-accent-text'
                          : 'border-line bg-surface-raised text-text-secondary hover:text-text-primary'
                      }`}
                    >
                      الحنفي
                    </button>
                  </div>
                </div>

                {/* Hijri Adjustment with Live Date Preview */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <label className="text-xs font-black text-text-secondary">تعديل التاريخ الهجري:</label>
                    <span className="text-[11px] font-extrabold text-accent-text">
                      {liveHijri.fullString}
                    </span>
                  </div>
                  <div className="flex items-center justify-between bg-surface-raised p-1.5 rounded-[var(--radius-row)] border border-line">
                    <button
                      type="button"
                      onClick={() => setHijriOffset((prev) => Math.max(-2, prev - 1))}
                      aria-label="إنقاص يوم من التاريخ الهجري"
                      className="w-10 h-9 bg-surface-card rounded-lg flex items-center justify-center font-black text-text-secondary border border-line hover:text-text-primary cursor-pointer"
                    >
                      -
                    </button>
                    <span className="font-bold text-text-primary text-xs sm:text-sm tabular-nums">
                      {hijriOffset === 0
                        ? 'تطابق الحساب الفلكي'
                        : `${hijriOffset > 0 ? '+' : ''}${toArabicNumbers(hijriOffset)} يوم`}
                    </span>
                    <button
                      type="button"
                      onClick={() => setHijriOffset((prev) => Math.min(2, prev + 1))}
                      aria-label="زيادة يوم إلى التاريخ الهجري"
                      className="w-10 h-9 bg-surface-card rounded-lg flex items-center justify-center font-black text-text-secondary border border-line hover:text-text-primary cursor-pointer"
                    >
                      +
                    </button>
                  </div>
                </div>

                {/* Gender Selection */}
                <div className="space-y-1.5">
                  <label className="text-xs font-black text-text-secondary block">
                    النوع وإعدادات الرخصة الشرعية:
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setGender('male')}
                      className={`min-h-11 p-2.5 rounded-[var(--radius-row)] border text-sm font-bold transition-colors cursor-pointer flex items-center justify-center gap-2 ${
                        gender === 'male'
                          ? 'border-accent bg-accent/12 text-accent-text'
                          : 'border-line bg-surface-raised text-text-secondary hover:text-text-primary'
                      }`}
                    >
                      <User className="w-4 h-4 shrink-0" />
                      <span>ذكر</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setGender('female')}
                      className={`min-h-11 p-2.5 rounded-[var(--radius-row)] border text-sm font-bold transition-colors cursor-pointer flex items-center justify-center gap-2 ${
                        gender === 'female'
                          ? 'border-accent bg-accent/12 text-accent-text'
                          : 'border-line bg-surface-raised text-text-secondary hover:text-text-primary'
                      }`}
                    >
                      <User className="w-4 h-4 shrink-0" />
                      <span>أنثى</span>
                    </button>
                  </div>
                  {gender === 'female' && (
                    <p className="text-[11px] text-accent-text font-semibold leading-relaxed mt-1 flex items-start gap-1.5 bg-accent/10 p-2.5 rounded-[var(--radius-row)] border border-accent/20">
                      <Sparkles className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                      <span>
                        يتيح وضع المرأة المسلمة تسجيل الصلوات كـ «عذر شرعي» دون إنقاص الإنجاز أو قطع التتابع الإيماني.
                      </span>
                    </p>
                  )}
                </div>
              </div>

              <div className="flex gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => goToStep(1)}
                  className="flex-1 min-h-11 py-2.5 bg-surface-raised hover:bg-line/40 border border-line text-text-secondary font-bold rounded-[var(--radius-row)] transition-colors cursor-pointer"
                >
                  رجوع
                </button>
                <button
                  type="button"
                  onClick={() => goToStep(3)}
                  className="flex-1 min-h-11 py-2.5 bg-accent hover:bg-accent/90 text-white font-black rounded-[var(--radius-row)] flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <span>متابعة</span>
                  <ChevronLeft className="w-4 h-4 shrink-0" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 3: Smart Start Point */}
          {step === 3 && (
            <div id="onboarding-step-3" className="flex-1 min-h-0 flex flex-col justify-between gap-3">
              <div className="text-center space-y-1 shrink-0">
                <div className="inline-flex p-2 bg-accent/12 text-accent-text rounded-xl border border-accent/20">
                  <Heart className="w-5 h-5" />
                </div>
                <h2 className="text-base font-black text-text-primary">نقطة بداية ذكية للتتبع</h2>
                <p className="text-[11px] text-text-secondary leading-snug">
                  اخترنا تلقائياً آخر صلاة دخل وقتها اليوم؛ عدّلها إن شئت لنبدأ بدقة.
                </p>
              </div>

              <div className="space-y-3">
                <div className="space-y-2">
                  <label className="text-xs font-black text-text-secondary block">
                    ما هي آخر فريضة أدّيتها اليوم؟
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {PRAYER_LIST.map((p) => {
                      const isActive = lastPrayer === p.key;
                      const isDetected = detectedMostRecentPrayer === p.key;
                      return (
                        <button
                          key={p.key}
                          type="button"
                          onClick={() => {
                            setUserTouchedLastPrayer(true);
                            setLastPrayer(p.key);
                          }}
                          className={`min-h-14 p-2 rounded-[var(--radius-row)] border text-center transition-colors cursor-pointer ${
                            isActive
                              ? 'border-accent bg-accent/12 text-accent-text'
                              : 'border-line bg-surface-raised text-text-secondary hover:text-text-primary'
                          }`}
                        >
                          <div className="text-xs font-black">{p.label}</div>
                          <div className="text-[10px] font-semibold opacity-80 mt-0.5 tabular-nums">
                            {todayTimes[p.key]}
                          </div>
                          {isDetected && (
                            <div className="text-[9px] font-bold text-accent-text mt-0.5">
                              الوقت الحالي
                            </div>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-black text-text-secondary block">
                    {gender === 'female' ? 'هل صليتها في وقتها أم قضاء؟' : 'كيف أدّيت هذه الصلاة؟'}
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setWasOnTime(true)}
                      className={`min-h-11 p-3 rounded-[var(--radius-row)] border text-xs font-bold transition-colors cursor-pointer ${
                        wasOnTime
                          ? 'border-accent bg-accent/12 text-accent-text'
                          : 'border-line bg-surface-raised text-text-secondary hover:text-text-primary'
                      }`}
                    >
                      {gender === 'female' ? 'في وقتها (حاضر)' : 'صليتها في الجامع'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setWasOnTime(false)}
                      className={`min-h-11 p-3 rounded-[var(--radius-row)] border text-xs font-bold transition-colors cursor-pointer ${
                        !wasOnTime
                          ? 'border-accent bg-accent/12 text-accent-text'
                          : 'border-line bg-surface-raised text-text-secondary hover:text-text-primary'
                      }`}
                    >
                      {gender === 'female' ? 'صليتها قضاءً / متأخرة' : 'صليتها لوحدي / فاتتني'}
                    </button>
                  </div>
                </div>
              </div>

              <div className="flex gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => goToStep(2)}
                  className="flex-1 min-h-11 py-2.5 bg-surface-raised hover:bg-line/40 border border-line text-text-secondary font-bold rounded-[var(--radius-row)] transition-colors cursor-pointer"
                >
                  رجوع
                </button>
                <button
                  type="button"
                  onClick={() => goToStep(4)}
                  className="flex-1 min-h-11 py-2.5 bg-accent hover:bg-accent/90 text-white font-black rounded-[var(--radius-row)] flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <span>عرض الملخص</span>
                  <ChevronLeft className="w-4 h-4 shrink-0" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 4: Ready Summary & Direct Launch */}
          {step === 4 && (
            <div id="onboarding-step-4" className="flex-1 min-h-0 flex flex-col justify-between gap-3">
              <div className="text-center space-y-1 shrink-0">
                <div className="inline-flex p-2 bg-accent/12 text-accent-text rounded-xl border border-accent/20">
                  <CheckCircle2 className="w-5 h-5" />
                </div>
                <h2 className="text-base font-black text-text-primary">
                  {userName.trim()
                    ? `تطبيق هِمَّتِي جاهز لخدمتك يا ${userName.trim()}`
                    : 'تطبيق هِمَّتِي جاهز لخدمتك'}
                </h2>
                <p className="text-[11px] text-text-secondary">
                  مواقيت اليوم في <strong className="text-text-primary">{customCoords.name}</strong> · {liveHijri.fullString}
                </p>
              </div>

              {/* Today's calculated prayer times preview */}
              <div className="rounded-[var(--radius-row)] bg-surface-raised border border-line p-3 space-y-2.5">
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { key: 'Fajr', label: 'الفجر' },
                    { key: 'Sunrise', label: 'الشروق' },
                    { key: 'Dhuhr', label: 'الظهر' },
                    { key: 'Asr', label: 'العصر' },
                    { key: 'Maghrib', label: 'المغرب' },
                    { key: 'Isha', label: 'العشاء' },
                  ].map((item) => (
                    <div
                      key={item.key}
                      className="rounded-lg bg-surface-card border border-line px-2 py-2 text-center"
                    >
                      <div className="text-[10px] font-bold text-text-muted">{item.label}</div>
                      <div className="text-xs font-black text-text-primary mt-0.5 tabular-nums">
                        {todayTimes[item.key as keyof typeof todayTimes]}
                      </div>
                    </div>
                  ))}
                </div>
                <div className="pt-2 border-t border-line flex items-center justify-between text-[11px] font-semibold text-text-secondary">
                  <span>طريقة الحساب</span>
                  <span className="text-text-primary font-bold truncate max-w-[60%]">
                    {CALC_METHOD_LABELS[calcMethod] || calcMethod}
                  </span>
                </div>
              </div>

              <div className="space-y-2">
                <button
                  type="button"
                  onClick={() => handleFinish(false)}
                  className="w-full min-h-11 py-3 px-4 bg-accent hover:bg-accent/90 text-white font-black text-sm rounded-[var(--radius-row)] transition-colors cursor-pointer"
                >
                  ابدأ رحلتي المباركة الآن
                </button>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => goToStep(3)}
                    className="min-h-10 px-4 py-2 bg-surface-raised hover:bg-line/40 border border-line text-text-secondary text-xs font-bold rounded-[var(--radius-row)] transition-colors cursor-pointer"
                  >
                    تعديل
                  </button>
                  <button
                    type="button"
                    onClick={() => handleFinish(true)}
                    className="flex-1 min-h-10 px-3 py-2 bg-surface-raised hover:border-accent/40 border border-line text-text-primary text-xs font-bold rounded-[var(--radius-row)] flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Compass className="w-4 h-4 text-accent-text shrink-0" />
                    <span>جولة سريعة للتعريف بالتطبيق</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
