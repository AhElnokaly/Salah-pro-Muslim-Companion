import { j as jsxRuntimeExports, q as AnimatePresence, p as motion, X, aH as Minus, P as Plus, f as RotateCcw, w as Calendar } from "./vendor-core-QUfwNuuy.js";
import { bg as clampHijriOffset, g as getHijriDate, t as toArabicNumbers, _ as HIJRI_OFFSET_MIN, Z as HIJRI_OFFSET_MAX } from "./index-xYdAOnAt.js";
import "./vendor-libs-DdQOCVbi.js";
import "./vendor-capacitor-yPE3jE13.js";
const QuickHijriAdjustModal = ({
  isOpen,
  onClose,
  settings,
  setSettings,
  now = /* @__PURE__ */ new Date(),
  setActiveTab
}) => {
  if (!isOpen) return null;
  const currentOffset = clampHijriOffset(settings.hijriOffset ?? 0);
  const baseHijri = getHijriDate(now, 0);
  const adjustedHijri = getHijriDate(now, currentOffset);
  const formatDayPadded = (d) => String(d).padStart(2, "0");
  const handleAdjust = (delta) => {
    const newOffset = clampHijriOffset(currentOffset + delta);
    setSettings((prev) => ({
      ...prev,
      hijriOffset: newOffset
    }));
  };
  const handleReset = () => {
    setSettings((prev) => ({
      ...prev,
      hijriOffset: 0
    }));
  };
  return /* @__PURE__ */ jsxRuntimeExports.jsx(AnimatePresence, { children: /* @__PURE__ */ jsxRuntimeExports.jsx(
    "div",
    {
      id: "quick-hijri-adjust-modal-overlay",
      className: "fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm",
      role: "dialog",
      "aria-modal": "true",
      "aria-labelledby": "hijri-adjust-title",
      children: /* @__PURE__ */ jsxRuntimeExports.jsxs(
        motion.div,
        {
          initial: { opacity: 0, scale: 0.94, y: 14 },
          animate: { opacity: 1, scale: 1, y: 0 },
          exit: { opacity: 0, scale: 0.94, y: 14 },
          transition: { type: "spring", damping: 25, stiffness: 320 },
          className: "relative w-full max-w-sm sm:max-w-md bg-surface-card border border-line text-text-primary rounded-[var(--radius-card)] p-6 shadow-2xl overflow-hidden select-none",
          dir: "rtl",
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "button",
              {
                id: "close-hijri-adjust-btn",
                type: "button",
                onClick: onClose,
                className: "absolute top-4 left-4 w-9 h-9 rounded-[var(--radius-row)] bg-surface-raised hover:bg-surface-page border border-line text-text-secondary hover:text-text-primary flex items-center justify-center transition-colors cursor-pointer z-10",
                "aria-label": "إغلاق نافذة تعديل التاريخ الهجري",
                children: /* @__PURE__ */ jsxRuntimeExports.jsx(X, { className: "w-4 h-4", "aria-hidden": "true" })
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "text-center pt-1 pb-4 space-y-1.5", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { id: "hijri-adjust-title", className: "text-lg sm:text-xl font-black text-text-primary", children: "اضبط التاريخ الهجري" }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-xs sm:text-sm text-text-muted font-semibold tabular-nums", children: [
                "الحساب القياسي: ",
                toArabicNumbers(formatDayPadded(baseHijri.day)),
                " ",
                baseHijri.monthName,
                " ",
                toArabicNumbers(baseHijri.year),
                " هـ"
              ] })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "my-5 py-4 px-3 bg-surface-raised rounded-[var(--radius-card)] border border-line flex items-center justify-between gap-3", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "button",
                {
                  id: "hijri-adjust-minus-btn",
                  type: "button",
                  onClick: () => handleAdjust(-1),
                  disabled: currentOffset <= HIJRI_OFFSET_MIN,
                  className: `w-12 h-12 rounded-[var(--radius-row)] flex items-center justify-center transition-colors shrink-0 border ${currentOffset <= HIJRI_OFFSET_MIN ? "bg-surface-card text-text-muted/40 border-line cursor-not-allowed" : "bg-surface-card hover:bg-accent/15 text-text-primary hover:text-accent-text border-line cursor-pointer active:scale-95"}`,
                  title: "تأخير يوم واحد",
                  "aria-label": "تأخير يوم واحد",
                  children: /* @__PURE__ */ jsxRuntimeExports.jsx(Minus, { className: "w-5 h-5", "aria-hidden": "true" })
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex-1 text-center space-y-1.5", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-baseline justify-center gap-2 flex-wrap tabular-nums", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-3xl sm:text-4xl font-black text-gold-text", children: toArabicNumbers(formatDayPadded(adjustedHijri.day)) }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-base sm:text-lg font-bold text-text-primary", children: adjustedHijri.monthName }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-sm sm:text-base font-bold text-text-secondary", children: toArabicNumbers(adjustedHijri.year) })
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("div", { children: currentOffset === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "inline-block text-[11px] font-bold text-text-secondary bg-surface-card px-2.5 py-0.5 rounded-md border border-line tabular-nums", children: "مطابق للحساب الفلكي (٠)" }) : currentOffset > 0 ? /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "inline-block text-[11px] font-bold text-accent-text bg-accent/12 px-2.5 py-0.5 rounded-md border border-accent/30 tabular-nums", children: [
                  "+",
                  toArabicNumbers(currentOffset),
                  " يوم (تقديم)"
                ] }) : /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "inline-block text-[11px] font-bold text-danger bg-danger/12 px-2.5 py-0.5 rounded-md border border-danger/30 tabular-nums", children: [
                  toArabicNumbers(currentOffset),
                  " يوم (تأخير)"
                ] }) })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "button",
                {
                  id: "hijri-adjust-plus-btn",
                  type: "button",
                  onClick: () => handleAdjust(1),
                  disabled: currentOffset >= HIJRI_OFFSET_MAX,
                  className: `w-12 h-12 rounded-[var(--radius-row)] flex items-center justify-center transition-colors shrink-0 border ${currentOffset >= HIJRI_OFFSET_MAX ? "bg-surface-card text-text-muted/40 border-line cursor-not-allowed" : "bg-surface-card hover:bg-accent/15 text-text-primary hover:text-accent-text border-line cursor-pointer active:scale-95"}`,
                  title: "تقديم يوم واحد",
                  "aria-label": "تقديم يوم واحد",
                  children: /* @__PURE__ */ jsxRuntimeExports.jsx(Plus, { className: "w-5 h-5", "aria-hidden": "true" })
                }
              )
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between gap-2 pt-1", children: [
              currentOffset !== 0 ? /* @__PURE__ */ jsxRuntimeExports.jsxs(
                "button",
                {
                  id: "hijri-reset-btn",
                  type: "button",
                  onClick: handleReset,
                  className: "min-h-11 flex items-center gap-1.5 text-xs text-text-secondary hover:text-text-primary px-3 py-1.5 rounded-[var(--radius-row)] bg-surface-raised border border-line transition-colors cursor-pointer whitespace-nowrap",
                  children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx(RotateCcw, { className: "w-3.5 h-3.5 shrink-0", "aria-hidden": "true" }),
                    /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "إعادة للأصل" })
                  ]
                }
              ) : /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[11px] text-text-muted font-medium", children: "يُحفظ التعديل تلقائياً" }),
              setActiveTab && /* @__PURE__ */ jsxRuntimeExports.jsxs(
                "button",
                {
                  id: "open-full-calendar-btn",
                  type: "button",
                  onClick: () => {
                    onClose();
                    setActiveTab("calendar");
                  },
                  className: "min-h-11 flex items-center gap-1.5 text-xs text-gold-text font-black px-3.5 py-1.5 rounded-[var(--radius-row)] bg-gold/12 hover:bg-gold/20 border border-gold/30 transition-colors cursor-pointer mr-auto whitespace-nowrap",
                  children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx(Calendar, { className: "w-3.5 h-3.5 shrink-0", "aria-hidden": "true" }),
                    /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "التقويم الكامل" })
                  ]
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
  QuickHijriAdjustModal,
  QuickHijriAdjustModal as default
};
