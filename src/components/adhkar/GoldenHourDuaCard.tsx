/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useMemo, useState } from 'react';
import { Sparkles, Clock, Copy, Check, Plus, ChevronDown, ChevronUp, RefreshCw } from 'lucide-react';
import type { PrayerTimes } from '../../types';
import { toArabicNumbers } from '../../utils/hijri';

export type GoldenDuaWindowId =
  | 'friday_hour'
  | 'last_third'
  | 'between_athan_iqama'
  | 'pre_maghrib';

export interface GoldenDuaState {
  isActive: boolean;
  windowId: GoldenDuaWindowId | null;
  title: string;
  subtitle: string;
  remainingMinutes: number | null;
  nextHint: string;
  duas: string[];
}

const FRIDAY_DUAS = [
  'اللَّهُمَّ إِنِّي أَسْأَلُكَ يَا اللَّهُ بِأَنَّكَ الْوَاحِدُ الْأَحَدُ الصَّمَدُ الَّذِي لَمْ يَلِدْ وَلَمْ يُولَدْ وَلَمْ يَكُنْ لَهُ كُفُوًا أَحَدٌ، أَنْ تَغْفِرَ لِي ذُنُوبِي إِنَّكَ أَنْتَ الْغَفُورُ الرَّحِيمُ.',
  'اللَّهُمَّ صَلِّ وَسَلِّمْ وَبَارِكْ عَلَى نَبِيِّنَا مُحَمَّدٍ، وَاجْعَلْ لَنَا فِي هَذِهِ السَّاعَةِ دَعْوَةً مُسْتَجَابَةً وَفَرَجًا قَرِيبًا.',
  'رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ.',
];

const LAST_THIRD_DUAS = [
  'اللَّهُمَّ لَكَ الْحَمْدُ أَنْتَ نُورُ السَّمَاوَاتِ وَالْأَرْضِ، اغْفِرْ لِي مَا قَدَّمْتُ وَمَا أَخَّرْتُ وَمَا أَسْرَرْتُ وَمَا أَعْلَنْتُ.',
  'اللَّهُمَّ إِنِّي أَسْأَلُكَ الْهُدَى وَالتُّقَى وَالْعَفَافَ وَالْغِنَى.',
  'يَا حَيُّ يَا قَيُّومُ بِرَحْمَتِكَ أَسْتَغِيثُ أَصْلِحْ لِي شَأْنِي كُلَّهُ وَلَا تَكِلْنِي إِلَى نَفْسِي طَرْفَةَ عَيْنٍ.',
];

const ATHAN_IQAMA_DUAS = [
  'اللَّهُمَّ إِنِّي أَسْأَلُكَ الْعَفْوَ وَالْعَافِيَةَ فِي الدُّنْيَا وَالْآخِرَةِ.',
  'اللَّهُمَّ أَعِنِّي عَلَى ذِكْرِكَ وَشُكْرِكَ وَحُسْنِ عِبَادَتِكَ.',
  'رَبَّنَا هَبْ لَنَا مِنْ أَزْوَاجِنَا وَذُرِّيَّاتِنَا قُرَّةَ أَعْيُنٍ وَاجْعَلْنَا لِلْمُتَّقِينَ إِمَامًا.',
];

const PRE_MAGHRIB_DUAS = [
  'اللَّهُمَّ إِنِّي أَسْأَلُكَ بِرَحْمَتِكَ الَّتِي وَسِعَتْ كُلَّ شَيْءٍ أَنْ تَغْفِرَ لِي.',
  'اللَّهُمَّ يَا مُقَلِّبَ الْقُلُوبِ ثَبِّتْ قَلْبِي عَلَى دِينِكَ.',
  'حَسْبِيَ اللَّهُ لَا إِلَهَ إِلَّا هُوَ عَلَيْهِ تَوَكَّلْتُ وَهُوَ رَبُّ الْعَرْشِ الْعَظِيمِ.',
];

const OBLIGATORY_ARABIC: Array<{ key: keyof PrayerTimes; label: string }> = [
  { key: 'Fajr', label: 'الفجر' },
  { key: 'Dhuhr', label: 'الظهر' },
  { key: 'Asr', label: 'العصر' },
  { key: 'Maghrib', label: 'المغرب' },
  { key: 'Isha', label: 'العشاء' },
];

function parsePrayerMinutes(raw?: string): number | null {
  if (!raw || typeof raw !== 'string') return null;
  const western = raw
    .trim()
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0));
  const match = western.match(/(\d{1,2}):(\d{2})/);
  if (!match) return null;
  let h = parseInt(match[1], 10);
  const m = parseInt(match[2], 10);
  if (m < 0 || m > 59) return null;
  const isPM = western.includes('م') || /pm/i.test(western);
  const isAM = western.includes('ص') || /am/i.test(western);
  if (isPM && h < 12) h += 12;
  if (isAM && h === 12) h = 0;
  if (h < 0 || h > 23) return null;
  return h * 60 + m;
}

function formatDurationArabic(mins: number): string {
  const safe = Math.max(1, Math.round(mins));
  if (safe < 60) return `${toArabicNumbers(safe)} د`;
  const h = Math.floor(safe / 60);
  const m = safe % 60;
  if (m === 0) return `${toArabicNumbers(h)} س`;
  return `${toArabicNumbers(h)} س و ${toArabicNumbers(m)} د`;
}

export function detectGoldenDuaWindow(now: Date, prayerTimes?: PrayerTimes): GoldenDuaState {
  const nowMin = now.getHours() * 60 + now.getMinutes();
  const isFriday = now.getDay() === 5;

  const fMin = parsePrayerMinutes(prayerTimes?.Fajr) ?? 300;
  const mMin = parsePrayerMinutes(prayerTimes?.Maghrib) ?? 1080;

  // 1. Last hour of Friday before Maghrib
  const minsToMaghrib = mMin - nowMin;
  if (isFriday && minsToMaghrib >= 1 && minsToMaghrib <= 60) {
    return {
      isActive: true,
      windowId: 'friday_hour',
      title: 'ساعة الاستجابة يوم الجمعة',
      subtitle: 'أرجى أوقات الإجابة قبل أذان المغرب',
      remainingMinutes: minsToMaghrib,
      nextHint: '',
      duas: FRIDAY_DUAS,
    };
  }

  // 2. Last third of the night (between Maghrib and Fajr)
  const nightDuration = (24 * 60 - mMin) + fMin;
  const thirdDuration = Math.floor(nightDuration / 3);
  const lastThirdStartRaw = fMin - thirdDuration;
  const lastThirdStartMod = ((lastThirdStartRaw % 1440) + 1440) % 1440;
  const inLastThird =
    lastThirdStartMod <= fMin
      ? nowMin >= lastThirdStartMod && nowMin < fMin
      : nowMin >= lastThirdStartMod || nowMin < fMin;

  if (inLastThird) {
    const minsLeft = nowMin < fMin ? fMin - nowMin : (24 * 60 - nowMin) + fMin;
    return {
      isActive: true,
      windowId: 'last_third',
      title: 'الثلث الأخير من الليل',
      subtitle: 'وقت النزول الإلهي والمناجاة المستجابة',
      remainingMinutes: minsLeft,
      nextHint: '',
      duas: LAST_THIRD_DUAS,
    };
  }

  // 3. Between Athan & Iqama (first 15 min after obligatory prayer Athan)
  for (const p of OBLIGATORY_ARABIC) {
    const pMin = parsePrayerMinutes(prayerTimes?.[p.key]);
    if (pMin !== null && nowMin >= pMin && nowMin < pMin + 15) {
      return {
        isActive: true,
        windowId: 'between_athan_iqama',
        title: `بين الأذان والإقامة (${p.label})`,
        subtitle: 'الدعاء بين الأذان والإقامة لا يُرد',
        remainingMinutes: pMin + 15 - nowMin,
        nextHint: '',
        duas: ATHAN_IQAMA_DUAS,
      };
    }
  }

  // 4. Pre-Maghrib blessed window (non-Friday, last 30 mins before Maghrib)
  if (!isFriday && minsToMaghrib >= 1 && minsToMaghrib <= 30) {
    return {
      isActive: true,
      windowId: 'pre_maghrib',
      title: 'قُبيل أذان المغرب',
      subtitle: 'وقت سكينةٍ ودعاءٍ مستجاب قبل الغروب',
      remainingMinutes: minsToMaghrib,
      nextHint: '',
      duas: PRE_MAGHRIB_DUAS,
    };
  }

  // Outside golden windows: compute calm hint for next window
  const minsToLastThird =
    lastThirdStartMod > nowMin ? lastThirdStartMod - nowMin : (24 * 60 - nowMin) + lastThirdStartMod;
  const minsToPreMaghrib = !isFriday
    ? (mMin - 30 > nowMin ? mMin - 30 - nowMin : Number.POSITIVE_INFINITY)
    : (mMin - 60 > nowMin ? mMin - 60 - nowMin : Number.POSITIVE_INFINITY);

  let nextHint = `الثلث الأخير خلال ${formatDurationArabic(minsToLastThird)}`;
  if (minsToPreMaghrib < minsToLastThird) {
    nextHint = isFriday
      ? `ساعة الجمعة خلال ${formatDurationArabic(minsToPreMaghrib)}`
      : `قُبيل المغرب خلال ${formatDurationArabic(minsToPreMaghrib)}`;
  }

  return {
    isActive: false,
    windowId: null,
    title: 'الوقت الذهبي للدعاء',
    subtitle: 'أدعية مأثورة جاهزة للذكر في كل وقت',
    remainingMinutes: null,
    nextHint,
    duas: isFriday ? FRIDAY_DUAS : ATHAN_IQAMA_DUAS,
  };
}

export interface GoldenHourDuaCardProps {
  prayerTimes?: PrayerTimes;
  onAddToTasbeeh?: (text: string) => void;
}

export const GoldenHourDuaCard: React.FC<GoldenHourDuaCardProps> = ({
  prayerTimes,
  onAddToTasbeeh,
}) => {
  const [now, setNow] = useState(() => new Date());
  const [duaIdx, setDuaIdx] = useState(0);
  const [copied, setCopied] = useState(false);
  const [added, setAdded] = useState(false);
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 30_000);
    return () => window.clearInterval(id);
  }, []);

  const state = useMemo(() => detectGoldenDuaWindow(now, prayerTimes), [now, prayerTimes]);
  const activeDua = state.duas[duaIdx % state.duas.length] || state.duas[0];
  const isOpen = state.isActive || expanded;

  const handleCopy = () => {
    try {
      if (navigator.clipboard) {
        void navigator.clipboard.writeText(activeDua);
        setCopied(true);
        window.setTimeout(() => setCopied(false), 1800);
      }
    } catch {
      // ignore clipboard errors
    }
  };

  const handleAdd = () => {
    if (!onAddToTasbeeh) return;
    onAddToTasbeeh(activeDua);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 2000);
  };

  return (
    <div
      className={`rounded-[var(--radius-card)] border transition-colors overflow-hidden ${
        state.isActive
          ? 'bg-gradient-to-l from-amber-500/12 via-surface-card to-emerald-500/8 border-gold/45'
          : 'bg-surface-card border-line'
      }`}
    >
      <button
        type="button"
        onClick={() => !state.isActive && setExpanded((v) => !v)}
        className={`w-full px-4 py-3 flex items-center justify-between gap-2.5 text-right ${
          state.isActive ? 'cursor-default' : 'cursor-pointer hover:bg-surface-raised/60 transition-colors'
        }`}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <div
            className={`w-8 h-8 rounded-[var(--radius-row)] border flex items-center justify-center shrink-0 ${
              state.isActive
                ? 'bg-gold/15 border-gold/40 text-gold-text'
                : 'bg-surface-raised border-line text-text-muted'
            }`}
          >
            <Sparkles className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <p
              className={`text-xs font-black truncate ${
                state.isActive ? 'text-gold-text' : 'text-text-primary'
              }`}
            >
              {state.title}
            </p>
            <p className="text-[11px] font-semibold text-text-secondary truncate">
              {state.isActive ? state.subtitle : state.nextHint}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {state.isActive && state.remainingMinutes !== null ? (
            <span className="text-[11px] font-black text-gold-text flex items-center gap-1 tabular-nums whitespace-nowrap">
              <Clock className="w-3.5 h-3.5 shrink-0" />
              <span>متبقي {formatDurationArabic(state.remainingMinutes)}</span>
            </span>
          ) : (
            <span className="text-text-muted">
              {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </span>
          )}
        </div>
      </button>

      {isOpen && (
        <div className="px-4 pb-3.5 pt-1 border-t border-line/60 space-y-3">
          <p className="text-sm font-bold text-text-primary leading-relaxed text-center py-1 select-text">
            {activeDua}
          </p>

          <div className="flex flex-wrap items-center justify-center gap-2">
            <button
              type="button"
              onClick={() => setDuaIdx((i) => (i + 1) % state.duas.length)}
              className="min-h-9 px-3 rounded-[var(--radius-row)] bg-surface-raised hover:bg-surface-page border border-line text-text-secondary hover:text-text-primary text-[11px] font-bold flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <RefreshCw className="w-3.5 h-3.5 shrink-0" />
              <span>دعاء آخر</span>
            </button>

            <button
              type="button"
              onClick={handleCopy}
              className="min-h-9 px-3 rounded-[var(--radius-row)] bg-surface-raised hover:bg-surface-page border border-line text-text-secondary hover:text-text-primary text-[11px] font-bold flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              {copied ? (
                <Check className="w-3.5 h-3.5 text-accent-text shrink-0" />
              ) : (
                <Copy className="w-3.5 h-3.5 shrink-0" />
              )}
              <span>{copied ? 'تم النسخ' : 'نسخ الدعاء'}</span>
            </button>

            {onAddToTasbeeh && (
              <button
                type="button"
                onClick={handleAdd}
                className="min-h-9 px-3 rounded-[var(--radius-row)] bg-accent/15 hover:bg-accent/25 border border-accent/30 text-accent-text text-[11px] font-black flex items-center gap-1.5 cursor-pointer transition-colors"
              >
                {added ? <Check className="w-3.5 h-3.5 shrink-0" /> : <Plus className="w-3.5 h-3.5 shrink-0" />}
                <span>{added ? 'أُضيف للمسبحة' : 'أضف للمسبحة'}</span>
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default GoldenHourDuaCard;
