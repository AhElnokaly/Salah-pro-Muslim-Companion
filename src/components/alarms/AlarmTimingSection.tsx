/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Sparkles, Clock, Hourglass, Landmark, HandHeart } from 'lucide-react';
import type {
  AlarmTimingType,
  PrayerAlarmRelation,
  RelativePrayerTarget,
} from '../../types';
import {
  ALL_PRAYER_NAMES,
  FIVE_PRAYERS_ONLY,
  getArabicPrayerOrEventName,
} from '../../utils/alarmUtils';
import { toArabicNumbers } from '../../utils/hijri';
import { MINUTE_PRESETS } from './alarmModalConstants';

interface AlarmTimingSectionProps {
  timingType: AlarmTimingType;
  setTimingType: (type: AlarmTimingType) => void;
  prayers: RelativePrayerTarget[];
  setPrayers: React.Dispatch<React.SetStateAction<RelativePrayerTarget[]>>;
  relation: PrayerAlarmRelation;
  setRelation: (relation: PrayerAlarmRelation) => void;
  offsetMinutes: number;
  setOffsetMinutes: (min: number) => void;
  timeStr: string;
  setTimeStr: (time: string) => void;
}

export const AlarmTimingSection: React.FC<AlarmTimingSectionProps> = ({
  timingType,
  setTimingType,
  prayers,
  setPrayers,
  relation,
  setRelation,
  offsetMinutes,
  setOffsetMinutes,
  timeStr,
  setTimeStr,
}) => {
  const handleTogglePrayer = (p: RelativePrayerTarget) => {
    if (prayers.includes(p)) {
      if (prayers.length > 1) {
        setPrayers(prayers.filter(item => item !== p));
      }
    } else {
      setPrayers([...prayers, p]);
    }
  };

  return (
    <>
      {/* Timing Type Segmented Tabs */}
      <div className="space-y-1.5">
        <label className="text-xs font-black text-text-primary block">
          طريقة احتساب الموعد:
        </label>
        <div className="grid grid-cols-2 gap-1.5 p-1 bg-surface-raised rounded-[var(--radius-row)] border border-line">
          <button
            type="button"
            onClick={() => setTimingType('prayer_relative')}
            className={`min-h-10 py-2 px-3 rounded-[var(--radius-row)] text-xs font-black flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
              timingType === 'prayer_relative'
                ? 'bg-accent text-white'
                : 'text-text-secondary hover:text-text-primary'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>مرتبط بمواقيت الصلاة</span>
          </button>
          <button
            type="button"
            onClick={() => setTimingType('fixed')}
            className={`min-h-10 py-2 px-3 rounded-[var(--radius-row)] text-xs font-black flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
              timingType === 'fixed'
                ? 'bg-accent text-white'
                : 'text-text-secondary hover:text-text-primary'
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            <span>وقت محدد بالساعة</span>
          </button>
        </div>
      </div>

      {/* Prayer Relative Settings Section */}
      {timingType === 'prayer_relative' ? (
        <div className="space-y-4 p-4 rounded-[var(--radius-card)] bg-surface-raised border border-line">
          {/* Prayers Selection */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-black text-text-primary">
                الصلوات المستهدفة:
              </span>
              <button
                type="button"
                onClick={() => setPrayers(prayers.length === 5 ? ALL_PRAYER_NAMES : FIVE_PRAYERS_ONLY)}
                className="text-[11px] font-bold text-accent-text hover:underline cursor-pointer"
              >
                {prayers.length === 5 ? '+ إضافة الشروق' : 'الصلوات الخمس فقط'}
              </button>
            </div>
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5">
              {ALL_PRAYER_NAMES.map((p) => {
                const isSelected = prayers.includes(p);
                return (
                  <button
                    key={p}
                    type="button"
                    onClick={() => handleTogglePrayer(p)}
                    className={`min-h-10 py-2 px-1 text-center rounded-[var(--radius-row)] text-xs font-black border transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-accent border-accent text-white'
                        : 'bg-surface-card border-line text-text-secondary hover:border-accent/40'
                    }`}
                  >
                    {getArabicPrayerOrEventName(p)}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Relation: Before / After / At */}
          <div className="space-y-2">
            <span className="text-xs font-black text-text-primary block">
              علاقة المنبه بموعد الصلاة:
            </span>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  { val: 'before' as PrayerAlarmRelation, label: 'قبل الصلاة', Icon: Hourglass },
                  { val: 'at' as PrayerAlarmRelation, label: 'عند الأذان', Icon: Landmark },
                  { val: 'after' as PrayerAlarmRelation, label: 'بعد الصلاة', Icon: HandHeart },
                ] as const
              ).map((rel) => {
                const isSelected = relation === rel.val;
                const IconComp = rel.Icon;
                return (
                  <button
                    key={rel.val}
                    type="button"
                    onClick={() => setRelation(rel.val)}
                    className={`min-h-10 py-2 px-2 text-center rounded-[var(--radius-row)] text-xs font-black border transition-colors cursor-pointer inline-flex items-center justify-center gap-1.5 ${
                      isSelected
                        ? 'bg-accent border-accent text-white'
                        : 'bg-surface-card border-line text-text-secondary hover:border-accent/40'
                    }`}
                  >
                    <IconComp className="w-3.5 h-3.5 shrink-0" />
                    <span>{rel.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Offset Minutes (When not 'at') */}
          {relation !== 'at' && (
            <div className="space-y-2 pt-2 border-t border-line">
              <div className="flex items-center justify-between text-xs font-black">
                <span className="text-text-primary">
                  الفارق الزمني ({relation === 'before' ? 'قبل الموعد بـ' : 'بعد الموعد بـ'}):
                </span>
                <span className="text-sm font-black text-accent-text bg-accent/10 px-2.5 py-0.5 rounded-lg border border-accent/25 tabular-nums">
                  {toArabicNumbers(offsetMinutes)} دقيقة
                </span>
              </div>

              <input
                type="range"
                min="1"
                max="60"
                step="1"
                value={offsetMinutes}
                onChange={(e) => setOffsetMinutes(parseInt(e.target.value) || 1)}
                className="w-full accent-accent h-2 bg-surface-card rounded-lg cursor-pointer"
              />

              <div className="flex gap-1.5 overflow-x-auto pb-0.5 pt-1 no-scrollbar">
                {MINUTE_PRESETS.map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setOffsetMinutes(m)}
                    className={`shrink-0 text-[11px] font-bold px-2.5 py-1 rounded-lg border transition-colors cursor-pointer tabular-nums ${
                      offsetMinutes === m
                        ? 'bg-accent border-accent text-white'
                        : 'bg-surface-card border-line text-text-secondary hover:border-accent/40'
                    }`}
                  >
                    {toArabicNumbers(m)} د
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      ) : (
        /* Fixed Clock Time Section */
        <div className="space-y-2 p-4 rounded-[var(--radius-card)] bg-surface-raised border border-line">
          <label className="text-xs font-black text-text-primary block">
            حدد الوقت بالساعة والدقيقة:
          </label>
          <div className="flex items-center gap-3">
            <input
              type="time"
              required
              value={timeStr}
              onChange={(e) => setTimeStr(e.target.value)}
              className="flex-1 min-h-11 bg-surface-card border border-line rounded-[var(--radius-row)] py-2.5 px-4 text-base font-black text-text-primary focus:outline-none focus:ring-2 focus:ring-accent/40 focus:border-accent transition-colors font-mono tabular-nums"
            />
            <span className="text-xs font-bold text-text-muted whitespace-nowrap">
              نظام ٢٤ ساعة
            </span>
          </div>
        </div>
      )}
    </>
  );
};
