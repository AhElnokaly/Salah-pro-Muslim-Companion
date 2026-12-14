/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { POPULAR_CITIES, CityData } from './prayerCalc';

export interface LocationResult {
  latitude: number;
  longitude: number;
  cityName: string;
  source: 'gps' | 'ip' | 'fallback';
  message?: string;
  errorReason?: 'permission_denied' | 'unavailable';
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
    const res = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&accept-language=ar`,
      {
        headers: { 'User-Agent': 'HemmatyApp/1.0' },
        signal: AbortSignal.timeout(3500),
      }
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
  } catch (e) {
    console.warn('Reverse geocoding failed:', e);
  }

  // Fallback to nearest city in POPULAR_CITIES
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
      const res = await fetch('https://ipwho.is/', { signal: AbortSignal.timeout(3500) });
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
      const res = await fetch('https://get.geojs.io/v1/ip/geo.json', {
        signal: AbortSignal.timeout(3500),
      });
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
      const res = await fetch('https://freeipapi.com/api/json', {
        signal: AbortSignal.timeout(3500),
      });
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
      const res = await fetch('https://ipapi.co/json/', { signal: AbortSignal.timeout(3500) });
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

  const tryWttr = async (): Promise<IpCoordCandidate | null> => {
    try {
      const res = await fetch('https://wttr.in/?format=j1', { signal: AbortSignal.timeout(3500) });
      if (!res.ok) return null;
      const data = await res.json();
      const area = data.nearest_area?.[0];
      if (!area) return null;
      const lat = parseFloat(area.latitude);
      const lng = parseFloat(area.longitude);
      const city = area.areaName?.[0]?.value || 'موقعي';
      if (isValidCoord(lat, lng)) {
        return { lat, lng, city };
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
  return firstSuccessfulCandidate([tryIpApiCo(), tryWttr()]);
}

/**
 * Smart hybrid location detector:
 * 1. Tries Browser GPS (navigator.geolocation) with high-accuracy, skipping redundant retries if denied.
 * 2. If GPS fails or is denied or times out, falls back to fast IP Geolocation providers.
 * 3. Resolves city name in Arabic, and never masks failure as success.
 */
export async function detectUserLocation(): Promise<LocationResult> {
  let permissionDenied = false;

  // Try GPS first with high accuracy
  if (typeof navigator !== 'undefined' && navigator.geolocation) {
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

  // Fallback to IP Geolocation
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
      message: permissionDenied
        ? `تم تحديد أقرب موقع عبر الشبكة (${resolvedCity}) لعدم منح إذن الـ GPS`
        : `تم تحديد موقعك التلقائي عبر عنوان الشبكة (${resolvedCity}) بنجاح`,
    };
  }

  // Final fallback when GPS and IP geolocation are both blocked/unavailable
  return {
    latitude: 30.0444,
    longitude: 31.2357,
    cityName: 'القاهرة',
    source: 'fallback',
    errorReason: permissionDenied ? 'permission_denied' : 'unavailable',
    message: permissionDenied
      ? 'تم رفض إذن الموقع في المتصفح وتعذر تحديد الشبكة. تم الإبقاء على مدينتك الحالية، ويمكنك الاختيار من القائمة أو تفعيل الإذن.'
      : 'تعذر التحديد التلقائي حالياً بسبب قيود المتصفح أو الشبكة. تم الإبقاء على موقعك الحالي؛ يمكنك اختيار مدينتك من القائمة.',
  };
}

export async function getCurrentPositionWithCity(): Promise<LocationResult> {
  return await detectUserLocation();
}
