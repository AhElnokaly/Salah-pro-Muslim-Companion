import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  X,
  Download,
  ExternalLink,
  Sparkles,
  AlertCircle,
  FileDown,
  Loader2,
} from 'lucide-react';
import { AppReleaseInfo, compareSemver } from '../../services/updateChecker';
import { CURRENT_RELEASE } from '../../data/changelog';
import { downloadAndInstallAppUpdate } from '../../services/athanAlarmPlugin';
import { toArabicNumbers } from '../../utils/hijri';

interface UpdateNotificationModalProps {
  isOpen: boolean;
  onClose: () => void;
  releaseInfo: AppReleaseInfo | null;
}

export default function UpdateNotificationModal({
  isOpen,
  onClose,
  releaseInfo,
}: UpdateNotificationModalProps) {
  const [isUpdating, setIsUpdating] = useState(false);
  const [downloadProgress, setDownloadProgress] = useState<number | null>(null);
  const [statusMessage, setStatusMessage] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!isOpen || !releaseInfo || compareSemver(releaseInfo.version, CURRENT_RELEASE.version) <= 0) {
    return null;
  }

  const handleDownload = async () => {
    if (!releaseInfo.apkDownloadUrl) return;

    try {
      setIsUpdating(true);
      setErrorMsg(null);
      setStatusMessage('جارٍ تنزيل ملف التحديث...');
      setDownloadProgress(0);

      const result = await downloadAndInstallAppUpdate(releaseInfo.apkDownloadUrl, (progress) => {
        setDownloadProgress(progress);
        setStatusMessage(`جارٍ تنزيل التحديث (${toArabicNumbers(progress)}%)...`);
      });

      if (!result.success && result.message) {
        setErrorMsg(result.message);
      } else {
        setStatusMessage('تم التنزيل بنجاح! جارٍ فتح مثبت الحزم...');
      }
    } catch (err) {
      console.error('Update install error:', err);
      setErrorMsg('حدث خطأ أثناء التنزيل التلقائي. يمكنك التنزيل عبر المتصفح.');
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <AnimatePresence>
      <div
        className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/75 backdrop-blur-sm"
        dir="rtl"
      >
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="إشعار توفر تحديث جديد"
          initial={{ opacity: 0, scale: 0.94, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.94, y: 12 }}
          transition={{ duration: 0.22, ease: 'easeOut' }}
          className="bg-surface-card w-full max-w-md rounded-[var(--radius-card)] border border-line shadow-2xl overflow-hidden flex flex-col text-right max-h-[90vh]"
        >
          {/* Header */}
          <div className="p-4 sm:p-5 bg-surface-raised border-b border-line flex items-center justify-between gap-2 shrink-0">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-accent/15 text-accent-text rounded-[var(--radius-row)] flex items-center justify-center shrink-0">
                <Download className="w-5 h-5" aria-hidden="true" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-base font-black text-text-primary">يتوفر تحديث جديد!</h3>
                  <span className="text-[11px] bg-gold text-zinc-950 font-black px-2 py-0.5 rounded-md tabular-nums">
                    v{releaseInfo.version}
                  </span>
                </div>
                <span className="text-[11px] text-text-muted font-semibold block mt-0.5 tabular-nums">
                  نسختك الحالية: v{CURRENT_RELEASE.version}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="w-9 h-9 bg-surface-card border border-line rounded-[var(--radius-row)] text-text-secondary hover:text-text-primary flex items-center justify-center transition-colors cursor-pointer shrink-0"
              aria-label="إغلاق"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          {/* Body Content */}
          <div className="p-4 sm:p-5 overflow-y-auto space-y-4 flex-1">
            <div className="bg-accent/5 border border-accent/25 rounded-[var(--radius-row)] p-4">
              <div className="flex items-center gap-2 mb-2 text-accent-text font-black text-xs sm:text-sm">
                <Sparkles className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{releaseInfo.name || `إصدار جديد متوفر: v${releaseInfo.version}`}</span>
              </div>

              {releaseInfo.body ? (
                <div className="text-xs text-text-secondary font-medium whitespace-pre-line leading-relaxed max-h-48 overflow-y-auto">
                  {releaseInfo.body}
                </div>
              ) : (
                <p className="text-xs text-text-muted">
                  يتضمن هذا الإصدار تحسينات جديدة وإصلاحات مهمة لضمان استقرار التطبيق والأذان.
                </p>
              )}
            </div>

            {releaseInfo.apkDownloadUrl && (
              <div className="p-3 bg-surface-raised border border-line rounded-[var(--radius-row)] space-y-2">
                <div className="flex items-center justify-between text-xs font-bold text-text-primary">
                  <div className="flex items-center gap-2">
                    <FileDown className="w-4 h-4 text-info shrink-0" aria-hidden="true" />
                    <span className="truncate max-w-[200px]">{releaseInfo.apkFileName || 'ملف التثبيت (APK)'}</span>
                  </div>
                  {releaseInfo.apkSizeFormatted && (
                    <span className="text-[11px] bg-surface-card border border-line px-2 py-0.5 rounded-md font-mono tabular-nums">
                      {releaseInfo.apkSizeFormatted}
                    </span>
                  )}
                </div>

                {isUpdating && downloadProgress !== null && (
                  <div className="space-y-1.5 pt-1">
                    <div className="flex justify-between text-[11px] font-bold text-accent-text tabular-nums">
                      <span>{statusMessage}</span>
                      <span>{toArabicNumbers(downloadProgress)}%</span>
                    </div>
                    <div className="w-full h-2 bg-surface-card rounded-full overflow-hidden">
                      <div
                        className="h-full bg-accent transition-all duration-200 rounded-full"
                        style={{ width: `${downloadProgress}%` }}
                      />
                    </div>
                  </div>
                )}
              </div>
            )}

            {errorMsg && (
              <div className="flex items-center gap-2 p-2.5 bg-danger/10 border border-danger/25 rounded-[var(--radius-row)] text-xs font-bold text-danger">
                <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{errorMsg}</span>
              </div>
            )}

            <div className="flex items-start gap-2 p-3 bg-gold/10 border border-gold/25 rounded-[var(--radius-row)] text-[11px] font-bold text-gold-text">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>
                يتم التنزيل والتثبيت مباشرة من داخل التطبيق فوق نسختك الحالية دون أي مساس بصلواتك الفائتة أو إعداداتك.
              </span>
            </div>
          </div>

          {/* Footer Actions */}
          <div className="p-4 bg-surface-raised border-t border-line flex flex-col gap-2 shrink-0">
            {releaseInfo.apkDownloadUrl ? (
              <button
                type="button"
                disabled={isUpdating}
                onClick={handleDownload}
                className="w-full min-h-11 py-2.5 px-4 bg-accent hover:opacity-90 disabled:opacity-60 text-white font-black text-xs sm:text-sm rounded-[var(--radius-row)] transition-opacity cursor-pointer flex items-center justify-center gap-2"
              >
                {isUpdating ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                    <span>{statusMessage || 'جارٍ التنزيل والتثبيت...'}</span>
                  </>
                ) : (
                  <>
                    <Download className="w-4 h-4" aria-hidden="true" />
                    <span>تحديث وتثبيت الآن من داخل التطبيق</span>
                  </>
                )}
              </button>
            ) : (
              <a
                href={releaseInfo.htmlUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full min-h-11 py-2.5 px-4 bg-accent hover:opacity-90 text-white font-black text-xs sm:text-sm rounded-[var(--radius-row)] transition-opacity flex items-center justify-center gap-2"
              >
                <ExternalLink className="w-4 h-4" aria-hidden="true" />
                <span>فتح صفحة التحديث للتنزيل</span>
              </a>
            )}

            <div className="flex items-center justify-between gap-2 pt-1">
              <a
                href={releaseInfo.htmlUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-bold text-text-secondary hover:text-text-primary flex items-center gap-1.5 transition-colors"
              >
                <ExternalLink className="w-3.5 h-3.5 text-info" aria-hidden="true" />
                <span>صفحة الإصدار على GitHub</span>
              </a>

              <button
                type="button"
                onClick={onClose}
                disabled={isUpdating}
                className="text-xs font-bold text-text-muted hover:text-text-primary cursor-pointer"
              >
                تحديث لاحقاً
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
