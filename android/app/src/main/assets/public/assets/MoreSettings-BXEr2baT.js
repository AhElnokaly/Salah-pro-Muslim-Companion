import { r as reactExports, j as jsxRuntimeExports, f as RotateCcw, aV as Download, b3 as Upload, b4 as FileUp, I as Info, ad as SlidersVertical, H as Heart, L as Lightbulb, a as Sparkles, e as Moon, t as BookOpen, b5 as ChartColumn, v as House, J as CircleCheck, T as TriangleAlert, X, s as Check, aP as RefreshCw, z as Clock, ay as Trash2, a5 as LoaderCircle, b6 as ImagePlus, b7 as Image, ax as Sunset, S as Sun, d as Sunrise, b8 as Palette, b9 as Monitor, ba as Feather, Z as Zap, M as MapPin, bb as Globe, C as Compass, aJ as Navigation, aq as Settings2, u as Search, bc as PenLine, aK as CircleQuestionMark, bd as Lock, b as ChevronLeft, aX as CircleAlert, U as User, aH as Minus, P as Plus, c as Volume2, aA as Pause, af as Play, aL as RotateCw, B as Bell, a4 as CircleX, be as BatteryCharging, V as VolumeX, bf as Volume1, x as ChevronUp, G as ChevronDown, aN as Activity, w as Calendar, a2 as ShieldCheck, a6 as Send, F as Flame, bg as LayoutGrid, q as AnimatePresence, p as motion, o as Settings, bh as UserCheck, A as AlarmClock, ae as Smartphone, a_ as Share2, ag as ChevronRight } from "./vendor-core-QUfwNuuy.js";
import { i as isDiagAlarmId, C as CURRENT_RELEASE, t as toArabicNumbers, h as safeGetItem, c as safeGetJSON, j as getDashboardSectionsConfig, a as formatDateKey, k as safeSetItem, l as clearWorshipArchive, D as DASHBOARD_SECTION_REGISTRY, T as ToggleSwitch, m as saveDashboardSectionsConfig, n as getAllCustomWallpapersSync, o as subscribeCustomWallpapers, p as getCustomWallpaperSync, q as bannerImg, r as fridayImg, d as darkMosqueImg, u as lightMosqueImg, v as deleteCustomWallpaper, w as saveCustomWallpaper, x as renameCustomWallpaper, y as assignTimingToWallpaper, z as calculateQiblaBearing, B as bearingToCompassLabel, E as detectUserLocation, F as openNativeLocationSettings, P as POPULAR_CITIES, G as scheduleSalahSubtabEvent, H as checkNotificationPermission, I as requestNotificationPermission, K as getCustomAudios, L as defaultMuezzins, M as archiveMuezzins, N as getDownloadedTrackIds, O as getAudioStorageStats, Q as stopAudioSafely, R as downloadAndSaveAudio, U as deleteDownloadedAudio, V as getAudioUrl, W as LOCAL_FALLBACK_AUDIO, X as DEFAULT_MUEZZIN_FAJR, Y as DEFAULT_MUEZZIN_GENERAL, g as getHijriDate, Z as HIJRI_OFFSET_MAX, _ as HIJRI_OFFSET_MIN, s as safeUUID, $ as getSmartNotificationsSettings, a0 as QURAN_RECITERS, a1 as saveSmartNotificationsSettings, a2 as requestPushPermission, a3 as triggerSmartNotificationTest, a4 as resolveMuezzinId, a5 as getUnreadVersionStatus, a6 as APP_VERSION, a7 as AppModal } from "./index-xYdAOnAt.js";
import { C as Capacitor } from "./vendor-capacitor-yPE3jE13.js";
import "./vendor-libs-DdQOCVbi.js";
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
function sanitizeAlarmsForExport(alarms) {
  if (!Array.isArray(alarms)) return [];
  return alarms.filter((alarm) => !isDiagAlarmId(alarm == null ? void 0 : alarm.id));
}
function sanitizeAlarmsForRestore(alarms) {
  if (!Array.isArray(alarms)) return [];
  return alarms.filter((alarm) => !isDiagAlarmId(alarm == null ? void 0 : alarm.id));
}
function BackupSettingsTab({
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
  fajrMuezzin = "makkah",
  setFajrMuezzin,
  generalMuezzin = "makkah",
  setGeneralMuezzin,
  audioVolume = 1
}) {
  const [backupText, setBackupText] = reactExports.useState("");
  const [importText, setImportText] = reactExports.useState("");
  const [showImportResult, setShowImportResult] = reactExports.useState("");
  const fileInputRef = reactExports.useRef(null);
  const handleFileSelect = (e) => {
    var _a;
    const file = (_a = e.target.files) == null ? void 0 : _a[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      var _a2;
      const content = (_a2 = event.target) == null ? void 0 : _a2.result;
      if (content) {
        setImportText(content);
        handleImportData(content);
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  };
  const handleExportData = () => {
    try {
      const fullData = {
        appName: "Hemmaty",
        version: "2.5",
        backupVersion: 1,
        exportedAt: (/* @__PURE__ */ new Date()).toISOString(),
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
        customTasbeehs: safeGetJSON("mc_custom_tasbeehs", []),
        favoriteDhikrCategories: safeGetJSON("mc_favorite_dhikr_categories", []),
        favoriteDhikrs: safeGetJSON("mc_favorite_dhikrs", []),
        fridayChecklist: safeGetJSON("mc_friday_checklist", []),
        quranJuzProgress: safeGetJSON("quran_juz_progress", []),
        quranRoutines: safeGetJSON("quran_routines", []),
        qiyamJournalHistory: safeGetJSON("qiyam_journal_history", []),
        customAlarms: sanitizeAlarmsForExport(safeGetJSON("salah_custom_alarms", [])),
        spiritualAlerts: safeGetJSON("salah_alerts", null),
        soundModes: safeGetJSON("salah_sound_modes", null),
        audioPreferences: {
          fajrMuezzin: safeGetItem("salah_fajr_muezzin") || fajrMuezzin,
          generalMuezzin: safeGetItem("salah_general_muezzin") || generalMuezzin,
          audioVolume: safeGetItem("salah_audio_volume") || audioVolume.toString(),
          autoPlayAthan: safeGetItem("salah_auto_play_athan") !== "false",
          prayerMuezzins: {
            Fajr: safeGetItem("salah_muezzin_Fajr") || "",
            Sunrise: safeGetItem("salah_muezzin_Sunrise") || "",
            Dhuhr: safeGetItem("salah_muezzin_Dhuhr") || "",
            Asr: safeGetItem("salah_muezzin_Asr") || "",
            Maghrib: safeGetItem("salah_muezzin_Maghrib") || "",
            Isha: safeGetItem("salah_muezzin_Isha") || ""
          }
        },
        clockFace: safeGetItem("salah_clock_face") || "classic",
        tasbihColor: safeGetItem("salah_tasbih_color") || "indigo",
        dashboardSections: getDashboardSectionsConfig(),
        pushSettings: safeGetJSON("hemmaty_push_settings", null),
        featureAnalytics: safeGetJSON("rafiq_feature_analytics_v1", null),
        womenExcuseActive: safeGetItem("rafiq_women_excuse_active_v1") === "true"
      };
      const jsonStr = JSON.stringify(fullData, null, 2);
      setBackupText(jsonStr);
      const blob = new Blob([jsonStr], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `hemmaty_backup_${formatDateKey(/* @__PURE__ */ new Date())}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (e) {
      console.error("Error generating backup:", e);
      setShowImportResult("فشل إنشاء ملف النسخ الاحتياطي.");
    }
  };
  const handleImportData = (contentToImport) => {
    try {
      const rawText = contentToImport || importText;
      if (!rawText || !rawText.trim()) {
        setShowImportResult("يرجى اختيار ملف أو لصق نص النسخ الاحتياطي أولاً.");
        return;
      }
      const data = JSON.parse(rawText);
      if (!data || typeof data !== "object") {
        setShowImportResult("الصيغة غير صحيحة. يرجى التأكد من نسخ ملف النسخ الاحتياطي الأصلي بالكامل.");
        return;
      }
      let restoredCount = 0;
      if (data.settings) {
        setSettings(data.settings);
        safeSetItem("mc_settings", JSON.stringify(data.settings));
        safeSetItem("salah_settings", JSON.stringify(data.settings));
        restoredCount++;
      }
      if (data.prayerLogs) {
        setPrayerLogs(data.prayerLogs);
        safeSetItem("mc_prayer_logs", JSON.stringify(data.prayerLogs));
        restoredCount++;
      }
      if (data.pendingQadaPrayers) {
        setPendingQadaPrayers(data.pendingQadaPrayers);
        safeSetItem("mc_pending_qada", JSON.stringify(data.pendingQadaPrayers));
        restoredCount++;
      }
      if (data.voluntaryPrayerLogs && setVoluntaryPrayerLogs) {
        setVoluntaryPrayerLogs(data.voluntaryPrayerLogs);
        safeSetItem("mc_voluntary_prayer_logs", JSON.stringify(data.voluntaryPrayerLogs));
        restoredCount++;
      }
      if (data.fastingLogs) {
        setFastingLogs(data.fastingLogs);
        safeSetItem("mc_fasting_logs", JSON.stringify(data.fastingLogs));
        restoredCount++;
      }
      if (data.ramadanQada) {
        setRamadanQada(data.ramadanQada);
        safeSetItem("mc_ramadan_qada", JSON.stringify(data.ramadanQada));
        restoredCount++;
      }
      if (data.quranSessions) {
        setQuranSessions(data.quranSessions);
        safeSetItem("mc_quran_sessions", JSON.stringify(data.quranSessions));
        restoredCount++;
      }
      if (data.khatmat) {
        setKhatmat(data.khatmat);
        safeSetItem("mc_khatmat", JSON.stringify(data.khatmat));
        restoredCount++;
      }
      if (data.prayerLogs || data.pendingQadaPrayers || data.voluntaryPrayerLogs || data.fastingLogs || data.ramadanQada || data.quranSessions || data.khatmat) {
        clearWorshipArchive();
      }
      if (data.dhikrLogs && setDhikrLogs) {
        setDhikrLogs(data.dhikrLogs);
        safeSetItem("mc_dhikr_logs", JSON.stringify(data.dhikrLogs));
        restoredCount++;
      }
      if (data.customDuas) {
        setCustomDuas(data.customDuas);
        safeSetItem("mc_custom_duas", JSON.stringify(data.customDuas));
        restoredCount++;
      }
      if (data.customTasbeehs) {
        safeSetItem("mc_custom_tasbeehs", JSON.stringify(data.customTasbeehs));
        restoredCount++;
      }
      if (data.favoriteDhikrCategories) {
        safeSetItem("mc_favorite_dhikr_categories", JSON.stringify(data.favoriteDhikrCategories));
        restoredCount++;
      }
      if (data.favoriteDhikrs) {
        safeSetItem("mc_favorite_dhikrs", JSON.stringify(data.favoriteDhikrs));
        restoredCount++;
      }
      if (data.fridayChecklist) {
        safeSetItem("mc_friday_checklist", JSON.stringify(data.fridayChecklist));
        restoredCount++;
      }
      if (data.quranJuzProgress) {
        safeSetItem("quran_juz_progress", JSON.stringify(data.quranJuzProgress));
        restoredCount++;
      }
      if (data.quranRoutines) {
        safeSetItem("quran_routines", JSON.stringify(data.quranRoutines));
        restoredCount++;
      }
      if (data.qiyamJournalHistory) {
        safeSetItem("qiyam_journal_history", JSON.stringify(data.qiyamJournalHistory));
        restoredCount++;
      }
      if (data.customAlarms && Array.isArray(data.customAlarms)) {
        const sanitizedAlarms = sanitizeAlarmsForRestore(data.customAlarms);
        safeSetItem("salah_custom_alarms", JSON.stringify(sanitizedAlarms));
        try {
          window.dispatchEvent(new CustomEvent("custom-alarms-changed", { detail: sanitizedAlarms }));
        } catch (_e) {
        }
        restoredCount++;
      }
      if (data.spiritualAlerts) {
        safeSetItem("salah_alerts", JSON.stringify(data.spiritualAlerts));
        restoredCount++;
      }
      if (data.soundModes) {
        safeSetItem("salah_sound_modes", JSON.stringify(data.soundModes));
        restoredCount++;
      }
      if (data.audioPreferences) {
        if (data.audioPreferences.fajrMuezzin && setFajrMuezzin) {
          setFajrMuezzin(data.audioPreferences.fajrMuezzin);
          safeSetItem("salah_fajr_muezzin", data.audioPreferences.fajrMuezzin);
        }
        if (data.audioPreferences.generalMuezzin && setGeneralMuezzin) {
          setGeneralMuezzin(data.audioPreferences.generalMuezzin);
          safeSetItem("salah_general_muezzin", data.audioPreferences.generalMuezzin);
        }
      }
      setShowImportResult(`تم استعادة البيانات بنجاح (${toArabicNumbers(restoredCount)} أقسام مجمعة).`);
    } catch (e) {
      console.error("Error importing backup data:", e);
      setShowImportResult("حدث خطأ أثناء قراءة ملف النسخة الاحتياطية. يرجى التأكد من صحة النص.");
    }
  };
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-5", dir: "rtl", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2.5", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-9 h-9 rounded-[var(--radius-row)] bg-accent/10 border border-accent/20 flex items-center justify-center shrink-0", children: /* @__PURE__ */ jsxRuntimeExports.jsx(RotateCcw, { className: "w-4.5 h-4.5 text-accent-text" }) }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "text-base sm:text-lg font-black text-text-primary", children: "النسخ الاحتياطي واسترداد البيانات" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-text-muted font-medium", children: "حفظ واسترجاع السجلات والإعدادات بالكامل في ملف JSON" })
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-surface-card rounded-[var(--radius-card)] p-4 sm:p-5 border border-line space-y-4", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Download, { className: "w-4 h-4 text-accent-text shrink-0" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "text-sm font-black text-text-primary", children: "إنشاء نسخة احتياطية وتصديرها" })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-text-muted leading-relaxed font-medium", children: "يتم حفظ جميع سجلات الصيام والصلاة والقرآن والأدعية محلياً على هاتفك. نوصي بتنزيل ملف النسخة الاحتياطية دورياً لحماية سجلاتك من الضياع." }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "button",
        {
          type: "button",
          onClick: handleExportData,
          className: "w-full min-h-11 py-3 bg-accent hover:bg-accent/90 text-white font-black rounded-[var(--radius-row)] text-xs flex items-center justify-center gap-2 cursor-pointer transition-colors",
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Download, { className: "w-4 h-4" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "تحميل وتصدير النسخة الاحتياطية (.json)" })
          ]
        }
      ),
      backupText && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-2 pt-2", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[11px] font-black text-text-muted block", children: "نص النسخ المرمز البديل:" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "textarea",
          {
            readOnly: true,
            rows: 4,
            value: backupText,
            onClick: (e) => e.target.select(),
            className: "w-full bg-surface-raised border border-line rounded-[var(--radius-row)] p-3 text-[11px] font-mono text-start text-text-primary outline-none"
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[11px] text-accent-text font-bold block text-right", children: "تم تجهيز النص، يمكنك نسخه وحفظه في أي ملف نصي آمن." })
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-surface-card rounded-[var(--radius-card)] p-4 sm:p-5 border border-line space-y-4", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Upload, { className: "w-4 h-4 text-gold-text shrink-0" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "text-sm font-black text-text-primary", children: "استيراد واسترجاع السجلات السابقة" })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-text-muted leading-relaxed font-medium", children: "لاستعادة بياناتك على جهاز جديد أو متصفح آخر، يمكنك اختيار ملف النسخة الاحتياطية (.json) مباشرة من جهازك أو لصق النص المرمز في الحقل أدناه:" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        "input",
        {
          type: "file",
          ref: fileInputRef,
          accept: ".json,application/json",
          onChange: handleFileSelect,
          className: "hidden"
        }
      ),
      /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "button",
        {
          type: "button",
          onClick: () => {
            var _a;
            return (_a = fileInputRef.current) == null ? void 0 : _a.click();
          },
          className: "w-full min-h-11 py-3 bg-gold/10 hover:bg-gold/15 text-gold-text border border-gold/30 font-black rounded-[var(--radius-row)] text-xs flex items-center justify-center gap-2 cursor-pointer transition-colors",
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(FileUp, { className: "w-4 h-4 shrink-0" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "اختيار ملف النسخة الاحتياطية (.json) من جهازك" })
          ]
        }
      ),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2 my-1", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "h-px bg-line flex-1" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[11px] text-text-muted font-bold", children: "أو لصق النص يدوياً" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "h-px bg-line flex-1" })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        "textarea",
        {
          rows: 4,
          value: importText,
          onChange: (e) => setImportText(e.target.value),
          placeholder: "ألصق هنا النص البرمجي الكامل للنسخة الاحتياطية...",
          className: "w-full bg-surface-raised border border-line rounded-[var(--radius-row)] p-3.5 text-xs font-mono text-start text-text-primary outline-none focus:ring-2 focus:ring-accent/40"
        }
      ),
      /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "button",
        {
          type: "button",
          onClick: () => handleImportData(),
          className: "w-full min-h-11 py-3 bg-gold hover:bg-gold/90 text-white font-black rounded-[var(--radius-row)] text-xs flex items-center justify-center gap-2 cursor-pointer transition-colors",
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Upload, { className: "w-4 h-4" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "تأكيد استعادة واستيراد البيانات الآن" })
          ]
        }
      ),
      showImportResult && /* @__PURE__ */ jsxRuntimeExports.jsx(
        "p",
        {
          className: `p-3 rounded-[var(--radius-row)] text-xs font-black text-center border ${showImportResult.includes("بنجاح") ? "bg-accent/10 text-accent-text border-accent/25" : "bg-danger/10 text-danger border-danger/25"}`,
          children: showImportResult
        }
      )
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-surface-card rounded-[var(--radius-card)] p-4 border border-line flex items-center justify-between gap-3 flex-wrap", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2 text-xs text-text-secondary font-medium", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Info, { className: "w-4 h-4 text-text-muted shrink-0" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
          "الإصدار المثبت:",
          " ",
          /* @__PURE__ */ jsxRuntimeExports.jsxs("strong", { className: "font-mono text-text-primary", children: [
            "v",
            CURRENT_RELEASE.version
          ] }),
          " ",
          "(بناء ",
          toArabicNumbers(CURRENT_RELEASE.buildNumber),
          ")"
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[11px] text-text-muted font-bold", children: "فحص التحديثات وسجل الإصدارات متاح من القائمة الجانبية" })
    ] })
  ] });
}
const SECTION_ICONS = {
  heroCard: House,
  progressCard: ChartColumn,
  quranSummary: BookOpen,
  khushuSummary: Moon,
  companionInsights: Lightbulb,
  sacredHours: Sparkles,
  featureDiscovery: Lightbulb,
  pinnedFavorite: Heart
};
function DashboardSectionsTab() {
  const [dashboardSections, setDashboardSections] = reactExports.useState(
    () => getDashboardSectionsConfig()
  );
  const handleToggleDashboardSection = (id) => {
    setDashboardSections((prev) => {
      const updated = { ...prev, [id]: !prev[id] };
      saveDashboardSectionsConfig(updated);
      return updated;
    });
  };
  const toggleableSections = Object.keys(DASHBOARD_SECTION_REGISTRY).filter(
    (id) => !DASHBOARD_SECTION_REGISTRY[id].alwaysVisible
  );
  const enabledCount = toggleableSections.filter(
    (id) => dashboardSections[id] ?? DASHBOARD_SECTION_REGISTRY[id].defaultEnabled
  ).length;
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-5", dir: "rtl", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2.5", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-9 h-9 rounded-[var(--radius-row)] bg-accent/10 border border-accent/20 flex items-center justify-center shrink-0", children: /* @__PURE__ */ jsxRuntimeExports.jsx(SlidersVertical, { className: "w-4.5 h-4.5 text-accent-text" }) }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "text-base sm:text-lg font-black text-text-primary", children: "تخصيص شاشة الرئيسية" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-text-muted font-medium", children: "اختر الأقسام والبطاقات المعروضة في الصفحة الرئيسية لتناسب احتياجك اليومي" })
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-surface-card rounded-[var(--radius-card)] p-4 sm:p-5 border border-line space-y-4", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between gap-2", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs font-black text-text-secondary", children: "الأقسام الاختيارية" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-[11px] font-black text-accent-text bg-accent/10 border border-accent/25 px-2.5 py-0.5 rounded-[var(--radius-row)] tabular-nums", children: [
          toArabicNumbers(enabledCount),
          " من ",
          toArabicNumbers(toggleableSections.length),
          " مفعّلة"
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "space-y-2.5", children: Object.keys(DASHBOARD_SECTION_REGISTRY).map((secId) => {
        const sec = DASHBOARD_SECTION_REGISTRY[secId];
        const isEnabled = sec.alwaysVisible ? true : dashboardSections[secId] ?? sec.defaultEnabled;
        const Icon = SECTION_ICONS[secId];
        return /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "div",
          {
            className: "p-3.5 bg-surface-raised rounded-[var(--radius-row)] border border-line flex items-center gap-3",
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-9 h-9 rounded-[var(--radius-row)] bg-surface-card border border-line flex items-center justify-center shrink-0", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { className: "w-4 h-4 text-accent-text" }) }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-0.5 text-right flex-1 min-w-0", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2 flex-wrap", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs font-black text-text-primary", children: sec.label }),
                  sec.alwaysVisible && /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[10px] bg-accent/10 text-accent-text font-extrabold px-2 py-0.5 rounded-[var(--radius-row)] border border-accent/25 whitespace-nowrap", children: "أساسي" })
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-[11px] text-text-muted font-medium leading-relaxed", children: sec.description })
              ] }),
              !sec.alwaysVisible ? /* @__PURE__ */ jsxRuntimeExports.jsx(
                ToggleSwitch,
                {
                  checked: isEnabled,
                  onChange: () => handleToggleDashboardSection(secId),
                  ariaLabel: sec.label
                }
              ) : /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-xs font-black text-accent-text flex items-center gap-1 shrink-0 whitespace-nowrap", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(CircleCheck, { className: "w-3.5 h-3.5" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "مفعّل" })
              ] })
            ]
          },
          secId
        );
      }) }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-xs text-accent-text font-bold flex items-center justify-center gap-1.5 pt-3 border-t border-line", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Lightbulb, { className: "w-3.5 h-3.5 shrink-0" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "الأقسام غير المفعّلة لا يتم تحميلها لتوفير السرعة والأداء." })
      ] })
    ] })
  ] });
}
const DEFAULT_MOSQUE_THEMES = [
  {
    id: "auto",
    name: "تلقائي مع الوقت",
    desc: "يتغير مع وقت الصلاة والجمعة"
  },
  {
    id: "mosque_1",
    name: "صورة مسجد ١",
    desc: "المسجد النهاري المشرق"
  },
  {
    id: "mosque_2",
    name: "صورة مسجد ٢",
    desc: "المسجد الليلي الروحاني"
  },
  {
    id: "mosque_3",
    name: "صورة مسجد ٣",
    desc: "أجواء يوم الجمعة المباركة"
  },
  {
    id: "mosque_4",
    name: "صورة مسجد ٤",
    desc: "المحراب والمآذن العالية"
  }
];
const TIMING_SLOT_OPTIONS = [
  { id: "none", label: "يدوي فقط (بدون توقيت)", desc: "يظهر فقط عند اختياره يدوياً", iconKey: "image" },
  { id: "fajr", label: "صلاة الفجر", desc: "من أذان الفجر حتى الشروق", iconKey: "moon" },
  { id: "sunrise", label: "الشروق والضحى", desc: "من الشروق حتى الظهر", iconKey: "sunrise" },
  { id: "dhuhr", label: "صلاة الظهر", desc: "من أذان الظهر حتى العصر", iconKey: "sun" },
  { id: "asr", label: "صلاة العصر", desc: "من أذان العصر حتى المغرب", iconKey: "sun" },
  { id: "maghrib", label: "صلاة المغرب", desc: "من أذان المغرب حتى العشاء", iconKey: "sunset" },
  { id: "isha", label: "صلاة العشاء والليل", desc: "من أذان العشاء حتى الفجر", iconKey: "moon" },
  { id: "day", label: "كامل النهار", desc: "طوال ساعات النهار", iconKey: "sun" },
  { id: "night", label: "كامل الليل", desc: "طوال ساعات الليل", iconKey: "sparkles" },
  { id: "friday", label: "يوم الجمعة المبارك", desc: "طوال يوم الجمعة", iconKey: "sparkles" }
];
const renderTimingIcon = (key, className = "w-3.5 h-3.5 shrink-0") => {
  switch (key) {
    case "moon":
      return /* @__PURE__ */ jsxRuntimeExports.jsx(Moon, { className, "aria-hidden": "true" });
    case "sunrise":
      return /* @__PURE__ */ jsxRuntimeExports.jsx(Sunrise, { className, "aria-hidden": "true" });
    case "sun":
      return /* @__PURE__ */ jsxRuntimeExports.jsx(Sun, { className, "aria-hidden": "true" });
    case "sunset":
      return /* @__PURE__ */ jsxRuntimeExports.jsx(Sunset, { className, "aria-hidden": "true" });
    case "sparkles":
      return /* @__PURE__ */ jsxRuntimeExports.jsx(Sparkles, { className, "aria-hidden": "true" });
    default:
      return /* @__PURE__ */ jsxRuntimeExports.jsx(Image, { className, "aria-hidden": "true" });
  }
};
const ThemeCardThumbnail = reactExports.memo(function ThemeCardThumbnail2({
  themeId
}) {
  if (themeId.startsWith("custom_") || themeId.startsWith("data:")) {
    const dataUrl = themeId.startsWith("data:") ? themeId : getCustomWallpaperSync(themeId);
    if (dataUrl) {
      return /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-full h-full relative overflow-hidden select-none bg-surface-page shrink-0", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
        "img",
        {
          src: dataUrl,
          alt: "صورة مخصصة",
          className: "w-full h-full object-cover shrink-0",
          referrerPolicy: "no-referrer"
        }
      ) });
    }
  }
  switch (themeId) {
    case "auto":
      return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "w-full h-full grid grid-cols-3 grid-rows-2 gap-[1px] bg-surface-raised overflow-hidden relative select-none shrink-0", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "bg-gradient-to-b from-zinc-900 via-sky-900 to-teal-700 flex items-center justify-center", children: /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-2.5 h-2.5 rounded-full bg-sky-300 opacity-80" }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "bg-gradient-to-b from-sky-400 via-sky-200 to-amber-100 flex items-center justify-center", children: /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-3 h-3 rounded-full bg-amber-400" }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "bg-gradient-to-b from-amber-200 via-sky-300 to-sky-500 flex items-center justify-center", children: /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-3 h-3 rounded-full bg-yellow-400" }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "bg-gradient-to-b from-amber-300 via-orange-400 to-rose-500 flex items-center justify-center", children: /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-2.5 h-2.5 rounded-full bg-orange-200" }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "bg-gradient-to-b from-zinc-900 via-rose-800 to-amber-600 flex items-center justify-center", children: /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-2.5 h-2.5 rounded-full bg-rose-400" }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "bg-gradient-to-b from-zinc-950 via-emerald-950 to-zinc-900 flex items-center justify-center", children: /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-2 h-2 rounded-full bg-yellow-100" }) })
      ] });
    case "mosque_1":
    case "classic":
    case "light_mosque":
      return /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-full h-full relative overflow-hidden select-none bg-surface-page shrink-0", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
        "img",
        {
          src: "/images/mosque_light.jpg",
          alt: "صورة مسجد ١",
          className: "w-full h-full object-cover shrink-0",
          referrerPolicy: "no-referrer",
          onError: (e) => {
            e.target.src = lightMosqueImg;
          }
        }
      ) });
    case "mosque_2":
    case "gold":
    case "dark_mosque":
    case "night_sky":
      return /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-full h-full relative overflow-hidden select-none bg-surface-page shrink-0", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
        "img",
        {
          src: "/images/mosque_dark.jpg",
          alt: "صورة مسجد ٢",
          className: "w-full h-full object-cover shrink-0",
          referrerPolicy: "no-referrer",
          onError: (e) => {
            e.target.src = darkMosqueImg;
          }
        }
      ) });
    case "mosque_3":
    case "friday":
      return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "w-full h-full relative overflow-hidden select-none bg-surface-page shrink-0", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "img",
          {
            src: "/images/friday_mosque.jpg",
            alt: "صورة مسجد ٣",
            className: "w-full h-full object-cover shrink-0",
            referrerPolicy: "no-referrer",
            onError: (e) => {
              e.target.src = fridayImg;
            }
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "absolute top-1.5 start-1.5 bg-black/65 backdrop-blur-xs text-white text-[10px] font-bold px-2 py-0.5 rounded-md", children: "يوم الجمعة" })
      ] });
    case "mosque_4":
    case "banner":
      return /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-full h-full relative overflow-hidden select-none bg-surface-page shrink-0", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
        "img",
        {
          src: "/images/mosque_banner.jpg",
          alt: "صورة مسجد ٤",
          className: "w-full h-full object-cover shrink-0",
          referrerPolicy: "no-referrer",
          onError: (e) => {
            e.target.src = bannerImg;
          }
        }
      ) });
    default:
      return /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-full h-full bg-surface-raised flex items-center justify-center text-text-muted text-xs shrink-0", children: /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: themeId }) });
  }
});
const SpiritualThemePicker = ({
  currentThemeId,
  onSelectTheme,
  className = "",
  columns = 2
}) => {
  const [customWallpapers, setCustomWallpapers] = reactExports.useState(
    () => getAllCustomWallpapersSync()
  );
  const [isUploading, setIsUploading] = reactExports.useState(false);
  const [uploadError, setUploadError] = reactExports.useState(null);
  const [pendingDeleteWallpaper, setPendingDeleteWallpaper] = reactExports.useState(null);
  const fileInputRef = reactExports.useRef(null);
  const [editingWallpaper, setEditingWallpaper] = reactExports.useState(null);
  const [pendingUploadFile, setPendingUploadFile] = reactExports.useState(null);
  const [selectedTimingSlot, setSelectedTimingSlot] = reactExports.useState("none");
  const [wallpaperCustomName, setWallpaperCustomName] = reactExports.useState("");
  reactExports.useEffect(() => {
    setCustomWallpapers(getAllCustomWallpapersSync());
    return subscribeCustomWallpapers(() => {
      setCustomWallpapers(getAllCustomWallpapersSync());
    });
  }, []);
  const handleFileInputChange = (e) => {
    var _a;
    const file = (_a = e.target.files) == null ? void 0 : _a[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setUploadError("يرجى اختيار ملف صورة صالح (JPEG أو PNG أو WebP)");
      if (e.target) e.target.value = "";
      return;
    }
    setUploadError(null);
    setPendingUploadFile(file);
    const count = customWallpapers.length + 1;
    setWallpaperCustomName(`صورة خاصة ${count}`);
    setSelectedTimingSlot("none");
    if (e.target) {
      e.target.value = "";
    }
  };
  const handleConfirmUploadWithTiming = async () => {
    if (!pendingUploadFile) return;
    setIsUploading(true);
    try {
      const saved = await saveCustomWallpaper(
        pendingUploadFile,
        wallpaperCustomName,
        selectedTimingSlot
      );
      if (saved) {
        onSelectTheme(saved.id, saved.name);
      }
    } catch (err) {
      console.error("[SpiritualThemePicker] Error saving wallpaper:", err);
      setUploadError("تعذر حفظ الصورة المختارة، يرجى المحاولة بصورة أخرى.");
    } finally {
      setIsUploading(false);
      setPendingUploadFile(null);
    }
  };
  const handleOpenAssignTimingModal = (e, custom) => {
    e.stopPropagation();
    setEditingWallpaper(custom);
    setSelectedTimingSlot(custom.timingSlot || "none");
    setWallpaperCustomName(custom.name);
  };
  const handleSaveTimingSlot = async () => {
    if (!editingWallpaper) return;
    try {
      if (wallpaperCustomName.trim() && wallpaperCustomName !== editingWallpaper.name) {
        await renameCustomWallpaper(editingWallpaper.id, wallpaperCustomName);
      }
      await assignTimingToWallpaper(editingWallpaper.id, selectedTimingSlot);
    } catch (err) {
      console.error("[SpiritualThemePicker] Error updating wallpaper timing:", err);
    } finally {
      setEditingWallpaper(null);
    }
  };
  const handleRequestDeleteCustom = (e, id, name) => {
    e.stopPropagation();
    setPendingDeleteWallpaper({ id, name });
  };
  const handleConfirmDeleteCustom = async () => {
    if (!pendingDeleteWallpaper) return;
    const { id } = pendingDeleteWallpaper;
    setPendingDeleteWallpaper(null);
    await deleteCustomWallpaper(id);
    if (currentThemeId === id) {
      onSelectTheme("auto", "تلقائي مع الوقت");
    }
  };
  const isThemeActive = (id) => {
    const active = currentThemeId || "auto";
    if (active === id) return true;
    if (id === "mosque_1" && (active === "classic" || active === "light_mosque")) return true;
    if (id === "mosque_2" && (active === "gold" || active === "dark_mosque" || active === "night_sky"))
      return true;
    if (id === "mosque_3" && active === "friday") return true;
    if (id === "mosque_4" && active === "banner") return true;
    return false;
  };
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: `space-y-3 ${className}`, dir: "rtl", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      "input",
      {
        ref: fileInputRef,
        type: "file",
        accept: "image/*",
        "aria-label": "إضافة صورة من جهازك",
        className: "hidden",
        onChange: handleFileInputChange
      }
    ),
    uploadError && /* @__PURE__ */ jsxRuntimeExports.jsxs(
      "div",
      {
        role: "alert",
        className: "p-2.5 rounded-[var(--radius-row)] bg-danger/12 border border-danger/30 text-danger text-xs font-bold flex items-center justify-between gap-2",
        children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "flex items-center gap-1.5", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(TriangleAlert, { className: "w-4 h-4 shrink-0", "aria-hidden": "true" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: uploadError })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "button",
            {
              type: "button",
              onClick: () => setUploadError(null),
              className: "p-1 hover:bg-danger/15 rounded-md cursor-pointer",
              "aria-label": "إغلاق رسالة الخطأ",
              children: /* @__PURE__ */ jsxRuntimeExports.jsx(X, { className: "w-3.5 h-3.5", "aria-hidden": "true" })
            }
          )
        ]
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: `grid ${columns === 2 ? "grid-cols-2" : "grid-cols-2 sm:grid-cols-3"} gap-2.5`, children: [
      DEFAULT_MOSQUE_THEMES.map((theme) => {
        const isSelected = isThemeActive(theme.id);
        return /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "button",
          {
            type: "button",
            onClick: () => onSelectTheme(theme.id, theme.name),
            className: `group rounded-[var(--radius-card)] overflow-hidden border text-center transition-colors cursor-pointer flex flex-col justify-between bg-surface-card relative ${isSelected ? "border-accent ring-2 ring-accent/30" : "border-line hover:border-accent/40"}`,
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "w-full aspect-[16/10] relative overflow-hidden bg-surface-raised border-b border-line shrink-0", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(ThemeCardThumbnail, { themeId: theme.id }),
                isSelected && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "absolute top-2 start-2 w-5 h-5 rounded-full bg-accent text-white flex items-center justify-center shadow-md z-20", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Check, { className: "w-3 h-3 stroke-[3]", "aria-hidden": "true" }) })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-2 flex flex-col items-center justify-center gap-0.5 w-full text-center", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-center gap-1 w-full", children: [
                  theme.id === "auto" && /* @__PURE__ */ jsxRuntimeExports.jsx(RefreshCw, { className: "w-3 h-3 text-accent-text shrink-0", "aria-hidden": "true" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs font-black text-text-primary leading-tight", children: theme.name })
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[11px] text-text-muted leading-tight truncate max-w-full", children: theme.desc })
              ] })
            ]
          },
          theme.id
        );
      }),
      customWallpapers.map((custom) => {
        const isSelected = currentThemeId === custom.id;
        const assignedSlot = TIMING_SLOT_OPTIONS.find(
          (s) => s.id === custom.timingSlot && s.id !== "none"
        );
        return /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "div",
          {
            onClick: () => onSelectTheme(custom.id, custom.name),
            className: `group rounded-[var(--radius-card)] overflow-hidden border text-center transition-colors cursor-pointer flex flex-col justify-between bg-surface-card relative ${isSelected ? "border-accent ring-2 ring-accent/30" : "border-line hover:border-accent/40"}`,
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "w-full aspect-[16/10] relative overflow-hidden bg-surface-raised border-b border-line shrink-0", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(ThemeCardThumbnail, { themeId: custom.id }),
                isSelected && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "absolute top-2 start-2 w-5 h-5 rounded-full bg-accent text-white flex items-center justify-center shadow-md z-20", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Check, { className: "w-3 h-3 stroke-[3]", "aria-hidden": "true" }) }),
                assignedSlot && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "absolute bottom-1.5 start-1.5 max-w-[85%] px-1.5 py-0.5 rounded-md bg-black/75 text-gold-text border border-gold/30 text-[10px] font-bold flex items-center gap-1 z-20 backdrop-blur-xs", children: [
                  renderTimingIcon(assignedSlot.iconKey, "w-3 h-3 shrink-0"),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "truncate", children: assignedSlot.label })
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "absolute top-1.5 end-1.5 flex items-center gap-1 z-20", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(
                    "button",
                    {
                      type: "button",
                      "aria-label": `تحديد وقت ظهور ${custom.name}`,
                      onClick: (e) => handleOpenAssignTimingModal(e, custom),
                      className: "w-7 h-7 rounded-[var(--radius-row)] bg-black/75 hover:bg-accent text-gold-text hover:text-white flex items-center justify-center transition-colors cursor-pointer",
                      title: "تحديد موعد ظهور الصورة مع الصلاة",
                      children: /* @__PURE__ */ jsxRuntimeExports.jsx(Clock, { className: "w-3.5 h-3.5", "aria-hidden": "true" })
                    }
                  ),
                  /* @__PURE__ */ jsxRuntimeExports.jsx(
                    "button",
                    {
                      type: "button",
                      "aria-label": `حذف ${custom.name}`,
                      onClick: (e) => handleRequestDeleteCustom(e, custom.id, custom.name),
                      className: "w-7 h-7 rounded-[var(--radius-row)] bg-danger text-white hover:opacity-90 flex items-center justify-center transition-opacity cursor-pointer",
                      title: "حذف هذه الصورة",
                      children: /* @__PURE__ */ jsxRuntimeExports.jsx(Trash2, { className: "w-3.5 h-3.5", "aria-hidden": "true" })
                    }
                  )
                ] })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-2 flex flex-col items-center justify-center gap-0.5 w-full text-center", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs font-black text-text-primary leading-tight truncate max-w-full", children: custom.name }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[11px] text-text-muted leading-tight", children: assignedSlot ? `مخصصة لـ ${assignedSlot.label}` : "صورة خاصة (يدوي)" })
              ] })
            ]
          },
          custom.id
        );
      }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "button",
        {
          type: "button",
          disabled: isUploading,
          onClick: () => {
            var _a;
            return (_a = fileInputRef.current) == null ? void 0 : _a.click();
          },
          className: "rounded-[var(--radius-card)] border-2 border-dashed border-accent/40 hover:border-accent bg-surface-raised hover:bg-accent/10 transition-colors cursor-pointer flex flex-col items-center justify-center p-4 min-h-[140px] text-center gap-2 group",
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-10 h-10 rounded-[var(--radius-row)] bg-accent/15 text-accent-text flex items-center justify-center group-hover:scale-105 transition-transform", children: isUploading ? /* @__PURE__ */ jsxRuntimeExports.jsx(LoaderCircle, { className: "w-5 h-5 animate-spin", "aria-hidden": "true" }) : /* @__PURE__ */ jsxRuntimeExports.jsx(ImagePlus, { className: "w-5 h-5", "aria-hidden": "true" }) }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs font-black text-accent-text block", children: isUploading ? "جارٍ إضافة الصورة..." : "أضف صورة من جهازك" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[11px] text-text-muted block mt-0.5", children: "جودة أصلية كاملة بدون ضغط" })
            ] })
          ]
        }
      )
    ] }),
    pendingDeleteWallpaper && /* @__PURE__ */ jsxRuntimeExports.jsx(
      "div",
      {
        className: "fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4",
        dir: "rtl",
        children: /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "div",
          {
            role: "dialog",
            "aria-modal": "true",
            "aria-label": "تأكيد حذف الصورة الخاصة",
            className: "bg-surface-card rounded-[var(--radius-card)] p-5 max-w-sm w-full border border-line shadow-2xl space-y-4 text-right",
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2.5", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-9 h-9 rounded-[var(--radius-row)] bg-danger/15 text-danger flex items-center justify-center shrink-0", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Trash2, { className: "w-4.5 h-4.5", "aria-hidden": "true" }) }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "text-sm font-black text-text-primary", children: "حذف الخلفية الخاصة" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-xs text-text-muted", children: [
                    'هل أنت متأكد من حذف "',
                    pendingDeleteWallpaper.name,
                    '"؟'
                  ] })
                ] })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-end gap-2 pt-2 border-t border-line", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "button",
                  {
                    type: "button",
                    onClick: () => setPendingDeleteWallpaper(null),
                    className: "min-h-10 px-4 py-2 rounded-[var(--radius-row)] text-xs font-bold bg-surface-raised border border-line text-text-secondary hover:text-text-primary cursor-pointer",
                    children: "إلغاء"
                  }
                ),
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "button",
                  {
                    type: "button",
                    onClick: handleConfirmDeleteCustom,
                    className: "min-h-10 px-4 py-2 rounded-[var(--radius-row)] text-xs font-black bg-danger text-white hover:opacity-90 cursor-pointer",
                    children: "تأكيد الحذف"
                  }
                )
              ] })
            ]
          }
        )
      }
    ),
    pendingUploadFile && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4", children: /* @__PURE__ */ jsxRuntimeExports.jsxs(
      "div",
      {
        role: "dialog",
        "aria-modal": "true",
        "aria-label": "إضافة صورة جديدة وتحديد توقيتها",
        className: "bg-surface-card rounded-[var(--radius-card)] p-5 max-w-md w-full border border-line shadow-2xl space-y-4 text-right",
        children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between pb-3 border-b border-line", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(ImagePlus, { className: "w-5 h-5 text-accent-text shrink-0", "aria-hidden": "true" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "text-sm sm:text-base font-black text-text-primary", children: "إضافة صورة جديدة وتحديد توقيتها" })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "button",
              {
                type: "button",
                onClick: () => setPendingUploadFile(null),
                "aria-label": "إغلاق",
                className: "w-8 h-8 rounded-[var(--radius-row)] bg-surface-raised border border-line text-text-secondary hover:text-text-primary flex items-center justify-center cursor-pointer",
                children: /* @__PURE__ */ jsxRuntimeExports.jsx(X, { className: "w-4 h-4", "aria-hidden": "true" })
              }
            )
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "block text-xs font-bold text-text-secondary mb-1.5", children: "اسم الصورة" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "input",
              {
                type: "text",
                value: wallpaperCustomName,
                onChange: (e) => setWallpaperCustomName(e.target.value),
                placeholder: "مثال: محراب الفجر، غروب المسجد...",
                className: "w-full min-h-11 px-3 py-2 rounded-[var(--radius-row)] text-xs bg-surface-raised border border-line text-text-primary focus:outline-hidden focus:ring-2 focus:ring-accent"
              }
            )
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "block text-xs font-bold text-text-secondary mb-1.5", children: "متى ترغب بظهور هذه الصورة؟ (تلقائي بدون تداخل)" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "grid grid-cols-2 gap-2 max-h-56 overflow-y-auto p-1", children: TIMING_SLOT_OPTIONS.map((slot) => {
              const isSlotActive = selectedTimingSlot === slot.id;
              const conflictWallpaper = slot.id !== "none" ? customWallpapers.find((w) => w.timingSlot === slot.id) : null;
              return /* @__PURE__ */ jsxRuntimeExports.jsxs(
                "button",
                {
                  type: "button",
                  onClick: () => setSelectedTimingSlot(slot.id),
                  className: `p-2.5 rounded-[var(--radius-row)] border text-right transition-colors flex flex-col gap-0.5 cursor-pointer ${isSlotActive ? "border-accent bg-accent/12 text-accent-text font-black" : "border-line bg-surface-raised hover:border-accent/40 text-text-secondary"}`,
                  children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between gap-1", children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-xs font-bold flex items-center gap-1.5", children: [
                        renderTimingIcon(slot.iconKey, "w-3.5 h-3.5 shrink-0"),
                        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: slot.label })
                      ] }),
                      isSlotActive && /* @__PURE__ */ jsxRuntimeExports.jsx(Check, { className: "w-3.5 h-3.5 text-accent-text stroke-[3] shrink-0" })
                    ] }),
                    /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[11px] opacity-80 font-normal", children: slot.desc }),
                    conflictWallpaper && !isSlotActive && /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-[10px] text-gold-text mt-0.5", children: [
                      "ستستبدل: ",
                      conflictWallpaper.name
                    ] })
                  ]
                },
                slot.id
              );
            }) })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-gold/10 border border-gold/25 rounded-[var(--radius-row)] p-2.5 text-[11px] text-gold-text flex items-start gap-1.5", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Sparkles, { className: "w-4 h-4 shrink-0 mt-0.5", "aria-hidden": "true" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "عند تخصيص توقيت محدد، سيتم إزالة هذا التوقيت تلقائياً من أي صورة سابقة لمنع التداخل تماماً." })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-end gap-2 pt-2 border-t border-line", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "button",
              {
                type: "button",
                onClick: () => setPendingUploadFile(null),
                className: "min-h-10 px-4 py-2 rounded-[var(--radius-row)] text-xs font-bold text-text-secondary hover:bg-surface-raised cursor-pointer",
                children: "إلغاء"
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsxs(
              "button",
              {
                type: "button",
                disabled: isUploading,
                onClick: handleConfirmUploadWithTiming,
                className: "min-h-10 px-5 py-2 rounded-[var(--radius-row)] text-xs font-black bg-accent hover:opacity-90 text-white flex items-center gap-1.5 cursor-pointer",
                children: [
                  isUploading ? /* @__PURE__ */ jsxRuntimeExports.jsx(LoaderCircle, { className: "w-4 h-4 animate-spin", "aria-hidden": "true" }) : /* @__PURE__ */ jsxRuntimeExports.jsx(Check, { className: "w-4 h-4", "aria-hidden": "true" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "حفظ وتطبيق الصورة" })
                ]
              }
            )
          ] })
        ]
      }
    ) }),
    editingWallpaper && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4", children: /* @__PURE__ */ jsxRuntimeExports.jsxs(
      "div",
      {
        role: "dialog",
        "aria-modal": "true",
        "aria-label": "تحديد توقيت ظهور الصورة",
        className: "bg-surface-card rounded-[var(--radius-card)] p-5 max-w-md w-full border border-line shadow-2xl space-y-4 text-right",
        children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between pb-3 border-b border-line", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(Clock, { className: "w-5 h-5 text-accent-text shrink-0", "aria-hidden": "true" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "text-sm sm:text-base font-black text-text-primary", children: "تحديد توقيت ظهور الصورة" })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "button",
              {
                type: "button",
                onClick: () => setEditingWallpaper(null),
                "aria-label": "إغلاق",
                className: "w-8 h-8 rounded-[var(--radius-row)] bg-surface-raised border border-line text-text-secondary hover:text-text-primary flex items-center justify-center cursor-pointer",
                children: /* @__PURE__ */ jsxRuntimeExports.jsx(X, { className: "w-4 h-4", "aria-hidden": "true" })
              }
            )
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "block text-xs font-bold text-text-secondary mb-1.5", children: "تعديل اسم الصورة" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "input",
              {
                type: "text",
                value: wallpaperCustomName,
                onChange: (e) => setWallpaperCustomName(e.target.value),
                className: "w-full min-h-11 px-3 py-2 rounded-[var(--radius-row)] text-xs bg-surface-raised border border-line text-text-primary focus:outline-hidden focus:ring-2 focus:ring-accent"
              }
            )
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "block text-xs font-bold text-text-secondary mb-1.5", children: "اختر وقت الصلاة أو الفترة المناسبة" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "grid grid-cols-2 gap-2 max-h-56 overflow-y-auto p-1", children: TIMING_SLOT_OPTIONS.map((slot) => {
              const isSlotActive = selectedTimingSlot === slot.id;
              const conflictWallpaper = slot.id !== "none" ? customWallpapers.find(
                (w) => w.timingSlot === slot.id && w.id !== editingWallpaper.id
              ) : null;
              return /* @__PURE__ */ jsxRuntimeExports.jsxs(
                "button",
                {
                  type: "button",
                  onClick: () => setSelectedTimingSlot(slot.id),
                  className: `p-2.5 rounded-[var(--radius-row)] border text-right transition-colors flex flex-col gap-0.5 cursor-pointer ${isSlotActive ? "border-accent bg-accent/12 text-accent-text font-black" : "border-line bg-surface-raised hover:border-accent/40 text-text-secondary"}`,
                  children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between gap-1", children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-xs font-bold flex items-center gap-1.5", children: [
                        renderTimingIcon(slot.iconKey, "w-3.5 h-3.5 shrink-0"),
                        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: slot.label })
                      ] }),
                      isSlotActive && /* @__PURE__ */ jsxRuntimeExports.jsx(Check, { className: "w-3.5 h-3.5 text-accent-text stroke-[3] shrink-0" })
                    ] }),
                    /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[11px] opacity-80 font-normal", children: slot.desc }),
                    conflictWallpaper && !isSlotActive && /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-[10px] text-gold-text mt-0.5", children: [
                      "ستستبدل: ",
                      conflictWallpaper.name
                    ] })
                  ]
                },
                slot.id
              );
            }) })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-info/10 border border-info/25 rounded-[var(--radius-row)] p-2.5 text-[11px] text-info flex items-start gap-1.5", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Sparkles, { className: "w-4 h-4 shrink-0 mt-0.5", "aria-hidden": "true" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "تغيير هذا الاختيار سيجعل الخلفية تتغير تلقائياً في هذا الموعد عند تفعيل النمط التلقائي للخلفيات." })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-end gap-2 pt-2 border-t border-line", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "button",
              {
                type: "button",
                onClick: () => setEditingWallpaper(null),
                className: "min-h-10 px-4 py-2 rounded-[var(--radius-row)] text-xs font-bold text-text-secondary hover:bg-surface-raised cursor-pointer",
                children: "إلغاء"
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsxs(
              "button",
              {
                type: "button",
                onClick: handleSaveTimingSlot,
                className: "min-h-10 px-5 py-2 rounded-[var(--radius-row)] text-xs font-black bg-accent hover:opacity-90 text-white flex items-center gap-1.5 cursor-pointer",
                children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(Check, { className: "w-4 h-4", "aria-hidden": "true" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "حفظ التعديلات" })
                ]
              }
            )
          ] })
        ]
      }
    ) })
  ] });
};
function ThemeSettingsTab({
  settings,
  setSettings
}) {
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-5", dir: "rtl", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2.5", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-9 h-9 rounded-[var(--radius-row)] bg-accent/10 border border-accent/20 flex items-center justify-center shrink-0", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Palette, { className: "w-4.5 h-4.5 text-accent-text" }) }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "text-base sm:text-lg font-black text-text-primary", children: "مظهر التطبيق وشكل الساعة" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-text-muted font-medium", children: "الألوان، نمط الواجهة، شكل الساعة، وخلفية بطاقة الصلاة" })
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-surface-card rounded-[var(--radius-card)] p-4 sm:p-5 border border-line space-y-4", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "text-sm font-black text-text-primary", children: "مظهر وسمة واجهة التطبيق" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "grid grid-cols-3 gap-2.5", children: [
        { id: "light", name: "مضيء", icon: Sun },
        { id: "dark", name: "ليلي", icon: Moon },
        { id: "system", name: "تلقائي", icon: Monitor }
      ].map((t) => {
        const Icon = t.icon;
        const isSelected = settings.theme === t.id || !settings.theme && t.id === "system";
        return /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "button",
          {
            type: "button",
            onClick: () => setSettings((prev) => ({ ...prev, theme: t.id })),
            className: `min-h-11 p-3.5 rounded-[var(--radius-row)] border flex flex-col items-center gap-1.5 font-black text-xs cursor-pointer transition-colors ${isSelected ? "border-accent bg-accent/10 text-accent-text" : "border-line bg-surface-raised text-text-secondary hover:text-text-primary"}`,
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { className: "w-4 h-4" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: t.name })
            ]
          },
          t.id
        );
      }) })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-surface-card rounded-[var(--radius-card)] p-4 sm:p-5 border border-line space-y-4", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Clock, { className: "w-4 h-4 text-accent-text shrink-0" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "text-sm font-black text-text-primary", children: "شكل وعرض الساعة" })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-text-muted leading-relaxed font-medium", children: "اختر مظهر عرض الساعة على الكارت الرئيسي؛ إما ساعة حائط بعقارب تقليدية أنيقة أو ساعة رقمية عصرية مع العد التنازلي." }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex bg-surface-raised p-1 rounded-[var(--radius-row)] border border-line gap-1", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "button",
          {
            type: "button",
            onClick: () => setSettings((prev) => ({ ...prev, clockStyle: "digital" })),
            className: `flex-1 min-h-10 py-2.5 px-2 rounded-[var(--radius-row)] text-xs font-black cursor-pointer transition-colors flex items-center justify-center gap-1.5 ${(settings.clockStyle || "digital") === "digital" ? "bg-accent text-white shadow-xs" : "text-text-secondary hover:text-text-primary"}`,
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(Clock, { className: "w-3.5 h-3.5 shrink-0" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "ساعة رقمية حديثة" })
            ]
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "button",
          {
            type: "button",
            onClick: () => setSettings((prev) => ({ ...prev, clockStyle: "analog" })),
            className: `flex-1 min-h-10 py-2.5 px-2 rounded-[var(--radius-row)] text-xs font-black cursor-pointer transition-colors flex items-center justify-center gap-1.5 ${(settings.clockStyle || "digital") === "analog" ? "bg-accent text-white shadow-xs" : "text-text-secondary hover:text-text-primary"}`,
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(Clock, { className: "w-3.5 h-3.5 shrink-0" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "ساعة عقارب تقليدية" })
            ]
          }
        )
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-surface-card rounded-[var(--radius-card)] p-4 sm:p-5 border border-line space-y-4", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Sparkles, { className: "w-4 h-4 text-gold-text shrink-0" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "text-sm font-black text-text-primary", children: "شكل وأسلوب التطبيق" })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-text-muted leading-relaxed font-medium", children: "غيّر النمط العام للتطبيق بين المظهر الإيماني المشرق والأسلوب الزجاجي الداكن المريح للعين." }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "grid grid-cols-2 gap-2.5", children: [
        { id: "faith-bright", name: "النمط الإيماني", desc: "ألوان مشرقة مستوحاة من كسوة الكعبة والزخارف الذهبية", Icon: Sun },
        { id: "glass-dark", name: "النمط الزجاجي", desc: "مظهر زجاجي شفاف مع تدرجات داكنة وهادئة ومريحة", Icon: Moon }
      ].map((style) => {
        const Icon = style.Icon;
        const isSelected = (settings.appStyle || "glass-dark") === style.id;
        return /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "button",
          {
            type: "button",
            onClick: () => setSettings((prev) => ({ ...prev, appStyle: style.id })),
            className: `min-h-11 p-3.5 rounded-[var(--radius-row)] border text-right flex flex-col justify-between gap-1.5 transition-colors cursor-pointer ${isSelected ? "border-accent bg-accent/10 text-accent-text" : "border-line bg-surface-raised text-text-secondary hover:text-text-primary"}`,
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-xs font-black text-text-primary flex items-center gap-1.5", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { className: "w-3.5 h-3.5 text-gold-text shrink-0" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: style.name })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[11px] text-text-muted leading-snug font-medium block", children: style.desc })
            ]
          },
          style.id
        );
      }) })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-surface-card rounded-[var(--radius-card)] p-4 sm:p-5 border border-line space-y-4", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Image, { className: "w-4 h-4 text-accent-text shrink-0" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "text-sm font-black text-text-primary", children: "خلفية كارت الصلاة الرئيسي" })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-text-muted leading-relaxed font-medium", children: "اختر مظهر وخلفية المسجد المعروضة في الكارت الرئيسي بقمة الشاشة ليتناسب مع ذوقك اليومي." }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "pt-3 border-t border-line space-y-2.5", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs font-black text-text-secondary block", children: "نمط عرض الرسم والتفاصيل" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "grid grid-cols-3 gap-1.5 bg-surface-raised p-1.5 rounded-[var(--radius-row)] border border-line", children: [
          { id: "lineArt", name: "خط ذهبي رفيع", desc: "رسم متجهات خفيف", Icon: Feather },
          { id: "illustrated", name: "صور مصوّرة", desc: "خلفيات دقيقة", Icon: Image },
          { id: "auto", name: "تلقائي ذكي", desc: "بحسب الإتاحة", Icon: Zap }
        ].map((m) => {
          const Icon = m.Icon;
          const active = (settings.backdropRenderMode || "auto") === m.id;
          return /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "button",
            {
              type: "button",
              onClick: () => setSettings((prev) => ({ ...prev, backdropRenderMode: m.id })),
              className: `min-h-10 py-2 px-1.5 rounded-[var(--radius-row)] text-center transition-colors cursor-pointer flex flex-col items-center justify-center gap-0.5 ${active ? "bg-accent text-white font-black shadow-xs" : "text-text-secondary hover:text-text-primary font-bold"}`,
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-[11px] leading-tight flex items-center gap-1", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { className: "w-3 h-3 shrink-0" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: m.name })
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: `text-[10px] hidden sm:block ${active ? "text-white/80" : "text-text-muted"}`, children: m.desc })
              ]
            },
            m.id
          );
        }) })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-2 pt-1", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs font-bold text-text-secondary", children: "درجة شفافية صورة خلفية بطاقة الصلاة" }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-xs font-black text-accent-text tabular-nums", children: [
            toArabicNumbers(settings.backdropOpacity ?? 75),
            "%"
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "input",
          {
            type: "range",
            min: "10",
            max: "100",
            step: "5",
            value: settings.backdropOpacity ?? 75,
            onChange: (e) => {
              const val = parseInt(e.target.value, 10);
              setSettings((prev) => ({ ...prev, backdropOpacity: val }));
            },
            className: "w-full accent-accent h-2 bg-surface-raised rounded-lg cursor-pointer"
          }
        )
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-3 pt-2 border-t border-line", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between gap-2 flex-wrap", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs font-black text-text-primary", children: "خلفيات وصور المساجد أو إضافة صورة مخصصة:" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[11px] text-accent-text font-bold bg-accent/10 px-2.5 py-0.5 rounded-[var(--radius-row)] border border-accent/20", children: "جودة أصلية بدون ضغط" })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          SpiritualThemePicker,
          {
            currentThemeId: settings.backdropStyle || "auto",
            onSelectTheme: (themeId) => {
              setSettings((prev) => ({
                ...prev,
                backdropStyle: themeId,
                backdropRenderMode: "illustrated"
              }));
            },
            columns: 2
          }
        )
      ] })
    ] })
  ] });
}
function LocationSettingsTab({
  settings,
  setSettings,
  setAppModal
}) {
  const isNative = Capacitor.isNativePlatform();
  const [isAutoLocating, setIsAutoLocating] = reactExports.useState(false);
  const [citySearchFilter, setCitySearchFilter] = reactExports.useState("");
  const [locationStatusMsg, setLocationStatusMsg] = reactExports.useState("");
  const [locationErrorReason, setLocationErrorReason] = reactExports.useState();
  const [customLat, setCustomLat] = reactExports.useState("");
  const [customLng, setCustomLng] = reactExports.useState("");
  const [showManualCoords, setShowManualCoords] = reactExports.useState(false);
  const [showGpsGuide, setShowGpsGuide] = reactExports.useState(false);
  const qiblaBearing = Math.round(calculateQiblaBearing(settings.latitude, settings.longitude));
  const qiblaCompass = bearingToCompassLabel(calculateQiblaBearing(settings.latitude, settings.longitude));
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-4", dir: "rtl", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2.5", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-9 h-9 rounded-[var(--radius-row)] bg-accent/10 border border-accent/20 flex items-center justify-center shrink-0", children: /* @__PURE__ */ jsxRuntimeExports.jsx(MapPin, { className: "w-4.5 h-4.5 text-accent-text" }) }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "text-base sm:text-lg font-black text-text-primary", children: "إعدادات الموقع الجغرافي والـ GPS" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-text-muted font-medium", children: "ضبط المدينة أو الإحداثيات لحساب المواقيت واتجاه القبلة" })
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-surface-card rounded-[var(--radius-card)] p-4 border border-line space-y-3.5", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between gap-2 border-b border-line pb-3 flex-wrap", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2.5 min-w-0", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-10 h-10 bg-accent text-white rounded-[var(--radius-row)] flex items-center justify-center shrink-0", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Globe, { className: "w-5 h-5" }) }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[11px] text-text-muted font-bold block", children: "الموقع والمدينة الحالية" }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("h3", { className: "text-base font-black text-text-primary flex items-center gap-2 flex-wrap", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: settings.cityName || "غير محدد" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[11px] bg-accent/10 text-accent-text font-extrabold px-2 py-0.5 rounded-[var(--radius-row)] border border-accent/25 whitespace-nowrap", children: "نشط" })
            ] })
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "button",
          {
            type: "button",
            onClick: () => {
              window.dispatchEvent(new CustomEvent("change-main-tab", { detail: { tab: "qibla" } }));
            },
            className: "min-h-10 py-1.5 px-3 bg-surface-raised hover:border-accent/40 text-accent-text border border-line rounded-[var(--radius-row)] text-xs font-black cursor-pointer transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0",
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(Compass, { className: "w-4 h-4 shrink-0" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "اتجاه القبلة" })
            ]
          }
        )
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-text-secondary leading-relaxed font-medium", children: "تحديد موقعك الجغرافي الدقيق يُستخدم لحساب أوقات الشروق والغروب ومواقيت الصلاة الخمسة بدقة فلكية متناهية بدون الحاجة لاتصال بالإنترنت." }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-3 gap-2 pt-0.5", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-2.5 bg-surface-raised rounded-[var(--radius-row)] text-center space-y-1 border border-line", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[11px] text-text-muted font-bold block", children: "خط العرض (Lat)" }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-xs font-black text-accent-text font-mono tabular-nums", children: [
            settings.latitude.toFixed(4),
            "°"
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-2.5 bg-surface-raised rounded-[var(--radius-row)] text-center space-y-1 border border-line", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[11px] text-text-muted font-bold block", children: "خط الطول (Lng)" }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-xs font-black text-accent-text font-mono tabular-nums", children: [
            settings.longitude.toFixed(4),
            "°"
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-2.5 bg-surface-raised rounded-[var(--radius-row)] text-center space-y-1 border border-line", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[11px] text-text-muted font-bold block", children: "زاوية القبلة" }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-xs font-black text-gold-text tabular-nums", children: [
            toArabicNumbers(qiblaBearing),
            "° (",
            qiblaCompass,
            ")"
          ] })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-surface-card rounded-[var(--radius-card)] p-4 border border-line space-y-3.5", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Navigation, { className: "w-4 h-4 text-accent-text shrink-0" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "text-sm font-black text-text-primary", children: "التحديد التلقائي للموقع (GPS / شبكة الاتصال)" })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-text-muted leading-relaxed font-medium", children: "اضغط على الزر التالي ليقوم التطبيق بالاستعلام التلقائي من حساس الـ GPS في جهازك أو عبر الشبكة لتحديد أقرب مدينة بدقة." }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        "button",
        {
          type: "button",
          disabled: isAutoLocating,
          onClick: async () => {
            setIsAutoLocating(true);
            setLocationStatusMsg("");
            setLocationErrorReason(void 0);
            try {
              const res = await detectUserLocation();
              if (res.source === "fallback") {
                setLocationErrorReason(res.errorReason);
                setLocationStatusMsg(
                  res.message || "تعذر التحديد التلقائي. تم الإبقاء على مدينتك الحالية؛ يمكنك الاختيار يدوياً من القائمة."
                );
                return;
              }
              setSettings((prev) => ({
                ...prev,
                latitude: res.latitude,
                longitude: res.longitude,
                cityName: res.cityName
              }));
              setLocationStatusMsg(res.message || `تم تحديث الموقع إلى ${res.cityName}`);
            } catch (e) {
              console.error(e);
              setLocationErrorReason("unavailable");
              setLocationStatusMsg(
                isNative ? "تعذر تحديد الموقع عبر التطبيق حالياً. تأكد من منح إذن الموقع وتفعيل الـ GPS في الهاتف." : "فشل تحديد الموقع تلقائياً. يرجى التأكد من سماح المتصفح بإذن الموقع الجغرافي أو اختيار مدينتك من القائمة أسفله."
              );
            } finally {
              setIsAutoLocating(false);
            }
          },
          className: "w-full min-h-11 py-3 px-4 bg-accent hover:bg-accent/90 text-white rounded-[var(--radius-row)] text-xs font-black transition-colors cursor-pointer flex items-center justify-center gap-2 disabled:opacity-60",
          children: isAutoLocating ? /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(LoaderCircle, { className: "w-4 h-4 animate-spin text-white" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "جاري تحديد موقعك التلقائي بدقة فلكية..." })
          ] }) : /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Navigation, { className: "w-4 h-4 text-white" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "تحديث موقعي التلقائي الآن (GPS)" })
          ] })
        }
      ),
      locationStatusMsg && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-2.5", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "div",
          {
            className: `p-3 rounded-[var(--radius-row)] text-xs font-bold flex items-center justify-center gap-2 text-center border ${locationErrorReason || locationStatusMsg.includes("تعذر") || locationStatusMsg.includes("فشل") || locationStatusMsg.includes("رفض") ? "bg-gold/10 border-gold/30 text-gold-text" : "bg-accent/10 border-accent/25 text-accent-text"}`,
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(CircleCheck, { className: "w-4 h-4 shrink-0" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: locationStatusMsg })
            ]
          }
        ),
        isNative && (locationErrorReason === "permission_denied" || locationErrorReason === "gps_disabled") && /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "button",
          {
            type: "button",
            onClick: () => openNativeLocationSettings(locationErrorReason === "permission_denied"),
            className: "w-full min-h-10 py-2 px-3 rounded-[var(--radius-row)] bg-surface-raised border border-accent/40 text-accent-text text-xs font-black flex items-center justify-center gap-1.5 hover:bg-accent/10 transition-colors cursor-pointer",
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(Settings2, { className: "w-4 h-4 shrink-0" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: locationErrorReason === "permission_denied" ? "فتح إعدادات أذونات تطبيق همّتي" : "فتح إعدادات تفعيل الـ GPS في الهاتف" })
            ]
          }
        )
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-surface-card rounded-[var(--radius-card)] p-4 sm:p-5 border border-line space-y-3", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(MapPin, { className: "w-4 h-4 text-accent-text shrink-0" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "text-sm font-black text-text-primary", children: "اختصارات سريعة للمدن والمحافظات الكبرى" })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-text-muted leading-relaxed font-medium", children: "اضغط على أي مدينة لاختيارها فوراً وتعديل المواقيت وإحداثيات القبلة تلقائياً:" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex flex-wrap gap-2 pt-1", children: [
        { name: "Cairo", label: "القاهرة" },
        { name: "Alexandria", label: "الإسكندرية" },
        { name: "Makkah", label: "مكة المكرمة" },
        { name: "Medina", label: "المدينة المنورة" },
        { name: "Riyadh", label: "الرياض" },
        { name: "Jeddah", label: "جدة" },
        { name: "Dubai", label: "دبي" },
        { name: "Amman", label: "عمان" },
        { name: "Dammam", label: "الدمام" },
        { name: "Baghdad", label: "بغداد" },
        { name: "Tunis", label: "تونس" },
        { name: "Casablanca", label: "الدار البيضاء" }
      ].map((item) => {
        const cityData = POPULAR_CITIES.find((c) => c.name === item.name || c.arabicName === item.label);
        if (!cityData) return null;
        const isSelected = settings.cityName === cityData.arabicName || settings.cityName === cityData.name;
        return /* @__PURE__ */ jsxRuntimeExports.jsx(
          "button",
          {
            type: "button",
            onClick: () => {
              setSettings((prev) => ({
                ...prev,
                cityName: cityData.arabicName,
                latitude: cityData.lat,
                longitude: cityData.lng,
                timezoneId: cityData.timezone
              }));
              setLocationStatusMsg(`تم تحديد ${cityData.arabicName} بنجاح`);
            },
            className: `min-h-10 py-2 px-3.5 rounded-[var(--radius-row)] text-xs font-black transition-colors cursor-pointer border whitespace-nowrap ${isSelected ? "bg-accent text-white border-accent shadow-xs" : "bg-surface-raised text-text-secondary border-line hover:text-text-primary hover:border-accent/40"}`,
            children: item.label
          },
          item.name
        );
      }) })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-surface-card rounded-[var(--radius-card)] p-4 sm:p-5 border border-line space-y-4", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "text-sm font-black text-text-primary", children: "قائمة جميع المحافظات والمدن العربية والعالمية" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-text-muted leading-relaxed font-medium", children: "يمكنك البحث باسم مدينتك أو محافظتك أو دولتك من القائمة التالية المحدثة بجميع الإحداثيات الرسمية:" }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "relative", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Search, { className: "w-4 h-4 text-text-muted absolute end-3.5 top-1/2 -translate-y-1/2 pointer-events-none" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "input",
          {
            type: "text",
            placeholder: "ابحث عن مدينتك أو محافظتك باللغة العربية أو الإنجليزية...",
            value: citySearchFilter,
            onChange: (e) => setCitySearchFilter(e.target.value),
            className: "w-full min-h-11 bg-surface-raised border border-line text-text-primary rounded-[var(--radius-row)] pe-10 ps-4 py-2.5 text-xs font-bold outline-none focus:ring-2 focus:ring-accent/40"
          }
        )
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        "select",
        {
          value: settings.cityName,
          onChange: (e) => {
            const val = e.target.value;
            const found = POPULAR_CITIES.find((c) => c.arabicName === val || c.name === val);
            if (found) {
              setSettings((prev) => ({
                ...prev,
                cityName: found.arabicName,
                latitude: found.lat,
                longitude: found.lng,
                timezoneId: found.timezone
              }));
              setLocationStatusMsg(`تم تحديد مدينة ${found.arabicName} (${found.country}) بنجاح`);
            }
          },
          className: "w-full min-h-11 bg-surface-raised border border-line text-text-primary rounded-[var(--radius-row)] px-4 py-2.5 text-xs font-bold outline-none focus:ring-2 focus:ring-accent/40 cursor-pointer",
          children: POPULAR_CITIES.filter(
            (c) => !citySearchFilter || c.arabicName.includes(citySearchFilter) || c.name.toLowerCase().includes(citySearchFilter.toLowerCase()) || c.country.includes(citySearchFilter)
          ).map((c) => /* @__PURE__ */ jsxRuntimeExports.jsxs("option", { value: c.arabicName, children: [
            c.arabicName,
            " — (",
            c.country,
            ")"
          ] }, c.name))
        }
      )
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-surface-card rounded-[var(--radius-card)] p-4 sm:p-5 border border-line space-y-4", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between gap-2 flex-wrap", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(PenLine, { className: "w-4 h-4 text-accent-text shrink-0" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "text-sm font-black text-text-primary", children: "إدخال إحداثيات جغرافية مخصصة" })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "button",
          {
            type: "button",
            onClick: () => {
              setShowManualCoords(!showManualCoords);
              if (!showManualCoords) {
                setCustomLat(settings.latitude.toString());
                setCustomLng(settings.longitude.toString());
              }
            },
            className: "min-h-10 text-xs font-black text-accent-text bg-surface-raised px-3 py-1.5 rounded-[var(--radius-row)] border border-line cursor-pointer hover:border-accent/40 transition-colors whitespace-nowrap",
            children: showManualCoords ? "إخفاء الإدخال اليدوي" : "تعديل الإحداثيات يدوياً"
          }
        )
      ] }),
      showManualCoords && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-3 pt-3 border-t border-line", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-text-muted font-medium leading-relaxed", children: "مفيد للمناطق الصحراوية، أو الرحلات البحرية والبرية التي لا تتوافر فيها أسماء مدن مسجلة:" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-2 gap-3", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "text-[11px] font-bold text-text-secondary block mb-1", children: "خط العرض (Latitude)" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "input",
              {
                type: "number",
                step: "any",
                placeholder: "مثال: 30.0444",
                value: customLat,
                onChange: (e) => setCustomLat(e.target.value),
                className: "w-full min-h-11 bg-surface-raised border border-line rounded-[var(--radius-row)] px-3 py-2 text-xs font-mono tabular-nums text-text-primary outline-none focus:ring-2 focus:ring-accent/40"
              }
            )
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "text-[11px] font-bold text-text-secondary block mb-1", children: "خط الطول (Longitude)" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "input",
              {
                type: "number",
                step: "any",
                placeholder: "مثال: 31.2357",
                value: customLng,
                onChange: (e) => setCustomLng(e.target.value),
                className: "w-full min-h-11 bg-surface-raised border border-line rounded-[var(--radius-row)] px-3 py-2 text-xs font-mono tabular-nums text-text-primary outline-none focus:ring-2 focus:ring-accent/40"
              }
            )
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "button",
          {
            type: "button",
            onClick: () => {
              const latNum = parseFloat(customLat);
              const lngNum = parseFloat(customLng);
              if (!isNaN(latNum) && !isNaN(lngNum) && latNum >= -90 && latNum <= 90 && lngNum >= -180 && lngNum <= 180) {
                setSettings((prev) => ({
                  ...prev,
                  latitude: latNum,
                  longitude: lngNum,
                  cityName: `موقع مخصص (${latNum.toFixed(2)}°, ${lngNum.toFixed(2)}°)`
                }));
                setLocationStatusMsg("تم حفظ وتحديث الإحداثيات المخصصة بنجاح");
                setShowManualCoords(false);
              } else {
                setAppModal({
                  message: "يرجى إدخال قيم صحيحة لخطوط العرض (-90 إلى 90) وخطوط الطول (-180 إلى 180).",
                  variant: "error"
                });
              }
            },
            className: "w-full min-h-11 py-2.5 bg-accent hover:bg-accent/90 text-white rounded-[var(--radius-row)] text-xs font-black transition-colors cursor-pointer flex items-center justify-center gap-1.5",
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(Check, { className: "w-4 h-4" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "حفظ وتطبيق الإحداثيات المخصصة" })
            ]
          }
        )
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-surface-card rounded-[var(--radius-card)] p-4 border border-line space-y-3", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between gap-2", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(CircleQuestionMark, { className: "w-4 h-4 text-text-muted shrink-0" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "text-xs font-black text-text-primary", children: "طريقة تفعيل إذن الموقع الجغرافي وحل المشاكل" })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "button",
          {
            type: "button",
            onClick: () => setShowGpsGuide(!showGpsGuide),
            className: "min-h-9 px-2.5 text-xs text-accent-text font-bold hover:underline cursor-pointer shrink-0",
            children: showGpsGuide ? "إغلاق الدليل" : "عرض خطوات التفعيل"
          }
        )
      ] }),
      showGpsGuide && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "text-xs text-text-secondary space-y-2.5 pt-3 border-t border-line font-medium leading-relaxed", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { children: "إذا تعذر التحديد التلقائي عند الضغط على زر الـ GPS:" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("ul", { className: "space-y-2 pe-1", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("li", { className: "flex items-start gap-2", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Settings2, { className: "w-3.5 h-3.5 text-accent-text shrink-0 mt-1" }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("strong", { children: "في تطبيق أندرويد (همّتي):" }),
              " فعّل خدمة الموقع (GPS) من شريط الإشعارات، ثم افتح إعدادات الهاتف ← التطبيقات ← همّتي ← الأذونات ← الموقع الجغرافي ← اختر «السماح عند استخدام التطبيق»."
            ] })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("li", { className: "flex items-start gap-2", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Lock, { className: "w-3.5 h-3.5 text-accent-text shrink-0 mt-1" }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("strong", { children: "في متصفح الجوال (Chrome / Samsung):" }),
              " اضغط على أيقونة القفل بجوار عنوان الموقع في الأعلى، ثم اختر «الأذونات / إعدادات الموقع» واسمح بـ (Location)."
            ] })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("li", { className: "flex items-start gap-2", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Globe, { className: "w-3.5 h-3.5 text-accent-text shrink-0 mt-1" }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("strong", { children: "على آيفون (Safari):" }),
              " الإعدادات ← الخصوصية والأمان ← خدمات الموقع ← Safari ← اختر «أثناء استخدام التطبيق»."
            ] })
          ] })
        ] })
      ] })
    ] })
  ] });
}
const PRAYER_NAMES_AR = {
  Fajr: "الفجر",
  Dhuhr: "الظهر",
  Asr: "العصر",
  Maghrib: "المغرب",
  Isha: "العشاء"
};
function QadaSettingsTab({
  ramadanQada,
  pendingQadaPrayers
}) {
  const handleGoToFastingQada = () => {
    window.dispatchEvent(new CustomEvent("change-main-tab", { detail: { tab: "fasting" } }));
  };
  const handleGoToSalahQada = () => {
    window.dispatchEvent(new CustomEvent("change-main-tab", { detail: { tab: "salah" } }));
    scheduleSalahSubtabEvent("qada");
  };
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-5", dir: "rtl", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2.5", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-9 h-9 rounded-[var(--radius-row)] bg-accent/10 border border-accent/20 flex items-center justify-center shrink-0", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Clock, { className: "w-4.5 h-4.5 text-accent-text" }) }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "text-base sm:text-lg font-black text-text-primary", children: "ملخص سجل القضاء والفوائت" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-text-muted font-medium", children: "نظرة موحّدة تُدار من صفحات الصيام والصلاة المعتمدة" })
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-surface-card rounded-[var(--radius-card)] p-4 sm:p-5 border border-line space-y-4", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between border-b border-line pb-3 gap-2", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Moon, { className: "w-4 h-4 text-gold-text shrink-0" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "text-sm font-black text-text-primary", children: "قضاء صيام رمضان" })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[11px] font-bold px-2.5 py-0.5 rounded-[var(--radius-row)] bg-surface-raised border border-line text-text-secondary", children: ramadanQada.trackMode === "fasting" ? "وضع الصيام" : "وضع الفدية" })
      ] }),
      ramadanQada.trackMode === "fasting" ? /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-2 gap-2.5", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-3.5 bg-surface-raised rounded-[var(--radius-row)] border border-line text-right space-y-1", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[11px] font-bold text-text-muted block", children: "الأيام المتبقية في ذمتك" }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-2xl font-black text-gold-text tabular-nums", children: [
            toArabicNumbers(ramadanQada.daysOwed),
            " ",
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs font-bold", children: "أيام" })
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-3.5 bg-surface-raised rounded-[var(--radius-row)] border border-line text-right space-y-1", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[11px] font-bold text-text-muted block", children: "عدد الأيام المقضية" }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-2xl font-black text-accent-text tabular-nums", children: [
            toArabicNumbers(ramadanQada.daysCompleted),
            " ",
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs font-bold", children: "أيام" })
          ] })
        ] })
      ] }) : /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-3.5 bg-surface-raised rounded-[var(--radius-row)] border border-line flex items-center justify-between", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-0.5", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs font-black text-text-primary block", children: "فدية إطعام مسكين" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[11px] text-text-muted font-medium block", children: "للعاجز عن الصوم بعذر دائم" })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-2xl font-black text-accent-text tabular-nums", children: [
          toArabicNumbers(ramadanQada.fidyaCompleted || 0),
          " ",
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs font-bold", children: "مسكين" })
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "button",
        {
          type: "button",
          onClick: handleGoToFastingQada,
          className: "w-full min-h-11 py-2.5 px-4 bg-accent hover:bg-accent/90 text-white font-black text-xs rounded-[var(--radius-row)] transition-colors cursor-pointer flex items-center justify-center gap-2",
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "إدارة قضاء الصيام في صفحة الصيام" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(ChevronLeft, { className: "w-4 h-4 shrink-0" })
          ]
        }
      )
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-surface-card rounded-[var(--radius-card)] p-4 sm:p-5 border border-line space-y-4", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between border-b border-line pb-3 gap-2", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Clock, { className: "w-4 h-4 text-danger shrink-0" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "text-sm font-black text-text-primary", children: "قضاء الصلوات والفرائض الفائتة" })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-xs font-black text-text-secondary tabular-nums", children: [
          toArabicNumbers(pendingQadaPrayers.length),
          " فائتة"
        ] })
      ] }),
      pendingQadaPrayers.length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-5 bg-surface-raised rounded-[var(--radius-row)] text-center space-y-1.5 border border-dashed border-line", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(CircleCheck, { className: "w-6 h-6 text-accent-text mx-auto" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs font-black text-text-primary block", children: "الحمد لله، لا توجد عليك أي صلاة فائتة في السجل" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[11px] text-text-muted block", children: "سجل الفوائت خالٍ حالياً، ويمكنك المراجعة أو الإضافة من صفحة الصلاة." })
      ] }) : /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-2", children: [
        pendingQadaPrayers.slice(0, 5).map((qada) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "div",
          {
            className: "p-3 bg-danger/10 border border-danger/25 rounded-[var(--radius-row)] flex items-center justify-between gap-2",
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(CircleAlert, { className: "w-4 h-4 text-danger shrink-0" }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-xs font-extrabold text-text-primary", children: [
                  "قضاء صلاة ",
                  PRAYER_NAMES_AR[qada.prayerName] || qada.prayerName
                ] })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[11px] text-text-muted font-bold tabular-nums", children: toArabicNumbers(qada.date) })
            ]
          },
          qada.id
        )),
        pendingQadaPrayers.length > 5 && /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-[11px] text-text-muted font-bold text-center", children: [
          "وعدد ",
          toArabicNumbers(pendingQadaPrayers.length - 5),
          " صلوات أخرى في السجل الكامل"
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "button",
        {
          type: "button",
          onClick: handleGoToSalahQada,
          className: "w-full min-h-11 py-2.5 px-4 bg-surface-raised hover:border-accent/40 text-accent-text border border-line font-black text-xs rounded-[var(--radius-row)] transition-colors cursor-pointer flex items-center justify-center gap-2",
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "فتح سجل الفوائت والقضاء في صفحة الصلاة" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(ChevronLeft, { className: "w-4 h-4 shrink-0" })
          ]
        }
      )
    ] })
  ] });
}
function PrayerSettingsTab({
  settings,
  setSettings
}) {
  const handleUpdateOffset = (prayer, amount) => {
    const currentOffsets = settings.prayerOffsets || {
      Fajr: 0,
      Sunrise: 0,
      Dhuhr: 0,
      Asr: 0,
      Maghrib: 0,
      Isha: 0
    };
    const updatedOffsets = {
      ...currentOffsets,
      [prayer]: (currentOffsets[prayer] || 0) + amount
    };
    setSettings((prev) => ({
      ...prev,
      prayerOffsets: updatedOffsets
    }));
  };
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-5", dir: "rtl", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2.5", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-9 h-9 rounded-[var(--radius-row)] bg-accent/10 border border-accent/20 flex items-center justify-center shrink-0", children: /* @__PURE__ */ jsxRuntimeExports.jsx(SlidersVertical, { className: "w-4.5 h-4.5 text-accent-text" }) }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "text-base sm:text-lg font-black text-text-primary", children: "إعدادات الصلاة والمذهب" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-text-muted font-medium", children: "طريقة الحساب الفلكي، مذهب العصر، ومستند الرخصة" })
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-surface-card rounded-[var(--radius-card)] p-4 sm:p-5 border border-line space-y-5", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-2", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "label",
          {
            htmlFor: "calc-method-select",
            className: "text-xs font-black text-text-secondary block",
            children: "طريقة الحساب الرياضي للمواقيت"
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "select",
          {
            id: "calc-method-select",
            value: settings.calcMethod,
            onChange: (e) => setSettings((prev) => ({ ...prev, calcMethod: e.target.value })),
            className: "w-full min-h-11 bg-surface-raised border border-line text-text-primary rounded-[var(--radius-row)] px-4 py-2.5 text-xs font-bold outline-none focus:ring-2 focus:ring-accent/40 cursor-pointer",
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "Egypt", children: "الهيئة المصرية العامة للمساحة" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "UmmAlQura", children: "جامعة أم القرى (مكة المكرمة)" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "MWL", children: "رابطة العالم الإسلامي" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "ISNA", children: "الجمعية الإسلامية لأمريكا الشمالية (ISNA)" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "Karachi", children: "جامعة العلوم الإسلامية بكراتشي" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "Tehran", children: "معهد الجيوفيزياء بجامعة طهران" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "Gulf", children: "منطقة الخليج العربي" })
            ]
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-[11px] text-text-muted font-medium", children: "تغيير طريقة الحساب يؤثر على أوقات الفجر والظهر والعشاء تلقائياً بناءً على الموقع." })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-2 pt-3 border-t border-line", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "text-xs font-black text-text-secondary block", children: "مذهب صلاة العصر" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "grid grid-cols-2 gap-2.5", children: [
          { id: "standard", title: "الجمهور", desc: "الشافعي، المالكي، الحنبلي" },
          { id: "hanafi", title: "المذهب الحنفي", desc: "عند مثل الظل الثاني للشيء" }
        ].map((item) => {
          const isSelected = settings.madhab === item.id;
          return /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "button",
            {
              type: "button",
              onClick: () => setSettings((prev) => ({ ...prev, madhab: item.id })),
              className: `min-h-11 p-3.5 rounded-[var(--radius-row)] border text-right transition-colors cursor-pointer flex flex-col justify-between ${isSelected ? "border-accent bg-accent/10 text-accent-text" : "border-line bg-surface-raised text-text-secondary hover:text-text-primary"}`,
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs font-black", children: item.title }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[11px] text-text-muted font-medium mt-1", children: item.desc })
              ]
            },
            item.id
          );
        }) })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-2.5 pt-3 border-t border-line", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "text-xs font-black text-text-secondary block", children: "جنس ومستند المستخدم (لحساب الرخصة والعذر الشرعي)" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "grid grid-cols-2 gap-2.5", children: [
          { id: "male", title: "ذكر", desc: "الحساب العادي للفرائض والسنن", Icon: User },
          { id: "female", title: "أنثى", desc: "يتيح تسجيل الأعذار الشرعية (الرخص)", Icon: Heart }
        ].map((item) => {
          const Icon = item.Icon;
          const isSelected = (settings.gender || "male") === item.id;
          return /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "button",
            {
              type: "button",
              onClick: () => setSettings((prev) => ({ ...prev, gender: item.id })),
              className: `min-h-11 p-3.5 rounded-[var(--radius-row)] border text-right transition-colors cursor-pointer flex flex-col justify-between gap-1 ${isSelected ? "border-accent bg-accent/10 text-accent-text" : "border-line bg-surface-raised text-text-secondary hover:text-text-primary"}`,
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-xs font-black flex items-center gap-1.5", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { className: "w-3.5 h-3.5 shrink-0" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: item.title })
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[11px] text-text-muted font-medium", children: item.desc })
              ]
            },
            item.id
          );
        }) }),
        settings.gender === "female" && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-3 bg-accent/10 border border-accent/25 rounded-[var(--radius-row)] text-xs text-text-primary leading-relaxed font-medium flex items-start gap-2 text-right", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Sparkles, { className: "w-4 h-4 text-accent-text shrink-0 mt-0.5" }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("strong", { children: "رخصة العذر الشرعي مفعّلة:" }),
            " يتيح لكِ التطبيق تسجيل صلواتكِ كـ «عذر شرعي رخصة» في لوحة التحكم أثناء أيام العذر دون التأثير سلباً على نسب الإتمام أو تتابع السلاسل الإيمانية."
          ] })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-surface-card rounded-[var(--radius-card)] p-4 sm:p-5 border border-line space-y-4", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(SlidersVertical, { className: "w-4 h-4 text-accent-text shrink-0" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "text-sm font-black text-text-primary", children: "التعديل اليدوي للمواقيت (بالدقائق)" })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-text-muted leading-relaxed font-medium", children: "إذا لاحظت اختلافاً بسيطاً عن التوقيت المحلي لمدينتك، يمكنك زيادة الدقائق أو إنقاصها لكل صلاة بشكل مستقل ليتطابق تماماً." }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "space-y-2.5 pt-1", children: ["Fajr", "Sunrise", "Dhuhr", "Asr", "Maghrib", "Isha"].map((prayer) => {
        const arabicName = prayer === "Fajr" ? "الفجر" : prayer === "Sunrise" ? "الشروق" : prayer === "Dhuhr" ? "الظهر" : prayer === "Asr" ? "العصر" : prayer === "Maghrib" ? "المغرب" : "العشاء";
        const val = settings.prayerOffsets && settings.prayerOffsets[prayer] || 0;
        return /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "div",
          {
            className: "flex items-center justify-between px-3.5 py-2.5 bg-surface-raised rounded-[var(--radius-row)] border border-line",
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs font-black text-text-primary", children: arabicName }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2.5", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "button",
                  {
                    type: "button",
                    onClick: () => handleUpdateOffset(prayer, -1),
                    "aria-label": `إنقاص دقيقة من توقيت صلاة ${arabicName}`,
                    className: "w-10 h-10 rounded-[var(--radius-row)] bg-surface-card hover:bg-surface-page border border-line text-text-primary font-black flex items-center justify-center cursor-pointer transition-colors",
                    children: /* @__PURE__ */ jsxRuntimeExports.jsx(Minus, { className: "w-4 h-4" })
                  }
                ),
                /* @__PURE__ */ jsxRuntimeExports.jsxs(
                  "span",
                  {
                    className: `text-xs font-black tabular-nums min-w-12 text-center whitespace-nowrap ${val > 0 ? "text-accent-text" : val < 0 ? "text-danger" : "text-text-muted"}`,
                    children: [
                      val > 0 ? `+${toArabicNumbers(val)}` : val === 0 ? "٠" : toArabicNumbers(val),
                      " د"
                    ]
                  }
                ),
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "button",
                  {
                    type: "button",
                    onClick: () => handleUpdateOffset(prayer, 1),
                    "aria-label": `زيادة دقيقة إلى توقيت صلاة ${arabicName}`,
                    className: "w-10 h-10 rounded-[var(--radius-row)] bg-surface-card hover:bg-surface-page border border-line text-text-primary font-black flex items-center justify-center cursor-pointer transition-colors",
                    children: /* @__PURE__ */ jsxRuntimeExports.jsx(Plus, { className: "w-4 h-4" })
                  }
                )
              ] })
            ]
          },
          prayer
        );
      }) })
    ] })
  ] });
}
const AdhanAudioPlaybar = ({
  playingAudio,
  audioIsPlaying,
  audioCurrentTime,
  audioDuration,
  playbackSpeed,
  audioError,
  audioSuccessMessage,
  onStopAudio,
  onTogglePlay,
  onSkip,
  onSeek,
  onSpeedChange
}) => {
  const formatTime = (secs) => {
    if (isNaN(secs)) return "00:00";
    const minutes = Math.floor(secs / 60);
    const seconds = Math.floor(secs % 60);
    const pad = (n) => n < 10 ? `0${n}` : `${n}`;
    return `${pad(minutes)}:${pad(seconds)}`;
  };
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-4 sm:p-5 bg-surface-card rounded-[var(--radius-card)] border border-accent/35 space-y-3.5 text-right", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between gap-2", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2 text-xs font-black text-accent-text", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Volume2, { className: "w-4 h-4 shrink-0" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "مشغل الصوت التفاعلي للتحكم والتحقق" })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "button",
        {
          type: "button",
          onClick: onStopAudio,
          className: "min-h-9 px-2.5 text-xs font-black text-text-muted hover:text-text-primary hover:bg-surface-raised rounded-[var(--radius-row)] cursor-pointer flex items-center gap-1 transition-colors",
          title: "إغلاق المشغل",
          "aria-label": "إغلاق المشغل",
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "إغلاق" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(X, { className: "w-3.5 h-3.5" })
          ]
        }
      )
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1.5", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("h4", { className: "text-sm font-black text-text-primary leading-tight", children: playingAudio.name }),
      playingAudio.isFajr && /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-xs text-accent-text font-medium flex items-center gap-1.5", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Sparkles, { className: "w-3.5 h-3.5 shrink-0" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "هذا الأذان مخصص لصلاة الفجر، يمكنك التقديم والتحقق من عبارة «الصلاة خير من النوم»." })
      ] }),
      audioError && /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-xs text-danger font-bold bg-danger/10 p-2.5 rounded-[var(--radius-row)] border border-danger/25 flex items-center gap-1.5", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(TriangleAlert, { className: "w-3.5 h-3.5 shrink-0" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: audioError })
      ] }),
      audioSuccessMessage && /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-xs text-accent-text font-bold bg-accent/10 p-2.5 rounded-[var(--radius-row)] border border-accent/25 flex items-center gap-1.5", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(CircleCheck, { className: "w-3.5 h-3.5 shrink-0" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: audioSuccessMessage })
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        "input",
        {
          type: "range",
          min: "0",
          max: audioDuration || 100,
          step: "0.1",
          value: audioCurrentTime,
          onChange: (e) => onSeek(parseFloat(e.target.value)),
          className: "w-full accent-accent cursor-pointer h-2 bg-surface-raised rounded-lg"
        }
      ),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between text-[11px] font-mono font-bold tabular-nums text-text-muted", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: toArabicNumbers(formatTime(audioCurrentTime)) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: toArabicNumbers(formatTime(audioDuration)) })
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between pt-1 flex-wrap gap-2", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "button",
          {
            type: "button",
            onClick: () => onSkip(-10),
            "aria-label": "تراجع في مقطع الأذان 10 ثوانٍ",
            className: "min-h-10 py-1.5 px-3 rounded-[var(--radius-row)] bg-surface-raised border border-line hover:border-accent/40 text-text-primary flex items-center gap-1 cursor-pointer transition-colors text-xs font-bold tabular-nums",
            title: "تراجع ١٠ ثوانٍ",
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(RotateCcw, { className: "w-3.5 h-3.5" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "١٠ث -" })
            ]
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "button",
          {
            type: "button",
            onClick: () => onTogglePlay(playingAudio.id, playingAudio.url),
            "aria-label": audioIsPlaying ? "إيقاف مؤقت لصوت الأذان" : "تشغيل صوت الأذان",
            className: "w-11 h-11 rounded-full bg-accent hover:bg-accent/90 text-white flex items-center justify-center cursor-pointer transition-colors",
            title: audioIsPlaying ? "إيقاف مؤقت" : "تشغيل",
            children: audioIsPlaying ? /* @__PURE__ */ jsxRuntimeExports.jsx(Pause, { className: "w-4 h-4" }) : /* @__PURE__ */ jsxRuntimeExports.jsx(Play, { className: "w-4 h-4" })
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "button",
          {
            type: "button",
            onClick: () => onSkip(10),
            "aria-label": "تقديم في مقطع الأذان 10 ثوانٍ",
            className: "min-h-10 py-1.5 px-3 rounded-[var(--radius-row)] bg-surface-raised border border-line hover:border-accent/40 text-text-primary flex items-center gap-1 cursor-pointer transition-colors text-xs font-bold tabular-nums",
            title: "تقدم ١٠ ثوانٍ",
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "١٠ث +" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(RotateCw, { className: "w-3.5 h-3.5" })
            ]
          }
        )
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex items-center gap-1 bg-surface-raised p-1 rounded-[var(--radius-row)] border border-line", children: [1, 1.25, 1.5, 2].map((speed) => {
        const isActive = playbackSpeed === speed;
        return /* @__PURE__ */ jsxRuntimeExports.jsx(
          "button",
          {
            type: "button",
            onClick: () => onSpeedChange(speed),
            className: `min-h-8 px-2.5 py-1 rounded-[var(--radius-row)] text-[11px] font-bold font-mono tabular-nums transition-colors cursor-pointer ${isActive ? "bg-accent text-white shadow-xs" : "text-text-secondary hover:text-text-primary"}`,
            children: speed === 1 ? "طبيعي" : `${speed}x`
          },
          speed
        );
      }) })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "text-[11px] text-text-muted leading-relaxed font-medium bg-surface-raised p-3 rounded-[var(--radius-row)] border border-line flex items-start gap-2", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(Lightbulb, { className: "w-4 h-4 text-gold-text shrink-0 mt-0.5" }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("strong", { children: "تلميح:" }),
        " يمكنك السحب على شريط الوقت للتقديم والتأخير، أو زيادة السرعة (مثل 1.5x) لتسريع الفحص والتأكد من عبارة «الصلاة خير من النوم»."
      ] })
    ] })
  ] });
};
const OfflineStorageCard = ({
  storageStats,
  isBulkDownloading,
  bulkProgress,
  onBatchDownloadDefaults
}) => {
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-4 bg-surface-raised rounded-[var(--radius-row)] border border-line space-y-3", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-wrap items-center justify-between gap-2.5", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-0.5 min-w-0", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-1.5 text-xs font-black text-accent-text", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(CircleCheck, { className: "w-4 h-4 shrink-0" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "إدارة التخزين المحلي (أوفلاين)" })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-xs text-text-secondary block font-medium tabular-nums", children: [
          "تم حفظ ",
          /* @__PURE__ */ jsxRuntimeExports.jsx("strong", { className: "text-accent-text", children: toArabicNumbers(storageStats.count) }),
          " أصوات محلياً (",
          toArabicNumbers(storageStats.totalMB),
          " ميجابايت). تعمل بدون إنترنت."
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        "button",
        {
          type: "button",
          onClick: onBatchDownloadDefaults,
          disabled: isBulkDownloading,
          className: "min-h-10 px-3.5 py-2 bg-accent hover:bg-accent/90 text-white rounded-[var(--radius-row)] text-xs font-black transition-colors flex items-center gap-1.5 cursor-pointer disabled:opacity-50 shrink-0 whitespace-nowrap",
          title: "تحميل جميع الأصوات الافتراضية دفعة واحدة للعمل بدون اتصال",
          children: isBulkDownloading ? /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(LoaderCircle, { className: "w-3.5 h-3.5 animate-spin" }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "tabular-nums", children: [
              "جارٍ التحميل (",
              toArabicNumbers((bulkProgress == null ? void 0 : bulkProgress.current) || 0),
              "/",
              toArabicNumbers((bulkProgress == null ? void 0 : bulkProgress.total) || 0),
              ")..."
            ] })
          ] }) : /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Zap, { className: "w-3.5 h-3.5" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "تحميل كافة الأساسية أوفلاين" })
          ] })
        }
      )
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "text-[11px] text-text-muted bg-surface-card p-2.5 rounded-[var(--radius-row)] border border-line flex items-start gap-2", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(Lightbulb, { className: "w-3.5 h-3.5 text-gold-text shrink-0 mt-0.5" }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("strong", { className: "text-text-secondary", children: "ملاحظة ذكية:" }),
        " عند تشغيل أي أذان وأنت أونلاين، يتم حفظه تلقائياً أوفلاين بالخلفية ليكون جاهزاً دائماً بدون إنترنت."
      ] })
    ] })
  ] });
};
const PRAYERS_LIST = [
  { id: "Fajr", label: "صلاة الفجر والصبح" },
  { id: "Sunrise", label: "تنبيه شروق الشمس" },
  { id: "Dhuhr", label: "صلاة الظهر وعصر الجمعة" },
  { id: "Asr", label: "صلاة العصر والوسطى" },
  { id: "Maghrib", label: "صلاة المغرب والغروب" },
  { id: "Isha", label: "صلاة العشاء والقيام" }
];
const IndividualPrayerToggles = ({
  settings,
  onToggleAdhan
}) => {
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-surface-card rounded-[var(--radius-card)] p-4 sm:p-5 border border-line space-y-4", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "text-sm font-black text-text-primary", children: "تفعيل صوت التنبيه للصلوات الفردية" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-text-muted leading-relaxed font-medium", children: "يمكنك كتم الأذان لبعض الفرائض وتشغيلها لفرائض أخرى (مثال: تشغيله للفجر والمغرب فقط)." })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "space-y-2.5 pt-1", children: PRAYERS_LIST.map(({ id, label }) => {
      const isEnabled = settings.adhanEnabled[id];
      return /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "div",
        {
          className: "flex items-center justify-between p-3.5 bg-surface-raised rounded-[var(--radius-row)] border border-line gap-3",
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs font-black text-text-primary", children: label }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              ToggleSwitch,
              {
                checked: isEnabled,
                onChange: () => onToggleAdhan(id),
                size: "sm",
                ariaLabel: label
              }
            )
          ]
        },
        id
      );
    }) })
  ] });
};
const BackgroundAthansCard = ({ setAppModal }) => {
  const isNative = Capacitor.isNativePlatform();
  const [nativeGranted, setNativeGranted] = reactExports.useState(null);
  reactExports.useEffect(() => {
    if (isNative) {
      checkNotificationPermission().then(setNativeGranted).catch(() => setNativeGranted(false));
    }
  }, [isNative]);
  const browserPermission = typeof window !== "undefined" && "Notification" in window ? Notification.permission : null;
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-4 bg-surface-raised rounded-[var(--radius-row)] border border-line space-y-3", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex items-start justify-between gap-3", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2 flex-wrap", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-xs font-black text-text-primary flex items-center gap-1.5", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Bell, { className: "w-4 h-4 text-accent-text shrink-0" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "تنبيهات الأذان والمواقيت في الخلفية" })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "px-2 py-0.5 rounded-[var(--radius-row)] text-[10px] font-black bg-accent/10 text-accent-text border border-accent/25 flex items-center gap-1 whitespace-nowrap", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Zap, { className: "w-3 h-3 shrink-0" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "٣٠ يوم جاهزة" })
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-text-secondary font-medium leading-relaxed", children: "يتم تحضير مواقيت الـ ٣٠ يوماً القادمة آلياً في خلفية جهازك لضمان تنبيهك بدقة حتى لو كان المتصفح مغلقاً." })
    ] }) }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-2.5 rounded-[var(--radius-row)] bg-surface-card border border-line text-[11px] text-text-muted font-medium flex items-start gap-2", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(Lock, { className: "w-3.5 h-3.5 text-accent-text shrink-0 mt-0.5" }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("strong", { className: "text-text-secondary", children: "خصوصية تامة:" }),
        " مواقيت صلواتك تُحسب بالكامل محلياً على جهازك، وتُحفظ كرموز زمنية مجردة (UTC) دون مشاركة إحداثيات موقعك الجغرافي."
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between gap-2 pt-1 flex-wrap", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-xs font-bold text-text-secondary flex items-center gap-1.5", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "حالة إذن الإشعارات:" }),
        isNative ? /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: nativeGranted ? "text-accent-text" : "text-gold-text", children: nativeGranted === null ? "جارٍ التحقق" : nativeGranted ? "مُفعلة" : "غير مُفعلة" }) : browserPermission === "granted" ? /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-accent-text inline-flex items-center gap-1", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(CircleCheck, { className: "w-3.5 h-3.5" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "مُفعلة ومُصرح بها" })
        ] }) : browserPermission === "denied" ? /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-danger inline-flex items-center gap-1", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(CircleX, { className: "w-3.5 h-3.5" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "محظورة من إعدادات المتصفح" })
        ] }) : browserPermission ? /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-gold-text inline-flex items-center gap-1", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(TriangleAlert, { className: "w-3.5 h-3.5" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "بانتظار الإذن" })
        ] }) : /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-text-muted", children: "غير مدعوم" })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        "button",
        {
          type: "button",
          onClick: async () => {
            if (isNative) {
              try {
                const granted = await requestNotificationPermission();
                setNativeGranted(granted);
                if (granted) {
                  setAppModal({
                    message: "تم تفعيل إذن الإشعارات بنجاح! سيصلك تنبيه دخول وقت الصلاة في موعده.",
                    variant: "success"
                  });
                } else {
                  setAppModal({
                    message: "تم رفض الإذن. يرجى السماح بالإشعارات من إعدادات المتصفح/الموقع.",
                    variant: "error"
                  });
                }
              } catch {
                setNativeGranted(false);
                setAppModal({
                  message: "تم رفض الإذن. يرجى السماح بالإشعارات من إعدادات المتصفح/الموقع.",
                  variant: "error"
                });
              }
              return;
            }
            if (typeof window !== "undefined" && "Notification" in window) {
              const res = await Notification.requestPermission();
              if (res === "granted") {
                setAppModal({
                  message: "تم تفعيل إذن الإشعارات بنجاح! سيصلك تنبيه دخول وقت الصلاة في موعده.",
                  variant: "success"
                });
              } else if (res === "denied") {
                setAppModal({
                  message: "تم رفض الإذن. يرجى السماح بالإشعارات من إعدادات المتصفح/الموقع.",
                  variant: "error"
                });
              }
            } else {
              setAppModal({ message: "المتصفح لا يدعم إشعارات النظام.", variant: "info" });
            }
          },
          className: "min-h-10 px-3.5 py-1.5 rounded-[var(--radius-row)] bg-accent hover:bg-accent/90 text-white text-xs font-black transition-colors cursor-pointer whitespace-nowrap",
          children: "تفعيل الإشعارات"
        }
      )
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "pt-3 border-t border-line flex items-center justify-between gap-2 flex-wrap", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-1.5 text-xs text-text-secondary font-medium", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(BatteryCharging, { className: "w-4 h-4 text-info shrink-0" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "هل يتأخر الأذان أو ينقطع في الخلفية؟" })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "button",
        {
          id: "open-battery-guide-btn",
          type: "button",
          onClick: () => {
            window.dispatchEvent(new CustomEvent("open-battery-guide"));
          },
          className: "min-h-10 px-3 py-1.5 rounded-[var(--radius-row)] bg-info/10 hover:bg-info/15 border border-info/25 text-info text-xs font-bold transition-colors cursor-pointer flex items-center gap-1.5 whitespace-nowrap",
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "دليل استقرار البطارية" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(Settings2, { className: "w-3.5 h-3.5" })
          ]
        }
      )
    ] })
  ] });
};
const AdhanVolumeControls = ({
  audioVolume,
  setAudioVolume,
  autoPlayAthan,
  setAutoPlayAthan
}) => {
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-2.5 p-3.5 bg-surface-raised rounded-[var(--radius-row)] border border-line", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-xs font-black text-text-primary flex items-center gap-1.5", children: [
          audioVolume === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsx(VolumeX, { className: "w-4 h-4 text-danger shrink-0" }) : audioVolume < 0.5 ? /* @__PURE__ */ jsxRuntimeExports.jsx(Volume1, { className: "w-4 h-4 text-text-muted shrink-0" }) : /* @__PURE__ */ jsxRuntimeExports.jsx(Volume2, { className: "w-4 h-4 text-accent-text shrink-0" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "شدة ومستوى صوت الأذان" })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-xs font-black text-accent-text font-mono tabular-nums", children: [
          toArabicNumbers(Math.round(audioVolume * 100)),
          "%"
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        "input",
        {
          type: "range",
          min: "0",
          max: "1",
          step: "0.05",
          value: audioVolume,
          onChange: (e) => setAudioVolume(parseFloat(e.target.value)),
          className: "w-full accent-accent cursor-pointer h-2 bg-surface-card rounded-lg"
        }
      )
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between p-3.5 bg-surface-raised rounded-[var(--radius-row)] border border-line gap-3", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-0.5 flex-1 min-w-0", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs font-black text-text-primary block", children: "الأذان التلقائي فور دخول الوقت" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[11px] text-text-muted font-medium block", children: "تشغيل صوت الأذان كاملاً في المتصفح فور حلول وقت الفريضة." })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        ToggleSwitch,
        {
          checked: autoPlayAthan,
          onChange: (checked) => setAutoPlayAthan(checked),
          ariaLabel: "الأذان التلقائي فور دخول الوقت"
        }
      )
    ] })
  ] });
};
const MuezzinTrackItem = ({
  muezzin,
  isSelected,
  isDownloaded,
  isDownloading,
  isPlaying,
  onSelect,
  onDownload,
  onDelete,
  onTogglePlay
}) => {
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(
    "div",
    {
      onClick: () => onSelect(muezzin.id),
      className: `p-3 rounded-[var(--radius-row)] border flex items-center justify-between cursor-pointer transition-colors gap-2 ${isSelected ? "border-accent bg-accent/10" : "border-line bg-surface-raised hover:border-accent/40"}`,
      children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2 min-w-0 flex-wrap", children: [
          isSelected && /* @__PURE__ */ jsxRuntimeExports.jsx(Check, { className: "w-3.5 h-3.5 text-accent-text shrink-0" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs font-black text-text-primary", children: muezzin.name }),
          isDownloaded ? /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "px-2 py-0.5 rounded-[var(--radius-row)] text-[10px] font-black bg-accent/10 text-accent-text border border-accent/25 inline-flex items-center gap-1 whitespace-nowrap", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Zap, { className: "w-2.5 h-2.5 shrink-0" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "أوفلاين" })
          ] }) : /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "px-2 py-0.5 rounded-[var(--radius-row)] text-[10px] font-bold bg-surface-card text-text-muted border border-line inline-flex items-center gap-1 whitespace-nowrap", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Globe, { className: "w-2.5 h-2.5 shrink-0" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "أونلاين" })
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-1.5 shrink-0", onClick: (e) => e.stopPropagation(), children: [
          isDownloaded ? /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-h-9 flex items-center gap-1.5 bg-accent/10 text-accent-text border border-accent/25 px-2.5 py-1 rounded-[var(--radius-row)] text-[11px] font-bold", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(CircleCheck, { className: "w-3.5 h-3.5 shrink-0" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "hidden sm:inline", children: "محفوظ أوفلاين" }),
            !muezzin.id.startsWith("custom_") && /* @__PURE__ */ jsxRuntimeExports.jsx(
              "button",
              {
                type: "button",
                onClick: () => onDelete(muezzin.id),
                "aria-label": `حذف الأذان المحفوظ للمؤذن ${muezzin.name}`,
                className: "p-1 hover:text-danger transition-colors cursor-pointer",
                title: "حذف النسخة المحفوظة أوفلاين",
                children: /* @__PURE__ */ jsxRuntimeExports.jsx(Trash2, { className: "w-3.5 h-3.5" })
              }
            )
          ] }) : /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "button",
            {
              type: "button",
              onClick: () => onDownload(muezzin),
              disabled: isDownloading,
              "aria-label": `تحميل أذان المؤذن ${muezzin.name} أوفلاين`,
              className: "min-h-9 flex items-center gap-1 bg-surface-card hover:border-accent/40 text-text-secondary hover:text-accent-text px-2.5 py-1 rounded-[var(--radius-row)] text-[11px] font-bold transition-colors border border-line cursor-pointer disabled:opacity-50",
              title: "تحميل الأذان لحفظه والعمل أوفلاين بدون إنترنت",
              children: [
                isDownloading ? /* @__PURE__ */ jsxRuntimeExports.jsx(LoaderCircle, { className: "w-3.5 h-3.5 animate-spin text-accent-text" }) : /* @__PURE__ */ jsxRuntimeExports.jsx(Download, { className: "w-3.5 h-3.5" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "hidden sm:inline", children: isDownloading ? "جارٍ الحفظ..." : "تحميل أوفلاين" })
              ]
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "button",
            {
              type: "button",
              onClick: () => onTogglePlay(muezzin.id, muezzin.url || muezzin.src || ""),
              "aria-label": isPlaying ? `إيقاف صوت أذان ${muezzin.name}` : `استماع واختبار صوت أذان ${muezzin.name}`,
              className: `w-9 h-9 rounded-[var(--radius-row)] text-white flex items-center justify-center transition-colors cursor-pointer ${isPlaying ? "bg-danger hover:bg-danger/90" : "bg-accent hover:bg-accent/90"}`,
              title: "اختبر صوت المؤذن",
              children: isPlaying ? /* @__PURE__ */ jsxRuntimeExports.jsx(Pause, { className: "w-3.5 h-3.5" }) : /* @__PURE__ */ jsxRuntimeExports.jsx(Play, { className: "w-3.5 h-3.5" })
            }
          )
        ] })
      ]
    }
  );
};
const ArchiveMuezzinsSection = ({
  titleOpen,
  titleClosed,
  isOpen,
  onToggleOpen,
  searchPlaceholder,
  searchValue,
  onSearchChange,
  muezzins,
  selectedMuezzinId,
  onSelectMuezzin,
  downloadedTrackIds,
  downloadingId,
  playingAudioId,
  audioIsPlaying,
  onDownloadTrack,
  onDeleteDownloadedTrack,
  onTogglePlayAudio
}) => {
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "pt-2", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs(
      "button",
      {
        type: "button",
        onClick: onToggleOpen,
        className: "w-full min-h-11 flex items-center justify-between p-3 rounded-[var(--radius-row)] border border-dashed border-line text-xs font-black text-accent-text hover:bg-surface-raised transition-colors cursor-pointer gap-2",
        children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "flex items-center gap-1.5 text-right", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Sparkles, { className: "w-3.5 h-3.5 text-gold-text shrink-0" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: isOpen ? titleOpen : titleClosed })
          ] }),
          isOpen ? /* @__PURE__ */ jsxRuntimeExports.jsx(ChevronUp, { className: "w-4 h-4 shrink-0" }) : /* @__PURE__ */ jsxRuntimeExports.jsx(ChevronDown, { className: "w-4 h-4 shrink-0" })
        ]
      }
    ),
    isOpen && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mt-3 space-y-3 bg-surface-raised p-3 rounded-[var(--radius-row)] border border-line", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "relative", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "input",
          {
            type: "text",
            placeholder: searchPlaceholder,
            value: searchValue,
            onChange: (e) => onSearchChange(e.target.value),
            className: "w-full min-h-10 p-2.5 pe-10 ps-3 rounded-[var(--radius-row)] border border-line bg-surface-card text-xs font-bold text-text-primary focus:outline-none focus:ring-2 focus:ring-accent/40 transition-colors text-right"
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Search, { className: "w-4 h-4 text-text-muted absolute end-3 top-1/2 -translate-y-1/2 pointer-events-none" })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "max-h-60 overflow-y-auto space-y-2 pe-1", children: muezzins.map((m) => {
        const isSelected = selectedMuezzinId === m.id;
        const isDownloaded = downloadedTrackIds.has(m.id);
        const isDownloading = downloadingId === m.id;
        const isPlaying = playingAudioId === m.id && audioIsPlaying;
        return /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "div",
          {
            onClick: () => onSelectMuezzin(m.id),
            className: `p-2.5 rounded-[var(--radius-row)] border flex items-center justify-between cursor-pointer transition-colors text-right gap-2 ${isSelected ? "border-accent bg-accent/10" : "border-line bg-surface-card hover:border-accent/40"}`,
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2 min-w-0", children: [
                isSelected && /* @__PURE__ */ jsxRuntimeExports.jsx(Check, { className: "w-3.5 h-3.5 text-accent-text shrink-0" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs font-bold text-text-primary truncate", children: m.name })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-1.5 shrink-0", onClick: (e) => e.stopPropagation(), children: [
                isDownloaded ? /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-1 bg-accent/10 text-accent-text border border-accent/25 px-2 py-1 rounded-[var(--radius-row)] text-[11px] font-bold", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(CircleCheck, { className: "w-3 h-3 shrink-0" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx(
                    "button",
                    {
                      type: "button",
                      onClick: () => onDeleteDownloadedTrack(m.id),
                      className: "p-0.5 hover:text-danger transition-colors cursor-pointer",
                      title: "حذف النسخة المحفوظة",
                      children: /* @__PURE__ */ jsxRuntimeExports.jsx(Trash2, { className: "w-3 h-3" })
                    }
                  )
                ] }) : /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "button",
                  {
                    type: "button",
                    onClick: () => onDownloadTrack(m),
                    disabled: isDownloading,
                    className: "w-8 h-8 rounded-[var(--radius-row)] bg-surface-raised hover:border-accent/40 text-text-secondary hover:text-accent-text flex items-center justify-center transition-colors border border-line cursor-pointer disabled:opacity-50",
                    title: "تحميل للعمل أوفلاين",
                    children: isDownloading ? /* @__PURE__ */ jsxRuntimeExports.jsx(LoaderCircle, { className: "w-3.5 h-3.5 animate-spin text-accent-text" }) : /* @__PURE__ */ jsxRuntimeExports.jsx(Download, { className: "w-3.5 h-3.5" })
                  }
                ),
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "button",
                  {
                    type: "button",
                    onClick: () => onTogglePlayAudio(m.id, m.url || m.src || ""),
                    className: `w-8 h-8 rounded-[var(--radius-row)] text-white flex items-center justify-center transition-colors cursor-pointer ${isPlaying ? "bg-danger hover:bg-danger/90" : "bg-accent hover:bg-accent/90"}`,
                    title: "اختبر صوت المؤذن",
                    children: isPlaying ? /* @__PURE__ */ jsxRuntimeExports.jsx(Pause, { className: "w-3.5 h-3.5" }) : /* @__PURE__ */ jsxRuntimeExports.jsx(Play, { className: "w-3.5 h-3.5" })
                  }
                )
              ] })
            ]
          },
          m.id
        );
      }) })
    ] })
  ] });
};
const MuezzinSelectionSection = ({
  label,
  defaultMuezzinsList,
  archiveMuezzinsList,
  selectedMuezzinId,
  onSelectMuezzin,
  showArchive,
  onToggleArchive,
  archiveTitleOpen,
  archiveTitleClosed,
  searchPlaceholder,
  searchValue,
  onSearchChange,
  downloadedTrackIds,
  downloadingId,
  playingAudioId,
  audioIsPlaying,
  onDownloadTrack,
  onDeleteDownloadedTrack,
  onTogglePlayAudio
}) => {
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-3 pt-3 border-t border-line text-right", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "text-xs font-black text-text-secondary block", children: label }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "space-y-2", children: defaultMuezzinsList.map((m) => /* @__PURE__ */ jsxRuntimeExports.jsx(
      MuezzinTrackItem,
      {
        muezzin: m,
        isSelected: selectedMuezzinId === m.id,
        isDownloaded: downloadedTrackIds.has(m.id) || m.id.startsWith("custom_"),
        isDownloading: downloadingId === m.id,
        isPlaying: playingAudioId === m.id && audioIsPlaying,
        onSelect: onSelectMuezzin,
        onDownload: onDownloadTrack,
        onDelete: onDeleteDownloadedTrack,
        onTogglePlay: onTogglePlayAudio
      },
      m.id
    )) }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      ArchiveMuezzinsSection,
      {
        titleOpen: archiveTitleOpen,
        titleClosed: archiveTitleClosed,
        isOpen: showArchive,
        onToggleOpen: onToggleArchive,
        searchPlaceholder,
        searchValue,
        onSearchChange,
        muezzins: archiveMuezzinsList,
        selectedMuezzinId,
        onSelectMuezzin,
        downloadedTrackIds,
        downloadingId,
        playingAudioId,
        audioIsPlaying,
        onDownloadTrack,
        onDeleteDownloadedTrack,
        onTogglePlayAudio
      }
    )
  ] });
};
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
function useAdhanAudioLogic({ audioVolume }) {
  const [playingAudio, setPlayingAudio] = reactExports.useState(null);
  const [audioIsPlaying, setAudioIsPlaying] = reactExports.useState(false);
  const [audioCurrentTime, setAudioCurrentTime] = reactExports.useState(0);
  const [audioDuration, setAudioDuration] = reactExports.useState(0);
  const [playbackSpeed, setPlaybackSpeed] = reactExports.useState(1);
  const [audioError, setAudioError] = reactExports.useState(null);
  const audioRef = reactExports.useRef(null);
  const audioReqRef = reactExports.useRef(0);
  const [customMuezzins, setCustomMuezzins] = reactExports.useState([]);
  const [downloadedTrackIds, setDownloadedTrackIds] = reactExports.useState(/* @__PURE__ */ new Set());
  const [downloadingId, setDownloadingId] = reactExports.useState(null);
  const [audioSuccessMessage, setAudioSuccessMessage] = reactExports.useState(null);
  const [storageStats, setStorageStats] = reactExports.useState({
    count: 0,
    totalMB: "0.0"
  });
  const [isBulkDownloading, setIsBulkDownloading] = reactExports.useState(false);
  const [bulkProgress, setBulkProgress] = reactExports.useState(null);
  const refreshStorageData = () => {
    getDownloadedTrackIds().then(setDownloadedTrackIds).catch(console.error);
    getAudioStorageStats().then(setStorageStats).catch(console.error);
  };
  reactExports.useEffect(() => {
    getCustomAudios().then((tracks) => {
      setCustomMuezzins(tracks);
    }).catch((err) => {
      console.error("Failed to load custom muezzins in Settings:", err);
    });
    refreshStorageData();
  }, []);
  reactExports.useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = audioVolume;
    }
  }, [audioVolume]);
  const stopAndCleanupAudio = (audio) => {
    if (!audio) return;
    stopAudioSafely(audio);
  };
  reactExports.useEffect(() => {
    return () => {
      audioReqRef.current++;
      stopAndCleanupAudio(audioRef.current);
      audioRef.current = null;
    };
  }, []);
  const handleDownloadTrack = async (track) => {
    setDownloadingId(track.id);
    setAudioError(null);
    setAudioSuccessMessage(null);
    try {
      const audioTrack = {
        id: track.id,
        name: track.name,
        url: track.url || track.src || "",
        isFajr: track.isFajr || false,
        isCustom: track.isCustom
      };
      await downloadAndSaveAudio(audioTrack);
      refreshStorageData();
      setAudioSuccessMessage(`تم تحميل وتخزين "${track.name}" بنجاح للعمل أوفلاين بدون إنترنت!`);
    } catch (err) {
      console.error("Download failed:", err);
      const errMsg = err instanceof Error ? err.message : "خطأ في الشبكة";
      setAudioError("فشل تحميل الصوت أوفلاين: " + errMsg);
    } finally {
      setDownloadingId(null);
    }
  };
  const handleDeleteDownloadedTrack = async (trackId) => {
    try {
      await deleteDownloadedAudio(trackId);
      refreshStorageData();
      setAudioSuccessMessage("تم حذف النسخة المحفوظة أوفلاين بنجاح.");
    } catch (err) {
      console.error("Delete failed:", err);
    }
  };
  const handleBatchDownloadDefaults = async () => {
    setIsBulkDownloading(true);
    setAudioError(null);
    setAudioSuccessMessage(null);
    try {
      const toDownload = defaultMuezzins.filter((m) => !downloadedTrackIds.has(m.id));
      if (toDownload.length === 0) {
        setAudioSuccessMessage("جميع الأذانات الأساسية محفوظة أوفلاين بالفعل.");
        setIsBulkDownloading(false);
        return;
      }
      setBulkProgress({ current: 0, total: toDownload.length });
      let downloadedCount = 0;
      for (let i = 0; i < toDownload.length; i++) {
        try {
          await downloadAndSaveAudio(toDownload[i]);
          downloadedCount++;
        } catch (e) {
          console.warn(`Failed to download ${toDownload[i].name}`, e);
        }
        setBulkProgress({ current: i + 1, total: toDownload.length });
      }
      refreshStorageData();
      setAudioSuccessMessage(`تم تحميل وتخزين ${downloadedCount} صوت أذان بنجاح للعمل أوفلاين.`);
    } catch (err) {
      const errMsg = err instanceof Error ? err.message : "خطأ في الاتصال";
      setAudioError("حدث خطأ أثناء التحميل: " + errMsg);
    } finally {
      setIsBulkDownloading(false);
      setBulkProgress(null);
    }
  };
  const muezzins = [...defaultMuezzins, ...archiveMuezzins, ...customMuezzins];
  const togglePlayAudio = async (id, url) => {
    const req = ++audioReqRef.current;
    const muezzin = muezzins.find((m) => m.id === id);
    const name = muezzin ? muezzin.name : "أذان مخصص";
    const isFajr = muezzin ? muezzin.isFajr : false;
    setAudioError(null);
    if (playingAudio && playingAudio.id === id) {
      if (audioRef.current) {
        if (audioIsPlaying) {
          audioRef.current.pause();
        } else {
          audioRef.current.play().catch((e) => {
            if ((e == null ? void 0 : e.name) === "AbortError") return;
            if (req !== audioReqRef.current) return;
            console.error("Error playing audio", e);
            setAudioError("فشل تشغيل الملف الصوتي. يرجى التأكد من أن صيغة الملف مدعومة وصالحة.");
          });
        }
      }
    } else {
      if (audioRef.current) {
        stopAndCleanupAudio(audioRef.current);
      }
      setPlayingAudio({ id, url, name, isFajr });
      setAudioCurrentTime(0);
      setAudioDuration(0);
      const playAudioTrack = (srcUrl, isFallback = false) => {
        if (req !== audioReqRef.current) return;
        let safeUrl = srcUrl;
        if (!safeUrl || typeof safeUrl !== "string" || safeUrl.trim() === "" || safeUrl.startsWith("db://")) {
          safeUrl = isFajr ? LOCAL_FALLBACK_AUDIO.fajr : LOCAL_FALLBACK_AUDIO.general;
        }
        if (audioRef.current) {
          stopAndCleanupAudio(audioRef.current);
        }
        const audio = new Audio(safeUrl);
        audioRef.current = audio;
        audio.volume = audioVolume;
        audio.playbackRate = playbackSpeed;
        audio.onplay = () => {
          if (audioRef.current !== audio || req !== audioReqRef.current) return;
          setAudioIsPlaying(true);
          setAudioError(null);
        };
        audio.onpause = () => {
          if (audioRef.current !== audio || req !== audioReqRef.current) return;
          setAudioIsPlaying(false);
        };
        audio.onended = () => {
          if (audioRef.current !== audio || req !== audioReqRef.current) return;
          setAudioIsPlaying(false);
          setAudioCurrentTime(0);
        };
        audio.ontimeupdate = () => {
          if (audioRef.current !== audio || req !== audioReqRef.current) return;
          setAudioCurrentTime(audio.currentTime);
        };
        audio.ondurationchange = () => {
          if (audioRef.current !== audio || req !== audioReqRef.current) return;
          if (audio.duration && !isNaN(audio.duration) && isFinite(audio.duration)) {
            setAudioDuration(audio.duration);
          }
        };
        audio.onloadedmetadata = () => {
          if (audioRef.current !== audio || req !== audioReqRef.current) return;
          if (audio.duration && !isNaN(audio.duration) && isFinite(audio.duration)) {
            setAudioDuration(audio.duration);
          }
        };
        audio.onerror = () => {
          if (audioRef.current !== audio || req !== audioReqRef.current) return;
          if (!isFallback) {
            const fallbackUrl = isFajr ? LOCAL_FALLBACK_AUDIO.fajr : LOCAL_FALLBACK_AUDIO.general;
            playAudioTrack(fallbackUrl, true);
          } else {
            setAudioError("تعذر تشغيل الملف الصوتي.");
          }
        };
        audio.play().catch((e) => {
          if ((e == null ? void 0 : e.name) === "AbortError") return;
          if (audioRef.current !== audio || req !== audioReqRef.current) return;
          console.warn("Audio play error:", e);
          if (e.name === "NotAllowedError") {
            setAudioError("يرجى الضغط على زر التشغيل لبدء الصوت (بسبب قيود التشغيل التلقائي بالمتصفح).");
          } else if (!isFallback) {
            const fallbackUrl = isFajr ? LOCAL_FALLBACK_AUDIO.fajr : LOCAL_FALLBACK_AUDIO.general;
            playAudioTrack(fallbackUrl, true);
          } else {
            setAudioError("تعذر تشغيل الملف الصوتي.");
          }
        });
      };
      getAudioUrl(url, id).then((resolvedUrl) => {
        if (req !== audioReqRef.current) return;
        playAudioTrack(resolvedUrl, false);
      }).catch((err) => {
        if (req !== audioReqRef.current) return;
        console.error("Failed to resolve settings audio:", err);
        const fallbackUrl = isFajr ? LOCAL_FALLBACK_AUDIO.fajr : LOCAL_FALLBACK_AUDIO.general;
        playAudioTrack(fallbackUrl, true);
      });
    }
  };
  const handleSkip = (seconds) => {
    if (audioRef.current) {
      let newTime = audioRef.current.currentTime + seconds;
      if (newTime < 0) newTime = 0;
      if (newTime > audioDuration) newTime = audioDuration;
      audioRef.current.currentTime = newTime;
      setAudioCurrentTime(newTime);
    }
  };
  const handleSeek = (time) => {
    if (audioRef.current) {
      audioRef.current.currentTime = time;
      setAudioCurrentTime(time);
    }
  };
  const handleSpeedChange = (speed) => {
    setPlaybackSpeed(speed);
    if (audioRef.current) {
      audioRef.current.playbackRate = speed;
    }
  };
  const handleStopAudio = () => {
    audioReqRef.current++;
    if (audioRef.current) {
      stopAndCleanupAudio(audioRef.current);
      audioRef.current = null;
    }
    setPlayingAudio(null);
    setAudioIsPlaying(false);
    setAudioCurrentTime(0);
    setAudioDuration(0);
    setAudioError(null);
  };
  return {
    muezzins,
    playingAudio,
    audioIsPlaying,
    audioCurrentTime,
    audioDuration,
    playbackSpeed,
    audioError,
    audioSuccessMessage,
    downloadedTrackIds,
    downloadingId,
    storageStats,
    isBulkDownloading,
    bulkProgress,
    togglePlayAudio,
    handleSkip,
    handleSeek,
    handleSpeedChange,
    handleStopAudio,
    handleDownloadTrack,
    handleDeleteDownloadedTrack,
    handleBatchDownloadDefaults
  };
}
function AdhanSettingsTab({
  settings,
  setSettings,
  fajrMuezzin,
  setFajrMuezzin,
  generalMuezzin,
  setGeneralMuezzin,
  audioVolume,
  setAudioVolume,
  autoPlayAthan,
  setAutoPlayAthan,
  setAppModal
}) {
  const [showArchiveFajr, setShowArchiveFajr] = reactExports.useState(false);
  const [showArchiveGeneral, setShowArchiveGeneral] = reactExports.useState(false);
  const [fajrSearch, setFajrSearch] = reactExports.useState("");
  const [generalSearch, setGeneralSearch] = reactExports.useState("");
  const {
    muezzins,
    playingAudio,
    audioIsPlaying,
    audioCurrentTime,
    audioDuration,
    playbackSpeed,
    audioError,
    audioSuccessMessage,
    downloadedTrackIds,
    downloadingId,
    storageStats,
    isBulkDownloading,
    bulkProgress,
    togglePlayAudio,
    handleSkip,
    handleSeek,
    handleSpeedChange,
    handleStopAudio,
    handleDownloadTrack,
    handleDeleteDownloadedTrack,
    handleBatchDownloadDefaults
  } = useAdhanAudioLogic({ audioVolume });
  const handleToggleAdhan = (prayer) => {
    setSettings((prev) => ({
      ...prev,
      adhanEnabled: {
        ...prev.adhanEnabled,
        [prayer]: !prev.adhanEnabled[prayer]
      }
    }));
  };
  const handleOpenCanonicalDiagnostics = () => {
    window.dispatchEvent(new CustomEvent("change-main-tab", { detail: { tab: "diagnostics" } }));
  };
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-5", dir: "rtl", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between gap-3 flex-wrap", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2.5", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-9 h-9 rounded-[var(--radius-row)] bg-accent/10 border border-accent/20 flex items-center justify-center shrink-0", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Volume2, { className: "w-4.5 h-4.5 text-accent-text", "aria-hidden": "true" }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "text-base sm:text-lg font-black text-text-primary", children: "إصدار الأذان وأصوات المؤذنين" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-text-muted font-medium", children: "اختيار المؤذن، التخزين المحلي، وتنبيهات الخلفية" })
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "button",
        {
          type: "button",
          onClick: handleOpenCanonicalDiagnostics,
          className: "min-h-10 px-3 py-1.5 rounded-[var(--radius-row)] bg-surface-raised border border-line text-text-secondary hover:text-text-primary hover:border-accent/40 text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors shrink-0 whitespace-nowrap",
          title: "فتح صفحة تشخيص الأذان الشاملة",
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Activity, { className: "w-3.5 h-3.5 text-accent-text" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "تشخيص الأذان الشامل" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(ChevronLeft, { className: "w-3.5 h-3.5 text-text-muted" })
          ]
        }
      )
    ] }),
    playingAudio && /* @__PURE__ */ jsxRuntimeExports.jsx(
      AdhanAudioPlaybar,
      {
        playingAudio,
        audioIsPlaying,
        audioCurrentTime,
        audioDuration,
        playbackSpeed,
        audioError,
        audioSuccessMessage,
        onStopAudio: handleStopAudio,
        onTogglePlay: togglePlayAudio,
        onSkip: handleSkip,
        onSeek: handleSeek,
        onSpeedChange: handleSpeedChange
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-surface-card rounded-[var(--radius-card)] p-4 sm:p-5 border border-line space-y-4", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between border-b border-line pb-3", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "text-sm font-black text-text-primary", children: "المؤذنون الافتراضيون" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[11px] text-text-muted font-bold", children: "معاينة الصوت فورية" })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        OfflineStorageCard,
        {
          storageStats,
          isBulkDownloading,
          bulkProgress,
          onBatchDownloadDefaults: handleBatchDownloadDefaults
        }
      ),
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        AdhanVolumeControls,
        {
          audioVolume,
          setAudioVolume,
          autoPlayAthan,
          setAutoPlayAthan
        }
      ),
      /* @__PURE__ */ jsxRuntimeExports.jsx(BackgroundAthansCard, { setAppModal }),
      (() => {
        const fajrDefaults = muezzins.filter((m) => m.isFajr && (!m.id.startsWith("archive_") || m.id === DEFAULT_MUEZZIN_FAJR)).sort((a, b) => a.id === DEFAULT_MUEZZIN_FAJR ? -1 : b.id === DEFAULT_MUEZZIN_FAJR ? 1 : 0);
        const fajrArchiveAll = muezzins.filter(
          (m) => m.isFajr && m.id.startsWith("archive_") && m.id !== DEFAULT_MUEZZIN_FAJR
        );
        const fajrArchiveFiltered = fajrArchiveAll.filter(
          (m) => m.name.toLowerCase().includes(fajrSearch.toLowerCase())
        );
        return /* @__PURE__ */ jsxRuntimeExports.jsx(
          MuezzinSelectionSection,
          {
            label: "صوت أذان الفجر (الخاص بالتثويب)",
            defaultMuezzinsList: fajrDefaults,
            archiveMuezzinsList: fajrArchiveFiltered,
            selectedMuezzinId: fajrMuezzin,
            onSelectMuezzin: setFajrMuezzin,
            showArchive: showArchiveFajr,
            onToggleArchive: () => setShowArchiveFajr(!showArchiveFajr),
            archiveTitleOpen: "إخفاء أصوات أذان الفجر الإضافية",
            archiveTitleClosed: `عرض أصوات أذان الفجر الإضافية (${toArabicNumbers(fajrArchiveAll.length)} صوتاً من المكتبة الشاملة)`,
            searchPlaceholder: "البحث عن مؤذن للفجر...",
            searchValue: fajrSearch,
            onSearchChange: setFajrSearch,
            downloadedTrackIds,
            downloadingId,
            playingAudioId: (playingAudio == null ? void 0 : playingAudio.id) || null,
            audioIsPlaying,
            onDownloadTrack: handleDownloadTrack,
            onDeleteDownloadedTrack: handleDeleteDownloadedTrack,
            onTogglePlayAudio: togglePlayAudio
          }
        );
      })(),
      (() => {
        const generalDefaults = muezzins.filter((m) => !m.isFajr && (!m.id.startsWith("archive_") || m.id === DEFAULT_MUEZZIN_GENERAL)).sort((a, b) => a.id === DEFAULT_MUEZZIN_GENERAL ? -1 : b.id === DEFAULT_MUEZZIN_GENERAL ? 1 : 0);
        const generalArchiveAll = muezzins.filter(
          (m) => !m.isFajr && m.id.startsWith("archive_") && m.id !== DEFAULT_MUEZZIN_GENERAL
        );
        const generalArchiveFiltered = generalArchiveAll.filter(
          (m) => m.name.toLowerCase().includes(generalSearch.toLowerCase())
        );
        return /* @__PURE__ */ jsxRuntimeExports.jsx(
          MuezzinSelectionSection,
          {
            label: "صوت بقية الصلوات (المساجد الشهيرة)",
            defaultMuezzinsList: generalDefaults,
            archiveMuezzinsList: generalArchiveFiltered,
            selectedMuezzinId: generalMuezzin,
            onSelectMuezzin: setGeneralMuezzin,
            showArchive: showArchiveGeneral,
            onToggleArchive: () => setShowArchiveGeneral(!showArchiveGeneral),
            archiveTitleOpen: "إخفاء أصوات الصلوات الإضافية",
            archiveTitleClosed: `عرض أصوات الصلوات الإضافية (${toArabicNumbers(generalArchiveAll.length)} صوتاً من المكتبة الشاملة)`,
            searchPlaceholder: "البحث عن مؤذن...",
            searchValue: generalSearch,
            onSearchChange: setGeneralSearch,
            downloadedTrackIds,
            downloadingId,
            playingAudioId: (playingAudio == null ? void 0 : playingAudio.id) || null,
            audioIsPlaying,
            onDownloadTrack: handleDownloadTrack,
            onDeleteDownloadedTrack: handleDeleteDownloadedTrack,
            onTogglePlayAudio: togglePlayAudio
          }
        );
      })()
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      IndividualPrayerToggles,
      {
        settings,
        onToggleAdhan: handleToggleAdhan
      }
    )
  ] });
}
function CalendarSettingsTab({
  settings,
  setSettings
}) {
  const todayHijri = getHijriDate(/* @__PURE__ */ new Date(), settings.hijriOffset);
  const offsetOptions = Array.from(
    { length: HIJRI_OFFSET_MAX - HIJRI_OFFSET_MIN + 1 },
    (_, i) => HIJRI_OFFSET_MIN + i
  );
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-5", dir: "rtl", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2.5", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-9 h-9 rounded-[var(--radius-row)] bg-accent/10 border border-accent/20 flex items-center justify-center shrink-0", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Calendar, { className: "w-4.5 h-4.5 text-accent-text" }) }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "text-base sm:text-lg font-black text-text-primary", children: "ضبط وتعديل التقويم الهجري" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-text-muted font-medium", children: "مواءمة التاريخ الهجري مع الرؤية الشرعية المحلية" })
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-surface-card rounded-[var(--radius-card)] p-5 text-center space-y-3 border border-line", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-11 h-11 rounded-[var(--radius-row)] bg-gold/10 border border-gold/25 flex items-center justify-center mx-auto", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Sparkles, { className: "w-5 h-5 text-gold-text" }) }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[11px] text-text-muted font-bold block", children: "التاريخ الهجري لليوم" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "text-xl font-black text-gold-text tabular-nums", children: todayHijri.fullString }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-text-secondary font-medium leading-relaxed max-w-md mx-auto", children: "يتم حساب اليوم استناداً لتقويم أم القرى، ويمكنك تعديله بحسب رؤية الهلال المحلية في بلدك." })
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-surface-card rounded-[var(--radius-card)] p-4 sm:p-5 border border-line space-y-4", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between gap-2 flex-wrap", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "text-sm font-black text-text-primary", children: "تعديل التاريخ الهجري (رؤية الهلال)" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "button",
          {
            id: "open-interactive-hijri-btn",
            type: "button",
            onClick: () => window.dispatchEvent(new CustomEvent("open-hijri-adjust")),
            className: "min-h-10 px-3 py-1.5 rounded-[var(--radius-row)] bg-surface-raised border border-line text-xs font-bold text-accent-text hover:border-accent/40 flex items-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap",
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(Sparkles, { className: "w-3.5 h-3.5" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "النافذة المرئية السريعة" })
            ]
          }
        )
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-text-muted leading-relaxed font-medium", children: "اختر الفارق بالأيام إذا ثبتت رؤية الهلال في بلدك بخلاف التحديد الفلكي:" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "grid grid-cols-5 gap-2 pt-1", children: offsetOptions.map((off) => {
        const isSelected = settings.hijriOffset === off;
        return /* @__PURE__ */ jsxRuntimeExports.jsx(
          "button",
          {
            type: "button",
            onClick: () => setSettings((prev) => ({ ...prev, hijriOffset: off })),
            className: `min-h-11 py-2.5 px-1 rounded-[var(--radius-row)] text-xs font-black tabular-nums transition-colors cursor-pointer border ${isSelected ? "bg-accent text-white border-accent shadow-xs" : "bg-surface-raised text-text-secondary border-line hover:text-text-primary hover:border-accent/40"}`,
            children: off === 0 ? "قياسي (٠)" : off > 0 ? `+${toArabicNumbers(off)} يوم` : `${toArabicNumbers(off)} يوم`
          },
          off
        );
      }) })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "bg-surface-card rounded-[var(--radius-card)] p-4 sm:p-5 border border-line", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between gap-3", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1 flex-1 min-w-0", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-sm font-black text-text-primary flex items-center gap-1.5", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Moon, { className: "w-4 h-4 text-gold-text shrink-0" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "تنبيهات ثبوت الهلال والمناسبات الهجرية" })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-text-muted leading-relaxed font-medium", children: "إظهار شريط تنبيه لطيف في الواجهة الرئيسية عند اقتراب هلال رمضان والأعياد وبداية الشهور للتأكد من موافقة تقويمك للرؤية الشرعية المحلية." })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        ToggleSwitch,
        {
          id: "notify-hijri-month-start-toggle",
          checked: settings.notifyHijriMonthStart !== false,
          onChange: (checked) => setSettings((prev) => ({ ...prev, notifyHijriMonthStart: checked })),
          ariaLabel: "تفعيل تنبيهات ثبوت الهلال والمناسبات الهجرية"
        }
      )
    ] }) })
  ] });
}
function DuasSettingsTab({
  customDuas,
  setCustomDuas
}) {
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-5", dir: "rtl", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2.5", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-9 h-9 rounded-[var(--radius-row)] bg-accent/10 border border-accent/20 flex items-center justify-center shrink-0", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Heart, { className: "w-4.5 h-4.5 text-accent-text" }) }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "text-base sm:text-lg font-black text-text-primary", children: "الأدعية المخصصة المحفوظة" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-text-muted font-medium", children: "إضافة وإدارة أدعيتك الشخصية لعرضها في الواجهة الرئيسية" })
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-surface-card rounded-[var(--radius-card)] p-4 sm:p-5 border border-line space-y-4", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "text-sm font-black text-text-primary", children: "حفظ دعاء مخصص وجديد" }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-3", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "textarea",
          {
            id: "new-dua-textarea",
            rows: 3,
            placeholder: "اكتب دعاءك هنا بصدق وإخلاص (مثال: اللهم آتنا في الدنيا حسنة وفي الآخرة حسنة وقنا عذاب النار)...",
            className: "w-full bg-surface-raised border border-line text-text-primary rounded-[var(--radius-row)] p-3.5 text-xs font-bold leading-relaxed outline-none focus:ring-2 focus:ring-accent/40 placeholder:text-text-muted"
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between gap-3 pt-1 flex-wrap", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("label", { className: "flex items-center gap-2 cursor-pointer text-xs font-bold text-text-secondary", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "input",
              {
                type: "checkbox",
                id: "new-dua-show-home",
                defaultChecked: true,
                className: "w-4 h-4 accent-accent border-line rounded cursor-pointer"
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "عرض هذا الدعاء في الشاشة الرئيسية" })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "button",
            {
              type: "button",
              onClick: () => {
                const txtEl = document.getElementById("new-dua-textarea");
                const checkEl = document.getElementById("new-dua-show-home");
                if (txtEl && txtEl.value.trim()) {
                  const newDua = {
                    id: safeUUID(),
                    text: txtEl.value.trim(),
                    showOnHome: checkEl ? checkEl.checked : true,
                    order: customDuas.length
                  };
                  setCustomDuas((prev) => [...prev, newDua]);
                  txtEl.value = "";
                }
              },
              className: "min-h-11 py-2.5 px-5 bg-accent hover:bg-accent/90 text-white font-black rounded-[var(--radius-row)] text-xs transition-colors cursor-pointer flex items-center gap-1.5 whitespace-nowrap",
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(Plus, { className: "w-4 h-4" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "حفظ الدعاء" })
              ]
            }
          )
        ] })
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-surface-card rounded-[var(--radius-card)] p-4 sm:p-5 border border-line space-y-4", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "text-sm font-black text-text-primary", children: "أدعيتك المخصصة والخاصة" }),
      customDuas.length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-text-muted text-center py-6 font-semibold", children: "لا يوجد أي دعاء مخصص حتى الآن. أضف دعاءك الأول بالأعلى." }) : /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "space-y-3", children: customDuas.map((dua) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "div",
        {
          className: "p-3.5 bg-surface-raised rounded-[var(--radius-row)] border border-line space-y-3",
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs font-bold text-text-primary leading-relaxed whitespace-pre-line text-right", children: dua.text }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between border-t border-line pt-2.5 text-xs gap-2", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("label", { className: "flex items-center gap-2 cursor-pointer text-xs text-text-secondary font-bold", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "input",
                  {
                    type: "checkbox",
                    checked: dua.showOnHome,
                    onChange: (e) => {
                      setCustomDuas(
                        (prev) => prev.map((d) => d.id === dua.id ? { ...d, showOnHome: e.target.checked } : d)
                      );
                    },
                    className: "w-4 h-4 accent-accent border-line rounded cursor-pointer"
                  }
                ),
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "عرض على لوحة التحكم" })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs(
                "button",
                {
                  type: "button",
                  onClick: () => {
                    setCustomDuas((prev) => prev.filter((d) => d.id !== dua.id));
                  },
                  className: "min-h-9 px-2 text-danger hover:bg-danger/10 rounded-[var(--radius-row)] font-black flex items-center gap-1 cursor-pointer text-xs transition-colors",
                  children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx(Trash2, { className: "w-3.5 h-3.5" }),
                    /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "حذف" })
                  ]
                }
              )
            ] })
          ]
        },
        dua.id
      )) })
    ] })
  ] });
}
function SmartNotificationsSettingsTab() {
  const [settings, setSettings] = reactExports.useState(() => getSmartNotificationsSettings());
  const [savedSuccess, setSavedSuccess] = reactExports.useState(false);
  const [permissionStatus, setPermissionStatus] = reactExports.useState(() => {
    if (typeof window !== "undefined" && "Notification" in window) {
      return Notification.permission;
    }
    return "default";
  });
  const [testStatus, setTestStatus] = reactExports.useState(null);
  const updateSetting = (section, updater) => {
    setSettings((prev) => {
      const next = {
        ...prev,
        [section]: updater(prev[section])
      };
      saveSmartNotificationsSettings(next);
      return next;
    });
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 2e3);
  };
  const handleRequestPermission = async () => {
    const perm = await requestPushPermission();
    if (typeof window !== "undefined" && "Notification" in window) {
      setPermissionStatus(Notification.permission);
    }
    if (perm === "granted") {
      setTestStatus("تم منح الإذن للإشعارات بنجاح.");
    } else {
      setTestStatus("يرجى التحقق من إعدادات الإشعارات في النظام.");
    }
    setTimeout(() => setTestStatus(null), 3500);
  };
  const handleTestNotification = async (type) => {
    const success = await triggerSmartNotificationTest(type, settings);
    if (success) {
      setTestStatus("تم إرسال الإشعار التجريبي بنجاح إلى هاتفك");
    } else {
      setTestStatus("تعذر إرسال الإشعار، يرجى تفعيل إذن الإشعارات.");
    }
    setTimeout(() => setTestStatus(null), 3500);
  };
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(
    "div",
    {
      id: "smart-notifications-settings-tab-root",
      className: "space-y-5 text-right",
      dir: "rtl",
      children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 sm:p-5 rounded-[var(--radius-card)] bg-surface-card border border-line", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-3 min-w-0", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-10 h-10 rounded-[var(--radius-row)] bg-accent/10 border border-accent/20 text-accent-text flex items-center justify-center shrink-0", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Bell, { className: "w-5 h-5" }) }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "text-base sm:text-lg font-black text-text-primary flex items-center gap-2 flex-wrap", children: /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "الإشعارات الذكية والورد اليومي" }) }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-text-muted mt-0.5 font-medium", children: "تخصيص شريط الصلاة الحي الدائم، ورد القراءة اليومي، ورد الاستماع الصوتي، وأذكار اليوم" })
            ] })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex items-center gap-2 self-start sm:self-center shrink-0", children: permissionStatus === "granted" ? /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-1.5 px-3 py-1.5 rounded-[var(--radius-row)] bg-accent/10 text-accent-text border border-accent/25 text-xs font-bold whitespace-nowrap", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(ShieldCheck, { className: "w-4 h-4 shrink-0" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "الإشعارات مفعلة" })
          ] }) : /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "button",
            {
              type: "button",
              id: "btn-request-notif-perm-settings",
              onClick: handleRequestPermission,
              className: "min-h-10 flex items-center gap-1.5 px-3.5 py-1.5 rounded-[var(--radius-row)] bg-accent hover:bg-accent/90 text-white text-xs font-black transition-colors cursor-pointer whitespace-nowrap",
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(Bell, { className: "w-3.5 h-3.5" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "طلب إذن التنبيهات" })
              ]
            }
          ) })
        ] }),
        testStatus && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-3 rounded-[var(--radius-row)] bg-info/10 border border-info/25 text-info text-xs font-bold flex items-center gap-2", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Info, { className: "w-4 h-4 shrink-0" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: testStatus })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-4 sm:p-5 rounded-[var(--radius-card)] bg-surface-card border border-line space-y-4", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between gap-3", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-3 min-w-0", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-10 h-10 rounded-[var(--radius-row)] bg-info/10 border border-info/25 text-info flex items-center justify-center shrink-0", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Clock, { className: "w-5 h-5" }) }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "font-black text-text-primary text-sm", children: "شريط الصلاة الحي الدائم (Ongoing Prayer Bar)" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-text-muted mt-0.5 font-medium", children: "إشعار مستمر في ستارة الهاتف وشاشة القفل يعرض الصلاة القادمة وعدها التنازلي الحي" })
              ] })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              ToggleSwitch,
              {
                id: "toggle-ongoing-bar-setting",
                checked: settings.ongoingPrayerBar.enabled,
                onChange: (checked) => updateSetting("ongoingPrayerBar", (prev) => ({
                  ...prev,
                  enabled: checked
                })),
                activeColor: "bg-info",
                ariaLabel: "تفعيل شريط الصلاة الحي الدائم"
              }
            )
          ] }),
          settings.ongoingPrayerBar.enabled && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "pt-3 border-t border-line space-y-3", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("label", { className: "flex items-center gap-2.5 p-3 rounded-[var(--radius-row)] bg-surface-raised border border-line cursor-pointer", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "input",
                  {
                    type: "checkbox",
                    checked: settings.ongoingPrayerBar.showSeconds,
                    onChange: (e) => updateSetting("ongoingPrayerBar", (prev) => ({
                      ...prev,
                      showSeconds: e.target.checked
                    })),
                    className: "w-4 h-4 rounded accent-info"
                  }
                ),
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-bold text-text-primary", children: "عرض الثواني في العد التنازلي" })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("label", { className: "flex items-center gap-2.5 p-3 rounded-[var(--radius-row)] bg-surface-raised border border-line cursor-pointer", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "input",
                  {
                    type: "checkbox",
                    checked: settings.ongoingPrayerBar.showHijriDate,
                    onChange: (e) => updateSetting("ongoingPrayerBar", (prev) => ({
                      ...prev,
                      showHijriDate: e.target.checked
                    })),
                    className: "w-4 h-4 rounded accent-info"
                  }
                ),
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-bold text-text-primary", children: "عرض التاريخ الهجري كاملاً بجوار اسم المدينة" })
              ] })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex justify-end pt-1", children: /* @__PURE__ */ jsxRuntimeExports.jsxs(
              "button",
              {
                type: "button",
                onClick: () => handleTestNotification("ongoing_prayer"),
                className: "min-h-10 flex items-center gap-1.5 px-3 py-1.5 rounded-[var(--radius-row)] bg-info/10 text-info border border-info/25 hover:bg-info/15 text-xs font-bold transition-colors cursor-pointer",
                children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(Send, { className: "w-3.5 h-3.5" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "إرسال إشعار تجريبي للشريط الحي" })
                ]
              }
            ) })
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-4 sm:p-5 rounded-[var(--radius-card)] bg-surface-card border border-line space-y-4", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between gap-3", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-3 min-w-0", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-10 h-10 rounded-[var(--radius-row)] bg-accent/10 border border-accent/20 text-accent-text flex items-center justify-center shrink-0", children: /* @__PURE__ */ jsxRuntimeExports.jsx(BookOpen, { className: "w-5 h-5" }) }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "font-black text-text-primary text-sm", children: "ورد القراءة اليومي المصغر (Reading Portion)" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-text-muted mt-0.5 font-medium", children: "تنبيه يومي يحدد لك أرقام الصفحات بدقة وسورة التلاوة لتختم القرآن في موعدك" })
              ] })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              ToggleSwitch,
              {
                id: "toggle-reading-portion-setting",
                checked: settings.readingPortion.enabled,
                onChange: (checked) => updateSetting("readingPortion", (prev) => ({
                  ...prev,
                  enabled: checked
                })),
                ariaLabel: "تفعيل ورد القراءة اليومي المصغر"
              }
            )
          ] }),
          settings.readingPortion.enabled && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "pt-3 border-t border-line space-y-4", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "block text-text-secondary mb-1.5 font-bold", children: "المقدار اليومي المفضل" }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs(
                  "select",
                  {
                    value: settings.readingPortion.dailyPagesGoal,
                    onChange: (e) => updateSetting("readingPortion", (prev) => ({
                      ...prev,
                      dailyPagesGoal: Number(e.target.value)
                    })),
                    className: "w-full min-h-11 p-2.5 rounded-[var(--radius-row)] border border-line bg-surface-raised font-bold text-text-primary outline-none focus:ring-2 focus:ring-accent/40",
                    children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: 1, children: "صفحة واحدة يومياً" }),
                      /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: 2, children: "صفحتان يومياً (ختمة سنوية)" }),
                      /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: 4, children: "٤ صفحات يومياً" }),
                      /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: 10, children: "١٠ صفحات (نصف جزء)" }),
                      /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: 20, children: "٢٠ صفحة (جزء كامل)" })
                    ]
                  }
                )
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "block text-text-secondary mb-1.5 font-bold", children: "رقم الصفحة الحالية (١ - ٦٠٤)" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "input",
                  {
                    type: "number",
                    min: 1,
                    max: 604,
                    value: settings.readingPortion.currentPage,
                    onChange: (e) => updateSetting("readingPortion", (prev) => ({
                      ...prev,
                      currentPage: Math.max(1, Math.min(604, Number(e.target.value)))
                    })),
                    className: "w-full min-h-11 p-2.5 rounded-[var(--radius-row)] border border-line bg-surface-raised font-bold tabular-nums text-text-primary outline-none focus:ring-2 focus:ring-accent/40"
                  }
                )
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "block text-text-secondary mb-1.5 font-bold", children: "موعد التنبيه اليومي" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "input",
                  {
                    type: "time",
                    value: settings.readingPortion.scheduledTime,
                    onChange: (e) => updateSetting("readingPortion", (prev) => ({
                      ...prev,
                      scheduledTime: e.target.value
                    })),
                    className: "w-full min-h-11 p-2.5 rounded-[var(--radius-row)] border border-line bg-surface-raised font-bold tabular-nums text-text-primary outline-none focus:ring-2 focus:ring-accent/40"
                  }
                )
              ] })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2 text-xs font-bold text-gold-text tabular-nums", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(Flame, { className: "w-4 h-4 shrink-0" }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
                  "رصيد التزامك المتواصل: ",
                  toArabicNumbers(settings.readingPortion.streakDays || 0),
                  " أيام متتابعة"
                ] })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs(
                "button",
                {
                  type: "button",
                  onClick: () => handleTestNotification("reading"),
                  className: "min-h-10 flex items-center gap-1.5 px-3 py-1.5 rounded-[var(--radius-row)] bg-accent/10 text-accent-text border border-accent/25 hover:bg-accent/15 text-xs font-bold transition-colors cursor-pointer self-start sm:self-auto",
                  children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx(Send, { className: "w-3.5 h-3.5" }),
                    /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "إرسال إشعار تجريبي لورد القراءة" })
                  ]
                }
              )
            ] })
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-4 sm:p-5 rounded-[var(--radius-card)] bg-surface-card border border-line space-y-4", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between gap-3", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-3 min-w-0", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-10 h-10 rounded-[var(--radius-row)] bg-gold/10 border border-gold/25 text-gold-text flex items-center justify-center shrink-0", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Volume2, { className: "w-5 h-5" }) }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "font-black text-text-primary text-sm", children: "ورد الاستماع القرآني اليومي (Listening Portion)" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-text-muted mt-0.5 font-medium", children: "مقطع صوتي عذب مكون من خمس آيات للتدبر السريع بصوت قارئك المفضل" })
              ] })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              ToggleSwitch,
              {
                id: "toggle-listening-portion-setting",
                checked: settings.listeningPortion.enabled,
                onChange: (checked) => updateSetting("listeningPortion", (prev) => ({
                  ...prev,
                  enabled: checked
                })),
                activeColor: "bg-gold",
                ariaLabel: "تفعيل ورد الاستماع القرآني اليومي"
              }
            )
          ] }),
          settings.listeningPortion.enabled && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "pt-3 border-t border-line space-y-4", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "block text-text-secondary mb-1.5 font-bold", children: "القارئ المفضل" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "select",
                  {
                    value: settings.listeningPortion.reciterId,
                    onChange: (e) => updateSetting("listeningPortion", (prev) => ({
                      ...prev,
                      reciterId: e.target.value
                    })),
                    className: "w-full min-h-11 p-2.5 rounded-[var(--radius-row)] border border-line bg-surface-raised font-bold text-text-primary outline-none focus:ring-2 focus:ring-accent/40",
                    children: QURAN_RECITERS.map((r) => /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: r.id, children: r.name }, r.id))
                  }
                )
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "block text-text-secondary mb-1.5 font-bold", children: "عدد الآيات في المقطع" }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs(
                  "select",
                  {
                    value: settings.listeningPortion.versesPerPortion,
                    onChange: (e) => updateSetting("listeningPortion", (prev) => ({
                      ...prev,
                      versesPerPortion: Number(e.target.value)
                    })),
                    className: "w-full min-h-11 p-2.5 rounded-[var(--radius-row)] border border-line bg-surface-raised font-bold text-text-primary outline-none focus:ring-2 focus:ring-accent/40",
                    children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: 3, children: "٣ آيات" }),
                      /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: 5, children: "٥ آيات (الموصى به للتدبر)" }),
                      /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: 7, children: "٧ آيات" }),
                      /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: 10, children: "١٠ آيات" })
                    ]
                  }
                )
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "block text-text-secondary mb-1.5 font-bold", children: "موعد التنبيه اليومي" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "input",
                  {
                    type: "time",
                    value: settings.listeningPortion.scheduledTime,
                    onChange: (e) => updateSetting("listeningPortion", (prev) => ({
                      ...prev,
                      scheduledTime: e.target.value
                    })),
                    className: "w-full min-h-11 p-2.5 rounded-[var(--radius-row)] border border-line bg-surface-raised font-bold tabular-nums text-text-primary outline-none focus:ring-2 focus:ring-accent/40"
                  }
                )
              ] })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex justify-end pt-1", children: /* @__PURE__ */ jsxRuntimeExports.jsxs(
              "button",
              {
                type: "button",
                onClick: () => handleTestNotification("listening"),
                className: "min-h-10 flex items-center gap-1.5 px-3 py-1.5 rounded-[var(--radius-row)] bg-gold/10 text-gold-text border border-gold/25 hover:bg-gold/15 text-xs font-bold transition-colors cursor-pointer",
                children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(Send, { className: "w-3.5 h-3.5" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "إرسال إشعار تجريبي لورد الاستماع" })
                ]
              }
            ) })
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-4 sm:p-5 rounded-[var(--radius-card)] bg-surface-card border border-line space-y-4", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between gap-3", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-3 min-w-0", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-10 h-10 rounded-[var(--radius-row)] bg-gold/10 border border-gold/25 text-gold-text flex items-center justify-center shrink-0", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Moon, { className: "w-5 h-5" }) }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "font-black text-text-primary text-sm", children: "أذكار الصباح والمساء المقتبسة (Contextual Adhkar)" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-text-muted mt-0.5 font-medium", children: "تضمين نص أول دعاء في الإشعار مباشرة (مثل «أمسينا وأمسى الملك لله») للترديد الفوري" })
              ] })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              ToggleSwitch,
              {
                id: "toggle-adhkar-portion-setting",
                checked: settings.contextualAdhkar.enabled,
                onChange: (checked) => updateSetting("contextualAdhkar", (prev) => ({
                  ...prev,
                  enabled: checked
                })),
                activeColor: "bg-gold",
                ariaLabel: "تفعيل أذكار الصباح والمساء المقتبسة"
              }
            )
          ] }),
          settings.contextualAdhkar.enabled && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "pt-3 border-t border-line space-y-4", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "block text-text-secondary mb-1.5 font-bold", children: "موعد أذكار الصباح" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "input",
                  {
                    type: "time",
                    value: settings.contextualAdhkar.morningTime,
                    onChange: (e) => updateSetting("contextualAdhkar", (prev) => ({
                      ...prev,
                      morningTime: e.target.value
                    })),
                    className: "w-full min-h-11 p-2.5 rounded-[var(--radius-row)] border border-line bg-surface-raised font-bold tabular-nums text-text-primary outline-none focus:ring-2 focus:ring-accent/40"
                  }
                )
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "block text-text-secondary mb-1.5 font-bold", children: "موعد أذكار المساء" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "input",
                  {
                    type: "time",
                    value: settings.contextualAdhkar.eveningTime,
                    onChange: (e) => updateSetting("contextualAdhkar", (prev) => ({
                      ...prev,
                      eveningTime: e.target.value
                    })),
                    className: "w-full min-h-11 p-2.5 rounded-[var(--radius-row)] border border-line bg-surface-raised font-bold tabular-nums text-text-primary outline-none focus:ring-2 focus:ring-accent/40"
                  }
                )
              ] })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("label", { className: "flex items-center gap-2.5 p-3 rounded-[var(--radius-row)] bg-surface-raised border border-line cursor-pointer text-xs", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "input",
                {
                  type: "checkbox",
                  checked: settings.contextualAdhkar.includeQuotes,
                  onChange: (e) => updateSetting("contextualAdhkar", (prev) => ({
                    ...prev,
                    includeQuotes: e.target.checked
                  })),
                  className: "w-4 h-4 rounded accent-gold"
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-bold text-text-primary", children: "تضمين نص الدعاء في الإشعار للترديد السريع بدون فتح التطبيق" })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex justify-end pt-1", children: /* @__PURE__ */ jsxRuntimeExports.jsxs(
              "button",
              {
                type: "button",
                onClick: () => handleTestNotification("adhkar"),
                className: "min-h-10 flex items-center gap-1.5 px-3 py-1.5 rounded-[var(--radius-row)] bg-gold/10 text-gold-text border border-gold/25 hover:bg-gold/15 text-xs font-bold transition-colors cursor-pointer",
                children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(Send, { className: "w-3.5 h-3.5" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "إرسال إشعار تجريبي للأذكار" })
                ]
              }
            ) })
          ] })
        ] }),
        savedSuccess && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "fixed bottom-6 left-6 z-50 flex items-center gap-2 px-4 py-2.5 rounded-[var(--radius-row)] bg-accent text-white text-xs font-bold shadow-lg", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Check, { className: "w-4 h-4" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "تم حفظ الإعدادات تلقائياً بنجاح" })
        ] })
      ]
    }
  );
}
const EXTRA_TOOLS = [
  {
    tab: "alarms",
    title: "منبهات العبادات",
    subtitle: "تنبيهات مخصصة",
    icon: AlarmClock,
    surfaceClass: "from-amber-500/[0.06] via-surface-card to-surface-card border-amber-500/25 hover:border-amber-500/60",
    iconClass: "bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30"
  },
  {
    tab: "diagnostics",
    title: "تشخيص الأذان",
    subtitle: "فحص المنبهات والبطارية",
    icon: Activity,
    surfaceClass: "from-sky-500/[0.06] via-surface-card to-surface-card border-sky-500/25 hover:border-sky-500/60",
    iconClass: "bg-sky-500/15 text-sky-700 dark:text-sky-300 border-sky-500/30"
  },
  {
    tab: "moon",
    title: "أطوار القمر",
    subtitle: "منازل القمر الليلية",
    icon: Moon,
    surfaceClass: "from-indigo-500/[0.06] via-surface-card to-surface-card border-indigo-500/25 hover:border-indigo-500/60",
    iconClass: "bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border-indigo-500/30"
  },
  {
    tab: "analytics",
    title: "سجل الإتقان",
    subtitle: "إحصاءات المتابعة",
    icon: ChartColumn,
    surfaceClass: "from-emerald-500/[0.06] via-surface-card to-surface-card border-emerald-500/25 hover:border-emerald-500/60",
    iconClass: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30"
  },
  {
    tab: "widgets",
    title: "أدوات الشاشة",
    subtitle: "ودجت الرئيسية",
    icon: Smartphone,
    surfaceClass: "from-violet-500/[0.06] via-surface-card to-surface-card border-violet-500/25 hover:border-violet-500/60",
    iconClass: "bg-violet-500/15 text-violet-700 dark:text-violet-300 border-violet-500/30"
  }
];
const CALC_METHOD_SHORT = {
  Egypt: "الهيئة المصرية",
  UmmAlQura: "أم القرى",
  MWL: "رابطة العالم",
  ISNA: "أمريكا الشمالية",
  Karachi: "كراتشي",
  Tehran: "طهران",
  Gulf: "الخليج"
};
const GROUP_LABELS = {
  worship: { title: "الصلاة والمواقيت", icon: SlidersVertical, iconColor: "text-emerald-600 dark:text-emerald-400" },
  appearance: { title: "المظهر والتنبيهات", icon: Palette, iconColor: "text-violet-600 dark:text-violet-400" },
  data_tools: { title: "بياناتي وأدوات المتابعة", icon: Sparkles, iconColor: "text-amber-600 dark:text-amber-400" }
};
function MoreSettings({
  subTab,
  setSubTab,
  settings,
  setSettings,
  pendingQadaPrayers,
  setPendingQadaPrayers,
  ramadanQada,
  setRamadanQada,
  prayerLogs,
  setPrayerLogs,
  voluntaryPrayerLogs,
  setVoluntaryPrayerLogs,
  fastingLogs,
  setFastingLogs,
  quranSessions,
  setQuranSessions,
  khatmat,
  setKhatmat,
  dhikrLogs,
  setDhikrLogs,
  customDuas,
  setCustomDuas,
  onNavigateTab,
  onOpenTourModal,
  onOpenVersionModal,
  onShareApp,
  onInstallApp,
  isInstalled
}) {
  const [appModal, setAppModal] = reactExports.useState(null);
  const [fajrMuezzin, setFajrMuezzin] = reactExports.useState(() => resolveMuezzinId("Fajr"));
  const [generalMuezzin, setGeneralMuezzin] = reactExports.useState(() => resolveMuezzinId("Dhuhr"));
  const [audioVolume, setAudioVolume] = reactExports.useState(() => {
    const saved = safeGetItem("salah_audio_volume");
    return saved ? parseFloat(saved) : 0.8;
  });
  const [autoPlayAthan, setAutoPlayAthan] = reactExports.useState(() => safeGetItem("salah_auto_play_athan") !== "false");
  reactExports.useEffect(() => {
    safeSetItem("salah_fajr_muezzin", fajrMuezzin);
  }, [fajrMuezzin]);
  reactExports.useEffect(() => {
    safeSetItem("salah_general_muezzin", generalMuezzin);
  }, [generalMuezzin]);
  reactExports.useEffect(() => {
    safeSetItem("salah_audio_volume", audioVolume.toString());
  }, [audioVolume]);
  reactExports.useEffect(() => {
    safeSetItem("salah_auto_play_athan", autoPlayAthan ? "true" : "false");
  }, [autoPlayAthan]);
  const isFemaleMode = settings.gender === "female";
  const versionUnread = getUnreadVersionStatus().isNew;
  const settingsMetaList = reactExports.useMemo(() => {
    var _a;
    const allMuezzins = [...defaultMuezzins, ...archiveMuezzins];
    const generalMuezzinName = ((_a = allMuezzins.find((m) => m.id === generalMuezzin)) == null ? void 0 : _a.name.split("—")[0].split("-")[0].trim()) || "الحصري";
    const madhabLabel = settings.madhab === "hanafi" ? "الحنفي" : "الجمهور";
    const calcLabel = CALC_METHOD_SHORT[settings.calcMethod] || settings.calcMethod;
    const hijriToday = getHijriDate(/* @__PURE__ */ new Date(), settings.hijriOffset);
    const hijriOffsetLabel = settings.hijriOffset === 0 ? "قياسي" : `${settings.hijriOffset > 0 ? "+" : ""}${toArabicNumbers(settings.hijriOffset)} ي`;
    const themeLabel = settings.theme === "dark" ? "الليلي" : settings.theme === "light" ? "النهاري" : "تلقائي";
    const clockLabel = settings.clockStyle === "analog" ? "عقارب" : "رقمية";
    const sectionsCfg = getDashboardSectionsConfig();
    const toggleableKeys = Object.keys(DASHBOARD_SECTION_REGISTRY).filter(
      (id) => !DASHBOARD_SECTION_REGISTRY[id].alwaysVisible
    );
    const enabledSectionsCount = toggleableKeys.filter(
      (id) => sectionsCfg[id] ?? DASHBOARD_SECTION_REGISTRY[id].defaultEnabled
    ).length;
    const smartNotifs = getSmartNotificationsSettings();
    const activeSmartCount = [
      smartNotifs.ongoingPrayerBar.enabled,
      smartNotifs.readingPortion.enabled,
      smartNotifs.listeningPortion.enabled,
      smartNotifs.contextualAdhkar.enabled
    ].filter(Boolean).length;
    return [
      {
        id: "prayer",
        group: "worship",
        title: "الصلاة والمذهب",
        liveSummary: `${calcLabel} · ${madhabLabel}`,
        icon: SlidersVertical,
        surfaceClass: "from-emerald-500/[0.07] via-surface-card to-surface-card border-emerald-500/25 hover:border-emerald-500/60",
        iconClass: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30",
        accentTextClass: "text-emerald-700 dark:text-emerald-300"
      },
      {
        id: "adhan",
        group: "worship",
        title: "أصوات الأذان",
        liveSummary: `${generalMuezzinName} · ${autoPlayAthan ? "تلقائي" : "صامت"}`,
        icon: Volume2,
        surfaceClass: "from-indigo-500/[0.07] via-surface-card to-surface-card border-indigo-500/25 hover:border-indigo-500/60",
        iconClass: "bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border-indigo-500/30",
        accentTextClass: "text-indigo-700 dark:text-indigo-300"
      },
      {
        id: "location",
        group: "worship",
        title: "الموقع والـ GPS",
        liveSummary: settings.cityName || "الإسكندرية",
        icon: MapPin,
        surfaceClass: "from-sky-500/[0.07] via-surface-card to-surface-card border-sky-500/25 hover:border-sky-500/60",
        iconClass: "bg-sky-500/15 text-sky-700 dark:text-sky-300 border-sky-500/30",
        accentTextClass: "text-sky-700 dark:text-sky-300"
      },
      {
        id: "calendar",
        group: "worship",
        title: "التقويم الهجري",
        liveSummary: `${toArabicNumbers(hijriToday.day)} ${hijriToday.monthName} (${hijriOffsetLabel})`,
        icon: Calendar,
        surfaceClass: "from-amber-500/[0.07] via-surface-card to-surface-card border-amber-500/25 hover:border-amber-500/60",
        iconClass: "bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30",
        accentTextClass: "text-amber-700 dark:text-amber-300"
      },
      {
        id: "qada",
        group: "worship",
        title: "سجل القضاء",
        liveSummary: `${toArabicNumbers(pendingQadaPrayers.length)} صلاة · ${toArabicNumbers(ramadanQada.daysOwed)} صيام`,
        icon: Clock,
        surfaceClass: "from-rose-500/[0.07] via-surface-card to-surface-card border-rose-500/25 hover:border-rose-500/60",
        iconClass: "bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/30",
        accentTextClass: "text-rose-700 dark:text-rose-300"
      },
      {
        id: "theme",
        group: "appearance",
        title: "المظهر والساعة",
        liveSummary: `${themeLabel} · ساعة ${clockLabel}`,
        icon: Palette,
        surfaceClass: "from-violet-500/[0.07] via-surface-card to-surface-card border-violet-500/25 hover:border-violet-500/60",
        iconClass: "bg-violet-500/15 text-violet-700 dark:text-violet-300 border-violet-500/30",
        accentTextClass: "text-violet-700 dark:text-violet-300"
      },
      {
        id: "dashboard",
        group: "appearance",
        title: "الشاشة الرئيسية",
        liveSummary: `${toArabicNumbers(enabledSectionsCount)} من ${toArabicNumbers(toggleableKeys.length)} أقسام مفعلة`,
        icon: LayoutGrid,
        surfaceClass: "from-teal-500/[0.07] via-surface-card to-surface-card border-teal-500/25 hover:border-teal-500/60",
        iconClass: "bg-teal-500/15 text-teal-700 dark:text-teal-300 border-teal-500/30",
        accentTextClass: "text-teal-700 dark:text-teal-300"
      },
      {
        id: "smartNotifications",
        group: "appearance",
        title: "الإشعارات الذكية",
        liveSummary: `${toArabicNumbers(activeSmartCount)} من ٤ قنوات مفعلة`,
        icon: Bell,
        surfaceClass: "from-amber-500/[0.07] via-surface-card to-surface-card border-amber-500/25 hover:border-amber-500/60",
        iconClass: "bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30",
        accentTextClass: "text-amber-700 dark:text-amber-300"
      },
      {
        id: "duas",
        group: "data_tools",
        title: "الأدعية المخصصة",
        liveSummary: `${toArabicNumbers(customDuas.length)} دعاء محفوظ`,
        icon: Heart,
        surfaceClass: "from-sky-500/[0.07] via-surface-card to-surface-card border-sky-500/25 hover:border-sky-500/60",
        iconClass: "bg-sky-500/15 text-sky-700 dark:text-sky-300 border-sky-500/30",
        accentTextClass: "text-sky-700 dark:text-sky-300"
      },
      {
        id: "backup",
        group: "data_tools",
        title: "النسخ الاحتياطي",
        liveSummary: "حفظ واسترجاع السجلات",
        icon: RotateCcw,
        surfaceClass: "from-emerald-500/[0.07] via-surface-card to-surface-card border-emerald-500/25 hover:border-emerald-500/60",
        iconClass: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30",
        accentTextClass: "text-emerald-700 dark:text-emerald-300"
      }
    ];
  }, [
    settings.calcMethod,
    settings.madhab,
    settings.cityName,
    settings.hijriOffset,
    settings.theme,
    settings.clockStyle,
    generalMuezzin,
    autoPlayAthan,
    pendingQadaPrayers.length,
    ramadanQada.daysOwed,
    customDuas.length
  ]);
  const activeMeta = settingsMetaList.find((item) => item.id === subTab);
  const renderSettingCard = (item) => {
    const Icon = item.icon;
    return /* @__PURE__ */ jsxRuntimeExports.jsxs(
      "button",
      {
        type: "button",
        onClick: () => setSubTab(item.id),
        className: `p-3 rounded-[var(--radius-row)] bg-gradient-to-br border transition-all cursor-pointer flex items-center justify-between gap-2.5 text-right shadow-xs group ${item.surfaceClass}`,
        children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2.5 min-w-0 flex-1", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "div",
              {
                className: `w-9 h-9 rounded-[var(--radius-row)] border flex items-center justify-center shrink-0 ${item.iconClass}`,
                children: /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { className: "w-4 h-4", "aria-hidden": "true" })
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0 flex-1", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-xs sm:text-sm font-black text-text-primary truncate group-hover:text-accent-text transition-colors", children: item.title }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-[11px] font-bold text-text-secondary truncate", children: item.liveSummary })
            ] })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(ChevronLeft, { className: `w-4 h-4 shrink-0 ${item.accentTextClass}`, "aria-hidden": "true" })
        ]
      },
      item.id
    );
  };
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { id: "settings-root", className: "w-full max-w-3xl mx-auto pb-8 text-right", dir: "rtl", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx(AnimatePresence, { mode: "wait", initial: false, children: subTab === "hub" ? /* @__PURE__ */ jsxRuntimeExports.jsxs(
      motion.div,
      {
        initial: { opacity: 0, y: 6 },
        animate: { opacity: 1, y: 0 },
        exit: { opacity: 0, y: -6 },
        transition: { duration: 0.16, ease: [0.22, 1, 0.36, 1] },
        className: "space-y-4",
        children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "rounded-[var(--radius-card)] bg-gradient-to-bl from-emerald-500/[0.11] via-surface-card to-amber-500/[0.07] border border-emerald-500/25 p-4 shadow-sm space-y-3", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-3", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-10 h-10 rounded-[var(--radius-row)] bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30 flex items-center justify-center shrink-0", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Settings, { className: "w-5 h-5" }) }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "text-sm sm:text-base font-black text-text-primary leading-tight", children: "مركز الإعدادات والأدوات" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-[11px] text-text-secondary mt-0.5", children: "إعدادات موحدة بلا تكرار مع تبديل فوري لأهم الخيارات اليومية." })
              ] })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-1 sm:grid-cols-2 gap-2", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs(
                "button",
                {
                  type: "button",
                  onClick: () => setSettings((prev) => ({
                    ...prev,
                    gender: prev.gender === "female" ? "male" : "female"
                  })),
                  className: "min-h-11 px-3 py-2 rounded-[var(--radius-row)] bg-surface-card/90 border border-line hover:border-emerald-500/50 transition-colors cursor-pointer flex items-center justify-between gap-2 text-right",
                  children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2 min-w-0", children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "w-8 h-8 rounded-[var(--radius-row)] bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/25 flex items-center justify-center shrink-0", children: /* @__PURE__ */ jsxRuntimeExports.jsx(UserCheck, { className: "w-4 h-4" }) }),
                      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0", children: [
                        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-xs font-black text-text-primary truncate", children: "الوضع الفقهي" }),
                        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-[11px] text-text-secondary truncate", children: isFemaleMode ? "المرأة (الرخصة مفعلة)" : "الرجل (الجماعة والجمعة)" })
                      ] })
                    ] }),
                    /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "px-2 py-0.5 rounded-md bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 border border-emerald-500/25 text-[11px] font-black shrink-0", children: "تبديل" })
                  ]
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsxs(
                "button",
                {
                  type: "button",
                  onClick: () => setAutoPlayAthan((prev) => !prev),
                  className: "min-h-11 px-3 py-2 rounded-[var(--radius-row)] bg-surface-card/90 border border-line hover:border-indigo-500/50 transition-colors cursor-pointer flex items-center justify-between gap-2 text-right",
                  children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2 min-w-0", children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsx(
                        "span",
                        {
                          className: `w-8 h-8 rounded-[var(--radius-row)] border flex items-center justify-center shrink-0 ${autoPlayAthan ? "bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border-indigo-500/25" : "bg-surface-raised text-text-muted border-line"}`,
                          children: autoPlayAthan ? /* @__PURE__ */ jsxRuntimeExports.jsx(Volume2, { className: "w-4 h-4" }) : /* @__PURE__ */ jsxRuntimeExports.jsx(VolumeX, { className: "w-4 h-4" })
                        }
                      ),
                      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0", children: [
                        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-xs font-black text-text-primary truncate", children: "الأذان التلقائي" }),
                        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-[11px] text-text-secondary truncate", children: autoPlayAthan ? "يعمل تلقائياً عند الوقت" : "صامت (إشعار فقط)" })
                      ] })
                    ] }),
                    /* @__PURE__ */ jsxRuntimeExports.jsx(
                      "span",
                      {
                        className: `px-2 py-0.5 rounded-md border text-[11px] font-black shrink-0 ${autoPlayAthan ? "bg-indigo-500/12 text-indigo-700 dark:text-indigo-300 border-indigo-500/25" : "bg-surface-raised text-text-muted border-line"}`,
                        children: autoPlayAthan ? "مفعل" : "متوقف"
                      }
                    )
                  ]
                }
              )
            ] })
          ] }),
          ["worship", "appearance"].map((groupId) => {
            const groupInfo = GROUP_LABELS[groupId];
            const GroupIcon = groupInfo.icon;
            const groupItems = settingsMetaList.filter((item) => item.group === groupId);
            return /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { className: "space-y-2.5", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between px-1", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs("h3", { className: "text-xs sm:text-sm font-black text-text-primary flex items-center gap-1.5", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(GroupIcon, { className: `w-4 h-4 shrink-0 ${groupInfo.iconColor}` }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: groupInfo.title })
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-[11px] font-bold text-text-muted tabular-nums", children: [
                  toArabicNumbers(groupItems.length),
                  " أقسام"
                ] })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "grid grid-cols-1 sm:grid-cols-2 gap-2.5", children: groupItems.map(renderSettingCard) })
            ] }, groupId);
          }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { className: "space-y-2.5", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between px-1", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("h3", { className: "text-xs sm:text-sm font-black text-text-primary flex items-center gap-1.5", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(Sparkles, { className: `w-4 h-4 shrink-0 ${GROUP_LABELS.data_tools.iconColor}` }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: GROUP_LABELS.data_tools.title })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-[11px] font-bold text-text-muted tabular-nums", children: [
                toArabicNumbers(2 + (onNavigateTab ? EXTRA_TOOLS.length : 0)),
                " عناصر"
              ] })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-1 sm:grid-cols-2 gap-2.5", children: [
              settingsMetaList.filter((item) => item.group === "data_tools").map(renderSettingCard),
              onNavigateTab && EXTRA_TOOLS.map((tool) => {
                const Icon = tool.icon;
                return /* @__PURE__ */ jsxRuntimeExports.jsxs(
                  "button",
                  {
                    type: "button",
                    onClick: () => onNavigateTab(tool.tab),
                    className: `p-3 rounded-[var(--radius-row)] bg-gradient-to-br border transition-all cursor-pointer flex items-center justify-between gap-2.5 text-right shadow-xs ${tool.surfaceClass}`,
                    children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2.5 min-w-0 flex-1", children: [
                        /* @__PURE__ */ jsxRuntimeExports.jsx(
                          "div",
                          {
                            className: `w-9 h-9 rounded-[var(--radius-row)] border flex items-center justify-center shrink-0 ${tool.iconClass}`,
                            children: /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { className: "w-4 h-4", "aria-hidden": "true" })
                          }
                        ),
                        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0 flex-1", children: [
                          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-xs sm:text-sm font-black text-text-primary truncate", children: tool.title }),
                          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-[11px] text-text-secondary truncate", children: tool.subtitle })
                        ] })
                      ] }),
                      /* @__PURE__ */ jsxRuntimeExports.jsx(ChevronLeft, { className: "w-4 h-4 text-text-muted shrink-0", "aria-hidden": "true" })
                    ]
                  },
                  tool.tab
                );
              })
            ] })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { className: "bg-surface-card rounded-[var(--radius-card)] border border-line divide-y divide-line overflow-hidden shadow-xs", children: [
            onOpenTourModal && /* @__PURE__ */ jsxRuntimeExports.jsxs(
              "button",
              {
                type: "button",
                onClick: onOpenTourModal,
                className: "w-full min-h-11 px-3.5 py-2.5 flex items-center justify-between gap-2.5 text-right hover:bg-surface-raised transition-colors cursor-pointer",
                children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2.5 min-w-0", children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "w-8 h-8 rounded-[var(--radius-row)] bg-sky-500/12 text-sky-700 dark:text-sky-300 border border-sky-500/25 flex items-center justify-center shrink-0", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Lightbulb, { className: "w-4 h-4", "aria-hidden": "true" }) }),
                    /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs font-black text-text-primary truncate", children: "دليل وجولة مزايا همّتي" })
                  ] }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx(ChevronLeft, { className: "w-4 h-4 text-text-muted shrink-0", "aria-hidden": "true" })
                ]
              }
            ),
            onShareApp && /* @__PURE__ */ jsxRuntimeExports.jsxs(
              "button",
              {
                type: "button",
                onClick: onShareApp,
                className: "w-full min-h-11 px-3.5 py-2.5 flex items-center justify-between gap-2.5 text-right hover:bg-surface-raised transition-colors cursor-pointer",
                children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2.5 min-w-0", children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "w-8 h-8 rounded-[var(--radius-row)] bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 border border-emerald-500/25 flex items-center justify-center shrink-0", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Share2, { className: "w-4 h-4", "aria-hidden": "true" }) }),
                    /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs font-black text-text-primary truncate", children: "مشاركة التطبيق مع الأصدقاء" })
                  ] }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx(ChevronLeft, { className: "w-4 h-4 text-text-muted shrink-0", "aria-hidden": "true" })
                ]
              }
            ),
            !isInstalled && onInstallApp && /* @__PURE__ */ jsxRuntimeExports.jsxs(
              "button",
              {
                type: "button",
                onClick: onInstallApp,
                className: "w-full min-h-11 px-3.5 py-2.5 flex items-center justify-between gap-2.5 text-right hover:bg-surface-raised transition-colors cursor-pointer",
                children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2.5 min-w-0", children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "w-8 h-8 rounded-[var(--radius-row)] bg-amber-500/12 text-amber-700 dark:text-amber-300 border border-amber-500/25 flex items-center justify-center shrink-0", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Download, { className: "w-4 h-4", "aria-hidden": "true" }) }),
                    /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs font-black text-text-primary truncate", children: "تثبيت التطبيق للعمل أوفلاين" })
                  ] }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx(ChevronLeft, { className: "w-4 h-4 text-text-muted shrink-0", "aria-hidden": "true" })
                ]
              }
            ),
            onOpenVersionModal && /* @__PURE__ */ jsxRuntimeExports.jsxs(
              "button",
              {
                type: "button",
                onClick: onOpenVersionModal,
                className: "w-full min-h-11 px-3.5 py-2.5 flex items-center justify-between gap-2.5 text-right hover:bg-surface-raised transition-colors cursor-pointer",
                children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2.5 min-w-0", children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "w-8 h-8 rounded-[var(--radius-row)] bg-amber-500/12 text-amber-700 dark:text-amber-300 border border-amber-500/25 flex items-center justify-center shrink-0", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Sparkles, { className: "w-4 h-4", "aria-hidden": "true" }) }),
                    /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-xs font-black text-text-primary tabular-nums truncate", children: [
                      "تفاصيل الإصدار · v",
                      APP_VERSION.version,
                      " (بناء ",
                      APP_VERSION.buildNumber,
                      ")"
                    ] })
                  ] }),
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2 shrink-0", children: [
                    versionUnread && /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[11px] font-black text-amber-700 dark:text-amber-300", children: "جديد" }),
                    /* @__PURE__ */ jsxRuntimeExports.jsx(ChevronLeft, { className: "w-4 h-4 text-text-muted shrink-0", "aria-hidden": "true" })
                  ] })
                ]
              }
            )
          ] })
        ]
      },
      "settings-hub"
    ) : /* @__PURE__ */ jsxRuntimeExports.jsxs(
      motion.div,
      {
        initial: { opacity: 0, x: -10 },
        animate: { opacity: 1, x: 0 },
        exit: { opacity: 0, x: 10 },
        transition: { duration: 0.16, ease: [0.22, 1, 0.36, 1] },
        className: "space-y-4",
        children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between gap-2 px-3 py-2 rounded-[var(--radius-row)] bg-surface-card border border-line shadow-xs", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs(
              "button",
              {
                type: "button",
                onClick: () => setSubTab("hub"),
                className: "min-h-9 px-2.5 py-1 rounded-[var(--radius-row)] bg-surface-raised hover:bg-surface-page border border-line text-xs font-black text-text-primary flex items-center gap-1 cursor-pointer transition-colors shrink-0",
                children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(ChevronRight, { className: "w-4 h-4 text-accent-text shrink-0" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "كل الإعدادات" })
                ]
              }
            ),
            activeMeta && /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[11px] font-bold text-text-muted truncate", children: GROUP_LABELS[activeMeta.group].title })
          ] }),
          subTab === "smartNotifications" && /* @__PURE__ */ jsxRuntimeExports.jsx(SmartNotificationsSettingsTab, {}),
          subTab === "prayer" && /* @__PURE__ */ jsxRuntimeExports.jsx(PrayerSettingsTab, { settings, setSettings }),
          subTab === "adhan" && /* @__PURE__ */ jsxRuntimeExports.jsx(
            AdhanSettingsTab,
            {
              settings,
              setSettings,
              fajrMuezzin,
              setFajrMuezzin,
              generalMuezzin,
              setGeneralMuezzin,
              audioVolume,
              setAudioVolume,
              autoPlayAthan,
              setAutoPlayAthan,
              setAppModal
            }
          ),
          subTab === "calendar" && /* @__PURE__ */ jsxRuntimeExports.jsx(CalendarSettingsTab, { settings, setSettings }),
          subTab === "theme" && /* @__PURE__ */ jsxRuntimeExports.jsx(ThemeSettingsTab, { settings, setSettings }),
          subTab === "location" && /* @__PURE__ */ jsxRuntimeExports.jsx(
            LocationSettingsTab,
            {
              settings,
              setSettings,
              setAppModal
            }
          ),
          subTab === "qada" && /* @__PURE__ */ jsxRuntimeExports.jsx(
            QadaSettingsTab,
            {
              ramadanQada,
              setRamadanQada,
              setFastingLogs,
              pendingQadaPrayers,
              setPendingQadaPrayers,
              setAppModal
            }
          ),
          subTab === "duas" && /* @__PURE__ */ jsxRuntimeExports.jsx(DuasSettingsTab, { customDuas, setCustomDuas }),
          subTab === "backup" && /* @__PURE__ */ jsxRuntimeExports.jsx(
            BackupSettingsTab,
            {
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
              fajrMuezzin,
              setFajrMuezzin,
              generalMuezzin,
              setGeneralMuezzin,
              audioVolume
            }
          ),
          subTab === "dashboard" && /* @__PURE__ */ jsxRuntimeExports.jsx(DashboardSectionsTab, {})
        ]
      },
      `settings-sub-${subTab}`
    ) }),
    appModal && /* @__PURE__ */ jsxRuntimeExports.jsx(
      AppModal,
      {
        message: appModal.message,
        variant: appModal.variant,
        onClose: () => setAppModal(null)
      }
    )
  ] });
}
export {
  MoreSettings as default
};
