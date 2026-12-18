const CACHE_NAME = 'hemmaty-app-cache-v2';
const PRECACHE_ASSETS = [
  '/',
  '/index.html',
  '/manifest.json',
  '/favicon.ico',
  '/apple-touch-icon.png',
  '/icon-192.png',
  '/icon-512.png',
  '/favicon.png',
  '/hemmaty_logo.png',
  '/muslim_companion_icon.png',
  '/images/logo.png',
  '/hemmaty_logo.jpg',
  '/muslim_companion_icon.jpg',
  '/audio/takbeer.mp3',
  '/audio/alsalatu-khayr.mp3',
  '/audio/hayya.mp3',
  '/audio/adhan.mp3',
  '/audio/salawat.mp3',
  '/audio/istighfar.mp3',
  '/audio/duaa.mp3',
  '/audio/reminder.mp3',
  '/audio/beep.mp3'
];

// Install Event
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      console.log('[Service Worker] Pre-caching offline assets');
      return cache.addAll(PRECACHE_ASSETS).catch(err => {
        console.warn('[Service Worker] Pre-cache non-fatal warning:', err);
      });
    }).then(() => self.skipWaiting())
  );
});

// Activate Event
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cache) => {
          if (cache !== CACHE_NAME) {
            console.log('[Service Worker] Clearing old cache:', cache);
            return caches.delete(cache);
          }
        })
      );
    }).then(() => self.clients.claim())
  );
});

// Fetch Event - Network First with Cache Fallback for navigation & HTML/JS
self.addEventListener('fetch', (event) => {
  // Only handle local GET requests
  if (event.request.method !== 'GET') return;
  
  const url = new URL(event.request.url);
  
  // Ignore non-http schemes and development/cloud-run environments
  if (!url.protocol.startsWith('http')) return;
  if (url.hostname.includes('run.app') || url.hostname.includes('aistudio') || url.hostname === 'localhost') {
    return; // Pass through completely untouched
  }

  // Never intercept source files or Vite internal modules under any circumstances
  if (
    url.pathname.includes('/src/') ||
    url.pathname.endsWith('.tsx') ||
    url.pathname.endsWith('.ts') ||
    url.pathname.includes('/@vite/') ||
    url.pathname.includes('/node_modules/')
  ) {
    return;
  }

  const isNavigation = event.request.mode === 'navigate' || event.request.destination === 'document';

  if (url.origin === self.location.origin) {
    // Network-First with Cache Fallback
    event.respondWith(
      fetch(event.request)
        .then((networkResponse) => {
          if (networkResponse && networkResponse.status === 200) {
            const responseToCache = networkResponse.clone();
            caches.open(CACHE_NAME).then((cache) => {
              cache.put(event.request, responseToCache);
            });
          }
          return networkResponse;
        })
        .catch(async () => {
          // If offline or network error, fallback to cache
          const cachedResponse = await caches.match(event.request);
          if (cachedResponse) {
            return cachedResponse;
          }
          if (isNavigation) {
            return (await caches.match('/index.html')) || (await caches.match('/')) || (await caches.match('./index.html'));
          }
          return new Response('Offline', { status: 503, statusText: 'Offline' });
        })
    );
  } else {
    // For external assets, try network first, then cache
    event.respondWith(
      fetch(event.request)
        .then((networkResponse) => {
          if (networkResponse && networkResponse.status === 200) {
            const responseToCache = networkResponse.clone();
            caches.open(CACHE_NAME).then((cache) => {
              cache.put(event.request, responseToCache);
            });
          }
          return networkResponse;
        })
        .catch(() => {
          return caches.match(event.request);
        })
    );
  }
});

// Push Event
self.addEventListener('push', (event) => {
  let data = { title: 'هِمَّتِي 🕌', body: 'تنبيه طاعة جديد!' };
  try {
    if (event.data) {
      data = event.data.json();
    }
  } catch (e) {
    if (event.data) {
      data.body = event.data.text();
    }
  }

  const options = {
    body: data.body,
    icon: data.icon || './icon-192.png',
    badge: './icon-192.png',
    dir: 'rtl',
    lang: 'ar',
    vibrate: [200, 100, 200],
    data: data.data || { url: './' }
  };

  event.waitUntil(
    self.registration.showNotification(data.title, options)
  );
});

// Notification Click Event
self.addEventListener('notificationclick', (event) => {
  event.notification.close();

  if (event.action === 'dismiss') {
    return;
  }

  let targetTab = event.notification.data?.tab;
  if (event.action === 'open_times') {
    targetTab = 'salah';
  } else if (event.action === 'open_adhkar') {
    targetTab = 'adhkar';
  } else if (event.action === 'open_quran') {
    targetTab = 'quran';
  }

  const prayerName = event.notification.data?.prayerName;
  const urlToOpen = targetTab ? `./?tab=${targetTab}` : (event.notification.data?.url || (prayerName ? `./?autoAthan=true&prayer=${prayerName}` : './'));

  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      for (const client of clientList) {
        if (client.url && 'focus' in client) {
          if (prayerName) {
            client.postMessage({
              type: 'TRIGGER_ATHAN_FROM_NOTIFICATION',
              prayerName: prayerName
            });
          }
          if (targetTab) {
            client.postMessage({
              type: 'NAVIGATE_TAB',
              tab: targetTab
            });
          }
          return client.focus();
        }
      }
      if (self.clients.openWindow) {
        return self.clients.openWindow(urlToOpen);
      }
    })
  );
});

// State for background exact prayer timers
let scheduledTimers = [];
let notifiedPrayerKeys = new Set();

const ARABIC_PRAYER_NAMES = {
  Fajr: 'الفجر',
  Sunrise: 'الشروق',
  Dhuhr: 'الظهر',
  Asr: 'العصر',
  Maghrib: 'المغرب',
  Isha: 'العشاء'
};

function clearAllScheduledTimers() {
  for (const timerId of scheduledTimers) {
    clearTimeout(timerId);
  }
  scheduledTimers = [];
}

function triggerPrayerNotification(item, cityName) {
  const key = `${item.dateStr}_${item.prayerName}`;
  if (notifiedPrayerKeys.has(key)) return;
  notifiedPrayerKeys.add(key);

  const prayerArabic = ARABIC_PRAYER_NAMES[item.prayerName] || item.prayerName;
  const city = cityName || 'القاهرة';

  self.registration.showNotification(`🕌 حان الآن موعد صلاة ${prayerArabic}`, {
    body: `حسب توقيت مدينة ${city}. تقبل الله صلاتكم وطاعاتكم. اضغط هنا لسماع الأذان.`,
    icon: './icon-192.png',
    badge: './icon-192.png',
    tag: `athan-${item.prayerName}`,
    renotify: true,
    requireInteraction: true,
    dir: 'rtl',
    lang: 'ar',
    vibrate: [300, 100, 300, 100, 500],
    data: {
      url: `./?autoAthan=true&prayer=${item.prayerName}`,
      prayerName: item.prayerName
    },
    actions: [
      { action: 'open_athan', title: '🔊 فتح شاشة الأذان' },
      { action: 'dismiss', title: 'إغلاق' }
    ]
  });
}

function scheduleExactPrayerTimers(schedules, cityName, adhanEnabled) {
  clearAllScheduledTimers();
  if (!schedules || !Array.isArray(schedules)) return;

  const nowMs = Date.now();
  const validPrayers = ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];
  // Max delay for JS setTimeout is 24 hours (86,400,000 ms) to prevent 32-bit int overflow (>2147483647ms)
  const MAX_DELAY_MS = 24 * 60 * 60 * 1000;

  for (const item of schedules) {
    if (!validPrayers.includes(item.prayerName)) continue;
    if (adhanEnabled && adhanEnabled[item.prayerName] === false) continue;

    const fireTimeMs = new Date(item.fireAtUtc).getTime();
    if (isNaN(fireTimeMs)) continue;

    const delayMs = fireTimeMs - nowMs;

    // Only schedule if the prayer is strictly in the FUTURE and within the next 24 hours
    if (delayMs > 0 && delayMs <= MAX_DELAY_MS) {
      const timerId = setTimeout(() => {
        triggerPrayerNotification(item, cityName);
      }, delayMs);
      scheduledTimers.push(timerId);
    }
  }
}

// Message listener from app client
self.addEventListener('message', (event) => {
  if (!event.data) return;

  if (event.data.type === 'SHOW_NOTIFICATION') {
    const { title, options } = event.data.payload || {};
    if (title) {
      self.registration.showNotification(title, {
        icon: './icon-192.png',
        badge: './icon-192.png',
        dir: 'rtl',
        lang: 'ar',
        vibrate: [200, 100, 200],
        ...options
      });
    }
  } else if (event.data.type === 'SYNC_PRAYER_SCHEDULE') {
    const payload = event.data.payload || {};
    scheduleExactPrayerTimers(payload.schedule, payload.cityName, payload.adhanEnabled);
  } else if (event.data.type === 'SYNC_SMART_SCHEDULE') {
    const payload = event.data.payload || {};
    scheduleSmartReminders(payload);
  }
});

let smartTimers = [];
function isSwTimeInQuietHours(timeStr, pushSettings) {
  if (!pushSettings || !pushSettings.quietHours || !timeStr || !timeStr.includes(':')) return false;
  const toMins = (s) => {
    const [h, m] = s.split(':').map(Number);
    return (isNaN(h) || isNaN(m)) ? NaN : h * 60 + m;
  };
  const target = toMins(timeStr);
  const start = toMins(pushSettings.quietStart || '23:00');
  const end = toMins(pushSettings.quietEnd || '04:30');
  if (isNaN(target) || isNaN(start) || isNaN(end) || start === end) return false;
  return start > end ? (target >= start || target < end) : (target >= start && target < end);
}

function scheduleSmartReminders(payload) {
  for (const t of smartTimers) {
    clearTimeout(t);
  }
  smartTimers = [];
  if (!payload) return;

  const pushSettings = payload.pushSettings || {};
  const now = new Date();
  const scheduleTimeAt = (timeStr, callback) => {
    if (!timeStr) return;
    if (isSwTimeInQuietHours(timeStr, pushSettings)) return;
    const parts = timeStr.split(':');
    if (parts.length < 2) return;
    const target = new Date();
    target.setHours(parseInt(parts[0], 10), parseInt(parts[1], 10), 0, 0);
    const delay = target.getTime() - now.getTime();
    if (delay > 0 && delay < 24 * 60 * 60 * 1000) {
      const timer = setTimeout(callback, delay);
      smartTimers.push(timer);
    }
  };

  if (payload.readingPortion?.enabled && !payload.readingPortion?.completedToday) {
    scheduleTimeAt(payload.readingPortion.scheduledTime || '17:00', () => {
      const start = payload.readingPortion.currentPage || 1;
      const end = start + (payload.readingPortion.dailyPagesGoal || 2);
      self.registration.showNotification('وردك اليومي من القرآن', {
        body: `اقرأ وردك من صفحة ${start} إلى صفحة ${end} المباركة`,
        icon: './icon-192.png',
        badge: './icon-192.png',
        tag: 'quran_reading_portion',
        dir: 'rtl',
        lang: 'ar',
        vibrate: [200, 100, 200],
        data: { url: './?tab=quran', tab: 'quran' },
      });
    });
  }

  if (payload.listeningPortion?.enabled) {
    scheduleTimeAt(payload.listeningPortion.scheduledTime || '20:00', () => {
      self.registration.showNotification('ورد الاستماع القرآني', {
        body: 'حان موعد الاستماع لآيات الذكر الحكيم اليومية',
        icon: './icon-192.png',
        badge: './icon-192.png',
        tag: 'quran_listening_portion',
        dir: 'rtl',
        lang: 'ar',
        vibrate: [200, 100, 200],
        data: { url: './?tab=quran&listen=true', tab: 'quran' },
      });
    });
  }

  if (payload.contextualAdhkar?.enabled) {
    scheduleTimeAt(payload.contextualAdhkar.morningTime || '05:15', () => {
      self.registration.showNotification('أذكار الصباح', {
        body: 'حان وقت أذكار الصباح — «أصبحنا وأصبح المُلْكُ لله»',
        icon: './icon-192.png',
        badge: './icon-192.png',
        tag: 'contextual_adhkar',
        dir: 'rtl',
        lang: 'ar',
        vibrate: [200, 100, 200],
        data: { url: './?tab=adhkar', tab: 'adhkar' },
      });
    });

    scheduleTimeAt(payload.contextualAdhkar.eveningTime || '16:56', () => {
      self.registration.showNotification('أذكار المساء', {
        body: 'حان وقت أذكار المساء — «أمسينا وأمسى المُلْكُ لله»',
        icon: './icon-192.png',
        badge: './icon-192.png',
        tag: 'contextual_adhkar',
        dir: 'rtl',
        lang: 'ar',
        vibrate: [200, 100, 200],
        data: { url: './?tab=adhkar', tab: 'adhkar' },
      });
    });
  }

  if (pushSettings.enabled !== false) {
    if (pushSettings.adhkarPeriodic) {
      const step = Math.max(1, Math.min(12, Math.round(pushSettings.periodicIntervalHours || 2)));
      const phrases = [
        'سبحان الله وبحمده، سبحان الله العظيم',
        'اللهم صلِّ وسلِّم وبارك على نبينا محمد ﷺ',
        'أستغفر الله العظيم وأتوب إليه',
        'لا حول ولا قوة إلا بالله العلي العظيم',
      ];
      let idx = 0;
      for (let h = 6; h < 23; h += step) {
        const hhmm = `${String(h).padStart(2, '0')}:00`;
        const phrase = pushSettings.periodicDhikrMode === 'custom' && pushSettings.periodicCustomText
          ? pushSettings.periodicCustomText
          : phrases[idx % phrases.length];
        idx += 1;
        scheduleTimeAt(hhmm, () => {
          self.registration.showNotification('تذكير بالذكر والتسبيح', {
            body: phrase,
            icon: './icon-192.png',
            badge: './icon-192.png',
            tag: 'periodic_dhikr',
            dir: 'rtl',
            lang: 'ar',
            vibrate: [200, 100, 200],
            data: { url: './?tab=adhkar', tab: 'adhkar' },
          });
        });
      }
    }

    if (pushSettings.fridayKahf && now.getDay() === 5) {
      scheduleTimeAt(pushSettings.fridayKahfTime || '09:00', () => {
        self.registration.showNotification('سورة الكهف والصلاة على النبي ﷺ', {
          body: 'نور ما بين الجمعتين — لا تنسَ قراءة سورة الكهف والإكثار من الصلاة على النبي ﷺ',
          icon: './icon-192.png',
          badge: './icon-192.png',
          tag: 'friday_kahf',
          dir: 'rtl',
          lang: 'ar',
          vibrate: [200, 100, 200],
          data: { url: './?tab=quran', tab: 'quran' },
        });
      });
    }

    if (pushSettings.sleepAdhkar) {
      scheduleTimeAt(pushSettings.sleepTime || '22:30', () => {
        self.registration.showNotification('أذكار النوم وسورة الملك', {
          body: 'اختم يومك بأذكار النوم وقراءة سورة الملك المنجية',
          icon: './icon-192.png',
          badge: './icon-192.png',
          tag: 'sleep_adhkar',
          dir: 'rtl',
          lang: 'ar',
          vibrate: [200, 100, 200],
          data: { url: './?tab=adhkar', tab: 'adhkar' },
        });
      });
    }
  }
}

// Periodic Sync / Background Sync listeners (as fallback when browser wakes)
self.addEventListener('periodicsync', (event) => {
  if (event.tag === 'prayer-check') {
    // If browser periodic sync wakes, timers will re-validate
  }
});

self.addEventListener('sync', (event) => {
  if (event.tag === 'prayer-check') {
    // Background sync fallback
  }
});

