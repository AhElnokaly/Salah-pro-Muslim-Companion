import React from 'react';
import { AppSettings, PrayerName } from '../../../types';
import ToggleSwitch from '../../ui/ToggleSwitch';

interface IndividualPrayerTogglesProps {
  settings: AppSettings;
  onToggleAdhan: (prayer: PrayerName) => void;
  embedded?: boolean;
}

const PRAYERS_LIST: { id: PrayerName; label: string }[] = [
  { id: 'Fajr', label: 'صلاة الفجر والصبح' },
  { id: 'Sunrise', label: 'تنبيه شروق الشمس' },
  { id: 'Dhuhr', label: 'صلاة الظهر وعصر الجمعة' },
  { id: 'Asr', label: 'صلاة العصر والوسطى' },
  { id: 'Maghrib', label: 'صلاة المغرب والغروب' },
  { id: 'Isha', label: 'صلاة العشاء والقيام' },
];

export const IndividualPrayerToggles: React.FC<IndividualPrayerTogglesProps> = ({
  settings,
  onToggleAdhan,
  embedded = false,
}) => {
  const rows = (
    <div className={embedded ? 'space-y-2' : 'space-y-2.5 pt-1'}>
      {PRAYERS_LIST.map(({ id, label }) => {
        const isEnabled = settings.adhanEnabled[id];
        return (
          <div
            key={id}
            className="flex items-center justify-between p-3 bg-surface-raised rounded-[var(--radius-row)] border border-line gap-3"
          >
            <span className="text-xs font-black text-text-primary">{label}</span>
            <ToggleSwitch
              checked={isEnabled}
              onChange={() => onToggleAdhan(id)}
              size="sm"
              ariaLabel={label}
            />
          </div>
        );
      })}
    </div>
  );

  if (embedded) return rows;

  return (
    <div className="bg-surface-card rounded-[var(--radius-card)] p-4 sm:p-5 border border-line space-y-4">
      <div className="space-y-1">
        <h3 className="text-sm font-black text-text-primary">تفعيل صوت التنبيه للصلوات الفردية</h3>
        <p className="text-xs text-text-muted leading-relaxed font-medium">
          يمكنك كتم الأذان لبعض الفرائض وتشغيلها لفرائض أخرى (مثال: تشغيله للفجر والمغرب فقط).
        </p>
      </div>
      {rows}
    </div>
  );
};
