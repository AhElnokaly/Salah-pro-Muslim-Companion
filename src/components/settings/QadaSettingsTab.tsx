import React, { useEffect, useState } from 'react';
import { Clock, Moon, CheckCircle2, AlertCircle, ChevronLeft } from 'lucide-react';
import { RamadanQadaTracker, PendingQadaPrayer } from '../../types';
import { AppModalVariant } from '../shared/AppModal';
import { toArabicNumbers } from '../../utils/hijri';
import { scheduleSalahSubtabEvent } from '../weeklyProgressNavigation';
import { SettingExpandableCard, SettingGroupToolbar } from './ui/SettingExpandableCard';
import { useSettingsCardExtras } from './SettingsContext';
import {
  areAllCardsExpanded,
  createInitialExpandedState,
  setAllExpandedCards,
  toggleExpandedCard,
} from './settingsCardState';

interface QadaSettingsTabProps {
  ramadanQada: RamadanQadaTracker;
  setRamadanQada?: React.Dispatch<React.SetStateAction<RamadanQadaTracker>>;
  setFastingLogs?: React.Dispatch<React.SetStateAction<Record<string, { date: string; fasted: boolean; fastType: string }>>>;
  pendingQadaPrayers: PendingQadaPrayer[];
  setPendingQadaPrayers?: React.Dispatch<React.SetStateAction<PendingQadaPrayer[]>>;
  setAppModal?: (modal: { message: string; variant: AppModalVariant } | null) => void;
  embedded?: boolean;
}

const PRAYER_NAMES_AR: Record<string, string> = {
  Fajr: 'الفجر',
  Dhuhr: 'الظهر',
  Asr: 'العصر',
  Maghrib: 'المغرب',
  Isha: 'العشاء',
};

const QADA_KEYS = ['fastingQada', 'prayerQada'] as const;

export default function QadaSettingsTab({
  ramadanQada,
  pendingQadaPrayers,
  embedded = false,
}: QadaSettingsTabProps) {
  const [expanded, setExpanded] = useState(() => createInitialExpandedState(QADA_KEYS));
  const extras = useSettingsCardExtras();
  const allExpanded = areAllCardsExpanded(expanded, QADA_KEYS);

  useEffect(() => {
    if (!extras.focusTarget) return;
    if ((QADA_KEYS as readonly string[]).includes(extras.focusTarget.cardKey)) {
      setExpanded((prev) => ({ ...prev, [extras.focusTarget!.cardKey]: true }));
    }
  }, [extras.focusTarget?.nonce, extras.focusTarget?.cardKey]);

  const handleGoToFastingQada = () => {
    window.dispatchEvent(new CustomEvent('change-main-tab', { detail: { tab: 'fasting' } }));
  };

  const handleGoToSalahQada = () => {
    window.dispatchEvent(new CustomEvent('change-main-tab', { detail: { tab: 'salah' } }));
    scheduleSalahSubtabEvent('qada');
  };

  const fastingSummary =
    ramadanQada.trackMode === 'fasting'
      ? `وضع الصيام · ${toArabicNumbers(ramadanQada.daysOwed)} متبقية · ${toArabicNumbers(ramadanQada.daysCompleted)} مقضية`
      : `وضع الفدية · ${toArabicNumbers(ramadanQada.fidyaCompleted || 0)} مسكين`;

  const prayerSummary =
    pendingQadaPrayers.length === 0
      ? 'لا توجد صلوات فائتة'
      : `${toArabicNumbers(pendingQadaPrayers.length)} صلوات فائتة مسجلة`;

  return (
    <div className="space-y-3" dir="rtl">
      {!embedded && (
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-[var(--radius-row)] bg-accent/10 border border-accent/20 flex items-center justify-center shrink-0">
            <Clock className="w-4.5 h-4.5 text-accent-text" />
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-black text-text-primary">ملخص سجل القضاء والفوائت</h2>
            <p className="text-xs text-text-muted font-medium">نظرة موحّدة تُدار من صفحات الصيام والصلاة المعتمدة</p>
          </div>
        </div>
      )}

      <SettingGroupToolbar
        title="سجلات القضاء والفوائت"
        countLabel={`${toArabicNumbers(QADA_KEYS.length)} أقسام`}
        allExpanded={allExpanded}
        onToggleAll={() => setExpanded(setAllExpandedCards(QADA_KEYS, !allExpanded))}
      />

      <div className="space-y-2.5">
        {/* Section A: Ramadan Fasting Qada */}
        <SettingExpandableCard
          title="قضاء صيام رمضان"
          settingId="qada:fastingQada"
          valueLabel={fastingSummary}
          icon={Moon}
          iconClassName="bg-gold/10 text-gold-text border-gold/25"
          expanded={expanded.fastingQada}
          onExpandedChange={() => setExpanded((prev) => toggleExpandedCard(prev, 'fastingQada'))}
          description="ملخص الأيام المتبقية والمقضية من رمضان أو الفدية. التعديل والإضافة يتمان حصرياً من صفحة الصيام المعتمدة."
        >
          {ramadanQada.trackMode === 'fasting' ? (
            <div className="grid grid-cols-2 gap-2.5">
              <div className="p-3 bg-surface-raised rounded-[var(--radius-row)] border border-line text-right space-y-1">
                <span className="text-[11px] font-bold text-text-muted block">الأيام المتبقية في ذمتك</span>
                <span className="text-xl font-black text-gold-text tabular-nums">
                  {toArabicNumbers(ramadanQada.daysOwed)}{' '}
                  <span className="text-xs font-bold">أيام</span>
                </span>
              </div>
              <div className="p-3 bg-surface-raised rounded-[var(--radius-row)] border border-line text-right space-y-1">
                <span className="text-[11px] font-bold text-text-muted block">عدد الأيام المقضية</span>
                <span className="text-xl font-black text-accent-text tabular-nums">
                  {toArabicNumbers(ramadanQada.daysCompleted)}{' '}
                  <span className="text-xs font-bold">أيام</span>
                </span>
              </div>
            </div>
          ) : (
            <div className="p-3 bg-surface-raised rounded-[var(--radius-row)] border border-line flex items-center justify-between">
              <div className="space-y-0.5">
                <span className="text-xs font-black text-text-primary block">فدية إطعام مسكين</span>
                <span className="text-[11px] text-text-muted font-medium block">للعاجز عن الصوم بعذر دائم</span>
              </div>
              <span className="text-xl font-black text-accent-text tabular-nums">
                {toArabicNumbers(ramadanQada.fidyaCompleted || 0)}{' '}
                <span className="text-xs font-bold">مسكين</span>
              </span>
            </div>
          )}

          <button
            type="button"
            onClick={handleGoToFastingQada}
            className="w-full min-h-11 py-2.5 px-4 bg-accent hover:bg-accent/90 text-white font-black text-xs rounded-[var(--radius-row)] transition-colors cursor-pointer flex items-center justify-center gap-2"
          >
            <span>إدارة قضاء الصيام في صفحة الصيام</span>
            <ChevronLeft className="w-4 h-4 shrink-0" />
          </button>
        </SettingExpandableCard>

        {/* Section B: Missed Prayers Qada */}
        <SettingExpandableCard
          title="قضاء الصلوات والفرائض الفائتة"
          settingId="qada:prayerQada"
          valueLabel={prayerSummary}
          icon={Clock}
          iconClassName={
            pendingQadaPrayers.length > 0
              ? 'bg-danger/10 text-danger border-danger/25'
              : 'bg-accent/10 text-accent-text border-accent/25'
          }
          expanded={expanded.prayerQada}
          onExpandedChange={() => setExpanded((prev) => toggleExpandedCard(prev, 'prayerQada'))}
          description="عرض سريع لآخر الصلوات الفائتة المسجلة في ذمتك، ويمكنك إتمامها أو تعديلها من قسم القضاء داخل صفحة الصلاة."
        >
          {pendingQadaPrayers.length === 0 ? (
            <div className="p-4 bg-surface-raised rounded-[var(--radius-row)] text-center space-y-1.5 border border-dashed border-line">
              <CheckCircle2 className="w-6 h-6 text-accent-text mx-auto" />
              <span className="text-xs font-black text-text-primary block">
                الحمد لله، لا توجد عليك أي صلاة فائتة في السجل
              </span>
            </div>
          ) : (
            <div className="space-y-2">
              {pendingQadaPrayers.slice(0, 5).map((qada) => (
                <div
                  key={qada.id}
                  className="p-3 bg-danger/10 border border-danger/25 rounded-[var(--radius-row)] flex items-center justify-between gap-2"
                >
                  <div className="flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 text-danger shrink-0" />
                    <span className="text-xs font-extrabold text-text-primary">
                      قضاء صلاة {PRAYER_NAMES_AR[qada.prayerName] || qada.prayerName}
                    </span>
                  </div>
                  <span className="text-[11px] text-text-muted font-bold tabular-nums">
                    {toArabicNumbers(qada.date)}
                  </span>
                </div>
              ))}
              {pendingQadaPrayers.length > 5 && (
                <p className="text-[11px] text-text-muted font-bold text-center">
                  وعدد {toArabicNumbers(pendingQadaPrayers.length - 5)} صلوات أخرى في السجل الكامل
                </p>
              )}
            </div>
          )}

          <button
            type="button"
            onClick={handleGoToSalahQada}
            className="w-full min-h-11 py-2.5 px-4 bg-surface-raised hover:border-accent/40 text-accent-text border border-line font-black text-xs rounded-[var(--radius-row)] transition-colors cursor-pointer flex items-center justify-center gap-2"
          >
            <span>فتح سجل الفوائت والقضاء في صفحة الصلاة</span>
            <ChevronLeft className="w-4 h-4 shrink-0" />
          </button>
        </SettingExpandableCard>
      </div>
    </div>
  );
}
