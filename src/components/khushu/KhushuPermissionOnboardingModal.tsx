/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { BellOff, CheckCircle2, ExternalLink, Shield, VolumeX, X } from 'lucide-react';

interface KhushuPermissionOnboardingModalProps {
  isOpen: boolean;
  onClose: () => void;
  onRequestPermission: () => void;
  onSelectSilentFallback: () => void;
}

export const KhushuPermissionOnboardingModal: React.FC<KhushuPermissionOnboardingModalProps> = ({
  isOpen,
  onClose,
  onRequestPermission,
  onSelectSilentFallback,
}) => {
  if (!isOpen) return null;

  return (
    <div
      id="khushu-permission-modal-backdrop"
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
      dir="rtl"
    >
      <div
        id="khushu-permission-modal-card"
        className="w-full max-w-md bg-surface-card border border-line rounded-[var(--radius-card)] p-5 sm:p-6 text-text-primary shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-2 mb-4 pb-3 border-b border-line">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-11 h-11 rounded-[var(--radius-row)] bg-gold/15 border border-gold/30 flex items-center justify-center text-gold-text shrink-0">
              <BellOff className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h3 className="text-base font-black text-text-primary">
                إذن وضع عدم الإزعاج
              </h3>
              <p className="text-xs text-text-muted mt-0.5">
                لضمان صلاة هادئة وخاشعة بلا أي تشويش
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق"
            className="min-w-10 min-h-10 rounded-[var(--radius-row)] text-text-muted hover:text-text-primary hover:bg-surface-raised transition-colors flex items-center justify-center shrink-0 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Benefits Card */}
        <div className="bg-accent/10 border border-accent/25 rounded-[var(--radius-row)] p-4 mb-4 space-y-2.5">
          <div className="flex items-center gap-2 text-xs font-black text-accent-text">
            <Shield className="w-4 h-4 shrink-0" />
            <span>لماذا يحتاج التطبيق هذا الإذن؟</span>
          </div>
          <ul className="text-xs text-text-secondary space-y-2 pe-1">
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-accent-text shrink-0 mt-0.5" />
              <span>كتم رنين المكالمات والإشعارات المزعجة أثناء أداء الفريضة في المسجد.</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-accent-text shrink-0 mt-0.5" />
              <span>استعادة الوضع الطبيعي والصوت تلقائياً فور انقضاء الصلاة دون أن تنسى.</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-accent-text shrink-0 mt-0.5" />
              <span>حماية خصوصيتك التامة؛ لا يتم الاطلاع على محتوى أي إشعارات نهائياً.</span>
            </li>
          </ul>
        </div>

        {/* Steps Guide */}
        <div className="bg-surface-raised border border-line rounded-[var(--radius-row)] p-4 mb-5 space-y-3 text-xs">
          <span className="font-black text-gold-text block">خطوات التفعيل البسيطة:</span>
          <div className="space-y-2 text-text-secondary">
            <div className="flex items-center gap-2.5">
              <span className="w-6 h-6 rounded-lg bg-gold/15 text-gold-text border border-gold/30 flex items-center justify-center font-black text-xs shrink-0">١</span>
              <span>اضغط على زر «فتح إعدادات النظام» أدناه.</span>
            </div>
            <div className="flex items-center gap-2.5">
              <span className="w-6 h-6 rounded-lg bg-gold/15 text-gold-text border border-gold/30 flex items-center justify-center font-black text-xs shrink-0">٢</span>
              <span>ابحث عن تطبيق <strong className="text-text-primary">«همّتي»</strong> من قائمة التطبيقات.</span>
            </div>
            <div className="flex items-center gap-2.5">
              <span className="w-6 h-6 rounded-lg bg-gold/15 text-gold-text border border-gold/30 flex items-center justify-center font-black text-xs shrink-0">٣</span>
              <span>قم بتفعيل مفتاح السماح، ثم ارجع للتطبيق.</span>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="space-y-2.5">
          <button
            id="btn-khushu-open-system-settings"
            type="button"
            onClick={() => {
              onRequestPermission();
              onClose();
            }}
            className="w-full min-h-11 py-3 rounded-[var(--radius-row)] bg-accent hover:opacity-95 text-text-on-accent text-xs font-black flex items-center justify-center gap-2 transition-opacity cursor-pointer"
          >
            <ExternalLink className="w-4 h-4 shrink-0" />
            <span>فتح إعدادات النظام وتفعيل الإذن</span>
          </button>

          <button
            id="btn-khushu-use-silent-fallback"
            type="button"
            onClick={() => {
              onSelectSilentFallback();
              onClose();
            }}
            className="w-full min-h-11 py-2.5 rounded-[var(--radius-row)] bg-surface-raised border border-line hover:border-accent/40 text-text-secondary hover:text-text-primary text-xs font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <VolumeX className="w-4 h-4 shrink-0 text-text-muted" />
            <span>استخدام الوضع الصامت المعتاد بدلاً من ذلك</span>
          </button>
        </div>
      </div>
    </div>
  );
};
