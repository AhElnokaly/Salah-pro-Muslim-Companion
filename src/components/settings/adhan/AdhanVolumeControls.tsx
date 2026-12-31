/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Volume2, VolumeX, Volume1 } from 'lucide-react';
import { toArabicNumbers } from '../../../utils/hijri';
import ToggleSwitch from '../../ui/ToggleSwitch';

export interface AdhanVolumeControlsProps {
  audioVolume: number;
  setAudioVolume: React.Dispatch<React.SetStateAction<number>>;
  autoPlayAthan: boolean;
  setAutoPlayAthan: React.Dispatch<React.SetStateAction<boolean>>;
  hideAutoPlayToggle?: boolean;
}

export const AdhanVolumeControls: React.FC<AdhanVolumeControlsProps> = ({
  audioVolume,
  setAudioVolume,
  autoPlayAthan,
  setAutoPlayAthan,
  hideAutoPlayToggle = false,
}) => {
  return (
    <>
      {/* General Volume Control */}
      <div className="space-y-2.5 p-3.5 bg-surface-raised rounded-[var(--radius-row)] border border-line">
        <div className="flex items-center justify-between">
          <span className="text-xs font-black text-text-primary flex items-center gap-1.5">
            {audioVolume === 0 ? (
              <VolumeX className="w-4 h-4 text-danger shrink-0" />
            ) : audioVolume < 0.5 ? (
              <Volume1 className="w-4 h-4 text-text-muted shrink-0" />
            ) : (
              <Volume2 className="w-4 h-4 text-accent-text shrink-0" />
            )}
            <span>شدة ومستوى صوت الأذان</span>
          </span>
          <span className="text-xs font-black text-accent-text font-mono tabular-nums">
            {toArabicNumbers(Math.round(audioVolume * 100))}%
          </span>
        </div>
        <input
          type="range"
          min="0"
          max="1"
          step="0.05"
          value={audioVolume}
          onChange={(e) => setAudioVolume(parseFloat(e.target.value))}
          className="w-full accent-accent cursor-pointer h-2 bg-surface-card rounded-lg"
        />
      </div>

      {/* Auto Play Toggle */}
      {!hideAutoPlayToggle && (
        <div className="flex items-center justify-between p-3.5 bg-surface-raised rounded-[var(--radius-row)] border border-line gap-3">
          <div className="space-y-0.5 flex-1 min-w-0">
            <span className="text-xs font-black text-text-primary block">
              الأذان التلقائي فور دخول الوقت
            </span>
            <span className="text-[11px] text-text-muted font-medium block">
              تشغيل صوت الأذان كاملاً في المتصفح فور حلول وقت الفريضة.
            </span>
          </div>
          <ToggleSwitch
            checked={autoPlayAthan}
            onChange={(checked) => setAutoPlayAthan(checked)}
            ariaLabel="الأذان التلقائي فور دخول الوقت"
          />
        </div>
      )}
    </>
  );
};

export default AdhanVolumeControls;
