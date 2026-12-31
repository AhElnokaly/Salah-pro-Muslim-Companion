import { j as jsxRuntimeExports, bg as LayoutGrid, a1 as Landmark, z as Clock, b5 as ChartColumn, aw as Leaf, C as Compass, Z as Zap, ai as CircleDot, w as Calendar, b8 as Palette, a as Sparkles, aj as BellOff, e as Moon, t as BookOpen, ak as Pin, aV as Download, ae as Smartphone, r as reactExports, B as Bell, M as MapPin, bk as Signal, bl as Wifi, aR as Battery, bm as Phone, ah as MessageSquare, bb as Globe, s as Check, Q as Star, bn as Gem, al as SlidersHorizontal, aM as ArrowRight, L as Lightbulb, x as ChevronUp, G as ChevronDown } from "./vendor-core-QUfwNuuy.js";
import { T as ToggleSwitch, t as toArabicNumbers, ax as getMoonPhaseInfo, an as useAuthoritativeClock, aC as updateNativeWidgetData, a8 as parseTimeToMinutes } from "./index-xYdAOnAt.js";
import "./vendor-libs-DdQOCVbi.js";
import "./vendor-capacitor-yPE3jE13.js";
function WidgetControls({
  widgetType = "custom",
  setWidgetType,
  widgetTheme,
  setWidgetTheme,
  cardSize = "medium",
  setCardSize,
  clockStyle,
  setClockStyle,
  prayerDisplay,
  setPrayerDisplay,
  showMoonPhase,
  setShowMoonPhase,
  showDate,
  setShowDate,
  showKhushuBtn = true,
  setShowKhushuBtn,
  showDhikr,
  setShowDhikr,
  showAyah,
  setShowAyah,
  showQibla,
  setShowQibla,
  showSubhaBtn,
  setShowSubhaBtn,
  showProgressBar,
  setShowProgressBar,
  handlePinWidget,
  handleDownloadWidgetSVG
}) {
  const sizeOptions = [
    { id: "compact", name: "مصغر", dim: "٢×٢", desc: "الصلاة القادمة والوقت فقط" },
    { id: "medium", name: "عريض", dim: "٤×٢", desc: "الصلوات الخمس والتاريخ الهجري", badge: "الأكثر استخداماً" },
    { id: "large", name: "كبير", dim: "٤×٤", desc: "شامل: الصلوات، الأذكار، والتسبيح" }
  ];
  const themeOptions = [
    { id: "glass", label: "زجاج بلوري", dotClass: "bg-zinc-200 border border-zinc-400" },
    { id: "onyx", label: "ليلي داكن", dotClass: "bg-zinc-950 border border-zinc-600" },
    { id: "green", label: "زمردي", dotClass: "bg-emerald-500" },
    { id: "gold", label: "ذهبي", dotClass: "bg-amber-400" },
    { id: "dark-blue", label: "كحلي هادئ", dotClass: "bg-sky-700" },
    { id: "amber", label: "غروب دافئ", dotClass: "bg-orange-500" }
  ];
  const toggleItems = [
    {
      id: "khushu",
      label: "زر وضع الخشوع السريع",
      Icon: BellOff,
      value: showKhushuBtn,
      toggle: (v) => setShowKhushuBtn && setShowKhushuBtn(v)
    },
    {
      id: "progress",
      label: "شريط تقدم الصلاة القادمة",
      Icon: Clock,
      value: showProgressBar,
      toggle: (v) => setShowProgressBar(v)
    },
    {
      id: "date",
      label: "التاريخ الهجري واليوم",
      Icon: Calendar,
      value: showDate,
      toggle: (v) => setShowDate(v)
    },
    {
      id: "moon",
      label: "طور القمر الهجري",
      Icon: Moon,
      value: showMoonPhase,
      toggle: (v) => setShowMoonPhase(v)
    },
    {
      id: "subha",
      label: "زر التسبيح التفاعلي",
      Icon: CircleDot,
      value: showSubhaBtn,
      toggle: (v) => setShowSubhaBtn(v)
    },
    {
      id: "dhikr",
      label: "ذكر ودعاء اليوم",
      Icon: Sparkles,
      value: showDhikr,
      toggle: (v) => setShowDhikr(v)
    },
    {
      id: "ayah",
      label: "آية قرآنية كريمة",
      Icon: BookOpen,
      value: showAyah,
      toggle: (v) => setShowAyah(v)
    },
    {
      id: "qibla",
      label: "اتجاه القبلة والمدينة",
      Icon: Compass,
      value: showQibla,
      toggle: (v) => setShowQibla(v)
    }
  ];
  const shapeOptions = [
    { id: "custom", name: "الافتراضي المتكامل", Icon: Landmark },
    { id: "timeline", name: "خط زمني أفقي", Icon: Clock },
    { id: "grid", name: "شبكي للصلوات", Icon: ChartColumn },
    { id: "teal", name: "زمردي مختصر", Icon: Leaf },
    { id: "analog", name: "ساعة عقارب", Icon: Compass },
    { id: "compact", name: "شريط فائق الإيجاز", Icon: Zap },
    { id: "dhikr", name: "بطاقة أذكار", Icon: CircleDot },
    { id: "calendar", name: "تقويم هجري", Icon: Calendar }
  ];
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "md:col-span-7 space-y-4 flex flex-col justify-between", dir: "rtl", children: [
    setWidgetType && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-2 text-right", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between gap-2", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("label", { className: "text-xs font-bold text-gold-text flex items-center gap-1.5", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(LayoutGrid, { className: "w-3.5 h-3.5 shrink-0" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "١. اختر شكل ونموذج الـ Widget:" })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[11px] font-medium text-text-muted", children: "٨ نماذج" })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "grid grid-cols-2 sm:grid-cols-4 gap-2", children: shapeOptions.map(({ id, name, Icon }) => {
        const isSelected = widgetType === id;
        return /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "button",
          {
            type: "button",
            onClick: () => setWidgetType(id),
            className: `min-h-10 p-2 rounded-[var(--radius-row)] border text-xs font-bold transition-colors cursor-pointer flex items-center justify-center gap-1.5 ${isSelected ? "bg-gold/15 border-gold text-gold-text" : "bg-surface-raised/60 border-line text-text-secondary hover:text-text-primary"}`,
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { className: "w-3.5 h-3.5 shrink-0" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "truncate", children: name })
            ]
          },
          id
        );
      }) })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-2 text-right", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between gap-2", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("label", { className: "text-xs font-bold text-text-primary flex items-center gap-1.5", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(LayoutGrid, { className: "w-3.5 h-3.5 text-accent-text shrink-0" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "٢. اختر مقاس الـ Widget على شاشتك:" })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[11px] font-medium text-text-muted", children: "مقاس مرن" })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "grid grid-cols-3 gap-2", children: sizeOptions.map((opt) => {
        const isSel = cardSize === opt.id;
        return /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "button",
          {
            type: "button",
            onClick: () => setCardSize && setCardSize(opt.id),
            className: `p-2.5 rounded-[var(--radius-row)] border text-right transition-colors cursor-pointer flex flex-col justify-between relative ${isSel ? "bg-accent/10 border-accent text-accent-text" : "bg-surface-raised/60 border-line text-text-primary hover:bg-surface-raised"}`,
            children: [
              opt.badge && /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "inline-block w-fit mb-1 bg-gold/15 text-gold-text border border-gold/30 font-bold text-[10px] px-1.5 py-0.5 rounded-md", children: opt.badge }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-1 flex-wrap", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs font-bold", children: opt.name }),
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-[11px] tabular-nums text-text-muted font-semibold", children: [
                    "(",
                    opt.dim,
                    ")"
                  ] })
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-[11px] text-text-muted mt-1 leading-snug line-clamp-2", children: opt.desc })
              ] })
            ]
          },
          opt.id
        );
      }) })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-2 text-right", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("label", { className: "text-xs font-bold text-text-primary flex items-center gap-1.5", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Palette, { className: "w-3.5 h-3.5 text-accent-text shrink-0" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "٣. النمط اللوني والخلفية:" })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "grid grid-cols-3 sm:grid-cols-6 gap-2", children: themeOptions.map((t) => {
        const isSel = widgetTheme === t.id;
        return /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "button",
          {
            type: "button",
            onClick: () => setWidgetTheme(t.id),
            className: `min-h-10 py-2 px-1.5 rounded-[var(--radius-row)] border text-xs font-bold cursor-pointer flex items-center justify-center gap-1.5 transition-colors ${isSel ? "bg-accent/15 border-accent text-accent-text" : "bg-surface-raised/60 border-line text-text-secondary hover:text-text-primary"}`,
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: `w-2.5 h-2.5 rounded-full shrink-0 ${t.dotClass}` }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "truncate", children: t.label })
            ]
          },
          t.id
        );
      }) })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-3.5 rounded-[var(--radius-row)] border border-line bg-surface-raised/60 space-y-3", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between border-b border-line pb-2", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-xs font-bold text-gold-text flex items-center gap-1.5", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Sparkles, { className: "w-3.5 h-3.5 shrink-0" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "٤. تخصيص محتويات الودجت الذكي:" })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[11px] font-medium text-text-muted", children: "تحكم مباشر" })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1.5", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "font-bold text-text-secondary block text-xs", children: "نمط الساعة:" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex gap-1 bg-surface-card border border-line p-1 rounded-[var(--radius-row)]", children: [
            { id: "none", label: "إخفاء" },
            { id: "digital", label: "رقمية" },
            { id: "analog", label: "عقارب" }
          ].map((opt) => /* @__PURE__ */ jsxRuntimeExports.jsx(
            "button",
            {
              type: "button",
              onClick: () => setClockStyle(opt.id),
              className: `flex-1 min-h-8 py-1 rounded-lg text-xs font-bold cursor-pointer transition-colors ${clockStyle === opt.id ? "bg-accent text-white" : "text-text-secondary hover:text-text-primary"}`,
              children: opt.label
            },
            opt.id
          )) })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1.5", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "font-bold text-text-secondary block text-xs", children: "عرض الصلوات:" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex gap-1 bg-surface-card border border-line p-1 rounded-[var(--radius-row)]", children: [
            { id: "none", label: "إخفاء" },
            { id: "next_only", label: "القادمة" },
            { id: "all_prayers", label: "الخمس" }
          ].map((opt) => /* @__PURE__ */ jsxRuntimeExports.jsx(
            "button",
            {
              type: "button",
              onClick: () => setPrayerDisplay(opt.id),
              className: `flex-1 min-h-8 py-1 rounded-lg text-xs font-bold cursor-pointer transition-colors ${prayerDisplay === opt.id ? "bg-accent text-white" : "text-text-secondary hover:text-text-primary"}`,
              children: opt.label
            },
            opt.id
          )) })
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "grid grid-cols-1 sm:grid-cols-2 gap-2", children: toggleItems.map(({ id, label, Icon, value, toggle }) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "div",
        {
          onClick: () => toggle(!value),
          role: "button",
          tabIndex: 0,
          onKeyDown: (e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              toggle(!value);
            }
          },
          className: `min-h-11 px-3 py-2 rounded-[var(--radius-row)] border flex items-center justify-between gap-2 cursor-pointer transition-colors ${value ? "bg-accent/10 border-accent/35 text-text-primary" : "bg-surface-card border-line text-text-secondary hover:text-text-primary"}`,
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2 min-w-0", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { className: `w-3.5 h-3.5 shrink-0 ${value ? "text-accent-text" : "text-text-muted"}` }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs font-bold truncate", children: label })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              ToggleSwitch,
              {
                size: "sm",
                checked: value,
                onChange: toggle,
                ariaLabel: label
              }
            )
          ]
        },
        id
      )) })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-3.5 rounded-[var(--radius-row)] border border-line bg-surface-raised/60 space-y-2.5", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs font-bold text-text-secondary block", children: "حفظ المكون واستخدامه على هاتفك:" }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-1 sm:grid-cols-2 gap-2", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "button",
          {
            type: "button",
            onClick: handlePinWidget,
            className: "min-h-10 py-2.5 px-3 bg-accent hover:opacity-95 text-white font-bold text-xs rounded-[var(--radius-row)] transition-opacity flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap",
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(Pin, { className: "w-3.5 h-3.5 shrink-0" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "تثبيت باللوحة الرئيسية" })
            ]
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "button",
          {
            type: "button",
            onClick: handleDownloadWidgetSVG,
            className: "min-h-10 py-2.5 px-3 font-bold text-xs rounded-[var(--radius-row)] transition-colors flex items-center justify-center gap-1.5 cursor-pointer border border-line bg-surface-card text-text-primary hover:bg-surface-raised whitespace-nowrap",
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(Download, { className: "w-3.5 h-3.5 text-gold-text shrink-0" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "تحميل كملف SVG" })
            ]
          }
        )
      ] })
    ] })
  ] });
}
const WidgetSimulatorHeader = ({
  wallpapers,
  activeWallpaper,
  onSelectWallpaper
}) => {
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-4 sm:p-5 flex flex-col md:flex-row justify-between items-start md:items-center gap-3 border-b border-line", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-3", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-10 h-10 rounded-xl bg-accent/10 border border-accent/25 text-accent-text flex items-center justify-center shrink-0", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Smartphone, { className: "w-5 h-5" }) }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "text-right", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "text-sm sm:text-base font-extrabold text-text-primary leading-tight", children: "تطبيقات شاشة الهاتف (Widgets Lab)" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-text-muted font-medium mt-0.5", children: "صمّم، جرّب، وحمّل المكونات الذكية التفاعلية الخاصة بهاتفك مباشرة" })
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2 px-3 py-1.5 rounded-[var(--radius-row)] border border-line bg-surface-raised/70 shrink-0", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs font-bold text-text-secondary", children: "الخلفية:" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex items-center gap-1.5", children: wallpapers.map((w) => /* @__PURE__ */ jsxRuntimeExports.jsx(
        "button",
        {
          type: "button",
          onClick: () => onSelectWallpaper(w.id),
          "aria-label": `اختيار خلفية الشاشة: ${w.name}`,
          className: `w-5 h-5 rounded-full border transition-transform hover:scale-110 cursor-pointer ${w.style} ${activeWallpaper === w.id ? "ring-2 ring-accent scale-110" : ""}`,
          title: w.name
        },
        w.id
      )) })
    ] })
  ] });
};
const SimulatorCustomWidget = ({
  themeClass,
  cardSize = "medium",
  showDate,
  dayNameArabic,
  currentDayDigit,
  currentMonthName,
  currentYear,
  showMoonPhase,
  clockStyle,
  internalTime,
  hrDeg,
  minDeg,
  secDeg,
  prayerDisplay,
  nextPrayer,
  currentPrayer,
  prayerTimes,
  showProgressBar,
  timeRemainingStr,
  getFormattedTimeRemaining,
  getPrayerProgressPercent,
  getArabicName,
  showKhushuBtn = true,
  showDhikr,
  showAyah,
  showQibla,
  settings,
  showSubhaBtn,
  subhaCount,
  setSubhaCount
}) => {
  const [isSimulatedKhushu, setIsSimulatedKhushu] = reactExports.useState(false);
  const isCompact = cardSize === "compact";
  const isLarge = cardSize === "large";
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(
    "div",
    {
      className: `w-full rounded-[22px] p-3 flex flex-col justify-between transition-all duration-300 border text-right select-none relative overflow-hidden shadow-xl ${isCompact ? "min-h-[140px] space-y-1.5" : isLarge ? "min-h-[260px] space-y-2.5" : "min-h-[185px] space-y-2"} ${themeClass}`,
      dir: "rtl",
      children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "absolute inset-0 pointer-events-none select-none overflow-hidden shrink-0 z-0", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "img",
            {
              src: "/images/mosque_dark.jpg",
              alt: "خلفية المسجد",
              className: "w-full h-full object-cover object-center"
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "absolute inset-0 bg-[#070E20]/75" })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "absolute -top-10 -end-10 w-24 h-24 bg-amber-400/10 rounded-full blur-xl pointer-events-none z-0" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "relative z-10 flex flex-col justify-between h-full w-full space-y-2", children: [
          showDate && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex justify-between items-center border-b border-white/10 pb-1.5 text-[8.5px] font-bold", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-white/95 flex items-center gap-1 truncate", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: dayNameArabic }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "•" }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-amber-300 tabular-nums font-black", children: [
                toArabicNumbers(currentDayDigit),
                " ",
                currentMonthName,
                " ",
                toArabicNumbers(currentYear),
                " هـ"
              ] })
            ] }),
            showMoonPhase && /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-amber-300 bg-amber-400/15 px-1.5 py-0.5 rounded-full text-[7.5px] flex items-center gap-1 font-bold shrink-0 border border-amber-400/20", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(Moon, { className: "w-2.5 h-2.5 shrink-0" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: getMoonPhaseInfo(currentDayDigit).name })
            ] })
          ] }),
          clockStyle === "digital" && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "text-center py-1 bg-black/25 rounded-xl border border-white/5", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[17px] font-black tabular-nums tracking-widest text-white leading-none block", children: toArabicNumbers(
              internalTime.toLocaleTimeString("ar-EG", {
                hour: "2-digit",
                minute: "2-digit",
                second: isCompact ? void 0 : "2-digit"
              })
            ) }),
            !isCompact && /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[6.5px] font-bold text-amber-300/80 block mt-0.5", children: "التوقيت المحلي" })
          ] }),
          clockStyle === "analog" && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-center gap-2.5 py-1", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "w-[48px] h-[48px] rounded-full bg-black/40 border border-white/20 relative flex items-center justify-center shrink-0 shadow-inner", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "absolute top-0.5 text-[5.5px] font-black text-amber-400", children: "١٢" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "absolute end-1 text-[5.5px] font-black text-white/40", children: "٣" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "absolute bottom-0.5 text-[5.5px] font-black text-white/40", children: "٦" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "absolute start-1 text-[5.5px] font-black text-white/40", children: "٩" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "div",
                {
                  className: "absolute bg-gradient-to-t from-amber-400 to-amber-200 rounded-full",
                  style: {
                    width: "2px",
                    height: "13px",
                    left: "50%",
                    bottom: "50%",
                    transformOrigin: "bottom center",
                    transform: `translateX(-50%) rotate(${hrDeg}deg)`
                  }
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "div",
                {
                  className: "absolute bg-white rounded-full",
                  style: {
                    width: "1.5px",
                    height: "17px",
                    left: "50%",
                    bottom: "50%",
                    transformOrigin: "bottom center",
                    transform: `translateX(-50%) rotate(${minDeg}deg)`
                  }
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "div",
                {
                  className: "absolute bg-red-400 rounded-full",
                  style: {
                    width: "1px",
                    height: "19px",
                    left: "50%",
                    bottom: "50%",
                    transformOrigin: "bottom center",
                    transform: `translateX(-50%) rotate(${secDeg}deg)`
                  }
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-1.5 h-1.5 rounded-full bg-red-500 border border-white z-10" })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "text-right", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[7px] font-bold text-amber-300/90 block", children: "الساعة" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[10.5px] tabular-nums font-black text-white", children: toArabicNumbers(
                internalTime.toLocaleTimeString("ar-EG", { hour: "2-digit", minute: "2-digit" })
              ) })
            ] })
          ] }),
          prayerDisplay !== "none" && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-black/30 p-2 rounded-xl border border-white/10 space-y-1.5", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex justify-between items-center text-[9px] gap-1", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-1.5 min-w-0", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "w-2 h-2 rounded-full bg-emerald-400 shrink-0" }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "font-black text-white truncate", children: [
                  "الصلاة القادمة: صلاة ",
                  getArabicName(nextPrayer)
                ] })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[8.5px] tabular-nums font-black text-amber-300 bg-amber-400/15 px-1.5 py-0.5 rounded-md border border-amber-400/25 shrink-0", children: toArabicNumbers(prayerTimes[nextPrayer] || "") })
            ] }),
            showProgressBar && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1 pt-1 border-t border-white/5", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex justify-between items-center text-[7.5px] font-bold", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-amber-200/90 flex items-center gap-1", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(Clock, { className: "w-2.5 h-2.5 shrink-0" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "متبقي:" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "tabular-nums font-black text-amber-300", children: getFormattedTimeRemaining(timeRemainingStr) })
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-white/60 tabular-nums text-[7px]", children: [
                  "(",
                  toArabicNumbers(getPrayerProgressPercent()),
                  "٪)"
                ] })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-full bg-black/50 h-1.5 rounded-full overflow-hidden p-0.5 border border-white/10", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
                "div",
                {
                  className: "bg-gradient-to-r from-emerald-400 via-teal-400 to-amber-400 h-full rounded-full transition-all duration-700",
                  style: { width: `${getPrayerProgressPercent()}%` }
                }
              ) })
            ] })
          ] }),
          (prayerDisplay === "all_prayers" || !isCompact && prayerDisplay !== "none") && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "grid grid-cols-6 gap-1 text-center bg-black/30 rounded-xl p-1 border border-white/10", children: ["Fajr", "Sunrise", "Dhuhr", "Asr", "Maghrib", "Isha"].map((pName) => {
            const isCurrent = currentPrayer === pName;
            const isNext = nextPrayer === pName;
            const prayerTime = prayerTimes[pName] || "٠٠:٠٠";
            const label = pName === "Sunrise" ? "الشروق" : getArabicName(pName);
            return /* @__PURE__ */ jsxRuntimeExports.jsxs(
              "div",
              {
                className: `py-1 px-0.5 rounded-lg transition-colors ${isNext ? "bg-amber-400 text-zinc-950 font-black" : isCurrent ? "bg-emerald-500/30 text-emerald-300 font-bold border border-emerald-500/40" : "text-white/80"}`,
                children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: `text-[6.5px] block truncate ${pName === "Sunrise" ? "text-amber-300/90 font-bold" : "font-bold"}`, children: label }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[7.5px] block font-black tabular-nums mt-0.5 leading-none", children: toArabicNumbers(prayerTime) })
                ]
              },
              pName
            );
          }) }),
          !isCompact && showDhikr && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-center py-0.5", children: /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-[8.5px] font-black text-amber-100/95 font-serif leading-snug", children: "«سُبْحَانَ اللَّهِ وَبِحَمْدِهِ ، سُبْحَانَ اللَّهِ الْعَظِيمِ»" }) }),
          isLarge && showAyah && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-center py-1 bg-white/5 rounded-xl px-2 border border-white/5", children: /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-[8px] font-bold text-emerald-200 font-serif leading-snug", children: "«أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ» [الرعد: ٢٨]" }) }),
          showQibla && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex justify-between items-center bg-black/25 px-2 py-1 rounded-xl text-[7.5px] border border-white/5", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "font-bold text-amber-300 flex items-center gap-1", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(Compass, { className: "w-2.5 h-2.5" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "القبلة: ١٣٦° جنوب شرق" })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-white/60 truncate", children: settings.cityName || "الإسكندرية" })
          ] }),
          (showSubhaBtn || showKhushuBtn) && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between gap-1.5 pt-0.5", children: [
            showSubhaBtn && /* @__PURE__ */ jsxRuntimeExports.jsxs(
              "button",
              {
                type: "button",
                onClick: () => setSubhaCount((c) => c + 1),
                className: "flex-1 bg-amber-400 hover:bg-amber-300 active:scale-95 text-zinc-950 font-black text-[8.5px] py-1 px-2 rounded-lg transition-all flex items-center justify-center gap-1 cursor-pointer",
                children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(CircleDot, { className: "w-2.5 h-2.5 shrink-0" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
                    "تسبيح (",
                    toArabicNumbers(subhaCount),
                    ")"
                  ] })
                ]
              }
            ),
            showKhushuBtn && /* @__PURE__ */ jsxRuntimeExports.jsxs(
              "button",
              {
                type: "button",
                onClick: () => setIsSimulatedKhushu(!isSimulatedKhushu),
                className: `py-1 px-2 rounded-lg text-[8px] font-black transition-all flex items-center justify-center gap-1 cursor-pointer shrink-0 border ${isSimulatedKhushu ? "bg-emerald-500 text-zinc-950 border-emerald-400" : "bg-white/10 hover:bg-white/15 text-white/90 border-white/10"}`,
                children: [
                  isSimulatedKhushu ? /* @__PURE__ */ jsxRuntimeExports.jsx(BellOff, { className: "w-2.5 h-2.5" }) : /* @__PURE__ */ jsxRuntimeExports.jsx(Bell, { className: "w-2.5 h-2.5" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: isSimulatedKhushu ? "الخشوع نشط" : "وضع الخشوع" })
                ]
              }
            )
          ] })
        ] })
      ]
    }
  );
};
const SimulatorTimelineGridTeal = ({
  widgetType,
  themeClass,
  currentDayDigit,
  currentMonthName,
  dayNameArabic,
  gregorianStr,
  timeRemainingStr,
  currentPrayer,
  nextPrayer,
  prayerTimes,
  settings,
  getArabicName
}) => {
  if (widgetType === "timeline") {
    return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: `w-full rounded-[18px] p-2.5 flex flex-col justify-between transition-all duration-500 border text-right select-none scale-100 ${themeClass}`, children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex justify-between items-start border-b border-white/10 pb-1.5", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-1", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "w-6 h-6 rounded-lg bg-amber-400 text-zinc-950 flex flex-col items-center justify-center font-sans scale-90", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[10px] font-black leading-none", children: toArabicNumbers(currentDayDigit) }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[6px] font-bold leading-none", children: currentMonthName })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "text-right", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[8px] font-black block text-white/90 leading-none", children: dayNameArabic }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[6px] font-bold block text-white/50 mt-0.5", children: toArabicNumbers(gregorianStr.split(" ").slice(0, 2).join(" ")) })
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "text-right", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[6px] font-bold block text-white/50", children: "متبقي للأذان" }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-[10px] font-extrabold block text-amber-400 tabular-nums leading-none mt-0.5", dir: "ltr", children: [
            "-",
            toArabicNumbers(timeRemainingStr.split(":").slice(0, 2).join(":"))
          ] })
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "relative py-2.5 my-0.5 flex items-center justify-between", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "absolute inset-x-1.5 h-[1.5px] bg-white/20 top-1/2 -translate-y-1/2 z-0 rounded-full" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "div",
          {
            className: "absolute end-1.5 h-[1.5px] bg-amber-400 top-1/2 -translate-y-1/2 z-0 rounded-full transition-all duration-1000",
            style: {
              left: currentPrayer === "Fajr" ? "80%" : currentPrayer === "Dhuhr" ? "60%" : currentPrayer === "Asr" ? "40%" : currentPrayer === "Maghrib" ? "20%" : "5%"
            }
          }
        ),
        ["Fajr", "Dhuhr", "Asr", "Maghrib", "Isha"].map((pName, idx) => {
          const isActive = currentPrayer === pName;
          const prayerTime = prayerTimes[pName] || "٠٠:٠٠";
          const isPast = ["Fajr", "Dhuhr", "Asr", "Maghrib", "Isha"].indexOf(currentPrayer) >= idx;
          return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col items-center relative z-10 scale-90", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "div",
              {
                className: `w-2.5 h-2.5 rounded-full flex items-center justify-center transition-all ${isActive ? "bg-amber-400 text-zinc-900 ring-2 ring-white scale-110" : isPast ? "bg-amber-400/90" : "bg-[#1b2b3c] border border-white/10"}`
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: `text-[6.5px] font-bold mt-1 block ${isActive ? "text-amber-400" : "text-white/60"}`, children: getArabicName(pName) }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: `text-[7px] font-black tabular-nums mt-0.5 block ${isActive ? "text-white" : "text-white/40"}`, children: toArabicNumbers(prayerTime) })
          ] }, pName);
        })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex justify-between items-center border-t border-white/5 pt-1.5 text-[7px] text-white/50 font-bold leading-none", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "flex items-center gap-0.5", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(MapPin, { className: "w-2 h-2 shrink-0" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: settings.cityName || "الإسكندرية" })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "flex items-center gap-0.5", children: [
          "الشروق ",
          toArabicNumbers(prayerTimes.Sunrise || "٠٦:٠٨"),
          " ص"
        ] })
      ] })
    ] });
  }
  if (widgetType === "grid") {
    return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: `w-full rounded-[18px] p-2 flex flex-col justify-between transition-all duration-500 border text-right select-none ${themeClass}`, children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex justify-between items-center border-b border-white/10 pb-1.5 text-[7.5px] font-black", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-white", children: [
          dayNameArabic,
          " • ",
          toArabicNumbers(currentDayDigit),
          " ",
          currentMonthName
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-amber-400 flex items-center gap-0.5", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(MapPin, { className: "w-2 h-2 shrink-0" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: settings.cityName || "الإسكندرية" })
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "grid grid-cols-3 gap-1 py-1.5", children: ["Fajr", "Sunrise", "Dhuhr", "Asr", "Maghrib", "Isha"].map((pName) => {
        const isActive = currentPrayer === pName;
        const prayerTime = prayerTimes[pName] || "٠٠:٠٠";
        return /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "div",
          {
            className: `p-1 rounded-lg border flex flex-col items-center justify-center text-center transition-all scale-95 ${isActive ? "bg-[#15273b]/95 border-amber-400" : "bg-white/[0.03] border-white/5"}`,
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: `text-[7px] font-black ${isActive ? "text-amber-400" : "text-white/70"}`, children: getArabicName(pName) }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: `text-[7px] font-black tabular-nums mt-0.5 ${isActive ? "text-white" : "text-white/40"}`, children: toArabicNumbers(prayerTime) })
            ]
          },
          pName
        );
      }) }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-center text-[6px] text-white/40 border-t border-white/5 pt-1 leading-none font-bold", children: "مواقيت الصلاة • تطبيق هِمَّتِي" })
    ] });
  }
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "w-full rounded-[18px] p-3 flex flex-col justify-between transition-all duration-500 bg-gradient-to-tr from-[#029587] via-[#05ab95] to-[#0ea185] text-white shadow-lg relative overflow-hidden select-none border border-teal-400/30 scale-100", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "absolute -start-2 -bottom-3 opacity-10 pointer-events-none", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Landmark, { className: "w-10 h-10" }) }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex justify-between items-center border-b border-white/15 pb-1 text-[7.5px] font-black", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "flex items-center gap-0.5", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(MapPin, { className: "w-2 h-2 shrink-0" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: settings.cityName || "الإسكندرية" })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-teal-100", children: [
        toArabicNumbers(currentDayDigit),
        " ",
        currentMonthName
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "py-1.5 text-right space-y-0.5", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[6px] font-bold text-teal-100/70 block leading-none", children: "الصلاة القادمة" }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("h3", { className: "text-[10px] font-black text-white flex justify-between items-center leading-none", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
          "صلاة ",
          getArabicName(nextPrayer)
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[11px] font-black tabular-nums text-amber-300", dir: "ltr", children: toArabicNumbers(timeRemainingStr.split(":").slice(0, 2).join(":")) })
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "grid grid-cols-5 gap-0.5 text-center bg-black/15 rounded-lg p-0.5 border border-white/5 scale-90", children: ["Fajr", "Dhuhr", "Asr", "Maghrib", "Isha"].map((pName) => {
      const isActive = currentPrayer === pName;
      const prayerTime = prayerTimes[pName] || "٠٠:٠٠";
      return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: `p-0.5 rounded transition-all ${isActive ? "bg-white/20 text-white font-extrabold" : ""}`, children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[5.5px] block font-bold opacity-80 leading-none", children: getArabicName(pName) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[6.5px] block font-extrabold tabular-nums mt-0.5 leading-none", children: toArabicNumbers(prayerTime) })
      ] }, pName);
    }) })
  ] });
};
const SimulatorSpecialtyWidgets = ({
  widgetType,
  themeClass,
  hrDeg,
  minDeg,
  secDeg,
  nextPrayer,
  currentPrayer,
  prayerTimes,
  timeRemainingStr,
  settings,
  dayNameArabic,
  currentDayDigit,
  currentMonthName,
  currentYear,
  subhaCount,
  setSubhaCount,
  getArabicName,
  getFormattedTimeRemaining,
  getCompactCountdown
}) => {
  if (widgetType === "analog") {
    return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: `w-full rounded-[18px] p-2.5 flex items-center justify-center gap-3 transition-all duration-500 border text-right select-none ${themeClass}`, children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "w-[56px] h-[56px] rounded-full bg-[#0a1520] border-2 border-[#1e3448] relative flex items-center justify-center shrink-0 shadow-md", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "absolute inset-0.5 rounded-full border border-dashed border-white/10 pointer-events-none" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "absolute top-1 text-[6px] font-black text-amber-400/80 leading-none", children: "١٢" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "absolute end-1 text-[6px] font-black text-white/40 leading-none", children: "٣" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "absolute bottom-1 text-[6px] font-black text-white/40 leading-none", children: "٦" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "absolute start-1 text-[6px] font-black text-white/40 leading-none", children: "٩" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "div",
          {
            className: "absolute bg-gradient-to-t from-amber-400 to-amber-200 rounded-full",
            style: {
              width: "2.5px",
              height: "15px",
              left: "50%",
              bottom: "50%",
              transformOrigin: "bottom center",
              transform: `translateX(-50%) rotate(${hrDeg}deg)`
            }
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "div",
          {
            className: "absolute bg-white rounded-full",
            style: {
              width: "1.5px",
              height: "21px",
              left: "50%",
              bottom: "50%",
              transformOrigin: "bottom center",
              transform: `translateX(-50%) rotate(${minDeg}deg)`
            }
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "div",
          {
            className: "absolute bg-red-500 rounded-full",
            style: {
              width: "1px",
              height: "23px",
              left: "50%",
              bottom: "50%",
              transformOrigin: "bottom center",
              transform: `translateX(-50%) rotate(${secDeg}deg)`
            }
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-2 h-2 rounded-full bg-red-500 border border-white z-10" })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex-1 space-y-1 text-right", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-[7.5px] font-black text-amber-400 block uppercase leading-none", children: [
          "صلاة ",
          getArabicName(nextPrayer)
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-1", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[8px] font-bold text-white/70", children: "متبقي للأذان:" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[10px] font-black text-amber-300 tabular-nums leading-none", children: getFormattedTimeRemaining(timeRemainingStr) })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "text-[6.5px] font-bold text-white/40 pt-0.5 border-t border-white/5 leading-none flex items-center gap-0.5", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(MapPin, { className: "w-2 h-2 shrink-0" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: settings.cityName || "الإسكندرية" })
        ] })
      ] })
    ] });
  }
  if (widgetType === "compact") {
    return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "w-full bg-surface-card text-text-primary rounded-full py-2 px-3 flex items-center justify-between shadow-md border border-line select-none scale-100", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-1 leading-none", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "w-1.5 h-1.5 rounded-full bg-accent shrink-0" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-[8px] font-extrabold tabular-nums", children: [
          getArabicName(currentPrayer),
          " ",
          getCompactCountdown()
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-[6.5px] font-bold text-text-muted flex items-center gap-0.5 leading-none", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(MapPin, { className: "w-2 h-2 shrink-0" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: settings.cityName || "مكة" })
      ] })
    ] });
  }
  if (widgetType === "dhikr") {
    return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: `w-full rounded-[18px] p-2.5 flex flex-col justify-between transition-all duration-500 border text-right select-none ${themeClass}`, children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex justify-between items-center border-b border-white/10 pb-1 text-[7.5px] font-black", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-amber-400 flex items-center gap-1", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Sparkles, { className: "w-2.5 h-2.5 shrink-0" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "ذكر اليوم والبركة" })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-white/60", children: dayNameArabic })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "py-1 text-center", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-[8.5px] font-extrabold text-amber-100 leading-snug", children: "«سُبْحَانَ اللَّهِ وَبِحَمْدِهِ ، سُبْحَانَ اللَّهِ الْعَظِيمِ»" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "button",
          {
            type: "button",
            onClick: () => setSubhaCount((c) => c + 1),
            className: "mt-1.5 px-3 py-1 bg-amber-500 hover:bg-amber-400 active:scale-95 text-zinc-950 font-black text-[9px] rounded-full shadow-md transition-all cursor-pointer inline-flex items-center gap-1",
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(CircleDot, { className: "w-2.5 h-2.5 shrink-0" }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
                "تسبيح (",
                toArabicNumbers(subhaCount),
                ")"
              ] })
            ]
          }
        )
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex justify-between items-center border-t border-white/5 pt-1 text-[6.5px] text-white/50 font-bold", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
          "الصلاة القادمة: ",
          getArabicName(nextPrayer)
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "flex items-center gap-0.5", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(MapPin, { className: "w-2 h-2 shrink-0" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: settings.cityName || "مكة" })
        ] })
      ] })
    ] });
  }
  if (widgetType === "qibla") {
    return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: `w-full rounded-[18px] p-2.5 flex items-center justify-between gap-2 transition-all duration-500 border text-right select-none ${themeClass}`, children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "w-12 h-12 rounded-full bg-zinc-900 border-2 border-amber-500/80 flex flex-col items-center justify-center shrink-0 shadow-inner relative", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Compass, { className: "w-3.5 h-3.5 text-amber-300" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[6.5px] font-black tabular-nums text-amber-400", children: "١٣٦°" })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex-1 text-right space-y-0.5", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[6.5px] font-black text-amber-400 block uppercase", children: "بوصلة القبلة" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("h4", { className: "text-[8.5px] font-black text-white leading-tight", children: "اتجاه الكعبة المشرفة" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-[6.5px] text-white/60 block font-bold", children: [
          "موقعك: ",
          settings.cityName || "الإسكندرية"
        ] })
      ] })
    ] });
  }
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: `w-full rounded-[18px] p-2.5 flex flex-col justify-between transition-all duration-500 border text-right select-none ${themeClass}`, children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex justify-between items-center border-b border-white/10 pb-1", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-1.5", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "w-7 h-7 rounded-lg bg-emerald-500 text-white flex flex-col items-center justify-center font-black", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[9px] leading-none", children: toArabicNumbers(currentDayDigit) }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[5.5px] leading-none font-bold", children: currentMonthName })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "text-right", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[8px] font-black text-white block", children: dayNameArabic }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-[6.5px] font-bold text-amber-400 block", children: [
            toArabicNumbers(currentYear),
            " هجرية"
          ] })
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-[6.5px] font-bold text-white/60 bg-white/5 px-1.5 py-0.5 rounded flex items-center gap-0.5", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "مستحب الصيام" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Moon, { className: "w-2 h-2 text-amber-300 shrink-0" })
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "grid grid-cols-4 gap-0.5 py-1 text-center", children: ["Dhuhr", "Asr", "Maghrib", "Isha"].map((pName) => /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-0.5 rounded bg-white/5", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[5.5px] text-white/60 block", children: getArabicName(pName) }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[6.5px] font-black text-white tabular-nums", children: toArabicNumbers(prayerTimes[pName] || "١٢:٠٠") })
    ] }, pName)) })
  ] });
};
function WidgetDisplayCard({
  widgetType,
  cardSize = "medium",
  showKhushuBtn = true,
  getWidgetThemeClass,
  showDate,
  dayNameArabic,
  currentDayDigit,
  currentMonthName,
  currentYear,
  showMoonPhase,
  clockStyle,
  internalTime,
  hrDeg,
  minDeg,
  secDeg,
  prayerDisplay,
  nextPrayer,
  currentPrayer,
  prayerTimes,
  showProgressBar,
  timeRemainingStr,
  getFormattedTimeRemaining,
  getPrayerProgressPercent,
  getArabicName,
  showDhikr,
  showAyah,
  showQibla,
  settings,
  showSubhaBtn,
  subhaCount,
  setSubhaCount,
  gregorianStr,
  getCompactCountdown
}) {
  const themeClass = getWidgetThemeClass();
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "my-auto z-10 w-full flex items-center justify-center py-2 px-0.5 min-h-[120px]", children: [
    widgetType === "custom" && /* @__PURE__ */ jsxRuntimeExports.jsx(
      SimulatorCustomWidget,
      {
        themeClass,
        cardSize,
        showKhushuBtn,
        showDate,
        dayNameArabic,
        currentDayDigit,
        currentMonthName,
        currentYear,
        showMoonPhase,
        clockStyle,
        internalTime,
        hrDeg,
        minDeg,
        secDeg,
        prayerDisplay,
        nextPrayer,
        currentPrayer,
        prayerTimes,
        showProgressBar,
        timeRemainingStr,
        getFormattedTimeRemaining,
        getPrayerProgressPercent,
        getArabicName,
        showDhikr,
        showAyah,
        showQibla,
        settings,
        showSubhaBtn,
        subhaCount,
        setSubhaCount
      }
    ),
    (widgetType === "timeline" || widgetType === "grid" || widgetType === "teal") && /* @__PURE__ */ jsxRuntimeExports.jsx(
      SimulatorTimelineGridTeal,
      {
        widgetType,
        themeClass,
        currentDayDigit,
        currentMonthName,
        dayNameArabic,
        gregorianStr,
        timeRemainingStr,
        currentPrayer,
        nextPrayer,
        prayerTimes,
        settings,
        getArabicName
      }
    ),
    (widgetType === "analog" || widgetType === "compact" || widgetType === "dhikr" || widgetType === "qibla" || widgetType === "calendar") && /* @__PURE__ */ jsxRuntimeExports.jsx(
      SimulatorSpecialtyWidgets,
      {
        widgetType,
        themeClass,
        hrDeg,
        minDeg,
        secDeg,
        nextPrayer,
        currentPrayer,
        prayerTimes,
        timeRemainingStr,
        settings,
        dayNameArabic,
        currentDayDigit,
        currentMonthName,
        currentYear,
        subhaCount,
        setSubhaCount,
        getArabicName,
        getFormattedTimeRemaining,
        getCompactCountdown
      }
    )
  ] });
}
const WidgetPhoneFrame = ({
  currentWallpaper,
  internalTime,
  widgetType,
  cardSize = "medium",
  showKhushuBtn = true,
  getWidgetThemeClass,
  showDate,
  dayNameArabic,
  currentDayDigit,
  currentMonthName,
  currentYear,
  showMoonPhase,
  clockStyle,
  hrDeg,
  minDeg,
  secDeg,
  prayerDisplay,
  nextPrayer,
  currentPrayer,
  prayerTimes,
  showProgressBar,
  timeRemainingStr,
  getFormattedTimeRemaining,
  getPrayerProgressPercent,
  getArabicName,
  showDhikr,
  showAyah,
  showQibla,
  settings,
  showSubhaBtn,
  subhaCount,
  setSubhaCount,
  gregorianStr,
  getCompactCountdown
}) => {
  return /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "md:col-span-5 flex justify-center items-center", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "relative w-full max-w-[230px] rounded-[36px] border-[7px] border-zinc-800 dark:border-zinc-900 bg-black overflow-hidden aspect-[9/16] shadow-xl flex flex-col justify-between p-2.5 pb-4", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "absolute top-0 inset-x-0 h-4 flex justify-center z-20", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "w-16 h-3 bg-black rounded-b-lg flex items-center justify-center gap-1 px-2", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "w-1 h-1 rounded-full bg-zinc-900" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "w-7 h-1 bg-zinc-900 rounded-full" })
    ] }) }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: `absolute inset-0 z-0 ${currentWallpaper.style} transition-all duration-700` }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex justify-between items-center z-10 text-[8px] text-white/95 font-sans font-bold px-2 pt-1 tabular-nums", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { dir: "ltr", children: toArabicNumbers(
        internalTime.toLocaleTimeString("ar-EG", { hour: "2-digit", minute: "2-digit" })
      ) }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-1", dir: "ltr", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Signal, { className: "w-2.5 h-2.5" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Wifi, { className: "w-2.5 h-2.5" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-0.5 text-[7px]", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Battery, { className: "w-2.5 h-2.5" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "٩٥٪" })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      WidgetDisplayCard,
      {
        widgetType,
        cardSize,
        showKhushuBtn,
        getWidgetThemeClass,
        showDate,
        dayNameArabic,
        currentDayDigit,
        currentMonthName,
        currentYear,
        showMoonPhase,
        clockStyle,
        internalTime,
        hrDeg,
        minDeg,
        secDeg,
        prayerDisplay,
        nextPrayer,
        currentPrayer,
        prayerTimes,
        showProgressBar,
        timeRemainingStr,
        getFormattedTimeRemaining,
        getPrayerProgressPercent,
        getArabicName,
        showDhikr,
        showAyah,
        showQibla,
        settings,
        showSubhaBtn,
        subhaCount,
        setSubhaCount,
        gregorianStr,
        getCompactCountdown
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mt-auto flex justify-center gap-4 z-10 py-0.5 border-t border-white/5 pt-1.5 text-white/90", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-5 h-5 rounded-full bg-white/10 flex items-center justify-center", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Phone, { className: "w-2.5 h-2.5" }) }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-5 h-5 rounded-full bg-white/10 flex items-center justify-center", children: /* @__PURE__ */ jsxRuntimeExports.jsx(MessageSquare, { className: "w-2.5 h-2.5" }) }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-5 h-5 rounded-full bg-white/10 flex items-center justify-center", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Globe, { className: "w-2.5 h-2.5" }) }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-5 h-5 rounded-full bg-accent flex items-center justify-center border border-white/20", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Compass, { className: "w-2.5 h-2.5" }) })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "absolute bottom-0.5 inset-x-0 h-0.5 flex justify-center z-20", children: /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-12 h-0.5 bg-white/50 rounded-full" }) })
  ] }) });
};
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
function generateWidgetSvg({
  widgetType,
  widgetTheme,
  settings,
  prayerTimes,
  currentPrayer,
  nextPrayer,
  timeRemainingStr,
  currentDayDigit,
  currentMonthName,
  currentYear,
  dayNameArabic,
  gregorianStr,
  hrDeg,
  minDeg,
  secDeg,
  getArabicName
}) {
  const width = 400;
  const height = 220;
  let bgGradient = "";
  let borderStroke = "";
  let textPrimary = "";
  let textAccent = "";
  if (widgetType === "teal") {
    bgGradient = '<linearGradient id="widgetGrad" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#029587" /><stop offset="50%" stop-color="#05ab95" /><stop offset="100%" stop-color="#0ea185" /></linearGradient>';
    borderStroke = "#14b8a6";
    textPrimary = "#ffffff";
    textAccent = "#f59e0b";
  } else {
    switch (widgetTheme) {
      case "green":
        bgGradient = '<linearGradient id="widgetGrad" x1="0%" y1="0%" x2="0%" y2="100%"><stop offset="0%" stop-color="#022c22" /><stop offset="100%" stop-color="#115e59" /></linearGradient>';
        borderStroke = "#10b981";
        textPrimary = "#ffffff";
        textAccent = "#10b981";
        break;
      case "gold":
        bgGradient = '<linearGradient id="widgetGrad" x1="0%" y1="0%" x2="0%" y2="100%"><stop offset="0%" stop-color="#1c1917" /><stop offset="100%" stop-color="#451a03" /></linearGradient>';
        borderStroke = "#f59e0b";
        textPrimary = "#fef3c7";
        textAccent = "#f59e0b";
        break;
      case "glass":
        bgGradient = '<linearGradient id="widgetGrad" x1="0%" y1="0%" x2="0%" y2="100%"><stop offset="0%" stop-color="#334155" stop-opacity="0.8" /><stop offset="100%" stop-color="#0f172a" stop-opacity="0.9" /></linearGradient>';
        borderStroke = "#94a3b8";
        textPrimary = "#f8fafc";
        textAccent = "#38bdf8";
        break;
      case "amber":
        bgGradient = '<linearGradient id="widgetGrad" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#2d1706" /><stop offset="50%" stop-color="#452309" /><stop offset="100%" stop-color="#1c0f04" /></linearGradient>';
        borderStroke = "#d97706";
        textPrimary = "#fef3c7";
        textAccent = "#fbbf24";
        break;
      case "onyx":
        bgGradient = '<linearGradient id="widgetGrad" x1="0%" y1="0%" x2="0%" y2="100%"><stop offset="0%" stop-color="#090d12" /><stop offset="100%" stop-color="#111823" /></linearGradient>';
        borderStroke = "#334155";
        textPrimary = "#f1f5f9";
        textAccent = "#94a3b8";
        break;
      case "dark-blue":
      default:
        bgGradient = '<linearGradient id="widgetGrad" x1="0%" y1="0%" x2="0%" y2="100%"><stop offset="0%" stop-color="#0c1826" /><stop offset="100%" stop-color="#112236" /></linearGradient>';
        borderStroke = "#1e3a8a";
        textPrimary = "#ffffff";
        textAccent = "#60a5fa";
        break;
    }
  }
  const startSvg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" dir="rtl">
      <defs>
        ${bgGradient}
        <filter id="shadow" x="-10%" y="-10%" width="120%" height="120%">
          <feDropShadow dx="0" dy="8" stdDeviation="12" flood-color="#000000" flood-opacity="0.4" />
        </filter>
      </defs>
      
      <!-- Outer Card Surface -->
      <rect x="5" y="5" width="${width - 10}" height="${height - 10}" rx="28" fill="url(#widgetGrad)" stroke="${borderStroke}" stroke-width="1.5" filter="url(#shadow)" />
  `;
  const endSvg = `</svg>`;
  let svgContent = "";
  if (widgetType === "timeline" || widgetType === "custom") {
    const timelinePrayers = [
      { name: "الفجر", time: prayerTimes.Fajr || "٠٤:٣٠", key: "Fajr" },
      { name: "الظهر", time: prayerTimes.Dhuhr || "١٢:١٥", key: "Dhuhr" },
      { name: "العصر", time: prayerTimes.Asr || "١٥:٤٥", key: "Asr" },
      { name: "المغرب", time: prayerTimes.Maghrib || "١٩:٠٢", key: "Maghrib" },
      { name: "العشاء", time: prayerTimes.Isha || "٢٠:٣٥", key: "Isha" }
    ];
    let timelineDots = "";
    const startX = 65;
    const endX = 335;
    const step = (endX - startX) / (timelinePrayers.length - 1);
    timelinePrayers.forEach((p, idx) => {
      const x = startX + idx * step;
      const isActive = currentPrayer === p.key;
      const dotColor = isActive ? "#fbbf24" : "#ffffff";
      const opacVal = isActive ? "1" : "0.4";
      timelineDots += `
        <circle cx="${x}" cy="130" r="${isActive ? "8" : "5"}" fill="${dotColor}" />
        ${isActive ? `<circle cx="${x}" cy="130" r="12" fill="none" stroke="#fbbf24" stroke-width="1" opacity="0.6" />` : ""}
        <text x="${x}" y="160" fill="${textPrimary}" font-family="system-ui, sans-serif" font-size="11" font-weight="bold" text-anchor="middle" opacity="${opacVal}">${p.name}</text>
        <text x="${x}" y="180" fill="${isActive ? "#fbbf24" : textPrimary}" font-family="system-ui, sans-serif" font-size="10" font-weight="900" text-anchor="middle" opacity="${isActive ? "1" : "0.5"}">${toArabicNumbers(p.time)}</text>
      `;
    });
    svgContent = `
      <!-- Header -->
      <rect x="25" y="25" width="40" height="40" rx="10" fill="#fbbf24" />
      <text x="45" y="44" fill="#1e293b" font-family="system-ui, sans-serif" font-size="14" font-weight="900" text-anchor="middle">${toArabicNumbers(currentDayDigit)}</text>
      <text x="45" y="56" fill="#1e293b" font-family="system-ui, sans-serif" font-size="9" font-weight="bold" text-anchor="middle">${currentMonthName}</text>
      
      <text x="80" y="38" fill="${textPrimary}" font-family="system-ui, sans-serif" font-size="13" font-weight="bold" text-anchor="start">${dayNameArabic}</text>
      <text x="80" y="54" fill="${textPrimary}" font-family="system-ui, sans-serif" font-size="10" font-weight="500" text-anchor="start" opacity="0.6">${toArabicNumbers(gregorianStr.split(" ").slice(0, 3).join(" "))}</text>
      
      <!-- Countdown -->
      <text x="375" y="38" fill="${textPrimary}" font-family="system-ui, sans-serif" font-size="10" font-weight="bold" text-anchor="end" opacity="0.5">متبقي للأذان</text>
      <text x="375" y="58" fill="#fbbf24" font-family="monospace, system-ui" font-size="18" font-weight="900" text-anchor="end">-${toArabicNumbers(timeRemainingStr)}</text>
      
      <!-- Line divider -->
      <line x1="25" y1="80" x2="375" y2="80" stroke="${textPrimary}" stroke-width="1" opacity="0.1" />
      
      <!-- Timeline track line -->
      <line x1="50" y1="130" x2="350" y2="130" stroke="${textPrimary}" stroke-width="2" opacity="0.2" />
      
      <!-- Dots and text -->
      ${timelineDots}
    `;
  } else if (widgetType === "teal") {
    svgContent = `
      <path d="M 20 220 L 20 180 Q 25 180 30 170 Q 30 150 45 150 Q 60 150 60 170 Q 65 180 70 180 L 70 220 Z" fill="#ffffff" opacity="0.08" />
      <path d="M 330 220 L 330 170 L 340 120 L 350 170 L 350 220 Z" fill="#ffffff" opacity="0.08" />
      <circle cx="340" cy="115" r="4" fill="#ffffff" opacity="0.08" />

      <!-- Header -->
      <text x="25" y="40" fill="#ccfbf1" font-family="system-ui, sans-serif" font-size="11" font-weight="900" text-anchor="start">${settings.cityName || "الإسكندرية"}</text>
      <text x="375" y="40" fill="#ccfbf1" font-family="system-ui, sans-serif" font-size="11" font-weight="bold" text-anchor="end">${toArabicNumbers(currentDayDigit)} ${currentMonthName} ${toArabicNumbers(currentYear)}هـ</text>
      
      <line x1="25" y1="55" x2="375" y2="55" stroke="#ffffff" stroke-width="1" opacity="0.15" />
      
      <!-- Center core content -->
      <text x="25" y="90" fill="#ccfbf1" font-family="system-ui, sans-serif" font-size="12" font-weight="bold" text-anchor="start" opacity="0.8">الأذان القادم</text>
      <text x="25" y="125" fill="#ffffff" font-family="system-ui, sans-serif" font-size="24" font-weight="900" text-anchor="start">صلاة ${getArabicName(nextPrayer)}</text>
      
      <text x="375" y="120" fill="#fcd34d" font-family="monospace, system-ui" font-size="34" font-weight="900" text-anchor="end">${toArabicNumbers(timeRemainingStr)}</text>
      
      <!-- Mini-table of prayers -->
      <rect x="25" y="155" width="350" height="40" rx="10" fill="#000000" fill-opacity="0.15" />
      <g transform="translate(10, 0)">
        <text x="45" y="172" fill="#ffffff" font-family="system-ui, sans-serif" font-size="9" text-anchor="middle" opacity="0.6">الفجر</text>
        <text x="45" y="187" fill="#ffffff" font-family="system-ui, sans-serif" font-size="9" font-weight="bold" text-anchor="middle">${toArabicNumbers(prayerTimes.Fajr || "٠٤:٣٠")}</text>
        
        <text x="115" y="172" fill="#ffffff" font-family="system-ui, sans-serif" font-size="9" text-anchor="middle" opacity="0.6">الظهر</text>
        <text x="115" y="187" fill="#ffffff" font-family="system-ui, sans-serif" font-size="9" font-weight="bold" text-anchor="middle">${toArabicNumbers(prayerTimes.Dhuhr || "١٢:١٥")}</text>
        
        <text x="185" y="172" fill="#ffffff" font-family="system-ui, sans-serif" font-size="9" text-anchor="middle" opacity="0.6">العصر</text>
        <text x="185" y="187" fill="#ffffff" font-family="system-ui, sans-serif" font-size="9" font-weight="bold" text-anchor="middle">${toArabicNumbers(prayerTimes.Asr || "١٥:٤٥")}</text>
        
        <text x="255" y="172" fill="#ffffff" font-family="system-ui, sans-serif" font-size="9" text-anchor="middle" opacity="0.6">المغرب</text>
        <text x="255" y="187" fill="#ffffff" font-family="system-ui, sans-serif" font-size="9" font-weight="bold" text-anchor="middle">${toArabicNumbers(prayerTimes.Maghrib || "١٩:٠٢")}</text>
        
        <text x="325" y="172" fill="#ffffff" font-family="system-ui, sans-serif" font-size="9" text-anchor="middle" opacity="0.6">العشاء</text>
        <text x="325" y="187" fill="#ffffff" font-family="system-ui, sans-serif" font-size="9" font-weight="bold" text-anchor="middle">${toArabicNumbers(prayerTimes.Isha || "٢٠:٣٥")}</text>
      </g>
    `;
  } else if (widgetType === "analog") {
    svgContent = `
      <circle cx="100" cy="110" r="75" fill="#0c1a2c" stroke="${borderStroke}" stroke-width="3" />
      <circle cx="100" cy="110" r="71" fill="none" stroke="#ffffff" stroke-dasharray="2, 5" stroke-width="1" opacity="0.1" />
      
      <g transform="translate(100, 110)">
        <line x1="0" y1="0" x2="0" y2="-40" stroke="#ffffff" stroke-width="4.5" stroke-linecap="round" transform="rotate(${hrDeg})" />
        <line x1="0" y1="0" x2="0" y2="-60" stroke="#ffffff" stroke-width="2.5" stroke-linecap="round" transform="rotate(${minDeg})" />
        <line x1="0" y1="10" x2="0" y2="-65" stroke="#ef4444" stroke-width="1" stroke-linecap="round" transform="rotate(${secDeg})" />
        <circle cx="0" cy="0" r="5" fill="#ef4444" />
        <circle cx="0" cy="0" r="1.5" fill="#ffffff" />
      </g>
      
      <text x="100" y="51" fill="${textPrimary}" font-family="system-ui, sans-serif" font-size="9" font-weight="900" text-anchor="middle" opacity="0.5">١٢</text>
      <text x="163" y="113" fill="${textPrimary}" font-family="system-ui, sans-serif" font-size="9" font-weight="900" text-anchor="middle" opacity="0.5">٣</text>
      <text x="100" y="174" fill="${textPrimary}" font-family="system-ui, sans-serif" font-size="9" font-weight="900" text-anchor="middle" opacity="0.5">٦</text>
      <text x="37" y="113" fill="${textPrimary}" font-family="system-ui, sans-serif" font-size="9" font-weight="900" text-anchor="middle" opacity="0.5">٩</text>

      <text x="210" y="55" fill="${textAccent}" font-family="system-ui, sans-serif" font-size="11" font-weight="900" text-anchor="start">ساعة الصلاة الذكية</text>
      <text x="210" y="85" fill="${textPrimary}" font-family="system-ui, sans-serif" font-size="14" font-weight="900" text-anchor="start">صلاة ${getArabicName(nextPrayer)}</text>
      <text x="210" y="110" fill="${textPrimary}" font-family="system-ui, sans-serif" font-size="11" font-weight="bold" text-anchor="start" opacity="0.5">متبقي للأذان:</text>
      <text x="210" y="145" fill="#fbbf24" font-family="monospace, system-ui" font-size="28" font-weight="900" text-anchor="start">${toArabicNumbers(timeRemainingStr)}</text>
      
      <text x="210" y="185" fill="${textPrimary}" font-family="system-ui, sans-serif" font-size="10" font-weight="bold" text-anchor="start" opacity="0.4">${settings.cityName || "الإسكندرية"} • هِمَّتِي</text>
    `;
  } else if (widgetType === "grid") {
    const gTimes = [
      { name: "الفجر", val: prayerTimes.Fajr || "٠٤:٣٠", key: "Fajr" },
      { name: "الشروق", val: prayerTimes.Sunrise || "٠٦:٠٨", key: "Sunrise" },
      { name: "الظهر", val: prayerTimes.Dhuhr || "١٢:١٥", key: "Dhuhr" },
      { name: "العصر", val: prayerTimes.Asr || "١٥:٤٥", key: "Asr" },
      { name: "المغرب", val: prayerTimes.Maghrib || "١٩:٠٢", key: "Maghrib" },
      { name: "العشاء", val: prayerTimes.Isha || "٢٠:٣٥", key: "Isha" }
    ];
    let gridBlocks = "";
    gTimes.forEach((p, idx) => {
      const row = Math.floor(idx / 3);
      const col = idx % 3;
      const x = 25 + col * 120;
      const y = 80 + row * 60;
      const isActive = currentPrayer === p.key;
      gridBlocks += `
        <rect x="${x}" y="${y}" width="110" height="50" rx="12" fill="#ffffff" fill-opacity="${isActive ? "0.12" : "0.03"}" stroke="${isActive ? "#fbbf24" : "none"}" stroke-width="1" />
        <text x="${x + 55}" y="${y + 22}" fill="${isActive ? "#fbbf24" : textPrimary}" font-family="system-ui, sans-serif" font-size="11" font-weight="bold" text-anchor="middle">${p.name}</text>
        <text x="${x + 55}" y="${y + 38}" fill="${isActive ? "#ffffff" : textPrimary}" font-family="monospace, system-ui" font-size="11" font-weight="900" text-anchor="middle" opacity="${isActive ? "1" : "0.5"}">${toArabicNumbers(p.val)}</text>
      `;
    });
    svgContent = `
      <text x="25" y="40" fill="${textPrimary}" font-family="system-ui, sans-serif" font-size="11" font-weight="900" text-anchor="start">${dayNameArabic} • ${toArabicNumbers(currentDayDigit)} ${currentMonthName}</text>
      <text x="375" y="40" fill="#fbbf24" font-family="system-ui, sans-serif" font-size="10" font-weight="bold" text-anchor="end">${settings.cityName || "الإسكندرية"}</text>
      
      <line x1="25" y1="55" x2="375" y2="55" stroke="${textPrimary}" stroke-width="1" opacity="0.1" />
      
      ${gridBlocks}
    `;
  } else if (widgetType === "compact") {
    const compactCountdown = () => {
      const parts = timeRemainingStr.split(":");
      if (parts.length < 3) return timeRemainingStr;
      const h = parseInt(parts[0]);
      const m = parseInt(parts[1]);
      return `${toArabicNumbers(h)} س ${toArabicNumbers(m)} د`;
    };
    svgContent = `
      <rect x="25" y="80" width="350" height="60" rx="30" fill="#000000" fill-opacity="0.2" stroke="${borderStroke}" stroke-width="1" />
      <circle cx="55" cy="110" r="5" fill="#10b981" />
      <text x="75" y="115" fill="${textPrimary}" font-family="system-ui, sans-serif" font-size="14" font-weight="900" text-anchor="start">${getArabicName(currentPrayer)} ${compactCountdown()}</text>
      
      <text x="345" y="114" fill="#fbbf24" font-family="system-ui, sans-serif" font-size="11" font-weight="bold" text-anchor="end">${settings.cityName || "مكة المكرمة"}</text>
    `;
  } else if (widgetType === "dhikr") {
    svgContent = `
      <text x="25" y="40" fill="#f59e0b" font-family="system-ui, sans-serif" font-size="12" font-weight="900" text-anchor="start">ذكر اليوم والبركة</text>
      <text x="375" y="40" fill="${textPrimary}" font-family="system-ui, sans-serif" font-size="10" font-weight="bold" text-anchor="end" opacity="0.6">${dayNameArabic}</text>
      <line x1="25" y1="55" x2="375" y2="55" stroke="${textPrimary}" stroke-width="1" opacity="0.1" />
      
      <text x="200" y="105" fill="#fef3c7" font-family="Traditional Arabic, serif" font-size="16" font-weight="bold" text-anchor="middle">«سُبْحَانَ اللَّهِ وَبِحَمْدِهِ ، سُبْحَانَ اللَّهِ الْعَظِيمِ»</text>
      
      <rect x="130" y="130" width="140" height="36" rx="18" fill="#f59e0b" />
      <text x="200" y="152" fill="#0f172a" font-family="system-ui, sans-serif" font-size="12" font-weight="900" text-anchor="middle">تسبيحة البركة</text>
      
      <text x="25" y="195" fill="${textPrimary}" font-family="system-ui, sans-serif" font-size="10" font-weight="bold" text-anchor="start" opacity="0.5">الصلاة القادمة: ${getArabicName(nextPrayer)}</text>
      <text x="375" y="195" fill="${textPrimary}" font-family="system-ui, sans-serif" font-size="10" font-weight="bold" text-anchor="end" opacity="0.5">${settings.cityName || "مكة المكرمة"}</text>
    `;
  } else if (widgetType === "qibla") {
    svgContent = `
      <circle cx="80" cy="110" r="50" fill="#0f172a" stroke="#f59e0b" stroke-width="2" />
      <rect x="69" y="88" width="22" height="22" rx="3" fill="#18181b" stroke="#f59e0b" stroke-width="1.5" />
      <line x1="69" y1="95" x2="91" y2="95" stroke="#f59e0b" stroke-width="1.5" />
      <text x="80" y="128" fill="#f59e0b" font-family="monospace" font-size="10" font-weight="900" text-anchor="middle">١٣٦°</text>
      
      <text x="150" y="80" fill="#f59e0b" font-family="system-ui, sans-serif" font-size="11" font-weight="900" text-anchor="start">بوصلة القبلة المباشرة</text>
      <text x="150" y="110" fill="${textPrimary}" font-family="system-ui, sans-serif" font-size="16" font-weight="900" text-anchor="start">اتجاه الكعبة المشرفة</text>
      <text x="150" y="135" fill="${textPrimary}" font-family="system-ui, sans-serif" font-size="11" font-weight="bold" text-anchor="start" opacity="0.6">موقعك: ${settings.cityName || "الإسكندرية"}</text>
      
      <rect x="150" y="155" width="225" height="35" rx="10" fill="#000000" fill-opacity="0.2" />
      <text x="165" y="176" fill="${textPrimary}" font-family="system-ui" font-size="10" opacity="0.7">الأذان القادم:</text>
      <text x="360" y="177" fill="#f59e0b" font-family="monospace" font-size="14" font-weight="900" text-anchor="end">${toArabicNumbers(timeRemainingStr)}</text>
    `;
  } else if (widgetType === "calendar") {
    svgContent = `
      <rect x="25" y="25" width="45" height="45" rx="10" fill="#10b981" />
      <text x="47" y="48" fill="#ffffff" font-family="system-ui" font-size="16" font-weight="900" text-anchor="middle">${toArabicNumbers(currentDayDigit)}</text>
      <text x="47" y="62" fill="#ffffff" font-family="system-ui" font-size="9" font-weight="bold" text-anchor="middle">${currentMonthName}</text>
      
      <text x="80" y="42" fill="${textPrimary}" font-family="system-ui, sans-serif" font-size="14" font-weight="900" text-anchor="start">${dayNameArabic}</text>
      <text x="80" y="60" fill="#f59e0b" font-family="system-ui, sans-serif" font-size="11" font-weight="bold" text-anchor="start">${toArabicNumbers(currentYear)} هجرية</text>
      
      <rect x="280" y="30" width="95" height="30" rx="8" fill="#ffffff" fill-opacity="0.1" />
      <text x="327" y="49" fill="#ffffff" font-family="system-ui, sans-serif" font-size="10" font-weight="bold" text-anchor="middle">مستحب الصيام</text>
      
      <line x1="25" y1="85" x2="375" y2="85" stroke="${textPrimary}" stroke-width="1" opacity="0.1" />
      
      <text x="50" y="120" fill="${textPrimary}" font-family="system-ui" font-size="10" text-anchor="middle">الظهر</text>
      <text x="50" y="140" fill="${textPrimary}" font-family="monospace" font-size="10" font-weight="bold" text-anchor="middle">${toArabicNumbers(prayerTimes.Dhuhr || "١٢:١٥")}</text>
      
      <text x="150" y="120" fill="${textPrimary}" font-family="system-ui" font-size="10" text-anchor="middle">العصر</text>
      <text x="150" y="140" fill="${textPrimary}" font-family="monospace" font-size="10" font-weight="bold" text-anchor="middle">${toArabicNumbers(prayerTimes.Asr || "١٥:٤٥")}</text>
      
      <text x="250" y="120" fill="#f59e0b" font-family="system-ui" font-size="10" font-weight="bold" text-anchor="middle">المغرب</text>
      <text x="250" y="140" fill="#f59e0b" font-family="monospace" font-size="10" font-weight="bold" text-anchor="middle">${toArabicNumbers(prayerTimes.Maghrib || "١٩:٠٢")}</text>
      
      <text x="350" y="120" fill="${textPrimary}" font-family="system-ui" font-size="10" text-anchor="middle">العشاء</text>
      <text x="350" y="140" fill="${textPrimary}" font-family="monospace" font-size="10" font-weight="bold" text-anchor="middle">${toArabicNumbers(prayerTimes.Isha || "٢٠:٣٥")}</text>
      
      <text x="25" y="195" fill="${textPrimary}" font-family="system-ui, sans-serif" font-size="10" font-weight="bold" text-anchor="start" opacity="0.4">${settings.cityName || "مصر"}</text>
      <text x="375" y="195" fill="${textPrimary}" font-family="system-ui, sans-serif" font-size="10" font-weight="bold" text-anchor="end" opacity="0.4">${toArabicNumbers(gregorianStr)}</text>
    `;
  }
  return startSvg + svgContent + endSvg;
}
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
const WALLPAPERS = [
  { id: "starry", name: "نجوم", style: "bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-sky-950 via-zinc-950 to-black border-sky-950" },
  { id: "desert", name: "صحراء", style: "bg-gradient-to-tr from-[#1f1235] via-[#481d3d] to-[#99413b] border-pink-900/30" },
  { id: "forest", name: "غابة", style: "bg-gradient-to-b from-[#061f18] via-[#0c2e26] to-[#143d34] border-emerald-950" },
  { id: "slate", name: "رمادي", style: "bg-[#111720] border-zinc-700" },
  { id: "light", name: "نهار", style: "bg-gradient-to-br from-amber-50 via-sky-50 to-emerald-50 border-amber-200" }
];
function useWidgetSimulatorLogic({
  prayerTimes,
  settings,
  setSettings,
  currentPrayer = "Dhuhr",
  nextPrayer = "Asr",
  timeRemainingStr = "02:15:30",
  hijri,
  dayNameArabic = "الجمعة",
  gregorianStr = "١٧ يوليو ٢٠٢٦"
}) {
  var _a, _b, _c, _d, _e, _f, _g, _h, _i, _j, _k, _l, _m;
  const [widgetType, setWidgetType] = reactExports.useState("custom");
  const [widgetTheme, setWidgetTheme] = reactExports.useState(
    ((_a = settings == null ? void 0 : settings.pinnedWidget) == null ? void 0 : _a.theme) || "dark-blue"
  );
  const [activeWallpaper, setActiveWallpaper] = reactExports.useState(((_b = settings == null ? void 0 : settings.pinnedWidget) == null ? void 0 : _b.wallpaper) || "starry");
  const internalTime = useAuthoritativeClock();
  const [subhaCount, setSubhaCount] = reactExports.useState(0);
  const [, setIsPinned] = reactExports.useState(false);
  const [showToast, setShowToast] = reactExports.useState(false);
  const [toastMessage, setToastMessage] = reactExports.useState("");
  const [clockStyle, setClockStyle] = reactExports.useState(
    ((_c = settings == null ? void 0 : settings.pinnedWidget) == null ? void 0 : _c.clockStyle) || "none"
  );
  const [showMoonPhase, setShowMoonPhase] = reactExports.useState(
    ((_d = settings == null ? void 0 : settings.pinnedWidget) == null ? void 0 : _d.showMoonPhase) ?? true
  );
  const [prayerDisplay, setPrayerDisplay] = reactExports.useState(
    ((_e = settings == null ? void 0 : settings.pinnedWidget) == null ? void 0 : _e.prayerDisplay) || "all_prayers"
  );
  const [showDate, setShowDate] = reactExports.useState(
    ((_f = settings == null ? void 0 : settings.pinnedWidget) == null ? void 0 : _f.showDate) ?? true
  );
  const [showDhikr, setShowDhikr] = reactExports.useState(
    ((_g = settings == null ? void 0 : settings.pinnedWidget) == null ? void 0 : _g.showDhikr) ?? false
  );
  const [showAyah, setShowAyah] = reactExports.useState(
    ((_h = settings == null ? void 0 : settings.pinnedWidget) == null ? void 0 : _h.showAyah) ?? false
  );
  const [showQibla, setShowQibla] = reactExports.useState(
    ((_i = settings == null ? void 0 : settings.pinnedWidget) == null ? void 0 : _i.showQibla) ?? false
  );
  const [showSubhaBtn, setShowSubhaBtn] = reactExports.useState(
    ((_j = settings == null ? void 0 : settings.pinnedWidget) == null ? void 0 : _j.showSubhaBtn) ?? false
  );
  const [showProgressBar, setShowProgressBar] = reactExports.useState(
    ((_k = settings == null ? void 0 : settings.pinnedWidget) == null ? void 0 : _k.showProgressBar) ?? true
  );
  const [cardSize, setCardSize] = reactExports.useState(
    ((_l = settings == null ? void 0 : settings.pinnedWidget) == null ? void 0 : _l.cardSize) || "medium"
  );
  const [showKhushuBtn, setShowKhushuBtn] = reactExports.useState(
    ((_m = settings == null ? void 0 : settings.pinnedWidget) == null ? void 0 : _m.showKhushuBtn) ?? false
  );
  const currentWallpaper = WALLPAPERS.find((w) => w.id === activeWallpaper) || WALLPAPERS[0];
  const getWidgetThemeClass = () => {
    if (widgetType === "teal") {
      return "bg-gradient-to-tr from-[#029587] via-[#05ab95] to-[#0ea185] text-white border border-teal-400/30 shadow-xl";
    }
    switch (widgetTheme) {
      case "green":
        return "bg-gradient-to-b from-emerald-950/95 via-emerald-900/95 to-teal-950/95 border border-emerald-500/30 text-white shadow-xl";
      case "gold":
        return "bg-gradient-to-b from-[#1c1b18]/95 via-[#23201a]/95 to-[#2b2720]/95 border border-amber-500/30 text-amber-100 shadow-xl";
      case "glass":
        return "bg-white/10 backdrop-blur-xl border border-white/20 text-white shadow-xl";
      case "amber":
        return "bg-gradient-to-tr from-[#2d1706]/95 via-[#452309]/95 to-[#1c0f04]/95 border border-amber-600/30 text-amber-100 shadow-xl";
      case "onyx":
        return "bg-gradient-to-b from-[#090d12]/95 via-[#111823]/95 to-[#080b0f]/95 border border-zinc-700/40 text-zinc-100 shadow-xl";
      case "dark-blue":
      default:
        return "bg-gradient-to-b from-[#0c1826]/95 to-[#112236]/95 border border-blue-900/40 text-white shadow-2xl";
    }
  };
  const getArabicName = (p) => {
    const names = {
      Fajr: "الفجر",
      Sunrise: "الشروق",
      Dhuhr: "الظهر",
      Asr: "العصر",
      Maghrib: "المغرب",
      Isha: "العشاء"
    };
    if (p === "Dhuhr" && internalTime.getDay() === 5) return "الجمعة";
    return names[p] || p;
  };
  const getFormattedTimeRemaining = (tStr) => {
    if (!tStr) return "";
    const clean = tStr.replace("-", "").trim();
    const parts = clean.split(":");
    if (parts.length >= 2) {
      const h = parseInt(parts[0], 10);
      const m = parseInt(parts[1], 10);
      if (h > 0) {
        return `${toArabicNumbers(h)} س و ${toArabicNumbers(m)} د`;
      }
      return `${toArabicNumbers(m)} دقيقة`;
    }
    return toArabicNumbers(clean);
  };
  const getPrayerProgressPercent = () => {
    if (!prayerTimes || !currentPrayer || !nextPrayer) return 50;
    const currMin = parseTimeToMinutes(prayerTimes[currentPrayer] || "");
    let nextMin = parseTimeToMinutes(prayerTimes[nextPrayer] || "");
    const nowMin = internalTime.getHours() * 60 + internalTime.getMinutes();
    if (nextMin <= currMin) nextMin += 24 * 60;
    let currentAdjusted = nowMin;
    if (currentAdjusted < currMin && nextMin > 24 * 60) currentAdjusted += 24 * 60;
    const total = nextMin - currMin;
    if (total <= 0) return 50;
    const elapsed = currentAdjusted - currMin;
    return Math.min(100, Math.max(0, Math.round(elapsed / total * 100)));
  };
  const getCompactCountdown = () => {
    const parts = timeRemainingStr.split(":");
    if (parts.length < 3) return timeRemainingStr;
    const h = parseInt(parts[0]);
    const m = parseInt(parts[1]);
    return `${toArabicNumbers(h)} س ${toArabicNumbers(m)} د`;
  };
  const sec = internalTime.getSeconds();
  const min = internalTime.getMinutes();
  const hr = internalTime.getHours();
  const secDeg = sec * 6;
  const minDeg = min * 6 + sec * 0.1;
  const hrDeg = hr % 12 * 30 + min * 0.5;
  const currentDayDigit = (hijri == null ? void 0 : hijri.day) || internalTime.getDate();
  const currentMonthName = (hijri == null ? void 0 : hijri.monthName) || "شوال";
  const currentYear = (hijri == null ? void 0 : hijri.year) || 1448;
  reactExports.useEffect(() => {
    const pinned = {
      type: widgetType,
      theme: widgetTheme,
      wallpaper: activeWallpaper,
      clockStyle,
      showMoonPhase,
      prayerDisplay,
      showDate,
      showDhikr,
      showAyah,
      showQibla,
      showSubhaBtn,
      showProgressBar,
      cardSize,
      showKhushuBtn
    };
    if (setSettings) {
      setSettings((prev) => {
        if (JSON.stringify(prev.pinnedWidget) === JSON.stringify(pinned)) return prev;
        return {
          ...prev,
          pinnedWidget: pinned
        };
      });
    }
    if (prayerTimes) {
      const timer = setTimeout(() => {
        updateNativeWidgetData(prayerTimes, (settings == null ? void 0 : settings.cityName) || "مواقيت الصلاة", {
          theme: widgetTheme,
          widgetTheme,
          clockStyle,
          showMoonPhase,
          prayerDisplay,
          showDate,
          showDhikr,
          showSubhaBtn,
          showKhushuBtn,
          showProgressBar,
          cardSize,
          pinnedWidget: pinned
        }).catch(() => {
        });
      }, 300);
      return () => clearTimeout(timer);
    }
  }, [
    widgetType,
    widgetTheme,
    activeWallpaper,
    clockStyle,
    showMoonPhase,
    prayerDisplay,
    showDate,
    showDhikr,
    showAyah,
    showQibla,
    showSubhaBtn,
    showProgressBar,
    cardSize,
    showKhushuBtn
  ]);
  const handlePinWidget = () => {
    const pinned = {
      type: widgetType,
      theme: widgetTheme,
      wallpaper: activeWallpaper,
      clockStyle,
      showMoonPhase,
      prayerDisplay,
      showDate,
      showDhikr,
      showAyah,
      showQibla,
      showSubhaBtn,
      showProgressBar,
      cardSize,
      showKhushuBtn
    };
    if (setSettings) {
      setSettings((prev) => ({
        ...prev,
        pinnedWidget: pinned
      }));
      setIsPinned(true);
      setToastMessage("تم تثبيت الـ Widget المخصص وتحديثه على شاشتك الرئيسية بنجاح.");
      setShowToast(true);
      setTimeout(() => setShowToast(false), 5e3);
    }
    if (prayerTimes) {
      updateNativeWidgetData(prayerTimes, (settings == null ? void 0 : settings.cityName) || "مواقيت الصلاة", {
        theme: widgetTheme,
        widgetTheme,
        clockStyle,
        showMoonPhase,
        prayerDisplay,
        showDate,
        showDhikr,
        showSubhaBtn,
        showKhushuBtn,
        showProgressBar,
        cardSize,
        pinnedWidget: pinned
      }).catch((err) => {
        console.warn("[useWidgetSimulatorLogic] Failed to update native widget data:", err);
      });
    }
  };
  const handleDownloadWidgetSVG = () => {
    const fullSvg = generateWidgetSvg({
      widgetType,
      widgetTheme,
      settings,
      prayerTimes,
      currentPrayer,
      nextPrayer,
      timeRemainingStr,
      currentDayDigit,
      currentMonthName,
      currentYear,
      dayNameArabic,
      gregorianStr,
      hrDeg,
      minDeg,
      secDeg,
      getArabicName
    });
    const blob = new Blob([fullSvg], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `hemmaty_${widgetType}_widget.svg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setToastMessage("تم تحميل ملف الـ Widget كملف SVG عالي الدقة بنجاح.");
    setShowToast(true);
    setTimeout(() => setShowToast(false), 5e3);
  };
  const applyPreset = (presetKey) => {
    if (presetKey === "hero") {
      setClockStyle("none");
      setPrayerDisplay("all_prayers");
      setCardSize("medium");
      setShowProgressBar(true);
      setShowMoonPhase(true);
      setShowDate(true);
      setShowDhikr(false);
      setShowAyah(false);
      setShowQibla(false);
      setShowSubhaBtn(false);
      setShowKhushuBtn(false);
      setWidgetTheme("glass");
      setToastMessage("تم تفعيل قالب: الهيرو كارد الأصلي بنجاح.");
      setShowToast(true);
    } else if (presetKey === "digital") {
      setClockStyle("digital");
      setPrayerDisplay("all_prayers");
      setCardSize("medium");
      setShowProgressBar(true);
      setShowMoonPhase(true);
      setShowDate(true);
      setShowDhikr(false);
      setShowAyah(false);
      setShowQibla(false);
      setShowSubhaBtn(false);
      setShowKhushuBtn(false);
      setWidgetTheme("onyx");
      setToastMessage("تم تفعيل قالب: الساعة الكلاسيكية.");
      setShowToast(true);
    } else if (presetKey === "spiritual") {
      setClockStyle("none");
      setPrayerDisplay("all_prayers");
      setCardSize("large");
      setShowProgressBar(true);
      setShowMoonPhase(true);
      setShowDate(true);
      setShowDhikr(true);
      setShowAyah(true);
      setShowQibla(false);
      setShowSubhaBtn(true);
      setShowKhushuBtn(true);
      setWidgetTheme("green");
      setToastMessage("تم تفعيل قالب: الأذكار والسبحة الروحانية.");
      setShowToast(true);
    } else if (presetKey === "minimal") {
      setClockStyle("none");
      setPrayerDisplay("next_only");
      setCardSize("compact");
      setShowProgressBar(true);
      setShowMoonPhase(false);
      setShowDate(true);
      setShowDhikr(false);
      setShowAyah(false);
      setShowQibla(false);
      setShowSubhaBtn(false);
      setShowKhushuBtn(false);
      setWidgetTheme("glass");
      setToastMessage("تم تفعيل قالب: الزجاجي المصغر.");
      setShowToast(true);
    }
    setTimeout(() => setShowToast(false), 3500);
  };
  const isFaithBright = settings.appStyle === "faith-bright";
  return {
    applyPreset,
    widgetType,
    setWidgetType,
    widgetTheme,
    setWidgetTheme,
    cardSize,
    setCardSize,
    showKhushuBtn,
    setShowKhushuBtn,
    activeWallpaper,
    setActiveWallpaper,
    currentWallpaper,
    internalTime,
    subhaCount,
    setSubhaCount,
    showToast,
    setShowToast,
    toastMessage,
    clockStyle,
    setClockStyle,
    showMoonPhase,
    setShowMoonPhase,
    prayerDisplay,
    setPrayerDisplay,
    showDate,
    setShowDate,
    showDhikr,
    setShowDhikr,
    showAyah,
    setShowAyah,
    showQibla,
    setShowQibla,
    showSubhaBtn,
    setShowSubhaBtn,
    showProgressBar,
    setShowProgressBar,
    getWidgetThemeClass,
    getArabicName,
    getFormattedTimeRemaining,
    getPrayerProgressPercent,
    getCompactCountdown,
    hrDeg,
    minDeg,
    secDeg,
    currentDayDigit,
    currentMonthName,
    currentYear,
    handlePinWidget,
    handleDownloadWidgetSVG,
    isFaithBright
  };
}
function WidgetSimulator({
  prayerTimes,
  settings,
  setSettings,
  currentPrayer = "Dhuhr",
  nextPrayer = "Asr",
  timeRemainingStr = "02:15:30",
  hijri,
  dayNameArabic = "الجمعة",
  gregorianStr = "١٧ يوليو ٢٠٢٦"
}) {
  const [mobileTab, setMobileTab] = reactExports.useState("preview");
  const [showGuide, setShowGuide] = reactExports.useState(false);
  const logic = useWidgetSimulatorLogic({
    prayerTimes,
    settings,
    setSettings,
    currentPrayer,
    nextPrayer,
    timeRemainingStr,
    hijri,
    dayNameArabic,
    gregorianStr
  });
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(
    "div",
    {
      id: "widget-simulator-section",
      className: "rounded-[var(--radius-card)] border border-line bg-surface-card text-text-primary transition-colors relative overflow-hidden",
      dir: "rtl",
      children: [
        logic.showToast && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "absolute top-4 inset-x-4 z-50 bg-accent text-white font-bold text-xs py-3 px-4 rounded-[var(--radius-row)] shadow-lg flex items-center justify-between gap-2", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2 min-w-0", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Check, { className: "w-4 h-4 shrink-0" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-right leading-relaxed", children: logic.toastMessage })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "button",
            {
              type: "button",
              onClick: () => logic.setShowToast(false),
              className: "text-white hover:opacity-90 text-xs font-bold bg-black/15 px-2.5 py-1 rounded-lg shrink-0 cursor-pointer whitespace-nowrap",
              children: "حسناً"
            }
          )
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          WidgetSimulatorHeader,
          {
            isFaithBright: logic.isFaithBright,
            wallpapers: WALLPAPERS,
            activeWallpaper: logic.activeWallpaper,
            onSelectWallpaper: logic.setActiveWallpaper
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "px-4 sm:px-5 pt-3.5 pb-3 border-b border-line", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between mb-2", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-xs font-bold text-gold-text flex items-center gap-1.5", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(Zap, { className: "w-3.5 h-3.5 shrink-0" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "قوالب جاهزة بضغطة زر:" })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[11px] font-medium text-text-muted", children: "تطبيق نمط فوري" })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-2 sm:grid-cols-4 gap-2", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs(
              "button",
              {
                type: "button",
                onClick: () => logic.applyPreset("hero"),
                className: "p-2.5 rounded-[var(--radius-row)] bg-gold/10 hover:bg-gold/15 border border-gold/30 text-right transition-colors cursor-pointer",
                children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-1.5", children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx(Star, { className: "w-3.5 h-3.5 text-gold-text shrink-0" }),
                    /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs font-bold text-gold-text truncate", children: "الهيرو كارد الأصلي" })
                  ] }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-[11px] text-text-muted mt-0.5 truncate", children: "مطابق للبطاقة الرئيسية" })
                ]
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsxs(
              "button",
              {
                type: "button",
                onClick: () => logic.applyPreset("digital"),
                className: "p-2.5 rounded-[var(--radius-row)] bg-surface-raised hover:bg-line/40 border border-line text-right transition-colors cursor-pointer",
                children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-1.5", children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx(Clock, { className: "w-3.5 h-3.5 text-text-primary shrink-0" }),
                    /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs font-bold text-text-primary truncate", children: "الساعة الكلاسيكية" })
                  ] }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-[11px] text-text-muted mt-0.5 truncate", children: "ساعة رقمية بارزة" })
                ]
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsxs(
              "button",
              {
                type: "button",
                onClick: () => logic.applyPreset("spiritual"),
                className: "p-2.5 rounded-[var(--radius-row)] bg-accent/10 hover:bg-accent/15 border border-accent/30 text-right transition-colors cursor-pointer",
                children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-1.5", children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx(CircleDot, { className: "w-3.5 h-3.5 text-accent-text shrink-0" }),
                    /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs font-bold text-accent-text truncate", children: "الأذكار والتسبيح" })
                  ] }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-[11px] text-text-muted mt-0.5 truncate", children: "سبحة تفاعلية وذكر" })
                ]
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsxs(
              "button",
              {
                type: "button",
                onClick: () => logic.applyPreset("minimal"),
                className: "p-2.5 rounded-[var(--radius-row)] bg-info/10 hover:bg-info/15 border border-info/30 text-right transition-colors cursor-pointer",
                children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-1.5", children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx(Gem, { className: "w-3.5 h-3.5 text-info shrink-0" }),
                    /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs font-bold text-info truncate", children: "الزجاجي المصغر" })
                  ] }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-[11px] text-text-muted mt-0.5 truncate", children: "مربع ٢×٢ للصلاة القادمة" })
                ]
              }
            )
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-center p-1 bg-surface-raised rounded-[var(--radius-row)] mx-4 mt-3 md:hidden border border-line", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "button",
            {
              type: "button",
              onClick: () => setMobileTab("preview"),
              className: `flex-1 min-h-10 py-2 px-3 rounded-lg text-xs font-bold transition-colors flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap ${mobileTab === "preview" ? "bg-accent text-white" : "text-text-secondary hover:text-text-primary"}`,
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(Smartphone, { className: "w-3.5 h-3.5 shrink-0" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "المعاينة الحية" })
              ]
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "button",
            {
              type: "button",
              onClick: () => setMobileTab("customize"),
              className: `flex-1 min-h-10 py-2 px-3 rounded-lg text-xs font-bold transition-colors flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap ${mobileTab === "customize" ? "bg-accent text-white" : "text-text-secondary hover:text-text-primary"}`,
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(SlidersHorizontal, { className: "w-3.5 h-3.5 shrink-0" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "خيارات التخصيص" })
              ]
            }
          )
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-1 md:grid-cols-12 gap-5 p-4 sm:p-5", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: `${mobileTab === "customize" ? "block" : "hidden"} md:block md:col-span-7 space-y-4`, children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              WidgetControls,
              {
                isFaithBright: logic.isFaithBright,
                widgetType: logic.widgetType,
                setWidgetType: logic.setWidgetType,
                widgetTheme: logic.widgetTheme,
                setWidgetTheme: logic.setWidgetTheme,
                cardSize: logic.cardSize,
                setCardSize: logic.setCardSize,
                showKhushuBtn: logic.showKhushuBtn,
                setShowKhushuBtn: logic.setShowKhushuBtn,
                clockStyle: logic.clockStyle,
                setClockStyle: logic.setClockStyle,
                prayerDisplay: logic.prayerDisplay,
                setPrayerDisplay: logic.setPrayerDisplay,
                showMoonPhase: logic.showMoonPhase,
                setShowMoonPhase: logic.setShowMoonPhase,
                showDate: logic.showDate,
                setShowDate: logic.setShowDate,
                showDhikr: logic.showDhikr,
                setShowDhikr: logic.setShowDhikr,
                showAyah: logic.showAyah,
                setShowAyah: logic.setShowAyah,
                showQibla: logic.showQibla,
                setShowQibla: logic.setShowQibla,
                showSubhaBtn: logic.showSubhaBtn,
                setShowSubhaBtn: logic.setShowSubhaBtn,
                showProgressBar: logic.showProgressBar,
                setShowProgressBar: logic.setShowProgressBar,
                handlePinWidget: logic.handlePinWidget,
                handleDownloadWidgetSVG: logic.handleDownloadWidgetSVG
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "md:hidden pt-2", children: /* @__PURE__ */ jsxRuntimeExports.jsxs(
              "button",
              {
                type: "button",
                onClick: () => setMobileTab("preview"),
                className: "w-full min-h-10 py-2.5 px-3 rounded-[var(--radius-row)] bg-surface-raised hover:bg-line/40 text-xs font-bold text-accent-text border border-line flex items-center justify-center gap-1.5 cursor-pointer",
                children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(Smartphone, { className: "w-3.5 h-3.5 shrink-0" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "معاينة التغييرات على شاشة الجوال" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx(ArrowRight, { className: "w-3.5 h-3.5 shrink-0" })
                ]
              }
            ) })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: `${mobileTab === "preview" ? "flex flex-col items-center" : "hidden"} md:flex md:flex-col md:items-center md:col-span-5 space-y-3`, children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              WidgetPhoneFrame,
              {
                currentWallpaper: logic.currentWallpaper,
                internalTime: logic.internalTime,
                widgetType: logic.widgetType,
                cardSize: logic.cardSize,
                showKhushuBtn: logic.showKhushuBtn,
                getWidgetThemeClass: logic.getWidgetThemeClass,
                showDate: logic.showDate,
                dayNameArabic,
                currentDayDigit: logic.currentDayDigit,
                currentMonthName: logic.currentMonthName,
                currentYear: logic.currentYear,
                showMoonPhase: logic.showMoonPhase,
                clockStyle: logic.clockStyle,
                hrDeg: logic.hrDeg,
                minDeg: logic.minDeg,
                secDeg: logic.secDeg,
                prayerDisplay: logic.prayerDisplay,
                nextPrayer,
                currentPrayer,
                prayerTimes,
                showProgressBar: logic.showProgressBar,
                timeRemainingStr,
                getFormattedTimeRemaining: logic.getFormattedTimeRemaining,
                getPrayerProgressPercent: logic.getPrayerProgressPercent,
                getArabicName: logic.getArabicName,
                showDhikr: logic.showDhikr,
                showAyah: logic.showAyah,
                showQibla: logic.showQibla,
                settings,
                showSubhaBtn: logic.showSubhaBtn,
                subhaCount: logic.subhaCount,
                setSubhaCount: logic.setSubhaCount,
                gregorianStr,
                getCompactCountdown: logic.getCompactCountdown
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-full max-w-[230px] md:hidden", children: /* @__PURE__ */ jsxRuntimeExports.jsxs(
              "button",
              {
                type: "button",
                onClick: () => setMobileTab("customize"),
                className: "w-full min-h-10 py-2 px-3 rounded-[var(--radius-row)] bg-surface-raised hover:bg-line/40 text-xs font-bold text-accent-text border border-line flex items-center justify-center gap-1.5 cursor-pointer",
                children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(SlidersHorizontal, { className: "w-3.5 h-3.5 shrink-0" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "تخصيص الألوان والمحتويات" })
                ]
              }
            ) })
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "px-4 sm:px-5 pb-3", children: /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "button",
          {
            type: "button",
            onClick: logic.handlePinWidget,
            className: "w-full min-h-11 py-3.5 px-4 bg-accent hover:opacity-95 active:scale-[0.99] text-white font-extrabold text-sm rounded-[var(--radius-row)] transition-all flex items-center justify-center gap-2 cursor-pointer",
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(Pin, { className: "w-4 h-4 shrink-0" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "تطبيق وتحديث على شاشة هاتفي الآن" })
            ]
          }
        ) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "px-4 sm:px-5 pb-5", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "rounded-[var(--radius-row)] border border-line bg-surface-raised/60 p-3.5 space-y-2", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "button",
            {
              type: "button",
              onClick: () => setShowGuide(!showGuide),
              className: "w-full flex items-center justify-between gap-2 text-right cursor-pointer",
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2 min-w-0", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(Lightbulb, { className: "w-4 h-4 text-gold-text shrink-0" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs font-bold text-text-primary", children: "كيف تضيف الويدجيت على الشاشة الرئيسية لجوالك؟" })
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-xs font-bold text-text-muted flex items-center gap-1 whitespace-nowrap shrink-0", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: showGuide ? "إخفاء" : "عرض الخطوات" }),
                  showGuide ? /* @__PURE__ */ jsxRuntimeExports.jsx(ChevronUp, { className: "w-3.5 h-3.5" }) : /* @__PURE__ */ jsxRuntimeExports.jsx(ChevronDown, { className: "w-3.5 h-3.5" })
                ] })
              ]
            }
          ),
          showGuide && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "pt-2.5 border-t border-line grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-right", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-3 rounded-[var(--radius-row)] bg-surface-card border border-line text-xs", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-bold text-gold-text block mb-1", children: "١. اضغط مطولاً" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-text-secondary leading-relaxed", children: "على أي مساحة فارغة في شاشة هاتفك الرئيسية." })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-3 rounded-[var(--radius-row)] bg-surface-card border border-line text-xs", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-bold text-gold-text block mb-1", children: "٢. اختر أدوات (Widgets)" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-text-secondary leading-relaxed", children: "من القائمة المنبثقة أسفل الشاشة أو في نظام هاتفك." })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-3 rounded-[var(--radius-row)] bg-surface-card border border-line text-xs", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-bold text-gold-text block mb-1", children: "٣. اسحب ويدجيت هِمَّتي" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-text-secondary leading-relaxed", children: "ابحث عن تطبيق هِمَّتي ثم اسحب الويدجيت وضعه بالمكان المناسب." })
            ] })
          ] })
        ] }) })
      ]
    }
  );
}
export {
  WidgetSimulator as default,
  getMoonPhaseInfo
};
