/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Plus, Volume2, VolumeX, ShieldCheck, MoreVertical } from 'lucide-react';
import { toArabicNumbers } from '../../utils/hijri';

interface AlarmHeaderProps {
  enabledCount: number;
  totalCount: number;
  audioVolume: number;
  setAudioVolume: (vol: number) => void;
  showVolumeSlider: boolean;
  setShowVolumeSlider: React.Dispatch<React.SetStateAction<boolean>>;
  onOpenAddModal: () => void;
  onOpenDiagnostics?: () => void;
}

export const AlarmHeader: React.FC<AlarmHeaderProps> = ({
  enabledCount,
  totalCount,
  audioVolume,
  setAudioVolume,
  showVolumeSlider,
  setShowVolumeSlider,
  onOpenAddModal,
  onOpenDiagnostics,
}) => {
  const [showMoreMenu, setShowMoreMenu] = useState(false);

  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 p-4 sm:p-5 bg-surface-card rounded-[var(--radius-card)] border border-line">
      <div className="space-y-1 min-w-0">
        <div className="flex items-center gap-2.5 flex-wrap">
          <h1 className="text-lg sm:text-2xl font-black text-text-primary">
            تنبيهات العبادة
          </h1>
          <span className="text-xs font-black px-2.5 py-0.5 rounded-[var(--radius-row)] bg-accent/10 text-accent-text border border-accent/25 tabular-nums whitespace-nowrap">
            {toArabicNumbers(enabledCount)} مفعل من {toArabicNumbers(totalCount)}
          </span>
        </div>
        <p className="text-xs sm:text-sm font-medium text-text-muted">
          تنبيهات مخصصة بدقة عالية مرتبطة بمواقيت الصلاة، السنن، والورد اليومي
        </p>
      </div>

      {/* Action Controls */}
      <div className="flex items-center gap-2 self-start sm:self-center shrink-0">
        <div className="relative">
          <button
            type="button"
            onClick={() => setShowMoreMenu(prev => !prev)}
            aria-label="خيارات إضافية"
            title="خيارات إضافية"
            className="min-h-11 min-w-11 p-2.5 rounded-[var(--radius-row)] bg-surface-raised border border-line text-text-secondary hover:text-text-primary flex items-center justify-center cursor-pointer transition-colors"
          >
            <MoreVertical className="w-5 h-5" />
          </button>

          {showMoreMenu && (
            <div
              className="absolute left-0 mt-2 p-2 bg-surface-card border border-line rounded-[var(--radius-card)] shadow-2xl z-30 w-60 space-y-1"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Volume row */}
              <button
                type="button"
                onClick={() => setShowVolumeSlider(prev => !prev)}
                className="w-full min-h-10 flex items-center gap-2 px-2.5 py-2 rounded-[var(--radius-row)] text-xs font-bold text-text-primary hover:bg-surface-raised cursor-pointer transition-colors"
              >
                {audioVolume === 0 ? (
                  <VolumeX className="w-4 h-4 text-danger shrink-0" />
                ) : (
                  <Volume2 className="w-4 h-4 text-accent-text shrink-0" />
                )}
                <span className="flex-1 text-right">مستوى صوت التنبيهات</span>
                <span className="font-mono text-text-muted tabular-nums">
                  {toArabicNumbers(Math.round(audioVolume * 100))}%
                </span>
              </button>
              {showVolumeSlider && (
                <div className="px-2.5 pb-2 pt-1">
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.05"
                    value={audioVolume}
                    onChange={(e) => setAudioVolume(parseFloat(e.target.value))}
                    className="w-full accent-accent h-2 bg-surface-raised rounded-lg cursor-pointer"
                  />
                </div>
              )}

              {/* Diagnostics row */}
              {onOpenDiagnostics && (
                <button
                  id="open-alarm-diagnostics-btn"
                  type="button"
                  onClick={() => {
                    setShowMoreMenu(false);
                    onOpenDiagnostics();
                  }}
                  className="w-full min-h-10 flex items-center gap-2 px-2.5 py-2 rounded-[var(--radius-row)] text-xs font-bold text-text-primary hover:bg-surface-raised cursor-pointer transition-colors"
                >
                  <ShieldCheck className="w-4 h-4 text-accent-text shrink-0" />
                  <span>فحص وتشخيص أداء المنبهات</span>
                </button>
              )}
            </div>
          )}
        </div>

        {/* Add Alarm Button */}
        <button
          id="add-new-alarm-btn"
          type="button"
          onClick={onOpenAddModal}
          className="min-h-11 inline-flex items-center gap-1.5 px-4 py-2.5 bg-accent hover:bg-accent/90 text-white rounded-[var(--radius-row)] text-xs sm:text-sm font-black transition-colors cursor-pointer whitespace-nowrap"
        >
          <Plus className="w-4 h-4 stroke-[3]" />
          <span>إضافة تنبيه</span>
        </button>
      </div>
    </div>
  );
};

export default AlarmHeader;
