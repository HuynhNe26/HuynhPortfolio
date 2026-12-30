'use client';

import { useEffect, useRef, useState } from 'react';
import type { SeasonalHolidayId } from '@/lib/seasonal-themes';
import styles from './seasonal-scenes.module.css';

export type InteractiveBurstKind =
  | 'firework'
  | 'tet-lucky'
  | 'sky-lantern'
  | 'petal-fountain'
  | 'national-firework'
  | 'halloween-burst';

interface SeasonalSceneProps {
  holidayId: Exclude<SeasonalHolidayId, 'christmas'>;
  lang: 'vi' | 'en';
  isDark: boolean;
  displayYear: number;
  onTriggerBurst: (originX: number, originY: number, kind: InteractiveBurstKind) => void;
}

/* ==========================================================================
   1. CORNER ORNAMENTS — Handcrafted Botanical & Cultural Illustrations
   ========================================================================== */

function TetBranchCorner({ mirror = false }: { mirror?: boolean }) {
  // Left corner: Hoa Đào (pink peach blossom); Right corner: Hoa Mai (golden apricot blossom)
  const isMai = mirror;
  const petalOuter = isMai ? '#FACC15' : '#FB7185';
  const petalInner = isMai ? '#FEF08A' : '#FECDD3';
  const stamen = isMai ? '#EA580C' : '#E11D48';

  return (
    <svg
      viewBox="0 0 210 132"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      style={mirror ? { transform: 'scaleX(-1)' } : undefined}
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={`tetLantern-${isMai ? 'r' : 'l'}`} cx="38%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#FCA5A5" />
          <stop offset="40%" stopColor="#DC2626" />
          <stop offset="100%" stopColor="#7F1D1D" />
        </radialGradient>
        <linearGradient id={`tetGold-${isMai ? 'r' : 'l'}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FEF08A" />
          <stop offset="55%" stopColor="#F59E0B" />
          <stop offset="100%" stopColor="#B45309" />
        </linearGradient>
      </defs>

      {/* Dark plum/apricot gnarled branch */}
      <path d="M-8 10 C 44 18, 108 32, 188 18" stroke="#4A2E1B" strokeWidth="4.4" strokeLinecap="round" />
      <path d="M24 17 C 54 44, 86 58, 134 54" stroke="#4A2E1B" strokeWidth="3" strokeLinecap="round" />
      <path d="M92 25 C 118 14, 146 8, 174 4" stroke="#5C3A21" strokeWidth="2.2" strokeLinecap="round" />

      {/* Fresh spring green buds */}
      <g fill="#15803D">
        <ellipse cx="48" cy="21" rx="7" ry="3" transform="rotate(-22 48 21)" />
        <ellipse cx="106" cy="24" rx="7.5" ry="3" transform="rotate(18 106 24)" />
        <ellipse cx="152" cy="19" rx="6.5" ry="2.6" transform="rotate(-15 152 19)" />
        <ellipse cx="74" cy="48" rx="6.5" ry="2.6" transform="rotate(28 74 48)" />
      </g>

      {/* Handcrafted 5-petal blossoms along branch */}
      {[
        { cx: 34, cy: 20, s: 1.05 },
        { cx: 78, cy: 24, s: 1.15 },
        { cx: 128, cy: 24, s: 1.0 },
        { cx: 168, cy: 17, s: 0.85 },
        { cx: 60, cy: 46, s: 0.95 },
        { cx: 108, cy: 52, s: 1.0 },
      ].map((b, idx) => (
        <g key={idx} transform={`translate(${b.cx}, ${b.cy}) scale(${b.s})`}>
          {[0, 72, 144, 216, 288].map((deg) => (
            <ellipse
              key={deg}
              cx="0"
              cy="-7"
              rx="4.6"
              ry="6.6"
              fill={petalOuter}
              transform={`rotate(${deg})`}
            />
          ))}
          {[0, 72, 144, 216, 288].map((deg) => (
            <ellipse
              key={deg}
              cx="0"
              cy="-5.2"
              rx="2.6"
              ry="4"
              fill={petalInner}
              opacity="0.7"
              transform={`rotate(${deg})`}
            />
          ))}
          <circle cx="0" cy="0" r="3" fill={stamen} />
          <circle cx="-1" cy="-1" r="1" fill="#FEF08A" />
        </g>
      ))}

      {/* Swaying traditional palace red silk lantern hanging from branch */}
      <g
        transform="translate(132, 24)"
        className={isMai ? styles.swayLanternAlt : styles.swayLantern}
      >
        <line x1="0" y1="0" x2="0" y2="18" stroke={`url(#tetGold-${isMai ? 'r' : 'l'})`} strokeWidth="1.8" />
        <rect x="-8" y="17" width="16" height="4.5" rx="2" fill={`url(#tetGold-${isMai ? 'r' : 'l'})`} />
        <ellipse cx="0" cy="40" rx="19" ry="20" fill={`url(#tetLantern-${isMai ? 'r' : 'l'})`} />
        <path d="M-8 21 Q 0 40 -8 59 M8 21 Q 0 40 8 59 M0 20 V60" stroke="#FDE047" strokeWidth="0.9" opacity="0.55" fill="none" />
        <rect x="-5.5" y="34.5" width="11" height="11" rx="1.5" transform="rotate(45 0 40)" fill="#FDE047" opacity="0.9" />
        <rect x="-8" y="59" width="16" height="4.5" rx="2" fill={`url(#tetGold-${isMai ? 'r' : 'l'})`} />
        <line x1="0" y1="63.5" x2="0" y2="92" stroke="#F59E0B" strokeWidth="2.1" strokeLinecap="round" />
        <line x1="-3.5" y1="64" x2="-5" y2="85" stroke="#DC2626" strokeWidth="1.3" strokeLinecap="round" />
        <line x1="3.5" y1="64" x2="5" y2="85" stroke="#DC2626" strokeWidth="1.3" strokeLinecap="round" />
      </g>
    </svg>
  );
}

function NewYearCorner({ mirror = false }: { mirror?: boolean }) {
  return (
    <svg
      viewBox="0 0 210 110"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      style={mirror ? { transform: 'scaleX(-1)' } : undefined}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`nyGold-${mirror ? 'r' : 'l'}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FEF08A" />
          <stop offset="50%" stopColor="#F59E0B" />
          <stop offset="100%" stopColor="#B45309" />
        </linearGradient>
        <radialGradient id={`nyGlow-${mirror ? 'r' : 'l'}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FEF9C3" stopOpacity="0.95" />
          <stop offset="45%" stopColor="#FBBF24" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
        </radialGradient>
      </defs>
      {/* Gilded champagne ribbon arcs */}
      <path d="M-8 14 C 54 34, 114 42, 186 12" stroke={`url(#nyGold-${mirror ? 'r' : 'l'})`} strokeWidth="2.4" fill="none" opacity="0.88" />
      <path d="M6 4 C 46 48, 96 66, 152 46" stroke={`url(#nyGold-${mirror ? 'r' : 'l'})`} strokeWidth="1.4" fill="none" opacity="0.58" />
      {/* Handcrafted starburst sparks */}
      <g className={styles.softGlow}>
        <circle cx="58" cy="36" r="24" fill={`url(#nyGlow-${mirror ? 'r' : 'l'})`} />
        <path d="M58 18 L60.5 33.5 L76 36 L60.5 38.5 L58 54 L55.5 38.5 L40 36 L55.5 33.5 Z" fill="#FDE047" />
      </g>
      <g className={styles.softGlowFast}>
        <circle cx="132" cy="28" r="18" fill={`url(#nyGlow-${mirror ? 'r' : 'l'})`} />
        <path d="M132 16 L133.8 26.2 L144 28 L133.8 29.8 L132 40 L130.2 29.8 L120 28 L130.2 26.2 Z" fill="#FEF08A" />
      </g>
      <circle cx="96" cy="54" r="3" fill="#FBBF24" />
      <circle cx="168" cy="22" r="2.5" fill="#FDE047" />
      <circle cx="28" cy="52" r="2.2" fill="#F59E0B" />
    </svg>
  );
}

function MidAutumnCorner({ mirror = false }: { mirror?: boolean }) {
  return (
    <svg
      viewBox="0 0 210 132"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      style={mirror ? { transform: 'scaleX(-1)' } : undefined}
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={`maHalo-${mirror ? 'r' : 'l'}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FEF9C3" stopOpacity="0.95" />
          <stop offset="50%" stopColor="#F59E0B" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#D97706" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`maPaper-${mirror ? 'r' : 'l'}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FEF08A" />
          <stop offset="50%" stopColor="#F59E0B" />
          <stop offset="100%" stopColor="#C2410C" />
        </linearGradient>
      </defs>
      {/* Graceful bamboo twig */}
      <path d="M-8 10 Q 70 24, 184 12" stroke="#166534" strokeWidth="3.2" strokeLinecap="round" />
      <g fill="#15803D">
        <ellipse cx="42" cy="24" rx="14" ry="3.5" transform="rotate(22 42 24)" />
        <ellipse cx="64" cy="14" rx="12" ry="3" transform="rotate(-14 64 14)" />
        <ellipse cx="144" cy="20" rx="13" ry="3.2" transform="rotate(18 144 20)" />
        <ellipse cx="166" cy="10" rx="11" ry="2.8" transform="rotate(-18 166 10)" />
      </g>
      {/* Hanging traditional Đèn Ông Sao (bamboo 5-point star lantern) */}
      <g transform="translate(106, 20)" className={mirror ? styles.swayLanternAlt : styles.swayLantern}>
        <line x1="0" y1="0" x2="0" y2="20" stroke="#B45309" strokeWidth="1.6" />
        <circle cx="0" cy="44" r="32" fill={`url(#maHalo-${mirror ? 'r' : 'l'})`} className={styles.softGlow} />
        <circle cx="0" cy="44" r="22" stroke="#D97706" strokeWidth="2.2" fill="none" opacity="0.8" />
        <polygon
          points="0,22 6,38 22,38 9,48 14,64 0,54 -14,64 -9,48 -22,38 -6,38"
          fill={`url(#maPaper-${mirror ? 'r' : 'l'})`}
          stroke="#92400E"
          strokeWidth="1.2"
        />
        <circle cx="0" cy="44" r="5" fill="#FFFBEB" opacity="0.9" />
        <line x1="0" y1="66" x2="0" y2="90" stroke="#DC2626" strokeWidth="1.8" strokeLinecap="round" />
        <line x1="-3" y1="68" x2="-4.5" y2="84" stroke="#F59E0B" strokeWidth="1.2" strokeLinecap="round" />
        <line x1="3" y1="68" x2="4.5" y2="84" stroke="#F59E0B" strokeWidth="1.2" strokeLinecap="round" />
      </g>
    </svg>
  );
}

function NationalSilkCorner({ mirror = false }: { mirror?: boolean }) {
  return (
    <svg
      viewBox="0 0 210 105"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      style={mirror ? { transform: 'scaleX(-1)' } : undefined}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`vnSilk-${mirror ? 'r' : 'l'}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#991B1B" />
          <stop offset="45%" stopColor="#DC2626" />
          <stop offset="78%" stopColor="#EF4444" />
          <stop offset="100%" stopColor="#B91C1C" />
        </linearGradient>
        <linearGradient id={`vnGold-${mirror ? 'r' : 'l'}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FEF08A" />
          <stop offset="60%" stopColor="#FACC15" />
          <stop offset="100%" stopColor="#CA8A04" />
        </linearGradient>
      </defs>
      {/* Draped ceremonial crimson silk swag with soft cloth folds */}
      <path d="M-10 -4 C 24 44, 110 64, 198 4 L 198 -6 L -10 -6 Z" fill={`url(#vnSilk-${mirror ? 'r' : 'l'})`} />
      <path d="M-4 6 C 32 42, 106 54, 184 8" stroke="#FEF08A" strokeWidth="1.8" fill="none" opacity="0.82" />
      <path d="M18 -2 C 44 28, 96 36, 152 2" stroke="rgba(127, 29, 29, 0.35)" strokeWidth="3" fill="none" />
      {/* Brushed-gold 5-point star pinned neatly */}
      <polygon
        points="68,14 72.5,27 86,27 75,35 79,48 68,40 57,48 61,35 50,27 63.5,27"
        fill={`url(#vnGold-${mirror ? 'r' : 'l'})`}
      />
    </svg>
  );
}

function FloralBotanicalCorner({
  variant,
  mirror = false,
}: {
  variant: 'valentine' | 'womens-day' | 'vietnamese-women';
  mirror?: boolean;
}) {
  const mainPetal =
    variant === 'valentine' ? '#E11D48' : variant === 'vietnamese-women' ? '#EC4899' : '#F472B6';
  const softPetal =
    variant === 'valentine' ? '#FDA4AF' : variant === 'vietnamese-women' ? '#FBCFE8' : '#FDE68A';
  const leafColor = variant === 'vietnamese-women' ? '#0F766E' : '#15803D';

  return (
    <svg
      viewBox="0 0 210 112"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      style={mirror ? { transform: 'scaleX(-1)' } : undefined}
      aria-hidden="true"
    >
      <path d="M-6 12 C 48 24, 114 34, 184 16" stroke={leafColor} strokeWidth="3.2" strokeLinecap="round" />
      <path d="M22 18 C 52 44, 88 58, 128 54" stroke={leafColor} strokeWidth="2.4" strokeLinecap="round" />
      <g fill={leafColor} opacity="0.9">
        <ellipse cx="44" cy="24" rx="13" ry="5" transform="rotate(24 44 24)" />
        <ellipse cx="96" cy="28" rx="14" ry="5" transform="rotate(-18 96 28)" />
        <ellipse cx="144" cy="24" rx="12" ry="4.5" transform="rotate(18 144 24)" />
        <ellipse cx="78" cy="54" rx="12" ry="4.5" transform="rotate(-24 78 54)" />
      </g>
      {[
        { cx: 40, cy: 22, r: 13 },
        { cx: 92, cy: 30, r: 15 },
        { cx: 146, cy: 20, r: 11 },
        { cx: 64, cy: 50, r: 11 },
      ].map((f, idx) => (
        <g key={idx} transform={`translate(${f.cx}, ${f.cy})`}>
          {[0, 60, 120, 180, 240, 300].map((deg) => (
            <ellipse
              key={deg}
              cx="0"
              cy={-f.r * 0.45}
              rx={f.r * 0.36}
              ry={f.r * 0.52}
              fill={mainPetal}
              transform={`rotate(${deg})`}
            />
          ))}
          {[30, 90, 150, 210, 270, 330].map((deg) => (
            <ellipse
              key={deg}
              cx="0"
              cy={-f.r * 0.32}
              rx={f.r * 0.25}
              ry={f.r * 0.38}
              fill={softPetal}
              opacity="0.88"
              transform={`rotate(${deg})`}
            />
          ))}
          <circle cx="0" cy="0" r={f.r * 0.22} fill="#FACC15" />
        </g>
      ))}
    </svg>
  );
}

function HalloweenBranchCorner({ mirror = false }: { mirror?: boolean }) {
  return (
    <svg
      viewBox="0 0 210 116"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      style={mirror ? { transform: 'scaleX(-1)' } : undefined}
      aria-hidden="true"
    >
      {/* Delicate silver spiderweb threads in far corner */}
      <g stroke="rgba(148, 163, 184, 0.42)" strokeWidth="0.9">
        <path d="M0 0 L 76 14 M0 0 L 62 46 M0 0 L 34 74" />
        <path d="M22 4 Q 20 18 10 22 M44 8 Q 38 30 20 44 M64 12 Q 52 40 28 64" fill="none" />
      </g>
      {/* Gnarled autumn oak branch */}
      <path d="M-8 10 C 48 22, 112 36, 192 16" stroke="#3B2314" strokeWidth="4.2" strokeLinecap="round" />
      <path d="M36 20 C 66 44, 96 60, 134 56" stroke="#3B2314" strokeWidth="2.8" strokeLinecap="round" />
      {/* Russet autumn oak/maple leaves */}
      <g>
        <ellipse cx="64" cy="30" rx="12" ry="5" fill="#EA580C" transform="rotate(24 64 30)" />
        <ellipse cx="106" cy="28" rx="13" ry="5.2" fill="#C2410C" transform="rotate(-18 106 28)" />
        <ellipse cx="148" cy="24" rx="11" ry="4.5" fill="#D97706" transform="rotate(20 148 24)" />
        <ellipse cx="90" cy="54" rx="11" ry="4.6" fill="#9A3412" transform="rotate(-24 90 54)" />
      </g>
      {/* Tiny glowing amber firefly motes */}
      <circle cx="82" cy="44" r="2.8" fill="#FBBF24" className={styles.softGlowFast} />
      <circle cx="156" cy="38" r="2.2" fill="#FB923C" className={styles.softGlow} />
    </svg>
  );
}

/* ==========================================================================
   2. 3D INTERACTIVE CORNER COMPANIONS — Click for Real Canvas Physics!
   ========================================================================== */

function TetLuckyCompanion() {
  return (
    <svg className={styles.companionSvg} viewBox="0 0 165 178" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="tetVaseGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#EF4444" />
          <stop offset="50%" stopColor="#B91C1C" />
          <stop offset="100%" stopColor="#7F1D1D" />
        </linearGradient>
        <linearGradient id="tetEnvGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#DC2626" />
          <stop offset="100%" stopColor="#991B1B" />
        </linearGradient>
        <linearGradient id="tetCoinGold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FEF08A" />
          <stop offset="55%" stopColor="#F59E0B" />
          <stop offset="100%" stopColor="#B45309" />
        </linearGradient>
      </defs>
      {/* Ground shadow */}
      <ellipse cx="86" cy="166" rx="58" ry="9" fill="rgba(15, 23, 42, 0.16)" />
      {/* Blooming apricot & peach twigs emerging from ceramic pot */}
      <g stroke="#4A2E1B" strokeWidth="3.5" strokeLinecap="round">
        <path d="M84 106 C 72 72, 54 48, 36 30" />
        <path d="M86 106 C 96 68, 118 46, 140 32" />
        <path d="M85 104 C 84 68, 88 42, 92 18" />
      </g>
      {/* Blossoms (Hoa Mai gold + Hoa Đào pink) */}
      {[
        { cx: 40, cy: 34, c: '#FB7185', i: '#FECDD3' },
        { cx: 64, cy: 56, c: '#FACC15', i: '#FEF08A' },
        { cx: 92, cy: 22, c: '#FACC15', i: '#FEF08A' },
        { cx: 112, cy: 48, c: '#FB7185', i: '#FECDD3' },
        { cx: 136, cy: 35, c: '#FACC15', i: '#FEF08A' },
        { cx: 80, cy: 70, c: '#FB7185', i: '#FECDD3' },
      ].map((f, idx) => (
        <g key={idx} transform={`translate(${f.cx}, ${f.cy})`} className={styles.gentleFloat}>
          {[0, 72, 144, 216, 288].map((deg) => (
            <ellipse key={deg} cx="0" cy="-6.5" rx="4.4" ry="6.2" fill={f.c} transform={`rotate(${deg})`} />
          ))}
          <circle cx="0" cy="0" r="3" fill={f.i} />
          <circle cx="0" cy="0" r="1.4" fill="#EA580C" />
        </g>
      ))}
      {/* Sculpted red-and-gold lacquer Tet vase */}
      <path d="M62 104 Q 85 100 108 104 L 116 128 Q 118 158 85 162 Q 52 158 54 128 Z" fill="url(#tetVaseGrad)" stroke="#F59E0B" strokeWidth="1.5" />
      <ellipse cx="85" cy="104" rx="24" ry="5" fill="#7F1D1D" stroke="#FACC15" strokeWidth="1.4" />
      {/* Gold diamond seal on vase */}
      <rect x="75" y="124" width="20" height="20" rx="2" transform="rotate(45 85 134)" fill="url(#tetCoinGold)" />
      <text x="85" y="139" textAnchor="middle" fill="#991B1B" fontSize="11" fontWeight="800" fontFamily="serif">
        Tết
      </text>
      {/* Tilted Lucky Money Red Envelope (Bao Lì Xì) leaning beside the vase */}
      <g transform="translate(26, 114) rotate(-14)">
        <rect x="0" y="0" width="38" height="52" rx="5" fill="url(#tetEnvGrad)" stroke="#FACC15" strokeWidth="1.5" />
        <path d="M0 10 Q 19 22 38 10" stroke="#FDE047" strokeWidth="1.4" fill="none" />
        <circle cx="19" cy="24" r="7.5" fill="url(#tetCoinGold)" />
        <rect x="16.5" y="21.5" width="5" height="5" fill="#991B1B" />
      </g>
      {/* Stack of gleaming gold coins */}
      <ellipse cx="132" cy="158" rx="12" ry="4.2" fill="url(#tetCoinGold)" stroke="#92400E" strokeWidth="0.8" />
      <ellipse cx="132" cy="153" rx="12" ry="4.2" fill="url(#tetCoinGold)" stroke="#92400E" strokeWidth="0.8" />
      <rect x="129.5" y="151.5" width="5" height="3" fill="#92400E" />
    </svg>
  );
}

function NewYearChampagneCompanion({ displayYear }: { displayYear: number }) {
  return (
    <svg className={styles.companionSvg} viewBox="0 0 165 178" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="nyBottle" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#166534" />
          <stop offset="55%" stopColor="#052E16" />
          <stop offset="100%" stopColor="#022C22" />
        </linearGradient>
        <linearGradient id="nyFoil" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FEF08A" />
          <stop offset="55%" stopColor="#F59E0B" />
          <stop offset="100%" stopColor="#B45309" />
        </linearGradient>
        <linearGradient id="nyLiquid" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FEF9C3" />
          <stop offset="100%" stopColor="#F59E0B" />
        </linearGradient>
      </defs>
      <ellipse cx="86" cy="166" rx="56" ry="8" fill="rgba(15, 23, 42, 0.16)" />
      {/* Champagne bottle tilted dynamically */}
      <g transform="translate(86, 102) rotate(-18)">
        <rect x="-20" y="-12" width="40" height="72" rx="10" fill="url(#nyBottle)" />
        <path d="M-20 -6 C -18 -28, -9 -36, -8 -54 L 8 -54 C 9 -36, 18 -28, 20 -6 Z" fill="url(#nyBottle)" />
        {/* Gold foil neck */}
        <path d="M-10 -40 L -8 -60 L 8 -60 L 10 -40 Z" fill="url(#nyFoil)" />
        <rect x="-9" y="-65" width="18" height="7" rx="2" fill="#D97706" />
        {/* Gold label */}
        <rect x="-15" y="10" width="30" height="26" rx="3" fill="url(#nyFoil)" />
        <text x="0" y="27" textAnchor="middle" fill="#451A03" fontSize="10.5" fontWeight="800">
          {displayYear}
        </text>
        {/* Specular glass reflection */}
        <path d="M-12 0 V50" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" opacity="0.28" />
      </g>
      {/* Frosted crystal champagne flute */}
      <g transform="translate(122, 118)">
        <path d="M-11 -30 L -7 6 Q 0 14 7 6 L 11 -30 Z" fill="rgba(255,255,255,0.45)" stroke="#CBD5E1" strokeWidth="1.4" />
        <path d="M-9 -16 L -6.5 5 Q 0 12 6.5 5 L 9 -16 Z" fill="url(#nyLiquid)" opacity="0.85" />
        <line x1="0" y1="12" x2="0" y2="42" stroke="#CBD5E1" strokeWidth="2.2" />
        <ellipse cx="0" cy="43" rx="12" ry="3.5" fill="#E2E8F0" stroke="#94A3B8" strokeWidth="1" />
        <circle cx="-2" cy="-6" r="1.4" fill="#FFFFFF" className={styles.gentleFloat} />
        <circle cx="3" cy="-12" r="1.1" fill="#FFFFFF" className={styles.gentleFloat} />
      </g>
      {/* Floating golden celebratory sparkles */}
      <g className={styles.softGlow}>
        <path d="M44 38 L46 46 L54 48 L46 50 L44 58 L42 50 L34 48 L42 46 Z" fill="#FACC15" />
        <path d="M126 52 L127.5 57.5 L133 59 L127.5 60.5 L126 66 L124.5 60.5 L119 59 L124.5 57.5 Z" fill="#FDE047" />
      </g>
    </svg>
  );
}

function MidAutumnMoonCompanion() {
  return (
    <svg className={styles.companionSvg} viewBox="0 0 165 178" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="maMoonBody" cx="35%" cy="32%" r="72%">
          <stop offset="0%" stopColor="#FFFBEB" />
          <stop offset="55%" stopColor="#FDE047" />
          <stop offset="100%" stopColor="#D97706" />
        </radialGradient>
        <radialGradient id="maMoonAura" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FEF08A" stopOpacity="0.65" />
          <stop offset="65%" stopColor="#F59E0B" stopOpacity="0.18" />
          <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="maStarRed" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FDE047" />
          <stop offset="45%" stopColor="#F97316" />
          <stop offset="100%" stopColor="#DC2626" />
        </linearGradient>
      </defs>
      {/* Warm full moon aura */}
      <circle cx="88" cy="84" r="68" fill="url(#maMoonAura)" className={styles.softGlow} />
      {/* Harvest full moon with subtle crater texture */}
      <circle cx="88" cy="84" r="44" fill="url(#maMoonBody)" />
      <circle cx="72" cy="72" r="7" fill="#D97706" opacity="0.18" />
      <circle cx="106" cy="94" r="9.5" fill="#B45309" opacity="0.15" />
      <circle cx="96" cy="64" r="4.5" fill="#D97706" opacity="0.16" />
      {/* Soft drifting autumn cloud across lower moon */}
      <path
        d="M32 118 Q 48 106 66 114 Q 84 102 106 112 Q 124 106 140 118 Q 146 126 134 128 L 36 128 Q 24 126 32 118 Z"
        fill="#FEF3C7"
        opacity="0.88"
        className={styles.gentleFloat}
      />
      {/* Traditional bamboo Đèn Ông Sao glowing in front */}
      <g transform="translate(64, 134) rotate(-8)">
        <circle cx="0" cy="0" r="24" stroke="#B45309" strokeWidth="2.4" fill="rgba(254, 243, 199, 0.25)" />
        <polygon
          points="0,-24 6.5,-7 24,-7 10,4 15,21 0,11 -15,21 -10,4 -24,-7 -6.5,-7"
          fill="url(#maStarRed)"
          stroke="#92400E"
          strokeWidth="1.2"
        />
        <circle cx="0" cy="0" r="5" fill="#FFFBEB" className={styles.softGlowFast} />
      </g>
    </svg>
  );
}

function NationalCelebrationCompanion({ isNationalDay }: { isNationalDay: boolean }) {
  return (
    <svg className={styles.companionSvg} viewBox="0 0 165 178" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="vnFlagSilk" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#EF4444" />
          <stop offset="50%" stopColor="#DC2626" />
          <stop offset="100%" stopColor="#991B1B" />
        </linearGradient>
        <linearGradient id="vnStarGold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FEF08A" />
          <stop offset="60%" stopColor="#FACC15" />
          <stop offset="100%" stopColor="#CA8A04" />
        </linearGradient>
      </defs>
      <ellipse cx="84" cy="166" rx="54" ry="8" fill="rgba(15, 23, 42, 0.14)" />
      {/* Sculpted golden flagpole */}
      <line x1="42" y1="28" x2="42" y2="162" stroke="#D97706" strokeWidth="3.8" strokeLinecap="round" />
      <circle cx="42" cy="24" r="5.5" fill="url(#vnStarGold)" />
      {/* Flowing 3D-shaded silk Vietnam flag */}
      <g className={styles.gentleFloat}>
        <path
          d="M44 34 C 74 22, 108 46, 144 34 L 144 96 C 108 108, 74 84, 44 96 Z"
          fill="url(#vnFlagSilk)"
          stroke="#991B1B"
          strokeWidth="1"
        />
        {/* Realistic cloth highlight fold */}
        <path d="M74 30 C 82 54, 82 74, 74 92" stroke="#FFFFFF" strokeWidth="6" opacity="0.14" strokeLinecap="round" />
        <polygon
          points="94,48 98.5,61 112,61 101,69 105,82 94,74 83,82 87,69 76,61 89.5,61"
          fill="url(#vnStarGold)"
        />
      </g>
      {/* Ceremonial gold emblem pedestal */}
      <rect x="64" y="132" width="76" height="28" rx="14" fill="#991B1B" stroke="#FACC15" strokeWidth="1.6" />
      <text x="102" y="150" textAnchor="middle" fill="#FEF08A" fontSize="13" fontWeight="800">
        {isNationalDay ? '2 / 9' : '30/4 · 1/5'}
      </text>
    </svg>
  );
}

function FloralCompanion({ variant }: { variant: 'valentine' | 'womens-day' | 'vietnamese-women' }) {
  if (variant === 'vietnamese-women') {
    // Handcrafted Vietnamese Pink Lotus resting on calm water
    return (
      <svg className={styles.companionSvg} viewBox="0 0 165 178" fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="lotusPetal" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#F43F5E" />
            <stop offset="55%" stopColor="#F472B6" />
            <stop offset="100%" stopColor="#FCE7F3" />
          </linearGradient>
          <radialGradient id="lotusPad" cx="40%" cy="35%" r="70%">
            <stop offset="0%" stopColor="#34D399" />
            <stop offset="65%" stopColor="#059669" />
            <stop offset="100%" stopColor="#064E3B" />
          </radialGradient>
        </defs>
        <ellipse cx="84" cy="154" rx="64" ry="16" fill="url(#lotusPad)" />
        <path d="M84 154 L 142 146" stroke="#064E3B" strokeWidth="2" opacity="0.5" />
        {/* Layered sculpted lotus petals */}
        <g transform="translate(84, 134)" className={styles.gentleFloat}>
          {[-56, -34, -14, 14, 34, 56].map((deg) => (
            <path
              key={deg}
              d="M0 0 C -16 -24, -14 -56, 0 -72 C 14 -56, 16 -24, 0 0 Z"
              fill="url(#lotusPetal)"
              stroke="#FBCFE8"
              strokeWidth="0.9"
              transform={`rotate(${deg})`}
            />
          ))}
          <path d="M0 4 C -14 -22, -12 -52, 0 -66 C 12 -52, 14 -22, 0 4 Z" fill="#FBCFE8" stroke="#F472B6" strokeWidth="1" />
          <ellipse cx="0" cy="-10" rx="12" ry="7" fill="#FACC15" />
          <circle cx="-4" cy="-11" r="1.4" fill="#B45309" />
          <circle cx="0" cy="-12" r="1.4" fill="#B45309" />
          <circle cx="4" cy="-11" r="1.4" fill="#B45309" />
        </g>
      </svg>
    );
  }

  // Handcrafted wrapped rose/tulip bouquet (Valentine / 8-3)
  const bloomMain = variant === 'valentine' ? '#E11D48' : '#EC4899';
  const bloomSoft = variant === 'valentine' ? '#FDA4AF' : '#FBCFE8';
  const wrapColor = variant === 'valentine' ? '#FFF1F2' : '#FEF3C7';

  return (
    <svg className={styles.companionSvg} viewBox="0 0 165 178" fill="none" xmlns="http://www.w3.org/2000/svg">
      <ellipse cx="86" cy="166" rx="48" ry="8" fill="rgba(15, 23, 42, 0.14)" />
      {/* Lush green foliage */}
      <g fill="#15803D">
        <ellipse cx="52" cy="78" rx="18" ry="8" transform="rotate(-38 52 78)" />
        <ellipse cx="116" cy="78" rx="18" ry="8" transform="rotate(38 116 78)" />
        <ellipse cx="84" cy="54" rx="16" ry="7" transform="rotate(-8 84 54)" />
      </g>
      {/* Three sculpted rose / peony blooms */}
      {[
        { cx: 60, cy: 66, r: 19 },
        { cx: 108, cy: 68, r: 18 },
        { cx: 84, cy: 52, r: 22 },
      ].map((b, idx) => (
        <g key={idx} transform={`translate(${b.cx}, ${b.cy})`} className={styles.gentleFloat}>
          <circle cx="0" cy="0" r={b.r} fill={bloomMain} />
          <path
            d={`M ${-b.r * 0.55} 0 A ${b.r * 0.55} ${b.r * 0.55} 0 1 1 ${b.r * 0.4} ${b.r * 0.35}`}
            stroke={bloomSoft}
            strokeWidth="3.2"
            strokeLinecap="round"
            fill="none"
          />
          <circle cx="0" cy="0" r={b.r * 0.28} fill={bloomSoft} opacity="0.9" />
        </g>
      ))}
      {/* Artisanal folded silk paper wrap */}
      <path d="M44 82 L 124 82 L 96 158 L 72 158 Z" fill={wrapColor} stroke="#CBD5E1" strokeWidth="1.4" />
      <path d="M56 82 L 84 134 L 112 82" fill="none" stroke="rgba(148,163,184,0.45)" strokeWidth="1.2" />
      {/* Satin ribbon bow */}
      <rect x="70" y="128" width="28" height="7" rx="3.5" fill={bloomMain} />
      <ellipse cx="70" cy="131" rx="9" ry="5" fill={bloomMain} transform="rotate(-18 70 131)" />
      <ellipse cx="98" cy="131" rx="9" ry="5" fill={bloomMain} transform="rotate(18 98 131)" />
    </svg>
  );
}

function HalloweenPumpkinCompanion() {
  return (
    <svg className={styles.companionSvg} viewBox="0 0 165 178" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="hwPumpkin" cx="38%" cy="32%" r="72%">
          <stop offset="0%" stopColor="#FDBA74" />
          <stop offset="45%" stopColor="#EA580C" />
          <stop offset="100%" stopColor="#9A3412" />
        </radialGradient>
        <radialGradient id="hwCandle" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFFBEB" />
          <stop offset="55%" stopColor="#FACC15" />
          <stop offset="100%" stopColor="#F97316" />
        </radialGradient>
        <radialGradient id="hwAura" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FB923C" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#EA580C" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="84" cy="118" r="64" fill="url(#hwAura)" className={styles.softGlowFast} />
      <ellipse cx="84" cy="164" rx="58" ry="10" fill="rgba(15, 23, 42, 0.22)" />
      {/* Fallen autumn leaves around base */}
      <ellipse cx="34" cy="156" rx="14" ry="5.5" fill="#C2410C" transform="rotate(-16 34 156)" />
      <ellipse cx="136" cy="156" rx="13" ry="5" fill="#D97706" transform="rotate(14 136 156)" />
      {/* Curved woody pumpkin stem */}
      <path d="M80 76 C 78 58, 86 48, 96 44 C 100 44, 102 50, 96 54 C 91 58, 90 66, 91 76 Z" fill="#3F2B1D" />
      {/* Ribbed sculpted pumpkin body */}
      <ellipse cx="56" cy="120" rx="26" ry="38" fill="#C2410C" />
      <ellipse cx="112" cy="120" rx="26" ry="38" fill="#C2410C" />
      <ellipse cx="84" cy="120" rx="34" ry="42" fill="url(#hwPumpkin)" />
      {/* Subtle rib creases */}
      <path d="M68 80 Q 56 120 68 160 M100 80 Q 112 120 100 160" stroke="#9A3412" strokeWidth="1.6" fill="none" opacity="0.55" />
      {/* Warm candlelit hand-carved face */}
      <g className={styles.softGlowFast}>
        <polygon points="64,104 78,112 62,116" fill="url(#hwCandle)" />
        <polygon points="104,104 90,112 106,116" fill="url(#hwCandle)" />
        <polygon points="84,116 79,124 89,124" fill="url(#hwCandle)" />
        <path
          d="M58 132 Q 70 144 84 144 Q 98 144 110 132 L 103 134 L 99 129 L 92 135 L 84 130 L 76 135 L 69 129 L 65 134 Z"
          fill="url(#hwCandle)"
        />
      </g>
    </svg>
  );
}

/* ==========================================================================
   3. UNIFIED 3D SCROLL-INTERACTIVE SEASONAL SCENE CONTROLLER
   ========================================================================== */

function getHorizonPalette(holidayId: Exclude<SeasonalHolidayId, 'christmas'>, isDark: boolean) {
  switch (holidayId) {
    case 'tet':
      return isDark
        ? { back: 'rgba(220, 38, 38, 0.16)', front: 'rgba(250, 204, 21, 0.12)', stroke: 'rgba(250, 204, 21, 0.25)' }
        : { back: 'rgba(254, 202, 202, 0.45)', front: 'rgba(254, 243, 199, 0.65)', stroke: 'rgba(245, 158, 11, 0.3)' };
    case 'new-year':
      return isDark
        ? { back: 'rgba(251, 191, 36, 0.12)', front: 'rgba(56, 189, 248, 0.1)', stroke: 'rgba(251, 191, 36, 0.22)' }
        : { back: 'rgba(254, 243, 199, 0.55)', front: 'rgba(241, 245, 249, 0.78)', stroke: 'rgba(217, 119, 6, 0.22)' };
    case 'mid-autumn':
      return isDark
        ? { back: 'rgba(245, 158, 11, 0.16)', front: 'rgba(254, 240, 138, 0.12)', stroke: 'rgba(251, 191, 36, 0.24)' }
        : { back: 'rgba(254, 243, 199, 0.6)', front: 'rgba(255, 251, 235, 0.85)', stroke: 'rgba(217, 119, 6, 0.25)' };
    case 'reunification':
    case 'national-day':
      return isDark
        ? { back: 'rgba(220, 38, 38, 0.15)', front: 'rgba(250, 204, 21, 0.1)', stroke: 'rgba(250, 204, 21, 0.22)' }
        : { back: 'rgba(254, 226, 226, 0.5)', front: 'rgba(254, 249, 195, 0.62)', stroke: 'rgba(220, 38, 38, 0.2)' };
    case 'halloween':
      return isDark
        ? { back: 'rgba(147, 51, 234, 0.16)', front: 'rgba(234, 88, 12, 0.14)', stroke: 'rgba(251, 146, 60, 0.25)' }
        : { back: 'rgba(255, 237, 213, 0.55)', front: 'rgba(243, 232, 255, 0.5)', stroke: 'rgba(234, 88, 12, 0.22)' };
    default:
      // Valentine, 8/3, 20/10
      return isDark
        ? { back: 'rgba(244, 114, 182, 0.14)', front: 'rgba(251, 113, 133, 0.1)', stroke: 'rgba(244, 114, 182, 0.22)' }
        : { back: 'rgba(252, 231, 243, 0.6)', front: 'rgba(255, 241, 242, 0.78)', stroke: 'rgba(244, 114, 182, 0.24)' };
  }
}

function getBurstKind(holidayId: Exclude<SeasonalHolidayId, 'christmas'>): InteractiveBurstKind {
  switch (holidayId) {
    case 'tet':
      return 'tet-lucky';
    case 'new-year':
      return 'firework';
    case 'mid-autumn':
      return 'sky-lantern';
    case 'reunification':
    case 'national-day':
      return 'national-firework';
    case 'halloween':
      return 'halloween-burst';
    default:
      return 'petal-fountain';
  }
}

export function SeasonalInteractiveScene({
  holidayId,
  lang,
  isDark,
  displayYear,
  onTriggerBurst,
}: SeasonalSceneProps) {
  const [triggered, setTriggered] = useState(false);
  const rigRef = useRef<HTMLDivElement | null>(null);
  const cornerLeftRef = useRef<HTMLDivElement | null>(null);
  const cornerRightRef = useRef<HTMLDivElement | null>(null);
  const horizonBackRef = useRef<SVGSVGElement | null>(null);
  const horizonFrontRef = useRef<SVGSVGElement | null>(null);
  const triggerTimerRef = useRef<number | null>(null);

  // Smooth 60fps 3D scroll parallax + spring inertial tilt + cursor proximity lean
  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    let lastScrollY = window.scrollY;
    let targetTiltX = 0;
    let targetTiltY = 0;
    let currentTiltX = 0;
    let currentTiltY = 0;
    let targetBob = 0;
    let currentBob = 0;
    let rafId = 0;

    const handleScroll = () => {
      const y = window.scrollY;
      const delta = y - lastScrollY;
      lastScrollY = y;

      const clamped = Math.max(-45, Math.min(45, delta));
      targetTiltX = clamped * 0.3;
      targetTiltY = Math.sin(y * 0.008) * 10 - clamped * 0.2;
      targetBob = Math.min(7, Math.abs(clamped) * 0.14);

      const shiftBack = ((y * 0.06) % 60) - 30;
      const shiftFront = -((y * 0.12) % 80) + 40;
      if (horizonBackRef.current) {
        horizonBackRef.current.style.transform = `translate3d(${shiftBack.toFixed(1)}px, 0, 0)`;
      }
      if (horizonFrontRef.current) {
        horizonFrontRef.current.style.transform = `translate3d(${shiftFront.toFixed(1)}px, 0, 0)`;
      }

      const cornerAngle = Math.max(-4.5, Math.min(4.5, clamped * 0.09));
      if (cornerLeftRef.current) {
        cornerLeftRef.current.style.transform = `rotate(${cornerAngle.toFixed(2)}deg)`;
      }
      if (cornerRightRef.current) {
        cornerRightRef.current.style.transform = `rotate(${(-cornerAngle).toFixed(2)}deg)`;
      }
    };

    const handleMouseMove = (e: MouseEvent) => {
      const rig = rigRef.current;
      if (!rig) return;
      const rect = rig.getBoundingClientRect();
      const cx = rect.left + rect.width * 0.5;
      const cy = rect.top + rect.height * 0.5;
      const dx = e.clientX - cx;
      const dy = e.clientY - cy;
      const dist = Math.hypot(dx, dy) || 1;
      if (dist < 380) {
        const proximity = 1 - dist / 380;
        targetTiltY = Math.max(-15, Math.min(15, (dx / 150) * 12 * proximity));
        targetTiltX = Math.max(-11, Math.min(11, -(dy / 150) * 9 * proximity));
      }
    };

    const tick = () => {
      targetTiltX *= 0.9;
      targetTiltY *= 0.92;
      targetBob *= 0.88;

      currentTiltX += (targetTiltX - currentTiltX) * 0.14;
      currentTiltY += (targetTiltY - currentTiltY) * 0.14;
      currentBob += (targetBob - currentBob) * 0.14;

      if (rigRef.current) {
        rigRef.current.style.transform = `rotateX(${currentTiltX.toFixed(2)}deg) rotateY(${currentTiltY.toFixed(2)}deg) translateY(${(-currentBob).toFixed(2)}px)`;
      }
      rafId = window.requestAnimationFrame(tick);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('mousemove', handleMouseMove);
      window.cancelAnimationFrame(rafId);
      if (triggerTimerRef.current) window.clearTimeout(triggerTimerRef.current);
    };
  }, [holidayId]);

  const handleInteract = () => {
    const rig = rigRef.current;
    if (rig) {
      const rect = rig.getBoundingClientRect();
      onTriggerBurst(
        rect.left + rect.width * 0.45,
        rect.top + rect.height * 0.35,
        getBurstKind(holidayId)
      );
    }
    setTriggered(true);
    if (triggerTimerRef.current) window.clearTimeout(triggerTimerRef.current);
    triggerTimerRef.current = window.setTimeout(() => setTriggered(false), 500);
  };

  const palette = getHorizonPalette(holidayId, isDark);

  const renderCorner = (mirror: boolean) => {
    switch (holidayId) {
      case 'tet':
        return <TetBranchCorner mirror={mirror} />;
      case 'new-year':
        return <NewYearCorner mirror={mirror} />;
      case 'mid-autumn':
        return <MidAutumnCorner mirror={mirror} />;
      case 'reunification':
      case 'national-day':
        return <NationalSilkCorner mirror={mirror} />;
      case 'halloween':
        return <HalloweenBranchCorner mirror={mirror} />;
      default:
        return <FloralBotanicalCorner variant={holidayId} mirror={mirror} />;
    }
  };

  const renderCompanion = () => {
    switch (holidayId) {
      case 'tet':
        return <TetLuckyCompanion />;
      case 'new-year':
        return <NewYearChampagneCompanion displayYear={displayYear} />;
      case 'mid-autumn':
        return <MidAutumnMoonCompanion />;
      case 'reunification':
      case 'national-day':
        return <NationalCelebrationCompanion isNationalDay={holidayId === 'national-day'} />;
      case 'halloween':
        return <HalloweenPumpkinCompanion />;
      default:
        return <FloralCompanion variant={holidayId} />;
    }
  };

  return (
    <>
      <div ref={cornerLeftRef} className={styles.cornerLeft}>
        {renderCorner(false)}
      </div>
      <div ref={cornerRightRef} className={styles.cornerRight}>
        {renderCorner(true)}
      </div>

      {/* Subtle 2-layer parallax bottom horizon */}
      <div className={styles.horizonWrap} aria-hidden="true">
        <svg ref={horizonBackRef} className={styles.horizonBack} viewBox="0 0 1440 40" preserveAspectRatio="none">
          <path
            d="M0 40 L0 24 Q 180 6, 380 20 T 780 16 T 1180 22 T 1440 14 L1440 40 Z"
            fill={palette.back}
          />
        </svg>
        <svg ref={horizonFrontRef} className={styles.horizonFront} viewBox="0 0 1440 40" preserveAspectRatio="none">
          <path
            d="M0 40 L0 28 Q 220 14, 440 26 T 900 22 T 1280 18 T 1440 26 L1440 40 Z"
            fill={palette.front}
            stroke={palette.stroke}
            strokeWidth="1"
          />
        </svg>
      </div>

      {/* 3D Interactive Companion — click for real physics burst */}
      <div className={styles.companionStage}>
        <div
          ref={rigRef}
          className={`${styles.companion3dRig} ${triggered ? styles.isTriggered : ''}`}
          role="button"
          tabIndex={0}
          onClick={handleInteract}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              handleInteract();
            }
          }}
          aria-label={lang === 'vi' ? 'Tương tác hiệu ứng lễ hội' : 'Interact with seasonal scene'}
        >
          {renderCompanion()}
        </div>
      </div>
    </>
  );
}
