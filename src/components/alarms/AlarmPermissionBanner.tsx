/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { AlertCircle } from 'lucide-react';

interface AlarmPermissionBannerProps {
  permission: NotificationPermission;
  onRequestPermission: () => void;
}

export const AlarmPermissionBanner: React.FC<AlarmPermissionBannerProps> = ({
  permission,
  onRequestPermission,
}) => {
  if (permission === 'granted') {
    return null;
  }

  return (
    <div className="flex items-center justify-between gap-3 p-3.5 sm:p-4 rounded-[var(--radius-card)] bg-gold/10 border border-gold/30 text-text-primary">
      <div className="flex items-center gap-2.5 text-xs font-bold text-gold-text">
        <AlertCircle className="w-4 h-4 shrink-0" />
        <span>لتلقي التنبيهات في الخلفية وعند قفل الشاشة، يُنصح بتفعيل إذن الإشعارات.</span>
      </div>
      <button
        type="button"
        onClick={onRequestPermission}
        className="min-h-10 text-xs font-black px-3.5 py-1.5 rounded-[var(--radius-row)] bg-gold hover:bg-gold/90 text-white shrink-0 transition-colors cursor-pointer whitespace-nowrap"
      >
        تفعيل الإذن
      </button>
    </div>
  );
};

export default AlarmPermissionBanner;
