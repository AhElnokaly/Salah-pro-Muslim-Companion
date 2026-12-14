import React from 'react';
import { Download, Loader2, CheckCircle2, Zap, Lightbulb } from 'lucide-react';
import { toArabicNumbers } from '../../../utils/hijri';

interface OfflineStorageCardProps {
  storageStats: { count: number; totalMB: string };
  isBulkDownloading: boolean;
  bulkProgress: { current: number; total: number } | null;
  onBatchDownloadDefaults: () => void;
}

export const OfflineStorageCard: React.FC<OfflineStorageCardProps> = ({
  storageStats,
  isBulkDownloading,
  bulkProgress,
  onBatchDownloadDefaults,
}) => {
  return (
    <div className="p-4 bg-surface-raised rounded-[var(--radius-row)] border border-line space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="space-y-0.5 min-w-0">
          <div className="flex items-center gap-1.5 text-xs font-black text-accent-text">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>إدارة التخزين المحلي (أوفلاين)</span>
          </div>
          <span className="text-xs text-text-secondary block font-medium tabular-nums">
            تم حفظ <strong className="text-accent-text">{toArabicNumbers(storageStats.count)}</strong> أصوات محلياً ({toArabicNumbers(storageStats.totalMB)} ميجابايت). تعمل بدون إنترنت.
          </span>
        </div>

        <button
          type="button"
          onClick={onBatchDownloadDefaults}
          disabled={isBulkDownloading}
          className="min-h-10 px-3.5 py-2 bg-accent hover:bg-accent/90 text-white rounded-[var(--radius-row)] text-xs font-black transition-colors flex items-center gap-1.5 cursor-pointer disabled:opacity-50 shrink-0 whitespace-nowrap"
          title="تحميل جميع الأصوات الافتراضية دفعة واحدة للعمل بدون اتصال"
        >
          {isBulkDownloading ? (
            <>
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              <span className="tabular-nums">
                جارٍ التحميل ({toArabicNumbers(bulkProgress?.current || 0)}/{toArabicNumbers(bulkProgress?.total || 0)})...
              </span>
            </>
          ) : (
            <>
              <Zap className="w-3.5 h-3.5" />
              <span>تحميل كافة الأساسية أوفلاين</span>
            </>
          )}
        </button>
      </div>

      <div className="text-[11px] text-text-muted bg-surface-card p-2.5 rounded-[var(--radius-row)] border border-line flex items-start gap-2">
        <Lightbulb className="w-3.5 h-3.5 text-gold-text shrink-0 mt-0.5" />
        <span>
          <strong className="text-text-secondary">ملاحظة ذكية:</strong> عند تشغيل أي أذان وأنت أونلاين، يتم حفظه تلقائياً أوفلاين بالخلفية ليكون جاهزاً دائماً بدون إنترنت.
        </span>
      </div>
    </div>
  );
};
