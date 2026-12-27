import React, { useState } from 'react';
import { Capacitor } from '@capacitor/core';
import {
  MapPin,
  Globe,
  Compass,
  Navigation,
  Loader2,
  CheckCircle2,
  AlertTriangle,
  Search,
  Edit3,
  Check,
  HelpCircle,
  Lock,
  Settings2,
} from 'lucide-react';
import { AppSettings } from '../../types';
import { AppModalVariant } from '../shared/AppModal';
import { POPULAR_CITIES } from '../../utils/prayerCalc';
import { detectUserLocation, LocationResult } from '../../utils/locationService';
import { openNativeLocationSettings } from '../../services/athanAlarmPlugin';
import { calculateQiblaBearing, bearingToCompassLabel } from '../../utils/qibla';
import { toArabicNumbers } from '../../utils/hijri';

interface LocationSettingsTabProps {
  settings: AppSettings;
  setSettings: React.Dispatch<React.SetStateAction<AppSettings>>;
  setAppModal: (modal: { message: string; variant: AppModalVariant } | null) => void;
  embedded?: boolean;
}

export default function LocationSettingsTab({
  settings,
  setSettings,
  setAppModal,
  embedded = false,
}: LocationSettingsTabProps) {
  const isNative = Capacitor.isNativePlatform();
  const [isAutoLocating, setIsAutoLocating] = useState(false);
  const [citySearchFilter, setCitySearchFilter] = useState('');
  const [locationStatusMsg, setLocationStatusMsg] = useState('');
  const [locationErrorReason, setLocationErrorReason] = useState<LocationResult['errorReason']>();
  const [customLat, setCustomLat] = useState<string>('');
  const [customLng, setCustomLng] = useState<string>('');
  const [showManualCoords, setShowManualCoords] = useState(false);
  const [showGpsGuide, setShowGpsGuide] = useState(false);

  const qiblaBearing = Math.round(calculateQiblaBearing(settings.latitude, settings.longitude));
  const qiblaCompass = bearingToCompassLabel(calculateQiblaBearing(settings.latitude, settings.longitude));

  return (
    <div className="space-y-4" dir="rtl">
      {!embedded && (
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-[var(--radius-row)] bg-accent/10 border border-accent/20 flex items-center justify-center shrink-0">
            <MapPin className="w-4.5 h-4.5 text-accent-text" />
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-black text-text-primary">إعدادات الموقع الجغرافي والـ GPS</h2>
            <p className="text-xs text-text-muted font-medium">ضبط المدينة أو الإحداثيات لحساب المواقيت واتجاه القبلة</p>
          </div>
        </div>
      )}

      {/* Current Active Location Card & Qibla Bearing */}
      <div className="bg-surface-card rounded-[var(--radius-card)] p-4 border border-line space-y-3.5">
        <div className="flex items-center justify-between gap-2 border-b border-line pb-3 flex-wrap">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-10 h-10 bg-accent text-white rounded-[var(--radius-row)] flex items-center justify-center shrink-0">
              <Globe className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <span className="text-[11px] text-text-muted font-bold block">الموقع والمدينة الحالية</span>
              <h3 className="text-base font-black text-text-primary flex items-center gap-2 flex-wrap">
                <span>{settings.cityName || 'غير محدد'}</span>
                <span className="text-[11px] bg-accent/10 text-accent-text font-extrabold px-2 py-0.5 rounded-[var(--radius-row)] border border-accent/25 whitespace-nowrap">
                  نشط
                </span>
              </h3>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              window.dispatchEvent(new CustomEvent('change-main-tab', { detail: { tab: 'qibla' } }));
            }}
            className="min-h-10 py-1.5 px-3 bg-surface-raised hover:border-accent/40 text-accent-text border border-line rounded-[var(--radius-row)] text-xs font-black cursor-pointer transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0"
          >
            <Compass className="w-4 h-4 shrink-0" />
            <span>اتجاه القبلة</span>
          </button>
        </div>

        <p className="text-xs text-text-secondary leading-relaxed font-medium">
          تحديد موقعك الجغرافي الدقيق يُستخدم لحساب أوقات الشروق والغروب ومواقيت الصلاة الخمسة بدقة فلكية متناهية بدون الحاجة لاتصال بالإنترنت.
        </p>

        {/* Geographical Coordinates Grid */}
        <div className="grid grid-cols-3 gap-2 pt-0.5">
          <div className="p-2.5 bg-surface-raised rounded-[var(--radius-row)] text-center space-y-1 border border-line">
            <span className="text-[11px] text-text-muted font-bold block">خط العرض (Lat)</span>
            <span className="text-xs font-black text-accent-text font-mono tabular-nums">
              {settings.latitude.toFixed(4)}°
            </span>
          </div>
          <div className="p-2.5 bg-surface-raised rounded-[var(--radius-row)] text-center space-y-1 border border-line">
            <span className="text-[11px] text-text-muted font-bold block">خط الطول (Lng)</span>
            <span className="text-xs font-black text-accent-text font-mono tabular-nums">
              {settings.longitude.toFixed(4)}°
            </span>
          </div>
          <div className="p-2.5 bg-surface-raised rounded-[var(--radius-row)] text-center space-y-1 border border-line">
            <span className="text-[11px] text-text-muted font-bold block">زاوية القبلة</span>
            <span className="text-xs font-black text-gold-text tabular-nums">
              {toArabicNumbers(qiblaBearing)}° ({qiblaCompass})
            </span>
          </div>
        </div>
      </div>

      {/* GPS Automatic Location Detector */}
      <div className="bg-surface-card rounded-[var(--radius-card)] p-4 border border-line space-y-3.5">
        <div className="flex items-center gap-2">
          <Navigation className="w-4 h-4 text-accent-text shrink-0" />
          <h3 className="text-sm font-black text-text-primary">التحديد التلقائي للموقع (GPS / شبكة الاتصال)</h3>
        </div>

        <p className="text-xs text-text-muted leading-relaxed font-medium">
          اضغط على الزر التالي ليقوم التطبيق بالاستعلام التلقائي من حساس الـ GPS في جهازك أو عبر الشبكة لتحديد أقرب مدينة بدقة.
        </p>

        <button
          type="button"
          disabled={isAutoLocating}
          onClick={async () => {
            setIsAutoLocating(true);
            setLocationStatusMsg('');
            setLocationErrorReason(undefined);
            try {
              const res = await detectUserLocation();
              if (res.source === 'fallback') {
                setLocationErrorReason(res.errorReason);
                setLocationStatusMsg(
                  res.message || 'تعذر التحديد التلقائي. تم الإبقاء على مدينتك الحالية؛ يمكنك الاختيار يدوياً من القائمة.'
                );
                return;
              }
              setSettings((prev) => ({
                ...prev,
                latitude: res.latitude,
                longitude: res.longitude,
                cityName: res.cityName,
              }));
              setLocationStatusMsg(res.message || `تم تحديث الموقع إلى ${res.cityName}`);
            } catch (e) {
              console.error(e);
              setLocationErrorReason('unavailable');
              setLocationStatusMsg(
                isNative
                  ? 'تعذر تحديد الموقع عبر التطبيق حالياً. تأكد من منح إذن الموقع وتفعيل الـ GPS في الهاتف.'
                  : 'فشل تحديد الموقع تلقائياً. يرجى التأكد من سماح المتصفح بإذن الموقع الجغرافي أو اختيار مدينتك من القائمة أسفله.'
              );
            } finally {
              setIsAutoLocating(false);
            }
          }}
          className="w-full min-h-11 py-3 px-4 bg-accent hover:bg-accent/90 text-white rounded-[var(--radius-row)] text-xs font-black transition-colors cursor-pointer flex items-center justify-center gap-2 disabled:opacity-60"
        >
          {isAutoLocating ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin text-white" />
              <span>جاري تحديد موقعك التلقائي بدقة فلكية...</span>
            </>
          ) : (
            <>
              <Navigation className="w-4 h-4 text-white" />
              <span>تحديث موقعي التلقائي الآن (GPS)</span>
            </>
          )}
        </button>

        {locationStatusMsg && (() => {
          const isLocationError = Boolean(
            locationErrorReason ||
              locationStatusMsg.includes('تعذر') ||
              locationStatusMsg.includes('فشل') ||
              locationStatusMsg.includes('رفض')
          );
          return (
          <div className="space-y-2.5">
            <div
              role={isLocationError ? 'alert' : 'status'}
              className={`p-3 rounded-[var(--radius-row)] text-xs font-bold flex items-start gap-2.5 text-right leading-relaxed border ${
                isLocationError
                  ? 'bg-gold/10 border-gold/30 text-gold-text'
                  : 'bg-accent/10 border-accent/25 text-accent-text'
              }`}
            >
              {isLocationError ? (
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              ) : (
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              )}
              <span>{locationStatusMsg}</span>
            </div>

            {isNative && (locationErrorReason === 'permission_denied' || locationErrorReason === 'gps_disabled') && (
              <button
                type="button"
                onClick={() => openNativeLocationSettings(locationErrorReason === 'permission_denied')}
                className="w-full min-h-10 py-2 px-3 rounded-[var(--radius-row)] bg-surface-raised border border-accent/40 text-accent-text text-xs font-black flex items-center justify-center gap-1.5 hover:bg-accent/10 transition-colors cursor-pointer"
              >
                <Settings2 className="w-4 h-4 shrink-0" />
                <span>
                  {locationErrorReason === 'permission_denied'
                    ? 'فتح إعدادات أذونات تطبيق همّتي'
                    : 'فتح إعدادات تفعيل الـ GPS في الهاتف'}
                </span>
              </button>
            )}
          </div>
          );
        })()}
      </div>

      {/* Quick Popular Cities Shortcuts */}
      <div className="bg-surface-card rounded-[var(--radius-card)] p-4 sm:p-5 border border-line space-y-3">
        <div className="flex items-center gap-2">
          <MapPin className="w-4 h-4 text-accent-text shrink-0" />
          <h3 className="text-sm font-black text-text-primary">اختصارات سريعة للمدن والمحافظات الكبرى</h3>
        </div>
        <p className="text-xs text-text-muted leading-relaxed font-medium">
          اضغط على أي مدينة لاختيارها فوراً وتعديل المواقيت وإحداثيات القبلة تلقائياً:
        </p>
        <div className="flex flex-wrap gap-2 pt-1">
          {[
            { name: 'Cairo', label: 'القاهرة' },
            { name: 'Alexandria', label: 'الإسكندرية' },
            { name: 'Makkah', label: 'مكة المكرمة' },
            { name: 'Medina', label: 'المدينة المنورة' },
            { name: 'Riyadh', label: 'الرياض' },
            { name: 'Jeddah', label: 'جدة' },
            { name: 'Dubai', label: 'دبي' },
            { name: 'Amman', label: 'عمان' },
            { name: 'Dammam', label: 'الدمام' },
            { name: 'Baghdad', label: 'بغداد' },
            { name: 'Tunis', label: 'تونس' },
            { name: 'Casablanca', label: 'الدار البيضاء' },
          ].map((item) => {
            const cityData = POPULAR_CITIES.find((c) => c.name === item.name || c.arabicName === item.label);
            if (!cityData) return null;
            const isSelected = settings.cityName === cityData.arabicName || settings.cityName === cityData.name;
            return (
              <button
                key={item.name}
                type="button"
                onClick={() => {
                  setSettings((prev) => ({
                    ...prev,
                    cityName: cityData.arabicName,
                    latitude: cityData.lat,
                    longitude: cityData.lng,
                    timezoneId: cityData.timezone,
                  }));
                  setLocationErrorReason(undefined);
                  setLocationStatusMsg(`تم تحديد ${cityData.arabicName} بنجاح`);
                }}
                className={`min-h-10 py-2 px-3.5 rounded-[var(--radius-row)] text-xs font-black transition-colors cursor-pointer border whitespace-nowrap ${
                  isSelected
                    ? 'bg-accent text-white border-accent shadow-xs'
                    : 'bg-surface-raised text-text-secondary border-line hover:text-text-primary hover:border-accent/40'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Search & Comprehensive City Selector */}
      <div className="bg-surface-card rounded-[var(--radius-card)] p-4 sm:p-5 border border-line space-y-4">
        <h3 className="text-sm font-black text-text-primary">قائمة جميع المحافظات والمدن العربية والعالمية</h3>
        <p className="text-xs text-text-muted leading-relaxed font-medium">
          يمكنك البحث باسم مدينتك أو محافظتك أو دولتك من القائمة التالية المحدثة بجميع الإحداثيات الرسمية:
        </p>

        <div className="relative">
          <Search className="w-4 h-4 text-text-muted absolute end-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            placeholder="ابحث عن مدينتك أو محافظتك باللغة العربية أو الإنجليزية..."
            value={citySearchFilter}
            onChange={(e) => setCitySearchFilter(e.target.value)}
            className="w-full min-h-11 bg-surface-raised border border-line text-text-primary rounded-[var(--radius-row)] pe-10 ps-4 py-2.5 text-xs font-bold outline-none focus:ring-2 focus:ring-accent/40"
          />
        </div>

        <select
          value={settings.cityName}
          onChange={(e) => {
            const val = e.target.value;
            const found = POPULAR_CITIES.find((c) => c.arabicName === val || c.name === val);
            if (found) {
              setSettings((prev) => ({
                ...prev,
                cityName: found.arabicName,
                latitude: found.lat,
                longitude: found.lng,
                timezoneId: found.timezone,
              }));
              setLocationErrorReason(undefined);
              setLocationStatusMsg(`تم تحديد مدينة ${found.arabicName} (${found.country}) بنجاح`);
            }
          }}
          className="w-full min-h-11 bg-surface-raised border border-line text-text-primary rounded-[var(--radius-row)] px-4 py-2.5 text-xs font-bold outline-none focus:ring-2 focus:ring-accent/40 cursor-pointer"
        >
          {POPULAR_CITIES.filter(
            (c) =>
              !citySearchFilter ||
              c.arabicName.includes(citySearchFilter) ||
              c.name.toLowerCase().includes(citySearchFilter.toLowerCase()) ||
              c.country.includes(citySearchFilter)
          ).map((c) => (
            <option key={c.name} value={c.arabicName}>
              {c.arabicName} — ({c.country})
            </option>
          ))}
        </select>
      </div>

      {/* Manual Custom Coordinates Entry */}
      <div className="bg-surface-card rounded-[var(--radius-card)] p-4 sm:p-5 border border-line space-y-4">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-2">
            <Edit3 className="w-4 h-4 text-accent-text shrink-0" />
            <h3 className="text-sm font-black text-text-primary">إدخال إحداثيات جغرافية مخصصة</h3>
          </div>
          <button
            type="button"
            onClick={() => {
              setShowManualCoords(!showManualCoords);
              if (!showManualCoords) {
                setCustomLat(settings.latitude.toString());
                setCustomLng(settings.longitude.toString());
              }
            }}
            className="min-h-10 text-xs font-black text-accent-text bg-surface-raised px-3 py-1.5 rounded-[var(--radius-row)] border border-line cursor-pointer hover:border-accent/40 transition-colors whitespace-nowrap"
          >
            {showManualCoords ? 'إخفاء الإدخال اليدوي' : 'تعديل الإحداثيات يدوياً'}
          </button>
        </div>

        {showManualCoords && (
          <div className="space-y-3 pt-3 border-t border-line">
            <p className="text-xs text-text-muted font-medium leading-relaxed">
              مفيد للمناطق الصحراوية، أو الرحلات البحرية والبرية التي لا تتوافر فيها أسماء مدن مسجلة:
            </p>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-[11px] font-bold text-text-secondary block mb-1">خط العرض (Latitude)</label>
                <input
                  type="number"
                  step="any"
                  placeholder="مثال: 30.0444"
                  value={customLat}
                  onChange={(e) => setCustomLat(e.target.value)}
                  className="w-full min-h-11 bg-surface-raised border border-line rounded-[var(--radius-row)] px-3 py-2 text-xs font-mono tabular-nums text-text-primary outline-none focus:ring-2 focus:ring-accent/40"
                />
              </div>
              <div>
                <label className="text-[11px] font-bold text-text-secondary block mb-1">خط الطول (Longitude)</label>
                <input
                  type="number"
                  step="any"
                  placeholder="مثال: 31.2357"
                  value={customLng}
                  onChange={(e) => setCustomLng(e.target.value)}
                  className="w-full min-h-11 bg-surface-raised border border-line rounded-[var(--radius-row)] px-3 py-2 text-xs font-mono tabular-nums text-text-primary outline-none focus:ring-2 focus:ring-accent/40"
                />
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                const latNum = parseFloat(customLat);
                const lngNum = parseFloat(customLng);
                if (!isNaN(latNum) && !isNaN(lngNum) && latNum >= -90 && latNum <= 90 && lngNum >= -180 && lngNum <= 180) {
                  setSettings((prev) => ({
                    ...prev,
                    latitude: latNum,
                    longitude: lngNum,
                    cityName: `موقع مخصص (${latNum.toFixed(2)}°, ${lngNum.toFixed(2)}°)`,
                  }));
                  setLocationErrorReason(undefined);
                  setLocationStatusMsg('تم حفظ وتحديث الإحداثيات المخصصة بنجاح');
                  setShowManualCoords(false);
                } else {
                  setAppModal({
                    message: 'يرجى إدخال قيم صحيحة لخطوط العرض (-90 إلى 90) وخطوط الطول (-180 إلى 180).',
                    variant: 'error',
                  });
                }
              }}
              className="w-full min-h-11 py-2.5 bg-accent hover:bg-accent/90 text-white rounded-[var(--radius-row)] text-xs font-black transition-colors cursor-pointer flex items-center justify-center gap-1.5"
            >
              <Check className="w-4 h-4" />
              <span>حفظ وتطبيق الإحداثيات المخصصة</span>
            </button>
          </div>
        )}
      </div>

      {/* GPS Help & Permissions Guide */}
      <div className="bg-surface-card rounded-[var(--radius-card)] p-4 border border-line space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <HelpCircle className="w-4 h-4 text-text-muted shrink-0" />
            <h3 className="text-xs font-black text-text-primary">طريقة تفعيل إذن الموقع الجغرافي وحل المشاكل</h3>
          </div>
          <button
            type="button"
            onClick={() => setShowGpsGuide(!showGpsGuide)}
            className="min-h-9 px-2.5 text-xs text-accent-text font-bold hover:underline cursor-pointer shrink-0"
          >
            {showGpsGuide ? 'إغلاق الدليل' : 'عرض خطوات التفعيل'}
          </button>
        </div>

        {showGpsGuide && (
          <div className="text-xs text-text-secondary space-y-2.5 pt-3 border-t border-line font-medium leading-relaxed">
            <p>إذا تعذر التحديد التلقائي عند الضغط على زر الـ GPS:</p>
            <ul className="space-y-2 pe-1">
              <li className="flex items-start gap-2">
                <Settings2 className="w-3.5 h-3.5 text-accent-text shrink-0 mt-1" />
                <span>
                  <strong>في تطبيق أندرويد (همّتي):</strong> فعّل خدمة الموقع (GPS) من شريط الإشعارات، ثم افتح إعدادات الهاتف ← التطبيقات ← همّتي ← الأذونات ← الموقع الجغرافي ← اختر «السماح عند استخدام التطبيق».
                </span>
              </li>
              <li className="flex items-start gap-2">
                <Lock className="w-3.5 h-3.5 text-accent-text shrink-0 mt-1" />
                <span>
                  <strong>في متصفح الجوال (Chrome / Samsung):</strong> اضغط على أيقونة القفل بجوار عنوان الموقع في الأعلى، ثم اختر «الأذونات / إعدادات الموقع» واسمح بـ (Location).
                </span>
              </li>
              <li className="flex items-start gap-2">
                <Globe className="w-3.5 h-3.5 text-accent-text shrink-0 mt-1" />
                <span>
                  <strong>على آيفون (Safari):</strong> الإعدادات ← الخصوصية والأمان ← خدمات الموقع ← Safari ← اختر «أثناء استخدام التطبيق».
                </span>
              </li>
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
