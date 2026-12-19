import { z as Clock, aF as Layers, t as BookOpen, H as Heart, C as Compass, c as Volume2, w as Calendar, ao as Shield, a as Sparkles, j as jsxRuntimeExports, X, Z as Zap, J as CircleCheck, L as Lightbulb, af as Play, ag as ChevronRight, s as Check, b as ChevronLeft, r as reactExports, q as AnimatePresence, p as motion } from "./vendor-core-QUfwNuuy.js";
import { t as toArabicNumbers } from "./index-xYdAOnAt.js";
import "./vendor-libs-DdQOCVbi.js";
import "./vendor-capacitor-yPE3jE13.js";
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
const TOUR_STEPS = [
  {
    id: "salah",
    subTab: "times",
    title: "مواقيت الصلاة الدقيقة",
    category: "الصلوات",
    badge: "أساسي",
    subtitle: "حسابات فلكية معتمدة ومطابقة للموقع الجغرافي",
    description: "عرض مواقيت الصلوات الخمس والشروق بدقة عالية وفق الهيئات المعتمدة مع إمكانية تعديل الفروق يدوياً.",
    icon: Clock,
    color: {
      bg: "bg-accent/10",
      border: "border-accent/25",
      text: "text-accent-text",
      gradient: "from-emerald-700 to-teal-800"
    },
    highlights: [
      "تحديث تلقائي للمواقيت بدون إنترنت",
      "تحديد الصلاة القادمة والوقت المتبقي",
      "إشعار دائم حي في ستارة أندرويد"
    ],
    tips: "يمكنك تعديل فروق التوقيت بالدقائق لكل صلاة من الإعدادات."
  },
  {
    id: "salah",
    subTab: "qada",
    title: "قضاء الفوائت والسنن",
    category: "الصلوات",
    badge: "مهم",
    subtitle: "تسجيل النوافل وقضاء ما فات بسكينة",
    description: "تتبع صلوات القضاء والسنن الرواتب مع عداد تنازلي وسجل تاريخي لمتابعة تقدمك الإيماني.",
    icon: Layers,
    color: {
      bg: "bg-info/10",
      border: "border-info/25",
      text: "text-info",
      gradient: "from-sky-700 to-blue-800"
    },
    highlights: [
      "تسجيل مرن للسنن الرواتب والنوافل",
      "إدارة ذكية لقضاء الصلوات الفائتة",
      "إحصائيات إنجاز متدرجة"
    ],
    tips: "استخدم الزر العائم الذكي للتسجيل السريع بلمسة واحدة."
  },
  {
    id: "quran",
    title: "متابع القرآن والختمات",
    category: "القرآن الكريم",
    badge: "إيماني",
    subtitle: "أوراد يومية وختمات متكيفة مع الحفظ",
    description: "محرك ذكي لحساب الأوراد اليومية ومتابعة الحفظ والمراجعة مع خريطة الأجزاء وتوليد بطاقات الآيات.",
    icon: BookOpen,
    color: {
      bg: "bg-gold/10",
      border: "border-gold/25",
      text: "text-gold-text",
      gradient: "from-amber-700 to-yellow-800"
    },
    highlights: [
      "حساب مرن للورد اليومي للختمة",
      "تتبع المراجعة المتباعدة للحفظ",
      "صانع بطاقات الآيات القرآنية للمشاركة"
    ],
    tips: "يمكنك تعيين هدف سنوي للختمات ليحسب لك الورد اليومي تلقائياً."
  },
  {
    id: "adhkar",
    title: "حصن المسلم والسبحة",
    category: "الأذكار",
    badge: "ذكر",
    subtitle: "أذكار الصباح والمساء والسبحة الذكية",
    description: "مكتبة شاملة للأذكار النبوية المقسمة والمفهرسة، مع سبحة إلكترونية ذات اهتزاز وتأثيرات صوتية.",
    icon: Heart,
    color: {
      bg: "bg-info/10",
      border: "border-info/25",
      text: "text-info",
      gradient: "from-sky-700 to-cyan-800"
    },
    highlights: [
      "أذكار الصباح والمساء ودبر الصلوات",
      "سبحة إلكترونية بألوان مخصصة",
      "محرك ذكي لاقتراح الذكر المناسب لوقتك"
    ],
    tips: "انقر على السبحة في أي مكان للشاشات الكبيرة للتسبيح بسلاسة."
  },
  {
    id: "qibla",
    title: "بوصلة القبلة التفاعلية",
    category: "القبلة",
    badge: "اتجاه",
    subtitle: "توجيه حي نحو الكعبة المشرفة",
    description: "بوصلة دقيقة بحسابات زوايا الانحراف مع إرشاد صوتي واهتزازي عند المحاذاة التامة مع الكعبة المشرفة.",
    icon: Compass,
    color: {
      bg: "bg-accent/10",
      border: "border-accent/25",
      text: "text-accent-text",
      gradient: "from-teal-700 to-emerald-800"
    },
    highlights: [
      "معايرة سهلة لحساس البوصلة",
      "إرشاد صوتي لقراء الشاشة ومحاذاة بالاهتزاز",
      "مسافة وزاوية الكعبة المشرفة مباشرة"
    ],
    tips: "حرك الهاتف على شكل رقم 8 لمعايرة البوصلة في حال وجود تشويش."
  },
  {
    id: "alarms",
    title: "منبهات العبادات والأذان",
    category: "التنبيهات",
    badge: "تنبيه",
    subtitle: "أصوات أذان نقية وتنبيهات مخصصة",
    description: "تخصيص كامل لأصوات الأذان لأشهر المؤذنين مع منبهات قبل الصلاة وبعدها وتذكيرات قيام الليل والضحى.",
    icon: Volume2,
    color: {
      bg: "bg-gold/10",
      border: "border-gold/25",
      text: "text-gold-text",
      gradient: "from-amber-700 to-orange-800"
    },
    highlights: [
      "منبهات دقيقة عبر Android AlarmManager",
      "أصوات نقية محملة مسبقاً وتعمل بدون إنترنت",
      "تنبيهات مخصصة للسنن والمناسبات"
    ],
    tips: "تأكد من استثناء التطبيق من قيود توفير الطاقة لضمان عمل الأذان في الوقت."
  },
  {
    id: "calendar",
    title: "التقويم الهجري وأطوار القمر",
    category: "التقويم",
    badge: "فلك",
    subtitle: "المناسبات الإسلامية وتتبع الصيام",
    description: "تقويم هجري متوافق مع أم القرى مع إبراز الأيام البيض والإثنين والخميس والمناسبات الإسلامية المباركة.",
    icon: Calendar,
    color: {
      bg: "bg-info/10",
      border: "border-info/25",
      text: "text-info",
      gradient: "from-sky-700 to-blue-800"
    },
    highlights: [
      "عرض أطوار القمر بدقة فلكية",
      "تنبيهات صيام الأيام البيض والسنن",
      "إمكانية تصحيح التاريخ الهجري بسهولة"
    ],
    tips: "انقر على التاريخ بالبطاقة الرئيسية لتعديل الهجري بنقرة واحدة."
  },
  {
    id: "khushu",
    title: "وضع الخشوع في الصلاة",
    category: "السكينة",
    badge: "جديد",
    subtitle: "إسكات الهاتف تلقائياً أثناء الصلاة",
    description: "تفعيل وضع الصامت أو عدم الإزعاج تلقائياً مع وقت الإقامة، مع استعادة الوضع الطبيعي تلقائياً بعد انتهاء الصلاة.",
    icon: Shield,
    color: {
      bg: "bg-accent/10",
      border: "border-accent/25",
      text: "text-accent-text",
      gradient: "from-emerald-700 to-teal-800"
    },
    highlights: [
      "تفعيل تلقائي مبرمج مع الإقامة",
      "شاشة السكون الإيماني المانعة للتشتت",
      "تجاوز ذكي للمكالمات الطارئة المتكررة"
    ],
    tips: "يمكنك تفعيل الخشوع بنقرة واحدة من ويدجت الشاشة الرئيسية."
  },
  {
    id: "settings",
    subTab: "theme",
    title: "التخصيص الفاخر والودجت",
    category: "المظهر",
    badge: "تخصيص",
    subtitle: "سمات إسلامية وخلفيات مساجد عريقة",
    description: "اختر من بين خلفيات المساجد المتغيرة مع وقت اليوم وتخصيص ويدجت الشاشة الفاخر بحرية تامة.",
    icon: Sparkles,
    color: {
      bg: "bg-gold/10",
      border: "border-gold/25",
      text: "text-gold-text",
      gradient: "from-amber-700 to-teal-800"
    },
    highlights: [
      "خلفيات ديناميكية (الفجر، النهار، الليل، الجمعة)",
      "ويدجت شاشة مخصص بعدة أحجام",
      "نسخ احتياطي واستعادة شاملة للبيانات"
    ],
    tips: "قم بحفظ نسخة احتياطية من إعداداتك بضغطة زر لمزامنتها بأي جهاز."
  }
];
const TourHeaderBanner = ({
  currentStep,
  currentStepIndex,
  totalSteps,
  onClose
}) => {
  const Icon = currentStep.icon;
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(
    "div",
    {
      className: `p-4 sm:p-5 bg-gradient-to-r ${currentStep.color.gradient} text-white relative flex items-center justify-between shrink-0`,
      children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-3", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-11 h-11 bg-white/15 backdrop-blur-md rounded-[var(--radius-row)] border border-white/20 flex items-center justify-center shrink-0", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { className: "w-5 h-5 text-white", "aria-hidden": "true" }) }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2 flex-wrap", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-[11px] bg-white/20 font-black px-2 py-0.5 rounded-md border border-white/20 tabular-nums", children: [
                "خطوة ",
                toArabicNumbers(currentStepIndex + 1),
                " من ",
                toArabicNumbers(totalSteps)
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[11px] bg-gold text-zinc-950 font-black px-2 py-0.5 rounded-md", children: currentStep.badge })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "text-base sm:text-lg font-black text-white mt-1 leading-tight", children: currentStep.title })
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "button",
          {
            type: "button",
            onClick: onClose,
            className: "w-11 h-11 bg-black/25 hover:bg-black/40 text-white rounded-[var(--radius-row)] transition-colors cursor-pointer flex items-center justify-center shrink-0",
            title: "إغلاق الجولة",
            "aria-label": "إغلاق جولة استكشاف مميزات التطبيق",
            children: /* @__PURE__ */ jsxRuntimeExports.jsx(X, { className: "w-5 h-5", "aria-hidden": "true" })
          }
        )
      ]
    }
  );
};
const TourStepBody = ({ currentStep }) => {
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-4 sm:p-6 space-y-4 overflow-y-auto flex-1 text-right", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col gap-1 border-b border-line pb-3 text-right", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[11px] font-bold text-text-muted", children: "الفئة:" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[11px] font-black px-2 py-0.5 rounded-md bg-surface-raised border border-line text-text-primary", children: currentStep.category })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs sm:text-sm font-black text-accent-text mt-0.5", children: currentStep.subtitle })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs sm:text-sm text-text-secondary leading-relaxed font-semibold text-right", children: currentStep.description }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs(
      "div",
      {
        className: `p-4 rounded-[var(--radius-card)] ${currentStep.color.bg} border ${currentStep.color.border} space-y-2.5 text-right`,
        children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("h4", { className: `text-xs font-black ${currentStep.color.text} flex items-center gap-2 justify-start`, children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Zap, { className: "w-4 h-4 shrink-0", "aria-hidden": "true" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "أبرز المميزات والوظائف المتاحة:" })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("ul", { className: "space-y-2", children: currentStep.highlights.map((item, idx) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "li",
            {
              className: "text-xs font-bold text-text-primary flex items-start gap-2.5 leading-relaxed text-right",
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  CircleCheck,
                  {
                    className: `w-4 h-4 ${currentStep.color.text} shrink-0 mt-0.5`,
                    "aria-hidden": "true"
                  }
                ),
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: item })
              ]
            },
            idx
          )) })
        ]
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-3 bg-surface-raised rounded-[var(--radius-row)] border border-line text-xs text-text-secondary flex items-start gap-2.5 font-semibold text-right", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(Lightbulb, { className: "w-4 h-4 text-gold-text shrink-0 mt-0.5", "aria-hidden": "true" }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "leading-relaxed", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("strong", { className: "text-text-primary", children: "نصيحة استكشاف:" }),
        " ",
        currentStep.tips
      ] })
    ] })
  ] });
};
const TourFooterControls = ({
  steps,
  currentStepIndex,
  onSetStepIndex,
  onJumpToFeature,
  onPrev,
  onNext
}) => {
  const isLast = currentStepIndex === steps.length - 1;
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-4 bg-surface-raised border-t border-line flex flex-col sm:flex-row items-center justify-between gap-3 shrink-0", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      "div",
      {
        role: "tablist",
        "aria-label": "مؤشرات خطوات الجولة",
        className: "flex items-center gap-1.5",
        children: steps.map((step, idx) => /* @__PURE__ */ jsxRuntimeExports.jsx(
          "button",
          {
            type: "button",
            role: "tab",
            "aria-selected": idx === currentStepIndex,
            onClick: () => onSetStepIndex(idx),
            className: `h-2 rounded-full transition-all cursor-pointer ${idx === currentStepIndex ? "w-6 bg-accent" : "w-2 bg-line hover:bg-text-muted"}`,
            title: `الذهاب للخطوة ${toArabicNumbers(idx + 1)}`,
            "aria-label": `الذهاب للخطوة ${toArabicNumbers(idx + 1)}: ${step.title}`
          },
          idx
        ))
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2 w-full sm:w-auto justify-end flex-wrap", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "button",
        {
          type: "button",
          onClick: onJumpToFeature,
          className: "min-h-11 py-2 px-3.5 bg-accent hover:opacity-90 text-white font-black text-xs rounded-[var(--radius-row)] transition-opacity flex items-center gap-1.5 cursor-pointer ms-auto sm:ms-0 whitespace-nowrap shrink-0",
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Play, { className: "w-3.5 h-3.5 fill-current shrink-0", "aria-hidden": "true" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "جرب هذه الميزة الآن" })
          ]
        }
      ),
      currentStepIndex > 0 && /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "button",
        {
          type: "button",
          onClick: onPrev,
          className: "min-h-11 py-2 px-3 bg-surface-card hover:bg-surface-page text-text-primary border border-line font-bold text-xs rounded-[var(--radius-row)] transition-colors cursor-pointer flex items-center gap-1 whitespace-nowrap shrink-0",
          "aria-label": "الخطوة السابقة",
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(ChevronRight, { className: "w-4 h-4 shrink-0", "aria-hidden": "true" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "السابق" })
          ]
        }
      ),
      /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "button",
        {
          type: "button",
          onClick: onNext,
          className: "min-h-11 py-2 px-4 bg-text-primary hover:opacity-90 text-surface-page font-black text-xs rounded-[var(--radius-row)] transition-opacity cursor-pointer flex items-center gap-1 whitespace-nowrap shrink-0",
          "aria-label": isLast ? "إنهاء الجولة" : "الخطوة التالية",
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: isLast ? "إنهاء الجولة" : "التالي" }),
            isLast ? /* @__PURE__ */ jsxRuntimeExports.jsx(Check, { className: "w-4 h-4 shrink-0", "aria-hidden": "true" }) : /* @__PURE__ */ jsxRuntimeExports.jsx(ChevronLeft, { className: "w-4 h-4 shrink-0", "aria-hidden": "true" })
          ]
        }
      )
    ] })
  ] });
};
function FeatureTourModal({ isOpen, onClose, onSelectTab }) {
  const [currentStepIndex, setCurrentStepIndex] = reactExports.useState(0);
  if (!isOpen) return null;
  const currentStep = TOUR_STEPS[currentStepIndex];
  const handleNext = () => {
    if (currentStepIndex < TOUR_STEPS.length - 1) {
      setCurrentStepIndex((prev) => prev + 1);
    } else {
      onClose();
    }
  };
  const handlePrev = () => {
    if (currentStepIndex > 0) {
      setCurrentStepIndex((prev) => prev - 1);
    }
  };
  const handleJumpToFeature = () => {
    onSelectTab(currentStep.id, currentStep.subTab);
    onClose();
  };
  return /* @__PURE__ */ jsxRuntimeExports.jsx(AnimatePresence, { children: /* @__PURE__ */ jsxRuntimeExports.jsx(
    "div",
    {
      className: "fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/75 backdrop-blur-sm",
      dir: "rtl",
      children: /* @__PURE__ */ jsxRuntimeExports.jsxs(
        motion.div,
        {
          initial: { opacity: 0, scale: 0.94, y: 12 },
          animate: { opacity: 1, scale: 1, y: 0 },
          exit: { opacity: 0, scale: 0.94, y: 12 },
          transition: { duration: 0.22, ease: "easeOut" },
          role: "dialog",
          "aria-modal": "true",
          "aria-label": "جولة استكشاف مميزات التطبيق",
          className: "bg-surface-card w-full max-w-xl rounded-[var(--radius-card)] border border-line shadow-2xl overflow-hidden flex flex-col max-h-[90vh] text-right",
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              TourHeaderBanner,
              {
                currentStep,
                currentStepIndex,
                totalSteps: TOUR_STEPS.length,
                onClose
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsx(TourStepBody, { currentStep }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              TourFooterControls,
              {
                steps: TOUR_STEPS,
                currentStepIndex,
                onSetStepIndex: setCurrentStepIndex,
                onJumpToFeature: handleJumpToFeature,
                onPrev: handlePrev,
                onNext: handleNext
              }
            )
          ]
        }
      )
    }
  ) });
}
export {
  FeatureTourModal as default
};
