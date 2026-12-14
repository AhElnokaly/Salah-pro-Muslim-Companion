/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { safeSetItem } from '../utils/storage';
import { ArrowRight, Compass, AlertTriangle } from 'lucide-react';
import { motion } from 'motion/react';
import { AppSettings, DashboardTab } from '../types';
import { calculateQiblaBearing, bearingToCompassLabel } from '../utils/qibla';
import { detectUserLocation } from '../utils/locationService';
import darkMosqueBackdrop from '../assets/images/mosque_backdrop_dark.jpg';
import { QiblaCompassDial } from './qibla/QiblaCompassDial';
import { KaabaIsometricIcon } from './qibla/KaabaIsometricIcon';
import { QiblaReadingsPanel } from './qibla/QiblaReadingsPanel';
import { QiblaModals } from './qibla/QiblaModals';

interface QiblaCompassProps {
  settings: AppSettings;
  setSettings?: React.Dispatch<React.SetStateAction<AppSettings>>;
  setActiveTab?: React.Dispatch<React.SetStateAction<DashboardTab | string>>;
}

type SensorStatus = 'inactive' | 'requesting' | 'active' | 'error';

export default function QiblaCompass({ settings, setSettings, setActiveTab }: QiblaCompassProps) {
  useEffect(() => {
    safeSetItem('salah_visited_qibla', 'true');
  }, []);

  const [deviceHeading, setDeviceHeading] = useState<number | null>(null);
  const [manualHeading, setManualHeading] = useState<number>(0);
  const [, setSensorStatus] = useState<SensorStatus>('inactive');
  const [, setErrorMessage] = useState<string>('');
  const [isLockedOn, setIsLockedOn] = useState<boolean>(false);
  const [isTilted, setIsTilted] = useState<boolean>(false);
  const [showCalibrateModal, setShowCalibrateModal] = useState<boolean>(false);
  const [showBraveHelp, setShowBraveHelp] = useState<boolean>(false);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [isSyncingLoc, setIsSyncingLoc] = useState<boolean>(false);
  const [locFeedback, setLocFeedback] = useState<string>('');

  const compassRef = useRef<HTMLDivElement>(null);
  const dragStartAngle = useRef<number>(0);
  const dragStartHeading = useRef<number>(0);
  const lockStartTimeRef = useRef<number>(0);

  const qiblaAngle = calculateQiblaBearing(settings.latitude, settings.longitude);
  void bearingToCompassLabel(qiblaAngle);

  useEffect(() => {
    let receivedEvent = false;

    const processHeading = (heading: number | null) => {
      if (heading === null) return;

      receivedEvent = true;
      const targetHeading = Math.round(heading);

      setDeviceHeading((prev) => {
        if (prev === null) return targetHeading;
        let diff = targetHeading - prev;
        while (diff < -180) diff += 360;
        while (diff > 180) diff -= 360;
        const factor = 0.15;
        return Math.round((prev + diff * factor + 360) % 360);
      });
      setSensorStatus('active');
      setErrorMessage('');
    };

    const handleOrientation = (e: DeviceOrientationEvent) => {
      let heading: number | null = null;
      const webkitEvent = e as DeviceOrientationEventWithWebkit;

      if (webkitEvent.webkitCompassHeading !== undefined) {
        heading = webkitEvent.webkitCompassHeading;
      } else if (e.alpha !== null && e.alpha !== undefined) {
        heading = (360 - e.alpha) % 360;
      }

      if (e.beta !== null && e.gamma !== null) {
        const tilted = Math.abs(e.beta) > 35 || Math.abs(e.gamma) > 35;
        setIsTilted(tilted);
      }

      if (heading !== null) {
        processHeading(heading);
      }
    };

    const handleAbsoluteOrientation = (e: DeviceOrientationEvent) => {
      if (e.alpha !== null && e.alpha !== undefined) {
        const heading = (360 - e.alpha) % 360;
        processHeading(heading);
      }
      if (e.beta !== null && e.gamma !== null) {
        const tilted = Math.abs(e.beta) > 35 || Math.abs(e.gamma) > 35;
        setIsTilted(tilted);
      }
    };

    if ('ondeviceorientationabsolute' in window) {
      window.addEventListener('deviceorientationabsolute', handleAbsoluteOrientation as EventListener, true);
    }
    window.addEventListener('deviceorientation', handleOrientation, true);

    const timeout = setTimeout(() => {
      if (!receivedEvent) {
        setSensorStatus('inactive');
      }
    }, 1500);

    return () => {
      clearTimeout(timeout);
      if ('ondeviceorientationabsolute' in window) {
        window.removeEventListener('deviceorientationabsolute', handleAbsoluteOrientation as EventListener, true);
      }
      window.removeEventListener('deviceorientation', handleOrientation, true);
    };
  }, []);

  const currentHeading = deviceHeading !== null ? deviceHeading : manualHeading;
  const relativeDiff = (qiblaAngle - currentHeading + 360) % 360;
  const normalizedDiff = relativeDiff > 180 ? relativeDiff - 360 : relativeDiff;
  const absDiff = Math.abs(normalizedDiff);

  const visualHeading = isLockedOn ? qiblaAngle : currentHeading;
  const dialRotation = -visualHeading;
  const isAligned = absDiff <= 3;

  useEffect(() => {
    if (absDiff <= 3) {
      if (!isLockedOn) {
        setIsLockedOn(true);
        lockStartTimeRef.current = Date.now();
        if (typeof navigator !== 'undefined' && navigator.vibrate) {
          try {
            navigator.vibrate([100]);
          } catch {
            // ignore unsupported vibration
          }
        }
      }
    } else if (isLockedOn) {
      const timeElapsed = Date.now() - lockStartTimeRef.current;
      if (absDiff > 8 || timeElapsed >= 1500) {
        setIsLockedOn(false);
      }
    }
  }, [currentHeading, qiblaAngle, isLockedOn, absDiff]);

  const handleActivateSensor = async () => {
    setErrorMessage('');
    setSensorStatus('requesting');

    const DeviceOrientation = window.DeviceOrientationEvent;

    if (!DeviceOrientation) {
      setSensorStatus('error');
      setErrorMessage('جهازك أو متصفحك لا يدعم حساسات الاتجاه والبوصلة.');
      return;
    }

    if (typeof DeviceOrientation.requestPermission === 'function') {
      try {
        const permissionState = await DeviceOrientation.requestPermission();
        if (permissionState === 'granted') {
          setSensorStatus('active');
        } else {
          setSensorStatus('error');
          setErrorMessage('تم رفض الصلاحية للوصول لحساسات الهاتف. يمكنك تدوير البوصلة يدوياً.');
        }
      } catch {
        setSensorStatus('error');
        setErrorMessage('فشل تفعيل الحساس. يتطلب تفعيل البوصلة موافقة صريحة على أجهزة iOS.');
      }
    } else {
      setSensorStatus('active');
    }
  };

  const getAngleOfTouch = (clientX: number, clientY: number) => {
    if (!compassRef.current) return 0;
    const rect = compassRef.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    return Math.atan2(clientY - centerY, clientX - centerX) * (180 / Math.PI);
  };

  const handleDragStart = (e: React.MouseEvent | React.TouchEvent) => {
    if (deviceHeading !== null) return;

    setIsDragging(true);
    const clientX = 'touches' in e ? e.touches[0].clientX : (e as React.MouseEvent).clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : (e as React.MouseEvent).clientY;

    const angle = getAngleOfTouch(clientX, clientY);
    dragStartAngle.current = angle;
    dragStartHeading.current = manualHeading;
  };

  const handleDragMove = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDragging || deviceHeading !== null) return;

    const clientX = 'touches' in e ? e.touches[0].clientX : (e as React.MouseEvent).clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : (e as React.MouseEvent).clientY;

    const currentAngle = getAngleOfTouch(clientX, clientY);
    const angleDifference = currentAngle - dragStartAngle.current;

    const newHeading = (dragStartHeading.current - angleDifference + 360) % 360;
    setManualHeading(Math.round(newHeading));
  };

  const handleDragEnd = () => {
    setIsDragging(false);
  };

  const dialTransitionClass = deviceHeading !== null
    ? 'transition-none'
    : isDragging
    ? 'transition-none'
    : 'transition-transform duration-300 ease-out';

  return (
    <motion.div
      id="qibla-immersive-screen"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      className="relative rounded-[var(--radius-card)] min-h-[calc(100dvh-11.5rem)] bg-gradient-to-b from-[#0a1e33] via-[#071526] to-[#040d18] border border-white/12 shadow-2xl flex flex-col justify-between py-5 px-4 sm:px-5 select-none text-white overflow-hidden text-center"
      dir="rtl"
    >
      {/* Background Mosque Atmosphere Layer */}
      <div className="absolute inset-0 pointer-events-none opacity-25 overflow-hidden select-none shrink-0">
        <img
          src={darkMosqueBackdrop}
          alt="خلفية المسجد"
          className="w-full h-full object-cover object-center scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#040d18] via-[#071526]/65 to-[#0a1e33]/85" />
      </div>

      {/* 1. Top Bar */}
      <div className="flex items-center justify-between w-full relative z-10 px-1 gap-2">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-[var(--radius-row)] bg-amber-400/15 border border-amber-400/30 flex items-center justify-center shrink-0">
            <Compass className="w-4.5 h-4.5 text-amber-300 shrink-0" aria-hidden="true" />
          </div>
          <span className="text-xs sm:text-sm font-black tracking-wide text-white">بوصلة اتجاه القبلة</span>
        </div>
        {setActiveTab && (
          <button
            type="button"
            onClick={() => setActiveTab('home')}
            className="min-h-10 px-3 py-1.5 rounded-[var(--radius-row)] bg-white/10 border border-white/15 hover:bg-white/15 text-slate-200 hover:text-white flex items-center gap-1.5 text-xs font-bold transition-colors cursor-pointer shrink-0"
            title="العودة للرئيسية"
            aria-label="العودة للوحة الرئيسية"
          >
            <ArrowRight className="w-4 h-4 text-emerald-300 shrink-0" aria-hidden="true" />
            <span>الرئيسية</span>
          </button>
        )}
      </div>

      {/* 2. Top Center Kaaba isometric icon */}
      <div className="flex flex-col items-center justify-center my-2 relative z-10">
        <KaabaIsometricIcon />
      </div>

      {/* 3. Central Interactive Compass Area */}
      <div className="relative flex flex-col items-center justify-center my-auto py-2">
        <div
          className={`absolute w-80 h-80 rounded-full transition-all duration-700 blur-3xl pointer-events-none ${
            isAligned ? 'bg-emerald-500/30 scale-115' : 'bg-sky-500/10 scale-100'
          }`}
        />

        <div
          ref={compassRef}
          onMouseDown={handleDragStart}
          onMouseMove={handleDragMove}
          onMouseUp={handleDragEnd}
          onMouseLeave={handleDragEnd}
          onTouchStart={handleDragStart}
          onTouchMove={handleDragMove}
          onTouchEnd={handleDragEnd}
          className={`relative w-64 h-64 sm:w-72 sm:h-72 rounded-full flex items-center justify-center border-2 transition-all duration-500 select-none touch-none ${
            isAligned
              ? 'border-emerald-400 ring-4 ring-emerald-400/30 shadow-[0_0_38px_rgba(16,185,129,0.55)] bg-emerald-950/25'
              : 'border-white/20 bg-white/[0.04]'
          } ${deviceHeading === null ? 'cursor-grab active:cursor-grabbing' : 'cursor-default'}`}
        >
          <QiblaCompassDial
            dialRotation={dialRotation}
            dialTransitionClass={dialTransitionClass}
            qiblaAngle={qiblaAngle}
            isAligned={isAligned}
          />

          {/* Bottom alignment triangle SVG */}
          <div className="absolute bottom-1.5 flex flex-col items-center pointer-events-none">
            <svg
              width="14"
              height="10"
              viewBox="0 0 14 10"
              className={
                isAligned
                  ? 'text-emerald-400 scale-125 drop-shadow-[0_0_8px_rgba(52,211,153,0.9)]'
                  : 'text-white/90'
              }
              aria-hidden="true"
            >
              <polygon points="7,0 14,10 0,10" fill="currentColor" />
            </svg>
          </div>

          <div
            className={`absolute top-1.5 w-0.5 h-3 pointer-events-none transition-colors ${
              isAligned ? 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.9)]' : 'bg-white/40'
            }`}
          />
        </div>

        {isTilted && (
          <div className="mt-3 text-xs bg-amber-400/15 border border-amber-400/35 text-amber-200 px-3 py-1.5 rounded-[var(--radius-row)] font-black flex items-center gap-1.5">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>ضع الهاتف مسطحاً تماماً لضمان دقة القراءة</span>
          </div>
        )}
      </div>

      {/* 4. Display Info & Readings */}
      <QiblaReadingsPanel
        currentHeading={currentHeading}
        qiblaAngle={qiblaAngle}
        angleDiff={normalizedDiff}
        settings={settings}
        setSettings={setSettings}
        isSyncingLoc={isSyncingLoc}
        locFeedback={locFeedback}
        isAligned={isAligned}
        deviceHeading={deviceHeading}
        onSyncLocation={async () => {
          if (!setSettings) return;
          setIsSyncingLoc(true);
          setLocFeedback('');
          try {
            const res = await detectUserLocation();
            if (res.source === 'fallback') {
              setLocFeedback(res.message || 'تعذر التحديد التلقائي، تم الإبقاء على مدينتك الحالية');
              return;
            }
            setSettings((prev) => ({
              ...prev,
              latitude: res.latitude,
              longitude: res.longitude,
              cityName: res.cityName,
            }));
            setLocFeedback(`تم التحديث: ${res.cityName}`);
          } catch {
            setLocFeedback('فشل المزامنة الحية');
          } finally {
            setIsSyncingLoc(false);
          }
        }}
        onShowBraveHelp={() => setShowBraveHelp(true)}
      />

      {/* 5. Bottom Status and calibration trigger */}
      <div className="flex items-center justify-between w-full border-t border-white/12 pt-4 px-1 mt-4 relative z-10 gap-2">
        <button
          type="button"
          onClick={() => {
            if (deviceHeading === null) {
              handleActivateSensor();
            } else {
              setShowCalibrateModal(true);
            }
          }}
          aria-label={deviceHeading === null ? 'تشغيل مستشعر بوصلة الهاتف' : 'بدء معايرة بوصلة الهاتف'}
          className="min-h-10 text-xs font-black text-amber-300 hover:bg-white/15 cursor-pointer transition-colors bg-white/10 px-3.5 py-2 rounded-[var(--radius-row)] border border-white/15"
        >
          {deviceHeading === null ? 'تشغيل المستشعر' : 'معايرة البوصلة'}
        </button>

        <div className="flex items-center gap-2 bg-white/10 px-3.5 py-2 rounded-[var(--radius-row)] border border-white/15 min-h-10">
          <span
            className={`w-2 h-2 rounded-full ${
              deviceHeading !== null ? 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.8)]' : 'bg-amber-400'
            }`}
          />
          <span className="text-[11px] font-bold text-slate-200">
            {deviceHeading !== null ? 'مستشعر الهاتف نشط' : 'وضع المحاكاة اليدوي'}
          </span>
        </div>
      </div>

      <QiblaModals
        showCalibrateModal={showCalibrateModal}
        setShowCalibrateModal={setShowCalibrateModal}
        showBraveHelp={showBraveHelp}
        setShowBraveHelp={setShowBraveHelp}
      />
    </motion.div>
  );
}
