/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Capacitor } from '@capacitor/core';
import {
  Bell,
  Zap,
  Lock,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  BatteryCharging,
  Settings2,
  Layers,
  Play,
  Timer,
} from 'lucide-react';
import {
  checkNotificationPermission,
  requestNotificationPermission,
  checkAthanOverlayPermissions,
  requestOverlayPermission,
  requestFullScreenIntentPermission,
  triggerAthanOverlayTest,
  type OverlayPermissionStatus,
} from '../../../services/athanAlarmPlugin';
import { AppModalVariant } from '../../shared/AppModal';
import { AthanDisplayModePreview } from './AthanDisplayModePreview';

export interface BackgroundAthansCardProps {
  setAppModal: React.Dispatch<React.SetStateAction<{ message: string; variant: AppModalVariant } | null>>;
}

export const BackgroundAthansCard: React.FC<BackgroundAthansCardProps> = ({ setAppModal }) => {
  const isNative = Capacitor.isNativePlatform();
  const [nativeGranted, setNativeGranted] = useState<boolean | null>(null);
  const [overlayStatus, setOverlayStatus] = useState<OverlayPermissionStatus | null>(null);
  const [testBusy, setTestBusy] = useState(false);

  const refreshOverlayStatus = () => {
    checkAthanOverlayPermissions()
      .then(setOverlayStatus)
      .catch(() => setOverlayStatus({ granted: false, canUseFullScreenIntent: false, sdkInt: 0 }));
  };

  useEffect(() => {
    if (isNative) {
      checkNotificationPermission().then(setNativeGranted).catch(() => setNativeGranted(false));
    }
    refreshOverlayStatus();
    const onFocus = () => {
      if (isNative) {
        checkNotificationPermission().then(setNativeGranted).catch(() => setNativeGranted(false));
      }
      refreshOverlayStatus();
    };
    window.addEventListener('focus', onFocus);
    document.addEventListener('visibilitychange', onFocus);
    return () => {
      window.removeEventListener('focus', onFocus);
      document.removeEventListener('visibilitychange', onFocus);
    };
  }, [isNative]);

  const handleRunOverlayTest = async (delaySeconds: number) => {
    setTestBusy(true);
    try {
      const res = await triggerAthanOverlayTest({ prayerName: 'العصر', delaySeconds });
      if (!res.triggered) {
        setAppModal({ message: 'تعذر إطلاق اختبار شاشة الأذان على هذا الجهاز.', variant: 'error' });
      } else if (delaySeconds > 0) {
        setAppModal({
          message: `سيظهر اختبار شاشة الأذان خلال ${delaySeconds} ثوانٍ — يمكنك قفل الشاشة أو الخروج من التطبيق الآن للتجربة.`,
          variant: 'info',
        });
      }
    } finally {
      setTimeout(() => setTestBusy(false), 600);
    }
  };

  const browserPermission =
    typeof window !== 'undefined' && 'Notification' in window ? Notification.permission : null;

  return (
    <div className="p-4 bg-surface-raised rounded-[var(--radius-row)] border border-line space-y-3">
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs font-black text-text-primary flex items-center gap-1.5">
              <Bell className="w-4 h-4 text-accent-text shrink-0" />
              <span>تنبيهات الأذان والمواقيت في الخلفية</span>
            </span>
            <span className="px-2 py-0.5 rounded-[var(--radius-row)] text-[10px] font-black bg-accent/10 text-accent-text border border-accent/25 flex items-center gap-1 whitespace-nowrap">
              <Zap className="w-3 h-3 shrink-0" />
              <span>٣٠ يوم جاهزة</span>
            </span>
          </div>
          <p className="text-xs text-text-secondary font-medium leading-relaxed">
            يتم تحضير مواقيت الـ ٣٠ يوماً القادمة آلياً في خلفية جهازك لضمان تنبيهك بدقة حتى لو كان المتصفح مغلقاً.
          </p>
        </div>
      </div>

      {/* Privacy Badge Banner */}
      <div className="p-2.5 rounded-[var(--radius-row)] bg-surface-card border border-line text-[11px] text-text-muted font-medium flex items-start gap-2">
        <Lock className="w-3.5 h-3.5 text-accent-text shrink-0 mt-0.5" />
        <span>
          <strong className="text-text-secondary">خصوصية تامة:</strong> مواقيت صلواتك تُحسب بالكامل محلياً على جهازك، وتُحفظ كرموز زمنية مجردة (UTC) دون مشاركة إحداثيات موقعك الجغرافي.
        </span>
      </div>

      <div className="flex items-center justify-between gap-2 pt-1 flex-wrap">
        <span className="text-xs font-bold text-text-secondary flex items-center gap-1.5">
          <span>حالة إذن الإشعارات:</span>
          {isNative ? (
            <span className={nativeGranted ? 'text-accent-text' : 'text-gold-text'}>
              {nativeGranted === null ? 'جارٍ التحقق' : nativeGranted ? 'مُفعلة' : 'غير مُفعلة'}
            </span>
          ) : browserPermission === 'granted' ? (
            <span className="text-accent-text inline-flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>مُفعلة ومُصرح بها</span>
            </span>
          ) : browserPermission === 'denied' ? (
            <span className="text-danger inline-flex items-center gap-1">
              <XCircle className="w-3.5 h-3.5" />
              <span>محظورة من إعدادات المتصفح</span>
            </span>
          ) : browserPermission ? (
            <span className="text-gold-text inline-flex items-center gap-1">
              <AlertTriangle className="w-3.5 h-3.5" />
              <span>بانتظار الإذن</span>
            </span>
          ) : (
            <span className="text-text-muted">غير مدعوم</span>
          )}
        </span>

        <button
          type="button"
          onClick={async () => {
            if (isNative) {
              try {
                const granted = await requestNotificationPermission();
                setNativeGranted(granted);
                if (granted) {
                  setAppModal({
                    message: 'تم تفعيل إذن الإشعارات بنجاح! سيصلك تنبيه دخول وقت الصلاة في موعده.',
                    variant: 'success',
                  });
                } else {
                  setAppModal({
                    message: 'تم رفض الإذن. يرجى السماح بالإشعارات من إعدادات المتصفح/الموقع.',
                    variant: 'error',
                  });
                }
              } catch {
                setNativeGranted(false);
                setAppModal({
                  message: 'تم رفض الإذن. يرجى السماح بالإشعارات من إعدادات المتصفح/الموقع.',
                  variant: 'error',
                });
              }
              return;
            }

            if (typeof window !== 'undefined' && 'Notification' in window) {
              const res = await Notification.requestPermission();
              if (res === 'granted') {
                setAppModal({
                  message: 'تم تفعيل إذن الإشعارات بنجاح! سيصلك تنبيه دخول وقت الصلاة في موعده.',
                  variant: 'success',
                });
              } else if (res === 'denied') {
                setAppModal({
                  message: 'تم رفض الإذن. يرجى السماح بالإشعارات من إعدادات المتصفح/الموقع.',
                  variant: 'error',
                });
              }
            } else {
              setAppModal({ message: 'المتصفح لا يدعم إشعارات النظام.', variant: 'info' });
            }
          }}
          className="min-h-10 px-3.5 py-1.5 rounded-[var(--radius-row)] bg-accent hover:bg-accent/90 text-white text-xs font-black transition-colors cursor-pointer whitespace-nowrap"
        >
          تفعيل الإشعارات
        </button>
      </div>

      {/* Lock-Screen & Draw-Over-Apps Section + New Athan Test */}
      <div className="pt-3 border-t border-line space-y-2.5">
        <div className="flex items-start justify-between gap-2 flex-wrap">
          <div className="space-y-0.5 min-w-0">
            <div className="text-xs font-black text-text-primary flex items-center gap-1.5">
              <Layers className="w-4 h-4 text-gold-text shrink-0" />
              <span>شاشة الأذان على شاشة القفل وفوق التطبيقات</span>
            </div>
            <p className="text-[11px] text-text-muted leading-relaxed">
              تظهر تلقائياً عند الأذان حتى لو كانت الشاشة مغلقة أو أثناء استخدام تطبيق آخر.
            </p>
          </div>
          {isNative && (
            <span
              className={`text-[11px] font-black px-2 py-0.5 rounded-md border ${
                overlayStatus?.granted
                  ? 'bg-accent/10 border-accent/25 text-accent-text'
                  : 'bg-gold/10 border-gold/30 text-gold-text'
              }`}
            >
              {overlayStatus === null
                ? 'جارٍ الفحص'
                : overlayStatus.granted
                ? 'مُفعّل فوق التطبيقات'
                : 'يحتاج إذن الظهور'}
            </span>
          )}
        </div>

        <div className="flex flex-wrap gap-2">
          {isNative && !overlayStatus?.granted && (
            <button
              type="button"
              id="btn-grant-overlay-permission"
              onClick={async () => {
                await requestOverlayPermission();
                setTimeout(refreshOverlayStatus, 500);
              }}
              className="min-h-10 px-3.5 py-1.5 rounded-[var(--radius-row)] bg-gold hover:bg-gold/90 text-slate-950 text-xs font-black flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Layers className="w-3.5 h-3.5 shrink-0" />
              <span>تفعيل إذن الظهور فوق التطبيقات</span>
            </button>
          )}

          {isNative && overlayStatus && overlayStatus.sdkInt >= 34 && !overlayStatus.canUseFullScreenIntent && (
            <button
              type="button"
              id="btn-grant-fullscreen-intent"
              onClick={async () => {
                await requestFullScreenIntentPermission();
                setTimeout(refreshOverlayStatus, 500);
              }}
              className="min-h-10 px-3.5 py-1.5 rounded-[var(--radius-row)] bg-info/15 hover:bg-info/20 border border-info/30 text-info text-xs font-black flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Lock className="w-3.5 h-3.5 shrink-0" />
              <span>إذن ملء شاشة القفل</span>
            </button>
          )}

          <button
            type="button"
            id="btn-test-athan-overlay-now"
            disabled={testBusy}
            onClick={() => handleRunOverlayTest(0)}
            className="min-h-10 px-3.5 py-1.5 rounded-[var(--radius-row)] bg-accent/10 hover:bg-accent/15 border border-accent/25 text-accent-text text-xs font-black flex items-center gap-1.5 cursor-pointer whitespace-nowrap disabled:opacity-50"
          >
            <Play className="w-3.5 h-3.5 shrink-0" />
            <span>اختبار أذان الآن</span>
          </button>

          <button
            type="button"
            id="btn-test-athan-overlay-5s"
            disabled={testBusy}
            onClick={() => handleRunOverlayTest(5)}
            className="min-h-10 px-3.5 py-1.5 rounded-[var(--radius-row)] bg-surface-card hover:bg-surface-page border border-line text-text-secondary hover:text-text-primary text-xs font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap disabled:opacity-50"
          >
            <Timer className="w-3.5 h-3.5 shrink-0" />
            <span>اختبار بعد ٥ ثوانٍ (اقفل الشاشة)</span>
          </button>
        </div>

        <AthanDisplayModePreview />
      </div>

      {/* Battery Optimization & Background Guide Button */}
      <div className="pt-3 border-t border-line flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-1.5 text-xs text-text-secondary font-medium">
          <BatteryCharging className="w-4 h-4 text-info shrink-0" />
          <span>هل يتأخر الأذان أو ينقطع في الخلفية؟</span>
        </div>
        <button
          id="open-battery-guide-btn"
          type="button"
          onClick={() => {
            window.dispatchEvent(new CustomEvent('open-battery-guide'));
          }}
          className="min-h-10 px-3 py-1.5 rounded-[var(--radius-row)] bg-info/10 hover:bg-info/15 border border-info/25 text-info text-xs font-bold transition-colors cursor-pointer flex items-center gap-1.5 whitespace-nowrap"
        >
          <span>دليل استقرار البطارية</span>
          <Settings2 className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};

export default BackgroundAthansCard;
