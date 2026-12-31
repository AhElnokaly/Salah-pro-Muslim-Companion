/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useRef } from 'react';
import { Smartphone, Check, ImagePlus, X } from 'lucide-react';
import { WallpaperOption } from './useWidgetSimulatorLogic';

interface WidgetSimulatorHeaderProps {
  isFaithBright: boolean;
  wallpapers: WallpaperOption[];
  activeWallpaper: string;
  onSelectWallpaper: (id: string) => void;
  customWallpaperUrl?: string | null;
  onUploadCustomWallpaper?: (dataUrl: string) => void;
  onClearCustomWallpaper?: () => void;
  saveState?: 'saved' | 'saving';
}

export const WidgetSimulatorHeader: React.FC<WidgetSimulatorHeaderProps> = ({
  wallpapers,
  activeWallpaper,
  onSelectWallpaper,
  customWallpaperUrl,
  onUploadCustomWallpaper,
  onClearCustomWallpaper,
  saveState = 'saved',
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !onUploadCustomWallpaper) return;
    if (!file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onUploadCustomWallpaper(reader.result);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  return (
    <div className="p-4 sm:p-5 flex flex-col md:flex-row justify-between items-start md:items-center gap-3 border-b border-line">
      <div className="flex items-center gap-3 min-w-0">
        <div className="w-10 h-10 rounded-xl bg-accent/10 border border-accent/25 text-accent-text flex items-center justify-center shrink-0">
          <Smartphone className="w-5 h-5" />
        </div>
        <div className="text-right min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="text-sm sm:text-base font-extrabold text-text-primary leading-tight">
              ويدجيتات الشاشة الرئيسية
            </h3>
            <span className="text-[10.5px] font-bold text-accent-text inline-flex items-center gap-1">
              <Check className="w-3 h-3 shrink-0" />
              <span>{saveState === 'saving' ? 'جارٍ الحفظ...' : 'محفوظ تلقائياً'}</span>
            </span>
          </div>
          <p className="text-xs text-text-muted font-medium mt-0.5">
            عاين الويدجيتات الـ ٤ الحقيقية للأندرويد وجرّب أزرارها التفاعلية مباشرة
          </p>
        </div>
      </div>

      {/* Wallpapers selector + custom device wallpaper upload */}
      <div className="flex items-center gap-2 px-3 py-1.5 rounded-[var(--radius-row)] border border-line bg-surface-raised/70 shrink-0 flex-wrap">
        <span className="text-xs font-bold text-text-secondary">خلفية المعاينة:</span>
        <div className="flex items-center gap-1.5">
          {wallpapers.map((w) => (
            <button
              key={w.id}
              type="button"
              onClick={() => {
                onClearCustomWallpaper?.();
                onSelectWallpaper(w.id);
              }}
              aria-label={`اختيار خلفية الشاشة: ${w.name}`}
              className={`w-5 h-5 rounded-full border transition-transform hover:scale-110 cursor-pointer ${
                w.style
              } ${!customWallpaperUrl && activeWallpaper === w.id ? 'ring-2 ring-accent scale-110' : ''}`}
              title={w.name}
            />
          ))}
        </div>

        {onUploadCustomWallpaper && (
          <>
            <span className="w-px h-4 bg-line shrink-0" aria-hidden="true" />
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
              aria-label="رفع صورة خلفية هاتفك للمعاينة"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className={`min-h-7 px-2 py-1 rounded-lg border text-[10.5px] font-bold flex items-center gap-1 cursor-pointer transition-colors whitespace-nowrap ${
                customWallpaperUrl
                  ? 'bg-accent/15 border-accent text-accent-text'
                  : 'bg-surface-card border-line text-text-secondary hover:text-text-primary hover:border-accent/40'
              }`}
              title="جرّب الويدجيت فوق خلفية هاتفك الحقيقية"
            >
              <ImagePlus className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{customWallpaperUrl ? 'تغيير صورتي' : 'خلفيتي'}</span>
            </button>
            {customWallpaperUrl && onClearCustomWallpaper && (
              <button
                type="button"
                onClick={onClearCustomWallpaper}
                aria-label="إزالة خلفية المعاينة المخصصة"
                className="w-6 h-6 rounded-md bg-surface-card border border-line text-text-muted hover:text-danger flex items-center justify-center cursor-pointer transition-colors shrink-0"
                title="إزالة الصورة"
              >
                <X className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default WidgetSimulatorHeader;
