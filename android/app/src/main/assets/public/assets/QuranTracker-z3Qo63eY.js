import { r as reactExports, j as jsxRuntimeExports, a as Sparkles, X, s as Check, a8 as Copy, a_ as Share2, t as BookOpen, P as Plus, a$ as Scale, aL as RotateCw, f as RotateCcw, J as CircleCheck, K as Circle, G as ChevronDown, ay as Trash2, at as BookmarkCheck, w as Calendar, b0 as Target, b1 as Book, H as Heart, ad as SlidersVertical, b2 as CirclePlus, au as Award, q as AnimatePresence, p as motion } from "./vendor-core-QUfwNuuy.js";
import { S as SURAHS_LIST, t as toArabicNumbers, J as JUZ_NAMES, s as safeUUID, f as formatArabicDayCount, a as formatDateKey, g as getHijriDate, A as AdaptiveKhatmaCalculator, b as addQuranPages, d as darkMosqueImg, c as safeGetJSON, e as safeSetJSON } from "./index-xYdAOnAt.js";
import { c as confetti } from "./vendor-utils-CcsmJSab.js";
import "./vendor-libs-DdQOCVbi.js";
import "./vendor-capacitor-yPE3jE13.js";
const VerseCardMaker = ({
  initialConfig,
  onClose
}) => {
  const [surahNumber, setSurahNumber] = reactExports.useState((initialConfig == null ? void 0 : initialConfig.surahNumber) || 1);
  const [ayahNumber, setAyahNumber] = reactExports.useState((initialConfig == null ? void 0 : initialConfig.ayahNumber) || 1);
  const [ayahText, setAyahText] = reactExports.useState(
    (initialConfig == null ? void 0 : initialConfig.ayahText) || "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ"
  );
  const [theme, setTheme] = reactExports.useState(
    (initialConfig == null ? void 0 : initialConfig.theme) || "green_gradient"
  );
  const [fontSize, setFontSize] = reactExports.useState((initialConfig == null ? void 0 : initialConfig.fontSize) || 20);
  const [copied, setCopied] = reactExports.useState(false);
  const cardRef = reactExports.useRef(null);
  const currentSurah = SURAHS_LIST.find((s) => s.number === surahNumber) || SURAHS_LIST[0];
  const themeStyles = {
    green_gradient: {
      card: "bg-gradient-to-br from-emerald-800 via-teal-900 to-zinc-950 text-white border-emerald-500/30",
      badge: "bg-emerald-500/20 text-emerald-300 border-emerald-500/30",
      text: "text-amber-100"
    },
    cream_light: {
      card: "bg-[#faf6ee] text-zinc-800 border-amber-300/40 shadow-md",
      badge: "bg-amber-100 text-amber-800 border-amber-300/60",
      text: "text-zinc-800"
    },
    dark_elegant: {
      card: "bg-[#0f141c] text-white border-white/10 shadow-2xl",
      badge: "bg-white/10 text-amber-300 border-white/15",
      text: "text-zinc-100"
    },
    cyan_gold: {
      card: "bg-gradient-to-br from-cyan-950 via-zinc-900 to-amber-950/80 text-white border-cyan-500/30",
      badge: "bg-cyan-500/20 text-cyan-300 border-cyan-500/30",
      text: "text-amber-200"
    }
  }[theme];
  const handleCopyText = async () => {
    const textToCopy = `﴿ ${ayahText} ﴾ [سورة ${currentSurah.name}: ${ayahNumber}]`;
    try {
      await navigator.clipboard.writeText(textToCopy);
      setCopied(true);
      setTimeout(() => setCopied(false), 2e3);
    } catch {
    }
  };
  const handleShare = async () => {
    const shareText = `﴿ ${ayahText} ﴾ [سورة ${currentSurah.name}: ${ayahNumber}]
تطبيق هِمَّتِي`;
    if (navigator.share) {
      try {
        await navigator.share({
          title: `آية من سورة ${currentSurah.name}`,
          text: shareText
        });
      } catch {
        handleCopyText();
      }
    } else {
      handleCopyText();
    }
  };
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-4 text-right", dir: "rtl", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between border-b border-line pb-3", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Sparkles, { className: "w-5 h-5 text-gold-text" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "text-base font-black text-text-primary", children: "صانع بطاقات الآيات القرآنية" })
      ] }),
      onClose && /* @__PURE__ */ jsxRuntimeExports.jsx(
        "button",
        {
          type: "button",
          onClick: onClose,
          "aria-label": "إغلاق",
          className: "p-1.5 rounded-[var(--radius-row)] hover:bg-surface-raised text-text-muted hover:text-text-primary transition-colors cursor-pointer",
          children: /* @__PURE__ */ jsxRuntimeExports.jsx(X, { className: "w-4 h-4" })
        }
      )
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs(
      "div",
      {
        ref: cardRef,
        className: `p-6 sm:p-8 rounded-[var(--radius-card)] border relative overflow-hidden transition-all duration-300 flex flex-col items-center justify-center text-center gap-4 ${themeStyles.card}`,
        children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "absolute inset-0 opacity-10 bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:16px_16px] pointer-events-none" }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: `px-3 py-1 rounded-[var(--radius-row)] text-xs font-black border z-10 ${themeStyles.badge}`, children: [
            "سورة ",
            currentSurah.name,
            " • الآية ",
            toArabicNumbers(ayahNumber)
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "p",
            {
              className: `font-amiri font-bold leading-loose z-10 max-w-md ${themeStyles.text}`,
              style: { fontSize: `${fontSize}px` },
              children: [
                "﴿ ",
                ayahText,
                " ﴾"
              ]
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[10px] font-bold opacity-60 z-10", children: "هِمَّتِي • رفيقك الإيماني اليومي" })
        ]
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-3 pt-2", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-2 gap-2", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "text-xs font-bold text-text-secondary block mb-1", children: "السورة:" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "select",
            {
              value: surahNumber,
              onChange: (e) => setSurahNumber(parseInt(e.target.value, 10)),
              className: "w-full bg-surface-raised border border-line rounded-[var(--radius-row)] p-2 text-xs font-bold text-text-primary focus:outline-none focus:border-accent",
              children: SURAHS_LIST.map((s) => /* @__PURE__ */ jsxRuntimeExports.jsxs("option", { value: s.number, children: [
                toArabicNumbers(s.number),
                ". سورة ",
                s.name
              ] }, s.number))
            }
          )
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "text-xs font-bold text-text-secondary block mb-1", children: "رقم الآية:" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "input",
            {
              type: "text",
              value: ayahNumber,
              onChange: (e) => setAyahNumber(e.target.value),
              className: "w-full bg-surface-raised border border-line rounded-[var(--radius-row)] p-2 text-xs font-bold text-text-primary text-center focus:outline-none focus:border-accent"
            }
          )
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "text-xs font-bold text-text-secondary block mb-1", children: "نص الآية الكريمة:" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "textarea",
          {
            rows: 2,
            value: ayahText,
            onChange: (e) => setAyahText(e.target.value),
            className: "w-full bg-surface-raised border border-line rounded-[var(--radius-row)] p-2.5 text-xs font-bold text-text-primary leading-relaxed font-amiri focus:outline-none focus:border-accent"
          }
        )
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "text-xs font-bold text-text-secondary block mb-1", children: "سمة التصميم:" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "grid grid-cols-4 gap-2", children: [
          { id: "green_gradient", name: "زمردي" },
          { id: "cream_light", name: "ورقي" },
          { id: "dark_elegant", name: "ليلي" },
          { id: "cyan_gold", name: "سماوي" }
        ].map((t) => /* @__PURE__ */ jsxRuntimeExports.jsx(
          "button",
          {
            type: "button",
            onClick: () => setTheme(t.id),
            className: `py-1.5 rounded-[var(--radius-row)] text-xs font-bold border transition-all cursor-pointer ${theme === t.id ? "border-accent bg-accent/15 text-accent-text font-black" : "border-line bg-surface-raised text-text-secondary hover:text-text-primary"}`,
            children: t.name
          },
          t.id
        )) })
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between pt-3 border-t border-line", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-1.5", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "button",
          {
            type: "button",
            onClick: () => setFontSize((prev) => Math.max(16, prev - 2)),
            className: "px-2.5 py-2 rounded-[var(--radius-row)] bg-surface-raised border border-line text-text-primary text-xs font-bold cursor-pointer hover:bg-surface-page transition-colors",
            title: "تصغير الخط",
            children: "A-"
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "button",
          {
            type: "button",
            onClick: () => setFontSize((prev) => Math.min(32, prev + 2)),
            className: "px-2.5 py-2 rounded-[var(--radius-row)] bg-surface-raised border border-line text-text-primary text-xs font-bold cursor-pointer hover:bg-surface-page transition-colors",
            title: "تكبير الخط",
            children: "A+"
          }
        )
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "button",
          {
            type: "button",
            onClick: handleCopyText,
            className: "px-3.5 py-2 rounded-[var(--radius-row)] bg-surface-raised hover:bg-surface-page border border-line text-text-primary font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer",
            children: [
              copied ? /* @__PURE__ */ jsxRuntimeExports.jsx(Check, { className: "w-3.5 h-3.5 text-accent-text" }) : /* @__PURE__ */ jsxRuntimeExports.jsx(Copy, { className: "w-3.5 h-3.5" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: copied ? "تم النسخ" : "نسخ النص" })
            ]
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "button",
          {
            type: "button",
            onClick: handleShare,
            className: "px-4 py-2 rounded-[var(--radius-row)] bg-accent hover:bg-accent/90 text-white font-black text-xs flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer",
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(Share2, { className: "w-3.5 h-3.5" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "مشاركة البطاقة" })
            ]
          }
        )
      ] })
    ] })
  ] });
};
const JuzDetailModal = ({
  selectedJuzDetail,
  onClose,
  onToggleStatus,
  onLogReview
}) => {
  const isMemorized = selectedJuzDetail.status === "memorized";
  const juzName = JUZ_NAMES[selectedJuzDetail.juzNumber - 1] || "";
  return /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4", children: /* @__PURE__ */ jsxRuntimeExports.jsxs(
    "div",
    {
      role: "dialog",
      "aria-modal": "true",
      "aria-labelledby": "juz-detail-title",
      className: "bg-surface-card border border-line rounded-[var(--radius-card)] w-full max-w-sm p-5 space-y-4 shadow-xl",
      children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between pb-2 border-b border-line", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-8 h-8 rounded-[var(--radius-row)] bg-accent/15 text-accent-text flex items-center justify-center shrink-0", children: /* @__PURE__ */ jsxRuntimeExports.jsx(BookOpen, { className: "w-4 h-4" }) }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("h3", { id: "juz-detail-title", className: "font-bold text-base text-text-primary", children: [
              "تفاصيل الجزء ",
              toArabicNumbers(selectedJuzDetail.juzNumber)
            ] })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "button",
            {
              type: "button",
              onClick: onClose,
              "aria-label": "إغلاق تفاصيل الجزء",
              className: "p-1 rounded-full text-text-muted hover:text-text-primary cursor-pointer transition-colors",
              children: /* @__PURE__ */ jsxRuntimeExports.jsx(X, { className: "w-5 h-5" })
            }
          )
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "text-xs text-text-secondary font-medium", children: [
          "مطلع الجزء: ",
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-bold text-text-primary", children: juzName })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-3 bg-surface-raised p-3.5 rounded-[var(--radius-row)] border border-line text-xs", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between gap-2", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-text-secondary", children: "حالة الحفظ:" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "button",
              {
                type: "button",
                onClick: onToggleStatus,
                "aria-label": isMemorized ? "تعليم الجزء كغير محفوظ" : "تعليم الجزء كمحفوظ",
                className: `px-3 py-1.5 rounded-[var(--radius-row)] font-bold cursor-pointer transition-all inline-flex items-center gap-1.5 ${isMemorized ? "bg-accent text-white" : "bg-surface-card border border-line text-text-secondary hover:text-text-primary"}`,
                children: isMemorized ? /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(Check, { className: "w-3.5 h-3.5" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "محفوظ" })
                ] }) : /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(Plus, { className: "w-3.5 h-3.5" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "تعليم كمحفوظ" })
                ] })
              }
            )
          ] }),
          isMemorized && /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between pt-2 border-t border-line", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-text-secondary", children: "آخر مراجعة:" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-bold text-text-primary", children: selectedJuzDetail.lastReviewedDate || selectedJuzDetail.memorizedDate || "لم تسجل" })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "pt-2", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "font-semibold mb-2 text-text-primary", children: "سجل مراجعة الجزء الآن وقَيّم الحفظ:" }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-3 gap-1.5", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs(
                  "button",
                  {
                    type: "button",
                    onClick: () => onLogReview("excellent"),
                    "aria-label": "تقييم الحفظ ممتاز",
                    className: "py-2 px-1 bg-accent/15 hover:bg-accent/25 text-accent-text border border-accent/25 font-bold rounded-[var(--radius-row)] text-[11px] cursor-pointer inline-flex items-center justify-center gap-1 transition-colors",
                    children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsx(Sparkles, { className: "w-3 h-3 shrink-0" }),
                      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "ممتاز" })
                    ]
                  }
                ),
                /* @__PURE__ */ jsxRuntimeExports.jsxs(
                  "button",
                  {
                    type: "button",
                    onClick: () => onLogReview("medium"),
                    "aria-label": "تقييم الحفظ متوسط",
                    className: "py-2 px-1 bg-gold/15 hover:bg-gold/25 text-gold-text border border-gold/30 font-bold rounded-[var(--radius-row)] text-[11px] cursor-pointer inline-flex items-center justify-center gap-1 transition-colors",
                    children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsx(Scale, { className: "w-3 h-3 shrink-0" }),
                      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "متوسط" })
                    ]
                  }
                ),
                /* @__PURE__ */ jsxRuntimeExports.jsxs(
                  "button",
                  {
                    type: "button",
                    onClick: () => onLogReview("needs_repeat"),
                    "aria-label": "تقييم الحفظ يحتاج تكرار قريب",
                    className: "py-2 px-1 bg-danger/10 hover:bg-danger/20 text-danger border border-danger/25 font-bold rounded-[var(--radius-row)] text-[11px] cursor-pointer inline-flex items-center justify-center gap-1 transition-colors",
                    children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsx(RotateCw, { className: "w-3 h-3 shrink-0" }),
                      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "تكرار قريب" })
                    ]
                  }
                )
              ] })
            ] })
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "button",
          {
            type: "button",
            onClick: onClose,
            "aria-label": "إغلاق",
            className: "w-full py-2.5 bg-surface-raised hover:bg-surface-page text-text-secondary border border-line font-bold rounded-[var(--radius-row)] text-xs cursor-pointer transition-colors",
            children: "إغلاق"
          }
        )
      ]
    }
  ) });
};
const AddRoutineModal = ({
  todayStr,
  onClose,
  onSave,
  onOpenCardMaker
}) => {
  var _a;
  const [type, setType] = reactExports.useState("memorize");
  const [unitType, setUnitType] = reactExports.useState("pages");
  const [unitValue, setUnitValue] = reactExports.useState(1);
  const [selectedSurah, setSelectedSurah] = reactExports.useState(((_a = SURAHS_LIST[0]) == null ? void 0 : _a.name) || "الفاتحة");
  const [reminderTime, setReminderTime] = reactExports.useState("06:30");
  const [notificationEnabled] = reactExports.useState(true);
  const handleSubmit = (e) => {
    e.preventDefault();
    const newRoutine = {
      id: safeUUID(),
      type,
      unitType,
      unitValue: Math.max(1, unitValue),
      surahOrJuz: selectedSurah,
      reminderDays: [0, 1, 2, 3, 4, 5, 6],
      reminderTime,
      notificationEnabled,
      createdAt: todayStr
    };
    onSave(newRoutine);
  };
  return /* @__PURE__ */ jsxRuntimeExports.jsx(
    "div",
    {
      className: "fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 overflow-y-auto",
      dir: "rtl",
      children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-surface-card border border-line rounded-[var(--radius-card)] w-full max-w-md p-5 shadow-xl my-auto space-y-4", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between border-b border-line pb-3", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(BookOpen, { className: "w-5 h-5 text-accent-text" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "text-base font-black text-text-primary", children: "إضافة ورد حفظ أو مراجعة" })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "button",
            {
              type: "button",
              onClick: onClose,
              "aria-label": "إغلاق",
              className: "p-1.5 rounded-[var(--radius-row)] hover:bg-surface-raised text-text-muted hover:text-text-primary transition-colors cursor-pointer",
              children: /* @__PURE__ */ jsxRuntimeExports.jsx(X, { className: "w-4 h-4" })
            }
          )
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("form", { onSubmit: handleSubmit, className: "space-y-4 text-right", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "text-xs font-bold text-text-secondary block", children: "نوع الورد:" }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-2 gap-2 p-1 bg-surface-raised border border-line rounded-[var(--radius-row)]", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs(
                "button",
                {
                  type: "button",
                  onClick: () => setType("memorize"),
                  className: `py-2 rounded-[var(--radius-row)] text-xs font-black transition-all cursor-pointer flex items-center justify-center gap-1.5 ${type === "memorize" ? "bg-surface-card text-accent-text shadow-xs border border-accent/25" : "text-text-muted hover:text-text-secondary"}`,
                  children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx(Sparkles, { className: "w-3.5 h-3.5" }),
                    /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "حفظ جديد" })
                  ]
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsxs(
                "button",
                {
                  type: "button",
                  onClick: () => setType("review"),
                  className: `py-2 rounded-[var(--radius-row)] text-xs font-black transition-all cursor-pointer flex items-center justify-center gap-1.5 ${type === "review" ? "bg-surface-card text-info shadow-xs border border-info/25" : "text-text-muted hover:text-text-secondary"}`,
                  children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx(RotateCcw, { className: "w-3.5 h-3.5" }),
                    /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "تثبيت ومراجعة" })
                  ]
                }
              )
            ] })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "text-xs font-bold text-text-secondary block", children: "السورة الكريمة:" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "select",
              {
                value: selectedSurah,
                onChange: (e) => setSelectedSurah(e.target.value),
                className: "w-full bg-surface-raised border border-line rounded-[var(--radius-row)] p-2.5 text-xs font-bold text-text-primary focus:outline-none focus:border-accent",
                children: SURAHS_LIST.map((s) => /* @__PURE__ */ jsxRuntimeExports.jsxs("option", { value: s.name, children: [
                  "سورة ",
                  s.name,
                  " (",
                  s.versesCount || s.numberOfAyahs,
                  " آية)"
                ] }, s.number))
              }
            )
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-2 gap-3", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "text-xs font-bold text-text-secondary block", children: "الوحدة:" }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs(
                "select",
                {
                  value: unitType,
                  onChange: (e) => setUnitType(e.target.value),
                  className: "w-full bg-surface-raised border border-line rounded-[var(--radius-row)] p-2.5 text-xs font-bold text-text-primary focus:outline-none focus:border-accent",
                  children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "pages", children: "صفحات" }),
                    /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "verses", children: "آيات" }),
                    /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "juz", children: "أجزاء" })
                  ]
                }
              )
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "text-xs font-bold text-text-secondary block", children: "الكمية اليومية:" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "input",
                {
                  type: "number",
                  min: "1",
                  max: "50",
                  value: unitValue,
                  onChange: (e) => setUnitValue(parseInt(e.target.value, 10) || 1),
                  className: "w-full bg-surface-raised border border-line rounded-[var(--radius-row)] p-2.5 text-xs font-bold text-text-primary text-center focus:outline-none focus:border-accent"
                }
              )
            ] })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "text-xs font-bold text-text-secondary block", children: "موعد التذكير اليومي:" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "input",
              {
                type: "time",
                value: reminderTime,
                onChange: (e) => setReminderTime(e.target.value),
                className: "w-full bg-surface-raised border border-line rounded-[var(--radius-row)] p-2.5 text-xs font-bold text-text-primary text-center focus:outline-none focus:border-accent"
              }
            )
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between pt-2", children: [
            onOpenCardMaker && /* @__PURE__ */ jsxRuntimeExports.jsxs(
              "button",
              {
                type: "button",
                onClick: onOpenCardMaker,
                className: "text-xs font-bold text-accent-text hover:underline flex items-center gap-1 cursor-pointer",
                children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(Sparkles, { className: "w-3.5 h-3.5" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "تصميم بطاقة آية" })
                ]
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2 ms-auto", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "button",
                {
                  type: "button",
                  onClick: onClose,
                  className: "px-4 py-2 rounded-[var(--radius-row)] text-xs font-bold text-text-secondary bg-surface-raised hover:bg-surface-page border border-line transition-colors cursor-pointer",
                  children: "إلغاء"
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "button",
                {
                  type: "submit",
                  className: "px-5 py-2 rounded-[var(--radius-row)] text-xs font-black bg-accent hover:bg-accent/90 text-white shadow-xs transition-colors cursor-pointer",
                  children: "حفظ الورد"
                }
              )
            ] })
          ] })
        ] })
      ] })
    }
  );
};
const DailyQuickMemorizationCard = ({
  hasMemorizedToday,
  hasReviewedToday,
  onToggleDailyMemorize,
  onToggleDailyReview
}) => {
  const today = /* @__PURE__ */ new Date();
  const dateStr = `${toArabicNumbers(today.getDate())} ${today.toLocaleDateString("ar-EG", { month: "short" })}`;
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-4 sm:p-5 bg-surface-card rounded-[var(--radius-card)] shadow-sm border border-line space-y-3", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between gap-2", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2 min-w-0", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-8 h-8 rounded-[var(--radius-row)] bg-accent/15 text-gold-text flex items-center justify-center shrink-0", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Sparkles, { className: "w-4 h-4", "aria-hidden": "true" }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "font-bold text-sm sm:text-base text-text-primary truncate", children: "إنجاز الحفظ والمراجعة اليومي" })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs text-text-muted font-medium shrink-0", children: dateStr })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-2 gap-3", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "button",
        {
          type: "button",
          onClick: onToggleDailyMemorize,
          className: `p-3 rounded-[var(--radius-row)] flex items-center justify-between gap-2 transition-all cursor-pointer border ${hasMemorizedToday ? "bg-accent/15 border-accent/40 text-text-primary shadow-xs" : "bg-surface-raised border-line text-text-secondary hover:bg-surface-page"}`,
          "aria-label": hasMemorizedToday ? "إلغاء حفظ اليوم" : "تسجيل حفظ اليوم",
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs font-bold", children: "حفظت جديد اليوم؟" }),
            hasMemorizedToday ? /* @__PURE__ */ jsxRuntimeExports.jsx(CircleCheck, { className: "w-5 h-5 text-accent-text shrink-0", "aria-hidden": "true" }) : /* @__PURE__ */ jsxRuntimeExports.jsx(Circle, { className: "w-5 h-5 text-text-muted shrink-0", "aria-hidden": "true" })
          ]
        }
      ),
      /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "button",
        {
          type: "button",
          onClick: onToggleDailyReview,
          className: `p-3 rounded-[var(--radius-row)] flex items-center justify-between gap-2 transition-all cursor-pointer border ${hasReviewedToday ? "bg-info/15 border-info/40 text-text-primary shadow-xs" : "bg-surface-raised border-line text-text-secondary hover:bg-surface-page"}`,
          "aria-label": hasReviewedToday ? "إلغاء مراجعة اليوم" : "تسجيل مراجعة اليوم",
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs font-bold", children: "راجعت اليوم؟" }),
            hasReviewedToday ? /* @__PURE__ */ jsxRuntimeExports.jsx(CircleCheck, { className: "w-5 h-5 text-info shrink-0", "aria-hidden": "true" }) : /* @__PURE__ */ jsxRuntimeExports.jsx(Circle, { className: "w-5 h-5 text-text-muted shrink-0", "aria-hidden": "true" })
          ]
        }
      )
    ] })
  ] });
};
const SpacedReviewAlert = ({
  topSuggestion,
  onLogReview
}) => {
  if (!topSuggestion) return null;
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(
    "div",
    {
      role: "region",
      "aria-label": "تنبيه المراجعة الذكية المتباعدة",
      className: "p-3.5 bg-gold/10 border border-gold/30 rounded-[var(--radius-row)] text-text-primary flex items-center justify-between gap-3",
      children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2.5 min-w-0", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-8 h-8 rounded-[var(--radius-row)] bg-gold/15 text-gold-text flex items-center justify-center shrink-0", children: /* @__PURE__ */ jsxRuntimeExports.jsx(RotateCcw, { className: "w-4 h-4", "aria-hidden": "true" }) }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "text-xs font-medium truncate", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-bold text-gold-text", children: "اقتراح المراجعة: " }),
            "الجزء ",
            toArabicNumbers(topSuggestion.juz.juzNumber),
            " (منذ",
            " ",
            formatArabicDayCount(topSuggestion.daysSince),
            " دون مراجعة)"
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "button",
          {
            type: "button",
            onClick: () => onLogReview(topSuggestion.juz.juzNumber),
            className: "px-3 py-1.5 bg-gold/20 hover:bg-gold/30 text-gold-text border border-gold/40 text-xs font-bold rounded-[var(--radius-row)] transition-all shrink-0 cursor-pointer whitespace-nowrap",
            "aria-label": `تسجيل مراجعة سريعة للجزء ${toArabicNumbers(topSuggestion.juz.juzNumber)}`,
            children: "سجّل مراجعة سريعة"
          }
        )
      ]
    }
  );
};
function ExpandableCard({
  title,
  subtitle,
  icon,
  defaultExpanded = false,
  headerAction,
  children,
  className = ""
}) {
  const [isExpanded, setIsExpanded] = reactExports.useState(defaultExpanded);
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(
    "div",
    {
      className: `bg-surface-card border border-line rounded-[var(--radius-card)] transition-all duration-300 overflow-hidden shadow-sm ${className}`,
      children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "div",
          {
            onClick: () => setIsExpanded(!isExpanded),
            className: "p-4 flex items-center justify-between cursor-pointer hover:bg-surface-raised/60 transition-colors select-none",
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-3 min-w-0 flex-1", children: [
                icon && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-9 h-9 rounded-[var(--radius-row)] bg-accent/15 text-accent-text flex items-center justify-center shrink-0", children: icon }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0 flex-1", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "font-bold text-sm sm:text-base text-text-primary truncate", children: title }),
                  subtitle && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-xs text-text-muted mt-0.5 truncate", children: subtitle })
                ] })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2 shrink-0 me-1", children: [
                headerAction && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { onClick: (e) => e.stopPropagation(), children: headerAction }),
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "div",
                  {
                    className: `p-1.5 rounded-full text-text-muted hover:text-text-primary transition-transform duration-300 ${isExpanded ? "rotate-180 bg-surface-raised" : ""}`,
                    children: /* @__PURE__ */ jsxRuntimeExports.jsx(ChevronDown, { className: "w-4 h-4" })
                  }
                )
              ] })
            ]
          }
        ),
        isExpanded && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "px-4 pb-4 pt-1 border-t border-line", children })
      ]
    }
  );
}
const MemorizationMapGrid = ({
  juzProgressList,
  memorizedJuzCount,
  onSelectJuz
}) => {
  return /* @__PURE__ */ jsxRuntimeExports.jsx(
    ExpandableCard,
    {
      defaultExpanded: true,
      title: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between gap-2 w-full", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "خريطة الحفظ" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-xs font-bold text-accent-text shrink-0", children: [
          toArabicNumbers(memorizedJuzCount),
          " / ٣٠ جزء"
        ] })
      ] }),
      subtitle: "تابع حفظ الأجزاء وتواريخ المراجعة",
      icon: /* @__PURE__ */ jsxRuntimeExports.jsx(BookOpen, { className: "w-5 h-5", "aria-hidden": "true" }),
      children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-3 pt-2", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-center gap-4 text-[11px] text-text-muted", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "flex items-center gap-1.5", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "w-2.5 h-2.5 rounded-xs bg-accent inline-block", "aria-hidden": "true" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "محفوظ ومُراجَع" })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "flex items-center gap-1.5", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "w-2.5 h-2.5 rounded-xs bg-gold inline-block", "aria-hidden": "true" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "محتاج مراجعة" })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "flex items-center gap-1.5", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "w-2.5 h-2.5 rounded-xs bg-surface-raised border border-line inline-block", "aria-hidden": "true" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "غير محفوظ" })
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "div",
          {
            role: "grid",
            "aria-label": "خريطة حفظ أجزاء القرآن الكريم الثلاثين",
            className: "grid grid-cols-6 sm:grid-cols-10 gap-2",
            children: Array.from({ length: 30 }, (_, i) => i + 1).map((num) => {
              const jp = juzProgressList.find((j) => j.juzNumber === num);
              const isMemorized = (jp == null ? void 0 : jp.status) === "memorized";
              const today = /* @__PURE__ */ new Date();
              const lastReview = (jp == null ? void 0 : jp.lastReviewedDate) ? new Date(jp.lastReviewedDate) : (jp == null ? void 0 : jp.memorizedDate) ? new Date(jp.memorizedDate) : null;
              const daysSince = lastReview ? Math.floor((today.getTime() - lastReview.getTime()) / (1e3 * 3600 * 24)) : 999;
              const needsReview = isMemorized && daysSince >= 30;
              let bgClass = "bg-surface-raised text-text-secondary border-line hover:bg-surface-page";
              if (isMemorized) {
                if (needsReview) {
                  bgClass = "bg-gold/20 text-gold-text border-gold/50 shadow-xs";
                } else {
                  bgClass = "bg-accent text-white border-accent shadow-xs";
                }
              }
              return /* @__PURE__ */ jsxRuntimeExports.jsx(
                "button",
                {
                  type: "button",
                  onClick: () => onSelectJuz(jp || { juzNumber: num, status: "not_started" }),
                  "aria-label": `الجزء ${toArabicNumbers(num)}: ${isMemorized ? needsReview ? "محفوظ ويحتاج مراجعة" : "محفوظ ومتقن" : "لم يبدأ بعد"}`,
                  className: `h-11 rounded-[var(--radius-row)] flex flex-col items-center justify-center transition-all cursor-pointer border text-xs font-bold hover:scale-[1.03] active:scale-95 ${bgClass}`,
                  children: /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
                    "جـ ",
                    toArabicNumbers(num)
                  ] })
                },
                num
              );
            })
          }
        )
      ] })
    }
  );
};
const ActiveRoutinesSection = ({
  routines,
  onOpenAddModal,
  onDeleteRoutine,
  onOpenVerseCardMaker
}) => {
  const daysOfWeek = ["الأحد", "الإثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-3", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "font-bold text-sm sm:text-base text-text-primary", children: "أوراد الحفظ والمراجعة النشطة" }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "button",
        {
          type: "button",
          onClick: onOpenAddModal,
          className: "px-3 py-1.5 bg-accent hover:bg-accent/90 text-white font-bold text-xs rounded-[var(--radius-row)] flex items-center gap-1 shadow-sm transition-all cursor-pointer",
          "aria-label": "إضافة ورد جديد للحفظ أو المراجعة",
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Plus, { className: "w-3.5 h-3.5", "aria-hidden": "true" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "ورد جديد" })
          ]
        }
      )
    ] }),
    routines.length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "p-6 text-center bg-surface-card border border-line rounded-[var(--radius-card)] text-text-muted text-xs", children: "لا توجد أوراد حفظ أو مراجعة مخصصة بعد. اضغط على (ورد جديد) لبدء خطتك." }) : routines.map((routine) => /* @__PURE__ */ jsxRuntimeExports.jsx(
      ExpandableCard,
      {
        title: /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex items-center justify-between", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
          routine.type === "memorize" ? "حفظ جديد" : "مراجعة",
          " —",
          " ",
          routine.surahOrJuz || "الورد العام"
        ] }) }),
        subtitle: `${toArabicNumbers(routine.unitValue)} ${routine.unitType === "pages" ? "صفحة" : routine.unitType === "verses" ? "آية" : "جزء"} · ${routine.reminderDays.length === 7 ? "يومياً" : `${toArabicNumbers(routine.reminderDays.length)} أيام في الأسبوع`}`,
        icon: routine.type === "memorize" ? /* @__PURE__ */ jsxRuntimeExports.jsx(BookOpen, { className: "w-4 h-4 text-accent-text", "aria-hidden": "true" }) : /* @__PURE__ */ jsxRuntimeExports.jsx(RotateCcw, { className: "w-4 h-4 text-info", "aria-hidden": "true" }),
        headerAction: /* @__PURE__ */ jsxRuntimeExports.jsx(
          "button",
          {
            type: "button",
            onClick: () => onDeleteRoutine(routine.id),
            "aria-label": `حذف ورد ${routine.surahOrJuz || "الحفظ"}`,
            className: "p-1 text-text-muted hover:text-danger transition-colors cursor-pointer",
            title: "حذف الورد",
            children: /* @__PURE__ */ jsxRuntimeExports.jsx(Trash2, { className: "w-4 h-4" })
          }
        ),
        children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-2 text-xs text-text-secondary pt-1", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between py-1 border-b border-line", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "أيام التذكير:" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-bold text-text-primary", children: routine.reminderDays.length === 7 ? "كل أيام الأسبوع" : routine.reminderDays.map((d) => daysOfWeek[d]).join("، ") })
          ] }),
          routine.reminderTime && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between py-1 border-b border-line", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "وقت التنبيه:" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-bold text-text-primary", children: routine.reminderTime })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex items-center justify-between pt-2", children: /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "button",
            {
              type: "button",
              onClick: onOpenVerseCardMaker,
              className: "text-accent-text font-bold hover:underline flex items-center gap-1 cursor-pointer",
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(Share2, { className: "w-3.5 h-3.5", "aria-hidden": "true" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "شارك كبطاقة آية" })
              ]
            }
          ) })
        ] })
      },
      routine.id
    ))
  ] });
};
function MemorizationTab({
  quranSessions,
  setQuranSessions,
  juzProgressList,
  setJuzProgressList,
  routines,
  setRoutines
}) {
  var _a;
  const todayStr = formatDateKey(/* @__PURE__ */ new Date());
  const [hasMemorizedToday, setHasMemorizedToday] = reactExports.useState(() => {
    return quranSessions.some((s) => s.date === todayStr && s.sessionType === "memorize");
  });
  const [hasReviewedToday, setHasReviewedToday] = reactExports.useState(() => {
    return quranSessions.some((s) => s.date === todayStr && s.sessionType === "review");
  });
  const [showAddModal, setShowAddModal] = reactExports.useState(false);
  const [selectedJuzDetail, setSelectedJuzDetail] = reactExports.useState(null);
  const [showVerseCardMaker, setShowVerseCardMaker] = reactExports.useState(false);
  const [verseCardSurah] = reactExports.useState(1);
  reactExports.useEffect(() => {
    const handleAndroidBack = (e) => {
      if (showAddModal) {
        e.preventDefault();
        setShowAddModal(false);
      } else if (selectedJuzDetail) {
        e.preventDefault();
        setSelectedJuzDetail(null);
      } else if (showVerseCardMaker) {
        e.preventDefault();
        setShowVerseCardMaker(false);
      }
    };
    window.addEventListener("salah_android_back", handleAndroidBack);
    return () => window.removeEventListener("salah_android_back", handleAndroidBack);
  }, [showAddModal, selectedJuzDetail, showVerseCardMaker]);
  const handleToggleDailyMemorize = () => {
    if (hasMemorizedToday) {
      setQuranSessions((prev) => prev.filter((s) => !(s.date === todayStr && s.sessionType === "memorize")));
      setHasMemorizedToday(false);
    } else {
      const newSession = {
        id: safeUUID(),
        date: todayStr,
        sessionType: "memorize",
        unitType: "pages",
        unitValue: 1,
        surahOrJuzName: "ورِد الحفظ اليومي"
      };
      setQuranSessions((prev) => [newSession, ...prev]);
      setHasMemorizedToday(true);
    }
  };
  const handleToggleDailyReview = () => {
    if (hasReviewedToday) {
      setQuranSessions((prev) => prev.filter((s) => !(s.date === todayStr && s.sessionType === "review")));
      setHasReviewedToday(false);
    } else {
      const newSession = {
        id: safeUUID(),
        date: todayStr,
        sessionType: "review",
        unitType: "pages",
        unitValue: 5,
        surahOrJuzName: "ورِد المراجعة اليومي"
      };
      setQuranSessions((prev) => [newSession, ...prev]);
      setHasReviewedToday(true);
    }
  };
  const calculateReviewSuggestions = () => {
    const today = /* @__PURE__ */ new Date();
    const suggestions = [];
    juzProgressList.forEach((jp) => {
      if (jp.status === "memorized") {
        const lastDate = jp.lastReviewedDate ? new Date(jp.lastReviewedDate) : new Date(jp.memorizedDate || todayStr);
        const diffDays = Math.max(1, Math.floor((today.getTime() - lastDate.getTime()) / (1e3 * 3600 * 24)));
        const interval = jp.reviewIntervalDays || 30;
        const priority = diffDays / interval;
        if (diffDays >= 12 || priority >= 0.8) {
          suggestions.push({ juz: jp, daysSince: diffDays, priority });
        }
      }
    });
    suggestions.sort((a, b) => b.priority - a.priority);
    return suggestions.slice(0, 2);
  };
  const reviewSuggestions = calculateReviewSuggestions();
  const memorizedJuzCount = juzProgressList.filter((j) => j.status === "memorized").length;
  const handleLogJuzReview = (juzNumber, rating) => {
    const todayDate = formatDateKey(/* @__PURE__ */ new Date());
    setJuzProgressList((prev) => prev.map((j) => {
      if (j.juzNumber === juzNumber) {
        let newInterval = j.reviewIntervalDays || 30;
        if (rating === "excellent") newInterval = Math.min(60, newInterval + 7);
        if (rating === "needs_repeat") newInterval = Math.max(7, newInterval - 7);
        return {
          ...j,
          status: "memorized",
          lastReviewedDate: todayDate,
          reviewIntervalDays: newInterval,
          reviewRating: rating || j.reviewRating
        };
      }
      return j;
    }));
    const session = {
      id: safeUUID(),
      date: todayDate,
      sessionType: "review",
      unitType: "juz",
      unitValue: 1,
      surahOrJuzName: `الجزء ${toArabicNumbers(juzNumber)}`
    };
    setQuranSessions((prev) => [session, ...prev]);
    setHasReviewedToday(true);
    setSelectedJuzDetail(null);
  };
  const handleToggleJuzStatus = (juzNumber) => {
    if (!selectedJuzDetail) return;
    const newStatus = selectedJuzDetail.status === "memorized" ? "not_started" : "memorized";
    setJuzProgressList((prev) => {
      const exists = prev.some((j) => j.juzNumber === juzNumber);
      if (exists) {
        return prev.map((j) => j.juzNumber === juzNumber ? {
          ...j,
          status: newStatus,
          memorizedDate: newStatus === "memorized" ? todayStr : void 0
        } : j);
      } else {
        return [...prev, {
          juzNumber,
          status: newStatus,
          memorizedDate: todayStr,
          lastReviewedDate: todayStr,
          reviewIntervalDays: 30
        }];
      }
    });
    setSelectedJuzDetail((prev) => prev ? { ...prev, status: newStatus } : null);
  };
  const handleDeleteRoutine = (id) => {
    setRoutines((prev) => prev.filter((r) => r.id !== id));
  };
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-5", dir: "rtl", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      DailyQuickMemorizationCard,
      {
        hasMemorizedToday,
        hasReviewedToday,
        onToggleDailyMemorize: handleToggleDailyMemorize,
        onToggleDailyReview: handleToggleDailyReview
      }
    ),
    reviewSuggestions.length > 0 && /* @__PURE__ */ jsxRuntimeExports.jsx(
      SpacedReviewAlert,
      {
        topSuggestion: reviewSuggestions[0],
        onLogReview: (juzNum) => handleLogJuzReview(juzNum, "medium")
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      MemorizationMapGrid,
      {
        juzProgressList,
        memorizedJuzCount,
        onSelectJuz: (juz) => setSelectedJuzDetail(juz)
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      ActiveRoutinesSection,
      {
        routines,
        onOpenAddModal: () => setShowAddModal(true),
        onDeleteRoutine: handleDeleteRoutine,
        onOpenVerseCardMaker: () => setShowVerseCardMaker(true)
      }
    ),
    selectedJuzDetail && /* @__PURE__ */ jsxRuntimeExports.jsx(
      JuzDetailModal,
      {
        selectedJuzDetail,
        onClose: () => setSelectedJuzDetail(null),
        onToggleStatus: () => handleToggleJuzStatus(selectedJuzDetail.juzNumber),
        onLogReview: (rating) => handleLogJuzReview(selectedJuzDetail.juzNumber, rating)
      }
    ),
    showAddModal && /* @__PURE__ */ jsxRuntimeExports.jsx(
      AddRoutineModal,
      {
        todayStr,
        onClose: () => setShowAddModal(false),
        onSave: (newRoutine) => {
          setRoutines((prev) => [newRoutine, ...prev]);
          setShowAddModal(false);
        },
        onOpenCardMaker: () => {
          setShowAddModal(false);
          setShowVerseCardMaker(true);
        }
      }
    ),
    showVerseCardMaker && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 overflow-y-auto", children: /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "bg-surface-card border border-line rounded-[var(--radius-card)] w-full max-w-lg p-5 shadow-xl my-auto", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
      VerseCardMaker,
      {
        initialConfig: {
          surahNumber: verseCardSurah,
          surahName: `سورة ${((_a = SURAHS_LIST[verseCardSurah - 1]) == null ? void 0 : _a.name) || ""}`
        },
        onClose: () => setShowVerseCardMaker(false),
        isModal: true
      }
    ) }) })
  ] });
}
function QuranHistoryTab({
  quranSessions,
  setQuranSessions
}) {
  const [filterType, setFilterType] = reactExports.useState("all");
  const [showVerseCardMaker, setShowVerseCardMaker] = reactExports.useState(false);
  const filteredSessions = quranSessions.filter((s) => {
    if (filterType === "all") return true;
    return s.sessionType === filterType;
  });
  const groupedByDate = {};
  filteredSessions.forEach((s) => {
    if (!groupedByDate[s.date]) groupedByDate[s.date] = [];
    groupedByDate[s.date].push(s);
  });
  const sortedDates = Object.keys(groupedByDate).sort((a, b) => b.localeCompare(a));
  const handleDeleteSession = (id) => {
    setQuranSessions((prev) => prev.filter((s) => s.id !== id));
  };
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-4", dir: "rtl", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-4 gap-1.5 bg-surface-raised p-1 rounded-[var(--radius-row)] border border-line", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        "button",
        {
          type: "button",
          onClick: () => setFilterType("all"),
          className: `py-2 px-2 rounded-[var(--radius-row)] text-xs font-bold transition-all cursor-pointer flex items-center justify-center ${filterType === "all" ? "bg-accent text-white shadow-xs" : "text-text-secondary hover:text-text-primary"}`,
          children: "الكل"
        }
      ),
      /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "button",
        {
          type: "button",
          onClick: () => setFilterType("read"),
          className: `py-2 px-2 rounded-[var(--radius-row)] text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1 ${filterType === "read" ? "bg-accent text-white shadow-xs" : "text-text-secondary hover:text-text-primary"}`,
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(BookOpen, { className: "w-3.5 h-3.5 shrink-0" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "قراءة" })
          ]
        }
      ),
      /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "button",
        {
          type: "button",
          onClick: () => setFilterType("memorize"),
          className: `py-2 px-2 rounded-[var(--radius-row)] text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1 ${filterType === "memorize" ? "bg-accent text-white shadow-xs" : "text-text-secondary hover:text-text-primary"}`,
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(BookmarkCheck, { className: "w-3.5 h-3.5 shrink-0" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "حفظ" })
          ]
        }
      ),
      /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "button",
        {
          type: "button",
          onClick: () => setFilterType("review"),
          className: `py-2 px-2 rounded-[var(--radius-row)] text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1 ${filterType === "review" ? "bg-accent text-white shadow-xs" : "text-text-secondary hover:text-text-primary"}`,
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(RotateCw, { className: "w-3.5 h-3.5 shrink-0" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "مراجعة" })
          ]
        }
      )
    ] }),
    sortedDates.length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "p-8 text-center bg-surface-card border border-line rounded-[var(--radius-card)] text-text-muted text-xs", children: "لا توجد جلسات مسجلة في السجل لهذا التصنيف بعد." }) : sortedDates.map((dateStr, idx) => {
      const sessions = groupedByDate[dateStr];
      const dateObj = new Date(dateStr);
      const hijri = getHijriDate(dateObj);
      const readCount = sessions.filter((s) => s.sessionType === "read").reduce((a, b) => a + Math.max(0, b.unitValue), 0);
      const memoCount = sessions.filter((s) => s.sessionType === "memorize").reduce((a, b) => a + Math.max(0, b.unitValue), 0);
      const reviewCount = sessions.filter((s) => s.sessionType === "review").reduce((a, b) => a + Math.max(0, b.unitValue), 0);
      const summaryParts = [];
      if (readCount > 0) summaryParts.push(`قراءة: ${toArabicNumbers(readCount)} صفحة`);
      if (memoCount > 0) summaryParts.push(`حفظ: ${toArabicNumbers(memoCount)} وحدة`);
      if (reviewCount > 0) summaryParts.push(`مراجعة: ${toArabicNumbers(reviewCount)} وحدة`);
      return /* @__PURE__ */ jsxRuntimeExports.jsx(
        ExpandableCard,
        {
          defaultExpanded: idx === 0,
          title: hijri.fullString,
          subtitle: summaryParts.join(" · ") || "نشاط قرآني",
          icon: /* @__PURE__ */ jsxRuntimeExports.jsx(Calendar, { className: "w-4 h-4 text-accent-text" }),
          children: /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "space-y-2 pt-1 divide-y divide-line", children: sessions.map((s) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "div",
            {
              className: "pt-2 flex items-center justify-between gap-2 text-xs text-text-primary",
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2 min-w-0", children: [
                  s.sessionType === "read" ? /* @__PURE__ */ jsxRuntimeExports.jsx(BookOpen, { className: "w-3.5 h-3.5 text-accent-text shrink-0" }) : s.sessionType === "memorize" ? /* @__PURE__ */ jsxRuntimeExports.jsx(BookmarkCheck, { className: "w-3.5 h-3.5 text-info shrink-0" }) : /* @__PURE__ */ jsxRuntimeExports.jsx(RotateCw, { className: "w-3.5 h-3.5 text-gold-text shrink-0" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "font-bold shrink-0", children: [
                    s.sessionType === "read" ? "قراءة" : s.sessionType === "memorize" ? "حفظ جديد" : "مراجعة",
                    ":"
                  ] }),
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-text-secondary truncate", children: [
                    toArabicNumbers(s.unitValue),
                    " ",
                    s.unitType === "pages" ? "صفحة" : s.unitType === "verses" ? "آية" : "جزء",
                    s.surahOrJuzName ? ` (${s.surahOrJuzName})` : ""
                  ] })
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2 shrink-0", children: [
                  (s.sessionType === "memorize" || s.sessionType === "review") && /* @__PURE__ */ jsxRuntimeExports.jsxs(
                    "button",
                    {
                      type: "button",
                      onClick: () => setShowVerseCardMaker(true),
                      className: "text-accent-text hover:underline font-bold flex items-center gap-1 cursor-pointer",
                      children: [
                        /* @__PURE__ */ jsxRuntimeExports.jsx(Share2, { className: "w-3.5 h-3.5" }),
                        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "بطاقة" })
                      ]
                    }
                  ),
                  /* @__PURE__ */ jsxRuntimeExports.jsx(
                    "button",
                    {
                      type: "button",
                      onClick: () => handleDeleteSession(s.id),
                      "aria-label": `حذف جلسة ${s.sessionType === "read" ? "القراءة" : s.sessionType === "memorize" ? "الحفظ" : "المراجعة"}${s.surahOrJuzName ? ` لـ ${s.surahOrJuzName}` : ""}`,
                      className: "text-text-muted hover:text-danger p-1 cursor-pointer transition-colors",
                      title: "حذف الجلسة",
                      children: /* @__PURE__ */ jsxRuntimeExports.jsx(Trash2, { className: "w-3.5 h-3.5" })
                    }
                  )
                ] })
              ]
            },
            s.id
          )) })
        },
        dateStr
      );
    }),
    showVerseCardMaker && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 overflow-y-auto", children: /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "bg-surface-card border border-line rounded-[var(--radius-card)] w-full max-w-lg p-5 shadow-xl my-auto", children: /* @__PURE__ */ jsxRuntimeExports.jsx(VerseCardMaker, { onClose: () => setShowVerseCardMaker(false), isModal: true }) }) })
  ] });
}
function AnnualGoalCard({
  currentHijriYear,
  annualGoal,
  currentYearKhatmatCount,
  previousHijriYears,
  khatmatByHijriYear,
  onOpenGoalModal
}) {
  return /* @__PURE__ */ jsxRuntimeExports.jsx(
    ExpandableCard,
    {
      defaultExpanded: false,
      title: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between gap-2 w-full", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "truncate", children: [
          "ختمات ",
          toArabicNumbers(currentHijriYear),
          "هـ"
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs font-extrabold text-gold-text shrink-0", children: annualGoal > 0 ? `${toArabicNumbers(currentYearKhatmatCount)} / ${toArabicNumbers(annualGoal)}` : `${toArabicNumbers(currentYearKhatmatCount)} ختمة` })
      ] }),
      subtitle: annualGoal > 0 ? `الهدف السنوي: ${toArabicNumbers(annualGoal)} ختمة` : "حدد هدفك السنوي للختمات",
      icon: /* @__PURE__ */ jsxRuntimeExports.jsx(Target, { className: "w-5 h-5 text-gold-text" }),
      headerAction: /* @__PURE__ */ jsxRuntimeExports.jsx(
        "button",
        {
          type: "button",
          onClick: onOpenGoalModal,
          className: "text-xs font-bold text-accent-text hover:underline px-2 py-1 cursor-pointer whitespace-nowrap",
          children: annualGoal > 0 ? "تعديل الهدف" : "حدد هدفك"
        }
      ),
      children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-3 pt-2 text-xs text-text-secondary", children: [
        annualGoal > 0 && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1.5", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex justify-between items-center text-xs font-semibold", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
              "نسبة إنجاز هدف سنة ",
              toArabicNumbers(currentHijriYear),
              "هـ:"
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "font-bold text-gold-text", children: [
              toArabicNumbers(Math.min(100, Math.round(currentYearKhatmatCount / annualGoal * 100))),
              "%"
            ] })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-full bg-surface-raised h-2.5 rounded-full overflow-hidden", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
            "div",
            {
              className: "bg-gold h-full rounded-full transition-all duration-500",
              style: { width: `${Math.min(100, currentYearKhatmatCount / annualGoal * 100)}%` }
            }
          ) })
        ] }),
        previousHijriYears.length > 0 && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "pt-2 border-t border-line", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "font-bold text-text-primary mb-1.5", children: "سجل ختمات السنوات السابقة:" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex flex-wrap gap-2", children: previousHijriYears.map((yr) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "span",
            {
              className: "px-2.5 py-1 bg-surface-raised text-text-secondary rounded-[var(--radius-row)] text-xs font-semibold border border-line",
              children: [
                toArabicNumbers(yr),
                "هـ: ",
                toArabicNumbers(khatmatByHijriYear[yr]),
                " ",
                khatmatByHijriYear[yr] === 1 ? "ختمة" : "ختمات"
              ]
            },
            yr
          )) })
        ] })
      ] })
    }
  );
}
function KhatmaActiveCard({
  activeKhatma,
  setKhatmat,
  quranSessions,
  setQuranSessions,
  onOpenAddKhatma,
  onOpenUpdatePage,
  onOpenCatchUpModal,
  showCatchUpSuccessToast,
  setShowCatchUpSuccessToast,
  setPendingUserChoiceKhatma,
  setCelebrationKhatma
}) {
  const [showArchiveConfirm, setShowArchiveConfirm] = reactExports.useState(false);
  if (!activeKhatma) {
    return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-surface-card rounded-[var(--radius-card)] p-8 border border-line text-center space-y-4 shadow-sm", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "inline-flex p-4 bg-accent/15 text-accent-text rounded-full", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Book, { className: "w-10 h-10" }) }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "text-base font-bold text-text-primary", children: "لا توجد ختمة نشطة حالياً" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-text-muted", children: "ابدأ ختمتك المباركة لتقسيم ورد التلاوة ومتابعته بسهولة." })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "button",
        {
          type: "button",
          onClick: onOpenAddKhatma,
          className: "py-3 px-5 bg-accent hover:bg-accent/90 text-white font-bold rounded-[var(--radius-row)] text-xs transition-all cursor-pointer inline-flex items-center gap-1.5 shadow-sm",
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Plus, { className: "w-4 h-4" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "بدء ختمة جديدة" })
          ]
        }
      )
    ] });
  }
  const start = new Date(activeKhatma.startDate);
  const now = /* @__PURE__ */ new Date();
  start.setHours(0, 0, 0, 0);
  now.setHours(0, 0, 0, 0);
  const diffTime = now.getTime() - start.getTime();
  const diffDays = Math.max(0, Math.floor(diffTime / (1e3 * 60 * 60 * 24)));
  const adaptivePlan = AdaptiveKhatmaCalculator.calculatePlan({
    totalPages: activeKhatma.totalPages,
    startPage: 1,
    currentPage: activeKhatma.currentPage,
    targetDays: activeKhatma.durationDays,
    daysPassed: diffDays
  });
  const daysRemaining = adaptivePlan.remainingDays;
  const remainingPages = adaptivePlan.remainingPages;
  const suggestedPages = adaptivePlan.recommendedPagesPerDay;
  const originalDailyGoal = Math.max(1, Math.ceil(activeKhatma.totalPages / activeKhatma.durationDays));
  const perPrayerPages = Math.max(1, Math.ceil(suggestedPages / 5));
  const isAccumulated = suggestedPages >= originalDailyGoal + 3 || suggestedPages > originalDailyGoal * 1.25 && suggestedPages > 8;
  const neededDaysFromToday = Math.ceil(remainingPages / originalDailyGoal);
  const extraDaysNeeded = Math.max(1, neededDaysFromToday - daysRemaining);
  const handleQuickAdd = (pagesToAdd) => {
    var _a;
    const todayStr = formatDateKey(/* @__PURE__ */ new Date());
    const res = addQuranPages(
      { quranSessions, khatmat: [activeKhatma] },
      todayStr,
      {
        pages: pagesToAdd,
        khatmaId: activeKhatma.id,
        syncActiveKhatma: true,
        todayStr
      }
    );
    if (!res.ok) return;
    setQuranSessions(res.state.quranSessions);
    const updatedK = (_a = res.state.khatmat) == null ? void 0 : _a[0];
    if (updatedK) {
      setKhatmat((prev) => prev.map((k) => k.id === activeKhatma.id ? updatedK : k));
    }
    if (res.khatmaCompletion) {
      const { khatma: completedK, attribution } = res.khatmaCompletion;
      if (attribution.needsUserChoice && attribution.pageShares) {
        setPendingUserChoiceKhatma({
          khatma: completedK,
          years: attribution.pageShares.map((p) => p.year)
        });
      }
      setCelebrationKhatma(completedK);
    }
  };
  const formatPagesLabel = (count) => `${toArabicNumbers(count)} ${count >= 3 && count <= 10 ? "صفحات" : "صفحة"}`;
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-surface-card rounded-[var(--radius-card)] p-5 sm:p-6 border border-line space-y-5 shadow-sm", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex justify-between items-start gap-3", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1 text-right min-w-0", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "text-lg sm:text-xl font-extrabold text-text-primary truncate", children: activeKhatma.name }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-xs text-text-muted", children: [
          "مدة الختمة:",
          " ",
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-bold text-text-secondary", children: formatArabicDayCount(activeKhatma.durationDays) })
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "p-3 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/25 rounded-[var(--radius-row)] shrink-0", children: /* @__PURE__ */ jsxRuntimeExports.jsx(BookOpen, { className: "w-6 h-6" }) })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-2", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex justify-between items-center text-xs sm:text-sm gap-2", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "font-bold text-emerald-700 dark:text-emerald-400", children: [
          "نسبة الإنجاز: ",
          toArabicNumbers(Math.round(activeKhatma.currentPage / activeKhatma.totalPages * 100)),
          "%"
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-text-secondary font-semibold tabular-nums", children: [
          "الصفحة ",
          toArabicNumbers(activeKhatma.currentPage),
          " من ",
          toArabicNumbers(activeKhatma.totalPages)
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-full bg-surface-raised h-3 rounded-full overflow-hidden border border-line", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
        "div",
        {
          className: "bg-gradient-to-r from-emerald-500 to-teal-400 h-full rounded-full transition-all duration-500",
          style: { width: `${activeKhatma.currentPage / activeKhatma.totalPages * 100}%` }
        }
      ) })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-4", children: [
      showCatchUpSuccessToast && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-3 bg-emerald-500/12 border border-emerald-500/30 rounded-[var(--radius-row)] text-xs text-text-primary flex items-center justify-between gap-2", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2 font-bold", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(CircleCheck, { className: "w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "تم تحديث الجدول بنجاح والعودة للمعدل اليومي المريح" })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "button",
          {
            type: "button",
            onClick: () => setShowCatchUpSuccessToast(false),
            "aria-label": "إغلاق إشعار تحديث الجدول",
            className: "text-text-muted hover:text-text-primary p-1 cursor-pointer shrink-0",
            children: /* @__PURE__ */ jsxRuntimeExports.jsx(X, { className: "w-4 h-4" })
          }
        )
      ] }),
      isAccumulated ? /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-4 bg-amber-500/[0.07] rounded-[var(--radius-row)] border border-amber-500/30 text-text-primary space-y-3 text-center", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-center gap-2", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Heart, { className: "w-4 h-4 text-amber-600 dark:text-amber-300 shrink-0" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "font-bold text-sm text-text-primary", children: "مساعد الورد المرن" })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-xs text-text-secondary font-medium", children: [
          "وردك اليومي أصبح (",
          formatPagesLabel(suggestedPages),
          " / يوم). يمكنك تمديد الجدول بسهولة دون أي ضغط."
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col sm:flex-row gap-2 pt-1", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "button",
            {
              type: "button",
              onClick: () => {
                setKhatmat(
                  (prev) => prev.map(
                    (k) => k.id === activeKhatma.id ? { ...k, durationDays: k.durationDays + extraDaysNeeded } : k
                  )
                );
                setShowCatchUpSuccessToast(true);
              },
              className: "flex-1 py-2.5 px-3 bg-surface-card hover:bg-surface-page text-emerald-700 dark:text-emerald-300 border border-emerald-500/35 rounded-[var(--radius-row)] font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer transition-colors",
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(Sparkles, { className: "w-3.5 h-3.5 text-amber-600 dark:text-amber-300 shrink-0" }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
                  "تمديد (+",
                  formatArabicDayCount(extraDaysNeeded),
                  ") للعودة لـ ",
                  toArabicNumbers(originalDailyGoal),
                  " ص/يوم"
                ] })
              ]
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "button",
            {
              type: "button",
              onClick: onOpenCatchUpModal,
              className: "py-2.5 px-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-[var(--radius-row)] font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer transition-colors",
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(SlidersVertical, { className: "w-3.5 h-3.5 shrink-0" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "تعديل الخطة" })
              ]
            }
          )
        ] })
      ] }) : /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-3.5 bg-amber-500/[0.07] rounded-[var(--radius-row)] border border-amber-500/30 text-xs space-y-2", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between gap-2 flex-wrap", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "font-semibold text-text-primary", children: [
            "المعدل اليومي:",
            " ",
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-bold text-amber-700 dark:text-amber-300", children: formatPagesLabel(suggestedPages) }),
            " ",
            /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-text-muted", children: [
              "(متبقي ",
              formatArabicDayCount(daysRemaining),
              ")"
            ] })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "button",
            {
              type: "button",
              onClick: onOpenCatchUpModal,
              className: "whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 dark:text-emerald-400 hover:underline cursor-pointer",
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(SlidersVertical, { className: "w-3.5 h-3.5 shrink-0" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "تعديل الجدول" })
              ]
            }
          )
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-1.5 text-[11px] font-bold text-amber-700 dark:text-amber-300", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(BookOpen, { className: "w-3.5 h-3.5 shrink-0" }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
            "ورد الصلاة: ",
            formatPagesLabel(perPrayerPages)
          ] })
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1.5", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs font-bold text-text-secondary block", children: "تسجيل إنجاز سريع:" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-2 sm:grid-cols-4 gap-2", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "button",
            {
              type: "button",
              onClick: () => handleQuickAdd(1),
              className: "py-2.5 px-2 bg-surface-raised hover:bg-surface-page text-text-primary rounded-[var(--radius-row)] text-xs font-bold border border-line cursor-pointer flex items-center justify-center gap-1 transition-colors",
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(Plus, { className: "w-3.5 h-3.5 shrink-0" }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
                  "صفحة (+",
                  toArabicNumbers(1),
                  ")"
                ] })
              ]
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "button",
            {
              type: "button",
              onClick: () => handleQuickAdd(perPrayerPages),
              className: "py-2.5 px-2 bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-700 dark:text-emerald-300 rounded-[var(--radius-row)] text-xs font-bold border border-emerald-500/35 cursor-pointer flex items-center justify-center gap-1 transition-colors",
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(BookOpen, { className: "w-3.5 h-3.5 shrink-0" }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
                  "ورد صلاة (+",
                  toArabicNumbers(perPrayerPages),
                  ")"
                ] })
              ]
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "button",
            {
              type: "button",
              onClick: () => handleQuickAdd(10),
              className: "py-2.5 px-2 bg-sky-500/12 hover:bg-sky-500/20 text-sky-700 dark:text-sky-300 rounded-[var(--radius-row)] text-xs font-bold border border-sky-500/30 cursor-pointer flex items-center justify-center gap-1 transition-colors",
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(CirclePlus, { className: "w-3.5 h-3.5 shrink-0" }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
                  "نصف جزء (+",
                  toArabicNumbers(10),
                  ")"
                ] })
              ]
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "button",
            {
              type: "button",
              onClick: () => handleQuickAdd(20),
              className: "py-2.5 px-2 bg-amber-500/15 hover:bg-amber-500/25 text-amber-700 dark:text-amber-300 rounded-[var(--radius-row)] text-xs font-bold border border-amber-500/35 cursor-pointer flex items-center justify-center gap-1 transition-colors",
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(Award, { className: "w-3.5 h-3.5 shrink-0" }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
                  "جزء (+",
                  toArabicNumbers(20),
                  ")"
                ] })
              ]
            }
          )
        ] })
      ] })
    ] }),
    showArchiveConfirm ? /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-3.5 bg-danger/10 border border-danger/25 rounded-[var(--radius-row)] space-y-2.5", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs font-bold text-text-primary", children: "هل تريد أرشفة هذه الختمة وإضافتها للسجل لبدء ختمة جديدة؟" }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "button",
          {
            type: "button",
            onClick: () => {
              setKhatmat(
                (prev) => prev.map((k) => k.id === activeKhatma.id ? { ...k, status: "completed" } : k)
              );
              setShowArchiveConfirm(false);
            },
            className: "flex-1 py-2 px-3 bg-danger hover:bg-danger/90 text-white font-bold rounded-[var(--radius-row)] text-xs cursor-pointer transition-colors",
            children: "تأكيد الأرشفة"
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "button",
          {
            type: "button",
            onClick: () => setShowArchiveConfirm(false),
            className: "py-2 px-3 bg-surface-raised hover:bg-surface-page text-text-secondary border border-line font-bold rounded-[var(--radius-row)] text-xs cursor-pointer transition-colors",
            children: "إلغاء"
          }
        )
      ] })
    ] }) : /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex gap-2 pt-1", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        "button",
        {
          type: "button",
          onClick: () => onOpenUpdatePage(activeKhatma.id, activeKhatma.currentPage),
          className: "flex-1 py-3 px-4 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold rounded-[var(--radius-row)] text-xs sm:text-sm transition-all cursor-pointer shadow-sm text-center",
          children: "تحديث الصفحة الحالية"
        }
      ),
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        "button",
        {
          type: "button",
          onClick: () => setShowArchiveConfirm(true),
          "aria-label": "أرشفة الختمة الحالية",
          className: "py-3 px-4 bg-danger/10 hover:bg-danger/20 text-danger font-bold rounded-[var(--radius-row)] text-xs cursor-pointer border border-danger/25 transition-colors shrink-0",
          title: "أرشفة الختمة",
          children: /* @__PURE__ */ jsxRuntimeExports.jsx(RotateCcw, { className: "w-4 h-4" })
        }
      )
    ] })
  ] });
}
const KhatmaMainTab = ({
  currentHijriYear,
  annualGoal,
  currentYearKhatmatCount,
  previousHijriYears,
  khatmatByHijriYear,
  onOpenGoalModal,
  activeKhatma,
  setKhatmat,
  quranSessions,
  setQuranSessions,
  onOpenAddKhatma,
  onOpenUpdatePage,
  onOpenCatchUpModal,
  showCatchUpSuccessToast,
  setShowCatchUpSuccessToast,
  setPendingUserChoiceKhatma,
  setCelebrationKhatma
}) => {
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-5", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      AnnualGoalCard,
      {
        currentHijriYear,
        annualGoal,
        currentYearKhatmatCount,
        previousHijriYears,
        khatmatByHijriYear,
        onOpenGoalModal
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      KhatmaActiveCard,
      {
        activeKhatma,
        setKhatmat,
        quranSessions,
        setQuranSessions,
        onOpenAddKhatma,
        onOpenUpdatePage,
        onOpenCatchUpModal,
        showCatchUpSuccessToast,
        setShowCatchUpSuccessToast,
        setPendingUserChoiceKhatma,
        setCelebrationKhatma
      }
    ),
    activeKhatma && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex justify-center pt-2", children: /* @__PURE__ */ jsxRuntimeExports.jsxs(
      "button",
      {
        type: "button",
        onClick: onOpenAddKhatma,
        className: "py-2.5 px-4 bg-surface-raised hover:bg-surface-card text-text-primary font-bold rounded-[var(--radius-row)] text-xs flex items-center gap-1.5 border border-line cursor-pointer transition-all",
        children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Plus, { className: "w-4 h-4 text-accent-text" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "ختمة جديدة" })
        ]
      }
    ) })
  ] });
};
function KhatmaCelebrationModal({
  khatma,
  onClose,
  onShareKhatma
}) {
  reactExports.useEffect(() => {
    const count = 200;
    const defaults = {
      origin: { y: 0.6 }
    };
    function fire(particleRatio, opts) {
      confetti({
        ...defaults,
        ...opts,
        particleCount: Math.floor(count * particleRatio),
        colors: ["#10B981", "#F59E0B", "#107B57", "#FBBF24", "#D97706"]
      });
    }
    fire(0.25, { spread: 26, startVelocity: 55 });
    fire(0.2, { spread: 60 });
    fire(0.35, { spread: 100, decay: 0.91, scalar: 0.8 });
    fire(0.1, { spread: 120, startVelocity: 25, decay: 0.92, scalar: 1.2 });
    fire(0.1, { spread: 120, startVelocity: 45 });
  }, []);
  return /* @__PURE__ */ jsxRuntimeExports.jsx(
    "div",
    {
      className: "fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4",
      onClick: onClose,
      dir: "rtl",
      children: /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "div",
        {
          role: "dialog",
          "aria-modal": "true",
          "aria-label": "نافذة مباركة ختم القرآن الكريم",
          onClick: (e) => e.stopPropagation(),
          className: "bg-surface-card border border-gold/40 rounded-[var(--radius-card)] w-full max-w-md p-6 text-center text-text-primary space-y-5 shadow-2xl relative overflow-hidden",
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "absolute inset-0 pointer-events-none opacity-15 overflow-hidden select-none shrink-0", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "img",
                {
                  src: darkMosqueImg,
                  alt: "خلفية المسجد",
                  className: "w-full h-full object-cover object-center shrink-0"
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "absolute inset-0 bg-gradient-to-t from-surface-card via-transparent to-surface-card" })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "button",
              {
                type: "button",
                onClick: onClose,
                "aria-label": "إغلاق نافذة مباركة ختم القرآن الكريم",
                className: "absolute top-4 left-4 p-1.5 rounded-full text-text-muted hover:text-text-primary bg-surface-raised/80 cursor-pointer transition-colors z-10",
                children: /* @__PURE__ */ jsxRuntimeExports.jsx(X, { className: "w-5 h-5" })
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "relative z-10 w-16 h-16 rounded-[var(--radius-card)] bg-gold/15 border border-gold/40 text-gold-text flex items-center justify-center mx-auto shadow-inner", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Award, { className: "w-8 h-8" }) }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "relative z-10 space-y-1", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "text-xl sm:text-2xl font-bold text-gold-text font-serif", children: "بارك الله لك، ختمة مباركة" }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-xs text-accent-text font-medium", children: [
                "تم بحمد الله وتوفيقه إتمام ",
                khatma.name || "الختمة الشريفة"
              ] })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "relative z-10 bg-surface-raised/90 border border-gold/30 p-4 rounded-[var(--radius-row)] text-xs sm:text-sm text-text-primary font-serif leading-relaxed space-y-2 shadow-inner", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "font-bold text-gold-text", children: "« اللَّهُمَّ ارْحَمْنِي بِالْقُرْآنِ وَاجْعَلْهُ لِي إِمَامًا وَنُورًا وَهُدًى وَرَحْمَةً »" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-[11px] text-text-secondary leading-normal", children: "« اللَّهُمَّ ذَكِّرْنِي مِنْهُ مَا نَسِيتُ وَعَلِّمْنِي مِنْهُ مَا جَهِلْتُ وَارْزُقْنِي تِلَاوَتَهُ آنَاءَ اللَّيْلِ وَأَطْرَافَ النَّهَارِ وَاجْعَلْهُ لِي حُجَّةً يَا رَبَّ الْعَالَمِينَ »" })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "relative z-10 flex items-center gap-3 pt-2", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs(
                "button",
                {
                  type: "button",
                  onClick: onShareKhatma,
                  className: "flex-1 py-3 bg-gold hover:bg-gold/90 text-zinc-950 font-extrabold rounded-[var(--radius-row)] text-xs sm:text-sm flex items-center justify-center gap-2 shadow-lg transition-all cursor-pointer",
                  children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx(Share2, { className: "w-4 h-4" }),
                    /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "شارك إنجازك (بطاقة)" })
                  ]
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "button",
                {
                  type: "button",
                  onClick: onClose,
                  className: "py-3 px-5 bg-surface-raised hover:bg-surface-page text-text-primary font-bold rounded-[var(--radius-row)] text-xs transition-all cursor-pointer border border-line",
                  children: "إغلاق"
                }
              )
            ] })
          ]
        }
      )
    }
  );
}
function AnnualGoalModal({
  isOpen,
  onClose,
  currentHijriYear,
  goalInput,
  setGoalInput,
  onSaveGoal
}) {
  if (!isOpen) return null;
  return /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4", children: /* @__PURE__ */ jsxRuntimeExports.jsxs(
    "form",
    {
      onSubmit: onSaveGoal,
      className: "bg-surface-card border border-line rounded-[var(--radius-card)] w-full max-w-sm p-5 space-y-4 shadow-xl",
      children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between pb-2 border-b border-line", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("h3", { className: "font-bold text-base text-text-primary flex items-center gap-2", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Target, { className: "w-5 h-5 text-gold-text" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "تحديد الهدف السنوي للختمات" })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "button",
            {
              type: "button",
              onClick: onClose,
              "aria-label": "إغلاق نافذة تحديد الهدف السنوي",
              className: "p-1 rounded-full text-text-muted hover:text-text-primary cursor-pointer transition-colors",
              children: /* @__PURE__ */ jsxRuntimeExports.jsx(X, { className: "w-5 h-5" })
            }
          )
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-2", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("label", { className: "block text-xs font-semibold text-text-secondary", children: [
            "كم ختمة تنوي إتمامها في سنة ",
            toArabicNumbers(currentHijriYear),
            "هـ؟"
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "input",
            {
              type: "number",
              min: "1",
              max: "100",
              value: goalInput,
              onChange: (e) => setGoalInput(Number(e.target.value)),
              className: "w-full px-3 py-2.5 rounded-[var(--radius-row)] bg-surface-raised border border-line text-sm font-bold text-text-primary text-center focus:outline-none focus:border-accent"
            }
          )
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex gap-2 pt-2", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "button",
            {
              type: "button",
              onClick: onClose,
              className: "flex-1 py-2.5 bg-surface-raised hover:bg-surface-page text-text-secondary border border-line font-bold rounded-[var(--radius-row)] text-xs cursor-pointer transition-colors",
              children: "إلغاء"
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "button",
            {
              type: "submit",
              className: "flex-1 py-2.5 bg-accent hover:bg-accent/90 text-white font-bold rounded-[var(--radius-row)] text-xs cursor-pointer shadow-sm transition-colors",
              children: "حفظ الهدف"
            }
          )
        ] })
      ]
    }
  ) });
}
function CreateKhatmaModal({
  isOpen,
  onClose,
  khatmaName,
  setKhatmaName,
  durationDays,
  setDurationDays,
  onCreateKhatma
}) {
  if (!isOpen) return null;
  return /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4", children: /* @__PURE__ */ jsxRuntimeExports.jsxs(
    "form",
    {
      onSubmit: onCreateKhatma,
      className: "bg-surface-card border border-line rounded-[var(--radius-card)] w-full max-w-md p-5 space-y-4 shadow-xl",
      children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between pb-2 border-b border-line", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "font-bold text-base text-text-primary", children: "تخطيط وبدء ختمة جديدة" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "button",
            {
              type: "button",
              onClick: onClose,
              "aria-label": "إغلاق نافذة بدء ختمة جديدة",
              className: "p-1 text-text-muted hover:text-text-primary cursor-pointer transition-colors",
              children: /* @__PURE__ */ jsxRuntimeExports.jsx(X, { className: "w-5 h-5" })
            }
          )
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-3 text-xs", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "block font-semibold text-text-secondary mb-1", children: "اسم الختمة:" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "input",
              {
                type: "text",
                required: true,
                value: khatmaName,
                onChange: (e) => setKhatmaName(e.target.value),
                className: "w-full p-2.5 bg-surface-raised border border-line rounded-[var(--radius-row)] font-bold text-text-primary focus:outline-none focus:border-accent"
              }
            )
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "block font-semibold text-text-secondary mb-1", children: "المدة المقترحة (يوم):" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "input",
              {
                type: "number",
                required: true,
                min: 1,
                max: 365,
                value: isNaN(durationDays) ? "" : durationDays,
                onChange: (e) => setDurationDays(parseInt(e.target.value)),
                className: "w-full p-2.5 bg-surface-raised border border-line rounded-[var(--radius-row)] font-bold text-text-primary focus:outline-none focus:border-accent"
              }
            )
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex gap-2 pt-2", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "button",
            {
              type: "button",
              onClick: onClose,
              className: "flex-1 py-2.5 bg-surface-raised hover:bg-surface-page text-text-secondary border border-line font-bold rounded-[var(--radius-row)] text-xs cursor-pointer transition-colors",
              children: "إلغاء"
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "button",
            {
              type: "submit",
              className: "flex-1 py-2.5 bg-accent hover:bg-accent/90 text-white font-bold rounded-[var(--radius-row)] text-xs cursor-pointer shadow-sm transition-colors",
              children: "بدء الختمة المباركة"
            }
          )
        ] })
      ]
    }
  ) });
}
function UpdatePageModal({
  isOpen,
  onClose,
  newPageVal,
  setNewPageVal,
  onUpdatePage
}) {
  if (!isOpen) return null;
  return /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4", children: /* @__PURE__ */ jsxRuntimeExports.jsxs(
    "form",
    {
      onSubmit: onUpdatePage,
      className: "bg-surface-card border border-line rounded-[var(--radius-card)] w-full max-w-sm p-5 space-y-4 shadow-xl",
      children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "font-bold text-base text-text-primary text-center", children: "تحديث الصفحة الحالية" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "text-center space-y-2", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "text-xs font-semibold text-text-secondary block", children: "أدخل رقم الصفحة الأخيرة التي قرأتها (من ١ إلى ٦٠٤):" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "input",
            {
              type: "number",
              required: true,
              min: 0,
              max: 604,
              value: isNaN(newPageVal) ? "" : newPageVal,
              onChange: (e) => setNewPageVal(parseInt(e.target.value)),
              className: "w-24 text-center mx-auto p-2.5 bg-surface-raised border border-accent/50 rounded-[var(--radius-row)] text-xl font-extrabold text-text-primary focus:outline-none focus:border-accent"
            }
          )
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex gap-2 pt-2", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "button",
            {
              type: "button",
              onClick: onClose,
              className: "flex-1 py-2.5 bg-surface-raised hover:bg-surface-page text-text-secondary border border-line font-bold rounded-[var(--radius-row)] text-xs cursor-pointer transition-colors",
              children: "إلغاء"
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "button",
            {
              type: "submit",
              className: "flex-1 py-2.5 bg-accent hover:bg-accent/90 text-white font-bold rounded-[var(--radius-row)] text-xs cursor-pointer shadow-sm transition-colors",
              children: "حفظ الورد"
            }
          )
        ] })
      ]
    }
  ) });
}
function CatchUpModal({
  isOpen,
  onClose,
  activeKhatma,
  onApplyExtendDays
}) {
  if (!isOpen || !activeKhatma) return null;
  const start = new Date(activeKhatma.startDate);
  const now = /* @__PURE__ */ new Date();
  start.setHours(0, 0, 0, 0);
  now.setHours(0, 0, 0, 0);
  const diffDays = Math.floor((now.getTime() - start.getTime()) / (1e3 * 60 * 60 * 24));
  const daysRemaining = Math.max(1, activeKhatma.durationDays - diffDays);
  const remainingPages = Math.max(0, activeKhatma.totalPages - activeKhatma.currentPage);
  const originalDailyGoal = Math.max(1, Math.ceil(activeKhatma.totalPages / activeKhatma.durationDays));
  const neededDaysForOriginalTarget = Math.ceil(remainingPages / originalDailyGoal);
  const extraDaysNeededForOriginal = Math.max(1, neededDaysForOriginalTarget - daysRemaining);
  return /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-surface-card border border-line rounded-[var(--radius-card)] w-full max-w-md p-5 space-y-4 shadow-xl", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between pb-2 border-b border-line", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(SlidersVertical, { className: "w-5 h-5 text-accent-text" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "font-bold text-base text-text-primary", children: "تعديل الجدول والورد المرن" })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        "button",
        {
          type: "button",
          onClick: onClose,
          "aria-label": "إغلاق نافذة تعديل الجدول والورد",
          className: "p-1 text-text-muted hover:text-text-primary cursor-pointer transition-colors",
          children: /* @__PURE__ */ jsxRuntimeExports.jsx(X, { className: "w-5 h-5" })
        }
      )
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "space-y-3 text-xs", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-3.5 bg-surface-raised rounded-[var(--radius-row)] space-y-2.5 border border-accent/25", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "font-bold text-text-primary block", children: [
        "العودة للهدف المريح الأصلي (",
        toArabicNumbers(originalDailyGoal),
        " صفحة/يوم)"
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-text-secondary", children: [
        "إضافة +",
        formatArabicDayCount(extraDaysNeededForOriginal),
        " لجدول الختمة للعودة إلى معدل مريح."
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        "button",
        {
          type: "button",
          onClick: () => onApplyExtendDays(extraDaysNeededForOriginal),
          className: "w-full py-2.5 bg-accent hover:bg-accent/90 text-white font-bold rounded-[var(--radius-row)] cursor-pointer transition-colors",
          children: "تطبيق التمديد المريح"
        }
      )
    ] }) }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      "button",
      {
        type: "button",
        onClick: onClose,
        className: "w-full py-2.5 bg-surface-raised hover:bg-surface-page text-text-secondary border border-line font-bold rounded-[var(--radius-row)] text-xs cursor-pointer transition-colors",
        children: "إغلاق"
      }
    )
  ] }) });
}
function AttributionChoiceModal({
  pendingChoice,
  onChooseYear
}) {
  if (!pendingChoice) return null;
  return /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-surface-card border border-line rounded-[var(--radius-card)] w-full max-w-sm p-5 space-y-4 shadow-xl text-center", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "font-bold text-base text-text-primary", children: "نسب السنة الهجرية للختمة" }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-text-secondary", children: "تم إنجاز جهد هذه الختمة مناصفة بين سنتين هجريتين. على أي سنة تفضل احتسابها؟" }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "grid grid-cols-2 gap-2 pt-2", children: pendingChoice.years.map((yr) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
      "button",
      {
        type: "button",
        onClick: () => onChooseYear(yr),
        className: "py-2.5 bg-accent hover:bg-accent/90 text-white font-bold rounded-[var(--radius-row)] text-xs cursor-pointer shadow-sm transition-colors",
        children: [
          "سنة ",
          toArabicNumbers(yr),
          "هـ"
        ]
      },
      yr
    )) })
  ] }) });
}
const QuranModalsContainer = ({
  showGoalModal,
  onCloseGoalModal,
  currentHijriYear,
  goalInput,
  setGoalInput,
  onSaveGoal,
  showAddKhatma,
  onCloseAddKhatma,
  khatmaName,
  setKhatmaName,
  durationDays,
  setDurationDays,
  onCreateKhatma,
  updatingKhatmaId,
  onCloseUpdatePage,
  newPageVal,
  setNewPageVal,
  onUpdatePage,
  showCatchUpModal,
  onCloseCatchUpModal,
  activeKhatma,
  onApplyExtendDays,
  celebrationKhatma,
  onCloseCelebration,
  onShareKhatma,
  pendingUserChoiceKhatma,
  onChooseYear,
  showVerseCardMaker,
  onCloseVerseCardMaker
}) => {
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      AnnualGoalModal,
      {
        isOpen: showGoalModal,
        onClose: onCloseGoalModal,
        currentHijriYear,
        goalInput,
        setGoalInput,
        onSaveGoal
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      CreateKhatmaModal,
      {
        isOpen: showAddKhatma,
        onClose: onCloseAddKhatma,
        khatmaName,
        setKhatmaName,
        durationDays,
        setDurationDays,
        onCreateKhatma
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      UpdatePageModal,
      {
        isOpen: !!updatingKhatmaId,
        onClose: onCloseUpdatePage,
        newPageVal,
        setNewPageVal,
        onUpdatePage
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      CatchUpModal,
      {
        isOpen: showCatchUpModal,
        onClose: onCloseCatchUpModal,
        activeKhatma,
        onApplyExtendDays
      }
    ),
    celebrationKhatma && /* @__PURE__ */ jsxRuntimeExports.jsx(
      KhatmaCelebrationModal,
      {
        khatma: celebrationKhatma,
        onClose: onCloseCelebration,
        onShareKhatma
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      AttributionChoiceModal,
      {
        pendingChoice: pendingUserChoiceKhatma,
        onChooseYear
      }
    ),
    showVerseCardMaker && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 overflow-y-auto", children: /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "bg-surface-card border border-line rounded-[var(--radius-card)] w-full max-w-lg p-5 shadow-xl my-auto", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
      VerseCardMaker,
      {
        onClose: onCloseVerseCardMaker,
        isModal: true
      }
    ) }) })
  ] });
};
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
function useQuranTrackerLogic({
  khatmat,
  setKhatmat,
  quranSessions,
  setQuranSessions,
  propAnnualGoal = 12,
  propSetAnnualGoal
}) {
  const [activeTab, setActiveTab] = reactExports.useState("khatma");
  const [annualGoal, setAnnualGoal] = reactExports.useState(propAnnualGoal);
  const [showGoalModal, setShowGoalModal] = reactExports.useState(false);
  const [goalInput, setGoalInput] = reactExports.useState(annualGoal);
  const [juzProgressList, setJuzProgressList] = reactExports.useState(() => {
    return safeGetJSON("quran_juz_progress", Array.from({ length: 30 }, (_, i) => ({
      juzNumber: i + 1,
      status: "not_started",
      reviewIntervalDays: 30
    })));
  });
  const [routines, setRoutines] = reactExports.useState(() => {
    return safeGetJSON("quran_routines", [
      {
        id: "1",
        type: "memorize",
        unitType: "pages",
        unitValue: 1,
        surahOrJuz: "جزء عمّ",
        reminderDays: [0, 1, 2, 3, 4, 5, 6],
        reminderTime: "20:00",
        notificationEnabled: false,
        createdAt: formatDateKey(/* @__PURE__ */ new Date())
      }
    ]);
  });
  reactExports.useEffect(() => {
    safeSetJSON("quran_juz_progress", juzProgressList);
  }, [juzProgressList]);
  reactExports.useEffect(() => {
    safeSetJSON("quran_routines", routines);
  }, [routines]);
  const [showAddKhatma, setShowAddKhatma] = reactExports.useState(false);
  const [khatmaName, setKhatmaName] = reactExports.useState("ختمتي المباركة");
  const [durationDays, setDurationDays] = reactExports.useState(30);
  const [updatingKhatmaId, setUpdatingKhatmaId] = reactExports.useState(null);
  const [newPageVal, setNewPageVal] = reactExports.useState(0);
  const [showCatchUpModal, setShowCatchUpModal] = reactExports.useState(false);
  const [showCatchUpSuccessToast, setShowCatchUpSuccessToast] = reactExports.useState(false);
  const [showVerseCardMaker, setShowVerseCardMaker] = reactExports.useState(false);
  const [celebrationKhatma, setCelebrationKhatma] = reactExports.useState(null);
  const [pendingUserChoiceKhatma, setPendingUserChoiceKhatma] = reactExports.useState(null);
  reactExports.useEffect(() => {
    const handleAndroidBack = (e) => {
      if (showVerseCardMaker) {
        e.preventDefault();
        setShowVerseCardMaker(false);
      } else if (celebrationKhatma) {
        e.preventDefault();
        setCelebrationKhatma(null);
      } else if (pendingUserChoiceKhatma) {
        e.preventDefault();
        setPendingUserChoiceKhatma(null);
      } else if (showCatchUpModal) {
        e.preventDefault();
        setShowCatchUpModal(false);
      } else if (updatingKhatmaId) {
        e.preventDefault();
        setUpdatingKhatmaId(null);
      } else if (showAddKhatma) {
        e.preventDefault();
        setShowAddKhatma(false);
      } else if (showGoalModal) {
        e.preventDefault();
        setShowGoalModal(false);
      }
    };
    window.addEventListener("salah_android_back", handleAndroidBack);
    return () => window.removeEventListener("salah_android_back", handleAndroidBack);
  }, [
    showVerseCardMaker,
    celebrationKhatma,
    pendingUserChoiceKhatma,
    showCatchUpModal,
    updatingKhatmaId,
    showAddKhatma,
    showGoalModal
  ]);
  const activeKhatma = khatmat.find((k) => k.status === "active");
  const currentHijriYear = getHijriDate(/* @__PURE__ */ new Date()).year;
  const handleCreateKhatma = (e) => {
    e.preventDefault();
    const updatedKhatmat = khatmat.map((k) => k.status === "active" ? { ...k, status: "completed" } : k);
    const finalDuration = isNaN(durationDays) || durationDays <= 0 ? 30 : durationDays;
    const newKhatma = {
      id: safeUUID(),
      name: khatmaName,
      startDate: formatDateKey(/* @__PURE__ */ new Date()),
      durationDays: finalDuration,
      totalPages: 604,
      currentPage: 0,
      status: "active"
    };
    setKhatmat([...updatedKhatmat, newKhatma]);
    setShowAddKhatma(false);
  };
  const handleUpdatePage = (e) => {
    e.preventDefault();
    if (!updatingKhatmaId) return;
    const targetK = khatmat.find((k) => k.id === updatingKhatmaId);
    if (!targetK) {
      setUpdatingKhatmaId(null);
      return;
    }
    const total = targetK.totalPages > 0 ? targetK.totalPages : 604;
    const val = isNaN(newPageVal) ? targetK.currentPage : newPageVal;
    const clampedPage = Math.min(total, Math.max(0, val));
    const delta = clampedPage - targetK.currentPage;
    if (delta === 0) {
      setUpdatingKhatmaId(null);
      return;
    }
    const todayStr = formatDateKey(/* @__PURE__ */ new Date());
    const res = addQuranPages(
      { quranSessions, khatmat },
      todayStr,
      {
        pages: delta,
        khatmaId: targetK.id,
        isCorrection: true,
        syncActiveKhatma: true,
        todayStr
      }
    );
    if (res.ok) {
      setQuranSessions(res.state.quranSessions);
      if (res.state.khatmat) {
        setKhatmat(res.state.khatmat);
      }
      if (res.khatmaCompletion) {
        const { khatma: completedK, attribution } = res.khatmaCompletion;
        if (attribution.needsUserChoice && attribution.pageShares) {
          setPendingUserChoiceKhatma({
            khatma: completedK,
            years: attribution.pageShares.map((p) => p.year)
          });
        }
        setCelebrationKhatma(completedK);
      }
    }
    setUpdatingKhatmaId(null);
  };
  const handleSaveGoal = (e) => {
    e.preventDefault();
    const g = isNaN(goalInput) || goalInput <= 0 ? 12 : goalInput;
    setAnnualGoal(g);
    if (propSetAnnualGoal) propSetAnnualGoal(g);
    setShowGoalModal(false);
  };
  const completedKhatmat = khatmat.filter((k) => k.status === "completed");
  const khatmatByHijriYear = {};
  completedKhatmat.forEach((k) => {
    const yr = k.attributedHijriYear || (k.completedAt ? getHijriDate(new Date(k.completedAt)).year : currentHijriYear);
    khatmatByHijriYear[yr] = (khatmatByHijriYear[yr] || 0) + 1;
  });
  const currentYearKhatmatCount = khatmatByHijriYear[currentHijriYear] || 0;
  const previousHijriYears = Object.keys(khatmatByHijriYear).map(Number).filter((y) => y !== currentHijriYear).sort((a, b) => b - a);
  return {
    activeTab,
    setActiveTab,
    annualGoal,
    showGoalModal,
    setShowGoalModal,
    goalInput,
    setGoalInput,
    juzProgressList,
    setJuzProgressList,
    routines,
    setRoutines,
    showAddKhatma,
    setShowAddKhatma,
    khatmaName,
    setKhatmaName,
    durationDays,
    setDurationDays,
    updatingKhatmaId,
    setUpdatingKhatmaId,
    newPageVal,
    setNewPageVal,
    showCatchUpModal,
    setShowCatchUpModal,
    showCatchUpSuccessToast,
    setShowCatchUpSuccessToast,
    showVerseCardMaker,
    setShowVerseCardMaker,
    celebrationKhatma,
    setCelebrationKhatma,
    pendingUserChoiceKhatma,
    setPendingUserChoiceKhatma,
    activeKhatma,
    currentHijriYear,
    currentYearKhatmatCount,
    previousHijriYears,
    khatmatByHijriYear,
    handleCreateKhatma,
    handleUpdatePage,
    handleSaveGoal
  };
}
function QuranTracker({
  khatmat,
  setKhatmat,
  quranSessions,
  setQuranSessions,
  annualKhatmaGoal: propAnnualGoal = 12,
  setAnnualKhatmaGoal: propSetAnnualGoal
}) {
  const logic = useQuranTrackerLogic({
    khatmat,
    setKhatmat,
    quranSessions,
    setQuranSessions,
    propAnnualGoal,
    propSetAnnualGoal
  });
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { id: "quran-tracker-root", className: "space-y-5 text-right", dir: "rtl", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between gap-2", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        "div",
        {
          role: "tablist",
          "aria-label": "أقسام القرآن الكريم",
          className: "flex flex-1 items-center gap-1 p-1 bg-surface-raised border border-line rounded-[var(--radius-row)]",
          children: [
            { id: "khatma", label: "الختمة" },
            { id: "memorization", label: "الحفظ والمراجعة" },
            { id: "history", label: "السجل" }
          ].map((tab) => {
            const active = logic.activeTab === tab.id;
            return /* @__PURE__ */ jsxRuntimeExports.jsx(
              "button",
              {
                type: "button",
                role: "tab",
                "aria-selected": active,
                onClick: () => logic.setActiveTab(tab.id),
                className: `flex-1 min-h-10 py-2 px-2.5 text-xs font-black rounded-lg transition-all cursor-pointer whitespace-nowrap border ${active ? "bg-surface-card text-accent-text border-line shadow-xs" : "border-transparent text-text-muted hover:text-text-primary"}`,
                children: tab.label
              },
              tab.id
            );
          })
        }
      ),
      /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "button",
        {
          type: "button",
          onClick: () => logic.setShowVerseCardMaker(true),
          className: "min-h-11 py-2 px-3 bg-gold/10 hover:bg-gold/20 text-gold-text border border-gold/30 rounded-[var(--radius-row)] text-xs font-black flex items-center gap-1.5 transition-all cursor-pointer shrink-0",
          "aria-label": "صانع البطاقات",
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Sparkles, { className: "w-4 h-4 shrink-0" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "hidden sm:inline", children: "صانع البطاقات" })
          ]
        }
      )
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(AnimatePresence, { mode: "wait", initial: false, children: /* @__PURE__ */ jsxRuntimeExports.jsxs(
      motion.div,
      {
        initial: { opacity: 0, y: 6 },
        animate: { opacity: 1, y: 0 },
        exit: { opacity: 0, y: -4 },
        transition: { duration: 0.16, ease: [0.22, 1, 0.36, 1] },
        children: [
          logic.activeTab === "khatma" && /* @__PURE__ */ jsxRuntimeExports.jsx(
            KhatmaMainTab,
            {
              currentHijriYear: logic.currentHijriYear,
              annualGoal: logic.annualGoal,
              currentYearKhatmatCount: logic.currentYearKhatmatCount,
              previousHijriYears: logic.previousHijriYears,
              khatmatByHijriYear: logic.khatmatByHijriYear,
              onOpenGoalModal: () => {
                logic.setGoalInput(logic.annualGoal);
                logic.setShowGoalModal(true);
              },
              activeKhatma: logic.activeKhatma,
              setKhatmat,
              quranSessions,
              setQuranSessions,
              onOpenAddKhatma: () => logic.setShowAddKhatma(true),
              onOpenUpdatePage: (khatmaId, currentPage) => {
                logic.setUpdatingKhatmaId(khatmaId);
                logic.setNewPageVal(currentPage);
              },
              onOpenCatchUpModal: () => logic.setShowCatchUpModal(true),
              showCatchUpSuccessToast: logic.showCatchUpSuccessToast,
              setShowCatchUpSuccessToast: logic.setShowCatchUpSuccessToast,
              setPendingUserChoiceKhatma: logic.setPendingUserChoiceKhatma,
              setCelebrationKhatma: logic.setCelebrationKhatma
            }
          ),
          logic.activeTab === "memorization" && /* @__PURE__ */ jsxRuntimeExports.jsx(
            MemorizationTab,
            {
              quranSessions,
              setQuranSessions,
              juzProgressList: logic.juzProgressList,
              setJuzProgressList: logic.setJuzProgressList,
              routines: logic.routines,
              setRoutines: logic.setRoutines
            }
          ),
          logic.activeTab === "history" && /* @__PURE__ */ jsxRuntimeExports.jsx(
            QuranHistoryTab,
            {
              quranSessions,
              setQuranSessions
            }
          )
        ]
      },
      logic.activeTab
    ) }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      QuranModalsContainer,
      {
        showGoalModal: logic.showGoalModal,
        onCloseGoalModal: () => logic.setShowGoalModal(false),
        currentHijriYear: logic.currentHijriYear,
        goalInput: logic.goalInput,
        setGoalInput: logic.setGoalInput,
        onSaveGoal: logic.handleSaveGoal,
        showAddKhatma: logic.showAddKhatma,
        onCloseAddKhatma: () => logic.setShowAddKhatma(false),
        khatmaName: logic.khatmaName,
        setKhatmaName: logic.setKhatmaName,
        durationDays: logic.durationDays,
        setDurationDays: logic.setDurationDays,
        onCreateKhatma: logic.handleCreateKhatma,
        updatingKhatmaId: logic.updatingKhatmaId,
        onCloseUpdatePage: () => logic.setUpdatingKhatmaId(null),
        newPageVal: logic.newPageVal,
        setNewPageVal: logic.setNewPageVal,
        onUpdatePage: logic.handleUpdatePage,
        showCatchUpModal: logic.showCatchUpModal,
        onCloseCatchUpModal: () => logic.setShowCatchUpModal(false),
        activeKhatma: logic.activeKhatma,
        onApplyExtendDays: (addDays) => {
          if (logic.activeKhatma) {
            setKhatmat(
              (prev) => prev.map((k) => {
                var _a;
                return k.id === ((_a = logic.activeKhatma) == null ? void 0 : _a.id) ? { ...k, durationDays: k.durationDays + addDays } : k;
              })
            );
            logic.setShowCatchUpSuccessToast(true);
            logic.setShowCatchUpModal(false);
          }
        },
        celebrationKhatma: logic.celebrationKhatma,
        onCloseCelebration: () => logic.setCelebrationKhatma(null),
        onShareKhatma: () => {
          logic.setCelebrationKhatma(null);
          logic.setShowVerseCardMaker(true);
        },
        pendingUserChoiceKhatma: logic.pendingUserChoiceKhatma,
        onChooseYear: (chosenYr) => {
          if (logic.pendingUserChoiceKhatma) {
            setKhatmat(
              (prev) => prev.map(
                (k) => {
                  var _a;
                  return k.id === ((_a = logic.pendingUserChoiceKhatma) == null ? void 0 : _a.khatma.id) ? { ...k, attributedHijriYear: chosenYr } : k;
                }
              )
            );
            logic.setPendingUserChoiceKhatma(null);
          }
        },
        showVerseCardMaker: logic.showVerseCardMaker,
        onCloseVerseCardMaker: () => logic.setShowVerseCardMaker(false)
      }
    )
  ] });
}
export {
  QuranTracker as default
};
