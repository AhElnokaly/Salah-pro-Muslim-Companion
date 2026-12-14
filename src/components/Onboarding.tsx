/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { safeSetItem } from '../utils/storage';
import { Compass, MapPin, ChevronLeft, Sun, Heart, Info, User, Sparkles } from 'lucide-react';
import { AppSettings, PrayerName } from '../types';
import { POPULAR_CITIES } from '../utils/prayerCalc';
import { detectUserLocation } from '../utils/locationService';
import { toArabicNumbers } from '../utils/hijri';

interface OnboardingProps {
  onComplete: (settings: AppSettings, lastPrayerDone: { prayer: PrayerName; wasOnTime: boolean }) => void;
}

export default function Onboarding({ onComplete }: OnboardingProps) {
  const [step, setStep] = useState(1);
  const [loadingLoc, setLoadingLoc] = useState(false);
  const [errorLoc, setErrorLoc] = useState('');

  // Settings being gathered
  const [selectedCity, setSelectedCity] = useState(POPULAR_CITIES[0]);
  const [customCoords, setCustomCoords] = useState({ lat: 30.0444, lng: 31.2357, name: 'القاهرة' });
  const [calcMethod, setCalcMethod] = useState('Egypt');
  const [madhab, setMadhab] = useState<'standard' | 'hanafi'>('standard');
  const [hijriOffset, setHijriOffset] = useState(0);
  const [gender, setGender] = useState<'male' | 'female'>('male');

  // Last prayer state
  const [lastPrayer, setLastPrayer] = useState<PrayerName>('Dhuhr');
  const [wasOnTime, setWasOnTime] = useState(true);

  const requestLocation = async () => {
    setLoadingLoc(true);
    setErrorLoc('');
    try {
      const res = await detectUserLocation();
      if (res.source === 'fallback') {
        setErrorLoc(res.message || 'لم نتمكن من تحديد موقعك تلقائياً. يرجى اختيار مدينتك من القائمة أدناه.');
        return;
      }
      setCustomCoords({ lat: res.latitude, lng: res.longitude, name: res.cityName });
      setSelectedCity({
        name: res.cityName,
        arabicName: res.cityName,
        lat: res.latitude,
        lng: res.longitude,
        country: 'Local',
      });
      setStep(2);
    } catch (err) {
      console.error(err);
      setErrorLoc('لم نتمكن من تحديد موقعك تلقائياً. يرجى اختيار مدينتك من القائمة أدناه.');
    } finally {
      setLoadingLoc(false);
    }
  };

  const handleCitySelect = (city: typeof POPULAR_CITIES[0]) => {
    setSelectedCity(city);
    setCustomCoords({ lat: city.lat, lng: city.lng, name: city.arabicName });
    setStep(2);
  };

  const handleFinish = () => {
    const finalSettings: AppSettings = {
      latitude: customCoords.lat,
      longitude: customCoords.lng,
      cityName: customCoords.name,
      timezoneId: selectedCity?.timezone,
      calcMethod,
      madhab,
      hijriOffset,
      gender,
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

    safeSetItem('salah_show_post_onboarding_welcome', 'true');
    onComplete(finalSettings, { prayer: lastPrayer, wasOnTime });
  };

  return (
    <div id="onboarding-root" className="min-h-screen bg-surface-page flex flex-col items-center justify-center p-4" dir="rtl">
      <div className="w-full max-w-md bg-surface-card rounded-[var(--radius-card)] shadow-2xl p-6 border border-line transition-colors">

        {/* App Logo & Branding */}
        <div className="flex items-center justify-center gap-3 mb-5 pb-4 border-b border-line">
          <div className="shrink-0">
            <img
              src="/muslim_companion_icon.png"
              alt="شعار تطبيق هِمَّتِي"
              onError={(e) => { (e.currentTarget as HTMLImageElement).src = '/hemmaty_logo.png'; }}
              className="w-10 h-10 rounded-[var(--radius-row)] object-cover border border-gold/25"
            />
          </div>
          <div>
            <h1 className="text-sm font-black text-text-primary leading-tight">تطبيق هِمَّتِي الإيماني</h1>
            <p className="text-[11px] text-text-muted font-bold">رفيقك الذكي لمواقيت الصلاة والقرآن والطاعات</p>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="flex justify-between items-center gap-3 mb-6">
          <div className="flex gap-1.5 w-full">
            {[1, 2, 3].map((s) => (
              <div
                key={s}
                className={`h-2 flex-1 rounded-full transition-colors duration-300 ${
                  s <= step ? 'bg-accent' : 'bg-surface-raised'
                }`}
              />
            ))}
          </div>
          <span className="text-xs font-bold text-text-muted whitespace-nowrap shrink-0 tabular-nums">
            خطوة {toArabicNumbers(step)} من {toArabicNumbers(3)}
          </span>
        </div>

        {/* STEP 1: Location Setup */}
        {step === 1 && (
          <div id="onboarding-step-1" className="space-y-5">
            <div className="text-center space-y-2">
              <div className="inline-flex p-3.5 bg-accent/12 text-accent-text rounded-2xl border border-accent/20 mb-1">
                <MapPin className="w-7 h-7" />
              </div>
              <h2 className="text-xl font-black text-text-primary">تحديد موقعك لمواقيت دقيقة</h2>
              <p className="text-xs text-text-secondary leading-relaxed">
                يحتاج التطبيق لمعرفة موقعك لحساب مواقيت الصلاة واتجاه القبلة بدقة متناهية.
              </p>
            </div>

            <button
              id="btn-use-gps"
              type="button"
              onClick={requestLocation}
              disabled={loadingLoc}
              className="w-full min-h-12 py-3.5 px-4 bg-accent hover:bg-accent/90 text-white font-black text-sm rounded-[var(--radius-row)] flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-60"
            >
              <Compass className={`w-5 h-5 shrink-0 ${loadingLoc ? 'animate-spin' : ''}`} />
              <span>{loadingLoc ? 'جاري تحديد موقعك...' : 'تحديد الموقع تلقائياً عبر GPS'}</span>
            </button>

            {errorLoc && (
              <div className="p-3 bg-gold/10 text-gold-text rounded-[var(--radius-row)] text-xs flex items-start gap-2 border border-gold/25 leading-relaxed font-semibold">
                <Info className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{errorLoc}</span>
              </div>
            )}

            <div className="relative flex py-1 items-center">
              <div className="flex-grow border-t border-line" />
              <span className="shrink-0 mx-3 text-xs text-text-muted font-bold">أو اختر مدينتك من القائمة</span>
              <div className="flex-grow border-t border-line" />
            </div>

            <div className="max-h-56 overflow-y-auto pe-1 no-scrollbar grid grid-cols-2 gap-2">
              {POPULAR_CITIES.map((city) => (
                <button
                  key={city.name}
                  type="button"
                  onClick={() => handleCitySelect(city)}
                  className="min-h-11 p-3 bg-surface-raised hover:bg-accent/12 hover:text-accent-text text-text-primary font-bold rounded-[var(--radius-row)] text-sm transition-colors border border-line hover:border-accent/40 cursor-pointer"
                >
                  {city.arabicName}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* STEP 2: Settings and Preferences */}
        {step === 2 && (
          <div id="onboarding-step-2" className="space-y-5">
            <div className="text-center space-y-2">
              <div className="inline-flex p-3.5 bg-gold/12 text-gold-text rounded-2xl border border-gold/20 mb-1">
                <Sun className="w-7 h-7" />
              </div>
              <h2 className="text-xl font-black text-text-primary">طريقة الحساب والفقه</h2>
              <p className="text-xs text-text-secondary">اختر طريقة الحساب المعتمدة في منطقتك لضمان تطابق الأذان.</p>
            </div>

            <div className="space-y-4">
              {/* Calc Method */}
              <div className="space-y-1.5">
                <label className="text-xs font-black text-text-secondary block">طريقة الحساب:</label>
                <select
                  value={calcMethod}
                  onChange={(e) => setCalcMethod(e.target.value)}
                  className="w-full min-h-11 px-3.5 py-2.5 bg-surface-raised border border-line rounded-[var(--radius-row)] text-sm text-text-primary font-bold focus:outline-none focus:border-accent"
                >
                  <option value="Egypt">الهيئة المصرية العامة للمساحة</option>
                  <option value="UmmAlQura">أم القرى (مكة المكرمة)</option>
                  <option value="ISNA">الجمعية الإسلامية لأمريكا الشمالية (ISNA)</option>
                  <option value="MWL">رابطة العالم الإسلامي</option>
                  <option value="Karachi">جامعة العلوم الإسلامية بكراتشي</option>
                  <option value="Gulf">منطقة الخليج العربي</option>
                </select>
              </div>

              {/* Madhab */}
              <div className="space-y-1.5">
                <label className="text-xs font-black text-text-secondary block">مذهب صلاة العصر:</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setMadhab('standard')}
                    className={`min-h-11 p-3 rounded-[var(--radius-row)] border text-xs font-bold transition-colors cursor-pointer ${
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
                    className={`min-h-11 p-3 rounded-[var(--radius-row)] border text-xs font-bold transition-colors cursor-pointer ${
                      madhab === 'hanafi'
                        ? 'border-accent bg-accent/12 text-accent-text'
                        : 'border-line bg-surface-raised text-text-secondary hover:text-text-primary'
                    }`}
                  >
                    الحنفي
                  </button>
                </div>
              </div>

              {/* Hijri Adjustment */}
              <div className="space-y-1.5">
                <label className="text-xs font-black text-text-secondary block">تعديل التاريخ الهجري (أيام):</label>
                <div className="flex items-center justify-between bg-surface-raised p-2 rounded-[var(--radius-row)] border border-line">
                  <button
                    type="button"
                    onClick={() => setHijriOffset(prev => Math.max(-2, prev - 1))}
                    aria-label="إنقاص يوم من التاريخ الهجري"
                    className="w-10 h-10 bg-surface-card rounded-lg flex items-center justify-center font-black text-text-secondary border border-line hover:text-text-primary cursor-pointer"
                  >
                    -
                  </button>
                  <span className="font-bold text-text-primary text-sm tabular-nums">
                    {hijriOffset === 0 ? 'تطابق الحساب الفلكي' : `${hijriOffset > 0 ? '+' : ''}${toArabicNumbers(hijriOffset)} يوم`}
                  </span>
                  <button
                    type="button"
                    onClick={() => setHijriOffset(prev => Math.min(2, prev + 1))}
                    aria-label="زيادة يوم إلى التاريخ الهجري"
                    className="w-10 h-10 bg-surface-card rounded-lg flex items-center justify-center font-black text-text-secondary border border-line hover:text-text-primary cursor-pointer"
                  >
                    +
                  </button>
                </div>
              </div>

              {/* Gender Selection */}
              <div className="space-y-1.5">
                <label className="text-xs font-black text-text-secondary block">النوع وإعدادات الرخصة الشرعية:</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setGender('male')}
                    className={`min-h-11 p-3 rounded-[var(--radius-row)] border text-sm font-bold transition-colors cursor-pointer flex items-center justify-center gap-2 ${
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
                    className={`min-h-11 p-3 rounded-[var(--radius-row)] border text-sm font-bold transition-colors cursor-pointer flex items-center justify-center gap-2 ${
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
                  <p className="text-[11px] text-accent-text font-semibold leading-relaxed mt-1.5 flex items-start gap-1.5 bg-accent/10 p-2.5 rounded-[var(--radius-row)] border border-accent/20">
                    <Sparkles className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                    <span>يتيح وضع المرأة المسلمة تسجيل الصلوات كـ «عذر شرعي» دون إنقاص الإنجاز أو قطع التتابع الإيماني.</span>
                  </p>
                )}
              </div>
            </div>

            <div className="flex gap-2.5">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="flex-1 min-h-11 py-3 bg-surface-raised hover:bg-line/40 border border-line text-text-secondary font-bold rounded-[var(--radius-row)] transition-colors cursor-pointer"
              >
                رجوع
              </button>
              <button
                type="button"
                onClick={() => setStep(3)}
                className="flex-1 min-h-11 py-3 bg-accent hover:bg-accent/90 text-white font-black rounded-[var(--radius-row)] flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <span>متابعة</span>
                <ChevronLeft className="w-4 h-4 shrink-0" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 3: Last prayer question (Smart start point) */}
        {step === 3 && (
          <div id="onboarding-step-3" className="space-y-5">
            <div className="text-center space-y-2">
              <div className="inline-flex p-3.5 bg-accent/12 text-accent-text rounded-2xl border border-accent/20 mb-1">
                <Heart className="w-7 h-7" />
              </div>
              <h2 className="text-xl font-black text-text-primary">نقطة بداية ذكية للتتبع</h2>
              <p className="text-xs text-text-secondary leading-relaxed">
                نود معرفة آخر صلاة صليتها لنبدأ تتبع الفوائت بشكل صحيح بدون ملء خانات فارغة غير حقيقية.
              </p>
            </div>

            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-xs font-black text-text-secondary block">ما هي آخر فريضة أديتها اليوم؟</label>
                <div className="grid grid-cols-3 gap-2">
                  {(['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'] as PrayerName[]).map((p) => {
                    const arabicNames: Record<string, string> = {
                      Fajr: 'الفجر', Dhuhr: 'الظهر', Asr: 'العصر', Maghrib: 'المغرب', Isha: 'العشاء',
                    };
                    return (
                      <button
                        key={p}
                        type="button"
                        onClick={() => setLastPrayer(p)}
                        className={`min-h-11 p-2.5 rounded-[var(--radius-row)] border text-sm font-bold transition-colors cursor-pointer ${
                          lastPrayer === p
                            ? 'border-accent bg-accent/12 text-accent-text'
                            : 'border-line bg-surface-raised text-text-secondary hover:text-text-primary'
                        }`}
                      >
                        {arabicNames[p]}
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

            <div className="flex gap-2.5">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="flex-1 min-h-11 py-3 bg-surface-raised hover:bg-line/40 border border-line text-text-secondary font-bold rounded-[var(--radius-row)] transition-colors cursor-pointer"
              >
                رجوع
              </button>
              <button
                type="button"
                onClick={handleFinish}
                className="flex-1 min-h-11 py-3 bg-accent hover:bg-accent/90 text-white font-black rounded-[var(--radius-row)] flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                ابدأ رحلتي المباركة
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
