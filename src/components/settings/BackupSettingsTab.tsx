import React, { useState, useRef } from 'react';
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
import { safeSetItem, safeGetJSON, safeGetItem } from '../../utils/storage';
import { formatDateKey } from '../../utils/prayerDayBoundary';
import { getDashboardSectionsConfig } from '../dashboard/dashboardSections';
import { CURRENT_RELEASE } from '../../data/changelog';
import { sanitizeAlarmsForExport, sanitizeAlarmsForRestore } from '../../utils/backupAlarmUtils';
import { clearWorshipArchive } from '../../domain/worshipLogging';
import { toArabicNumbers } from '../../utils/hijri';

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
  const [backupText, setBackupText] = useState('');
  const [importText, setImportText] = useState('');
  const [showImportResult, setShowImportResult] = useState('');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      if (content) {
        setImportText(content);
        handleImportData(content);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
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
      const rawText = contentToImport || importText;
      if (!rawText || !rawText.trim()) {
        setShowImportResult('يرجى اختيار ملف أو لصق نص النسخ الاحتياطي أولاً.');
        return;
      }
      const data = JSON.parse(rawText);
      if (!data || typeof data !== 'object') {
        setShowImportResult('الصيغة غير صحيحة. يرجى التأكد من نسخ ملف النسخ الاحتياطي الأصلي بالكامل.');
        return;
      }

      let restoredCount = 0;

      if (data.settings) {
        setSettings(data.settings);
        safeSetItem('mc_settings', JSON.stringify(data.settings));
        safeSetItem('salah_settings', JSON.stringify(data.settings));
        restoredCount++;
      }
      if (data.prayerLogs) {
        setPrayerLogs(data.prayerLogs);
        safeSetItem('mc_prayer_logs', JSON.stringify(data.prayerLogs));
        restoredCount++;
      }
      if (data.pendingQadaPrayers) {
        setPendingQadaPrayers(data.pendingQadaPrayers);
        safeSetItem('mc_pending_qada', JSON.stringify(data.pendingQadaPrayers));
        restoredCount++;
      }
      if (data.voluntaryPrayerLogs && setVoluntaryPrayerLogs) {
        setVoluntaryPrayerLogs(data.voluntaryPrayerLogs);
        safeSetItem('mc_voluntary_prayer_logs', JSON.stringify(data.voluntaryPrayerLogs));
        restoredCount++;
      }
      if (data.fastingLogs) {
        setFastingLogs(data.fastingLogs);
        safeSetItem('mc_fasting_logs', JSON.stringify(data.fastingLogs));
        restoredCount++;
      }
      if (data.ramadanQada) {
        setRamadanQada(data.ramadanQada);
        safeSetItem('mc_ramadan_qada', JSON.stringify(data.ramadanQada));
        restoredCount++;
      }
      if (data.quranSessions) {
        setQuranSessions(data.quranSessions);
        safeSetItem('mc_quran_sessions', JSON.stringify(data.quranSessions));
        restoredCount++;
      }
      if (data.khatmat) {
        setKhatmat(data.khatmat);
        safeSetItem('mc_khatmat', JSON.stringify(data.khatmat));
        restoredCount++;
      }
      if (
        data.prayerLogs ||
        data.pendingQadaPrayers ||
        data.voluntaryPrayerLogs ||
        data.fastingLogs ||
        data.ramadanQada ||
        data.quranSessions ||
        data.khatmat
      ) {
        clearWorshipArchive();
      }
      if (data.dhikrLogs && setDhikrLogs) {
        setDhikrLogs(data.dhikrLogs);
        safeSetItem('mc_dhikr_logs', JSON.stringify(data.dhikrLogs));
        restoredCount++;
      }
      if (data.customDuas) {
        setCustomDuas(data.customDuas);
        safeSetItem('mc_custom_duas', JSON.stringify(data.customDuas));
        restoredCount++;
      }

      if (data.customTasbeehs) {
        safeSetItem('mc_custom_tasbeehs', JSON.stringify(data.customTasbeehs));
        restoredCount++;
      }
      if (data.favoriteDhikrCategories) {
        safeSetItem('mc_favorite_dhikr_categories', JSON.stringify(data.favoriteDhikrCategories));
        restoredCount++;
      }
      if (data.favoriteDhikrs) {
        safeSetItem('mc_favorite_dhikrs', JSON.stringify(data.favoriteDhikrs));
        restoredCount++;
      }
      if (data.fridayChecklist) {
        safeSetItem('mc_friday_checklist', JSON.stringify(data.fridayChecklist));
        restoredCount++;
      }

      if (data.quranJuzProgress) {
        safeSetItem('quran_juz_progress', JSON.stringify(data.quranJuzProgress));
        restoredCount++;
      }
      if (data.quranRoutines) {
        safeSetItem('quran_routines', JSON.stringify(data.quranRoutines));
        restoredCount++;
      }
      if (data.qiyamJournalHistory) {
        safeSetItem('qiyam_journal_history', JSON.stringify(data.qiyamJournalHistory));
        restoredCount++;
      }

      if (data.customAlarms && Array.isArray(data.customAlarms)) {
        const sanitizedAlarms = sanitizeAlarmsForRestore(data.customAlarms);
        safeSetItem('salah_custom_alarms', JSON.stringify(sanitizedAlarms));
        try {
          window.dispatchEvent(new CustomEvent('custom-alarms-changed', { detail: sanitizedAlarms }));
        } catch (_e) {}
        restoredCount++;
      }
      if (data.spiritualAlerts) {
        safeSetItem('salah_alerts', JSON.stringify(data.spiritualAlerts));
        restoredCount++;
      }
      if (data.soundModes) {
        safeSetItem('salah_sound_modes', JSON.stringify(data.soundModes));
        restoredCount++;
      }
      if (data.audioPreferences) {
        if (data.audioPreferences.fajrMuezzin && setFajrMuezzin) {
          setFajrMuezzin(data.audioPreferences.fajrMuezzin);
          safeSetItem('salah_fajr_muezzin', data.audioPreferences.fajrMuezzin);
        }
        if (data.audioPreferences.generalMuezzin && setGeneralMuezzin) {
          setGeneralMuezzin(data.audioPreferences.generalMuezzin);
          safeSetItem('salah_general_muezzin', data.audioPreferences.generalMuezzin);
        }
      }

      setShowImportResult(`تم استعادة البيانات بنجاح (${toArabicNumbers(restoredCount)} أقسام مجمعة).`);
    } catch (e) {
      console.error('Error importing backup data:', e);
      setShowImportResult('حدث خطأ أثناء قراءة ملف النسخة الاحتياطية. يرجى التأكد من صحة النص.');
    }
  };

  return (
    <div className="space-y-4" dir="rtl">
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

      {/* Backup Action Card */}
      <div className="bg-surface-card rounded-[var(--radius-card)] p-4 sm:p-5 border border-line space-y-4">
        <div className="flex items-center gap-2">
          <Download className="w-4 h-4 text-accent-text shrink-0" />
          <h3 className="text-sm font-black text-text-primary">إنشاء نسخة احتياطية وتصديرها</h3>
        </div>
        <p className="text-xs text-text-muted leading-relaxed font-medium">
          يتم حفظ جميع سجلات الصيام والصلاة والقرآن والأدعية محلياً على هاتفك. نوصي بتنزيل ملف النسخة الاحتياطية دورياً لحماية سجلاتك من الضياع.
        </p>

        <button
          type="button"
          onClick={handleExportData}
          className="w-full min-h-11 py-3 bg-accent hover:bg-accent/90 text-white font-black rounded-[var(--radius-row)] text-xs flex items-center justify-center gap-2 cursor-pointer transition-colors"
        >
          <Download className="w-4 h-4" />
          <span>تحميل وتصدير النسخة الاحتياطية (.json)</span>
        </button>

        {backupText && (
          <div className="space-y-2 pt-2">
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

      {/* Import / Restore Card */}
      <div className="bg-surface-card rounded-[var(--radius-card)] p-4 sm:p-5 border border-line space-y-4">
        <div className="flex items-center gap-2">
          <Upload className="w-4 h-4 text-gold-text shrink-0" />
          <h3 className="text-sm font-black text-text-primary">استيراد واسترجاع السجلات السابقة</h3>
        </div>
        <p className="text-xs text-text-muted leading-relaxed font-medium">
          لاستعادة بياناتك على جهاز جديد أو متصفح آخر، يمكنك اختيار ملف النسخة الاحتياطية (.json) مباشرة من جهازك أو لصق النص المرمز في الحقل أدناه:
        </p>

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

        <div className="flex items-center gap-2 my-1">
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

      {/* Compact App Version Info Note (Updates managed in VersionInfoModal from Sidebar) */}
      <div className="bg-surface-card rounded-[var(--radius-card)] p-4 border border-line flex items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-2 text-xs text-text-secondary font-medium">
          <Info className="w-4 h-4 text-text-muted shrink-0" />
          <span>
            الإصدار المثبت:{' '}
            <strong className="font-mono text-text-primary">v{CURRENT_RELEASE.version}</strong>{' '}
            (بناء {toArabicNumbers(CURRENT_RELEASE.buildNumber)})
          </span>
        </div>
        <span className="text-[11px] text-text-muted font-bold">
          فحص التحديثات وسجل الإصدارات متاح من القائمة الجانبية
        </span>
      </div>
    </div>
  );
}
