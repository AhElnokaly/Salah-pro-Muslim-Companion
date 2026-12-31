import React, { useEffect, useState } from 'react';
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
import { DEFAULT_APP_SETTINGS } from '../../config/defaultSettings';
import { AppModalVariant } from '../shared/AppModal';
import { POPULAR_CITIES } from '../../utils/prayerCalc';
import { detectUserLocation, LocationResult } from '../../utils/locationService';
import { openNativeLocationSettings } from '../../services/athanAlarmPlugin';
import { calculateQiblaBearing, bearingToCompassLabel } from '../../utils/qibla';
import { toArabicNumbers } from '../../utils/hijri';
import { SettingExpandableCard, SettingGroupToolbar } from './ui/SettingExpandableCard';
import { useSettingsCardExtras } from './SettingsContext';
import {
  areAllCardsExpanded,
  createInitialExpandedState,
  setAllExpandedCards,
  toggleExpandedCard,
} from './settingsCardState';

interface LocationSettingsTabProps {
  settings: AppSettings;
  setSettings: React.Dispatch<React.SetStateAction<AppSettings>>;
  setAppModal: (modal: { message: string; variant: AppModalVariant } | null) => void;
  embedded?: boolean;
}

const LOCATION_KEYS = ['current', 'gps', 'shortcuts', 'search', 'manual', 'guide'] as const;

export default function LocationSettingsTab({
  settings,
  setSettings,
  setAppModal,
  embedded = false,
}: LocationSettingsTabProps) {
  const isNative = Capacitor.isNativePlatform();
  const [expanded, setExpanded] = useState(() => createInitialExpandedState(LOCATION_KEYS));
  const extras = useSettingsCardExtras();
  const [isAutoLocating, setIsAutoLocating] = useState(false);

  useEffect(() => {
    if (!extras.focusTarget) return;
    if ((LOCATION_KEYS as readonly string[]).includes(extras.focusTarget.cardKey)) {
      setExpanded((prev) => ({ ...prev, [extras.focusTarget!.cardKey]: true }));
    }
  }, [extras.focusTarget?.nonce, extras.focusTarget?.cardKey]);

  const handleResetLocation = () => {
    setSettings((prev) => ({
      ...prev,
      latitude: DEFAULT_APP_SETTINGS.latitude,
      longitude: DEFAULT_APP_SETTINGS.longitude,
      cityName: DEFAULT_APP_SETTINGS.cityName,
      timezoneId: DEFAULT_APP_SETTINGS.timezoneId,
    }));
    setLocationErrorReason(undefined);
    setLocationStatusMsg(`تمت إعادة الموقع إلى ${DEFAULT_APP_SETTINGS.cityName}`);
  };
  const [citySearchFilter, setCitySearchFilter] = useState('');
  const [locationStatusMsg, setLocationStatusMsg] = useState('');
  const [locationErrorReason, setLocationErrorReason] = useState<LocationResult['errorReason']>();
  const [customLat, setCustomLat] = useState<string>(settings.latitude.toString());
  const [customLng, setCustomLng] = useState<string>(settings.longitude.toString());

  const qiblaBearing = Math.round(calculateQiblaBearing(settings.latitude, settings.longitude));
  const qiblaCompass = bearingToCompassLabel(calculateQiblaBearing(settings.latitude, settings.longitude));
  const allExpanded = areAllCardsExpanded(expanded, LOCATION_KEYS);

  const isLocationError = Boolean(
    locationErrorReason ||
      locationStatusMsg.includes('تعذر') ||
      locationStatusMsg.includes('فشل') ||
      locationStatusMsg.includes('رفض')
  );

  return (
    <div className="space-y-3" dir="rtl">
      {!embedded && (
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-[var(--radius-row)] bg-accent/10 border border-accent/20 flex items-center justify-center shrink-0">
            <MapPin className="w-4.5 h-4.5 text-accent-text" />
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-black text-text-primary">إعدادات الموقع الجغرافي والـ GPS</h2>
            <p className="text-xs text-text-muted font-medium">اضغط على أي بطاقة لتعديل الموقع أو عرض التفاصيل</p>
          </div>
        </div>
      )}

      <SettingGroupToolbar
        title="الموقع الجغرافي والقبلة"
        countLabel={`${toArabicNumbers(LOCATION_KEYS.length)} إعدادات`}
        allExpanded={allExpanded}
        onToggleAll={() => setExpanded(setAllExpandedCards(LOCATION_KEYS, !allExpanded))}
        onResetSection={handleResetLocation}
      />

      {locationStatusMsg && (
        <div
          role={isLocationError ? 'alert' : 'status'}
          className={`p-3 rounded-[var(--radius-row)] text-xs font-bold flex items-start gap-2 text-right leading-relaxed border ${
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
      )}

      <div className="space-y-2.5">
        {/* 1. Current Active Location & Qibla */}
        <SettingExpandableCard
          title="الموقع والمدينة الحالية"
          settingId="location:current"
          valueLabel={`${settings.cityName || 'غير محدد'} · القبلة ${toArabicNumbers(qiblaBearing)}° (${qiblaCompass})`}
          icon={Globe}
          iconClassName="bg-accent/12 text-accent-text border-accent/25"
          expanded={expanded.current}
          onExpandedChange={() => setExpanded((prev) => toggleExpandedCard(prev, 'current'))}
          description="تحديد موقعك الجغرافي الدقيق يُستخدم لحساب أوقات الشروق والغروب ومواقيت الصلاة الخمسة واتجاه القبلة محلياً بدون الحاجة للإنترنت."
        >
          <div className="grid grid-cols-3 gap-2">
            <div className="p-2.5 bg-surface-raised rounded-[var(--radius-row)] text-center space-y-1 border border-line">
              <span className="text-[11px] text-text-muted font-bold block">خط العرض</span>
              <span className="text-xs font-black text-accent-text font-mono tabular-nums">
                {settings.latitude.toFixed(4)}°
              </span>
            </div>
            <div className="p-2.5 bg-surface-raised rounded-[var(--radius-row)] text-center space-y-1 border border-line">
              <span className="text-[11px] text-text-muted font-bold block">خط الطول</span>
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

          <button
            type="button"
            onClick={() => {
              window.dispatchEvent(new CustomEvent('change-main-tab', { detail: { tab: 'qibla' } }));
            }}
            className="w-full min-h-11 py-2.5 px-3 bg-surface-raised hover:border-accent/40 text-accent-text border border-line rounded-[var(--radius-row)] text-xs font-black cursor-pointer transition-colors flex items-center justify-center gap-1.5"
          >
            <Compass className="w-4 h-4 shrink-0" />
            <span>فتح بوصلة اتجاه القبلة</span>
          </button>
        </SettingExpandableCard>

        {/* 2. Automatic GPS Detection */}
        <SettingExpandableCard
          title="التحديد التلقائي للموقع (GPS)"
          settingId="location:gps"
          valueLabel={isAutoLocating ? 'جاري التحديد...' : 'الاستعلام من الجهاز أو الشبكة'}
          icon={Navigation}
          expanded={expanded.gps}
          onExpandedChange={() => setExpanded((prev) => toggleExpandedCard(prev, 'gps'))}
          description="يقوم التطبيق بالاستعلام التلقائي من حساس الـ GPS في جهازك أو عبر الشبكة لتحديد أقرب مدينة وإحداثيات بدقة."
        >
          <div className="space-y-2.5">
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
        </SettingExpandableCard>

        {/* 3. Quick Popular Cities */}
        <SettingExpandableCard
          title="اختصارات المدن والمحافظات الكبرى"
          settingId="location:shortcuts"
          valueLabel="اختيار فوري بنقرة واحدة"
          icon={MapPin}
          expanded={expanded.shortcuts}
          onExpandedChange={() => setExpanded((prev) => toggleExpandedCard(prev, 'shortcuts'))}
          description="اضغط على أي مدينة لاختيارها فوراً وتعديل المواقيت وإحداثيات القبلة تلقائياً."
        >
          <div className="flex flex-wrap gap-2">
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
        </SettingExpandableCard>

        {/* 4. Search All Cities */}
        <SettingExpandableCard
          title="قائمة جميع المدن العربية والعالمية"
          settingId="location:search"
          valueLabel={`${toArabicNumbers(POPULAR_CITIES.length)} مدينة متاحة`}
          icon={Search}
          expanded={expanded.search}
          onExpandedChange={() => setExpanded((prev) => toggleExpandedCard(prev, 'search'))}
          description="ابحث باسم مدينتك أو محافظتك أو دولتك بالعربية أو الإنجليزية لاختيار الإحداثيات الرسمية."
        >
          <div className="space-y-3">
            <div className="relative">
              <Search className="w-4 h-4 text-text-muted absolute end-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                placeholder="ابحث عن مدينتك أو محافظتك..."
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
        </SettingExpandableCard>

        {/* 5. Manual Custom Coordinates */}
        <SettingExpandableCard
          title="إدخال إحداثيات جغرافية مخصصة"
          settingId="location:manual"
          valueLabel={`${settings.latitude.toFixed(2)}°, ${settings.longitude.toFixed(2)}°`}
          icon={Edit3}
          expanded={expanded.manual}
          onExpandedChange={(open) => {
            if (open) {
              setCustomLat(settings.latitude.toString());
              setCustomLng(settings.longitude.toString());
            }
            setExpanded((prev) => toggleExpandedCard(prev, 'manual'));
          }}
          description="مفيد للمناطق الصحراوية أو الرحلات البحرية والبرية التي لا تتوافر فيها أسماء مدن مسجلة."
        >
          <div className="space-y-3">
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
                  setExpanded((prev) => ({ ...prev, manual: false }));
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
        </SettingExpandableCard>

        {/* 6. GPS Help & Troubleshooting */}
        <SettingExpandableCard
          title="دليل تفعيل إذن الموقع وحل المشاكل"
          settingId="location:guide"
          valueLabel="خطوات أندرويد والمتصفح وآيفون"
          icon={HelpCircle}
          iconClassName="bg-surface-raised text-text-muted border-line"
          expanded={expanded.guide}
          onExpandedChange={() => setExpanded((prev) => toggleExpandedCard(prev, 'guide'))}
          description="إذا تعذر التحديد التلقائي عند الضغط على زر الـ GPS، اتبع الخطوات التالية حسب جهازك:"
        >
          <ul className="space-y-2.5 text-xs text-text-secondary font-medium leading-relaxed">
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
        </SettingExpandableCard>
      </div>
    </div>
  );
}
