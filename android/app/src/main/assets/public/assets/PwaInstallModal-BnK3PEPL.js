import { j as jsxRuntimeExports, q as AnimatePresence, p as motion, ae as Smartphone, X, aV as Download, bB as ListChecks, bC as Share, bD as SquarePlus, bq as EllipsisVertical } from "./vendor-core-QUfwNuuy.js";
import "./vendor-libs-DdQOCVbi.js";
const PwaInstallModal = ({
  isOpen,
  onClose,
  showManualSteps,
  setShowManualSteps,
  onDirectInstall
}) => {
  if (!isOpen) return null;
  return /* @__PURE__ */ jsxRuntimeExports.jsx(AnimatePresence, { children: /* @__PURE__ */ jsxRuntimeExports.jsx(
    "div",
    {
      className: "fixed inset-0 bg-black/75 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto",
      dir: "rtl",
      children: /* @__PURE__ */ jsxRuntimeExports.jsxs(
        motion.div,
        {
          initial: { scale: 0.94, opacity: 0, y: 16 },
          animate: { scale: 1, opacity: 1, y: 0 },
          exit: { scale: 0.94, opacity: 0, y: 16 },
          transition: { type: "spring", damping: 25, stiffness: 320 },
          role: "dialog",
          "aria-modal": "true",
          "aria-label": "نافذة تثبيت تطبيق هِمَّتِي",
          className: "bg-surface-card border border-line rounded-[var(--radius-card)] p-5 sm:p-6 max-w-sm w-full shadow-2xl relative text-right flex flex-col gap-4 text-text-primary",
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between border-b border-line pb-3", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2.5", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-9 h-9 bg-accent/15 rounded-[var(--radius-row)] text-accent-text flex items-center justify-center shrink-0", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Smartphone, { className: "w-5 h-5", "aria-hidden": "true" }) }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "text-sm font-black text-text-primary", children: "تثبيت تطبيق هِمَّتِي" })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "button",
                {
                  type: "button",
                  onClick: onClose,
                  className: "w-9 h-9 rounded-[var(--radius-row)] bg-surface-raised border border-line text-text-secondary hover:text-text-primary flex items-center justify-center transition-colors cursor-pointer shrink-0",
                  "aria-label": "إغلاق نافذة تثبيت تطبيق هِمَّتِي",
                  children: /* @__PURE__ */ jsxRuntimeExports.jsx(X, { className: "w-4 h-4", "aria-hidden": "true" })
                }
              )
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-3 p-3 rounded-[var(--radius-row)] bg-surface-raised border border-line", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "img",
                {
                  src: "/muslim_companion_icon.png",
                  alt: "تطبيق هِمَّتِي",
                  onError: (e) => {
                    e.currentTarget.src = "/images/logo.jpg";
                  },
                  className: "w-12 h-12 rounded-[var(--radius-row)] object-cover border border-gold/40 shrink-0"
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "text-right", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("h4", { className: "text-xs font-black text-text-primary", children: "تطبيق هِمَّتِي" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-[11px] text-text-muted font-semibold", children: "تطبيق إيماني متكامل ومجاني بالكامل" })
              ] })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-text-secondary font-semibold leading-relaxed", children: "احصل على تجربة سلسة بدون إعلانات وتعمل بدون إنترنت مباشرة على شاشتك الرئيسية." }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-2", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs(
                "button",
                {
                  type: "button",
                  onClick: onDirectInstall,
                  className: "w-full min-h-11 py-2.5 px-4 bg-accent hover:opacity-90 text-white font-black text-xs rounded-[var(--radius-row)] transition-opacity cursor-pointer text-center flex items-center justify-center gap-2",
                  children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx(Download, { className: "w-4 h-4 shrink-0", "aria-hidden": "true" }),
                    /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "تثبيت التطبيق تلقائياً الآن" })
                  ]
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "button",
                {
                  type: "button",
                  onClick: () => setShowManualSteps(!showManualSteps),
                  className: "w-full min-h-10 py-2 px-3 text-text-secondary hover:text-text-primary font-bold text-xs bg-surface-raised border border-line rounded-[var(--radius-row)] transition-colors cursor-pointer text-center flex items-center justify-center gap-1.5",
                  children: showManualSteps ? /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx(X, { className: "w-3.5 h-3.5 shrink-0", "aria-hidden": "true" }),
                    /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "إخفاء خطوات التثبيت اليدوي" })
                  ] }) : /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx(ListChecks, { className: "w-3.5 h-3.5 shrink-0", "aria-hidden": "true" }),
                    /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "مشاهدة خطوات التثبيت اليدوي البديلة" })
                  ] })
                }
              )
            ] }),
            showManualSteps && /* @__PURE__ */ jsxRuntimeExports.jsxs(
              motion.div,
              {
                initial: { opacity: 0, height: 0 },
                animate: { opacity: 1, height: "auto" },
                exit: { opacity: 0, height: 0 },
                className: "space-y-3 pt-2 border-t border-line overflow-hidden",
                children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "border-b border-line pb-3", children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsxs("h4", { className: "text-xs font-black text-info mb-1.5 flex items-center gap-1.5", children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsx(Smartphone, { className: "w-3.5 h-3.5 shrink-0", "aria-hidden": "true" }),
                      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "أجهزة آيفون وآيباد (iOS Safari)" })
                    ] }),
                    /* @__PURE__ */ jsxRuntimeExports.jsxs("ul", { className: "text-[11px] text-text-secondary font-semibold space-y-1.5 pe-4 list-decimal", children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsxs("li", { className: "flex items-center gap-1.5", children: [
                        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "اضغط على زر المشاركة" }),
                        /* @__PURE__ */ jsxRuntimeExports.jsx(Share, { className: "w-3.5 h-3.5 text-info inline shrink-0", "aria-hidden": "true" }),
                        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "في أسفل أو أعلى المتصفح." })
                      ] }),
                      /* @__PURE__ */ jsxRuntimeExports.jsxs("li", { className: "flex items-center gap-1.5", children: [
                        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "اختر «إضافة إلى الشاشة الرئيسية»" }),
                        /* @__PURE__ */ jsxRuntimeExports.jsx(SquarePlus, { className: "w-3.5 h-3.5 text-accent-text inline shrink-0", "aria-hidden": "true" })
                      ] }),
                      /* @__PURE__ */ jsxRuntimeExports.jsx("li", { children: "اضغط على «إضافة» في الزاوية لتثبيته." })
                    ] })
                  ] }),
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "pb-1", children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsxs("h4", { className: "text-xs font-black text-accent-text mb-1.5 flex items-center gap-1.5", children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsx(Smartphone, { className: "w-3.5 h-3.5 shrink-0", "aria-hidden": "true" }),
                      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "أجهزة أندرويد والكمبيوتر" })
                    ] }),
                    /* @__PURE__ */ jsxRuntimeExports.jsxs("ul", { className: "text-[11px] text-text-secondary font-semibold space-y-1.5 pe-4 list-decimal", children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsxs("li", { className: "flex items-center gap-1.5", children: [
                        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "انقر على قائمة المتصفح" }),
                        /* @__PURE__ */ jsxRuntimeExports.jsx(EllipsisVertical, { className: "w-3.5 h-3.5 text-text-muted inline shrink-0", "aria-hidden": "true" }),
                        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "في الزاوية." })
                      ] }),
                      /* @__PURE__ */ jsxRuntimeExports.jsx("li", { children: "اختر «تثبيت التطبيق» (Install App)." }),
                      /* @__PURE__ */ jsxRuntimeExports.jsx("li", { children: "قم بتأكيد التثبيت ليظهر على الشاشة الرئيسية." })
                    ] })
                  ] })
                ]
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "pt-2 border-t border-line", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
              "button",
              {
                type: "button",
                onClick: onClose,
                className: "w-full min-h-11 py-2 bg-surface-raised hover:bg-surface-page border border-line text-text-primary font-black text-xs rounded-[var(--radius-row)] transition-colors cursor-pointer text-center",
                children: "إغلاق"
              }
            ) })
          ]
        }
      )
    }
  ) });
};
export {
  PwaInstallModal,
  PwaInstallModal as default
};
