import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import {
  VolumeX,
  Volume2,
  BellOff,
  Clock,
  Shield,
  AlertTriangle,
  Settings2,
  PhoneCall,
  Sparkles,
  Zap,
} from 'lucide-react';
import { KhushuModeType } from '../services/khushuModePlugin';
import { KhushuSettings } from '../domain/khushu/khushuTypes';
import { buildIqamaOptions, clampIqamaOffset, getDefaultIqamaOffset } from '../domain/khushu/khushuFlowUtils';
import { toArabicNumbers } from '../utils/hijri';
import { KhushuPermissionOnboardingModal } from './khushu/KhushuPermissionOnboardingModal';
import {
  PENDING_MANUAL_RESTORE_BUTTON_LABEL,
  shouldShowPendingManualRestore,
} from '../hooks/useKhushuMode';
import ToggleSwitch from './ui/ToggleSwitch';

interface KhushuModeSheetProps {
  isOpen: boolean;
  onClose: () => void;
  isActive: boolean;
  currentMode: KhushuModeType;
  currentDuration: number;
  remainingSeconds: number;
  hasPermission: boolean;
  pendingManualRestore?: boolean;
  settings: KhushuSettings;
  onUpdateSettings: (newSettings: Partial<KhushuSettings>) => void;
  onActivate: (durationMinutes: number, mode?: KhushuModeType) => Promise<boolean>;
  onDeactivate: () => Promise<boolean>;
  onRequestPermission: () => Promise<void>;
}

const DURATIONS = [
  { minutes: 15, label: '١٥ دقيقة' },
  { minutes: 20, label: '٢٠ دقيقة' },
  { minutes: 30, label: '٣٠ دقيقة' },
  { minutes: 45, label: '٤٥ دقيقة' },
  { minutes: 60, label: 'ساعة كاملة' },
];

export const KhushuModeSheet: React.FC<KhushuModeSheetProps> = ({
  isOpen,
  onClose,
  isActive,
  currentMode,
  remainingSeconds,
  hasPermission,
  pendingManualRestore = false,
  settings,
  onUpdateSettings,
  onActivate,
  onDeactivate,
  onRequestPermission,
}) => {
  const [selectedDuration, setSelectedDuration] = useState(settings.defaultDurationMinutes || 15);
  const [selectedMode, setSelectedMode] = useState<KhushuModeType>(settings.preferredMode || 'silent');
  const [activeTab, setActiveTab] = useState<'quick' | 'settings'>('quick');
  const [showPermissionModal, setShowPermissionModal] = useState(false);

  if (!isOpen) return null;

  const handleActivate = async () => {
    if (selectedMode === 'dnd' && !hasPermission) {
      setShowPermissionModal(true);
      return;
    }
    const success = await onActivate(selectedDuration, selectedMode);
    if (success) onClose();
  };

  const mins = Math.floor(remainingSeconds / 60);
  const secs = remainingSeconds % 60;
  const timeFormatted = `${toArabicNumbers(mins)}:${toArabicNumbers(secs < 10 ? `0${secs}` : secs)}`;

  const sheetContent = (
    <div
      id="khushu-sheet-backdrop"
      className="fixed inset-0 z-[60] bg-black/70 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={onClose}
      dir="rtl"
    >
      <div
        id="khushu-sheet-content"
        className="w-full max-w-lg bg-surface-card border border-line rounded-t-3xl sm:rounded-[var(--radius-card)] p-5 sm:p-6 text-text-primary max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-[var(--radius-row)] bg-accent/10 border border-accent/25 flex items-center justify-center text-accent-text shrink-0">
              <Shield className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h3 className="text-base font-bold text-text-primary flex items-center gap-1.5">
                <span>وضع الخشوع للصلاة</span>
                <Sparkles className="w-3.5 h-3.5 text-gold-text shrink-0" />
              </h3>
              <p className="text-xs text-text-muted mt-0.5">
                كتم ذكي وتلقائي مع استعادة مضمونة للصوت
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1 bg-surface-raised p-1 rounded-[var(--radius-row)] border border-line shrink-0">
            <button
              type="button"
              id="tab-quick-khushu"
              onClick={() => setActiveTab('quick')}
              className={`min-h-9 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                activeTab === 'quick'
                  ? 'bg-accent text-white'
                  : 'text-text-secondary hover:text-text-primary'
              }`}
            >
              التحكم
            </button>
            <button
              type="button"
              id="tab-settings-khushu"
              onClick={() => setActiveTab('settings')}
              className={`min-h-9 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                activeTab === 'settings'
                  ? 'bg-accent text-white'
                  : 'text-text-secondary hover:text-text-primary'
              }`}
            >
              <Settings2 className="w-3.5 h-3.5 shrink-0" />
              <span>التخصيص</span>
            </button>
          </div>
        </div>

        {/* Tab 1: Quick Control */}
        {activeTab === 'quick' && (
          <div className="space-y-4">
            {isActive ? (
              <div className="bg-accent/10 border border-accent/30 rounded-[var(--radius-card)] p-5 text-center space-y-3">
                <div className="text-accent-text text-sm font-bold">
                  وضع الخشوع مفعّل حالياً ({currentMode === 'dnd' ? 'عدم الإزعاج' : 'الوضع الصامت'})
                </div>
                <div className="text-4xl font-black text-accent-text tabular-nums">
                  {timeFormatted}
                </div>
                <p className="text-xs text-text-secondary">
                  سيتم إعادة تفعيل الصوت تلقائياً بعد انتهاء الوقت
                </p>
                <button
                  type="button"
                  id="btn-deactivate-khushu"
                  onClick={onDeactivate}
                  className="w-full min-h-11 py-3 rounded-[var(--radius-row)] bg-danger/10 hover:bg-danger/20 border border-danger/30 text-danger text-xs font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <Volume2 className="w-4 h-4 shrink-0" />
                  <span>إنهاء الوضع واستعادة الصوت الآن</span>
                </button>
              </div>
            ) : (
              <>
                {shouldShowPendingManualRestore(isActive, pendingManualRestore) && (
                  <div className="bg-danger/10 border border-danger/35 rounded-[var(--radius-card)] p-4 space-y-3">
                    <div className="flex items-start gap-2.5 text-danger">
                      <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                      <div className="space-y-0.5">
                        <div className="text-xs font-bold">لم تكتمل استعادة صوت الموبايل</div>
                        <p className="text-[11px] text-text-secondary">
                          فشلت محاولة الاستعادة السابقة. اضغط أدناه لإعادة صوت الموبايل الآن.
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      id="btn-restore-pending-khushu"
                      onClick={onDeactivate}
                      className="w-full min-h-11 py-3 rounded-[var(--radius-row)] bg-danger/15 hover:bg-danger/25 border border-danger/35 text-danger text-xs font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer"
                    >
                      <Volume2 className="w-4 h-4 shrink-0" />
                      <span>{PENDING_MANUAL_RESTORE_BUTTON_LABEL}</span>
                    </button>
                  </div>
                )}

                <div>
                  <label className="text-xs text-text-secondary font-bold block mb-2">
                    اختر نمط الكتم المفضل
                  </label>
                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => setSelectedMode('silent')}
                      className={`min-h-11 p-3 rounded-[var(--radius-row)] border text-right transition-colors flex items-center gap-3 cursor-pointer ${
                        selectedMode === 'silent'
                          ? 'bg-accent/10 border-accent text-accent-text'
                          : 'bg-surface-raised border-line text-text-secondary hover:border-text-muted'
                      }`}
                    >
                      <VolumeX className="w-5 h-5 shrink-0" />
                      <div>
                        <div className="text-xs font-bold text-text-primary">الوضع الصامت</div>
                        <div className="text-[11px] text-text-muted">كتم الرنين والاهتزاز</div>
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedMode('dnd')}
                      className={`min-h-11 p-3 rounded-[var(--radius-row)] border text-right transition-colors flex items-center gap-3 cursor-pointer ${
                        selectedMode === 'dnd'
                          ? 'bg-accent/10 border-accent text-accent-text'
                          : 'bg-surface-raised border-line text-text-secondary hover:border-text-muted'
                      }`}
                    >
                      <BellOff className="w-5 h-5 shrink-0" />
                      <div>
                        <div className="text-xs font-bold text-text-primary">عدم الإزعاج</div>
                        <div className="text-[11px] text-text-muted">كتم الإشعارات (تبقى الإنذارات)</div>
                      </div>
                    </button>
                  </div>
                </div>

                <div>
                  <label className="text-xs text-text-secondary font-bold block mb-2">
                    مدة الخشوع (الوقت المقدر للصلاة)
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {DURATIONS.map((dur) => (
                      <button
                        key={dur.minutes}
                        type="button"
                        onClick={() => setSelectedDuration(dur.minutes)}
                        className={`min-h-11 py-2.5 px-2 rounded-[var(--radius-row)] border text-center text-xs font-bold transition-colors cursor-pointer ${
                          selectedDuration === dur.minutes
                            ? 'bg-accent border-accent text-white'
                            : 'bg-surface-raised border-line text-text-secondary hover:text-text-primary'
                        }`}
                      >
                        {dur.label}
                      </button>
                    ))}
                  </div>
                </div>

                {selectedMode === 'dnd' && !hasPermission && (
                  <div className="bg-gold/10 border border-gold/25 rounded-[var(--radius-row)] p-3.5 flex items-start gap-2.5 text-xs text-gold-text">
                    <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                    <div className="flex-1">
                      <span>يتطلب وضع عدم الإزعاج إذناً خاصاً من النظام.</span>
                      <button
                        type="button"
                        onClick={() => setShowPermissionModal(true)}
                        className="block mt-1 text-text-primary underline font-bold cursor-pointer"
                      >
                        دليل منح الإذن والتفعيل
                      </button>
                    </div>
                  </div>
                )}

                <button
                  type="button"
                  id="btn-activate-khushu-now"
                  onClick={handleActivate}
                  className="w-full min-h-12 py-3.5 rounded-[var(--radius-row)] bg-accent hover:bg-accent/90 text-white text-sm font-bold flex items-center justify-center gap-2 transition-colors mt-2 cursor-pointer"
                >
                  <VolumeX className="w-4 h-4 shrink-0" />
                  <span>تفعيل الخشوع الآن ({toArabicNumbers(selectedDuration)} دقيقة)</span>
                </button>
              </>
            )}
          </div>
        )}

        {/* Tab 2: Settings */}
        {activeTab === 'settings' && (
          <div className="space-y-4 max-h-[60vh] overflow-y-auto pe-1">
            {/* 1. Auto with Iqama */}
            <div className="bg-surface-raised border border-line rounded-[var(--radius-row)] p-4">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <Zap className="w-4 h-4 text-gold-text shrink-0" />
                  <div>
                    <div className="text-xs font-bold text-text-primary">التفعيل التلقائي مع وقت الإقامة</div>
                    <div className="text-[11px] text-text-secondary">
                      يبدأ الكتم تلقائياً فور وقت الإقامة المحسوب لكل فريضة
                    </div>
                  </div>
                </div>
                <ToggleSwitch
                  checked={settings.autoWithIqama}
                  onChange={(checked) => onUpdateSettings({ autoWithIqama: checked })}
                  ariaLabel="التفعيل التلقائي مع وقت الإقامة"
                />
              </div>
            </div>

            {/* 2. Per-prayer durations */}
            <div className="bg-surface-raised border border-line rounded-[var(--radius-row)] p-4 space-y-3">
              <div className="text-xs font-bold text-text-primary flex items-center gap-2">
                <Clock className="w-4 h-4 text-accent-text shrink-0" />
                <span>تخصيص مدة الخشوع لكل صلاة (بالدقائق)</span>
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs">
                {[
                  { key: 'fajr', label: 'صلاة الفجر' },
                  { key: 'dhuhr', label: 'صلاة الظهر' },
                  { key: 'asr', label: 'صلاة العصر' },
                  { key: 'maghrib', label: 'صلاة المغرب' },
                  { key: 'isha', label: 'صلاة العشاء' },
                  { key: 'friday', label: 'صلاة وخطبة الجمعة' },
                ].map((item) => (
                  <div
                    key={item.key}
                    className="flex items-center justify-between bg-surface-card p-2.5 rounded-[var(--radius-row)] border border-line gap-2"
                  >
                    <span className="text-text-secondary font-medium truncate">{item.label}</span>
                    <select
                      value={settings.prayerDurations[item.key as keyof typeof settings.prayerDurations] || 15}
                      onChange={(e) =>
                        onUpdateSettings({
                          prayerDurations: {
                            ...settings.prayerDurations,
                            [item.key]: parseInt(e.target.value, 10),
                          },
                        })
                      }
                      className="bg-surface-raised text-accent-text font-bold text-xs rounded-lg px-2 py-1 border border-line outline-none tabular-nums"
                    >
                      {[10, 15, 20, 25, 30, 45, 60].map((m) => (
                        <option key={m} value={m}>
                          {toArabicNumbers(m)} د
                        </option>
                      ))}
                    </select>
                  </div>
                ))}
              </div>
            </div>

            {/* 3. Iqama offsets */}
            <div
              className={`bg-surface-raised border border-line rounded-[var(--radius-row)] p-4 space-y-3 transition-opacity ${
                settings.autoWithIqama ? '' : 'opacity-60'
              }`}
            >
              <div className="flex flex-col gap-1">
                <div className="text-xs font-bold text-text-primary flex items-center gap-2">
                  <Clock className="w-4 h-4 text-gold-text shrink-0" />
                  <span>يبدأ بعد الأذان بـ (بالدقائق)</span>
                </div>
                {!settings.autoWithIqama && (
                  <span className="text-[11px] text-gold-text font-medium">
                    فعّل التفعيل التلقائي لاختيار وقت البدء
                  </span>
                )}
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs">
                {[
                  { key: 'fajr', label: 'صلاة الفجر' },
                  { key: 'dhuhr', label: 'صلاة الظهر' },
                  { key: 'asr', label: 'صلاة العصر' },
                  { key: 'maghrib', label: 'صلاة المغرب' },
                  { key: 'isha', label: 'صلاة العشاء' },
                  { key: 'friday', label: 'صلاة وخطبة الجمعة' },
                ].map((item) => {
                  const prayerDefault = getDefaultIqamaOffset(item.key);
                  const currentVal = clampIqamaOffset(
                    settings.iqamaOffsets?.[item.key as keyof typeof settings.iqamaOffsets],
                    prayerDefault
                  );
                  const optionsList = buildIqamaOptions(currentVal);

                  return (
                    <React.Fragment key={item.key}>
                      <div className="flex items-center justify-between bg-surface-card p-2.5 rounded-[var(--radius-row)] border border-line gap-2">
                        <span className="text-text-secondary font-medium truncate">{item.label}</span>
                        <select
                          disabled={!settings.autoWithIqama}
                          value={currentVal}
                          onChange={(e) =>
                            onUpdateSettings({
                              iqamaOffsets: {
                                ...settings.iqamaOffsets,
                                [item.key]: clampIqamaOffset(parseInt(e.target.value, 10), prayerDefault),
                              },
                            })
                          }
                          className={`bg-surface-raised text-gold-text font-bold text-xs rounded-lg px-2 py-1 border border-line outline-none tabular-nums ${
                            !settings.autoWithIqama ? 'cursor-not-allowed opacity-60' : 'cursor-pointer'
                          }`}
                        >
                          {optionsList.map((m) => (
                            <option key={m} value={m}>
                              {toArabicNumbers(m)} د
                            </option>
                          ))}
                        </select>
                      </div>
                      {item.key === 'friday' && !settings.enableFridaySpecial && (
                        <div className="col-span-2 text-[11px] text-gold-text pe-1">
                          تنبيه: ميزة الجمعة الخاصة غير مفعلة، سيُعتمد وقت وتأخير الظهر بدلاً منه.
                        </div>
                      )}
                    </React.Fragment>
                  );
                })}
              </div>
            </div>

            {/* 4. Emergency Call Bypass */}
            <div className="bg-surface-raised border border-line rounded-[var(--radius-row)] p-4">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <PhoneCall className="w-4 h-4 text-info shrink-0" />
                  <div>
                    <div className="text-xs font-bold text-text-primary">استثناء مكالمات الطوارئ المكررة</div>
                    <div className="text-[11px] text-text-secondary">
                      السماح بالرنين إذا كرر نفس الرقم الاتصال ٣ مرات خلال ٣ دقائق
                    </div>
                  </div>
                </div>
                <ToggleSwitch
                  checked={settings.enableEmergencyCallBypass}
                  onChange={(checked) => onUpdateSettings({ enableEmergencyCallBypass: checked })}
                  ariaLabel="استثناء مكالمات الطوارئ المكررة"
                />
              </div>
            </div>

            {/* 5. Spiritual Experience Toggles */}
            <div className="bg-surface-raised border border-line rounded-[var(--radius-row)] p-4 space-y-3">
              <div className="text-xs font-bold text-text-primary">خيارات التجربة الروحانية</div>

              <div className="flex items-center justify-between gap-3 text-xs text-text-secondary">
                <span>شاشة السكون الإيماني (OLED) عند فتح التطبيق أثناء الصلاة</span>
                <ToggleSwitch
                  checked={settings.enableDistractionShield}
                  onChange={(checked) => onUpdateSettings({ enableDistractionShield: checked })}
                  size="sm"
                  ariaLabel="شاشة السكون الإيماني"
                />
              </div>

              <div className="flex items-center justify-between gap-3 text-xs text-text-secondary border-t border-line pt-2.5">
                <span>نبضة اهتزاز هادئة تنبهك بانتهاء فترة الصلاة وعودة الصوت</span>
                <ToggleSwitch
                  checked={settings.enableGentleHapticPulse}
                  onChange={(checked) => onUpdateSettings({ enableGentleHapticPulse: checked })}
                  size="sm"
                  ariaLabel="نبضة اهتزاز هادئة"
                />
              </div>

              <div className="flex items-center justify-between gap-3 text-xs text-text-secondary border-t border-line pt-2.5">
                <span>إظهار أذكار ما بعد الصلاة فور انتهاء فترة الخشوع</span>
                <ToggleSwitch
                  checked={settings.enablePostPrayerAthkar}
                  onChange={(checked) => onUpdateSettings({ enablePostPrayerAthkar: checked })}
                  size="sm"
                  ariaLabel="إظهار أذكار ما بعد الصلاة"
                />
              </div>
            </div>
          </div>
        )}
      </div>

      <KhushuPermissionOnboardingModal
        isOpen={showPermissionModal}
        onClose={() => setShowPermissionModal(false)}
        onRequestPermission={onRequestPermission}
        onSelectSilentFallback={() => {
          setSelectedMode('silent');
          onUpdateSettings({ preferredMode: 'silent' });
        }}
      />
    </div>
  );

  if (typeof document !== 'undefined') {
    return createPortal(sheetContent, document.body);
  }

  return sheetContent;
};
