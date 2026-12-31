import React from 'react';
import { Sparkles } from 'lucide-react';
import { ActiveNudge } from '../../types';

interface ActionableNudgeBannerProps {
  activeNudge: ActiveNudge | null;
  onExecuteAction: () => void;
}

export const ActionableNudgeBanner: React.FC<ActionableNudgeBannerProps> = ({
  activeNudge,
  onExecuteAction
}) => {
  if (!activeNudge) return null;

  return (
    <div
      id="nudge-banner"
      className="bg-surface-card border border-accent/35 rounded-card p-4 sm:p-5 flex items-start gap-3.5 shadow-sm transition-colors duration-300"
      dir="rtl"
    >
      <div className="p-2.5 bg-accent/15 text-accent rounded-row shrink-0">
        <Sparkles className="w-5 h-5" />
      </div>
      <div className="space-y-2.5 flex-1 text-right">
        <h4 className="text-sm font-bold text-text-primary text-right">توجيه مبارك من هِمَّتِي</h4>
        <p className="text-xs sm:text-sm text-text-secondary leading-relaxed font-medium text-right">
          {activeNudge.message}
        </p>
        {activeNudge.actionKey && activeNudge.actionKey !== 'general' && activeNudge.actionKey !== 'encourage' && (
          <button
            type="button"
            onClick={onExecuteAction}
            className="min-h-10 py-2 px-4 bg-accent hover:bg-accent/90 text-white font-bold rounded-[var(--radius-row)] text-xs transition-colors cursor-pointer"
          >
            {activeNudge.actionKey === 'setup_fajr_alarm'
              ? 'ضبط منبه الفجر'
              : activeNudge.actionKey === 'log_yesterday'
              ? 'سجّلها الآن'
              : activeNudge.actionKey.startsWith('enable_alarm_')
              ? 'تفعيل تنبيهات الأذان'
              : 'موافق'}
          </button>
        )}
      </div>
    </div>
  );
};
