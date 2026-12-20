import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import {
  ShieldCheck,
  Bell,
  Clock,
  Battery,
  Wrench,
  CheckCircle,
  AlertTriangle,
  Play,
  RefreshCw,
  Layers,
  X,
} from 'lucide-react';
import { AppSettings } from '../types';
import {
  checkExactAlarmPermission,
  checkNotificationPermission,
  checkAthanOverlayPermissions,
  requestExactAlarmPermission,
  requestNotificationPermission,
  requestOverlayPermission,
  triggerAthanOverlayTest,
} from '../services/athanAlarmPlugin';
import {
  AlarmReconciliationService,
  ReconciliationStatus,
} from '../services/AlarmReconciliationService';
import { runPrayerCalcGoldenTests } from '../utils/prayerCalc';
import { toArabicNumbers } from '../utils/hijri';
import { APP_VERSION } from '../version';

interface AlarmDiagnosticsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: AppSettings;
}

export const AlarmDiagnosticsModal: React.FC<AlarmDiagnosticsModalProps> = ({
  isOpen,
  onClose,
  settings,
}) => {
  const [notificationGranted, setNotificationGranted] = useState<boolean | null>(null);
  const [exactAlarmGranted, setExactAlarmGranted] = useState<boolean | null>(null);
  const [overlayGranted, setOverlayGranted] = useState<boolean | null>(null);
  const [isReconciling, setIsReconciling] = useState(false);
  const [reconcileStatus, setReconcileStatus] = useState<ReconciliationStatus | null>(null);
  const [goldenTestsPass, setGoldenTestsPass] = useState(false);

  const runDiagnostics = async () => {
    const notif = await checkNotificationPermission();
    setNotificationGranted(notif);

    const exact = await checkExactAlarmPermission();
    setExactAlarmGranted(exact);

    const overlay = await checkAthanOverlayPermissions();
    setOverlayGranted(overlay.granted);

    const golden = runPrayerCalcGoldenTests();
    setGoldenTestsPass(golden);

    const status = await AlarmReconciliationService.reconcileAlarms(settings);
    setReconcileStatus(status);
  };

  useEffect(() => {
    if (isOpen) {
      runDiagnostics();
    }
  }, [isOpen]);

  const handleAutoRepair = async () => {
    setIsReconciling(true);
    try {
      await requestNotificationPermission();
      await requestExactAlarmPermission();
      await runDiagnostics();
    } catch (err) {
      console.warn('[AlarmDiagnostics] Repair failed:', err);
    } finally {
      setIsReconciling(false);
    }
  };

  if (!isOpen) return null;

  const modalContent = (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm"
      dir="rtl"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="نافذة فحص وتشخيص تنبيهات الصلاة"
        className="relative w-full max-w-lg max-h-[90vh] overflow-y-auto bg-surface-card border border-line rounded-[var(--radius-card)] p-5 sm:p-6 text-text-primary shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-line gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 bg-accent/15 text-accent-text rounded-[var(--radius-row)] flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="text-base font-black text-text-primary">فحص وتشخيص تنبيهات الصلاة</h3>
                <span className="text-[11px] px-2 py-0.5 rounded-md bg-surface-raised border border-line text-accent-text font-mono font-bold">
                  v{APP_VERSION.version} ({APP_VERSION.commitHash})
                </span>
              </div>
              <p className="text-xs text-text-muted font-medium">
                التحقق اللحظي من صلاحيات الجهاز ومواقيت الصلاة
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق نافذة فحص وتشخيص تنبيهات الصلاة"
            className="w-9 h-9 bg-surface-raised hover:bg-surface-page border border-line text-text-secondary hover:text-text-primary rounded-[var(--radius-row)] flex items-center justify-center transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-4 space-y-3.5">
          {/* Permission Status Checks */}
          <div className="p-4 bg-surface-raised rounded-[var(--radius-card)] border border-line space-y-3">
            <h4 className="text-xs font-black text-text-muted">حالة الصلاحيات والإشعار</h4>

            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <Bell className="w-4 h-4 text-text-muted shrink-0" aria-hidden="true" />
                <span className="text-xs sm:text-sm font-bold text-text-primary">إذن الإشعارات</span>
              </div>
              {notificationGranted ? (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-black text-accent-text bg-accent/15 rounded-md">
                  <CheckCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>مسموح</span>
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-black text-gold-text bg-gold/15 rounded-md">
                  <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>محجوب</span>
                </span>
              )}
            </div>

            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <Clock className="w-4 h-4 text-text-muted shrink-0" aria-hidden="true" />
                <span className="text-xs sm:text-sm font-bold text-text-primary">
                  تنبيهات الألارم الدقيقة (Exact Alarm)
                </span>
              </div>
              {exactAlarmGranted ? (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-black text-accent-text bg-accent/15 rounded-md">
                  <CheckCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>مسموح</span>
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-black text-gold-text bg-gold/15 rounded-md">
                  <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>تحتاج تفعيل</span>
                </span>
              )}
            </div>

            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <Layers className="w-4 h-4 text-text-muted shrink-0" aria-hidden="true" />
                <span className="text-xs sm:text-sm font-bold text-text-primary">
                  الظهور فوق التطبيقات وشاشة القفل
                </span>
              </div>
              {overlayGranted ? (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-black text-accent-text bg-accent/15 rounded-md">
                  <CheckCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>مسموح</span>
                </span>
              ) : (
                <button
                  type="button"
                  onClick={async () => {
                    await requestOverlayPermission();
                    setTimeout(runDiagnostics, 500);
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-black text-slate-950 bg-gold hover:bg-gold/90 rounded-md cursor-pointer"
                >
                  <span>منح الإذن</span>
                </button>
              )}
            </div>
          </div>

          {/* Golden Tests & Prayer Calc Diagnostics */}
          <div className="p-4 bg-surface-raised rounded-[var(--radius-card)] border border-line space-y-2">
            <h4 className="text-xs font-black text-text-muted">سلامة حساب المواقيت الفلكية</h4>
            <div className="flex items-center justify-between pt-0.5 gap-2">
              <span className="text-xs sm:text-sm font-bold text-text-primary">
                اختبارات المواقيت (Golden Tests)
              </span>
              {goldenTestsPass ? (
                <span className="text-xs font-black text-accent-text bg-accent/15 px-2.5 py-1 rounded-md flex items-center gap-1">
                  <CheckCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>سليمة ١٠٠%</span>
                </span>
              ) : (
                <span className="text-xs font-black text-danger bg-danger/15 px-2.5 py-1 rounded-md">
                  فحص مجدد
                </span>
              )}
            </div>
            <p className="text-xs text-text-muted font-medium">
              المدينة: {settings.cityName} | المذهب: {settings.madhab === 'hanafi' ? 'الحنفي' : 'الجمهور'}
            </p>
          </div>

          {/* App-Recorded Alarms Status */}
          <div className="p-4 bg-surface-raised rounded-[var(--radius-card)] border border-line space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h4 className="text-xs font-black text-text-muted">التنبيهات المسجّلة في التطبيق</h4>
                <p className="text-xs sm:text-sm font-bold mt-0.5 tabular-nums text-text-primary">
                  {reconcileStatus
                    ? `${toArabicNumbers(reconcileStatus.scheduledCount)} تنبيه مجدول مسجّل في التطبيق`
                    : 'جاري الفحص...'}
                </p>
              </div>
              <button
                type="button"
                onClick={runDiagnostics}
                disabled={isReconciling}
                aria-label="إعادة فحص وتشخيص التنبيهات"
                className="w-9 h-9 text-text-secondary hover:text-accent-text bg-surface-card border border-line rounded-[var(--radius-row)] flex items-center justify-center transition-colors cursor-pointer"
              >
                <RefreshCw className={`w-4 h-4 ${isReconciling ? 'animate-spin' : ''}`} aria-hidden="true" />
              </button>
            </div>

            {reconcileStatus && (
              <div className="grid grid-cols-2 gap-2 pt-2 border-t border-line text-center tabular-nums">
                <div className="p-2.5 bg-surface-card rounded-[var(--radius-row)] border border-line">
                  <div className="text-[11px] text-text-muted font-bold">المحفوظ في التطبيق</div>
                  <div className="text-sm font-black text-info mt-0.5">
                    {toArabicNumbers(reconcileStatus.savedCount)}
                  </div>
                </div>
                <div className="p-2.5 bg-surface-card rounded-[var(--radius-row)] border border-line">
                  <div className="text-[11px] text-text-muted font-bold">المجدول في التطبيق</div>
                  <div className="text-sm font-black text-accent-text mt-0.5">
                    {toArabicNumbers(reconcileStatus.scheduledCount)}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Battery Guidance Notice */}
          <div className="p-3.5 bg-gold/10 border border-gold/30 rounded-[var(--radius-row)] flex items-start gap-2.5">
            <Battery className="w-4.5 h-4.5 text-gold-text shrink-0 mt-0.5" aria-hidden="true" />
            <p className="text-xs text-text-secondary leading-relaxed font-medium">
              لضمان انطلاق الأذان في موعده بدقة على أجهزة سامسونج وشاومي، يرجى الاستثناء من قيود البطارية (Unrestricted Battery Mode).
            </p>
          </div>

          {/* Actions */}
          <div className="pt-2 space-y-2">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={handleAutoRepair}
                disabled={isReconciling}
                className="w-full min-h-11 py-2.5 px-4 bg-accent hover:opacity-90 text-white font-black text-xs sm:text-sm rounded-[var(--radius-row)] transition-opacity flex items-center justify-center gap-2 cursor-pointer"
              >
                <Wrench className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>إصلاح تلقائي للصلاحيات</span>
              </button>

              <button
                type="button"
                onClick={async () => {
                  onClose();
                  await triggerAthanOverlayTest({ prayerName: 'العصر', delaySeconds: 0 });
                }}
                className="w-full min-h-11 py-2.5 px-4 bg-info hover:bg-info/90 text-white font-black text-xs sm:text-sm rounded-[var(--radius-row)] transition-colors cursor-pointer flex items-center justify-center gap-2"
              >
                <Play className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>اختبار شاشة الأذان (جديد)</span>
              </button>
            </div>
            <p className="text-[11px] text-center text-text-muted">
              يختبر شاشة الأذان فوق التطبيقات وشاشة القفل فوراً دون تعديل المنبهات المجدولة.
            </p>
          </div>
        </div>
      </div>
    </div>
  );

  if (typeof document !== 'undefined') {
    return createPortal(modalContent, document.body);
  }

  return modalContent;
};
