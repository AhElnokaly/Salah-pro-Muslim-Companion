import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Smartphone, Download, X, ListChecks, Share, PlusSquare, MoreVertical } from 'lucide-react';

interface PwaInstallModalProps {
  isOpen: boolean;
  onClose: () => void;
  showManualSteps: boolean;
  setShowManualSteps: (show: boolean) => void;
  onDirectInstall: () => void;
}

export const PwaInstallModal: React.FC<PwaInstallModalProps> = ({
  isOpen,
  onClose,
  showManualSteps,
  setShowManualSteps,
  onDirectInstall,
}) => {
  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div
        className="fixed inset-0 bg-black/75 backdrop-blur-sm z-50 flex items-center justify-center p-3 sm:p-4 overflow-hidden"
        dir="rtl"
      >
        <motion.div
          initial={{ scale: 0.94, opacity: 0, y: 16 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.94, opacity: 0, y: 16 }}
          transition={{ type: 'spring', damping: 25, stiffness: 320 }}
          role="dialog"
          aria-modal="true"
          aria-label="نافذة تثبيت تطبيق هِمَّتِي"
          className="bg-surface-card border border-line rounded-[var(--radius-card)] p-5 max-w-sm w-full max-h-[calc(100dvh-1.5rem)] overflow-y-auto shadow-2xl relative text-right flex flex-col gap-3.5 text-text-primary"
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b border-line pb-3">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 bg-accent/15 rounded-[var(--radius-row)] text-accent-text flex items-center justify-center shrink-0">
                <Smartphone className="w-5 h-5" aria-hidden="true" />
              </div>
              <h3 className="text-sm font-black text-text-primary">تثبيت تطبيق هِمَّتِي</h3>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="w-9 h-9 rounded-[var(--radius-row)] bg-surface-raised border border-line text-text-secondary hover:text-text-primary flex items-center justify-center transition-colors cursor-pointer shrink-0"
              aria-label="إغلاق نافذة تثبيت تطبيق هِمَّتِي"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          {/* App Preview Card */}
          <div className="flex items-center gap-3 p-3 rounded-[var(--radius-row)] bg-surface-raised border border-line">
            <img
              src="/muslim_companion_icon.png"
              alt="تطبيق هِمَّتِي"
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).src = '/images/logo.jpg';
              }}
              className="w-12 h-12 rounded-[var(--radius-row)] object-cover border border-gold/40 shrink-0"
            />
            <div className="text-right">
              <h4 className="text-xs font-black text-text-primary">تطبيق هِمَّتِي</h4>
              <p className="text-[11px] text-text-muted font-semibold">
                تطبيق إيماني متكامل ومجاني بالكامل
              </p>
            </div>
          </div>

          <p className="text-xs text-text-secondary font-semibold leading-relaxed">
            احصل على تجربة سلسة بدون إعلانات وتعمل بدون إنترنت مباشرة على شاشتك الرئيسية.
          </p>

          <div className="space-y-2">
            <button
              type="button"
              onClick={onDirectInstall}
              className="w-full min-h-11 py-2.5 px-4 bg-accent hover:opacity-90 text-white font-black text-xs rounded-[var(--radius-row)] transition-opacity cursor-pointer text-center flex items-center justify-center gap-2"
            >
              <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>تثبيت التطبيق تلقائياً الآن</span>
            </button>

            <button
              type="button"
              onClick={() => setShowManualSteps(!showManualSteps)}
              className="w-full min-h-10 py-2 px-3 text-text-secondary hover:text-text-primary font-bold text-xs bg-surface-raised border border-line rounded-[var(--radius-row)] transition-colors cursor-pointer text-center flex items-center justify-center gap-1.5"
            >
              {showManualSteps ? (
                <>
                  <X className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>إخفاء خطوات التثبيت اليدوي</span>
                </>
              ) : (
                <>
                  <ListChecks className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>مشاهدة خطوات التثبيت اليدوي البديلة</span>
                </>
              )}
            </button>
          </div>

          {showManualSteps && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="space-y-3 pt-2 border-t border-line overflow-hidden"
            >
              <div className="border-b border-line pb-3">
                <h4 className="text-xs font-black text-info mb-1.5 flex items-center gap-1.5">
                  <Smartphone className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>أجهزة آيفون وآيباد (iOS Safari)</span>
                </h4>
                <ul className="text-[11px] text-text-secondary font-semibold space-y-1.5 pe-4 list-decimal">
                  <li className="flex items-center gap-1.5">
                    <span>اضغط على زر المشاركة</span>
                    <Share className="w-3.5 h-3.5 text-info inline shrink-0" aria-hidden="true" />
                    <span>في أسفل أو أعلى المتصفح.</span>
                  </li>
                  <li className="flex items-center gap-1.5">
                    <span>اختر «إضافة إلى الشاشة الرئيسية»</span>
                    <PlusSquare className="w-3.5 h-3.5 text-accent-text inline shrink-0" aria-hidden="true" />
                  </li>
                  <li>اضغط على «إضافة» في الزاوية لتثبيته.</li>
                </ul>
              </div>

              <div className="pb-1">
                <h4 className="text-xs font-black text-accent-text mb-1.5 flex items-center gap-1.5">
                  <Smartphone className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>أجهزة أندرويد والكمبيوتر</span>
                </h4>
                <ul className="text-[11px] text-text-secondary font-semibold space-y-1.5 pe-4 list-decimal">
                  <li className="flex items-center gap-1.5">
                    <span>انقر على قائمة المتصفح</span>
                    <MoreVertical className="w-3.5 h-3.5 text-text-muted inline shrink-0" aria-hidden="true" />
                    <span>في الزاوية.</span>
                  </li>
                  <li>اختر «تثبيت التطبيق» (Install App).</li>
                  <li>قم بتأكيد التثبيت ليظهر على الشاشة الرئيسية.</li>
                </ul>
              </div>
            </motion.div>
          )}

          <div className="pt-2 border-t border-line">
            <button
              type="button"
              onClick={onClose}
              className="w-full min-h-11 py-2 bg-surface-raised hover:bg-surface-page border border-line text-text-primary font-black text-xs rounded-[var(--radius-row)] transition-colors cursor-pointer text-center"
            >
              إغلاق
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default PwaInstallModal;
