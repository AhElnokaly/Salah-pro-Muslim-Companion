/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Clock, ChevronLeft, Volume2, VolumeX, Sparkles } from 'lucide-react';
import type { AlarmConfig } from '../../types';
import { formatAlarmTimingDesc, formatAlarmDays } from '../../utils/alarmUtils';
import ToggleSwitch from '../ui/ToggleSwitch';

export interface AlarmCardProps {
  alarm: AlarmConfig;
  onToggle: (id: string, enabled: boolean) => void;
  onEdit: (alarm: AlarmConfig) => void;
  onDelete?: (id: string) => void;
}

export const AlarmCard: React.FC<AlarmCardProps> = ({
  alarm,
  onToggle,
  onEdit,
}) => {
  const timingDesc = formatAlarmTimingDesc(alarm);
  const daysDesc = formatAlarmDays(alarm.days);
  const hasSound = alarm.soundType && alarm.soundType !== 'silent';
  const soundDesc = hasSound ? 'صوتي' : 'صامت';
  const summaryLine = `${timingDesc} · ${daysDesc} · ${soundDesc}`;
  const TypeIcon = alarm.type === 'prayer_relative' ? Sparkles : Clock;
  const SoundIcon = hasSound ? Volume2 : VolumeX;

  return (
    <div
      id={`alarm-card-${alarm.id}`}
      onClick={() => onEdit(alarm)}
      className={`group relative flex items-center justify-between p-3 sm:p-3.5 rounded-[var(--radius-card)] border transition-colors cursor-pointer select-none gap-3 ${
        alarm.enabled
          ? 'bg-surface-card border-line hover:border-accent/50'
          : 'bg-surface-raised border-line opacity-75 hover:opacity-95'
      }`}
    >
      {/* Info Area */}
      <div className="flex-1 min-w-0 text-right space-y-1">
        <div className="flex items-center gap-2 min-w-0">
          <div className={`w-8 h-8 rounded-[var(--radius-row)] border flex items-center justify-center shrink-0 ${
            alarm.enabled
              ? 'bg-accent/10 border-accent/25 text-accent-text'
              : 'bg-surface-card border-line text-text-muted'
          }`}>
            <TypeIcon className="w-4 h-4" />
          </div>
          <h3
            className={`text-sm sm:text-base font-black truncate transition-colors ${
              alarm.enabled
                ? 'text-text-primary group-hover:text-accent-text'
                : 'text-text-secondary'
            }`}
          >
            {alarm.title}
          </h3>
        </div>
        <p className="text-[11px] sm:text-xs font-bold text-text-muted truncate flex items-center gap-1.5 pr-10 tabular-nums">
          <SoundIcon className="w-3.5 h-3.5 shrink-0" />
          <span className="truncate">{summaryLine}</span>
        </p>
      </div>

      {/* Controls */}
      <div
        className="flex items-center gap-2 shrink-0"
        onClick={(e) => e.stopPropagation()}
      >
        <ToggleSwitch
          id={`toggle-alarm-${alarm.id}`}
          checked={alarm.enabled}
          onChange={(checked) => onToggle(alarm.id, checked)}
          ariaLabel={alarm.title}
        />
      </div>

      <ChevronLeft
        onClick={() => onEdit(alarm)}
        className="w-4 h-4 text-text-muted shrink-0 cursor-pointer"
      />
    </div>
  );
};

export default AlarmCard;
