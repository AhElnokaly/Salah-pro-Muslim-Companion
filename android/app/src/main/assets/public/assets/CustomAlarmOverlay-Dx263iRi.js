import { j as jsxRuntimeExports, B as Bell, z as Clock } from "./vendor-core-QUfwNuuy.js";
import { t as toArabicNumbers } from "./index-xYdAOnAt.js";
import "./vendor-libs-DdQOCVbi.js";
import "./vendor-capacitor-yPE3jE13.js";
const CustomAlarmOverlay = ({
  activeRingingAlarm,
  onSnooze,
  onStop
}) => {
  if (!activeRingingAlarm) return null;
  return /* @__PURE__ */ jsxRuntimeExports.jsx(
    "div",
    {
      className: "fixed inset-0 z-55 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md",
      dir: "rtl",
      children: /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "div",
        {
          role: "dialog",
          "aria-modal": "true",
          "aria-label": "تنبيه المنبه المخصص",
          className: "bg-surface-card border border-line w-full max-w-sm rounded-[var(--radius-card)] p-6 text-center space-y-5 shadow-2xl relative overflow-hidden",
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "mx-auto w-16 h-16 rounded-[var(--radius-card)] bg-accent/15 flex items-center justify-center text-accent-text border border-accent/25", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Bell, { className: "w-8 h-8", "aria-hidden": "true" }) }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1.5", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "text-base font-black text-text-primary", children: activeRingingAlarm.title }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-xs text-accent-text font-black flex items-center justify-center gap-1.5 tabular-nums", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(Clock, { className: "w-3.5 h-3.5 shrink-0", "aria-hidden": "true" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: activeRingingAlarm.time ? `الوقت: ${toArabicNumbers(activeRingingAlarm.time)}` : "حان الموعد المبارك الآن" })
              ] })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-text-muted font-semibold leading-relaxed", children: "تذكير مبارك من تطبيق هِمَّتِي للقيام بالعبادة المخصصة والتقرب إلى الله سبحانه وتعالى." }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex gap-2", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "button",
                {
                  type: "button",
                  onClick: onSnooze,
                  className: "flex-1 min-h-11 py-2.5 rounded-[var(--radius-row)] border border-line bg-surface-raised text-text-secondary hover:text-text-primary text-xs font-black cursor-pointer transition-colors",
                  children: "تأجيل ٥ دقائق"
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "button",
                {
                  type: "button",
                  onClick: onStop,
                  className: "flex-1 min-h-11 py-2.5 rounded-[var(--radius-row)] bg-accent hover:opacity-90 text-white text-xs font-black cursor-pointer transition-opacity",
                  children: "إيقاف الرنين"
                }
              )
            ] })
          ]
        }
      )
    }
  );
};
export {
  CustomAlarmOverlay,
  CustomAlarmOverlay as default
};
