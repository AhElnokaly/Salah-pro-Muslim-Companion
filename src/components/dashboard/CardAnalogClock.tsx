import React, { useId } from 'react';
import { ClockFace, ClockFaceType } from '../../types';

export type { ClockFaceType };

interface CardAnalogClockProps {
  clockFace: ClockFaceType | ClockFace;
  now: Date;
  currentStyle?: string;
  dayNameArabic: string;
  toArabicNumbers: (n: number | string) => string;
  sizeClass?: string;
}

const QUARTER_NUMERALS: Array<{ hour: number; label: string }> = [
  { hour: 12, label: '١٢' },
  { hour: 3, label: '٣' },
  { hour: 6, label: '٦' },
  { hour: 9, label: '٩' },
];

const ALL_ARABIC_NUMERALS: Array<{ hour: number; label: string }> = [
  { hour: 12, label: '١٢' },
  { hour: 1, label: '١' },
  { hour: 2, label: '٢' },
  { hour: 3, label: '٣' },
  { hour: 4, label: '٤' },
  { hour: 5, label: '٥' },
  { hour: 6, label: '٦' },
  { hour: 7, label: '٧' },
  { hour: 8, label: '٨' },
  { hour: 9, label: '٩' },
  { hour: 10, label: '١٠' },
  { hour: 11, label: '١١' },
];

function polarPos(cx: number, cy: number, radius: number, angleDeg: number) {
  const rad = (angleDeg * Math.PI) / 180;
  return {
    x: cx + radius * Math.sin(rad),
    y: cy - radius * Math.cos(rad),
  };
}

export const CardAnalogClock: React.FC<CardAnalogClockProps> = ({
  clockFace,
  now,
  currentStyle,
  dayNameArabic,
  toArabicNumbers,
  sizeClass = 'w-28 h-28 sm:w-32 sm:h-32',
}) => {
  const uid = useId().replace(/:/g, '');
  const sec = now.getSeconds();
  const min = now.getMinutes();
  const hr = now.getHours();

  const secDeg = sec * 6;
  const minDeg = min * 6 + sec * 0.1;
  const hrDeg = (hr % 12) * 30 + min * 0.5;

  const isBright =
    currentStyle === 'faith-bright' ||
    (!currentStyle && typeof document !== 'undefined' && !document.documentElement.classList.contains('dark'));

  const resolvedFace: ClockFaceType = clockFace === 'hybrid' ? 'salatuk' : (clockFace as ClockFaceType);
  const padVal = (n: number) => n.toString().padStart(2, '0');
  const digitalStr = `${toArabicNumbers(padVal(hr % 12 || 12))}:${toArabicNumbers(padVal(min))}`;

  // 1. CLASSIC — Heritage Gold & Ivory / Espresso Dauphine Horology
  if (resolvedFace === 'classic') {
    const dialGradId = `classic-dial-${uid}`;
    const bezelGradId = `classic-bezel-${uid}`;
    return (
      <div
        className={`relative ${sizeClass} rounded-full flex items-center justify-center shadow-lg transition-all duration-300 ${
          isBright ? 'shadow-amber-900/15' : 'shadow-black/70'
        }`}
      >
        <svg className="w-full h-full" viewBox="0 0 120 120" aria-hidden="true">
          <defs>
            <radialGradient id={dialGradId} cx="42%" cy="35%" r="68%">
              <stop offset="0%" stopColor={isBright ? '#fffdf8' : '#1b1917'} />
              <stop offset="75%" stopColor={isBright ? '#f7f0e2' : '#11100f'} />
              <stop offset="100%" stopColor={isBright ? '#eadcc2' : '#09090b'} />
            </radialGradient>
            <linearGradient id={bezelGradId} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#fbbf24" />
              <stop offset="50%" stopColor="#b45309" />
              <stop offset="100%" stopColor="#f59e0b" />
            </linearGradient>
          </defs>

          {/* Outer Brushed Gold Bezel + Inner Dial */}
          <circle cx="60" cy="60" r="57.5" fill={`url(#${bezelGradId})`} />
          <circle cx="60" cy="60" r="54" fill={`url(#${dialGradId})`} />
          <circle
            cx="60"
            cy="60"
            r="51.5"
            fill="none"
            stroke={isBright ? '#d97706' : '#f59e0b'}
            strokeOpacity={isBright ? '0.28' : '0.25'}
            strokeWidth="0.6"
          />
          <circle
            cx="60"
            cy="60"
            r="34"
            fill="none"
            stroke={isBright ? '#b45309' : '#f59e0b'}
            strokeOpacity="0.16"
            strokeWidth="0.6"
            strokeDasharray="1.5 2.5"
          />

          {/* 60-minute precision chapter ring */}
          {Array.from({ length: 60 }).map((_, i) => {
            const isHour = i % 5 === 0;
            const isQuarter = i % 15 === 0;
            return (
              <line
                key={i}
                x1="60"
                y1={isQuarter ? '7.5' : isHour ? '8' : '8.8'}
                x2="60"
                y2={isQuarter ? '13.5' : isHour ? '12.5' : '11'}
                stroke={
                  isQuarter
                    ? isBright
                      ? '#92400e'
                      : '#fbbf24'
                    : isHour
                    ? isBright
                      ? '#b45309'
                      : '#d97706'
                    : isBright
                    ? '#cbbba0'
                    : '#44403c'
                }
                strokeWidth={isQuarter ? '1.8' : isHour ? '1.3' : '0.65'}
                strokeLinecap="round"
                transform={`rotate(${i * 6} 60 60)`}
              />
            );
          })}

          {/* Crisp Arabic Numerals in Polar Alignment */}
          {ALL_ARABIC_NUMERALS.map(({ hour, label }) => {
            const isQuarter = hour % 3 === 0;
            const pos = polarPos(60, 60, 41.5, hour * 30);
            return (
              <text
                key={hour}
                x={pos.x}
                y={pos.y}
                textAnchor="middle"
                dominantBaseline="central"
                fontSize={isQuarter ? '9.5' : '7.5'}
                fontWeight={isQuarter ? '900' : '700'}
                fill={isQuarter ? (isBright ? '#78350f' : '#fcd34d') : isBright ? '#78716c' : '#a8a29e'}
                className="font-sans select-none"
              >
                {label}
              </text>
            );
          })}

          {/* Subtle Day Label */}
          <text
            x="60"
            y="78"
            textAnchor="middle"
            dominantBaseline="central"
            fontSize="6.5"
            fontWeight="700"
            fill={isBright ? '#92400e' : '#d6d3d1'}
            opacity="0.78"
            className="font-sans select-none"
          >
            {dayNameArabic}
          </text>

          {/* Sculpted Dauphine Hour Hand */}
          <g transform={`rotate(${hrDeg} 60 60)`}>
            <polygon
              points="60,31 62.6,58 60,67 57.4,58"
              fill={isBright ? '#78350f' : '#f59e0b'}
            />
            <polygon
              points="60,31 60,67 57.4,58"
              fill={isBright ? '#92400e' : '#fbbf24'}
            />
          </g>

          {/* Sculpted Dauphine Minute Hand */}
          <g transform={`rotate(${minDeg} 60 60)`}>
            <polygon
              points="60,18 62,58 60,69 58,58"
              fill={isBright ? '#1e293b' : '#f8fafc'}
            />
            <polygon
              points="60,18 60,69 58,58"
              fill={isBright ? '#334155' : '#cbd5e1'}
            />
          </g>

          {/* Crimson Counterweighted Second Needle */}
          <g transform={`rotate(${secDeg} 60 60)`}>
            <line x1="60" y1="73" x2="60" y2="14" stroke="#dc2626" strokeWidth="1" strokeLinecap="round" />
            <circle cx="60" cy="70" r="1.8" fill="#dc2626" />
          </g>

          {/* Jewel Center Pinion */}
          <circle cx="60" cy="60" r="3.6" fill={isBright ? '#78350f' : '#f59e0b'} />
          <circle cx="60" cy="60" r="1.5" fill={isBright ? '#fffbeb' : '#18181b'} />
        </svg>
      </div>
    );
  }

  // 2. ISLAMIC — Andalusian Rub el Hizb Emerald & Gold
  if (resolvedFace === 'islamic') {
    const dialGradId = `islamic-dial-${uid}`;
    const ringGradId = `islamic-ring-${uid}`;
    return (
      <div
        className={`relative ${sizeClass} rounded-full flex items-center justify-center shadow-lg overflow-hidden transition-all duration-300 ${
          isBright ? 'shadow-emerald-900/15' : 'shadow-black/70'
        }`}
      >
        <svg className="w-full h-full" viewBox="0 0 120 120" aria-hidden="true">
          <defs>
            <radialGradient id={dialGradId} cx="50%" cy="40%" r="65%">
              <stop offset="0%" stopColor={isBright ? '#fcfaf2' : '#064e3b'} />
              <stop offset="70%" stopColor={isBright ? '#f0f7f2' : '#042f2e'} />
              <stop offset="100%" stopColor={isBright ? '#e0efe6' : '#02201d'} />
            </radialGradient>
            <linearGradient id={ringGradId} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#10b981" />
              <stop offset="50%" stopColor="#d4af37" />
              <stop offset="100%" stopColor="#059669" />
            </linearGradient>
          </defs>

          {/* Dual Emerald & Antique Gold Bezel */}
          <circle cx="60" cy="60" r="57.5" fill={`url(#${ringGradId})`} />
          <circle cx="60" cy="60" r="54" fill={`url(#${dialGradId})`} />

          {/* Andalusian 8-Pointed Star Mandala */}
          <g opacity={isBright ? '0.13' : '0.18'} stroke={isBright ? '#047857' : '#34d399'} fill="none" strokeWidth="0.75">
            <rect x="26" y="26" width="68" height="68" rx="2" />
            <rect x="26" y="26" width="68" height="68" rx="2" transform="rotate(45 60 60)" />
            <circle cx="60" cy="60" r="24" stroke="#d4af37" strokeWidth="0.8" />
            <circle cx="60" cy="60" r="46" strokeDasharray="2 3" />
          </g>

          {/* Subtle Crescent Emblem below 12 */}
          <path
            d="M 62.5 27 A 4 4 0 1 1 57.5 27 A 3 3 0 1 0 62.5 27 Z"
            fill="#d4af37"
            opacity="0.85"
          />

          {/* 60 Minute Dots & 12 Golden Star-Diamond Hour Markers */}
          {Array.from({ length: 60 }).map((_, i) => {
            const isHour = i % 5 === 0;
            const isQuarter = i % 15 === 0;
            if (isQuarter) {
              return (
                <polygon
                  key={i}
                  points="60,7.5 62.2,11 60,14.5 57.8,11"
                  fill="#d4af37"
                  transform={`rotate(${i * 6} 60 60)`}
                />
              );
            }
            if (isHour) {
              return (
                <circle
                  key={i}
                  cx="60"
                  cy="10.5"
                  r="1.4"
                  fill={isBright ? '#059669' : '#34d399'}
                  transform={`rotate(${i * 6} 60 60)`}
                />
              );
            }
            return (
              <circle
                key={i}
                cx="60"
                cy="10.5"
                r="0.55"
                fill={isBright ? '#6ee7b7' : '#065f46'}
                transform={`rotate(${i * 6} 60 60)`}
              />
            );
          })}

          {/* Quarter Arabic Numerals */}
          {QUARTER_NUMERALS.map(({ hour, label }) => {
            const pos = polarPos(60, 60, 41, hour * 30);
            return (
              <text
                key={hour}
                x={pos.x}
                y={pos.y}
                textAnchor="middle"
                dominantBaseline="central"
                fontSize="9.5"
                fontWeight="900"
                fill={isBright ? '#064e3b' : '#a7f3d0'}
                className="font-sans select-none"
              >
                {label}
              </text>
            );
          })}

          {/* Ornate Lancet Hour Hand */}
          <g transform={`rotate(${hrDeg} 60 60)`}>
            <polygon
              points="60,31 62.5,57 60,67 57.5,57"
              fill={isBright ? '#064e3b' : '#34d399'}
            />
            <circle cx="60" cy="40" r="1.1" fill="#d4af37" />
          </g>

          {/* Ornate Lancet Minute Hand */}
          <g transform={`rotate(${minDeg} 60 60)`}>
            <polygon
              points="60,17 61.9,57 60,69 58.1,57"
              fill={isBright ? '#047857' : '#d1fae5'}
            />
          </g>

          {/* Gilded Counterweighted Second Needle */}
          <g transform={`rotate(${secDeg} 60 60)`}>
            <line x1="60" y1="73" x2="60" y2="14" stroke="#d4af37" strokeWidth="1" strokeLinecap="round" />
            <circle cx="60" cy="70" r="2" fill="none" stroke="#d4af37" strokeWidth="0.9" />
          </g>

          {/* Dome Center Hub */}
          <circle cx="60" cy="60" r="4.2" fill="#d4af37" />
          <circle cx="60" cy="60" r="2" fill={isBright ? '#064e3b' : '#022c22'} />
        </svg>
      </div>
    );
  }

  // 3. MINIMAL — Swiss Architectural Precision
  if (resolvedFace === 'minimal') {
    const dialGradId = `minimal-dial-${uid}`;
    return (
      <div
        className={`relative ${sizeClass} rounded-full flex items-center justify-center shadow-md transition-all duration-300 ${
          isBright ? 'shadow-slate-900/10' : 'shadow-black/50'
        }`}
      >
        <svg className="w-full h-full" viewBox="0 0 120 120" aria-hidden="true">
          <defs>
            <radialGradient id={dialGradId} cx="50%" cy="35%" r="70%">
              <stop offset="0%" stopColor={isBright ? '#ffffff' : '#161b1e'} />
              <stop offset="100%" stopColor={isBright ? '#f3f4f6' : '#0b0f11'} />
            </radialGradient>
          </defs>

          <circle
            cx="60"
            cy="60"
            r="57"
            fill={`url(#${dialGradId})`}
            stroke={isBright ? '#d6d3d1' : '#2b343b'}
            strokeWidth="1.5"
          />

          {/* Subtle Inner Seconds Ring */}
          <circle
            cx="60"
            cy="60"
            r="35"
            fill="none"
            stroke={isBright ? '#e2e8f0' : '#263036'}
            strokeWidth="0.7"
          />

          {/* Clean Architectural Ticks */}
          {Array.from({ length: 60 }).map((_, i) => {
            const isHour = i % 5 === 0;
            const isTwelve = i === 0;
            const isQuarter = i % 15 === 0;

            if (isTwelve) {
              return (
                <g key={i}>
                  <line x1="58.2" y1="8" x2="58.2" y2="16" stroke={isBright ? '#0f172a' : '#f8fafc'} strokeWidth="1.7" strokeLinecap="round" />
                  <line x1="61.8" y1="8" x2="61.8" y2="16" stroke={isBright ? '#0f172a' : '#f8fafc'} strokeWidth="1.7" strokeLinecap="round" />
                </g>
              );
            }
            return (
              <line
                key={i}
                x1="60"
                y1={isQuarter ? '8' : isHour ? '9' : '9.5'}
                x2="60"
                y2={isQuarter ? '15.5' : isHour ? '13.5' : '11.2'}
                stroke={
                  isQuarter
                    ? isBright
                      ? '#0f172a'
                      : '#f1f5f9'
                    : isHour
                    ? isBright
                      ? '#64748b'
                      : '#94a3b8'
                    : isBright
                    ? '#cbd5e1'
                    : '#334155'
                }
                strokeWidth={isQuarter ? '2' : isHour ? '1.3' : '0.6'}
                strokeLinecap="round"
                transform={`rotate(${i * 6} 60 60)`}
              />
            );
          })}

          {/* Minimal Day Tag */}
          <text
            x="60"
            y="81"
            textAnchor="middle"
            dominantBaseline="central"
            fontSize="6.5"
            fontWeight="700"
            fill={isBright ? '#64748b' : '#94a3b8'}
            className="font-sans select-none"
          >
            {dayNameArabic}
          </text>

          {/* Baton Hour Hand */}
          <g transform={`rotate(${hrDeg} 60 60)`}>
            <rect
              x="58.3"
              y="32"
              width="3.4"
              height="33"
              rx="1.7"
              fill={isBright ? '#0f172a' : '#f8fafc'}
            />
          </g>

          {/* Baton Minute Hand */}
          <g transform={`rotate(${minDeg} 60 60)`}>
            <rect
              x="58.9"
              y="18"
              width="2.2"
              height="48"
              rx="1.1"
              fill={isBright ? '#334155' : '#cbd5e1'}
            />
          </g>

          {/* Emerald Lollipop Second Sweep */}
          <g transform={`rotate(${secDeg} 60 60)`}>
            <line x1="60" y1="73" x2="60" y2="14" stroke="#10b981" strokeWidth="0.95" strokeLinecap="round" />
            <circle cx="60" cy="21" r="2.2" fill="#10b981" />
          </g>

          <circle cx="60" cy="60" r="3" fill="#10b981" />
          <circle cx="60" cy="60" r="1.2" fill={isBright ? '#ffffff' : '#0b0f11'} />
        </svg>
      </div>
    );
  }

  // 4. SALATUK — Midnight Horizon Dual-Dial (also handles legacy 'hybrid')
  if (resolvedFace === 'salatuk') {
    const dialGradId = `salatuk-dial-${uid}`;
    const bezelGradId = `salatuk-bezel-${uid}`;
    return (
      <div
        className={`relative ${sizeClass} rounded-full flex items-center justify-center shadow-lg overflow-hidden transition-all duration-300 ${
          isBright ? 'shadow-sky-900/15' : 'shadow-black/75'
        }`}
      >
        <svg className="w-full h-full" viewBox="0 0 120 120" aria-hidden="true">
          <defs>
            <radialGradient id={dialGradId} cx="50%" cy="35%" r="72%">
              <stop offset="0%" stopColor={isBright ? '#f8fbff' : '#132a44'} />
              <stop offset="65%" stopColor={isBright ? '#e6f0fa' : '#0b1b2d'} />
              <stop offset="100%" stopColor={isBright ? '#d4e4f4' : '#06111e'} />
            </radialGradient>
            <linearGradient id={bezelGradId} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={isBright ? '#2563eb' : '#38bdf8'} />
              <stop offset="50%" stopColor={isBright ? '#1e40af' : '#1d4ed8'} />
              <stop offset="100%" stopColor={isBright ? '#3b82f6' : '#0284c7'} />
            </linearGradient>
          </defs>

          <circle cx="60" cy="60" r="57.5" fill={`url(#${bezelGradId})`} />
          <circle cx="60" cy="60" r="54" fill={`url(#${dialGradId})`} />
          <circle
            cx="60"
            cy="60"
            r="48.5"
            fill="none"
            stroke={isBright ? '#93c5fd' : '#38bdf8'}
            strokeOpacity="0.25"
            strokeWidth="0.6"
          />

          {/* 60-Tick Precision Scale */}
          {Array.from({ length: 60 }).map((_, i) => {
            const isHour = i % 5 === 0;
            const isQuarter = i % 15 === 0;
            return (
              <line
                key={i}
                x1="60"
                y1={isQuarter ? '7.5' : isHour ? '8.5' : '9'}
                x2="60"
                y2={isQuarter ? '14' : isHour ? '12.5' : '11'}
                stroke={
                  isQuarter
                    ? isBright
                      ? '#1e3a8a'
                      : '#38bdf8'
                    : isHour
                    ? isBright
                      ? '#3b82f6'
                      : '#7dd3fc'
                    : isBright
                    ? '#bfdbfe'
                    : '#1e3a5f'
                }
                strokeWidth={isQuarter ? '2' : isHour ? '1.3' : '0.6'}
                strokeLinecap="round"
                transform={`rotate(${i * 6} 60 60)`}
              />
            );
          })}

          {/* Quarter Numerals */}
          {QUARTER_NUMERALS.map(({ hour, label }) => {
            const pos = polarPos(60, 60, 41.5, hour * 30);
            return (
              <text
                key={hour}
                x={pos.x}
                y={pos.y}
                textAnchor="middle"
                dominantBaseline="central"
                fontSize="9.5"
                fontWeight="900"
                fill={isBright ? '#1e3a8a' : '#e0f2fe'}
                className="font-sans select-none"
              >
                {label}
              </text>
            );
          })}

          {/* Harmonious Top Day & Bottom Digital Sub-Readout */}
          <text
            x="60"
            y="41"
            textAnchor="middle"
            dominantBaseline="central"
            fontSize="7"
            fontWeight="800"
            fill={isBright ? '#b45309' : '#fbbf24'}
            className="font-sans select-none"
          >
            {dayNameArabic}
          </text>

          <rect
            x="43"
            y="73.5"
            width="34"
            height="12"
            rx="4"
            fill={isBright ? '#ffffff' : '#081524'}
            fillOpacity={isBright ? '0.8' : '0.85'}
            stroke={isBright ? '#93c5fd' : '#38bdf8'}
            strokeOpacity="0.4"
            strokeWidth="0.6"
          />
          <text
            x="60"
            y="79.5"
            textAnchor="middle"
            dominantBaseline="central"
            fontSize="7.5"
            fontWeight="900"
            fill={isBright ? '#1e3a8a' : '#7dd3fc'}
            className="font-mono tabular-nums select-none"
          >
            {digitalStr}
          </text>

          {/* Luminous Sword Hour Hand */}
          <g transform={`rotate(${hrDeg} 60 60)`}>
            <polygon
              points="60,30 62.6,57 60,67 57.4,57"
              fill={isBright ? '#1e3a8a' : '#ffffff'}
            />
          </g>

          {/* Luminous Sword Minute Hand */}
          <g transform={`rotate(${minDeg} 60 60)`}>
            <polygon
              points="60,17 61.9,57 60,69 58.1,57"
              fill={isBright ? '#2563eb' : '#bae6fd'}
            />
          </g>

          {/* Crimson Sweep Second Needle */}
          <g transform={`rotate(${secDeg} 60 60)`}>
            <line x1="60" y1="74" x2="60" y2="13" stroke="#ef4444" strokeWidth="1" strokeLinecap="round" />
            <circle cx="60" cy="70" r="1.9" fill="#ef4444" />
          </g>

          <circle cx="60" cy="60" r="3.6" fill="#ef4444" />
          <circle cx="60" cy="60" r="1.4" fill="#ffffff" />
        </svg>
      </div>
    );
  }

  // 5. CYBER — Celestial Telemetry HUD
  const cyberDialId = `cyber-dial-${uid}`;
  return (
    <div
      className={`relative ${sizeClass} rounded-full flex items-center justify-center shadow-[0_0_18px_rgba(6,182,212,0.22)] overflow-hidden transition-all duration-300`}
    >
      <svg className="w-full h-full" viewBox="0 0 120 120" aria-hidden="true">
        <defs>
          <radialGradient id={cyberDialId} cx="50%" cy="50%" r="68%">
            <stop offset="0%" stopColor="#0e1b22" />
            <stop offset="70%" stopColor="#070e13" />
            <stop offset="100%" stopColor="#030608" />
          </radialGradient>
        </defs>

        <circle cx="60" cy="60" r="57.5" fill="#06b6d4" fillOpacity="0.85" />
        <circle cx="60" cy="60" r="55" fill={`url(#${cyberDialId})`} />

        {/* Orbital Segmented HUD Rings */}
        <circle
          cx="60"
          cy="60"
          r="48.5"
          stroke="#22d3ee"
          strokeWidth="0.6"
          strokeDasharray="6 10"
          fill="none"
          opacity="0.32"
        />
        <circle
          cx="60"
          cy="60"
          r="33"
          stroke="#10b981"
          strokeWidth="0.7"
          strokeDasharray="18 6 4 6"
          fill="none"
          opacity="0.35"
        />

        {/* Subtle Crosshairs */}
        <line x1="16" y1="60" x2="104" y2="60" stroke="#0891b2" strokeWidth="0.4" opacity="0.22" />
        <line x1="60" y1="16" x2="60" y2="104" stroke="#0891b2" strokeWidth="0.4" opacity="0.22" />

        {/* 60 Radial Telemetry Ticks */}
        {Array.from({ length: 60 }).map((_, i) => {
          const isHour = i % 5 === 0;
          const isQuarter = i % 15 === 0;
          return (
            <line
              key={i}
              x1="60"
              y1={isQuarter ? '7' : isHour ? '8.5' : '9.5'}
              x2="60"
              y2={isQuarter ? '14' : isHour ? '12.5' : '11'}
              stroke={isQuarter ? '#22d3ee' : isHour ? '#10b981' : '#155e75'}
              strokeWidth={isQuarter ? '2' : isHour ? '1.3' : '0.65'}
              strokeLinecap="round"
              transform={`rotate(${i * 6} 60 60)`}
            />
          );
        })}

        {/* Digital Readout & Day HUD */}
        <text
          x="60"
          y="40"
          textAnchor="middle"
          dominantBaseline="central"
          fontSize="6.5"
          fontWeight="800"
          fill="#34d399"
          opacity="0.85"
          className="font-sans select-none"
        >
          {dayNameArabic}
        </text>
        <text
          x="60"
          y="80"
          textAnchor="middle"
          dominantBaseline="central"
          fontSize="8.5"
          fontWeight="900"
          fill="#67e8f9"
          opacity="0.9"
          className="font-mono tabular-nums select-none"
        >
          {digitalStr}
        </text>

        {/* Geometric Chevron Hour Hand */}
        <g transform={`rotate(${hrDeg} 60 60)`}>
          <polygon points="60,30 62.7,57 60,67 57.3,57" fill="#06b6d4" />
          <line x1="60" y1="54" x2="60" y2="36" stroke="#cffafe" strokeWidth="0.9" strokeLinecap="round" />
        </g>

        {/* Geometric Chevron Minute Hand */}
        <g transform={`rotate(${minDeg} 60 60)`}>
          <polygon points="60,16 62,57 60,69 58,57" fill="#22d3ee" />
          <line x1="60" y1="54" x2="60" y2="23" stroke="#ecfeff" strokeWidth="0.8" strokeLinecap="round" />
        </g>

        {/* Coral Laser Second Sweep */}
        <g transform={`rotate(${secDeg} 60 60)`}>
          <line x1="60" y1="74" x2="60" y2="12" stroke="#fb7185" strokeWidth="0.95" strokeLinecap="round" />
          <circle cx="60" cy="70" r="1.7" fill="#fb7185" />
        </g>

        <circle cx="60" cy="60" r="3.6" fill="#22d3ee" />
        <circle cx="60" cy="60" r="1.5" fill="#fb7185" />
      </svg>
    </div>
  );
};
