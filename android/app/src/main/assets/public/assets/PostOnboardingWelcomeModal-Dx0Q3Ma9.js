import { j as jsxRuntimeExports, a as Sparkles, C as Compass, s as Check } from "./vendor-core-QUfwNuuy.js";
import "./vendor-libs-DdQOCVbi.js";
function PostOnboardingWelcomeModal({
  isOpen,
  onStartTour,
  onExploreOnOwn
}) {
  if (!isOpen) return null;
  return /* @__PURE__ */ jsxRuntimeExports.jsx(
    "div",
    {
      className: "fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm",
      dir: "rtl",
      children: /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "div",
        {
          role: "dialog",
          "aria-modal": "true",
          "aria-label": "نافذة الترحيب وبدء استخدام تطبيق هِمَّتِي",
          className: "bg-surface-card w-full max-w-md rounded-[var(--radius-card)] border border-line shadow-2xl p-6 text-right space-y-5 relative overflow-hidden",
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-3", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-12 h-12 bg-accent/15 text-accent-text rounded-[var(--radius-row)] flex items-center justify-center shrink-0", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Sparkles, { className: "w-6 h-6", "aria-hidden": "true" }) }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[11px] font-black bg-accent/10 text-accent-text px-2.5 py-0.5 rounded-md border border-accent/25 inline-block", children: "مرحباً بك في تطبيق هِمَّتِي" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "text-lg font-black text-text-primary mt-1", children: "التطبيق جاهز للاستخدام!" })
              ] })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-text-secondary leading-relaxed font-semibold", children: "تم ضبط مواقيت مدينتك وإعداداتك بنجاح. هل ترغب في جولة تعارف سريعة (دقيقة واحدة) لمحتوى التطبيق أم تفضل الاستكشاف بنفسك؟" }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-2 pt-1", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs(
                "button",
                {
                  type: "button",
                  onClick: onStartTour,
                  className: "w-full min-h-11 py-3 px-4 bg-accent hover:opacity-90 text-white font-black text-xs rounded-[var(--radius-row)] transition-opacity flex items-center justify-center gap-2 cursor-pointer",
                  children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx(Compass, { className: "w-4 h-4 shrink-0", "aria-hidden": "true" }),
                    /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "جولة سريعة (دقيقة واحدة)" })
                  ]
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsxs(
                "button",
                {
                  type: "button",
                  onClick: onExploreOnOwn,
                  className: "w-full min-h-11 py-3 px-4 bg-surface-raised hover:bg-surface-page text-text-primary border border-line font-bold text-xs rounded-[var(--radius-row)] transition-colors flex items-center justify-center gap-1.5 cursor-pointer",
                  children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx(Check, { className: "w-4 h-4 shrink-0", "aria-hidden": "true" }),
                    /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "سأستكشف التطبيق بنفسي" })
                  ]
                }
              )
            ] })
          ]
        }
      )
    }
  );
}
export {
  PostOnboardingWelcomeModal as default
};
