/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, BatteryCharging, Settings, Info, CheckCircle2, Smartphone } from 'lucide-react';
import { toArabicNumbers } from '../utils/hijri';

interface BatteryOptimizationModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const BatteryOptimizationModal: React.FC<BatteryOptimizationModalProps> = ({
  isOpen,
  onClose,
}) => {
  const [copiedHint, setCopiedHint] = useState(false);

  if (!isOpen) return null;

  const handleOpenSettings = () => {
    try {
      if (typeof window !== 'undefined' && (window as any).Capacitor?.isNativePlatform()) {
        if ((window as any).Capacitor?.Plugins?.App?.openUrl) {
          (window as any).Capacitor.Plugins.App.openUrl({ url: 'package:' + window.location.hostname });
        }
      }
    } catch {
      // Fallback gracefully
    }

    setCopiedHint(true);
    setTimeout(() => setCopiedHint(false), 3000);
  };

  return (
    <AnimatePresence>
      <div
        id="battery-optimization-modal-overlay"
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm overflow-y-auto"
        role="dialog"
        aria-modal="true"
        aria-labelledby="battery-optimization-title"
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.94, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.94, y: 16 }}
          transition={{ type: 'spring', damping: 25, stiffness: 320 }}
          className="relative w-full max-w-md bg-surface-card border border-line text-text-primary rounded-[var(--radius-card)] p-5 sm:p-6 shadow-2xl my-auto select-none"
          dir="rtl"
        >
          {/* Close Button */}
          <button
            id="close-battery-modal-btn"
            type="button"
            onClick={onClose}
            className="absolute top-4 left-4 w-9 h-9 rounded-[var(--radius-row)] bg-surface-raised hover:bg-surface-page border border-line text-text-secondary hover:text-text-primary flex items-center justify-center transition-colors cursor-pointer z-10"
            aria-label="إغلاق نافذة إرشادات البطارية"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>

          {/* Header */}
          <div className="flex items-center gap-3 pt-1 pb-3">
            <div className="w-11 h-11 rounded-[var(--radius-row)] bg-info/15 border border-info/30 flex items-center justify-center shrink-0">
              <BatteryCharging className="w-5 h-5 text-info" aria-hidden="true" />
            </div>
            <div>
              <h2 id="battery-optimization-title" className="text-base sm:text-lg font-black text-text-primary">
                إشعارات الأذان والبطارية
              </h2>
              <span className="text-[11px] text-info font-bold">
                دليل استقرار الأذان في الخلفية
              </span>
            </div>
          </div>

          <p className="text-xs sm:text-[13px] text-text-secondary leading-relaxed pt-1 pb-3 font-medium">
            قد يوقف نظام أندرويد تطبيق <strong>همّتي</strong> في الخلفية لتوفير الطاقة، مما قد يؤخر وصول إشعارات الأذان. حتى تضمن سماع الأذان دائماً، اسمح باستخدام البطارية بدون قيود.
          </p>

          <div className="space-y-3 my-2 max-h-[50vh] overflow-y-auto pl-1 scrollbar-thin">
            <div className="p-3.5 sm:p-4 rounded-[var(--radius-row)] bg-surface-raised border border-line space-y-2.5">
              <div className="flex items-center gap-2 text-info font-black text-xs sm:text-sm">
                <Settings className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>خطوات الضبط</span>
              </div>

              <div className="space-y-2 text-xs text-text-secondary">
                <div className="flex items-start gap-2">
                  <span className="w-5 h-5 rounded-md bg-info/15 text-info font-black text-[11px] flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                    {toArabicNumbers(1)}
                  </span>
                  <span>افتح <strong>إعدادات الهاتف</strong> ثم <strong>التطبيقات</strong> ثم اختر تطبيق <strong>همّتي</strong>.</span>
                </div>
                <div className="flex items-start gap-2">
                  <span className="w-5 h-5 rounded-md bg-info/15 text-info font-black text-[11px] flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                    {toArabicNumbers(2)}
                  </span>
                  <span>ادخل إلى قسم <strong>البطارية (Battery)</strong>.</span>
                </div>
                <div className="flex items-start gap-2">
                  <span className="w-5 h-5 rounded-md bg-info/15 text-info font-black text-[11px] flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                    {toArabicNumbers(3)}
                  </span>
                  <span>اختر وضع <strong>"غير مقيّد" (Unrestricted)</strong> بدلاً من "مُحسَّن".</span>
                </div>
              </div>

              <p className="text-[11px] text-text-muted pt-1.5 border-t border-line">
                هذا يسمح للتطبيق بالعمل بشكل موثوق في الخلفية مع تأثير طفيف جداً على البطارية.
              </p>
            </div>

            <div className="p-3.5 sm:p-4 rounded-[var(--radius-row)] bg-surface-raised border border-line space-y-1.5">
              <div className="flex items-center gap-2 text-accent-text font-black text-xs">
                <Info className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>هواتف سامسونج (تطبيقات في نوم عميق)</span>
              </div>
              <p className="text-xs text-text-secondary leading-relaxed">
                الإعدادات &gt; البطارية &gt; حدود الاستخدام في الخلفية &gt; تأكد من <strong>إزالة همّتي</strong> من قائمتي «التطبيقات النائمة» و«التطبيقات في نوم عميق».
              </p>
            </div>

            <div className="p-3.5 sm:p-4 rounded-[var(--radius-row)] bg-surface-raised border border-line space-y-1.5">
              <div className="flex items-center gap-2 text-gold-text font-black text-xs">
                <Smartphone className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>هواتف شاومي، ريدمي، وهواوي</span>
              </div>
              <p className="text-xs text-text-secondary leading-relaxed">
                تأكد من تفعيل <strong>«التشغيل التلقائي» (Autostart)</strong>، وقفل التطبيق في قائمة التطبيقات المفتوحة لمنع النظام من إغلاقه.
              </p>
            </div>
          </div>

          {copiedHint && (
            <div className="mt-2 py-2 px-3 rounded-[var(--radius-row)] bg-accent/15 border border-accent/30 text-accent-text text-xs text-center flex items-center justify-center gap-1.5 font-bold">
              <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>اتبع الخطوات أعلاه من إعدادات جهازك لتثبيت عمل الأذان</span>
            </div>
          )}

          <div className="flex items-center gap-3 pt-4">
            <button
              id="open-battery-settings-action-btn"
              type="button"
              onClick={handleOpenSettings}
              className="flex-1 min-h-11 py-2.5 px-4 rounded-[var(--radius-row)] bg-accent hover:opacity-90 active:scale-95 text-white font-black text-xs sm:text-sm transition-all cursor-pointer text-center"
            >
              فتح الإعدادات
            </button>
            <button
              id="dismiss-battery-modal-btn"
              type="button"
              onClick={onClose}
              className="min-h-11 py-2.5 px-5 rounded-[var(--radius-row)] bg-surface-raised hover:bg-surface-page active:scale-95 text-text-secondary hover:text-text-primary font-bold text-xs sm:text-sm transition-colors cursor-pointer border border-line"
            >
              لاحقاً
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default BatteryOptimizationModal;
