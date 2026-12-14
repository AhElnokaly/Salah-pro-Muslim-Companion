/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Sliders, ChevronLeft } from 'lucide-react';
import { AppSettings } from '../../types';
import { toArabicNumbers } from '../../utils/hijri';

export interface PrayerCalcMethodCardProps {
  settings: AppSettings;
  setSettings?: React.Dispatch<React.SetStateAction<AppSettings>>;
  setLogSuccessMessage?: (msg: string) => void;
  onNavigateTab?: (tab: string, subTab?: string) => void;
}

const CALC_METHOD_LABELS: Record<string, string> = {
  Egypt: 'الهيئة المصرية العامة للمساحة',
  UmmAlQura: 'جامعة أم القرى - مكة المكرمة',
  MWL: 'رابطة العالم الإسلامي',
  ISNA: 'الجمعية الإسلامية لأمريكا الشمالية (ISNA)',
  Karachi: 'جامعة العلوم الإسلامية بكراتشي',
  Tehran: 'معهد الجيوفيزياء بجامعة طهران',
  Gulf: 'منطقة الخليج العربي',
};

export const PrayerCalcMethodCard: React.FC<PrayerCalcMethodCardProps> = ({
  settings,
  onNavigateTab,
}) => {
  const methodLabel = CALC_METHOD_LABELS[settings.calcMethod] || settings.calcMethod;
  const madhabLabel =
    settings.madhab === 'hanafi'
      ? 'المذهب الحنفي (ظل مثلين)'
      : 'جمهور الفقهاء (الشافعي والمالكي والحنبلي)';

  const activeOffsetsCount = Object.values(settings.prayerOffsets || {}).filter(
    (v) => typeof v === 'number' && v !== 0
  ).length;

  const handleOpenCanonicalSettings = () => {
    if (onNavigateTab) {
      onNavigateTab('settings', 'prayer');
    } else {
      window.dispatchEvent(new CustomEvent('open-prayer-settings'));
    }
  };

  return (
    <div className="bg-surface-card rounded-[var(--radius-card)] p-4 sm:p-5 border border-line transition-colors duration-300 shadow-xs space-y-3.5 text-right">
      <div className="flex items-center justify-between gap-3 border-b border-line pb-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-9 h-9 rounded-[var(--radius-row)] bg-accent/15 text-accent-text flex items-center justify-center shrink-0">
            <Sliders className="w-4.5 h-4.5" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <h4 className="text-sm font-black text-text-primary truncate">
              طريقة حساب المواقيت والمذهب
            </h4>
            <p className="text-[11px] text-text-muted font-bold truncate">
              المرجع الموحد لإعدادات الصلاة وتعديل الدقائق
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <div className="bg-surface-raised border border-line rounded-[var(--radius-row)] p-3 space-y-1">
          <span className="text-[11px] font-bold text-text-muted block">طريقة الحساب النشطة</span>
          <span className="text-xs font-black text-text-primary block leading-snug">{methodLabel}</span>
        </div>

        <div className="bg-surface-raised border border-line rounded-[var(--radius-row)] p-3 space-y-1">
          <span className="text-[11px] font-bold text-text-muted block">مذهب صلاة العصر</span>
          <span className="text-xs font-black text-text-primary block leading-snug">{madhabLabel}</span>
        </div>
      </div>

      <div className="flex items-center justify-between gap-3 pt-0.5 flex-wrap">
        <span className="text-[11px] font-bold text-text-muted tabular-nums">
          {activeOffsetsCount > 0
            ? `يوجد تعديل يدوي مفعل لـ ${toArabicNumbers(activeOffsetsCount)} صلوات`
            : 'التوقيت القياسي مفعل بدون تقديم أو تأخير'}
        </span>

        <button
          type="button"
          onClick={handleOpenCanonicalSettings}
          className="min-h-11 px-4 py-2 bg-accent/15 hover:bg-accent/25 text-accent-text border border-accent/30 rounded-[var(--radius-row)] text-xs font-black transition-all cursor-pointer flex items-center gap-1.5 whitespace-nowrap shrink-0 active:scale-95 ms-auto"
        >
          <span>تعديل إعدادات الصلاة والمذهب</span>
          <ChevronLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
};

export default PrayerCalcMethodCard;
