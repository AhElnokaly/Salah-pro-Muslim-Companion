/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Check, X, Moon, Plane, Sparkles } from 'lucide-react';
import { PrayerLog, VoluntaryPrayerLog } from '../types';
import { toArabicNumbers, getHijriDate } from '../utils/hijri';
import { formatDateKey } from '../utils/prayerDayBoundary';
import { calculatePrayerTimes, parseTimeToMinutes, getTimezoneOffsetForLocation } from '../utils/prayerCalc';
import { safeGetJSON } from '../utils/storage';
import { updateNafilah } from '../domain/worshipLogging';

export interface NightPrayersQuickLogModalProps {
  isOpen: boolean;
  onClose: () => void;
  dateStr?: string;
  prayerLogs: Record<string, Record<string, PrayerLog>>;
  setPrayerLogs: React.Dispatch<React.SetStateAction<Record<string, Record<string, PrayerLog>>>>;
  voluntaryPrayerLogs?: VoluntaryPrayerLog[];
  setVoluntaryPrayerLogs?: React.Dispatch<React.SetStateAction<VoluntaryPrayerLog[]>>;
  onSuccess?: (msg: string) => void;
}

export const NightPrayersQuickLogModal: React.FC<NightPrayersQuickLogModalProps> = ({
  isOpen,
  onClose,
  dateStr = formatDateKey(new Date()),
  prayerLogs,
  setPrayerLogs,
  voluntaryPrayerLogs = [] as VoluntaryPrayerLog[],
  setVoluntaryPrayerLogs,
  onSuccess
}) => {
  const [qiyamEnabled, setQiyamEnabled] = useState<boolean>(false);
  const [qiyamRakaat, setQiyamRakaat] = useState<number>(2);
  const [shafiEnabled, setShafiEnabled] = useState<boolean>(false);
  const [witrEnabled, setWitrEnabled] = useState<boolean>(false);
  const [witrRakaat, setWitrRakaat] = useState<number>(1);
  const [taraweehEnabled, setTaraweehEnabled] = useState<boolean>(false);
  const [taraweehRakaat, setTaraweehRakaat] = useState<number>(8);
  const [allowTravelOverride, setAllowTravelOverride] = useState<boolean>(false);

  const hijri = getHijriDate();

  useEffect(() => {
    if (isOpen) {
      const qiyamLog = voluntaryPrayerLogs.find(l => l.appPrayerDay === dateStr && l.type === 'qiyam') || (prayerLogs[dateStr]?.['Qiyam']?.status === 'A' ? { rakaat: prayerLogs[dateStr]?.['Qiyam']?.extraRakahs } : undefined);
      const shafiLog = voluntaryPrayerLogs.find(l => l.appPrayerDay === dateStr && l.type === 'shafi');
      const witrLog = voluntaryPrayerLogs.find(l => l.appPrayerDay === dateStr && l.type === 'witr') || (prayerLogs[dateStr]?.['Witr']?.status === 'A' ? { rakaat: prayerLogs[dateStr]?.['Witr']?.extraRakahs } : undefined);
      const taraweehLog = voluntaryPrayerLogs.find(l => l.appPrayerDay === dateStr && l.type === 'taraweeh');

      setQiyamEnabled(Boolean(qiyamLog));
      setQiyamRakaat(qiyamLog?.rakaat || 2);

      setShafiEnabled(Boolean(shafiLog));

      setWitrEnabled(Boolean(witrLog));
      setWitrRakaat(witrLog?.rakaat || 1);

      setTaraweehEnabled(Boolean(taraweehLog));
      setTaraweehRakaat(taraweehLog?.rakaat || 8);
    } else {
      setAllowTravelOverride(false);
    }
  }, [isOpen, dateStr, prayerLogs, voluntaryPrayerLogs]);

  if (!isOpen) return null;

  // Check if current time is before Isha on today's date
  const isToday = dateStr === formatDateKey(new Date());
  let isBeforeIsha = false;

  if (isToday) {
    const parsed = safeGetJSON<Record<string, any>>('salah_settings', {});
    let lat = 30.0444, lng = 31.2357, calcMethod = 'Egypt', madhab: 'standard' | 'hanafi' = 'standard', offsets = {}, timezoneId: string | undefined;
    if (parsed.latitude) lat = parsed.latitude;
    if (parsed.longitude) lng = parsed.longitude;
    if (parsed.calcMethod) calcMethod = parsed.calcMethod;
    if (parsed.madhab) madhab = parsed.madhab;
    if (parsed.prayerOffsets) offsets = parsed.prayerOffsets;
    if (parsed.timezoneId) timezoneId = parsed.timezoneId;
    const now = new Date();
    const tzOffset = getTimezoneOffsetForLocation(now, timezoneId);
    const times = calculatePrayerTimes(now, lat, lng, tzOffset, calcMethod, madhab, offsets);
    const fajrMins = parseTimeToMinutes(times.Fajr);
    const ishaMins = parseTimeToMinutes(times.Isha);
    const nowMins = now.getHours() * 60 + now.getMinutes();
    if (nowMins >= fajrMins && nowMins < ishaMins) {
      isBeforeIsha = true;
    }
  }

  if (isBeforeIsha && !allowTravelOverride) {
    return (
      <div className="fixed inset-0 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4 z-50" dir="rtl">
        <div
          role="dialog"
          aria-modal="true"
          aria-label="تنبيه وقت صلاة العشاء والصلوات الليلية"
          className="bg-surface-card w-full max-w-sm rounded-[var(--radius-card)] p-6 border border-line shadow-2xl text-center space-y-4"
        >
          <div className="w-14 h-14 bg-gold/15 text-gold-text border border-gold/25 rounded-full flex items-center justify-center mx-auto">
            <Plane className="w-6 h-6" />
          </div>
          <div className="space-y-1.5">
            <h3 className="text-base font-black text-text-primary">
              لم يحن وقت صلاة العشاء بعد
            </h3>
            <p className="text-xs text-text-secondary leading-relaxed font-semibold">
              مواقيت الصلاة محددة شرعاً بمواعيد فلكية دقيقة لموقعك الحالي. لا يصح شرعاً أداء الصلاة أو تسجيلها قبل دخول وقتها إلا في حالات السفر (الجمع والقصر).
            </p>
          </div>
          
          <div className="flex flex-col gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="w-full py-2.5 min-h-[40px] bg-surface-raised hover:bg-surface-page border border-line text-text-primary font-extrabold rounded-[var(--radius-row)] text-xs transition-all cursor-pointer"
            >
              حسناً، سأسجلها في وقتها
            </button>
            <button
              type="button"
              onClick={() => setAllowTravelOverride(true)}
              className="w-full py-2.5 min-h-[40px] bg-info/10 hover:bg-info/20 text-info font-bold rounded-[var(--radius-row)] text-xs transition-all cursor-pointer border border-info/30"
            >
              أنا في سفر (رخصة الجمع والقصر)
            </button>
          </div>
        </div>
      </div>
    );
  }

  const handleSave = () => {
    const todayStr = formatDateKey(new Date());
    const actions: Array<{ type: 'Qiyam' | 'shafi' | 'Witr' | 'taraweeh'; rakahs: number }> = [
      { type: 'Qiyam', rakahs: qiyamEnabled ? qiyamRakaat : 0 },
      { type: 'shafi', rakahs: shafiEnabled ? 2 : 0 },
      { type: 'Witr', rakahs: witrEnabled ? witrRakaat : 0 },
      { type: 'taraweeh', rakahs: taraweehEnabled && hijri.month === 9 ? taraweehRakaat : 0 },
    ];

    const applyAll = (initialState: {
      prayerLogs: Record<string, Record<string, PrayerLog>>;
      voluntaryPrayerLogs: VoluntaryPrayerLog[];
    }) => {
      let state = initialState;
      for (const act of actions) {
        const res = updateNafilah(state, dateStr, {
          type: act.type,
          rakahs: act.rakahs,
          todayStr,
        });
        if (!res.ok) return null;
        state = {
          prayerLogs: res.state.prayerLogs,
          voluntaryPrayerLogs: res.state.voluntaryPrayerLogs ?? state.voluntaryPrayerLogs,
        };
      }
      return state;
    };

    const check = applyAll({ prayerLogs, voluntaryPrayerLogs });
    if (!check) return;

    setPrayerLogs(prev => applyAll({ prayerLogs: prev, voluntaryPrayerLogs })?.prayerLogs ?? prev);

    if (setVoluntaryPrayerLogs) {
      setVoluntaryPrayerLogs(
        prevVol => applyAll({ prayerLogs, voluntaryPrayerLogs: prevVol })?.voluntaryPrayerLogs ?? prevVol
      );
    }

    const msg = 'تم حفظ صلوات الليل بنجاح.';
    if (onSuccess) onSuccess(msg);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-xs z-50 flex items-end sm:items-center justify-center p-0 sm:p-4" dir="rtl">
      <div
        role="dialog"
        aria-modal="true"
        aria-label="نافذة تسجيل صلوات الليل والتهجد"
        className="bg-surface-card w-full max-w-md rounded-t-[var(--radius-card)] sm:rounded-[var(--radius-card)] p-5 border border-line shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto"
      >
        <div className="flex items-center justify-between border-b border-line pb-3 gap-2">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-[var(--radius-row)] bg-info/15 text-info flex items-center justify-center shrink-0">
              <Moon className="w-4.5 h-4.5" />
            </div>
            <div>
              <h3 className="text-sm font-black text-text-primary">صلوات الليل والتهجد</h3>
              <span className="text-[10px] text-text-muted font-bold block">تُنسب لليوم الصلاتي الحالي (حتى الفجر)</span>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-[var(--radius-row)] bg-surface-raised border border-line text-text-muted hover:text-text-primary transition-all cursor-pointer flex items-center justify-center shrink-0"
            aria-label="إغلاق نافذة تسجيل صلوات الليل والتهجد"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-3">
          {/* 1. Qiyam al-Layl */}
          <div className="p-3 bg-surface-raised rounded-[var(--radius-row)] border border-line space-y-2.5">
            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={qiyamEnabled}
                  onChange={(e) => setQiyamEnabled(e.target.checked)}
                  className="w-4 h-4 accent-sky-400 rounded-md cursor-pointer"
                />
                <span className="text-xs font-black text-text-primary">قيام الليل والتهجد</span>
              </label>
              {qiyamEnabled && (
                <span className="text-[11px] font-mono font-black text-info">
                  {toArabicNumbers(qiyamRakaat)} ركعة
                </span>
              )}
            </div>

            {qiyamEnabled && (
              <div className="grid grid-cols-4 gap-1.5 pt-1">
                {[2, 4, 8, 12].map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setQiyamRakaat(r)}
                    aria-label={`تحديد ${r} ركعات لقيام الليل`}
                    className={`py-2 min-h-[36px] text-[10px] font-black rounded-lg border transition-all cursor-pointer whitespace-nowrap ${
                      qiyamRakaat === r
                        ? 'bg-info text-surface-page border-info'
                        : 'bg-surface-card border-line text-text-secondary hover:text-text-primary'
                    }`}
                  >
                    {toArabicNumbers(r)} ركعات
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* 2. Shafi */}
          <div className="p-3 bg-surface-raised rounded-[var(--radius-row)] border border-line flex items-center justify-between">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={shafiEnabled}
                onChange={(e) => setShafiEnabled(e.target.checked)}
                className="w-4 h-4 accent-emerald-500 rounded-md cursor-pointer"
              />
              <span className="text-xs font-black text-text-primary">صلاة الشفع (ركعتان)</span>
            </label>
            <span className="text-[10px] font-bold text-text-muted">سنة مؤكدة</span>
          </div>

          {/* 3. Witr */}
          <div className="p-3 bg-surface-raised rounded-[var(--radius-row)] border border-line space-y-2.5">
            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={witrEnabled}
                  onChange={(e) => setWitrEnabled(e.target.checked)}
                  className="w-4 h-4 accent-emerald-500 rounded-md cursor-pointer"
                />
                <span className="text-xs font-black text-text-primary">صلاة الوتر</span>
              </label>
              {witrEnabled && (
                <span className="text-[11px] font-mono font-black text-accent-text">
                  {toArabicNumbers(witrRakaat)} ركعة
                </span>
              )}
            </div>

            {witrEnabled && (
              <div className="grid grid-cols-3 gap-1.5 pt-1">
                {[1, 3, 5].map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setWitrRakaat(r)}
                    aria-label={`تحديد ${r} ركعة لصلاة الوتر`}
                    className={`py-2 min-h-[36px] text-[10px] font-black rounded-lg border transition-all cursor-pointer whitespace-nowrap ${
                      witrRakaat === r
                        ? 'bg-accent text-white border-accent'
                        : 'bg-surface-card border-line text-text-secondary hover:text-text-primary'
                    }`}
                  >
                    {toArabicNumbers(r)} {r === 1 ? 'ركعة' : 'ركعات'}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* 4. Taraweeh (Ramadan Only) */}
          {hijri.month === 9 && (
            <div className="p-3 bg-accent/10 rounded-[var(--radius-row)] border border-accent/25 space-y-2.5">
              <div className="flex items-center justify-between">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={taraweehEnabled}
                    onChange={(e) => setTaraweehEnabled(e.target.checked)}
                    className="w-4 h-4 accent-emerald-500 rounded-md cursor-pointer"
                  />
                  <span className="text-xs font-black text-accent-text flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 shrink-0" />
                    <span>صلاة التراويح (شهر رمضان المبارك)</span>
                  </span>
                </label>
                {taraweehEnabled && (
                  <span className="text-[11px] font-mono font-black text-accent-text">
                    {toArabicNumbers(taraweehRakaat)} ركعة
                  </span>
                )}
              </div>

              {taraweehEnabled && (
                <div className="grid grid-cols-2 gap-2 pt-1">
                  {[8, 20].map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => setTaraweehRakaat(r)}
                      aria-label={`تحديد ${r} ركعة لصلاة التراويح`}
                      className={`py-2 min-h-[36px] text-[10px] font-black rounded-lg border transition-all cursor-pointer whitespace-nowrap ${
                        taraweehRakaat === r
                          ? 'bg-accent text-white border-accent'
                          : 'bg-surface-card border-line text-text-secondary hover:text-text-primary'
                      }`}
                    >
                      {toArabicNumbers(r)} ركعة
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        <div className="pt-1">
          <button
            type="button"
            onClick={handleSave}
            className="w-full py-3 min-h-[44px] bg-accent hover:opacity-90 text-white font-black text-xs sm:text-sm rounded-[var(--radius-row)] cursor-pointer transition-opacity flex items-center justify-center gap-2 shadow-sm"
          >
            <Check className="w-4 h-4 shrink-0" />
            <span>حفظ صلوات الليل</span>
          </button>
        </div>
      </div>
    </div>
  );
};
