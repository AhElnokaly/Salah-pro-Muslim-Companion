import { r as reactExports, j as jsxRuntimeExports, q as AnimatePresence, p as motion, X, be as BatteryCharging, o as Settings, I as Info, ae as Smartphone, J as CircleCheck } from "./vendor-core-QUfwNuuy.js";
import { t as toArabicNumbers } from "./index-xYdAOnAt.js";
import "./vendor-libs-DdQOCVbi.js";
import "./vendor-capacitor-yPE3jE13.js";
const BatteryOptimizationModal = ({
  isOpen,
  onClose
}) => {
  const [copiedHint, setCopiedHint] = reactExports.useState(false);
  if (!isOpen) return null;
  const handleOpenSettings = () => {
    var _a, _b, _c, _d;
    try {
      if (typeof window !== "undefined" && ((_a = window.Capacitor) == null ? void 0 : _a.isNativePlatform())) {
        if ((_d = (_c = (_b = window.Capacitor) == null ? void 0 : _b.Plugins) == null ? void 0 : _c.App) == null ? void 0 : _d.openUrl) {
          window.Capacitor.Plugins.App.openUrl({ url: "package:" + window.location.hostname });
        }
      }
    } catch {
    }
    setCopiedHint(true);
    setTimeout(() => setCopiedHint(false), 3e3);
  };
  return /* @__PURE__ */ jsxRuntimeExports.jsx(AnimatePresence, { children: /* @__PURE__ */ jsxRuntimeExports.jsx(
    "div",
    {
      id: "battery-optimization-modal-overlay",
      className: "fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm overflow-y-auto",
      role: "dialog",
      "aria-modal": "true",
      "aria-labelledby": "battery-optimization-title",
      children: /* @__PURE__ */ jsxRuntimeExports.jsxs(
        motion.div,
        {
          initial: { opacity: 0, scale: 0.94, y: 16 },
          animate: { opacity: 1, scale: 1, y: 0 },
          exit: { opacity: 0, scale: 0.94, y: 16 },
          transition: { type: "spring", damping: 25, stiffness: 320 },
          className: "relative w-full max-w-md bg-surface-card border border-line text-text-primary rounded-[var(--radius-card)] p-5 sm:p-6 shadow-2xl my-auto select-none",
          dir: "rtl",
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "button",
              {
                id: "close-battery-modal-btn",
                type: "button",
                onClick: onClose,
                className: "absolute top-4 left-4 w-9 h-9 rounded-[var(--radius-row)] bg-surface-raised hover:bg-surface-page border border-line text-text-secondary hover:text-text-primary flex items-center justify-center transition-colors cursor-pointer z-10",
                "aria-label": "إغلاق نافذة إرشادات البطارية",
                children: /* @__PURE__ */ jsxRuntimeExports.jsx(X, { className: "w-4 h-4", "aria-hidden": "true" })
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-3 pt-1 pb-3", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-11 h-11 rounded-[var(--radius-row)] bg-info/15 border border-info/30 flex items-center justify-center shrink-0", children: /* @__PURE__ */ jsxRuntimeExports.jsx(BatteryCharging, { className: "w-5 h-5 text-info", "aria-hidden": "true" }) }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { id: "battery-optimization-title", className: "text-base sm:text-lg font-black text-text-primary", children: "إشعارات الأذان والبطارية" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[11px] text-info font-bold", children: "دليل استقرار الأذان في الخلفية" })
              ] })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-xs sm:text-[13px] text-text-secondary leading-relaxed pt-1 pb-3 font-medium", children: [
              "قد يوقف نظام أندرويد تطبيق ",
              /* @__PURE__ */ jsxRuntimeExports.jsx("strong", { children: "همّتي" }),
              " في الخلفية لتوفير الطاقة، مما قد يؤخر وصول إشعارات الأذان. حتى تضمن سماع الأذان دائماً، اسمح باستخدام البطارية بدون قيود."
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-3 my-2 max-h-[50vh] overflow-y-auto pl-1 scrollbar-thin", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-3.5 sm:p-4 rounded-[var(--radius-row)] bg-surface-raised border border-line space-y-2.5", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2 text-info font-black text-xs sm:text-sm", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(Settings, { className: "w-4 h-4 shrink-0", "aria-hidden": "true" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "خطوات الضبط" })
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-2 text-xs text-text-secondary", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-start gap-2", children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "w-5 h-5 rounded-md bg-info/15 text-info font-black text-[11px] flex items-center justify-center shrink-0 mt-0.5 tabular-nums", children: toArabicNumbers(1) }),
                    /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
                      "افتح ",
                      /* @__PURE__ */ jsxRuntimeExports.jsx("strong", { children: "إعدادات الهاتف" }),
                      " ثم ",
                      /* @__PURE__ */ jsxRuntimeExports.jsx("strong", { children: "التطبيقات" }),
                      " ثم اختر تطبيق ",
                      /* @__PURE__ */ jsxRuntimeExports.jsx("strong", { children: "همّتي" }),
                      "."
                    ] })
                  ] }),
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-start gap-2", children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "w-5 h-5 rounded-md bg-info/15 text-info font-black text-[11px] flex items-center justify-center shrink-0 mt-0.5 tabular-nums", children: toArabicNumbers(2) }),
                    /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
                      "ادخل إلى قسم ",
                      /* @__PURE__ */ jsxRuntimeExports.jsx("strong", { children: "البطارية (Battery)" }),
                      "."
                    ] })
                  ] }),
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-start gap-2", children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "w-5 h-5 rounded-md bg-info/15 text-info font-black text-[11px] flex items-center justify-center shrink-0 mt-0.5 tabular-nums", children: toArabicNumbers(3) }),
                    /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
                      "اختر وضع ",
                      /* @__PURE__ */ jsxRuntimeExports.jsx("strong", { children: '"غير مقيّد" (Unrestricted)' }),
                      ' بدلاً من "مُحسَّن".'
                    ] })
                  ] })
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-[11px] text-text-muted pt-1.5 border-t border-line", children: "هذا يسمح للتطبيق بالعمل بشكل موثوق في الخلفية مع تأثير طفيف جداً على البطارية." })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-3.5 sm:p-4 rounded-[var(--radius-row)] bg-surface-raised border border-line space-y-1.5", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2 text-accent-text font-black text-xs", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(Info, { className: "w-4 h-4 shrink-0", "aria-hidden": "true" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "هواتف سامسونج (تطبيقات في نوم عميق)" })
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-xs text-text-secondary leading-relaxed", children: [
                  "الإعدادات > البطارية > حدود الاستخدام في الخلفية > تأكد من ",
                  /* @__PURE__ */ jsxRuntimeExports.jsx("strong", { children: "إزالة همّتي" }),
                  " من قائمتي «التطبيقات النائمة» و«التطبيقات في نوم عميق»."
                ] })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-3.5 sm:p-4 rounded-[var(--radius-row)] bg-surface-raised border border-line space-y-1.5", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2 text-gold-text font-black text-xs", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(Smartphone, { className: "w-4 h-4 shrink-0", "aria-hidden": "true" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "هواتف شاومي، ريدمي، وهواوي" })
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-xs text-text-secondary leading-relaxed", children: [
                  "تأكد من تفعيل ",
                  /* @__PURE__ */ jsxRuntimeExports.jsx("strong", { children: "«التشغيل التلقائي» (Autostart)" }),
                  "، وقفل التطبيق في قائمة التطبيقات المفتوحة لمنع النظام من إغلاقه."
                ] })
              ] })
            ] }),
            copiedHint && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mt-2 py-2 px-3 rounded-[var(--radius-row)] bg-accent/15 border border-accent/30 text-accent-text text-xs text-center flex items-center justify-center gap-1.5 font-bold", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(CircleCheck, { className: "w-4 h-4 shrink-0", "aria-hidden": "true" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "اتبع الخطوات أعلاه من إعدادات جهازك لتثبيت عمل الأذان" })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-3 pt-4", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "button",
                {
                  id: "open-battery-settings-action-btn",
                  type: "button",
                  onClick: handleOpenSettings,
                  className: "flex-1 min-h-11 py-2.5 px-4 rounded-[var(--radius-row)] bg-accent hover:opacity-90 active:scale-95 text-white font-black text-xs sm:text-sm transition-all cursor-pointer text-center",
                  children: "فتح الإعدادات"
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "button",
                {
                  id: "dismiss-battery-modal-btn",
                  type: "button",
                  onClick: onClose,
                  className: "min-h-11 py-2.5 px-5 rounded-[var(--radius-row)] bg-surface-raised hover:bg-surface-page active:scale-95 text-text-secondary hover:text-text-primary font-bold text-xs sm:text-sm transition-colors cursor-pointer border border-line",
                  children: "لاحقاً"
                }
              )
            ] })
          ]
        }
      )
    }
  ) });
};
export {
  BatteryOptimizationModal,
  BatteryOptimizationModal as default
};
