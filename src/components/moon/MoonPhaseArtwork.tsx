/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useId } from 'react';

interface MoonPhaseArtworkProps {
  hijriDay: number;
  size?: number;
  isAyyamBeed?: boolean;
  showStars?: boolean;
  className?: string;
}

/**
 * Astronomical photorealistic SVG Moon renderer with true elliptical terminator curve,
 * layered lunar maria (basalt seas), crater highlights, earthshine dark side, and corona glow.
 */
export default function MoonPhaseArtwork({
  hijriDay,
  size = 188,
  isAyyamBeed = false,
  showStars = false,
  className = '',
}: MoonPhaseArtworkProps) {
  const uid = useId().replace(/:/g, '');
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

  const buildLitPath = (): string => {
    if (k >= 0.985) {
      return `M ${cx} ${topY} A ${r} ${r} 0 1 1 ${cx} ${botY} A ${r} ${r} 0 1 1 ${cx} ${topY} Z`;
    }
    if (k <= 0.025) {
      // Delicate crescent hairline glow for New Moon (day 1/30)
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
    { x: 186, y: 94, r: 1.0, op: 0.55 },
    { x: 54, y: 16, r: 0.9, op: 0.65 },
    { x: 144, y: 182, r: 1.1, op: 0.55 },
  ];

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 200 200"
      className={`select-none shrink-0 ${className}`}
      role="img"
      aria-label={`شكل القمر لليوم ${day}`}
    >
      <defs>
        {/* Outer atmospheric corona */}
        <radialGradient id={`corona-${uid}`} cx="50%" cy="50%" r="50%">
          <stop offset="56%" stopColor={isAyyamBeed ? '#f5d061' : '#bae6fd'} stopOpacity={isAyyamBeed ? '0.32' : '0.2'} />
          <stop offset="78%" stopColor={isAyyamBeed ? '#d4a84b' : '#7dd3fc'} stopOpacity="0.08" />
          <stop offset="100%" stopColor="#071124" stopOpacity="0" />
        </radialGradient>

        {/* Unlit dark hemisphere (earthshine) */}
        <radialGradient id={`darkSphere-${uid}`} cx={isWaxing ? '68%' : '32%'} cy="44%" r="65%">
          <stop offset="0%" stopColor="#263859" />
          <stop offset="55%" stopColor="#152238" />
          <stop offset="100%" stopColor="#091121" />
        </radialGradient>

        {/* Illuminated lunar photosphere */}
        <radialGradient id={`litSurface-${uid}`} cx="42%" cy="38%" r="68%">
          <stop offset="0%" stopColor="#fffef8" />
          <stop offset="45%" stopColor="#f5ebd2" />
          <stop offset="78%" stopColor="#ded6c1" />
          <stop offset="100%" stopColor="#aba69b" />
        </radialGradient>

        {/* Soft edge darkening to give 3D spherical volume */}
        <radialGradient id={`limbShade-${uid}`} cx="50%" cy="50%" r="50%">
          <stop offset="72%" stopColor="#000000" stopOpacity="0" />
          <stop offset="93%" stopColor="#0f172a" stopOpacity="0.16" />
          <stop offset="100%" stopColor="#020617" stopOpacity="0.34" />
        </radialGradient>

        {/* Soft blur for realistic basalt Maria */}
        <filter id={`mariaBlur-${uid}`} x="-15%" y="-15%" width="130%" height="130%">
          <feGaussianBlur stdDeviation="2.1" />
        </filter>

        {/* Soft glow around lit phase */}
        <filter id={`litGlow-${uid}`} x="-25%" y="-25%" width="150%" height="150%">
          <feGaussianBlur stdDeviation="3.6" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>

        <clipPath id={`fullDiscClip-${uid}`}>
          <circle cx={cx} cy={cy} r={r} />
        </clipPath>

        <clipPath id={`litPhaseClip-${uid}`}>
          <path d={litPath} />
        </clipPath>
      </defs>

      {/* Deep celestial star accents (Hero only) */}
      {showStars &&
        stars.map((s, idx) => (
          <circle key={idx} cx={s.x} cy={s.y} r={s.r} fill="#f8fafc" opacity={s.op} />
        ))}

      {/* Atmospheric Corona Halo */}
      <circle cx={cx} cy={cy} r={96} fill={`url(#corona-${uid})`} />

      {/* Full Lunar Globe Base (Earthshine dark side) */}
      <circle
        cx={cx}
        cy={cy}
        r={r}
        fill={`url(#darkSphere-${uid})`}
        stroke="rgba(186, 230, 253, 0.16)"
        strokeWidth="0.9"
      />

      {/* Faint Lunar Maria on Earthshine Side */}
      <g clipPath={`url(#fullDiscClip-${uid})`} opacity="0.22" filter={`url(#mariaBlur-${uid})`}>
        <ellipse cx="76" cy="86" rx="22" ry="30" transform="rotate(-18 76 86)" fill="#0a101d" />
        <ellipse cx="116" cy="76" rx="18" ry="15" fill="#0a101d" />
        <ellipse cx="128" cy="102" rx="16" ry="20" transform="rotate(14 128 102)" fill="#0a101d" />
        <ellipse cx="92" cy="128" rx="19" ry="12" fill="#0a101d" />
      </g>

      {/* Illuminated Lunar Phase */}
      <g clipPath={`url(#litPhaseClip-${uid})`}>
        {/* Lit Photosphere Glow + Base */}
        <circle
          cx={cx}
          cy={cy}
          r={r}
          fill={`url(#litSurface-${uid})`}
          filter={k > 0.08 ? `url(#litGlow-${uid})` : undefined}
        />

        {/* Realistic Lunar Maria (Basalt Plains) */}
        <g filter={`url(#mariaBlur-${uid})`}>
          {/* Oceanus Procellarum (Left expanse) */}
          <path
            d="M 52 58 C 40 74, 38 105, 50 124 C 60 134, 78 128, 82 110 C 86 92, 74 68, 52 58 Z"
            fill="#8b887e"
            opacity="0.34"
          />
          {/* Mare Imbrium (Upper-left basin) */}
          <ellipse cx="82" cy="68" rx="21" ry="17" transform="rotate(-12 82 68)" fill="#8c897f" opacity="0.36" />
          {/* Mare Serenitatis (Upper-right-center) */}
          <ellipse cx="113" cy="73" rx="15" ry="14" fill="#908d83" opacity="0.34" />
          {/* Mare Tranquillitatis (Right center) */}
          <ellipse cx="128" cy="94" rx="17" ry="13" transform="rotate(18 128 94)" fill="#86837a" opacity="0.35" />
          {/* Mare Fecunditatis & Nectaris */}
          <ellipse cx="139" cy="116" rx="12" ry="15" transform="rotate(-10 139 116)" fill="#8d8a80" opacity="0.3" />
          {/* Mare Crisium (Distinct isolated oval on upper-right limb) */}
          <ellipse cx="151" cy="76" rx="8" ry="10" transform="rotate(8 151 76)" fill="#7d7a72" opacity="0.38" />
          {/* Mare Nubium / Humorum (Lower-left) */}
          <ellipse cx="77" cy="130" rx="16" ry="11" transform="rotate(10 77 130)" fill="#949186" opacity="0.26" />
        </g>

        {/* Crater Details & Bright Highland Ejecta */}
        <g opacity="0.55">
          {/* Copernicus Crater + soft halo */}
          <circle cx="80" cy="96" r="5.5" fill="#fffdf6" opacity="0.35" />
          <circle cx="80" cy="96" r="2.6" fill="#c7c1b2" stroke="#f8f5eb" strokeWidth="0.6" />

          {/* Kepler */}
          <circle cx="58" cy="94" r="3.2" fill="#fffdf6" opacity="0.28" />
          <circle cx="58" cy="94" r="1.5" fill="#bfb9aa" />

          {/* Tycho Southern Highland Crater with subtle rays */}
          <circle cx="94" cy="148" r="7" fill="#fffef9" opacity="0.3" />
          <circle cx="94" cy="148" r="2.8" fill="#cfc9ba" stroke="#fffef9" strokeWidth="0.8" />
          <path
            d="M 94 148 L 70 120 M 94 148 L 118 122 M 94 148 L 96 112"
            stroke="#fffef9"
            strokeWidth="0.7"
            opacity="0.22"
          />

          {/* Small highland micro-craters */}
          <circle cx="114" cy="128" r="2.1" fill="#bfb9aa" stroke="#efe9d8" strokeWidth="0.45" opacity="0.6" />
          <circle cx="104" cy="48" r="1.8" fill="#bfb9aa" stroke="#efe9d8" strokeWidth="0.45" opacity="0.55" />
          <circle cx="136" cy="59" r="1.5" fill="#bfb9aa" stroke="#efe9d8" strokeWidth="0.4" opacity="0.5" />
        </g>

        {/* 3D Spherical Limb Darkening */}
        <circle cx={cx} cy={cy} r={r} fill={`url(#limbShade-${uid})`} />
      </g>
    </svg>
  );
}
