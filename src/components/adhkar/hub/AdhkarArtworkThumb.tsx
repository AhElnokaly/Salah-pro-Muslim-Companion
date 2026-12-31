/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  Star,
  Sunrise,
  Sunset,
  Landmark,
  Moon,
  Sun,
  Sparkles,
  Droplets,
  Home,
  Footprints,
  Bell,
  CloudRain,
  Plane,
  Utensils,
  HeartPulse,
  Heart,
  ShieldCheck,
  Compass,
  BookOpen,
  Shirt,
  Flame,
  CircleDot,
} from 'lucide-react';
import { AdhkarIconKey } from './adhkarCardVisuals';

export function renderAdhkarVisualIcon(iconKey: AdhkarIconKey, className = 'w-5 h-5 shrink-0') {
  switch (iconKey) {
    case 'star':
      return <Star className={className} />;
    case 'sunrise':
      return <Sunrise className={className} />;
    case 'sunset':
      return <Sunset className={className} />;
    case 'prayer':
      return <CircleDot className={className} />;
    case 'moon':
      return <Moon className={className} />;
    case 'sun':
      return <Sun className={className} />;
    case 'sparkles':
      return <Sparkles className={className} />;
    case 'droplets':
      return <Droplets className={className} />;
    case 'home':
      return <Home className={className} />;
    case 'footprints':
      return <Footprints className={className} />;
    case 'mosque':
    case 'kaaba':
      return <Landmark className={className} />;
    case 'bell':
      return <Bell className={className} />;
    case 'cloud':
      return <CloudRain className={className} />;
    case 'plane':
      return <Plane className={className} />;
    case 'utensils':
      return <Utensils className={className} />;
    case 'heart_pulse':
      return <HeartPulse className={className} />;
    case 'heart':
      return <Heart className={className} />;
    case 'shield':
      return <ShieldCheck className={className} />;
    case 'compass':
      return <Compass className={className} />;
    case 'shirt':
      return <Shirt className={className} />;
    case 'flame':
      return <Flame className={className} />;
    case 'book':
    default:
      return <BookOpen className={className} />;
  }
}

interface AdhkarArtworkThumbProps {
  src: string;
  alt: string;
  iconKey: AdhkarIconKey;
  fallbackBgClass: string;
  sizeClass?: string;
}

export const AdhkarArtworkThumb: React.FC<AdhkarArtworkThumbProps> = ({
  src,
  alt,
  iconKey,
  fallbackBgClass,
  sizeClass = 'w-14 h-14 sm:w-16 sm:h-16',
}) => {
  const [hasError, setHasError] = useState(false);

  return (
    <div
      className={`${sizeClass} rounded-[var(--radius-row)] overflow-hidden relative shrink-0 border border-white/15 shadow-sm ${fallbackBgClass} flex items-center justify-center`}
    >
      {!hasError ? (
        <>
          <img
            src={src}
            alt={alt}
            loading="lazy"
            referrerPolicy="no-referrer"
            onError={() => setHasError(true)}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/15 to-transparent pointer-events-none" />
          <span className="absolute bottom-1 right-1 w-6 h-6 rounded-md bg-black/45 backdrop-blur-[2px] text-white flex items-center justify-center border border-white/20">
            {renderAdhkarVisualIcon(iconKey, 'w-3.5 h-3.5 shrink-0')}
          </span>
        </>
      ) : (
        <span className="text-white flex items-center justify-center">
          {renderAdhkarVisualIcon(iconKey, 'w-6 h-6 shrink-0')}
        </span>
      )}
    </div>
  );
};

export default AdhkarArtworkThumb;
