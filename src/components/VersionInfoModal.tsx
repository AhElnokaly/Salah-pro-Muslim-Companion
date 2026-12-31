import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  X,
  Sparkles,
  RefreshCw,
  CheckCircle2,
  ShieldCheck,
  History,
  ArrowRight,
  Zap,
  Wrench,
  Palette,
  Download,
  ExternalLink,
  AlertCircle,
  Loader2,
} from 'lucide-react';
import {
  RELEASE_HISTORY,
  CURRENT_RELEASE,
  markCurrentVersionAsSeen,
  ChangelogCategory,
} from '../data/changelog';
import { checkForAppUpdates, UpdateCheckResult, compareSemver } from '../services/updateChecker';
import { downloadAndInstallAppUpdate } from '../services/athanAlarmPlugin';
import { toArabicNumbers } from '../utils/hijri';

interface VersionInfoModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function VersionInfoModal({ isOpen, onClose }: VersionInfoModalProps) {
  const [showHistory, setShowHistory] = useState(false);
  const [isCheckingUpdate, setIsCheckingUpdate] = useState(false);
  const [updateResult, setUpdateResult] = useState<UpdateCheckResult | null>(null);
  const [isInstalling, setIsInstalling] = useState(false);
  const [installProgress, setInstallProgress] = useState<number | null>(null);
  const [installStatus, setInstallStatus] = useState<string>('');
  const [installError, setInstallError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleClose = () => {
    markCurrentVersionAsSeen();
    onClose();
  };

  const handleCheckUpdates = async () => {
    setIsCheckingUpdate(true);
    setUpdateResult(null);
    try {
      const res = await checkForAppUpdates({ force: true });
      setUpdateResult(res);
    } catch {
      setUpdateResult({
        hasUpdate: false,
        currentVersion: CURRENT_RELEASE.version,
        error: 'تعذر الاتصال بـ GitHub للتحقق من التحديثات.',
        lastCheckedAt: Date.now(),
      });
    } finally {
      setIsCheckingUpdate(false);
    }
  };

  const handleForceUpdate = () => {
    markCurrentVersionAsSeen();
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.getRegistrations().then((registrations) => {
        for (const registration of registrations) {
          registration.unregister();
        }
      });
    }
    caches.keys().then((keys) => {
      keys.forEach((key) => caches.delete(key));
    });
    window.location.reload();
  };

  const getCategoryBadge = (category: ChangelogCategory) => {
    switch (category) {
      case 'feature':
        return (
          <span className="text-[11px] font-black bg-accent/10 text-accent-text border border-accent/25 px-2 py-0.5 rounded-md flex items-center gap-1 shrink-0">
            <Zap className="w-3 h-3" aria-hidden="true" />
            ميزة جديدة
          </span>
        );
      case 'improvement':
        return (
          <span className="text-[11px] font-black bg-info/10 text-info border border-info/25 px-2 py-0.5 rounded-md flex items-center gap-1 shrink-0">
            <Palette className="w-3 h-3" aria-hidden="true" />
            تحسين مظهر
          </span>
        );
      case 'fix':
        return (
          <span className="text-[11px] font-black bg-gold/10 text-gold-text border border-gold/25 px-2 py-0.5 rounded-md flex items-center gap-1 shrink-0">
            <Wrench className="w-3 h-3" aria-hidden="true" />
            إصلاح
          </span>
        );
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
          aria-label="نافذة ما الجديد وسجل التحديثات"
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
                <Sparkles className="w-5 h-5" aria-hidden="true" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-base font-black text-text-primary">ما الجديد في هِمَّتِي؟</h3>
                  <span className="text-[11px] bg-gold text-zinc-950 font-black px-2 py-0.5 rounded-md tabular-nums">
                    v{CURRENT_RELEASE.version}
                  </span>
                </div>
                <span className="text-[11px] text-text-muted font-semibold block mt-0.5">
                  أحدث المميزات والتحديثات المضافة لخدمتك
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleClose}
              aria-label="إغلاق نافذة ما الجديد والتحديثات"
              className="w-9 h-9 bg-surface-card border border-line text-text-secondary hover:text-text-primary rounded-[var(--radius-row)] flex items-center justify-center transition-colors cursor-pointer shrink-0"
              title="إغلاق"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          {/* Body */}
          <div className="p-4 sm:p-5 overflow-y-auto space-y-4 text-right flex-1">
            {!showHistory ? (
              <div className="space-y-3.5">
                <div className="bg-accent/5 border border-accent/25 p-3.5 rounded-[var(--radius-row)] flex items-center justify-between gap-2">
                  <div>
                    <span className="text-xs text-accent-text font-black block">
                      {CURRENT_RELEASE.title}
                    </span>
                    <span className="text-[11px] text-text-muted font-bold block mt-0.5 tabular-nums">
                      تاريخ الإصدار: {CURRENT_RELEASE.date} (بناء {toArabicNumbers(CURRENT_RELEASE.buildNumber)})
                    </span>
                  </div>
                  <span className="text-[11px] bg-accent text-white px-2.5 py-1 rounded-md font-black flex items-center gap-1 shrink-0 whitespace-nowrap">
                    <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                    محدث الآن
                  </span>
                </div>

                {/* GitHub Update Checker */}
                <div className="bg-surface-raised border border-line p-3.5 rounded-[var(--radius-row)] space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 bg-info/15 text-info rounded-lg flex items-center justify-center shrink-0">
                        <Download className="w-4 h-4" aria-hidden="true" />
                      </div>
                      <div>
                        <span className="text-xs font-black text-text-primary block">
                          تحديثات تطبيق هِمَّتِي (GitHub)
                        </span>
                        <span className="text-[11px] text-text-muted font-semibold block">
                          فحص توفر إصدارات APK جديدة من المستودع
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={handleCheckUpdates}
                      disabled={isCheckingUpdate}
                      className="min-h-10 px-3 bg-info hover:opacity-90 disabled:opacity-50 text-white text-[11px] font-black rounded-[var(--radius-row)] transition-opacity flex items-center gap-1.5 cursor-pointer shrink-0 whitespace-nowrap"
                    >
                      {isCheckingUpdate ? (
                        <>
                          <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                          <span>جارٍ الفحص...</span>
                        </>
                      ) : (
                        <>
                          <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>فحص التحديثات</span>
                        </>
                      )}
                    </button>
                  </div>

                  {updateResult && (
                    <div className="pt-2 border-t border-line">
                      {updateResult.hasUpdate &&
                      updateResult.latestRelease &&
                      compareSemver(updateResult.latestRelease.version, updateResult.currentVersion) > 0 ? (
                        <div className="bg-accent/10 border border-accent/30 p-3 rounded-[var(--radius-row)] space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-black text-accent-text flex items-center gap-1.5">
                              <Sparkles className="w-4 h-4" aria-hidden="true" />
                              يتوفر إصدار أحدث: v{updateResult.latestRelease.version}
                            </span>
                            {updateResult.latestRelease.apkSizeFormatted && (
                              <span className="text-[11px] font-mono text-accent-text bg-surface-card px-2 py-0.5 rounded-md border border-line tabular-nums">
                                {updateResult.latestRelease.apkSizeFormatted}
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-text-secondary font-medium whitespace-pre-line line-clamp-3">
                            {updateResult.latestRelease.body || updateResult.latestRelease.name}
                          </p>

                          {isInstalling && installProgress !== null && (
                            <div className="space-y-1.5 pt-1">
                              <div className="flex justify-between text-[11px] font-bold text-accent-text tabular-nums">
                                <span>{installStatus}</span>
                                <span>{toArabicNumbers(installProgress)}%</span>
                              </div>
                              <div className="w-full h-1.5 bg-surface-card rounded-full overflow-hidden">
                                <div
                                  className="h-full bg-accent transition-all duration-200 rounded-full"
                                  style={{ width: `${installProgress}%` }}
                                />
                              </div>
                            </div>
                          )}

                          {installError && (
                            <div className="flex items-center gap-1.5 text-[11px] font-bold text-danger">
                              <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                              <span>{installError}</span>
                            </div>
                          )}

                          <div className="flex items-center gap-2 pt-1">
                            {updateResult.latestRelease.apkDownloadUrl ? (
                              <button
                                type="button"
                                disabled={isInstalling}
                                onClick={async () => {
                                  try {
                                    setIsInstalling(true);
                                    setInstallError(null);
                                    setInstallStatus('جارٍ التنزيل...');
                                    setInstallProgress(0);
                                    const res = await downloadAndInstallAppUpdate(
                                      updateResult.latestRelease!.apkDownloadUrl!,
                                      (p) => {
                                        setInstallProgress(p);
                                        setInstallStatus(`جارٍ التنزيل (${toArabicNumbers(p)}%)...`);
                                      }
                                    );
                                    if (!res.success && res.message) {
                                      setInstallError(res.message);
                                    } else {
                                      setInstallStatus('تم التنزيل! جارٍ التثبيت...');
                                    }
                                  } catch {
                                    setInstallError('فشل التثبيت التلقائي');
                                  } finally {
                                    setIsInstalling(false);
                                  }
                                }}
                                className="flex-1 min-h-10 py-2 px-3 bg-accent hover:opacity-90 disabled:opacity-60 text-white font-black text-xs rounded-[var(--radius-row)] text-center flex items-center justify-center gap-1.5 transition-opacity cursor-pointer"
                              >
                                {isInstalling ? (
                                  <>
                                    <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                                    <span>{installStatus || 'جارٍ التحديث...'}</span>
                                  </>
                                ) : (
                                  <>
                                    <Download className="w-3.5 h-3.5" aria-hidden="true" />
                                    <span>تثبيت التحديث مباشرة من التطبيق</span>
                                  </>
                                )}
                              </button>
                            ) : null}
                            <a
                              href={updateResult.latestRelease.htmlUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="min-h-10 py-2 px-3 bg-surface-card border border-line hover:bg-surface-page text-text-primary font-bold text-xs rounded-[var(--radius-row)] text-center flex items-center gap-1 transition-colors"
                            >
                              <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>GitHub</span>
                            </a>
                          </div>
                        </div>
                      ) : updateResult.error ? (
                        <div className="flex items-center gap-2 text-[11px] text-gold-text bg-gold/10 p-2.5 rounded-[var(--radius-row)] border border-gold/25 font-bold">
                          <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                          <span>{updateResult.error}</span>
                        </div>
                      ) : (
                        <div className="flex items-center gap-2 text-[11px] text-accent-text bg-accent/10 p-2.5 rounded-[var(--radius-row)] border border-accent/25 font-bold">
                          <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                          <span>أنت تستخدم أحدث إصدار متوفر ({updateResult.currentVersion}) على المستودع.</span>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Highlights List */}
                <div className="space-y-2">
                  <span className="text-xs font-black text-text-primary block border-b border-line pb-1.5">
                    أبرز الإضافات والتحسينات
                  </span>
                  <div className="space-y-2 pt-1">
                    {CURRENT_RELEASE.highlights.map((item, idx) => (
                      <div
                        key={idx}
                        className="bg-surface-raised border border-line p-3 rounded-[var(--radius-row)] flex flex-col gap-1.5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          {getCategoryBadge(item.category)}
                          <CheckCircle2 className="w-4 h-4 text-accent-text shrink-0" aria-hidden="true" />
                        </div>
                        <p className="text-xs font-bold text-text-primary leading-relaxed text-right">
                          {item.text}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="flex items-center justify-between border-b border-line pb-2">
                  <span className="text-xs font-black text-text-primary">
                    سجل التحديثات والإصدارات السابقة
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowHistory(false)}
                    className="text-xs font-black text-accent-text hover:underline flex items-center gap-1 cursor-pointer"
                  >
                    <span>الرجوع للإصدار الحالي</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>

                <div className="space-y-3">
                  {RELEASE_HISTORY.map((rel) => (
                    <div
                      key={rel.version}
                      className="p-3 bg-surface-raised rounded-[var(--radius-row)] border border-line space-y-2 text-right"
                    >
                      <div className="flex items-center justify-between border-b border-line pb-1.5">
                        <span className="text-xs font-black text-text-primary tabular-nums">
                          v{rel.version} - {rel.title}
                        </span>
                        <span className="text-[11px] text-text-muted font-bold tabular-nums">
                          {rel.date}
                        </span>
                      </div>
                      <ul className="space-y-1">
                        {rel.highlights.map((h, i) => (
                          <li
                            key={i}
                            className="text-xs font-semibold text-text-secondary flex items-start gap-1.5 leading-snug"
                          >
                            <span className="text-accent-text mt-0.5">•</span>
                            <span>{h.text}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="p-4 bg-surface-raised border-t border-line space-y-2 shrink-0">
            <button
              type="button"
              onClick={handleClose}
              className="w-full min-h-11 py-2.5 px-4 bg-accent hover:opacity-90 text-white font-black text-xs sm:text-sm rounded-[var(--radius-row)] transition-opacity cursor-pointer text-center"
            >
              فهمت، ابدأ الاستخدام
            </button>

            <div className="flex items-center justify-between gap-2 pt-1">
              {!showHistory ? (
                <button
                  type="button"
                  onClick={() => setShowHistory(true)}
                  className="text-xs font-bold text-text-secondary hover:text-text-primary flex items-center gap-1.5 cursor-pointer transition-colors"
                >
                  <History className="w-3.5 h-3.5 text-info" aria-hidden="true" />
                  <span>عرض التحديثات السابقة</span>
                </button>
              ) : (
                <div />
              )}

              <button
                type="button"
                onClick={handleForceUpdate}
                className="text-xs font-bold text-text-muted hover:text-accent-text flex items-center gap-1 cursor-pointer transition-colors ms-auto"
                title="تحديث الذاكرة المؤقتة"
              >
                <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>إعادة التحميل</span>
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
