/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Capacitor } from '@capacitor/core';
import { POPULAR_CITIES, CityData } from './prayerCalc';
import { getNativeDeviceLocation } from '../services/athanAlarmPlugin';

export interface LocationResult {
  latitude: number;
  longitude: number;
  cityName: string;
  source: 'gps' | 'ip' | 'fallback';
  message?: string;
  errorReason?: 'permission_denied' | 'gps_disabled' | 'unavailable';
  isNative?: boolean;
}

// Cross-WebView safe fetch with AbortController timeout (avoids AbortSignal.timeout failures on older Android WebViews)
async function fetchWithTimeout(
  url: string,
  options: RequestInit = {},
  timeoutMs = 4500
): Promise<Response> {
  if (typeof AbortController === 'undefined') {
    return fetch(url, options);
  }
  const controller = new AbortController();
  const timer = setTimeout(() => {
    try {
      controller.abort();
    } catch {
      // ignore
    }
  }, timeoutMs);

  try {
    return await fetch(url, {
      ...options,
      signal: controller.signal,
    });
  } finally {
    clearTimeout(timer);
  }
}

// Calculate distance between two coordinates in km (Haversine formula)
export function getDistanceKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371; // Earth radius in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

// Find closest city in our city database
export function findClosestCity(lat: number, lng: number): CityData {
  let closest = POPULAR_CITIES[0];
  let minDistance = Infinity;

  for (const city of POPULAR_CITIES) {
    const dist = getDistanceKm(lat, lng, city.lat, city.lng);
    if (dist < minDistance) {
      minDistance = dist;
      closest = city;
    }
  }

  return closest;
}

// Attempt reverse geocoding to get human readable Arabic city name
export async function reverseGeocodeArabic(lat: number, lng: number): Promise<string> {
  try {
    const res = await fetchWithTimeout(
      `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&accept-language=ar`,
      { headers: { 'User-Agent': 'HemmatyApp/1.0' } },
      3800
    );
    if (res.ok) {
      const data = await res.json();
      const city =
        data.address?.city ||
        data.address?.town ||
        data.address?.state ||
        data.address?.governorate ||
        data.address?.country;
      if (city) return city;
    }
  } catch {
    // try fast secondary reverse geocoder
  }

  try {
    const res = await fetchWithTimeout(
      `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lng}&localityLanguage=ar`,
      {},
      3200
    );
    if (res.ok) {
      const data = await res.json();
      const city = data.city || data.locality || data.principalSubdivision || data.countryName;
      if (city) return city;
    }
  } catch {
    // ignore and use local city table
  }

  // Fallback to nearest city in POPULAR_CITIES (works 100% offline)
  const closest = findClosestCity(lat, lng);
  return closest.arabicName;
}

interface IpCoordCandidate {
  lat: number;
  lng: number;
  city: string;
}

function isValidCoord(lat: number, lng: number): boolean {
  return (
    Number.isFinite(lat) &&
    Number.isFinite(lng) &&
    lat >= -90 &&
    lat <= 90 &&
    lng >= -180 &&
    lng <= 180 &&
    !(lat === 0 && lng === 0)
  );
}

function firstSuccessfulCandidate(
  tasks: Promise<IpCoordCandidate | null>[]
): Promise<IpCoordCandidate | null> {
  return new Promise((resolve) => {
    if (tasks.length === 0) {
      resolve(null);
      return;
    }
    let settled = false;
    let remaining = tasks.length;
    tasks.forEach((p) => {
      p.then((val) => {
        if (!settled && val) {
          settled = true;
          resolve(val);
        }
      })
        .catch(() => undefined)
        .finally(() => {
          remaining -= 1;
          if (!settled && remaining === 0) {
            resolve(null);
          }
        });
    });
  });
}

// IP-based Geolocation Fallback using fast CORS-friendly HTTPS providers
async function getLocationFromIP(): Promise<IpCoordCandidate | null> {
  const tryIpWhoIs = async (): Promise<IpCoordCandidate | null> => {
    try {
      const res = await fetchWithTimeout('https://ipwho.is/', {}, 4000);
      if (!res.ok) return null;
      const data = await res.json();
      const lat = Number(data.latitude);
      const lng = Number(data.longitude);
      if (data.success !== false && isValidCoord(lat, lng)) {
        return { lat, lng, city: data.city || data.region || 'موقعي' };
      }
    } catch {
      // ignore provider failure
    }
    return null;
  };

  const tryGeoJs = async (): Promise<IpCoordCandidate | null> => {
    try {
      const res = await fetchWithTimeout('https://get.geojs.io/v1/ip/geo.json', {}, 4000);
      if (!res.ok) return null;
      const data = await res.json();
      const lat = parseFloat(data.latitude);
      const lng = parseFloat(data.longitude);
      if (isValidCoord(lat, lng)) {
        return { lat, lng, city: data.city || data.region || 'موقعي' };
      }
    } catch {
      // ignore provider failure
    }
    return null;
  };

  const tryFreeIpApi = async (): Promise<IpCoordCandidate | null> => {
    try {
      const res = await fetchWithTimeout('https://freeipapi.com/api/json', {}, 4000);
      if (!res.ok) return null;
      const data = await res.json();
      const lat = Number(data.latitude);
      const lng = Number(data.longitude);
      if (isValidCoord(lat, lng)) {
        return { lat, lng, city: data.cityName || data.regionName || 'موقعي' };
      }
    } catch {
      // ignore provider failure
    }
    return null;
  };

  const tryIpApiCo = async (): Promise<IpCoordCandidate | null> => {
    try {
      const res = await fetchWithTimeout('https://ipapi.co/json/', {}, 4000);
      if (!res.ok) return null;
      const data = await res.json();
      const lat = Number(data.latitude);
      const lng = Number(data.longitude);
      if (isValidCoord(lat, lng)) {
        return { lat, lng, city: data.city || data.region || 'موقعي' };
      }
    } catch {
      // ignore provider failure
    }
    return null;
  };

  const tryBigDataCloud = async (): Promise<IpCoordCandidate | null> => {
    try {
      const res = await fetchWithTimeout('https://api.bigdatacloud.net/data/reverse-geocode-client?localityLanguage=ar', {}, 4000);
      if (!res.ok) return null;
      const data = await res.json();
      const lat = Number(data.latitude);
      const lng = Number(data.longitude);
      if (isValidCoord(lat, lng)) {
        return { lat, lng, city: data.city || data.locality || data.principalSubdivision || 'موقعي' };
      }
    } catch {
      // ignore provider failure
    }
    return null;
  };

  // Race primary CORS-friendly providers first for immediate response
  const primary = await firstSuccessfulCandidate([tryIpWhoIs(), tryGeoJs(), tryFreeIpApi()]);
  if (primary) return primary;

  // Secondary fallback race
  return firstSuccessfulCandidate([tryIpApiCo(), tryBigDataCloud()]);
}

/**
 * Smart hybrid location detector:
 * 1. On Android Capacitor native app: requests runtime permission and queries Android LocationManager directly in Kotlin.
 * 2. On Web (or if native bridge didn't resolve): tries navigator.geolocation with high-accuracy -> coarse fallback.
 * 3. Falls back to fast WebView-safe IP Geolocation providers if GPS fails or is denied.
 * 4. Resolves city name in Arabic, and never masks failure as success.
 */
export async function detectUserLocation(): Promise<LocationResult> {
  const isNative = Capacitor.isNativePlatform();
  let permissionDenied = false;
  let gpsDisabled = false;

  // 1. Native Android Kotlin LocationManager path
  if (isNative) {
    const nativeRes = await getNativeDeviceLocation();
    if (nativeRes && !nativeRes.webFallback) {
      if (
        nativeRes.available &&
        typeof nativeRes.latitude === 'number' &&
        typeof nativeRes.longitude === 'number' &&
        isValidCoord(nativeRes.latitude, nativeRes.longitude)
      ) {
        const cityName = await reverseGeocodeArabic(nativeRes.latitude, nativeRes.longitude);
        return {
          latitude: nativeRes.latitude,
          longitude: nativeRes.longitude,
          cityName,
          source: 'gps',
          isNative: true,
          message: 'تم تحديد موقعك بدقة عالية عبر مستشعر الـ GPS في الجهاز',
        };
      }
      if (nativeRes.errorReason === 'permission_denied' || !nativeRes.granted) {
        permissionDenied = true;
      } else if (nativeRes.gpsDisabled || nativeRes.errorReason === 'gps_disabled') {
        gpsDisabled = true;
      }
    }
  }

  // 2. Web / WebView navigator.geolocation fallback (skip if native explicitly denied permission)
  if (!permissionDenied && typeof navigator !== 'undefined' && navigator.geolocation) {
    try {
      const pos = await new Promise<GeolocationPosition>((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(resolve, reject, {
          enableHighAccuracy: true,
          timeout: 6500,
          maximumAge: 60000,
        });
      });

      const lat = pos.coords.latitude;
      const lng = pos.coords.longitude;
      const cityName = await reverseGeocodeArabic(lat, lng);

      return {
        latitude: lat,
        longitude: lng,
        cityName,
        source: 'gps',
        isNative,
        message: 'تم تحديد موقعك بدقة عالية عبر الـ GPS',
      };
    } catch (gpsError: unknown) {
      const errObj = gpsError as { code?: number } | null;
      if (errObj?.code === 1) {
        permissionDenied = true;
      } else {
        // Retry once with standard network/coarse accuracy before falling back to IP
        try {
          const posCoarse = await new Promise<GeolocationPosition>((resolve, reject) => {
            navigator.geolocation.getCurrentPosition(resolve, reject, {
              enableHighAccuracy: false,
              timeout: 4500,
              maximumAge: 300000,
            });
          });

          const lat = posCoarse.coords.latitude;
          const lng = posCoarse.coords.longitude;
          const cityName = await reverseGeocodeArabic(lat, lng);

          return {
            latitude: lat,
            longitude: lng,
            cityName,
            source: 'gps',
            isNative,
            message: 'تم تحديد موقعك عبر خدمة الموقع',
          };
        } catch (err: unknown) {
          const coarseErr = err as { code?: number } | null;
          if (coarseErr?.code === 1) {
            permissionDenied = true;
          }
        }
      }
    }
  }

  // 3. Fallback to IP Geolocation
  const ipLoc = await getLocationFromIP();
  if (ipLoc) {
    const closest = findClosestCity(ipLoc.lat, ipLoc.lng);
    const arabicCity = await reverseGeocodeArabic(ipLoc.lat, ipLoc.lng);
    const resolvedCity = arabicCity || (ipLoc.city !== 'موقعي' ? ipLoc.city : closest.arabicName);

    return {
      latitude: ipLoc.lat,
      longitude: ipLoc.lng,
      cityName: resolvedCity,
      source: 'ip',
      isNative,
      message: permissionDenied
        ? `تم تحديد أقرب موقع عبر الشبكة (${resolvedCity}) لعدم تفعيل إذن الـ GPS`
        : `تم تحديد موقعك التلقائي عبر الشبكة (${resolvedCity}) بنجاح`,
    };
  }

  // 4. Final fallback when GPS and IP geolocation are both blocked/unavailable
  const errorReason: LocationResult['errorReason'] = permissionDenied
    ? 'permission_denied'
    : gpsDisabled
    ? 'gps_disabled'
    : 'unavailable';

  let message: string;
  if (isNative) {
    if (permissionDenied) {
      message =
        'لم يتم منح إذن الموقع للتطبيق وتعذر تحديد الشبكة. اضغط على «فتح إعدادات الإذن» أو اختر مدينتك من القائمة.';
    } else if (gpsDisabled) {
      message =
        'خدمة الموقع (GPS) مغلقة في هاتفك وتعذر تحديد الشبكة. فعّل الموقع من إعدادات الهاتف أو اختر مدينتك من القائمة.';
    } else {
      message =
        'تعذر تحديد الموقع عبر الـ GPS أو الشبكة حالياً. تأكد من تفعيل الموقع بالهاتف أو اختر مدينتك من القائمة.';
    }
  } else {
    message = permissionDenied
      ? 'تم رفض إذن الموقع في المتصفح وتعذر تحديد الشبكة. تم الإبقاء على مدينتك الحالية، ويمكنك الاختيار من القائمة أو تفعيل الإذن.'
      : 'تعذر التحديد التلقائي حالياً بسبب قيود المتصفح أو الشبكة. تم الإبقاء على موقعك الحالي؛ يمكنك اختيار مدينتك من القائمة.';
  }

  return {
    latitude: 30.0444,
    longitude: 31.2357,
    cityName: 'القاهرة',
    source: 'fallback',
    errorReason,
    isNative,
    message,
  };
}

export async function getCurrentPositionWithCity(): Promise<LocationResult> {
  return await detectUserLocation();
}
