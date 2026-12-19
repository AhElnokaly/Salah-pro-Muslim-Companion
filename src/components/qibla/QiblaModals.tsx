/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, RotateCw, Smartphone } from 'lucide-react';

export interface QiblaModalsProps {
  showCalibrateModal: boolean;
  setShowCalibrateModal: (show: boolean) => void;
  showBraveHelp: boolean;
  setShowBraveHelp: (show: boolean) => void;
}

export const QiblaModals: React.FC<QiblaModalsProps> = ({
  showCalibrateModal,
  setShowCalibrateModal,
  showBraveHelp,
  setShowBraveHelp,
}) => {
  return (
    <>
      {/* 1. Calibration Guidance Modal */}
      <AnimatePresence>
        {showCalibrateModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 cursor-pointer"
              onClick={() => setShowCalibrateModal(false)}
            />

            <motion.div
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              className="bg-surface-card border border-line w-full max-w-xs rounded-[var(--radius-card)] p-5 relative z-10 shadow-2xl text-right flex flex-col gap-4 text-text-primary"
            >
              <div className="flex items-center justify-between border-b border-line pb-3">
                <div className="flex items-center gap-2">
                  <RotateCw className="w-5 h-5 text-gold-text shrink-0" />
                  <h3 className="text-sm font-black text-gold-text">طريقة معايرة البوصلة</h3>
                </div>
                <button
                  type="button"
                  onClick={() => setShowCalibrateModal(false)}
                  aria-label="إغلاق نافذة المعايرة"
                  className="min-w-9 min-h-9 rounded-[var(--radius-row)] bg-surface-raised border border-line text-text-muted hover:text-text-primary flex items-center justify-center transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-3 text-xs font-medium leading-relaxed text-text-secondary">
                <p>لضمان الحصول على أدق اتجاه للقبلة الشريفة، يرجى اتباع الآتي:</p>
                <ol className="list-decimal list-inside space-y-2 pe-1 text-[11px]">
                  <li>ضع الهاتف بشكل <span className="text-gold-text font-bold">مستوٍ وموازٍ للأرض</span> تماماً في كف يدك.</li>
                  <li>حرّك الهاتف في الهواء برسم مسار متقاطع على شكل رقم ثمانية بالإنجليزية (<span className="text-gold-text font-black">∞</span>) عدة مرات.</li>
                  <li>تجنب التواجد بالقرب من الأجسام المعدنية والمغناطيسية لأنها تشتت المستشعر.</li>
                </ol>
              </div>

              <div className="flex justify-center py-2">
                <svg className="w-24 h-12 text-gold-text/50" viewBox="0 0 100 50" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                  <path d="M 25 25 C 10 5, 5 45, 25 25 C 45 5, 50 45, 25 25 Z" />
                  <circle cx="25" cy="25" r="3" fill="currentColor" />
                </svg>
              </div>

              <button
                type="button"
                onClick={() => setShowCalibrateModal(false)}
                className="w-full min-h-10 py-2 bg-accent hover:opacity-95 text-text-on-accent font-black text-xs rounded-[var(--radius-row)] cursor-pointer transition-opacity text-center"
              >
                حسناً، فهمت
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 2. Brave / Chrome Sensor Activation Help Modal */}
      <AnimatePresence>
        {showBraveHelp && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 cursor-pointer"
              onClick={() => setShowBraveHelp(false)}
            />

            <motion.div
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              className="bg-surface-card border border-line w-full max-w-xs rounded-[var(--radius-card)] p-5 relative z-10 shadow-2xl text-right flex flex-col gap-4 text-text-primary"
            >
              <div className="flex items-center justify-between border-b border-line pb-3">
                <div className="flex items-center gap-2">
                  <Smartphone className="w-5 h-5 text-info shrink-0" />
                  <h3 className="text-sm font-black text-info">تفعيل بوصلة الهاتف</h3>
                </div>
                <button
                  type="button"
                  onClick={() => setShowBraveHelp(false)}
                  aria-label="إغلاق نافذة المساعدة"
                  className="min-w-9 min-h-9 rounded-[var(--radius-row)] bg-surface-raised border border-line text-text-muted hover:text-text-primary flex items-center justify-center transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-3 text-xs font-medium leading-relaxed text-text-secondary">
                <p>متصفحات مثل <span className="text-gold-text font-bold">Brave</span> و <span className="text-gold-text font-bold">Chrome</span> قد تحظر حساسات الحركة افتراضياً. لتشغيل البوصلة تلقائياً:</p>
                <div className="bg-surface-raised p-3 rounded-[var(--radius-row)] border border-line space-y-2 text-right">
                  <p className="font-bold text-gold-text">من شريط العنوان بالمتصفح:</p>
                  <ol className="list-decimal list-inside space-y-1.5 text-[11px]">
                    <li>اضغط على <span className="text-text-primary font-bold">أيقونة القفل</span> أو <span className="text-text-primary font-bold">الإعدادات</span> بجانب رابط الموقع.</li>
                    <li>ابحث عن إذن <span className="text-text-primary font-bold">المستشعرات (Sensors)</span> أو <span className="text-text-primary font-bold">الحركة والاتجاه</span>.</li>
                    <li>غيّر الإعداد إلى <span className="text-accent-text font-bold">سماح (Allow)</span>.</li>
                    <li>أعد تحميل الصفحة لتفعيل البوصلة تلقائياً.</li>
                  </ol>
                </div>
                <p className="text-[11px] text-text-muted text-center">أو يمكنك تدوير البوصلة يدوياً الآن بالسحب بإصبعك على القرص.</p>
              </div>

              <button
                type="button"
                onClick={() => setShowBraveHelp(false)}
                className="w-full min-h-10 py-2 bg-accent hover:opacity-95 text-text-on-accent font-black text-xs rounded-[var(--radius-row)] cursor-pointer transition-opacity text-center"
              >
                فهمت
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
};

export default QiblaModals;
