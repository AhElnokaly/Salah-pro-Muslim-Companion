import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { getActiveOccasions, formatMinutesArabic } from './occasionEngine';
import { HijriDateInfo } from '../../utils/hijri';

function mkHijri(year: number, month: number, day: number, monthName = 'رمضان'): HijriDateInfo {
  return {
    year,
    month,
    day,
    monthName,
    fullString: `${day} ${monthName} ${year} هـ`,
  };
}

describe('occasionEngine', () => {
  const times = { Fajr: '04:30', Sunrise: '06:00', Dhuhr: '12:00', Asr: '15:15', Maghrib: '18:00', Isha: '19:30' };

  test('prioritizes Eid al-Fitr over Friday when Eid falls on Friday', () => {
    const fridayEid = new Date(2026, 2, 20, 10, 0, 0); // Friday
    const list = getActiveOccasions({
      now: fridayEid,
      hijri: mkHijri(1447, 10, 1, 'شوال'),
      times,
    });
    assert.equal(list[0]?.id, 'eid_fitr');
    assert.ok(list.some((o) => o.id === 'friday'));
  });

  test('prioritizes Ramadan Last 10 Days over Friday and switches to Taraweeh focus at night', () => {
    const fridayNightRamadan = new Date(2026, 2, 13, 20, 30, 0); // Friday after Isha
    const list = getActiveOccasions({
      now: fridayNightRamadan,
      hijri: mkHijri(1447, 9, 23, 'رمضان'),
      times,
      taraweehRakaat: 8,
    });
    assert.equal(list[0]?.id, 'ramadan');
    assert.equal(list[0]?.tone, 'gold');
    assert.ok(list[0]?.barSummary.includes('٨'));
  });

  test('shows Day of Arafah above Friday and highlights pre-Iftar urgency', () => {
    const arafahAfternoon = new Date(2026, 4, 22, 17, 30, 0); // Friday 30m before Maghrib
    const list = getActiveOccasions({
      now: arafahAfternoon,
      hijri: mkHijri(1447, 12, 9, 'ذو الحجة'),
      times,
    });
    assert.equal(list[0]?.id, 'arafah');
    assert.equal(list[0]?.isUrgent, true);
    assert.ok(list[0]?.barSummary.includes('٣٠ د'));
  });

  test('shows Tashreeq on 11-13 Dhu al-Hijjah instead of White Days', () => {
    const tashreeq = new Date(2026, 4, 26, 11, 0, 0);
    const list = getActiveOccasions({
      now: tashreeq,
      hijri: mkHijri(1447, 12, 13, 'ذو الحجة'),
      times,
    });
    assert.equal(list[0]?.id, 'tashreeq');
    assert.equal(list.some((o) => o.id === 'white_days'), false);
  });

  test('shows Shawwal 6 tracker after Eid until 6 days completed', () => {
    const tuesday = new Date(2026, 2, 24, 10, 0, 0);
    const active = getActiveOccasions({
      now: tuesday,
      hijri: mkHijri(1447, 10, 5, 'شوال'),
      times,
      shawwalFastedCount: 3,
    });
    assert.equal(active[0]?.id, 'shawwal_six');
    assert.ok(active[0]?.barSummary.includes('٣/٦'));

    const completed = getActiveOccasions({
      now: tuesday,
      hijri: mkHijri(1447, 10, 5, 'شوال'),
      times,
      shawwalFastedCount: 6,
    });
    assert.equal(completed.some((o) => o.id === 'shawwal_six'), false);
  });

  test('shows gentle eve reminder on Sunday night for Monday Sunnah fast', () => {
    const sundayNight = new Date(2026, 8, 6, 20, 0, 0); // Sunday after Maghrib
    const list = getActiveOccasions({
      now: sundayNight,
      hijri: mkHijri(1448, 3, 24, 'ربيع الأول'),
      times,
    });
    assert.equal(list[0]?.id, 'mon_thu');
    assert.equal(list[0]?.isEve, true);
    assert.equal(list[0]?.tone, 'info');
  });

  test('formatMinutesArabic formats hours and minutes cleanly', () => {
    assert.equal(formatMinutesArabic(25), '٢٥ د');
    assert.equal(formatMinutesArabic(60), 'ساعة');
    assert.equal(formatMinutesArabic(95), '١ س ٣٥ د');
  });
});
