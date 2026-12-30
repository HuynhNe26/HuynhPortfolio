'use client';

import { useEffect, useRef, useState } from 'react';
import styles from './christmas-winter-scene.module.css';

interface ChristmasWinterSceneProps {
  lang: 'vi' | 'en';
  isDark: boolean;
  displayYear: number;
  onTossSnowball: (originX: number, originY: number) => void;
}

function PineBoughSvg({ mirror = false }: { mirror?: boolean }) {
  return (
    <svg
      viewBox="0 0 220 110"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      style={mirror ? { transform: 'scaleX(-1)' } : undefined}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`pineDark-${mirror ? 'r' : 'l'}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#0F3D24" />
          <stop offset="100%" stopColor="#1E5B3A" />
        </linearGradient>
        <linearGradient id={`pineMid-${mirror ? 'r' : 'l'}`} x1="0" y1="0" x2="1" y2="0.8">
          <stop offset="0%" stopColor="#166534" />
          <stop offset="100%" stopColor="#2E7D4F" />
        </linearGradient>
        <radialGradient id={`warmGlow-${mirror ? 'r' : 'l'}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFFBEB" stopOpacity="1" />
          <stop offset="35%" stopColor="#FDE68A" stopOpacity="0.85" />
          <stop offset="70%" stopColor="#F59E0B" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`berry-${mirror ? 'r' : 'l'}`} cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#FCA5A5" />
          <stop offset="45%" stopColor="#DC2626" />
          <stop offset="100%" stopColor="#7F1D1D" />
        </radialGradient>
      </defs>

      {/* Main woody branch */}
      <path d="M-8 6 C 48 16, 118 28, 198 14" stroke="#3F2B1D" strokeWidth="4.2" strokeLinecap="round" />
      <path d="M18 14 C 52 38, 88 54, 132 58" stroke="#3F2B1D" strokeWidth="3.2" strokeLinecap="round" />

      {/* Layered evergreen pine needles — back */}
      <g stroke={`url(#pineDark-${mirror ? 'r' : 'l'})`} strokeWidth="3.1" strokeLinecap="round">
        <path d="M8 10 L -2 38 M20 13 L 10 42 M34 15 L 26 46 M48 18 L 42 48 M64 20 L 58 50 M82 22 L 78 52 M100 22 L 96 48 M118 21 L 116 46 M136 20 L 136 42 M154 18 L 158 38 M172 16 L 180 34" />
        <path d="M26 20 L 4 46 M42 28 L 24 56 M58 36 L 44 64 M76 44 L 66 72 M94 50 L 88 76 M112 54 L 112 76" />
      </g>

      {/* Layered evergreen pine needles — front highlight */}
      <g stroke={`url(#pineMid-${mirror ? 'r' : 'l'})`} strokeWidth="2.4" strokeLinecap="round">
        <path d="M14 11 L 6 33 M28 14 L 22 36 M44 17 L 39 40 M60 19 L 57 42 M76 21 L 75 44 M94 22 L 94 42 M112 21 L 115 39 M130 20 L 136 36 M148 18 L 156 32 M166 16 L 176 28" />
        <path d="M32 24 L 16 46 M50 32 L 38 56 M68 40 L 60 64 M86 48 L 82 68 M104 53 L 104 70" />
      </g>

      {/* Natural snow dusting resting on top of pine needles */}
      <g fill="#F8FAFC" opacity="0.88">
        <ellipse cx="26" cy="14" rx="14" ry="3.5" transform="rotate(10 26 14)" />
        <ellipse cx="64" cy="20" rx="18" ry="3.6" transform="rotate(5 64 20)" />
        <ellipse cx="110" cy="21" rx="17" ry="3.2" transform="rotate(-3 110 21)" />
        <ellipse cx="154" cy="17" rx="15" ry="2.8" transform="rotate(-8 154 17)" />
        <ellipse cx="52" cy="36" rx="12" ry="2.8" transform="rotate(24 52 36)" />
        <ellipse cx="90" cy="50" rx="11" ry="2.5" transform="rotate(16 90 50)" />
      </g>

      {/* Natural pinecone */}
      <g transform="translate(38, 30) rotate(-18)">
        <ellipse cx="0" cy="8" rx="7.5" ry="10.5" fill="#5C3A21" />
        <path d="M-6 4 Q0 8 6 4 M-7 9 Q0 13 7 9 M-5 14 Q0 17 5 14" stroke="#855834" strokeWidth="1.6" fill="none" />
        <ellipse cx="-1" cy="2" rx="4.5" ry="2" fill="#F8FAFC" opacity="0.85" />
      </g>

      {/* Holly berries cluster */}
      <g>
        <circle cx="84" cy="32" r="4.5" fill={`url(#berry-${mirror ? 'r' : 'l'})`} />
        <circle cx="92" cy="36" r="4.2" fill={`url(#berry-${mirror ? 'r' : 'l'})`} />
        <circle cx="83" cy="40" r="4.1" fill={`url(#berry-${mirror ? 'r' : 'l'})`} />
        <circle cx="82.5" cy="30.5" r="1.2" fill="#FFFFFF" opacity="0.7" />
        <circle cx="90.5" cy="34.5" r="1.1" fill="#FFFFFF" opacity="0.7" />
      </g>

      {/* Delicate warm tungsten-gold fairy wire & bulbs */}
      <path d="M12 22 Q 66 54 128 36 T 192 26" stroke="#475569" strokeWidth="1" opacity="0.55" fill="none" />
      <g className={styles.warmBulbGlow}>
        <circle cx="52" cy="43" r="13" fill={`url(#warmGlow-${mirror ? 'r' : 'l'})`} />
        <ellipse cx="52" cy="43" rx="3" ry="4.2" fill="#FFFBEB" />
      </g>
      <g className={styles.warmBulbGlowAlt}>
        <circle cx="118" cy="38" r="14" fill={`url(#warmGlow-${mirror ? 'r' : 'l'})`} />
        <ellipse cx="118" cy="38" rx="3.2" ry="4.4" fill="#FEF3C7" />
      </g>
      <g className={styles.warmBulbGlow}>
        <circle cx="174" cy="28" r="11" fill={`url(#warmGlow-${mirror ? 'r' : 'l'})`} />
        <ellipse cx="174" cy="28" rx="2.6" ry="3.8" fill="#FFFBEB" />
      </g>
    </svg>
  );
}

export function ChristmasWinterScene({
  lang,
  isDark,
  displayYear,
  onTossSnowball,
}: ChristmasWinterSceneProps) {
  const [throwing, setThrowing] = useState(false);
  const [windy, setWindy] = useState(false);

  const rigRef = useRef<HTMLDivElement | null>(null);
  const driftBackRef = useRef<SVGSVGElement | null>(null);
  const driftFrontRef = useRef<SVGSVGElement | null>(null);
  const pineLeftRef = useRef<HTMLDivElement | null>(null);
  const pineRightRef = useRef<HTMLDivElement | null>(null);
  const leftPupilRef = useRef<SVGCircleElement | null>(null);
  const rightPupilRef = useRef<SVGCircleElement | null>(null);
  const throwTimerRef = useRef<number | null>(null);
  const windTimerRef = useRef<number | null>(null);

  // 3D scroll parallax + smooth inertial tilt + eye tracking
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

      // Clamp inertial tilt so fast scrolls create lively 3D sway
      const clampedDelta = Math.max(-45, Math.min(45, delta));
      targetTiltX = clampedDelta * 0.32;
      targetTiltY = Math.sin(y * 0.008) * 10 - clampedDelta * 0.2;
      targetBob = Math.min(7, Math.abs(clampedDelta) * 0.14);

      if (Math.abs(clampedDelta) > 12) {
        setWindy(true);
        if (windTimerRef.current) window.clearTimeout(windTimerRef.current);
        windTimerRef.current = window.setTimeout(() => setWindy(false), 650);
      }

      // Layered snowdrift parallax
      const shiftBack = ((y * 0.06) % 60) - 30;
      const shiftFront = -((y * 0.12) % 80) + 40;
      if (driftBackRef.current) {
        driftBackRef.current.style.transform = `translate3d(${shiftBack.toFixed(1)}px, 0, 0)`;
      }
      if (driftFrontRef.current) {
        driftFrontRef.current.style.transform = `translate3d(${shiftFront.toFixed(1)}px, 0, 0)`;
      }

      // Pine boughs subtle wind sway on scroll
      const pineAngle = Math.max(-4, Math.min(4, clampedDelta * 0.08));
      if (pineLeftRef.current) {
        pineLeftRef.current.style.transform = `rotate(${pineAngle.toFixed(2)}deg)`;
      }
      if (pineRightRef.current) {
        pineRightRef.current.style.transform = `rotate(${(-pineAngle).toFixed(2)}deg)`;
      }
    };

    const handleMouseMove = (e: MouseEvent) => {
      const rig = rigRef.current;
      if (!rig) return;
      const rect = rig.getBoundingClientRect();
      const cx = rect.left + rect.width * 0.52;
      const cy = rect.top + rect.height * 0.34;
      const dx = e.clientX - cx;
      const dy = e.clientY - cy;
      const dist = Math.hypot(dx, dy) || 1;

      // Subtle eye tracking
      const eyeOffsetX = Math.max(-1.9, Math.min(1.9, (dx / dist) * 1.9));
      const eyeOffsetY = Math.max(-1.4, Math.min(1.4, (dy / dist) * 1.4));
      if (leftPupilRef.current) {
        leftPupilRef.current.setAttribute('cx', (69.5 + eyeOffsetX).toFixed(2));
        leftPupilRef.current.setAttribute('cy', (55.5 + eyeOffsetY).toFixed(2));
      }
      if (rightPupilRef.current) {
        rightPupilRef.current.setAttribute('cx', (83.5 + eyeOffsetX).toFixed(2));
        rightPupilRef.current.setAttribute('cy', (55.5 + eyeOffsetY).toFixed(2));
      }

      // Subtle 3D lean toward cursor when cursor is near bottom-right
      if (dist < 380) {
        const proximity = 1 - dist / 380;
        targetTiltY = Math.max(-14, Math.min(14, (dx / 160) * 11 * proximity));
        targetTiltX = Math.max(-10, Math.min(10, -(dy / 160) * 8 * proximity));
      }
    };

    const tick = () => {
      // Smooth spring decay back to neutral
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
      if (windTimerRef.current) window.clearTimeout(windTimerRef.current);
      if (throwTimerRef.current) window.clearTimeout(throwTimerRef.current);
    };
  }, []);

  const handleSnowmanClick = () => {
    const rig = rigRef.current;
    if (rig) {
      const rect = rig.getBoundingClientRect();
      onTossSnowball(rect.left + rect.width * 0.28, rect.top + rect.height * 0.56);
    }
    setThrowing(true);
    if (throwTimerRef.current) window.clearTimeout(throwTimerRef.current);
    throwTimerRef.current = window.setTimeout(() => setThrowing(false), 520);
  };

  const driftBackColor = isDark ? 'rgba(148, 163, 184, 0.22)' : 'rgba(203, 213, 225, 0.55)';
  const driftFrontColor = isDark ? 'rgba(226, 232, 240, 0.16)' : 'rgba(241, 245, 249, 0.92)';
  const driftStrokeColor = isDark ? 'rgba(226, 232, 240, 0.24)' : 'rgba(148, 163, 184, 0.35)';

  return (
    <>
      {/* Realistic frosted pine boughs with warm tungsten bulbs at top corners */}
      <div ref={pineLeftRef} className={styles.pineCornerLeft}>
        <PineBoughSvg />
      </div>
      <div ref={pineRightRef} className={styles.pineCornerRight}>
        <PineBoughSvg mirror />
      </div>

      {/* Layered 3D parallax snowdrift along bottom viewport edge */}
      <div className={styles.snowdriftWrap} aria-hidden="true">
        <svg
          ref={driftBackRef}
          className={styles.snowdriftBack}
          viewBox="0 0 1440 44"
          preserveAspectRatio="none"
        >
          <path
            d="M0 44 L0 26 Q 160 6, 360 22 T 760 18 T 1160 24 T 1440 16 L1440 44 Z"
            fill={driftBackColor}
          />
        </svg>
        <svg
          ref={driftFrontRef}
          className={styles.snowdriftFront}
          viewBox="0 0 1440 44"
          preserveAspectRatio="none"
        >
          <path
            d="M0 44 L0 30 Q 210 14, 430 28 T 880 24 T 1260 20 T 1440 28 L1440 44 Z"
            fill={driftFrontColor}
            stroke={driftStrokeColor}
            strokeWidth="1"
          />
        </svg>
      </div>

      {/* Handcrafted 3D-interactive Snowman & clickable Snowball Pile */}
      <div className={styles.snowmanStage}>
        <div
          ref={rigRef}
          className={`${styles.snowman3dRig} ${throwing ? styles.isThrowing : ''} ${windy ? styles.windy : ''}`}
          role="button"
          tabIndex={0}
          onClick={handleSnowmanClick}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              handleSnowmanClick();
            }
          }}
          aria-label={
            lang === 'vi'
              ? `Người tuyết Giáng Sinh ${displayYear} — Bấm để ném cục tuyết`
              : `Christmas Snowman ${displayYear} — Click to toss a snowball`
          }
        >
          <svg
            className={styles.snowmanSvg}
            viewBox="0 0 165 178"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <defs>
              {/* True 3D spherical snow shading with cool ice-blue underside */}
              <radialGradient id="snowSphereMain" cx="34%" cy="28%" r="72%">
                <stop offset="0%" stopColor="#FFFFFF" />
                <stop offset="56%" stopColor="#F1F5F9" />
                <stop offset="84%" stopColor="#CBD5E1" />
                <stop offset="100%" stopColor="#94A3B8" />
              </radialGradient>
              <radialGradient id="snowSphereSmall" cx="32%" cy="26%" r="74%">
                <stop offset="0%" stopColor="#FFFFFF" />
                <stop offset="60%" stopColor="#E2E8F0" />
                <stop offset="100%" stopColor="#94A3B8" />
              </radialGradient>
              <radialGradient id="snowMoundGrad" cx="50%" cy="20%" r="75%">
                <stop offset="0%" stopColor="#FFFFFF" />
                <stop offset="65%" stopColor="#E2E8F0" />
                <stop offset="100%" stopColor="#CBD5E1" />
              </radialGradient>
              <linearGradient id="scarfRed" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#DC2626" />
                <stop offset="55%" stopColor="#B91C1C" />
                <stop offset="100%" stopColor="#7F1D1D" />
              </linearGradient>
              <linearGradient id="carrotGrad" x1="0" y1="0" x2="1" y2="0.4">
                <stop offset="0%" stopColor="#FB923C" />
                <stop offset="55%" stopColor="#EA580C" />
                <stop offset="100%" stopColor="#9A3412" />
              </linearGradient>
              <linearGradient id="hatVelvet" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#334155" />
                <stop offset="50%" stopColor="#1E293B" />
                <stop offset="100%" stopColor="#0F172A" />
              </linearGradient>
            </defs>

            {/* Soft snowbank mound beneath snowman */}
            <ellipse cx="82" cy="166" rx="72" ry="13" fill="url(#snowMoundGrad)" stroke="rgba(148,163,184,0.45)" strokeWidth="1" />
            {/* Cast shadow under snowman */}
            <ellipse cx="86" cy="161" rx="38" ry="7" fill="rgba(15, 23, 42, 0.14)" />

            {/* Left twig arm */}
            <g stroke="#5C3A21" strokeLinecap="round">
              <path d="M56 96 L 26 84" strokeWidth="3.4" />
              <path d="M36 88 L 28 77" strokeWidth="2.2" />
              <path d="M34 87 L 23 92" strokeWidth="2" />
            </g>

            {/* Right twig arm (waves on hover & tosses snowball) */}
            <g className={styles.armRight} stroke="#5C3A21" strokeLinecap="round">
              <path d="M104 95 L 136 78" strokeWidth="3.4" />
              <path d="M124 84 L 132 71" strokeWidth="2.2" />
              <path d="M126 83 L 139 85" strokeWidth="2" />
            </g>

            {/* Bottom snowball */}
            <circle cx="80" cy="133" r="30" fill="url(#snowSphereMain)" stroke="rgba(148,163,184,0.45)" strokeWidth="1" />
            {/* Middle torso snowball */}
            <circle cx="80" cy="94" r="23" fill="url(#snowSphereMain)" stroke="rgba(148,163,184,0.42)" strokeWidth="1" />
            {/* Subtle shadow cast by scarf onto torso */}
            <ellipse cx="80" cy="78" rx="17" ry="4.5" fill="rgba(15, 23, 42, 0.12)" />

            {/* Charcoal coat buttons */}
            <circle cx="80" cy="91" r="2.7" fill="#1E293B" />
            <circle cx="79.2" cy="90.2" r="0.8" fill="#64748B" />
            <circle cx="80" cy="103" r="2.9" fill="#1E293B" />
            <circle cx="79.2" cy="102.2" r="0.8" fill="#64748B" />
            <circle cx="80" cy="121" r="3.1" fill="#1E293B" />
            <circle cx="79.1" cy="120.1" r="0.9" fill="#64748B" />

            {/* Head snowball */}
            <circle cx="79" cy="59" r="18.5" fill="url(#snowSphereMain)" stroke="rgba(148,163,184,0.4)" strokeWidth="1" />

            {/* Warm rosy winter cheeks */}
            <ellipse cx="67.5" cy="63" rx="3.8" ry="2.2" fill="#FB7185" opacity="0.34" />
            <ellipse cx="90.5" cy="63" rx="3.8" ry="2.2" fill="#FB7185" opacity="0.34" />

            {/* Coal eyes with real cursor-tracking pupils */}
            <circle cx="70" cy="56" r="2.6" fill="#0F172A" />
            <circle ref={leftPupilRef} cx="69.5" cy="55.5" r="0.95" fill="#F8FAFC" />
            <circle cx="84" cy="56" r="2.6" fill="#0F172A" />
            <circle ref={rightPupilRef} cx="83.5" cy="55.5" r="0.95" fill="#F8FAFC" />

            {/* Sculpted 3D carrot nose + soft shadow */}
            <path d="M78 62.5 L 95 65.5 L 78 65.5 Z" fill="rgba(15,23,42,0.14)" />
            <path d="M77.5 58.2 Q 76 60.8 77.8 63.2 L 96.5 62.6 Q 97.6 61.5 96.3 60.6 Z" fill="url(#carrotGrad)" />
            <path d="M82 59.8 L 82.4 62.6 M87 60.4 L 87.2 62.4" stroke="#C2410C" strokeWidth="0.8" opacity="0.65" />

            {/* Pebble smile */}
            <circle cx="71.5" cy="67" r="1.25" fill="#1E293B" />
            <circle cx="75" cy="69" r="1.25" fill="#1E293B" />
            <circle cx="79.2" cy="69.6" r="1.25" fill="#1E293B" />
            <circle cx="83.2" cy="68.8" r="1.25" fill="#1E293B" />
            <circle cx="86.5" cy="66.8" r="1.25" fill="#1E293B" />

            {/* Cozy knitted crimson scarf with animated breeze tail */}
            <g className={styles.scarfTail}>
              <path
                d="M86 76 C 95 82, 102 93, 98 106 L 87 104 C 90 94, 86 85, 80 80 Z"
                fill="url(#scarfRed)"
              />
              <path d="M88.5 99 L 97 100.5 M89.5 94 L 97.5 95.5" stroke="#FEF3C7" strokeWidth="1.5" opacity="0.85" />
              <path d="M88 104 L 87 109 M91 104.5 L 90.5 110 M94 105 L 94 110 M97 105.5 L 97.5 110" stroke="#B91C1C" strokeWidth="1.3" strokeLinecap="round" />
            </g>
            <path
              d="M62 72.5 Q 80 80.5 96 72.5 Q 98 76.5 95 79.5 Q 80 86.5 63 79.5 Q 60 76.5 62 72.5 Z"
              fill="url(#scarfRed)"
            />
            <path d="M68 75.5 L 67 80.5 M76 77.5 L 76 82.5 M84 77.5 L 85 82.5 M91 75.5 L 92 80" stroke="#FEF3C7" strokeWidth="1.3" opacity="0.7" />

            {/* Handcrafted velvet top hat with crimson ribbon & holly sprig */}
            <g className={styles.snowmanHat}>
              <ellipse cx="78" cy="43.5" rx="23" ry="4.5" fill="#0F172A" />
              <path d="M63 43 L 65.5 20 Q 78 16.5 90.5 20 L 93 43 Z" fill="url(#hatVelvet)" />
              {/* Hat band */}
              <path d="M63.8 36.5 Q 78 40 92.2 36.5 L 92.8 42 Q 78 45.5 63.2 42 Z" fill="#B91C1C" />
              {/* Soft snow cap resting on hat top */}
              <path d="M65.5 20 Q 78 15 90.5 20 Q 86 23.5 78 22.5 Q 70 23.5 65.5 20 Z" fill="#F8FAFC" opacity="0.92" />
              {/* Tiny holly leaves & berries on hat band */}
              <path d="M87 38 Q 94 33 97 38 Q 92 41 87 38 Z" fill="#15803D" />
              <circle cx="88" cy="39" r="2.1" fill="#EF4444" />
              <circle cx="91" cy="40.2" r="1.9" fill="#DC2626" />
            </g>

            {/* Stacked tactile snowball pile (cục tuyết!) beside the snowman */}
            <g className={styles.snowballPile}>
              <ellipse cx="32" cy="160" rx="18" ry="4.2" fill="rgba(15,23,42,0.12)" />
              <circle cx="24" cy="153" r="9.2" fill="url(#snowSphereSmall)" stroke="rgba(148,163,184,0.45)" strokeWidth="0.9" />
              <circle cx="40" cy="154" r="8.6" fill="url(#snowSphereSmall)" stroke="rgba(148,163,184,0.45)" strokeWidth="0.9" />
              <circle cx="32" cy="144.5" r="8.2" fill="url(#snowSphereSmall)" stroke="rgba(148,163,184,0.45)" strokeWidth="0.9" />
            </g>
          </svg>
        </div>
      </div>
    </>
  );
}
