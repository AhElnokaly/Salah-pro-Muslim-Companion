import React from 'react';
import { AlertTriangle, CheckCircle, Info, XCircle } from 'lucide-react';

export type AppModalVariant = 'warning' | 'success' | 'error' | 'info';

interface AppModalProps {
  message: string;
  variant?: AppModalVariant;
  onClose: () => void;
}

const variantConfig: Record<AppModalVariant, {
  icon: React.ReactNode;
  titleColor: string;
  border: string;
  btnClass: string;
}> = {
  warning: {
    icon: <AlertTriangle className="w-5 h-5 shrink-0 text-gold-text" />,
    titleColor: 'text-gold-text',
    border: 'border-gold/40',
    btnClass: 'bg-gold hover:opacity-90 text-surface-page',
  },
  success: {
    icon: <CheckCircle className="w-5 h-5 shrink-0 text-accent-text" />,
    titleColor: 'text-accent-text',
    border: 'border-accent/40',
    btnClass: 'bg-accent hover:opacity-90 text-white',
  },
  error: {
    icon: <XCircle className="w-5 h-5 shrink-0 text-danger" />,
    titleColor: 'text-danger',
    border: 'border-danger/40',
    btnClass: 'bg-danger hover:opacity-90 text-white',
  },
  info: {
    icon: <Info className="w-5 h-5 shrink-0 text-info" />,
    titleColor: 'text-info',
    border: 'border-info/40',
    btnClass: 'bg-info hover:opacity-90 text-surface-page',
  },
};

export default function AppModal({ message, variant = 'info', onClose }: AppModalProps) {
  const cfg = variantConfig[variant];
  return (
    <div
      className="fixed inset-0 bg-black/70 backdrop-blur-xs z-50 flex items-center justify-center p-4"
      dir="rtl"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="نافذة تنبيه النظام"
        className={`bg-surface-card border ${cfg.border} rounded-[var(--radius-card)] max-w-sm w-full p-5 space-y-4 shadow-2xl text-right`}
        onClick={e => e.stopPropagation()}
      >
        <div className={`flex items-start gap-2.5 font-black text-sm sm:text-base ${cfg.titleColor}`}>
          <span className="mt-0.5">{cfg.icon}</span>
          <span className="leading-relaxed">{message}</span>
        </div>
        <button
          type="button"
          onClick={onClose}
          className={`w-full py-2.5 min-h-[42px] ${cfg.btnClass} active:scale-98 font-black text-xs rounded-[var(--radius-row)] transition-all shadow-xs cursor-pointer`}
        >
          حسناً
        </button>
      </div>
    </div>
  );
}
