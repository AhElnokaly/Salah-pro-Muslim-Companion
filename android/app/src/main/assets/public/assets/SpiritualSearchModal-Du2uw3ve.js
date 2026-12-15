import { j as jsxRuntimeExports, p as motion, V as VolumeX, c as Volume2, s as Check, a8 as Copy, b as ChevronLeft, u as Search, X, bj as History, ay as Trash2, Z as Zap, a as Sparkles, t as BookOpen, z as Clock, e as Moon, r as reactExports, q as AnimatePresence } from "./vendor-core-QUfwNuuy.js";
import { c as safeGetJSON, S as SURAHS_LIST, t as toArabicNumbers, b6 as SAMPLE_AYAHS, b7 as ADHKAR_DATA, b8 as safeRemoveItem, b9 as playSpiritualSpeech, e as safeSetJSON } from "./index-xYdAOnAt.js";
import "./vendor-libs-DdQOCVbi.js";
import "./vendor-capacitor-yPE3jE13.js";
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
const normalizeArabic = (text) => {
  return text.replace(/[\u064B-\u0652]/g, "").replace(/[أإآٱ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه").toLowerCase();
};
const QUICK_SUGGESTIONS = [
  "آية الكرسي",
  "سورة الكهف",
  "أذكار المساء",
  "دعاء القنوت",
  "صلاة الضحى",
  "قيام الليل",
  "الأيام البيض"
];
const PRAYERS_AND_EVENTS_INDEX = [
  {
    id: "p_fajr",
    type: "prayers",
    typeLabel: "فريضة",
    title: "صلاة الفجر والصبح",
    subtitle: "فريضة • ركعتان جهرية",
    content: "يبدأ وقتها من الفجر الصادق إلى طلوع الشمس. ركعتا الفجر خير من الدنيا وما فيها.",
    targetTab: "salah",
    metadata: "ركعتان"
  },
  {
    id: "p_dhuhr",
    type: "prayers",
    typeLabel: "فريضة",
    title: "صلاة الظهر",
    subtitle: "فريضة • ٤ ركعات سرية",
    content: "يبدأ وقتها عند زوال الشمس وتعامدها حتى يصير ظل كل شيء مثله.",
    targetTab: "salah",
    metadata: "٤ ركعات"
  },
  {
    id: "p_asr",
    type: "prayers",
    typeLabel: "فريضة",
    title: "صلاة العصر (الصلاة الوسطى)",
    subtitle: "فريضة • ٤ ركعات سرية",
    content: "حافظوا على الصلوات والصلاة الوسطى. من ترك صلاة العصر فقد حبط عمله.",
    targetTab: "salah",
    metadata: "٤ ركعات"
  },
  {
    id: "p_maghrib",
    type: "prayers",
    typeLabel: "فريضة",
    title: "صلاة المغرب",
    subtitle: "فريضة • ٣ ركعات (٢ جهرية + ١ سرية)",
    content: "يبدأ وقتها بتمكّن غروب الشمس إلى غياب الشفق الأحمر.",
    targetTab: "salah",
    metadata: "٣ ركعات"
  },
  {
    id: "p_isha",
    type: "prayers",
    typeLabel: "فريضة",
    title: "صلاة العشاء",
    subtitle: "فريضة • ٤ ركعات (٢ جهرية + ٢ سرية)",
    content: "يبدأ وقتها بغياب الشفق الأحمر ويمتد إلى منتصف الليل الشرقي.",
    targetTab: "salah",
    metadata: "٤ ركعات"
  },
  {
    id: "p_duha",
    type: "prayers",
    typeLabel: "سنة مؤكدة",
    title: "صلاة الضحى (صلاة الأوابين)",
    subtitle: "نافلة • ركعتان إلى ٨ ركعات",
    content: "تُجزئ عن ٣٦٠ صدقة عن كل مفصل في جسم الإنسان. وقتها من بعد الشروق بـ ١٥ دقيقة إلى قبل الظهر بـ ١٠ دقائق.",
    targetTab: "khushu",
    metadata: "صدقة المفاصل"
  },
  {
    id: "p_qiyam",
    type: "prayers",
    typeLabel: "سنة مؤكدة",
    title: "قيام الليل والتهجد",
    subtitle: "نافلة • أفضل الصلاة بعد الفريضة",
    content: "ينزل ربنا تبارك وتعالى كل ليلة إلى السماء الدنيا حين يبقى ثلث الليل الآخر فيقول: من يدعوني فأستجيب له؟",
    targetTab: "khushu",
    metadata: "الثلث الأخير"
  },
  {
    id: "p_witr",
    type: "prayers",
    typeLabel: "سنة مؤكدة",
    title: "صلاة الوتر ودعاء القنوت",
    subtitle: "نافلة • ركعة أو ٣ ركعات فردية",
    content: "إن الله وتر يحب الوتر، فأوتروا يا أهل القرآن. ختام صلاة الليل.",
    targetTab: "khushu",
    metadata: "ختام الليل"
  },
  {
    id: "e_ramadan",
    type: "events",
    typeLabel: "مناسبة مباركة",
    title: "شهر رمضان المبارك",
    subtitle: "شهر القرآن والصيام",
    content: "شهر رمضان الذي أنزل فيه القرآن هدى للناس وبينات من الهدى والفرقان.",
    targetTab: "fasting",
    metadata: "ركن الإسلام"
  },
  {
    id: "s_ayat_kursi",
    type: "adhkar",
    typeLabel: "آية وأذكار",
    title: "آية الكرسي (سيدة آي القرآن الكريم)",
    subtitle: "سورة البقرة • الآية ٢٥٥ • حفظ وتحصين",
    content: "«اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ ۚ لَا تَأْخُذُهُ سِنَةٌ وَلَا نَوْمٌ ۚ لَّهُ مَا فِي السَّمَاوَاتِ وَمَا فِي الْأَرْضِ...». أعظم آية في كتاب الله تعالى، تُقرأ دبر كل صلاة مكتوبة وفي الصباح والمساء وعند النوم وللرقية الشرعية.",
    reward: "من قرأها دبر كل صلاة لم يمنعه من دخول الجنة إلا أن يموت، وحفظ من الشيطان.",
    targetTab: "adhkar",
    metadata: "أعظم آية"
  },
  {
    id: "e_white_days",
    type: "events",
    typeLabel: "صيام نافلة",
    title: "صيام الأيام البيض (١٣، ١٤، ١٥ من كل شهر هجري)",
    subtitle: "تعدل صيام الدهر كله",
    content: "صيام ثلاثة أيام من كل شهر صيام الدهر كله، وهي الأيام المباركة التي يكتمل فيها القمر.",
    targetTab: "fasting",
    metadata: "١٣ و١٤ و١٥ هـ"
  },
  {
    id: "e_mon_thu",
    type: "events",
    typeLabel: "صيام نافلة",
    title: "صيام الإثنين والخميس",
    subtitle: "تُعرض فيهما الأعمال على الله",
    content: "تعرض الأعمال يوم الإثنين والخميس وأحب أن يُعرض عملي وأنا صائم.",
    targetTab: "fasting",
    metadata: "أسبوعي"
  },
  {
    id: "e_ashura",
    type: "events",
    typeLabel: "صيام نافلة",
    title: "صوم يوم عاشوراء (١٠ محرم)",
    subtitle: "يكفّر السنة الماضية",
    content: "صيام يوم عاشوراء أحتسب على الله أن يكفر السنة التي قبله.",
    targetTab: "calendar",
    metadata: "١٠ محرم"
  },
  {
    id: "e_arafah",
    type: "events",
    typeLabel: "صيام نافلة",
    title: "صوم يوم عرفة (٩ ذو الحجة)",
    subtitle: "يكفّر سنتين: الماضية والباقية",
    content: "أفضل الأيام عند الله، وصيامه يكفّر السنة الماضية والسنة الباقية لغير الحاج.",
    targetTab: "calendar",
    metadata: "٩ ذو الحجة"
  }
];
const SearchResultCard = ({
  item,
  playingId,
  copiedId,
  onItemClick,
  onPlayAudio,
  onCopyText
}) => {
  const isPlaying = playingId === item.id;
  const isCopied = copiedId === item.id;
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(
    motion.div,
    {
      initial: { opacity: 0, y: 4 },
      animate: { opacity: 1, y: 0 },
      className: "p-3.5 bg-surface-raised hover:border-accent/40 border border-line rounded-[var(--radius-row)] transition-colors group space-y-2",
      children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-start justify-between gap-3", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-0.5 flex-1 cursor-pointer", onClick: () => onItemClick(item), children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2 flex-wrap", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[11px] font-black px-2 py-0.5 rounded-md bg-accent/10 text-accent-text border border-accent/20", children: item.typeLabel }),
              item.metadata && /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-[11px] text-text-muted font-bold", children: [
                "• ",
                item.metadata
              ] })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("h4", { className: "text-xs font-black text-text-primary group-hover:text-accent-text transition-colors mt-1", children: item.title }),
            item.subtitle && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-[11px] text-text-secondary font-semibold", children: item.subtitle })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-1.5 shrink-0", children: [
            item.content && /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "button",
                {
                  type: "button",
                  onClick: () => onPlayAudio(item.id, item.content || item.title),
                  className: `w-9 h-9 rounded-[var(--radius-row)] border flex items-center justify-center transition-colors cursor-pointer ${isPlaying ? "bg-gold text-zinc-950 border-gold" : "bg-surface-card border-line text-text-secondary hover:text-text-primary"}`,
                  title: "قراءة صوتية مباركة",
                  "aria-label": isPlaying ? `إيقاف القراءة الصوتية لـ ${item.title}` : `تشغيل قراءة صوتية مباركة لـ ${item.title}`,
                  children: isPlaying ? /* @__PURE__ */ jsxRuntimeExports.jsx(VolumeX, { className: "w-4 h-4" }) : /* @__PURE__ */ jsxRuntimeExports.jsx(Volume2, { className: "w-4 h-4" })
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "button",
                {
                  type: "button",
                  onClick: () => onCopyText(item.id, item.content || item.title),
                  className: "w-9 h-9 rounded-[var(--radius-row)] bg-surface-card border border-line text-text-secondary hover:text-accent-text flex items-center justify-center transition-colors cursor-pointer",
                  title: "نسخ النص",
                  "aria-label": `نسخ نص ${item.title}`,
                  children: isCopied ? /* @__PURE__ */ jsxRuntimeExports.jsx(Check, { className: "w-4 h-4 text-accent-text" }) : /* @__PURE__ */ jsxRuntimeExports.jsx(Copy, { className: "w-4 h-4" })
                }
              )
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs(
              "button",
              {
                type: "button",
                onClick: () => onItemClick(item),
                className: "min-h-9 px-3 rounded-[var(--radius-row)] bg-accent hover:opacity-90 text-white transition-opacity cursor-pointer flex items-center gap-1 text-[11px] font-black whitespace-nowrap",
                title: "انتقال للقسم",
                "aria-label": `عرض تفاصيل ${item.title}`,
                children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "عرض" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx(ChevronLeft, { className: "w-3.5 h-3.5", "aria-hidden": "true" })
                ]
              }
            )
          ] })
        ] }),
        item.content && /* @__PURE__ */ jsxRuntimeExports.jsx(
          "div",
          {
            onClick: () => onItemClick(item),
            className: "p-2.5 bg-surface-card rounded-[var(--radius-row)] text-xs text-text-primary font-semibold leading-relaxed border border-line cursor-pointer line-clamp-3",
            children: item.content
          }
        )
      ]
    }
  );
};
const CATEGORIES = [
  { id: "all", label: "الكل" },
  { id: "quran", label: "القرآن الكريم" },
  { id: "adhkar", label: "الأذكار والأدعية" },
  { id: "prayers", label: "المواقيت والسنن" },
  { id: "events", label: "المناسبات والصيام" }
];
const SearchHeaderInput = ({
  query,
  setQuery,
  activeCategory,
  setActiveCategory,
  onClose
}) => {
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-4 border-b border-line bg-surface-raised space-y-3", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2.5", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "relative flex-1 flex items-center", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          Search,
          {
            className: "w-5 h-5 text-accent-text absolute start-3.5 pointer-events-none",
            "aria-hidden": "true"
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "input",
          {
            type: "text",
            value: query,
            onChange: (e) => setQuery(e.target.value),
            placeholder: "ابحث عن آية، سورة، ذكر، دعاء، أو صلاة...",
            autoFocus: true,
            "aria-label": "حقل البحث الروحي الشامل",
            className: "w-full min-h-11 bg-surface-card text-text-primary text-sm font-bold ps-11 pe-10 py-2.5 rounded-[var(--radius-row)] border border-line focus:outline-none focus:ring-2 focus:ring-accent/50 placeholder:text-text-muted"
          }
        ),
        query && /* @__PURE__ */ jsxRuntimeExports.jsx(
          "button",
          {
            type: "button",
            onClick: () => setQuery(""),
            className: "absolute end-2 w-8 h-8 rounded-[var(--radius-row)] text-text-muted hover:text-text-primary flex items-center justify-center cursor-pointer",
            "aria-label": "مسح نص البحث",
            children: /* @__PURE__ */ jsxRuntimeExports.jsx(X, { className: "w-4 h-4", "aria-hidden": "true" })
          }
        )
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        "button",
        {
          type: "button",
          onClick: onClose,
          className: "min-h-11 px-3.5 rounded-[var(--radius-row)] bg-surface-card border border-line text-text-secondary hover:text-text-primary transition-colors cursor-pointer font-bold text-xs whitespace-nowrap shrink-0",
          "aria-label": "إغلاق نافذة البحث",
          children: "إلغاء"
        }
      )
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      "div",
      {
        className: "flex items-center gap-1.5 overflow-x-auto pb-0.5 no-scrollbar text-xs font-bold",
        role: "tablist",
        "aria-label": "تصنيفات البحث",
        children: CATEGORIES.map((cat) => {
          const isSelected = activeCategory === cat.id;
          return /* @__PURE__ */ jsxRuntimeExports.jsx(
            "button",
            {
              type: "button",
              role: "tab",
              "aria-selected": isSelected,
              onClick: () => setActiveCategory(cat.id),
              className: `min-h-9 px-3 py-1.5 rounded-[var(--radius-row)] whitespace-nowrap transition-colors cursor-pointer shrink-0 ${isSelected ? "bg-accent text-white font-black" : "bg-surface-card text-text-secondary hover:text-text-primary border border-line"}`,
              children: cat.label
            },
            cat.id
          );
        })
      }
    )
  ] });
};
const SearchDiscoverySection = ({
  recentSearches,
  onSelectTerm,
  onClearRecentSearches,
  onSelectCategoryExplore
}) => {
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-5 py-1", children: [
    recentSearches.length > 0 && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-2", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between text-xs font-black text-text-muted", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-1.5", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(History, { className: "w-4 h-4 text-accent-text shrink-0", "aria-hidden": "true" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "عمليات البحث الأخيرة" })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "button",
          {
            type: "button",
            onClick: onClearRecentSearches,
            className: "text-[11px] text-danger hover:underline flex items-center gap-1 font-bold cursor-pointer",
            "aria-label": "مسح سجل البحث الأخير بالكامل",
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(Trash2, { className: "w-3.5 h-3.5", "aria-hidden": "true" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "مسح السجل" })
            ]
          }
        )
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex flex-wrap gap-2", children: recentSearches.map((term, idx) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "button",
        {
          type: "button",
          onClick: () => onSelectTerm(term),
          className: "min-h-9 px-3 py-1.5 bg-surface-raised hover:bg-surface-page text-text-primary border border-line rounded-[var(--radius-row)] text-xs font-bold transition-colors cursor-pointer flex items-center gap-1.5",
          "aria-label": `البحث عن: ${term}`,
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(History, { className: "w-3 h-3 text-text-muted shrink-0", "aria-hidden": "true" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: term })
          ]
        },
        idx
      )) })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-2", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2 text-xs font-black text-text-muted", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Zap, { className: "w-4 h-4 text-gold-text shrink-0", "aria-hidden": "true" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "مقترحات البحث السريع الشائعة" })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex flex-wrap gap-2", children: QUICK_SUGGESTIONS.map((sug, idx) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "button",
        {
          type: "button",
          onClick: () => onSelectTerm(sug),
          className: "min-h-9 px-3 py-1.5 bg-accent/10 hover:bg-accent/15 text-accent-text border border-accent/25 rounded-[var(--radius-row)] text-xs font-black transition-colors cursor-pointer flex items-center gap-1.5",
          "aria-label": `اقتراح سريع: ${sug}`,
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Search, { className: "w-3 h-3 shrink-0", "aria-hidden": "true" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: sug })
          ]
        },
        idx
      )) })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-2", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2 text-xs font-black text-text-muted", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Sparkles, { className: "w-4 h-4 text-info shrink-0", "aria-hidden": "true" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "استكشف محتويات التطبيق الشاملة" })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-right", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "button",
          {
            type: "button",
            onClick: () => onSelectCategoryExplore("quran", "سورة"),
            className: "min-h-11 p-3.5 bg-surface-raised hover:bg-surface-page border border-line rounded-[var(--radius-row)] transition-colors cursor-pointer text-right",
            "aria-label": "استكشاف سور وآيات القرآن الكريم",
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2 text-gold-text font-black text-xs", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(BookOpen, { className: "w-4 h-4 shrink-0", "aria-hidden": "true" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "القرآن الكريم (١١٤ سورة)" })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-[11px] text-text-muted font-semibold mt-1", children: "بحث في أسماء السور والآيات والمقاطع" })
            ]
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "button",
          {
            type: "button",
            onClick: () => onSelectCategoryExplore("adhkar", "أذكار"),
            className: "min-h-11 p-3.5 bg-surface-raised hover:bg-surface-page border border-line rounded-[var(--radius-row)] transition-colors cursor-pointer text-right",
            "aria-label": "استكشاف الأذكار والأدعية النبوية",
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2 text-info font-black text-xs", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(Sparkles, { className: "w-4 h-4 shrink-0", "aria-hidden": "true" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "الأذكار والأدعية (١٧٦+)" })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-[11px] text-text-muted font-semibold mt-1", children: "أذكار الصباح، المساء، النوم، والأدعية" })
            ]
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "button",
          {
            type: "button",
            onClick: () => onSelectCategoryExplore("prayers", "صلاة"),
            className: "min-h-11 p-3.5 bg-surface-raised hover:bg-surface-page border border-line rounded-[var(--radius-row)] transition-colors cursor-pointer text-right",
            "aria-label": "استكشاف الصلوات والسنن والنوافل",
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2 text-accent-text font-black text-xs", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(Clock, { className: "w-4 h-4 shrink-0", "aria-hidden": "true" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "الصلوات والسنن" })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-[11px] text-text-muted font-semibold mt-1", children: "الفرائض، الضحى، قيام الليل، والوتر" })
            ]
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "button",
          {
            type: "button",
            onClick: () => onSelectCategoryExplore("events", "صيام"),
            className: "min-h-11 p-3.5 bg-surface-raised hover:bg-surface-page border border-line rounded-[var(--radius-row)] transition-colors cursor-pointer text-right",
            "aria-label": "استكشاف مواسم الصيام والتقويم الهجري",
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2 text-accent-text font-black text-xs", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(Moon, { className: "w-4 h-4 shrink-0", "aria-hidden": "true" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "الصيام والتقويم" })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-[11px] text-text-muted font-semibold mt-1", children: "الأيام البيض، الإثنين والخميس، وعاشوراء" })
            ]
          }
        )
      ] })
    ] })
  ] });
};
const RECENT_SEARCHES_KEY = "mc_recent_spiritual_searches";
const SpiritualSearchModal = ({
  isOpen,
  onClose,
  setActiveTab,
  setToastMessage
}) => {
  const [query, setQuery] = reactExports.useState("");
  const [activeCategory, setActiveCategory] = reactExports.useState("all");
  const [copiedId, setCopiedId] = reactExports.useState(null);
  const [playingId, setPlayingId] = reactExports.useState(null);
  const [recentSearches, setRecentSearches] = reactExports.useState([]);
  reactExports.useEffect(() => {
    const stored = safeGetJSON(RECENT_SEARCHES_KEY, []);
    setRecentSearches(stored);
  }, []);
  const saveSearchToHistory = (searchTerm) => {
    const trimmed = searchTerm.trim();
    if (!trimmed || trimmed.length < 2) return;
    try {
      const filtered = recentSearches.filter((s) => s !== trimmed);
      const updated = [trimmed, ...filtered].slice(0, 6);
      setRecentSearches(updated);
      safeSetJSON(RECENT_SEARCHES_KEY, updated);
    } catch (e) {
      console.warn("Failed to save search term", e);
    }
  };
  const clearRecentSearches = () => {
    setRecentSearches([]);
    safeRemoveItem(RECENT_SEARCHES_KEY);
    setToastMessage("تم مسح سجل البحث بنجاح");
  };
  const results = reactExports.useMemo(() => {
    const trimmed = query.trim();
    if (!trimmed) return [];
    const normalizedQuery = normalizeArabic(trimmed);
    const searchResults = [];
    SURAHS_LIST.forEach((surah) => {
      const normName = normalizeArabic(surah.name);
      const normEnglish = surah.englishName.toLowerCase();
      if (normName.includes(normalizedQuery) || normEnglish.includes(normalizedQuery) || surah.number.toString() === trimmed) {
        searchResults.push({
          id: `quran_surah_${surah.number}`,
          type: "quran",
          typeLabel: "سورة قرآنية",
          title: `سورة ${surah.name}`,
          subtitle: `السورة رقم ${toArabicNumbers(surah.number)} • ${surah.revelationType === "Meccan" ? "مكية" : "مدنية"} • ${toArabicNumbers(surah.numberOfAyahs)} آية`,
          content: `ترتيبها في المصحف: ${toArabicNumbers(surah.number)}، وعدد آياتها ${toArabicNumbers(surah.numberOfAyahs)} آية.`,
          targetTab: "quran",
          metadata: `السورة ${toArabicNumbers(surah.number)}`
        });
      }
    });
    SAMPLE_AYAHS.forEach((ayah) => {
      const normText = normalizeArabic(ayah.text);
      const normSurah = normalizeArabic(ayah.surahName);
      if (normText.includes(normalizedQuery) || normSurah.includes(normalizedQuery)) {
        searchResults.push({
          id: `quran_ayah_${ayah.id}`,
          type: "quran",
          typeLabel: "آية مباركة",
          title: `${ayah.surahName} (آية ${toArabicNumbers(ayah.ayahNumber)})`,
          subtitle: `كلمة التدبر: ${ayah.wisdomWord || "سكينة"}`,
          content: ayah.text,
          targetTab: "quran",
          metadata: "آية قرآنية"
        });
      }
    });
    ADHKAR_DATA.forEach((cat) => {
      cat.items.forEach((item) => {
        const normTitle = normalizeArabic(item.title || "");
        const normText = normalizeArabic(item.text);
        const normReward = normalizeArabic(item.reward || "");
        const normCat = normalizeArabic(cat.arabicName);
        if (normTitle.includes(normalizedQuery) || normText.includes(normalizedQuery) || normReward.includes(normalizedQuery) || normCat.includes(normalizedQuery)) {
          searchResults.push({
            id: `adhkar_${item.id}`,
            type: "adhkar",
            typeLabel: cat.arabicName,
            title: item.title || cat.arabicName,
            subtitle: item.reward ? `الفضل: ${item.reward}` : cat.description,
            content: item.text,
            reward: item.reward,
            targetTab: "adhkar",
            metadata: `التكرار: ${toArabicNumbers(item.count)} مرات`
          });
        }
      });
    });
    PRAYERS_AND_EVENTS_INDEX.forEach((item) => {
      const normTitle = normalizeArabic(item.title);
      const normSub = normalizeArabic(item.subtitle || "");
      const normContent = normalizeArabic(item.content || "");
      if (normTitle.includes(normalizedQuery) || normSub.includes(normalizedQuery) || normContent.includes(normalizedQuery)) {
        searchResults.push(item);
      }
    });
    if (activeCategory !== "all") {
      return searchResults.filter((item) => item.type === activeCategory);
    }
    return searchResults;
  }, [query, activeCategory]);
  const handleCopyText = (id, text) => {
    try {
      navigator.clipboard.writeText(text);
      setCopiedId(id);
      setToastMessage("تم نسخ النص بنجاح");
      setTimeout(() => setCopiedId(null), 2e3);
    } catch {
      setToastMessage("تعذر النسخ تلقائياً");
    }
  };
  const handlePlayAudio = async (id, text) => {
    if (playingId === id) {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
      setPlayingId(null);
      return;
    }
    setPlayingId(id);
    setToastMessage("جارٍ القراءة الصوتية...");
    const ok = await playSpiritualSpeech(text);
    if (!ok) setToastMessage("القراءة الصوتية غير متاحة في هذا المتصفح");
    setPlayingId(null);
  };
  const handleItemClick = (item) => {
    saveSearchToHistory(query || item.title);
    setActiveTab(item.targetTab);
    onClose();
    setToastMessage(`تم الانتقال إلى قسم ${item.typeLabel}`);
  };
  if (!isOpen) return null;
  return /* @__PURE__ */ jsxRuntimeExports.jsx(AnimatePresence, { children: isOpen && /* @__PURE__ */ jsxRuntimeExports.jsxs(
    "div",
    {
      className: "fixed inset-0 z-50 flex items-start justify-center pt-8 md:pt-16 px-3 pb-6",
      dir: "rtl",
      children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          motion.div,
          {
            initial: { opacity: 0 },
            animate: { opacity: 1 },
            exit: { opacity: 0 },
            onClick: onClose,
            className: "fixed inset-0 bg-black/75 backdrop-blur-sm"
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsxs(
          motion.div,
          {
            initial: { opacity: 0, scale: 0.95, y: -16 },
            animate: { opacity: 1, scale: 1, y: 0 },
            exit: { opacity: 0, scale: 0.95, y: -16 },
            transition: { type: "spring", damping: 24, stiffness: 300 },
            role: "dialog",
            "aria-modal": "true",
            "aria-label": "نافذة البحث الروحي الشامل",
            className: "relative w-full max-w-2xl bg-surface-card border border-line rounded-[var(--radius-card)] shadow-2xl overflow-hidden flex flex-col max-h-[88vh] z-50",
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                SearchHeaderInput,
                {
                  query,
                  setQuery,
                  activeCategory,
                  setActiveCategory,
                  onClose
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex-1 overflow-y-auto p-4 space-y-3", children: [
                !query.trim() && /* @__PURE__ */ jsxRuntimeExports.jsx(
                  SearchDiscoverySection,
                  {
                    recentSearches,
                    onSelectTerm: (term) => setQuery(term),
                    onClearRecentSearches: clearRecentSearches,
                    onSelectCategoryExplore: (cat, initialQuery) => {
                      setActiveCategory(cat);
                      setQuery(initialQuery);
                    }
                  }
                ),
                query.trim() && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-2.5", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between text-xs font-black text-text-muted px-1", children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
                      "نتائج البحث عن «",
                      query,
                      "»"
                    ] }),
                    /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "bg-accent/10 text-accent-text px-2.5 py-0.5 rounded-md border border-accent/20 tabular-nums", children: [
                      toArabicNumbers(results.length),
                      " نتيجة"
                    ] })
                  ] }),
                  results.length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "text-center py-12 space-y-3", children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-12 h-12 rounded-full bg-surface-raised border border-line text-text-muted flex items-center justify-center mx-auto", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Search, { className: "w-6 h-6", "aria-hidden": "true" }) }),
                    /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-sm font-black text-text-primary", children: [
                      "لم نجد نتائج تطابق «",
                      query,
                      "»"
                    ] }),
                    /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-text-muted", children: "جرب البحث بكلمات أخرى مثل «الكهف» أو «الصباح» أو «الوتر» أو «الضحى»" })
                  ] }) : results.map((item) => /* @__PURE__ */ jsxRuntimeExports.jsx(
                    SearchResultCard,
                    {
                      item,
                      playingId,
                      copiedId,
                      onItemClick: handleItemClick,
                      onPlayAudio: handlePlayAudio,
                      onCopyText: handleCopyText
                    },
                    item.id
                  ))
                ] })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-3 bg-surface-raised border-t border-line text-[11px] text-text-muted font-bold flex items-center justify-between", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "البحث الروحي الشامل • القرآن، الأذكار، المواقيت والتقويم" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-accent-text font-black", children: "هِمَّتِي" })
              ] })
            ]
          }
        )
      ]
    }
  ) });
};
export {
  SpiritualSearchModal,
  SpiritualSearchModal as default
};
