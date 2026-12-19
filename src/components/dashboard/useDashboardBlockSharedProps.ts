/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { DashboardTab, PrayerTimes } from '../../types';
import { getMoonPhaseInfo } from '../../utils/moonPhases';
import { toArabicNumbers } from '../../utils/hijri';
import { getIslamicEventLabel, getPrayerProgressPercentage } from '../../utils/dashboardSky';
import { getArabicPrayerName } from '../../utils/prayerCalc';
import { scheduleSalahSubtabEvent } from '../weeklyProgressNavigation';

import { ClockBlockKhushuStatus } from './blocks/ClockBlock';

export interface UseDashboardBlockSharedPropsParams {
  hijri: any;
  gregorianClean: string;
  dayNameArabic: string;
  setActiveTab?: (tab: DashboardTab) => void;
  onOpenHijriAdjust?: () => void;
  now: Date;
  showAnalogClock: boolean;
  setShowAnalogClock: (show: boolean) => void;
  renderCardAnalogClock: (props: any) => React.ReactNode;
  clockFace: any;
  setClockFace: (face: any) => void;
  next: any;
  times: PrayerTimes;
  current: any;
  timeRemainingStr: string;
  userName?: string;
  khushuStatus?: ClockBlockKhushuStatus;
}

export function useDashboardBlockSharedProps(params: UseDashboardBlockSharedPropsParams) {
  const {
    hijri,
    gregorianClean,
    dayNameArabic,
    setActiveTab,
    onOpenHijriAdjust,
    now,
    showAnalogClock,
    setShowAnalogClock,
    renderCardAnalogClock,
    clockFace,
    setClockFace,
    next,
    times,
    current,
    timeRemainingStr,
    userName,
    khushuStatus,
  } = params;

  return {
    hijri,
    gregorianClean,
    dayNameArabic,
    setActiveTab,
    onOpenHijriAdjust,
    onNavigateTab: (tab: string, subTab?: string) => {
      if (tab && setActiveTab) setActiveTab(tab as DashboardTab);
      if (subTab) {
        scheduleSalahSubtabEvent(subTab);
      }
    },
    getMoonPhaseInfo,
    toArabicNumbers,
    getIslamicEventLabel: () => getIslamicEventLabel(now, hijri),
    now,
    showAnalogClock,
    setShowAnalogClock,
    renderCardAnalogClock,
    clockFace,
    setClockFace,
    next,
    times,
    getArabicPrayerName,
    timeRemainingStr,
    current,
    getPrayerProgressPercentage: () => getPrayerProgressPercentage(now, times),
    userName,
    khushuStatus,
  };
}
