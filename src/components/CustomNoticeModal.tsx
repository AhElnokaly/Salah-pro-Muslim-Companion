import React from 'react';
import { AlertTriangle, CheckCircle2, Info, XCircle, Sparkles } from 'lucide-react';

export type NoticeType = 'warning' | 'success' | 'info' | 'error';

interface CustomNoticeModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  message: string;
  type?: NoticeType;
  details?: string[];
  actionText?: string;
}

export default function CustomNoticeModal({
  isOpen,
  onClose,
  title,
  message,
  type = 'info',
  details,
  actionText = 'فهمت وتأكدت',
}: CustomNoticeModalProps) {
  if (!isOpen) return null;

  const iconMap = {
    warning: <AlertTriangle className="w-5 h-5 text-gold-text shrink-0" />,
    success: <CheckCircle2 className="w-5 h-5 text-accent-text shrink-0" />,
    info: <Info className="w-5 h-5 text-info shrink-0" />,
    error: <XCircle className="w-5 h-5 text-danger shrink-0" />,
  };

  const headerColorMap = {
    warning: 'text-gold-text border-gold/30',
    success: 'text-accent-text border-accent/30',
    info: 'text-info border-info/30',
    error: 'text-danger border-danger/30',
  };

  const btnColorMap = {
    warning: 'bg-gold hover:bg-gold/90 text-white',
    success: 'bg-accent hover:bg-accent/90 text-white',
    info: 'bg-info hover:bg-info/90 text-white',
    error: 'bg-danger hover:bg-danger/90 text-white',
  };

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-xs z-50 flex items-center justify-center p-4" dir="rtl">
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`تنبيه: ${title}`}
        className={`bg-surface-card border ${headerColorMap[type]} rounded-[var(--radius-card)] max-w-sm w-full p-5 space-y-4 shadow-2xl text-right transition-colors`}
      >
        <div className={`flex items-center gap-2.5 font-black text-base ${headerColorMap[type]}`}>
          {iconMap[type]}
          <h3>{title}</h3>
        </div>

        <p className="text-xs text-text-secondary font-bold leading-relaxed whitespace-pre-line">
          {message}
        </p>

        {details && details.length > 0 && (
          <div className="bg-surface-raised p-3 rounded-[var(--radius-row)] border border-line text-xs font-bold space-y-1.5">
            {details.map((detail, idx) => (
              <div key={idx} className="flex items-center gap-1.5 text-text-primary">
                <Sparkles className="w-3.5 h-3.5 text-gold-text shrink-0" />
                <span>{detail}</span>
              </div>
            ))}
          </div>
        )}

        <button
          type="button"
          onClick={onClose}
          className={`w-full min-h-11 py-2.5 ${btnColorMap[type]} font-black text-xs rounded-[var(--radius-row)] transition-colors cursor-pointer`}
        >
          {actionText}
        </button>
      </div>
    </div>
  );
}
