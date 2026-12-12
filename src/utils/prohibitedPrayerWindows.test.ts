import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import type { PrayerTimes } from './prayerCalc';
import { getProhibitedPrayerWindows } from './prohibitedPrayerWindows';

const SAMPLE_TIMES_AR: PrayerTimes = {
  Fajr: '٠٤:٤٥ ص',
  Sunrise: '٠٦:١٥ ص',
  Dhuhr: '١٢:٠٠ م',
  Asr: '٠٣:١٥ م',
  Maghrib: '٠٥:٣٠ م',
  Isha: '٠٦:٥٠ م',
};

function atTime(hour: number, minute: number): Date {
  return new Date(2026, 11, 7, hour, minute, 0, 0);
}

describe('prohibitedPrayerWindows — getProhibitedPrayerWindows', () => {
  test('returns empty result when prayerTimes is missing or incomplete', () => {
    assert.deepEqual(getProhibitedPrayerWindows(undefined, atTime(10, 0)), {
      windows: [],
      activeWindow: null,
    });

    assert.deepEqual(
      getProhibitedPrayerWindows({ ...SAMPLE_TIMES_AR, Sunrise: '' }, atTime(10, 0)),
      { windows: [], activeWindow: null }
    );
  });

  test('detects sunrise prohibited window [Sunrise, Sunrise + 15m)', () => {
    assert.equal(getProhibitedPrayerWindows(SAMPLE_TIMES_AR, atTime(6, 14)).activeWindow, null);

    const atStart = getProhibitedPrayerWindows(SAMPLE_TIMES_AR, atTime(6, 15));
    assert.equal(atStart.activeWindow?.id, 'sunrise');
    assert.equal(atStart.activeWindow?.title, 'وقت النهي عن النافلة (عند الشروق)');

    const inside = getProhibitedPrayerWindows(SAMPLE_TIMES_AR, atTime(6, 29));
    assert.equal(inside.activeWindow?.id, 'sunrise');

    assert.equal(getProhibitedPrayerWindows(SAMPLE_TIMES_AR, atTime(6, 30)).activeWindow, null);
  });

  test('detects zenith prohibited window [Dhuhr - 10m, Dhuhr)', () => {
    assert.equal(getProhibitedPrayerWindows(SAMPLE_TIMES_AR, atTime(11, 49)).activeWindow, null);

    const atStart = getProhibitedPrayerWindows(SAMPLE_TIMES_AR, atTime(11, 50));
    assert.equal(atStart.activeWindow?.id, 'zenith');
    assert.equal(atStart.activeWindow?.title, 'وقت النهي عند استواء الشمس');

    const inside = getProhibitedPrayerWindows(SAMPLE_TIMES_AR, atTime(11, 59));
    assert.equal(inside.activeWindow?.id, 'zenith');

    assert.equal(getProhibitedPrayerWindows(SAMPLE_TIMES_AR, atTime(12, 0)).activeWindow, null);
  });

  test('detects post-Asr prohibited window [Asr + 20m, Maghrib)', () => {
    assert.equal(getProhibitedPrayerWindows(SAMPLE_TIMES_AR, atTime(15, 34)).activeWindow, null);

    const atStart = getProhibitedPrayerWindows(SAMPLE_TIMES_AR, atTime(15, 35));
    assert.equal(atStart.activeWindow?.id, 'post_asr');
    assert.equal(atStart.activeWindow?.title, 'وقت الكراهة والنهي بعد العصر');

    const inside = getProhibitedPrayerWindows(SAMPLE_TIMES_AR, atTime(17, 29));
    assert.equal(inside.activeWindow?.id, 'post_asr');

    assert.equal(getProhibitedPrayerWindows(SAMPLE_TIMES_AR, atTime(17, 30)).activeWindow, null);
  });

  test('returns all 3 windows with activeWindow null outside prohibited hours and has zero emojis in titles', () => {
    const duhaResult = getProhibitedPrayerWindows(SAMPLE_TIMES_AR, atTime(9, 0));
    assert.equal(duhaResult.windows.length, 3);
    assert.equal(duhaResult.activeWindow, null);
    assert.ok(duhaResult.windows.every((w) => w.isActive === false));

    const emojiRegex = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u;
    for (const w of duhaResult.windows) {
      assert.equal(emojiRegex.test(w.title), false);
      assert.equal(emojiRegex.test(w.subtitle), false);
      assert.equal(emojiRegex.test(w.badgeText), false);
    }
  });
});
