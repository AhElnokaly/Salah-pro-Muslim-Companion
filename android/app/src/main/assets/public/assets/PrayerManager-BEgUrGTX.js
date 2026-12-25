import { j as jsxRuntimeExports, M as MapPin, z as Clock, R as React, aA as Pause, af as Play, T as TriangleAlert, S as Sun, e as Moon, ad as SlidersVertical, b as ChevronLeft, bi as Music, G as ChevronDown, c as Volume2, B as Bell, ae as Smartphone, V as VolumeX, C as Compass, r as reactExports, ag as ChevronRight, w as Calendar, aH as Minus, P as Plus, a as Sparkles, f as RotateCcw, b5 as ChartColumn, s as Check, t as BookOpen, p as motion, J as CircleCheck, q as AnimatePresence, F as Flame, au as Award, X, a7 as CircleCheckBig } from "./vendor-core-QUfwNuuy.js";
import { a8 as parseTimeToMinutes, a9 as getArabicPrayerName, aa as CardAnalogClock, t as toArabicNumbers, ab as calculatePrayerTimes, g as getHijriDate, c as safeGetJSON, a4 as resolveMuezzinId, Q as stopAudioSafely, ac as revokeAudioBlobUrl, ad as StorageFacade, k as safeSetItem, ae as syncPrayerMuezzinsToNative, W as LOCAL_FALLBACK_AUDIO, af as describePreviewSource, ag as resolvePreviewSource, V as getAudioUrl, ah as formatGregorianFullDateArabic, ai as DAYS_RTL_LABELS, aj as ARABIC_MONTH_NAMES, ak as DAY_INDEX_MAP, al as calculateStreaks, am as computeIntensity, an as useAuthoritativeClock, h as safeGetItem, K as getCustomAudios, L as defaultMuezzins, M as archiveMuezzins, a as formatDateKey, ao as getDateFromPrayerDay, ap as getTimezoneOffsetForLocation, aq as getProhibitedPrayerWindows, N as getDownloadedTrackIds, s as safeUUID, ar as updateNafilah, as as setSunnahRakahs, at as logPrayerStatus, au as trackFeatureCompletion, av as DuhaQuickLogModal, aw as NightPrayersQuickLogModal } from "./index-xYdAOnAt.js";
import "./vendor-libs-DdQOCVbi.js";
import "./vendor-capacitor-yPE3jE13.js";
const FIVE_DAILY_PRAYERS = ["Fajr", "Dhuhr", "Asr", "Maghrib", "Isha"];
const getExactCountdown = (prayerTimes, now) => {
  const currentMinutes = now.getHours() * 60 + now.getMinutes();
  const prayers = [
    { name: "Fajr", timeStr: prayerTimes.Fajr || "05:00" },
    { name: "Sunrise", timeStr: prayerTimes.Sunrise || "06:30" },
    { name: "Dhuhr", timeStr: prayerTimes.Dhuhr || "12:00" },
    { name: "Asr", timeStr: prayerTimes.Asr || "15:30" },
    { name: "Maghrib", timeStr: prayerTimes.Maghrib || "18:00" },
    { name: "Isha", timeStr: prayerTimes.Isha || "19:30" }
  ];
  const parsed = prayers.map((p) => {
    const mins = parseTimeToMinutes(p.timeStr);
    return { ...p, mins };
  });
  parsed.sort((a, b) => a.mins - b.mins);
  let nextObj = parsed.find((p) => p.mins > currentMinutes);
  let isTomorrow = false;
  if (!nextObj) {
    nextObj = parsed[0];
    isTomorrow = true;
  }
  const nextDate = new Date(now);
  const nextMins = nextObj.mins;
  const targetHour = Math.floor(nextMins / 60);
  const targetMin = nextMins % 60;
  nextDate.setHours(targetHour, targetMin, 0, 0);
  if (isTomorrow) {
    nextDate.setDate(nextDate.getDate() + 1);
  }
  const diffMs = nextDate.getTime() - now.getTime();
  const diffSecs = Math.max(0, Math.floor(diffMs / 1e3));
  const h = Math.floor(diffSecs / 3600);
  const m = Math.floor(diffSecs % 3600 / 60);
  const s = diffSecs % 60;
  const pad = (n) => n.toString().padStart(2, "0");
  const arabicDigits = ["٠", "١", "٢", "٣", "٤", "٥", "٦", "٧", "٨", "٩"];
  const toArabic = (str) => str.split("").map((char) => arabicDigits[parseInt(char)] ?? char).join("");
  const countdownStr = `${toArabic(pad(h))} : ${toArabic(pad(m))} : ${toArabic(pad(s))}`;
  return {
    nextPrayerName: nextObj.name,
    countdownStr,
    arabicNextName: getArabicPrayerName(nextObj.name)
  };
};
const athanPhrases = [
  { text: "الله أكبر، الله أكبر", duration: 12 },
  { text: "الله أكبر، الله أكبر", duration: 12 },
  { text: "أشهد أن لا إله إلا الله", duration: 12 },
  { text: "أشهد أن لا إله إلا الله", duration: 12 },
  { text: "أشهد أن محمداً رسول الله", duration: 12 },
  { text: "أشهد أن محمداً رسول الله", duration: 12 },
  { text: "حي على الصلاة", duration: 10 },
  { text: "حي على الصلاة", duration: 10 },
  { text: "حي على الفلاح", duration: 10 },
  { text: "حي على الفلاح", duration: 10 },
  { text: "الصلاة خير من النوم", duration: 15, isFajrOnly: true },
  { text: "الصلاة خير من النوم", duration: 15, isFajrOnly: true },
  { text: "الله أكبر، الله أكبر", duration: 10 },
  { text: "لا إله إلا الله", duration: 10 }
];
const PRAYER_CLOCK_FACES = [
  { id: "classic", label: "كلاسيك" },
  { id: "islamic", label: "إسلامي" },
  { id: "minimal", label: "بسيط" },
  { id: "salatuk", label: "صلاتك" },
  { id: "cyber", label: "سايبر" }
];
const PrayerAnalogClock = ({
  currentTime,
  clockFace,
  setClockFace
}) => {
  const dayNameArabic = currentTime.toLocaleDateString("ar-EG", { weekday: "long" });
  const normalizedFace = clockFace === "hybrid" ? "salatuk" : clockFace;
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col items-center space-y-3 w-full", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "relative py-1 flex justify-center", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
      CardAnalogClock,
      {
        clockFace: normalizedFace,
        now: currentTime,
        dayNameArabic,
        toArabicNumbers,
        sizeClass: "w-32 h-32 sm:w-36 sm:h-36"
      }
    ) }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1.5 w-full", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[11px] text-text-muted font-black text-right block", children: "شكل وجه الساعة:" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "grid grid-cols-5 gap-1 w-full", children: PRAYER_CLOCK_FACES.map((face) => {
        const isActive = normalizedFace === face.id;
        return /* @__PURE__ */ jsxRuntimeExports.jsx(
          "button",
          {
            type: "button",
            onClick: () => setClockFace(face.id),
            className: `py-1.5 px-1 min-h-9 text-[11px] font-black rounded-lg transition-all border cursor-pointer text-center truncate ${isActive ? "bg-accent border-accent text-white shadow-xs" : "bg-surface-raised border-line text-text-secondary hover:text-text-primary"}`,
            children: face.label
          },
          face.id
        );
      }) })
    ] })
  ] });
};
const PrayerCityCountdownCard = ({
  currentTime,
  activeHijri,
  cityName,
  clockFace,
  setClockFace,
  arabicNextName,
  countdownStr,
  nextPrayerTimeStr
}) => {
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col items-center bg-surface-card rounded-[var(--radius-card)] p-3.5 sm:p-4 border border-line transition-colors duration-300 shadow-xs space-y-3", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "text-center space-y-1", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-center gap-1.5", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(MapPin, { className: "w-3.5 h-3.5 text-accent-text shrink-0" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs sm:text-sm font-black text-text-primary", children: cityName || "سان ستيفانو" })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-[11px] text-text-muted font-bold", children: [
        currentTime.toLocaleDateString("ar-EG", { weekday: "long" }),
        "، ",
        toArabicNumbers(activeHijri.day),
        " ",
        activeHijri.monthName,
        " ",
        toArabicNumbers(activeHijri.year),
        " هـ - ",
        toArabicNumbers(currentTime.toLocaleDateString("ar-EG", { day: "numeric", month: "long", year: "numeric" }))
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      PrayerAnalogClock,
      {
        currentTime,
        clockFace,
        setClockFace
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "w-full bg-surface-raised border border-line rounded-[var(--radius-row)] p-3 text-center space-y-1", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-[11px] text-text-muted font-black block", children: [
        "الوقت المتبقي لـ ",
        arabicNextName
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-center gap-1.5 text-base sm:text-lg font-black text-accent-text font-mono tracking-widest", dir: "ltr", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Clock, { className: "w-4 h-4 text-accent-text shrink-0" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: toArabicNumbers(countdownStr) })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-[11px] text-text-secondary font-bold", children: [
        "الأذان القادم في تمام الساعة ",
        toArabicNumbers(nextPrayerTimeStr)
      ] })
    ] })
  ] });
};
const PrayerTimeRowItem = ({
  pName,
  pTime,
  isNext,
  sMode,
  arabicName,
  isPlaying,
  currentPlayingPrayer,
  activeHijriMonth,
  prayerOffset,
  activeMuezzinId,
  muezzins,
  downloadedTrackIds,
  prayerVolume,
  isDuhaProhibited = false,
  onCycleSoundMode,
  onTogglePlayAthan,
  onOpenDuhaModal,
  onOpenNightPrayersModal,
  onOpenPrayerSettings,
  onSelectMuezzin,
  onUpdateVolume
}) => {
  var _a;
  const isCurrentlyPlaying = isPlaying && currentPlayingPrayer === pName;
  const isFajr = pName === "Fajr";
  const availableMuezzins = React.useMemo(() => {
    const list = muezzins.filter((m) => isFajr ? m.isFajr : !m.isFajr);
    return list.length > 0 ? list : muezzins;
  }, [muezzins, isFajr]);
  const effectiveMuezzinId = availableMuezzins.some((m) => m.id === activeMuezzinId) ? activeMuezzinId : ((_a = availableMuezzins[0]) == null ? void 0 : _a.id) || (isFajr ? "archive_036" : "archive_044");
  const getSoundIcon = () => {
    if (sMode === "adhan") return /* @__PURE__ */ jsxRuntimeExports.jsx(Volume2, { className: "w-3.5 h-3.5 text-accent-text shrink-0" });
    if (sMode === "beep") return /* @__PURE__ */ jsxRuntimeExports.jsx(Bell, { className: "w-3.5 h-3.5 text-gold-text shrink-0" });
    if (sMode === "vibrate") return /* @__PURE__ */ jsxRuntimeExports.jsx(Smartphone, { className: "w-3.5 h-3.5 text-info shrink-0" });
    return /* @__PURE__ */ jsxRuntimeExports.jsx(VolumeX, { className: "w-3.5 h-3.5 text-text-muted shrink-0" });
  };
  const getSoundText = () => {
    if (sMode === "adhan") return pName === "Sunrise" ? "تنبيه الشروق" : "أذان كامل";
    if (sMode === "beep") return "رنين التنبيه";
    if (sMode === "vibrate") return "اهتزاز";
    return "صامت";
  };
  const getShortMuezzinName = (id) => {
    const found = muezzins.find((m) => m.id === id);
    if (found) {
      const isDownloaded = downloadedTrackIds.has(id) || id.startsWith("custom_") || Boolean(found.isCustom);
      return isDownloaded ? `${found.name} (محلي)` : found.name;
    }
    return id;
  };
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(
    "div",
    {
      id: `prayer_card_${pName}`,
      className: `bg-surface-card rounded-[var(--radius-card)] p-4 border transition-all duration-300 flex flex-col gap-3 ${isNext ? "border-accent ring-1 ring-accent/25 shadow-sm" : "border-line hover:border-accent/35 shadow-xs"}`,
      children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between w-full gap-2", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex items-center gap-2 min-w-0", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: `text-xs sm:text-sm font-black flex items-center gap-2 ${isNext ? "text-accent-text" : "text-text-primary"}`, children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: arabicName }),
            isNext && /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[11px] bg-accent/15 text-accent-text border border-accent/25 px-2 py-0.5 rounded-md font-black whitespace-nowrap", children: "القادمة" })
          ] }) }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2 shrink-0", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs sm:text-sm font-black font-mono text-text-primary", children: toArabicNumbers(pTime) }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs(
              "button",
              {
                id: `sound_mode_btn_${pName}`,
                type: "button",
                onClick: onCycleSoundMode,
                className: "py-1.5 px-2.5 min-h-9 bg-surface-raised hover:bg-surface-page rounded-[var(--radius-row)] transition-all border border-line cursor-pointer flex items-center gap-1.5 justify-center min-w-[80px] sm:min-w-[90px] active:scale-95",
                title: "اضغط لتغيير وضع الصوت والتنبيه",
                "aria-label": `تغيير وضع تنبيه ${arabicName}`,
                children: [
                  getSoundIcon(),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[11px] font-black text-text-secondary whitespace-nowrap", children: getSoundText() })
                ]
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "button",
              {
                id: `play_athan_btn_${pName}`,
                type: "button",
                onClick: onTogglePlayAthan,
                className: `w-9 h-9 rounded-[var(--radius-row)] transition-all flex items-center justify-center cursor-pointer shrink-0 active:scale-90 ${isCurrentlyPlaying ? "bg-danger text-white shadow-sm" : "bg-accent/15 text-accent-text border border-accent/30 hover:bg-accent/25"}`,
                title: isCurrentlyPlaying ? "إيقاف سماع الصوت" : "تجربة سماع الصوت",
                "aria-label": isCurrentlyPlaying ? `إيقاف صوت أذان ${arabicName}` : `تجربة الاستماع لصوت أذان ${arabicName}`,
                children: isCurrentlyPlaying ? /* @__PURE__ */ jsxRuntimeExports.jsx(Pause, { className: "w-3.5 h-3.5" }) : /* @__PURE__ */ jsxRuntimeExports.jsx(Play, { className: "w-3.5 h-3.5 fill-current ms-0.5" })
              }
            )
          ] })
        ] }),
        pName === "Sunrise" && /* @__PURE__ */ jsxRuntimeExports.jsx(
          "button",
          {
            id: "duha_quick_log_btn",
            type: "button",
            disabled: isDuhaProhibited,
            onClick: onOpenDuhaModal,
            className: `w-full py-2.5 px-3 min-h-[40px] rounded-[var(--radius-row)] text-xs font-black transition-all flex items-center justify-center gap-2 border mt-0.5 ${isDuhaProhibited ? "bg-danger/10 text-danger border-danger/35 cursor-not-allowed opacity-85" : "bg-gold/10 hover:bg-gold/20 text-gold-text border-gold/30 cursor-pointer active:scale-[0.98]"}`,
            "aria-label": "تسجيل صلاة الضحى",
            children: isDuhaProhibited ? /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(TriangleAlert, { className: "w-4 h-4 shrink-0" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "صلاة الضحى متوقفة مؤقتاً (وقت نهي شرعي)" })
            ] }) : /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(Sun, { className: "w-4 h-4 shrink-0" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "تسجيل صلاة الضحى (صلاة الأوابين)" })
            ] })
          }
        ),
        pName === "Isha" && /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "button",
          {
            id: "night_prayers_quick_log_btn",
            type: "button",
            onClick: onOpenNightPrayersModal,
            className: "w-full py-2.5 px-3 min-h-[40px] bg-info/10 hover:bg-info/20 text-info border border-info/30 rounded-[var(--radius-row)] text-xs font-black cursor-pointer transition-all flex items-center justify-center gap-2 mt-0.5 active:scale-[0.98]",
            "aria-label": "تسجيل صلوات الليل والقيام والشفع والوتر",
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(Moon, { className: "w-4 h-4 shrink-0" }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
                "تسجيل صلوات الليل (قيام، شفع، وتر",
                activeHijriMonth === 9 ? "، تراويح" : "",
                ")"
              ] })
            ]
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "border-t border-line pt-3 mt-0.5 flex flex-col gap-2.5", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs(
              "button",
              {
                id: `offset_container_${pName}`,
                type: "button",
                onClick: () => {
                  if (onOpenPrayerSettings) {
                    onOpenPrayerSettings();
                  } else {
                    window.dispatchEvent(new CustomEvent("open-prayer-settings"));
                  }
                },
                className: "flex-1 flex items-center justify-between bg-surface-raised hover:bg-surface-page px-2.5 py-1.5 min-h-[42px] rounded-[var(--radius-row)] border border-line gap-1.5 transition-colors cursor-pointer",
                title: "تعديل فرق المسجد من إعدادات الصلاة",
                "aria-label": `ضبط فرق المسجد لصلاة ${arabicName} من الإعدادات`,
                children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-1.5 min-w-0", children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx(SlidersVertical, { className: "w-3.5 h-3.5 text-text-muted shrink-0", "aria-hidden": "true" }),
                    /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[11px] text-text-muted font-extrabold truncate", children: "ضبط المسجد" })
                  ] }),
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-1 shrink-0 tabular-nums", children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: `text-xs font-mono font-black ${prayerOffset !== 0 ? "text-accent-text" : "text-text-secondary"}`, children: prayerOffset === 0 ? "قياسي" : `${toArabicNumbers(prayerOffset > 0 ? `+${prayerOffset}` : `${prayerOffset}`)} د` }),
                    /* @__PURE__ */ jsxRuntimeExports.jsx(ChevronLeft, { className: "w-3.5 h-3.5 text-text-muted shrink-0", "aria-hidden": "true" })
                  ] })
                ]
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "div",
              {
                id: `muezzin_select_box_${pName}`,
                className: "flex-1 flex items-center justify-between bg-surface-raised px-2.5 py-1.5 min-h-[42px] rounded-[var(--radius-row)] border border-line min-w-0 relative",
                children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-1.5 min-w-0 w-full", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(Music, { className: "w-3.5 h-3.5 text-accent-text shrink-0" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx(
                    "select",
                    {
                      id: `muezzin_select_${pName}`,
                      value: effectiveMuezzinId,
                      onChange: (e) => onSelectMuezzin(e.target.value),
                      "aria-label": `اختيار صوت أذان ${arabicName}`,
                      className: "bg-transparent text-[11px] sm:text-xs font-black text-text-primary focus:outline-hidden cursor-pointer border-none p-0 pe-4 ms-0.5 min-w-0 flex-1 truncate",
                      children: availableMuezzins.map((m) => /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: m.id, className: "bg-surface-card text-text-primary", children: getShortMuezzinName(m.id) }, m.id))
                    }
                  ),
                  /* @__PURE__ */ jsxRuntimeExports.jsx(ChevronDown, { className: "w-3.5 h-3.5 text-text-muted absolute left-2 pointer-events-none shrink-0" })
                ] })
              }
            )
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "div",
            {
              id: `volume_container_${pName}`,
              className: "flex items-center justify-between bg-surface-raised px-3 py-2 rounded-[var(--radius-row)] border border-line gap-2",
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2.5 flex-1", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(Volume2, { className: "w-3.5 h-3.5 text-accent-text shrink-0" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx(
                    "input",
                    {
                      id: `volume_slider_${pName}`,
                      type: "range",
                      min: "0",
                      max: "1",
                      step: "0.05",
                      value: prayerVolume,
                      onChange: (e) => onUpdateVolume(parseFloat(e.target.value)),
                      "aria-label": `تحديد حجم صوت ${arabicName}`,
                      className: "flex-1 h-2 accent-emerald-500 bg-surface-page rounded-lg cursor-pointer",
                      title: "حجم الصوت لهذا التنبيه"
                    }
                  )
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-[11px] sm:text-xs font-mono text-text-secondary font-bold min-w-[36px] text-start", children: [
                  toArabicNumbers(Math.round(prayerVolume * 100)),
                  "%"
                ] })
              ]
            }
          )
        ] })
      ]
    }
  );
};
const CALC_METHOD_LABELS = {
  Egypt: "الهيئة المصرية العامة للمساحة",
  UmmAlQura: "جامعة أم القرى - مكة المكرمة",
  MWL: "رابطة العالم الإسلامي",
  ISNA: "الجمعية الإسلامية لأمريكا الشمالية (ISNA)",
  Karachi: "جامعة العلوم الإسلامية بكراتشي",
  Tehran: "معهد الجيوفيزياء بجامعة طهران",
  Gulf: "منطقة الخليج العربي"
};
const PrayerCalcMethodCard = ({
  settings,
  onNavigateTab
}) => {
  const methodLabel = CALC_METHOD_LABELS[settings.calcMethod] || settings.calcMethod;
  const madhabLabel = settings.madhab === "hanafi" ? "المذهب الحنفي (ظل مثلين)" : "جمهور الفقهاء (الشافعي والمالكي والحنبلي)";
  const activeOffsetsCount = Object.values(settings.prayerOffsets || {}).filter(
    (v) => typeof v === "number" && v !== 0
  ).length;
  const handleOpenCanonicalSettings = () => {
    if (onNavigateTab) {
      onNavigateTab("settings", "prayer");
    } else {
      window.dispatchEvent(new CustomEvent("open-prayer-settings"));
    }
  };
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-surface-card rounded-[var(--radius-card)] p-4 sm:p-5 border border-line transition-colors duration-300 shadow-xs space-y-3.5 text-right", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex items-center justify-between gap-3 border-b border-line pb-3", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2.5 min-w-0", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-9 h-9 rounded-[var(--radius-row)] bg-accent/15 text-accent-text flex items-center justify-center shrink-0", children: /* @__PURE__ */ jsxRuntimeExports.jsx(SlidersVertical, { className: "w-4.5 h-4.5", "aria-hidden": "true" }) }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("h4", { className: "text-sm font-black text-text-primary truncate", children: "طريقة حساب المواقيت والمذهب" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-[11px] text-text-muted font-bold truncate", children: "المرجع الموحد لإعدادات الصلاة وتعديل الدقائق" })
      ] })
    ] }) }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-1 sm:grid-cols-2 gap-2.5", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-surface-raised border border-line rounded-[var(--radius-row)] p-3 space-y-1", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[11px] font-bold text-text-muted block", children: "طريقة الحساب النشطة" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs font-black text-text-primary block leading-snug", children: methodLabel })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-surface-raised border border-line rounded-[var(--radius-row)] p-3 space-y-1", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[11px] font-bold text-text-muted block", children: "مذهب صلاة العصر" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs font-black text-text-primary block leading-snug", children: madhabLabel })
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between gap-3 pt-0.5 flex-wrap", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[11px] font-bold text-text-muted tabular-nums", children: activeOffsetsCount > 0 ? `يوجد تعديل يدوي مفعل لـ ${toArabicNumbers(activeOffsetsCount)} صلوات` : "التوقيت القياسي مفعل بدون تقديم أو تأخير" }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "button",
        {
          type: "button",
          onClick: handleOpenCanonicalSettings,
          className: "min-h-11 px-4 py-2 bg-accent/15 hover:bg-accent/25 text-accent-text border border-accent/30 rounded-[var(--radius-row)] text-xs font-black transition-all cursor-pointer flex items-center gap-1.5 whitespace-nowrap shrink-0 active:scale-95 ms-auto",
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "تعديل إعدادات الصلاة والمذهب" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(ChevronLeft, { className: "w-4 h-4 shrink-0", "aria-hidden": "true" })
          ]
        }
      )
    ] })
  ] });
};
const HOLY_CITIES = [
  { id: "makkah", arabicName: "مكة المكرمة", country: "السعودية", lat: 21.4225, lng: 39.8262, desc: "المسجد الحرام، كعبة المسلمين" },
  { id: "medina", arabicName: "المدينة المنورة", country: "السعودية", lat: 24.4673, lng: 39.6112, desc: "المسجد النبوي الشريف" },
  { id: "quds", arabicName: "القدس الشريف", country: "فلسطين", lat: 31.7683, lng: 35.2137, desc: "المسجد الأقصى المبارك" },
  { id: "cairo", arabicName: "القاهرة", country: "مصر", lat: 30.0444, lng: 31.2357, desc: "جامع الأزهر الشريف" }
];
const HolyCitiesPrayerTimesCard = ({
  activeTargetDate,
  currentTime,
  calcMethod,
  madhab
}) => {
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-surface-card rounded-[var(--radius-card)] border border-line shadow-xs p-4 transition-all duration-300 space-y-3.5", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2.5 border-b border-line pb-3", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-9 h-9 rounded-[var(--radius-row)] bg-accent/15 text-accent-text flex items-center justify-center shrink-0", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Compass, { className: "w-4.5 h-4.5" }) }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "text-right", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("h4", { className: "text-sm font-black text-text-primary", children: "مواقيت الحرمين الشريفين والمسجد الأقصى" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-[11px] text-text-muted font-extrabold", children: "مواقيت الصلاة والعد التنازلي المباشر لأقدس بقاع الأرض" })
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "grid grid-cols-1 sm:grid-cols-2 gap-3", children: HOLY_CITIES.map((city) => {
      const cityTimes = calculatePrayerTimes(
        activeTargetDate,
        city.lat,
        city.lng,
        3,
        // UTC+3 as default approximation for these holy areas
        calcMethod,
        madhab,
        {}
      );
      const countdownInfo = getExactCountdown(cityTimes, currentTime);
      return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-surface-raised rounded-[var(--radius-row)] p-3 border border-line space-y-2.5 text-right", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex justify-between items-start gap-2", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-0.5 min-w-0", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-1.5 flex-wrap", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(MapPin, { className: "w-3.5 h-3.5 text-accent-text shrink-0" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs font-black text-text-primary", children: city.arabicName }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[11px] bg-accent/15 text-accent-text py-0.5 px-1.5 rounded-md font-bold whitespace-nowrap", children: city.country })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-[11px] text-text-muted font-medium leading-snug", children: city.desc })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "text-start leading-tight shrink-0", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-[11px] text-text-muted font-bold block", children: [
              "القادم: ",
              countdownInfo.arabicNextName
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-[11px] font-black text-accent-text font-mono tracking-wider", children: [
              "+ ",
              toArabicNumbers(countdownInfo.countdownStr)
            ] })
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "grid grid-cols-5 gap-1 pt-2 border-t border-line text-center", children: [
          { key: "Fajr", label: "الفجر" },
          { key: "Dhuhr", label: getArabicPrayerName("Dhuhr", currentTime) },
          { key: "Asr", label: "العصر" },
          { key: "Maghrib", label: "المغرب" },
          { key: "Isha", label: "العشاء" }
        ].map((p) => /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-surface-card rounded-lg py-1 border border-line", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[11px] text-text-muted block font-bold", children: p.label }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[11px] text-text-primary font-mono font-black", children: toArabicNumbers(cityTimes[p.key] || "") })
        ] }, p.key)) })
      ] }, city.id);
    }) })
  ] });
};
const PrayerTimesView = ({
  currentTime,
  targetDate,
  hijri,
  times,
  clockFace,
  setClockFace,
  soundModes,
  setSoundModes,
  muezzins,
  downloadedTrackIds = /* @__PURE__ */ new Set(),
  prayerMuezzins: propPrayerMuezzins,
  setPrayerMuezzins: propSetPrayerMuezzins,
  fajrMuezzin: propFajrMuezzin,
  setFajrMuezzin: propSetFajrMuezzin,
  currentMuezzin: propCurrentMuezzin,
  setCurrentMuezzin: propSetCurrentMuezzin,
  isPlaying,
  currentPlayingPrayer,
  togglePlayAthan,
  settings,
  setSettings,
  handleUpdateOffset,
  handleUpdateVolume,
  audioVolume = 1,
  setLogSuccessMessage = (_msg) => {
  },
  setShowDuhaModal = (_show) => {
  },
  setShowNightPrayersModal = (_show) => {
  },
  onNavigateTab,
  activeProhibitedWindow
}) => {
  const activeTargetDate = targetDate || /* @__PURE__ */ new Date();
  const activeHijri = hijri || getHijriDate(activeTargetDate, settings.hijriOffset);
  const [localSoundModes, setLocalSoundModes] = reactExports.useState(() => {
    return safeGetJSON("salah_sound_modes", {});
  });
  const activeSoundModes = soundModes || localSoundModes;
  const [localPrayerMuezzins, setLocalPrayerMuezzins] = reactExports.useState(() => ({
    Fajr: resolveMuezzinId("Fajr"),
    Sunrise: resolveMuezzinId("Sunrise"),
    Dhuhr: resolveMuezzinId("Dhuhr"),
    Asr: resolveMuezzinId("Asr"),
    Maghrib: resolveMuezzinId("Maghrib"),
    Isha: resolveMuezzinId("Isha")
  }));
  const activePrayerMuezzins = propPrayerMuezzins || localPrayerMuezzins;
  const activeFajrMuezzin = propFajrMuezzin || activePrayerMuezzins.Fajr || resolveMuezzinId("Fajr");
  const activeCurrentMuezzin = propCurrentMuezzin || activePrayerMuezzins.Dhuhr || resolveMuezzinId("Dhuhr");
  const previewAudioRef = reactExports.useRef(null);
  const previewReqRef = reactExports.useRef(0);
  const previewBlobUrlRef = reactExports.useRef(null);
  const releasePreviewBlob = () => {
    revokeAudioBlobUrl(previewBlobUrlRef.current);
    previewBlobUrlRef.current = null;
  };
  const [playingPrayer, setPlayingPrayer] = reactExports.useState(null);
  reactExports.useEffect(() => {
    return () => {
      previewReqRef.current++;
      if (previewAudioRef.current) {
        stopAudioSafely(previewAudioRef.current);
        previewAudioRef.current = null;
      }
      revokeAudioBlobUrl(previewBlobUrlRef.current);
      previewBlobUrlRef.current = null;
    };
  }, []);
  const handleRowTogglePlay = async (pName, arabicName, activeMuezzinId, prayerVol) => {
    const req = ++previewReqRef.current;
    if (playingPrayer === pName) {
      previewReqRef.current++;
      if (previewAudioRef.current) {
        stopAudioSafely(previewAudioRef.current);
        previewAudioRef.current = null;
      }
      releasePreviewBlob();
      setPlayingPrayer(null);
      setLogSuccessMessage(`تم إيقاف صوت ${arabicName}`);
      return;
    }
    if (previewAudioRef.current) {
      stopAudioSafely(previewAudioRef.current);
      previewAudioRef.current = null;
    }
    releasePreviewBlob();
    setPlayingPrayer(pName);
    if (isPlaying && togglePlayAthan) {
      togglePlayAthan();
    }
    const isFajr = pName === "Fajr";
    const track = muezzins.find((m) => m.id === activeMuezzinId) || muezzins[0];
    const fallbackPath = isFajr ? LOCAL_FALLBACK_AUDIO.fajr : LOCAL_FALLBACK_AUDIO.general;
    const initialUrl = (track == null ? void 0 : track.url) || fallbackPath;
    const needsResolve = !initialUrl.startsWith("/audio/");
    let sourceKind = needsResolve ? "default" : "bundled";
    let finalSrc = needsResolve ? fallbackPath : initialUrl;
    const audio = new Audio(finalSrc);
    audio.volume = Math.max(0, Math.min(1, prayerVol));
    audio.onended = () => {
      if (previewAudioRef.current !== audio || req !== previewReqRef.current) return;
      setPlayingPrayer(null);
      releasePreviewBlob();
    };
    audio.onerror = () => {
      if (previewAudioRef.current !== audio || req !== previewReqRef.current) return;
      if (!finalSrc.startsWith("/audio/")) {
        const fallbackSrc = isFajr ? LOCAL_FALLBACK_AUDIO.fajr : LOCAL_FALLBACK_AUDIO.general;
        finalSrc = fallbackSrc;
        audio.src = fallbackSrc;
        audio.play().then(() => {
          if (previewAudioRef.current !== audio || req !== previewReqRef.current) return;
          setLogSuccessMessage(`جارٍ تشغيل صوت ${arabicName} للتجربة (${describePreviewSource("default")})...`);
        }).catch((err) => {
          if ((err == null ? void 0 : err.name) === "AbortError" || previewAudioRef.current !== audio || req !== previewReqRef.current) return;
          setPlayingPrayer(null);
          setLogSuccessMessage("تعذر تشغيل الصوت تلقائياً.");
        });
      } else {
        setPlayingPrayer(null);
        setLogSuccessMessage("تعذر تشغيل الصوت تلقائياً.");
      }
    };
    previewAudioRef.current = audio;
    if (needsResolve) {
      const resolved = await resolvePreviewSource(
        track ? { id: track.id, url: initialUrl } : { url: initialUrl },
        isFajr,
        getAudioUrl,
        LOCAL_FALLBACK_AUDIO,
        typeof navigator !== "undefined" ? navigator.onLine : true
      );
      if (req !== previewReqRef.current || previewAudioRef.current !== audio) {
        if (resolved.kind === "local") revokeAudioBlobUrl(resolved.src);
        return;
      }
      finalSrc = resolved.src;
      sourceKind = resolved.kind;
      previewBlobUrlRef.current = resolved.kind === "local" ? resolved.src : null;
      audio.src = resolved.src;
    }
    try {
      await audio.play();
      if (req !== previewReqRef.current || previewAudioRef.current !== audio) return;
      setLogSuccessMessage(`جارٍ تشغيل صوت ${arabicName} للتجربة (${describePreviewSource(sourceKind)})...`);
    } catch (err) {
      if ((err == null ? void 0 : err.name) === "AbortError") return;
      if (req !== previewReqRef.current || previewAudioRef.current !== audio) return;
      console.warn("Direct preview play error:", err);
      if (!finalSrc.startsWith("/audio/")) {
        const fallbackSrc = isFajr ? LOCAL_FALLBACK_AUDIO.fajr : LOCAL_FALLBACK_AUDIO.general;
        audio.src = fallbackSrc;
        audio.play().then(() => {
          if (req !== previewReqRef.current || previewAudioRef.current !== audio) return;
          setLogSuccessMessage(`جارٍ تشغيل صوت ${arabicName} للتجربة (${describePreviewSource("default")})...`);
        }).catch((fallbackErr) => {
          if ((fallbackErr == null ? void 0 : fallbackErr.name) === "AbortError" || req !== previewReqRef.current || previewAudioRef.current !== audio) return;
          setPlayingPrayer(null);
          setLogSuccessMessage("انقر مرة أخرى للسماح بتشغيل الصوت.");
        });
      } else {
        setPlayingPrayer(null);
        setLogSuccessMessage("انقر مرة أخرى للسماح بتشغيل الصوت.");
      }
    }
  };
  const updateSoundModes = (updater) => {
    if (setSoundModes) {
      setSoundModes(updater);
    }
    setLocalSoundModes((prev) => {
      const next = updater(prev);
      safeSetItem("salah_sound_modes", JSON.stringify(next));
      return next;
    });
  };
  const updatePrayerMuezzin = async (pName, val) => {
    if (propSetPrayerMuezzins) {
      propSetPrayerMuezzins((prev) => ({ ...prev, [pName]: val }));
    }
    setLocalPrayerMuezzins((prev) => ({ ...prev, [pName]: val }));
    safeSetItem(`salah_muezzin_${pName}`, val);
    if (pName === "Fajr") {
      if (propSetFajrMuezzin) propSetFajrMuezzin(val);
      safeSetItem("salah_fajr_muezzin", val);
    }
    try {
      const res = await syncPrayerMuezzinsToNative();
      if (res && res.failed && res.failed.some((f) => f.muezzinId === val)) {
        setLogSuccessMessage(`تعذر مزامنة صوت الأذان (${pName}) مع النظام، سيتم استخدام الصوت الاحتياطي.`);
      } else {
        const arabicPrayer = getArabicPrayerName(pName);
        setLogSuccessMessage(`تم حفظ ومزامنة صوت أذان ${arabicPrayer} بنجاح.`);
      }
    } catch (e) {
      console.warn("[PrayerTimesView] Error syncing prayer muezzin to native:", e);
      setLogSuccessMessage(`تعذر مزامنة صوت الأذان (${pName}) مع النظام.`);
    }
  };
  const onUpdateVolume = (prayer, value) => {
    if (handleUpdateVolume) {
      handleUpdateVolume(prayer, value);
    } else if (setSettings) {
      setSettings((prev) => {
        const updated = {
          ...prev,
          prayerVolumes: {
            ...prev.prayerVolumes || {},
            [prayer]: value
          }
        };
        StorageFacade.saveSettings(updated);
        return updated;
      });
    }
  };
  const { countdownStr, arabicNextName, nextPrayerName } = getExactCountdown(times, currentTime);
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-5", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      PrayerCityCountdownCard,
      {
        currentTime,
        activeHijri,
        cityName: settings.cityName,
        clockFace,
        setClockFace,
        arabicNextName,
        countdownStr,
        nextPrayerTimeStr: times[nextPrayerName] || ""
      }
    ),
    activeProhibitedWindow && /* @__PURE__ */ jsxRuntimeExports.jsxs(
      "div",
      {
        role: "status",
        className: "bg-danger/10 border border-danger/35 rounded-[var(--radius-card)] p-4 flex items-start justify-between gap-3 text-right",
        children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-start gap-2.5 min-w-0", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-8 h-8 rounded-[var(--radius-row)] bg-danger/15 text-danger flex items-center justify-center shrink-0", children: /* @__PURE__ */ jsxRuntimeExports.jsx(TriangleAlert, { className: "w-4 h-4" }) }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-0.5 min-w-0", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("h4", { className: "text-xs font-black text-danger", children: activeProhibitedWindow.title }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-[11px] text-text-secondary font-semibold leading-relaxed", children: activeProhibitedWindow.subtitle })
            ] })
          ] }),
          onNavigateTab && /* @__PURE__ */ jsxRuntimeExports.jsx(
            "button",
            {
              type: "button",
              onClick: () => onNavigateTab(activeProhibitedWindow.actionTab),
              className: "py-1.5 px-3 bg-danger/15 hover:bg-danger/25 text-danger border border-danger/30 rounded-[var(--radius-row)] text-[11px] font-black cursor-pointer whitespace-nowrap shrink-0",
              children: "الأذكار"
            }
          )
        ]
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "space-y-3", children: ["Fajr", "Sunrise", "Dhuhr", "Asr", "Maghrib", "Isha"].map((pName) => {
      var _a;
      const pTime = times[pName];
      const isNext = pName === nextPrayerName;
      const sMode = activeSoundModes[pName] || "adhan";
      const arabicName = getArabicPrayerName(pName) || (pName === "Sunrise" ? "الشروق" : pName);
      const prayerOffset = (settings.prayerOffsets || {})[pName] || 0;
      const activeMuezzinId = activePrayerMuezzins[pName] || (pName === "Fajr" ? activeFajrMuezzin : activeCurrentMuezzin);
      const prayerVolume = ((_a = settings.prayerVolumes) == null ? void 0 : _a[pName]) ?? audioVolume;
      const handleCycleSoundMode = () => {
        const cycle = ["adhan", "beep", "vibrate", "silent"];
        const nextIdx = (cycle.indexOf(sMode) + 1) % cycle.length;
        const nextMode = cycle[nextIdx];
        updateSoundModes((prev) => ({ ...prev, [pName]: nextMode }));
        const modesText = {
          adhan: "الأذان الكامل",
          beep: "رنين التنبيه",
          vibrate: "الاهتزاز فقط",
          silent: "الوضع الصامت"
        };
        setLogSuccessMessage(`تم تغيير وضع تنبيه صلاة ${arabicName} إلى: ${modesText[nextMode]}`);
      };
      const isItemPlaying = playingPrayer === pName || isPlaying && currentPlayingPrayer === pName;
      return /* @__PURE__ */ jsxRuntimeExports.jsx(
        PrayerTimeRowItem,
        {
          pName,
          pTime,
          isNext,
          sMode,
          arabicName,
          isPlaying: isItemPlaying,
          currentPlayingPrayer: playingPrayer || currentPlayingPrayer,
          activeHijriMonth: activeHijri.month,
          prayerOffset,
          activeMuezzinId,
          muezzins,
          downloadedTrackIds,
          prayerVolume,
          isDuhaProhibited: pName === "Sunrise" && Boolean(activeProhibitedWindow),
          onCycleSoundMode: handleCycleSoundMode,
          onTogglePlayAthan: () => handleRowTogglePlay(pName, arabicName, activeMuezzinId, prayerVolume),
          onOpenDuhaModal: () => setShowDuhaModal(true),
          onOpenNightPrayersModal: () => setShowNightPrayersModal(true),
          onOpenPrayerSettings: () => {
            if (onNavigateTab) {
              onNavigateTab("settings", "prayer");
            } else {
              window.dispatchEvent(new CustomEvent("open-prayer-settings"));
            }
          },
          onSelectMuezzin: (val) => {
            updatePrayerMuezzin(pName, val);
            setLogSuccessMessage(`تم تحديد الصوت لـ ${arabicName}`);
          },
          onUpdateVolume: (val) => {
            onUpdateVolume(pName, val);
          }
        },
        pName
      );
    }) }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      PrayerCalcMethodCard,
      {
        settings,
        setSettings,
        setLogSuccessMessage,
        onNavigateTab
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      HolyCitiesPrayerTimesCard,
      {
        activeTargetDate,
        currentTime,
        calcMethod: settings.calcMethod,
        madhab: settings.madhab
      }
    )
  ] });
};
const PrayerDayNavigationHeader = ({
  selectedDateOffset,
  setSelectedDateOffset,
  targetDate,
  hijri,
  setLogSuccessMessage
}) => {
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-surface-card p-4 rounded-[var(--radius-card)] border border-line transition-colors duration-300 space-y-3 shadow-xs", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between gap-2", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        "button",
        {
          type: "button",
          onClick: () => {
            if (selectedDateOffset > -90) {
              setSelectedDateOffset((prev) => prev - 1);
            } else {
              setLogSuccessMessage("التسجيل الرجعي متاح لآخر ٩٠ يوماً فقط.");
            }
          },
          disabled: selectedDateOffset <= -90,
          className: "min-w-[40px] min-h-[40px] rounded-[var(--radius-row)] bg-surface-raised hover:bg-surface-card border border-line text-text-primary disabled:opacity-30 cursor-pointer transition-all flex items-center justify-center shrink-0",
          title: "اليوم السابق",
          "aria-label": "الانتقال لليوم السابق",
          children: /* @__PURE__ */ jsxRuntimeExports.jsx(ChevronRight, { className: "w-5 h-5" })
        }
      ),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "text-center space-y-1 min-w-0", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-center gap-1.5", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Calendar, { className: "w-4 h-4 text-accent-text shrink-0" }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-xs sm:text-sm font-black text-text-primary truncate", children: [
            targetDate.toLocaleDateString("ar-EG", { weekday: "long" }),
            " ",
            hijri.fullString,
            " (",
            toArabicNumbers(targetDate.toLocaleDateString("ar-EG", { day: "numeric", month: "long" })),
            ")"
          ] })
        ] }),
        selectedDateOffset !== 0 && /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "inline-block text-[11px] font-black bg-gold/15 text-gold-text px-2.5 py-0.5 rounded-[var(--radius-row)] border border-gold/25", children: "سجل سابق" })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        "button",
        {
          type: "button",
          onClick: () => {
            if (selectedDateOffset < 0) {
              setSelectedDateOffset((prev) => prev + 1);
            }
          },
          disabled: selectedDateOffset >= 0,
          className: "min-w-[40px] min-h-[40px] rounded-[var(--radius-row)] bg-surface-raised hover:bg-surface-card border border-line text-text-primary disabled:opacity-30 cursor-pointer transition-all flex items-center justify-center shrink-0",
          title: "اليوم التالي",
          "aria-label": "الانتقال لليوم التالي",
          children: /* @__PURE__ */ jsxRuntimeExports.jsx(ChevronLeft, { className: "w-5 h-5" })
        }
      )
    ] }),
    selectedDateOffset !== 0 && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-2.5 bg-gold/10 border border-gold/30 rounded-[var(--radius-row)] flex items-center justify-between gap-2 text-xs font-bold text-gold-text", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-1.5", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Calendar, { className: "w-4 h-4 shrink-0" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
          "تعرض يوماً سابقاً (",
          toArabicNumbers(Math.abs(selectedDateOffset)),
          " ",
          Math.abs(selectedDateOffset) === 1 ? "يوم مضى" : "أيام مضت",
          ")"
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        "button",
        {
          type: "button",
          onClick: () => setSelectedDateOffset(0),
          className: "min-h-9 px-3 py-1.5 bg-gold hover:opacity-90 text-surface-page rounded-lg text-[11px] font-black cursor-pointer transition-all shrink-0 whitespace-nowrap",
          children: "ارجع للنهاردة"
        }
      )
    ] })
  ] });
};
const DailyPrayerCard = ({
  prayer,
  targetTimestamp,
  log = { status: "not_yet", sunnahBefore: 0, sunnahAfter: 0 },
  timeStr,
  settings,
  handleLogPrayerStatus,
  handleUpdateSunnah,
  getStatusBtnClass
}) => {
  const isFajr = prayer === "Fajr";
  const hasSunnahBefore = isFajr || prayer === "Dhuhr";
  const hasSunnahAfter = prayer === "Dhuhr" || prayer === "Maghrib" || prayer === "Isha";
  const sunnahBeforeMax = prayer === "Dhuhr" ? 4 : 2;
  const sunnahAfterMax = 2;
  const currentSunnahBefore = Math.min(log.sunnahBefore || 0, sunnahBeforeMax);
  const currentSunnahAfter = Math.min(log.sunnahAfter || 0, sunnahAfterMax);
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-surface-card rounded-[var(--radius-card)] p-4 sm:p-5 border border-line transition-colors duration-300 shadow-xs space-y-4", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex justify-between items-center gap-2", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("h4", { className: "text-sm font-black text-text-primary", children: [
        "صلاة ",
        getArabicPrayerName(prayer, targetTimestamp)
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-1.5 text-[11px] font-mono text-text-muted font-bold bg-surface-raised border border-line py-1 px-2.5 rounded-[var(--radius-row)] shrink-0", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Clock, { className: "w-3.5 h-3.5 text-text-muted shrink-0" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: toArabicNumbers(timeStr) })
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-2", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[11px] text-text-muted font-extrabold block", children: "حالة الفريضة:" }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: `grid ${settings.gender === "female" ? "grid-cols-2 sm:grid-cols-4" : "grid-cols-3"} gap-1.5 sm:gap-2`, children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "button",
          {
            type: "button",
            onClick: () => handleLogPrayerStatus(prayer, "A"),
            className: `py-2 px-1.5 sm:px-2 min-h-[40px] text-center text-[10px] sm:text-[11px] leading-tight font-black rounded-[var(--radius-row)] border cursor-pointer transition-all ${getStatusBtnClass(prayer, "A")}`,
            children: settings.gender === "female" ? "حاضر" : "صليتها في الجامع"
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "button",
          {
            type: "button",
            onClick: () => handleLogPrayerStatus(prayer, "B"),
            className: `py-2 px-1.5 sm:px-2 min-h-[40px] text-center text-[10px] sm:text-[11px] leading-tight font-black rounded-[var(--radius-row)] border cursor-pointer transition-all ${getStatusBtnClass(prayer, "B")}`,
            children: settings.gender === "female" ? "صليتها متأخر" : "صليتها لوحدي"
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "button",
          {
            type: "button",
            onClick: () => handleLogPrayerStatus(prayer, "D"),
            className: `py-2 px-1.5 sm:px-2 min-h-[40px] text-center text-[10px] sm:text-[11px] leading-tight font-black rounded-[var(--radius-row)] border cursor-pointer transition-all ${getStatusBtnClass(prayer, "D")}`,
            children: settings.gender === "female" ? "قضاء" : "فاتتني"
          }
        ),
        settings.gender === "female" && /* @__PURE__ */ jsxRuntimeExports.jsx(
          "button",
          {
            type: "button",
            onClick: () => handleLogPrayerStatus(prayer, "E"),
            className: `py-2 px-1.5 sm:px-2 min-h-[40px] text-center text-[10px] sm:text-[11px] leading-tight font-black rounded-[var(--radius-row)] border cursor-pointer transition-all ${getStatusBtnClass(prayer, "E")}`,
            children: "عذر شرعي"
          }
        )
      ] })
    ] }),
    (hasSunnahBefore || hasSunnahAfter) && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "pt-3 border-t border-line space-y-2.5", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[11px] text-text-muted font-extrabold block", children: isFajr ? "السنن التابعة:" : "السنن والرواتب التابعة:" }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col gap-2", children: [
        hasSunnahBefore && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex justify-between items-center bg-surface-raised p-2.5 rounded-[var(--radius-row)] border border-line gap-2", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs font-bold text-text-secondary", children: isFajr ? "سنة قبلية (ركعتان)" : "سنة قبلية (٤ ركعات)" }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2.5 shrink-0", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "button",
              {
                type: "button",
                onClick: () => handleUpdateSunnah(prayer, "before", -2),
                disabled: currentSunnahBefore <= 0,
                "aria-label": "إنقاص السنة القبلية ركعتين",
                className: "w-8 h-8 bg-surface-card hover:bg-surface-page rounded-lg border border-line cursor-pointer disabled:opacity-40 flex items-center justify-center transition-colors",
                children: /* @__PURE__ */ jsxRuntimeExports.jsx(Minus, { className: "w-3.5 h-3.5 text-text-secondary" })
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-xs font-extrabold text-text-primary font-mono min-w-12 text-center whitespace-nowrap", children: [
              toArabicNumbers(currentSunnahBefore),
              " / ",
              toArabicNumbers(sunnahBeforeMax),
              " ركعات"
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "button",
              {
                type: "button",
                onClick: () => handleUpdateSunnah(prayer, "before", 2),
                disabled: currentSunnahBefore >= sunnahBeforeMax,
                "aria-label": "إضافة ركعتين للسنة القبلية",
                className: "w-8 h-8 bg-accent hover:opacity-90 text-white rounded-lg cursor-pointer disabled:opacity-40 flex items-center justify-center transition-opacity",
                children: /* @__PURE__ */ jsxRuntimeExports.jsx(Plus, { className: "w-3.5 h-3.5" })
              }
            )
          ] })
        ] }),
        hasSunnahAfter && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex justify-between items-center bg-surface-raised p-2.5 rounded-[var(--radius-row)] border border-line gap-2", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs font-bold text-text-secondary", children: "سنة بعدية" }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2.5 shrink-0", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "button",
              {
                type: "button",
                onClick: () => handleUpdateSunnah(prayer, "after", -2),
                disabled: currentSunnahAfter <= 0,
                "aria-label": "إنقاص السنة البعدية ركعتين",
                className: "w-8 h-8 bg-surface-card hover:bg-surface-page rounded-lg border border-line cursor-pointer disabled:opacity-40 flex items-center justify-center transition-colors",
                children: /* @__PURE__ */ jsxRuntimeExports.jsx(Minus, { className: "w-3.5 h-3.5 text-text-secondary" })
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-xs font-extrabold text-text-primary font-mono min-w-12 text-center whitespace-nowrap", children: [
              toArabicNumbers(currentSunnahAfter),
              " ركعات"
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "button",
              {
                type: "button",
                onClick: () => handleUpdateSunnah(prayer, "after", 2),
                disabled: currentSunnahAfter >= sunnahAfterMax,
                "aria-label": "إضافة ركعتين للسنة البعدية",
                className: "w-8 h-8 bg-accent hover:opacity-90 text-white rounded-lg cursor-pointer disabled:opacity-40 flex items-center justify-center transition-opacity",
                children: /* @__PURE__ */ jsxRuntimeExports.jsx(Plus, { className: "w-3.5 h-3.5" })
              }
            )
          ] })
        ] })
      ] })
    ] })
  ] });
};
const NafilahWorshipCards = ({
  type,
  dayLogs,
  handleUpdateNafilah,
  setShowDuhaModal,
  activeProhibitedWindow,
  onNavigateTab
}) => {
  if (type === "duha") {
    const duhaLog = dayLogs["Duha"] || { status: "not_yet", extraRakahs: 0 };
    const currentDuhaRakahs = duhaLog.status === "A" ? duhaLog.extraRakahs || 0 : 0;
    const isDuhaProhibited = Boolean(activeProhibitedWindow);
    return /* @__PURE__ */ jsxRuntimeExports.jsxs(
      "div",
      {
        className: `bg-surface-card rounded-[var(--radius-card)] p-4 shadow-xs space-y-3.5 border transition-colors ${isDuhaProhibited ? "border-danger/45" : "border-gold/30"}`,
        children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex justify-between items-center gap-2", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2.5 min-w-0", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "div",
                {
                  className: `w-9 h-9 rounded-[var(--radius-row)] flex items-center justify-center shrink-0 ${isDuhaProhibited ? "bg-danger/15 text-danger" : "bg-gold/15 text-gold-text"}`,
                  children: /* @__PURE__ */ jsxRuntimeExports.jsx(Sun, { className: "w-4.5 h-4.5" })
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "text-right min-w-0", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("h4", { className: `text-sm font-black ${isDuhaProhibited ? "text-danger" : "text-gold-text"}`, children: "صلاة الضحى (سنة مؤكدة)" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[11px] text-text-muted font-bold block", children: currentDuhaRakahs > 0 ? `تمت صلاة ${toArabicNumbers(currentDuhaRakahs)} ركعات الحمد لله` : "صلاة الأوابين - من ركعتين إلى ثمان ركعات" })
              ] })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-1.5 bg-surface-raised p-1 rounded-[var(--radius-row)] border border-line shrink-0", dir: "ltr", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "button",
                {
                  type: "button",
                  onClick: () => handleUpdateNafilah("Duha", Math.max(0, currentDuhaRakahs - 2)),
                  disabled: isDuhaProhibited || currentDuhaRakahs <= 0,
                  "aria-label": "إنقاص ركعتين من الضحى",
                  className: "w-7 h-7 rounded-lg text-xs font-black bg-surface-card hover:bg-surface-page border border-line flex items-center justify-center disabled:opacity-40 cursor-pointer text-text-primary transition-colors",
                  children: /* @__PURE__ */ jsxRuntimeExports.jsx(Minus, { className: "w-3.5 h-3.5" })
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: `text-xs font-mono font-black min-w-[30px] text-center ${isDuhaProhibited ? "text-danger" : "text-gold-text"}`, children: toArabicNumbers(currentDuhaRakahs) }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "button",
                {
                  type: "button",
                  onClick: () => handleUpdateNafilah("Duha", currentDuhaRakahs === 0 ? 2 : Math.min(12, currentDuhaRakahs + 2)),
                  disabled: isDuhaProhibited || currentDuhaRakahs >= 12,
                  "aria-label": "إضافة ركعتين لصلاة الضحى",
                  className: "w-7 h-7 rounded-lg text-xs font-black bg-surface-card hover:bg-surface-page border border-line flex items-center justify-center disabled:opacity-40 cursor-pointer text-text-primary transition-colors",
                  children: /* @__PURE__ */ jsxRuntimeExports.jsx(Plus, { className: "w-3.5 h-3.5" })
                }
              )
            ] })
          ] }),
          activeProhibitedWindow && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-2.5 bg-danger/10 border border-danger/30 rounded-[var(--radius-row)] flex items-center justify-between gap-2 text-[11px] font-bold text-danger", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2 min-w-0", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(TriangleAlert, { className: "w-4 h-4 shrink-0" }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "truncate", children: [
                "تتوقف صلاة الضحى حتى يزول النهي — ",
                activeProhibitedWindow.title
              ] })
            ] }),
            onNavigateTab && /* @__PURE__ */ jsxRuntimeExports.jsx(
              "button",
              {
                type: "button",
                onClick: () => onNavigateTab("adhkar"),
                className: "min-h-9 px-2.5 py-1 bg-danger/15 hover:bg-danger/25 rounded-lg text-[11px] font-black whitespace-nowrap shrink-0 cursor-pointer transition-colors",
                children: "الأذكار"
              }
            )
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "grid grid-cols-4 gap-1.5", children: [2, 4, 6, 8].map((r) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "button",
            {
              type: "button",
              disabled: isDuhaProhibited,
              onClick: () => handleUpdateNafilah("Duha", currentDuhaRakahs === r ? 0 : r),
              className: `py-2 min-h-[38px] text-[11px] font-black rounded-[var(--radius-row)] border transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap ${currentDuhaRakahs === r ? "bg-gold text-surface-page border-gold shadow-xs" : "bg-surface-raised border-line text-text-secondary hover:text-text-primary"}`,
              children: [
                toArabicNumbers(r),
                " ",
                r === 2 ? "ركعتان" : "ركعات"
              ]
            },
            r
          )) }),
          setShowDuhaModal && /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "button",
            {
              type: "button",
              disabled: isDuhaProhibited,
              onClick: () => setShowDuhaModal(true),
              className: "w-full py-2.5 px-3 min-h-[40px] bg-gold/10 hover:bg-gold/20 text-gold-text border border-gold/25 rounded-[var(--radius-row)] text-xs font-black cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-1.5",
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(Sparkles, { className: "w-3.5 h-3.5 shrink-0" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: isDuhaProhibited ? "تسجيل صلاة الضحى متوقف في وقت النهي" : "فتح نافذة تسجيل صلاة الضحى بالتفصيل" })
              ]
            }
          )
        ]
      }
    );
  }
  if (type === "qiyam") {
    const qiyamLog = dayLogs["Qiyam"] || { status: "not_yet", extraRakahs: 0 };
    const currentQiyamRakahs = qiyamLog.status === "A" ? qiyamLog.extraRakahs || 0 : 0;
    return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-surface-card border border-info/30 rounded-[var(--radius-card)] p-4 shadow-xs space-y-3.5", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex justify-between items-center gap-2", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2.5 min-w-0", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-9 h-9 rounded-[var(--radius-row)] bg-info/15 text-info flex items-center justify-center shrink-0", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Moon, { className: "w-4.5 h-4.5" }) }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "text-right min-w-0", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("h4", { className: "text-sm font-black text-info", children: "صلاة قيام الليل والتهجد" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[11px] text-text-muted font-bold block", children: currentQiyamRakahs > 0 ? `تم تسجيل صلاة قيام الليل ${toArabicNumbers(currentQiyamRakahs)} ركعة` : "صلاة الليل والتهجد - مثنى مثنى" })
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-1.5 bg-surface-raised p-1 rounded-[var(--radius-row)] border border-line shrink-0", dir: "ltr", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "button",
            {
              type: "button",
              onClick: () => handleUpdateNafilah("Qiyam", Math.max(0, currentQiyamRakahs - 2)),
              disabled: currentQiyamRakahs <= 0,
              "aria-label": "إنقاص ركعتين من قيام الليل",
              className: "w-7 h-7 rounded-lg text-xs font-black bg-surface-card hover:bg-surface-page border border-line flex items-center justify-center disabled:opacity-40 cursor-pointer text-text-primary transition-colors",
              children: /* @__PURE__ */ jsxRuntimeExports.jsx(Minus, { className: "w-3.5 h-3.5" })
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs font-mono font-black text-info min-w-[30px] text-center", children: toArabicNumbers(currentQiyamRakahs) }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "button",
            {
              type: "button",
              onClick: () => handleUpdateNafilah("Qiyam", currentQiyamRakahs === 0 ? 2 : Math.min(40, currentQiyamRakahs + 2)),
              disabled: currentQiyamRakahs >= 40,
              "aria-label": "إضافة ركعتين لقيام الليل",
              className: "w-7 h-7 rounded-lg text-xs font-black bg-surface-card hover:bg-surface-page border border-line flex items-center justify-center disabled:opacity-40 cursor-pointer text-text-primary transition-colors",
              children: /* @__PURE__ */ jsxRuntimeExports.jsx(Plus, { className: "w-3.5 h-3.5" })
            }
          )
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "grid grid-cols-4 gap-1.5", children: [2, 4, 8, 10].map((r) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "button",
        {
          type: "button",
          onClick: () => handleUpdateNafilah("Qiyam", currentQiyamRakahs === r ? 0 : r),
          className: `py-2 min-h-[38px] text-[11px] font-black rounded-[var(--radius-row)] border transition-all cursor-pointer whitespace-nowrap ${currentQiyamRakahs === r ? "bg-info text-surface-page border-info shadow-xs" : "bg-surface-raised border-line text-text-secondary hover:text-text-primary"}`,
          children: [
            toArabicNumbers(r),
            " ",
            r === 2 ? "ركعتان" : "ركعات"
          ]
        },
        r
      )) })
    ] });
  }
  if (type === "witr") {
    const witrLog = dayLogs["Witr"] || { status: "not_yet", extraRakahs: 0 };
    const currentWitrRakahs = witrLog.status === "A" ? witrLog.extraRakahs || 0 : 0;
    return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-surface-card border border-accent/30 rounded-[var(--radius-card)] p-4 shadow-xs space-y-3.5", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex justify-between items-center gap-2", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2.5 min-w-0", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-9 h-9 rounded-[var(--radius-row)] bg-accent/15 text-accent-text flex items-center justify-center shrink-0", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Sparkles, { className: "w-4.5 h-4.5" }) }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "text-right min-w-0", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("h4", { className: "text-sm font-black text-accent-text", children: "صلاة الشفع والوتر" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[11px] text-text-muted font-bold block", children: currentWitrRakahs > 0 ? `تم تسجيل الوتر ${toArabicNumbers(currentWitrRakahs)} ركعة الحمد لله` : "خاتمة صلاة الليل والتهجد - ركعات وترية" })
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-1.5 bg-surface-raised p-1 rounded-[var(--radius-row)] border border-line shrink-0", dir: "ltr", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "button",
            {
              type: "button",
              onClick: () => handleUpdateNafilah("Witr", currentWitrRakahs <= 1 ? 0 : currentWitrRakahs - 2),
              disabled: currentWitrRakahs <= 0,
              "aria-label": "إنقاص ركعتين من الوتر",
              className: "w-7 h-7 rounded-lg text-xs font-black bg-surface-card hover:bg-surface-page border border-line flex items-center justify-center disabled:opacity-40 cursor-pointer text-text-primary transition-colors",
              children: /* @__PURE__ */ jsxRuntimeExports.jsx(Minus, { className: "w-3.5 h-3.5" })
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs font-mono font-black text-accent-text min-w-[30px] text-center", children: toArabicNumbers(currentWitrRakahs) }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "button",
            {
              type: "button",
              onClick: () => handleUpdateNafilah("Witr", currentWitrRakahs === 0 ? 1 : Math.min(15, currentWitrRakahs + 2)),
              disabled: currentWitrRakahs >= 15,
              "aria-label": "إضافة ركعتين لصلاة الوتر",
              className: "w-7 h-7 rounded-lg text-xs font-black bg-surface-card hover:bg-surface-page border border-line flex items-center justify-center disabled:opacity-40 cursor-pointer text-text-primary transition-colors",
              children: /* @__PURE__ */ jsxRuntimeExports.jsx(Plus, { className: "w-3.5 h-3.5" })
            }
          )
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "grid grid-cols-4 gap-1.5", children: [1, 3, 5, 7].map((r) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "button",
        {
          type: "button",
          onClick: () => handleUpdateNafilah("Witr", currentWitrRakahs === r ? 0 : r),
          className: `py-2 min-h-[38px] text-[11px] font-black rounded-[var(--radius-row)] border transition-all cursor-pointer whitespace-nowrap ${currentWitrRakahs === r ? "bg-accent text-white border-accent shadow-xs" : "bg-surface-raised border-line text-text-secondary hover:text-text-primary"}`,
          children: [
            toArabicNumbers(r),
            " ",
            r === 1 ? "ركعة" : "ركعات"
          ]
        },
        r
      )) })
    ] });
  }
  return null;
};
const PrayerTodayWorshipView = ({
  selectedDateOffset,
  setSelectedDateOffset,
  targetDate,
  hijri,
  targetTimestamp,
  dayLogs,
  times,
  settings,
  handleLogPrayerStatus,
  handleUpdateSunnah,
  handleUpdateNafilah,
  setShowDuhaModal,
  setLogSuccessMessage,
  isPlaying,
  currentPhraseIdx,
  athanPhrases: athanPhrases2,
  currentPlayingPrayer,
  activeProhibitedWindow,
  onNavigateTab,
  onOpenQada
}) => {
  var _a, _b, _c, _d, _e, _f, _g;
  const duhaRakahs = ((_a = dayLogs["Duha"]) == null ? void 0 : _a.status) === "A" ? ((_b = dayLogs["Duha"]) == null ? void 0 : _b.extraRakahs) || 0 : 0;
  const qiyamRakahs = ((_c = dayLogs["Qiyam"]) == null ? void 0 : _c.status) === "A" ? ((_d = dayLogs["Qiyam"]) == null ? void 0 : _d.extraRakahs) || 0 : 0;
  const witrRakahs = ((_e = dayLogs["Witr"]) == null ? void 0 : _e.status) === "A" ? ((_f = dayLogs["Witr"]) == null ? void 0 : _f.extraRakahs) || 0 : 0;
  const totalSunnahsToday = FIVE_DAILY_PRAYERS.reduce((sum, p) => {
    const log = dayLogs[p];
    return sum + ((log == null ? void 0 : log.sunnahBefore) || 0) + ((log == null ? void 0 : log.sunnahAfter) || 0);
  }, 0) + duhaRakahs + qiyamRakahs + witrRakahs;
  const getStatusBtnClass = (prayer, status) => {
    var _a2;
    const currentStatus = (_a2 = dayLogs[prayer]) == null ? void 0 : _a2.status;
    const isSelected = currentStatus === status;
    if (status === "A") {
      return isSelected ? "bg-accent text-white border-accent font-black shadow-xs" : "bg-accent/5 hover:bg-accent/10 text-accent-text border-accent/25";
    }
    if (status === "B") {
      return isSelected ? "bg-gold text-surface-page border-gold font-black shadow-xs" : "bg-gold/5 hover:bg-gold/10 text-gold-text border-gold/25";
    }
    if (status === "D") {
      return isSelected ? "bg-danger text-white border-danger font-black shadow-xs" : "bg-danger/5 hover:bg-danger/10 text-danger border-danger/25";
    }
    if (status === "E") {
      return isSelected ? "bg-info text-surface-page border-info font-black shadow-xs" : "bg-info/5 hover:bg-info/10 text-info border-info/25";
    }
    return "";
  };
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-4", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      PrayerDayNavigationHeader,
      {
        selectedDateOffset,
        setSelectedDateOffset,
        targetDate,
        hijri,
        setLogSuccessMessage
      }
    ),
    selectedDateOffset === 0 && activeProhibitedWindow && /* @__PURE__ */ jsxRuntimeExports.jsxs(
      "div",
      {
        role: "status",
        className: "bg-danger/10 border border-danger/35 rounded-[var(--radius-card)] p-4 space-y-2.5 text-right",
        children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex items-start justify-between gap-3", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-start gap-2.5 min-w-0", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-9 h-9 rounded-[var(--radius-row)] bg-danger/15 text-danger flex items-center justify-center shrink-0", children: /* @__PURE__ */ jsxRuntimeExports.jsx(TriangleAlert, { className: "w-4.5 h-4.5" }) }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-0.5 min-w-0", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2 flex-wrap", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("h4", { className: "text-xs sm:text-sm font-black text-danger", children: activeProhibitedWindow.title }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[11px] font-black text-danger bg-danger/15 border border-danger/25 px-2 py-0.5 rounded-md whitespace-nowrap", children: activeProhibitedWindow.badgeText })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-[11px] text-text-secondary leading-relaxed font-semibold", children: activeProhibitedWindow.subtitle })
            ] })
          ] }) }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2 flex-wrap pt-1", children: [
            onNavigateTab && /* @__PURE__ */ jsxRuntimeExports.jsx(
              "button",
              {
                type: "button",
                onClick: () => onNavigateTab(activeProhibitedWindow.actionTab),
                className: "py-2 px-3 min-h-[36px] bg-danger/15 hover:bg-danger/25 text-danger border border-danger/30 rounded-[var(--radius-row)] text-[11px] font-black cursor-pointer transition-colors whitespace-nowrap",
                children: activeProhibitedWindow.actionText
              }
            ),
            onOpenQada && /* @__PURE__ */ jsxRuntimeExports.jsxs(
              "button",
              {
                type: "button",
                onClick: onOpenQada,
                className: "py-2 px-3 min-h-[36px] bg-surface-card hover:bg-surface-raised text-text-primary border border-line rounded-[var(--radius-row)] text-[11px] font-black cursor-pointer transition-colors flex items-center gap-1.5 whitespace-nowrap",
                children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(Clock, { className: "w-3.5 h-3.5 text-gold-text shrink-0" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "قضاء الفوائت (جائز في كل وقت)" })
                ]
              }
            )
          ] })
        ]
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-surface-card border border-line p-4 rounded-[var(--radius-card)] space-y-2.5 text-right shadow-xs", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-7 h-7 rounded-lg bg-gold/15 text-gold-text flex items-center justify-center shrink-0", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Sparkles, { className: "w-4 h-4" }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs font-black text-gold-text", children: "فضل الرواتب والسنن:" })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-[11px] text-text-secondary leading-relaxed font-semibold", children: "قال رسول الله ﷺ: «مَنْ صَلَّى فِي يَوْمٍ وَلَيْلَةٍ ثِنْتَيْ عَشْرَةَ رَكْعَةً بُنِيَ لَهُ بَيْتٌ فِي الْجَنَّةِ» [رواه مسلم]." }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex justify-between items-center pt-2.5 border-t border-line text-[11px] text-text-muted font-extrabold", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "سنن الرواتب التي صليتها اليوم:" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-gold-text font-black bg-gold/15 border border-gold/25 px-2.5 py-0.5 rounded-lg whitespace-nowrap", children: [
          toArabicNumbers(totalSunnahsToday),
          " / ١٢ ركعة"
        ] })
      ] })
    ] }),
    isPlaying && currentPhraseIdx !== -1 && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-surface-raised p-4 rounded-[var(--radius-card)] border border-dashed border-accent/35 text-center space-y-1", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[11px] font-black text-text-muted block", children: "يردد المذياع الآن:" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm font-black text-accent-text", children: (_g = athanPhrases2.filter((p) => !p.isFajrOnly || currentPlayingPrayer === "Fajr")[currentPhraseIdx]) == null ? void 0 : _g.text })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-4", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        DailyPrayerCard,
        {
          prayer: "Fajr",
          targetTimestamp,
          log: dayLogs["Fajr"],
          timeStr: times["Fajr"],
          settings,
          handleLogPrayerStatus,
          handleUpdateSunnah,
          getStatusBtnClass
        }
      ),
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        NafilahWorshipCards,
        {
          type: "duha",
          dayLogs,
          handleUpdateNafilah,
          setShowDuhaModal,
          activeProhibitedWindow: selectedDateOffset === 0 ? activeProhibitedWindow : null,
          onNavigateTab
        }
      ),
      ["Dhuhr", "Asr", "Maghrib", "Isha"].map((prayer) => /* @__PURE__ */ jsxRuntimeExports.jsx(
        DailyPrayerCard,
        {
          prayer,
          targetTimestamp,
          log: dayLogs[prayer],
          timeStr: times[prayer],
          settings,
          handleLogPrayerStatus,
          handleUpdateSunnah,
          getStatusBtnClass
        },
        prayer
      )),
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        NafilahWorshipCards,
        {
          type: "qiyam",
          dayLogs,
          handleUpdateNafilah
        }
      ),
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        NafilahWorshipCards,
        {
          type: "witr",
          dayLogs,
          handleUpdateNafilah
        }
      )
    ] })
  ] });
};
const PrayerQadaView = ({
  totalQadaCount,
  handleAddFullDayQada,
  handleResetAllQada,
  showResetQadaConfirm = false,
  onCancelResetQada,
  onConfirmResetQada,
  qadaPace,
  setQadaPace,
  qadaCounts,
  handlePerformQada,
  handleAddManualQada
}) => {
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-4", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-surface-card p-4 rounded-[var(--radius-card)] border border-line transition-colors duration-300 space-y-3.5 shadow-xs", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-start gap-3", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-11 h-11 bg-gold/15 text-gold-text border border-gold/25 rounded-[var(--radius-row)] flex items-center justify-center shrink-0", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Clock, { className: "w-5 h-5" }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "text-base font-black text-text-primary", children: "جدول قضاء الصلوات الفائتة" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-text-secondary leading-relaxed font-semibold", children: "قال النبي ﷺ: «مَنْ نَسِيَ صَلَاةً أَوْ نَامَ عَنْهَا فَكَفَّارَتُهَا أَنْ يُصَلِّيَهَا إِذَا ذَكَرَهَا» [متفق عليه]." })
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "pt-3 border-t border-line flex justify-between items-center gap-3 flex-wrap", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[11px] text-text-muted font-extrabold block", children: "مجموع الصلوات الفائتة:" }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: `text-xl font-black ${totalQadaCount > 0 ? "text-danger" : "text-accent-text"}`, children: [
            toArabicNumbers(totalQadaCount),
            " صلاة"
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex gap-2", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "button",
            {
              type: "button",
              onClick: handleAddFullDayQada,
              className: "py-2 px-3 min-h-[38px] bg-surface-raised hover:bg-surface-page border border-line text-text-primary font-bold text-xs rounded-[var(--radius-row)] cursor-pointer transition-colors whitespace-nowrap",
              children: "+ إضافة يوم كامل"
            }
          ),
          totalQadaCount > 0 && /* @__PURE__ */ jsxRuntimeExports.jsx(
            "button",
            {
              type: "button",
              onClick: handleResetAllQada,
              "aria-label": "تصفير وإعادة تعيين جميع الصلوات الفائتة",
              className: "min-w-[38px] min-h-[38px] p-2 bg-danger/10 hover:bg-danger/20 text-danger border border-danger/25 rounded-[var(--radius-row)] cursor-pointer transition-colors flex items-center justify-center",
              title: "تصفير الصلوات",
              children: /* @__PURE__ */ jsxRuntimeExports.jsx(RotateCcw, { className: "w-4 h-4" })
            }
          )
        ] })
      ] }),
      showResetQadaConfirm && /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "div",
        {
          role: "alertdialog",
          "aria-label": "تأكيد تصفير سجل الفوائت",
          className: "p-3.5 bg-danger/10 border border-danger/35 rounded-[var(--radius-row)] space-y-3",
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-start gap-2 text-danger", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(TriangleAlert, { className: "w-4 h-4 shrink-0 mt-0.5" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs font-black leading-relaxed", children: "هل أنت متأكد من تصفير جميع الصلوات الفائتة المسجلة؟ لا يمكن التراجع عن هذا الإجراء." })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2 justify-end", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "button",
                {
                  type: "button",
                  onClick: onCancelResetQada,
                  className: "py-1.5 px-3 min-h-[36px] bg-surface-card hover:bg-surface-raised text-text-primary border border-line rounded-lg text-xs font-bold cursor-pointer transition-colors whitespace-nowrap",
                  children: "إلغاء"
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "button",
                {
                  type: "button",
                  onClick: onConfirmResetQada,
                  className: "py-1.5 px-3 min-h-[36px] bg-danger hover:opacity-90 text-white rounded-lg text-xs font-black cursor-pointer transition-opacity whitespace-nowrap",
                  children: "تأكيد التصفير"
                }
              )
            ] })
          ]
        }
      )
    ] }),
    totalQadaCount > 0 && (() => {
      const daysNeeded = Math.ceil(totalQadaCount / qadaPace);
      const targetDate = /* @__PURE__ */ new Date();
      targetDate.setDate(targetDate.getDate() + daysNeeded);
      const formattedTargetDate = formatGregorianFullDateArabic(targetDate);
      return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-4 bg-surface-card border border-line rounded-[var(--radius-card)] space-y-3.5 shadow-xs", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between flex-wrap gap-2", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2.5", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-9 h-9 rounded-[var(--radius-row)] bg-accent/15 text-accent-text flex items-center justify-center shrink-0", children: /* @__PURE__ */ jsxRuntimeExports.jsx(ChartColumn, { className: "w-4.5 h-4.5" }) }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "text-right", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("h4", { className: "text-xs font-black text-text-primary", children: "خطة قضاء الفوائت الحية" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-[11px] text-text-muted font-bold", children: "توقع موعد إتمام كافة الفوائت حسب معدل إنجازك اليومي" })
            ] })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-[11px] font-black text-accent-text bg-accent/15 px-3 py-1 rounded-[var(--radius-row)] border border-accent/25 whitespace-nowrap", children: [
            "إتمام متوقع: ",
            formattedTargetDate
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-2 pt-1", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[11px] text-text-muted font-extrabold block text-right", children: "اختر معدل القضاء اليومي:" }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-3 gap-2 text-[11px] font-extrabold", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "button",
              {
                type: "button",
                onClick: () => setQadaPace(1),
                className: `py-2.5 px-2 min-h-[40px] rounded-[var(--radius-row)] border transition-all cursor-pointer whitespace-nowrap ${qadaPace === 1 ? "bg-gold text-surface-page border-gold font-black shadow-xs" : "bg-surface-raised border-line text-text-secondary hover:text-text-primary"}`,
                children: "صلاة يومياً (١)"
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "button",
              {
                type: "button",
                onClick: () => setQadaPace(5),
                className: `py-2.5 px-2 min-h-[40px] rounded-[var(--radius-row)] border transition-all cursor-pointer whitespace-nowrap ${qadaPace === 5 ? "bg-accent text-white border-accent font-black shadow-xs" : "bg-surface-raised border-line text-text-secondary hover:text-text-primary"}`,
                children: "مع كل فريضة (٥)"
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "button",
              {
                type: "button",
                onClick: () => setQadaPace(10),
                className: `py-2.5 px-2 min-h-[40px] rounded-[var(--radius-row)] border transition-all cursor-pointer whitespace-nowrap ${qadaPace === 10 ? "bg-info text-surface-page border-info font-black shadow-xs" : "bg-surface-raised border-line text-text-secondary hover:text-text-primary"}`,
                children: "صلاتان مع الفريضة (١٠)"
              }
            )
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "text-[11px] font-extrabold text-gold-text bg-gold/10 p-3 rounded-[var(--radius-row)] border border-gold/25 flex items-center justify-center gap-2 text-center", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Sparkles, { className: "w-4 h-4 shrink-0" }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
            "بمعدل ",
            toArabicNumbers(qadaPace),
            " صلاة يومياً، ستنهي قضاء جميع الفوائت (",
            toArabicNumbers(totalQadaCount),
            " صلاة) خلال ",
            toArabicNumbers(daysNeeded),
            " يوماً بإذن الله تعالى."
          ] })
        ] })
      ] });
    })(),
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "space-y-3", children: FIVE_DAILY_PRAYERS.map((prayer) => {
      const count = qadaCounts[prayer];
      return /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "div",
        {
          className: "bg-surface-card rounded-[var(--radius-card)] p-4 border border-line transition-colors duration-300 shadow-xs flex justify-between items-center gap-3",
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-0.5 min-w-0", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("h4", { className: "text-sm font-black text-text-primary", children: [
                "صلاة ",
                getArabicPrayerName(prayer),
                " الفائتة"
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs text-text-muted font-medium block", children: "العدد المتبقي في ذمتك" })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-3 shrink-0", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-11 h-11 rounded-[var(--radius-row)] bg-surface-raised border border-line flex items-center justify-center font-black text-base text-text-primary font-mono", children: toArabicNumbers(count) }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex gap-2", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs(
                  "button",
                  {
                    type: "button",
                    onClick: () => handlePerformQada(prayer),
                    disabled: count <= 0,
                    className: "py-2 px-3 min-h-[40px] bg-accent hover:opacity-90 text-white font-extrabold text-xs rounded-[var(--radius-row)] flex items-center gap-1 cursor-pointer disabled:opacity-40 transition-all whitespace-nowrap",
                    children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsx(Check, { className: "w-3.5 h-3.5 shrink-0" }),
                      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "تم القضاء" })
                    ]
                  }
                ),
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "button",
                  {
                    type: "button",
                    onClick: () => handleAddManualQada(prayer),
                    "aria-label": `إضافة صلاة ${getArabicPrayerName(prayer)} فائتة إلى السجل`,
                    className: "min-w-[40px] min-h-[40px] p-2 bg-surface-raised hover:bg-surface-page border border-line text-text-secondary hover:text-text-primary rounded-[var(--radius-row)] cursor-pointer transition-colors flex items-center justify-center",
                    title: "أضف صلاة فائتة",
                    children: /* @__PURE__ */ jsxRuntimeExports.jsx(Plus, { className: "w-4 h-4" })
                  }
                )
              ] })
            ] })
          ]
        },
        prayer
      );
    }) }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-4 bg-accent/10 rounded-[var(--radius-card)] border border-accent/25 text-center text-xs font-semibold text-accent-text leading-relaxed flex items-center justify-center gap-2", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(BookOpen, { className: "w-4 h-4 shrink-0" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "«أحب الأعمال إلى الله أدومها وإن قل»، واصل قضاء صلواتك الفائتة بانتظام صلاةً بصلاة مع كل فريضة يومية، وبإذن الله تبرأ ذمتك وتطمئن روحك." })
    ] })
  ] });
};
const HeatmapGrid = ({
  cells,
  paddingCount,
  month,
  onSelectDay
}) => {
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-2.5", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "grid grid-cols-7 gap-1.5 text-center text-xs font-black text-text-muted py-1", children: DAYS_RTL_LABELS.map((dayLabel, idx) => /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "py-0.5", children: dayLabel }, idx)) }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-7 gap-1.5 sm:gap-2", children: [
      Array.from({ length: paddingCount }).map((_, idx) => /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "aspect-square rounded-[var(--radius-row)] bg-transparent" }, `pad-${idx}`)),
      cells.map((cell) => {
        let bgClass = "bg-surface-raised text-text-muted";
        if (cell.intensity === 1) bgClass = "bg-emerald-500/15 text-accent-text";
        else if (cell.intensity === 2) bgClass = "bg-emerald-500/30 text-accent-text font-bold";
        else if (cell.intensity === 3) bgClass = "bg-emerald-500/55 text-white font-bold";
        else if (cell.intensity === 4) bgClass = "bg-emerald-500/80 text-white font-black";
        else if (cell.intensity === 5) bgClass = "bg-accent text-white font-black shadow-xs";
        const borderClass = cell.isToday ? "ring-2 ring-gold shadow-sm font-black z-10 border-transparent" : "border border-line";
        return /* @__PURE__ */ jsxRuntimeExports.jsx(
          motion.button,
          {
            whileTap: { scale: 0.92 },
            onClick: () => onSelectDay(cell.dateStr),
            title: `${toArabicNumbers(cell.dayNumber)} ${ARABIC_MONTH_NAMES[month]}: ${toArabicNumbers(Math.round(cell.completionRatio * 5))}/5 صلوات`,
            "aria-label": `${toArabicNumbers(cell.dayNumber)} ${ARABIC_MONTH_NAMES[month]}، إنجاز ${toArabicNumbers(Math.round(cell.completionRatio * 5))} من 5 صلوات`,
            className: `aspect-square rounded-[var(--radius-row)] flex flex-col items-center justify-center text-xs transition-all cursor-pointer relative overflow-hidden ${bgClass} ${borderClass}`,
            children: /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: toArabicNumbers(cell.dayNumber) })
          },
          cell.dateStr
        );
      })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between text-[11px] text-text-muted pt-2 px-1", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-bold", children: "أقل" }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-1.5", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "w-3.5 h-3.5 rounded bg-surface-raised border border-line", title: "صفر صلوات" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "w-3.5 h-3.5 rounded bg-emerald-500/15 border border-line", title: "صلاة واحدة" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "w-3.5 h-3.5 rounded bg-emerald-500/30 border border-line", title: "صلاتان" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "w-3.5 h-3.5 rounded bg-emerald-500/55 border border-line", title: "3 صلوات" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "w-3.5 h-3.5 rounded bg-emerald-500/80 border border-line", title: "4 صلوات" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "w-3.5 h-3.5 rounded bg-accent", title: "5 صلوات كاملة" })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-bold", children: "أكثر" })
    ] })
  ] });
};
const HeatmapSummaryCards = ({
  monthStats,
  streaks,
  expandedCard,
  onToggleCard
}) => {
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-2.5 pt-1", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-surface-raised border border-line rounded-[var(--radius-row)] overflow-hidden transition-all", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "button",
        {
          type: "button",
          onClick: () => onToggleCard("monthly"),
          className: "w-full p-3.5 flex items-center justify-between text-right cursor-pointer hover:bg-surface-card/60 transition-colors",
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2.5", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(CircleCheck, { className: "w-5 h-5 text-accent-text shrink-0" }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "font-black text-sm text-text-primary", children: [
                "صلوات مؤداة هذا الشهر: ",
                toArabicNumbers(monthStats.totalPerformed)
              ] })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(ChevronDown, { className: `w-4 h-4 text-text-muted transition-transform shrink-0 ${expandedCard === "monthly" ? "rotate-180" : ""}` })
          ]
        }
      ),
      /* @__PURE__ */ jsxRuntimeExports.jsx(AnimatePresence, { children: expandedCard === "monthly" && /* @__PURE__ */ jsxRuntimeExports.jsxs(
        motion.div,
        {
          initial: { height: 0, opacity: 0 },
          animate: { height: "auto", opacity: 1 },
          exit: { height: 0, opacity: 0 },
          className: "px-4 pb-4 border-t border-line pt-3 space-y-2 text-xs",
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-text-muted font-bold mb-2", children: "توزيع الصلوات المؤداة هذا الشهر حسب الفريضة:" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "grid grid-cols-5 gap-1.5 text-center", children: [
              { key: "Fajr", label: "الفجر", count: monthStats.prayerBreakdown.Fajr },
              { key: "Dhuhr", label: "الظهر", count: monthStats.prayerBreakdown.Dhuhr },
              { key: "Asr", label: "العصر", count: monthStats.prayerBreakdown.Asr },
              { key: "Maghrib", label: "المغرب", count: monthStats.prayerBreakdown.Maghrib },
              { key: "Isha", label: "العشاء", count: monthStats.prayerBreakdown.Isha }
            ].map((item) => /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-surface-card p-2 rounded-[var(--radius-row)] border border-line space-y-1", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "block text-[10px] text-text-muted font-bold", children: item.label }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "block text-sm font-black text-accent-text font-mono", children: toArabicNumbers(item.count) })
            ] }, item.key)) })
          ]
        }
      ) })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-surface-raised border border-line rounded-[var(--radius-row)] overflow-hidden transition-all", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "button",
        {
          type: "button",
          onClick: () => onToggleCard("streak"),
          className: "w-full p-3.5 flex items-center justify-between text-right cursor-pointer hover:bg-surface-card/60 transition-colors",
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2.5", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(Flame, { className: "w-5 h-5 text-gold-text shrink-0" }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "font-black text-sm text-text-primary", children: [
                "السلسلة الحالية: ",
                toArabicNumbers(streaks.current),
                " يوم"
              ] })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(ChevronDown, { className: `w-4 h-4 text-text-muted transition-transform shrink-0 ${expandedCard === "streak" ? "rotate-180" : ""}` })
          ]
        }
      ),
      /* @__PURE__ */ jsxRuntimeExports.jsx(AnimatePresence, { children: expandedCard === "streak" && /* @__PURE__ */ jsxRuntimeExports.jsxs(
        motion.div,
        {
          initial: { height: 0, opacity: 0 },
          animate: { height: "auto", opacity: 1 },
          exit: { height: 0, opacity: 0 },
          className: "px-4 pb-4 border-t border-line pt-3 space-y-2 text-xs",
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between p-3 bg-gold/10 rounded-[var(--radius-row)] border border-gold/25 text-gold-text font-bold", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(Award, { className: "w-4 h-4 shrink-0" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "أفضل سلسلة محققة تاريخياً:" })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "font-black text-base font-mono", children: [
                toArabicNumbers(streaks.best),
                " يوم متواصل"
              ] })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-[11px] text-text-muted leading-relaxed pt-1", children: "تزداد السلسلة بانتظام عند أداء كافة الصلوات الخمس يومياً بدون انقطاع." })
          ]
        }
      ) })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-surface-raised border border-line rounded-[var(--radius-row)] overflow-hidden transition-all", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "button",
        {
          type: "button",
          onClick: () => onToggleCard("status"),
          className: "w-full p-3.5 flex items-center justify-between text-right cursor-pointer hover:bg-surface-card/60 transition-colors",
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2.5", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(Clock, { className: "w-5 h-5 text-info shrink-0" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-black text-sm text-text-primary", children: "حسب حالة الصلاة هذا الشهر" })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(ChevronDown, { className: `w-4 h-4 text-text-muted transition-transform shrink-0 ${expandedCard === "status" ? "rotate-180" : ""}` })
          ]
        }
      ),
      /* @__PURE__ */ jsxRuntimeExports.jsx(AnimatePresence, { children: expandedCard === "status" && /* @__PURE__ */ jsxRuntimeExports.jsx(
        motion.div,
        {
          initial: { height: 0, opacity: 0 },
          animate: { height: "auto", opacity: 1 },
          exit: { height: 0, opacity: 0 },
          className: "px-4 pb-4 border-t border-line pt-3 space-y-2 text-xs",
          children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-2 gap-2", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-2.5 bg-accent/10 rounded-[var(--radius-row)] border border-accent/25 flex justify-between items-center", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-accent-text font-bold", children: "في وقتها (حاضر):" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-black text-accent-text font-mono text-sm", children: toArabicNumbers(monthStats.inTimeCount) })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-2.5 bg-gold/10 rounded-[var(--radius-row)] border border-gold/25 flex justify-between items-center", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-gold-text font-bold", children: "قضاء / متأخر:" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-black text-gold-text font-mono text-sm", children: toArabicNumbers(monthStats.qadaCount) })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-2.5 bg-info/10 rounded-[var(--radius-row)] border border-info/25 flex justify-between items-center", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-info font-bold", children: "عذر شرعي:" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-black text-info font-mono text-sm", children: toArabicNumbers(monthStats.excusedCount) })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-2.5 bg-danger/10 rounded-[var(--radius-row)] border border-danger/25 flex justify-between items-center", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-danger font-bold", children: "فائتة:" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-black text-danger font-mono text-sm", children: toArabicNumbers(monthStats.missedCount) })
            ] })
          ] })
        }
      ) })
    ] })
  ] });
};
const HeatmapDayDetailsModal = ({
  selectedDayDetails,
  onClose
}) => {
  return /* @__PURE__ */ jsxRuntimeExports.jsx(AnimatePresence, { children: selectedDayDetails && /* @__PURE__ */ jsxRuntimeExports.jsx(
    "div",
    {
      className: "fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/70 backdrop-blur-xs",
      role: "dialog",
      "aria-modal": "true",
      "aria-label": "تفاصيل صلوات اليوم",
      children: /* @__PURE__ */ jsxRuntimeExports.jsxs(
        motion.div,
        {
          initial: { y: 100, opacity: 0 },
          animate: { y: 0, opacity: 1 },
          exit: { y: 100, opacity: 0 },
          className: "bg-surface-card w-full max-w-lg rounded-t-[var(--radius-card)] sm:rounded-[var(--radius-card)] p-5 border border-line shadow-2xl space-y-4 max-h-[85vh] overflow-y-auto text-right",
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex justify-between items-center border-b border-line pb-3 gap-2", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2 min-w-0", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(Calendar, { className: "w-5 h-5 text-accent-text shrink-0" }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("h4", { className: "font-black text-sm sm:text-base text-text-primary truncate", children: [
                  "تفاصيل صلوات يوم ",
                  selectedDayDetails.dateObj.toLocaleDateString("ar-EG", { weekday: "long" }),
                  " (",
                  toArabicNumbers(selectedDayDetails.dateObj.getDate()),
                  " ",
                  ARABIC_MONTH_NAMES[selectedDayDetails.dateObj.getMonth()],
                  " ",
                  toArabicNumbers(selectedDayDetails.dateObj.getFullYear()),
                  ")"
                ] })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "button",
                {
                  type: "button",
                  onClick: onClose,
                  "aria-label": "إغلاق تفاصيل اليوم",
                  className: "w-9 h-9 rounded-[var(--radius-row)] bg-surface-raised border border-line text-text-muted hover:text-text-primary flex items-center justify-center transition-colors cursor-pointer shrink-0",
                  children: /* @__PURE__ */ jsxRuntimeExports.jsx(X, { className: "w-4 h-4" })
                }
              )
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-2", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("h5", { className: "text-xs font-black text-text-muted", children: "الصلوات الخمس:" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "grid grid-cols-1 gap-2", children: selectedDayDetails.dailyPrayers.map((pName) => {
                var _a;
                const st = (_a = selectedDayDetails.dayLog[pName]) == null ? void 0 : _a.status;
                let badge = { text: "لم تُسجّل بعد", bg: "bg-surface-card text-text-muted border-line" };
                if (st === "A") badge = { text: "حاضر (في وقتها)", bg: "bg-accent/15 text-accent-text border-accent/25" };
                else if (st === "B") badge = { text: "قضاء / متأخر", bg: "bg-gold/15 text-gold-text border-gold/25" };
                else if (st === "E") badge = { text: "عذر شرعي", bg: "bg-info/15 text-info border-info/25" };
                else if (st === "C" || st === "D") badge = { text: "فائتة", bg: "bg-danger/15 text-danger border-danger/25" };
                return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex justify-between items-center p-2.5 rounded-[var(--radius-row)] bg-surface-raised border border-line text-xs font-bold", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-text-primary font-black", children: [
                    "صلاة ",
                    getArabicPrayerName(pName, selectedDayDetails.dateObj)
                  ] }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: `px-2.5 py-1 rounded-lg border text-[11px] font-bold whitespace-nowrap ${badge.bg}`, children: badge.text })
                ] }, pName);
              }) })
            ] }),
            selectedDayDetails.voluntaryForDay.length > 0 && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-2 pt-2 border-t border-line", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("h5", { className: "text-xs font-black text-text-muted", children: "النوافل والسنن المسجلة:" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex flex-wrap gap-2", children: selectedDayDetails.voluntaryForDay.map((v, i) => /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "px-3 py-1 bg-accent/10 text-accent-text border border-accent/25 rounded-[var(--radius-row)] text-xs font-bold", children: [
                v.type === "duha" ? "الضحى" : v.type === "qiyam" ? "قيام الليل" : v.type === "witr" ? "الوتر" : v.type === "taraweeh" ? "التراويح" : "شفع",
                " (",
                toArabicNumbers(v.rakaat || 2),
                " ركعات)"
              ] }, i)) })
            ] })
          ]
        }
      )
    }
  ) });
};
const PrayerHeatmapStats = ({
  prayerLogs,
  voluntaryPrayerLogs = [],
  onClose
}) => {
  const [currentDate, setCurrentDate] = reactExports.useState(/* @__PURE__ */ new Date());
  const [selectedDayStr, setSelectedDayStr] = reactExports.useState(null);
  const [expandedCard, setExpandedCard] = reactExports.useState(null);
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const todayObj = /* @__PURE__ */ new Date();
  const todayStr = `${todayObj.getFullYear()}-${String(todayObj.getMonth() + 1).padStart(2, "0")}-${String(todayObj.getDate()).padStart(2, "0")}`;
  const handlePrevMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
  };
  const handleNextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
  };
  const { cells, paddingCols, monthStats } = reactExports.useMemo(() => {
    var _a;
    const firstDay = new Date(year, month, 1);
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const startDayOfWeek = firstDay.getDay();
    const offsetCols = DAY_INDEX_MAP[startDayOfWeek] || 0;
    const dailyPrayers = ["Fajr", "Dhuhr", "Asr", "Maghrib", "Isha"];
    let performedMonthTotal = 0;
    const prayerBreakdown = {
      Fajr: 0,
      Dhuhr: 0,
      Asr: 0,
      Maghrib: 0,
      Isha: 0
    };
    let inTimeCount = 0;
    let qadaCount = 0;
    let excusedCount = 0;
    let missedCount = 0;
    const cellList = [];
    for (let day = 1; day <= daysInMonth; day++) {
      const dObj = new Date(year, month, day);
      const dStr = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
      const dayLog = prayerLogs[dStr] || {};
      let count = 0;
      for (const p of dailyPrayers) {
        const st = (_a = dayLog[p]) == null ? void 0 : _a.status;
        if (st === "A") {
          count++;
          inTimeCount++;
          prayerBreakdown[p]++;
        } else if (st === "B") {
          count++;
          qadaCount++;
          prayerBreakdown[p]++;
        } else if (st === "E") {
          count++;
          excusedCount++;
          prayerBreakdown[p]++;
        } else if (st === "C" || st === "D") {
          missedCount++;
        }
      }
      performedMonthTotal += count;
      const ratio = count / 5;
      const intensity = computeIntensity(ratio);
      cellList.push({
        dayNumber: day,
        dateStr: dStr,
        completionRatio: ratio,
        intensity,
        isToday: dStr === todayStr,
        dateObj: dObj
      });
    }
    const mStats = {
      totalPerformed: performedMonthTotal,
      prayerBreakdown,
      inTimeCount,
      qadaCount,
      excusedCount,
      missedCount,
      daysCount: daysInMonth
    };
    return {
      cells: cellList,
      paddingCols: offsetCols,
      monthStats: mStats
    };
  }, [year, month, prayerLogs, todayStr]);
  const streaks = reactExports.useMemo(() => calculateStreaks(prayerLogs), [prayerLogs]);
  const selectedDayDetails = reactExports.useMemo(() => {
    if (!selectedDayStr) return null;
    const dayLog = prayerLogs[selectedDayStr] || {};
    const dailyPrayers = ["Fajr", "Dhuhr", "Asr", "Maghrib", "Isha"];
    const parts = selectedDayStr.split("-").map(Number);
    const dateObj = new Date(parts[0], parts[1] - 1, parts[2]);
    const voluntaryForDay = voluntaryPrayerLogs.filter((v) => v.appPrayerDay === selectedDayStr);
    return {
      dateStr: selectedDayStr,
      dateObj,
      dayLog,
      dailyPrayers,
      voluntaryForDay
    };
  }, [selectedDayStr, prayerLogs, voluntaryPrayerLogs]);
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-surface-card rounded-[var(--radius-card)] p-5 border border-line shadow-xs space-y-5 text-right font-sans transition-all", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between border-b border-line pb-3 gap-2", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2.5 min-w-0", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-10 h-10 rounded-[var(--radius-row)] bg-accent/15 text-accent-text flex items-center justify-center font-bold shrink-0", children: /* @__PURE__ */ jsxRuntimeExports.jsx(ChartColumn, { className: "w-5 h-5" }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "text-sm sm:text-base font-black text-text-primary truncate", children: "تقويم إحصائيات الصلاة" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-[11px] text-text-muted font-semibold", children: "تابع التزامك اليومي بالصلوات الخمس ونسب الإنجاز الشهرية" })
        ] })
      ] }),
      onClose && /* @__PURE__ */ jsxRuntimeExports.jsx(
        "button",
        {
          type: "button",
          onClick: onClose,
          "aria-label": "إغلاق إحصائيات الصلاة",
          className: "w-9 h-9 rounded-[var(--radius-row)] bg-surface-raised border border-line text-text-muted hover:text-text-primary flex items-center justify-center transition-colors cursor-pointer shrink-0",
          children: /* @__PURE__ */ jsxRuntimeExports.jsx(X, { className: "w-4 h-4" })
        }
      )
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between bg-surface-raised p-2 rounded-[var(--radius-row)] border border-line gap-2", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "button",
        {
          type: "button",
          onClick: handlePrevMonth,
          className: "py-1.5 px-2.5 min-h-[36px] rounded-lg bg-surface-card text-text-primary hover:bg-surface-page transition-colors cursor-pointer border border-line flex items-center gap-1 text-xs font-bold whitespace-nowrap",
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(ChevronRight, { className: "w-4 h-4 shrink-0" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "الشهر السابق" })
          ]
        }
      ),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-1.5 text-xs sm:text-sm font-black text-text-primary", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Calendar, { className: "w-4 h-4 text-accent-text shrink-0" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
          ARABIC_MONTH_NAMES[month],
          " ",
          toArabicNumbers(year)
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "button",
        {
          type: "button",
          onClick: handleNextMonth,
          className: "py-1.5 px-2.5 min-h-[36px] rounded-lg bg-surface-card text-text-primary hover:bg-surface-page transition-colors cursor-pointer border border-line flex items-center gap-1 text-xs font-bold whitespace-nowrap",
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "الشهر التالي" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(ChevronLeft, { className: "w-4 h-4 shrink-0" })
          ]
        }
      )
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      HeatmapGrid,
      {
        cells,
        paddingCount: paddingCols,
        month,
        onSelectDay: setSelectedDayStr
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      HeatmapSummaryCards,
      {
        monthStats,
        streaks,
        expandedCard,
        onToggleCard: (card) => setExpandedCard(expandedCard === card ? null : card)
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      HeatmapDayDetailsModal,
      {
        selectedDayDetails,
        onClose: () => setSelectedDayStr(null)
      }
    )
  ] });
};
const PrayerWorshipView = ({
  worshipTab,
  setWorshipTab,
  selectedDateOffset,
  setSelectedDateOffset,
  targetDate,
  hijri,
  targetTimestamp,
  dayLogs,
  times,
  settings,
  handleLogPrayerStatus,
  handleUpdateSunnah,
  handleUpdateNafilah,
  setShowDuhaModal,
  setLogSuccessMessage,
  isPlaying,
  currentPhraseIdx,
  athanPhrases: athanPhrases2,
  currentPlayingPrayer,
  activeProhibitedWindow = null,
  onNavigateTab,
  totalQadaCount,
  handleAddFullDayQada,
  handleResetAllQada,
  showResetQadaConfirm = false,
  onCancelResetQada,
  onConfirmResetQada,
  qadaPace,
  setQadaPace,
  qadaCounts,
  handlePerformQada,
  handleAddManualQada,
  prayerLogs,
  voluntaryPrayerLogs
}) => {
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-5", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs(
      "div",
      {
        role: "tablist",
        "aria-label": "تبويبات سجل الصلاة والعبادة",
        className: "flex bg-surface-raised p-1.5 rounded-[var(--radius-card)] border border-line gap-1 text-xs font-bold",
        children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "button",
            {
              type: "button",
              role: "tab",
              "aria-selected": worshipTab === "today",
              "aria-label": "عرض سجل اليوم والسنن",
              onClick: () => setWorshipTab("today"),
              className: `flex-1 py-2.5 px-2 min-h-[40px] rounded-[var(--radius-row)] transition-all flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap border ${worshipTab === "today" ? "bg-surface-card text-accent-text border-line shadow-xs font-black" : "border-transparent text-text-muted hover:text-text-primary"}`,
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(Calendar, { className: "w-3.5 h-3.5 shrink-0" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "اليوم والسنن" })
              ]
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "button",
            {
              type: "button",
              role: "tab",
              "aria-selected": worshipTab === "qada",
              "aria-label": `عرض سجل الفوائت وقضائها${totalQadaCount > 0 ? ` (${toArabicNumbers(totalQadaCount)} صلاة متبقية)` : ""}`,
              onClick: () => setWorshipTab("qada"),
              className: `flex-1 py-2.5 px-2 min-h-[40px] rounded-[var(--radius-row)] transition-all flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap border relative ${worshipTab === "qada" ? "bg-surface-card text-gold-text border-line shadow-xs font-black" : "border-transparent text-text-muted hover:text-text-primary"}`,
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(Clock, { className: "w-3.5 h-3.5 shrink-0" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "الفوائت وقضائها" }),
                totalQadaCount > 0 && /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "min-w-[18px] h-[18px] px-1 rounded-full bg-danger text-white text-[10px] flex items-center justify-center font-mono font-black", children: toArabicNumbers(totalQadaCount) })
              ]
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "button",
            {
              type: "button",
              role: "tab",
              "aria-selected": worshipTab === "heatmap",
              "aria-label": "عرض خريطة الالتزام البيانية",
              onClick: () => setWorshipTab("heatmap"),
              className: `flex-1 py-2.5 px-2 min-h-[40px] rounded-[var(--radius-row)] transition-all flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap border ${worshipTab === "heatmap" ? "bg-surface-card text-accent-text border-line shadow-xs font-black" : "border-transparent text-text-muted hover:text-text-primary"}`,
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(ChartColumn, { className: "w-3.5 h-3.5 shrink-0" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "خريطة الالتزام" })
              ]
            }
          )
        ]
      }
    ),
    worshipTab === "today" && /* @__PURE__ */ jsxRuntimeExports.jsx(
      PrayerTodayWorshipView,
      {
        selectedDateOffset,
        setSelectedDateOffset,
        targetDate,
        hijri,
        targetTimestamp,
        dayLogs,
        times,
        settings,
        handleLogPrayerStatus,
        handleUpdateSunnah,
        handleUpdateNafilah,
        setShowDuhaModal,
        setLogSuccessMessage,
        isPlaying,
        currentPhraseIdx,
        athanPhrases: athanPhrases2,
        currentPlayingPrayer,
        activeProhibitedWindow,
        onNavigateTab,
        onOpenQada: () => setWorshipTab("qada")
      }
    ),
    worshipTab === "qada" && /* @__PURE__ */ jsxRuntimeExports.jsx(
      PrayerQadaView,
      {
        totalQadaCount,
        handleAddFullDayQada,
        handleResetAllQada,
        showResetQadaConfirm,
        onCancelResetQada,
        onConfirmResetQada,
        qadaPace,
        setQadaPace,
        qadaCounts,
        handlePerformQada,
        handleAddManualQada
      }
    ),
    worshipTab === "heatmap" && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "space-y-4", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
      PrayerHeatmapStats,
      {
        prayerLogs,
        voluntaryPrayerLogs
      }
    ) })
  ] });
};
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
function usePrayerManagerLogic({
  settings,
  prayerLogs,
  setPrayerLogs,
  pendingQadaPrayers,
  setPendingQadaPrayers,
  voluntaryPrayerLogs = [],
  setVoluntaryPrayerLogs
}) {
  const [activeSubTab, setActiveSubTab] = reactExports.useState("times");
  const [worshipTab, setWorshipTab] = reactExports.useState("today");
  const [qadaPace, setQadaPace] = reactExports.useState(5);
  const [selectedDateOffset, setSelectedDateOffset] = reactExports.useState(0);
  const [logSuccessMessage, setLogSuccessMessage] = reactExports.useState("");
  const [showDuhaModal, setShowDuhaModal] = reactExports.useState(false);
  const [showNightPrayersModal, setShowNightPrayersModal] = reactExports.useState(false);
  const [showResetQadaConfirm, setShowResetQadaConfirm] = reactExports.useState(false);
  const currentTime = useAuthoritativeClock();
  reactExports.useEffect(() => {
    const handleSubtabNav = (e) => {
      const customEvent = e;
      if (customEvent.detail === "worship") {
        setActiveSubTab("worship");
        setWorshipTab("today");
      } else if (customEvent.detail === "qada" || customEvent.detail === "heatmap") {
        setActiveSubTab("worship");
        setWorshipTab(customEvent.detail);
      } else if (customEvent.detail === "times") {
        setActiveSubTab("times");
      }
    };
    const handleYesterdayNav = () => {
      setActiveSubTab("worship");
      setWorshipTab("today");
      setSelectedDateOffset(-1);
    };
    window.addEventListener("navigate-salah-subtab", handleSubtabNav);
    window.addEventListener("open-prayer-worship-yesterday", handleYesterdayNav);
    return () => {
      window.removeEventListener("navigate-salah-subtab", handleSubtabNav);
      window.removeEventListener("open-prayer-worship-yesterday", handleYesterdayNav);
    };
  }, []);
  reactExports.useEffect(() => {
    const handleAndroidBack = (e) => {
      if (showDuhaModal) {
        e.preventDefault();
        setShowDuhaModal(false);
      } else if (showNightPrayersModal) {
        e.preventDefault();
        setShowNightPrayersModal(false);
      }
    };
    window.addEventListener("salah_android_back", handleAndroidBack);
    return () => window.removeEventListener("salah_android_back", handleAndroidBack);
  }, [showDuhaModal, showNightPrayersModal]);
  const [clockFace, setClockFace] = reactExports.useState(() => {
    return safeGetItem("salah_clock_face") || "classic";
  });
  reactExports.useEffect(() => {
    safeSetItem("salah_clock_face", clockFace);
  }, [clockFace]);
  const [isPlaying] = reactExports.useState(false);
  const [currentMuezzin, setCurrentMuezzin] = reactExports.useState(() => resolveMuezzinId("Dhuhr"));
  const [fajrMuezzin, setFajrMuezzin] = reactExports.useState(() => resolveMuezzinId("Fajr"));
  const [prayerMuezzins, setPrayerMuezzins] = reactExports.useState(() => ({
    Fajr: resolveMuezzinId("Fajr"),
    Sunrise: resolveMuezzinId("Sunrise"),
    Dhuhr: resolveMuezzinId("Dhuhr"),
    Asr: resolveMuezzinId("Asr"),
    Maghrib: resolveMuezzinId("Maghrib"),
    Isha: resolveMuezzinId("Isha")
  }));
  const [customMuezzins, setCustomMuezzins] = reactExports.useState([]);
  const [downloadedTrackIds, setDownloadedTrackIds] = reactExports.useState(/* @__PURE__ */ new Set());
  reactExports.useEffect(() => {
    getCustomAudios().then((tracks) => {
      setCustomMuezzins(tracks);
    }).catch((err) => {
      console.error("Failed to load custom muezzins from IndexedDB:", err);
    });
    const refreshDownloaded = () => {
      getDownloadedTrackIds().then(setDownloadedTrackIds).catch(console.error);
    };
    refreshDownloaded();
    window.addEventListener("salah-muezzin-downloaded", refreshDownloaded);
    return () => {
      window.removeEventListener("salah-muezzin-downloaded", refreshDownloaded);
    };
  }, []);
  const muezzins = [...defaultMuezzins, ...archiveMuezzins, ...customMuezzins];
  const togglePlayAthan = async (prayerName, forcedMuezzinId) => {
    const pName = prayerName || "Dhuhr";
    const isFajr = pName === "Fajr";
    const activeMuezzinId = forcedMuezzinId || prayerName && prayerMuezzins[prayerName] || (isFajr ? fajrMuezzin : currentMuezzin);
    window.dispatchEvent(new CustomEvent("trigger-athan-simulation", {
      detail: { prayerName: pName, muezzinId: activeMuezzinId }
    }));
  };
  const now = /* @__PURE__ */ new Date();
  const targetTimestamp = /* @__PURE__ */ new Date();
  targetTimestamp.setDate(now.getDate() + selectedDateOffset);
  const dateStr = formatDateKey(targetTimestamp);
  const targetDate = getDateFromPrayerDay(dateStr);
  const hijri = getHijriDate(targetDate, settings.hijriOffset);
  const tzOffset = getTimezoneOffsetForLocation(targetDate, settings.timezoneId);
  const times = calculatePrayerTimes(
    targetDate,
    settings.latitude,
    settings.longitude,
    tzOffset,
    settings.calcMethod,
    settings.madhab,
    settings.prayerOffsets || {}
  );
  const dayLogs = prayerLogs[dateStr] || {};
  const todayTimes = calculatePrayerTimes(
    now,
    settings.latitude,
    settings.longitude,
    getTimezoneOffsetForLocation(now, settings.timezoneId),
    settings.calcMethod,
    settings.madhab,
    settings.prayerOffsets || {}
  );
  const activeProhibitedWindow = selectedDateOffset === 0 ? getProhibitedPrayerWindows(todayTimes, currentTime).activeWindow : null;
  reactExports.useEffect(() => {
    if (logSuccessMessage) {
      const isDefaultFallback = logSuccessMessage.includes("الصوت الافتراضي لأن المؤذن المختار غير متاح");
      const duration = isDefaultFallback ? 6e3 : 3e3;
      const timer = setTimeout(() => setLogSuccessMessage(""), duration);
      return () => clearTimeout(timer);
    }
  }, [logSuccessMessage]);
  const handleLogPrayerStatus = (prayer, status) => {
    const existingLog = dayLogs[prayer] || { status: "not_yet" };
    const wasMissed = existingLog.status === "D";
    const isMissed = status === "D";
    const realTodayStr = formatDateKey(now);
    const action = {
      prayer,
      status,
      gender: settings.gender,
      hijriOffset: settings.hijriOffset,
      hijriDateString: hijri.fullString,
      todayStr: realTodayStr
    };
    const check = logPrayerStatus(
      { prayerLogs, pendingQadaPrayers },
      dateStr,
      action
    );
    if (!check.ok) return;
    setPrayerLogs((prev) => {
      const res = logPrayerStatus({ prayerLogs: prev, pendingQadaPrayers }, dateStr, action);
      return res.ok ? res.state.prayerLogs : prev;
    });
    setPendingQadaPrayers((prevQada) => {
      const res = logPrayerStatus({ prayerLogs, pendingQadaPrayers: prevQada }, dateStr, action);
      return res.ok ? res.state.pendingQadaPrayers : prevQada;
    });
    if (status === "A") {
      trackFeatureCompletion("salah");
      trackFeatureCompletion("home");
    }
    if (isMissed && !wasMissed) {
      setLogSuccessMessage(`تم تسجيل صلاة ${getArabicPrayerName(prayer, targetTimestamp)} كقضاء وإضافتها للفوائت.`);
    } else if (!isMissed && wasMissed) {
      setLogSuccessMessage(`تم تسجيل صلاة ${getArabicPrayerName(prayer, targetTimestamp)} وإزالتها من الفوائت.`);
    } else {
      setLogSuccessMessage(`تم حفظ حالة صلاة ${getArabicPrayerName(prayer, targetTimestamp)} بنجاح.`);
    }
  };
  const handleUpdateSunnah = (prayer, type, delta, max) => {
    const canonicalMax = prayer === "Dhuhr" && type === "before" ? 4 : 2;
    const enforcedMax = max !== void 0 ? Math.min(canonicalMax, Math.max(0, max)) : canonicalMax;
    const realTodayStr = formatDateKey(now);
    setPrayerLogs((prev) => {
      const res = setSunnahRakahs({ prayerLogs: prev }, dateStr, {
        prayer,
        sunnahType: type,
        delta,
        max: enforcedMax,
        todayStr: realTodayStr
      });
      return res.ok ? res.state.prayerLogs : prev;
    });
  };
  const handleUpdateNafilah = (prayerKey, rakahs) => {
    const realTodayStr = formatDateKey(now);
    const check = updateNafilah(
      { prayerLogs, voluntaryPrayerLogs },
      dateStr,
      { type: prayerKey, rakahs, todayStr: realTodayStr }
    );
    if (!check.ok) return;
    setPrayerLogs((prev) => {
      const res = updateNafilah(
        { prayerLogs: prev, voluntaryPrayerLogs },
        dateStr,
        { type: prayerKey, rakahs, todayStr: realTodayStr }
      );
      return res.ok ? res.state.prayerLogs : prev;
    });
    if (setVoluntaryPrayerLogs) {
      setVoluntaryPrayerLogs((prevVol) => {
        const res = updateNafilah(
          { prayerLogs, voluntaryPrayerLogs: prevVol },
          dateStr,
          { type: prayerKey, rakahs, todayStr: realTodayStr }
        );
        return res.ok && res.state.voluntaryPrayerLogs ? res.state.voluntaryPrayerLogs : prevVol;
      });
    }
    const newRakahs = Math.max(0, rakahs);
    if (newRakahs > 0) {
      setLogSuccessMessage(`تم تسجيل صلاة ${prayerKey === "Duha" ? "الضحى" : prayerKey === "Qiyam" ? "قيام الليل" : "الشفع والوتر"} (${toArabicNumbers(newRakahs)} ركعة) بنجاح.`);
    } else {
      setLogSuccessMessage(`تم إلغاء تسجيل صلاة ${prayerKey === "Duha" ? "الضحى" : prayerKey === "Qiyam" ? "قيام الليل" : "الشفع والوتر"}.`);
    }
  };
  const qadaCounts = {
    Fajr: pendingQadaPrayers.filter((q) => q.prayerName === "Fajr").length,
    Dhuhr: pendingQadaPrayers.filter((q) => q.prayerName === "Dhuhr").length,
    Asr: pendingQadaPrayers.filter((q) => q.prayerName === "Asr").length,
    Maghrib: pendingQadaPrayers.filter((q) => q.prayerName === "Maghrib").length,
    Isha: pendingQadaPrayers.filter((q) => q.prayerName === "Isha").length
  };
  const totalQadaCount = pendingQadaPrayers.length;
  const handleAddManualQada = (prayer) => {
    const newQada = {
      id: safeUUID(),
      date: formatDateKey(/* @__PURE__ */ new Date()),
      hijriDate: "يدوي",
      prayerName: prayer
    };
    setPendingQadaPrayers((prev) => [...prev, newQada]);
    setLogSuccessMessage(`أضيفت صلاة ${getArabicPrayerName(prayer)} فائتة إلى سجل الفوائت.`);
  };
  const handlePerformQada = (prayer) => {
    const index = pendingQadaPrayers.findIndex((q) => q.prayerName === prayer);
    if (index !== -1) {
      const updated = [...pendingQadaPrayers];
      updated.splice(index, 1);
      setPendingQadaPrayers(updated);
      setLogSuccessMessage(`تقبل الله منك! تم قضاء صلاة ${getArabicPrayerName(prayer)} بنجاح.`);
    }
  };
  const handleAddFullDayQada = () => {
    const todayStr = formatDateKey(/* @__PURE__ */ new Date());
    const newItems = FIVE_DAILY_PRAYERS.map((p) => ({
      id: safeUUID(),
      date: todayStr,
      hijriDate: "يوم كامل",
      prayerName: p
    }));
    setPendingQadaPrayers((prev) => [...prev, ...newItems]);
    setLogSuccessMessage("تم إضافة يوم كامل (٥ صلوات) إلى الفوائت.");
  };
  const handleResetAllQada = () => {
    setShowResetQadaConfirm(true);
  };
  const confirmResetAllQada = () => {
    setPendingQadaPrayers([]);
    setShowResetQadaConfirm(false);
    setLogSuccessMessage("تم تصفير سجل الصلوات الفائتة بالكامل.");
  };
  return {
    activeSubTab,
    setActiveSubTab,
    worshipTab,
    setWorshipTab,
    qadaPace,
    setQadaPace,
    selectedDateOffset,
    setSelectedDateOffset,
    logSuccessMessage,
    setLogSuccessMessage,
    showDuhaModal,
    setShowDuhaModal,
    showNightPrayersModal,
    setShowNightPrayersModal,
    currentTime,
    clockFace,
    setClockFace,
    isPlaying,
    prayerMuezzins,
    setPrayerMuezzins,
    currentMuezzin,
    setCurrentMuezzin,
    fajrMuezzin,
    setFajrMuezzin,
    muezzins,
    downloadedTrackIds,
    togglePlayAthan,
    dateStr,
    targetDate,
    targetTimestamp,
    hijri,
    times,
    dayLogs,
    handleLogPrayerStatus,
    handleUpdateSunnah,
    handleUpdateNafilah,
    qadaCounts,
    totalQadaCount,
    activeProhibitedWindow,
    showResetQadaConfirm,
    setShowResetQadaConfirm,
    handleAddManualQada,
    handlePerformQada,
    handleAddFullDayQada,
    handleResetAllQada,
    confirmResetAllQada
  };
}
const PrayerManagerHeader = ({
  activeSubTab,
  setActiveSubTab,
  totalQadaCount,
  logSuccessMessage
}) => {
  const tabs = [
    { id: "times", label: "مواقيت الصلاة", icon: Clock },
    {
      id: "worship",
      label: `سجل العبادات والفوائت ${totalQadaCount > 0 ? `(${toArabicNumbers(totalQadaCount)})` : ""}`,
      icon: CircleCheckBig
    }
  ];
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-3", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      "div",
      {
        role: "tablist",
        "aria-label": "تبويبات إدارة ومواقيت الصلاة",
        className: "flex bg-surface-raised p-1 rounded-[var(--radius-row)] border border-line overflow-x-auto scrollbar-none gap-1 shrink-0",
        children: tabs.map((tab) => {
          const Icon = tab.icon;
          const isSelected = activeSubTab === tab.id;
          return /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "button",
            {
              type: "button",
              role: "tab",
              "aria-selected": isSelected,
              "aria-label": tab.label,
              onClick: () => setActiveSubTab(tab.id),
              className: `flex-1 flex items-center justify-center gap-1.5 py-2 px-3 min-h-[38px] text-xs font-black rounded-lg transition-all cursor-pointer whitespace-nowrap border ${isSelected ? "bg-surface-card text-accent-text border-line shadow-xs" : "border-transparent text-text-muted hover:text-text-primary"}`,
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { className: "w-3.5 h-3.5 shrink-0", "aria-hidden": "true" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: tab.label })
              ]
            },
            tab.id
          );
        })
      }
    ),
    logSuccessMessage && /* @__PURE__ */ jsxRuntimeExports.jsxs(
      "div",
      {
        role: "status",
        "aria-live": "polite",
        className: "p-3 bg-accent/10 text-accent-text border border-accent/30 rounded-[var(--radius-card)] text-xs font-bold flex items-center gap-2 justify-center",
        children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(CircleCheckBig, { className: "w-4 h-4 text-accent-text shrink-0", "aria-hidden": "true" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: logSuccessMessage })
        ]
      }
    )
  ] });
};
function PrayerManager({
  settings,
  setSettings,
  prayerLogs,
  setPrayerLogs,
  pendingQadaPrayers,
  setPendingQadaPrayers,
  voluntaryPrayerLogs = [],
  setVoluntaryPrayerLogs,
  onNavigateTab
}) {
  const {
    activeSubTab,
    setActiveSubTab,
    worshipTab,
    setWorshipTab,
    qadaPace,
    setQadaPace,
    selectedDateOffset,
    setSelectedDateOffset,
    logSuccessMessage,
    setLogSuccessMessage,
    showDuhaModal,
    setShowDuhaModal,
    showNightPrayersModal,
    setShowNightPrayersModal,
    currentTime,
    clockFace,
    setClockFace,
    isPlaying,
    prayerMuezzins,
    setPrayerMuezzins,
    currentMuezzin,
    setCurrentMuezzin,
    fajrMuezzin,
    setFajrMuezzin,
    muezzins,
    downloadedTrackIds,
    togglePlayAthan,
    dateStr,
    targetDate,
    targetTimestamp,
    hijri,
    times,
    dayLogs,
    handleLogPrayerStatus,
    handleUpdateSunnah,
    handleUpdateNafilah,
    qadaCounts,
    totalQadaCount,
    activeProhibitedWindow,
    showResetQadaConfirm,
    setShowResetQadaConfirm,
    handleAddManualQada,
    handlePerformQada,
    handleAddFullDayQada,
    handleResetAllQada,
    confirmResetAllQada
  } = usePrayerManagerLogic({
    settings,
    prayerLogs,
    setPrayerLogs,
    pendingQadaPrayers,
    setPendingQadaPrayers,
    voluntaryPrayerLogs,
    setVoluntaryPrayerLogs
  });
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { id: "prayer-manager-root", className: "space-y-4 text-right", dir: "rtl", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      PrayerManagerHeader,
      {
        activeSubTab,
        setActiveSubTab,
        totalQadaCount,
        logSuccessMessage
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsx(AnimatePresence, { mode: "wait", initial: false, children: /* @__PURE__ */ jsxRuntimeExports.jsxs(
      motion.div,
      {
        initial: { opacity: 0, y: 6 },
        animate: { opacity: 1, y: 0 },
        exit: { opacity: 0, y: -4 },
        transition: { duration: 0.16, ease: [0.22, 1, 0.36, 1] },
        children: [
          activeSubTab === "times" && /* @__PURE__ */ jsxRuntimeExports.jsx(
            PrayerTimesView,
            {
              times,
              currentTime,
              targetDate,
              hijri,
              clockFace,
              setClockFace,
              dayLogs,
              prayerMuezzins,
              setPrayerMuezzins,
              currentMuezzin,
              setCurrentMuezzin,
              fajrMuezzin,
              setFajrMuezzin,
              muezzins,
              downloadedTrackIds,
              isPlaying,
              currentPlayingPrayer: null,
              togglePlayAthan,
              targetTimestamp: targetTimestamp.getTime(),
              handleLogPrayerStatus,
              settings,
              setSettings,
              setLogSuccessMessage,
              setShowDuhaModal,
              setShowNightPrayersModal,
              onNavigateTab,
              activeProhibitedWindow
            }
          ),
          activeSubTab === "worship" && /* @__PURE__ */ jsxRuntimeExports.jsx(
            PrayerWorshipView,
            {
              worshipTab,
              setWorshipTab,
              selectedDateOffset,
              setSelectedDateOffset,
              targetDate,
              hijri,
              targetTimestamp: targetTimestamp.getTime(),
              dayLogs,
              times,
              settings,
              handleLogPrayerStatus,
              handleUpdateSunnah,
              handleUpdateNafilah,
              setShowDuhaModal,
              setLogSuccessMessage,
              isPlaying,
              currentPhraseIdx: -1,
              athanPhrases,
              currentPlayingPrayer: null,
              totalQadaCount,
              handleAddFullDayQada,
              handleResetAllQada,
              showResetQadaConfirm,
              onCancelResetQada: () => setShowResetQadaConfirm(false),
              onConfirmResetQada: confirmResetAllQada,
              qadaPace,
              setQadaPace,
              qadaCounts,
              handlePerformQada,
              handleAddManualQada,
              prayerLogs,
              voluntaryPrayerLogs,
              activeProhibitedWindow,
              onNavigateTab
            }
          )
        ]
      },
      activeSubTab
    ) }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      DuhaQuickLogModal,
      {
        isOpen: showDuhaModal,
        onClose: () => setShowDuhaModal(false),
        dateStr,
        prayerLogs,
        setPrayerLogs,
        voluntaryPrayerLogs,
        setVoluntaryPrayerLogs,
        onSuccess: (msg) => setLogSuccessMessage(msg),
        activeProhibitedWindow: selectedDateOffset === 0 ? activeProhibitedWindow : null
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      NightPrayersQuickLogModal,
      {
        isOpen: showNightPrayersModal,
        onClose: () => setShowNightPrayersModal(false),
        dateStr,
        prayerLogs,
        setPrayerLogs,
        voluntaryPrayerLogs,
        setVoluntaryPrayerLogs,
        onSuccess: (msg) => setLogSuccessMessage(msg)
      }
    ),
    logSuccessMessage && logSuccessMessage.includes("الصوت الافتراضي لأن المؤذن المختار غير متاح") && /* @__PURE__ */ jsxRuntimeExports.jsxs(
      "div",
      {
        id: "athan-preview-fallback-banner",
        role: "status",
        "aria-live": "polite",
        className: "fixed bottom-6 left-1/2 -translate-x-1/2 z-50 max-w-[92vw] sm:max-w-md bg-surface-card text-gold-text border border-gold/50 px-4 py-3 rounded-[var(--radius-card)] shadow-2xl backdrop-blur-md flex items-center justify-center gap-2.5 text-xs sm:text-sm font-black text-center pointer-events-none",
        children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(TriangleAlert, { className: "w-4 h-4 text-gold-text shrink-0", "aria-hidden": "true" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: logSuccessMessage })
        ]
      }
    )
  ] });
}
export {
  PrayerManager as default
};
