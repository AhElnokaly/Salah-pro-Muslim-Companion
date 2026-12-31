import React from 'react';
import { AlertTriangle, Bell, AlarmClock, X } from 'lucide-react';
import { 
  requestExactAlarmPermission, 
  checkExactAlarmPermission, 
  requestNotificationPermission 
} from '../../services/athanAlarmPlugin';

interface AppBannersProps {
  storageWriteError: boolean;
  storageWarningAcknowledged: boolean;
  onDismissStorageWarning: () => void;
  notifPermission: NotificationPermission | 'unsupported';
  notifBannerDismissed: boolean;
  onDismissNotifBanner: () => void;
  setNotifPermission: (perm: NotificationPermission | 'unsupported') => void;
  exactAlarmPermissionGranted: boolean;
  exactAlarmBannerDismissed: boolean;
  onDismissExactAlarmBanner: () => void;
  setExactAlarmPermissionGranted: (granted: boolean) => void;
}

export const AppBanners: React.FC<AppBannersProps> = ({
  storageWriteError,
  storageWarningAcknowledged,
  onDismissStorageWarning,
  notifPermission,
  notifBannerDismissed,
  onDismissNotifBanner,
  setNotifPermission,
  exactAlarmPermissionGranted,
  exactAlarmBannerDismissed,
  onDismissExactAlarmBanner,
  setExactAlarmPermissionGranted
}) => {
  return (
    <>
      {storageWriteError && !storageWarningAcknowledged && (
        <div className="w-full p-4 bg-surface-card border border-danger rounded-card text-text-primary space-y-2.5 text-right text-sm shadow-xs">
          <div className="flex items-center gap-2 font-bold text-base text-text-primary">
            <AlertTriangle className="w-5 h-5 text-danger shrink-0" aria-hidden="true" />
            <span>تنبيه هام: تعذر حفظ البيانات</span>
          </div>
          <p className="text-sm text-text-secondary leading-relaxed">
            تعذر حفظ البيانات في ذاكرة الجهاز المحلية (قد تكون المساحة ممتلئة أو التصفح الخاص مفعّلاً). يرجى تفريغ مساحة على جهازك أو إغلاق الوضع الخاص لضمان حفظ سجلاتك وطاعاتك.
          </p>
          <button
            onClick={onDismissStorageWarning}
            className="min-h-11 px-4 py-2 bg-danger text-white dark:text-surface-page font-bold rounded-row text-sm transition-colors cursor-pointer"
          >
            حسناً، فهمت
          </button>
        </div>
      )}

      {notifPermission === 'default' && !notifBannerDismissed && (
        <div className="w-full p-4 bg-surface-card border border-line rounded-card text-text-primary flex items-center justify-between gap-3 text-right text-sm shadow-xs">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-10 h-10 rounded-row bg-surface-raised border border-line flex items-center justify-center shrink-0">
              <Bell className="w-5 h-5 text-worship-adhkar" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="font-bold text-sm text-text-primary">تفعيل التنبيهات</p>
              <p className="text-sm text-text-secondary">احصل على تذكير في مواقيت الصلاة والأذكار</p>
            </div>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              onClick={async () => {
                try {
                  await requestNotificationPermission();
                } catch (e) {
                  console.warn('Native notification request error:', e);
                }
                if ('Notification' in window) {
                  const res = await Notification.requestPermission();
                  setNotifPermission(res);
                }
              }}
              className="min-h-11 px-3 py-2 bg-accent-text text-white dark:bg-accent dark:text-surface-page font-bold rounded-row text-sm transition-colors cursor-pointer"
            >
              فعّل تذكير الصلاة
            </button>
            <button
              onClick={onDismissNotifBanner}
              className="min-h-11 min-w-11 flex items-center justify-center rounded-row text-text-secondary hover:text-text-primary hover:bg-surface-raised transition-colors cursor-pointer"
              aria-label="إغلاق تنبيه تفعيل الإشعارات"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      {!exactAlarmPermissionGranted && !exactAlarmBannerDismissed && (
        <div className="w-full p-4 bg-surface-card border border-line rounded-card text-text-primary flex items-center justify-between gap-3 text-right text-sm shadow-xs">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-10 h-10 rounded-row bg-surface-raised border border-line flex items-center justify-center shrink-0">
              <AlarmClock className="w-5 h-5 text-gold-text" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="font-bold text-sm text-text-primary">تنبيه الأذان الدقيق</p>
              <p className="text-sm text-text-secondary">
                يتطلب إطلاق الأذان في الوقت المظبوط منح صلاحية المنبهات والتذكيرات في إعدادات النظام
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              onClick={async () => {
                await requestExactAlarmPermission();
                setTimeout(async () => {
                  const isGranted = await checkExactAlarmPermission();
                  setExactAlarmPermissionGranted(isGranted);
                }, 1200);
              }}
              className="min-h-11 px-3 py-2 bg-accent-text text-white dark:bg-accent dark:text-surface-page font-bold rounded-row text-sm transition-colors cursor-pointer"
            >
              منح الصلاحية
            </button>
            <button
              onClick={onDismissExactAlarmBanner}
              className="min-h-11 min-w-11 flex items-center justify-center rounded-row text-text-secondary hover:text-text-primary hover:bg-surface-raised transition-colors cursor-pointer"
              aria-label="إغلاق تنبيه الأذان الدقيق"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}
    </>
  );
};
