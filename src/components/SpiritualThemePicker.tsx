import React, { memo, useState, useEffect, useRef } from 'react';
import { BackdropType } from '../types';
import {
  Check,
  ImagePlus,
  Loader2,
  Clock,
  X,
  Sparkles,
  Sun,
  Moon,
  RefreshCw,
  Sunrise,
  Sunset,
  Image,
  Trash2,
  AlertTriangle,
} from 'lucide-react';
import {
  CustomWallpaper,
  WallpaperTimingSlot,
  getAllCustomWallpapersSync,
  subscribeCustomWallpapers,
  saveCustomWallpaper,
  deleteCustomWallpaper,
  getCustomWallpaperSync,
  assignTimingToWallpaper,
  renameCustomWallpaper,
} from '../utils/customWallpaperStorage';

import fridayImg from '../assets/images/friday_mosque_backdrop.jpg';
import darkMosqueImg from '../assets/images/mosque_backdrop_dark.jpg';
import lightMosqueImg from '../assets/images/mosque_backdrop_light.jpg';
import bannerImg from '../assets/images/mosque_banner.jpg';

export interface ThemeOption {
  id: BackdropType | string;
  name: string;
  desc: string;
  badge?: string;
}

export const DEFAULT_MOSQUE_THEMES: ThemeOption[] = [
  {
    id: 'auto',
    name: 'تلقائي مع الوقت',
    desc: 'يتغير مع وقت الصلاة والجمعة',
  },
  {
    id: 'mosque_1',
    name: 'صورة مسجد ١',
    desc: 'المسجد النهاري المشرق',
  },
  {
    id: 'mosque_2',
    name: 'صورة مسجد ٢',
    desc: 'المسجد الليلي الروحاني',
  },
  {
    id: 'mosque_3',
    name: 'صورة مسجد ٣',
    desc: 'أجواء يوم الجمعة المباركة',
  },
  {
    id: 'mosque_4',
    name: 'صورة مسجد ٤',
    desc: 'المحراب والمآذن العالية',
  },
];

export const SPIRITUAL_THEMES = DEFAULT_MOSQUE_THEMES;

export interface TimingSlotOption {
  id: WallpaperTimingSlot;
  label: string;
  desc: string;
  iconKey: 'image' | 'moon' | 'sunrise' | 'sun' | 'sunset' | 'sparkles';
}

export const TIMING_SLOT_OPTIONS: TimingSlotOption[] = [
  { id: 'none', label: 'يدوي فقط (بدون توقيت)', desc: 'يظهر فقط عند اختياره يدوياً', iconKey: 'image' },
  { id: 'fajr', label: 'صلاة الفجر', desc: 'من أذان الفجر حتى الشروق', iconKey: 'moon' },
  { id: 'sunrise', label: 'الشروق والضحى', desc: 'من الشروق حتى الظهر', iconKey: 'sunrise' },
  { id: 'dhuhr', label: 'صلاة الظهر', desc: 'من أذان الظهر حتى العصر', iconKey: 'sun' },
  { id: 'asr', label: 'صلاة العصر', desc: 'من أذان العصر حتى المغرب', iconKey: 'sun' },
  { id: 'maghrib', label: 'صلاة المغرب', desc: 'من أذان المغرب حتى العشاء', iconKey: 'sunset' },
  { id: 'isha', label: 'صلاة العشاء والليل', desc: 'من أذان العشاء حتى الفجر', iconKey: 'moon' },
  { id: 'day', label: 'كامل النهار', desc: 'طوال ساعات النهار', iconKey: 'sun' },
  { id: 'night', label: 'كامل الليل', desc: 'طوال ساعات الليل', iconKey: 'sparkles' },
  { id: 'friday', label: 'يوم الجمعة المبارك', desc: 'طوال يوم الجمعة', iconKey: 'sparkles' },
];

const renderTimingIcon = (key: TimingSlotOption['iconKey'], className = 'w-3.5 h-3.5 shrink-0') => {
  switch (key) {
    case 'moon':
      return <Moon className={className} aria-hidden="true" />;
    case 'sunrise':
      return <Sunrise className={className} aria-hidden="true" />;
    case 'sun':
      return <Sun className={className} aria-hidden="true" />;
    case 'sunset':
      return <Sunset className={className} aria-hidden="true" />;
    case 'sparkles':
      return <Sparkles className={className} aria-hidden="true" />;
    default:
      return <Image className={className} aria-hidden="true" />;
  }
};

export const ThemeCardThumbnail = memo(function ThemeCardThumbnail({
  themeId,
}: {
  themeId: string;
}) {
  if (themeId.startsWith('custom_') || themeId.startsWith('data:')) {
    const dataUrl = themeId.startsWith('data:') ? themeId : getCustomWallpaperSync(themeId);
    if (dataUrl) {
      return (
        <div className="w-full h-full relative overflow-hidden select-none bg-surface-page shrink-0">
          <img
            src={dataUrl}
            alt="صورة مخصصة"
            className="w-full h-full object-cover shrink-0"
            referrerPolicy="no-referrer"
          />
        </div>
      );
    }
  }

  switch (themeId) {
    case 'auto':
      return (
        <div className="w-full h-full grid grid-cols-3 grid-rows-2 gap-[1px] bg-surface-raised overflow-hidden relative select-none shrink-0">
          <div className="bg-gradient-to-b from-zinc-900 via-sky-900 to-teal-700 flex items-center justify-center">
            <div className="w-2.5 h-2.5 rounded-full bg-sky-300 opacity-80" />
          </div>
          <div className="bg-gradient-to-b from-sky-400 via-sky-200 to-amber-100 flex items-center justify-center">
            <div className="w-3 h-3 rounded-full bg-amber-400" />
          </div>
          <div className="bg-gradient-to-b from-amber-200 via-sky-300 to-sky-500 flex items-center justify-center">
            <div className="w-3 h-3 rounded-full bg-yellow-400" />
          </div>
          <div className="bg-gradient-to-b from-amber-300 via-orange-400 to-rose-500 flex items-center justify-center">
            <div className="w-2.5 h-2.5 rounded-full bg-orange-200" />
          </div>
          <div className="bg-gradient-to-b from-zinc-900 via-rose-800 to-amber-600 flex items-center justify-center">
            <div className="w-2.5 h-2.5 rounded-full bg-rose-400" />
          </div>
          <div className="bg-gradient-to-b from-zinc-950 via-emerald-950 to-zinc-900 flex items-center justify-center">
            <div className="w-2 h-2 rounded-full bg-yellow-100" />
          </div>
        </div>
      );

    case 'mosque_1':
    case 'classic':
    case 'light_mosque':
      return (
        <div className="w-full h-full relative overflow-hidden select-none bg-surface-page shrink-0">
          <img
            src="/images/mosque_light.jpg"
            alt="صورة مسجد ١"
            className="w-full h-full object-cover shrink-0"
            referrerPolicy="no-referrer"
            onError={(e) => {
              (e.target as HTMLImageElement).src = lightMosqueImg;
            }}
          />
        </div>
      );

    case 'mosque_2':
    case 'gold':
    case 'dark_mosque':
    case 'night_sky':
      return (
        <div className="w-full h-full relative overflow-hidden select-none bg-surface-page shrink-0">
          <img
            src="/images/mosque_dark.jpg"
            alt="صورة مسجد ٢"
            className="w-full h-full object-cover shrink-0"
            referrerPolicy="no-referrer"
            onError={(e) => {
              (e.target as HTMLImageElement).src = darkMosqueImg;
            }}
          />
        </div>
      );

    case 'mosque_3':
    case 'friday':
      return (
        <div className="w-full h-full relative overflow-hidden select-none bg-surface-page shrink-0">
          <img
            src="/images/friday_mosque.jpg"
            alt="صورة مسجد ٣"
            className="w-full h-full object-cover shrink-0"
            referrerPolicy="no-referrer"
            onError={(e) => {
              (e.target as HTMLImageElement).src = fridayImg;
            }}
          />
          <div className="absolute top-1.5 start-1.5 bg-black/65 backdrop-blur-xs text-white text-[10px] font-bold px-2 py-0.5 rounded-md">
            يوم الجمعة
          </div>
        </div>
      );

    case 'mosque_4':
    case 'banner':
      return (
        <div className="w-full h-full relative overflow-hidden select-none bg-surface-page shrink-0">
          <img
            src="/images/mosque_banner.jpg"
            alt="صورة مسجد ٤"
            className="w-full h-full object-cover shrink-0"
            referrerPolicy="no-referrer"
            onError={(e) => {
              (e.target as HTMLImageElement).src = bannerImg;
            }}
          />
        </div>
      );

    default:
      return (
        <div className="w-full h-full bg-surface-raised flex items-center justify-center text-text-muted text-xs shrink-0">
          <span>{themeId}</span>
        </div>
      );
  }
});

interface SpiritualThemePickerProps {
  currentThemeId: string;
  onSelectTheme: (themeId: string, themeName: string) => void;
  className?: string;
  columns?: 2 | 3;
}

export const SpiritualThemePicker: React.FC<SpiritualThemePickerProps> = ({
  currentThemeId,
  onSelectTheme,
  className = '',
  columns = 2,
}) => {
  const [customWallpapers, setCustomWallpapers] = useState<CustomWallpaper[]>(() =>
    getAllCustomWallpapersSync()
  );
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [pendingDeleteWallpaper, setPendingDeleteWallpaper] = useState<{
    id: string;
    name: string;
  } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [editingWallpaper, setEditingWallpaper] = useState<CustomWallpaper | null>(null);
  const [pendingUploadFile, setPendingUploadFile] = useState<File | null>(null);
  const [selectedTimingSlot, setSelectedTimingSlot] = useState<WallpaperTimingSlot>('none');
  const [wallpaperCustomName, setWallpaperCustomName] = useState<string>('');

  useEffect(() => {
    setCustomWallpapers(getAllCustomWallpapersSync());
    return subscribeCustomWallpapers(() => {
      setCustomWallpapers(getAllCustomWallpapersSync());
    });
  }, []);

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setUploadError('يرجى اختيار ملف صورة صالح (JPEG أو PNG أو WebP)');
      if (e.target) e.target.value = '';
      return;
    }

    setUploadError(null);
    setPendingUploadFile(file);
    const count = customWallpapers.length + 1;
    setWallpaperCustomName(`صورة خاصة ${count}`);
    setSelectedTimingSlot('none');

    if (e.target) {
      e.target.value = '';
    }
  };

  const handleConfirmUploadWithTiming = async () => {
    if (!pendingUploadFile) return;

    setIsUploading(true);
    try {
      const saved = await saveCustomWallpaper(
        pendingUploadFile,
        wallpaperCustomName,
        selectedTimingSlot
      );
      if (saved) {
        onSelectTheme(saved.id, saved.name);
      }
    } catch (err) {
      console.error('[SpiritualThemePicker] Error saving wallpaper:', err);
      setUploadError('تعذر حفظ الصورة المختارة، يرجى المحاولة بصورة أخرى.');
    } finally {
      setIsUploading(false);
      setPendingUploadFile(null);
    }
  };

  const handleOpenAssignTimingModal = (e: React.MouseEvent, custom: CustomWallpaper) => {
    e.stopPropagation();
    setEditingWallpaper(custom);
    setSelectedTimingSlot(custom.timingSlot || 'none');
    setWallpaperCustomName(custom.name);
  };

  const handleSaveTimingSlot = async () => {
    if (!editingWallpaper) return;

    try {
      if (wallpaperCustomName.trim() && wallpaperCustomName !== editingWallpaper.name) {
        await renameCustomWallpaper(editingWallpaper.id, wallpaperCustomName);
      }
      await assignTimingToWallpaper(editingWallpaper.id, selectedTimingSlot);
    } catch (err) {
      console.error('[SpiritualThemePicker] Error updating wallpaper timing:', err);
    } finally {
      setEditingWallpaper(null);
    }
  };

  const handleRequestDeleteCustom = (e: React.MouseEvent, id: string, name: string) => {
    e.stopPropagation();
    setPendingDeleteWallpaper({ id, name });
  };

  const handleConfirmDeleteCustom = async () => {
    if (!pendingDeleteWallpaper) return;
    const { id } = pendingDeleteWallpaper;
    setPendingDeleteWallpaper(null);
    await deleteCustomWallpaper(id);
    if (currentThemeId === id) {
      onSelectTheme('auto', 'تلقائي مع الوقت');
    }
  };

  const isThemeActive = (id: string): boolean => {
    const active = currentThemeId || 'auto';
    if (active === id) return true;
    if (id === 'mosque_1' && (active === 'classic' || active === 'light_mosque')) return true;
    if (id === 'mosque_2' && (active === 'gold' || active === 'dark_mosque' || active === 'night_sky'))
      return true;
    if (id === 'mosque_3' && active === 'friday') return true;
    if (id === 'mosque_4' && active === 'banner') return true;
    return false;
  };

  return (
    <div className={`space-y-3 ${className}`} dir="rtl">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        aria-label="إضافة صورة من جهازك"
        className="hidden"
        onChange={handleFileInputChange}
      />

      {uploadError && (
        <div
          role="alert"
          className="p-2.5 rounded-[var(--radius-row)] bg-danger/12 border border-danger/30 text-danger text-xs font-bold flex items-center justify-between gap-2"
        >
          <span className="flex items-center gap-1.5">
            <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{uploadError}</span>
          </span>
          <button
            type="button"
            onClick={() => setUploadError(null)}
            className="p-1 hover:bg-danger/15 rounded-md cursor-pointer"
            aria-label="إغلاق رسالة الخطأ"
          >
            <X className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      )}

      <div className={`grid ${columns === 2 ? 'grid-cols-2' : 'grid-cols-2 sm:grid-cols-3'} gap-2.5`}>
        {DEFAULT_MOSQUE_THEMES.map((theme) => {
          const isSelected = isThemeActive(theme.id);

          return (
            <button
              key={theme.id}
              type="button"
              onClick={() => onSelectTheme(theme.id, theme.name)}
              className={`group rounded-[var(--radius-card)] overflow-hidden border text-center transition-colors cursor-pointer flex flex-col justify-between bg-surface-card relative ${
                isSelected
                  ? 'border-accent ring-2 ring-accent/30'
                  : 'border-line hover:border-accent/40'
              }`}
            >
              <div className="w-full aspect-[16/10] relative overflow-hidden bg-surface-raised border-b border-line shrink-0">
                <ThemeCardThumbnail themeId={theme.id} />

                {isSelected && (
                  <div className="absolute top-2 start-2 w-5 h-5 rounded-full bg-accent text-white flex items-center justify-center shadow-md z-20">
                    <Check className="w-3 h-3 stroke-[3]" aria-hidden="true" />
                  </div>
                )}
              </div>

              <div className="p-2 flex flex-col items-center justify-center gap-0.5 w-full text-center">
                <div className="flex items-center justify-center gap-1 w-full">
                  {theme.id === 'auto' && (
                    <RefreshCw className="w-3 h-3 text-accent-text shrink-0" aria-hidden="true" />
                  )}
                  <span className="text-xs font-black text-text-primary leading-tight">
                    {theme.name}
                  </span>
                </div>
                <span className="text-[11px] text-text-muted leading-tight truncate max-w-full">
                  {theme.desc}
                </span>
              </div>
            </button>
          );
        })}

        {customWallpapers.map((custom) => {
          const isSelected = currentThemeId === custom.id;
          const assignedSlot = TIMING_SLOT_OPTIONS.find(
            (s) => s.id === custom.timingSlot && s.id !== 'none'
          );

          return (
            <div
              key={custom.id}
              onClick={() => onSelectTheme(custom.id, custom.name)}
              className={`group rounded-[var(--radius-card)] overflow-hidden border text-center transition-colors cursor-pointer flex flex-col justify-between bg-surface-card relative ${
                isSelected
                  ? 'border-accent ring-2 ring-accent/30'
                  : 'border-line hover:border-accent/40'
              }`}
            >
              <div className="w-full aspect-[16/10] relative overflow-hidden bg-surface-raised border-b border-line shrink-0">
                <ThemeCardThumbnail themeId={custom.id} />

                {isSelected && (
                  <div className="absolute top-2 start-2 w-5 h-5 rounded-full bg-accent text-white flex items-center justify-center shadow-md z-20">
                    <Check className="w-3 h-3 stroke-[3]" aria-hidden="true" />
                  </div>
                )}

                {assignedSlot && (
                  <div className="absolute bottom-1.5 start-1.5 max-w-[85%] px-1.5 py-0.5 rounded-md bg-black/75 text-gold-text border border-gold/30 text-[10px] font-bold flex items-center gap-1 z-20 backdrop-blur-xs">
                    {renderTimingIcon(assignedSlot.iconKey, 'w-3 h-3 shrink-0')}
                    <span className="truncate">{assignedSlot.label}</span>
                  </div>
                )}

                <div className="absolute top-1.5 end-1.5 flex items-center gap-1 z-20">
                  <button
                    type="button"
                    aria-label={`تحديد وقت ظهور ${custom.name}`}
                    onClick={(e) => handleOpenAssignTimingModal(e, custom)}
                    className="w-7 h-7 rounded-[var(--radius-row)] bg-black/75 hover:bg-accent text-gold-text hover:text-white flex items-center justify-center transition-colors cursor-pointer"
                    title="تحديد موعد ظهور الصورة مع الصلاة"
                  >
                    <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>

                  <button
                    type="button"
                    aria-label={`حذف ${custom.name}`}
                    onClick={(e) => handleRequestDeleteCustom(e, custom.id, custom.name)}
                    className="w-7 h-7 rounded-[var(--radius-row)] bg-danger text-white hover:opacity-90 flex items-center justify-center transition-opacity cursor-pointer"
                    title="حذف هذه الصورة"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>

              <div className="p-2 flex flex-col items-center justify-center gap-0.5 w-full text-center">
                <span className="text-xs font-black text-text-primary leading-tight truncate max-w-full">
                  {custom.name}
                </span>
                <span className="text-[11px] text-text-muted leading-tight">
                  {assignedSlot ? `مخصصة لـ ${assignedSlot.label}` : 'صورة خاصة (يدوي)'}
                </span>
              </div>
            </div>
          );
        })}

        <button
          type="button"
          disabled={isUploading}
          onClick={() => fileInputRef.current?.click()}
          className="rounded-[var(--radius-card)] border-2 border-dashed border-accent/40 hover:border-accent bg-surface-raised hover:bg-accent/10 transition-colors cursor-pointer flex flex-col items-center justify-center p-4 min-h-[140px] text-center gap-2 group"
        >
          <div className="w-10 h-10 rounded-[var(--radius-row)] bg-accent/15 text-accent-text flex items-center justify-center group-hover:scale-105 transition-transform">
            {isUploading ? (
              <Loader2 className="w-5 h-5 animate-spin" aria-hidden="true" />
            ) : (
              <ImagePlus className="w-5 h-5" aria-hidden="true" />
            )}
          </div>
          <div>
            <span className="text-xs font-black text-accent-text block">
              {isUploading ? 'جارٍ إضافة الصورة...' : 'أضف صورة من جهازك'}
            </span>
            <span className="text-[11px] text-text-muted block mt-0.5">
              جودة أصلية كاملة بدون ضغط
            </span>
          </div>
        </button>
      </div>

      {/* Inline Delete Confirmation Dialog */}
      {pendingDeleteWallpaper && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
          dir="rtl"
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="تأكيد حذف الصورة الخاصة"
            className="bg-surface-card rounded-[var(--radius-card)] p-5 max-w-sm w-full border border-line shadow-2xl space-y-4 text-right"
          >
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-[var(--radius-row)] bg-danger/15 text-danger flex items-center justify-center shrink-0">
                <Trash2 className="w-4.5 h-4.5" aria-hidden="true" />
              </div>
              <div>
                <h3 className="text-sm font-black text-text-primary">حذف الخلفية الخاصة</h3>
                <p className="text-xs text-text-muted">هل أنت متأكد من حذف "{pendingDeleteWallpaper.name}"؟</p>
              </div>
            </div>
            <div className="flex items-center justify-end gap-2 pt-2 border-t border-line">
              <button
                type="button"
                onClick={() => setPendingDeleteWallpaper(null)}
                className="min-h-10 px-4 py-2 rounded-[var(--radius-row)] text-xs font-bold bg-surface-raised border border-line text-text-secondary hover:text-text-primary cursor-pointer"
              >
                إلغاء
              </button>
              <button
                type="button"
                onClick={handleConfirmDeleteCustom}
                className="min-h-10 px-4 py-2 rounded-[var(--radius-row)] text-xs font-black bg-danger text-white hover:opacity-90 cursor-pointer"
              >
                تأكيد الحذف
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal 1: Upload Confirmation & Prayer Timing Assignment */}
      {pendingUploadFile && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-label="إضافة صورة جديدة وتحديد توقيتها"
            className="bg-surface-card rounded-[var(--radius-card)] p-5 max-w-md w-full border border-line shadow-2xl space-y-4 text-right"
          >
            <div className="flex items-center justify-between pb-3 border-b border-line">
              <div className="flex items-center gap-2">
                <ImagePlus className="w-5 h-5 text-accent-text shrink-0" aria-hidden="true" />
                <h3 className="text-sm sm:text-base font-black text-text-primary">
                  إضافة صورة جديدة وتحديد توقيتها
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setPendingUploadFile(null)}
                aria-label="إغلاق"
                className="w-8 h-8 rounded-[var(--radius-row)] bg-surface-raised border border-line text-text-secondary hover:text-text-primary flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <div>
              <label className="block text-xs font-bold text-text-secondary mb-1.5">اسم الصورة</label>
              <input
                type="text"
                value={wallpaperCustomName}
                onChange={(e) => setWallpaperCustomName(e.target.value)}
                placeholder="مثال: محراب الفجر، غروب المسجد..."
                className="w-full min-h-11 px-3 py-2 rounded-[var(--radius-row)] text-xs bg-surface-raised border border-line text-text-primary focus:outline-hidden focus:ring-2 focus:ring-accent"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-text-secondary mb-1.5">
                متى ترغب بظهور هذه الصورة؟ (تلقائي بدون تداخل)
              </label>
              <div className="grid grid-cols-2 gap-2 max-h-56 overflow-y-auto p-1">
                {TIMING_SLOT_OPTIONS.map((slot) => {
                  const isSlotActive = selectedTimingSlot === slot.id;
                  const conflictWallpaper =
                    slot.id !== 'none'
                      ? customWallpapers.find((w) => w.timingSlot === slot.id)
                      : null;

                  return (
                    <button
                      key={slot.id}
                      type="button"
                      onClick={() => setSelectedTimingSlot(slot.id)}
                      className={`p-2.5 rounded-[var(--radius-row)] border text-right transition-colors flex flex-col gap-0.5 cursor-pointer ${
                        isSlotActive
                          ? 'border-accent bg-accent/12 text-accent-text font-black'
                          : 'border-line bg-surface-raised hover:border-accent/40 text-text-secondary'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-xs font-bold flex items-center gap-1.5">
                          {renderTimingIcon(slot.iconKey, 'w-3.5 h-3.5 shrink-0')}
                          <span>{slot.label}</span>
                        </span>
                        {isSlotActive && <Check className="w-3.5 h-3.5 text-accent-text stroke-[3] shrink-0" />}
                      </div>
                      <span className="text-[11px] opacity-80 font-normal">{slot.desc}</span>
                      {conflictWallpaper && !isSlotActive && (
                        <span className="text-[10px] text-gold-text mt-0.5">
                          ستستبدل: {conflictWallpaper.name}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="bg-gold/10 border border-gold/25 rounded-[var(--radius-row)] p-2.5 text-[11px] text-gold-text flex items-start gap-1.5">
              <Sparkles className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>
                عند تخصيص توقيت محدد، سيتم إزالة هذا التوقيت تلقائياً من أي صورة سابقة لمنع التداخل تماماً.
              </span>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-line">
              <button
                type="button"
                onClick={() => setPendingUploadFile(null)}
                className="min-h-10 px-4 py-2 rounded-[var(--radius-row)] text-xs font-bold text-text-secondary hover:bg-surface-raised cursor-pointer"
              >
                إلغاء
              </button>
              <button
                type="button"
                disabled={isUploading}
                onClick={handleConfirmUploadWithTiming}
                className="min-h-10 px-5 py-2 rounded-[var(--radius-row)] text-xs font-black bg-accent hover:opacity-90 text-white flex items-center gap-1.5 cursor-pointer"
              >
                {isUploading ? (
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                ) : (
                  <Check className="w-4 h-4" aria-hidden="true" />
                )}
                <span>حفظ وتطبيق الصورة</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal 2: Edit Timing for Existing Custom Wallpaper */}
      {editingWallpaper && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-label="تحديد توقيت ظهور الصورة"
            className="bg-surface-card rounded-[var(--radius-card)] p-5 max-w-md w-full border border-line shadow-2xl space-y-4 text-right"
          >
            <div className="flex items-center justify-between pb-3 border-b border-line">
              <div className="flex items-center gap-2">
                <Clock className="w-5 h-5 text-accent-text shrink-0" aria-hidden="true" />
                <h3 className="text-sm sm:text-base font-black text-text-primary">
                  تحديد توقيت ظهور الصورة
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setEditingWallpaper(null)}
                aria-label="إغلاق"
                className="w-8 h-8 rounded-[var(--radius-row)] bg-surface-raised border border-line text-text-secondary hover:text-text-primary flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <div>
              <label className="block text-xs font-bold text-text-secondary mb-1.5">
                تعديل اسم الصورة
              </label>
              <input
                type="text"
                value={wallpaperCustomName}
                onChange={(e) => setWallpaperCustomName(e.target.value)}
                className="w-full min-h-11 px-3 py-2 rounded-[var(--radius-row)] text-xs bg-surface-raised border border-line text-text-primary focus:outline-hidden focus:ring-2 focus:ring-accent"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-text-secondary mb-1.5">
                اختر وقت الصلاة أو الفترة المناسبة
              </label>
              <div className="grid grid-cols-2 gap-2 max-h-56 overflow-y-auto p-1">
                {TIMING_SLOT_OPTIONS.map((slot) => {
                  const isSlotActive = selectedTimingSlot === slot.id;
                  const conflictWallpaper =
                    slot.id !== 'none'
                      ? customWallpapers.find(
                          (w) => w.timingSlot === slot.id && w.id !== editingWallpaper.id
                        )
                      : null;

                  return (
                    <button
                      key={slot.id}
                      type="button"
                      onClick={() => setSelectedTimingSlot(slot.id)}
                      className={`p-2.5 rounded-[var(--radius-row)] border text-right transition-colors flex flex-col gap-0.5 cursor-pointer ${
                        isSlotActive
                          ? 'border-accent bg-accent/12 text-accent-text font-black'
                          : 'border-line bg-surface-raised hover:border-accent/40 text-text-secondary'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-xs font-bold flex items-center gap-1.5">
                          {renderTimingIcon(slot.iconKey, 'w-3.5 h-3.5 shrink-0')}
                          <span>{slot.label}</span>
                        </span>
                        {isSlotActive && <Check className="w-3.5 h-3.5 text-accent-text stroke-[3] shrink-0" />}
                      </div>
                      <span className="text-[11px] opacity-80 font-normal">{slot.desc}</span>
                      {conflictWallpaper && !isSlotActive && (
                        <span className="text-[10px] text-gold-text mt-0.5">
                          ستستبدل: {conflictWallpaper.name}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="bg-info/10 border border-info/25 rounded-[var(--radius-row)] p-2.5 text-[11px] text-info flex items-start gap-1.5">
              <Sparkles className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>
                تغيير هذا الاختيار سيجعل الخلفية تتغير تلقائياً في هذا الموعد عند تفعيل النمط التلقائي للخلفيات.
              </span>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-line">
              <button
                type="button"
                onClick={() => setEditingWallpaper(null)}
                className="min-h-10 px-4 py-2 rounded-[var(--radius-row)] text-xs font-bold text-text-secondary hover:bg-surface-raised cursor-pointer"
              >
                إلغاء
              </button>
              <button
                type="button"
                onClick={handleSaveTimingSlot}
                className="min-h-10 px-5 py-2 rounded-[var(--radius-row)] text-xs font-black bg-accent hover:opacity-90 text-white flex items-center gap-1.5 cursor-pointer"
              >
                <Check className="w-4 h-4" aria-hidden="true" />
                <span>حفظ التعديلات</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SpiritualThemePicker;
