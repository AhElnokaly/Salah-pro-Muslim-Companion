import React from 'react';
import { createPortal } from 'react-dom';
import {
  Bell,
  BookOpen,
  ChevronLeft,
  Clock,
  Moon,
  ShieldCheck,
  Sparkles,
  Sun,
  X,
} from 'lucide-react';

export interface SpiritualNotification {
  id: string;
  type: 'qada' | 'fasting_make_up' | 'sunnah_fast' | 'spiritual_advice' | 'friday' | 'backup';
  title: string;
  description: string;
  icon: string;
  actionLabel?: string;
  action?: () => void;
}

interface SpiritualNotificationsModalProps {
  isOpen: boolean;
  onClose: () => void;
  notifications: SpiritualNotification[];
  onOpenPushSettings: () => void;
}

function getNotificationIcon(notif: SpiritualNotification) {
  if (notif.type === 'backup') {
    return {
      Icon: ShieldCheck,
      toneClass: 'text-accent-text bg-accent/10 border-accent/25',
    };
  }
  if (notif.type === 'qada') {
    return {
      Icon: Clock,
      toneClass: 'text-gold-text bg-gold/10 border-gold/25',
    };
  }
  if (notif.type === 'fasting_make_up') {
    return {
      Icon: Moon,
      toneClass: 'text-gold-text bg-gold/10 border-gold/25',
    };
  }
  if (notif.type === 'sunnah_fast' || notif.type === 'friday') {
    return {
      Icon: Sparkles,
      toneClass: 'text-accent-text bg-accent/10 border-accent/25',
    };
  }
  if (notif.id === 'general-quran-rem') {
    return {
      Icon: BookOpen,
      toneClass: 'text-worship-quran bg-gold/10 border-gold/25',
    };
  }
  if (notif.id === 'duha-prayer-advice') {
    return {
      Icon: Sun,
      toneClass: 'text-gold-text bg-gold/10 border-gold/25',
    };
  }
  return {
    Icon: Sparkles,
    toneClass: 'text-accent-text bg-accent/10 border-accent/25',
  };
}

export const SpiritualNotificationsModal: React.FC<SpiritualNotificationsModalProps> = ({
  isOpen,
  onClose,
  notifications,
  onOpenPushSettings,
}) => {
  if (!isOpen) return null;

  const modalContent = (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs"
      dir="rtl"
    >
      {/* Backdrop */}
      <div className="absolute inset-0 cursor-pointer" onClick={onClose} />

      {/* Modal Container */}
      <div
        role="dialog"
        aria-modal="true"
        aria-label="نافذة النفحات والإشعارات الإيمانية"
        className="bg-surface-card w-full max-w-sm rounded-[var(--radius-card)] border border-line shadow-2xl p-4 sm:p-5 flex flex-col gap-3.5 relative z-10 text-right"
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-2 border-b border-line pb-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-9 h-9 rounded-[var(--radius-row)] bg-surface-raised border border-line text-accent-text flex items-center justify-center shrink-0">
              <Bell className="w-4.5 h-4.5" aria-hidden="true" />
            </span>
            <div className="space-y-0.5 min-w-0">
              <h3 className="text-sm font-bold text-text-primary truncate">
                النفحات والإشعارات الإيمانية
              </h3>
              <p className="text-[11px] text-text-secondary font-medium truncate">
                توجيهات روحية تناسب يومك وعبادتك
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق نافذة الإشعارات"
            className="min-h-10 min-w-10 rounded-[var(--radius-row)] bg-surface-raised border border-line text-text-secondary hover:text-text-primary flex items-center justify-center transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* List */}
        <div className="space-y-2.5 max-h-[360px] overflow-y-auto pe-1">
          {notifications.map((notif, idx) => {
            const { Icon, toneClass } = getNotificationIcon(notif);
            const isBackup = notif.type === 'backup';
            return (
              <div
                key={notif.id || idx}
                className="bg-surface-raised rounded-[var(--radius-row)] p-3 border border-line flex items-start gap-2.5 transition-colors"
              >
                <span
                  className={`w-9 h-9 rounded-[var(--radius-row)] border flex items-center justify-center shrink-0 ${toneClass}`}
                >
                  <Icon className="w-4 h-4" aria-hidden="true" />
                </span>
                <div className="space-y-1.5 flex-1 min-w-0">
                  <h4
                    className={`text-xs font-bold leading-snug ${
                      isBackup ? 'text-accent-text' : 'text-text-primary'
                    }`}
                  >
                    {notif.title}
                  </h4>
                  <p className="text-[11px] text-text-secondary font-medium leading-relaxed">
                    {notif.description}
                  </p>
                  {notif.actionLabel && (
                    <button
                      type="button"
                      onClick={() => {
                        if (notif.action) {
                          notif.action();
                        }
                        if (
                          notif.id.includes('rem') ||
                          notif.id.includes('advice') ||
                          notif.id === 'backup-reminder'
                        ) {
                          onClose();
                        }
                      }}
                      className="mt-1 py-1.5 px-3 bg-accent hover:opacity-95 text-white font-bold rounded-[var(--radius-row)] text-[11px] cursor-pointer transition-opacity active:scale-95 whitespace-nowrap"
                    >
                      {notif.actionLabel}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer wisdom & Push Notifications link */}
        <div className="border-t border-line pt-3 space-y-2 text-center">
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenPushSettings();
            }}
            className="w-full min-h-11 py-2 px-3 bg-surface-raised hover:border-text-muted border border-line text-accent-text font-bold rounded-[var(--radius-row)] text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
          >
            <span>إعداد خيارات الإشعارات الفورية (Push)</span>
            <ChevronLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
          </button>

          <p className="text-[11px] text-text-muted font-medium leading-normal">
            «إِنَّ الصَّلَاةَ كَانَتْ عَلَى الْمُؤْمِنِينَ كِتَابًا مَّوْقُوتًا»
          </p>
        </div>
      </div>
    </div>
  );

  if (typeof document !== 'undefined') {
    return createPortal(modalContent, document.body);
  }

  return modalContent;
};
