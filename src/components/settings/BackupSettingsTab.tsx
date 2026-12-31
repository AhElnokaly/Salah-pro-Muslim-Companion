import React, { useEffect, useState, useRef } from 'react';
import { RotateCcw, Download, Upload, FileUp, Info } from 'lucide-react';
import {
  AppSettings,
  PendingQadaPrayer,
  RamadanQadaTracker,
  PrayerLog,
  CustomDua,
  QuranSession,
  QuranKhatma,
  VoluntaryPrayerLog,
} from '../../types';
import { safeGetJSON, safeGetItem } from '../../utils/storage';
import { formatDateKey } from '../../utils/prayerDayBoundary';
import { getDashboardSectionsConfig } from '../dashboard/dashboardSections';
import { CURRENT_RELEASE } from '../../data/changelog';
import { sanitizeAlarmsForExport } from '../../utils/backupAlarmUtils';
import { clearWorshipArchive } from '../../domain/worshipLogging';
import { toArabicNumbers } from '../../utils/hijri';
import {
  MAX_BACKUP_BYTES,
  commitBackupAtomically,
  validateAndPrepareBackup,
} from '../../utils/backupImport';
import { SettingExpandableCard, SettingGroupToolbar } from './ui/SettingExpandableCard';
import { useSettingsCardExtras } from './SettingsContext';
import {
  areAllCardsExpanded,
  createInitialExpandedState,
  setAllExpandedCards,
  toggleExpandedCard,
} from './settingsCardState';

interface BackupSettingsTabProps {
  settings: AppSettings;
  setSettings: React.Dispatch<React.SetStateAction<AppSettings>>;
  prayerLogs: Record<string, Record<string, PrayerLog>>;
  setPrayerLogs: React.Dispatch<React.SetStateAction<Record<string, Record<string, PrayerLog>>>>;
  pendingQadaPrayers: PendingQadaPrayer[];
  setPendingQadaPrayers: React.Dispatch<React.SetStateAction<PendingQadaPrayer[]>>;
  voluntaryPrayerLogs?: VoluntaryPrayerLog[];
  setVoluntaryPrayerLogs?: React.Dispatch<React.SetStateAction<VoluntaryPrayerLog[]>>;
  fastingLogs: Record<string, { date: string; fasted: boolean; fastType: string }>;
  setFastingLogs: React.Dispatch<React.SetStateAction<Record<string, { date: string; fasted: boolean; fastType: string }>>>;
  ramadanQada: RamadanQadaTracker;
  setRamadanQada: React.Dispatch<React.SetStateAction<RamadanQadaTracker>>;
  quranSessions: QuranSession[];
  setQuranSessions: React.Dispatch<React.SetStateAction<QuranSession[]>>;
  khatmat: QuranKhatma[];
  setKhatmat: React.Dispatch<React.SetStateAction<QuranKhatma[]>>;
  dhikrLogs?: Record<string, Record<string, number>>;
  setDhikrLogs?: React.Dispatch<React.SetStateAction<Record<string, Record<string, number>>>>;
  customDuas: CustomDua[];
  setCustomDuas: React.Dispatch<React.SetStateAction<CustomDua[]>>;
  fajrMuezzin?: string;
  setFajrMuezzin?: (val: string) => void;
  generalMuezzin?: string;
  setGeneralMuezzin?: (val: string) => void;
  audioVolume?: number;
  embedded?: boolean;
}

const BACKUP_KEYS = ['export', 'import', 'version'] as const;

export default function BackupSettingsTab({
  settings,
  setSettings,
  prayerLogs,
  setPrayerLogs,
  pendingQadaPrayers,
  setPendingQadaPrayers,
  voluntaryPrayerLogs,
  setVoluntaryPrayerLogs,
  fastingLogs,
  setFastingLogs,
  ramadanQada,
  setRamadanQada,
  quranSessions,
  setQuranSessions,
  khatmat,
  setKhatmat,
  dhikrLogs,
  setDhikrLogs,
  customDuas,
  setCustomDuas,
  fajrMuezzin = 'makkah',
  setFajrMuezzin,
  generalMuezzin = 'makkah',
  setGeneralMuezzin,
  audioVolume = 1,
  embedded = false,
}: BackupSettingsTabProps) {
  const [expanded, setExpanded] = useState(() => createInitialExpandedState(BACKUP_KEYS));
  const extras = useSettingsCardExtras();
  const [backupText, setBackupText] = useState('');
  const [importText, setImportText] = useState('');
  const [showImportResult, setShowImportResult] = useState('');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!extras.focusTarget) return;
    if ((BACKUP_KEYS as readonly string[]).includes(extras.focusTarget.cardKey)) {
      setExpanded((prev) => ({ ...prev, [extras.focusTarget!.cardKey]: true }));
    }
  }, [extras.focusTarget?.nonce, extras.focusTarget?.cardKey]);

  const allExpanded = areAllCardsExpanded(expanded, BACKUP_KEYS);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = '';
    if (file.size > MAX_BACKUP_BYTES) {
      setShowImportResult('حجم ملف النسخ الاحتياطي يتجاوز الحد الأقصى المسموح به (5 ميجابايت). لم يتم تغيير أي بيانات.');
      return;
    }
    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result;
      if (typeof content === 'string') {
        setImportText(content);
        handleImportData(content);
      } else {
        setShowImportResult('تعذر قراءة محتوى الملف. لم يتم تغيير أي بيانات.');
      }
    };
    reader.onerror = () => {
      setShowImportResult('تعذر قراءة الملف المحدد. لم يتم تغيير أي بيانات.');
    };
    reader.readAsText(file);
  };

  const handleExportData = () => {
    try {
      const fullData = {
        appName: 'Hemmaty',
        version: '2.5',
        backupVersion: 1,
        exportedAt: new Date().toISOString(),
        settings,
        prayerLogs,
        pendingQadaPrayers,
        voluntaryPrayerLogs: voluntaryPrayerLogs || [],
        fastingLogs,
        ramadanQada,
        quranSessions,
        khatmat,
        dhikrLogs: dhikrLogs || {},
        customDuas: customDuas || [],
        customTasbeehs: safeGetJSON('mc_custom_tasbeehs', []),
        favoriteDhikrCategories: safeGetJSON('mc_favorite_dhikr_categories', []),
        favoriteDhikrs: safeGetJSON('mc_favorite_dhikrs', []),
        fridayChecklist: safeGetJSON('mc_friday_checklist', []),
        quranJuzProgress: safeGetJSON('quran_juz_progress', []),
        quranRoutines: safeGetJSON('quran_routines', []),
        qiyamJournalHistory: safeGetJSON('qiyam_journal_history', []),
        customAlarms: sanitizeAlarmsForExport(safeGetJSON<any[]>('salah_custom_alarms', [])),
        spiritualAlerts: safeGetJSON('salah_alerts', null),
        soundModes: safeGetJSON('salah_sound_modes', null),
        audioPreferences: {
          fajrMuezzin: safeGetItem('salah_fajr_muezzin') || fajrMuezzin,
          generalMuezzin: safeGetItem('salah_general_muezzin') || generalMuezzin,
          audioVolume: safeGetItem('salah_audio_volume') || audioVolume.toString(),
          autoPlayAthan: safeGetItem('salah_auto_play_athan') !== 'false',
          prayerMuezzins: {
            Fajr: safeGetItem('salah_muezzin_Fajr') || '',
            Sunrise: safeGetItem('salah_muezzin_Sunrise') || '',
            Dhuhr: safeGetItem('salah_muezzin_Dhuhr') || '',
            Asr: safeGetItem('salah_muezzin_Asr') || '',
            Maghrib: safeGetItem('salah_muezzin_Maghrib') || '',
            Isha: safeGetItem('salah_muezzin_Isha') || '',
          },
        },
        clockFace: safeGetItem('salah_clock_face') || 'classic',
        tasbihColor: safeGetItem('salah_tasbih_color') || 'indigo',
        dashboardSections: getDashboardSectionsConfig(),
        pushSettings: safeGetJSON('hemmaty_push_settings', null),
        featureAnalytics: safeGetJSON('rafiq_feature_analytics_v1', null),
        womenExcuseActive: safeGetItem('rafiq_women_excuse_active_v1') === 'true',
      };
      const jsonStr = JSON.stringify(fullData, null, 2);
      setBackupText(jsonStr);

      const blob = new Blob([jsonStr], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `hemmaty_backup_${formatDateKey(new Date())}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (e) {
      console.error('Error generating backup:', e);
      setShowImportResult('فشل إنشاء ملف النسخ الاحتياطي.');
    }
  };

  const handleImportData = (contentToImport?: string) => {
    try {
      const rawText = contentToImport !== undefined ? contentToImport : importText;

      const preparedResult = validateAndPrepareBackup(rawText);
      if (preparedResult.ok === false) {
        setShowImportResult(preparedResult.error);
        return;
      }

      if (typeof localStorage === 'undefined') {
        setShowImportResult('مساحة التخزين غير متاحة حالياً. لم يتم تغيير أي بيانات.');
        return;
      }

      const prepared = preparedResult.value;
      const commitResult = commitBackupAtomically(prepared, localStorage);
      if (commitResult.ok === false) {
        setShowImportResult(commitResult.error);
        return;
      }

      const { stateUpdates } = prepared;
      if (stateUpdates.settings) setSettings(stateUpdates.settings);
      if (stateUpdates.prayerLogs) setPrayerLogs(stateUpdates.prayerLogs);
      if (stateUpdates.pendingQadaPrayers) setPendingQadaPrayers(stateUpdates.pendingQadaPrayers);
      if (stateUpdates.voluntaryPrayerLogs && setVoluntaryPrayerLogs) {
        setVoluntaryPrayerLogs(stateUpdates.voluntaryPrayerLogs);
      }
      if (stateUpdates.fastingLogs) setFastingLogs(stateUpdates.fastingLogs);
      if (stateUpdates.ramadanQada) setRamadanQada(stateUpdates.ramadanQada);
      if (stateUpdates.quranSessions) setQuranSessions(stateUpdates.quranSessions);
      if (stateUpdates.khatmat) setKhatmat(stateUpdates.khatmat);
      if (prepared.shouldClearWorshipArchive) {
        clearWorshipArchive();
      }
      if (stateUpdates.dhikrLogs && setDhikrLogs) setDhikrLogs(stateUpdates.dhikrLogs);
      if (stateUpdates.customDuas) setCustomDuas(stateUpdates.customDuas);
      if (stateUpdates.sanitizedAlarms) {
        try {
          window.dispatchEvent(
            new CustomEvent('custom-alarms-changed', { detail: stateUpdates.sanitizedAlarms })
          );
        } catch (_e) {}
      }
      if (stateUpdates.fajrMuezzin && setFajrMuezzin) {
        setFajrMuezzin(stateUpdates.fajrMuezzin);
        try {
          window.dispatchEvent(
            new CustomEvent('salah-muezzin-changed', {
              detail: { key: 'salah_fajr_muezzin', value: stateUpdates.fajrMuezzin },
            })
          );
        } catch (_e) {}
      }
      if (stateUpdates.generalMuezzin && setGeneralMuezzin) {
        setGeneralMuezzin(stateUpdates.generalMuezzin);
        try {
          window.dispatchEvent(
            new CustomEvent('salah-muezzin-changed', {
              detail: { key: 'salah_general_muezzin', value: stateUpdates.generalMuezzin },
            })
          );
        } catch (_e) {}
      }

      setShowImportResult(
        `تم استعادة البيانات بنجاح (${toArabicNumbers(commitResult.restoredCount)} أقسام مجمعة).`
      );
    } catch (e) {
      console.error('Error importing backup data:', e);
      setShowImportResult('حدث خطأ أثناء قراءة ملف النسخة الاحتياطية. يرجى التأكد من صحة النص.');
    }
  };

  return (
    <div className="space-y-3" dir="rtl">
      {!embedded && (
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-[var(--radius-row)] bg-accent/10 border border-accent/20 flex items-center justify-center shrink-0">
            <RotateCcw className="w-4.5 h-4.5 text-accent-text" />
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-black text-text-primary">النسخ الاحتياطي واسترداد البيانات</h2>
            <p className="text-xs text-text-muted font-medium">حفظ واسترجاع السجلات والإعدادات بالكامل في ملف JSON</p>
          </div>
        </div>
      )}

      <SettingGroupToolbar
        title="النسخ الاحتياطي والإصدار"
        countLabel={`${toArabicNumbers(BACKUP_KEYS.length)} خيارات`}
        allExpanded={allExpanded}
        onToggleAll={() => setExpanded(setAllExpandedCards(BACKUP_KEYS, !allExpanded))}
      />

      <div className="space-y-2.5">
        {/* 1. Export Backup */}
        <SettingExpandableCard
          title="إنشاء نسخة احتياطية وتصديرها"
          settingId="backup:export"
          valueLabel="تنزيل ملف JSON لجميع سجلاتك"
          icon={Download}
          expanded={expanded.export}
          onExpandedChange={() => setExpanded((prev) => toggleExpandedCard(prev, 'export'))}
          description="يتم حفظ جميع سجلات الصيام والصلاة والقرآن والأدعية محلياً على هاتفك. نوصي بتنزيل ملف النسخة الاحتياطية دورياً لحماية بياناتك."
        >
          <div className="space-y-3">
            <button
              type="button"
              onClick={handleExportData}
              className="w-full min-h-11 py-3 bg-accent hover:bg-accent/90 text-white font-black rounded-[var(--radius-row)] text-xs flex items-center justify-center gap-2 cursor-pointer transition-colors"
            >
              <Download className="w-4 h-4" />
              <span>تحميل وتصدير النسخة الاحتياطية (.json)</span>
            </button>

            {backupText && (
              <div className="space-y-2">
                <span className="text-[11px] font-black text-text-muted block">نص النسخ المرمز البديل:</span>
                <textarea
                  readOnly
                  rows={4}
                  value={backupText}
                  onClick={(e) => (e.target as HTMLTextAreaElement).select()}
                  className="w-full bg-surface-raised border border-line rounded-[var(--radius-row)] p-3 text-[11px] font-mono text-start text-text-primary outline-none"
                />
                <span className="text-[11px] text-accent-text font-bold block text-right">
                  تم تجهيز النص، يمكنك نسخه وحفظه في أي ملف نصي آمن.
                </span>
              </div>
            )}
          </div>
        </SettingExpandableCard>

        {/* 2. Import / Restore */}
        <SettingExpandableCard
          title="استيراد واسترجاع السجلات السابقة"
          settingId="backup:import"
          valueLabel="من ملف JSON أو لصق النص"
          icon={Upload}
          iconClassName="bg-gold/10 text-gold-text border-gold/25"
          expanded={expanded.import}
          onExpandedChange={() => setExpanded((prev) => toggleExpandedCard(prev, 'import'))}
          description="لاستعادة بياناتك على جهاز جديد أو متصفح آخر، اختر ملف النسخة الاحتياطية (.json) أو الصق النص المرمز أدناه."
        >
          <div className="space-y-3">
            <input
              type="file"
              ref={fileInputRef}
              accept=".json,application/json"
              onChange={handleFileSelect}
              className="hidden"
            />

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="w-full min-h-11 py-3 bg-gold/10 hover:bg-gold/15 text-gold-text border border-gold/30 font-black rounded-[var(--radius-row)] text-xs flex items-center justify-center gap-2 cursor-pointer transition-colors"
            >
              <FileUp className="w-4 h-4 shrink-0" />
              <span>اختيار ملف النسخة الاحتياطية (.json) من جهازك</span>
            </button>

            <div className="flex items-center gap-2">
              <div className="h-px bg-line flex-1" />
              <span className="text-[11px] text-text-muted font-bold">أو لصق النص يدوياً</span>
              <div className="h-px bg-line flex-1" />
            </div>

            <textarea
              rows={4}
              value={importText}
              onChange={(e) => setImportText(e.target.value)}
              placeholder="ألصق هنا النص البرمجي الكامل للنسخة الاحتياطية..."
              className="w-full bg-surface-raised border border-line rounded-[var(--radius-row)] p-3.5 text-xs font-mono text-start text-text-primary outline-none focus:ring-2 focus:ring-accent/40"
            />

            <button
              type="button"
              onClick={() => handleImportData()}
              className="w-full min-h-11 py-3 bg-gold hover:bg-gold/90 text-white font-black rounded-[var(--radius-row)] text-xs flex items-center justify-center gap-2 cursor-pointer transition-colors"
            >
              <Upload className="w-4 h-4" />
              <span>تأكيد استعادة واستيراد البيانات الآن</span>
            </button>

            {showImportResult && (
              <p
                className={`p-3 rounded-[var(--radius-row)] text-xs font-black text-center border ${
                  showImportResult.includes('بنجاح')
                    ? 'bg-accent/10 text-accent-text border-accent/25'
                    : 'bg-danger/10 text-danger border-danger/25'
                }`}
              >
                {showImportResult}
              </p>
            )}
          </div>
        </SettingExpandableCard>

        {/* 3. Installed Version Info */}
        <SettingExpandableCard
          title="معلومات الإصدار المثبت"
          settingId="backup:version"
          valueLabel={`v${CURRENT_RELEASE.version} · بناء ${toArabicNumbers(CURRENT_RELEASE.buildNumber)}`}
          icon={Info}
          iconClassName="bg-surface-raised text-text-muted border-line"
          expanded={expanded.version}
          onExpandedChange={() => setExpanded((prev) => toggleExpandedCard(prev, 'version'))}
          description="فحص التحديثات الجديدة وسجل الإصدارات متاح دائماً من صفحة تفاصيل الإصدار في مركز الإعدادات."
        />
      </div>
    </div>
  );
}
