/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import widgetMosqueSceneImg from '../../assets/images/widget_mosque_scene_1798176410520.jpg';
import ramadanNightImg from '../../assets/images/widget_ramadan_night_1797681499814.jpg';
import courtyardWarmImg from '../../assets/images/widget_courtyard_warm_1797681499573.jpg';
import { getHijriDate } from '../../utils/hijri';

export type WidgetBackdropSceneId =
  | 'auto'
  | 'default'
  | 'friday'
  | 'ramadan'
  | 'eid'
  | 'courtyard'
  | 'night_mosque'
  | 'day_mosque';

export interface SceneMeta {
  id: Exclude<WidgetBackdropSceneId, 'auto'>;
  label: string;
  src: string;
  alt: string;
  objectPosition: string;
}

export const WIDGET_SCENE_CATALOG: Record<Exclude<WidgetBackdropSceneId, 'auto'>, SceneMeta> = {
  default: {
    id: 'default',
    label: 'البحيرة',
    src: widgetMosqueSceneImg,
    alt: 'مسجد هادئ على ضفاف البحيرة',
    objectPosition: '92% 52%',
  },
  friday: {
    id: 'friday',
    label: 'الجمعة',
    src: '/images/friday_mosque.jpg',
    alt: 'مشهد يوم الجمعة المبارك',
    objectPosition: '70% 50%',
  },
  ramadan: {
    id: 'ramadan',
    label: 'رمضان',
    src: ramadanNightImg,
    alt: 'أجواء ليالي رمضان الهادئة',
    objectPosition: '60% 45%',
  },
  eid: {
    id: 'eid',
    label: 'العيد',
    src: '/images/mosque_banner.jpg',
    alt: 'بهجة المسجد في أيام العيد',
    objectPosition: '65% 50%',
  },
  courtyard: {
    id: 'courtyard',
    label: 'الرواق',
    src: courtyardWarmImg,
    alt: 'رواق المسجد الدافئ',
    objectPosition: '65% 50%',
  },
  night_mosque: {
    id: 'night_mosque',
    label: 'المسجد الليلي',
    src: '/images/mosque_dark.jpg',
    alt: 'المسجد في سكون الليل',
    objectPosition: '72% 48%',
  },
  day_mosque: {
    id: 'day_mosque',
    label: 'المسجد النهاري',
    src: '/images/mosque_light.jpg',
    alt: 'المسجد في ضوء النهار',
    objectPosition: '72% 48%',
  },
};

export const WIDGET_SCENE_OPTIONS: Array<{ id: WidgetBackdropSceneId; label: string }> = [
  { id: 'auto', label: 'تلقائي' },
  { id: 'default', label: 'البحيرة' },
  { id: 'friday', label: 'الجمعة' },
  { id: 'ramadan', label: 'رمضان' },
  { id: 'eid', label: 'العيد' },
  { id: 'courtyard', label: 'الرواق' },
  { id: 'night_mosque', label: 'ليلي' },
  { id: 'day_mosque', label: 'نهاري' },
];

export function resolveWidgetBackdropScene(
  selected: WidgetBackdropSceneId,
  date: Date,
  isDark: boolean,
  hijriOffset = 0
): SceneMeta {
  if (selected !== 'auto') {
    return WIDGET_SCENE_CATALOG[selected];
  }
  const h = getHijriDate(date, hijriOffset);
  const isEidFitr = h.month === 10 && h.day >= 1 && h.day <= 3;
  const isEidAdha = h.month === 12 && h.day >= 10 && h.day <= 13;
  if (isEidFitr || isEidAdha) return WIDGET_SCENE_CATALOG.eid;
  if (h.month === 9) return WIDGET_SCENE_CATALOG.ramadan;
  if (date.getDay() === 5) return WIDGET_SCENE_CATALOG.friday;
  return isDark ? WIDGET_SCENE_CATALOG.default : WIDGET_SCENE_CATALOG.default;
}

export interface HemmatyLookPalette {
  isDark: boolean;
  panel: string;
  panelBorder: string;
  panelSoft: string;
  accentFill: string;
  accentGlow: string;
  accentText: string;
  activeCellTitle: string;
  onAccentFg: string;
  primaryText: string;
  secondaryText: string;
  mutedText: string;
  goldText: string;
  warningText: string;
  divider: string;
  track: string;
  skyPrimaryText: string;
  skySecondaryText: string;
  skyIconTint: string;
  skyCtrlBg: string;
  skyCtrlBorder: string;
  pillBg: string;
  pillBorder: string;
  pillText: string;
  pillIcon: string;
  btnPrimaryBg: string;
  btnPrimaryBorder: string;
  btnPrimaryText: string;
  btnDoneBg: string;
  btnDoneBorder: string;
  btnDoneText: string;
  btnSecondaryBg: string;
  btnSecondaryBorder: string;
  btnSecondaryText: string;
  activeCellBg: string;
  activeCellBorder: string;
  badgeFutureBg: string;
  badgeFutureBorder: string;
  badgeArrivedBg: string;
  badgeArrivedBorder: string;
  noPhotoGradFrom: string;
  noPhotoGradVia: string;
  noPhotoGradTo: string;
  scrimTop: string;
  scrimBottom: string;
}

/**
 * Exact 1:1 mirror of SalahWidgetLookRenderer.paletteFor(isDark) on Android.
 */
export const HEMMATY_LOOK_NIGHT: HemmatyLookPalette = {
  isDark: true,
  panel: '#052024',
  panelBorder: '#1C4147',
  panelSoft: '#0B2C31',
  accentFill: '#18C794',
  accentGlow: '#7AF2C9',
  accentText: '#2AE3AA',
  activeCellTitle: '#7AF2C9',
  onAccentFg: '#04211B',
  primaryText: '#FFFFFF',
  secondaryText: '#B8D2D0',
  mutedText: '#8FB0B0',
  goldText: '#F0C674',
  warningText: '#FCA5A5',
  divider: '#234B50',
  track: '#163A3F',
  skyPrimaryText: '#FFFFFF',
  skySecondaryText: '#E6F2F0',
  skyIconTint: '#F2F7F6',
  skyCtrlBg: 'rgba(5, 32, 36, 0.42)',
  skyCtrlBorder: 'rgba(255, 255, 255, 0.28)',
  pillBg: 'rgba(235, 246, 243, 0.94)',
  pillBorder: 'rgba(255, 255, 255, 0.55)',
  pillText: '#052024',
  pillIcon: '#0B6E5C',
  btnPrimaryBg: '#18C794',
  btnPrimaryBorder: '#3EE1B1',
  btnPrimaryText: '#04211B',
  btnDoneBg: '#0B3A35',
  btnDoneBorder: '#18C794',
  btnDoneText: '#7AF2C9',
  btnSecondaryBg: '#102F34',
  btnSecondaryBorder: '#234B50',
  btnSecondaryText: '#E8F3F1',
  activeCellBg: 'rgba(24, 199, 148, 0.14)',
  activeCellBorder: 'rgba(122, 242, 201, 0.45)',
  badgeFutureBg: 'rgba(255, 255, 255, 0.04)',
  badgeFutureBorder: '#356066',
  badgeArrivedBg: 'rgba(240, 198, 116, 0.14)',
  badgeArrivedBorder: '#F0C674',
  noPhotoGradFrom: '#0E3F44',
  noPhotoGradVia: '#092D32',
  noPhotoGradTo: '#052024',
  scrimTop: 'linear-gradient(to left, rgba(5,32,36,0.78) 0%, rgba(5,32,36,0.52) 48%, rgba(5,32,36,0.12) 100%)',
  scrimBottom: 'linear-gradient(to top, #052024 0%, rgba(5,32,36,0.52) 24%, rgba(5,32,36,0.0) 58%)',
};

export const HEMMATY_LOOK_DAY: HemmatyLookPalette = {
  isDark: false,
  panel: '#EFF6F3',
  panelBorder: '#C5DBD3',
  panelSoft: '#E3EFEA',
  accentFill: '#0B6E5C',
  accentGlow: '#28B591',
  accentText: '#0B6E5C',
  activeCellTitle: '#07594A',
  onAccentFg: '#FFFFFF',
  primaryText: '#0B2C29',
  secondaryText: '#355854',
  mutedText: '#4D6E6A',
  goldText: '#B45309',
  warningText: '#B91C1C',
  divider: '#C5DBD3',
  track: '#D0E3DC',
  skyPrimaryText: '#0A2C29',
  skySecondaryText: '#1F4742',
  skyIconTint: '#0B6E5C',
  skyCtrlBg: 'rgba(255, 255, 255, 0.78)',
  skyCtrlBorder: 'rgba(11, 110, 92, 0.25)',
  pillBg: 'rgba(255, 255, 255, 0.96)',
  pillBorder: 'rgba(11, 110, 92, 0.2)',
  pillText: '#0A2C29',
  pillIcon: '#0B6E5C',
  btnPrimaryBg: '#0B6E5C',
  btnPrimaryBorder: '#095A4B',
  btnPrimaryText: '#FFFFFF',
  btnDoneBg: '#E1F3EC',
  btnDoneBorder: '#0B6E5C',
  btnDoneText: '#07594A',
  btnSecondaryBg: '#E7EFEA',
  btnSecondaryBorder: '#C5DBD3',
  btnSecondaryText: '#0F2A28',
  activeCellBg: 'rgba(11, 110, 92, 0.1)',
  activeCellBorder: 'rgba(11, 110, 92, 0.42)',
  badgeFutureBg: 'rgba(255, 255, 255, 0.65)',
  badgeFutureBorder: '#9BB9AF',
  badgeArrivedBg: 'rgba(180, 83, 9, 0.1)',
  badgeArrivedBorder: '#B45309',
  noPhotoGradFrom: '#CDE5DC',
  noPhotoGradVia: '#DCECE6',
  noPhotoGradTo: '#EFF6F3',
  scrimTop: 'linear-gradient(to left, rgba(239,246,243,0.88) 0%, rgba(239,246,243,0.68) 48%, rgba(239,246,243,0.18) 100%)',
  scrimBottom: 'linear-gradient(to top, #EFF6F3 0%, rgba(239,246,243,0.58) 26%, rgba(239,246,243,0.0) 60%)',
};

export function getHemmatyLookPalette(isDay: boolean): HemmatyLookPalette {
  return isDay ? HEMMATY_LOOK_DAY : HEMMATY_LOOK_NIGHT;
}

/**
 * Dynamically tints the Look A / Look B palette using the active prayer period's
 * signature color (matching the Progress Bar widget's 7-period palette).
 */
export function applyPeriodTintToPalette(
  base: HemmatyLookPalette,
  periodColors: { elapsed: string; remaining: string; crest: string }
): HemmatyLookPalette {
  return {
    ...base,
    panel: periodColors.remaining,
    panelSoft: periodColors.elapsed,
    accentFill: periodColors.elapsed,
    accentGlow: periodColors.crest,
    accentText: periodColors.crest,
    activeCellTitle: periodColors.crest,
    btnPrimaryBg: periodColors.elapsed,
    btnPrimaryBorder: periodColors.crest,
    btnPrimaryText: '#FFFFFF',
    onAccentFg: '#FFFFFF',
    noPhotoGradFrom: periodColors.elapsed,
    noPhotoGradVia: periodColors.remaining,
    noPhotoGradTo: periodColors.remaining,
    scrimTop: `linear-gradient(to bottom, ${periodColors.remaining}B3 0%, ${periodColors.remaining}52 55%, transparent 100%)`,
    scrimBottom: `linear-gradient(to top, ${periodColors.remaining} 0%, ${periodColors.remaining}94 30%, transparent 62%)`,
  };
}
