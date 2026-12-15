import { j as jsxRuntimeExports, q as AnimatePresence, p as motion, aN as Activity, X, aQ as ShieldAlert, b as ChevronLeft } from "./vendor-core-QUfwNuuy.js";
import { a6 as APP_VERSION, bf as AthanDiagnosticsSection } from "./index-xYdAOnAt.js";
import "./vendor-libs-DdQOCVbi.js";
import "./vendor-capacitor-yPE3jE13.js";
const AthanDiagnosticsModal = ({
  isOpen,
  onClose,
  setToastMessage,
  onOpenFullDiagnostics
}) => {
  if (!isOpen) return null;
  return /* @__PURE__ */ jsxRuntimeExports.jsx(AnimatePresence, { children: /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/75 backdrop-blur-sm", children: /* @__PURE__ */ jsxRuntimeExports.jsxs(
    motion.div,
    {
      role: "dialog",
      "aria-modal": "true",
      "aria-label": "نافذة فحص وتشخيص الأذان والتنبيهات",
      initial: { opacity: 0, scale: 0.95, y: 16 },
      animate: { opacity: 1, scale: 1, y: 0 },
      exit: { opacity: 0, scale: 0.95, y: 16 },
      transition: { type: "spring", damping: 25, stiffness: 280 },
      className: "bg-surface-card border border-line w-full max-w-2xl rounded-[var(--radius-card)] shadow-2xl overflow-hidden flex flex-col max-h-[92vh]",
      dir: "rtl",
      children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-4 sm:p-5 border-b border-line flex items-center justify-between bg-surface-raised shrink-0", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-3 min-w-0", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-10 h-10 rounded-[var(--radius-row)] bg-info/15 text-info flex items-center justify-center shrink-0", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Activity, { className: "w-5 h-5", "aria-hidden": "true" }) }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("h3", { className: "text-sm sm:text-base font-black text-text-primary flex items-center gap-2 flex-wrap", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "فحص وتشخيص الأذان والتنبيهات" }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-[11px] px-2 py-0.5 rounded-md bg-surface-card border border-line text-info font-bold font-mono", children: [
                  "v",
                  APP_VERSION.version,
                  " (",
                  APP_VERSION.commitHash,
                  ")"
                ] })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-text-muted font-medium truncate", children: "مراقبة استيقاظ المنبهات، سجل الأحداث، وحالة قيود البطارية" })
            ] })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "button",
            {
              type: "button",
              onClick: onClose,
              className: "w-9 h-9 rounded-[var(--radius-row)] bg-surface-card border border-line text-text-secondary hover:text-text-primary flex items-center justify-center transition-colors cursor-pointer shrink-0",
              "aria-label": "إغلاق نافذة التشخيص",
              children: /* @__PURE__ */ jsxRuntimeExports.jsx(X, { className: "w-4 h-4", "aria-hidden": "true" })
            }
          )
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "p-4 sm:p-5 overflow-y-auto space-y-4 flex-1", children: /* @__PURE__ */ jsxRuntimeExports.jsx(AthanDiagnosticsSection, { setToastMessage }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-3 sm:p-4 border-t border-line bg-surface-raised flex items-center justify-between gap-2 shrink-0 flex-wrap", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-[11px] text-text-muted font-medium flex items-center gap-1.5", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(ShieldAlert, { className: "w-3.5 h-3.5 text-info shrink-0", "aria-hidden": "true" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "بيانات تشخيص حية مقروءة مباشرة من نظام الجهاز" })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2 ms-auto", children: [
            onOpenFullDiagnostics && /* @__PURE__ */ jsxRuntimeExports.jsxs(
              "button",
              {
                type: "button",
                onClick: onOpenFullDiagnostics,
                className: "min-h-10 px-3.5 py-2 rounded-[var(--radius-row)] bg-info/15 hover:bg-info/25 text-info border border-info/30 text-xs font-black transition-colors cursor-pointer flex items-center gap-1 whitespace-nowrap",
                children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "فتح صفحة التشخيص الشاملة" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx(ChevronLeft, { className: "w-3.5 h-3.5", "aria-hidden": "true" })
                ]
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "button",
              {
                type: "button",
                onClick: onClose,
                className: "min-h-10 px-4 py-2 rounded-[var(--radius-row)] bg-surface-card border border-line hover:bg-surface-page text-text-primary text-xs font-bold transition-colors cursor-pointer whitespace-nowrap",
                children: "إغلاق"
              }
            )
          ] })
        ] })
      ]
    }
  ) }) });
};
export {
  AthanDiagnosticsModal,
  AthanDiagnosticsModal as default
};
