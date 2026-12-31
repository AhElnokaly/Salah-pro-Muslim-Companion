import { r as reactExports, j as jsxRuntimeExports, q as AnimatePresence, p as motion, a as Sparkles, X, a2 as ShieldCheck, aV as Download, a5 as LoaderCircle, aP as RefreshCw, aX as CircleAlert, ap as ExternalLink, J as CircleCheck, aM as ArrowRight, bj as History, br as Wrench, b8 as Palette, Z as Zap } from "./vendor-core-QUfwNuuy.js";
import { C as CURRENT_RELEASE, t as toArabicNumbers, ba as compareSemver, bb as downloadAndInstallAppUpdate, bc as RELEASE_HISTORY, bd as markCurrentVersionAsSeen, be as checkForAppUpdates } from "./index-xYdAOnAt.js";
import "./vendor-libs-DdQOCVbi.js";
import "./vendor-capacitor-yPE3jE13.js";
function VersionInfoModal({ isOpen, onClose }) {
  const [showHistory, setShowHistory] = reactExports.useState(false);
  const [isCheckingUpdate, setIsCheckingUpdate] = reactExports.useState(false);
  const [updateResult, setUpdateResult] = reactExports.useState(null);
  const [isInstalling, setIsInstalling] = reactExports.useState(false);
  const [installProgress, setInstallProgress] = reactExports.useState(null);
  const [installStatus, setInstallStatus] = reactExports.useState("");
  const [installError, setInstallError] = reactExports.useState(null);
  if (!isOpen) return null;
  const handleClose = () => {
    markCurrentVersionAsSeen();
    onClose();
  };
  const handleCheckUpdates = async () => {
    setIsCheckingUpdate(true);
    setUpdateResult(null);
    try {
      const res = await checkForAppUpdates({ force: true });
      setUpdateResult(res);
    } catch {
      setUpdateResult({
        hasUpdate: false,
        currentVersion: CURRENT_RELEASE.version,
        error: "تعذر الاتصال بـ GitHub للتحقق من التحديثات.",
        lastCheckedAt: Date.now()
      });
    } finally {
      setIsCheckingUpdate(false);
    }
  };
  const handleForceUpdate = () => {
    markCurrentVersionAsSeen();
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.getRegistrations().then((registrations) => {
        for (const registration of registrations) {
          registration.unregister();
        }
      });
    }
    caches.keys().then((keys) => {
      keys.forEach((key) => caches.delete(key));
    });
    window.location.reload();
  };
  const getCategoryBadge = (category) => {
    switch (category) {
      case "feature":
        return /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-[11px] font-black bg-accent/10 text-accent-text border border-accent/25 px-2 py-0.5 rounded-md flex items-center gap-1 shrink-0", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Zap, { className: "w-3 h-3", "aria-hidden": "true" }),
          "ميزة جديدة"
        ] });
      case "improvement":
        return /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-[11px] font-black bg-info/10 text-info border border-info/25 px-2 py-0.5 rounded-md flex items-center gap-1 shrink-0", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Palette, { className: "w-3 h-3", "aria-hidden": "true" }),
          "تحسين مظهر"
        ] });
      case "fix":
        return /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-[11px] font-black bg-gold/10 text-gold-text border border-gold/25 px-2 py-0.5 rounded-md flex items-center gap-1 shrink-0", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Wrench, { className: "w-3 h-3", "aria-hidden": "true" }),
          "إصلاح"
        ] });
    }
  };
  return /* @__PURE__ */ jsxRuntimeExports.jsx(AnimatePresence, { children: /* @__PURE__ */ jsxRuntimeExports.jsx(
    "div",
    {
      className: "fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/75 backdrop-blur-sm",
      dir: "rtl",
      children: /* @__PURE__ */ jsxRuntimeExports.jsxs(
        motion.div,
        {
          role: "dialog",
          "aria-modal": "true",
          "aria-label": "نافذة ما الجديد وسجل التحديثات",
          initial: { opacity: 0, scale: 0.94, y: 12 },
          animate: { opacity: 1, scale: 1, y: 0 },
          exit: { opacity: 0, scale: 0.94, y: 12 },
          transition: { duration: 0.22, ease: "easeOut" },
          className: "bg-surface-card w-full max-w-md rounded-[var(--radius-card)] border border-line shadow-2xl overflow-hidden flex flex-col text-right max-h-[90vh]",
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-4 sm:p-5 bg-surface-raised border-b border-line flex items-center justify-between gap-2 shrink-0", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-3", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-10 h-10 bg-accent/15 text-accent-text rounded-[var(--radius-row)] flex items-center justify-center shrink-0", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Sparkles, { className: "w-5 h-5", "aria-hidden": "true" }) }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2", children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "text-base font-black text-text-primary", children: "ما الجديد في هِمَّتِي؟" }),
                    /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-[11px] bg-gold text-zinc-950 font-black px-2 py-0.5 rounded-md tabular-nums", children: [
                      "v",
                      CURRENT_RELEASE.version
                    ] })
                  ] }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[11px] text-text-muted font-semibold block mt-0.5", children: "أحدث المميزات والتحديثات المضافة لخدمتك" })
                ] })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "button",
                {
                  type: "button",
                  onClick: handleClose,
                  "aria-label": "إغلاق نافذة ما الجديد والتحديثات",
                  className: "w-9 h-9 bg-surface-card border border-line text-text-secondary hover:text-text-primary rounded-[var(--radius-row)] flex items-center justify-center transition-colors cursor-pointer shrink-0",
                  title: "إغلاق",
                  children: /* @__PURE__ */ jsxRuntimeExports.jsx(X, { className: "w-4 h-4", "aria-hidden": "true" })
                }
              )
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "p-4 sm:p-5 overflow-y-auto space-y-4 text-right flex-1", children: !showHistory ? /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-3.5", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-accent/5 border border-accent/25 p-3.5 rounded-[var(--radius-row)] flex items-center justify-between gap-2", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs text-accent-text font-black block", children: CURRENT_RELEASE.title }),
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-[11px] text-text-muted font-bold block mt-0.5 tabular-nums", children: [
                    "تاريخ الإصدار: ",
                    CURRENT_RELEASE.date,
                    " (بناء ",
                    toArabicNumbers(CURRENT_RELEASE.buildNumber),
                    ")"
                  ] })
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-[11px] bg-accent text-white px-2.5 py-1 rounded-md font-black flex items-center gap-1 shrink-0 whitespace-nowrap", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(ShieldCheck, { className: "w-3.5 h-3.5", "aria-hidden": "true" }),
                  "محدث الآن"
                ] })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-surface-raised border border-line p-3.5 rounded-[var(--radius-row)] space-y-3", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between gap-2", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2", children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-8 h-8 bg-info/15 text-info rounded-lg flex items-center justify-center shrink-0", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Download, { className: "w-4 h-4", "aria-hidden": "true" }) }),
                    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs font-black text-text-primary block", children: "تحديثات تطبيق هِمَّتِي (GitHub)" }),
                      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[11px] text-text-muted font-semibold block", children: "فحص توفر إصدارات APK جديدة من المستودع" })
                    ] })
                  ] }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx(
                    "button",
                    {
                      type: "button",
                      onClick: handleCheckUpdates,
                      disabled: isCheckingUpdate,
                      className: "min-h-10 px-3 bg-info hover:opacity-90 disabled:opacity-50 text-white text-[11px] font-black rounded-[var(--radius-row)] transition-opacity flex items-center gap-1.5 cursor-pointer shrink-0 whitespace-nowrap",
                      children: isCheckingUpdate ? /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
                        /* @__PURE__ */ jsxRuntimeExports.jsx(LoaderCircle, { className: "w-3.5 h-3.5 animate-spin", "aria-hidden": "true" }),
                        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "جارٍ الفحص..." })
                      ] }) : /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
                        /* @__PURE__ */ jsxRuntimeExports.jsx(RefreshCw, { className: "w-3.5 h-3.5", "aria-hidden": "true" }),
                        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "فحص التحديثات" })
                      ] })
                    }
                  )
                ] }),
                updateResult && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "pt-2 border-t border-line", children: updateResult.hasUpdate && updateResult.latestRelease && compareSemver(updateResult.latestRelease.version, updateResult.currentVersion) > 0 ? /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-accent/10 border border-accent/30 p-3 rounded-[var(--radius-row)] space-y-2", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between", children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-xs font-black text-accent-text flex items-center gap-1.5", children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsx(Sparkles, { className: "w-4 h-4", "aria-hidden": "true" }),
                      "يتوفر إصدار أحدث: v",
                      updateResult.latestRelease.version
                    ] }),
                    updateResult.latestRelease.apkSizeFormatted && /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[11px] font-mono text-accent-text bg-surface-card px-2 py-0.5 rounded-md border border-line tabular-nums", children: updateResult.latestRelease.apkSizeFormatted })
                  ] }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-text-secondary font-medium whitespace-pre-line line-clamp-3", children: updateResult.latestRelease.body || updateResult.latestRelease.name }),
                  isInstalling && installProgress !== null && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1.5 pt-1", children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex justify-between text-[11px] font-bold text-accent-text tabular-nums", children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: installStatus }),
                      /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
                        toArabicNumbers(installProgress),
                        "%"
                      ] })
                    ] }),
                    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-full h-1.5 bg-surface-card rounded-full overflow-hidden", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
                      "div",
                      {
                        className: "h-full bg-accent transition-all duration-200 rounded-full",
                        style: { width: `${installProgress}%` }
                      }
                    ) })
                  ] }),
                  installError && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-1.5 text-[11px] font-bold text-danger", children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx(CircleAlert, { className: "w-3.5 h-3.5 shrink-0", "aria-hidden": "true" }),
                    /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: installError })
                  ] }),
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2 pt-1", children: [
                    updateResult.latestRelease.apkDownloadUrl ? /* @__PURE__ */ jsxRuntimeExports.jsx(
                      "button",
                      {
                        type: "button",
                        disabled: isInstalling,
                        onClick: async () => {
                          try {
                            setIsInstalling(true);
                            setInstallError(null);
                            setInstallStatus("جارٍ التنزيل...");
                            setInstallProgress(0);
                            const res = await downloadAndInstallAppUpdate(
                              updateResult.latestRelease.apkDownloadUrl,
                              (p) => {
                                setInstallProgress(p);
                                setInstallStatus(`جارٍ التنزيل (${toArabicNumbers(p)}%)...`);
                              }
                            );
                            if (!res.success && res.message) {
                              setInstallError(res.message);
                            } else {
                              setInstallStatus("تم التنزيل! جارٍ التثبيت...");
                            }
                          } catch {
                            setInstallError("فشل التثبيت التلقائي");
                          } finally {
                            setIsInstalling(false);
                          }
                        },
                        className: "flex-1 min-h-10 py-2 px-3 bg-accent hover:opacity-90 disabled:opacity-60 text-white font-black text-xs rounded-[var(--radius-row)] text-center flex items-center justify-center gap-1.5 transition-opacity cursor-pointer",
                        children: isInstalling ? /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
                          /* @__PURE__ */ jsxRuntimeExports.jsx(LoaderCircle, { className: "w-3.5 h-3.5 animate-spin", "aria-hidden": "true" }),
                          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: installStatus || "جارٍ التحديث..." })
                        ] }) : /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
                          /* @__PURE__ */ jsxRuntimeExports.jsx(Download, { className: "w-3.5 h-3.5", "aria-hidden": "true" }),
                          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "تثبيت التحديث مباشرة من التطبيق" })
                        ] })
                      }
                    ) : null,
                    /* @__PURE__ */ jsxRuntimeExports.jsxs(
                      "a",
                      {
                        href: updateResult.latestRelease.htmlUrl,
                        target: "_blank",
                        rel: "noopener noreferrer",
                        className: "min-h-10 py-2 px-3 bg-surface-card border border-line hover:bg-surface-page text-text-primary font-bold text-xs rounded-[var(--radius-row)] text-center flex items-center gap-1 transition-colors",
                        children: [
                          /* @__PURE__ */ jsxRuntimeExports.jsx(ExternalLink, { className: "w-3.5 h-3.5", "aria-hidden": "true" }),
                          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "GitHub" })
                        ]
                      }
                    )
                  ] })
                ] }) : updateResult.error ? /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2 text-[11px] text-gold-text bg-gold/10 p-2.5 rounded-[var(--radius-row)] border border-gold/25 font-bold", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(CircleAlert, { className: "w-4 h-4 shrink-0", "aria-hidden": "true" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: updateResult.error })
                ] }) : /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2 text-[11px] text-accent-text bg-accent/10 p-2.5 rounded-[var(--radius-row)] border border-accent/25 font-bold", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(CircleCheck, { className: "w-4 h-4 shrink-0", "aria-hidden": "true" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
                    "أنت تستخدم أحدث إصدار متوفر (",
                    updateResult.currentVersion,
                    ") على المستودع."
                  ] })
                ] }) })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-2", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs font-black text-text-primary block border-b border-line pb-1.5", children: "أبرز الإضافات والتحسينات" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "space-y-2 pt-1", children: CURRENT_RELEASE.highlights.map((item, idx) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
                  "div",
                  {
                    className: "bg-surface-raised border border-line p-3 rounded-[var(--radius-row)] flex flex-col gap-1.5",
                    children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between gap-2", children: [
                        getCategoryBadge(item.category),
                        /* @__PURE__ */ jsxRuntimeExports.jsx(CircleCheck, { className: "w-4 h-4 text-accent-text shrink-0", "aria-hidden": "true" })
                      ] }),
                      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs font-bold text-text-primary leading-relaxed text-right", children: item.text })
                    ]
                  },
                  idx
                )) })
              ] })
            ] }) : /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-3", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between border-b border-line pb-2", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs font-black text-text-primary", children: "سجل التحديثات والإصدارات السابقة" }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs(
                  "button",
                  {
                    type: "button",
                    onClick: () => setShowHistory(false),
                    className: "text-xs font-black text-accent-text hover:underline flex items-center gap-1 cursor-pointer",
                    children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "الرجوع للإصدار الحالي" }),
                      /* @__PURE__ */ jsxRuntimeExports.jsx(ArrowRight, { className: "w-3.5 h-3.5", "aria-hidden": "true" })
                    ]
                  }
                )
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "space-y-3", children: RELEASE_HISTORY.map((rel) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
                "div",
                {
                  className: "p-3 bg-surface-raised rounded-[var(--radius-row)] border border-line space-y-2 text-right",
                  children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between border-b border-line pb-1.5", children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-xs font-black text-text-primary tabular-nums", children: [
                        "v",
                        rel.version,
                        " - ",
                        rel.title
                      ] }),
                      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[11px] text-text-muted font-bold tabular-nums", children: rel.date })
                    ] }),
                    /* @__PURE__ */ jsxRuntimeExports.jsx("ul", { className: "space-y-1", children: rel.highlights.map((h, i) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
                      "li",
                      {
                        className: "text-xs font-semibold text-text-secondary flex items-start gap-1.5 leading-snug",
                        children: [
                          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-accent-text mt-0.5", children: "•" }),
                          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: h.text })
                        ]
                      },
                      i
                    )) })
                  ]
                },
                rel.version
              )) })
            ] }) }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-4 bg-surface-raised border-t border-line space-y-2 shrink-0", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "button",
                {
                  type: "button",
                  onClick: handleClose,
                  className: "w-full min-h-11 py-2.5 px-4 bg-accent hover:opacity-90 text-white font-black text-xs sm:text-sm rounded-[var(--radius-row)] transition-opacity cursor-pointer text-center",
                  children: "فهمت، ابدأ الاستخدام"
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between gap-2 pt-1", children: [
                !showHistory ? /* @__PURE__ */ jsxRuntimeExports.jsxs(
                  "button",
                  {
                    type: "button",
                    onClick: () => setShowHistory(true),
                    className: "text-xs font-bold text-text-secondary hover:text-text-primary flex items-center gap-1.5 cursor-pointer transition-colors",
                    children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsx(History, { className: "w-3.5 h-3.5 text-info", "aria-hidden": "true" }),
                      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "عرض التحديثات السابقة" })
                    ]
                  }
                ) : /* @__PURE__ */ jsxRuntimeExports.jsx("div", {}),
                /* @__PURE__ */ jsxRuntimeExports.jsxs(
                  "button",
                  {
                    type: "button",
                    onClick: handleForceUpdate,
                    className: "text-xs font-bold text-text-muted hover:text-accent-text flex items-center gap-1 cursor-pointer transition-colors ms-auto",
                    title: "تحديث الذاكرة المؤقتة",
                    children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsx(RefreshCw, { className: "w-3.5 h-3.5", "aria-hidden": "true" }),
                      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "إعادة التحميل" })
                    ]
                  }
                )
              ] })
            ] })
          ]
        }
      )
    }
  ) });
}
export {
  VersionInfoModal as default
};
