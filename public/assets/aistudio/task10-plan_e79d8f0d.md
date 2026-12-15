# خطة معمارية وتنفيذية: Task 10 (`RingCoordinator`) و Task 10.5 (`KhushuManager`)

> **حالة الوثيقة:** خطة تصميمية للمراجعة فقط — **لم يتم تعديل أي ملف كود** (تلتزم الوثيقة بالقواعد المقفولة في `AGENTS.md` و`docs/locked-registry.md`، ولا تمس `REFERENCE.md`).

---

## 1. إثبات السبب الجذري لحادثة العصر (من الكود الفعلي)

**السيناريو المُبلَّغ عنه:**
- أذان العصر: `2:42`
- الخشوع التلقائي: يبدأ بعد الأذان بـ `10` دقائق (`2:52`) لمدة `15` دقيقة (ينتهي `3:07`).
- منبه مخصص ("تنبيه بعد الأذان"): مضبوط بعد الأذان بـ `10` دقائق (`2:52` — نفس دقيقة بداية الخشوع).
- النتيجة الفعلية: الإشعار ظهر في `3:08`، أي أن المنبه **تأجل** إلى ما بعد انتهاء الخشوع **وتم كتمه**.

### 1.1 ما هو مثبت 100% من الكود الفعلي

1. **لماذا تأجّل المنبه من `2:52` إلى `3:07` وقت الجدولة؟**
   - في `src/services/athanAlarmPlugin.ts` داخل الدالة `buildNativePrayerTimeAlarms` → `addCustomAlarmsForDay` (أسطر `602–621`):
     - لأي منبه مخصص نسبي (`alarm.relation === 'after'`) مع تفعيل الخشوع التلقائي (`khushuEnabled`)، يحسب الكود نافذة الخشوع:
       - `iqamaTimeMs = computeKhushuStartMs(prayerTimeMs, iqamaOffset)` (`2:42 + 10m = 2:52`)
       - `khushuEndTimeMs = iqamaTimeMs + duration * 60000` (`2:52 + 15m = 3:07`)
     - ثم ينفذ فحص التصادم صراحةً (أسطر `616–620`):
       ```ts
       if (timeMs >= iqamaTimeMs && timeMs < khushuEndTimeMs) {
         const oldTime = timeMs;
         timeMs = khushuEndTimeMs;
         console.log(`[ALARM] kind=custom shifted from=... to=... reason=khushu_window_collision`);
       }
       ```
     - لأن `2:52 >= 2:52 && 2:52 < 3:07`، تم تعديل وقت المنبه وقت الجدولة من **`2:52` إلى `3:07`** قبل أن يرن أصلاً.

2. **لماذا تم كتم المنبه عند وصوله قرب `3:07`؟**
   - منبه الخشوع (`Asr_khushu` عند `2:52`) يستدعي `AthanAlarmReceiver.onReceive` (`AthanAlarmReceiver.kt:654–667`) → `KhushuRestoreReceiver.activateKhushuDirectly` (`KhushuRestoreReceiver.kt:302–457`).
   - دالة جدولة الاستعادة `KhushuRestoreReceiver.scheduleRestoreAlarmSafely` (`KhushuRestoreReceiver.kt:206`) تحسب موعد الاستعادة من لحظة التنفيذ الفعلية وليس من `2:52:00.000` الحتمية:
     `val triggerAt = System.currentTimeMillis() + (durationMinutes * 60_000L)`
   - إذا استلم نظام أندرويد بث `Asr_khushu` بعد `2:52:00` ولو بـ ثانية أو بضع ثوانٍ (أو دقائق إذا غاب إذن `canScheduleExactAlarms()` وسقط في مسار `setAndAllowWhileIdle` في `KhushuRestoreReceiver.kt:244–254`)، يصبح وقت انتهاء الخشوع الفعلي `3:07:xx` متأخراً عن `3:07:00.000`.
   - عندما يصل المنبه المخصص عند `3:07` قبل تشغيل `KhushuRestoreReceiver` للاستعادة، يتحقق `AthanAlarmReceiver.onReceive` (`AthanAlarmReceiver.kt:383`) من `KhushuRestoreReceiver.isKhushuActive(context)` (`KhushuRestoreReceiver.kt:165–184`)، والتي ترى `elapsedMs < totalMs` فتُرجِع `true`.
   - يمرَّر `isKhushuActive = true` إلى `AlertDuringKhushuPolicy.evaluate` (`AlertDuringKhushuPolicy.kt:46–56, 65–66`)، فيفرض:
     - `effectiveIsSilent = true`
     - `soundUriRequired = false`
     - `channelId = "salah_custom_alarms_silent"`
     - `reason = "muted_for_khushu"`
   - بالتالي يُنشر الإشعار عبر القناة الصامتة بلا صوت عبر `showCustomAlarmNotification` (`AthanAlarmReceiver.kt:182–273`).

3. **لماذا ظهر الإشعار في `3:08` بدلاً من `3:07`؟ (احتمالان مثبتان في الكود + ما يلزم لحسمهما)**
   - **المسار الكودي المثبت أ (`same_minute_priority` + منبه آخر في النافذة):**
     - في `src/utils/alarmUtils.ts:67–78` يوجد منبه افتراضي مفعّل (`alarm_evening_adhkar` — "أذكار المساء") مضبوط بعد العصر بـ `20` دقيقة (`2:42 + 20m = 3:02`).
     - لو كان هذا المنبه (أو أي منبه مخصص آخر بين `2:52` و`3:06`) مفعلاً، فإن `addCustomAlarmsForDay` (`athanAlarmPlugin.ts:616–620`) يحول **كلا المنبهين** إلى `3:07`.
     - بعد ذلك، تمر مصفوفة المنبهات على حلقة حل تصادم نفس الدقيقة في `buildNativePrayerTimeAlarms` (`athanAlarmPlugin.ts:822–858`)، والتي تُبقي الأول عند `3:07` وتدفع الثاني **دقيقة كاملة للأمام** (سطر `852`):
       `curr.timeMs = (Math.floor(curr.timeMs / 60000) + 1) * 60000 + (curr.timeMs % 60000)` → **`3:08`**!
   - **المسار النظامي ب (إزاحة `AlarmManager` / Doze):**
     - إذا كان هناك منبه واحد فقط عند `3:07:00`، فإن نظام أندرويد في وضع الخمول/توفير البطارية قد يؤخر بث `AlarmManager` من `3:07:00` لبضع عشرات من الثواني فيُعرض ختم الإشعار في `3:08`.
     - وإذا كان الخشوع قد تأخر تفعيله أصلاً بسبب سقوط `scheduleRestoreAlarmSafely` أو `reconcile` في `setAndAllowWhileIdle` (أو ضبط الخشوع على `dnd` مع `INTERRUPTION_FILTER_NONE` حيث يمنع أندرويد صوت قناة الإشعار إن لم يتخطَّ القناة `canBypassDnd`), فسيكون الخشوع لا يزال نشطاً عند `3:08` أيضاً!

### 1.2 ما الذي ينقص إثباته من السجلات وكيفية جمعه

الكود يثبت يقيناً **أصل الإزاحة (`2:52 -> 3:07`)** و**آلية الكتم (`muted_for_khushu`)** و**آلية الإزاحة لدقيقة إضافية (`same_minute_priority` `3:07 -> 3:08`)**. لكن للتمييز الحاسم بين (المسار أ مقابل المسار ب) ومعرفة السبب الدقيق لدقيقة `:08` ولحظة استعادة الخشوع في تلك الواقعة، يلزم استخراج السجل الفعلي من الجهاز عبر الدوال الموجودة بالفعل في `AthanAlarmPlugin.kt`:
- استدعاء `getAlarmDiagnostics()` (`AthanAlarmPlugin.kt:1399–1508`) و`getNativeEventLog(100)` (`AthanAlarmPlugin.kt:1775–1805`) من شاشة التشخيص أو جسر Capacitor، لقراءة:
  1. `savedAlarms`: لمعرفة هل `timeMs` المخزن للمنبه المخصص هو `3:07` أم `3:08` (يثبت ما إذا كانت الإزاحة تمت من `same_minute_priority` أم من تأخير نظام أندرويد).
  2. حدث `fire_received` (`AthanAlarmReceiver.kt:364–371`): يعطي التوقيت الدقيق بالملي ثانية (`timestampMs`)، و`chanId`، و`chanSound`، و`ringerMode`، و`filter`، و`bypassDnd`.
  3. أحداث `khushu_result` و`KHUSHU_RESTORE_SCHEDULED` و`KHUSHU_RESTORED`: تحسم متى بدأ الخشوع فعلياً ومتى أُطلق منبه الاستعادة وهل `isExact=true` أم `false`.
  4. `athan_fire_events` (`logFireEvent`, `AthanAlarmReceiver.kt:43–73`): يظهر قرار التنفيذ الفعلي مثل `custom_alarm_notification (sound muted for khushu)`.

**الأصل المعماري للخطأ:** تم التعامل مع وضع الخشوع كأنه **قفل يمنع الصوت** (في الجدولة بترحيل المنبهات لآخر الخشوع، وعند التشغيل بتحويل القنوات لصامتة). الصحيح معمارياً:
- **الخشوع حالة زمنية مستقلة** تتحكم في كتم رنين الهاتف وإشعاراته العامة (مع بقاء المنبهات والأذان عبر قناة تنبيه صريحة غير مكتومة).
- **`RingCoordinator` هو المالك الوحيد للصوت وقت الرنين.**

---

## 2. خريطة الملكية الحالية (Current Ownership Map)

### 2.1 جدول المكونات الحالية في الكود

| المكون / الملف | الدالة / المسؤولية الحالية | ما يملكه فعلياً الآن | ملاحظات |
|---|---|---|---|
| `src/domain/notifications/UnifiedNotificationOrchestrator.ts` | `orchestratePrayerAlarms` (سطر `50`) و`syncAllNotificationChannels` (سطر `158`) | نقطة الدخول الموحدة (المقفولة في Registry) لمزامنة الـ SW وبناء وإرسال جدول Native | المسار الثاني (`syncAllNotificationChannels`) لا يبني المنبهات المخصصة أصلاً بخلاف الأول |
| `src/services/athanAlarmPlugin.ts` | `buildNativePrayerTimeAlarms` (`492`)، `addCustomAlarmsForDay` (`509`)، `syncPrayerMuezzinsToNative` (`1329`) | بناء قائمة 30 يوم، إزاحة المنبهات عن الخشوع (`602–621`)، إزاحة تعارض نفس الدقيقة (`822–858`)، رفع ملفات الأذان | يعدّل أوقات المنبهات عند الجدولة بناءً على حالة الخشوع |
| `src/services/AlarmReconciliationService.ts` | `reconcileAlarms` (`26`) | مصالحة يومين فقط عبر `syncAllNotificationChannels` | مسار موازٍ لـ `usePrayerScheduler` في استدعاء الجدولة |
| `src/services/NotificationScheduler.ts` | `schedule` (`23`)، `cancel` (`114`) | جدولة فورية لـ Native أو `setTimeout` للويب | يستخدمه `AlarmReconciliationService.scheduleTestAlarm` |
| `android/.../AthanAlarmPlugin.kt` | `reconcileAlarmsInternalStatic` (`241`)، `saveAthanFileChunk` (`1096`)، `getDeterministicRequestCode` (`123`) | تسجيل نافذة 14 يوم في `AlarmManager`، التحقق من ملفات الأذان | `saveAthanFileChunk` يقيس `durationMs` (`1145`) ثم يتجاهله ولا يحفظه |
| `android/.../ScheduleRenewalWorker.kt` | `doWork` (`22`) | تجديد نافذة 14 يوم من `KEY_SAVED_ALARMS` عبر WorkManager | يحذف الأذانات المعطلة فقط |
| `android/.../AthanBootReceiver.kt` | `onReceive` (`18`)، `restoreAlarms` (`60`)، `restoreKhushuState` (`43`) | إعادة تسجيل المنبهات بعد الإقلاع وتحديث مدة استعادة الخشوع النشط | يعيد جدولة الخشوع النشط فقط؛ لا يملك قائمة فترات أو خشوع منتظر |
| `android/.../AthanAlarmReceiver.kt` | `onReceive` (`276`)، `showCustomAlarmNotification` (`182`)، `showPreAlertNotification` (`767`)، `showPostAlertNotification` (`847`) | تشغيل الأذان بتمريره إلى `AthanForegroundService`، وتشغيل صوت المنبهات المخصصة والقبلية والبعدية عبر **NotificationChannel.setSound**، وتفعيل الخشوع التلقائي أو المؤجل | يربط القرار الصوتي مباشرة مع `AlertDuringKhushuPolicy`؛ ثوابت `CUSTOM_ALARM_CHANNEL_ID` (`40–41`) غير مستخدمة فعلياً |
| `android/.../AthanForegroundService.kt` | `onStartCommand` (`60`)، `playLocalAthanAudio` (`95`) | المالك Native الوحيد لـ `MediaPlayer` للأذان (`USAGE_ALARM`)، مهلة `TIMEOUT_MS = 600000L` (`31`) | لا يطلب `AudioFocus`، لا يطلق `AUDIO_STARTED`/`AUDIO_COMPLETED`، ولا يدير طابوراً للمنبهات |
| `android/.../AlertDuringKhushuPolicy.kt` | `evaluate` (`41`) | فرض الكتم (`effectiveIsSilent = true`) وتحويل المنبه المخصص والبعدي لقنوات صامتة أثناء الخشوع | يتناقض مباشرة مع قاعدة أن الخشوع لا يمنع المنبه من الرنين |
| `android/.../CustomAlarmKhushuDecision.kt` | `evaluate` (`39`)، `resolveOverlap` (`104`) | حساب تأجيل الخشوع التابع للمنبه المخصص بمدة تقديرية (`measuredDurationMs + 4000ms`) | حل مؤقت (`R12a`) قبل وجود `AUDIO_COMPLETED` الفعلي |
| `android/.../KhushuRestoreReceiver.kt` | `activateKhushuDirectly` (`302`)، `restoreOriginalState` (`498`)، `scheduleDeferredKhushu` (`86`) | مالك حالة هاتف واحدة فقط (`KEY_IS_ACTIVE`)، يحفظ `KEY_ORIGINAL_RINGER` و`KEY_ORIGINAL_FILTER` ويطبق الكتم/DND | يرفض أي طلب متداخل (`ALREADY_ACTIVE`) ولا يتحقق إن كان المستخدم قد غيّر وضع الهاتف يدوياً قبل الاستعادة |
| `android/.../KhushuActivationCoordinator.kt` | `execute` (`22`) | تغليف تفعيل الخشوع بمعاملة (Transaction) أحادية الجلسة | يمنع التمديد أو الدمج عبر حارس `isAlreadyActive()` (`24`) |
| `android/.../KhushuModePlugin.kt` | `activate` (`76`)، `deactivate` (`111`)، `getStatus` (`126`) | جسر Capacitor بين الواجهة و`KhushuRestoreReceiver` | لا يعرض معلومات الفترات المدمجة |
| `android/.../SalahWidgetProvider.kt` | `onReceive` (`335`) | زر تفعيل/إلغاء الخشوع السريع من الودجت (`ACTION_TOGGLE_KHUSHU`) | يستدعي `activateKhushuDirectly` / `restoreOriginalState` مباشرة |
| `src/hooks/usePrayerScheduler.ts` | `checkTimesAndAlarms` (`164`) | حلقة ثانية بالـ Worker لتشغيل الأذان والمنبهات في الواجهة (JS) | يحسب `getAlarmPriorityScore` (`211–231`)، ويُصمّت كل منبهات نفس الدقيقة بعد الأول (`soundType: 'silent'` في `308, 326`) |
| `src/hooks/useAthanPlayer.ts` | `triggerAthan` (`358`)، `playAudioTrack` (`143`) | تشغيل الأذان بالـ Web `HTMLAudioElement` داخل التطبيق | يستدعي `stopNativeAthan()` (`369`) لقتل صوت الخدمة الأصلية عند فتح التطبيق! |
| `src/hooks/useCustomAlarmTrigger.ts` | `executeCustomAlarmTrigger` (`25`) | تشغيل المنبهات في الواجهة عبر `playSpiritualSound` + تفعيل `KhushuMode.activate` على الويب | ينافس مسار Native إذا كان التطبيق مفتوحاً |
| `src/domain/khushu/useKhushuAutoScheduler.ts` | `checkCycle` (`49`) | فحص كل 15 ثانية لتفعيل الخشوع التلقائي في الواجهة (`autoWithIqama`) | يستدعي `activate` بشكل موازٍ لمنبه Native `_khushu` |
| `src/utils/spiritualAudio.ts` | `playSpiritualSound` (`104`)، `playSpiritualChime` (`6`)، `playSpiritualSpeech` (`65`) | تشغيل صوتيات التذكير في الويب (`HTMLAudioElement`، `WebAudio`، `speechSynthesis`) | بدون طابور أو تنسيق مع الأذان أو الأذكار |
| `src/hooks/useSmartNotifications.ts` | `playAyahAt` (`108`)، `completeReadingPortion` (`179`) | مشغل تلاوة مستقل + `playSpiritualChime` | لا يمر عبر منسق صوت موحد |
| `src/components/khushu/useKhushuAudio.ts` | `playAmbientAudio` (`35`) | توليد صوت خلفي (مطر/نسيم/مجرى) عبر `AudioContext` مستقل | لا يتوقف تلقائياً عبر منسق الصوت |
| `src/components/settings/adhan/useAdhanAudioLogic.ts` & `AlarmEditModal.tsx` | معاينة الأذان ونغمات المنبهات | `HTMLAudioElement` منفصل للمعاينة داخل الإعدادات | معاينات يدوية بالواجهة |

### 2.2 التداخلات والتعارضات المكتشفة (Overlapping Ownerships)

1. **جدولة vs وقت الرنين:** منطق تعارض نفس الدقيقة ومنطق الخشوع يتدخلان عند الجدولة (`athanAlarmPlugin.ts:602-621, 822-858`) فيغيران مواقيت المنبهات بدلاً من معالجة التزاحم وقت الرنين.
2. **صوت قناة الإشعارات vs `MediaPlayer`:** الأذان يعمل في `AthanForegroundService` بـ `MediaPlayer`، بينما المنبهات المخصصة والبعدية والقبلية تعتمد على `NotificationChannel.setSound()` داخل `AthanAlarmReceiver` (`AthanAlarmReceiver.kt:227, 802, 892`) — مما يجعل إشارة انتهاء الصوت الفعلية `AUDIO_COMPLETED` **غير موجودة**، ويدفع Android لخلط أو كتم الأصوات تبعاً لحالة القناة وDND.
3. **تنافس JS vs Native:** عند فتح التطبيق وقت الرنين، `useAthanPlayer.triggerAthan` يوقف الخدمة الأصلية (`stopNativeAthan` في سطر `369`) ويشغّل `HTMLAudioElement` بدلاً منها، بينما `usePrayerScheduler` يحكم بأولوية مخصصة (`getAlarmPriorityScore`) ويُصمّت بقية منبهات نفس الدقيقة (`326`).
4. **تنافس تفعيل الخشوع:** 4 مصادر مستقلة تستدعي `KhushuRestoreReceiver.activateKhushuDirectly` / `KhushuMode.activate`: منبه Native `khushu`، المنبه المخصص `custom` (مؤجل أو فوري)، `useKhushuAutoScheduler` كل 15 ثانية، و`SalahWidgetProvider`/`KhushuModeSheet`.
5. **أذكار ومشغلات متعددة بالواجهة:** `useSmartNotifications` و`spiritualAudio.ts` و`useKhushuAudio.ts` تفتح مسارات صوت متوازية دون `AudioFocus` أو أولوية موحدة.
6. **تضارب فحص `RingerMode` والـ DND:** `AlertDuringKhushuPolicy.kt` يتعارض مع هدف عدم منع الخشوع للمنبهات، بينما `KhushuRestoreReceiver.restoreOriginalState` يعيد قيم قديمة حتى لو غيّر المستخدم هاتفَه يدوياً أثناء الخشوع.
7. **غياب الرموز المطلوبة معمارياً حالياً:** `RingCoordinator` و`RingRequest` و`KhushuManager` و`GAP_AFTER_MS` و`fadeInMs` و`AUDIO_STARTED` و`AUDIO_COMPLETED` و`requestAudioFocus` كلها **مش موجودة** في الكود الحالي.

---

## 3. تصميم Task 10: `RingCoordinator` (المالك الوحيد للصوت وقت الرنين)

### 3.1 القواعد والحدود المعمارية لـ Task 10

- **سلم الأولوية الصوتية (الثابت):**
  `ATHAN (4) > CUSTOM_ALARM (3) > PRE/POST_ATHAN (2) > DHIKR (1)`
- **منبه مقطوع أو متزاحم مع الأذان:** إذا وصل الأذان أثناء تشغيل `CUSTOM_ALARM` (أو `PRE/POST_ATHAN`), يتوقف الصوت الحالي فوراً ويُعاد إدراج المنبه المقطوع في قائمة الانتظار بحالة **`deferred`** (لا يُلغى) ليعاد تشغيله بعد انتهاء الأذان (`AUDIO_COMPLETED` + `GAP_AFTER_MS`). إذا كان الصوت الجاري `DHIKR` (أولوية أدنى)، يُنهى/يُقطع؛ (انظر القسم 9 لتأكيد ما إذا كان `DHIKR` يُؤجّل أيضاً أم يُقطع كـ `skipped/interrupted`).
- **منبهين في نفس الدقيقة:** يرنّان بالترتيب نفسه الموجود في قائمة منبهات المستخدم (`salah_custom_alarms` index `listOrder`) مع فاصل ثابت `GAP_AFTER_MS` (مثلاً `1500ms`) بين `AUDIO_COMPLETED` للأول و`AUDIO_STARTED` للثاني. **لا توجد أولوية يختارها المستخدم ولا شاشة حل تعارض.**
- **صوت واحد في كل مرة + تسجيل كل طلب:** كل طلب صوتي يدخل المنسق يُسجَّل مصيره بوضوح ضمن أحد الحالات الأربع: `played` | `deferred` | `skipped` | `error` في السجل الأصلي الدائم.
- **نهاية الصوت بالحدث الفعلي:** تحدد نهاية الصوت من `MediaPlayer.OnCompletionListener` (تُطلق `AUDIO_COMPLETED`) مع مؤقت احتياطي (`safetyTimeoutMs`) فقط في حال تعلّق المشغل، وليس من مدة افتراضية.
- **الأحداث الصادرة:** يُطلق `RingCoordinator` حدثين بمعرّف الطلب `requestId`:
  - `AUDIO_STARTED(requestId, kind, triggerId, startedAtMs)`
  - `AUDIO_COMPLETED(requestId, kind, triggerId, completedAtMs, reason)` (`natural` | `timeout` | `stopped` | `preempted` | `error`)
  وهما ما سيبني عليه `KhushuManager` في Task 10.5.
- **الخشوع لا يمنع المنبه أبداً:** كل الأصوات المنسقة (أذان + منبهات مخصصة + قبل/بعد الأذان) تُشغَّل عبر `MediaPlayer` بـ `AudioAttributes.USAGE_ALARM` + طلب `AudioManager.requestAudioFocus` (`AUDIOFOCUS_GAIN_TRANSIENT_MAY_DUCK` أو `AUDIOFOCUS_GAIN_TRANSIENT`), مع ترك الإشعار نفسه **مرئياً فقط (Silent Visual Notification)** لضمان استقرار `AUDIO_COMPLETED` وعدم خضوعه لكتم قناة الإشعار.
- **قياس مدة ملف الأذان وقت التحميل/الحفظ:** في `AthanAlarmPlugin.kt` (`saveAthanFileChunk` و`saveAthanFile` و`setNativeAthanFiles`) وعند أول تحميل لملفات `R.raw`، يُقاس `durationMs` عبر `MediaMetadataRetriever` ويُخزّن في `SharedPreferences` (`athan_duration_ms_<key>`) ليُستخدم في حساب نافذة التشغيل المتوقعة و`safetyTimeoutMs = expectedDurationMs + SAFETY_TIMEOUT_PADDING_MS` (وللأذان الجديد غير المقاس تُستخدم المدة الافتراضية `DEFAULT_ATHAN_EXPECTED_DURATION_MS = 240_000L`).
- **pre-roll كـ `fadeInMs`:** دعم تدرج مستوى الصوت في بداية التشغيل من `0.05f` إلى `1.0f` خلال `fadeInMs` (مثلاً `1500ms` اختياري/قابل للتهيئة) عبر تحديث دوري لطيف على `Handler` الرئيسي للـ `MediaPlayer` قبل الاستقرار عند مستوى الصوت الكامل.
- **خارج نطاق Task 10:** قاعدة بيانات الجدولة المركزية وrolling-window، وميزة الميكروفون قبل الأذان.

### 3.2 الواجهات وهياكل البيانات الجديدة

#### أ. `RingModels.kt` (منطق نقي خالٍ من `Context` وقابل لاختبار JVM)
```kotlin
enum class RingPriority(val rank: Int) {
    ATHAN(4),
    CUSTOM_ALARM(3),
    PRE_POST_ATHAN(2),
    DHIKR(1);

    companion object {
        fun fromAlarmType(alarmType: String): RingPriority = when (alarmType.lowercase().trim()) {
            "athan" -> ATHAN
            "custom" -> CUSTOM_ALARM
            "prealert", "postalert" -> PRE_POST_ATHAN
            "dhikr" -> DHIKR
            else -> CUSTOM_ALARM
        }
    }
}

enum class RingOutcome { PLAYED, DEFERRED, SKIPPED, ERROR }

data class RingRequest(
    val requestId: String,          // UUID أو "${triggerId}_${scheduledMs}"
    val triggerId: String,          // المعرف المرجعي للحدث (مثل prayerKey أو custom_<id>)
    val priority: RingPriority,
    val alarmType: String,          // "athan" | "custom" | "prealert" | "postalert" | "dhikr"
    val listOrder: Int,             // ترتيب الظهور في قايمة منبهات المستخدم
    val scheduledMinuteBucket: Long,
    val createdAtMs: Long,
    val soundSource: RingAudioSource,
    val notifyMode: String = "both", // "both" | "sound" | "notification" | "silent"
    val fadeInMs: Long = 0L,
    val expectedDurationMs: Long? = null,
    val title: String,
    val body: String,
    val isFajr: Boolean = false,
    val prayerKey: String = ""
)

sealed class RingAudioSource {
    data class LocalFile(val path: String) : RingAudioSource()
    data class RawResource(val rawName: String) : RingAudioSource()
    data class SoundType(val soundType: String) : RingAudioSource()
    object SystemDefaultAlarm : RingAudioSource()
}

data class RingEvent(
    val type: String, // "AUDIO_STARTED" | "AUDIO_COMPLETED"
    val requestId: String,
    val triggerId: String,
    val alarmType: String,
    val timestampMs: Long,
    val reason: String // "natural" | "timeout" | "preempted" | "stopped" | "error"
)
```

#### ب. `RingQueuePolicy.kt` (منطق القرار الصرف لاختبارات JVM Unit)
تحتوي على الخوارزميات الصافية للـ `RingCoordinator`:
- `decideIncoming(currentActive: RingRequest?, newRequest: RingRequest, queue: List<RingRequest>)`:
  1. إذا `notifyMode in ["notification", "silent"]` أو `soundType in ["silent", "vibrate"]` → يُصنَّف الطلب فوراً **`SKIPPED`** (يُعرض الإشعار البصري دون حجز قناة الصوت).
  2. إزالة التكرار (Deduplication): إذا نفس `requestId` أو نفس `(prayerKey, scheduledMinuteBucket)` للـ `ATHAN` قد أُنجز أو نُفّذ بالفعل، أو انتهت نافذة الأذان (`now - scheduledMs > staleAthanWindowMs`) عند إعادة التشغيل → **`SKIPPED`** (`reason = "duplicate_or_stale"`).
  3. إذا لا يوجد صوت نشط الآن: يبدأ التشغيل فوراً (`PLAYED` عند البدء).
  4. إذا يوجد صوت نشط:
     - إن كان `newRequest.priority.rank > currentActive.priority.rank` (مثلاً وصول `ATHAN` أثناء تشغيل `CUSTOM_ALARM`): يقطع الحالي فوراً؛ وإذا كان الحالي قابلاً للتأجيل (`CUSTOM_ALARM` أو `PRE_POST_ATHAN`) يُعاد وضعه في الطابور وتُسجل له حالة **`DEFERRED`** (`reason = "preempted_by_${newRequest.alarmType}"`).
     - وإلا (أولوية مساوية أو أقل): يدخل الطابور بحالة **`DEFERRED`** (`reason = "queued_behind_${currentActive.alarmType}"`).
- **ترتيب الطابور:**
  `compareByDescending<RingRequest> { it.priority.rank }.thenBy { it.scheduledMinuteBucket }.thenBy { it.listOrder }.thenBy { it.createdAtMs }`
  هذا يضمن أن منبهين من نفس الأولوية وفي نفس الدقيقة يرنّان بترتيب قائمة المستخدم (`listOrder`) وبفاصل `GAP_AFTER_MS` بعد `AUDIO_COMPLETED`.

### 3.3 الملفات الجديدة والمعدّلة في Task 10 (مع السبب لكل تغيير)

| المسار | نوع التغيير | السبب |
|---|---|---|
| `android/.../ring/RingModels.kt` | **جديد** | تعريف موحد لـ `RingRequest`, `RingPriority`, `RingOutcome`, `RingEvent`, `RingAudioSource` (مع إتاحة اختباره في JVM بدون Android Context). |
| `android/.../ring/RingQueuePolicy.kt` | **جديد** | فصل قواعد الأولوية، التأجيل عند مقاطعة الأذان، ترتيب نفس الدقيقة حسب `listOrder`، منع التكرار، وحساب `safetyTimeoutMs`. |
| `android/.../ring/RingCoordinator.kt` | **جديد** | المنسق الوحيد للصوت على مستوى Native (Singleton تسلسلي عبر `HandlerThread` / `SerialExecutor`)؛ يدير الطابور، يطلق `AUDIO_STARTED`/`AUDIO_COMPLETED`، يسجل `played`/`deferred`/`skipped`/`error` في `AthanAlarmPlugin.logNativeEvent` + `ring_request_log_json`، ويشغّل `GAP_AFTER_MS` بين الطلبات. |
| `android/.../ring/RingPlaybackService.kt` (أو تطوير `AthanForegroundService.kt` ليتحول إلى خدمة التشغيل الموحدة) | **تعديل / إعادة توظيف `AthanForegroundService.kt`** | توحيد تشغيل الأذان والمنبهات المخصصة والقبلية والبعدية والذكر داخل `ForegroundService` واحد يستخدم `MediaPlayer` + `USAGE_ALARM` + `AudioFocusRequest` + `fadeInMs` + `WakeLock` + إشعار مرئي صامت للمنبهات وإشعار ملء الشاشة للأذان، لإنتاج إشارة `AUDIO_COMPLETED` حقيقية (مع الإبقاء على `ACTION_STOP_ATHAN` والتوافق مع الواجهة). |
| `android/.../plugins/AthanAlarmReceiver.kt` | **تعديل** | تحويل `onReceive` لجميع الأنواع الصوتية (`athan`, `custom`, `prealert`, `postalert`) لتمرير `RingRequest` إلى `RingCoordinator` بدلاً من تشغيل `NotificationChannel` صوتي منفصل لكل نوع؛ فصل عرض الإشعار المرئي الصامت عن تشغيل الصوت؛ وإزالة كتم `AlertDuringKhushuPolicy` عن المنبهات. |
| `android/.../plugins/AthanAlarmPlugin.kt` | **تعديل** | 1) تمرير `listOrder` و`expectedDurationMs` في `reconcileAlarmsInternalStatic` و`createAthanIntent`. 2) حفظ `durationMs` المقاس بـ `MediaMetadataRetriever` داخل `saveAthanFileChunk` (`1145`) و`saveAthanFile` (`1224`) و`setNativeAthanFiles` في `SharedPreferences` (`athan_duration_ms_<key>`) ليستخدمه `RingCoordinator` كنافذة تشغيل متوقعة. 3) إضافة دوال قراءة `getRingRequestLog` و`enqueueDhikrRing` / `stopRing` لربط الويب بالمنسق عند الحاجة. |
| `android/.../plugins/AlertDuringKhushuPolicy.kt` | **تعديل (جراحي مؤقت)** | تعديل نقطة الكتم فقط: أثناء الخشوع لا يُحوَّل المنبه إلى صامت (`effectiveIsSilent` يعتمد على إعدادات المنبه نفسها `isOriginallySilent` فقط وليس `isKhushuActive`) — انظر القسم `3.4`. |
| `src/services/athanAlarmPlugin.ts` | **تعديل** | 1) إزالة كتلة `khushu_window_collision` (`602–621`) التي كانت ترحّل المنبه لما بعد الخشوع. 2) إزالة ترحيل `same_minute_priority` للمنبهات المخصصة (`822–858`) مع حقن `listOrder` من ترتيب `salah_custom_alarms` حتى يعالجها `RingCoordinator` في نفس الدقيقة بفاصل `GAP_AFTER_MS`. 3) واجهة استدعاء `enqueueRingRequest` / استقبال أحداث `AUDIO_STARTED`/`AUDIO_COMPLETED`. |
| `src/hooks/usePrayerScheduler.ts` | **تعديل** | في حالة التشغيل داخل Capacitor Native: منع `usePrayerScheduler` من منافسة Native بتشغيل صوت موازٍ، أو تمرير طلبات الواجهة لـ `RingCoordinator`؛ وفي مسار الويب: استبدال `getAlarmPriorityScore` (`211–231`) وإصمات المنبهات الثانوية (`322–337`) بطابور متسلسل بنفس ترتيب القائمة وبفاصل `GAP_AFTER_MS`. |
| `src/hooks/useAthanPlayer.ts` & `src/hooks/useCustomAlarmTrigger.ts` | **تعديل** | توحيد التنسيق بين تشغيل الواجهة و`RingCoordinator`: إيقاف التضارب الصوتي (عدم استدعاء `playAudioTrack` المزدوج إذا كان `RingCoordinator` يدير الصوت على Native إلا كـ UI/Fallback، مع إغلاق مشغل الأذكار/القرآن عند دخول صوت أعلى). |
| `android/.../plugins/AlertDuringKhushuPolicyTest.kt` و`src/domain/khushu/alertDuringKhushuPolicy.ts` | **تعديل متزامن** | تحديث الاختبارات والمحاكاة لتعكس أن الخشوع **لا يكتم المنبهات** بعد الآن (أو تجميد/نقل القاعدة القديمة صراحةً). |

### 3.4 نقطة الاتصال المؤقتة مع الخشوع حتى Task 10.5

لضمان أن المنبهات (مثل `2:52` في حادثة العصر) ترن في موعدها فوراً في Task 10 **دون بناء دمج الفترات بعد**:
1. **حذف إزاحة الجدولة في TS (`src/services/athanAlarmPlugin.ts:602–621`):** عدم تعديل `timeMs` للمنبه المخصص ليصبح `khushuEndTimeMs`. يظل وقته `2:52` كما ضبطه المستخدم.
2. **تعديل نقطة الكتم في Kotlin (`AlertDuringKhushuPolicy.kt:46–56` و`AthanAlarmReceiver.kt:439–454, 634–647`):**
   - جعل `effectiveIsSilent = isOriginallySilent` دائماً بغض النظر عن `input.isKhushuActive`.
   - في `RingPlaybackService` (أو `AthanForegroundService`)، المنبه يعمل عبر `MediaPlayer` بـ `AudioAttributes.USAGE_ALARM` (الذي يتخطى `RINGER_MODE_SILENT` بطبيعته في أندرويد) وتوضع قيمة الاهتزاز عبر `USAGE_ALARM` دون تحويل قناة المنبه إلى صامتة.
3. **تنسيق مؤقت لتأجيل الخشوع بعد انتهاء صوت المنبه (`AthanAlarmReceiver.kt:506–615` + `KhushuRestoreReceiver.kt`):**
   - إذا كان لمنبه `2:52` خاصية `autoKhushu=false` (كمنبه "تنبيه بعد الأذان" في مثالنا) بينما منبه الخشوع التلقائي `Asr_khushu` عند `2:52`:
     - في اللحظة `2:52` يرن المنبه عبر `RingCoordinator` (`AUDIO_STARTED`), ولا يكتمه الخشوع!
     - وفي حال وقع المنبه والخشوع في نفس الدقيقة قبل وجود `KhushuManager` (Task 10.5)، يستمع `KhushuRestoreReceiver` مؤقتاً لحالة `RingCoordinator.isPlayingAudio()` قبل استدعاء `activateKhushuDirectly`؛ فإن كان صوت المنبه شغالاً يربط التفعيل بحدث `AUDIO_COMPLETED` مع إبقاء زمن انتهاء الخشوع كما هو. (هذه نقطة الربط المؤقتة البسيطة التي يستبدلها `KhushuManager` بالكامل في Task 10.5).
4. **تنبيه مهم حول `useKhushuAutoScheduler.ts:49–103`:** يجب ألا ينافس الـ 15-second JS poller قرار Native على أجهزة Android عندما يكون التطبيق في الواجهة، لذا يلتزم باستدعاء الواجهة الموحدة أو احترام `RingCoordinator` عبر الجسر في التفعيل.

---

## 4. تصميم Task 10.5: `KhushuManager` (المالك الوحيد لدورة الخشوع وحالة الهاتف)

### 4.1 نموذج البيانات ودمج الفترات (Interval Union Merging)

#### أ. `KhushuIntervalModels.kt` (منطق نقي قابل لاختبار JVM)
```kotlin
enum class KhushuSource { AUTO, ALARM, MANUAL, WIDGET }

data class KhushuRequestedInterval(
    val triggerId: String,          // معرف فريد مثل "Asr_khushu_2026-04-12" أو "custom_123_Asr_177..."
    val source: KhushuSource,       // AUTO | ALARM | MANUAL | WIDGET
    val startMs: Long,
    val endMs: Long,                // طابع زمني مطلق ثابت لا يتزحزح لو تأخر بدء الكتم
    val mode: String = "silent",    // "silent" | "dnd"
    val label: String = ""          // مثل "خشوع صلاة العصر" أو عنوان المنبه المخصص
)

data class MergedKhushuWindow(
    val effectiveStartMs: Long,
    val effectiveEndMs: Long,
    val mergedMode: String,         // "dnd" له أولوية على "silent" إذا اجتمعا
    val activeIntervals: List<KhushuRequestedInterval>, // مرتبة بالبداية
    val isMerged: Boolean           // true فقط إذا كان عدد الفترات المدمجة > 1
)
```

#### ب. قواعد الدمج الحتمية (`KhushuIntervalMerger.kt`)
1. **التكرار لنفس `triggerId` (Idempotency):**
   - إذا وصل طلب بنفس `triggerId` موجود مسبقاً في القائمة النشطة/المجدولة: **تجاهل دون تعديل** (لا يمدد ولا يكرر إشعار ولا يغير حالة).
2. **الاتحاد للمتداخل أو الملزوق (Overlap & Touching Union):**
   - شرط اتصال فترتين `A` و `B` (بعد الترتيب تصاعدياً بـ `startMs`): `B.startMs <= currentEndMs` (أصغر من أو يساوي — يشمل التداخل والالتصاق التام مثل `1:00–1:15` + `1:15–1:25`).
   - النتيجة: `mergedStart = min(A.start, B.start)`، و`mergedEnd = max(A.end, B.end)` — مثال: `1:00–1:15` + `1:10–1:20` = فترة واحدة `1:00–1:20`.
3. **عدم التقصير أبداً (Never Shorten):**
   - عند إضافة فترة جديدة `N` إلى نافذة نشطة تنتهي عند `currentEnd`:
     `newEnd = max(currentEnd, N.endMs)`. إذا كانت `N.endMs <= currentEnd` لا تقصر المدة إطلاقاً، بل تُضاف `N` فقط إلى `activeIntervals` لأغراض التوثيق والعرض (`isMerged = true`).
4. **اختيار النمط (`mode`) عند الدمج:**
   - إذا كانت إحدى الفترات المدمجة تطلب `"dnd"` (مع توفر إذن `isNotificationPolicyAccessGranted`) والأخرى `"silent"`, تُعتمد `"dnd"` أو يحتفظ بالنمط الأعلى (نقطة مؤكدة في القسم 9).

### 4.2 التكامل المبني على الأحداث مع `RingCoordinator`

- `KhushuManager` **لا يستدعي الصوت ولا يُصمّته**، بل يتصل بـ `RingCoordinator` عبر **أحداث ومعرفات الطلبات فقط (`requestId`)**:
  1. يستمع `KhushuManager` لحدثَي `AUDIO_STARTED(requestId)` و`AUDIO_COMPLETED(requestId)`.
  2. عند وصول طلب خشوع (سواء من `KhushuSource.AUTO` أو من `KhushuSource.ALARM` المرتبط بـ `requestId` معين):
     - يُسجَّل الطلب في قائمة الفترات بحدوده المطلقة `(startMs, endMs)`.
     - يفحص `KhushuManager` حالة `RingCoordinator`:
       - إذا كان الصوت **لا يعمل**: يُفعّل الكتم فوراً عند `startMs` ويجدول الاستعادة عند `endMs`.
       - إذا كان الصوت **يعمل حالياً** (`activeRequestId != null`): ينتقل الطلب لحالة `PENDING_AUDIO_COMPLETION(waitingForRequestId)`، **ولا يطبّق كتم الهاتف** حتى يصل حدث `AUDIO_COMPLETED`!
       - عند وصول `AUDIO_COMPLETED` وتفريغ طابور `RingCoordinator` من الأصوات المنتظرة (أو عند مرور `now < endMs`): يبدأ الكتم فعلياً عند لحظة الانتهاء، **مع بقاء وقت النهاية `endMs` ثابتاً بالمطلق** (مثلاً لو طُلبت الفترة `2:52–3:07` وانتهى صوت منبه `2:52` عند `2:52:52`، يُفعَّل الكتم عند `2:52:52` وينتهي عند `3:07:00` وليس `3:07:52`).
       - إذا انقضى `now >= endMs` قبل انتهاء الصوت، تُلغى الفترة المعلقة ولا يُكتم الهاتف.

### 4.3 ملكية حالة الهاتف السابقة والاستعادة الآمنة

في الكود الحالي (`KhushuRestoreReceiver.kt:342-345, 507-534`) يحفظ النظام `KEY_ORIGINAL_RINGER` و`KEY_ORIGINAL_FILTER` فقط، ثم يستعيدها عشوائياً عند الانتهاء حتى لو كان المستخدم قد فتح إعدادات الهاتف بنفسه وغيّر الوضع!

في `KhushuManager` يتم استبدال ذلك بنموذج **اللقطة المرجعية (Pre/Post Snapshot Verification)**:
- عند **أول** دخول من وضع غير نشط (`IDLE -> ACTIVE`) فقط (وليس عند تمديد فترة مدمجة!):
  - يحفظ في `SharedPreferences`:
    - `originalRingerMode`: القيمة قبل تدخل التطبيق
    - `originalInterruptionFilter`: القيمة قبل تدخل التطبيق
    - `appliedRingerMode`: القيمة التي طبّقها التطبيق فعلياً (بعد الـ fallback لـ `VIBRATE` إن وُجد `SecurityException`)
    - `appliedInterruptionFilter`: الفلتر الذي طبّقه التطبيق فعلياً
    - `changedRingerByApp: Boolean` (true فقط إذا `appliedRingerMode != originalRingerMode`)
    - `changedFilterByApp: Boolean` (true فقط إذا `appliedInterruptionFilter != originalInterruptionFilter`)
- عند **الاستعادة (`restoreIfOwned`)**:
  - يفحص الحالة الحالية الفعلية من النظام (`currentRinger`, `currentFilter`):
    - يستعيد `ringerMode` إلى `originalRingerMode` **فقط إذا** كان `changedRingerByApp == true` **و** `currentRinger == appliedRingerMode` (أي لم يغيّره المستخدم يدوياً أثناء الخشوع).
    - يستعيد `interruptionFilter` إلى `originalInterruptionFilter` **فقط إذا** كان `changedFilterByApp == true` **و** `currentFilter == appliedInterruptionFilter`.
  - يسجل في السجل: `KHUSHU_RESTORED` مع سبب كل محور (`restored` | `skipped_user_modified` | `skipped_unchanged_by_app`).

### 4.4 الاستمرارية عبر Native بعد إغلاق التطبيق أو إعادة التشغيل

- **مصدر الحقيقة:** تُحفظ قائمة `KhushuRequestedInterval` وحالة اللقطة الهاتفية وحالة الانتظار داخل `SharedPreferences("KhushuManagerPrefs")` (بصيغة JSON ذرية عبر `commit()` أو التعديل المتزامن من خيط واحد).
- **مؤقتات Native لا JS:** إلغاء مؤقت `setInterval` للجدولة من JS بالكامل ليكون `AlarmManager` (عبر `KhushuManager` / `KhushuRestoreReceiver`) هو المجدول الوحيد لموعد الانتهاء `effectiveEndMs`.
- **عند إعادة التشغيل (`AthanBootReceiver.onReceive`) أو إعادة فتح التطبيق:**
  1. يستدعي `KhushuManager.reconcileOnBootOrInit(context)`.
  2. يحذف كل الفترات التي `endMs <= now`.
  3. إذا كانت هناك نافذة ما زالت سارية (`endMs > now` و`startMs <= now`):
     - يعيد تفعيل/تأكيد حالة الكتم إن لم تكن مطبّقة ويجدول `AlarmManager` على الوقت المتبقي فقط حتى `endMs` المطلق.
  4. إذا كانت كلها منتهية مع وجود لقطة هاتف نشطة من قبل الإقلاع (`isActiveSnapshot == true`):
     - ينفذ `restoreIfOwned(source = "boot_expired_heal")` فوراً ويزيل الإشعار واللقطة.

### 4.5 واجهة المستخدم وشرح الدمج

- إرجاع حقل من `KhushuModePlugin.getStatus()` يحتوي:
  - `active`, `mode`, `remainingSeconds`, `effectiveStartMs`, `effectiveEndMs`
  - `mergedCount: Int` (عدد الفترات المدمجة في النافذة الحالية)
  - `mergeSummary: String?` — يبنى فقط عند `mergedCount > 1` (مثلاً: `"فترة مدمجة: خشوع العصر + منبه قيام الليل (حتى ٠٣:٢٠ م)"`).
- في `KhushuModeDashboardCard.tsx` و`KhushuModeSheet.tsx` (والإشعار الدائم للخشوع في `NotificationManager`):
  - **لا يظهر سطر شرح الدمج أبداً** عندما تكون فترة واحدة فقط نشطة (`mergedCount <= 1`).
  - يظهر شريط/سطر توضيحي بسيط أسفل العداد فقط عندما يكون `mergedCount > 1`.

### 4.6 الملفات الجديدة والمعدّلة في Task 10.5 (مع السبب)

| المسار | نوع التغيير | السبب |
|---|---|---|
| `android/.../khushu/KhushuIntervalModels.kt` | **جديد** | تعريف `KhushuRequestedInterval`, `MergedKhushuWindow`, `KhushuPhoneSnapshot` بقيم ثابتة قابلة للاختبار. |
| `android/.../khushu/KhushuIntervalMerger.kt` | **جديد** | خوارزمية اتحاد الفترات المتداخلة/الملزوقة، ضمان عدم التقصير، ومنع التكرار بـ `triggerId`. |
| `android/.../khushu/KhushuPhoneStateController.kt` | **جديد** | منطق أخذ اللقطة والتحقق من عدم تعديل المستخدم لحالة الهاتف يدوياً قبل الاستعادة. |
| `android/.../khushu/KhushuManager.kt` | **جديد** | المالك الوحيد لدورة حياة الخشوع (يدير قائمة الفترات، يستمع لـ `AUDIO_STARTED`/`AUDIO_COMPLETED` من `RingCoordinator`, يدير `AlarmManager` للانتهاء المطلق، ويحدّث الودجت والإشعارات). |
| `android/.../plugins/KhushuRestoreReceiver.kt` | **تبسيط / تفويض** | يتحول إلى مستقبل بث رفيع يفوّض `ACTION_RESTORE_KHUSHU` إلى `KhushuManager.onRestoreAlarmFired(context)` (وإزالة منطق `ACTION_ACTIVATE_KHUSHU_DEFERRED` المعتمد على التأخير التقديري). |
| `android/.../plugins/KhushuActivationCoordinator.kt` & `CustomAlarmKhushuDecision.kt` | **استبدال / إزالة تدريجية** | تم استبدال منطق "رفض إذا نشط" ومنطق "تأجيل تقديري +4s" بالكامل عبر `KhushuManager` + `AUDIO_COMPLETED` من `RingCoordinator`. |
| `android/.../plugins/KhushuModePlugin.kt` | **تعديل** | تفويض `activate`, `deactivate`, `getStatus` إلى `KhushuManager` وإرجاع `mergedCount` و`mergeSummary`. |
| `android/.../plugins/AthanAlarmReceiver.kt` & `AthanBootReceiver.kt` & `SalahWidgetProvider.kt` | **تعديل** | تمرير طلبات `khushu` و`custom(autoKhushu=true)` والودجت إلى `KhushuManager.requestInterval(...)`، وإزالة التوصيل المؤقت من Task 10، واستدعاء `KhushuManager.reconcileOnBootOrInit` عند الإقلاع. |
| `src/services/khushuModePlugin.ts` & `src/hooks/useKhushuMode.ts` | **تعديل** | إضافة `mergedCount` و`mergeSummary` في `KhushuStatusResult` والـ Hook. |
| `src/domain/khushu/useKhushuAutoScheduler.ts` | **تعديل** | الاكتفاء بحساب عرض البطاقة التوضيحية قبل الإقامة (`iqamaInfo`) بدون منافسة تفعيل Native من JS كل 15 ثانية (أو استدعاء مع `triggerId` موحد إذا كان ويب فقط). |
| `src/components/dashboard/KhushuModeDashboardCard.tsx` & `src/components/KhushuModeSheet.tsx` | **تعديل** | عرض سطر شرح الدمج فقط عندما `mergedCount > 1`. |

---

## 5. خطة الـ Commits الصغيرة المستقلة القابلة للإرجاع (Incremental Commit Plan)

الترتيب المنطقي للتنفيذ بحيث يمكن التراجع (`git revert`) عن كل خطوة دون كسر الباقي:

### مرحلة Task 10 (`RingCoordinator`)
1. **Commit 1 — نماذج وقواعد الطابور الصافية (Kotlin Pure Domain + JVM Tests):**
   - إضافة `RingModels.kt`, `RingQueuePolicy.kt` + اختبارات JVM للـ Priority/Ordering/Deferral/Dedup.
   - *آمن تماماً ولا يلمس التشغيل الحي.*
2. **Commit 2 — قياس وحفظ مدة ملف الأذان وقت الحفظ/التحميل:**
   - تعديل `AthanAlarmPlugin.kt` (`saveAthanFileChunk`, `saveAthanFile`, `setNativeAthanFiles`) لحفظ `athan_duration_ms_<key>` عبر `MediaMetadataRetriever` مع Fallback افتراضي.
3. **Commit 3 — محرك التشغيل الموحد `RingPlaybackService` (تطوير `AthanForegroundService`) + `AudioFocus` + `fadeInMs` + `AUDIO_STARTED`/`AUDIO_COMPLETED`:**
   - إضافة تشغيل كل أنواع `RingAudioSource` عبر `MediaPlayer` (`USAGE_ALARM`), `AudioFocusRequest`, تدرج الصوت `fadeInMs`, ومؤقت الأمان `safetyTimeoutMs`.
4. **Commit 4 — بناء `RingCoordinator` وربطه بـ `AthanAlarmReceiver` (بدون لمس جدول TS بعد):**
   - تحويل `AthanAlarmReceiver` لتسليم الأذان والمنبهات إلى `RingCoordinator` مع نشر إشعارات مرئية صامتة للمنبهات.
   - يمكن إرجاع `Commit 4` بسهولة للعودة إلى القنوات القديمة إن لزم.
5. **Commit 5 — إزالة كتم الخشوع وقت الرنين + إزالة إزاحة الجدولة `2:52 -> 3:07` (التقاطع الجراحي المؤقت):**
   - تعديل `AlertDuringKhushuPolicy.kt` (+ اختباراته)، إزالة `khushu_window_collision` و`same_minute_priority` للمنبهات المخصصة مع تمرير `listOrder` في `athanAlarmPlugin.ts`, وضبط تأخير تفعيل الخشوع المؤقت في `KhushuRestoreReceiver` إذا كان `RingCoordinator` يشغّل صوتاً، + توحيد `usePrayerScheduler.ts` (منع التصميت في نفس الدقيقة).
   - *ملاحظة دمج:* يمكن دمج Commit 1 + 2 معاً لو رغبت في تقليل عدد الـ commits، لكن يُفضل إبقاء Commit 4 و5 منفصلين لعزل سلوك التشغيل عن إزالة إزاحات الجدولة.

### مرحلة Task 10.5 (`KhushuManager`)
6. **Commit 6 — خوارزمية دمج الفترات ومتحكم حالة الهاتف (Kotlin Pure + Unit Tests):**
   - إضافة `KhushuIntervalModels.kt`, `KhushuIntervalMerger.kt`, `KhushuPhoneStateController.kt` + اختبارات JVM.
7. **Commit 7 — بناء `KhushuManager` وتكامل الأحداث مع `RingCoordinator` + استمرارية الإقلاع:**
   - إضافة `KhushuManager.kt`, تحديث `AthanBootReceiver.kt`, `KhushuRestoreReceiver.kt`, `AthanAlarmReceiver.kt`, `KhushuModePlugin.kt`, `SalahWidgetProvider.kt` وإزالة الربط المؤقت من Task 10.
8. **Commit 8 — تحديث واجهة المستخدم (`mergedCount > 1`) وتهدئة `useKhushuAutoScheduler`:**
   - تحديث `khushuModePlugin.ts`, `useKhushuMode.ts`, `KhushuModeDashboardCard.tsx`, `KhushuModeSheet.tsx`, و`useKhushuAutoScheduler.ts`.

---

## 6. المخاطر وحالات السباق (Risks & Race Conditions)

1. **السيناريو الحرج (اللحظة الواحدة):** وصول **أذان (`ATHAN`) + انتهاء منبه مخصص + بداية فترة خشوع** في نفس اللحظة (`±50ms`):
   - **الخطر:** إذا نفّذ خيط BroadcastReceiver وخيط Service وخيط Worker قرارات متزامنة، قد يبدأ الخشوع قبل أن يرى وجود الأذان في الطابور، أو يلتهم منبه ثانٍ إشارة `AUDIO_COMPLETED` بالخطأ.
   - **استراتيجية التسلسل (Serialization):**
     - كل من `RingCoordinator` و`KhushuManager` يعملان كـ **Single-Threaded Serial Actor** عبر `HandlerThread` مخصص (أو `Executors.newSingleThreadExecutor`) مع ربط `requestId`.
     - ترتيب الحدث في نفس اللحظة يصبح حتمياً: `RingCoordinator` يعالج الأذان فوراً (يُنتج `AUDIO_STARTED(reqA)` ويرسل للمستمعين)، وحين يقرأ `KhushuManager` إشعار البداية أو يستعلم داخل actor متزامن، يرى `activeOrPendingAudio = true` فيؤجل تطبيق الكتم حتى `AUDIO_COMPLETED` الأخير بينما يبقى `effectiveEndMs` ثابتاً.
2. **ترتيب بث `AlarmManager` لمنبهين في نفس الدقيقة:**
   - **الخطر:** أندرويد قد يوصل بث المنبه الثاني من نفس الدقيقة قبل الأول بـ `20ms` رغم أن الأول ترتيبه أسبق في القائمة.
   - **التخفيف:** عند استلام طلب بدون صوت نشط حالياً، استخدام نافذة تجميع قصيرة جداً (`COALESCE_WINDOW_MS = 200ms`) على `Handler` الـ `RingCoordinator` لقبول أي بث منبهات أخرى من نفس الدقيقة قبل اختيار الفائز وفق `(priority DESC, listOrder ASC)`. الأذان يتخطى هذه النافذة فوراً (`0ms` delay) لحرمة تأخير الأذان.
3. **تجاوز DND الصارم (`INTERRUPTION_FILTER_NONE`) على أندرويد واجهات OEM (Xiaomi / Samsung / Oppo):**
   - **الخطر:** بعض الرومات تكتم حتى `USAGE_ALARM` إذا فُعّل `INTERRUPTION_FILTER_NONE` وليس `INTERRUPTION_FILTER_ALARMS` أو `RINGER_MODE_SILENT`!
   - **التخفيف:**
     - عند استخدام وضع `dnd` في الخشوع، التحقق في الاختبار الفعلي على الجهاز هل `INTERRUPTION_FILTER_NONE` يكتم `MediaPlayer(USAGE_ALARM)` أم يلزم استخدام `INTERRUPTION_FILTER_ALARMS` (أو `INTERRUPTION_FILTER_PRIORITY` مع سماح المنبهات) كبديل يحفظ كتم المكالمات والإشعارات مع بقاء الأذان والمنبهات مسموعة. (مدرج في الاختبار الميداني وقرارات القسم 9).
     - مع إضافة `audioManager.requestAudioFocus` بصيغة `AudioFocusRequest.Builder(AudioManager.AUDIOFOCUS_GAIN_TRANSIENT)` + `USAGE_ALARM` لضمان أولوية الصوت فوق أي تطبيق وسائط مفتوح.
4. **قيود تشغيل `ForegroundService` من الخلفية (Android 12+ / API 31+):**
   - **الخطر:** `startForegroundService` من `BroadcastReceiver` مسموح به فقط خلال مهلة بث `AlarmManager` (أو عند الإذن الخاص `SCHEDULE_EXACT_ALARM`/`USE_EXACT_ALARM`)، ويجب استدعاء `startForeground()` خلال 5 ثوانٍ وإلا ينهار التطبيق بـ `ForegroundServiceDidNotStartInTimeException`.
   - **التخفيف:** استدعاء `startForeground()` في السطر الأول لـ `onStartCommand` قبل فك تشفير الصوت أو تحضير `MediaPlayer` (على `prepareAsync` في خيط عامل أو تهيئة سريعة)، واقتناء `PARTIAL_WAKE_LOCK` قبل بدء الخدمة وتسليمه حتى انتهاء آخر عنصر في الطابور + `GAP_AFTER_MS`.
5. **تضارب مشغّل الويب `useAthanPlayer` مع `RingCoordinator` أثناء فتح التطبيق:**
   - **الخطر:** كما ثبت في `useAthanPlayer.ts:369`، فتح الواجهة عند الأذان يوقف الأذان الأصلي (`stopNativeAthan()`) وقد يُطلق صوت HTML ثانٍ.
   - **التخفيف:** على Native، لا توقف الواجهة صوت `RingCoordinator` تلقائياً عند الافتتاح بل تعرض شاشة الأذان مرتبطة بحالة `RingCoordinator` (`AUDIO_STARTED`/`AUDIO_COMPLETED`)، وتقتصر وظيفة زر الإيقاف اليدوي على استدعاء `stopRing`.

---

## 7. اختبارات القبول لـ Task 10 (11 سيناريو إلزامي + تفاصيل التنفيذ)

> **ملاحظة البيئة:** هذه الحاوية لا تحتوي على Java/Gradle لتنفيذ اختبارات Kotlin محلياً (يُنفّذ الـ CI أو بيئة الأندرويد اختبارات JUnit؛ بينما تعمل اختبارات TS عبر `npm test` / `tsx --test`). لذلك نحدد بوضوح ما يعمل `unit` (JVM / TS) وما يلزم `device` (جهاز أندرويد حقيقي).

| # | السيناريو المطلوب اختباره | الملف المقترح | نوع التنفيذ | المعطيات (Fixtures) | النتيجة المتوقعة |
|---|---|---|---|---|---|
| 1 | أذان منفرد يرن حتى نهايته الطبيعية | `RingQueuePolicyTest.kt` + `RingCoordinatorDeviceChecklist` | `unit` (JVM) + `device` | طلب `ATHAN` بملف صوت مدته `15s` مقاس مسبقاً | إطلاق `AUDIO_STARTED(reqId)` عند البدء، ثم `AUDIO_COMPLETED(reqId, reason="natural")` عند انتهاء `MediaPlayer` فعلياً، وتسجيل `played`. |
| 2 | أذان ومنبه مخصص (`CUSTOM_ALARM`) في نفس الوقت / أو `ATHAN` يصل أثناء `CUSTOM_ALARM` | `RingQueuePolicyTest.kt` + `RingCoordinator.kt` | `unit` (JVM) + `device` | `CUSTOM_ALARM` جارٍ عند `T=0`، يصل `ATHAN` عند `T=2s` (أو في نفس الدقيقة) | يتوقف صوت المنبه فوراً ويُسجَّل **`deferred`**، يرن الأذان حتى `AUDIO_COMPLETED`، ثم بعد `GAP_AFTER_MS` يُعاد تشغيل المنبه المؤجَّل ويُسجَّل **`played`**. |
| 3 | منبهين في نفس الدقيقة بالترتيب | `RingQueuePolicyTest.kt` + `buildNativePrayerTimeAlarms.test.ts` | `unit` (JVM & TS) + `device` | منبه A (`listOrder=0`) ومنبه B (`listOrder=1`) كلاهما على `15:00` (حتى لو وصل بث B قبل A بـ 50ms) | لا ترحيل لـ `15:01` في TS؛ يرن A أولاً حتى `AUDIO_COMPLETED`، يليه فاصل `GAP_AFTER_MS`، ثم يرن B حتى `AUDIO_COMPLETED`. |
| 4 | ترتيب الأولويات الأربع (`ATHAN > CUSTOM > PRE/POST > DHIKR`) | `RingQueuePolicyTest.kt` | `unit` (JVM) | إدخال 4 طلبات متزامنة من كل الأنواع إلى الطابور | ترتيب التنفيذ: `ATHAN` → `CUSTOM_ALARM` → `PRE/POST_ATHAN` → `DHIKR`، وكل طلب مسجل بنتيجة واضحة. |
| 5 | **حادثة العصر:** منبه بعد الأذان عند `2:52` مع خشوع تلقائي يبدأ عند `2:52` لمدة `15د` (حتى `3:07`) | `src/services/athanAlarmPlugin.khushu.test.ts` + `AlertDuringKhushuPolicyTest.kt` + `device` | `unit` (TS & JVM) + `device` | أذان `2:42`، إقامة `+10m` (`2:52`)، منبه `after +10m` (`2:52`) | جدول TS يبقي المنبه عند **`2:52`** (بدون shift لـ `3:07`)؛ وعند الرنين عند `2:52` لا يُكتم المنبه ويرن صوته كاملاً عبر `USAGE_ALARM` (`played`). |
| 6 | منبه مخصص أثناء خشوع نشط (`SILENT` و`DND`) | `AlertDuringKhushuPolicyTest.kt` + `device` | `unit` (JVM) + `device` | خشوع نشط (`ringerMode=0` أو `DND`) + منبه مخصص بـ `soundType="reminder"` | المنبه يرن بصوت مسموع فعلاً عبر `USAGE_ALARM` + `AudioFocus` (لا `salah_custom_alarms_silent`) وتسجل النتيجة `played`. |
| 7 | مهلة الأمان (`safetyTimeoutMs`) مقابل `AUDIO_COMPLETED` الفعلي | `RingQueuePolicyTest.kt` + `RingCoordinatorInstrumentationTest` | `unit` (JVM) + `device` | 1) ملف صوت `10s` ونافذة متوقعة `180s`. 2) محاكاة تعلّق `MediaPlayer` بلا إشارة `onCompletion` | 1) في الحالة الطبيعية يطلق `AUDIO_COMPLETED` عند `10s` وليس `180s`. 2) عند التعلّق يقطع الـ timeout الصوت بعد `safetyTimeoutMs` ويسجل `error/timeout` ويُفرج عن الطابور للتالي. |
| 8 | قياس مدة ملف الأذان وقت الحفظ مقابل أذان غير مقاس | `RingQueuePolicyTest.kt` + `AthanAlarmPlugin.kt` (جهاز) | `unit` (JVM) + `device` | 1) ملف أذان محفظ بـ `saveAthanFileChunk` مدته `185,000ms`. 2) مسار جديد لم يُقَس بعد (`null`) | 1) تخزين واستخدام `185,000ms` كنافذة متوقعة. 2) استخدام المدة الافتراضية `DEFAULT_ATHAN_EXPECTED_DURATION_MS` (`240,000ms`) دون فشل. |
| 9 | ميزة `fadeInMs` (pre-roll) و`AudioFocus` | `RingQueuePolicyTest.kt` + `device` | `unit` (JVM) + `device` | تشغيل فيديو/قرآن آخر في الخلفية ثم إطلاق منبه بـ `fadeInMs = 1500` | يطلب `AudioFocus` (يوقف/يخفض التطبيق الآخر)، ويبدأ مستوى الصوت منخفضاً ويتصاعد تدريجياً خلال `1500ms` إلى الكامل، ثم يُحرر `AudioFocus` عند `AUDIO_COMPLETED`. |
| 10 | منبه صامت (`soundType="silent"` أو `notifyMode="notification"`) أو ملف تالف | `RingQueuePolicyTest.kt` + `device` | `unit` (JVM) + `device` | 1) منبه صامت. 2) مسار ملف مفقود/تالف | 1) يُنشر الإشعار المرئي ويُسجَّل الطلب `skipped` بلا حجز صوتي. 2) الفشل يسقط لـ `RawResource`/`SystemDefaultAlarm` وإن تعذر تماماً يسجّل `error` ويحرر الطابور ولا يعلق. |
| 11 | قتل التطبيق وإعادة فتحه أثناء/بعد أذان أو منبه | `RingCoordinatorDedupTest.kt` + `usePrayerScheduler.test.ts` + `device` | `unit` (JVM & TS) + `device` | حدث `ATHAN` عند `15:00` فُعّل وتم بثه ثم أُغلق التطبيق وفُتح عند `15:02` (أو `15:06`) | عدم إعادة تشغيل أذان قديم/مكتمل عند إعادة الفتح؛ وسجل الطلبات يحتفظ بسجل الحالات (`played`/`deferred`/`skipped`/`error`). |

---

## 8. خطة الاختبارات الأولية لـ Task 10.5 (`KhushuManager`)

| # | حالة الاختبار | نوع التنفيذ | التحقق المطلوب |
|---|---|---|---|
| 1 | اتحاد فترتين متداخلتين (`1:00–1:15` + `1:10–1:20`) | `unit` (JVM) | النتيجة فترة واحدة `1:00–1:20`، `mergedCount == 2`، `isMerged == true`، استعادة مجدولة عند `1:20` فقط. |
| 2 | اتحاد فترتين ملزوقتين (`1:00–1:15` + `1:15–1:25`) | `unit` (JVM) | عدم فك الكتم عند `1:15` بل تمديد مستمر في فترة واحدة حتى `1:25`. |
| 3 | عدم التقصير (`1:00–1:25` ثم طلب `1:05–1:15`) | `unit` (JVM) | بقاء `effectiveEndMs` عند `1:25` وعدم تقصيره إلى `1:15`؛ `mergedCount == 2`. |
| 4 | تطابق `triggerId` مكرر (Idempotency) | `unit` (JVM) | إرسال نفس الطلب مرتين لا يغير `effectiveStartMs`/`effectiveEndMs` ولا يعيد حساب اللقطة الهاتفية أو يكرر الإشعار. |
| 5 | تأجيل الكتم أثناء تشغيل صوت من `RingCoordinator` مع ثبات النهاية المطلقة | `unit` (JVM) + `device` | طلب خشوع `2:52–3:07` أثناء صوت منبه `2:52` ينتهي عند `2:52:48` (`AUDIO_COMPLETED`) → الكتم يبدأ عند `2:52:48` وتتم الاستعادة عند **`3:07:00`** (وليس `3:07:48`). |
| 6 | حفظ واستعادة حالة الهاتف مع احترام تعديل المستخدم اليدوي | `unit` (JVM) + `device` | أ) الهاتف كان `NORMAL` -> كتمه التطبيق لـ `SILENT` -> انتهت المدة دون تدخل المستخدم -> يعود `NORMAL`. ب) المستخدم غيّر الهاتف يدوياً إلى `NORMAL` أو `VIBRATE` أثناء الخشوع -> عند انتهاء الخشوع يُسجّل `skipped_user_modified` ولا يُعاد تدوير حالة المستخدم. ج) الهاتف كان `VIBRATE` قبل الخشوع والتطبيق لم يغير الوضع أو غيره لـ `SILENT` -> يعود لـ `VIBRATE` فقط إذا بقيت قيمته كما تركها التطبيق. |
| 7 | قتل التطبيق وإعادة تشغيل الجهاز أثناء فترة نشطة / منتهية | `device` + `unit` | أ) إقلاع قبل `effectiveEndMs` -> يعيد `KhushuManager` جدولة الاستعادة على الوقت المتبقي فقط. ب) إقلاع بعد `effectiveEndMs` -> يستعيد الهاتف فوراً (وفق قاعدة تعديل المستخدم) وينظف السجل. |
| 8 | عرض سطر شرح الدمج في الواجهة | `unit` (TS/React) | عدم ظهور سطر الشرح لفترة واحدة (`mergedCount = 1`)، وظهوره بدقة عند `mergedCount >= 2`. |

---

## 9. نقاط القرار المفتوحة التي تحتاج تأكيد المستخدم

1. **الإلغاء اليدوي أثناء فترة خشوع مدمجة (من المطلوب تأكيده):**
   - هل ضغط المستخدم على "إلغاء الكتم واستعادة الصوت" من الإشعار أو التطبيق أو الودجت أثناء فترة مدمجة (مثلاً خشوع تلقائي + خشوع منبه مخصص) **يلغي الفترة المدمجة كلها فوراً**، أم يلغي الفترة الحالية فقط ويُبقي الباقي؟
   - *الافتراض المقترح حالياً:* إلغاء الفترة المدمجة كلها لأن نية المستخدم المباشرة بضغط "استعادة الصوت الآن" هي إخراج الهاتف من الصامت حالاً، مع عدم منعه من إعادة جدولة الصلوات اللاحقة مستقبلاً.
2. **معالجة `DHIKR` عند مقاطعته بأعلى منه (`ATHAN` / `CUSTOM_ALARM`):**
   - هل الذكر المقطوع (`DHIKR`) يُنهى/يُتخطى (`skipped/preempted`) لأنه تذكير لحظي قد يفقد سياقه بعد الأذان، أم يُؤجَّل مثل المنبه المخصص (`deferred`)؟
3. **قيمة الثوابت الافتراضية المقترحة:**
   - الفاصل بين منبهات نفس الدقيقة `GAP_AFTER_MS`: مقترح **`1500ms`** (أو `2000ms`).
   - مدة التدرج الصوتي `fadeInMs`: مقترح **`1500ms`** للأذان و**`500ms`** للمنبهات المخصصة (أو `0ms` افتراضياً للمنبهات إن كنت تفضل النبرة الفورية).
   - المدة الافتراضية للأذان الجديد غير المقاس: مقترح **`240,000ms` (4 دقائق)** + هامش أمان للـ timeout **`30,000ms`**.
4. **سلوك DND مع المنبهات على أندرويد 8+ (`INTERRUPTION_FILTER_NONE` vs `INTERRUPTION_FILTER_ALARMS`):**
   - في بعض أجهزة أندرويد الحديثة قد يكتم `INTERRUPTION_FILTER_NONE` صوت التطبيق نفسه حتى مع `USAGE_ALARM`. هل توافق على اعتماد `INTERRUPTION_FILTER_ALARMS` عند تفعيل وضع DND للخشوع (فهو يكتم كل الإشعارات والمكالمات ويسمح رسمياً في النظام بمرور المنبهات `USAGE_ALARM`) إذا ثبت على الجهاز أن `NONE` يكتم `MediaPlayer`؟
5. **اختيار النمط عند دمج فترتَي خشوع إحداهما `silent` والأخرى `dnd`:**
   - مقترح اعتماد `dnd` عند اجتماع `silent + dnd` (شريطة توفر إذن DND) لأنها الأكثر إحكاماً أثناء الصلاة.

---

## 10. حلول بديلة ومقارنات معمارية (مقترحة للمقارنة فقط دون تنفيذ)

### مقارنة 1: تشغيل صوت المنبهات عبر `MediaPlayer` في `RingCoordinator` + إشعار صامت، مقابل الإبقاء على `NotificationChannel.setSound()`

| المعيار | الحل المقترح (موحد في `RingCoordinator` + `MediaPlayer` وإشعار مرئي صامت) | البديل (إبقاء صوت `NotificationChannel` للمنبهات المخصصة كما في R12) |
|---|---|---|
| إشارة انتهاء الصوت الفعلي (`AUDIO_COMPLETED`) | **دقيقة 100%** من `OnCompletionListener` الفعلي | **غير متوفرة** في نظام أندرويد (يضطر للرجوع إلى `duration + 4000ms` التقديري) |
| تخطي الكتم أثناء الخشوع (`USAGE_ALARM`) | **مضمون برمجياً** مع `AudioFocus` و`fadeInMs` | يخضع لتقييد النظام لقنوات الإشعارات ومزج الأصوات وتفضيلات القناة في النظام |
| تنفيذ الطابور والفاصل `GAP_AFTER_MS` والأولوية | تحكم كامل بـ pause/preempt/defer بين طلبين | **مستحيل**؛ إذا نشر النظام إشعارين متتاليين يقطع الثاني صوت الأول أو يختلطان بلا حدث انتهاء |
| التعقيد والتغيير | أعلى نسبياً (تحويل `AthanForegroundService` لـ `RingPlaybackService` موحد) | أقل في الأسطر لكنه لا يحقق متطلبات Task 10 الأساسية |

**الخلاصة للمراجعة:** البديل المعتمد على `MediaPlayer` الموحد هو الأفضل تقنياً لأنه الوحيد الذي يحقق `AUDIO_COMPLETED` الحقيقي و`fadeInMs` و`GAP_AFTER_MS` واستئناف المنبه المؤجَّل بعد الأذان.

---

### مقارنة 2: فرز منبهات نفس الدقيقة عبر `COALESCE_WINDOW_MS` في `RingCoordinator` مقابل إزاحة ميلي-ثانية وقت الجدولة

| المعيار | تجميع زمني قصير (`200ms`) في `RingCoordinator` بترتيب `(priority, listOrder)` | جدولة أزمنة مضافة (`+100ms * index`) في `AlarmManager` |
|---|---|---|
| الاعتماد على دقة `AlarmManager` دون الملي ثانية | **مستقل تماماً** حتى لو جمّع النظام البثين معاً أو سلّم الثاني أولاً | نظام أندرويد لا يضمن تسليم منبهين متباعدين بـ `100ms` بالترتيب (قد يدمجهما في نفس الـ batch) |
| تأثير تأخير البداية | تأخير لا يتجاوز `200ms` للمنبهات العادية (`0ms` للأذان) | صفر تأخير لكنه عرضة لانعكاس الترتيب تحت ضغط النظام |

---

### مقارنة 3: إدارة تزامن `RingCoordinator` و`KhushuManager` عبر Actor بخيط واحد (`HandlerThread`) مقابل أقفال متعددة (`synchronized` + `AlarmManager`)

- **الأسلوب المختار (Single-Threaded Actor لكل منسق):** يمنع التشابك (Deadlock) عند تزامن الأذان وبداية الخشوع ونهاية منبه في نفس اللحظة، ويحافظ على تسلسل زمني حتمي لحدثَي `AUDIO_STARTED`/`AUDIO_COMPLETED` وحساب اتحاد الفترات دون تعارض خيوط متعددة.

---

## Closing status
- Completed: تم فحص كافة ملفات الجدولة والصوت والخشوع على مستوى TypeScript وKotlin، وإثبات السبب الجذري لحادثة العصر من الكود الفعلي، ورسم خريطة الملكية الحالية والتداخلات، وكتابة الخطة التفصيلية لـ Task 10 (`RingCoordinator`) وTask 10.5 (`KhushuManager`) مع خطة Commits والمخاطر واختبارات القبول والبدائل ونقاط القرار المفتوحة في `/task10-plan.md` دون تعديل أي ملف كود.
- Remaining: مراجعة المستخدم للخطة والبتّ في نقاط القرار المفتوحة (القسم 9)، ثم استخراج لقطة `getAlarmDiagnostics()` / `getNativeEventLog()` عند الحاجة لتأكيد المسار الدقيق لدقيقة `3:07 -> 3:08`، والبدء في تنفيذ Task 10 ثم Task 10.5 وفق الـ Commits المقترحة.
- Blocked or needs a decision:
  - تأكيد سلوك الإلغاء اليدوي للخشوع أثناء فترة مدمجة (القسم 9، بند 1).
  - تأكيد سلوك `DHIKR` عند المقاطعة بالأذان (بند 2) وقيم `GAP_AFTER_MS` و`fadeInMs` (بند 3).
  - تأكيد استخدام `INTERRUPTION_FILTER_ALARMS` في وضع DND إذا تبيّن حجب `INTERRUPTION_FILTER_NONE` لصوت `MediaPlayer(USAGE_ALARM)` على الجهاز الفعلي (بند 4)، وتأكيد سياسة اختيار النمط (`dnd` مقابل `silent`) عند الدمج (بند 5).
  - ملاحظة بيئة التنفيذ: اختبارات Kotlin/JVM وتجارب الجهاز الحقيقي (`device`) تتطلب تشغيلها في بيئة تحتوي Android SDK/Gradle أو عبر CI.
