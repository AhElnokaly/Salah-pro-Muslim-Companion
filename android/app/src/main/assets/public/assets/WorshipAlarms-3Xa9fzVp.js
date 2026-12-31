import { a as Sparkles, z as Clock, j as jsxRuntimeExports, c as Volume2, V as VolumeX, b as ChevronLeft, bo as Hourglass, a1 as Landmark, ac as HandHeart, bp as Square, af as Play, r as reactExports, B as Bell, X, ay as Trash2, s as Check, bq as EllipsisVertical, a2 as ShieldCheck, P as Plus, aX as CircleAlert, f as RotateCcw, a7 as CircleCheckBig, T as TriangleAlert, aP as RefreshCw, aR as Battery, br as Wrench, e as Moon, aB as Headphones, t as BookOpen } from "./vendor-core-QUfwNuuy.js";
import { C as Capacitor } from "./vendor-capacitor-yPE3jE13.js";
import { aD as formatAlarmTimingDesc, aE as formatAlarmDays, T as ToggleSwitch, aF as ALL_PRAYER_NAMES, aG as FIVE_PRAYERS_ONLY, aH as getArabicPrayerOrEventName, t as toArabicNumbers, aI as MINUTE_PRESETS, aJ as DAYS_ARABIC_ORDERED, aK as SOUND_OPTIONS, aL as stopSpiritualSound, aM as PRESET_NAMES, aN as playSpiritualSound, aO as getAlarmDiagnostics, aP as NotificationScheduler, a6 as APP_VERSION, H as checkNotificationPermission, aQ as checkExactAlarmPermission, aR as runPrayerCalcGoldenTests, I as requestNotificationPermission, aS as requestExactAlarmPermission, aT as getPushSettings, $ as getSmartNotificationsSettings, aU as DEFAULT_PUSH_SETTINGS, aV as DEFAULT_SMART_NOTIFICATIONS_SETTINGS, a1 as saveSmartNotificationsSettings, aW as savePushSettings, aX as showAppNotification, k as safeSetItem, aY as cancelNativeAlarm, aZ as AthanAlarm, a_ as applyPrayerAthanToggle, a$ as DEFAULT_WORSHIP_ALARMS, i as isDiagAlarmId } from "./index-xYdAOnAt.js";
import "./vendor-libs-DdQOCVbi.js";
const AlarmCard = ({
  alarm,
  onToggle,
  onEdit
}) => {
  const timingDesc = formatAlarmTimingDesc(alarm);
  const daysDesc = formatAlarmDays(alarm.days);
  const hasSound = alarm.soundType && alarm.soundType !== "silent";
  const soundDesc = hasSound ? "صوتي" : "صامت";
  const summaryLine = `${timingDesc} · ${daysDesc} · ${soundDesc}`;
  const TypeIcon = alarm.type === "prayer_relative" ? Sparkles : Clock;
  const SoundIcon = hasSound ? Volume2 : VolumeX;
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(
    "div",
    {
      id: `alarm-card-${alarm.id}`,
      onClick: () => onEdit(alarm),
      className: `group relative flex items-center justify-between p-3 sm:p-3.5 rounded-[var(--radius-card)] border transition-colors cursor-pointer select-none gap-3 ${alarm.enabled ? "bg-surface-card border-line hover:border-accent/50" : "bg-surface-raised border-line opacity-75 hover:opacity-95"}`,
      children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex-1 min-w-0 text-right space-y-1", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2 min-w-0", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: `w-8 h-8 rounded-[var(--radius-row)] border flex items-center justify-center shrink-0 ${alarm.enabled ? "bg-accent/10 border-accent/25 text-accent-text" : "bg-surface-card border-line text-text-muted"}`, children: /* @__PURE__ */ jsxRuntimeExports.jsx(TypeIcon, { className: "w-4 h-4" }) }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "h3",
              {
                className: `text-sm sm:text-base font-black truncate transition-colors ${alarm.enabled ? "text-text-primary group-hover:text-accent-text" : "text-text-secondary"}`,
                children: alarm.title
              }
            )
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-[11px] sm:text-xs font-bold text-text-muted truncate flex items-center gap-1.5 pr-10 tabular-nums", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(SoundIcon, { className: "w-3.5 h-3.5 shrink-0" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "truncate", children: summaryLine })
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "div",
          {
            className: "flex items-center gap-2 shrink-0",
            onClick: (e) => e.stopPropagation(),
            children: /* @__PURE__ */ jsxRuntimeExports.jsx(
              ToggleSwitch,
              {
                id: `toggle-alarm-${alarm.id}`,
                checked: alarm.enabled,
                onChange: (checked) => onToggle(alarm.id, checked),
                ariaLabel: alarm.title
              }
            )
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          ChevronLeft,
          {
            onClick: () => onEdit(alarm),
            className: "w-4 h-4 text-text-muted shrink-0 cursor-pointer"
          }
        )
      ]
    }
  );
};
const AlarmTimingSection = ({
  timingType,
  setTimingType,
  prayers,
  setPrayers,
  relation,
  setRelation,
  offsetMinutes,
  setOffsetMinutes,
  timeStr,
  setTimeStr
}) => {
  const handleTogglePrayer = (p) => {
    if (prayers.includes(p)) {
      if (prayers.length > 1) {
        setPrayers(prayers.filter((item) => item !== p));
      }
    } else {
      setPrayers([...prayers, p]);
    }
  };
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1.5", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "text-xs font-black text-text-primary block", children: "طريقة احتساب الموعد:" }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-2 gap-1.5 p-1 bg-surface-raised rounded-[var(--radius-row)] border border-line", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "button",
          {
            type: "button",
            onClick: () => setTimingType("prayer_relative"),
            className: `min-h-10 py-2 px-3 rounded-[var(--radius-row)] text-xs font-black flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${timingType === "prayer_relative" ? "bg-accent text-white" : "text-text-secondary hover:text-text-primary"}`,
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(Sparkles, { className: "w-3.5 h-3.5" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "مرتبط بمواقيت الصلاة" })
            ]
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "button",
          {
            type: "button",
            onClick: () => setTimingType("fixed"),
            className: `min-h-10 py-2 px-3 rounded-[var(--radius-row)] text-xs font-black flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${timingType === "fixed" ? "bg-accent text-white" : "text-text-secondary hover:text-text-primary"}`,
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(Clock, { className: "w-3.5 h-3.5" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "وقت محدد بالساعة" })
            ]
          }
        )
      ] })
    ] }),
    timingType === "prayer_relative" ? /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-4 p-4 rounded-[var(--radius-card)] bg-surface-raised border border-line", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-2", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs font-black text-text-primary", children: "الصلوات المستهدفة:" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "button",
            {
              type: "button",
              onClick: () => setPrayers(prayers.length === 5 ? ALL_PRAYER_NAMES : FIVE_PRAYERS_ONLY),
              className: "text-[11px] font-bold text-accent-text hover:underline cursor-pointer",
              children: prayers.length === 5 ? "+ إضافة الشروق" : "الصلوات الخمس فقط"
            }
          )
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "grid grid-cols-3 sm:grid-cols-6 gap-1.5", children: ALL_PRAYER_NAMES.map((p) => {
          const isSelected = prayers.includes(p);
          return /* @__PURE__ */ jsxRuntimeExports.jsx(
            "button",
            {
              type: "button",
              onClick: () => handleTogglePrayer(p),
              className: `min-h-10 py-2 px-1 text-center rounded-[var(--radius-row)] text-xs font-black border transition-colors cursor-pointer ${isSelected ? "bg-accent border-accent text-white" : "bg-surface-card border-line text-text-secondary hover:border-accent/40"}`,
              children: getArabicPrayerOrEventName(p)
            },
            p
          );
        }) })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-2", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs font-black text-text-primary block", children: "علاقة المنبه بموعد الصلاة:" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "grid grid-cols-3 gap-2", children: [
          { val: "before", label: "قبل الصلاة", Icon: Hourglass },
          { val: "at", label: "عند الأذان", Icon: Landmark },
          { val: "after", label: "بعد الصلاة", Icon: HandHeart }
        ].map((rel) => {
          const isSelected = relation === rel.val;
          const IconComp = rel.Icon;
          return /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "button",
            {
              type: "button",
              onClick: () => setRelation(rel.val),
              className: `min-h-10 py-2 px-2 text-center rounded-[var(--radius-row)] text-xs font-black border transition-colors cursor-pointer inline-flex items-center justify-center gap-1.5 ${isSelected ? "bg-accent border-accent text-white" : "bg-surface-card border-line text-text-secondary hover:border-accent/40"}`,
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(IconComp, { className: "w-3.5 h-3.5 shrink-0" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: rel.label })
              ]
            },
            rel.val
          );
        }) })
      ] }),
      relation !== "at" && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-2 pt-2 border-t border-line", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between text-xs font-black", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-text-primary", children: [
            "الفارق الزمني (",
            relation === "before" ? "قبل الموعد بـ" : "بعد الموعد بـ",
            "):"
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-sm font-black text-accent-text bg-accent/10 px-2.5 py-0.5 rounded-lg border border-accent/25 tabular-nums", children: [
            toArabicNumbers(offsetMinutes),
            " دقيقة"
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "input",
          {
            type: "range",
            min: "1",
            max: "60",
            step: "1",
            value: offsetMinutes,
            onChange: (e) => setOffsetMinutes(parseInt(e.target.value) || 1),
            className: "w-full accent-accent h-2 bg-surface-card rounded-lg cursor-pointer"
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex gap-1.5 overflow-x-auto pb-0.5 pt-1 no-scrollbar", children: MINUTE_PRESETS.map((m) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "button",
          {
            type: "button",
            onClick: () => setOffsetMinutes(m),
            className: `shrink-0 text-[11px] font-bold px-2.5 py-1 rounded-lg border transition-colors cursor-pointer tabular-nums ${offsetMinutes === m ? "bg-accent border-accent text-white" : "bg-surface-card border-line text-text-secondary hover:border-accent/40"}`,
            children: [
              toArabicNumbers(m),
              " د"
            ]
          },
          m
        )) })
      ] })
    ] }) : (
      /* Fixed Clock Time Section */
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-2 p-4 rounded-[var(--radius-card)] bg-surface-raised border border-line", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "text-xs font-black text-text-primary block", children: "حدد الوقت بالساعة والدقيقة:" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-3", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "input",
            {
              type: "time",
              required: true,
              value: timeStr,
              onChange: (e) => setTimeStr(e.target.value),
              className: "flex-1 min-h-11 bg-surface-card border border-line rounded-[var(--radius-row)] py-2.5 px-4 text-base font-black text-text-primary focus:outline-none focus:ring-2 focus:ring-accent/40 focus:border-accent transition-colors font-mono tabular-nums"
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs font-bold text-text-muted whitespace-nowrap", children: "نظام ٢٤ ساعة" })
        ] })
      ] })
    )
  ] });
};
const AlarmSoundAndDaysSection = ({
  days,
  setDays,
  soundType,
  setSoundType,
  testPlaying,
  onTestSound
}) => {
  const handleToggleDay = (d) => {
    if (days.includes(d)) {
      if (days.length > 1) {
        setDays(days.filter((item) => item !== d));
      }
    } else {
      setDays([...days, d]);
    }
  };
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-2", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs font-black text-text-primary", children: "أيام التكرار:" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "button",
            {
              type: "button",
              onClick: () => setDays([0, 1, 2, 3, 4, 5, 6]),
              className: "text-[11px] font-bold text-accent-text hover:underline cursor-pointer",
              children: "كل يوم"
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-line", children: "|" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "button",
            {
              type: "button",
              onClick: () => setDays([5]),
              className: "text-[11px] font-bold text-accent-text hover:underline cursor-pointer",
              children: "الجمعة فقط"
            }
          )
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "grid grid-cols-7 gap-1 sm:gap-1.5", children: DAYS_ARABIC_ORDERED.map((item) => {
        const isSelected = days.includes(item.day);
        return /* @__PURE__ */ jsxRuntimeExports.jsx(
          "button",
          {
            type: "button",
            onClick: () => handleToggleDay(item.day),
            className: `min-h-10 py-2 text-center rounded-[var(--radius-row)] text-xs font-black border transition-colors cursor-pointer ${isSelected ? "bg-accent border-accent text-white" : "bg-surface-raised border-line text-text-secondary hover:border-accent/40"}`,
            children: item.short
          },
          item.day
        );
      }) })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-2", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs font-black text-text-primary", children: "نغمة التنبيه / الصوت:" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "button",
          {
            type: "button",
            onClick: onTestSound,
            className: `min-h-9 inline-flex items-center gap-1.5 px-3 py-1 rounded-[var(--radius-row)] text-xs font-black transition-colors cursor-pointer ${testPlaying ? "bg-danger text-white" : "bg-accent/10 border border-accent/25 text-accent-text hover:bg-accent/15"}`,
            children: testPlaying ? /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(Square, { className: "w-3.5 h-3.5 fill-current" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "إيقاف التجربة" })
            ] }) : /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(Play, { className: "w-3.5 h-3.5 fill-current" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "تجربة الصوت" })
            ] })
          }
        )
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-48 overflow-y-auto pr-0.5", children: SOUND_OPTIONS.map((opt) => {
        const isSelected = soundType === opt.type;
        const IconComp = opt.type === "silent" ? VolumeX : Volume2;
        return /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "button",
          {
            type: "button",
            onClick: () => setSoundType(opt.type),
            className: `p-2.5 rounded-[var(--radius-row)] text-right border transition-colors flex flex-col justify-center cursor-pointer ${isSelected ? "bg-accent/10 border-accent text-accent-text font-black" : "bg-surface-raised border-line text-text-primary hover:border-accent/40"}`,
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "text-xs font-black flex items-center gap-1.5", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(IconComp, { className: "w-3.5 h-3.5 shrink-0" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: opt.label })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-[11px] text-text-muted font-normal mt-0.5 pr-5", children: opt.desc })
            ]
          },
          opt.type
        );
      }) })
    ] })
  ] });
};
function AlarmEditModal({
  isOpen,
  alarm,
  onClose,
  onSave,
  onDelete,
  audioVolume
}) {
  const isEditing = Boolean(alarm);
  const [title, setTitle] = reactExports.useState("");
  const [timingType, setTimingType] = reactExports.useState("prayer_relative");
  const [prayers, setPrayers] = reactExports.useState(FIVE_PRAYERS_ONLY);
  const [relation, setRelation] = reactExports.useState("before");
  const [offsetMinutes, setOffsetMinutes] = reactExports.useState(10);
  const [timeStr, setTimeStr] = reactExports.useState("05:00");
  const [days, setDays] = reactExports.useState([0, 1, 2, 3, 4, 5, 6]);
  const [soundType, setSoundType] = reactExports.useState("reminder");
  const [notifyMode, setNotifyMode] = reactExports.useState("both");
  const [autoKhushu, setAutoKhushu] = reactExports.useState(false);
  const [khushuDurationMinutes, setKhushuDurationMinutes] = reactExports.useState(15);
  const [confirmDelete, setConfirmDelete] = reactExports.useState(false);
  const [testPlaying, setTestPlaying] = reactExports.useState(false);
  const testAudioRef = reactExports.useRef(null);
  reactExports.useEffect(() => {
    if (alarm) {
      setTitle(alarm.title || "");
      setTimingType(alarm.type || (alarm.time ? "fixed" : "prayer_relative"));
      setPrayers(alarm.prayers && alarm.prayers.length > 0 ? alarm.prayers : FIVE_PRAYERS_ONLY);
      setRelation(alarm.relation || "before");
      setOffsetMinutes(alarm.offsetMinutes ?? 10);
      setTimeStr(alarm.time || "05:00");
      setDays(alarm.days || [0, 1, 2, 3, 4, 5, 6]);
      setSoundType(alarm.soundType || "reminder");
      setNotifyMode(alarm.notifyMode || "both");
      setAutoKhushu(Boolean(alarm.autoKhushu));
      setKhushuDurationMinutes(alarm.khushuDurationMinutes || 15);
    } else {
      setTitle("");
      setTimingType("prayer_relative");
      setPrayers(FIVE_PRAYERS_ONLY);
      setRelation("before");
      setOffsetMinutes(10);
      setTimeStr("05:00");
      setDays([0, 1, 2, 3, 4, 5, 6]);
      setSoundType("reminder");
      setNotifyMode("both");
      setAutoKhushu(false);
      setKhushuDurationMinutes(15);
    }
    setConfirmDelete(false);
  }, [alarm, isOpen]);
  reactExports.useEffect(() => {
    if (!isOpen) {
      stopSpiritualSound(testAudioRef);
      setTestPlaying(false);
    }
  }, [isOpen]);
  if (!isOpen) return null;
  const handleTestSound = () => {
    if (testPlaying) {
      stopSpiritualSound(testAudioRef);
      setTestPlaying(false);
      return;
    }
    setTestPlaying(true);
    playSpiritualSound(
      soundType,
      title || "تنبيه العبادة",
      audioVolume,
      testAudioRef,
      notifyMode
    );
    if (testAudioRef.current) {
      testAudioRef.current.onended = () => {
        setTestPlaying(false);
      };
      testAudioRef.current.onerror = () => {
        setTestPlaying(false);
      };
    } else {
      setTimeout(() => setTestPlaying(false), 3e3);
    }
  };
  const handleSubmit = (e) => {
    e.preventDefault();
    const finalTitle = title.trim() || (timingType === "prayer_relative" ? `تنبيه ${relation === "before" ? "قبل" : relation === "after" ? "بعد" : "موعد"} الصلاة` : "منبه مخصص");
    const updatedAlarm = {
      id: alarm ? alarm.id : `custom_alarm_${Date.now()}`,
      title: finalTitle,
      enabled: alarm ? alarm.enabled : true,
      type: timingType,
      days,
      soundType,
      notifyMode,
      autoKhushu,
      khushuDurationMinutes: autoKhushu ? khushuDurationMinutes : void 0,
      ...timingType === "prayer_relative" ? {
        prayers,
        relation,
        offsetMinutes: relation === "at" ? 0 : offsetMinutes,
        offsetUnit: "minutes"
      } : {
        time: timeStr
      }
    };
    onSave(updatedAlarm);
    onClose();
  };
  const executeDelete = () => {
    if (alarm && onDelete) {
      onDelete(alarm.id);
      onClose();
    }
  };
  return /* @__PURE__ */ jsxRuntimeExports.jsx(
    "div",
    {
      className: "fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/60 backdrop-blur-xs",
      onClick: onClose,
      children: /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "div",
        {
          id: "alarm-edit-modal-card",
          onClick: (e) => e.stopPropagation(),
          className: "relative w-full sm:max-w-xl bg-surface-card rounded-t-[28px] sm:rounded-[var(--radius-card)] border-t sm:border border-line shadow-2xl overflow-hidden max-h-[90vh] flex flex-col",
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-12 h-1 bg-line rounded-full mx-auto mt-2.5 sm:hidden shrink-0" }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between px-5 py-3.5 sm:px-6 sm:py-4 border-b border-line bg-surface-raised shrink-0", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-3", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-9 h-9 rounded-[var(--radius-row)] bg-accent/10 border border-accent/25 text-accent-text flex items-center justify-center shrink-0", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Bell, { className: "w-5 h-5" }) }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "text-base sm:text-lg font-black text-text-primary", children: isEditing ? "تعديل المنبه" : "إضافة تنبيه جديد" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-[11px] font-medium text-text-muted", children: "خصص موعد المنبه واربطه بالصلوات أو بوقت محدد" })
                ] })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "button",
                {
                  type: "button",
                  onClick: onClose,
                  "aria-label": "إغلاق",
                  className: "min-h-10 min-w-10 p-2 rounded-[var(--radius-row)] text-text-muted hover:text-text-primary hover:bg-surface-card flex items-center justify-center cursor-pointer transition-colors",
                  children: /* @__PURE__ */ jsxRuntimeExports.jsx(X, { className: "w-5 h-5" })
                }
              )
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs(
              "form",
              {
                id: "alarm-edit-form",
                onSubmit: handleSubmit,
                className: "flex-1 overflow-y-auto p-4 sm:p-6 space-y-5 overscroll-contain",
                children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1.5", children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "text-xs font-black text-text-primary block", children: "اسم المنبه / الغرض:" }),
                    /* @__PURE__ */ jsxRuntimeExports.jsx(
                      "input",
                      {
                        type: "text",
                        required: true,
                        value: title,
                        onChange: (e) => setTitle(e.target.value),
                        placeholder: "مثال: تنبيه قبل الصلاة، صلاة الضحى، قيام الليل...",
                        className: "w-full min-h-11 bg-surface-raised border border-line rounded-[var(--radius-row)] py-2.5 px-4 text-sm font-bold text-text-primary focus:outline-none focus:ring-2 focus:ring-accent/40 focus:border-accent transition-colors placeholder:text-text-muted"
                      }
                    ),
                    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex gap-1.5 overflow-x-auto pb-1 pt-1 no-scrollbar", children: PRESET_NAMES.map((name) => /* @__PURE__ */ jsxRuntimeExports.jsx(
                      "button",
                      {
                        type: "button",
                        onClick: () => setTitle(name),
                        className: "shrink-0 text-[11px] font-bold px-3 py-1.5 rounded-[var(--radius-row)] bg-surface-raised border border-line text-text-secondary hover:border-accent/40 hover:text-accent-text transition-colors whitespace-nowrap cursor-pointer",
                        children: name
                      },
                      name
                    )) })
                  ] }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx(
                    AlarmTimingSection,
                    {
                      timingType,
                      setTimingType,
                      prayers,
                      setPrayers,
                      relation,
                      setRelation,
                      offsetMinutes,
                      setOffsetMinutes,
                      timeStr,
                      setTimeStr
                    }
                  ),
                  /* @__PURE__ */ jsxRuntimeExports.jsx(
                    AlarmSoundAndDaysSection,
                    {
                      days,
                      setDays,
                      soundType,
                      setSoundType,
                      testPlaying,
                      onTestSound: handleTestSound
                    }
                  ),
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-3.5 rounded-[var(--radius-card)] bg-gold/5 border border-gold/25 flex flex-col gap-2.5", children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between gap-3", children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2.5 min-w-0", children: [
                        /* @__PURE__ */ jsxRuntimeExports.jsx(VolumeX, { className: "w-4 h-4 text-gold-text shrink-0" }),
                        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0", children: [
                          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs font-black text-text-primary block", children: "تفعيل وضع الخشوع تلقائياً مع هذا المنبه" }),
                          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[11px] text-text-muted block", children: "كتم أصوات وإشعارات الجهاز فور انطلاق المنبه لأداء الصلاة بسكينة" })
                        ] })
                      ] }),
                      /* @__PURE__ */ jsxRuntimeExports.jsx(
                        "input",
                        {
                          type: "checkbox",
                          checked: autoKhushu,
                          onChange: (e) => setAutoKhushu(e.target.checked),
                          className: "w-4 h-4 accent-gold rounded-sm cursor-pointer shrink-0"
                        }
                      )
                    ] }),
                    autoKhushu && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between gap-2 pt-2 border-t border-gold/20 flex-wrap", children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs text-text-secondary font-bold", children: "مدة كتم الأصوات:" }),
                      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex items-center gap-1.5 flex-wrap", children: [10, 15, 20, 30, 45].map((mins) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
                        "button",
                        {
                          type: "button",
                          onClick: () => setKhushuDurationMinutes(mins),
                          className: `px-2.5 py-1 rounded-lg text-xs font-bold transition-colors cursor-pointer tabular-nums ${khushuDurationMinutes === mins ? "bg-gold text-white" : "bg-surface-raised border border-line text-text-secondary hover:text-text-primary"}`,
                          children: [
                            toArabicNumbers(mins),
                            " د"
                          ]
                        },
                        mins
                      )) })
                    ] })
                  ] })
                ]
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "shrink-0 p-4 sm:p-5 border-t border-line bg-surface-raised flex items-center justify-between gap-2 flex-wrap", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { children: isEditing && onDelete && (confirmDelete ? /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-1.5 bg-danger/10 p-1 rounded-[var(--radius-row)] border border-danger/25", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[11px] font-black text-danger px-1.5", children: "تأكيد؟" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "button",
                  {
                    type: "button",
                    onClick: executeDelete,
                    className: "px-2.5 py-1 rounded-lg text-xs font-black bg-danger hover:bg-danger/90 text-white cursor-pointer",
                    children: "نعم، احذف"
                  }
                ),
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "button",
                  {
                    type: "button",
                    onClick: () => setConfirmDelete(false),
                    className: "px-2 py-1 rounded-lg text-xs font-bold text-text-secondary hover:text-text-primary cursor-pointer",
                    children: "إلغاء"
                  }
                )
              ] }) : /* @__PURE__ */ jsxRuntimeExports.jsxs(
                "button",
                {
                  type: "button",
                  onClick: () => setConfirmDelete(true),
                  className: "min-h-10 inline-flex items-center gap-1.5 px-3 py-2 rounded-[var(--radius-row)] text-xs font-black text-danger hover:bg-danger/10 transition-colors cursor-pointer",
                  children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx(Trash2, { className: "w-4 h-4" }),
                    /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "حذف المنبه" })
                  ]
                }
              )) }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "button",
                  {
                    type: "button",
                    onClick: onClose,
                    className: "min-h-10 px-4 py-2 rounded-[var(--radius-row)] text-xs font-black text-text-secondary hover:bg-surface-card transition-colors cursor-pointer",
                    children: "إلغاء"
                  }
                ),
                /* @__PURE__ */ jsxRuntimeExports.jsxs(
                  "button",
                  {
                    type: "submit",
                    form: "alarm-edit-form",
                    className: "min-h-11 inline-flex items-center gap-1.5 px-5 py-2 rounded-[var(--radius-row)] text-xs font-black bg-accent hover:bg-accent/90 text-white transition-colors cursor-pointer whitespace-nowrap",
                    children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsx(Check, { className: "w-4 h-4" }),
                      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "حفظ التنبيه" })
                    ]
                  }
                )
              ] })
            ] })
          ]
        }
      )
    }
  );
}
const AlarmHeader = ({
  enabledCount,
  totalCount,
  audioVolume,
  setAudioVolume,
  showVolumeSlider,
  setShowVolumeSlider,
  onOpenAddModal,
  onOpenDiagnostics
}) => {
  const [showMoreMenu, setShowMoreMenu] = reactExports.useState(false);
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 p-4 sm:p-5 bg-surface-card rounded-[var(--radius-card)] border border-line", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1 min-w-0", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2.5 flex-wrap", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("h1", { className: "text-lg sm:text-2xl font-black text-text-primary", children: "تنبيهات العبادة" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-xs font-black px-2.5 py-0.5 rounded-[var(--radius-row)] bg-accent/10 text-accent-text border border-accent/25 tabular-nums whitespace-nowrap", children: [
          toArabicNumbers(enabledCount),
          " مفعل من ",
          toArabicNumbers(totalCount)
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs sm:text-sm font-medium text-text-muted", children: "تنبيهات مخصصة بدقة عالية مرتبطة بمواقيت الصلاة، السنن، والورد اليومي" })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2 self-start sm:self-center shrink-0", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "relative", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "button",
          {
            type: "button",
            onClick: () => setShowMoreMenu((prev) => !prev),
            "aria-label": "خيارات إضافية",
            title: "خيارات إضافية",
            className: "min-h-11 min-w-11 p-2.5 rounded-[var(--radius-row)] bg-surface-raised border border-line text-text-secondary hover:text-text-primary flex items-center justify-center cursor-pointer transition-colors",
            children: /* @__PURE__ */ jsxRuntimeExports.jsx(EllipsisVertical, { className: "w-5 h-5" })
          }
        ),
        showMoreMenu && /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "div",
          {
            className: "absolute left-0 mt-2 p-2 bg-surface-card border border-line rounded-[var(--radius-card)] shadow-2xl z-30 w-60 space-y-1",
            onClick: (e) => e.stopPropagation(),
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs(
                "button",
                {
                  type: "button",
                  onClick: () => setShowVolumeSlider((prev) => !prev),
                  className: "w-full min-h-10 flex items-center gap-2 px-2.5 py-2 rounded-[var(--radius-row)] text-xs font-bold text-text-primary hover:bg-surface-raised cursor-pointer transition-colors",
                  children: [
                    audioVolume === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsx(VolumeX, { className: "w-4 h-4 text-danger shrink-0" }) : /* @__PURE__ */ jsxRuntimeExports.jsx(Volume2, { className: "w-4 h-4 text-accent-text shrink-0" }),
                    /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "flex-1 text-right", children: "مستوى صوت التنبيهات" }),
                    /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "font-mono text-text-muted tabular-nums", children: [
                      toArabicNumbers(Math.round(audioVolume * 100)),
                      "%"
                    ] })
                  ]
                }
              ),
              showVolumeSlider && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "px-2.5 pb-2 pt-1", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
                "input",
                {
                  type: "range",
                  min: "0",
                  max: "1",
                  step: "0.05",
                  value: audioVolume,
                  onChange: (e) => setAudioVolume(parseFloat(e.target.value)),
                  className: "w-full accent-accent h-2 bg-surface-raised rounded-lg cursor-pointer"
                }
              ) }),
              onOpenDiagnostics && /* @__PURE__ */ jsxRuntimeExports.jsxs(
                "button",
                {
                  id: "open-alarm-diagnostics-btn",
                  type: "button",
                  onClick: () => {
                    setShowMoreMenu(false);
                    onOpenDiagnostics();
                  },
                  className: "w-full min-h-10 flex items-center gap-2 px-2.5 py-2 rounded-[var(--radius-row)] text-xs font-bold text-text-primary hover:bg-surface-raised cursor-pointer transition-colors",
                  children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx(ShieldCheck, { className: "w-4 h-4 text-accent-text shrink-0" }),
                    /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "فحص وتشخيص أداء المنبهات" })
                  ]
                }
              )
            ]
          }
        )
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "button",
        {
          id: "add-new-alarm-btn",
          type: "button",
          onClick: onOpenAddModal,
          className: "min-h-11 inline-flex items-center gap-1.5 px-4 py-2.5 bg-accent hover:bg-accent/90 text-white rounded-[var(--radius-row)] text-xs sm:text-sm font-black transition-colors cursor-pointer whitespace-nowrap",
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Plus, { className: "w-4 h-4 stroke-[3]" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "إضافة تنبيه" })
          ]
        }
      )
    ] })
  ] });
};
const AlarmPermissionBanner = ({
  permission,
  onRequestPermission
}) => {
  if (permission === "granted") {
    return null;
  }
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between gap-3 p-3.5 sm:p-4 rounded-[var(--radius-card)] bg-gold/10 border border-gold/30 text-text-primary", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2.5 text-xs font-bold text-gold-text", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(CircleAlert, { className: "w-4 h-4 shrink-0" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "لتلقي التنبيهات في الخلفية وعند قفل الشاشة، يُنصح بتفعيل إذن الإشعارات." })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      "button",
      {
        type: "button",
        onClick: onRequestPermission,
        className: "min-h-10 text-xs font-black px-3.5 py-1.5 rounded-[var(--radius-row)] bg-gold hover:bg-gold/90 text-white shrink-0 transition-colors cursor-pointer whitespace-nowrap",
        children: "تفعيل الإذن"
      }
    )
  ] });
};
const AlarmEmptyState = ({
  onOpenAddModal,
  onRestoreDefaults
}) => {
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "text-center py-14 px-4 bg-surface-card rounded-[var(--radius-card)] border border-dashed border-line space-y-4", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-14 h-14 mx-auto rounded-full bg-accent/10 border border-accent/25 flex items-center justify-center text-accent-text", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Bell, { className: "w-7 h-7" }) }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "text-base font-black text-text-primary", children: "لا توجد تنبيهات حالياً" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs font-medium text-text-muted max-w-sm mx-auto", children: "أضف تنبيهاً جديداً قبل أو بعد الصلوات، أو استعد التنبيهات المقترحة بنقرة زر واحدة" })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-center gap-3 pt-2 flex-wrap", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "button",
        {
          type: "button",
          onClick: onOpenAddModal,
          className: "min-h-11 inline-flex items-center gap-1.5 px-4 py-2 bg-accent hover:bg-accent/90 text-white rounded-[var(--radius-row)] text-xs font-black transition-colors cursor-pointer whitespace-nowrap",
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Plus, { className: "w-4 h-4" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "إضافة تنبيه مخصص" })
          ]
        }
      ),
      /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "button",
        {
          type: "button",
          onClick: onRestoreDefaults,
          className: "min-h-11 inline-flex items-center gap-1.5 px-4 py-2 bg-surface-raised border border-line hover:bg-surface-page text-text-primary rounded-[var(--radius-row)] text-xs font-black transition-colors cursor-pointer whitespace-nowrap",
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(RotateCcw, { className: "w-3.5 h-3.5" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "استعادة الافتراضية" })
          ]
        }
      )
    ] })
  ] });
};
const AlarmDeleteConfirmModal = ({
  alarmToDelete,
  onClose,
  onConfirm
}) => {
  if (!alarmToDelete) return null;
  return /* @__PURE__ */ jsxRuntimeExports.jsx(
    "div",
    {
      className: "fixed inset-0 z-60 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs",
      onClick: onClose,
      children: /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "div",
        {
          className: "w-full max-w-sm bg-surface-card rounded-[var(--radius-card)] p-5 sm:p-6 border border-line shadow-2xl space-y-4 text-center",
          onClick: (e) => e.stopPropagation(),
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-12 h-12 rounded-[var(--radius-row)] bg-danger/10 border border-danger/25 text-danger mx-auto flex items-center justify-center", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Trash2, { className: "w-6 h-6" }) }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "text-base font-black text-text-primary", children: "حذف المنبه" }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-xs font-medium text-text-secondary", children: [
                "هل أنت متأكد من رغبتك في حذف تنبيه ",
                /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-danger font-black", children: [
                  '"',
                  alarmToDelete.title,
                  '"'
                ] }),
                "؟"
              ] })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-2 gap-2 pt-2", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "button",
                {
                  type: "button",
                  onClick: onClose,
                  className: "min-h-11 py-2.5 px-4 rounded-[var(--radius-row)] text-xs font-black text-text-secondary bg-surface-raised border border-line hover:text-text-primary transition-colors cursor-pointer",
                  children: "إلغاء"
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "button",
                {
                  type: "button",
                  onClick: onConfirm,
                  className: "min-h-11 py-2.5 px-4 rounded-[var(--radius-row)] text-xs font-black text-white bg-danger hover:bg-danger/90 transition-colors cursor-pointer",
                  children: "نعم، احذف"
                }
              )
            ] })
          ]
        }
      )
    }
  );
};
const AlarmRestoreConfirmModal = ({
  isOpen,
  onClose,
  onConfirm
}) => {
  if (!isOpen) return null;
  return /* @__PURE__ */ jsxRuntimeExports.jsx(
    "div",
    {
      className: "fixed inset-0 z-60 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs",
      onClick: onClose,
      children: /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "div",
        {
          className: "w-full max-w-sm bg-surface-card rounded-[var(--radius-card)] p-5 sm:p-6 border border-line shadow-2xl space-y-4 text-center",
          onClick: (e) => e.stopPropagation(),
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-12 h-12 rounded-[var(--radius-row)] bg-gold/10 border border-gold/25 text-gold-text mx-auto flex items-center justify-center", children: /* @__PURE__ */ jsxRuntimeExports.jsx(RotateCcw, { className: "w-6 h-6" }) }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "text-base font-black text-text-primary", children: "استعادة التنبيهات الافتراضية" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs font-medium text-text-secondary", children: "هل تريد استعادة قائمة التنبيهات الافتراضية (صلاة الضحى، أذكار الصباح، أذكار المساء، قيام الليل)؟" })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-2 gap-2 pt-2", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "button",
                {
                  type: "button",
                  onClick: onClose,
                  className: "min-h-11 py-2.5 px-4 rounded-[var(--radius-row)] text-xs font-black text-text-secondary bg-surface-raised border border-line hover:text-text-primary transition-colors cursor-pointer",
                  children: "إلغاء"
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "button",
                {
                  type: "button",
                  onClick: onConfirm,
                  className: "min-h-11 py-2.5 px-4 rounded-[var(--radius-row)] text-xs font-black text-white bg-accent hover:bg-accent/90 transition-colors cursor-pointer",
                  children: "استعادة الآن"
                }
              )
            ] })
          ]
        }
      )
    }
  );
};
class AlarmReconciliationService {
  /**
   * Reads current app-recorded alarm counts (read-only, never writes or reschedules alarms).
   * - savedCount: future entries in getAlarmDiagnostics().savedAlarms
   * - scheduledCount: future entries with isCurrentlyScheduled === true
   */
  static async reconcileAlarms(_settings) {
    try {
      const diag = await getAlarmDiagnostics();
      const nowMs = Date.now();
      const savedAlarms = Array.isArray(diag == null ? void 0 : diag.savedAlarms) ? diag.savedAlarms : [];
      const futureSaved = savedAlarms.filter(
        (alarm) => typeof alarm.timeMs === "number" && alarm.timeMs > nowMs
      );
      const savedCount = futureSaved.length;
      const scheduledCount = futureSaved.filter((alarm) => Boolean(alarm.isCurrentlyScheduled)).length;
      return {
        lastReconciledAt: (/* @__PURE__ */ new Date()).toISOString(),
        savedCount,
        scheduledCount,
        success: true
      };
    } catch (err) {
      console.error("[AlarmReconciliationService] Diagnostics read error:", err);
      return {
        lastReconciledAt: (/* @__PURE__ */ new Date()).toISOString(),
        savedCount: 0,
        scheduledCount: 0,
        success: false
      };
    }
  }
  /**
   * @deprecated Disabled in Commit 1 UI until Commit 2 adds safe mode: 'merge' scheduling.
   * Schedules a single test alarm after specified delay in seconds.
   */
  static async scheduleTestAlarm(seconds = 60) {
    const triggerAt = Date.now() + seconds * 1e3;
    try {
      return await NotificationScheduler.schedule({
        id: 1,
        title: "تجربة الأذان",
        body: "تنبيه الأذان التجريبي يعمل بنجاح!",
        triggerAt,
        tag: "Test"
      });
    } catch (err) {
      console.error("[AlarmReconciliationService] Test alarm error:", err);
      return false;
    }
  }
}
const AlarmDiagnosticsModal = ({
  isOpen,
  onClose,
  settings
}) => {
  const [notificationGranted, setNotificationGranted] = reactExports.useState(null);
  const [exactAlarmGranted, setExactAlarmGranted] = reactExports.useState(null);
  const [isReconciling, setIsReconciling] = reactExports.useState(false);
  const [reconcileStatus, setReconcileStatus] = reactExports.useState(null);
  const [goldenTestsPass, setGoldenTestsPass] = reactExports.useState(false);
  const runDiagnostics = async () => {
    const notif = await checkNotificationPermission();
    setNotificationGranted(notif);
    const exact = await checkExactAlarmPermission();
    setExactAlarmGranted(exact);
    const golden = runPrayerCalcGoldenTests();
    setGoldenTestsPass(golden);
    const status = await AlarmReconciliationService.reconcileAlarms(settings);
    setReconcileStatus(status);
  };
  reactExports.useEffect(() => {
    if (isOpen) {
      runDiagnostics();
    }
  }, [isOpen]);
  const handleAutoRepair = async () => {
    setIsReconciling(true);
    try {
      await requestNotificationPermission();
      await requestExactAlarmPermission();
      await runDiagnostics();
    } catch (err) {
      console.warn("[AlarmDiagnostics] Repair failed:", err);
    } finally {
      setIsReconciling(false);
    }
  };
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
          "aria-label": "نافذة فحص وتشخيص تنبيهات الصلاة",
          className: "relative w-full max-w-lg max-h-[90vh] overflow-y-auto bg-surface-card border border-line rounded-[var(--radius-card)] p-5 sm:p-6 text-text-primary shadow-2xl",
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between pb-4 border-b border-line gap-3", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-3 min-w-0", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-10 h-10 bg-accent/15 text-accent-text rounded-[var(--radius-row)] flex items-center justify-center shrink-0", children: /* @__PURE__ */ jsxRuntimeExports.jsx(ShieldCheck, { className: "w-5 h-5", "aria-hidden": "true" }) }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2 flex-wrap", children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "text-base font-black text-text-primary", children: "فحص وتشخيص تنبيهات الصلاة" }),
                    /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-[11px] px-2 py-0.5 rounded-md bg-surface-raised border border-line text-accent-text font-mono font-bold", children: [
                      "v",
                      APP_VERSION.version,
                      " (",
                      APP_VERSION.commitHash,
                      ")"
                    ] })
                  ] }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-text-muted font-medium", children: "التحقق اللحظي من صلاحيات الجهاز ومواقيت الصلاة" })
                ] })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "button",
                {
                  type: "button",
                  onClick: onClose,
                  "aria-label": "إغلاق نافذة فحص وتشخيص تنبيهات الصلاة",
                  className: "w-9 h-9 bg-surface-raised hover:bg-surface-page border border-line text-text-secondary hover:text-text-primary rounded-[var(--radius-row)] flex items-center justify-center transition-colors cursor-pointer shrink-0",
                  children: /* @__PURE__ */ jsxRuntimeExports.jsx(X, { className: "w-4 h-4", "aria-hidden": "true" })
                }
              )
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mt-4 space-y-3.5", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-4 bg-surface-raised rounded-[var(--radius-card)] border border-line space-y-3", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("h4", { className: "text-xs font-black text-text-muted", children: "حالة الصلاحيات والإشعار" }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between gap-2", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2.5", children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx(Bell, { className: "w-4 h-4 text-text-muted shrink-0", "aria-hidden": "true" }),
                    /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs sm:text-sm font-bold text-text-primary", children: "إذن الإشعارات" })
                  ] }),
                  notificationGranted ? /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "inline-flex items-center gap-1 px-2.5 py-1 text-xs font-black text-accent-text bg-accent/15 rounded-md", children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx(CircleCheckBig, { className: "w-3.5 h-3.5 shrink-0", "aria-hidden": "true" }),
                    /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "مسموح" })
                  ] }) : /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "inline-flex items-center gap-1 px-2.5 py-1 text-xs font-black text-gold-text bg-gold/15 rounded-md", children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx(TriangleAlert, { className: "w-3.5 h-3.5 shrink-0", "aria-hidden": "true" }),
                    /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "محجوب" })
                  ] })
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between gap-2", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2.5", children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx(Clock, { className: "w-4 h-4 text-text-muted shrink-0", "aria-hidden": "true" }),
                    /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs sm:text-sm font-bold text-text-primary", children: "تنبيهات الألارم الدقيقة (Exact Alarm)" })
                  ] }),
                  exactAlarmGranted ? /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "inline-flex items-center gap-1 px-2.5 py-1 text-xs font-black text-accent-text bg-accent/15 rounded-md", children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx(CircleCheckBig, { className: "w-3.5 h-3.5 shrink-0", "aria-hidden": "true" }),
                    /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "مسموح" })
                  ] }) : /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "inline-flex items-center gap-1 px-2.5 py-1 text-xs font-black text-gold-text bg-gold/15 rounded-md", children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx(TriangleAlert, { className: "w-3.5 h-3.5 shrink-0", "aria-hidden": "true" }),
                    /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "تحتاج تفعيل" })
                  ] })
                ] })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-4 bg-surface-raised rounded-[var(--radius-card)] border border-line space-y-2", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("h4", { className: "text-xs font-black text-text-muted", children: "سلامة حساب المواقيت الفلكية" }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between pt-0.5 gap-2", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs sm:text-sm font-bold text-text-primary", children: "اختبارات المواقيت (Golden Tests)" }),
                  goldenTestsPass ? /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-xs font-black text-accent-text bg-accent/15 px-2.5 py-1 rounded-md flex items-center gap-1", children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx(CircleCheckBig, { className: "w-3.5 h-3.5 shrink-0", "aria-hidden": "true" }),
                    /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "سليمة ١٠٠%" })
                  ] }) : /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs font-black text-danger bg-danger/15 px-2.5 py-1 rounded-md", children: "فحص مجدد" })
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-xs text-text-muted font-medium", children: [
                  "المدينة: ",
                  settings.cityName,
                  " | المذهب: ",
                  settings.madhab === "hanafi" ? "الحنفي" : "الجمهور"
                ] })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-4 bg-surface-raised rounded-[var(--radius-card)] border border-line space-y-2.5", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between gap-2", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx("h4", { className: "text-xs font-black text-text-muted", children: "التنبيهات المسجّلة في التطبيق" }),
                    /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs sm:text-sm font-bold mt-0.5 tabular-nums text-text-primary", children: reconcileStatus ? `${toArabicNumbers(reconcileStatus.scheduledCount)} تنبيه مجدول مسجّل في التطبيق` : "جاري الفحص..." })
                  ] }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx(
                    "button",
                    {
                      type: "button",
                      onClick: runDiagnostics,
                      disabled: isReconciling,
                      "aria-label": "إعادة فحص وتشخيص التنبيهات",
                      className: "w-9 h-9 text-text-secondary hover:text-accent-text bg-surface-card border border-line rounded-[var(--radius-row)] flex items-center justify-center transition-colors cursor-pointer",
                      children: /* @__PURE__ */ jsxRuntimeExports.jsx(RefreshCw, { className: `w-4 h-4 ${isReconciling ? "animate-spin" : ""}`, "aria-hidden": "true" })
                    }
                  )
                ] }),
                reconcileStatus && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-2 gap-2 pt-2 border-t border-line text-center tabular-nums", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-2.5 bg-surface-card rounded-[var(--radius-row)] border border-line", children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-[11px] text-text-muted font-bold", children: "المحفوظ في التطبيق" }),
                    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-sm font-black text-info mt-0.5", children: toArabicNumbers(reconcileStatus.savedCount) })
                  ] }),
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-2.5 bg-surface-card rounded-[var(--radius-row)] border border-line", children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-[11px] text-text-muted font-bold", children: "المجدول في التطبيق" }),
                    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-sm font-black text-accent-text mt-0.5", children: toArabicNumbers(reconcileStatus.scheduledCount) })
                  ] })
                ] })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-3.5 bg-gold/10 border border-gold/30 rounded-[var(--radius-row)] flex items-start gap-2.5", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(Battery, { className: "w-4.5 h-4.5 text-gold-text shrink-0 mt-0.5", "aria-hidden": "true" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-text-secondary leading-relaxed font-medium", children: "لضمان انطلاق الأذان في موعده بدقة على أجهزة سامسونج وشاومي، يرجى الاستثناء من قيود البطارية (Unrestricted Battery Mode)." })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "pt-2 space-y-2", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-1 sm:grid-cols-2 gap-2.5", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsxs(
                    "button",
                    {
                      type: "button",
                      onClick: handleAutoRepair,
                      disabled: isReconciling,
                      className: "w-full min-h-11 py-2.5 px-4 bg-accent hover:opacity-90 text-white font-black text-xs sm:text-sm rounded-[var(--radius-row)] transition-opacity flex items-center justify-center gap-2 cursor-pointer",
                      children: [
                        /* @__PURE__ */ jsxRuntimeExports.jsx(Wrench, { className: "w-4 h-4 shrink-0", "aria-hidden": "true" }),
                        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "إصلاح تلقائي للصلاحيات" })
                      ]
                    }
                  ),
                  /* @__PURE__ */ jsxRuntimeExports.jsxs(
                    "button",
                    {
                      type: "button",
                      disabled: true,
                      "aria-disabled": "true",
                      className: "w-full min-h-11 py-2.5 px-4 bg-surface-raised text-text-muted font-bold text-xs sm:text-sm rounded-[var(--radius-row)] border border-line cursor-not-allowed flex items-center justify-center gap-2",
                      children: [
                        /* @__PURE__ */ jsxRuntimeExports.jsx(Play, { className: "w-4 h-4 shrink-0", "aria-hidden": "true" }),
                        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "تجربة الأذان (معلّق)" })
                      ]
                    }
                  )
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-[11px] text-center text-text-muted", children: "زر تجربة الأذان معطّل مؤقتاً لحماية الجدول المسجّل، ويمكنك فتح صفحة التشخيص الكاملة من القائمة الجانبية." })
              ] })
            ] })
          ]
        }
      )
    }
  );
};
const SystemAlarmCard = ({
  alarmKey,
  title,
  timingDesc,
  enabled,
  isDefault,
  onToggle,
  onEdit
}) => {
  const getIcon = () => {
    switch (alarmKey) {
      case "prayerAthan":
      case "ongoingPrayerBar":
        return Bell;
      case "adhkarMorning":
      case "adhkarEvening":
        return Clock;
      case "fridayKahf":
      case "readingPortion":
        return BookOpen;
      case "listeningPortion":
        return Headphones;
      case "sleepAdhkar":
      case "quietHours":
        return Moon;
      default:
        return Sparkles;
    }
  };
  const IconComp = getIcon();
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(
    "div",
    {
      id: `system-alarm-card-${alarmKey}`,
      onClick: () => onEdit(alarmKey),
      className: `group relative flex items-center justify-between p-3 sm:p-3.5 rounded-[var(--radius-card)] border transition-colors cursor-pointer select-none gap-3 ${enabled ? "bg-surface-card border-line hover:border-accent/50" : "bg-surface-raised border-line opacity-75 hover:opacity-95"}`,
      children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex-1 min-w-0 text-right space-y-1", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2 min-w-0 flex-wrap", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: `w-8 h-8 rounded-[var(--radius-row)] border flex items-center justify-center shrink-0 ${enabled ? "bg-accent/10 border-accent/25 text-accent-text" : "bg-surface-card border-line text-text-muted"}`, children: /* @__PURE__ */ jsxRuntimeExports.jsx(IconComp, { className: "w-4 h-4" }) }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "h3",
              {
                className: `text-sm sm:text-base font-black truncate transition-colors ${enabled ? "text-text-primary group-hover:text-accent-text" : "text-text-secondary"}`,
                children: title
              }
            ),
            isDefault && enabled && /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[11px] font-bold px-2 py-0.5 rounded-[var(--radius-row)] bg-gold/10 text-gold-text border border-gold/25 whitespace-nowrap", children: "مفعّل تلقائياً" })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-[11px] sm:text-xs font-bold text-text-muted truncate pr-10 tabular-nums", children: timingDesc })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "div",
          {
            className: "flex items-center gap-2 shrink-0",
            onClick: (e) => e.stopPropagation(),
            children: /* @__PURE__ */ jsxRuntimeExports.jsx(
              ToggleSwitch,
              {
                id: `toggle-system-alarm-${alarmKey}`,
                checked: enabled,
                onChange: (checked) => onToggle(alarmKey, checked),
                ariaLabel: title
              }
            )
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          ChevronLeft,
          {
            onClick: () => onEdit(alarmKey),
            className: "w-4 h-4 text-text-muted shrink-0 cursor-pointer"
          }
        )
      ]
    }
  );
};
function SystemAlarmEditModal({
  isOpen,
  alarmKey,
  onClose,
  pushSettings,
  smartSettings,
  onSavePushSettings,
  onSaveSmartSettings
}) {
  const [morningTime, setMorningTime] = reactExports.useState(pushSettings.morningTime || "07:00");
  const [eveningTime, setEveningTime] = reactExports.useState(pushSettings.eveningTime || "16:30");
  const [periodicIntervalHours, setPeriodicIntervalHours] = reactExports.useState(pushSettings.periodicIntervalHours || 2);
  const [sleepTime, setSleepTime] = reactExports.useState(pushSettings.sleepTime || "22:30");
  const [quietStart, setQuietStart] = reactExports.useState(pushSettings.quietStart || "23:00");
  const [quietEnd, setQuietEnd] = reactExports.useState(pushSettings.quietEnd || "04:30");
  const [soundEnabled, setSoundEnabled] = reactExports.useState(pushSettings.soundEnabled ?? true);
  const [vibrateEnabled, setVibrateEnabled] = reactExports.useState(pushSettings.vibrateEnabled ?? true);
  const testAudioRef = reactExports.useRef(null);
  const handleClose = () => {
    if (testAudioRef.current) {
      stopSpiritualSound(testAudioRef);
    }
    onClose();
  };
  const [showSeconds, setShowSeconds] = reactExports.useState(smartSettings.ongoingPrayerBar.showSeconds ?? true);
  const [showHijriDate, setShowHijriDate] = reactExports.useState(smartSettings.ongoingPrayerBar.showHijriDate ?? true);
  const [showLocation, setShowLocation] = reactExports.useState(smartSettings.ongoingPrayerBar.showLocation ?? true);
  const [readingTime, setReadingTime] = reactExports.useState(smartSettings.readingPortion.scheduledTime || "17:00");
  const [readingPages, setReadingPages] = reactExports.useState(smartSettings.readingPortion.dailyPagesGoal || 2);
  const [listeningTime, setListeningTime] = reactExports.useState(smartSettings.listeningPortion.scheduledTime || "20:00");
  const [listeningVerses, setListeningVerses] = reactExports.useState(smartSettings.listeningPortion.versesPerPortion || 5);
  reactExports.useEffect(() => {
    if (isOpen) {
      setMorningTime(pushSettings.morningTime || "07:00");
      setEveningTime(pushSettings.eveningTime || "16:30");
      setPeriodicIntervalHours(pushSettings.periodicIntervalHours || 2);
      setSleepTime(pushSettings.sleepTime || "22:30");
      setQuietStart(pushSettings.quietStart || "23:00");
      setQuietEnd(pushSettings.quietEnd || "04:30");
      setSoundEnabled(pushSettings.soundEnabled ?? true);
      setVibrateEnabled(pushSettings.vibrateEnabled ?? true);
      setShowSeconds(smartSettings.ongoingPrayerBar.showSeconds ?? true);
      setShowHijriDate(smartSettings.ongoingPrayerBar.showHijriDate ?? true);
      setShowLocation(smartSettings.ongoingPrayerBar.showLocation ?? true);
      setReadingTime(smartSettings.readingPortion.scheduledTime || "17:00");
      setReadingPages(smartSettings.readingPortion.dailyPagesGoal || 2);
      setListeningTime(smartSettings.listeningPortion.scheduledTime || "20:00");
      setListeningVerses(smartSettings.listeningPortion.versesPerPortion || 5);
    } else {
      if (testAudioRef.current) {
        stopSpiritualSound(testAudioRef);
      }
    }
  }, [isOpen, pushSettings, smartSettings]);
  if (!isOpen || !alarmKey) return null;
  const handleSubmit = (e) => {
    e.preventDefault();
    if (testAudioRef.current) {
      stopSpiritualSound(testAudioRef);
    }
    if (alarmKey === "ongoingPrayerBar" || alarmKey === "readingPortion" || alarmKey === "listeningPortion") {
      const updated = {
        ...smartSettings,
        ongoingPrayerBar: {
          ...smartSettings.ongoingPrayerBar,
          showSeconds,
          showHijriDate,
          showLocation
        },
        readingPortion: {
          ...smartSettings.readingPortion,
          scheduledTime: readingTime,
          dailyPagesGoal: readingPages
        },
        listeningPortion: {
          ...smartSettings.listeningPortion,
          scheduledTime: listeningTime,
          versesPerPortion: listeningVerses
        }
      };
      onSaveSmartSettings(updated);
    } else {
      const updated = {
        ...pushSettings,
        morningTime,
        eveningTime,
        periodicIntervalHours,
        sleepTime,
        quietStart,
        quietEnd,
        soundEnabled,
        vibrateEnabled
      };
      onSavePushSettings(updated);
    }
    onClose();
  };
  const getTitleAndDesc = () => {
    switch (alarmKey) {
      case "prayerAthan":
        return {
          title: "تنبيه الأذان (الصلوات الخمس)",
          subtitle: "يطلق الأذان والتنبيه عند دخول موعد الصلاة المحدد بدقة وفق موقعك.",
          icon: /* @__PURE__ */ jsxRuntimeExports.jsx(Bell, { className: "w-5 h-5 text-accent-text" })
        };
      case "adhkarMorning":
        return {
          title: "تنبيه أذكار الصباح",
          subtitle: "تذكير يومي لبدء اليوم بذكر الله وحفظه.",
          icon: /* @__PURE__ */ jsxRuntimeExports.jsx(Clock, { className: "w-5 h-5 text-accent-text" })
        };
      case "adhkarEvening":
        return {
          title: "تنبيه أذكار المساء",
          subtitle: "تذكير يومي بأذكار المساء في وقت العصر أو الغروب.",
          icon: /* @__PURE__ */ jsxRuntimeExports.jsx(Clock, { className: "w-5 h-5 text-accent-text" })
        };
      case "adhkarPeriodic":
        return {
          title: "تذكير دوري بالأذكار والتسبيح",
          subtitle: "إشعارات لطيفة خفيفة بالصلاة على النبي ﷺ والتسبيح على مدار اليوم.",
          icon: /* @__PURE__ */ jsxRuntimeExports.jsx(Sparkles, { className: "w-5 h-5 text-accent-text" })
        };
      case "fridayKahf":
        return {
          title: "تذكير سورة الكهف يوم الجمعة",
          subtitle: "إشعار صباح كل يوم جمعة لقراءة سورة الكهف والإكثار من الصلاة على النبي ﷺ.",
          icon: /* @__PURE__ */ jsxRuntimeExports.jsx(BookOpen, { className: "w-5 h-5 text-accent-text" })
        };
      case "sleepAdhkar":
        return {
          title: "أذكار النوم وسورة الملك",
          subtitle: "تذكير ليلي بأذكار النوم وقراءة سورة الملك المنجية من عذاب القبر.",
          icon: /* @__PURE__ */ jsxRuntimeExports.jsx(Moon, { className: "w-5 h-5 text-accent-text" })
        };
      case "quietHours":
        return {
          title: "ساعات الهدوء وكتم التنبيهات",
          subtitle: "إيقاف الإشعارات غير الحرجة خلال ساعات النوم والراحة.",
          icon: /* @__PURE__ */ jsxRuntimeExports.jsx(Moon, { className: "w-5 h-5 text-accent-text" })
        };
      case "ongoingPrayerBar":
        return {
          title: "الإشعار الدائم لشريط الصلاة (Ongoing Bar)",
          subtitle: "تثبيت شريط مباشر في مركز الإشعارات يعرض الصلاة الحالية والقادمة والعد التنازلي.",
          icon: /* @__PURE__ */ jsxRuntimeExports.jsx(Bell, { className: "w-5 h-5 text-accent-text" })
        };
      case "readingPortion":
        return {
          title: "ورد قراءة القرآن الكريم",
          subtitle: "تذكير يومي ذكي لقراءة وردك من المصحف الشريف.",
          icon: /* @__PURE__ */ jsxRuntimeExports.jsx(BookOpen, { className: "w-5 h-5 text-accent-text" })
        };
      case "listeningPortion":
        return {
          title: "ورد استماع القرآن الكريم",
          subtitle: "تذكير يومي للاستماع لآيات بينات بصوت القارئ المفضل لديك.",
          icon: /* @__PURE__ */ jsxRuntimeExports.jsx(Headphones, { className: "w-5 h-5 text-accent-text" })
        };
      default:
        return {
          title: "تعديل التنبيه",
          subtitle: "إعدادات وخيارات التنبيه",
          icon: /* @__PURE__ */ jsxRuntimeExports.jsx(Bell, { className: "w-5 h-5 text-accent-text" })
        };
    }
  };
  const { title, subtitle, icon } = getTitleAndDesc();
  return /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs", children: /* @__PURE__ */ jsxRuntimeExports.jsxs(
    "div",
    {
      className: "w-full max-w-lg bg-surface-card rounded-[var(--radius-card)] shadow-2xl border border-line flex flex-col overflow-hidden text-right max-h-[90vh]",
      dir: "rtl",
      children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "shrink-0 p-4 sm:p-5 border-b border-line bg-surface-raised flex items-center justify-between", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-3 min-w-0", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-10 h-10 rounded-[var(--radius-row)] bg-accent/10 border border-accent/25 flex items-center justify-center shrink-0", children: icon }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "text-base sm:text-lg font-black text-text-primary truncate", children: title }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-text-muted truncate", children: subtitle })
            ] })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "button",
            {
              type: "button",
              onClick: handleClose,
              "aria-label": "إغلاق",
              className: "min-h-10 min-w-10 p-2 text-text-muted hover:text-text-primary hover:bg-surface-card rounded-[var(--radius-row)] flex items-center justify-center transition-colors cursor-pointer",
              children: /* @__PURE__ */ jsxRuntimeExports.jsx(X, { className: "w-5 h-5" })
            }
          )
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("form", { id: "system-alarm-form", onSubmit: handleSubmit, className: "flex-1 overflow-y-auto p-4 sm:p-6 space-y-5", children: [
          alarmKey === "adhkarMorning" && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-2", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "block text-xs font-bold text-text-secondary", children: "موعد أذكار الصباح:" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "input",
              {
                type: "time",
                value: morningTime,
                onChange: (e) => setMorningTime(e.target.value),
                className: "w-full min-h-11 px-4 py-2.5 rounded-[var(--radius-row)] border border-line bg-surface-raised text-text-primary font-bold tabular-nums focus:outline-none focus:ring-2 focus:ring-accent/40"
              }
            )
          ] }),
          alarmKey === "adhkarEvening" && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-2", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "block text-xs font-bold text-text-secondary", children: "موعد أذكار المساء:" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "input",
              {
                type: "time",
                value: eveningTime,
                onChange: (e) => setEveningTime(e.target.value),
                className: "w-full min-h-11 px-4 py-2.5 rounded-[var(--radius-row)] border border-line bg-surface-raised text-text-primary font-bold tabular-nums focus:outline-none focus:ring-2 focus:ring-accent/40"
              }
            )
          ] }),
          alarmKey === "adhkarPeriodic" && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-3", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "block text-xs font-bold text-text-secondary", children: "تكرار التذكير كل:" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "grid grid-cols-3 sm:grid-cols-5 gap-2", children: [1, 2, 3, 4, 6].map((hours) => /* @__PURE__ */ jsxRuntimeExports.jsx(
              "button",
              {
                type: "button",
                onClick: () => setPeriodicIntervalHours(hours),
                className: `min-h-10 py-2 px-3 rounded-[var(--radius-row)] text-xs font-black border transition-colors cursor-pointer tabular-nums ${periodicIntervalHours === hours ? "bg-accent text-white border-accent" : "bg-surface-raised border-line text-text-secondary hover:border-accent/40"}`,
                children: hours === 1 ? "ساعة" : hours === 2 ? "ساعتين" : `${toArabicNumbers(hours)} ساعات`
              },
              hours
            )) })
          ] }),
          alarmKey === "sleepAdhkar" && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-2", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "block text-xs font-bold text-text-secondary", children: "موعد تذكير أذكار النوم:" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "input",
              {
                type: "time",
                value: sleepTime,
                onChange: (e) => setSleepTime(e.target.value),
                className: "w-full min-h-11 px-4 py-2.5 rounded-[var(--radius-row)] border border-line bg-surface-raised text-text-primary font-bold tabular-nums focus:outline-none focus:ring-2 focus:ring-accent/40"
              }
            )
          ] }),
          alarmKey === "quietHours" && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-2 gap-3", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1.5", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "block text-xs font-bold text-text-secondary", children: "بداية الهدوء:" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "input",
                {
                  type: "time",
                  value: quietStart,
                  onChange: (e) => setQuietStart(e.target.value),
                  className: "w-full min-h-11 px-3 py-2 rounded-[var(--radius-row)] border border-line bg-surface-raised text-text-primary font-bold tabular-nums focus:outline-none focus:ring-2 focus:ring-accent/40"
                }
              )
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1.5", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "block text-xs font-bold text-text-secondary", children: "نهاية الهدوء:" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "input",
                {
                  type: "time",
                  value: quietEnd,
                  onChange: (e) => setQuietEnd(e.target.value),
                  className: "w-full min-h-11 px-3 py-2 rounded-[var(--radius-row)] border border-line bg-surface-raised text-text-primary font-bold tabular-nums focus:outline-none focus:ring-2 focus:ring-accent/40"
                }
              )
            ] })
          ] }),
          alarmKey === "ongoingPrayerBar" && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-3 p-3.5 bg-surface-raised rounded-[var(--radius-row)] border border-line", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("h4", { className: "text-xs font-black text-text-primary", children: "محتويات شريط الإشعار المستمر:" }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-2.5", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("label", { className: "flex items-center justify-between text-xs font-bold text-text-secondary cursor-pointer", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "إظهار العد التنازلي بالثواني الحية" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "input",
                  {
                    type: "checkbox",
                    checked: showSeconds,
                    onChange: (e) => setShowSeconds(e.target.checked),
                    className: "w-4 h-4 rounded accent-accent"
                  }
                )
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("label", { className: "flex items-center justify-between text-xs font-bold text-text-secondary cursor-pointer", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "إظهار التاريخ الهجري" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "input",
                  {
                    type: "checkbox",
                    checked: showHijriDate,
                    onChange: (e) => setShowHijriDate(e.target.checked),
                    className: "w-4 h-4 rounded accent-accent"
                  }
                )
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("label", { className: "flex items-center justify-between text-xs font-bold text-text-secondary cursor-pointer", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "إظهار المدينة والموقع الحالي" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "input",
                  {
                    type: "checkbox",
                    checked: showLocation,
                    onChange: (e) => setShowLocation(e.target.checked),
                    className: "w-4 h-4 rounded accent-accent"
                  }
                )
              ] })
            ] })
          ] }),
          alarmKey === "readingPortion" && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-4", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1.5", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "block text-xs font-bold text-text-secondary", children: "موعد التذكير اليومي:" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "input",
                {
                  type: "time",
                  value: readingTime,
                  onChange: (e) => setReadingTime(e.target.value),
                  className: "w-full min-h-11 px-4 py-2.5 rounded-[var(--radius-row)] border border-line bg-surface-raised text-text-primary font-bold tabular-nums focus:outline-none focus:ring-2 focus:ring-accent/40"
                }
              )
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1.5", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "block text-xs font-bold text-text-secondary", children: "الهدف اليومي (عدد الصفحات):" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex items-center gap-2 flex-wrap", children: [1, 2, 4, 10, 20].map((pages) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
                "button",
                {
                  type: "button",
                  onClick: () => setReadingPages(pages),
                  className: `flex-1 min-h-10 py-2 px-2 rounded-[var(--radius-row)] text-xs font-black border transition-colors cursor-pointer tabular-nums whitespace-nowrap ${readingPages === pages ? "bg-accent text-white border-accent" : "bg-surface-raised border-line text-text-secondary hover:border-accent/40"}`,
                  children: [
                    toArabicNumbers(pages),
                    " ",
                    pages === 1 ? "صفحة" : pages === 2 ? "صفحتان" : "صفحات"
                  ]
                },
                pages
              )) })
            ] })
          ] }),
          alarmKey === "listeningPortion" && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-4", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1.5", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "block text-xs font-bold text-text-secondary", children: "موعد التذكير اليومي:" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "input",
                {
                  type: "time",
                  value: listeningTime,
                  onChange: (e) => setListeningTime(e.target.value),
                  className: "w-full min-h-11 px-4 py-2.5 rounded-[var(--radius-row)] border border-line bg-surface-raised text-text-primary font-bold tabular-nums focus:outline-none focus:ring-2 focus:ring-accent/40"
                }
              )
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1.5", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "block text-xs font-bold text-text-secondary", children: "عدد الآيات لكل ورد:" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex items-center gap-2", children: [3, 5, 7, 10].map((v) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
                "button",
                {
                  type: "button",
                  onClick: () => setListeningVerses(v),
                  className: `flex-1 min-h-10 py-2 rounded-[var(--radius-row)] text-xs font-black border transition-colors cursor-pointer tabular-nums ${listeningVerses === v ? "bg-accent text-white border-accent" : "bg-surface-raised border-line text-text-secondary hover:border-accent/40"}`,
                  children: [
                    toArabicNumbers(v),
                    " آيات"
                  ]
                },
                v
              )) })
            ] })
          ] }),
          alarmKey !== "ongoingPrayerBar" && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-3.5 bg-surface-raised rounded-[var(--radius-row)] border border-line flex items-center justify-between text-xs font-bold text-text-primary", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(Volume2, { className: "w-4 h-4 text-accent-text shrink-0" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "تشغيل النغمة الصوتية للإشعار" })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              ToggleSwitch,
              {
                checked: soundEnabled,
                onChange: setSoundEnabled,
                ariaLabel: "تشغيل النغمة الصوتية للإشعار"
              }
            )
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "shrink-0 p-4 sm:p-5 border-t border-line bg-surface-raised flex items-center justify-end gap-2", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "button",
            {
              type: "button",
              onClick: handleClose,
              className: "min-h-10 px-4 py-2 rounded-[var(--radius-row)] text-xs font-black text-text-secondary hover:bg-surface-card transition-colors cursor-pointer",
              children: "إلغاء"
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "button",
            {
              type: "submit",
              form: "system-alarm-form",
              className: "min-h-11 inline-flex items-center gap-1.5 px-5 py-2 rounded-[var(--radius-row)] text-xs font-black bg-accent hover:bg-accent/90 text-white transition-colors cursor-pointer whitespace-nowrap",
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(Check, { className: "w-4 h-4" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "حفظ التعديلات" })
              ]
            }
          )
        ] })
      ]
    }
  ) });
}
function filterUserVisibleAlarms(alarms) {
  if (!Array.isArray(alarms)) return [];
  return alarms.filter((a) => !isDiagAlarmId(a == null ? void 0 : a.id));
}
function WorshipAlarms({
  settings,
  setSettings,
  customAlarms,
  setCustomAlarms,
  alerts: _alerts,
  setAlerts: _setAlerts,
  audioVolume,
  setAudioVolume
}) {
  const isNative = Capacitor.isNativePlatform();
  const [notificationPermission, setNotificationPermission] = reactExports.useState("default");
  const [isModalOpen, setIsModalOpen] = reactExports.useState(false);
  const [selectedAlarm, setSelectedAlarm] = reactExports.useState(null);
  const [showVolumeSlider, setShowVolumeSlider] = reactExports.useState(false);
  const [infoMessage, setInfoMessage] = reactExports.useState(null);
  const visibleAlarms = reactExports.useMemo(() => filterUserVisibleAlarms(customAlarms), [customAlarms]);
  const [pushSettings, setPushSettings] = reactExports.useState(() => getPushSettings());
  const [smartSettings, setSmartSettings] = reactExports.useState(() => getSmartNotificationsSettings());
  const [selectedSystemKey, setSelectedSystemKey] = reactExports.useState(null);
  const [isSystemModalOpen, setIsSystemModalOpen] = reactExports.useState(false);
  const [alarmToDelete, setAlarmToDelete] = reactExports.useState(null);
  const [showRestoreConfirm, setShowRestoreConfirm] = reactExports.useState(false);
  const [showDiagnostics, setShowDiagnostics] = reactExports.useState(false);
  reactExports.useEffect(() => {
    if (isNative) return;
    if ("Notification" in window) {
      setNotificationPermission(Notification.permission);
    }
  }, [isNative]);
  reactExports.useEffect(() => {
    const handlePushChanged = (e) => {
      const detail = e.detail;
      if (detail && typeof detail === "object") {
        const { changedKey, ...rest } = detail;
        setPushSettings((prev) => ({ ...prev, ...rest }));
      } else {
        setPushSettings(getPushSettings());
      }
    };
    const handleSmartChanged = (e) => {
      const detail = e.detail;
      if (detail) setSmartSettings(detail);
      else setSmartSettings(getSmartNotificationsSettings());
    };
    window.addEventListener("push-settings-changed", handlePushChanged);
    window.addEventListener("smart-notifications-settings-changed", handleSmartChanged);
    return () => {
      window.removeEventListener("push-settings-changed", handlePushChanged);
      window.removeEventListener("smart-notifications-settings-changed", handleSmartChanged);
    };
  }, []);
  const handleRequestPermission = async () => {
    if (isNative) {
      try {
        const granted = await requestNotificationPermission();
        setNotificationPermission(granted ? "granted" : "denied");
      } catch (e) {
        console.warn("Native notification request error:", e);
      }
      return;
    }
    if (!("Notification" in window)) {
      setInfoMessage("الإشعارات المباشرة غير مدعومة في متصفحك الحالي، سيتم الاعتماد على الصوت والتنبيه المرئي داخل التطبيق.");
      return;
    }
    try {
      const result = await Notification.requestPermission();
      setNotificationPermission(result);
      if (result === "granted") {
        showAppNotification("تطبيق هِمَّتِي", {
          body: "تم تفعيل التنبيهات بنجاح. ستصلك التذكيرات في مواقيتها المحددة بإذن الله.",
          icon: "/icon-192.png",
          dir: "rtl"
        }).catch(() => {
        });
      }
    } catch (err) {
      console.error("Permission request failed:", err);
    }
  };
  const handleToggleAlarm = (id, enabled) => {
    setCustomAlarms((prev) => {
      const next = prev.map((a) => a.id === id ? { ...a, enabled } : a);
      safeSetItem("salah_custom_alarms", JSON.stringify(next));
      window.dispatchEvent(new CustomEvent("custom-alarms-changed", { detail: next }));
      return next;
    });
    if (id === "alarm_before_salah") {
      const updated = { ...pushSettings, prayerPreAlert: enabled };
      setPushSettings(updated);
      savePushSettings(updated);
      if (!enabled && isNative) {
        cancelNativeAlarm({ alarmId: "prealert" }).catch(() => {
        });
      }
    } else if (id === "alarm_after_salah") {
      const updated = { ...pushSettings, prayerPostAlert: enabled };
      setPushSettings(updated);
      savePushSettings(updated);
      if (!enabled && isNative) {
        cancelNativeAlarm({ alarmId: "postalert" }).catch(() => {
        });
      }
    } else if (id === "alarm_morning_adhkar") {
      const updated = { ...pushSettings, adhkarMorning: enabled };
      setPushSettings(updated);
      savePushSettings(updated);
    } else if (id === "alarm_evening_adhkar") {
      const updated = { ...pushSettings, adhkarEvening: enabled };
      setPushSettings(updated);
      savePushSettings(updated);
    }
  };
  const handleOpenAddModal = () => {
    setSelectedAlarm(null);
    setIsModalOpen(true);
  };
  const handleOpenEditModal = (alarm) => {
    setSelectedAlarm(alarm);
    setIsModalOpen(true);
  };
  const handleSaveAlarm = (savedAlarm) => {
    setCustomAlarms((prev) => {
      const exists = prev.some((a) => a.id === savedAlarm.id);
      const next = exists ? prev.map((a) => a.id === savedAlarm.id ? savedAlarm : a) : [...prev, savedAlarm];
      safeSetItem("salah_custom_alarms", JSON.stringify(next));
      window.dispatchEvent(new CustomEvent("custom-alarms-changed", { detail: next }));
      return next;
    });
    if (savedAlarm.id === "alarm_morning_adhkar") {
      const updated = {
        ...pushSettings,
        adhkarMorning: savedAlarm.enabled,
        morningTime: savedAlarm.time || pushSettings.morningTime
      };
      setPushSettings(updated);
      savePushSettings(updated);
    } else if (savedAlarm.id === "alarm_evening_adhkar") {
      const updated = {
        ...pushSettings,
        adhkarEvening: savedAlarm.enabled,
        eveningTime: savedAlarm.time || pushSettings.eveningTime
      };
      setPushSettings(updated);
      savePushSettings(updated);
    }
  };
  const handleToggleSystemAlarm = (key, enabled) => {
    if (key === "ongoingPrayerBar") {
      const updated2 = {
        ...smartSettings,
        ongoingPrayerBar: { ...smartSettings.ongoingPrayerBar, enabled }
      };
      setSmartSettings(updated2);
      saveSmartNotificationsSettings(updated2);
      if (!enabled && isNative && AthanAlarm.updateOngoingPrayerNotification) {
        AthanAlarm.updateOngoingPrayerNotification({ enabled: false }).catch(() => {
        });
      }
      return;
    }
    if (key === "readingPortion") {
      const updated2 = {
        ...smartSettings,
        readingPortion: { ...smartSettings.readingPortion, enabled }
      };
      setSmartSettings(updated2);
      saveSmartNotificationsSettings(updated2);
      return;
    }
    if (key === "listeningPortion") {
      const updated2 = {
        ...smartSettings,
        listeningPortion: { ...smartSettings.listeningPortion, enabled }
      };
      setSmartSettings(updated2);
      saveSmartNotificationsSettings(updated2);
      return;
    }
    const updated = { ...pushSettings, [key]: enabled };
    setPushSettings(updated);
    savePushSettings(updated);
    if (!enabled && isNative) {
      if (key !== "prayerAthan") {
        cancelNativeAlarm({ alarmId: key }).catch(() => {
        });
      }
    }
    if (key === "prayerAthan") {
      applyPrayerAthanToggle("prayerAthan", enabled, {
        saveAppSettings: setSettings
      }).catch((err) => {
        console.warn("[WorshipAlarms] applyPrayerAthanToggle failed:", err);
      });
    }
    if (key === "adhkarMorning") {
      setCustomAlarms((prev) => {
        if (!prev.some((a) => a.id === "alarm_morning_adhkar")) return prev;
        const next = prev.map((a) => a.id === "alarm_morning_adhkar" ? { ...a, enabled } : a);
        safeSetItem("salah_custom_alarms", JSON.stringify(next));
        window.dispatchEvent(new CustomEvent("custom-alarms-changed", { detail: next }));
        return next;
      });
    } else if (key === "adhkarEvening") {
      setCustomAlarms((prev) => {
        if (!prev.some((a) => a.id === "alarm_evening_adhkar")) return prev;
        const next = prev.map((a) => a.id === "alarm_evening_adhkar" ? { ...a, enabled } : a);
        safeSetItem("salah_custom_alarms", JSON.stringify(next));
        window.dispatchEvent(new CustomEvent("custom-alarms-changed", { detail: next }));
        return next;
      });
    }
  };
  const handleOpenSystemEditModal = (key) => {
    setSelectedSystemKey(key);
    setIsSystemModalOpen(true);
  };
  const promptDeleteAlarm = (id) => {
    const target = customAlarms.find((a) => a.id === id);
    if (target) {
      setAlarmToDelete(target);
    }
  };
  const confirmDeleteAlarm = () => {
    if (alarmToDelete) {
      setCustomAlarms((prev) => {
        const next = prev.filter((a) => a.id !== alarmToDelete.id);
        safeSetItem("salah_custom_alarms", JSON.stringify(next));
        window.dispatchEvent(new CustomEvent("custom-alarms-changed", { detail: next }));
        return next;
      });
      setAlarmToDelete(null);
    }
  };
  const handleRestoreDefaults = () => {
    setCustomAlarms(DEFAULT_WORSHIP_ALARMS);
    safeSetItem("salah_custom_alarms", JSON.stringify(DEFAULT_WORSHIP_ALARMS));
    window.dispatchEvent(new CustomEvent("custom-alarms-changed", { detail: DEFAULT_WORSHIP_ALARMS }));
    setShowRestoreConfirm(false);
  };
  const enabledCount = customAlarms.filter((a) => a.enabled).length;
  const hasMorningAdhkarCustom = customAlarms.some((a) => a.id === "alarm_morning_adhkar");
  const hasEveningAdhkarCustom = customAlarms.some((a) => a.id === "alarm_evening_adhkar");
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "pb-16 max-w-4xl mx-auto space-y-4 text-right", dir: "rtl", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      AlarmHeader,
      {
        enabledCount,
        totalCount: customAlarms.length,
        audioVolume,
        setAudioVolume,
        showVolumeSlider,
        setShowVolumeSlider,
        onOpenAddModal: handleOpenAddModal,
        onOpenDiagnostics: () => setShowDiagnostics(true)
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      AlarmPermissionBanner,
      {
        permission: notificationPermission,
        onRequestPermission: handleRequestPermission
      }
    ),
    infoMessage && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-3.5 bg-surface-card border border-line text-text-secondary text-xs font-bold rounded-[var(--radius-row)] flex justify-between items-center gap-3", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: infoMessage }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        "button",
        {
          type: "button",
          onClick: () => setInfoMessage(null),
          "aria-label": "إغلاق الرسالة",
          className: "p-1 rounded-lg text-text-muted hover:text-text-primary cursor-pointer",
          children: /* @__PURE__ */ jsxRuntimeExports.jsx(X, { className: "w-4 h-4" })
        }
      )
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-2.5", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between px-1", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "text-sm font-black text-text-primary", children: "المنبهات المخصصة والعبادات" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-[11px] font-bold text-text-muted tabular-nums", children: [
          toArabicNumbers(visibleAlarms.length),
          " منبه"
        ] })
      ] }),
      visibleAlarms.length > 0 ? visibleAlarms.map((alarm) => /* @__PURE__ */ jsxRuntimeExports.jsx(
        AlarmCard,
        {
          alarm,
          onToggle: handleToggleAlarm,
          onEdit: handleOpenEditModal,
          onDelete: promptDeleteAlarm
        },
        alarm.id
      )) : /* @__PURE__ */ jsxRuntimeExports.jsx(
        AlarmEmptyState,
        {
          onOpenAddModal: handleOpenAddModal,
          onRestoreDefaults: () => setShowRestoreConfirm(true)
        }
      )
    ] }),
    visibleAlarms.length > 0 && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between pt-1 px-1 text-xs font-bold text-text-muted flex-wrap gap-2", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "انقر على أي منبه لتعديل موعده، نغمته، أو الصلوات المرتبطة به." }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "button",
        {
          type: "button",
          onClick: () => setShowRestoreConfirm(true),
          className: "inline-flex items-center gap-1 hover:text-accent-text transition-colors cursor-pointer",
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(RotateCcw, { className: "w-3.5 h-3.5" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "استعادة التنبيهات الافتراضية" })
          ]
        }
      )
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "pt-4 border-t border-line space-y-2.5", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex items-center justify-between px-1", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("h3", { className: "text-sm sm:text-base font-black text-text-primary flex items-center gap-1.5", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(ShieldCheck, { className: "w-4 h-4 text-accent-text" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "تنبيهات النظام والإشعارات الذكية" })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-[11px] font-medium text-text-muted", children: "تنبيهات وإشعارات الخلفية المدمجة مع تحكم كامل وإمكانية تخصيص المواعيد" })
      ] }) }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-2.5", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          SystemAlarmCard,
          {
            alarmKey: "prayerAthan",
            title: "أذان الصلوات الخمس",
            timingDesc: "عند دخول وقت الصلاة تماماً",
            enabled: pushSettings.prayerAthan,
            isDefault: pushSettings.prayerAthan === DEFAULT_PUSH_SETTINGS.prayerAthan,
            onToggle: handleToggleSystemAlarm,
            onEdit: handleOpenSystemEditModal
          }
        ),
        !hasMorningAdhkarCustom && /* @__PURE__ */ jsxRuntimeExports.jsx(
          SystemAlarmCard,
          {
            alarmKey: "adhkarMorning",
            title: "أذكار الصباح",
            timingDesc: `يومياً الساعة ${toArabicNumbers(pushSettings.morningTime || "07:00")}`,
            enabled: pushSettings.adhkarMorning,
            isDefault: pushSettings.adhkarMorning === DEFAULT_PUSH_SETTINGS.adhkarMorning && pushSettings.morningTime === DEFAULT_PUSH_SETTINGS.morningTime,
            onToggle: handleToggleSystemAlarm,
            onEdit: handleOpenSystemEditModal
          }
        ),
        !hasEveningAdhkarCustom && /* @__PURE__ */ jsxRuntimeExports.jsx(
          SystemAlarmCard,
          {
            alarmKey: "adhkarEvening",
            title: "أذكار المساء",
            timingDesc: `يومياً الساعة ${toArabicNumbers(pushSettings.eveningTime || "16:30")}`,
            enabled: pushSettings.adhkarEvening,
            isDefault: pushSettings.adhkarEvening === DEFAULT_PUSH_SETTINGS.adhkarEvening && pushSettings.eveningTime === DEFAULT_PUSH_SETTINGS.eveningTime,
            onToggle: handleToggleSystemAlarm,
            onEdit: handleOpenSystemEditModal
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          SystemAlarmCard,
          {
            alarmKey: "adhkarPeriodic",
            title: "تذكير دوري بالأذكار والتسبيح",
            timingDesc: `كل ${toArabicNumbers(pushSettings.periodicIntervalHours || 2)} ساعات`,
            enabled: pushSettings.adhkarPeriodic,
            isDefault: pushSettings.adhkarPeriodic === DEFAULT_PUSH_SETTINGS.adhkarPeriodic && pushSettings.periodicIntervalHours === DEFAULT_PUSH_SETTINGS.periodicIntervalHours,
            onToggle: handleToggleSystemAlarm,
            onEdit: handleOpenSystemEditModal
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          SystemAlarmCard,
          {
            alarmKey: "fridayKahf",
            title: "سورة الكهف والصلاة على النبي ﷺ (الجمعة)",
            timingDesc: "كل يوم جمعة بعد شروق الشمس",
            enabled: pushSettings.fridayKahf,
            isDefault: pushSettings.fridayKahf === DEFAULT_PUSH_SETTINGS.fridayKahf,
            onToggle: handleToggleSystemAlarm,
            onEdit: handleOpenSystemEditModal
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          SystemAlarmCard,
          {
            alarmKey: "sleepAdhkar",
            title: "أذكار النوم وسورة الملك",
            timingDesc: `يومياً الساعة ${toArabicNumbers(pushSettings.sleepTime || "22:30")}`,
            enabled: pushSettings.sleepAdhkar,
            isDefault: pushSettings.sleepAdhkar === DEFAULT_PUSH_SETTINGS.sleepAdhkar && pushSettings.sleepTime === DEFAULT_PUSH_SETTINGS.sleepTime,
            onToggle: handleToggleSystemAlarm,
            onEdit: handleOpenSystemEditModal
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          SystemAlarmCard,
          {
            alarmKey: "quietHours",
            title: "ساعات الهدوء وكتم الإشعارات",
            timingDesc: `من ${toArabicNumbers(pushSettings.quietStart || "23:00")} إلى ${toArabicNumbers(pushSettings.quietEnd || "04:30")}`,
            enabled: pushSettings.quietHours,
            isDefault: pushSettings.quietHours === DEFAULT_PUSH_SETTINGS.quietHours && pushSettings.quietStart === DEFAULT_PUSH_SETTINGS.quietStart && pushSettings.quietEnd === DEFAULT_PUSH_SETTINGS.quietEnd,
            onToggle: handleToggleSystemAlarm,
            onEdit: handleOpenSystemEditModal
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          SystemAlarmCard,
          {
            alarmKey: "ongoingPrayerBar",
            title: "الإشعار الدائم لشريط الصلاة (Ongoing Bar)",
            timingDesc: "عد تنازلي مستمر ومثبت في شريط الإشعارات",
            enabled: smartSettings.ongoingPrayerBar.enabled,
            isDefault: smartSettings.ongoingPrayerBar.enabled === DEFAULT_SMART_NOTIFICATIONS_SETTINGS.ongoingPrayerBar.enabled,
            onToggle: handleToggleSystemAlarm,
            onEdit: handleOpenSystemEditModal
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          SystemAlarmCard,
          {
            alarmKey: "readingPortion",
            title: "ورد قراءة القرآن الكريم",
            timingDesc: `يومياً الساعة ${toArabicNumbers(smartSettings.readingPortion.scheduledTime || "17:00")} (هدف ${toArabicNumbers(smartSettings.readingPortion.dailyPagesGoal || 2)} صفحات)`,
            enabled: smartSettings.readingPortion.enabled,
            isDefault: smartSettings.readingPortion.enabled === DEFAULT_SMART_NOTIFICATIONS_SETTINGS.readingPortion.enabled && smartSettings.readingPortion.scheduledTime === DEFAULT_SMART_NOTIFICATIONS_SETTINGS.readingPortion.scheduledTime,
            onToggle: handleToggleSystemAlarm,
            onEdit: handleOpenSystemEditModal
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          SystemAlarmCard,
          {
            alarmKey: "listeningPortion",
            title: "ورد استماع القرآن الكريم",
            timingDesc: `يومياً الساعة ${toArabicNumbers(smartSettings.listeningPortion.scheduledTime || "20:00")} (${toArabicNumbers(smartSettings.listeningPortion.versesPerPortion || 5)} آيات)`,
            enabled: smartSettings.listeningPortion.enabled,
            isDefault: smartSettings.listeningPortion.enabled === DEFAULT_SMART_NOTIFICATIONS_SETTINGS.listeningPortion.enabled && smartSettings.listeningPortion.scheduledTime === DEFAULT_SMART_NOTIFICATIONS_SETTINGS.listeningPortion.scheduledTime,
            onToggle: handleToggleSystemAlarm,
            onEdit: handleOpenSystemEditModal
          }
        )
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      AlarmEditModal,
      {
        isOpen: isModalOpen,
        alarm: selectedAlarm,
        onClose: () => setIsModalOpen(false),
        onSave: handleSaveAlarm,
        onDelete: promptDeleteAlarm,
        audioVolume
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      SystemAlarmEditModal,
      {
        isOpen: isSystemModalOpen,
        alarmKey: selectedSystemKey,
        onClose: () => {
          setIsSystemModalOpen(false);
          setSelectedSystemKey(null);
        },
        pushSettings,
        smartSettings,
        onSavePushSettings: (updated) => {
          setPushSettings(updated);
          savePushSettings(updated);
        },
        onSaveSmartSettings: (updated) => {
          setSmartSettings(updated);
          saveSmartNotificationsSettings(updated);
        }
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      AlarmDeleteConfirmModal,
      {
        alarmToDelete,
        onClose: () => setAlarmToDelete(null),
        onConfirm: confirmDeleteAlarm
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      AlarmRestoreConfirmModal,
      {
        isOpen: showRestoreConfirm,
        onClose: () => setShowRestoreConfirm(false),
        onConfirm: handleRestoreDefaults
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      AlarmDiagnosticsModal,
      {
        isOpen: showDiagnostics,
        onClose: () => setShowDiagnostics(false),
        settings
      }
    )
  ] });
}
export {
  WorshipAlarms as default,
  filterUserVisibleAlarms
};
