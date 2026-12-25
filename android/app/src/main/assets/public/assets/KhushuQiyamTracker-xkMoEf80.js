import { r as reactExports, j as jsxRuntimeExports, a as Sparkles, X, e as Moon, aH as Minus, P as Plus, l as CloudRain, bs as Wind, s as Check, z as Clock, B as Bell, c as Volume2, V as VolumeX, bt as Waves, F as Flame, Q as Star, J as CircleCheck, H as Heart, f as RotateCcw, K as Circle, L as Lightbulb, t as BookOpen, bu as Bookmark, a8 as Copy, ad as SlidersVertical, Z as Zap, w as Calendar, au as Award, az as Maximize2 } from "./vendor-core-QUfwNuuy.js";
import { a8 as parseTimeToMinutes, ap as getTimezoneOffsetForLocation, ab as calculatePrayerTimes, t as toArabicNumbers, c as safeGetJSON, h as safeGetItem, e as safeSetJSON, a as formatDateKey, k as safeSetItem, g as getHijriDate, ar as updateNafilah, au as trackFeatureCompletion } from "./index-xYdAOnAt.js";
import "./vendor-libs-DdQOCVbi.js";
import "./vendor-capacitor-yPE3jE13.js";
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
const KHUSHU_STEPS = [
  {
    id: "wudu",
    title: "إسباغ الوضوء والدعاء بعده",
    desc: "الوضوء بتمهل مع استحضار تساقط الذنوب مع قطرات الماء، وقراءة الذكر المأثور بعده.",
    category: "preparation",
    tip: "عن النبي ﷺ: «من توضأ فأحسن الوضوء خرجت خطايا جَسَدِهِ حَتَّى تَخْرُجَ مِنْ تَحْتِ أَظْفَارِهِ»."
  },
  {
    id: "mindset",
    title: "تفريغ الذهن وقطع المشتتات",
    desc: "إغلاق الهاتف والشواغل، واستحضار عظمة الوقوف بين يدي الخالق جل وعلا.",
    category: "preparation",
    tip: "تذكر أن الصلاة مناجاة خاصة بينك وبين الله، فاستحضر حياء القرب وطمأنينة الإقبال."
  },
  {
    id: "gaze",
    title: "حصر النظر في موضع السجود",
    desc: "تجنب الالتفات بالبصر أو الذهن، وتركيز العينين على مكان سجودك فقط.",
    category: "during",
    tip: "الالتفات في الصلاة اختلاس يختلسه الشيطان من صلاة العبد، فحافظ على جمع بصرك."
  },
  {
    id: "tranquility",
    title: "الطَّمَأْنِينَة الكاملة في الأركان",
    desc: "أن يرجع كل عظم إلى موضعه في الركوع والرفع والسجود دون عجلة أو نقر.",
    category: "during",
    tip: "قال ﷺ للمسيء صلاته: «ارْجِعْ فَصَلِّ فَإِنَّكَ لَمْ تُصَلِّ»، فالطمأنينة ركن أساسي لصحة الصلاة."
  },
  {
    id: "tadabbur",
    title: "ترتيل القرآن وتدبُّر معانيه",
    desc: "القراءة بتمهل (ورادداً مع الآيات) والاستعاذة عند آيات العذاب والمسألة عند الرحمة.",
    category: "during",
    tip: "كان النبي ﷺ إذا مر بآية فيها تسبيح سبَّح، وإذا مر بسؤال سأل، وإذا مر بتعوذ تعوَّذ."
  },
  {
    id: "shaitan_refuge",
    title: "الاستعاذة عند هجوم الوسواس",
    desc: "إذا هاجمك وسواس الصلاة (خنزب)، اتفل عن يسارك ثلاثاً واستعذ بالله بثبات.",
    category: "during",
    tip: "عثمان بن أبي العاص شكا للشيطان بالصلاة، فقال ﷺ: «ذاك شيطان يقال له خنزب، فإذا أحسسته فتعوذ بالله منه واتفل عن يسارك ثلاثاً»."
  },
  {
    id: "sujood_munajat",
    title: "الإطالة في السجود والمناجاة",
    desc: "أقرب ما يكون العبد من ربه وهو ساجد؛ فأكثروا فيه من الدعاء والابتهال.",
    category: "post",
    tip: "سل الله حاجتك في سجودك وأنت موقن بالإجابة، واستشعر قُربه القريب منك."
  }
];
const QIYAM_RECOMMENDED_SURAHS = [
  {
    id: "mulk",
    name: "سورة الملك",
    verses: 30,
    virtue: "المنجية من عذاب القبر، تُشفع لصاحبها حتى يُغفر له.",
    recommendation: "يُستحب قراءتها قبل النوم وفي ركعات القيام."
  },
  {
    id: "waqiah",
    name: "سورة الواقعة",
    verses: 96,
    virtue: "سورة الغنى والبركة، تنفي الفقر وتذكر بيوم القيامة.",
    recommendation: "تمنح القلب يقين الخشوع وتكتب بها من القانتين عند ضمها لأخرى."
  },
  {
    id: "yasin",
    name: "سورة يٰس",
    verses: 83,
    virtue: "قلب القرآن الكريـم، يقرأ بها لغفران الذنوب وتيسير الأمور.",
    recommendation: "ممتازة لركعات القيام الطويلة بتدبر وتأنٍّ."
  },
  {
    id: "muzzammil",
    name: "سورة المزمل",
    verses: 20,
    virtue: "سورة قيام الليل والتبتل، فيها أمر الله لنبيه بالقيام: ﴿قُمِ اللَّيْلَ إِلَّا قَلِيلًا﴾.",
    recommendation: "توقظ في الروح محبة الخلوة بالله ومناجاته."
  },
  {
    id: "sajdah",
    name: "سورة السجدة",
    verses: 30,
    virtue: "كان النبي ﷺ لا ينام حتى يقرأ ألم تنزيل السجدة وتبارك.",
    recommendation: "تتضمن سجَدة تلاوة تزيد العبد خضوعاً وخشوعاً."
  }
];
const QIYAM_DUAS = [
  {
    id: "istiftah_qiyam",
    title: "دعاء الاستفتاح في قيام الليل",
    category: "istiftah",
    arabic: "اللَّهُمَّ لَكَ الْحَمْدُ أَنْتَ نُورُ السَّمَاوَاتِ وَالأَرْضِ وَمَنْ فِيهِنَّ، وَلَكَ الْحَمْدُ أَنْتَ قَيِّمُ السَّمَاوَاتِ وَالأَرْضِ وَمَنْ فِيهِنَّ، وَلَكَ الْحَمْدُ أَنْتَ الْحَقُّ وَوَعْدُكَ الْحَقُّ، وَلِقَاؤُكَ حَقٌّ، وَالْجَنَّةُ حَقٌّ، وَالنَّارُ حَقٌّ، وَالنَّبِيُّونَ حَقٌّ، وَمُحَمَّدٌ ﷺ حَقٌّ، وَالسَّاعَةُ حَقٌّ...",
    source: "صحيح البخاري ومسلم - عن ابن عباس رضي الله عنهما"
  },
  {
    id: "qunut_witr",
    title: "دعاء القنوت المأثور في صلاة الوتر",
    category: "qunut",
    arabic: "اللَّهُمَّ اهْدِنِي فِيمَنْ هَدَيْتَ، وَعَافِنِي فِيمَنْ عَافَيْتَ، وَتَوَلَّنِي فِيمَنْ تَوَلَّيْتَ، وَبَارِكْ لِي فِيمَا أَعْطَيْتَ، وَقِنِي شَرَّ مَا قَضَيْتَ، فَإِنَّكَ تَقْضِي وَلا يُقْضَى عَلَيْكَ، إِنَّهُ لا يَذِلُّ مَنْ وَالَيْتَ، وَلا يَعِزُّ مَنْ عَادَيْتَ، تَبَارَكْتَ رَبَّنَا وَتَعَالَيْتَ.",
    source: "سنن أَبِي داود والترمذي - تعليم النبي ﷺ للحسن بن علي"
  },
  {
    id: "suhoor_istighfar",
    title: "أذكار واستغفار الأسحار (قبل الفجر)",
    category: "istighfar",
    arabic: "أَسْتَغْفِرُ اللَّهَ الْعَظِيمَ الَّذِي لاَ إِلَهَ إِلاَّ هُوَ الْحَيُّ الْقَيُّومُ وَأَتُوبُ إِلَيْهِ (وَبِالأَسْحَارِ هُمْ يَسْتَغْفِرُونَ).",
    source: "القرآن الكريم - سورة الذاريات"
  },
  {
    id: "sayyid_istighfar",
    title: "سيد الاستغفار المبارك",
    category: "istighfar",
    arabic: "اللَّهُمَّ أَنْتَ رَبِّي لاَ إِلَهَ إِلاَّ أَنْتَ، خَلَقْتَنِي وَأَنَا عَبْدُكَ، وَأَنَا عَلَى عَهْدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ، أَبُوءُ لَكَ بِنِعْمَتِكَ عَلَيَّ، وَأَبُوءُ بِذَنْبِي فَاغْفِرْ لِي فَإِنَّهُ لاَ يَغْفِرُ الذُّنُوبَ إِلاَّ أَنْتَ.",
    source: "صحيح البخاري"
  },
  {
    id: "munajat_night",
    title: "مناجاة الثلث الأخير من الليل",
    category: "munajat",
    arabic: "يَا رَبِّ، هَا أَنَا ذَا بَيْنَ يَدَيْكَ، عَبْدُكَ الْفَقِيرُ إِلَى رَحْمَتِكَ، أَتَيْتُكَ فِي ظُلْمَةِ اللَّيْلِ أَرْجُو نُورَ هِدَايَتِكَ، اللَّهُمَّ هَبْ لِي قَلْبًا خَاشِعًا، وَلِسَانًا ذَاكِرًا، وَيَقِينًا صَادِقًا، وَتَوْبَةً نَصُوحًا قَبْلَ الْمَوْتِ.",
    source: "من دعاء الصالحين في خلوة الليل"
  }
];
const QIYAM_HADITHS = [
  {
    id: "h1",
    text: "«أَفْضَلُ الصَّلاَةِ بَعْدَ الصَّلاَةِ الْمَكْتُوبَةِ صَلاَةُ اللَّيْلِ»",
    source: "صحيح مسلم",
    tag: "فضيلة عظيمة"
  },
  {
    id: "h2",
    text: "«مَنْ قَامَ بِعَشْرِ آيَاتٍ لَمْ يُكْتَبْ مِنَ الْغَافِلِينَ، وَمَنْ قَامَ بِمِائَةِ آيَةٍ كُتِبَ مِنَ الْقَانِتِينَ، وَمَنْ قَامَ بِأَلْفِ آيَةٍ كُتِبَ مِنَ الْمُقَنْطِرِينَ»",
    source: "سنن أبي داود (حديث صحيح)",
    tag: "مراتب القائمين"
  },
  {
    id: "h3",
    text: "«إِنَّ فِي اللَّيْلِ لَسَاعَةً لاَ يُوَافِقُهَا رَجُلٌ مُسْلِمٌ يَسْأَلُ اللَّهَ خَيْرًا مِنْ أَمْرِ الدُّنْيَا وَالآخِرَةِ إِلاَّ أَعْطَاهُ إِيَّاهُ وَذَلِكَ كُلَّ لَيْلَةٍ»",
    source: "صحيح مسلم",
    tag: "إجابة الدعاء"
  }
];
const QIYAM_PLANS = [
  {
    id: "quick_15",
    title: "خطة التهجد السريعة (١٥ دقيقة)",
    desc: "مناسبة لمن استيقظ قريباً من الفجر أو لديه مشغلة.",
    steps: [
      "ركعتان خفيفتان لقيام الليل بآيات قصيرة",
      "ركعة واحدة للوتر مع دعاء القنوت",
      "٥ دقائق استغفار ومناجاة بالسحر قبل الفجر"
    ]
  },
  {
    id: "balanced_30",
    title: "خطة التهجد المتوازنة (٣٠ دقيقة)",
    desc: "الخطة المثالية المتوسطة تجمع بين خشوع القراءة والدعاء.",
    steps: [
      "ركعتان افتتاحيتان خفيفتان",
      "٤ ركعات (مثنى مثنى) بقراءة تبارك أو يس أو الواقعة",
      "ركعة الوتر مع القنوت",
      "٧ دقائق استغفار ومناجاة الأسحار"
    ]
  },
  {
    id: "deep_60",
    title: "خطة المحراب المتبتل (٦٠ دقيقة)",
    desc: "لإطالة القيام والتدبر والمناجاة في ثلث الليل الآخر.",
    steps: [
      "ركعتان افتتاحيتان",
      "٨ ركعات بطوال السور وتدبر الآيات",
      "٣ ركعات شفع ووتر مع قنوت خاشع",
      "١٥ دقيقة دعاء وسجود واستغفار الأسحار"
    ]
  }
];
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
function useKhushuAudio() {
  const [activeAmbient, setActiveAmbient] = reactExports.useState("none");
  const audioCtxRef = reactExports.useRef(null);
  const soundNodesRef = reactExports.useRef(null);
  const stopAmbientAudio = () => {
    if (soundNodesRef.current) {
      try {
        soundNodesRef.current.gain.disconnect();
      } catch {
      }
      soundNodesRef.current = null;
    }
    if (audioCtxRef.current && audioCtxRef.current.state !== "closed") {
      try {
        audioCtxRef.current.close();
      } catch {
      }
      audioCtxRef.current = null;
    }
    setActiveAmbient("none");
  };
  const playAmbientAudio = (type) => {
    stopAmbientAudio();
    try {
      const AudioCtxClass = window.AudioContext || window.webkitAudioContext;
      const ctx = new AudioCtxClass();
      audioCtxRef.current = ctx;
      const bufferSize = ctx.sampleRate * 2;
      const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const output = noiseBuffer.getChannelData(0);
      if (type === "rain") {
        let lastOut = 0;
        for (let i = 0; i < bufferSize; i++) {
          const white = Math.random() * 2 - 1;
          output[i] = (lastOut + 0.02 * white) / 1.02;
          lastOut = output[i];
          output[i] *= 3.5;
        }
      } else if (type === "breeze") {
        for (let i = 0; i < bufferSize; i++) {
          output[i] = (Math.random() * 2 - 1) * 0.2;
        }
      } else {
        for (let i = 0; i < bufferSize; i++) {
          output[i] = (Math.random() * 2 - 1) * 0.35;
        }
      }
      const whiteNoise = ctx.createBufferSource();
      whiteNoise.buffer = noiseBuffer;
      whiteNoise.loop = true;
      const filter = ctx.createBiquadFilter();
      if (type === "rain") {
        filter.type = "lowpass";
        filter.frequency.value = 800;
      } else if (type === "breeze") {
        filter.type = "bandpass";
        filter.frequency.value = 400;
        filter.Q.value = 1;
      } else {
        filter.type = "lowpass";
        filter.frequency.value = 600;
      }
      const gain = ctx.createGain();
      gain.gain.value = 0.15;
      whiteNoise.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      whiteNoise.start(0);
      soundNodesRef.current = { source: whiteNoise, gain };
      setActiveAmbient(type);
    } catch (e) {
      console.error("Audio synth error:", e);
      setActiveAmbient("none");
    }
  };
  reactExports.useEffect(() => {
    return () => {
      stopAmbientAudio();
    };
  }, []);
  return {
    activeAmbient,
    playAmbientAudio,
    stopAmbientAudio
  };
}
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
function calculateNightThirds(currentTime, settings) {
  const getTimes = (d) => {
    const tzOffset = getTimezoneOffsetForLocation(d, settings.timezoneId);
    return calculatePrayerTimes(
      d,
      settings.latitude,
      settings.longitude,
      tzOffset,
      settings.calcMethod,
      settings.madhab,
      settings.prayerOffsets || {}
    );
  };
  const todayTimes = getTimes(currentTime);
  const tomorrow = new Date(currentTime);
  tomorrow.setDate(tomorrow.getDate() + 1);
  const tomorrowTimes = getTimes(tomorrow);
  const maghribMin = parseTimeToMinutes(todayTimes.Maghrib);
  const nextFajrMin = parseTimeToMinutes(tomorrowTimes.Fajr) + 24 * 60;
  const totalNightDurationMinutes = nextFajrMin - maghribMin;
  const oneThirdMinutes = Math.floor(totalNightDurationMinutes / 3);
  const halfNightMinutes = Math.floor(totalNightDurationMinutes / 2);
  const midnightTotalMinutes = (maghribMin + halfNightMinutes) % (24 * 60);
  const lastThirdStartTotalMinutes = (maghribMin + 2 * oneThirdMinutes) % (24 * 60);
  const formatMinToTime = (min) => {
    const h = Math.floor(min / 60);
    const m = min % 60;
    const period = h >= 12 ? "م" : "ص";
    const displayH = h % 12 === 0 ? 12 : h % 12;
    return `${toArabicNumbers(displayH)}:${toArabicNumbers(m.toString().padStart(2, "0"))} ${period}`;
  };
  const midnightStr = formatMinToTime(midnightTotalMinutes);
  const lastThirdStartStr = formatMinToTime(lastThirdStartTotalMinutes);
  const nowMinutes = currentTime.getHours() * 60 + currentTime.getMinutes();
  const isCurrentlyInLastThird = nowMinutes >= lastThirdStartTotalMinutes && nowMinutes < parseTimeToMinutes(todayTimes.Fajr) || lastThirdStartTotalMinutes > parseTimeToMinutes(todayTimes.Fajr) && (nowMinutes >= lastThirdStartTotalMinutes || nowMinutes < parseTimeToMinutes(todayTimes.Fajr));
  return {
    totalNightDurationMinutes,
    nightDurationHours: (totalNightDurationMinutes / 60).toFixed(1),
    midnightStr,
    lastThirdStartStr,
    isCurrentlyInLastThird,
    maghribStr: todayTimes.Maghrib,
    fajrStr: todayTimes.Fajr
  };
}
const KhushuFocusModeModal = ({
  isOpen,
  onClose,
  liveRakahCounter,
  setLiveRakahCounter,
  selectedFocusDua,
  setSelectedFocusDua,
  activeAmbient,
  playAmbientAudio,
  onSaveAndTransfer,
  witrRakahs
}) => {
  if (!isOpen) return null;
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(
    "div",
    {
      className: "fixed inset-0 z-50 bg-[#0b0f10]/98 backdrop-blur-xl text-[#f3f5f6] p-4 sm:p-8 flex flex-col justify-between overflow-y-auto",
      dir: "rtl",
      children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between border-b border-[#252e32] pb-4 max-w-2xl mx-auto w-full", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Sparkles, { className: "w-5 h-5 text-gold shrink-0" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "text-base font-black text-gold", children: "وضع الخلوة المتبتلة والتهجد المباشر" })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "button",
            {
              type: "button",
              onClick: onClose,
              "aria-label": "إغلاق وضع الخلوة والتهجد",
              className: "min-h-10 min-w-10 p-2 bg-[#14191b] hover:bg-[#1d2427] border border-[#252e32] text-[#f3f5f6] rounded-[var(--radius-row)] transition-colors cursor-pointer flex items-center justify-center",
              title: "إغلاق وضع الخلوة",
              children: /* @__PURE__ */ jsxRuntimeExports.jsx(X, { className: "w-5 h-5" })
            }
          )
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "my-auto max-w-2xl mx-auto w-full space-y-6 py-6 text-center", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "w-32 h-32 mx-auto rounded-full bg-[#14191b] border-2 border-accent/40 flex flex-col items-center justify-center space-y-1.5", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Moon, { className: "w-8 h-8 text-gold" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs font-black text-[#f3f5f6]", children: "بَيْنَ يَدَيِ اللَّهِ" })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-2", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("h4", { className: "text-lg font-black text-gold", children: "«واستشعر قرب السميع العليم في خلوتك»" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-[#a3adb3] font-medium max-w-md mx-auto leading-relaxed", children: "فرّغ قلبك من الشواغل، وصَلِّ ركعتين خفيفتين افتتاحاً ثم تبتل في محرابك مثنى مثنى." })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-4 bg-[#14191b] border border-[#252e32] rounded-[var(--radius-card)] max-w-md mx-auto space-y-3", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs font-extrabold text-info block", children: "عدّاد ركعات التهجد الحالية" }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-center gap-6", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "button",
                {
                  type: "button",
                  onClick: () => setLiveRakahCounter((prev) => Math.max(0, prev - 2)),
                  "aria-label": "إنقاص ركعتين من عداد التهجد الحالي",
                  className: "min-h-11 min-w-11 p-3 bg-[#1d2427] hover:bg-[#252e32] border border-[#252e32] rounded-[var(--radius-row)] text-[#f3f5f6] font-black transition-colors cursor-pointer flex items-center justify-center",
                  children: /* @__PURE__ */ jsxRuntimeExports.jsx(Minus, { className: "w-5 h-5" })
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-3xl font-black text-gold tabular-nums", children: [
                toArabicNumbers(liveRakahCounter),
                " ركعة"
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "button",
                {
                  type: "button",
                  onClick: () => setLiveRakahCounter((prev) => prev + 2),
                  "aria-label": "إضافة ركعتين إلى عداد التهجد الحالي",
                  className: "min-h-11 min-w-11 p-3 bg-gold hover:bg-gold/90 rounded-[var(--radius-row)] text-white font-black transition-colors cursor-pointer flex items-center justify-center",
                  children: /* @__PURE__ */ jsxRuntimeExports.jsx(Plus, { className: "w-5 h-5" })
                }
              )
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-[11px] text-[#8b969c] font-bold", children: "صلاة الليل مثنى مثنى (ركعتان ركعتان)" })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-4 bg-[#14191b] border border-[#252e32] rounded-[var(--radius-card)] text-right space-y-3", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs font-black text-accent block text-center", children: "دعاء ومناجاة حية للمحراب" }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-sm font-black text-[#f3f5f6] leading-relaxed text-center py-2", children: [
              "«",
              selectedFocusDua,
              "»"
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex justify-center gap-2 flex-wrap pt-1", children: QIYAM_DUAS.map((d) => /* @__PURE__ */ jsxRuntimeExports.jsx(
              "button",
              {
                type: "button",
                onClick: () => setSelectedFocusDua(d.arabic),
                className: `min-h-9 px-3 py-1.5 text-[11px] font-bold rounded-[var(--radius-row)] border transition-colors cursor-pointer ${selectedFocusDua === d.arabic ? "bg-accent text-white border-accent" : "bg-[#1d2427] text-[#a3adb3] border-[#252e32] hover:text-[#f3f5f6]"}`,
                children: d.title
              },
              d.id
            )) })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-center gap-3 pt-1", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs(
              "button",
              {
                type: "button",
                onClick: () => playAmbientAudio("rain"),
                className: `min-h-10 px-3.5 py-2 rounded-[var(--radius-row)] text-xs font-bold transition-colors cursor-pointer border flex items-center gap-1.5 ${activeAmbient === "rain" ? "bg-info text-white border-info" : "bg-[#14191b] text-[#a3adb3] border-[#252e32] hover:text-[#f3f5f6]"}`,
                children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(CloudRain, { className: "w-4 h-4 shrink-0" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "مطر خفيف" })
                ]
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsxs(
              "button",
              {
                type: "button",
                onClick: () => playAmbientAudio("breeze"),
                className: `min-h-10 px-3.5 py-2 rounded-[var(--radius-row)] text-xs font-bold transition-colors cursor-pointer border flex items-center gap-1.5 ${activeAmbient === "breeze" ? "bg-accent text-white border-accent" : "bg-[#14191b] text-[#a3adb3] border-[#252e32] hover:text-[#f3f5f6]"}`,
                children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(Wind, { className: "w-4 h-4 shrink-0" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "نسيم السحر" })
                ]
              }
            )
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "border-t border-[#252e32] pt-4 flex flex-wrap items-center justify-between gap-3 text-xs max-w-2xl mx-auto w-full", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[#a3adb3] font-bold", children: "تقبل الله طاعتك وقيامك" }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "button",
            {
              type: "button",
              onClick: () => {
                onSaveAndTransfer(liveRakahCounter, witrRakahs || 1);
                onClose();
              },
              className: "min-h-11 px-5 py-2.5 bg-accent hover:bg-accent/90 text-white font-black rounded-[var(--radius-row)] cursor-pointer transition-colors flex items-center gap-1.5 whitespace-nowrap",
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(Check, { className: "w-4 h-4 shrink-0" }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
                  "حفظ ونقل لركعات اليوم (",
                  toArabicNumbers(liveRakahCounter),
                  " ركعة)"
                ] })
              ]
            }
          )
        ] })
      ]
    }
  );
};
const KhushuNightCalculatorCard = ({
  nightCalc,
  activeAmbient,
  onAddTahajjudAlarm,
  onPlayAmbientAudio,
  onStopAmbientAudio
}) => {
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-surface-card rounded-[var(--radius-card)] p-4 sm:p-5 border border-line space-y-4", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-wrap items-center justify-between gap-2 border-b border-line pb-3", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2.5 min-w-0", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-10 h-10 rounded-[var(--radius-row)] bg-info/10 text-info border border-info/25 flex items-center justify-center shrink-0", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Clock, { className: "w-5 h-5" }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "text-sm font-black text-text-primary", children: "حاسبة ثلث الليل الآخر ومنتصف الليل الشرعي" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-[11px] text-text-muted font-semibold", children: "حساب دقيق لوقت النزول الإلهي وموعد إجابة الدعاء حسب موقعك الجغرافي" })
        ] })
      ] }),
      nightCalc.isCurrentlyInLastThird ? /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-xs font-black text-gold-text flex items-center gap-1 whitespace-nowrap shrink-0", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Sparkles, { className: "w-3.5 h-3.5 shrink-0" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "ثلث الليل الآن" })
      ] }) : /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[11px] font-bold text-info whitespace-nowrap shrink-0", children: "محسوب تلقائياً" })
    ] }),
    nightCalc.isCurrentlyInLastThird ? /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-4 bg-gold/10 border border-gold/30 rounded-[var(--radius-row)] space-y-1.5 text-center", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-xs font-black text-gold-text flex items-center justify-center gap-1.5", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Sparkles, { className: "w-4 h-4 shrink-0" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "أنت الآن في وقت ثلث الليل الآخر المبارك" })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-[11px] text-text-primary font-bold leading-relaxed", children: "«يَنْزِلُ رَبُّنَا تَبَارَك وَتَعَالَى كُلَّ لَيْلَةٍ إِلَى السَّمَاءِ الدُّنْيَا حِينَ يَبْقَى ثُلُثُ اللَّيْلِ الآخِرُ يَقُولُ: مَنْ يَدْعُونِي فَأَسْتَجِيبَ لَهُ؟ مَنْ يَسْأَلُنِي فَأُعْطِيَهُ؟ مَنْ يَسْتَغْفِرُنِي فَأَغْفِرَ لَهُ؟»" })
    ] }) : /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-3.5 bg-surface-raised border border-line rounded-[var(--radius-row)] flex items-center justify-between text-xs", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-bold text-text-secondary", children: "طول ليلة اليوم" }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "font-black text-info tabular-nums", children: [
        toArabicNumbers(nightCalc.nightDurationHours),
        " ساعة"
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-2 sm:grid-cols-4 gap-2 text-center", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-3 bg-surface-raised rounded-[var(--radius-row)] border border-line", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[11px] text-text-muted font-bold block mb-1", children: "غروب الشمس (المغرب)" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs font-black text-text-primary tabular-nums", children: toArabicNumbers(nightCalc.maghribStr || "") })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-3 bg-info/10 rounded-[var(--radius-row)] border border-info/25", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[11px] text-info font-bold block mb-1", children: "منتصف الليل الشرعي" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs font-black text-info tabular-nums", children: nightCalc.midnightStr })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-3 bg-gold/10 rounded-[var(--radius-row)] border border-gold/25", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[11px] text-gold-text font-black block mb-1", children: "بداية ثلث الليل الآخر" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs font-black text-gold-text tabular-nums", children: nightCalc.lastThirdStartStr })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-3 bg-surface-raised rounded-[var(--radius-row)] border border-line", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[11px] text-text-muted font-bold block mb-1", children: "أذان الفجر الصادق" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs font-black text-text-primary tabular-nums", children: toArabicNumbers(nightCalc.fajrStr || "") })
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "pt-3 border-t border-line space-y-2.5", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-xs font-black text-text-primary flex items-center gap-1.5", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Bell, { className: "w-4 h-4 text-gold-text shrink-0" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "ضبط منبه التهجد الذكي بنقرة واحدة" })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-1 sm:grid-cols-3 gap-2", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "button",
          {
            type: "button",
            onClick: () => onAddTahajjudAlarm(45, "٤٥ دقيقة قبل الفجر"),
            className: "min-h-11 py-2 px-3 bg-info/10 hover:bg-info/20 text-info text-xs font-bold rounded-[var(--radius-row)] border border-info/25 transition-colors cursor-pointer flex items-center justify-center gap-1.5 tabular-nums",
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(Clock, { className: "w-3.5 h-3.5 shrink-0" }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
                "قبل الفجر بـ ",
                toArabicNumbers(45),
                " دقيقة"
              ] })
            ]
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "button",
          {
            type: "button",
            onClick: () => onAddTahajjudAlarm(30, "٣٠ دقيقة قبل الفجر"),
            className: "min-h-11 py-2 px-3 bg-gold/10 hover:bg-gold/20 text-gold-text text-xs font-bold rounded-[var(--radius-row)] border border-gold/25 transition-colors cursor-pointer flex items-center justify-center gap-1.5 tabular-nums",
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(Clock, { className: "w-3.5 h-3.5 shrink-0" }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
                "قبل الفجر بـ ",
                toArabicNumbers(30),
                " دقيقة"
              ] })
            ]
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "button",
          {
            type: "button",
            onClick: () => onAddTahajjudAlarm(15, "١٥ دقيقة قبل الفجر"),
            className: "min-h-11 py-2 px-3 bg-accent/10 hover:bg-accent/20 text-accent-text text-xs font-bold rounded-[var(--radius-row)] border border-accent/25 transition-colors cursor-pointer flex items-center justify-center gap-1.5 tabular-nums",
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(Clock, { className: "w-3.5 h-3.5 shrink-0" }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
                "قبل الفجر بـ ",
                toArabicNumbers(15),
                " دقيقة"
              ] })
            ]
          }
        )
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "pt-3 border-t border-line space-y-2.5", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-xs font-black text-text-primary flex items-center gap-1.5", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Volume2, { className: "w-4 h-4 text-accent-text shrink-0" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "صوتيات خفيفة لخشوع التهجد (بدون إنترنت)" })
        ] }),
        activeAmbient !== "none" && /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "button",
          {
            type: "button",
            onClick: onStopAmbientAudio,
            className: "min-h-9 text-xs font-black text-danger bg-danger/10 px-3 py-1 rounded-[var(--radius-row)] border border-danger/25 flex items-center gap-1.5 cursor-pointer",
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(VolumeX, { className: "w-3.5 h-3.5 shrink-0" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "إيقاف الصوت" })
            ]
          }
        )
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-3 gap-2", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "button",
          {
            type: "button",
            onClick: () => onPlayAmbientAudio("rain"),
            className: `min-h-11 py-2 px-2 rounded-[var(--radius-row)] text-xs font-bold transition-colors cursor-pointer border flex items-center justify-center gap-1.5 ${activeAmbient === "rain" ? "bg-info text-white border-info" : "bg-surface-raised text-text-secondary border-line hover:text-text-primary"}`,
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(CloudRain, { className: "w-4 h-4 shrink-0" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "مطر خفيف" })
            ]
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "button",
          {
            type: "button",
            onClick: () => onPlayAmbientAudio("breeze"),
            className: `min-h-11 py-2 px-2 rounded-[var(--radius-row)] text-xs font-bold transition-colors cursor-pointer border flex items-center justify-center gap-1.5 ${activeAmbient === "breeze" ? "bg-accent text-white border-accent" : "bg-surface-raised text-text-secondary border-line hover:text-text-primary"}`,
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(Wind, { className: "w-4 h-4 shrink-0" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "نسيم السحر" })
            ]
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "button",
          {
            type: "button",
            onClick: () => onPlayAmbientAudio("stream"),
            className: `min-h-11 py-2 px-2 rounded-[var(--radius-row)] text-xs font-bold transition-colors cursor-pointer border flex items-center justify-center gap-1.5 ${activeAmbient === "stream" ? "bg-accent text-white border-accent" : "bg-surface-raised text-text-secondary border-line hover:text-text-primary"}`,
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(Waves, { className: "w-4 h-4 shrink-0" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "جداول الماء" })
            ]
          }
        )
      ] })
    ] })
  ] });
};
const KhushuDailyLogCard = ({
  qiyamDaysCount,
  qiyamRakahs,
  setQiyamRakahs,
  witrRakahs,
  setWitrRakahs,
  khushuRating,
  setKhushuRating,
  surahsRead,
  setSurahsRead,
  personalNotes,
  setPersonalNotes,
  onSaveQiyam
}) => {
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-surface-card rounded-[var(--radius-card)] p-4 sm:p-5 border border-line space-y-4", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-wrap items-center justify-between gap-2 border-b border-line pb-3", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2.5 min-w-0", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-10 h-10 rounded-[var(--radius-row)] bg-gold/10 text-gold-text border border-gold/25 flex items-center justify-center shrink-0", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Flame, { className: "w-5 h-5" }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "text-sm font-black text-text-primary", children: "تسجيل صلاة القيام والتهجد لليوم" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-[11px] text-text-muted font-semibold", children: "وثق ركعاتك، مستوى الخشوع، والآيات التي تلوتها في خلوة الليل" })
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-xs text-gold-text font-black tabular-nums whitespace-nowrap shrink-0", children: [
        toArabicNumbers(qiyamDaysCount),
        " ليلة في الشهر"
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-1 sm:grid-cols-2 gap-3", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-3.5 bg-surface-raised rounded-[var(--radius-row)] border border-line space-y-2.5", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex justify-between items-center", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs font-black text-text-primary", children: "عدد ركعات القيام والتهجد" }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-xs font-black text-info tabular-nums", children: [
            toArabicNumbers(qiyamRakahs),
            " ركعة"
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "grid grid-cols-5 gap-1.5 pt-1", children: [2, 4, 6, 8, 10].map((r) => /* @__PURE__ */ jsxRuntimeExports.jsx(
          "button",
          {
            type: "button",
            onClick: () => setQiyamRakahs(r),
            className: `min-h-10 py-1.5 text-xs font-black rounded-[var(--radius-row)] border transition-colors cursor-pointer tabular-nums ${qiyamRakahs === r ? "bg-info text-white border-info" : "bg-surface-card text-text-secondary border-line hover:text-text-primary"}`,
            children: toArabicNumbers(r)
          },
          r
        )) })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-3.5 bg-surface-raised rounded-[var(--radius-row)] border border-line space-y-2.5", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex justify-between items-center", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs font-black text-text-primary", children: "صلاة الشفع والوتر" }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-xs font-black text-gold-text tabular-nums", children: [
            toArabicNumbers(witrRakahs),
            " ركعات"
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "grid grid-cols-3 gap-1.5 pt-1", children: [1, 3, 5].map((r) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "button",
          {
            type: "button",
            onClick: () => setWitrRakahs(r),
            className: `min-h-10 py-1.5 text-xs font-black rounded-[var(--radius-row)] border transition-colors cursor-pointer tabular-nums ${witrRakahs === r ? "bg-gold text-white border-gold" : "bg-surface-card text-text-secondary border-line hover:text-text-primary"}`,
            children: [
              toArabicNumbers(r),
              " ",
              r === 1 ? "وتر" : "ركعات"
            ]
          },
          r
        )) })
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-3.5 bg-surface-raised rounded-[var(--radius-row)] border border-line space-y-2", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex justify-between items-center", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-xs font-black text-text-primary flex items-center gap-1.5", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Star, { className: "w-4 h-4 text-gold fill-gold shrink-0" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "تقييم الخشوع وحضور القلب في الصلاة" })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-xs font-extrabold text-gold-text tabular-nums", children: [
          toArabicNumbers(khushuRating),
          " / ٥"
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex items-center justify-center gap-2 py-1", children: [1, 2, 3, 4, 5].map((star) => /* @__PURE__ */ jsxRuntimeExports.jsx(
        "button",
        {
          type: "button",
          onClick: () => setKhushuRating(star),
          "aria-label": `تقييم مستوى الخشوع ${star} من 5 نجوم`,
          className: "min-h-11 min-w-11 p-2 rounded-[var(--radius-row)] hover:bg-surface-card transition-transform hover:scale-110 cursor-pointer flex items-center justify-center",
          title: `مستوى خشوع ${toArabicNumbers(star)}`,
          children: /* @__PURE__ */ jsxRuntimeExports.jsx(
            Star,
            {
              className: `w-6 h-6 ${star <= khushuRating ? "fill-gold text-gold" : "text-text-muted"}`
            }
          )
        },
        star
      )) })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-1 sm:grid-cols-2 gap-3", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1.5", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "text-[11px] text-text-secondary font-black block", children: "السور والآيات التي تلوتها" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "input",
          {
            type: "text",
            value: surahsRead,
            onChange: (e) => setSurahsRead(e.target.value),
            placeholder: "مثال: سورة البقرة، يٰس، الملك...",
            className: "w-full min-h-11 bg-surface-raised border border-line rounded-[var(--radius-row)] py-2 px-3 text-xs font-bold text-text-primary placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-accent"
          }
        )
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1.5", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "text-[11px] text-text-secondary font-black block", children: "خواطر ومناجاة خلوة الليل" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "input",
          {
            type: "text",
            value: personalNotes,
            onChange: (e) => setPersonalNotes(e.target.value),
            placeholder: "دعوات خاصة، استغفار، شكر...",
            className: "w-full min-h-11 bg-surface-raised border border-line rounded-[var(--radius-row)] py-2 px-3 text-xs font-bold text-text-primary placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-accent"
          }
        )
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs(
      "button",
      {
        type: "button",
        onClick: () => onSaveQiyam(qiyamRakahs, witrRakahs),
        className: "w-full min-h-11 py-3 px-4 bg-accent hover:bg-accent/90 text-white font-black text-xs rounded-[var(--radius-row)] transition-colors cursor-pointer flex items-center justify-center gap-2",
        children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(CircleCheck, { className: "w-4 h-4 shrink-0" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "حفظ سجل القيام والخشوع لليوم" })
        ]
      }
    )
  ] });
};
const KhushuGuidelinesCard = ({
  khushuResetMode,
  onModeChange,
  completedKhushuSteps,
  onResetKhushuSteps,
  stepCategoryFilter,
  setStepCategoryFilter,
  onToggleKhushuStep,
  selectedStepDetail,
  setSelectedStepDetail
}) => {
  const filteredSteps = stepCategoryFilter === "all" ? KHUSHU_STEPS : KHUSHU_STEPS.filter((s) => s.category === stepCategoryFilter);
  const categoryTabs = [
    { id: "all", label: `جميع الخطوات (${toArabicNumbers(KHUSHU_STEPS.length)})` },
    { id: "preparation", label: "قبل الصلاة (التهيئة)" },
    { id: "during", label: "أثناء الصلاة (الحضور)" },
    { id: "post", label: "بعد الصلاة (المناجاة)" }
  ];
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-surface-card rounded-[var(--radius-card)] p-4 sm:p-5 border border-line space-y-4", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-line pb-3", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2.5 min-w-0", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-9 h-9 rounded-[var(--radius-row)] bg-danger/10 border border-danger/25 flex items-center justify-center shrink-0", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Heart, { className: "w-4 h-4 text-danger" }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "text-sm font-black text-text-primary", children: "دليل تحقيق الخشوع وحضور القلب في الصلاة" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-[11px] text-text-muted font-medium", children: "خطوات وأسباب الخشوع المأثورة عن السلف الصالح لتذوق حلاوة الصلاة" })
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2 flex-wrap", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center bg-surface-raised p-1 rounded-[var(--radius-row)] border border-line text-[11px]", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "button",
            {
              type: "button",
              onClick: () => onModeChange("prayer"),
              className: `min-h-8 px-2.5 rounded-lg font-bold transition-colors cursor-pointer whitespace-nowrap ${khushuResetMode === "prayer" ? "bg-accent text-text-on-accent" : "text-text-secondary hover:text-text-primary"}`,
              children: "تصفير كل صلاة"
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "button",
            {
              type: "button",
              onClick: () => onModeChange("daily"),
              className: `min-h-8 px-2.5 rounded-lg font-bold transition-colors cursor-pointer whitespace-nowrap ${khushuResetMode === "daily" ? "bg-accent text-text-on-accent" : "text-text-secondary hover:text-text-primary"}`,
              children: "تصفير يومي"
            }
          )
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-xs font-black tabular-nums text-accent-text whitespace-nowrap px-1", children: [
          toArabicNumbers(completedKhushuSteps.size),
          " / ",
          toArabicNumbers(KHUSHU_STEPS.length)
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "button",
          {
            type: "button",
            onClick: onResetKhushuSteps,
            title: "تصفير القائمة الآن",
            className: "min-h-9 px-3 bg-surface-raised hover:bg-danger/10 text-text-secondary hover:text-danger rounded-[var(--radius-row)] text-[11px] font-bold border border-line transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 active:scale-[0.98]",
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(RotateCcw, { className: "w-3.5 h-3.5 shrink-0" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "تصفير" })
            ]
          }
        )
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex items-center gap-1.5 overflow-x-auto pb-1 text-xs font-bold", children: categoryTabs.map((tab) => {
      const active = stepCategoryFilter === tab.id;
      return /* @__PURE__ */ jsxRuntimeExports.jsx(
        "button",
        {
          type: "button",
          onClick: () => setStepCategoryFilter(tab.id),
          className: `min-h-9 px-3 rounded-[var(--radius-row)] transition-colors cursor-pointer shrink-0 whitespace-nowrap border ${active ? "bg-accent text-text-on-accent border-accent" : "bg-surface-raised text-text-secondary border-line hover:text-text-primary"}`,
          children: tab.label
        },
        tab.id
      );
    }) }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "space-y-2.5", children: filteredSteps.map((step) => {
      const isDone = completedKhushuSteps.has(step.id);
      const isExpanded = (selectedStepDetail == null ? void 0 : selectedStepDetail.id) === step.id;
      return /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "div",
        {
          className: `p-3.5 rounded-[var(--radius-row)] border text-right transition-colors space-y-2.5 ${isDone ? "bg-accent/10 border-accent/30 text-text-primary" : "bg-surface-raised border-line text-text-secondary hover:border-accent/30"}`,
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-start justify-between gap-3", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs(
                "button",
                {
                  type: "button",
                  onClick: () => onToggleKhushuStep(step.id),
                  className: "flex items-start gap-2.5 flex-1 cursor-pointer text-right min-h-10",
                  children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "mt-0.5 shrink-0", children: isDone ? /* @__PURE__ */ jsxRuntimeExports.jsx(CircleCheck, { className: "w-4 h-4 text-accent-text" }) : /* @__PURE__ */ jsxRuntimeExports.jsx(Circle, { className: "w-4 h-4 text-text-muted" }) }),
                    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-0.5 min-w-0", children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsx("h4", { className: `text-xs font-black ${isDone ? "line-through opacity-75 text-accent-text" : "text-text-primary"}`, children: step.title }),
                      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-[11px] text-text-muted font-medium leading-relaxed", children: step.desc })
                    ] })
                  ]
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsxs(
                "button",
                {
                  type: "button",
                  onClick: () => setSelectedStepDetail(isExpanded ? null : step),
                  className: "min-h-9 px-2.5 bg-surface-card border border-line text-accent-text hover:border-accent/40 rounded-[var(--radius-row)] text-[11px] font-bold shrink-0 whitespace-nowrap cursor-pointer flex items-center gap-1",
                  children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx(Lightbulb, { className: "w-3.5 h-3.5 shrink-0" }),
                    /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: isExpanded ? "إخفاء الفائدة" : "فائدة نبوية" })
                  ]
                }
              )
            ] }),
            isExpanded && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-3 bg-surface-card border border-line rounded-[var(--radius-row)] text-xs text-text-secondary font-medium leading-relaxed space-y-1", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "font-black text-gold-text flex items-center gap-1.5", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(Lightbulb, { className: "w-3.5 h-3.5 shrink-0" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "أصل السنة والدليل:" })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("p", { children: step.tip })
            ] })
          ]
        },
        step.id
      );
    }) })
  ] });
};
const KhushuSurahsCard = ({
  onAddSurahToReading
}) => {
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-surface-card rounded-[var(--radius-card)] p-4 sm:p-5 border border-line space-y-4", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2.5 border-b border-line pb-3", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-9 h-9 rounded-[var(--radius-row)] bg-info/10 border border-info/25 flex items-center justify-center shrink-0", children: /* @__PURE__ */ jsxRuntimeExports.jsx(BookOpen, { className: "w-4 h-4 text-info" }) }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "text-sm font-black text-text-primary", children: "سور وآيات كريمة لقيام الليل وتلاوة المحراب" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-[11px] text-text-muted font-medium", children: "مقترحات للسور المباركة التي يورث تدبرها الخشوع والطمأنينة في القيام" })
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3", children: QIYAM_RECOMMENDED_SURAHS.map((surah) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
      "div",
      {
        className: "p-4 bg-surface-raised rounded-[var(--radius-row)] border border-line space-y-2.5 flex flex-col justify-between",
        children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1.5", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between gap-2", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs font-black text-text-primary", children: surah.name }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-[11px] font-black tabular-nums text-info whitespace-nowrap shrink-0", children: [
                toArabicNumbers(surah.verses),
                " آية"
              ] })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-[11px] text-text-secondary font-medium leading-relaxed", children: surah.virtue })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "pt-2.5 border-t border-line flex items-center justify-between gap-2", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[11px] text-text-muted font-medium truncate", children: surah.recommendation }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs(
              "button",
              {
                type: "button",
                onClick: () => onAddSurahToReading(surah.name),
                className: "min-h-9 px-3 bg-accent hover:opacity-95 text-text-on-accent rounded-[var(--radius-row)] text-[11px] font-black cursor-pointer transition-opacity shrink-0 whitespace-nowrap flex items-center gap-1 active:scale-[0.98]",
                children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(Plus, { className: "w-3.5 h-3.5 shrink-0" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "إضافة للتلاوة" })
                ]
              }
            )
          ] })
        ]
      },
      surah.id
    )) })
  ] });
};
const FILTER_TABS = [
  { id: "all", label: "الكل" },
  { id: "istiftah", label: "الاستفتاح" },
  { id: "qunut", label: "القنوت" },
  { id: "istighfar", label: "الاستغفار" },
  { id: "munajat", label: "المناجاة" }
];
const KhushuDuasCard = ({
  duaCategoryFilter,
  setDuaCategoryFilter,
  copiedDuaId,
  onCopyDua
}) => {
  const filteredDuas = duaCategoryFilter === "all" ? QIYAM_DUAS : QIYAM_DUAS.filter((d) => d.category === duaCategoryFilter);
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-surface-card rounded-[var(--radius-card)] p-4 sm:p-5 border border-line space-y-4", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-line pb-3", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2.5 min-w-0", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-9 h-9 rounded-[var(--radius-row)] bg-info/10 border border-info/25 flex items-center justify-center shrink-0", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Bookmark, { className: "w-4 h-4 text-info" }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "text-sm font-black text-text-primary", children: "أدعية ومناجاة قيام الليل والوتر والأسحار" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-[11px] text-text-muted font-medium", children: "الأدعية المأثورة للتهجد والقنوت والاستغفار في السحر" })
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex items-center gap-1.5 overflow-x-auto pb-0.5 text-xs font-bold", children: FILTER_TABS.map((tab) => {
        const active = duaCategoryFilter === tab.id;
        return /* @__PURE__ */ jsxRuntimeExports.jsx(
          "button",
          {
            type: "button",
            onClick: () => setDuaCategoryFilter(tab.id),
            className: `min-h-9 px-3 rounded-[var(--radius-row)] transition-colors cursor-pointer shrink-0 whitespace-nowrap border ${active ? "bg-accent text-text-on-accent border-accent" : "bg-surface-raised text-text-secondary border-line hover:text-text-primary"}`,
            children: tab.label
          },
          tab.id
        );
      }) })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "space-y-3", children: filteredDuas.map((dua) => {
      const isCopied = copiedDuaId === dua.id;
      return /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "div",
        {
          className: "p-4 bg-surface-raised rounded-[var(--radius-row)] border border-line space-y-2.5",
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between gap-2 border-b border-line pb-2", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs font-black text-text-primary", children: dua.title }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "button",
                {
                  type: "button",
                  onClick: () => onCopyDua(dua.id, dua.arabic),
                  className: "min-h-9 px-3 bg-surface-card text-text-secondary hover:text-accent-text text-[11px] font-bold rounded-[var(--radius-row)] border border-line transition-colors cursor-pointer flex items-center gap-1.5 shrink-0 whitespace-nowrap active:scale-[0.98]",
                  children: isCopied ? /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx(Check, { className: "w-3.5 h-3.5 text-accent-text shrink-0" }),
                    /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-accent-text font-black", children: "تم النسخ" })
                  ] }) : /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx(Copy, { className: "w-3.5 h-3.5 shrink-0" }),
                    /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "نسخ الدعاء" })
                  ] })
                }
              )
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-xs sm:text-sm font-bold text-text-primary leading-relaxed font-serif py-1", children: [
              "«",
              dua.arabic,
              "»"
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-[11px] text-text-muted font-medium block", children: [
              "المصدر: ",
              dua.source
            ] })
          ]
        },
        dua.id
      );
    }) })
  ] });
};
const KhushuGuidesAndJournal = ({
  onSelectPlan,
  qiyamJournalHistory
}) => {
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-surface-card rounded-[var(--radius-card)] p-4 sm:p-5 border border-line space-y-4", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2.5 border-b border-line pb-3", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-9 h-9 rounded-[var(--radius-row)] bg-accent/10 border border-accent/25 flex items-center justify-center shrink-0", children: /* @__PURE__ */ jsxRuntimeExports.jsx(SlidersVertical, { className: "w-4 h-4 text-accent-text" }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "text-sm font-black text-text-primary", children: "مولّد جدول وبرنامج التهجد حسب الوقت المتاح" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-[11px] text-text-muted font-medium", children: "اختر الوقت المتاح لديك ليعرض لك التطبيق برنامجاً عملياً متكاملاً" })
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "grid grid-cols-1 md:grid-cols-3 gap-3", children: QIYAM_PLANS.map((plan) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "div",
        {
          className: "p-4 bg-surface-raised rounded-[var(--radius-row)] border border-line space-y-2.5 flex flex-col justify-between hover:border-accent/40 transition-colors",
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1.5", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs font-black text-accent-text block", children: plan.title }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-[11px] text-text-muted font-medium leading-relaxed", children: plan.desc }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "pt-2 space-y-1.5 border-t border-line", children: plan.steps.map((st, i) => /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-start gap-2 text-[11px] font-bold text-text-secondary", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-accent-text font-mono", children: "•" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: st })
              ] }, i)) })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs(
              "button",
              {
                type: "button",
                onClick: () => onSelectPlan(plan.title),
                className: "w-full min-h-10 mt-3 py-2 px-3 bg-accent/15 hover:bg-accent/25 text-accent-text rounded-[var(--radius-row)] text-xs font-black transition-colors cursor-pointer border border-accent/30 flex items-center justify-center gap-1.5 active:scale-[0.98]",
                children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(Zap, { className: "w-3.5 h-3.5 shrink-0" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "اعتماد هذه الخطة" })
                ]
              }
            )
          ]
        },
        plan.id
      )) })
    ] }),
    qiyamJournalHistory.length > 0 && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-surface-card rounded-[var(--radius-card)] p-4 sm:p-5 border border-line space-y-4", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between gap-2 border-b border-line pb-3", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2.5 min-w-0", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-9 h-9 rounded-[var(--radius-row)] bg-info/10 border border-info/25 flex items-center justify-center shrink-0", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Calendar, { className: "w-4 h-4 text-info" }) }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "text-sm font-black text-text-primary", children: "سجل الخواطر والمناجاة في قيام الليل" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-[11px] text-text-muted font-medium", children: "مراجعة سجلك وخواطرك الإيمانية في الخلوات السابقة" })
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-xs font-black text-info tabular-nums whitespace-nowrap shrink-0", children: [
          toArabicNumbers(qiyamJournalHistory.length),
          " ليلة موثقة"
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "grid grid-cols-1 md:grid-cols-2 gap-3", children: qiyamJournalHistory.slice(0, 6).map((entry, idx) => {
        const starCount = Math.max(0, Math.min(5, Number(entry.rating) || 0));
        return /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "div",
          {
            className: "p-3.5 bg-surface-raised rounded-[var(--radius-row)] border border-line space-y-2 text-xs",
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between border-b border-line pb-2", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-black text-text-primary tabular-nums", children: toArabicNumbers(entry.date) }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex items-center gap-0.5 text-gold-text", "aria-label": `التقييم ${toArabicNumbers(starCount)} من ٥`, children: Array.from({ length: starCount }).map((_, i) => /* @__PURE__ */ jsxRuntimeExports.jsx(Star, { className: "w-3.5 h-3.5 fill-current" }, i)) })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between text-[11px] font-bold text-text-secondary tabular-nums", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
                  "قيام: ",
                  toArabicNumbers(entry.rakahs),
                  " ركعة"
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
                  "وتر: ",
                  toArabicNumbers(entry.witrRakahs),
                  " ركعة"
                ] })
              ] }),
              entry.surahs && /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-[11px] font-bold text-accent-text", children: [
                "التلاوة: ",
                entry.surahs
              ] }),
              entry.notes && /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-[11px] font-medium text-text-primary bg-surface-card p-2.5 rounded-[var(--radius-row)] border border-line leading-relaxed", children: [
                "«",
                entry.notes,
                "»"
              ] })
            ]
          },
          idx
        );
      }) })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-surface-card rounded-[var(--radius-card)] p-4 sm:p-5 border border-line space-y-4", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2.5 border-b border-line pb-3", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-9 h-9 rounded-[var(--radius-row)] bg-gold/10 border border-gold/25 flex items-center justify-center shrink-0", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Award, { className: "w-4 h-4 text-gold-text" }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "text-sm font-black text-text-primary", children: "درر وفضائل قيام الليل من السنة النبوية" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-[11px] text-text-muted font-medium", children: "أحاديث نبوية شريفة تحث على قيام الليل وتبين منازله العالية" })
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "grid grid-cols-1 md:grid-cols-3 gap-3", children: QIYAM_HADITHS.map((h) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "div",
        {
          className: "p-4 bg-surface-raised rounded-[var(--radius-row)] border border-line space-y-2.5 flex flex-col justify-between",
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-2", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[11px] font-black text-gold-text block", children: h.tag }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs font-bold text-text-primary leading-relaxed font-serif", children: h.text })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-[11px] text-text-muted font-medium block pt-2 border-t border-line", children: [
              "المصدر: ",
              h.source
            ] })
          ]
        },
        h.id
      )) })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-surface-card rounded-[var(--radius-card)] p-4 sm:p-5 border border-line space-y-4", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2.5 border-b border-line pb-3", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-9 h-9 rounded-[var(--radius-row)] bg-gold/10 border border-gold/25 flex items-center justify-center shrink-0", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Zap, { className: "w-4 h-4 text-gold-text" }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "text-sm font-black text-text-primary", children: "مراتب القائمين وورِد الآيات في الليل" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-[11px] text-text-muted font-medium", children: "مقترحات السور لتحقيق فضائل «القانتين» و«المقنطرين»" })
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-1 sm:grid-cols-3 gap-3", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-3.5 bg-surface-raised border border-line rounded-[var(--radius-row)] space-y-1.5", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs font-black text-accent-text block", children: "١. ألا تُكتب من الغافلين (١٠ آيات)" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-[11px] text-text-secondary font-medium leading-relaxed", children: "قراءة آية الكرسي + سورة الإخلاص والمعوذتين، أو سورة الفاتحة والكوثر والنصر." })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-3.5 bg-surface-raised border border-line rounded-[var(--radius-row)] space-y-1.5", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs font-black text-gold-text block", children: "٢. أن تُكتب من القانتين (١٠٠ آية)" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-[11px] text-text-secondary font-medium leading-relaxed", children: "قراءة سورة الملك (٣٠ آية) + سورة الواقعة (٩٦ آية) = ١٢٦ آية تكتب بها من القانتين." })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-3.5 bg-surface-raised border border-line rounded-[var(--radius-row)] space-y-1.5", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs font-black text-info block", children: "٣. أن تُكتب من المقنطرين (١٠٠٠ آية)" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-[11px] text-text-secondary font-medium leading-relaxed", children: "قراءة جزء تبارك وجزء عمّ كاملين، أو من سورة تبارك إلى نهاية القرآن الكريم." })
        ] })
      ] })
    ] })
  ] });
};
function applyQiyamLogUpdate(currentState, params) {
  const res = updateNafilah(
    {
      prayerLogs: currentState.prayerLogs,
      voluntaryPrayerLogs: currentState.voluntaryPrayerLogs
    },
    params.dateStr,
    {
      type: "Qiyam",
      rakahs: params.qCount,
      todayStr: params.dateStr
    }
  );
  if (!res.ok) {
    return {
      ok: false,
      prayerLogs: currentState.prayerLogs,
      voluntaryPrayerLogs: currentState.voluntaryPrayerLogs
    };
  }
  const dayLogs = res.state.prayerLogs[params.dateStr] || {};
  const qiyamEntry = dayLogs["Qiyam"];
  const nextPrayerLogs = qiyamEntry ? {
    ...res.state.prayerLogs,
    [params.dateStr]: {
      ...dayLogs,
      Qiyam: {
        ...qiyamEntry,
        notes: `قيام: ${params.qCount} ركعات، وتر: ${params.wCount} ركعات. الخشوع: ${params.khushuRating}/5. السور: ${params.surahsRead || "لم تحدد"}`
      }
    }
  } : res.state.prayerLogs;
  return {
    ok: true,
    prayerLogs: nextPrayerLogs,
    voluntaryPrayerLogs: res.state.voluntaryPrayerLogs ?? currentState.voluntaryPrayerLogs
  };
}
function KhushuQiyamTracker({
  settings,
  prayerLogs,
  setPrayerLogs,
  voluntaryPrayerLogs = [],
  setVoluntaryPrayerLogs,
  setCustomAlarms
}) {
  const [currentTime, setCurrentTime] = reactExports.useState(/* @__PURE__ */ new Date());
  const [copiedDuaId, setCopiedDuaId] = reactExports.useState(null);
  const [logSuccessMsg, setLogSuccessMsg] = reactExports.useState("");
  const [isFocusModeActive, setIsFocusModeActive] = reactExports.useState(false);
  const [liveRakahCounter, setLiveRakahCounter] = reactExports.useState(2);
  const [selectedFocusDua, setSelectedFocusDua] = reactExports.useState(QIYAM_DUAS[1].arabic);
  const [stepCategoryFilter, setStepCategoryFilter] = reactExports.useState("all");
  const [selectedStepDetail, setSelectedStepDetail] = reactExports.useState(null);
  const [completedKhushuSteps, setCompletedKhushuSteps] = reactExports.useState(() => {
    try {
      const saved = safeGetJSON("khushu_completed_steps", []);
      return new Set(saved);
    } catch {
      return /* @__PURE__ */ new Set();
    }
  });
  const [khushuResetMode, setKhushuResetMode] = reactExports.useState(() => {
    return safeGetItem("khushu_reset_mode") || "prayer";
  });
  const [qiyamRakahs, setQiyamRakahs] = reactExports.useState(2);
  const [witrRakahs, setWitrRakahs] = reactExports.useState(1);
  const [khushuRating, setKhushuRating] = reactExports.useState(5);
  const [surahsRead, setSurahsRead] = reactExports.useState("");
  const [personalNotes, setPersonalNotes] = reactExports.useState("");
  const [duaCategoryFilter, setDuaCategoryFilter] = reactExports.useState("all");
  const { activeAmbient, playAmbientAudio, stopAmbientAudio } = useKhushuAudio();
  const [qiyamJournalHistory, setQiyamJournalHistory] = reactExports.useState(() => {
    try {
      return safeGetJSON("qiyam_journal_history", []);
    } catch {
      return [];
    }
  });
  reactExports.useEffect(() => {
    const timer = setInterval(() => setCurrentTime(/* @__PURE__ */ new Date()), 6e4);
    return () => clearInterval(timer);
  }, []);
  reactExports.useEffect(() => {
    try {
      safeSetJSON("khushu_completed_steps", Array.from(completedKhushuSteps));
    } catch (e) {
      console.error(e);
    }
  }, [completedKhushuSteps]);
  const handleModeChange = (mode) => {
    setKhushuResetMode(mode);
    safeSetItem("khushu_reset_mode", mode);
  };
  const handleResetKhushuSteps = () => {
    setCompletedKhushuSteps(/* @__PURE__ */ new Set());
    safeSetJSON("khushu_completed_steps", []);
  };
  const getTimesForDate = (date) => {
    const tzOffset = getTimezoneOffsetForLocation(date, settings.timezoneId);
    return calculatePrayerTimes(
      date,
      settings.latitude,
      settings.longitude,
      tzOffset,
      settings.calcMethod,
      settings.madhab,
      settings.prayerOffsets || {}
    );
  };
  reactExports.useEffect(() => {
    const todayKey = formatDateKey(currentTime);
    const lastResetDate = safeGetItem("khushu_last_reset_date");
    const lastResetPrayer = safeGetItem("khushu_last_reset_prayer");
    if (khushuResetMode === "daily") {
      if (lastResetDate !== todayKey) {
        setCompletedKhushuSteps(/* @__PURE__ */ new Set());
        safeSetItem("khushu_last_reset_date", todayKey);
      }
    } else if (khushuResetMode === "prayer") {
      const todayTimes = getTimesForDate(currentTime);
      const nowMinutes = currentTime.getHours() * 60 + currentTime.getMinutes();
      const prayerOrder = [
        { name: "Fajr", time: parseTimeToMinutes(todayTimes.Fajr) },
        { name: "Dhuhr", time: parseTimeToMinutes(todayTimes.Dhuhr) },
        { name: "Asr", time: parseTimeToMinutes(todayTimes.Asr) },
        { name: "Maghrib", time: parseTimeToMinutes(todayTimes.Maghrib) },
        { name: "Isha", time: parseTimeToMinutes(todayTimes.Isha) }
      ];
      let currentActivePrayer = "Isha";
      for (let i = prayerOrder.length - 1; i >= 0; i--) {
        if (nowMinutes >= prayerOrder[i].time) {
          currentActivePrayer = prayerOrder[i].name;
          break;
        }
      }
      const compositeKey = `${todayKey}_${currentActivePrayer}`;
      if (lastResetPrayer !== compositeKey) {
        setCompletedKhushuSteps(/* @__PURE__ */ new Set());
        safeSetItem("khushu_last_reset_prayer", compositeKey);
        safeSetItem("khushu_last_reset_date", todayKey);
      }
    }
  }, [currentTime, khushuResetMode, settings]);
  const nightCalc = calculateNightThirds(currentTime, settings);
  const hijri = getHijriDate(currentTime, settings.hijriOffset);
  const todayStr = formatDateKey(currentTime);
  const toggleKhushuStep = (id) => {
    setCompletedKhushuSteps((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
        trackFeatureCompletion("khushu_step");
      }
      return next;
    });
  };
  const handleCopyDua = (id, text) => {
    navigator.clipboard.writeText(text);
    setCopiedDuaId(id);
    setTimeout(() => setCopiedDuaId(null), 2500);
  };
  const handleAddTahajjudAlarm = (minutesBeforeFajr, label) => {
    if (!setCustomAlarms) return;
    const todayTimes = getTimesForDate(currentTime);
    const fajrMinutes = parseTimeToMinutes(todayTimes.Fajr);
    let targetMinutes = fajrMinutes - minutesBeforeFajr;
    if (targetMinutes < 0) targetMinutes += 24 * 60;
    const h = Math.floor(targetMinutes / 60).toString().padStart(2, "0");
    const m = (targetMinutes % 60).toString().padStart(2, "0");
    const alarmTime = `${h}:${m}`;
    const newAlarm = {
      id: `tahajjud_${Date.now()}`,
      title: `منبه التهجد (${label})`,
      time: alarmTime,
      type: "fixed",
      enabled: true,
      soundType: "adhan",
      notifyMode: "both",
      days: [0, 1, 2, 3, 4, 5, 6]
    };
    setCustomAlarms((prev) => [...prev, newAlarm]);
    setLogSuccessMsg(`تم ضبط منبه التهجد بنجاح في الساعة ${toArabicNumbers(alarmTime)}`);
    setTimeout(() => setLogSuccessMsg(""), 4e3);
  };
  const handleSaveQiyam = (qCount, wCount) => {
    const dStr = todayStr;
    const params = {
      qCount,
      wCount,
      khushuRating,
      surahsRead,
      dateStr: dStr
    };
    const check = applyQiyamLogUpdate({ prayerLogs, voluntaryPrayerLogs }, params);
    if (!check.ok) return;
    setPrayerLogs((prev) => {
      const updated = applyQiyamLogUpdate({ prayerLogs: prev, voluntaryPrayerLogs }, params);
      return updated.ok ? updated.prayerLogs : prev;
    });
    if (setVoluntaryPrayerLogs) {
      setVoluntaryPrayerLogs((prevVol) => {
        const updated = applyQiyamLogUpdate({ prayerLogs, voluntaryPrayerLogs: prevVol }, params);
        return updated.ok ? updated.voluntaryPrayerLogs : prevVol;
      });
    }
    const newEntry = {
      date: dStr,
      hijriDate: hijri.fullString,
      rakahs: qCount,
      witrRakahs: wCount,
      rating: khushuRating,
      surahs: surahsRead,
      notes: personalNotes
    };
    const updatedJournal = [newEntry, ...qiyamJournalHistory.filter((e) => e.date !== dStr)];
    setQiyamJournalHistory(updatedJournal);
    try {
      safeSetJSON("qiyam_journal_history", updatedJournal);
      trackFeatureCompletion("qiyam_tracker");
      setLogSuccessMsg("تم حفظ وتوثيق قيام الليلة بنجاح! تقبل الله طاعتك");
      setTimeout(() => setLogSuccessMsg(""), 4e3);
    } catch (e) {
      console.error(e);
    }
  };
  const getQiyamStats = () => {
    let qiyamDaysCount2 = 0;
    let totalRakahsSum = 0;
    for (let i = 0; i < 30; i++) {
      const d = /* @__PURE__ */ new Date();
      d.setDate(currentTime.getDate() - i);
      const dStr = d.toISOString().split("T")[0];
      const log = prayerLogs[dStr];
      if (log && log["Qiyam"] && log["Qiyam"].status === "A") {
        qiyamDaysCount2++;
        totalRakahsSum += log["Qiyam"].extraRakahs || 2;
      }
    }
    return { qiyamDaysCount: qiyamDaysCount2, totalRakahsSum };
  };
  const { qiyamDaysCount } = getQiyamStats();
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-4 text-right pb-12", dir: "rtl", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "rounded-[var(--radius-card)] bg-surface-card p-4 sm:p-5 border border-line space-y-3.5", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between flex-wrap gap-3", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-3 min-w-0", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-12 h-12 rounded-[var(--radius-row)] bg-info/10 text-info border border-info/25 flex items-center justify-center shrink-0", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Moon, { className: "w-6 h-6" }) }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("h2", { className: "text-base sm:text-lg font-black text-text-primary flex items-center gap-2 flex-wrap", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "الخشوع وقيام الليل والتهجد" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs text-gold-text font-bold", children: "· شرف المؤمن" })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-text-secondary font-medium", children: "حاسبة ثلث الليل الآخر، وضع الخلوة والتركيز المباشر، ودليل الخشوع والمناجاة" })
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2.5 shrink-0", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "button",
            {
              type: "button",
              onClick: () => setIsFocusModeActive(true),
              className: "min-h-11 px-4 py-2.5 bg-accent hover:bg-accent/90 text-white font-black text-xs rounded-[var(--radius-row)] transition-colors cursor-pointer flex items-center gap-2 whitespace-nowrap",
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(Maximize2, { className: "w-4 h-4 shrink-0" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "وضع الخلوة والتهجد الحية" })
              ]
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "text-start bg-surface-raised px-3 py-2 rounded-[var(--radius-row)] border border-line hidden sm:block tabular-nums", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs text-accent-text font-bold block", children: hijri.fullString }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[11px] text-text-muted font-bold", children: toArabicNumbers(todayStr) })
          ] })
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-4 bg-surface-raised border border-line rounded-[var(--radius-row)] space-y-1.5", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-xs sm:text-sm font-black text-gold-text leading-relaxed flex items-start gap-2", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Sparkles, { className: "w-4 h-4 shrink-0 mt-1" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "«عَلَيْكُمْ بِقِيَامِ اللَّيْلِ فَإِنَّهُ دَأَبُ الصَّالِحِينَ قَبْلَكُمْ، وَقُرْبَةٌ إِلَى رَبِّكُمْ، وَمَكْفَرَةٌ لِلسَّيِّئَاتِ»" })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[11px] text-text-muted block font-bold", children: "[جامع الترمذي] — قيام الليل نورٌ في الوجه وسكينةٌ في القلب وطمأنينةٌ في الروح." })
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      KhushuFocusModeModal,
      {
        isOpen: isFocusModeActive,
        onClose: () => setIsFocusModeActive(false),
        liveRakahCounter,
        setLiveRakahCounter,
        selectedFocusDua,
        setSelectedFocusDua,
        activeAmbient,
        playAmbientAudio,
        onSaveAndTransfer: handleSaveQiyam,
        witrRakahs
      }
    ),
    logSuccessMsg && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-3.5 bg-accent/10 border border-accent/30 text-accent-text rounded-[var(--radius-row)] text-xs font-black flex items-center gap-2", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(CircleCheck, { className: "w-4 h-4 shrink-0" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: logSuccessMsg })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      KhushuNightCalculatorCard,
      {
        nightCalc,
        activeAmbient,
        onAddTahajjudAlarm: handleAddTahajjudAlarm,
        onPlayAmbientAudio: playAmbientAudio,
        onStopAmbientAudio: stopAmbientAudio
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      KhushuDailyLogCard,
      {
        qiyamDaysCount,
        qiyamRakahs,
        setQiyamRakahs,
        witrRakahs,
        setWitrRakahs,
        khushuRating,
        setKhushuRating,
        surahsRead,
        setSurahsRead,
        personalNotes,
        setPersonalNotes,
        onSaveQiyam: handleSaveQiyam
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      KhushuGuidelinesCard,
      {
        khushuResetMode,
        onModeChange: handleModeChange,
        completedKhushuSteps,
        onResetKhushuSteps: handleResetKhushuSteps,
        stepCategoryFilter,
        setStepCategoryFilter,
        onToggleKhushuStep: toggleKhushuStep,
        selectedStepDetail,
        setSelectedStepDetail
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      KhushuSurahsCard,
      {
        onAddSurahToReading: (surahName) => {
          setSurahsRead((prev) => prev ? `${prev}، ${surahName}` : surahName);
          setLogSuccessMsg(`تم إدراج ${surahName} في قائمة تلاوتك لليوم`);
        }
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      KhushuDuasCard,
      {
        duaCategoryFilter,
        setDuaCategoryFilter,
        copiedDuaId,
        onCopyDua: handleCopyDua
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      KhushuGuidesAndJournal,
      {
        onSelectPlan: (planTitle) => {
          setLogSuccessMsg(`تم اختيار ${planTitle}! استعن بالله وتبتل في محرابك.`);
        },
        qiyamJournalHistory
      }
    )
  ] });
}
export {
  applyQiyamLogUpdate,
  KhushuQiyamTracker as default
};
