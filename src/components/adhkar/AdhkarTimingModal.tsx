/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import {
  X,
  Sun,
  Moon,
  Clock,
  Check,
  Volume2,
  Sliders,
  Bell,
  BellOff,
  Settings,
} from 'lucide-react';
import { AlarmConfig, AlarmSoundType } from '../../types';
import { safeGetJSON, safeSetJSON } from '../../utils/storage';
import { NON_ATHAN_SOUND_OPTIONS } from '../alarms/alarmModalConstants';
import { toArabicNumbers } from '../../utils/hijri';
import ToggleSwitch from '../ui/ToggleSwitch';

interface AdhkarTimingModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialTab?: 'morning' | 'evening';
  setToastMessage?: (msg: string) => void;
}

export const AdhkarTimingModal: React.FC<AdhkarTimingModalProps> = ({
  isOpen,
  onClose,
  initialTab = 'morning',
  setToastMessage,
}) => {
  const [activeTab, setActiveTab] = useState<'morning' | 'evening'>(initialTab);

  // Morning State
  const [morningEnabled, setMorningEnabled] = useState(true);
  const [morningMode, setMorningMode] = useState<'fixed' | 'relative'>('relative');
  const [morningFixedTime, setMorningFixedTime] = useState('06:30');
  const [morningPrayer, setMorningPrayer] = useState<'Sunrise' | 'Fajr'>('Sunrise');
  const [morningOffset, setMorningOffset] = useState<number>(15);
  const [morningSound, setMorningSound] = useState<AlarmSoundType>('speech');

  // Evening State
  const [eveningEnabled, setEveningEnabled] = useState(true);
  const [eveningMode, setEveningMode] = useState<'fixed' | 'relative'>('relative');
  const [eveningFixedTime, setEveningFixedTime] = useState('16:45');
  const [eveningPrayer, setEveningPrayer] = useState<'Asr' | 'Maghrib'>('Asr');
  const [eveningOffset, setEveningOffset] = useState<number>(20);
  const [eveningSound, setEveningSound] = useState<AlarmSoundType>('speech');

  useEffect(() => {
    if (!isOpen) return;
    setActiveTab(initialTab);

    try {
      const customAlarms = safeGetJSON<AlarmConfig[]>('salah_custom_alarms', []);
      const settings = safeGetJSON<any>('salah_settings', null);

      const mAlarm = Array.isArray(customAlarms)
        ? customAlarms.find((a) => a.id === 'alarm_morning_adhkar' || (a.title && a.title.includes('الصباح')))
        : null;
      if (mAlarm) {
        setMorningEnabled(mAlarm.enabled !== false);
        const isFix =
          mAlarm.type === 'fixed' ||
          (Boolean(mAlarm.time) && (!mAlarm.prayers || mAlarm.prayers.length === 0));
        setMorningMode(isFix ? 'fixed' : 'relative');
        if (mAlarm.time) setMorningFixedTime(mAlarm.time);
        if (mAlarm.prayers && mAlarm.prayers.length > 0) {
          setMorningPrayer(mAlarm.prayers[0] === 'Fajr' ? 'Fajr' : 'Sunrise');
        }
        if (mAlarm.offsetMinutes !== undefined) setMorningOffset(mAlarm.offsetMinutes);
        if (mAlarm.soundType) setMorningSound(mAlarm.soundType);
      } else if (settings?.contextualAdhkar?.morningTime) {
        setMorningFixedTime(settings.contextualAdhkar.morningTime);
      }

      const eAlarm = Array.isArray(customAlarms)
        ? customAlarms.find((a) => a.id === 'alarm_evening_adhkar' || (a.title && a.title.includes('المساء')))
        : null;
      if (eAlarm) {
        setEveningEnabled(eAlarm.enabled !== false);
        const isFix =
          eAlarm.type === 'fixed' ||
          (Boolean(eAlarm.time) && (!eAlarm.prayers || eAlarm.prayers.length === 0));
        setEveningMode(isFix ? 'fixed' : 'relative');
        if (eAlarm.time) setEveningFixedTime(eAlarm.time);
        if (eAlarm.prayers && eAlarm.prayers.length > 0) {
          setEveningPrayer(eAlarm.prayers[0] === 'Maghrib' ? 'Maghrib' : 'Asr');
        }
        if (eAlarm.offsetMinutes !== undefined) setEveningOffset(eAlarm.offsetMinutes);
        if (eAlarm.soundType) setEveningSound(eAlarm.soundType);
      } else if (settings?.contextualAdhkar?.eveningTime) {
        setEveningFixedTime(settings.contextualAdhkar.eveningTime);
      }
    } catch (e) {
      console.warn('Error reading adhkar timing config:', e);
    }
  }, [isOpen, initialTab]);

  if (!isOpen) return null;

  const handleSave = () => {
    try {
      const customAlarms = safeGetJSON<AlarmConfig[]>('salah_custom_alarms', []);
      const updatedAlarms = Array.isArray(customAlarms) ? [...customAlarms] : [];

      const newMorningAlarm: AlarmConfig = {
        id: 'alarm_morning_adhkar',
        title: 'أذكار الصباح',
        enabled: morningEnabled,
        type: morningMode === 'fixed' ? 'fixed' : 'prayer_relative',
        time: morningMode === 'fixed' ? morningFixedTime : undefined,
        prayers: morningMode === 'relative' ? [morningPrayer] : undefined,
        relation: 'after',
        offsetMinutes: morningMode === 'relative' ? morningOffset : undefined,
        offsetUnit: 'minutes',
        days: [0, 1, 2, 3, 4, 5, 6],
        soundType: morningSound,
        notifyMode: 'both',
      };

      const newEveningAlarm: AlarmConfig = {
        id: 'alarm_evening_adhkar',
        title: 'أذكار المساء',
        enabled: eveningEnabled,
        type: eveningMode === 'fixed' ? 'fixed' : 'prayer_relative',
        time: eveningMode === 'fixed' ? eveningFixedTime : undefined,
        prayers: eveningMode === 'relative' ? [eveningPrayer] : undefined,
        relation: 'after',
        offsetMinutes: eveningMode === 'relative' ? eveningOffset : undefined,
        offsetUnit: 'minutes',
        days: [0, 1, 2, 3, 4, 5, 6],
        soundType: eveningSound,
        notifyMode: 'both',
      };

      const mIdx = updatedAlarms.findIndex(
        (a) => a.id === 'alarm_morning_adhkar' || (a.title && a.title.includes('الصباح') && a.id.startsWith('alarm_'))
      );
      if (mIdx >= 0) {
        updatedAlarms[mIdx] = newMorningAlarm;
      } else {
        updatedAlarms.push(newMorningAlarm);
      }

      const eIdx = updatedAlarms.findIndex(
        (a) => a.id === 'alarm_evening_adhkar' || (a.title && a.title.includes('المساء') && a.id.startsWith('alarm_'))
      );
      if (eIdx >= 0) {
        updatedAlarms[eIdx] = newEveningAlarm;
      } else {
        updatedAlarms.push(newEveningAlarm);
      }

      safeSetJSON('salah_custom_alarms', updatedAlarms);
      window.dispatchEvent(new CustomEvent('custom-alarms-changed', { detail: updatedAlarms }));

      const settings = safeGetJSON<any>('salah_settings', null);
      if (settings && typeof settings === 'object') {
        if (!settings.contextualAdhkar) {
          settings.contextualAdhkar = {};
        }
        settings.contextualAdhkar.morningTime = morningFixedTime;
        settings.contextualAdhkar.eveningTime = eveningFixedTime;
        settings.contextualAdhkar.enabled = morningEnabled || eveningEnabled;
        safeSetJSON('salah_settings', settings);
        window.dispatchEvent(new CustomEvent('smart-notifications-settings-changed', { detail: settings }));
      }

      const pushSettings = safeGetJSON<any>('salah_push_settings', null);
      if (pushSettings && typeof pushSettings === 'object') {
        pushSettings.morningTime = morningFixedTime;
        pushSettings.eveningTime = eveningFixedTime;
        pushSettings.adhkarMorning = morningEnabled;
        pushSettings.adhkarEvening = eveningEnabled;
        safeSetJSON('salah_push_settings', pushSettings);
      }

      if (setToastMessage) {
        setToastMessage('تم حفظ وتحديث مواعيد أذكار الصباح والمساء بنجاح');
      }
      onClose();
    } catch (err) {
      console.error('Failed to save adhkar timings:', err);
      if (setToastMessage) {
        setToastMessage('حدث خطأ أثناء حفظ الإعدادات.');
      }
    }
  };

  const handleOpenCanonicalNotifSettings = () => {
    onClose();
    window.dispatchEvent(
      new CustomEvent('change-settings-subtab', {
        detail: { subTab: 'smartNotifications' },
      })
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs"
      onClick={onClose}
      dir="rtl"
    >
      <div
        className="w-full max-w-lg bg-surface-card rounded-[var(--radius-card)] border border-line overflow-hidden flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-5 border-b border-line flex items-center justify-between bg-surface-raised">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-[var(--radius-row)] bg-gold/10 text-gold-text border border-gold/25 flex items-center justify-center shrink-0">
              <Clock className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h3 className="font-black text-text-primary text-base truncate">
                التحكم بمواعيد أذكار الصباح والمساء
              </h3>
              <p className="text-xs text-text-muted">
                تحديد أوقات التذكير والتنبيه الصوتي المناسب ليومك
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق"
            className="min-h-10 min-w-10 p-2 rounded-[var(--radius-row)] text-text-muted hover:text-text-primary hover:bg-surface-card transition-colors flex items-center justify-center cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Switcher */}
        <div className="p-3 bg-surface-raised/60 border-b border-line flex gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('morning')}
            className={`flex-1 min-h-11 py-2.5 px-4 rounded-[var(--radius-row)] font-black text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer border ${
              activeTab === 'morning'
                ? 'bg-gold text-white border-gold'
                : 'bg-surface-card text-text-secondary border-line hover:text-text-primary'
            }`}
          >
            <Sun className="w-4 h-4 shrink-0" />
            <span>أذكار الصباح</span>
            {morningEnabled ? <Bell className="w-3.5 h-3.5 shrink-0" /> : <BellOff className="w-3.5 h-3.5 shrink-0" />}
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('evening')}
            className={`flex-1 min-h-11 py-2.5 px-4 rounded-[var(--radius-row)] font-black text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer border ${
              activeTab === 'evening'
                ? 'bg-info text-white border-info'
                : 'bg-surface-card text-text-secondary border-line hover:text-text-primary'
            }`}
          >
            <Moon className="w-4 h-4 shrink-0" />
            <span>أذكار المساء</span>
            {eveningEnabled ? <Bell className="w-3.5 h-3.5 shrink-0" /> : <BellOff className="w-3.5 h-3.5 shrink-0" />}
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-5 overflow-y-auto space-y-5 text-right">
          {activeTab === 'morning' ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-3 p-3.5 rounded-[var(--radius-row)] bg-surface-raised border border-line">
                <div className="space-y-0.5">
                  <h4 className="text-xs font-black text-text-primary">تفعيل تنبيه أذكار الصباح</h4>
                  <p className="text-[11px] text-text-secondary">
                    استلام تنبيه يومي بالموعد المحدد لبدء اليوم بذكر الله
                  </p>
                </div>
                <ToggleSwitch
                  checked={morningEnabled}
                  onChange={setMorningEnabled}
                  activeColor="bg-gold"
                  ariaLabel="تفعيل تنبيه أذكار الصباح"
                />
              </div>

              {morningEnabled && (
                <>
                  <div className="space-y-2">
                    <label className="text-xs font-black text-text-primary flex items-center gap-1.5">
                      <Sliders className="w-3.5 h-3.5 text-gold-text shrink-0" />
                      <span>طريقة تحديد موعد التنبيه:</span>
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setMorningMode('relative')}
                        className={`min-h-11 p-3 rounded-[var(--radius-row)] border text-xs font-bold text-center transition-colors cursor-pointer ${
                          morningMode === 'relative'
                            ? 'bg-gold/10 border-gold text-gold-text'
                            : 'bg-surface-raised border-line text-text-secondary'
                        }`}
                      >
                        <span>مرتبط بموعد الصلاة</span>
                        <span className="block text-[10px] text-text-muted mt-0.5">
                          (بعد الشروق أو الفجر)
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setMorningMode('fixed')}
                        className={`min-h-11 p-3 rounded-[var(--radius-row)] border text-xs font-bold text-center transition-colors cursor-pointer ${
                          morningMode === 'fixed'
                            ? 'bg-gold/10 border-gold text-gold-text'
                            : 'bg-surface-raised border-line text-text-secondary'
                        }`}
                      >
                        <span>ساعة محددة ثابتة</span>
                        <span className="block text-[10px] text-text-muted mt-0.5">
                          (مثل {toArabicNumbers('06:30')} ص)
                        </span>
                      </button>
                    </div>
                  </div>

                  {morningMode === 'relative' ? (
                    <div className="p-4 rounded-[var(--radius-row)] bg-surface-raised border border-line space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <label className="text-xs font-bold text-text-secondary">الارتباط بموعد:</label>
                        <select
                          value={morningPrayer}
                          onChange={(e) => setMorningPrayer(e.target.value as 'Sunrise' | 'Fajr')}
                          className="min-h-10 p-2 rounded-[var(--radius-row)] border border-line bg-surface-card text-xs font-black text-gold-text outline-none"
                        >
                          <option value="Sunrise">شروق الشمس (المستحب)</option>
                          <option value="Fajr">صلاة الفجر مباشرة</option>
                        </select>
                      </div>

                      <div className="flex items-center justify-between gap-2">
                        <label className="text-xs font-bold text-text-secondary">التنبيه بعد الموعد بـ:</label>
                        <div className="flex items-center gap-2">
                          <input
                            type="number"
                            min="0"
                            max="120"
                            step="5"
                            value={morningOffset}
                            onChange={(e) => setMorningOffset(Math.max(0, parseInt(e.target.value, 10) || 0))}
                            className="w-16 min-h-10 p-2 rounded-[var(--radius-row)] border border-line bg-surface-card text-xs font-black text-center text-text-primary tabular-nums"
                          />
                          <span className="text-xs font-bold text-text-muted">دقيقة</span>
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {[5, 10, 15, 20, 30].map((mins) => (
                          <button
                            key={`m_off_${mins}`}
                            type="button"
                            onClick={() => setMorningOffset(mins)}
                            className={`min-h-9 px-3 py-1 rounded-[var(--radius-row)] text-xs font-bold border transition-colors cursor-pointer tabular-nums ${
                              morningOffset === mins
                                ? 'bg-gold text-white border-gold font-black'
                                : 'bg-surface-card text-text-secondary border-line'
                            }`}
                          >
                            +{toArabicNumbers(mins)} دقيقة
                          </button>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div className="p-4 rounded-[var(--radius-row)] bg-surface-raised border border-line space-y-2">
                      <label className="text-xs font-bold text-text-secondary">تحديد الساعة والدقيقة:</label>
                      <input
                        type="time"
                        value={morningFixedTime}
                        onChange={(e) => setMorningFixedTime(e.target.value)}
                        className="w-full min-h-11 p-3 rounded-[var(--radius-row)] border border-line bg-surface-card text-base font-black text-text-primary text-center outline-none focus:border-gold tabular-nums"
                      />
                    </div>
                  )}

                  <div className="space-y-1.5">
                    <label className="text-xs font-black text-text-primary flex items-center gap-1.5">
                      <Volume2 className="w-3.5 h-3.5 text-gold-text shrink-0" />
                      <span>صوت التنبيه:</span>
                    </label>
                    <select
                      value={morningSound}
                      onChange={(e) => setMorningSound(e.target.value as AlarmSoundType)}
                      className="w-full min-h-11 p-2.5 rounded-[var(--radius-row)] border border-line bg-surface-raised text-xs font-bold text-text-primary outline-none"
                    >
                      {NON_ATHAN_SOUND_OPTIONS.map((opt) => (
                        <option key={opt.type} value={opt.type}>
                          {opt.label} - ({opt.desc})
                        </option>
                      ))}
                    </select>
                  </div>
                </>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-3 p-3.5 rounded-[var(--radius-row)] bg-surface-raised border border-line">
                <div className="space-y-0.5">
                  <h4 className="text-xs font-black text-text-primary">تفعيل تنبيه أذكار المساء</h4>
                  <p className="text-[11px] text-text-secondary">
                    استلام تنبيه يومي لتحصين النفس في المساء والليل
                  </p>
                </div>
                <ToggleSwitch
                  checked={eveningEnabled}
                  onChange={setEveningEnabled}
                  activeColor="bg-info"
                  ariaLabel="تفعيل تنبيه أذكار المساء"
                />
              </div>

              {eveningEnabled && (
                <>
                  <div className="space-y-2">
                    <label className="text-xs font-black text-text-primary flex items-center gap-1.5">
                      <Sliders className="w-3.5 h-3.5 text-info shrink-0" />
                      <span>طريقة تحديد موعد التنبيه:</span>
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setEveningMode('relative')}
                        className={`min-h-11 p-3 rounded-[var(--radius-row)] border text-xs font-bold text-center transition-colors cursor-pointer ${
                          eveningMode === 'relative'
                            ? 'bg-info/10 border-info text-info'
                            : 'bg-surface-raised border-line text-text-secondary'
                        }`}
                      >
                        <span>مرتبط بموعد الصلاة</span>
                        <span className="block text-[10px] text-text-muted mt-0.5">
                          (بعد صلاة العصر أو المغرب)
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setEveningMode('fixed')}
                        className={`min-h-11 p-3 rounded-[var(--radius-row)] border text-xs font-bold text-center transition-colors cursor-pointer ${
                          eveningMode === 'fixed'
                            ? 'bg-info/10 border-info text-info'
                            : 'bg-surface-raised border-line text-text-secondary'
                        }`}
                      >
                        <span>ساعة محددة ثابتة</span>
                        <span className="block text-[10px] text-text-muted mt-0.5">
                          (مثل {toArabicNumbers('16:45')} م)
                        </span>
                      </button>
                    </div>
                  </div>

                  {eveningMode === 'relative' ? (
                    <div className="p-4 rounded-[var(--radius-row)] bg-surface-raised border border-line space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <label className="text-xs font-bold text-text-secondary">الارتباط بموعد:</label>
                        <select
                          value={eveningPrayer}
                          onChange={(e) => setEveningPrayer(e.target.value as 'Asr' | 'Maghrib')}
                          className="min-h-10 p-2 rounded-[var(--radius-row)] border border-line bg-surface-card text-xs font-black text-info outline-none"
                        >
                          <option value="Asr">صلاة العصر (المستحب شرعاً)</option>
                          <option value="Maghrib">صلاة المغرب</option>
                        </select>
                      </div>

                      <div className="flex items-center justify-between gap-2">
                        <label className="text-xs font-bold text-text-secondary">التنبيه بعد الصلاة بـ:</label>
                        <div className="flex items-center gap-2">
                          <input
                            type="number"
                            min="0"
                            max="120"
                            step="5"
                            value={eveningOffset}
                            onChange={(e) => setEveningOffset(Math.max(0, parseInt(e.target.value, 10) || 0))}
                            className="w-16 min-h-10 p-2 rounded-[var(--radius-row)] border border-line bg-surface-card text-xs font-black text-center text-text-primary tabular-nums"
                          />
                          <span className="text-xs font-bold text-text-muted">دقيقة</span>
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {[5, 10, 15, 20, 30].map((mins) => (
                          <button
                            key={`e_off_${mins}`}
                            type="button"
                            onClick={() => setEveningOffset(mins)}
                            className={`min-h-9 px-3 py-1 rounded-[var(--radius-row)] text-xs font-bold border transition-colors cursor-pointer tabular-nums ${
                              eveningOffset === mins
                                ? 'bg-info text-white border-info font-black'
                                : 'bg-surface-card text-text-secondary border-line'
                            }`}
                          >
                            +{toArabicNumbers(mins)} دقيقة
                          </button>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div className="p-4 rounded-[var(--radius-row)] bg-surface-raised border border-line space-y-2">
                      <label className="text-xs font-bold text-text-secondary">تحديد الساعة والدقيقة:</label>
                      <input
                        type="time"
                        value={eveningFixedTime}
                        onChange={(e) => setEveningFixedTime(e.target.value)}
                        className="w-full min-h-11 p-3 rounded-[var(--radius-row)] border border-line bg-surface-card text-base font-black text-text-primary text-center outline-none focus:border-info tabular-nums"
                      />
                    </div>
                  )}

                  <div className="space-y-1.5">
                    <label className="text-xs font-black text-text-primary flex items-center gap-1.5">
                      <Volume2 className="w-3.5 h-3.5 text-info shrink-0" />
                      <span>صوت التنبيه:</span>
                    </label>
                    <select
                      value={eveningSound}
                      onChange={(e) => setEveningSound(e.target.value as AlarmSoundType)}
                      className="w-full min-h-11 p-2.5 rounded-[var(--radius-row)] border border-line bg-surface-raised text-xs font-bold text-text-primary outline-none"
                    >
                      {NON_ATHAN_SOUND_OPTIONS.map((opt) => (
                        <option key={opt.type} value={opt.type}>
                          {opt.label} - ({opt.desc})
                        </option>
                      ))}
                    </select>
                  </div>
                </>
              )}
            </div>
          )}

          <button
            type="button"
            onClick={handleOpenCanonicalNotifSettings}
            className="w-full min-h-10 py-2 px-3 rounded-[var(--radius-row)] bg-surface-raised hover:bg-surface-page border border-line text-xs font-bold text-text-secondary hover:text-text-primary flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
          >
            <Settings className="w-3.5 h-3.5 shrink-0" />
            <span>فتح الإعدادات الشاملة للإشعارات الذكية</span>
          </button>
        </div>

        {/* Footer Actions */}
        <div className="p-4 border-t border-line bg-surface-raised flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onClose}
            className="min-h-11 py-2.5 px-5 rounded-[var(--radius-row)] border border-line bg-surface-card text-text-secondary hover:text-text-primary text-xs font-bold hover:bg-surface-page transition-colors cursor-pointer"
          >
            إلغاء
          </button>

          <button
            type="button"
            onClick={handleSave}
            className="min-h-11 py-2.5 px-5 rounded-[var(--radius-row)] bg-accent hover:bg-accent/90 text-white text-xs font-black flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Check className="w-4 h-4 shrink-0" />
            <span>حفظ المواعيد وتفعيل التنبيهات</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default AdhkarTimingModal;
