import React from 'react';
import { Clock, RotateCcw, Check, Plus, BarChart3, Sparkles, BookOpen, AlertTriangle } from 'lucide-react';
import { PrayerName } from '../../types';
import { getArabicPrayerName } from '../../utils/prayerCalc';
import { toArabicNumbers, formatGregorianFullDateArabic } from '../../utils/hijri';
import { FIVE_DAILY_PRAYERS } from './prayerUtils';

interface PrayerQadaViewProps {
  totalQadaCount: number;
  handleAddFullDayQada: () => void;
  handleResetAllQada: () => void;
  showResetQadaConfirm?: boolean;
  onCancelResetQada?: () => void;
  onConfirmResetQada?: () => void;
  qadaPace: number;
  setQadaPace: (pace: number) => void;
  qadaCounts: Record<PrayerName, number>;
  handlePerformQada: (prayer: PrayerName) => void;
  handleAddManualQada: (prayer: PrayerName) => void;
}

export const PrayerQadaView: React.FC<PrayerQadaViewProps> = ({
  totalQadaCount,
  handleAddFullDayQada,
  handleResetAllQada,
  showResetQadaConfirm = false,
  onCancelResetQada,
  onConfirmResetQada,
  qadaPace,
  setQadaPace,
  qadaCounts,
  handlePerformQada,
  handleAddManualQada,
}) => {
  return (
    <div className="space-y-5">
      {/* Header Card */}
      <div className="bg-surface-card p-5 rounded-[var(--radius-card)] border border-line transition-colors duration-300 space-y-4 shadow-xs">
        <div className="flex items-start gap-3">
          <div className="w-11 h-11 bg-gold/15 text-gold-text border border-gold/25 rounded-[var(--radius-row)] flex items-center justify-center shrink-0">
            <Clock className="w-5 h-5" />
          </div>
          <div className="space-y-1">
            <h3 className="text-base font-black text-text-primary">جدول قضاء الصلوات الفائتة</h3>
            <p className="text-xs text-text-secondary leading-relaxed font-semibold">
              قال النبي ﷺ: «مَنْ نَسِيَ صَلَاةً أَوْ نَامَ عَنْهَا فَكَفَّارَتُهَا أَنْ يُصَلِّيَهَا إِذَا ذَكَرَهَا» [متفق عليه].
            </p>
          </div>
        </div>

        <div className="pt-3 border-t border-line flex justify-between items-center gap-3 flex-wrap">
          <div>
            <span className="text-[11px] text-text-muted font-extrabold block">مجموع الصلوات الفائتة:</span>
            <span className={`text-xl font-black ${totalQadaCount > 0 ? 'text-danger' : 'text-accent-text'}`}>
              {toArabicNumbers(totalQadaCount)} صلاة
            </span>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={handleAddFullDayQada}
              className="py-2 px-3 min-h-[38px] bg-surface-raised hover:bg-surface-page border border-line text-text-primary font-bold text-xs rounded-[var(--radius-row)] cursor-pointer transition-colors whitespace-nowrap"
            >
              + إضافة يوم كامل
            </button>
            {totalQadaCount > 0 && (
              <button
                type="button"
                onClick={handleResetAllQada}
                aria-label="تصفير وإعادة تعيين جميع الصلوات الفائتة"
                className="min-w-[38px] min-h-[38px] p-2 bg-danger/10 hover:bg-danger/20 text-danger border border-danger/25 rounded-[var(--radius-row)] cursor-pointer transition-colors flex items-center justify-center"
                title="تصفير الصلوات"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* In-App Confirmation Flow for Resetting Qada */}
        {showResetQadaConfirm && (
          <div
            role="alertdialog"
            aria-label="تأكيد تصفير سجل الفوائت"
            className="p-3.5 bg-danger/10 border border-danger/35 rounded-[var(--radius-row)] space-y-3"
          >
            <div className="flex items-start gap-2 text-danger">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <p className="text-xs font-black leading-relaxed">
                هل أنت متأكد من تصفير جميع الصلوات الفائتة المسجلة؟ لا يمكن التراجع عن هذا الإجراء.
              </p>
            </div>
            <div className="flex items-center gap-2 justify-end">
              <button
                type="button"
                onClick={onCancelResetQada}
                className="py-1.5 px-3 min-h-[36px] bg-surface-card hover:bg-surface-raised text-text-primary border border-line rounded-lg text-xs font-bold cursor-pointer transition-colors whitespace-nowrap"
              >
                إلغاء
              </button>
              <button
                type="button"
                onClick={onConfirmResetQada}
                className="py-1.5 px-3 min-h-[36px] bg-danger hover:opacity-90 text-white rounded-lg text-xs font-black cursor-pointer transition-opacity whitespace-nowrap"
              >
                تأكيد التصفير
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Interactive Qada Projection Card */}
      {totalQadaCount > 0 && (() => {
        const daysNeeded = Math.ceil(totalQadaCount / qadaPace);
        const targetDate = new Date();
        targetDate.setDate(targetDate.getDate() + daysNeeded);
        const formattedTargetDate = formatGregorianFullDateArabic(targetDate);

        return (
          <div className="p-4 sm:p-5 bg-surface-card border border-line rounded-[var(--radius-card)] space-y-3.5 shadow-xs">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-[var(--radius-row)] bg-accent/15 text-accent-text flex items-center justify-center shrink-0">
                  <BarChart3 className="w-4.5 h-4.5" />
                </div>
                <div className="text-right">
                  <h4 className="text-xs font-black text-text-primary">خطة قضاء الفوائت الحية</h4>
                  <p className="text-[10px] text-text-muted font-bold">توقع موعد إتمام كافة الفوائت حسب معدل إنجازك اليومي</p>
                </div>
              </div>
              <span className="text-[11px] font-black text-accent-text bg-accent/15 px-3 py-1 rounded-[var(--radius-row)] border border-accent/25 whitespace-nowrap">
                إتمام متوقع: {formattedTargetDate}
              </span>
            </div>

            <div className="space-y-2 pt-1">
              <span className="text-[11px] text-text-muted font-extrabold block text-right">اختر معدل القضاء اليومي:</span>
              <div className="grid grid-cols-3 gap-2 text-[11px] font-extrabold">
                <button
                  type="button"
                  onClick={() => setQadaPace(1)}
                  className={`py-2.5 px-2 min-h-[40px] rounded-[var(--radius-row)] border transition-all cursor-pointer whitespace-nowrap ${
                    qadaPace === 1
                      ? 'bg-gold text-surface-page border-gold font-black shadow-xs'
                      : 'bg-surface-raised border-line text-text-secondary hover:text-text-primary'
                  }`}
                >
                  صلاة يومياً (١)
                </button>
                <button
                  type="button"
                  onClick={() => setQadaPace(5)}
                  className={`py-2.5 px-2 min-h-[40px] rounded-[var(--radius-row)] border transition-all cursor-pointer whitespace-nowrap ${
                    qadaPace === 5
                      ? 'bg-accent text-white border-accent font-black shadow-xs'
                      : 'bg-surface-raised border-line text-text-secondary hover:text-text-primary'
                  }`}
                >
                  مع كل فريضة (٥)
                </button>
                <button
                  type="button"
                  onClick={() => setQadaPace(10)}
                  className={`py-2.5 px-2 min-h-[40px] rounded-[var(--radius-row)] border transition-all cursor-pointer whitespace-nowrap ${
                    qadaPace === 10
                      ? 'bg-info text-surface-page border-info font-black shadow-xs'
                      : 'bg-surface-raised border-line text-text-secondary hover:text-text-primary'
                  }`}
                >
                  صلاتان مع الفريضة (١٠)
                </button>
              </div>
            </div>

            <div className="text-[11px] font-extrabold text-gold-text bg-gold/10 p-3 rounded-[var(--radius-row)] border border-gold/25 flex items-center justify-center gap-2 text-center">
              <Sparkles className="w-4 h-4 shrink-0" />
              <span>
                بمعدل {toArabicNumbers(qadaPace)} صلاة يومياً، ستنهي قضاء جميع الفوائت ({toArabicNumbers(totalQadaCount)} صلاة) خلال {toArabicNumbers(daysNeeded)} يوماً بإذن الله تعالى.
              </span>
            </div>
          </div>
        );
      })()}

      {/* Missed Counter Cards */}
      <div className="space-y-3">
        {FIVE_DAILY_PRAYERS.map((prayer) => {
          const count = qadaCounts[prayer];

          return (
            <div 
              key={prayer}
              className="bg-surface-card rounded-[var(--radius-card)] p-4 sm:p-5 border border-line transition-colors duration-300 shadow-xs flex justify-between items-center gap-3"
            >
              <div className="space-y-0.5 min-w-0">
                <h4 className="text-sm font-black text-text-primary">
                  صلاة {getArabicPrayerName(prayer)} الفائتة
                </h4>
                <span className="text-xs text-text-muted font-medium block">العدد المتبقي في ذمتك</span>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                {/* Count display */}
                <div className="w-11 h-11 rounded-[var(--radius-row)] bg-surface-raised border border-line flex items-center justify-center font-black text-base text-text-primary font-mono">
                  {toArabicNumbers(count)}
                </div>

                {/* Perform / Add buttons */}
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => handlePerformQada(prayer)}
                    disabled={count <= 0}
                    className="py-2 px-3 min-h-[40px] bg-accent hover:opacity-90 text-white font-extrabold text-xs rounded-[var(--radius-row)] flex items-center gap-1 cursor-pointer disabled:opacity-40 transition-all whitespace-nowrap"
                  >
                    <Check className="w-3.5 h-3.5 shrink-0" />
                    <span>تم القضاء</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleAddManualQada(prayer)}
                    aria-label={`إضافة صلاة ${getArabicPrayerName(prayer)} فائتة إلى السجل`}
                    className="min-w-[40px] min-h-[40px] p-2 bg-surface-raised hover:bg-surface-page border border-line text-text-secondary hover:text-text-primary rounded-[var(--radius-row)] cursor-pointer transition-colors flex items-center justify-center"
                    title="أضف صلاة فائتة"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Spiritual Encouragement */}
      <div className="p-4 bg-accent/10 rounded-[var(--radius-card)] border border-accent/25 text-center text-xs font-semibold text-accent-text leading-relaxed flex items-center justify-center gap-2">
        <BookOpen className="w-4 h-4 shrink-0" />
        <span>
          «أحب الأعمال إلى الله أدومها وإن قل»، واصل قضاء صلواتك الفائتة بانتظام صلاةً بصلاة مع كل فريضة يومية، وبإذن الله تبرأ ذمتك وتطمئن روحك.
        </span>
      </div>
    </div>
  );
};
