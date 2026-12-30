'use client';

import type { SeasonalHolidayId } from '@/lib/seasonal-themes';
import styles from './seasonal-popup-card.module.css';

interface SeasonalPopupCardProps {
  holidayId: SeasonalHolidayId;
  displayYear: number;
  kicker: string;
  headline: string;
  wish: string;
  senderName: string;
}

function HolidayBackdropArt({
  holidayId,
  displayYear,
}: {
  holidayId: SeasonalHolidayId;
  displayYear: number;
}) {
  switch (holidayId) {
    case 'christmas':
      return (
        <svg className={styles.artSvg} viewBox="0 0 960 540" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <defs>
            <linearGradient id="spXmasBg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#091B2A" />
              <stop offset="50%" stopColor="#102C3D" />
              <stop offset="100%" stopColor="#0E3B2E" />
            </linearGradient>
            <radialGradient id="spXmasGlow" cx="50%" cy="32%" r="55%">
              <stop offset="0%" stopColor="#FDE68A" stopOpacity="0.28" />
              <stop offset="60%" stopColor="#38BDF8" stopOpacity="0.08" />
              <stop offset="100%" stopColor="#091B2A" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="spSnowDrift" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#F8FAFC" stopOpacity="0.92" />
              <stop offset="100%" stopColor="#CBD5E1" stopOpacity="0.96" />
            </linearGradient>
          </defs>
          <rect width="960" height="540" fill="url(#spXmasBg)" />
          <rect width="960" height="540" fill="url(#spXmasGlow)" />
          {/* Distant pine silhouettes */}
          <path d="M0 495 L65 345 L130 495 Z M90 500 L165 375 L240 500 Z M730 500 L805 365 L880 500 Z M825 495 L905 335 L985 495 Z" fill="#0B2E22" opacity="0.72" />
          {/* Snow-covered rolling winter hill */}
          <path d="M0 468 Q 220 420 470 460 T 960 442 L 960 540 L 0 540 Z" fill="url(#spSnowDrift)" opacity="0.22" />
          <path d="M0 496 Q 280 462 560 492 T 960 474 L 960 540 L 0 540 Z" fill="url(#spSnowDrift)" opacity="0.34" />
          {/* Warm tungsten starlight & drifting bokeh snow */}
          {[
            [115, 92, 6, 0.55], [220, 62, 3, 0.7], [340, 118, 8, 0.25], [640, 86, 5, 0.5],
            [780, 124, 9, 0.22], [855, 76, 4, 0.65], [165, 220, 4, 0.45], [810, 240, 5, 0.45],
            [260, 390, 7, 0.22], [710, 385, 6, 0.25], [480, 58, 3.5, 0.75],
          ].map(([cx, cy, r, op], i) => (
            <circle key={i} cx={cx} cy={cy} r={r} fill={i % 3 === 0 ? '#FEF3C7' : '#FFFFFF'} opacity={op} />
          ))}
          {/* Top festive pine corners */}
          <path d="M0 0 L240 0 Q 130 78 0 112 Z" fill="#14532D" opacity="0.58" />
          <path d="M960 0 L720 0 Q 830 78 960 112 Z" fill="#14532D" opacity="0.58" />
          <circle cx="88" cy="48" r="7" fill="#DC2626" />
          <circle cx="102" cy="54" r="6" fill="#EF4444" />
          <circle cx="872" cy="48" r="7" fill="#DC2626" />
          <circle cx="858" cy="54" r="6" fill="#EF4444" />
        </svg>
      );

    case 'tet':
      return (
        <svg className={styles.artSvg} viewBox="0 0 960 540" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <defs>
            <linearGradient id="spTetBg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#6F0C14" />
              <stop offset="50%" stopColor="#991B1B" />
              <stop offset="100%" stopColor="#5C0B10" />
            </linearGradient>
            <radialGradient id="spTetGoldHalo" cx="50%" cy="48%" r="54%">
              <stop offset="0%" stopColor="#FDE047" stopOpacity="0.28" />
              <stop offset="100%" stopColor="#991B1B" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width="960" height="540" fill="url(#spTetBg)" />
          <rect width="960" height="540" fill="url(#spTetGoldHalo)" />
          {/* Ornamental double gold frame */}
          <rect x="22" y="22" width="916" height="496" rx="18" fill="none" stroke="#FACC15" strokeWidth="1.4" opacity="0.45" />
          <rect x="32" y="32" width="896" height="476" rx="12" fill="none" stroke="#FDE047" strokeWidth="0.8" opacity="0.28" />
          {/* Left Hoa Đào branch & Right Hoa Mai branch */}
          <path d="M0 84 C 110 92, 195 148, 255 215" stroke="#451A03" strokeWidth="6" strokeLinecap="round" opacity="0.65" />
          <path d="M960 84 C 850 92, 765 148, 705 215" stroke="#451A03" strokeWidth="6" strokeLinecap="round" opacity="0.65" />
          {[
            [92, 108, '#FDA4AF'], [164, 146, '#FB7185'], [212, 196, '#FECDD3'], [64, 178, '#FB7185'],
            [868, 108, '#FACC15'], [796, 146, '#FDE047'], [748, 196, '#FBBF24'], [896, 178, '#FACC15'],
          ].map(([cx, cy, color], idx) => (
            <g key={idx} transform={`translate(${cx}, ${cy})`}>
              {[0, 72, 144, 216, 288].map((deg) => (
                <ellipse key={deg} cx="0" cy="-11" rx="7" ry="10.5" fill={String(color)} opacity="0.88" transform={`rotate(${deg})`} />
              ))}
              <circle cx="0" cy="0" r="4.5" fill="#FEF08A" />
            </g>
          ))}
          {/* Swaying palace lanterns in top corners */}
          {[112, 848].map((lx, idx) => (
            <g key={idx} transform={`translate(${lx}, 26)`} opacity="0.88">
              <line x1="0" y1="0" x2="0" y2="26" stroke="#FACC15" strokeWidth="2" />
              <ellipse cx="0" cy="52" rx="22" ry="24" fill="#DC2626" stroke="#FACC15" strokeWidth="1.6" />
              <rect x="-6" y="46" width="12" height="12" transform="rotate(45 0 52)" fill="#FDE047" />
              <line x1="0" y1="76" x2="0" y2="110" stroke="#FACC15" strokeWidth="2.2" />
            </g>
          ))}
          {/* Subtle golden clouds along bottom */}
          <path d="M0 476 Q 160 442 320 472 T 640 468 T 960 456 L 960 540 L 0 540 Z" fill="#FACC15" opacity="0.1" />
        </svg>
      );

    case 'new-year':
      return (
        <svg className={styles.artSvg} viewBox="0 0 960 540" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <defs>
            <linearGradient id="spNyBg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#080F24" />
              <stop offset="50%" stopColor="#132245" />
              <stop offset="100%" stopColor="#1E1B4B" />
            </linearGradient>
            <radialGradient id="spNyBurst" cx="50%" cy="46%" r="55%">
              <stop offset="0%" stopColor="#FBBF24" stopOpacity="0.28" />
              <stop offset="100%" stopColor="#080F24" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width="960" height="540" fill="url(#spNyBg)" />
          <rect width="960" height="540" fill="url(#spNyBurst)" />
          {/* Subtle oversized watermark year */}
          <text
            x="480"
            y="340"
            textAnchor="middle"
            fill="#FDE047"
            opacity="0.08"
            fontSize="240"
            fontWeight="900"
            letterSpacing="12"
          >
            {displayYear}
          </text>
          {/* Radial golden firework bursts left & right */}
          {[
            [168, 138, '#FDE047', 68],
            [795, 132, '#38BDF8', 74],
            [745, 395, '#F472B6', 54],
            [205, 412, '#FBBF24', 52],
          ].map(([cx, cy, col, len], bIdx) => (
            <g key={bIdx} transform={`translate(${cx}, ${cy})`} opacity="0.72">
              {Array.from({ length: 14 }, (_, ray) => {
                const a = (ray * Math.PI * 2) / 14;
                return (
                  <line
                    key={ray}
                    x1={Math.cos(a) * 10}
                    y1={Math.sin(a) * 10}
                    x2={Math.cos(a) * Number(len)}
                    y2={Math.sin(a) * Number(len)}
                    stroke={String(col)}
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                );
              })}
              <circle cx="0" cy="0" r="5" fill="#FFFBEB" />
            </g>
          ))}
        </svg>
      );

    case 'mid-autumn':
      return (
        <svg className={styles.artSvg} viewBox="0 0 960 540" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <defs>
            <linearGradient id="spMaBg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#0F1733" />
              <stop offset="55%" stopColor="#1D2654" />
              <stop offset="100%" stopColor="#3B2314" />
            </linearGradient>
            <radialGradient id="spMaMoon" cx="35%" cy="35%" r="70%">
              <stop offset="0%" stopColor="#FFFBEB" />
              <stop offset="60%" stopColor="#FDE047" />
              <stop offset="100%" stopColor="#D97706" />
            </radialGradient>
          </defs>
          <rect width="960" height="540" fill="url(#spMaBg)" />
          <circle cx="775" cy="128" r="118" fill="#FDE047" opacity="0.12" />
          <circle cx="775" cy="128" r="76" fill="url(#spMaMoon)" opacity="0.9" />
          <path d="M620 184 Q 710 154 795 178 Q 860 162 930 192 L 930 206 L 620 206 Z" fill="#FEF3C7" opacity="0.22" />
          {/* Rising glowing sky lanterns */}
          {[
            [118, 165, 1], [190, 320, 0.72], [820, 360, 0.85], [140, 420, 0.65],
          ].map(([x, y, s], i) => (
            <g key={i} transform={`translate(${x}, ${y}) scale(${s})`} opacity="0.78">
              <circle cx="0" cy="0" r="34" fill="#F59E0B" opacity="0.22" />
              <rect x="-14" y="-20" width="28" height="34" rx="9" fill="#F59E0B" />
              <circle cx="0" cy="4" r="6" fill="#FFFBEB" />
            </g>
          ))}
        </svg>
      );

    case 'reunification':
    case 'national-day':
      return (
        <svg className={styles.artSvg} viewBox="0 0 960 540" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <defs>
            <linearGradient id="spVnBg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#7F1D1D" />
              <stop offset="50%" stopColor="#B91C1C" />
              <stop offset="100%" stopColor="#7C1D1D" />
            </linearGradient>
          </defs>
          <rect width="960" height="540" fill="url(#spVnBg)" />
          <polygon
            points="480,76 520,196 646,196 544,270 582,390 480,316 378,390 416,270 314,196 440,196"
            fill="#FACC15"
            opacity="0.14"
          />
          <rect x="24" y="24" width="912" height="492" rx="16" fill="none" stroke="#FDE047" strokeWidth="1.2" opacity="0.38" />
          <path d="M0 440 Q 240 390 480 436 T 960 418 L 960 540 L 0 540 Z" fill="#FACC15" opacity="0.1" />
        </svg>
      );

    case 'halloween':
      return (
        <svg className={styles.artSvg} viewBox="0 0 960 540" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <defs>
            <linearGradient id="spHwBg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#160E29" />
              <stop offset="55%" stopColor="#2A163D" />
              <stop offset="100%" stopColor="#431407" />
            </linearGradient>
          </defs>
          <rect width="960" height="540" fill="url(#spHwBg)" />
          <circle cx="805" cy="118" r="68" fill="#FDBA74" opacity="0.82" />
          <circle cx="805" cy="118" r="110" fill="#FB923C" opacity="0.16" />
          <path d="M0 458 Q 220 412 460 456 T 960 436 L 960 540 L 0 540 Z" fill="#0F091A" opacity="0.75" />
          {/* Warm candle glow at bottom */}
          <circle cx="150" cy="445" r="76" fill="#F97316" opacity="0.22" />
          <circle cx="820" cy="450" r="68" fill="#EA580C" opacity="0.2" />
        </svg>
      );

    default:
      // Valentine, 8/3, 20/10
      return (
        <svg className={styles.artSvg} viewBox="0 0 960 540" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <defs>
            <linearGradient id="spFlBg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor={holidayId === 'valentine' ? '#7F1031' : '#7A164B'} />
              <stop offset="52%" stopColor={holidayId === 'valentine' ? '#BE123C' : '#BE185D'} />
              <stop offset="100%" stopColor={holidayId === 'vietnamese-women' ? '#115E59' : '#831843'} />
            </linearGradient>
          </defs>
          <rect width="960" height="540" fill="url(#spFlBg)" />
          <circle cx="140" cy="110" r="130" fill="#FDA4AF" opacity="0.14" />
          <circle cx="830" cy="430" r="160" fill="#FDE68A" opacity="0.12" />
          <rect x="22" y="22" width="916" height="496" rx="18" fill="none" stroke="rgba(255,255,255,0.28)" strokeWidth="1.2" />
        </svg>
      );
  }
}

export function SeasonalPopupCard({
  holidayId,
  displayYear,
  kicker,
  headline,
  wish,
  senderName,
}: SeasonalPopupCardProps) {
  return (
    <div className={styles.card} data-holiday={holidayId}>
      <HolidayBackdropArt holidayId={holidayId} displayYear={displayYear} />
      <div className={styles.content}>
        <span className={styles.kicker}>{kicker}</span>
        <h3 className={styles.headline}>{headline}</h3>
        <p className={styles.wish}>{wish}</p>
        <div className={styles.signature}>
          <span className={styles.sigLine} aria-hidden="true" />
          <span>{senderName}</span>
          <span className={styles.sigLine} aria-hidden="true" />
        </div>
      </div>
    </div>
  );
}
