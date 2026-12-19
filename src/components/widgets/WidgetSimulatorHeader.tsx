/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Smartphone, Check } from 'lucide-react';
import { WallpaperOption } from './useWidgetSimulatorLogic';

interface WidgetSimulatorHeaderProps {
  isFaithBright: boolean;
  wallpapers: WallpaperOption[];
  activeWallpaper: string;
  onSelectWallpaper: (id: string) => void;
  saveState?: 'saved' | 'saving';
}

export const WidgetSimulatorHeader: React.FC<WidgetSimulatorHeaderProps> = ({
  wallpapers,
  activeWallpaper,
  onSelectWallpaper,
  saveState = 'saved',
}) => {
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

      {/* Wallpapers selector (dark & light preview) */}
      <div className="flex items-center gap-2 px-3 py-1.5 rounded-[var(--radius-row)] border border-line bg-surface-raised/70 shrink-0">
        <span className="text-xs font-bold text-text-secondary">خلفية المعاينة:</span>
        <div className="flex items-center gap-1.5">
          {wallpapers.map((w) => (
            <button
              key={w.id}
              type="button"
              onClick={() => onSelectWallpaper(w.id)}
              aria-label={`اختيار خلفية الشاشة: ${w.name}`}
              className={`w-5 h-5 rounded-full border transition-transform hover:scale-110 cursor-pointer ${
                w.style
              } ${activeWallpaper === w.id ? 'ring-2 ring-accent scale-110' : ''}`}
              title={w.name}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

export default WidgetSimulatorHeader;
