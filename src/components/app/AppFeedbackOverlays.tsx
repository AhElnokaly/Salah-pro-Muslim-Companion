import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Sparkles, AlertTriangle } from 'lucide-react';

interface AppFeedbackOverlaysProps {
  toastMessage: string | null;
  fiqhWarning: { title: string; removedReasons: string[] } | null;
  onDismissFiqhWarning: () => void;
}

export const AppFeedbackOverlays: React.FC<AppFeedbackOverlaysProps> = ({
  toastMessage,
  fiqhWarning,
  onDismissFiqhWarning,
}) => {
  return (
    <>
      {/* In-App Toast Notification */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 30, scale: 0.95 }}
            transition={{ type: 'spring', damping: 25, stiffness: 350 }}
            className="fixed bottom-24 start-4 end-4 md:start-auto md:end-4 md:max-w-md bg-surface-card/98 backdrop-blur-md text-text-primary px-5 py-4 rounded-[var(--radius-card)] border border-line shadow-2xl z-50 flex items-start gap-3.5 text-right font-sans"
            dir="rtl"
          >
            <div className="p-2.5 bg-gold/15 text-gold-text rounded-[var(--radius-row)] shrink-0 mt-0.5 border border-gold/25">
              <Sparkles className="w-4 h-4" />
            </div>
            <div className="space-y-1">
              <h5 className="text-[11px] font-black tracking-wide text-gold-text">إشعار التخصيص</h5>
              <p className="text-xs text-text-primary font-extrabold leading-relaxed">{toastMessage}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Fiqh Warning Modal for prohibited fasting days */}
      {fiqhWarning && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-xs z-50 flex items-center justify-center p-4" dir="rtl">
          <div
            role="dialog"
            aria-modal="true"
            aria-label={fiqhWarning.title}
            className="bg-surface-card border border-gold/30 rounded-[var(--radius-card)] max-w-sm w-full p-5 space-y-4 shadow-2xl text-right"
          >
            <div className="flex items-center gap-2.5 text-gold-text font-black text-base">
              <AlertTriangle className="w-5 h-5 shrink-0" />
              <h3>{fiqhWarning.title}</h3>
            </div>
            <p className="text-xs text-text-secondary font-bold leading-relaxed">
              يَحْرُم صيام أيام العيدين وأيام التشريق شرعاً. تم إلغاء صيام الأيام التالية تلقائياً من جدولك:
            </p>
            <div className="bg-gold/10 p-3 rounded-[var(--radius-row)] border border-gold/25 text-xs text-gold-text font-bold space-y-1.5">
              {fiqhWarning.removedReasons.map((reason, idx) => (
                <div key={idx} className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-gold shrink-0" />
                  <span>{reason}</span>
                </div>
              ))}
            </div>
            <p className="text-xs text-accent-text font-black text-center">
              نسأل الله أن يتقبل طاعتكم وفرحكم بالعيد.
            </p>
            <button
              type="button"
              onClick={onDismissFiqhWarning}
              className="w-full min-h-11 py-2.5 bg-gold hover:bg-gold/90 text-white font-black text-xs rounded-[var(--radius-row)] transition-colors cursor-pointer"
            >
              فهمت
            </button>
          </div>
        </div>
      )}
    </>
  );
};
