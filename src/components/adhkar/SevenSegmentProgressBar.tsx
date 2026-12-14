/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import {
  Award,
  Check,
  Sunrise,
  Sun,
  CloudSun,
  Sunset,
  Moon,
  Landmark,
  CircleDot,
  ChevronDown,
} from 'lucide-react';
import { getSevenStationsProgress, PrayerKey, AdhkarStation } from '../../utils/adhkarCalc';
import { toArabicNumbers } from '../../utils/hijri';
import { safeGetItem, safeSetItem } from '../../utils/storage';

export interface SevenSegmentProgressBarProps {
  dayLogs: Record<string, number>;
  activePrayerKey: PrayerKey;
  onStationSelect: (station: AdhkarStation) => void;
}

const renderStationIcon = (id: AdhkarStation['id'], isFilled: boolean) => {
  const cls = `w-3.5 h-3.5 shrink-0 ${isFilled ? 'text-white' : 'text-text-secondary'}`;
  switch (id) {
    case 'morning':
    case 'maghrib':
      return <Sunrise className={cls} />;
    case 'dhuhr':
      return <Sun className={cls} />;
    case 'asr':
      return <CloudSun className={cls} />;
    case 'evening':
      return <Sunset className={cls} />;
    case 'isha':
      return <Moon className={cls} />;
    case 'fajr':
    default:
      return <Landmark className={cls} />;
  }
};

export const SevenSegmentProgressBar: React.FC<SevenSegmentProgressBarProps> = ({
  dayLogs,
  activePrayerKey,
  onStationSelect,
}) => {
  const [isCollapsed, setIsCollapsed] = useState<boolean>(
    () => safeGetItem('hemmaty_stations_collapsed') === 'true'
  );

  const toggleCollapse = () => {
    setIsCollapsed((prev) => {
      const next = !prev;
      safeSetItem('hemmaty_stations_collapsed', next ? 'true' : 'false');
      return next;
    });
  };

  const { stations: stationsData, completedStationsCount, overallPercentage } = useMemo(() => {
    return getSevenStationsProgress(dayLogs, activePrayerKey);
  }, [dayLogs, activePrayerKey]);

  return (
    <div className="bg-surface-card rounded-[var(--radius-card)] p-3.5 sm:p-4 border border-line shadow-xs space-y-2.5 text-right">
      {/* Slim Header + Collapse Toggle */}
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={toggleCollapse}
          aria-expanded={!isCollapsed}
          className="flex items-center gap-2.5 min-w-0 flex-1 text-right cursor-pointer"
        >
          <div className="w-8 h-8 rounded-[var(--radius-row)] bg-emerald-500 text-white shadow-xs flex items-center justify-center shrink-0">
            <CircleDot className="w-4 h-4" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-xs sm:text-sm font-black text-text-primary">
                محطات الأذكار السبع
              </h3>
              <span className="text-[11px] font-black text-emerald-700 dark:text-emerald-300 bg-emerald-500/12 border border-emerald-500/25 px-2 py-0.5 rounded-md tabular-nums">
                {toArabicNumbers(completedStationsCount)} / ٧ ({toArabicNumbers(overallPercentage)}%)
              </span>
              {completedStationsCount === 7 && (
                <span className="text-[11px] font-black text-amber-700 dark:text-amber-300 flex items-center gap-1">
                  <Award className="w-3.5 h-3.5 shrink-0" />
                  <span>مكتمل</span>
                </span>
              )}
            </div>
          </div>
        </button>

        <button
          type="button"
          onClick={toggleCollapse}
          aria-label={isCollapsed ? 'عرض شريط المحطات السبع' : 'طي شريط المحطات السبع'}
          className="min-h-8 px-2.5 py-1 rounded-[var(--radius-row)] bg-surface-raised border border-line text-[11px] font-bold text-text-secondary hover:text-text-primary flex items-center gap-1 cursor-pointer shrink-0 transition-colors"
        >
          <span>{isCollapsed ? 'عرض' : 'طي'}</span>
          <ChevronDown
            className={`w-3.5 h-3.5 transition-transform duration-200 ${
              isCollapsed ? '' : 'rotate-180'
            }`}
          />
        </button>
      </div>

      {/* Overall Slim Progress Bar */}
      <div className="w-full h-1.5 bg-surface-raised rounded-full overflow-hidden border border-line">
        <div
          className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full transition-all duration-500"
          style={{ width: `${overallPercentage}%` }}
        />
      </div>

      {/* Expandable 7-Station Strip */}
      {!isCollapsed && (
        <div className="space-y-2 pt-0.5">
          <div className="flex md:grid md:grid-cols-7 gap-1.5 overflow-x-auto no-scrollbar snap-x snap-mandatory">
            {stationsData.map((st) => {
              const isFilled = st.isDone || st.isPartial;
              return (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => onStationSelect(st)}
                  aria-label={`محطة ${st.title} - مكتمل ${toArabicNumbers(st.completedItems)} من ${toArabicNumbers(st.totalItems)} ذكر بنسبة ${toArabicNumbers(st.percent)}%${st.isCurrentTimeStation ? ' (المحطة الحالية)' : ''}`}
                  title={`${st.title}: ${toArabicNumbers(st.completedItems)}/${toArabicNumbers(st.totalItems)} ذكر`}
                  className={`group relative flex-1 min-w-[72px] md:min-w-0 min-h-10 snap-center flex flex-col items-center justify-between p-2 rounded-[var(--radius-row)] border transition-all cursor-pointer text-right ${
                    st.isDone
                      ? 'bg-gradient-to-br from-emerald-500 to-teal-600 text-white border-emerald-500 shadow-xs'
                      : st.isPartial
                      ? 'bg-gradient-to-br from-amber-500 to-orange-500 text-white border-amber-500 shadow-xs'
                      : st.isCurrentTimeStation
                      ? 'bg-indigo-500/12 border-indigo-500/50 text-indigo-800 dark:text-indigo-200'
                      : 'bg-surface-raised border-line text-text-secondary hover:border-emerald-500/50'
                  }`}
                >
                  <div className="flex items-center justify-between w-full text-[10px] font-extrabold gap-1">
                    {renderStationIcon(st.id, isFilled)}
                    {st.isDone ? (
                      <span className="w-3.5 h-3.5 rounded-full bg-white/20 flex items-center justify-center shrink-0">
                        <Check className="w-2.5 h-2.5 text-white stroke-[3]" />
                      </span>
                    ) : st.isCurrentTimeStation ? (
                      <span className="text-[10px] font-black text-indigo-700 dark:text-indigo-300 shrink-0">الآن</span>
                    ) : st.isPartial ? (
                      <span className="text-[10px] font-black text-white/95 shrink-0 tabular-nums">
                        {toArabicNumbers(st.completedItems)}/{toArabicNumbers(st.totalItems)}
                      </span>
                    ) : (
                      <span className="text-[10px] font-bold text-text-muted tabular-nums">
                        {toArabicNumbers(st.totalItems)}
                      </span>
                    )}
                  </div>

                  <span className="text-[11px] font-black my-1 whitespace-nowrap truncate w-full text-center">
                    {st.shortName}
                  </span>

                  <div
                    className={`w-full h-1 rounded-full overflow-hidden ${
                      isFilled ? 'bg-black/20' : 'bg-surface-page'
                    }`}
                  >
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        isFilled ? 'bg-white' : st.isCurrentTimeStation ? 'bg-indigo-500' : 'bg-emerald-500'
                      }`}
                      style={{ width: `${st.percent}%` }}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default SevenSegmentProgressBar;
