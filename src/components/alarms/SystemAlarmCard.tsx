/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { ChevronLeft, Bell, Clock, Moon, BookOpen, Headphones, Sparkles } from 'lucide-react';
import { SystemAlarmItemKey } from './SystemAlarmEditModal';
import ToggleSwitch from '../ui/ToggleSwitch';

export interface SystemAlarmCardProps {
  alarmKey: SystemAlarmItemKey;
  title: string;
  timingDesc: string;
  enabled: boolean;
  isDefault: boolean;
  onToggle: (key: SystemAlarmItemKey, enabled: boolean) => void;
  onEdit: (key: SystemAlarmItemKey) => void;
}

export const SystemAlarmCard: React.FC<SystemAlarmCardProps> = ({
  alarmKey,
  title,
  timingDesc,
  enabled,
  isDefault,
  onToggle,
  onEdit,
}) => {
  const getIcon = () => {
    switch (alarmKey) {
      case 'prayerAthan':
      case 'ongoingPrayerBar':
        return Bell;
      case 'adhkarMorning':
      case 'adhkarEvening':
        return Clock;
      case 'fridayKahf':
      case 'readingPortion':
        return BookOpen;
      case 'listeningPortion':
        return Headphones;
      case 'sleepAdhkar':
      case 'quietHours':
        return Moon;
      default:
        return Sparkles;
    }
  };

  const IconComp = getIcon();

  return (
    <div
      id={`system-alarm-card-${alarmKey}`}
      onClick={() => onEdit(alarmKey)}
      className={`group relative flex items-center justify-between p-3 sm:p-3.5 rounded-[var(--radius-card)] border transition-colors cursor-pointer select-none gap-3 ${
        enabled
          ? 'bg-surface-card border-line hover:border-accent/50'
          : 'bg-surface-raised border-line opacity-75 hover:opacity-95'
      }`}
    >
      {/* Info Area */}
      <div className="flex-1 min-w-0 text-right space-y-1">
        <div className="flex items-center gap-2 min-w-0 flex-wrap">
          <div className={`w-8 h-8 rounded-[var(--radius-row)] border flex items-center justify-center shrink-0 ${
            enabled
              ? 'bg-accent/10 border-accent/25 text-accent-text'
              : 'bg-surface-card border-line text-text-muted'
          }`}>
            <IconComp className="w-4 h-4" />
          </div>
          <h3
            className={`text-sm sm:text-base font-black truncate transition-colors ${
              enabled
                ? 'text-text-primary group-hover:text-accent-text'
                : 'text-text-secondary'
            }`}
          >
            {title}
          </h3>
          {isDefault && enabled && (
            <span className="text-[11px] font-bold px-2 py-0.5 rounded-[var(--radius-row)] bg-gold/10 text-gold-text border border-gold/25 whitespace-nowrap">
              مفعّل تلقائياً
            </span>
          )}
        </div>
        <p className="text-[11px] sm:text-xs font-bold text-text-muted truncate pr-10 tabular-nums">
          {timingDesc}
        </p>
      </div>

      {/* Controls — toggle switch */}
      <div
        className="flex items-center gap-2 shrink-0"
        onClick={(e) => e.stopPropagation()}
      >
        <ToggleSwitch
          id={`toggle-system-alarm-${alarmKey}`}
          checked={enabled}
          onChange={(checked) => onToggle(alarmKey, checked)}
          ariaLabel={title}
        />
      </div>

      <ChevronLeft
        onClick={() => onEdit(alarmKey)}
        className="w-4 h-4 text-text-muted shrink-0 cursor-pointer"
      />
    </div>
  );
};

export default SystemAlarmCard;
