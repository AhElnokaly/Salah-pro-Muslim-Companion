import { registerPlugin, Capacitor } from '@capacitor/core';
import { parseTimeToMinutes } from '../utils/prayerCalc';
import { PrayerTimes, AlarmConfig } from '../types';
import { prayerCanonicalNames } from '../domain/notifications/prayerCanonicalNames';
import { KhushuSettings } from '../domain/khushu/khushuTypes';
import { computeKhushuStartMs, resolveKhushuIqamaOffset } from '../domain/khushu/khushuFlowUtils';
import { isDiagAlarmId } from '../diagnostics/tests/diagTypes';
import { safeGetJSON } from '../utils/storage';

export interface PrayerTimeAlarm {
  prayerKey: string;
  prayerName: string;
  timeMs: number;
  isFajr?: boolean;
  alarmType?: string;
  durationMinutes?: number;
  khushuMode?: string;
  soundType?: string;
  notifyMode?: string;
  autoKhushu?: boolean;
  snoozeOf?: string;
  listOrder?: number;
}

export interface ScheduleFailureSampleItem {
  requestCode: number;
  errorType: string;
}

export interface ScheduleAthanResult {
  scheduledCount: number;
  addedCount?: number;
  removedCount?: number;
  retainedCount?: number;
  failedCount?: number;
  failedSample?: ScheduleFailureSampleItem[];
  exactAlarmPermissionMissing?: boolean;
}

export interface ReconcileAthanResult {
  scheduledCount: number;
  addedCount: number;
  removedCount: number;
  retainedCount: number;
  failedCount?: number;
  failedSample?: ScheduleFailureSampleItem[];
  exactAlarmPermissionMissing?: boolean;
  pi_missing_before?: string;
}

export interface ScheduledAlarmItem extends PrayerTimeAlarm {
  requestCode: number;
}

export interface AthanAlarmPlugin {
  scheduleAthanAlarms(options: {
    times: PrayerTimeAlarm[];
    lat?: number;
    lng?: number;
    calcMethod?: string;
    madhab?: string;
    timeZoneId?: string;
    fajrOffset?: number;
    dhuhrOffset?: number;
    asrOffset?: number;
    maghribOffset?: number;
    ishaOffset?: number;
    prayerPreAlert?: boolean;
    preAlertMinutes?: number;
    preAlertSound?: string;
    hasBeforeSalahCustom?: boolean;
    prayerPostAlert?: boolean;
    postAlertMinutes?: number;
    postAlertSound?: string;
    hasAfterSalahCustom?: boolean;
    khushuAutoWithIqama?: boolean;
    khushuMode?: string;
    athan_enabled_Fajr?: boolean;
    athan_enabled_Dhuhr?: boolean;
    athan_enabled_Asr?: boolean;
    athan_enabled_Maghrib?: boolean;
    athan_enabled_Isha?: boolean;
  }): Promise<ScheduleAthanResult>;
  reconcileAthanAlarms(options: {
    times: PrayerTimeAlarm[];
  }): Promise<ReconcileAthanResult>;
  getScheduledAlarms(): Promise<{ alarms: ScheduledAlarmItem[]; count: number }>;
  cancelAllAlarms(): Promise<{ cancelled: boolean }>;
  cancelAlarm(options: { alarmId?: string; requestCode?: number }): Promise<{ cancelled: boolean; requestCode?: number }>;
  updateWidgetData(options: { data: Record<string, any>; cityName: string }): Promise<{ updated: boolean }>;
  consumeWidgetPrayerLogs?(): Promise<{ logs: Array<{ eventId?: string; dateKey: string; prayerKey: string; status: string; timestamp: number }> }>;
  ackWidgetPrayerLogs?(options: { eventIds: string[] }): Promise<{ removed: number }>;
  consumeWidgetTasbeehLogs?(): Promise<{ logs: Array<{ dateKey: string; delta: number; totalCount: number; timestamp: number }> }>;
  requestPinWidget?(options: { kind: NativeWidgetKind }): Promise<{ supported: boolean; requested: boolean }>;
  updatePrayerHubPremiumPrefs?(options: {
    theme?: 'auto' | 'navy' | 'emerald' | 'onyx';
    showMosqueImage?: boolean;
    showHijriDate?: boolean;
    showPrayerTimeline?: boolean;
    showMoonPhase?: boolean;
    presentationMode?: 'auto' | 'compact' | 'standard' | 'expanded';
  }): Promise<{ success: boolean }>;
  updateRamadanWidgetPrefs?(options: {
    bgHex?: string;
    texture?: 'carpet' | 'wool' | 'plain';
    showBraid?: boolean;
    sightingOffset?: number;
    useEasternDigits?: boolean;
    autoSeasonalColor?: boolean;
    mode?: 'events' | 'ramadan';
  }): Promise<{ success: boolean }>;
  checkExactAlarmPermission(): Promise<{ granted: boolean }>;
  requestExactAlarmPermission(): Promise<{ requested: boolean }>;
  checkBatteryOptimization(): Promise<{ isOptimized: boolean; isIgnoringBatteryOptimizations: boolean }>;
  requestIgnoreBatteryOptimization(): Promise<{ requested: boolean }>;
  checkNotificationPermission(): Promise<{ granted: boolean; status: string }>;
  requestNotificationPermission(): Promise<{ granted: boolean; status: string }>;
  checkOverlayPermission?(): Promise<{ granted: boolean; canUseFullScreenIntent: boolean; sdkInt: number }>;
  requestOverlayPermission?(): Promise<{ requested: boolean; granted: boolean }>;
  requestFullScreenIntentPermission?(): Promise<{ requested: boolean; granted: boolean }>;
  clearAthanLockScreenFlags?(): Promise<{ cleared: boolean }>;
  triggerAthanOverlayTest?(options?: { prayerName?: string; delaySeconds?: number }): Promise<{
    triggered: boolean;
    delaySeconds: number;
    overlayGranted: boolean;
  }>;
  checkLocationPermission?(): Promise<{ granted: boolean; fineGranted?: boolean; coarseGranted?: boolean; status: string }>;
  requestAndGetLocation?(): Promise<{
    granted: boolean;
    available: boolean;
    latitude?: number;
    longitude?: number;
    accuracy?: number;
    provider?: string;
    gpsDisabled?: boolean;
    errorReason?: 'permission_denied' | 'gps_disabled' | 'unavailable';
    webFallback?: boolean;
  }>;
  openLocationSettings?(options?: { appPermissions?: boolean }): Promise<{ opened: boolean }>;
  openNotificationSettings?(): Promise<{ opened: boolean }>;
  sendNotification?(options: { title: string; body: string; soundType?: string }): Promise<{ success: boolean; notificationId?: number }>;
  updateOngoingPrayerNotification?(options: { enabled: boolean; title?: string; body?: string; targetTimestamp?: number }): Promise<{ success: boolean; posted?: boolean; cleared?: boolean }>;
  canRequestPackageInstalls?(): Promise<{ canInstall: boolean }>;
  openInstallPermissionSettings?(): Promise<{ opened: boolean }>;
  downloadAndInstallApk?(options: { url: string }): Promise<{ success: boolean; message?: string }>;
  stopAthan?(): Promise<{ stopped: boolean }>;
  stopCustomAlarm?(options: { alarmId: string; snoozeOf?: string }): Promise<{ stopped: boolean }>;
  isNativeAthanRunning?(): Promise<{ isRunning: boolean }>;
  updateAthanPreferences?(options: {
    athan_enabled_Fajr?: boolean;
    athan_enabled_Dhuhr?: boolean;
    athan_enabled_Asr?: boolean;
    athan_enabled_Maghrib?: boolean;
    athan_enabled_Isha?: boolean;
  }): Promise<{ success: boolean }>;
  setNativeAthanFiles?(options: {
    paths?: NativeAthanPathsMap;
    generalPath?: string;
    fajrPath?: string;
  }): Promise<{ saved: boolean }>;
  saveAthanFile?(options: { type: string; base64Data: string }): Promise<{ path: string; saved: boolean }>;
  saveAthanFileChunk?(options: {
    muezzinId: string;
    chunkBase64: string;
    index: number;
    isLast: boolean;
  }): Promise<{ path?: string; saved: boolean; chunk?: number }>;
  getNativeAthanFiles?(): Promise<Record<string, { path: string; exists: boolean; sizeBytes: number }>>;
  listAthanCache?(): Promise<Record<string, { exists: boolean; sizeBytes: number }>>;
  getLastAthanPlay?(): Promise<LastAthanPlayRecord>;
  getAlarmDiagnostics?(): Promise<AlarmDiagnosticsResult>;
  getNativeEventLog?(options?: { limit?: number }): Promise<NativeEventLogResult>;
  logRingDiagnosticEvent?(options: RingDiagnosticEvent): Promise<{ logged: boolean }>;
  getRingDiagnosticLog?(options?: { limit?: number }): Promise<RingDiagnosticLogResult>;
  setRingCoordinatorEnabled?(options: { enabled: boolean }): Promise<{ enabled: boolean }>;
  getRingCoordinatorEnabled?(): Promise<{ enabled: boolean }>;
  enqueueTestAthanForDiagnostics?(options: {
    testsDevMode: boolean;
    soundRawName?: string;
    prayerKey?: string;
    title?: string;
    delayMs?: number;
  }): Promise<{
    enqueued: boolean;
    triggerId?: string;
    requestId?: string;
    prayerKey?: string;
    soundRawName?: string;
    scheduledEnqueueAtMs?: number;
  }>;
  addListener?(eventName: string, listenerFunc: (data: any) => void): Promise<any>;
}

export interface RingDiagnosticEvent {
  timeMs?: number;
  source: 'JS' | 'NATIVE' | string;
  alarmType: string;
  alarmId: string;
  stage: string;
  details?: string;
}

export interface RingDiagnosticLogResult {
  events: RingDiagnosticEvent[];
  total: number;
}

export interface NativeLogEvent {
  timestampMs: number;
  event: string;
  details: string;
  error?: string;
}

export interface NativeEventLogResult {
  events: NativeLogEvent[];
  total: number;
}

export interface SavedNativeAlarmItem {
  requestCode: number;
  prayerKey: string;
  prayerName: string;
  timeMs: number;
  alarmType: string;
  soundType?: string;
  isFajr?: boolean;
  isCurrentlyScheduled?: boolean;
  notifyMode?: string;
  autoKhushu?: boolean;
  durationMinutes?: number;
  khushuMode?: string;
}

export interface AthanFireEventRecord {
  timestampMs: number;
  prayerName: string;
  prayerKey: string;
  alarmType: string;
  decision: 'played' | 'skipped' | string;
  reason: string;
}

export interface AlarmDiagnosticsResult {
  savedAlarms: SavedNativeAlarmItem[];
  nextAlarmClockMs: number;
  fireEvents: AthanFireEventRecord[];
  isIgnoringBatteryOptimizations: boolean;
  canScheduleExactAlarms: boolean;
  standbyBucket: number;
  nativeEvents?: NativeLogEvent[];
  lastDeviceBootTimestamp?: number;
  lastReconcileFailedCount?: number;
  lastReconcileFailedSample?: ScheduleFailureSampleItem[];
  lastReconcileAtMs?: number;
}

export interface ScheduledAlarmCountsByType {
  athan: number;
  prealert: number;
  postalert: number;
  khushu: number;
  custom: number;
  other: number;
  total: number;
}

export function groupScheduledAlarmsByType(
  alarms?: Array<{ alarmType?: string }> | null
): ScheduledAlarmCountsByType {
  const counts: ScheduledAlarmCountsByType = {
    athan: 0,
    prealert: 0,
    postalert: 0,
    khushu: 0,
    custom: 0,
    other: 0,
    total: 0,
  };

  if (!alarms || !Array.isArray(alarms)) {
    return counts;
  }

  for (const alarm of alarms) {
    counts.total++;
    const type = (alarm?.alarmType || '').toLowerCase().trim();
    if (type === 'athan') {
      counts.athan++;
    } else if (type === 'prealert') {
      counts.prealert++;
    } else if (type === 'postalert') {
      counts.postalert++;
    } else if (type === 'khushu') {
      counts.khushu++;
    } else if (type === 'custom') {
      counts.custom++;
    } else {
      counts.other++;
    }
  }

  return counts;
}

export interface LastAthanPlayRecord {
  hasRecord: boolean;
  prayer?: string;
  source?: 'per-prayer' | 'fajr' | 'general' | 'raw' | string;
  track?: string;
  timestampMs?: number;
}

export interface NativeAthanPathsMap {
  general?: string;
  fajr?: string;
  dhuhr?: string;
  asr?: string;
  maghrib?: string;
  isha?: string;
}

let lastScheduledOptions: any = null;
export function getLastScheduledOptions(): any {
  return lastScheduledOptions;
}

const AthanAlarm = registerPlugin<AthanAlarmPlugin>('AthanAlarm', {
  web: {
    scheduleAthanAlarms: async (options) => {
      lastScheduledOptions = options;
      console.log('[AthanAlarm Plugin]: Web fallback simulation for scheduling native alarms:', options.times.length);
      return {
        scheduledCount: options.times.length,
        addedCount: options.times.length,
        removedCount: 0,
        retainedCount: 0,
        failedCount: 0,
        failedSample: [],
      };
    },
    reconcileAthanAlarms: async (options) => {
      console.log('[AthanAlarm Plugin]: Web fallback simulation for reconciling native alarms:', options.times.length);
      return {
        scheduledCount: options.times.length,
        addedCount: options.times.length,
        removedCount: 0,
        retainedCount: 0,
        failedCount: 0,
        failedSample: [],
        pi_missing_before: '0/0',
      };
    },
    getScheduledAlarms: async () => {
      console.log('[AthanAlarm Plugin]: Web fallback getScheduledAlarms');
      return { alarms: [], count: 0 };
    },
    cancelAllAlarms: async () => {
      console.log('[AthanAlarm Plugin]: Web fallback simulation for cancelling native alarms');
      return { cancelled: true };
    },
    cancelAlarm: async (options) => {
      console.log('[AthanAlarm Plugin]: Web fallback simulation for cancelling single alarm:', options);
      return { cancelled: true, requestCode: options.requestCode };
    },
    stopAthan: async () => {
      return { stopped: true };
    },
    isNativeAthanRunning: async () => {
      return { isRunning: false };
    },
    setNativeAthanFiles: async () => {
      return { saved: true };
    },
    saveAthanFile: async () => {
      return { path: '', saved: true };
    },
    saveAthanFileChunk: async (options) => {
      console.log('[AthanAlarm Plugin]: Web fallback saveAthanFileChunk:', options.muezzinId, options.index, options.isLast);
      return { path: `/simulated/${options.muezzinId}.audio`, saved: true, chunk: options.index };
    },
    getNativeAthanFiles: async () => {
      return {
        general: { path: '', exists: false, sizeBytes: 0 },
        fajr: { path: '', exists: false, sizeBytes: 0 },
        dhuhr: { path: '', exists: false, sizeBytes: 0 },
        asr: { path: '', exists: false, sizeBytes: 0 },
        maghrib: { path: '', exists: false, sizeBytes: 0 },
        isha: { path: '', exists: false, sizeBytes: 0 },
      };
    },
    listAthanCache: async () => {
      return {};
    },
    getLastAthanPlay: async () => {
      return { hasRecord: false };
    },
    getAlarmDiagnostics: async () => {
      return {
        savedAlarms: [],
        nextAlarmClockMs: 0,
        fireEvents: [],
        isIgnoringBatteryOptimizations: true,
        canScheduleExactAlarms: true,
        standbyBucket: 10,
        nativeEvents: [],
        lastReconcileFailedCount: 0,
        lastReconcileFailedSample: [],
        lastReconcileAtMs: 0,
      };
    },
    getNativeEventLog: async () => {
      return { events: [], total: 0 };
    },
    logRingDiagnosticEvent: async () => {
      return { logged: false };
    },
    getRingDiagnosticLog: async () => {
      return { events: [], total: 0 };
    },
    setRingCoordinatorEnabled: async () => {
      return { enabled: false };
    },
    getRingCoordinatorEnabled: async () => {
      return { enabled: false };
    },
    enqueueTestAthanForDiagnostics: async () => {
      return { enqueued: false };
    },
    stopCustomAlarm: async () => {
      return { stopped: true };
    },
    updateWidgetData: async (options) => {
      console.log('[AthanAlarm Plugin]: Web fallback for updating widget data:', options);
      return { updated: true };
    },
    consumeWidgetPrayerLogs: async () => {
      return { logs: [] };
    },
    ackWidgetPrayerLogs: async () => {
      return { removed: 0 };
    },
    consumeWidgetTasbeehLogs: async () => {
      return { logs: [] };
    },
    requestPinWidget: async () => {
      return { supported: false, requested: false };
    },
    checkExactAlarmPermission: async () => {
      return { granted: true };
    },
    requestExactAlarmPermission: async () => {
      return { requested: true };
    },
    checkBatteryOptimization: async () => {
      return { isOptimized: false, isIgnoringBatteryOptimizations: true };
    },
    requestIgnoreBatteryOptimization: async () => {
      return { requested: true };
    },
    checkNotificationPermission: async () => {
      const isGranted = typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted';
      return { granted: isGranted, status: typeof window !== 'undefined' && 'Notification' in window ? Notification.permission : 'denied' };
    },
    requestNotificationPermission: async () => {
      if (typeof window !== 'undefined' && 'Notification' in window) {
        const res = await Notification.requestPermission();
        return { granted: res === 'granted', status: res };
      }
      return { granted: false, status: 'denied' };
    },
    checkOverlayPermission: async () => {
      return { granted: true, canUseFullScreenIntent: true, sdkInt: 0 };
    },
    requestOverlayPermission: async () => {
      return { requested: false, granted: true };
    },
    requestFullScreenIntentPermission: async () => {
      return { requested: false, granted: true };
    },
    clearAthanLockScreenFlags: async () => {
      return { cleared: true };
    },
    triggerAthanOverlayTest: async (options) => {
      return {
        triggered: true,
        delaySeconds: options?.delaySeconds ?? 0,
        overlayGranted: true,
      };
    },
    checkLocationPermission: async () => {
      return { granted: false, status: 'prompt' };
    },
    requestAndGetLocation: async () => {
      return { granted: false, available: false, webFallback: true };
    },
    openLocationSettings: async () => {
      return { opened: false };
    },
    openNotificationSettings: async () => {
      return { opened: true };
    },
    sendNotification: async (options) => {
      if (Capacitor.isNativePlatform()) {
        return { success: false };
      }
      if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
        new Notification(options.title, { body: options.body });
        return { success: true };
      }
      return { success: false };
    },
    canRequestPackageInstalls: async () => {
      return { canInstall: true };
    },
    openInstallPermissionSettings: async () => {
      return { opened: true };
    },
    downloadAndInstallApk: async (options) => {
      if (typeof window !== 'undefined') {
        window.open(options.url, '_blank', 'noopener,noreferrer');
      }
      return { success: true };
    }
  }
});

export async function checkNotificationPermission(): Promise<boolean> {
  try {
    const res = await AthanAlarm.checkNotificationPermission();
    return res.granted ?? true;
  } catch (err) {
    console.warn('[AthanAlarm]: Failed to check notification permission:', err);
    if (typeof window !== 'undefined' && 'Notification' in window) {
      return Notification.permission === 'granted';
    }
    return true;
  }
}

export async function requestNotificationPermission(): Promise<boolean> {
  try {
    const res = await AthanAlarm.requestNotificationPermission();
    return res.granted ?? false;
  } catch (err) {
    console.warn('[AthanAlarm]: Failed to request notification permission:', err);
    if (typeof window !== 'undefined' && 'Notification' in window) {
      const res = await Notification.requestPermission();
      return res === 'granted';
    }
    return false;
  }
}

export async function openAppNotificationSettings(): Promise<boolean> {
  try {
    if (Capacitor.isNativePlatform() && AthanAlarm.openNotificationSettings) {
      const res = await AthanAlarm.openNotificationSettings();
      return res.opened ?? false;
    }
    return false;
  } catch (err) {
    console.warn('[AthanAlarm]: Failed to open notification settings:', err);
    return false;
  }
}

export interface OverlayPermissionStatus {
  granted: boolean;
  canUseFullScreenIntent: boolean;
  sdkInt: number;
}

export async function checkAthanOverlayPermissions(): Promise<OverlayPermissionStatus> {
  try {
    if (Capacitor.isNativePlatform() && AthanAlarm.checkOverlayPermission) {
      const res = await AthanAlarm.checkOverlayPermission();
      return {
        granted: Boolean(res.granted),
        canUseFullScreenIntent: Boolean(res.canUseFullScreenIntent),
        sdkInt: Number(res.sdkInt ?? 0),
      };
    }
    return { granted: true, canUseFullScreenIntent: true, sdkInt: 0 };
  } catch (err) {
    console.warn('[AthanAlarm]: Failed to check overlay permissions:', err);
    return { granted: false, canUseFullScreenIntent: false, sdkInt: 0 };
  }
}

export async function requestOverlayPermission(): Promise<{ requested: boolean; granted: boolean }> {
  try {
    if (Capacitor.isNativePlatform() && AthanAlarm.requestOverlayPermission) {
      const res = await AthanAlarm.requestOverlayPermission();
      return { requested: Boolean(res.requested), granted: Boolean(res.granted) };
    }
    return { requested: false, granted: true };
  } catch (err) {
    console.warn('[AthanAlarm]: Failed to request overlay permission:', err);
    return { requested: false, granted: false };
  }
}

export async function requestFullScreenIntentPermission(): Promise<{ requested: boolean; granted: boolean }> {
  try {
    if (Capacitor.isNativePlatform() && AthanAlarm.requestFullScreenIntentPermission) {
      const res = await AthanAlarm.requestFullScreenIntentPermission();
      return { requested: Boolean(res.requested), granted: Boolean(res.granted) };
    }
    return { requested: false, granted: true };
  } catch (err) {
    console.warn('[AthanAlarm]: Failed to request full-screen intent permission:', err);
    return { requested: false, granted: false };
  }
}

export async function clearAthanLockScreenFlags(): Promise<void> {
  try {
    if (Capacitor.isNativePlatform() && AthanAlarm.clearAthanLockScreenFlags) {
      await AthanAlarm.clearAthanLockScreenFlags();
    }
  } catch (err) {
    console.warn('[AthanAlarm]: Failed clearing lock-screen flags:', err);
  }
}

export async function triggerAthanOverlayTest(options?: {
  prayerName?: string;
  delaySeconds?: number;
}): Promise<{ triggered: boolean; delaySeconds: number; overlayGranted: boolean }> {
  const delaySeconds = Math.max(0, Math.min(15, options?.delaySeconds ?? 0));
  const prayerName = options?.prayerName || 'العصر';
  try {
    if (Capacitor.isNativePlatform() && AthanAlarm.triggerAthanOverlayTest) {
      const res = await AthanAlarm.triggerAthanOverlayTest({ prayerName, delaySeconds });
      return {
        triggered: Boolean(res.triggered),
        delaySeconds: Number(res.delaySeconds ?? delaySeconds),
        overlayGranted: Boolean(res.overlayGranted),
      };
    }
    if (typeof window !== 'undefined') {
      window.setTimeout(() => {
        window.dispatchEvent(new CustomEvent('trigger-athan-simulation', { detail: { isTest: true } }));
      }, delaySeconds * 1000);
    }
    return { triggered: true, delaySeconds, overlayGranted: true };
  } catch (err) {
    console.warn('[AthanAlarm]: Failed triggering Athan overlay test:', err);
    return { triggered: false, delaySeconds, overlayGranted: false };
  }
}

export async function getNativeDeviceLocation(): Promise<{
  granted: boolean;
  available: boolean;
  latitude?: number;
  longitude?: number;
  gpsDisabled?: boolean;
  errorReason?: 'permission_denied' | 'gps_disabled' | 'unavailable';
  webFallback?: boolean;
} | null> {
  try {
    if (Capacitor.isNativePlatform() && AthanAlarm.requestAndGetLocation) {
      return await AthanAlarm.requestAndGetLocation();
    }
    return null;
  } catch (err) {
    console.warn('[AthanAlarm]: Failed to get native device location:', err);
    return null;
  }
}

export async function openNativeLocationSettings(appPermissions = false): Promise<boolean> {
  try {
    if (Capacitor.isNativePlatform() && AthanAlarm.openLocationSettings) {
      const res = await AthanAlarm.openLocationSettings({ appPermissions });
      return res.opened ?? false;
    }
    return false;
  } catch (err) {
    console.warn('[AthanAlarm]: Failed to open location settings:', err);
    return false;
  }
}

export async function sendNativeNotification(title: string, body: string, soundType?: string): Promise<boolean> {
  try {
    if (Capacitor.isNativePlatform() && AthanAlarm.sendNotification) {
      const res = await AthanAlarm.sendNotification({ title, body, soundType });
      return res.success ?? false;
    }
    return false;
  } catch (err) {
    console.warn('[AthanAlarm]: Failed to send native notification:', err);
    return false;
  }
}

export async function checkExactAlarmPermission(): Promise<boolean> {
  try {
    const res = await AthanAlarm.checkExactAlarmPermission();
    return res.granted ?? true;
  } catch (err) {
    console.warn('[AthanAlarm]: Failed to check exact alarm permission:', err);
    return false;
  }
}

export async function requestExactAlarmPermission(): Promise<boolean> {
  try {
    const res = await AthanAlarm.requestExactAlarmPermission();
    return res.requested ?? false;
  } catch (err) {
    console.warn('[AthanAlarm]: Failed to request exact alarm permission:', err);
    return false;
  }
}

export async function checkBatteryOptimization(): Promise<{ isOptimized: boolean; isIgnoringBatteryOptimizations: boolean }> {
  try {
    const res = await AthanAlarm.checkBatteryOptimization();
    return {
      isOptimized: res.isOptimized ?? false,
      isIgnoringBatteryOptimizations: res.isIgnoringBatteryOptimizations ?? true,
    };
  } catch (err) {
    console.warn('[AthanAlarm]: Failed to check battery optimization:', err);
    return { isOptimized: false, isIgnoringBatteryOptimizations: true };
  }
}

export async function requestIgnoreBatteryOptimization(): Promise<boolean> {
  try {
    const res = await AthanAlarm.requestIgnoreBatteryOptimization();
    return res.requested ?? false;
  } catch (err) {
    console.warn('[AthanAlarm]: Failed to request ignore battery optimization:', err);
    return false;
  }
}

export interface DailyPrayerTimesEntry {
  date: Date;
  timesMap: Record<string, string> | PrayerTimes;
}

export type NativeAlarmCalcParams = {
  lat?: number;
  lng?: number;
  calcMethod?: string;
  madhab?: string;
  timeZoneId?: string;
  fajrOffset?: number;
  dhuhrOffset?: number;
  asrOffset?: number;
  maghribOffset?: number;
  ishaOffset?: number;
  prayerPreAlert?: boolean;
  preAlertMinutes?: number;
  preAlertSound?: string;
  prayerPostAlert?: boolean;
  postAlertMinutes?: number;
  postAlertSound?: string;
  khushuAutoWithIqama?: boolean;
  khushuSettings?: KhushuSettings;
  customAlarms?: AlarmConfig[];
  athanEnabledMap?: Record<string, boolean>;
  ringCoordinatorEnabled?: boolean;
};

export function buildCustomAlarmNativeKey(params: {
  alarmId: string;
  timeMs: number;
  targetPrayer?: string;
  snoozeOf?: string;
}): string {
  if (params.targetPrayer) {
    return `custom_${params.alarmId}_${params.targetPrayer.toLowerCase()}_${params.timeMs}`;
  }
  if (params.snoozeOf) {
    return `custom_snooze_${params.snoozeOf}_${params.alarmId}_${params.timeMs}`;
  }
  return `custom_${params.alarmId}_${params.timeMs}`;
}

/**
 * Builds list of native prayer time alarms including pre/post alerts, custom alarms, and khushu.
 */
export function buildNativePrayerTimeAlarms(
  daysListOrTodayMap: DailyPrayerTimesEntry[] | Record<string, string> | PrayerTimes,
  tomorrowPrayerTimesMap?: Record<string, string> | PrayerTimes,
  calcParams?: NativeAlarmCalcParams
): PrayerTimeAlarm[] {
  const times: PrayerTimeAlarm[] = [];
  const now = Date.now();
  const skipCollisionShifts = Boolean(calcParams?.ringCoordinatorEnabled);

    const prayerArabicNames: Record<string, string> = {
      fajr: 'الفجر',
      dhuhr: 'الظهر',
      asr: 'العصر',
      maghrib: 'المغرب',
      isha: 'العشاء',
      sunrise: 'الشروق',
    };

    const addCustomAlarmsForDay = (
      dayDate: Date,
      timesMap: Record<string, string> | PrayerTimes
    ) => {
      const customList = calcParams?.customAlarms;
      if (!customList || customList.length === 0) return;

      const dayOfWeek = dayDate.getDay();

      customList.forEach((alarm, alarmIndex) => {
        if (!alarm.enabled) return;

        // If oneShot is set or it is a diagnostic alarm, it must ONLY be scheduled for its specific fireDate (never weekly via days[])
        const isDiag = isDiagAlarmId(alarm.id);
        if (isDiag) {
          // F6: Skip diag alarm unless diag_run_state exists, has phase === 'waiting', and alarm.id is in createdAlarmIds
          const diagState = safeGetJSON<any>('diag_run_state', null);
          if (
            !diagState ||
            diagState.phase !== 'waiting' ||
            !Array.isArray(diagState.createdAlarmIds) ||
            !diagState.createdAlarmIds.includes(alarm.id)
          ) {
            return;
          }
          if (!alarm.fireDate) return;
          const dayDateYear = dayDate.getFullYear();
          const dayDateMonth = (dayDate.getMonth() + 1).toString().padStart(2, '0');
          const dayDateDay = dayDate.getDate().toString().padStart(2, '0');
          const dayDateStr = `${dayDateYear}-${dayDateMonth}-${dayDateDay}`;
          if (dayDateStr !== alarm.fireDate) return;
        } else if (alarm.oneShot) {
          if (!alarm.fireDate) return;
          const dayDateYear = dayDate.getFullYear();
          const dayDateMonth = (dayDate.getMonth() + 1).toString().padStart(2, '0');
          const dayDateDay = dayDate.getDate().toString().padStart(2, '0');
          const dayDateStr = `${dayDateYear}-${dayDateMonth}-${dayDateDay}`;
          if (dayDateStr !== alarm.fireDate) return;
        } else {
          if (!alarm.days?.includes(dayOfWeek)) return;
        }

        // Fixed Time Custom Alarm
        if (alarm.type === 'fixed' || (!alarm.prayers?.length && alarm.time)) {
          if (!alarm.time) return;
          const totalMins = parseTimeToMinutes(alarm.time);
          const hours = Math.floor(totalMins / 60);
          const minutes = totalMins % 60;
          const targetDate = new Date(dayDate);
          targetDate.setHours(hours, minutes, 0, 0);
          const timeMs = targetDate.getTime();
          if (timeMs > now) {
            times.push({
              prayerKey: buildCustomAlarmNativeKey({
                alarmId: alarm.id,
                timeMs,
                snoozeOf: alarm.snoozeOf,
              }),
              prayerName: alarm.title || 'منبه مخصص',
              timeMs,
              isFajr: false,
              alarmType: 'custom',
              soundType: alarm.soundType || 'reminder',
              notifyMode: alarm.notifyMode || 'both',
              autoKhushu: Boolean(alarm.autoKhushu),
              durationMinutes: alarm.khushuDurationMinutes || 15,
              snoozeOf: alarm.snoozeOf,
              listOrder: alarmIndex,
            });
          }
          return;
        }

        // Prayer Relative Custom Alarm
        if (alarm.prayers && alarm.prayers.length > 0) {
          alarm.prayers.forEach((prayerTarget) => {
            const lowerTarget = prayerTarget.toLowerCase();
            const pTimeStr = (timesMap as any)?.[lowerTarget] || (timesMap as any)?.[prayerTarget];
            if (!pTimeStr) return;

            const basePrayerMins = parseTimeToMinutes(pTimeStr);
            const offsetMins = (alarm.offsetMinutes || 0) * (alarm.offsetUnit === 'hours' ? 60 : 1);
            let targetMins = basePrayerMins;

            if (alarm.relation === 'before') {
              targetMins -= offsetMins;
            } else if (alarm.relation === 'after') {
              targetMins += offsetMins;
            }

            const targetDate = new Date(dayDate);
            targetDate.setHours(0, 0, 0, 0);
            targetDate.setTime(targetDate.getTime() + targetMins * 60000);

            let timeMs = targetDate.getTime();

            // Task 6: Khushu collision check for custom post-prayer alarms
            // When RingCoordinator is enabled, do not shift timestamps in TS; native RingCoordinator handles deferral at ring time.
            if (!skipCollisionShifts && khushuEnabled && lowerTarget !== 'sunrise' && alarm.relation === 'after') {
              const isFriday = dayDate.getDay() === 5;
              const iqamaOffset = resolveKhushuIqamaOffset(ks, lowerTarget, isFriday);
              let duration = (ks?.prayerDurations as any)?.[lowerTarget] ?? 15;
              if (isFriday && lowerTarget === 'dhuhr' && ks?.enableFridaySpecial) {
                duration = ks.prayerDurations.friday || 45;
              }
              const pBaseDate = new Date(dayDate);
              pBaseDate.setHours(0, 0, 0, 0);
              const prayerTimeMs = pBaseDate.getTime() + basePrayerMins * 60000;
              const iqamaTimeMs = computeKhushuStartMs(prayerTimeMs, iqamaOffset);
              const khushuEndTimeMs = iqamaTimeMs + duration * 60000;

              if (timeMs >= iqamaTimeMs && timeMs < khushuEndTimeMs) {
                const oldTime = timeMs;
                timeMs = khushuEndTimeMs;
                console.log(`[ALARM] kind=custom shifted from=${new Date(oldTime).toISOString()} to=${new Date(timeMs).toISOString()} reason=khushu_window_collision`);
              }
            }

            if (timeMs > now) {
              const targetNameArabic = prayerArabicNames[lowerTarget] || prayerTarget;
              times.push({
                prayerKey: buildCustomAlarmNativeKey({
                  alarmId: alarm.id,
                  timeMs,
                  targetPrayer: lowerTarget,
                }),
                prayerName: `${alarm.title || 'منبه'} (${targetNameArabic})`,
                timeMs,
                isFajr: lowerTarget === 'fajr',
                alarmType: 'custom',
                soundType: alarm.soundType || 'reminder',
                notifyMode: alarm.notifyMode || 'both',
                autoKhushu: Boolean(alarm.autoKhushu),
                durationMinutes: alarm.khushuDurationMinutes || 15,
                listOrder: alarmIndex,
              });
            }
          });
        }
      });
    };

    const ks = calcParams?.khushuSettings;
    const khushuEnabled = Boolean(calcParams?.khushuAutoWithIqama);
    const hasBeforeSalahCustom = Boolean(calcParams?.customAlarms?.some(a => a.id === 'alarm_before_salah'));
    const hasAfterSalahCustom = Boolean(calcParams?.customAlarms?.some(a => a.id === 'alarm_after_salah'));

    if (Array.isArray(daysListOrTodayMap)) {
      daysListOrTodayMap.forEach((entry) => {
        const dayDate = new Date(entry.date);
        const isFriday = dayDate.getDay() === 5;

        // Add custom alarms for this day
        addCustomAlarmsForDay(dayDate, entry.timesMap);

        Object.entries(entry.timesMap).forEach(([key, timeStr]) => {
          const lowerKey = key.toLowerCase();
          if (!prayerArabicNames[lowerKey] || lowerKey === 'sunrise') return;

          const totalMins = parseTimeToMinutes(timeStr);
          const hours = Math.floor(totalMins / 60);
          const minutes = totalMins % 60;

          const pDate = new Date(dayDate);
          pDate.setHours(hours, minutes, 0, 0);

          const timeMs = pDate.getTime();
          const canonicalKey = prayerCanonicalNames[lowerKey] || key;
          const isAthanItemEnabled = calcParams?.athanEnabledMap
            ? (calcParams.athanEnabledMap[canonicalKey] ?? calcParams.athanEnabledMap[key] ?? true)
            : true;

          if (timeMs > now && isAthanItemEnabled) {
            times.push({
              prayerKey: canonicalKey,
              prayerName: prayerArabicNames[lowerKey],
              timeMs,
              isFajr: lowerKey === 'fajr',
              alarmType: 'athan',
            });
          }

          // System prealert and postalert paths removed in B6.
          // User-created prayer_relative custom alarms continue to be generated below.

          if (khushuEnabled && lowerKey !== 'sunrise') {
            const iqamaOffset = resolveKhushuIqamaOffset(ks, lowerKey, isFriday);
            let duration = (ks?.prayerDurations as any)?.[lowerKey] ?? 15;
            if (isFriday && lowerKey === 'dhuhr' && ks?.enableFridaySpecial) {
              duration = ks.prayerDurations.friday || 45;
            }
            const iqamaTimeMs = computeKhushuStartMs(timeMs, iqamaOffset);
            if (iqamaTimeMs > now) {
              times.push({
                prayerKey: `${prayerCanonicalNames[lowerKey] || key}_khushu`,
                prayerName: prayerArabicNames[lowerKey],
                timeMs: iqamaTimeMs,
                isFajr: lowerKey === 'fajr',
                alarmType: 'khushu',
                durationMinutes: duration,
                khushuMode: ks?.preferredMode || 'silent',
              });
            }
          }
        });
      });
    } else {
      // Fallback for single today/tomorrow maps
      const today = new Date();
      const isTodayFriday = today.getDay() === 5;
      addCustomAlarmsForDay(today, daysListOrTodayMap);

      Object.entries(daysListOrTodayMap).forEach(([key, timeStr]) => {
        const lowerKey = key.toLowerCase();
        if (!prayerArabicNames[lowerKey] || lowerKey === 'sunrise') return;

        const totalMins = parseTimeToMinutes(timeStr);
        const hours = Math.floor(totalMins / 60);
        const minutes = totalMins % 60;

        const pDate = new Date(today);
        pDate.setHours(hours, minutes, 0, 0);

        const timeMs = pDate.getTime();
        const canonicalKey = prayerCanonicalNames[lowerKey] || key;
        const isAthanItemEnabled = calcParams?.athanEnabledMap
          ? (calcParams.athanEnabledMap[canonicalKey] ?? calcParams.athanEnabledMap[key] ?? true)
          : true;

        if (timeMs > now && isAthanItemEnabled) {
          times.push({
            prayerKey: canonicalKey,
            prayerName: prayerArabicNames[lowerKey],
            timeMs,
            isFajr: lowerKey === 'fajr',
            alarmType: 'athan',
          });
        }

        // System prealert and postalert paths removed in B6.
        // User-created prayer_relative custom alarms continue to be generated below.

        if (khushuEnabled && lowerKey !== 'sunrise') {
          const iqamaOffset = resolveKhushuIqamaOffset(ks, lowerKey, isTodayFriday);
          let duration = (ks?.prayerDurations as any)?.[lowerKey] ?? 15;
          if (isTodayFriday && lowerKey === 'dhuhr' && ks?.enableFridaySpecial) {
            duration = ks.prayerDurations.friday || 45;
          }
          const iqamaTimeMs = computeKhushuStartMs(timeMs, iqamaOffset);
          if (iqamaTimeMs > now) {
            times.push({
              prayerKey: `${prayerCanonicalNames[lowerKey] || key}_khushu`,
              prayerName: prayerArabicNames[lowerKey],
              timeMs: iqamaTimeMs,
              isFajr: lowerKey === 'fajr',
              alarmType: 'khushu',
              durationMinutes: duration,
              khushuMode: ks?.preferredMode || 'silent',
            });
          }
        }
      });

      if (tomorrowPrayerTimesMap) {
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        const isTomorrowFriday = tomorrow.getDay() === 5;
        addCustomAlarmsForDay(tomorrow, tomorrowPrayerTimesMap);

        Object.entries(tomorrowPrayerTimesMap).forEach(([key, timeStr]) => {
          const lowerKey = key.toLowerCase();
          if (!prayerArabicNames[lowerKey] || lowerKey === 'sunrise') return;

          const totalMins = parseTimeToMinutes(timeStr);
          const hours = Math.floor(totalMins / 60);
          const minutes = totalMins % 60;

          const pDate = new Date(tomorrow);
          pDate.setHours(hours, minutes, 0, 0);

          const timeMs = pDate.getTime();
          const canonicalKey = prayerCanonicalNames[lowerKey] || key;
          const isAthanItemEnabled = calcParams?.athanEnabledMap
            ? (calcParams.athanEnabledMap[canonicalKey] ?? calcParams.athanEnabledMap[key] ?? true)
            : true;

          if (timeMs > now && isAthanItemEnabled) {
            times.push({
              prayerKey: canonicalKey,
              prayerName: prayerArabicNames[lowerKey],
              timeMs,
              isFajr: lowerKey === 'fajr',
              alarmType: 'athan',
            });
          }

          // System prealert and postalert paths removed in B6.
          // User-created prayer_relative custom alarms continue to be generated below.

          if (khushuEnabled && lowerKey !== 'sunrise') {
            const iqamaOffset = resolveKhushuIqamaOffset(ks, lowerKey, isTomorrowFriday);
            let duration = (ks?.prayerDurations as any)?.[lowerKey] ?? 15;
            if (isTomorrowFriday && lowerKey === 'dhuhr' && ks?.enableFridaySpecial) {
              duration = ks.prayerDurations.friday || 45;
            }
            const iqamaTimeMs = computeKhushuStartMs(timeMs, iqamaOffset);
            if (iqamaTimeMs > now) {
              times.push({
                prayerKey: `${prayerCanonicalNames[lowerKey] || key}_khushu`,
                prayerName: prayerArabicNames[lowerKey],
                timeMs: iqamaTimeMs,
                isFajr: lowerKey === 'fajr',
                alarmType: 'khushu',
                durationMinutes: duration,
                khushuMode: ks?.preferredMode || 'silent',
              });
            }
          }
        });
      }
    }

  if (!skipCollisionShifts) {
    // Same-minute priority resolution: athan > prealert > postalert > khushu > custom
    const ALARM_PRIORITY: Record<string, number> = {
      athan: 1,
      prealert: 2,
      postalert: 3,
      khushu: 4,
      custom: 5,
    };
    const getPrio = (item: PrayerTimeAlarm) => ALARM_PRIORITY[item.alarmType || ''] || 5;

    let hasCollision = true;
    let iterations = 0;
    while (hasCollision && iterations < 500) {
      hasCollision = false;
      iterations++;

      times.sort((a, b) => {
        const minA = Math.floor(a.timeMs / 60000);
        const minB = Math.floor(b.timeMs / 60000);
        if (minA !== minB) return minA - minB;
        const prioDiff = getPrio(a) - getPrio(b);
        if (prioDiff !== 0) return prioDiff;
        return a.timeMs - b.timeMs;
      });

      for (let i = 1; i < times.length; i++) {
        const prev = times[i - 1];
        const curr = times[i];
        if (Math.floor(prev.timeMs / 60000) === Math.floor(curr.timeMs / 60000)) {
          const oldTime = curr.timeMs;
          curr.timeMs = (Math.floor(curr.timeMs / 60000) + 1) * 60000 + (curr.timeMs % 60000);
          console.log(`[ALARM] kind=${curr.alarmType || 'custom'} shifted from=${new Date(oldTime).toISOString()} to=${new Date(curr.timeMs).toISOString()} reason=same_minute_priority`);
          hasCollision = true;
          break;
        }
      }
    }
  }

  // Final sort by timeMs ascending
  times.sort((a, b) => a.timeMs - b.timeMs);

  return times;
}

/**
 * Helper function to schedule native Android alarms for prayer times (up to 30 days).
 */
export async function scheduleNativeAthanAlarms(
  daysListOrTodayMap: DailyPrayerTimesEntry[] | Record<string, string> | PrayerTimes,
  tomorrowPrayerTimesMap?: Record<string, string> | PrayerTimes,
  calcParams?: NativeAlarmCalcParams
): Promise<number> {
  try {
    let ringCoordinatorEnabled = false;
    if (typeof calcParams?.ringCoordinatorEnabled === 'boolean') {
      ringCoordinatorEnabled = calcParams.ringCoordinatorEnabled;
    } else {
      try {
        ringCoordinatorEnabled = await getRingCoordinatorEnabled();
      } catch {
        ringCoordinatorEnabled = false;
      }
    }
    const effectiveCalcParams: NativeAlarmCalcParams = {
      ...calcParams,
      ringCoordinatorEnabled,
    };
    const times = buildNativePrayerTimeAlarms(daysListOrTodayMap, tomorrowPrayerTimesMap, effectiveCalcParams);
    if (times.length === 0) {
      console.log('[AthanAlarm]: No upcoming prayer times to schedule on native alarm.');
      return 0;
    }

    const hasBeforeSalahCustom = Boolean(calcParams?.customAlarms?.some(a => a.id === 'alarm_before_salah'));
    const hasAfterSalahCustom = Boolean(calcParams?.customAlarms?.some(a => a.id === 'alarm_after_salah'));
    const athanMap = calcParams?.athanEnabledMap || {};

    const res = await AthanAlarm.scheduleAthanAlarms({
      times,
      lat: calcParams?.lat,
      lng: calcParams?.lng,
      calcMethod: calcParams?.calcMethod,
      madhab: calcParams?.madhab,
      timeZoneId: calcParams?.timeZoneId,
      fajrOffset: calcParams?.fajrOffset,
      dhuhrOffset: calcParams?.dhuhrOffset,
      asrOffset: calcParams?.asrOffset,
      maghribOffset: calcParams?.maghribOffset,
      ishaOffset: calcParams?.ishaOffset,
      prayerPreAlert: false,
      preAlertMinutes: calcParams?.preAlertMinutes || 15,
      preAlertSound: calcParams?.preAlertSound || 'reminder',
      hasBeforeSalahCustom: false,
      prayerPostAlert: false,
      postAlertMinutes: calcParams?.postAlertMinutes || 15,
      postAlertSound: calcParams?.postAlertSound || 'reminder',
      hasAfterSalahCustom: false,
      khushuAutoWithIqama: calcParams?.khushuAutoWithIqama,
      khushuMode: calcParams?.khushuSettings?.preferredMode || 'silent',
      athan_enabled_Fajr: athanMap['Fajr'] ?? true,
      athan_enabled_Dhuhr: athanMap['Dhuhr'] ?? true,
      athan_enabled_Asr: athanMap['Asr'] ?? true,
      athan_enabled_Maghrib: athanMap['Maghrib'] ?? true,
      athan_enabled_Isha: athanMap['Isha'] ?? true,
    });
    if (res.exactAlarmPermissionMissing) {
      console.warn('[AthanAlarm]: Exact alarm permission is missing on Android 12+');
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('exact-alarm-permission-missing'));
      }
      return 0;
    }
    console.log(`[AthanAlarm]: Successfully scheduled ${res.scheduledCount} native alarms.`);
    return res.scheduledCount;
  } catch (err) {
    console.warn('[AthanAlarm]: Error scheduling native athan alarms:', err);
    return 0;
  }
}

export async function reconcileNativeAthanAlarms(options: {
  times: PrayerTimeAlarm[];
}): Promise<ReconcileAthanResult | null> {
  const plugin = athanPluginBridgeForTesting || AthanAlarm;
  if (!plugin.reconcileAthanAlarms) return null;
  try {
    return await plugin.reconcileAthanAlarms(options);
  } catch (err) {
    console.warn('[ATHAN] SOURCE=RECONCILE [AthanAlarmPlugin] reconcileAthanAlarms error:', err);
    return null;
  }
}

export interface NativeWidgetPayload {
  fajr?: string;
  dhuhr?: string;
  asr?: string;
  maghrib?: string;
  isha?: string;
  nextPrayer?: string;
  activePrayer?: string;
  hijriDate?: string;
  moonPhase?: string;
  currentTime?: string;
  nextPrayerTitle?: string;
  nextPrayerTime?: string;
  remainingText?: string;
  progressPercent?: number;
  isJumuah?: boolean;
  dhikrText?: string;
  timePeriod?: string;
  theme?: string;
  widgetTheme?: string;
  clockStyle?: string;
  showMoonPhase?: boolean;
  prayerDisplay?: string;
  showDate?: boolean;
  showDhikr?: boolean;
  showSubhaBtn?: boolean;
  showKhushuBtn?: boolean;
  showMarkPrayedBtn?: boolean;
  showLiveChronometer?: boolean;
  showProgressBar?: boolean;
  showDailyCompletion?: boolean;
  showContextBadge?: boolean;
  cardSize?: string;
  timeZone?: string;
  prayedToday?: Record<string, boolean>;
  prayedDateKey?: string;
  prayedYesterdayDateKey?: string;
  prayedYesterdayIsha?: boolean;
  pinnedWidget?: any;
}

export interface WidgetPrayerLogEvent {
  eventId?: string;
  dateKey: string;
  prayerKey: string;
  status: string;
  timestamp: number;
}

export interface WidgetTasbeehLogEvent {
  dateKey: string;
  delta: number;
  totalCount: number;
  timestamp: number;
}

export type NativeWidgetKind = 'main' | 'compact' | 'strip' | 'dhikr' | 'prayer_hub_premium' | 'ramadan' | 'quran_wird' | 'next_prayer_progress';

export interface PrayerHubPremiumPrefsInput {
  theme?: 'auto' | 'navy' | 'emerald' | 'onyx';
  showMosqueImage?: boolean;
  showHijriDate?: boolean;
  showPrayerTimeline?: boolean;
  showMoonPhase?: boolean;
  presentationMode?: 'auto' | 'compact' | 'standard' | 'expanded';
}

export async function syncPrayerHubPremiumPrefs(prefs: PrayerHubPremiumPrefsInput): Promise<boolean> {
  try {
    if (!Capacitor.isNativePlatform() || !AthanAlarm.updatePrayerHubPremiumPrefs) {
      return false;
    }
    const res = await AthanAlarm.updatePrayerHubPremiumPrefs(prefs);
    return Boolean(res?.success);
  } catch (e) {
    console.warn('[AthanAlarm]: Failed to sync Prayer Hub Premium prefs:', e);
    return false;
  }
}

export interface RamadanWidgetPrefsInput {
  bgHex?: string;
  texture?: 'carpet' | 'wool' | 'plain';
  showBraid?: boolean;
  sightingOffset?: number;
  useEasternDigits?: boolean;
  autoSeasonalColor?: boolean;
  mode?: 'events' | 'ramadan';
}

export async function syncRamadanWidgetPrefs(prefs: RamadanWidgetPrefsInput): Promise<boolean> {
  try {
    if (!Capacitor.isNativePlatform() || !AthanAlarm.updateRamadanWidgetPrefs) {
      return false;
    }
    const res = await AthanAlarm.updateRamadanWidgetPrefs(prefs);
    return Boolean(res?.success);
  } catch (e) {
    console.warn('[AthanAlarm]: Failed to sync Ramadan widget prefs:', e);
    return false;
  }
}

export async function consumeWidgetPrayerLogs(): Promise<WidgetPrayerLogEvent[]> {
  try {
    if (!Capacitor.isNativePlatform() || !AthanAlarm.consumeWidgetPrayerLogs) return [];
    const res = await AthanAlarm.consumeWidgetPrayerLogs();
    return Array.isArray(res?.logs) ? res.logs : [];
  } catch (e) {
    console.warn('[AthanAlarm]: Failed to consume widget prayer logs:', e);
    return [];
  }
}

export async function ackWidgetPrayerLogs(eventIds: string[]): Promise<number> {
  try {
    const cleanIds = eventIds.filter((id) => typeof id === 'string' && id.trim().length > 0);
    if (cleanIds.length === 0) return 0;
    if (!Capacitor.isNativePlatform() || !AthanAlarm.ackWidgetPrayerLogs) return 0;
    const res = await AthanAlarm.ackWidgetPrayerLogs({ eventIds: cleanIds });
    return typeof res?.removed === 'number' ? res.removed : 0;
  } catch (e) {
    console.warn('[AthanAlarm]: Failed to acknowledge widget prayer logs:', e);
    return 0;
  }
}

export async function consumeWidgetTasbeehLogs(): Promise<WidgetTasbeehLogEvent[]> {
  try {
    if (!Capacitor.isNativePlatform() || !AthanAlarm.consumeWidgetTasbeehLogs) return [];
    const res = await AthanAlarm.consumeWidgetTasbeehLogs();
    return Array.isArray(res?.logs) ? res.logs : [];
  } catch (e) {
    console.warn('[AthanAlarm]: Failed to consume widget tasbeeh logs:', e);
    return [];
  }
}

export async function requestPinNativeWidget(
  kind: NativeWidgetKind
): Promise<{ supported: boolean; requested: boolean }> {
  try {
    if (!Capacitor.isNativePlatform() || !AthanAlarm.requestPinWidget) {
      return { supported: false, requested: false };
    }
    const res = await AthanAlarm.requestPinWidget({ kind });
    return {
      supported: Boolean(res?.supported),
      requested: Boolean(res?.requested),
    };
  } catch (e) {
    console.warn('[AthanAlarm]: Failed to request pinning widget:', e);
    return { supported: false, requested: false };
  }
}

export async function updateNativeWidgetData(
  prayerTimesMap: Record<string, string> | PrayerTimes,
  cityName: string,
  extra?: Partial<NativeWidgetPayload> | string
): Promise<boolean> {
  try {
    const timesMapObj = prayerTimesMap as Record<string, string>;
    const extraObj = typeof extra === 'string' ? { nextPrayer: extra } : (extra || {});
    let activeKhatmaFields: Record<string, any> = {};
    if (typeof window !== 'undefined') {
      try {
        let list: Array<{
          id?: string;
          name?: string;
          currentPage?: number;
          totalPages?: number;
          durationDays?: number;
          status?: string;
        }> = [];
        try {
          const { StorageFacade } = await import('../domain/storage/StorageFacade');
          const fromFacade = await StorageFacade.getKhatmat<typeof list>([]);
          if (Array.isArray(fromFacade) && fromFacade.length > 0) {
            list = fromFacade;
          }
        } catch {
          // Ignore IndexedDB unavailability and fall back to localStorage
        }
        if (list.length === 0) {
          const rawCanonical = window.localStorage.getItem('mc_khatmat');
          const rawLegacy = window.localStorage.getItem('mc_quran_khatmat');
          const raw = rawCanonical || rawLegacy;
          if (raw) {
            const parsed = JSON.parse(raw);
            if (Array.isArray(parsed)) list = parsed;
          }
        }
        const active = list.find((k) => k?.status === 'active');
        if (active) {
          const totalPages = Math.max(1, Number(active.totalPages) || 604);
          const currentPage = Math.max(1, Math.min(totalPages, Math.round(Number(active.currentPage) || 1)));
          const remaining = Math.max(0, totalPages - currentPage);
          const duration = Math.max(1, Number(active.durationDays) || 30);
          const dailyGoal = remaining > 0 ? Math.max(1, Math.ceil(remaining / duration)) : 4;
          const { getSurahForPage } = await import('../data/quranSurahPageRanges');
          activeKhatmaFields = {
            quran_wird_has_active: true,
            quran_wird_page: currentPage,
            quran_wird_total_pages: totalPages,
            quran_wird_daily_goal: dailyGoal,
            quran_wird_name: active.name || 'ختمتي الحالية',
            quran_wird_surah: getSurahForPage(currentPage),
          };
        }
      } catch {
        // Ignore storage read error
      }
    }
    const data: Record<string, any> = {
      fajr: timesMapObj.Fajr || timesMapObj.fajr || '05:18 ص',
      sunrise: timesMapObj.Sunrise || timesMapObj.sunrise || timesMapObj.shurooq || timesMapObj.Shurooq || '06:40 ص',
      dhuhr: timesMapObj.Dhuhr || timesMapObj.dhuhr || '12:54 م',
      asr: timesMapObj.Asr || timesMapObj.asr || '04:23 م',
      maghrib: timesMapObj.Maghrib || timesMapObj.maghrib || '07:02 م',
      isha: timesMapObj.Isha || timesMapObj.isha || '08:21 م',
      nextPrayer: extraObj.nextPrayer || 'الفجر',
      activePrayer: extraObj.activePrayer || extraObj.nextPrayer || 'dhuhr',
      ...activeKhatmaFields,
      ...extraObj,
    };
    await AthanAlarm.updateWidgetData({ data, cityName });
    return true;
  } catch (e) {
    console.warn('[AthanAlarm]: Failed to update widget data:', e);
    return false;
  }
}

export async function downloadAndInstallAppUpdate(
  apkUrl: string,
  onProgress?: (progress: number, downloadedBytes: number, totalBytes: number) => void
): Promise<{ success: boolean; message?: string }> {
  try {
    if (Capacitor.isNativePlatform() && AthanAlarm.downloadAndInstallApk) {
      let removeListener: any = null;
      if (onProgress && AthanAlarm.addListener) {
        removeListener = await AthanAlarm.addListener('apkDownloadProgress', (data: any) => {
          onProgress(data.progress || 0, data.downloadedBytes || 0, data.totalBytes || 0);
        });
      }

      // Check if install from unknown sources is allowed
      if (AthanAlarm.canRequestPackageInstalls) {
        const { canInstall } = await AthanAlarm.canRequestPackageInstalls();
        if (!canInstall && AthanAlarm.openInstallPermissionSettings) {
          await AthanAlarm.openInstallPermissionSettings();
        }
      }

      const res = await AthanAlarm.downloadAndInstallApk({ url: apkUrl });
      if (removeListener && typeof removeListener.remove === 'function') {
        removeListener.remove();
      }
      return { success: res.success, message: res.message };
    } else {
      if (typeof window !== 'undefined') {
        window.open(apkUrl, '_blank', 'noopener,noreferrer');
      }
      return { success: true, message: 'Browser download opened' };
    }
  } catch (error: any) {
    console.error('[AthanAlarmPlugin] downloadAndInstallAppUpdate failed:', error);
    if (typeof window !== 'undefined') {
      window.open(apkUrl, '_blank', 'noopener,noreferrer');
    }
    return { success: false, message: error?.message || 'Error occurred during in-app update' };
  }
}

export async function stopNativeAthan(): Promise<boolean> {
  if (!Capacitor.isNativePlatform() && !athanPluginBridgeForTesting?.stopAthan) return true;
  try {
    const plugin = athanPluginBridgeForTesting || AthanAlarm;
    if (plugin.stopAthan) {
      const res = await plugin.stopAthan();
      return res?.stopped ?? true;
    }
    return true;
  } catch (err) {
    console.warn('[AthanAlarmPlugin] stopNativeAthan error:', err);
    return false;
  }
}

export async function stopNativeCustomAlarm(options: {
  alarmId: string;
  snoozeOf?: string;
}): Promise<boolean> {
  if (!Capacitor.isNativePlatform()) return true;
  const cleanId = (options.alarmId || '').trim();
  if (!cleanId) return true;
  try {
    const enabled = await getRingCoordinatorEnabled();
    if (!enabled) return true;
    const plugin = athanPluginBridgeForTesting || AthanAlarm;
    if (plugin.stopCustomAlarm) {
      const res = await plugin.stopCustomAlarm({
        alarmId: cleanId,
        snoozeOf: options.snoozeOf,
      });
      return res?.stopped ?? true;
    }
    return true;
  } catch (err) {
    console.warn('[AthanAlarmPlugin] stopNativeCustomAlarm error:', err);
    return false;
  }
}

let athanPluginBridgeForTesting: Partial<AthanAlarmPlugin> | null = null;
export function setAthanPluginBridgeForTesting(bridge: Partial<AthanAlarmPlugin> | null): void {
  athanPluginBridgeForTesting = bridge;
}

export async function isNativeAthanRunning(): Promise<boolean> {
  if (!Capacitor.isNativePlatform()) return false;
  try {
    const plugin = athanPluginBridgeForTesting || AthanAlarm;
    if (plugin.isNativeAthanRunning) {
      const res = await plugin.isNativeAthanRunning();
      return res?.isRunning ?? false;
    }
    return false;
  } catch (err) {
    console.warn('[AthanAlarmPlugin] isNativeAthanRunning error:', err);
    return false;
  }
}

export async function cancelNativeAlarm(options: { alarmId?: string; requestCode?: number }): Promise<boolean> {
  if (!Capacitor.isNativePlatform() && !athanPluginBridgeForTesting?.cancelAlarm) return true;
  try {
    const plugin = athanPluginBridgeForTesting || AthanAlarm;
    if (plugin.cancelAlarm) {
      const res = await plugin.cancelAlarm(options);
      return res?.cancelled ?? false;
    }
    return true;
  } catch (err) {
    console.warn('[AthanAlarmPlugin] cancelAlarm error:', err);
    return false;
  }
}

/**
 * Writes the per-prayer athan_enabled_<Prayer> flags to native SharedPreferences (synchronous commit() on the native side).
 * Returns false when the native method is missing or fails; true on web (no-op).
 */
export async function syncAthanPreferencesToNative(
  enabledMap: Partial<Record<'Fajr' | 'Dhuhr' | 'Asr' | 'Maghrib' | 'Isha', boolean>>
): Promise<boolean> {
  if (!Capacitor.isNativePlatform()) return true;
  try {
    const plugin = athanPluginBridgeForTesting || AthanAlarm;
    if (plugin.updateAthanPreferences) {
      const res = await plugin.updateAthanPreferences({
        athan_enabled_Fajr: enabledMap.Fajr,
        athan_enabled_Dhuhr: enabledMap.Dhuhr,
        athan_enabled_Asr: enabledMap.Asr,
        athan_enabled_Maghrib: enabledMap.Maghrib,
        athan_enabled_Isha: enabledMap.Isha,
      });
      return res?.success ?? false;
    }
    console.warn('[AthanAlarmPlugin] updateAthanPreferences method not available on plugin');
    return false;
  } catch (err) {
    console.warn('[AthanAlarmPlugin] syncAthanPreferencesToNative error:', err);
    return false;
  }
}

/**
 * Master athan toggle -> native. Order matters:
 * 1) write the 5 prefs (so a firing alarm's guard sees the new value),
 * 2) when turning OFF: cancel scheduled athan alarms, then stop any playing athan.
 */
export interface MasterAthanSyncResult {
  /** The 5 athan_enabled_<Prayer> flags were committed natively. */
  prefsSaved: boolean;
  /** Scheduled athan alarms cancelled (true when ON or when cancel was skipped). */
  alarmsCancelled: boolean;
  /** Playing native athan stopped (true when ON or when stop was skipped). */
  audioStopped: boolean;
  /** Full success: every step required for this direction succeeded. */
  ok: boolean;
}

export async function syncMasterAthanToggleDetailed(
  enabled: boolean,
  options?: { stopNativeAudio?: boolean; cancelAlarms?: boolean }
): Promise<MasterAthanSyncResult> {
  const prefsSaved = await syncAthanPreferencesToNative({
    Fajr: enabled,
    Dhuhr: enabled,
    Asr: enabled,
    Maghrib: enabled,
    Isha: enabled,
  });

  let alarmsCancelled = true;
  let audioStopped = true;

  if (!enabled) {
    if (options?.cancelAlarms !== false) {
      // cancelNativeAlarm reports failure via its boolean result (it rarely throws).
      alarmsCancelled = await cancelNativeAlarm({ alarmId: 'athan' }).catch(err => {
        console.warn('[AthanAlarmPlugin] cancelNativeAlarm failed during toggle OFF:', err);
        return false;
      });
    }
    if (options?.stopNativeAudio !== false) {
      audioStopped = await stopNativeAthan().catch(err => {
        console.warn('[AthanAlarmPlugin] stopNativeAthan failed during toggle OFF:', err);
        return false;
      });
    }
  }

  return { prefsSaved, alarmsCancelled, audioStopped, ok: prefsSaved && alarmsCancelled && audioStopped };
}

/** Boolean wrapper: true only when EVERY required step succeeded (see syncMasterAthanToggleDetailed). */
export async function syncMasterAthanToggle(
  enabled: boolean,
  options?: { stopNativeAudio?: boolean; cancelAlarms?: boolean }
): Promise<boolean> {
  return (await syncMasterAthanToggleDetailed(enabled, options)).ok;
}

export async function cancelAllNativeAlarms(): Promise<boolean> {
  if (!Capacitor.isNativePlatform() || !AthanAlarm.cancelAllAlarms) return true;
  try {
    const res = await AthanAlarm.cancelAllAlarms();
    return res?.cancelled ?? false;
  } catch (err) {
    console.warn('[AthanAlarmPlugin] cancelAllAlarms error:', err);
    return false;
  }
}

export const ATHAN_CHUNK_SIZE = 512 * 1024; // 512 KB

export function arrayBufferToBase64(buffer: ArrayBuffer): string {
  if (typeof Buffer !== 'undefined') {
    return Buffer.from(buffer).toString('base64');
  }
  const bytes = new Uint8Array(buffer);
  let binary = '';
  const len = bytes.byteLength;
  const chunk = 8192;
  for (let i = 0; i < len; i += chunk) {
    binary += String.fromCharCode.apply(null, bytes.subarray(i, Math.min(i + chunk, len)) as unknown as number[]);
  }
  return btoa(binary);
}

export function chunkBinaryData(
  bytes: Uint8Array,
  chunkSize: number = ATHAN_CHUNK_SIZE
): { chunkBase64: string; index: number; isLast: boolean }[] {
  const totalBytes = bytes.byteLength;
  if (totalBytes === 0) {
    return [{ chunkBase64: '', index: 0, isLast: true }];
  }
  const totalChunks = Math.ceil(totalBytes / chunkSize);
  const chunks: { chunkBase64: string; index: number; isLast: boolean }[] = [];
  for (let index = 0; index < totalChunks; index++) {
    const start = index * chunkSize;
    const end = Math.min(start + chunkSize, totalBytes);
    const slice = bytes.subarray(start, end);
    const chunkBase64 = arrayBufferToBase64(slice.buffer.slice(slice.byteOffset, slice.byteOffset + slice.byteLength));
    const isLast = index === totalChunks - 1;
    chunks.push({ chunkBase64, index, isLast });
  }
  return chunks;
}

export async function setNativeAthanFiles(options: {
  paths?: NativeAthanPathsMap;
  generalPath?: string;
  fajrPath?: string;
}): Promise<boolean> {
  const plugin = athanPluginBridgeForTesting || AthanAlarm;
  if (!Capacitor.isNativePlatform() && !athanPluginBridgeForTesting) return true;
  if (!plugin.setNativeAthanFiles) return true;
  try {
    const res = await plugin.setNativeAthanFiles(options);
    return res?.saved ?? false;
  } catch (err) {
    console.warn('[ATHAN] SOURCE=SYNC [AthanAlarmPlugin] setNativeAthanFiles error:', err);
    return false;
  }
}

export async function getNativeAthanFiles(): Promise<Record<string, { path: string; exists: boolean; sizeBytes: number }> | null> {
  const plugin = athanPluginBridgeForTesting || AthanAlarm;
  if (!Capacitor.isNativePlatform() && !athanPluginBridgeForTesting) return null;
  if (!plugin.getNativeAthanFiles) return null;
  try {
    return await plugin.getNativeAthanFiles();
  } catch (err) {
    console.warn('[ATHAN] SOURCE=SYNC [AthanAlarmPlugin] getNativeAthanFiles error:', err);
    return null;
  }
}

export async function getLastAthanPlay(): Promise<LastAthanPlayRecord | null> {
  const plugin = athanPluginBridgeForTesting || AthanAlarm;
  if (!Capacitor.isNativePlatform() && !athanPluginBridgeForTesting) return null;
  if (!plugin.getLastAthanPlay) return null;
  try {
    return await plugin.getLastAthanPlay();
  } catch (err) {
    console.warn('[ATHAN] SOURCE=SYNC [AthanAlarmPlugin] getLastAthanPlay error:', err);
    return null;
  }
}

export async function getAlarmDiagnostics(): Promise<AlarmDiagnosticsResult | null> {
  const plugin = athanPluginBridgeForTesting || AthanAlarm;
  if (!Capacitor.isNativePlatform() && !athanPluginBridgeForTesting) return null;
  if (!plugin.getAlarmDiagnostics) return null;
  try {
    return await plugin.getAlarmDiagnostics();
  } catch (err) {
    console.warn('[ATHAN] SOURCE=DIAGNOSTICS [AthanAlarmPlugin] getAlarmDiagnostics error:', err);
    return null;
  }
}

export async function getNativeEventLog(limit: number = 100): Promise<NativeLogEvent[]> {
  const plugin = athanPluginBridgeForTesting || AthanAlarm;
  if (!Capacitor.isNativePlatform() && !athanPluginBridgeForTesting) return [];
  if (!plugin.getNativeEventLog) return [];
  try {
    const res = await plugin.getNativeEventLog({ limit });
    return res?.events || [];
  } catch (err) {
    console.warn('[ATHAN] SOURCE=DIAGNOSTICS [AthanAlarmPlugin] getNativeEventLog error:', err);
    return [];
  }
}

/**
 * Commit 0b telemetry-only helper: strictly non-blocking fire-and-forget, never awaits or throws.
 */
export function logRingDiagnosticEvent(event: RingDiagnosticEvent): void {
  try {
    const plugin = athanPluginBridgeForTesting || AthanAlarm;
    if (!Capacitor.isNativePlatform() && !athanPluginBridgeForTesting?.logRingDiagnosticEvent) return;
    if (!plugin.logRingDiagnosticEvent) return;
    const payload: RingDiagnosticEvent = {
      ...event,
      timeMs: event.timeMs ?? Date.now(),
    };
    void plugin.logRingDiagnosticEvent(payload).catch(() => {});
  } catch (_err) {
    // Telemetry-only: ignore errors so caller flow is never disrupted
  }
}

export async function getRingDiagnosticLog(limit: number = 200): Promise<RingDiagnosticEvent[]> {
  const plugin = athanPluginBridgeForTesting || AthanAlarm;
  if (!Capacitor.isNativePlatform() && !athanPluginBridgeForTesting) return [];
  if (!plugin.getRingDiagnosticLog) return [];
  try {
    const res = await plugin.getRingDiagnosticLog({ limit });
    return res?.events || [];
  } catch (err) {
    console.warn('[ATHAN] SOURCE=DIAGNOSTICS [AthanAlarmPlugin] getRingDiagnosticLog error:', err);
    return [];
  }
}

export async function getRingCoordinatorEnabled(): Promise<boolean> {
  const plugin = athanPluginBridgeForTesting || AthanAlarm;
  if (!Capacitor.isNativePlatform() && !athanPluginBridgeForTesting) return false;
  if (!plugin.getRingCoordinatorEnabled) return false;
  try {
    const res = await plugin.getRingCoordinatorEnabled();
    return Boolean(res?.enabled);
  } catch (err) {
    console.warn('[AthanAlarmPlugin] getRingCoordinatorEnabled error:', err);
    return false;
  }
}

export async function setRingCoordinatorEnabled(enabled: boolean): Promise<boolean> {
  const plugin = athanPluginBridgeForTesting || AthanAlarm;
  if (!Capacitor.isNativePlatform() && !athanPluginBridgeForTesting) return false;
  if (!plugin.setRingCoordinatorEnabled) return false;
  try {
    const res = await plugin.setRingCoordinatorEnabled({ enabled });
    return Boolean(res?.enabled);
  } catch (err) {
    console.warn('[AthanAlarmPlugin] setRingCoordinatorEnabled error:', err);
    return false;
  }
}

export async function enqueueTestAthanForDiagnostics(options: {
  testsDevMode: boolean;
  soundRawName?: string;
  prayerKey?: string;
  title?: string;
  delayMs?: number;
}): Promise<{
  enqueued: boolean;
  triggerId?: string;
  requestId?: string;
  prayerKey?: string;
  soundRawName?: string;
  scheduledEnqueueAtMs?: number;
}> {
  if (!options.testsDevMode) return { enqueued: false };
  const plugin = athanPluginBridgeForTesting || AthanAlarm;
  if (!Capacitor.isNativePlatform() && !athanPluginBridgeForTesting?.enqueueTestAthanForDiagnostics) {
    return { enqueued: false };
  }
  if (!plugin.enqueueTestAthanForDiagnostics) return { enqueued: false };
  try {
    return await plugin.enqueueTestAthanForDiagnostics(options);
  } catch (err) {
    console.warn('[AthanAlarmPlugin] enqueueTestAthanForDiagnostics error:', err);
    return { enqueued: false };
  }
}

export async function saveAthanFileChunk(options: {
  muezzinId: string;
  chunkBase64: string;
  index: number;
  isLast: boolean;
}): Promise<{ path?: string; saved: boolean; chunk?: number } | null> {
  const plugin = athanPluginBridgeForTesting || AthanAlarm;
  if (!Capacitor.isNativePlatform() && !athanPluginBridgeForTesting) return null;
  if (!plugin.saveAthanFileChunk) return null;
  try {
    return await plugin.saveAthanFileChunk(options);
  } catch (err) {
    console.warn('[ATHAN] SOURCE=SYNC [AthanAlarmPlugin] saveAthanFileChunk error:', err);
    return null;
  }
}

export interface SyncPrayerMuezzinsResult {
  paths: NativeAthanPathsMap;
  failed: { muezzinId: string; reason: string }[];
}

export async function listAthanCache(): Promise<Record<string, { exists: boolean; sizeBytes: number }>> {
  const plugin = athanPluginBridgeForTesting || AthanAlarm;
  if (!Capacitor.isNativePlatform() && !athanPluginBridgeForTesting) return {};
  if (!plugin.listAthanCache) return {};
  try {
    return (await plugin.listAthanCache()) || {};
  } catch (err) {
    console.warn('[ATHAN] listAthanCache error:', err);
    return {};
  }
}

let isSyncRunning = false;
let isSyncDirty = false;
let currentSyncPromise: Promise<SyncPrayerMuezzinsResult> | null = null;

export async function syncPrayerMuezzinsToNative(): Promise<SyncPrayerMuezzinsResult> {
  if (isSyncRunning) {
    isSyncDirty = true;
    return currentSyncPromise!;
  }

  isSyncRunning = true;
  isSyncDirty = false;

  currentSyncPromise = (async () => {
    try {
      let result = await executeSyncPrayerMuezzins();
      while (isSyncDirty) {
        isSyncDirty = false;
        result = await executeSyncPrayerMuezzins();
      }
      return result;
    } finally {
      isSyncRunning = false;
      isSyncDirty = false;
      currentSyncPromise = null;
    }
  })();

  return currentSyncPromise;
}

async function executeSyncPrayerMuezzins(): Promise<SyncPrayerMuezzinsResult> {
  const failed: { muezzinId: string; reason: string }[] = [];
  const pathsMap: NativeAthanPathsMap = {};

  try {
    const plugin = athanPluginBridgeForTesting || AthanAlarm;
    if (!Capacitor.isNativePlatform() && !athanPluginBridgeForTesting) {
      return { paths: pathsMap, failed };
    }
    if (!plugin.saveAthanFileChunk || !plugin.setNativeAthanFiles) {
      console.warn('[ATHAN] SOURCE=SYNC ACTION=SKIP REASON=NO_PLUGIN_METHOD');
      return { paths: pathsMap, failed };
    }

    const { resolveMuezzinId, DEFAULT_MUEZZIN_GENERAL } = await import('../utils/muezzinResolver');
    const { defaultMuezzins, archiveMuezzins, getCustomAudios, getAudioUrl } = await import('../utils/audioStorage');
    const { safeGetItem, safeSetItem } = await import('../utils/storage');

    const prayers: { key: keyof NativeAthanPathsMap; prayerName: string; isFajr: boolean }[] = [
      { key: 'fajr', prayerName: 'Fajr', isFajr: true },
      { key: 'dhuhr', prayerName: 'Dhuhr', isFajr: false },
      { key: 'asr', prayerName: 'Asr', isFajr: false },
      { key: 'maghrib', prayerName: 'Maghrib', isFajr: false },
      { key: 'isha', prayerName: 'Isha', isFajr: false },
      { key: 'general', prayerName: 'general', isFajr: false },
    ];

    // 1. Resolve muezzin id for each prayer + general
    const prayerMuezzinMap: Record<keyof NativeAthanPathsMap, { muezzinId: string; isFajr: boolean }> = {
      fajr: { muezzinId: resolveMuezzinId('Fajr'), isFajr: true },
      dhuhr: { muezzinId: resolveMuezzinId('Dhuhr'), isFajr: false },
      asr: { muezzinId: resolveMuezzinId('Asr'), isFajr: false },
      maghrib: { muezzinId: resolveMuezzinId('Maghrib'), isFajr: false },
      isha: { muezzinId: resolveMuezzinId('Isha'), isFajr: false },
      general: {
        muezzinId: safeGetItem('salah_general_muezzin') || resolveMuezzinId('Dhuhr') || DEFAULT_MUEZZIN_GENERAL,
        isFajr: false,
      },
    };

    // 2. Fetch cache status and native files
    let cachedFiles: Record<string, { exists: boolean; sizeBytes: number }> = {};
    if (plugin.listAthanCache) {
      try {
        cachedFiles = (await plugin.listAthanCache()) || {};
      } catch (_e) {
        // ignore
      }
    }

    let nativeFiles: Record<string, { path: string; exists: boolean; sizeBytes: number }> | null = null;
    if (plugin.getNativeAthanFiles) {
      try {
        nativeFiles = await plugin.getNativeAthanFiles();
      } catch (_e) {
        // ignore
      }
    }

    // 3. Dedupe unique muezzins
    const uniqueMuezzins = new Map<string, { muezzinId: string; isFajr: boolean }>();
    for (const p of prayers) {
      const item = prayerMuezzinMap[p.key];
      if (!uniqueMuezzins.has(item.muezzinId)) {
        uniqueMuezzins.set(item.muezzinId, item);
      }
    }

    const customTracks = await getCustomAudios().catch(() => []);
    const allTracks = [...defaultMuezzins, ...archiveMuezzins, ...customTracks];
    const resolvedPathsByMuezzinId = new Map<string, string>();

    for (const [muezzinId, { isFajr }] of uniqueMuezzins.entries()) {
      const sanitizedId = muezzinId.replace(/[^A-Za-z0-9_-]/g, '_').slice(0, 64) || 'athan';
      const markerKey = `salah_native_athan_${muezzinId}`;
      const pathMarkerKey = `salah_native_athan_path_${muezzinId}`;
      const savedMarker = safeGetItem(markerKey);
      const savedPath = safeGetItem(pathMarkerKey);

      // A. Check if <sanitizedId>.audio exists in native cache (from listAthanCache)
      const cacheEntry = cachedFiles[sanitizedId];
      if (cacheEntry && cacheEntry.exists && cacheEntry.sizeBytes > 10 * 1024) {
        let cachedPath = savedPath;
        if (!cachedPath && nativeFiles) {
          const match = Object.values(nativeFiles).find(e => e.path.includes(`${sanitizedId}.audio`));
          if (match?.path) cachedPath = match.path;
        }
        if (!cachedPath) {
          cachedPath = `/data/user/0/com.salahpro.app/files/athan/${sanitizedId}.audio`;
        }
        console.log(`[ATHAN] SOURCE=SYNC ACTION=REUSE MUEZZIN=${muezzinId} SIZE=${cacheEntry.sizeBytes}`);
        resolvedPathsByMuezzinId.set(muezzinId, cachedPath);
        safeSetItem(markerKey, cacheEntry.sizeBytes.toString());
        safeSetItem(pathMarkerKey, cachedPath);
        continue;
      }

      // B. Check if savedPath from local storage marker is still valid in nativeFiles
      if (savedPath && savedMarker) {
        let fileStillExists = false;
        if (nativeFiles) {
          const matched = Object.values(nativeFiles).find(e => e.path === savedPath);
          if (matched && matched.exists && matched.sizeBytes > 10 * 1024) {
            fileStillExists = true;
          }
        }
        if (fileStillExists) {
          console.log(`[ATHAN] SOURCE=SYNC ACTION=REUSE MUEZZIN=${muezzinId} PATH=${savedPath}`);
          resolvedPathsByMuezzinId.set(muezzinId, savedPath);
          continue;
        }
      }

      // C. Cache miss -> Fetch and transfer
      try {
        const track = allTracks.find(t => t.id === muezzinId)
          || defaultMuezzins.find(t => t.isFajr === isFajr)
          || defaultMuezzins[0];

        const resolvedUrl = await getAudioUrl(track.url, track.id, isFajr);
        const isLocalTrack = resolvedUrl.startsWith('blob:') || resolvedUrl.startsWith('data:') || resolvedUrl.startsWith('/');
        const isOnline = typeof navigator !== 'undefined' ? (navigator.onLine ?? true) : true;

        if (!isLocalTrack && !isOnline) {
          console.log(`[ATHAN] SOURCE=SYNC ACTION=SKIP REASON=OFFLINE MUEZZIN=${muezzinId}`);
          failed.push({ muezzinId, reason: 'offline' });
          continue;
        }

        let resp: Response;
        try {
          resp = await fetch(resolvedUrl);
          if (!resp.ok) {
            console.warn(`[ATHAN] SOURCE=SYNC ACTION=SKIP REASON=FETCH_HTTP_${resp.status} MUEZZIN=${muezzinId}`);
            failed.push({ muezzinId, reason: `http_${resp.status}` });
            continue;
          }
        } catch (fetchErr: any) {
          if (!isOnline) {
            console.log(`[ATHAN] SOURCE=SYNC ACTION=SKIP REASON=OFFLINE MUEZZIN=${muezzinId}`);
            failed.push({ muezzinId, reason: 'offline' });
          } else {
            console.warn(`[ATHAN] SOURCE=SYNC ACTION=SKIP REASON=FETCH_ERROR MUEZZIN=${muezzinId}:`, fetchErr);
            failed.push({ muezzinId, reason: fetchErr?.message || 'fetch_error' });
          }
          continue;
        }

        const blob = await resp.blob();
        const sizeStr = blob.size.toString();
        const arrayBuffer = await blob.arrayBuffer();
        const bytes = new Uint8Array(arrayBuffer);
        const chunks = chunkBinaryData(bytes, ATHAN_CHUNK_SIZE);

        let finalPath = '';
        for (const chunk of chunks) {
          const res = await plugin.saveAthanFileChunk({
            muezzinId: sanitizedId,
            chunkBase64: chunk.chunkBase64,
            index: chunk.index,
            isLast: chunk.isLast,
          });
          if (chunk.isLast && res?.path) {
            finalPath = res.path;
          }
        }

        if (finalPath) {
          safeSetItem(markerKey, sizeStr);
          safeSetItem(pathMarkerKey, finalPath);
          resolvedPathsByMuezzinId.set(muezzinId, finalPath);
          console.log(`[ATHAN] SOURCE=SYNC ACTION=SAVED MUEZZIN=${muezzinId} CHUNKS=${chunks.length} PATH=${finalPath}`);
        } else {
          failed.push({ muezzinId, reason: 'save_failed' });
        }
      } catch (mErr: any) {
        console.warn(`[ATHAN] SOURCE=SYNC ACTION=ERROR MUEZZIN=${muezzinId}:`, mErr);
        failed.push({ muezzinId, reason: mErr?.message || 'error' });
      }
    }

    // 4. Assemble paths map: keep existing path for failed/offline prayers if available, never send ""
    for (const p of prayers) {
      const item = prayerMuezzinMap[p.key];
      const newPath = resolvedPathsByMuezzinId.get(item.muezzinId);
      if (newPath) {
        pathsMap[p.key] = newPath;
      } else {
        // Keep previous native path if present, never send ""
        const prevPath = nativeFiles?.[p.key]?.path || safeGetItem(`salah_native_athan_path_${item.muezzinId}`);
        if (prevPath && prevPath.length > 0) {
          pathsMap[p.key] = prevPath;
        }
      }
    }

    // 5. ONE setNativeAthanFiles call with pathsMap
    await plugin.setNativeAthanFiles({ paths: pathsMap });
    console.log('[ATHAN] SOURCE=SYNC ACTION=COMPLETE PATHS=', pathsMap, 'FAILED=', failed);
    return { paths: pathsMap, failed };
  } catch (err) {
    console.warn('[ATHAN] SOURCE=SYNC ACTION=FAIL:', err);
    return { paths: pathsMap, failed };
  }
}

export async function syncMuezzinIdToNative(
  type?: 'general' | 'fajr',
  _muezzinId?: string
): Promise<string | null> {
  try {
    const res = await syncPrayerMuezzinsToNative();
    const paths = res?.paths;
    if (!paths) return null;
    if (type === 'fajr') return paths.fajr || paths.general || null;
    return paths.general || paths.fajr || null;
  } catch (err) {
    console.warn('[ATHAN] SOURCE=SYNC syncMuezzinIdToNative delegation error:', err);
    return null;
  }
}

export async function syncAthanFileToNative(
  type: 'general' | 'fajr',
  audioUrlOrBlob: string | Blob
): Promise<string | null> {
  const plugin = athanPluginBridgeForTesting || AthanAlarm;
  if (!Capacitor.isNativePlatform() && !athanPluginBridgeForTesting) return null;
  if (!plugin.saveAthanFileChunk && !plugin.saveAthanFile) return null;
  try {
    let blob: Blob;
    if (typeof audioUrlOrBlob === 'string') {
      const resp = await fetch(audioUrlOrBlob);
      blob = await resp.blob();
    } else {
      blob = audioUrlOrBlob;
    }

    const arrayBuffer = await blob.arrayBuffer();
    const bytes = new Uint8Array(arrayBuffer);
    const chunks = chunkBinaryData(bytes, ATHAN_CHUNK_SIZE);
    let finalPath = '';
    for (const chunk of chunks) {
      if (plugin.saveAthanFileChunk) {
        const res = await plugin.saveAthanFileChunk({
          muezzinId: type,
          chunkBase64: chunk.chunkBase64,
          index: chunk.index,
          isLast: chunk.isLast,
        });
        if (chunk.isLast && res?.path) finalPath = res.path;
      }
    }
    return finalPath || null;
  } catch (err) {
    console.warn(`[ATHAN] SOURCE=SYNC Failed to sync ${type} athan to native:`, err);
    return null;
  }
}

// 4. Deferred app start sync & event listeners
if (typeof window !== 'undefined') {
  setTimeout(() => {
    syncPrayerMuezzinsToNative().catch((err) => {
      console.warn('[ATHAN] SOURCE=SYNC App start sync error:', err);
    });
  }, 3000);

  let debouncedSyncTimeout: any = null;
  const scheduleDebouncedSync = () => {
    if (debouncedSyncTimeout) clearTimeout(debouncedSyncTimeout);
    debouncedSyncTimeout = setTimeout(() => {
      syncPrayerMuezzinsToNative().catch(() => {});
    }, 500);
  };

  try {
    window.addEventListener('salah-muezzin-changed', scheduleDebouncedSync);
    window.addEventListener('salah-muezzin-downloaded', scheduleDebouncedSync);
  } catch (_e) {
    // ignore
  }
}

export default AthanAlarm;
