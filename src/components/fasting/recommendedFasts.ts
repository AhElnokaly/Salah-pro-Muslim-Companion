/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { getHijriDate, isForbiddenFastDay, toArabicNumbers } from '../../utils/hijri';
import { formatDateKey } from '../../utils/prayerDayBoundary';
import type { RecommendedFastItem } from './FastingRecommendations';

export function getRecommendedFasts(now: Date, hijriOffset: number = 0): RecommendedFastItem[] {
  const list: RecommendedFastItem[] = [];

  // Scan next 14 days
  for (let i = 0; i < 14; i++) {
    const d = new Date(now);
    d.setDate(d.getDate() + i);
    const h = getHijriDate(d, hijriOffset);

    if (isForbiddenFastDay(h.day, h.month)) {
      continue;
    }

    const isRamadan = h.month === 9;

    if (!isRamadan) {
      // Check Monday or Thursday
      const dayIdx = d.getDay();
      if (dayIdx === 1) {
        list.push({
          name: 'صيام الإثنين',
          date: new Date(d),
          type: 'Sunnah',
          desc: 'سنة مؤكدة عن النبي ﷺ ترفع فيها الأعمال',
        });
      } else if (dayIdx === 4) {
        list.push({
          name: 'صيام الخميس',
          date: new Date(d),
          type: 'Sunnah',
          desc: 'سنة مؤكدة عن النبي ﷺ ترفع فيها الأعمال',
        });
      }

      // Check White Days (الأيام البيض: 13, 14, 15 of Hijri Month)
      if (h.day === 13 || h.day === 14 || h.day === 15) {
        list.push({
          name: `الأيام البيض (${toArabicNumbers(h.day)} ${h.monthName})`,
          date: new Date(d),
          type: 'Sunnah',
          desc: 'صيامها كصيام الدهر كله كما ورد في السنّة',
        });
      }
    }

    // Ashura, Arafah checks based on month names
    if (h.monthName === 'ذو الحجة' && h.day === 9) {
      list.push({
        name: 'يوم عرفة',
        date: new Date(d),
        type: 'Sunnah',
        desc: 'يكفر السنة الماضية والسنة القابلة',
      });
    } else if (h.monthName === 'محرم' && h.day === 10) {
      list.push({
        name: 'يوم عاشوراء',
        date: new Date(d),
        type: 'Sunnah',
        desc: 'يكفر ذنوب السنة الماضية',
      });
    } else if (h.monthName === 'محرم' && h.day === 9) {
      list.push({
        name: 'تاسوعاء (9 محرم)',
        date: new Date(d),
        type: 'Sunnah',
        desc: 'مستحب صيامها مع عاشوراء لمخالفة أهل الكتاب',
      });
    }
  }

  // Filter duplicates before taking the top 5 recommendations
  const seenDates = new Set<string>();
  return list
    .filter((item) => {
      const dStr = formatDateKey(item.date);
      const key = `${dStr}-${item.name}`;
      if (seenDates.has(key)) return false;
      seenDates.add(key);
      return true;
    })
    .slice(0, 5);
}
