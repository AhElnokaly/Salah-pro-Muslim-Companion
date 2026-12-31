import { r as reactExports, j as jsxRuntimeExports, e as Moon, al as SlidersHorizontal, s as Check, X, a as Sparkles, z as Clock, T as TriangleAlert, I as Info, ay as Trash2, S as Sun, b2 as CirclePlus, G as ChevronDown, q as AnimatePresence, p as motion, bj as History } from "./vendor-core-QUfwNuuy.js";
import { t as toArabicNumbers, ax as getMoonPhaseInfo, a as formatDateKey, ay as setFasting, g as getHijriDate, az as isForbiddenFastDay, ao as getDateFromPrayerDay, aA as getFastingDayClassification, aB as getFastingCautionReason, ap as getTimezoneOffsetForLocation, ab as calculatePrayerTimes, a7 as AppModal, a8 as parseTimeToMinutes } from "./index-xYdAOnAt.js";
import "./vendor-libs-DdQOCVbi.js";
import "./vendor-capacitor-yPE3jE13.js";
function FastingHeroBanner({
  hijriToday,
  totalFastedDays,
  sunnahFasted,
  qadaFasted,
  ramadanQada,
  setRamadanQada
}) {
  const daysOwed = (ramadanQada == null ? void 0 : ramadanQada.daysOwed) ?? 0;
  const daysCompleted = (ramadanQada == null ? void 0 : ramadanQada.daysCompleted) ?? 0;
  const remainingOwed = Math.max(0, daysOwed - daysCompleted);
  const progressPercent = daysOwed > 0 ? Math.min(100, daysCompleted / daysOwed * 100) : 0;
  const [isEditingDaysOwed, setIsEditingDaysOwed] = reactExports.useState(false);
  const [daysInput, setDaysInput] = reactExports.useState(daysOwed.toString());
  const handleOpenEdit = () => {
    setDaysInput(daysOwed.toString());
    setIsEditingDaysOwed(true);
  };
  const handleSaveDaysOwed = (e) => {
    e.preventDefault();
    const parsed = parseInt(daysInput, 10);
    if (!isNaN(parsed) && parsed >= 0 && parsed <= 365) {
      setRamadanQada((prev) => ({ ...prev, daysOwed: parsed }));
      setIsEditingDaysOwed(false);
    }
  };
  return /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "bg-surface-card rounded-[var(--radius-card)] p-4 border border-line shadow-xs relative overflow-hidden", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-3.5", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex justify-between items-start gap-3", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1 min-w-0", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[11px] text-text-muted font-bold block", children: "سجل الصيام المبارك" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("h2", { className: "text-lg sm:text-xl font-black text-text-primary flex items-center gap-2", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-8 h-8 rounded-[var(--radius-row)] bg-gold/15 text-gold-text flex items-center justify-center shrink-0", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Moon, { className: "w-4.5 h-4.5" }) }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "تتبع وقضاء الصيام" })
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-xs font-bold text-text-muted whitespace-nowrap pt-1", children: [
        toArabicNumbers(hijriToday.day),
        " ",
        hijriToday.monthName,
        " ",
        toArabicNumbers(hijriToday.year),
        " هـ"
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-2 sm:grid-cols-4 gap-2 text-center", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-surface-raised rounded-[var(--radius-row)] p-2.5 border border-line", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[11px] text-text-muted block font-semibold", children: "إجمالي الأيام" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-lg font-black text-gold-text font-mono tabular-nums block mt-0.5", children: toArabicNumbers(totalFastedDays) })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-surface-raised rounded-[var(--radius-row)] p-2.5 border border-line", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[11px] text-text-muted block font-semibold", children: "صيام النوافل" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-lg font-black text-gold-text font-mono tabular-nums block mt-0.5", children: toArabicNumbers(sunnahFasted) })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-surface-raised rounded-[var(--radius-row)] p-2.5 border border-line", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[11px] text-text-muted block font-semibold", children: "القضاء المنجز" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-lg font-black text-accent-text font-mono tabular-nums block mt-0.5", children: toArabicNumbers(qadaFasted) })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-surface-raised rounded-[var(--radius-row)] p-2.5 border border-line", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[11px] text-text-muted block font-semibold", children: "المتبقي عليّ" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: `text-lg font-black font-mono tabular-nums block mt-0.5 ${remainingOwed > 0 ? "text-danger" : "text-accent-text"}`, children: toArabicNumbers(remainingOwed) })
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-surface-raised rounded-[var(--radius-row)] p-3.5 border border-line space-y-2.5", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex justify-between items-center text-xs", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-extrabold text-text-secondary", children: "تقدم قضاء أيام رمضان الفائتة:" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "font-mono tabular-nums font-black text-gold-text", children: [
          toArabicNumbers(daysCompleted),
          " / ",
          toArabicNumbers(daysOwed),
          " أيام"
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-full bg-surface-page h-2 rounded-full overflow-hidden border border-line/50", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
        "div",
        {
          className: "bg-gold h-full rounded-full transition-all duration-500",
          style: { width: `${progressPercent}%` }
        }
      ) }),
      !isEditingDaysOwed ? /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2 pt-0.5 justify-between", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[11px] text-text-muted", children: "تحتاج لتعديل الأيام المطلوبة منك؟" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "button",
          {
            type: "button",
            onClick: handleOpenEdit,
            className: "min-h-9 px-2 text-xs text-gold-text hover:underline font-bold cursor-pointer flex items-center gap-1 whitespace-nowrap rounded-lg",
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(SlidersHorizontal, { className: "w-3.5 h-3.5 shrink-0" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "تعديل الأيام المطلوبة" })
            ]
          }
        )
      ] }) : /* @__PURE__ */ jsxRuntimeExports.jsxs("form", { onSubmit: handleSaveDaysOwed, className: "pt-1 flex items-center gap-2 flex-wrap", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "text-[11px] text-text-secondary font-bold shrink-0", children: "الأيام المطلوبة:" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "input",
          {
            type: "number",
            min: 0,
            max: 365,
            value: daysInput,
            onChange: (e) => setDaysInput(e.target.value),
            "aria-label": "عدد أيام القضاء المطلوبة",
            className: "w-20 min-h-9 py-1.5 px-2.5 bg-surface-card border border-line rounded-lg text-xs font-mono font-black text-text-primary focus:outline-none focus:ring-1 focus:ring-gold"
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-1.5 ms-auto", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "button",
            {
              type: "submit",
              className: "min-h-9 py-1.5 px-3 bg-accent hover:opacity-90 text-white rounded-lg text-xs font-black cursor-pointer flex items-center gap-1 whitespace-nowrap",
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(Check, { className: "w-3.5 h-3.5" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "حفظ" })
              ]
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "button",
            {
              type: "button",
              onClick: () => setIsEditingDaysOwed(false),
              className: "min-h-9 py-1.5 px-2.5 bg-surface-card hover:bg-surface-page border border-line text-text-muted hover:text-text-primary rounded-lg text-xs font-bold cursor-pointer flex items-center gap-1 whitespace-nowrap",
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(X, { className: "w-3.5 h-3.5" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "إلغاء" })
              ]
            }
          )
        ] })
      ] })
    ] })
  ] }) });
}
function FastingMoonSynergy({
  hijriToday,
  onNavigateTab
}) {
  const moonInfo = getMoonPhaseInfo(hijriToday.day);
  const isWhiteDay = hijriToday.day === 13 || hijriToday.day === 14 || hijriToday.day === 15;
  const cleanNote = moonInfo.fastingNote.replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, "").trim();
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-surface-card rounded-[var(--radius-card)] p-4 sm:p-5 border border-line shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-4", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-3.5 w-full md:w-auto", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-11 h-11 rounded-[var(--radius-row)] bg-gold/15 text-gold-text border border-gold/25 flex items-center justify-center shrink-0", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Moon, { className: "w-5 h-5" }) }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-0.5 text-right min-w-0", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2 flex-wrap", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("h3", { className: "text-sm font-black text-text-primary", children: [
            "طور القمر اليوم: ",
            moonInfo.name
          ] }),
          isWhiteDay && /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[11px] font-black text-gold-text whitespace-nowrap", children: "· صيام الأيام البيض" })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-text-secondary font-medium leading-relaxed", children: cleanNote })
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-3 w-full md:w-auto justify-between md:justify-end border-t md:border-t-0 border-line pt-3 md:pt-0 shrink-0", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-xs font-extrabold text-text-muted font-mono tabular-nums whitespace-nowrap", children: [
        "إضاءة ",
        toArabicNumbers(moonInfo.illumination),
        "%"
      ] }),
      onNavigateTab && /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "button",
        {
          type: "button",
          onClick: () => onNavigateTab("moon"),
          className: "bg-surface-raised hover:bg-surface-page border border-line text-accent-text text-xs font-bold px-3 py-2 min-h-[38px] rounded-[var(--radius-row)] transition-all cursor-pointer flex items-center gap-1.5 whitespace-nowrap",
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Sparkles, { className: "w-3.5 h-3.5 shrink-0" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "أطوار ومنازل القمر" })
          ]
        }
      )
    ] })
  ] });
}
function FastingTodayCountdown({
  isFastingToday,
  todayLog,
  countdown,
  isForbiddenToday = false,
  cautionReasonToday,
  onToggleFastToday
}) {
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(
    "div",
    {
      className: `bg-surface-card rounded-[var(--radius-card)] p-4 border space-y-3.5 transition-colors duration-300 shadow-xs ${isForbiddenToday ? "border-danger/45" : "border-line"}`,
      children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("h3", { className: "text-base font-black text-text-primary flex items-center gap-2", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Clock, { className: `w-5 h-5 shrink-0 ${isForbiddenToday ? "text-danger" : "text-accent-text"}` }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "حالة الصيام اليوم" })
        ] }),
        isForbiddenToday && /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "div",
          {
            role: "status",
            className: "p-3.5 bg-danger/10 border border-danger/35 rounded-[var(--radius-row)] flex items-start gap-2.5 text-danger",
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(TriangleAlert, { className: "w-4.5 h-4.5 shrink-0 mt-0.5" }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-0.5 text-xs", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "font-black", children: "يوم لا يُصام (العيد أو أيام التشريق)" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-[11px] text-text-secondary font-semibold leading-relaxed", children: "يحرم الصيام شرعاً في يومي العيد وأيام التشريق؛ تم إيقاف تسجيل الصيام لهذا اليوم." })
              ] })
            ]
          }
        ),
        !isForbiddenToday && !isFastingToday && cautionReasonToday && /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "div",
          {
            role: "status",
            className: "p-3.5 bg-gold/10 border border-gold/30 rounded-[var(--radius-row)] flex items-start gap-2.5 text-gold-text",
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(Info, { className: "w-4.5 h-4.5 shrink-0 mt-0.5" }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-0.5 text-xs", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "font-black", children: cautionReasonToday === "day_of_doubt" ? "تنبيه: يوم الشك (٣٠ شعبان)" : "تنبيه: إفراد يوم الجمعة بالصيام" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-[11px] text-text-secondary font-semibold leading-relaxed", children: cautionReasonToday === "day_of_doubt" ? "يُكره التطوع بصيام يوم الشك إلا لمن وافق عادةً كان يصومها أو كان عليه قضاء." : "يُكره إفراد الجمعة بالتطوع، ويُشرع صيامه مع الخميس أو السبت أو إذا كان قضاءً أو نافلة معتادة." })
              ] })
            ]
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col items-center justify-center py-4 bg-surface-raised rounded-[var(--radius-row)] border border-line", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "relative w-36 h-36 flex items-center justify-center", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("svg", { className: "absolute w-full h-full transform -rotate-90", viewBox: "0 0 100 100", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "circle",
                {
                  cx: "50",
                  cy: "50",
                  r: "44",
                  stroke: "rgba(163, 173, 179, 0.16)",
                  strokeWidth: "4",
                  fill: "transparent"
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "circle",
                {
                  cx: "50",
                  cy: "50",
                  r: "44",
                  stroke: isForbiddenToday ? "#f87171" : "#f59e0b",
                  strokeWidth: "4",
                  fill: "transparent",
                  strokeDasharray: "276.46",
                  strokeDashoffset: 276.46 - 276.46 * (countdown.percent ?? 0) / 100,
                  strokeLinecap: "round",
                  className: "transition-all duration-1000 ease-out"
                }
              )
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "text-center space-y-1", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[11px] text-text-muted font-bold block", children: isForbiddenToday ? "يوم فطر وعيد" : isFastingToday ? "أنت صائم اليوم" : "لم تسجل صياماً اليوم" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-2xl font-black font-mono tabular-nums tracking-widest text-text-primary leading-none", children: toArabicNumbers(countdown.timeStr) }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[11px] text-gold-text font-bold block", children: countdown.percent !== void 0 ? `اكتمل ${toArabicNumbers(Math.round(countdown.percent))}%` : "تتبع المسير" })
            ] })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-text-secondary mt-3 text-center px-4 font-semibold", children: countdown.label })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-2", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-text-muted font-bold", children: "تسجيل سريع لصيام اليوم:" }),
          isFastingToday ? /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "button",
            {
              type: "button",
              onClick: () => onToggleFastToday((todayLog == null ? void 0 : todayLog.fastType) || "Sunnah"),
              className: "w-full p-3.5 min-h-[44px] rounded-[var(--radius-row)] bg-danger/10 hover:bg-danger/20 text-danger border border-danger/30 flex items-center justify-center gap-2 text-xs sm:text-sm font-black cursor-pointer transition-all active:scale-98",
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(Trash2, { className: "w-4 h-4 shrink-0" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "إلغاء صيام اليوم" })
              ]
            }
          ) : /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-2 gap-2", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs(
              "button",
              {
                type: "button",
                disabled: isForbiddenToday,
                onClick: () => onToggleFastToday("Sunnah"),
                className: "p-3 min-h-[52px] rounded-[var(--radius-row)] bg-surface-raised hover:bg-surface-page text-accent-text border border-line hover:border-accent/40 text-center font-extrabold flex flex-col items-center justify-center gap-1 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed transition-all active:scale-95",
                children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(Sun, { className: "w-4.5 h-4.5 text-gold-text shrink-0" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs font-bold", children: "صيام نافلة (سنة)" })
                ]
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsxs(
              "button",
              {
                type: "button",
                disabled: isForbiddenToday,
                onClick: () => onToggleFastToday("Qada"),
                className: "p-3 min-h-[52px] rounded-[var(--radius-row)] bg-surface-raised hover:bg-surface-page text-gold-text border border-line hover:border-gold/40 text-center font-extrabold flex flex-col items-center justify-center gap-1 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed transition-all active:scale-95",
                children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(Moon, { className: "w-4.5 h-4.5 text-gold-text shrink-0" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs font-bold", children: "صيام قضاء رمضان" })
                ]
              }
            )
          ] })
        ] })
      ]
    }
  );
}
function FastingRecommendations({
  recommendations,
  fastingLogs,
  setFastingLogs,
  ramadanQada,
  setRamadanQada,
  hijriOffset,
  todayStr = formatDateKey(/* @__PURE__ */ new Date()),
  onNotify
}) {
  const handleToggleRecommended = (item) => {
    var _a;
    const dateKey = formatDateKey(item.date);
    const isLogged = Boolean((_a = fastingLogs[dateKey]) == null ? void 0 : _a.fasted);
    const res = setFasting(
      { fastingLogs, ramadanQada },
      dateKey,
      isLogged ? { fasted: false, todayStr } : {
        toggle: true,
        fastType: "Sunnah",
        hijriOffset,
        todayStr
      }
    );
    if (!res.ok) {
      onNotify == null ? void 0 : onNotify(res.message, "warning");
      return;
    }
    setFastingLogs(res.state.fastingLogs);
    setRamadanQada(res.state.ramadanQada);
  };
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-surface-card rounded-[var(--radius-card)] p-4 border border-line space-y-3.5 transition-colors duration-300 shadow-xs", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("h3", { className: "text-base font-black text-text-primary flex items-center gap-2", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Sparkles, { className: "w-5 h-5 text-gold-text shrink-0" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "مواعيد الصيام المستحبة القادمة" })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-text-muted", children: "أيام يسن ويستحب صيامها وفقاً للتقويم الهجري والميلادي القادم:" })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "space-y-2.5", children: recommendations.map((item, idx) => {
      var _a;
      const dateKey = formatDateKey(item.date);
      const isLogged = Boolean((_a = fastingLogs[dateKey]) == null ? void 0 : _a.fasted);
      const isFuture = dateKey > todayStr;
      return /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "div",
        {
          className: `p-3.5 rounded-[var(--radius-row)] border transition-all flex justify-between items-center gap-3 ${isLogged ? "bg-accent/10 border-accent/30" : "bg-surface-raised border-line"}`,
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1 min-w-0", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2 flex-wrap", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs font-black text-text-primary", children: item.name }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[11px] text-accent-text font-bold shrink-0", children: "· مستحب" })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-[11px] text-text-muted font-medium leading-relaxed", children: item.desc }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-[11px] text-gold-text font-bold", children: [
                "الموافق: ",
                toArabicNumbers(item.date.toLocaleDateString("ar-EG", { weekday: "long", day: "numeric", month: "long" }))
              ] })
            ] }),
            isFuture && !isLogged ? /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "px-3 py-1.5 rounded-[var(--radius-row)] bg-surface-card border border-line text-text-muted text-[11px] font-bold whitespace-nowrap shrink-0", children: "موعد قادم" }) : /* @__PURE__ */ jsxRuntimeExports.jsx(
              "button",
              {
                type: "button",
                onClick: () => handleToggleRecommended(item),
                className: `px-3 py-2 min-h-10 rounded-[var(--radius-row)] text-xs font-black transition-all cursor-pointer flex items-center gap-1 whitespace-nowrap shrink-0 ${isLogged ? "bg-accent text-white hover:opacity-90" : "bg-surface-card text-accent-text border border-accent/30 hover:bg-accent/10"}`,
                children: isLogged ? /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(Check, { className: "w-3.5 h-3.5 shrink-0" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "تم الصيام" })
                ] }) : /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "سجل صيام اليوم" })
              }
            )
          ]
        },
        idx
      );
    }) })
  ] });
}
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
function getRecommendedFasts(now, hijriOffset = 0) {
  const list = [];
  for (let i = 0; i < 14; i++) {
    const d = new Date(now);
    d.setDate(d.getDate() + i);
    const h = getHijriDate(d, hijriOffset);
    if (isForbiddenFastDay(h.day, h.month)) {
      continue;
    }
    const isRamadan = h.month === 9;
    if (!isRamadan) {
      const dayIdx = d.getDay();
      if (dayIdx === 1) {
        list.push({
          name: "صيام الإثنين",
          date: new Date(d),
          type: "Sunnah",
          desc: "سنة مؤكدة عن النبي ﷺ ترفع فيها الأعمال"
        });
      } else if (dayIdx === 4) {
        list.push({
          name: "صيام الخميس",
          date: new Date(d),
          type: "Sunnah",
          desc: "سنة مؤكدة عن النبي ﷺ ترفع فيها الأعمال"
        });
      }
      if (h.day === 13 || h.day === 14 || h.day === 15) {
        list.push({
          name: `الأيام البيض (${toArabicNumbers(h.day)} ${h.monthName})`,
          date: new Date(d),
          type: "Sunnah",
          desc: "صيامها كصيام الدهر كله كما ورد في السنّة"
        });
      }
    }
    if (h.monthName === "ذو الحجة" && h.day === 9) {
      list.push({
        name: "يوم عرفة",
        date: new Date(d),
        type: "Sunnah",
        desc: "يكفر السنة الماضية والسنة القابلة"
      });
    } else if (h.monthName === "محرم" && h.day === 10) {
      list.push({
        name: "يوم عاشوراء",
        date: new Date(d),
        type: "Sunnah",
        desc: "يكفر ذنوب السنة الماضية"
      });
    } else if (h.monthName === "محرم" && h.day === 9) {
      list.push({
        name: "تاسوعاء (9 محرم)",
        date: new Date(d),
        type: "Sunnah",
        desc: "مستحب صيامها مع عاشوراء لمخالفة أهل الكتاب"
      });
    }
  }
  const seenDates = /* @__PURE__ */ new Set();
  return list.filter((item) => {
    const dStr = formatDateKey(item.date);
    const key = `${dStr}-${item.name}`;
    if (seenDates.has(key)) return false;
    seenDates.add(key);
    return true;
  }).slice(0, 5);
}
function FastingManualEntryForm({
  customDate,
  setCustomDate,
  todayStr,
  hijriOffset,
  fastType,
  setFastType,
  note,
  setNote,
  onSubmit
}) {
  const [isOpen, setIsOpen] = reactExports.useState(false);
  const selectedDateObj = customDate ? getDateFromPrayerDay(customDate) : null;
  const isForbiddenDate = selectedDateObj !== null && getFastingDayClassification(selectedDateObj, hijriOffset) === "forbidden";
  const cautionReason = selectedDateObj !== null && !isForbiddenDate ? getFastingCautionReason(selectedDateObj, hijriOffset) : null;
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-surface-card rounded-[var(--radius-card)] p-4 border border-line transition-colors duration-300 shadow-xs", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs(
      "button",
      {
        type: "button",
        onClick: () => setIsOpen((prev) => !prev),
        "aria-expanded": isOpen,
        className: "w-full min-h-11 flex items-center justify-between gap-2 text-right cursor-pointer",
        children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2 min-w-0", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(CirclePlus, { className: "w-5 h-5 text-accent-text shrink-0" }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "text-sm sm:text-base font-black text-text-primary", children: "تسجيل يوم صيام سابق" }),
              !isOpen && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-[11px] text-text-muted font-medium truncate", children: "اضغط لإضافة صيام قضاء أو تطوع أو نذر من تاريخ سابق" })
            ] })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            ChevronDown,
            {
              className: `w-4.5 h-4.5 text-text-muted shrink-0 transition-transform duration-200 ${isOpen ? "rotate-180 text-accent-text" : ""}`
            }
          )
        ]
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsx(AnimatePresence, { initial: false, children: isOpen && /* @__PURE__ */ jsxRuntimeExports.jsx(
      motion.div,
      {
        initial: { height: 0, opacity: 0 },
        animate: { height: "auto", opacity: 1 },
        exit: { height: 0, opacity: 0 },
        transition: { duration: 0.22, ease: "easeInOut" },
        className: "overflow-hidden",
        children: /* @__PURE__ */ jsxRuntimeExports.jsxs("form", { onSubmit, className: "space-y-3 pt-3.5 mt-3 border-t border-line/60", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "text-[11px] text-text-muted font-bold block mb-1.5", children: "تاريخ الصيام:" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "input",
              {
                type: "date",
                value: customDate,
                max: todayStr,
                onChange: (e) => setCustomDate(e.target.value),
                className: "w-full p-2.5 min-h-10 bg-surface-raised border border-line rounded-[var(--radius-row)] text-xs text-text-primary focus:outline-none focus:ring-1 focus:ring-accent",
                required: true
              }
            )
          ] }),
          isForbiddenDate && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-3 bg-danger/10 border border-danger/35 rounded-[var(--radius-row)] flex items-center gap-2 text-xs font-bold text-danger", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(TriangleAlert, { className: "w-4 h-4 shrink-0" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "التاريخ المختار يصادف يوم عيد أو تشريق لا يجوز صيامه شرعاً." })
          ] }),
          !isForbiddenDate && cautionReason && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-3 bg-gold/10 border border-gold/30 rounded-[var(--radius-row)] flex items-center gap-2 text-xs font-bold text-gold-text", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Info, { className: "w-4 h-4 shrink-0" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: cautionReason === "day_of_doubt" ? "التاريخ المختار يوافق يوم الشك (٣٠ شعبان)." : "التاريخ المختار يوم جمعة؛ تأكد من عدم إفراده بالتطوع." })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-1 sm:grid-cols-2 gap-2.5", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "text-[11px] text-text-muted font-bold block mb-1.5", children: "نوع الصيام:" }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs(
                "select",
                {
                  value: fastType,
                  onChange: (e) => setFastType(e.target.value),
                  className: "w-full p-2.5 min-h-10 bg-surface-raised border border-line rounded-[var(--radius-row)] text-xs text-text-primary focus:outline-none focus:ring-1 focus:ring-accent cursor-pointer",
                  children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "Sunnah", className: "bg-surface-card text-text-primary", children: "سنة / تطوع" }),
                    /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "Qada", className: "bg-surface-card text-text-primary", children: "قضاء رمضان" }),
                    /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "Ramadan", className: "bg-surface-card text-text-primary", children: "رمضان الفريضة" }),
                    /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "Kaffarah", className: "bg-surface-card text-text-primary", children: "كفارة" }),
                    /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "Nazar", className: "bg-surface-card text-text-primary", children: "نذر" })
                  ]
                }
              )
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "text-[11px] text-text-muted font-bold block mb-1.5", children: "ملاحظة / سبب الصوم:" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "input",
                {
                  type: "text",
                  placeholder: "أيام البيض، كفارة يمين...",
                  value: note,
                  onChange: (e) => setNote(e.target.value),
                  className: "w-full p-2.5 min-h-10 bg-surface-raised border border-line rounded-[var(--radius-row)] text-xs text-text-primary placeholder:text-text-muted focus:outline-none focus:ring-1 focus:ring-accent"
                }
              )
            ] })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "button",
            {
              type: "submit",
              disabled: isForbiddenDate,
              className: "w-full py-2.5 min-h-11 bg-accent hover:opacity-90 disabled:opacity-45 disabled:cursor-not-allowed text-white rounded-[var(--radius-row)] text-xs sm:text-sm font-black shadow-xs cursor-pointer transition-all active:scale-98",
              children: "حفظ يوم الصيام في السجل المبارك"
            }
          )
        ] })
      }
    ) })
  ] });
}
function FastingHistoryLog({
  fastingLogsList,
  onDeleteLog
}) {
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-surface-card rounded-[var(--radius-card)] p-4 border border-line space-y-3.5 transition-colors duration-300 shadow-xs", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("h3", { className: "text-base font-black text-text-primary flex items-center gap-2", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(History, { className: "w-5 h-5 text-accent-text shrink-0" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "سجل صيامك التاريخي" })
    ] }),
    fastingLogsList.length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "text-center py-8 text-text-muted", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(Info, { className: "w-8 h-8 mx-auto mb-2 opacity-50" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs font-bold", children: "لا توجد أيام صيام مسجلة حتى الآن." }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-[11px] mt-1", children: "ابدأ بتسجيل صيام اليوم لتراه هنا!" })
    ] }) : /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "space-y-2 max-h-[260px] overflow-y-auto pe-1", children: [...fastingLogsList].sort((a, b) => b.date.localeCompare(a.date)).map((log) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
      "div",
      {
        className: "flex justify-between items-center p-3 bg-surface-raised border border-line rounded-[var(--radius-row)] gap-2",
        children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-0.5 min-w-0", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2 flex-wrap", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-xs font-extrabold text-text-primary", children: [
                log.fastType === "Sunnah" && "صيام نافلة (سنة)",
                log.fastType === "Qada" && "قضاء رمضان",
                log.fastType === "Ramadan" && "صيام رمضان الفريضة",
                log.fastType === "Kaffarah" && "صيام كفارة",
                log.fastType === "Nazar" && "صيام نذر"
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-[11px] font-bold text-text-muted font-mono", children: [
                "(",
                toArabicNumbers(log.date),
                ")"
              ] })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-[11px] text-text-muted font-semibold", children: [
              "الموافق للهجري: ",
              toArabicNumbers(log.hijriDate || "")
            ] }),
            log.reason && /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-[11px] text-gold-text font-medium", children: [
              "ملاحظة: ",
              log.reason
            ] })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "button",
            {
              type: "button",
              onClick: () => onDeleteLog(log.date),
              "aria-label": `حذف سجل صيام يوم ${toArabicNumbers(log.date)}`,
              className: "min-w-[36px] min-h-[36px] p-2 hover:bg-danger/15 rounded-lg text-danger cursor-pointer transition-colors flex items-center justify-center shrink-0",
              title: "حذف هذا السجل",
              children: /* @__PURE__ */ jsxRuntimeExports.jsx(Trash2, { className: "w-4 h-4" })
            }
          )
        ]
      },
      log.date
    )) })
  ] });
}
function FastingTracker({
  settings,
  fastingLogs,
  setFastingLogs,
  ramadanQada,
  setRamadanQada,
  onNavigateTab
}) {
  var _a, _b;
  const [now, setNow] = reactExports.useState(/* @__PURE__ */ new Date());
  const [fastType, setFastType] = reactExports.useState("Sunnah");
  const [customDate, setCustomDate] = reactExports.useState(formatDateKey(/* @__PURE__ */ new Date()));
  const [note, setNote] = reactExports.useState("");
  const [appModal, setAppModal] = reactExports.useState(null);
  reactExports.useEffect(() => {
    const timer = setInterval(() => {
      setNow(/* @__PURE__ */ new Date());
    }, 1e3);
    return () => clearInterval(timer);
  }, []);
  const todayStr = formatDateKey(now);
  const hijriToday = getHijriDate(now, settings.hijriOffset);
  const yesterday = new Date(now);
  yesterday.setDate(yesterday.getDate() - 1);
  const tomorrow = new Date(now);
  tomorrow.setDate(tomorrow.getDate() + 1);
  const isForbiddenToday = getFastingDayClassification(now, settings.hijriOffset) === "forbidden";
  const cautionReasonToday = getFastingCautionReason(now, settings.hijriOffset, {
    thursdayFasted: Boolean((_a = fastingLogs[formatDateKey(yesterday)]) == null ? void 0 : _a.fasted),
    saturdayFasted: Boolean((_b = fastingLogs[formatDateKey(tomorrow)]) == null ? void 0 : _b.fasted)
  });
  const tzOffset = getTimezoneOffsetForLocation(now, settings.timezoneId);
  const times = calculatePrayerTimes(
    now,
    settings.latitude,
    settings.longitude,
    tzOffset,
    settings.calcMethod,
    settings.madhab,
    settings.prayerOffsets || {}
  );
  const todayLog = fastingLogs[todayStr];
  const isFastingToday = (todayLog == null ? void 0 : todayLog.fasted) || false;
  const getFastingCountdown = () => {
    if (!times.Fajr || !times.Maghrib) return { label: "", timeStr: "" };
    const parseTimeToDate = (timeStr) => {
      if (!timeStr) return new Date(now);
      const totalMins = parseTimeToMinutes(timeStr);
      const d = new Date(now);
      d.setHours(Math.floor(totalMins / 60), totalMins % 60, 0, 0);
      return d;
    };
    const imsakTime = parseTimeToDate(times.Fajr);
    const iftarTime = parseTimeToDate(times.Maghrib);
    const imsakLimit = new Date(imsakTime.getTime() - 10 * 60 * 1e3);
    if (isFastingToday) {
      if (now < iftarTime && now >= imsakLimit) {
        const diffMs = iftarTime.getTime() - now.getTime();
        const hrs = Math.floor(diffMs / (3600 * 1e3));
        const mins = Math.floor(diffMs % (3600 * 1e3) / (60 * 1e3));
        const secs = Math.floor(diffMs % (60 * 1e3) / 1e3);
        return {
          label: "الوقت المتبقي للإفطار (صلاة المغرب)",
          timeStr: toArabicNumbers(`${hrs.toString().padStart(2, "0")}:${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`),
          percent: Math.max(0, Math.min(100, 100 - diffMs / (iftarTime.getTime() - imsakLimit.getTime()) * 100))
        };
      } else if (now >= iftarTime) {
        return {
          label: "تقبل الله صيامكم! ذهب الظمأ وابتلت العروق",
          timeStr: toArabicNumbers("00:00:00"),
          percent: 100
        };
      } else {
        const diffMs = imsakLimit.getTime() - now.getTime();
        const hrs = Math.floor(diffMs / (3600 * 1e3));
        const mins = Math.floor(diffMs % (3600 * 1e3) / (60 * 1e3));
        const secs = Math.floor(diffMs % (60 * 1e3) / 1e3);
        return {
          label: "الوقت المتبقي لبدء الصيام (الإمساك)",
          timeStr: toArabicNumbers(`${hrs.toString().padStart(2, "0")}:${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`),
          percent: 0
        };
      }
    } else {
      let nextImsak = new Date(imsakLimit);
      if (now >= imsakLimit) {
        nextImsak.setDate(nextImsak.getDate() + 1);
      }
      const diffMs = nextImsak.getTime() - now.getTime();
      const hrs = Math.floor(diffMs / (3600 * 1e3));
      const mins = Math.floor(diffMs % (3600 * 1e3) / (60 * 1e3));
      const secs = Math.floor(diffMs % (60 * 1e3) / 1e3);
      return {
        label: "الوقت المتبقي للإمساك التالي",
        timeStr: toArabicNumbers(`${hrs.toString().padStart(2, "0")}:${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`),
        percent: 0
      };
    }
  };
  const countdown = getFastingCountdown();
  const handleToggleFastToday = (type) => {
    const res = setFasting(
      { fastingLogs, ramadanQada },
      todayStr,
      {
        toggle: true,
        fastType: type,
        hijriOffset: settings.hijriOffset,
        todayStr
      }
    );
    if (!res.ok) {
      setAppModal({ message: res.message, variant: "warning" });
      return;
    }
    setFastingLogs(res.state.fastingLogs);
    setRamadanQada(res.state.ramadanQada);
  };
  const handleAddPastFast = (e) => {
    e.preventDefault();
    if (!customDate) return;
    const res = setFasting(
      { fastingLogs, ramadanQada },
      customDate,
      {
        fasted: true,
        fastType,
        reason: note || void 0,
        hijriOffset: settings.hijriOffset,
        todayStr
      }
    );
    if (!res.ok) {
      setAppModal({ message: res.message, variant: "warning" });
      return;
    }
    setFastingLogs(res.state.fastingLogs);
    setRamadanQada(res.state.ramadanQada);
    setNote("");
    setAppModal({ message: "تم تسجيل يوم الصيام بنجاح! تقبل الله طاعاتكم.", variant: "success" });
  };
  const handleDeleteLog = (dateStr) => {
    if (!fastingLogs[dateStr]) return;
    const res = setFasting(
      { fastingLogs, ramadanQada },
      dateStr,
      {
        fasted: false,
        todayStr
      }
    );
    if (!res.ok) return;
    setFastingLogs(res.state.fastingLogs);
    setRamadanQada(res.state.ramadanQada);
  };
  const recommendations = getRecommendedFasts(now, settings.hijriOffset);
  const fastingLogsList = Object.values(fastingLogs).filter((l) => l.fasted);
  const totalFastedDays = fastingLogsList.length;
  const sunnahFasted = fastingLogsList.filter((l) => l.fastType === "Sunnah").length;
  const qadaFasted = fastingLogsList.filter((l) => l.fastType === "Qada").length;
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { id: "fasting-tracker-root", className: "space-y-4 text-right pb-10", dir: "rtl", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      FastingHeroBanner,
      {
        hijriToday,
        totalFastedDays,
        sunnahFasted,
        qadaFasted,
        ramadanQada,
        setRamadanQada
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      FastingMoonSynergy,
      {
        hijriToday,
        onNavigateTab
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      FastingTodayCountdown,
      {
        isFastingToday,
        todayLog,
        countdown,
        isForbiddenToday,
        cautionReasonToday,
        onToggleFastToday: handleToggleFastToday
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      FastingRecommendations,
      {
        recommendations,
        fastingLogs,
        setFastingLogs,
        ramadanQada,
        setRamadanQada,
        hijriOffset: settings.hijriOffset,
        todayStr,
        onNotify: (message, variant) => setAppModal({ message, variant })
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      FastingManualEntryForm,
      {
        customDate,
        setCustomDate,
        todayStr,
        hijriOffset: settings.hijriOffset,
        fastType,
        setFastType,
        note,
        setNote,
        onSubmit: handleAddPastFast
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      FastingHistoryLog,
      {
        fastingLogsList,
        onDeleteLog: handleDeleteLog
      }
    ),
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
  FastingTracker as default
};
