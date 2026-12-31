import { r as reactExports, j as jsxRuntimeExports, e as Moon, ag as ChevronRight, b as ChevronLeft, a as Sparkles, Q as Star, bA as Eye, t as BookOpen, q as AnimatePresence, p as motion } from "./vendor-core-QUfwNuuy.js";
import "./vendor-libs-DdQOCVbi.js";
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
const LUNAR_MANSIONS = [
  {
    id: 1,
    name: "الشَّرَطَيْن",
    transliteration: "Al-Sharatan",
    stars: "قرنا الحمل (الحمل)",
    meaning: "أول منازل القمر، وسميت بذلك لأنها علامة ابتداء السنة الشمسية والتغير الفلكي.",
    heritageNote: "كانت العرب تستدل بها على أول الربيع وإقبال الخير والخصب.",
    poetry: "إِذَا الشَّرَطَانِ اصْطَفَّ نَجْمُهُمَا بَدَا *** شُعَاعُ الهِلاَلِ المُرْتَجَى فِي المَشَارِقِ",
    poet: "التراث القديم",
    season: "الربيع"
  },
  {
    id: 2,
    name: "البُطَيْن",
    transliteration: "Al-Butayn",
    stars: "ثلاثة كواكب خفية في بطن الحمل",
    meaning: "تصغير بطن، وهي من المنازل الخفية اليمانية.",
    heritageNote: "قيل عنها: إذا طلع البطين، اقتُضي الدين، وظهرت الزينة في العالمين.",
    poetry: "وَبُطَيْنُ نَجْمٍ فِي السَّمَاءِ مُشَعْشِعٌ *** يَهْدِي السُّرَاةَ إِلاَى الطَّرِيقِ الأَعْظَمِ",
    poet: "الأعشى",
    season: "الربيع"
  },
  {
    id: 3,
    name: "الثُّرَيَّا",
    transliteration: "Al-Thurayya",
    stars: "عنقود الثريا في برج الثور",
    meaning: "أشهر المنازل عند العرب، وتسمى 'النجوم'، لغزارة بركتها وجمال منظرها.",
    heritageNote: "ورد ذكرها في الأحاديث والأشعار، ويستبشر العرب بطلوعها ورؤيتها.",
    poetry: "إِذَا المَرْءُ لَمْ يَطْلُبْ مَعَالِيَ هِمَّةٍ *** وَلَوْ جَاوَزَتْ نَجْمَ الثُّرَيَّا خَصَائِلُهْ",
    poet: "أبو تمام",
    season: "الربيع"
  },
  {
    id: 4,
    name: "الدَّبَرَان",
    transliteration: "Al-Dabaran",
    stars: "عين الثور (عين الثريا)",
    meaning: "سمي الدبران لأنه يدبر الثريا، أي يتبعها ويمشي خلفها في قبة السماء.",
    heritageNote: "نجم أحمر وقاد شديد الضياء يرى بالعين المجردة بوضوح.",
    poetry: "وَيَتْبَعُهَا الدَّبَرَانُ الفَرْدُ يَرْقُبُهَا *** كَأَنَّهُ خَادِمٌ يَرْعَى لَهَا الأَمَلَا",
    poet: "ابن المعتز",
    season: "الربيع"
  },
  {
    id: 5,
    name: "الهَقْعَة",
    transliteration: "Al-Haq'ah",
    stars: "رأس الجوزاء (أوريون)",
    meaning: "ثلاثة كواكب متقاربة تشبه الأثافي التي توضع عليها القدر.",
    heritageNote: "تنزل بها الشدة في الحر ويستظل الناس في كنها.",
    poetry: "وَمَنَازِلُ القَمَرِ المُنِيرِ كَأَنَّهَا *** عِقْدٌ مِنَ الدُّرِّ النَّفِيسِ المُنْتَظَمْ",
    poet: "البحترِي",
    season: "الصيف"
  },
  {
    id: 6,
    name: "الهَنْعَة",
    transliteration: "Al-Han'ah",
    stars: "كوكبان في برج التوأمين",
    meaning: "الهنعة هي المنعطف أو المنحنى، وكوكباها بين الجوزاء والسرطان.",
    heritageNote: "عند دخول القمر فيها يشتد الحر وتطيب ثمار النخيل.",
    poetry: "تَرَى الهَنْعَةَ الزَّهْرَاءِ فِي الغَسَقِ ابْتَهَجَتْ *** كَأَنَّ ضِيَاهَا سِرَاجٌ فِي صَفَا السَّحَرِ",
    poet: "الشريف الرضي",
    season: "الصيف"
  },
  {
    id: 7,
    name: "الذِّرَاع",
    transliteration: "Al-Dhira",
    stars: "ذراع الأسد المقبوضة",
    meaning: "كوكبان نيران متجاوران في برج التوأمين.",
    heritageNote: "تسمى الذراع المبسوطة، وكانت العرب تعدها من يمن المنازل.",
    poetry: "تَبَارَكَ مَنْ صَاغَ النُّجُومَ وَزَيَّنَا *** بِذِرَاعِهَا السَّامِي الفَضَاءَ الحَالِكَا",
    poet: "ابن الرومي",
    season: "الصيف"
  },
  {
    id: 8,
    name: "النَّثْرَة",
    transliteration: "Al-Nathrah",
    stars: "أنف الأسد ونثرته",
    meaning: "كوكبان وبينهما لطخة سحابية تشبه العطسة أو النثرة.",
    heritageNote: "من أبرد المنازل ليلاً وأطيبها نسماً عند هبوب الريح.",
    poetry: "وَالنَّثْرَةُ العَلْيَاءُ تَنْثُرُ نُورَهَا *** فَوْقَ الرُّبَى وَالأَبْطَحِ المَمْطُورِ",
    poet: "أبو فراس الحمداني",
    season: "الصيف"
  },
  {
    id: 9,
    name: "الطَّرْف",
    transliteration: "Al-Tarf",
    stars: "عَيْنَا الأسد",
    meaning: "كوكبان خفيان هما طرف عين الأسد.",
    heritageNote: "منزل من المنازل الصيفية الشريفة.",
    poetry: "وَطَرْفٌ مِنَ الأَفْلاَكِ يَرْنُو بِسِحْرِهِ *** كَأَنَّ عَلَيْهِ مِنْ سَنَا البَدْرِ مِعْصَمَا",
    poet: "ابن زيدون",
    season: "الصيف"
  },
  {
    id: 10,
    name: "الجَبْهَة",
    transliteration: "Al-Jabhah",
    stars: "جبهة الأسد (أربعة كواكب)",
    meaning: "منزل شريف عظيم، وهي جبهة الأسد الملكية.",
    heritageNote: "تعتبر من ألمع وأبها المنازل النجمية في قبة السماء.",
    poetry: "إِذَا طَلَعَتْ جَبْهَةُ الأَفْلاَكِ وَامْتَزَجَتْ *** بِسَاطُ سَناءٍ يَمْلأُ الآفَاقَا",
    poet: "المتنبي",
    season: "الخريف"
  },
  {
    id: 11,
    name: "الزُّبْرَة",
    transliteration: "Al-Zubrah",
    stars: "كاهل الأسد وشعره",
    meaning: "كوكبان مضيئان يمثلان زبرة الأسد.",
    heritageNote: "تسمى الخصاتين، ويتلطف عندها جو الليل.",
    poetry: "وَزُبْرَةُ لَيْلٍ تَنْجَلِي عَنْ صَبَاحِهَا *** كَمَا انْجَلَتِ الحَسْنَاءُ عَنْ خَدِّهَا النَّضِرْ",
    poet: "ابن هاني الأندلسي",
    season: "الخريف"
  },
  {
    id: 12,
    name: "الصَّرْفَة",
    transliteration: "Al-Sarfah",
    stars: "ذنب الأسد المفرد",
    meaning: "سميت الصرفة لانصراف الحر عند طلوعها وانصراف البرد عند سقوطها.",
    heritageNote: "تعد علامة تحول فصول السنة بين الحر والبرد.",
    poetry: "وَصَرْفَةُ نَجْمٍ يَنْصَرِيفُ لَهَا الصَّدَى *** وَيَبْدُو لِعَيْنِ النَّاظِرِينَ سَنَاهَا",
    poet: "أبو العلاء المعري",
    season: "الخريف"
  },
  {
    id: 13,
    name: "العَوَّاء",
    transliteration: "Al-'Awwa",
    stars: "خمسة كواكب في برج العذراء",
    meaning: "تشبه زاوية أو كتابة رقم أربعة بلغة الفلك القديمة.",
    heritageNote: "من المنازل الطيبة التي يستبشر بها الفلاحون.",
    poetry: "وَالعَوَّاءُ تَزْهُو فِي السَّمَاءِ كَأَنَّهَا *** ثُرَيَّا مَنَارٍ فِي ظَلاَمٍ مُعَسْعَسِ",
    poet: "ابن الفارض",
    season: "الخريف"
  },
  {
    id: 14,
    name: "السِّمَاك",
    transliteration: "Al-Simak",
    stars: "السماك الأعزل في العذراء",
    meaning: "نجم نير أبيض من ألمع نجوم السماء.",
    heritageNote: "سمي أعزل لأنه لا سلاح معه بخلاف السماك الرامح.",
    poetry: "وَرُبَّ سِمَاكٍ فِي السَّمَاوَاتِ سَامِقٍ *** يَنَالُ بَدِيعَ الشَّأْوِ فَوْقَ المَجَرَّاتِ",
    poet: "ابن خفاجة",
    season: "الخريف"
  },
  {
    id: 15,
    name: "الغَفْر",
    transliteration: "Al-Ghafr",
    stars: "ثلاثة كواكب خفية في العذراء",
    meaning: "سميت الغفر لأنها سترت بنورها وضعف ضيائها.",
    heritageNote: "تعتبر من أصلح المنازل لطلب الحاجات وستر العيوب.",
    poetry: "وَبِالغَفْرِ يَسْتَخْفِي الفَتَى مَنْ عُيُوبِهِ *** إِذَا سَتَرَتْ نُورَ السَّمَاءِ السَّحَائِبُ",
    poet: "الطرماح",
    season: "الشتاء"
  },
  {
    id: 16,
    name: "الزُّبَانَى",
    transliteration: "Al-Zubana",
    stars: "قرنا الميزان",
    meaning: "كوكبان مضيئان متباعدان يشبهان قرني العقرب.",
    heritageNote: "منزل الاعتدال الخريفي ودخول البرد اللطيف.",
    poetry: "زُبَانَى المَوَازِينِ الَّتِي أُقِيمَتْ حِكْمَةً *** تُمَيِّزُ حَقّاً فِي حَيَاةِ الخَلاَئِقِ",
    poet: "ابن حزم",
    season: "الشتاء"
  },
  {
    id: 17,
    name: "الإِكْلِيل",
    transliteration: "Al-Iklil",
    stars: "رأس العقرب (ثلاثة كواكب)",
    meaning: "الإكليل هو التاج، وهي ثلاثة كواكب متراصفة كالعصابة.",
    heritageNote: "تتوسط الشتاء وتشتد فيها برودة الليل.",
    poetry: "وَإِكْلِيلُ سَعْدٍ فِي السَّمَاءِ مُكَلَّلٌ *** بِدُرٍّ وَيَاقُوتٍ وَنُورٍ مُبَارَكِ",
    poet: "ابن سناء الملك",
    season: "الشتاء"
  },
  {
    id: 18,
    name: "القَلْب",
    transliteration: "Al-Qalb",
    stars: "قلب العقرب (الأحمر النير)",
    meaning: "قلب العقرب الوقاد الأحمري الضياء.",
    heritageNote: "نجم أحمر عملاق تعده العرب من أشد النجوم هيبة.",
    poetry: "قَلْبُ السَّمَاءِ المُلْتَهِبُ شَوْقاً وَسَناءً *** كَأَنَّهُ القَبَسُ فِي دَجَى المِحْرَابِ",
    poet: "أبو العتاهية",
    season: "الشتاء"
  },
  {
    id: 19,
    name: "الشَّوْلَة",
    transliteration: "Al-Shawlah",
    stars: "ذنب العقرب إبرتها",
    meaning: "كوكبان متقاربان كإبرة العقرب المرفوعة.",
    heritageNote: "قيل: إذا طلعت الشولة، توق الشتاء وحذر الصولة.",
    poetry: "وَشَوْلَةُ نَجْمٍ كَالشِّهَابِ إِذَا هَوَى *** لِيَحْرُسَ أَرْضَ اللَّهِ مِنْ كُلِّ مَارِقِ",
    poet: "ابن القيسراني",
    season: "الشتاء"
  },
  {
    id: 20,
    name: "النَّعَائِم",
    transliteration: "Al-Na'a'im",
    stars: "ثمانية كواكب في برج القوس",
    meaning: "ثمانية كواكب أربعة منها في المَجَرَّة وتسمى الواردة، وأربعة خارجها الصادرة.",
    heritageNote: "تشبه النعام الوارد للماء والصادر عنه.",
    poetry: "وَالنَّعَائِمُ الزَّهْرُ فِي نَهْرِ المَجَرَّةِ شُرَّعٌ *** يُرَوِّينَ بالأنْوَارِ رُوحَ المُنَاجِي",
    poet: "ابن خفاجة",
    season: "الشتاء"
  },
  {
    id: 21,
    name: "البَلْدَة",
    transliteration: "Al-Baldah",
    stars: "رقعة خالية بين النعائم وسعد الذابح",
    meaning: "رقعة خالية من الكواكب كأنها بلدة أفقية جردة.",
    heritageNote: "تسمى الفضاء النقي، ويكثر فيها الضباب والفجر الصادق.",
    poetry: "وَبَلْدَةُ نَجْمٍ فِي الفَضَاءِ نَقِيَّةٌ *** يَطُوفُ بِهَا بَدْرُ السَّمَاءِ المُظَفَّرُ",
    poet: "ابن دريد",
    season: "الشتاء"
  },
  {
    id: 22,
    name: "سَعْد الذَّابِح",
    transliteration: "Sa'd al-Dhabih",
    stars: "كوكبان في الجدي",
    meaning: "أول السعودات الأربعة عند العرب.",
    heritageNote: "سميت بالذنوب والسعود للبشرى بتراجع اشتداد البرد.",
    poetry: "وَسَعْدٌ أَتَى بِالبُشْرِ فِي كُلِّ مَشْهَدٍ *** فَيَفْرَحُ قَلْبُ الصَّالِحِينَ بِذِكْرِهِ",
    poet: "ابن المعتز",
    season: "الربيع"
  },
  {
    id: 23,
    name: "سَعْد بُلَع",
    transliteration: "Sa'd Bula'",
    stars: "كوكبان أحدهما خفي والآخر نير",
    meaning: "ثاني السعودات القبلية.",
    heritageNote: "قيل بلع لأن الأرض تبتلع ماءها ويمر الشتاء.",
    poetry: "وَسَعْدُ بُلَعٍ إِذَا بَدَا فِي سَمَائِهِ *** أَرَارَ مِيَاهَ الأَرْضِ فِي كُلِّ جَدْوَلِ",
    poet: "ابن عبد ربه",
    season: "الربيع"
  },
  {
    id: 24,
    name: "سَعْد السُّعُود",
    transliteration: "Sa'd al-Su'ud",
    stars: "ثلاثة كواكب في الدلو",
    meaning: "أبرك المنازل وسعدها الأكبر عند العرب.",
    heritageNote: "عند طلوعها تخضر الأرض وتتدفق المياة بالماء المبارك.",
    poetry: "طَلَعَ سَعْدُ السُّعُودِ وَاخْضَرَّتِ الأَرْ *** ضُ وَغَنَّى فِي كُلِّ غُصْنٍ هَزَارُ",
    poet: "البحتري",
    season: "الربيع"
  },
  {
    id: 25,
    name: "سَعْد الأَخْبِيَة",
    transliteration: "Sa'd al-Akhbiyah",
    stars: "أربعة كواكب كالأثافي في الدلو",
    meaning: "تخرج عندها ذوات السموم والحشرات من أخبية الأرض.",
    heritageNote: "يبدأ الدفء الحقيقي وتزهر فيه الأشجار.",
    poetry: "وَسَعْدُ الأَخْبِيَةِ المَيْمُونُ يُشْرِقُ نُورُهُ *** فَتَخْرُجُ أَزْهَارُ الرُّبَى مِنْ خِبَائِهَا",
    poet: "أبو تمام",
    season: "الربيع"
  },
  {
    id: 26,
    name: "فَرْغُ الدَّلْوِ المُقَدَّم",
    transliteration: "Fargh al-Muqaddam",
    stars: "كوكبان نيران في الفرس الأعظم",
    meaning: "مصب الماء من الدلو العظيم.",
    heritageNote: "تستعد فيه الأرض لأمطار الربيع الغزيرة.",
    poetry: "وَبِالفَرْغِ يُسْقَى كُلُّ رَوْضٍ وَرَبْوَةٍ *** مِيَاهَ حَيَاةٍ أُنْزِلَتْ مِنْ غَمَامِهَا",
    poet: "المتنبي",
    season: "الربيع"
  },
  {
    id: 27,
    name: "فَرْغُ الدَّلْوِ المُمَؤَخَّر",
    transliteration: "Fargh al-Mu'akhkhar",
    stars: "كوكبان نيران متجاوران",
    meaning: "مصب الدلو الثاني المؤخر.",
    heritageNote: "من أواخر المنازل المشرقة في الدلو.",
    poetry: "فَرْغٌ مُؤَخَّرُ فِي السَّمَاوَاتِ سَاطِعٌ *** كَأَنَّ ضِيَاهُ الفَضُّ المُرَقْرَقُ",
    poet: "ابن الرومي",
    season: "الربيع"
  },
  {
    id: 28,
    name: "الرَّشَاء (بَطْنُ الحُوت)",
    transliteration: "Al-Rasha / Batn al-Hut",
    stars: "عدة كواكب كالحبل في الحوت",
    meaning: "الرشاء هو حبل الدلو، وهي آخر المنازل القمرية الـ ٢٨.",
    heritageNote: "تكتمل بها دورة القمر كاملة ليبدأ شهر جديد وهلال جديد.",
    poetry: "وَبِالرَّشَاءِ تَمَّتْ لِلْقَمَرِ دَوْرَةٌ *** يَعُودُ بِهَا بَدْرًا جَدِيدًا مُكَرَّمَا",
    poet: "التراث الأندلسي",
    season: "الربيع"
  }
];
function getMoonPhaseDetails(day) {
  if (day === 1 || day === 30) {
    return {
      name: "المحاق",
      enName: "New Moon",
      illumination: 2,
      age: day,
      icon: "new_moon",
      desc: "بداية الشهر الهجري وولادة الهلال الجديد. يقع القمر بين الأرض والشمس.",
      fastingNote: "استحباب تحري الهلال وسنة الدعاء عند رؤيته."
    };
  } else if (day >= 2 && day <= 6) {
    return {
      name: "الهلال المتزايد",
      enName: "Waxing Crescent",
      illumination: Math.round(day / 15 * 50),
      age: day,
      icon: "waxing_crescent",
      desc: "يظهر قوس نحيل من الضوء الفضي في جهة الغرب بعد غروب الشمس.",
      fastingNote: "بداية الشهر المبارك وأوقات الدعاء والابتهال."
    };
  } else if (day >= 7 && day <= 9) {
    return {
      name: "التربيع الأول",
      enName: "First Quarter",
      illumination: 50,
      age: day,
      icon: "first_quarter",
      desc: "نصف القمر مضيء بحجم دقيق يمتد في سماء المساء.",
      fastingNote: "اقتراب الانتصاف الهجري والاستعداد للعبادات."
    };
  } else if (day >= 10 && day <= 12) {
    return {
      name: "الأحدب المتزايد",
      enName: "Waxing Gibbous",
      illumination: Math.round(50 + (day - 7) / 7 * 45),
      age: day,
      icon: "waxing_gibbous",
      desc: "اكتمل معظم وجه القمر بالضوء الباهر مع اقتراب ليلة البدر.",
      fastingNote: "استحباب الاستعداد لصيام أيام البيض (١٣، ١٤، ١٥)."
    };
  } else if (day >= 13 && day <= 15) {
    return {
      name: "البدر المكتمل",
      enName: "Full Moon",
      illumination: 100,
      age: day,
      icon: "full_moon",
      desc: "يكتمل نور القمر تماماً في كبد السماء ليلتي ١٤ و١٥.",
      fastingNote: "صيام أيام البيض مستحب مؤكد (١٣ - ١٤ - ١٥ من الشهر الهجري)."
    };
  } else if (day >= 16 && day <= 19) {
    return {
      name: "الأحدب المتناقص",
      enName: "Waning Gibbous",
      illumination: Math.round(95 - (day - 15) / 7 * 45),
      age: day,
      icon: "waning_gibbous",
      desc: "يبدأ جانب من الضوء ينحسر تدريجياً بعد ليلة البدر.",
      fastingNote: "فرصة للاستمرار في النوافل واستغلال بركة الشهر."
    };
  } else if (day >= 20 && day <= 23) {
    return {
      name: "التربيع الأخير",
      enName: "Third Quarter",
      illumination: 50,
      age: day,
      icon: "last_quarter",
      desc: "يضيء النصف الآخر من القمر ويشرق في وقت متأخر من الليل.",
      fastingNote: "أوقات قيام الليل ومناجاة السحر تحت ضياء السحر."
    };
  } else {
    return {
      name: "الهلال المتناقص",
      enName: "Waning Crescent",
      illumination: Math.max(3, Math.round(50 - (day - 22) / 7 * 45)),
      age: day,
      icon: "waning_crescent",
      desc: "قوس دقيق كالعرجون القديم يظهر قبل شروق الشمس بالفجر.",
      fastingNote: "قرب نهاية الشهر واستحضار إحياء ختامه بالاستغفار."
    };
  }
}
function MoonPhaseArtwork({
  hijriDay,
  size = 188,
  isAyyamBeed = false,
  showStars = false,
  className = ""
}) {
  const uid = reactExports.useId().replace(/:/g, "");
  const day = Math.max(1, Math.min(30, Math.round(hijriDay)));
  const normalizedDay = day === 30 ? 0 : (day - 1) / 28;
  const phaseAngle = normalizedDay * Math.PI * 2;
  const k = Math.max(0, Math.min(1, (1 - Math.cos(phaseAngle)) / 2));
  const isWaxing = phaseAngle <= Math.PI;
  const cx = 100;
  const cy = 100;
  const r = 74;
  const topY = cy - r;
  const botY = cy + r;
  const buildLitPath = () => {
    if (k >= 0.985) {
      return `M ${cx} ${topY} A ${r} ${r} 0 1 1 ${cx} ${botY} A ${r} ${r} 0 1 1 ${cx} ${topY} Z`;
    }
    if (k <= 0.025) {
      if (day === 1) {
        return `M ${cx} ${topY} A ${r} ${r} 0 0 1 ${cx} ${botY} A ${r - 3.5} ${r} 0 0 0 ${cx} ${topY} Z`;
      }
      return `M ${cx} ${topY} A ${r} ${r} 0 0 0 ${cx} ${botY} A ${r - 3.5} ${r} 0 0 1 ${cx} ${topY} Z`;
    }
    const rx = Math.max(0.5, Math.abs(1 - 2 * k) * r);
    if (isWaxing) {
      const terminatorSweep = k < 0.5 ? 0 : 1;
      return `M ${cx} ${topY} A ${r} ${r} 0 0 1 ${cx} ${botY} A ${rx.toFixed(2)} ${r} 0 0 ${terminatorSweep} ${cx} ${topY} Z`;
    } else {
      const terminatorSweep = k < 0.5 ? 1 : 0;
      return `M ${cx} ${topY} A ${r} ${r} 0 0 0 ${cx} ${botY} A ${rx.toFixed(2)} ${r} 0 0 ${terminatorSweep} ${cx} ${topY} Z`;
    }
  };
  const litPath = buildLitPath();
  const stars = [
    { x: 18, y: 26, r: 1.3, op: 0.7 },
    { x: 176, y: 30, r: 1.6, op: 0.85 },
    { x: 32, y: 158, r: 1.1, op: 0.6 },
    { x: 172, y: 154, r: 1.4, op: 0.75 },
    { x: 14, y: 98, r: 0.9, op: 0.5 },
    { x: 186, y: 94, r: 1, op: 0.55 },
    { x: 54, y: 16, r: 0.9, op: 0.65 },
    { x: 144, y: 182, r: 1.1, op: 0.55 }
  ];
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(
    "svg",
    {
      width: size,
      height: size,
      viewBox: "0 0 200 200",
      className: `select-none shrink-0 ${className}`,
      role: "img",
      "aria-label": `شكل القمر لليوم ${day}`,
      children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("defs", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("radialGradient", { id: `corona-${uid}`, cx: "50%", cy: "50%", r: "50%", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("stop", { offset: "56%", stopColor: isAyyamBeed ? "#f5d061" : "#bae6fd", stopOpacity: isAyyamBeed ? "0.32" : "0.2" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("stop", { offset: "78%", stopColor: isAyyamBeed ? "#d4a84b" : "#7dd3fc", stopOpacity: "0.08" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("stop", { offset: "100%", stopColor: "#071124", stopOpacity: "0" })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("radialGradient", { id: `darkSphere-${uid}`, cx: isWaxing ? "68%" : "32%", cy: "44%", r: "65%", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("stop", { offset: "0%", stopColor: "#263859" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("stop", { offset: "55%", stopColor: "#152238" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("stop", { offset: "100%", stopColor: "#091121" })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("radialGradient", { id: `litSurface-${uid}`, cx: "42%", cy: "38%", r: "68%", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("stop", { offset: "0%", stopColor: "#fffef8" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("stop", { offset: "45%", stopColor: "#f5ebd2" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("stop", { offset: "78%", stopColor: "#ded6c1" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("stop", { offset: "100%", stopColor: "#aba69b" })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("radialGradient", { id: `limbShade-${uid}`, cx: "50%", cy: "50%", r: "50%", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("stop", { offset: "72%", stopColor: "#000000", stopOpacity: "0" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("stop", { offset: "93%", stopColor: "#0f172a", stopOpacity: "0.16" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("stop", { offset: "100%", stopColor: "#020617", stopOpacity: "0.34" })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("filter", { id: `mariaBlur-${uid}`, x: "-15%", y: "-15%", width: "130%", height: "130%", children: /* @__PURE__ */ jsxRuntimeExports.jsx("feGaussianBlur", { stdDeviation: "2.1" }) }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("filter", { id: `litGlow-${uid}`, x: "-25%", y: "-25%", width: "150%", height: "150%", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("feGaussianBlur", { stdDeviation: "3.6", result: "blur" }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("feMerge", { children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("feMergeNode", { in: "blur" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("feMergeNode", { in: "SourceGraphic" })
            ] })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("clipPath", { id: `fullDiscClip-${uid}`, children: /* @__PURE__ */ jsxRuntimeExports.jsx("circle", { cx, cy, r }) }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("clipPath", { id: `litPhaseClip-${uid}`, children: /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: litPath }) })
        ] }),
        showStars && stars.map((s, idx) => /* @__PURE__ */ jsxRuntimeExports.jsx("circle", { cx: s.x, cy: s.y, r: s.r, fill: "#f8fafc", opacity: s.op }, idx)),
        /* @__PURE__ */ jsxRuntimeExports.jsx("circle", { cx, cy, r: 96, fill: `url(#corona-${uid})` }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "circle",
          {
            cx,
            cy,
            r,
            fill: `url(#darkSphere-${uid})`,
            stroke: "rgba(186, 230, 253, 0.16)",
            strokeWidth: "0.9"
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("g", { clipPath: `url(#fullDiscClip-${uid})`, opacity: "0.22", filter: `url(#mariaBlur-${uid})`, children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("ellipse", { cx: "76", cy: "86", rx: "22", ry: "30", transform: "rotate(-18 76 86)", fill: "#0a101d" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("ellipse", { cx: "116", cy: "76", rx: "18", ry: "15", fill: "#0a101d" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("ellipse", { cx: "128", cy: "102", rx: "16", ry: "20", transform: "rotate(14 128 102)", fill: "#0a101d" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("ellipse", { cx: "92", cy: "128", rx: "19", ry: "12", fill: "#0a101d" })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("g", { clipPath: `url(#litPhaseClip-${uid})`, children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "circle",
            {
              cx,
              cy,
              r,
              fill: `url(#litSurface-${uid})`,
              filter: k > 0.08 ? `url(#litGlow-${uid})` : void 0
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("g", { filter: `url(#mariaBlur-${uid})`, children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "path",
              {
                d: "M 52 58 C 40 74, 38 105, 50 124 C 60 134, 78 128, 82 110 C 86 92, 74 68, 52 58 Z",
                fill: "#8b887e",
                opacity: "0.34"
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsx("ellipse", { cx: "82", cy: "68", rx: "21", ry: "17", transform: "rotate(-12 82 68)", fill: "#8c897f", opacity: "0.36" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("ellipse", { cx: "113", cy: "73", rx: "15", ry: "14", fill: "#908d83", opacity: "0.34" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("ellipse", { cx: "128", cy: "94", rx: "17", ry: "13", transform: "rotate(18 128 94)", fill: "#86837a", opacity: "0.35" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("ellipse", { cx: "139", cy: "116", rx: "12", ry: "15", transform: "rotate(-10 139 116)", fill: "#8d8a80", opacity: "0.3" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("ellipse", { cx: "151", cy: "76", rx: "8", ry: "10", transform: "rotate(8 151 76)", fill: "#7d7a72", opacity: "0.38" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("ellipse", { cx: "77", cy: "130", rx: "16", ry: "11", transform: "rotate(10 77 130)", fill: "#949186", opacity: "0.26" })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("g", { opacity: "0.55", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("circle", { cx: "80", cy: "96", r: "5.5", fill: "#fffdf6", opacity: "0.35" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("circle", { cx: "80", cy: "96", r: "2.6", fill: "#c7c1b2", stroke: "#f8f5eb", strokeWidth: "0.6" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("circle", { cx: "58", cy: "94", r: "3.2", fill: "#fffdf6", opacity: "0.28" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("circle", { cx: "58", cy: "94", r: "1.5", fill: "#bfb9aa" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("circle", { cx: "94", cy: "148", r: "7", fill: "#fffef9", opacity: "0.3" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("circle", { cx: "94", cy: "148", r: "2.8", fill: "#cfc9ba", stroke: "#fffef9", strokeWidth: "0.8" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "path",
              {
                d: "M 94 148 L 70 120 M 94 148 L 118 122 M 94 148 L 96 112",
                stroke: "#fffef9",
                strokeWidth: "0.7",
                opacity: "0.22"
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsx("circle", { cx: "114", cy: "128", r: "2.1", fill: "#bfb9aa", stroke: "#efe9d8", strokeWidth: "0.45", opacity: "0.6" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("circle", { cx: "104", cy: "48", r: "1.8", fill: "#bfb9aa", stroke: "#efe9d8", strokeWidth: "0.45", opacity: "0.55" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("circle", { cx: "136", cy: "59", r: "1.5", fill: "#bfb9aa", stroke: "#efe9d8", strokeWidth: "0.4", opacity: "0.5" })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("circle", { cx, cy, r, fill: `url(#limbShade-${uid})` })
        ] })
      ]
    }
  );
}
function MoonHeroVisual({
  hijriMonthName,
  hijriYear,
  cityName,
  targetHijriDay,
  currentPhase,
  isAyyamBeed,
  selectedDayOffset,
  setSelectedDayOffset,
  toArabicNumbers
}) {
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "relative rounded-[var(--radius-card)] overflow-hidden border border-slate-700/60 bg-gradient-to-b from-[#071124] via-[#0b1830] to-[#102243] p-4 sm:p-5 flex flex-col items-center justify-center text-white shadow-sm", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      "div",
      {
        className: "absolute inset-0 pointer-events-none",
        style: {
          background: isAyyamBeed ? "radial-gradient(circle at 50% 42%, rgba(212, 168, 75, 0.16) 0%, transparent 65%)" : "radial-gradient(circle at 50% 42%, rgba(125, 211, 252, 0.12) 0%, transparent 65%)"
        }
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "relative z-10 flex items-center justify-between gap-2 w-full border-b border-white/10 pb-3 mb-3", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2.5 min-w-0", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-9 h-9 rounded-[var(--radius-row)] bg-amber-400/15 border border-amber-300/30 flex items-center justify-center text-amber-300 shrink-0", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Moon, { className: "w-4.5 h-4.5" }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "text-sm sm:text-base font-black text-white truncate", children: "طور القمر اليوم" }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-[11px] text-slate-300 font-medium truncate", children: [
            hijriMonthName,
            " ",
            toArabicNumbers(hijriYear),
            " هـ • ",
            cityName
          ] })
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "text-start tabular-nums shrink-0", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[11px] text-slate-300 block font-bold", children: "التاريخ القمري" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-sm sm:text-base font-black text-amber-300", children: [
          toArabicNumbers(targetHijriDay),
          " ",
          hijriMonthName
        ] })
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "relative z-10 my-1 flex flex-col items-center", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        MoonPhaseArtwork,
        {
          hijriDay: targetHijriDay,
          size: 182,
          isAyyamBeed,
          showStars: true
        }
      ),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mt-2.5 text-center space-y-1 px-2", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-wrap items-center justify-center gap-2", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("h1", { className: "text-lg sm:text-xl font-black text-white leading-tight", children: currentPhase.name }),
          isAyyamBeed && /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs font-black text-amber-300", children: "• أيام البيض" })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-xs text-amber-200/95 font-bold tabular-nums", children: [
          "نسبة الإضاءة: %",
          toArabicNumbers(currentPhase.illumination),
          " • عمر القمر: ",
          toArabicNumbers(currentPhase.age),
          " يوم"
        ] })
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "relative z-10 w-full max-w-md bg-white/[0.06] p-3 rounded-[var(--radius-row)] border border-white/10 mt-3 space-y-2", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex justify-between items-center text-xs text-slate-200 font-bold", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "button",
          {
            type: "button",
            onClick: () => setSelectedDayOffset((prev) => prev - 1),
            className: "min-h-9 px-2 flex items-center gap-1 hover:text-amber-300 transition-colors cursor-pointer",
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(ChevronRight, { className: "w-4 h-4 shrink-0" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "السابق" })
            ]
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-amber-300 font-black text-xs tabular-nums", children: selectedDayOffset === 0 ? "اليوم الحالي" : `معاينة (${selectedDayOffset > 0 ? "+" : ""}${toArabicNumbers(selectedDayOffset)} يوم)` }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "button",
          {
            type: "button",
            onClick: () => setSelectedDayOffset((prev) => prev + 1),
            className: "min-h-9 px-2 flex items-center gap-1 hover:text-amber-300 transition-colors cursor-pointer",
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "التالي" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(ChevronLeft, { className: "w-4 h-4 shrink-0" })
            ]
          }
        )
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        "input",
        {
          type: "range",
          min: "-15",
          max: "15",
          value: selectedDayOffset,
          onChange: (e) => setSelectedDayOffset(Number(e.target.value)),
          "aria-label": "تصفح أيام الشهر القمري",
          className: "w-full accent-amber-400 cursor-pointer h-1.5 bg-white/15 rounded-lg"
        }
      )
    ] }),
    selectedDayOffset !== 0 && /* @__PURE__ */ jsxRuntimeExports.jsx(
      "button",
      {
        type: "button",
        onClick: () => setSelectedDayOffset(0),
        className: "relative z-10 mt-2 min-h-9 px-3 text-xs font-black text-amber-300 hover:underline cursor-pointer",
        children: "العودة لليوم الحالي"
      }
    )
  ] });
}
function MoonQuickStats({
  currentMansion,
  currentMansionIndex,
  isAyyamBeed,
  targetHijriDay,
  toArabicNumbers
}) {
  const daysToAyyamBeed = targetHijriDay < 13 ? 13 - targetHijriDay : targetHijriDay <= 15 ? 0 : 30 - targetHijriDay + 13;
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-3 gap-2.5", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs(
      "div",
      {
        className: `border rounded-[var(--radius-row)] p-3 space-y-1 ${isAyyamBeed ? "bg-gold/10 border-gold/40 text-text-primary" : "bg-surface-card border-line text-text-secondary"}`,
        children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-[11px] text-text-muted font-bold flex items-center gap-1", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Sparkles, { className: "w-3.5 h-3.5 text-gold-text shrink-0" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "truncate", children: "أيام البيض" })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs sm:text-sm font-black text-gold-text tabular-nums truncate", children: isAyyamBeed ? "أيام البيض الآن" : `بعد ${toArabicNumbers(daysToAyyamBeed)} يوم` }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[11px] text-text-muted block truncate", children: isAyyamBeed ? "يستحب الصيام" : "١٣ - ١٤ - ١٥" })
        ]
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-surface-card border border-line rounded-[var(--radius-row)] p-3 space-y-1", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-[11px] text-text-muted font-bold flex items-center gap-1", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Star, { className: "w-3.5 h-3.5 text-gold-text shrink-0" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "truncate", children: [
          "المنزلة (",
          toArabicNumbers(currentMansionIndex + 1),
          "/٢٨)"
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs sm:text-sm font-black text-text-primary truncate", children: currentMansion.name }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[11px] text-text-muted font-medium block truncate", children: currentMansion.season })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-surface-card border border-line rounded-[var(--radius-row)] p-3 space-y-1", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-[11px] text-text-muted font-bold flex items-center gap-1", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Eye, { className: "w-3.5 h-3.5 text-accent-text shrink-0" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "truncate", children: "رؤية القمر" })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs sm:text-sm font-black text-accent-text truncate", children: targetHijriDay <= 2 ? "بالمناظير" : targetHijriDay >= 28 ? "صعبة فجراً" : "واضحة" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[11px] text-text-muted block font-medium truncate", children: targetHijriDay <= 15 ? "جهة الغرب مساءً" : "فجراً والليل" })
    ] })
  ] });
}
const PHASE_CYCLE = [
  { name: "المحاق", days: "١", sampleDay: 1 },
  { name: "هلال متزايد", days: "٢ - ٦", sampleDay: 4 },
  { name: "تربيع أول", days: "٧ - ٩", sampleDay: 8 },
  { name: "أحدب متزايد", days: "١٠ - ١٢", sampleDay: 11 },
  { name: "البدر المكتمل", days: "١٣ - ١٥", sampleDay: 14 },
  { name: "أحدب متناقص", days: "١٦ - ١٩", sampleDay: 18 },
  { name: "تربيع أخير", days: "٢٠ - ٢٣", sampleDay: 22 },
  { name: "العرجون القديم", days: "٢٤ - ٢٩", sampleDay: 27 }
];
function MoonSubTabs({
  activeSubTab,
  currentPhase,
  targetHijriDay,
  currentMansion,
  toArabicNumbers,
  onNavigateTab,
  onJumpToHijriDay
}) {
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
    activeSubTab === "worship" && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-4", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-surface-card border border-line rounded-[var(--radius-card)] p-4 space-y-3", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between gap-2 border-b border-line pb-2.5", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("h3", { className: "text-sm font-black text-gold-text flex items-center gap-2", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Sparkles, { className: "w-4 h-4 shrink-0" }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
              "العبادة والرؤية (",
              currentPhase.name,
              ")"
            ] })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-[11px] font-bold text-text-muted tabular-nums whitespace-nowrap", children: [
            "اليوم ",
            toArabicNumbers(targetHijriDay)
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-text-secondary leading-relaxed font-medium", children: currentPhase.desc }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-surface-raised border border-line rounded-[var(--radius-row)] p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs font-black text-accent-text block", children: "التوجيه العبادي اليوم:" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-text-primary font-bold leading-relaxed", children: currentPhase.fastingNote })
          ] }),
          onNavigateTab && /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "button",
            {
              type: "button",
              onClick: () => onNavigateTab("fasting"),
              className: "min-h-10 px-4 py-2 bg-accent hover:opacity-95 text-text-on-accent rounded-[var(--radius-row)] text-xs font-black transition-opacity cursor-pointer flex items-center justify-center gap-1.5 shrink-0 whitespace-nowrap",
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "سجل الصيام" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx(ChevronLeft, { className: "w-4 h-4 shrink-0" })
              ]
            }
          )
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-surface-raised border border-gold/25 rounded-[var(--radius-row)] p-3 space-y-1", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[11px] font-black text-gold-text block", children: "دعاء رؤية الهلال:" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-text-primary leading-relaxed font-semibold", children: "«اللَّهُمَّ أَهِلَّهُ عَلَيْنَا بِالأَمْنِ وَالإِيمَانِ وَالسَّلاَمَةِ وَالإِسْلاَمِ، رَبِّي وَرَبُّكَ اللَّهُ»." })
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-surface-card border border-line rounded-[var(--radius-card)] p-4 space-y-3", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between gap-2", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("h4", { className: "text-xs font-black text-text-secondary", children: "أطوار الشهر القمري (اضغط للمعاينة):" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[11px] font-bold text-text-muted", children: "٨ أطوار" })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "grid grid-cols-2 sm:grid-cols-4 gap-2", children: PHASE_CYCLE.map((item) => {
          const isActive = currentPhase.name.includes(item.name.split(" ")[0]);
          return /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "button",
            {
              type: "button",
              onClick: () => onJumpToHijriDay == null ? void 0 : onJumpToHijriDay(item.sampleDay),
              className: `rounded-[var(--radius-row)] p-2.5 border text-center flex flex-col items-center gap-1.5 transition-colors cursor-pointer ${isActive ? "bg-[#0b1830] border-amber-400/50 text-white shadow-xs" : "bg-surface-raised border-line hover:border-accent/40 text-text-primary"}`,
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-11 h-11 rounded-full bg-[#071124] flex items-center justify-center border border-slate-700/60 shrink-0", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
                  MoonPhaseArtwork,
                  {
                    hijriDay: item.sampleDay,
                    size: 36,
                    isAyyamBeed: item.sampleDay === 14
                  }
                ) }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: `text-xs font-black leading-tight ${isActive ? "text-amber-300" : "text-text-primary"}`, children: item.name }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: `text-[11px] tabular-nums ${isActive ? "text-slate-300" : "text-text-muted"}`, children: [
                  "أيام ",
                  toArabicNumbers(item.days)
                ] })
              ]
            },
            item.sampleDay
          );
        }) })
      ] })
    ] }),
    activeSubTab === "mansions" && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-4", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-surface-card border border-line rounded-[var(--radius-card)] p-4 space-y-3", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-wrap items-center justify-between gap-2 border-b border-line pb-2.5", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("h3", { className: "text-sm font-black text-gold-text flex items-center gap-2", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(Star, { className: "w-4 h-4 shrink-0" }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
                "منزلة ",
                currentMansion.name
              ] })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-xs text-text-muted font-medium", children: [
              currentMansion.stars,
              " · ",
              currentMansion.season
            ] })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-xs font-black text-gold-text tabular-nums whitespace-nowrap", children: [
            toArabicNumbers(currentMansion.id),
            " من ٢٨"
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-surface-raised p-3.5 rounded-[var(--radius-row)] border border-line space-y-1", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-xs font-black text-accent-text flex items-center gap-1.5", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(BookOpen, { className: "w-3.5 h-3.5 shrink-0" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "الوصف الفلكي:" })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-text-secondary leading-relaxed", children: currentMansion.meaning })
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-surface-card border border-line rounded-[var(--radius-card)] p-4 space-y-3", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("h4", { className: "text-xs font-black text-text-secondary", children: "دليل المنازل القمرية (اضغط للمعاينة):" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "grid grid-cols-2 sm:grid-cols-4 gap-2 max-h-72 overflow-y-auto pe-1", children: LUNAR_MANSIONS.map((mansion) => {
          const isCurrent = mansion.id === currentMansion.id;
          return /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "button",
            {
              type: "button",
              onClick: () => onJumpToHijriDay == null ? void 0 : onJumpToHijriDay(mansion.id),
              className: `p-2.5 min-h-11 rounded-[var(--radius-row)] border transition-colors text-right cursor-pointer ${isCurrent ? "bg-accent text-text-on-accent border-accent font-black" : "bg-surface-raised text-text-secondary border-line hover:border-accent/40"}`,
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex justify-between items-center text-[11px] tabular-nums", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: toArabicNumbers(mansion.id) }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: isCurrent ? "text-text-on-accent/85" : "text-text-muted", children: mansion.season })
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs font-black block mt-0.5 truncate", children: mansion.name })
              ]
            },
            mansion.id
          );
        }) })
      ] })
    ] })
  ] });
}
const SUBTABS = [
  { id: "worship", label: "الطور والعبادة", icon: Moon },
  { id: "mansions", label: "المنازل القمرية (٢٨)", icon: Star }
];
const MoonPhases = ({
  now = /* @__PURE__ */ new Date(),
  hijriDay = 14,
  hijriMonthName = "شوال",
  hijriYear = 1447,
  cityName = "الإسكندرية",
  toArabicNumbers,
  onNavigateTab
}) => {
  const [selectedDayOffset, setSelectedDayOffset] = reactExports.useState(0);
  const [activeSubTab, setActiveSubTab] = reactExports.useState("worship");
  let targetHijriDay = (hijriDay + selectedDayOffset - 1) % 30;
  if (targetHijriDay <= 0) targetHijriDay += 30;
  const currentPhase = getMoonPhaseDetails(targetHijriDay);
  const currentMansionIndex = Math.min(27, Math.max(0, targetHijriDay - 1));
  const currentMansion = LUNAR_MANSIONS[currentMansionIndex];
  const isAyyamBeed = targetHijriDay >= 13 && targetHijriDay <= 15;
  const handleJumpToHijriDay = (desiredDay) => {
    let diff = desiredDay - hijriDay;
    if (diff > 15) diff -= 30;
    if (diff < -15) diff += 30;
    setSelectedDayOffset(diff);
  };
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "w-full max-w-4xl mx-auto space-y-4 text-text-primary pb-10", dir: "rtl", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      MoonHeroVisual,
      {
        hijriMonthName,
        hijriYear,
        cityName,
        targetHijriDay,
        currentPhase,
        isAyyamBeed,
        selectedDayOffset,
        setSelectedDayOffset,
        toArabicNumbers
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      MoonQuickStats,
      {
        currentMansion,
        currentMansionIndex,
        isAyyamBeed,
        targetHijriDay,
        toArabicNumbers
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      "div",
      {
        role: "tablist",
        "aria-label": "أقسام أطوار القمر",
        className: "flex items-center gap-1 p-1 bg-surface-raised border border-line rounded-[var(--radius-row)]",
        children: SUBTABS.map((tab) => {
          const Icon = tab.icon;
          const active = activeSubTab === tab.id;
          return /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "button",
            {
              type: "button",
              role: "tab",
              "aria-selected": active,
              onClick: () => setActiveSubTab(tab.id),
              className: `flex-1 min-h-10 px-3 py-2 rounded-lg text-xs font-black transition-all cursor-pointer whitespace-nowrap flex items-center justify-center gap-1.5 border ${active ? "bg-surface-card text-accent-text border-line shadow-xs" : "border-transparent text-text-muted hover:text-text-primary"}`,
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { className: "w-3.5 h-3.5 shrink-0" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: tab.label })
              ]
            },
            tab.id
          );
        })
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsx(AnimatePresence, { mode: "wait", initial: false, children: /* @__PURE__ */ jsxRuntimeExports.jsx(
      motion.div,
      {
        initial: { opacity: 0, y: 6 },
        animate: { opacity: 1, y: 0 },
        exit: { opacity: 0, y: -4 },
        transition: { duration: 0.16, ease: [0.22, 1, 0.36, 1] },
        children: /* @__PURE__ */ jsxRuntimeExports.jsx(
          MoonSubTabs,
          {
            activeSubTab,
            currentPhase,
            targetHijriDay,
            currentMansion,
            toArabicNumbers,
            onNavigateTab,
            onJumpToHijriDay: handleJumpToHijriDay
          }
        )
      },
      activeSubTab
    ) })
  ] });
};
export {
  LUNAR_MANSIONS,
  MoonPhases,
  MoonPhases as default
};
