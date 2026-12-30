'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { useLanguage } from '@/context/language-context';
import { useTheme } from '@/context/theme-context';
import {
  DEFAULT_SEASONAL_CONFIG,
  resolveActiveHoliday,
  type SeasonalConfig,
  type SeasonalParticleKind,
} from '@/lib/seasonal-themes';
import { ChristmasWinterScene } from './christmas-winter-scene';
import { SeasonalInteractiveScene, type InteractiveBurstKind } from './seasonal-scenes';
import { CustomEffectsOverlay } from './custom-effects-overlay';
import { INTRO_COMPLETE_EVENT, shouldWaitForIntro } from '@/lib/intro-badge-state';
import styles from './seasonal-atmosphere.module.css';

interface Particle {
  x: number;
  y: number;
  depth: number;
  size: number;
  speedY: number;
  speedX: number;
  vx: number;
  vy: number;
  driftPhase: number;
  driftAmp: number;
  rotation: number;
  rotationSpeed: number;
  opacity: number;
  color: string;
  isBokeh: boolean;
}

interface SnowballProjectile {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  life: number;
  maxLife: number;
  spin: number;
}

interface FireworkShell {
  x: number;
  y: number;
  vx: number;
  vy: number;
  targetY: number;
  colors: string[];
  starMode: boolean;
}

interface FloatingLantern {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  phase: number;
  alpha: number;
}

interface BurstEffectParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  decay: number;
  gravity: number;
  rotation: number;
  rotationSpeed: number;
  color: string;
  shape: 'dot' | 'coin' | 'petal' | 'star' | 'leaf' | 'bat';
}

function createParticle(
  w: number,
  h: number,
  kind: SeasonalParticleKind,
  colors: string[],
  randomY: boolean
): Particle {
  const color = colors[Math.floor(Math.random() * colors.length)] || '#FFFFFF';
  const rising = kind === 'lantern-sparks';
  const roll = Math.random();
  const depth =
    roll < 0.46
      ? 0.3 + Math.random() * 0.25
      : roll < 0.85
        ? 0.58 + Math.random() * 0.24
        : 0.85 + Math.random() * 0.15;
  const y = randomY ? Math.random() * h : rising ? h + 28 : -28;

  if (kind === 'snow') {
    const isBokeh = depth > 0.84;
    return {
      x: Math.random() * w,
      y,
      depth,
      size: isBokeh ? 7 + Math.random() * 6 : 1.6 + depth * 4.4,
      speedY: (0.35 + Math.random() * 0.75) * (0.45 + depth * 0.9),
      speedX: (Math.random() - 0.5) * 0.35 * depth,
      vx: 0,
      vy: 0,
      driftPhase: Math.random() * Math.PI * 2,
      driftAmp: (0.28 + Math.random() * 0.55) * depth,
      rotation: Math.random() * Math.PI * 2,
      rotationSpeed: (Math.random() - 0.5) * 0.014,
      opacity: isBokeh ? 0.28 + Math.random() * 0.24 : 0.32 + depth * 0.52,
      color,
      isBokeh,
    };
  }

  if (kind === 'blossom' || kind === 'petals' || kind === 'hearts' || kind === 'autumn-leaves') {
    return {
      x: Math.random() * w,
      y,
      depth,
      size: 3.8 + depth * 5.6,
      speedY: (0.42 + Math.random() * 0.72) * (0.48 + depth * 0.85),
      speedX: (Math.random() - 0.5) * 0.55 * depth,
      vx: 0,
      vy: 0,
      driftPhase: Math.random() * Math.PI * 2,
      driftAmp: (0.45 + Math.random() * 0.82) * depth,
      rotation: Math.random() * Math.PI * 2,
      rotationSpeed: (Math.random() - 0.5) * 0.032,
      opacity: 0.36 + depth * 0.48,
      color,
      isBokeh: depth > 0.88,
    };
  }

  if (kind === 'confetti') {
    return {
      x: Math.random() * w,
      y,
      depth,
      size: 3.2 + depth * 4.8,
      speedY: (0.55 + Math.random() * 0.9) * (0.48 + depth * 0.85),
      speedX: (Math.random() - 0.5) * 0.5 * depth,
      vx: 0,
      vy: 0,
      driftPhase: Math.random() * Math.PI * 2,
      driftAmp: (0.42 + Math.random() * 0.7) * depth,
      rotation: Math.random() * Math.PI * 2,
      rotationSpeed: (Math.random() - 0.5) * 0.07,
      opacity: 0.38 + depth * 0.46,
      color,
      isBokeh: false,
    };
  }

  if (rising) {
    return {
      x: Math.random() * w,
      y,
      depth,
      size: 2.6 + depth * 5.2,
      speedY: -(0.28 + Math.random() * 0.55) * (0.5 + depth * 0.8),
      speedX: (Math.random() - 0.5) * 0.28 * depth,
      vx: 0,
      vy: 0,
      driftPhase: Math.random() * Math.PI * 2,
      driftAmp: (0.3 + Math.random() * 0.5) * depth,
      rotation: 0,
      rotationSpeed: 0,
      opacity: 0.35 + depth * 0.5,
      color,
      isBokeh: depth > 0.78,
    };
  }

  // stars
  return {
    x: Math.random() * w,
    y,
    depth,
    size: 3 + depth * 4.5,
    speedY: (0.35 + Math.random() * 0.68) * (0.5 + depth * 0.8),
    speedX: (Math.random() - 0.5) * 0.35 * depth,
    vx: 0,
    vy: 0,
    driftPhase: Math.random() * Math.PI * 2,
    driftAmp: (0.3 + Math.random() * 0.55) * depth,
    rotation: Math.random() * Math.PI * 2,
    rotationSpeed: (Math.random() - 0.5) * 0.025,
    opacity: 0.36 + depth * 0.48,
    color,
    isBokeh: false,
  };
}

function drawStar(ctx: CanvasRenderingContext2D, r: number) {
  ctx.beginPath();
  for (let i = 0; i < 5; i++) {
    const a = (i * 4 * Math.PI) / 5 - Math.PI / 2;
    const x = Math.cos(a) * r;
    const y = Math.sin(a) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fill();
}

function drawRealisticSnow(ctx: CanvasRenderingContext2D, p: Particle, isDark: boolean) {
  if (p.isBokeh) {
    const grad = ctx.createRadialGradient(0, 0, p.size * 0.1, 0, 0, p.size);
    if (isDark) {
      grad.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
      grad.addColorStop(0.55, 'rgba(224, 242, 254, 0.45)');
      grad.addColorStop(1, 'rgba(224, 242, 254, 0)');
    } else {
      grad.addColorStop(0, 'rgba(255, 255, 255, 0.96)');
      grad.addColorStop(0.55, 'rgba(148, 163, 184, 0.32)');
      grad.addColorStop(1, 'rgba(148, 163, 184, 0)');
    }
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, 0, p.size, 0, Math.PI * 2);
    ctx.fill();
    return;
  }

  if (p.size > 3.6) {
    ctx.lineWidth = 0.95;
    ctx.lineCap = 'round';
    ctx.strokeStyle = isDark ? 'rgba(240, 249, 255, 0.92)' : 'rgba(100, 116, 139, 0.48)';
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      const tipX = Math.cos(a) * p.size * 1.15;
      const tipY = Math.sin(a) * p.size * 1.15;
      ctx.moveTo(0, 0);
      ctx.lineTo(tipX, tipY);
      const midX = Math.cos(a) * p.size * 0.65;
      const midY = Math.sin(a) * p.size * 0.65;
      ctx.moveTo(midX, midY);
      ctx.lineTo(midX + Math.cos(a + 0.55) * p.size * 0.32, midY + Math.sin(a + 0.55) * p.size * 0.32);
      ctx.moveTo(midX, midY);
      ctx.lineTo(midX + Math.cos(a - 0.55) * p.size * 0.32, midY + Math.sin(a - 0.55) * p.size * 0.32);
    }
    ctx.stroke();

    ctx.fillStyle = isDark ? '#FFFFFF' : 'rgba(255, 255, 255, 0.95)';
    ctx.beginPath();
    ctx.arc(0, 0, p.size * 0.28, 0, Math.PI * 2);
    ctx.fill();
    return;
  }

  ctx.fillStyle = isDark ? '#F8FAFC' : 'rgba(148, 163, 184, 0.55)';
  ctx.beginPath();
  ctx.arc(0, 0, p.size * 0.62, 0, Math.PI * 2);
  ctx.fill();
}

function drawBlossom5Petal(ctx: CanvasRenderingContext2D, r: number, color: string) {
  ctx.fillStyle = color;
  for (let i = 0; i < 5; i++) {
    ctx.save();
    ctx.rotate((i * Math.PI * 2) / 5);
    ctx.beginPath();
    ctx.ellipse(0, -r * 0.48, r * 0.34, r * 0.48, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.fillStyle = '#FEF08A';
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.2, 0, Math.PI * 2);
  ctx.fill();
}

function drawCurvedPetal(ctx: CanvasRenderingContext2D, r: number, color: string) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, -r);
  ctx.bezierCurveTo(r * 0.95, -r * 0.45, r * 0.78, r * 0.72, 0, r);
  ctx.bezierCurveTo(-r * 0.78, r * 0.72, -r * 0.95, -r * 0.45, 0, -r);
  ctx.closePath();
  ctx.fill();
  // Subtle natural highlight vein
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
  ctx.lineWidth = 0.7;
  ctx.beginPath();
  ctx.moveTo(0, -r * 0.7);
  ctx.quadraticCurveTo(r * 0.12, 0, 0, r * 0.75);
  ctx.stroke();
}

function drawMapleLeaf(ctx: CanvasRenderingContext2D, r: number, color: string) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, -r * 1.15);
  ctx.lineTo(r * 0.3, -r * 0.35);
  ctx.lineTo(r * 1.05, -r * 0.35);
  ctx.lineTo(r * 0.45, r * 0.15);
  ctx.lineTo(r * 0.7, r * 0.85);
  ctx.lineTo(0, r * 0.45);
  ctx.lineTo(-r * 0.7, r * 0.85);
  ctx.lineTo(-r * 0.45, r * 0.15);
  ctx.lineTo(-r * 1.05, -r * 0.35);
  ctx.lineTo(-r * 0.3, -r * 0.35);
  ctx.closePath();
  ctx.fill();
}

function drawBatSilhouette(ctx: CanvasRenderingContext2D, r: number, color: string) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, -r * 0.3);
  ctx.quadraticCurveTo(r * 0.65, -r * 0.9, r * 1.35, -r * 0.1);
  ctx.quadraticCurveTo(r * 0.75, r * 0.1, r * 0.45, r * 0.45);
  ctx.lineTo(0, r * 0.15);
  ctx.lineTo(-r * 0.45, r * 0.45);
  ctx.quadraticCurveTo(-r * 0.75, r * 0.1, -r * 1.35, -r * 0.1);
  ctx.quadraticCurveTo(-r * 0.65, -r * 0.9, 0, -r * 0.3);
  ctx.closePath();
  ctx.fill();
}

function drawGoldCoin(ctx: CanvasRenderingContext2D, r: number, spinPhase: number) {
  const scaleX = Math.max(0.2, Math.abs(Math.cos(spinPhase)));
  ctx.save();
  ctx.scale(scaleX, 1);
  const grad = ctx.createRadialGradient(-r * 0.25, -r * 0.25, r * 0.1, 0, 0, r);
  grad.addColorStop(0, '#FEF08A');
  grad.addColorStop(0.6, '#F59E0B');
  grad.addColorStop(1, '#B45309');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#92400E';
  ctx.fillRect(-r * 0.26, -r * 0.26, r * 0.52, r * 0.52);
  ctx.restore();
}

function drawMiniSkyLantern(ctx: CanvasRenderingContext2D, r: number) {
  const grad = ctx.createRadialGradient(0, r * 0.15, r * 0.1, 0, 0, r * 1.9);
  grad.addColorStop(0, 'rgba(255, 251, 235, 0.95)');
  grad.addColorStop(0.42, 'rgba(251, 191, 36, 0.55)');
  grad.addColorStop(1, 'rgba(245, 158, 11, 0)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(0, 0, r * 1.9, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#F59E0B';
  ctx.beginPath();
  ctx.roundRect(-r * 0.58, -r * 0.78, r * 1.16, r * 1.35, r * 0.32);
  ctx.fill();
  ctx.fillStyle = '#FFFBEB';
  ctx.beginPath();
  ctx.arc(0, r * 0.25, r * 0.24, 0, Math.PI * 2);
  ctx.fill();
}

function drawSnowballProjectile(ctx: CanvasRenderingContext2D, ball: SnowballProjectile, isDark: boolean) {
  ctx.save();
  ctx.translate(ball.x, ball.y);
  ctx.rotate(ball.spin);
  const r = ball.radius;
  const grad = ctx.createRadialGradient(-r * 0.3, -r * 0.3, r * 0.1, 0, 0, r);
  grad.addColorStop(0, '#FFFFFF');
  grad.addColorStop(0.65, '#E2E8F0');
  grad.addColorStop(1, isDark ? '#94A3B8' : '#64748B');
  ctx.fillStyle = grad;
  ctx.shadowColor = isDark ? 'rgba(224, 242, 254, 0.45)' : 'rgba(15, 23, 42, 0.22)';
  ctx.shadowBlur = 10;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function SeasonalAtmosphere({
  seasonalConfig,
  previewOverride = false,
}: {
  seasonalConfig?: SeasonalConfig | null;
  previewOverride?: boolean;
}) {
  const pathname = usePathname();
  const { lang } = useLanguage();
  const { theme } = useTheme();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const snowballsRef = useRef<SnowballProjectile[]>([]);
  const fireworksRef = useRef<FireworkShell[]>([]);
  const lanternsRef = useRef<FloatingLantern[]>([]);
  const burstRef = useRef<BurstEffectParticle[]>([]);
  const [nowTick, setNowTick] = useState<number>(() => Date.now());

  const effectiveConfig: SeasonalConfig = useMemo(
    () => ({
      ...DEFAULT_SEASONAL_CONFIG,
      ...(seasonalConfig || {}),
    }),
    [seasonalConfig]
  );

  const shouldWait =
    !previewOverride && shouldWaitForIntro(effectiveConfig.enableIntroBadge, pathname);

  const [introReady, setIntroReady] = useState<boolean>(!shouldWait);

  useEffect(() => {
    const waiting =
      !previewOverride && shouldWaitForIntro(effectiveConfig.enableIntroBadge, pathname);
    if (!waiting) {
      setIntroReady(true);
      return;
    }
    setIntroReady(false);
    const onDone = () => setIntroReady(true);
    window.addEventListener(INTRO_COMPLETE_EVENT, onDone, { once: true });
    const failsafe = window.setTimeout(onDone, 7500);
    return () => {
      window.removeEventListener(INTRO_COMPLETE_EVENT, onDone);
      window.clearTimeout(failsafe);
    };
  }, [previewOverride, effectiveConfig.enableIntroBadge, pathname]);

  // Check every 60s so transitions happen automatically at midnight Vietnam time
  useEffect(() => {
    const id = window.setInterval(() => setNowTick(Date.now()), 60_000);
    return () => window.clearInterval(id);
  }, []);

  const resolved = useMemo(
    () => resolveActiveHoliday(effectiveConfig, new Date(nowTick)),
    [effectiveConfig, nowTick]
  );

  const isAdminRoute = !previewOverride && pathname?.startsWith('/admin');
  const activeHoliday = !isAdminRoute && introReady ? resolved?.holiday ?? null : null;
  const customEffects = !isAdminRoute && introReady ? effectiveConfig.customEffects ?? [] : [];
  const displayYear = resolved?.displayYear ?? new Date(nowTick).getFullYear();
  const isChristmas = activeHoliday?.id === 'christmas';
  const showSceneDecor = Boolean(activeHoliday && effectiveConfig.enableBanner !== false);
  const allowAmbient = Boolean(activeHoliday && effectiveConfig.enableParticles !== false);
  const shouldRunCanvas = Boolean(activeHoliday && (allowAmbient || showSceneDecor));

  const handleTossSnowball = useCallback((originX: number, originY: number) => {
    snowballsRef.current.push({
      x: originX,
      y: originY,
      vx: -(6.8 + Math.random() * 5.2),
      vy: -(9.5 + Math.random() * 3.8),
      radius: 9 + Math.random() * 3.5,
      life: 0,
      maxLife: 46 + Math.floor(Math.random() * 22),
      spin: 0,
    });
    for (let i = 0; i < 8; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 0.8 + Math.random() * 2.2;
      burstRef.current.push({
        x: originX,
        y: originY,
        vx: Math.cos(a) * spd - 1.2,
        vy: Math.sin(a) * spd - 1.2,
        size: 1.8 + Math.random() * 2.6,
        alpha: 0.78,
        decay: 0.025 + Math.random() * 0.02,
        gravity: 0.06,
        rotation: 0,
        rotationSpeed: 0,
        color: '#E2E8F0',
        shape: 'dot',
      });
    }
  }, []);

  const handleTriggerBurst = useCallback(
    (originX: number, originY: number, kind: InteractiveBurstKind) => {
      const w = typeof window !== 'undefined' ? window.innerWidth : 1200;
      const h = typeof window !== 'undefined' ? window.innerHeight : 800;

      if (kind === 'firework' || kind === 'national-firework') {
        const isNational = kind === 'national-firework';
        const palette = isNational
          ? ['#FACC15', '#FDE047', '#EF4444', '#F59E0B']
          : ['#FDE047', '#F59E0B', '#38BDF8', '#F472B6', '#FFFFFF'];
        // Launch 2 soaring firework shells across the upper sky
        for (let s = 0; s < 2; s++) {
          const targetX = w * (0.25 + Math.random() * 0.5);
          const targetY = h * (0.18 + Math.random() * 0.24);
          const steps = 34 + Math.floor(Math.random() * 10);
          fireworksRef.current.push({
            x: originX - s * 16,
            y: originY,
            vx: (targetX - originX) / steps,
            vy: (targetY - originY) / steps - 3.6,
            targetY,
            colors: palette,
            starMode: isNational,
          });
        }
        return;
      }

      if (kind === 'tet-lucky') {
        // Spinning 3D gold coins + Hoa Đào / Hoa Mai blossom shower
        for (let i = 0; i < 14; i++) {
          burstRef.current.push({
            x: originX,
            y: originY,
            vx: -(2.5 + Math.random() * 7.5),
            vy: -(7.5 + Math.random() * 5.5),
            size: 6 + Math.random() * 3.5,
            alpha: 1,
            decay: 0.011 + Math.random() * 0.006,
            gravity: 0.22,
            rotation: Math.random() * Math.PI * 2,
            rotationSpeed: 0.18 + Math.random() * 0.14,
            color: '#F59E0B',
            shape: 'coin',
          });
        }
        for (let i = 0; i < 16; i++) {
          burstRef.current.push({
            x: originX,
            y: originY,
            vx: -(1.5 + Math.random() * 8.5),
            vy: -(5.5 + Math.random() * 6.5),
            size: 5 + Math.random() * 4.5,
            alpha: 0.96,
            decay: 0.01 + Math.random() * 0.008,
            gravity: 0.09,
            rotation: Math.random() * Math.PI * 2,
            rotationSpeed: (Math.random() - 0.5) * 0.12,
            color: i % 2 === 0 ? '#FB7185' : '#FACC15',
            shape: 'petal',
          });
        }
        return;
      }

      if (kind === 'sky-lantern') {
        // Release 3 glowing floating Vietnamese sky lanterns + golden embers
        for (let i = 0; i < 3; i++) {
          lanternsRef.current.push({
            x: originX - 18 - i * 28 + (Math.random() - 0.5) * 20,
            y: originY - i * 14,
            vx: -(0.35 + Math.random() * 0.55),
            vy: -(1.05 + Math.random() * 0.65),
            size: 11 + Math.random() * 5,
            phase: Math.random() * Math.PI * 2,
            alpha: 0.96,
          });
        }
        for (let i = 0; i < 16; i++) {
          const a = -Math.PI * (0.2 + Math.random() * 0.75);
          const spd = 1.4 + Math.random() * 3.2;
          burstRef.current.push({
            x: originX,
            y: originY,
            vx: Math.cos(a) * spd,
            vy: Math.sin(a) * spd,
            size: 2.2 + Math.random() * 2.8,
            alpha: 0.95,
            decay: 0.014 + Math.random() * 0.01,
            gravity: -0.02,
            rotation: 0,
            rotationSpeed: 0,
            color: '#FDE047',
            shape: 'star',
          });
        }
        return;
      }

      if (kind === 'halloween-burst') {
        for (let i = 0; i < 16; i++) {
          burstRef.current.push({
            x: originX,
            y: originY,
            vx: -(2 + Math.random() * 7.5),
            vy: -(5.5 + Math.random() * 5.5),
            size: 5.5 + Math.random() * 4.5,
            alpha: 0.95,
            decay: 0.011 + Math.random() * 0.008,
            gravity: 0.1,
            rotation: Math.random() * Math.PI * 2,
            rotationSpeed: (Math.random() - 0.5) * 0.12,
            color: ['#EA580C', '#D97706', '#C2410C', '#F59E0B'][i % 4],
            shape: 'leaf',
          });
        }
        for (let i = 0; i < 5; i++) {
          burstRef.current.push({
            x: originX,
            y: originY,
            vx: -(4.2 + Math.random() * 4.8),
            vy: -(3.2 + Math.random() * 4.2),
            size: 7.5 + Math.random() * 3.5,
            alpha: 0.9,
            decay: 0.012 + Math.random() * 0.006,
            gravity: -0.02,
            rotation: -0.2,
            rotationSpeed: (Math.random() - 0.5) * 0.04,
            color: '#1E293B',
            shape: 'bat',
          });
        }
        return;
      }

      // petal-fountain (Valentine, 8/3, 20/10)
      const colors = ['#F43F5E', '#FB7185', '#F472B6', '#FBCFE8', '#FDE047'];
      for (let i = 0; i < 24; i++) {
        burstRef.current.push({
          x: originX,
          y: originY,
          vx: -(1.8 + Math.random() * 7.8),
          vy: -(5.5 + Math.random() * 6.5),
          size: 4.8 + Math.random() * 4.5,
          alpha: 0.95,
          decay: 0.01 + Math.random() * 0.008,
          gravity: 0.085,
          rotation: Math.random() * Math.PI * 2,
          rotationSpeed: (Math.random() - 0.5) * 0.11,
          color: colors[i % colors.length],
          shape: i % 5 === 0 ? 'star' : 'petal',
        });
      }
    },
    []
  );

  useEffect(() => {
    if (!shouldRunCanvas || !activeHoliday) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const isDark = theme === 'dark';
    const colors = isDark ? activeHoliday.particleColorsDark : activeHoliday.particleColorsLight;
    const kind = activeHoliday.particleKind;

    let width = window.innerWidth;
    let height = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const targetCount = allowAmbient
      ? kind === 'snow'
        ? width < 640
          ? 28
          : 54
        : width < 640
          ? 18
          : 34
      : 0;
    const particles: Particle[] = Array.from({ length: targetCount }, () =>
      createParticle(width, height, kind, colors, true)
    );

    let lastScrollY = window.scrollY;
    let scrollInertiaY = 0;
    let scrollWindX = 0;
    let mouseX = -9999;
    let mouseY = -9999;
    let mouseVx = 0;
    let mouseVy = 0;

    const onScroll = () => {
      const y = window.scrollY;
      const dy = y - lastScrollY;
      lastScrollY = y;
      const clamped = Math.max(-50, Math.min(50, dy));
      scrollInertiaY += clamped * 0.16;
      scrollWindX += clamped * 0.035;
      scrollInertiaY = Math.max(-14, Math.min(14, scrollInertiaY));
      scrollWindX = Math.max(-4.5, Math.min(4.5, scrollWindX));
    };

    const onMouseMove = (e: MouseEvent) => {
      if (mouseX > -9000) {
        mouseVx = Math.max(-18, Math.min(18, e.clientX - mouseX));
        mouseVy = Math.max(-18, Math.min(18, e.clientY - mouseY));
      }
      mouseX = e.clientX;
      mouseY = e.clientY;
    };

    let rafId = 0;
    let pausedByTab = document.visibilityState !== 'visible';
    const onVisibility = () => {
      pausedByTab = document.visibilityState !== 'visible';
    };

    const explodeFirework = (fx: number, fy: number, palette: string[], starMode: boolean) => {
      const count = 30;
      for (let k = 0; k < count; k++) {
        const angle = (Math.PI * 2 * k) / count + (Math.random() - 0.5) * 0.2;
        const speed = 1.8 + Math.random() * 4.8;
        burstRef.current.push({
          x: fx,
          y: fy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          size: starMode && k % 3 === 0 ? 4.2 : 2.2 + Math.random() * 2.2,
          alpha: 1,
          decay: 0.016 + Math.random() * 0.012,
          gravity: 0.065,
          rotation: Math.random() * Math.PI * 2,
          rotationSpeed: 0.06,
          color: palette[k % palette.length],
          shape: starMode && k % 3 === 0 ? 'star' : 'dot',
        });
      }
    };

    const spawnSnowBurst = (bx: number, by: number) => {
      for (let k = 0; k < 22; k++) {
        const angle = (Math.PI * 2 * k) / 22 + (Math.random() - 0.5) * 0.3;
        const speed = 1.6 + Math.random() * 4.4;
        burstRef.current.push({
          x: bx,
          y: by,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 1.0,
          size: 2 + Math.random() * 4.2,
          alpha: 0.92,
          decay: 0.02 + Math.random() * 0.018,
          gravity: 0.07,
          rotation: 0,
          rotationSpeed: 0,
          color: isDark ? '#FFFFFF' : '#CBD5E1',
          shape: 'dot',
        });
      }
    };

    const draw = () => {
      if (!pausedByTab) {
        ctx.clearRect(0, 0, width, height);

        scrollInertiaY *= 0.9;
        scrollWindX *= 0.93;
        mouseVx *= 0.85;
        mouseVy *= 0.85;

        // 1. Ambient 3-layer 3D parallax particles
        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];
          p.driftPhase += 0.014 + p.depth * 0.008;

          const mdx = p.x - mouseX;
          const mdy = p.y - mouseY;
          const mDistSq = mdx * mdx + mdy * mdy;
          if (mDistSq < 14400 && mDistSq > 1) {
            const mDist = Math.sqrt(mDistSq);
            const force = (1 - mDist / 120) * 0.42 * p.depth;
            p.vx += (mdx / mDist) * force + mouseVx * 0.025 * p.depth;
            p.vy += (mdy / mDist) * force + mouseVy * 0.025 * p.depth;
          }

          p.vx *= 0.94;
          p.vy *= 0.94;

          const parallaxY = -scrollInertiaY * (0.12 + p.depth * p.depth * 0.95);
          const parallaxX = scrollWindX * (0.2 + p.depth * 0.8);

          p.x += p.speedX + Math.sin(p.driftPhase) * p.driftAmp + parallaxX + p.vx;
          p.y += p.speedY + parallaxY + p.vy;
          p.rotation += p.rotationSpeed;

          if (p.y > height + 36) {
            p.y = -24;
            p.x = Math.random() * width;
          } else if (p.y < -36) {
            p.y = height + 24;
            p.x = Math.random() * width;
          }
          if (p.x < -38) p.x = width + 30;
          else if (p.x > width + 38) p.x = -30;

          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rotation);
          ctx.globalAlpha = p.opacity;

          if (kind === 'snow') {
            drawRealisticSnow(ctx, p, isDark);
          } else if (kind === 'blossom') {
            if (p.depth > 0.65) {
              drawBlossom5Petal(ctx, p.size, p.color);
            } else {
              drawCurvedPetal(ctx, p.size * 0.85, p.color);
            }
          } else if (kind === 'petals' || kind === 'hearts') {
            drawCurvedPetal(ctx, p.size, p.color);
          } else if (kind === 'autumn-leaves') {
            drawMapleLeaf(ctx, p.size, p.color);
          } else if (kind === 'stars') {
            ctx.fillStyle = p.color;
            drawStar(ctx, p.size);
          } else if (kind === 'confetti') {
            ctx.fillStyle = p.color;
            ctx.scale(Math.max(0.25, Math.abs(Math.cos(p.driftPhase * 2))), 1);
            ctx.fillRect(-p.size, -p.size * 0.42, p.size * 2, p.size * 0.84);
          } else {
            // Mid-Autumn glowing sky-lanterns & warm starlight
            if (p.isBokeh) {
              drawMiniSkyLantern(ctx, p.size);
            } else {
              ctx.fillStyle = p.color;
              ctx.beginPath();
              ctx.arc(0, 0, p.size * 0.65, 0, Math.PI * 2);
              ctx.fill();
            }
          }
          ctx.restore();
        }

        // 2. Christmas thrown snowballs
        const balls = snowballsRef.current;
        for (let i = balls.length - 1; i >= 0; i--) {
          const b = balls[i];
          b.life += 1;
          b.x += b.vx;
          b.y += b.vy;
          b.vy += 0.28;
          b.spin += 0.16;

          if (b.life % 2 === 0) {
            burstRef.current.push({
              x: b.x + (Math.random() - 0.5) * 6,
              y: b.y + (Math.random() - 0.5) * 6,
              vx: (Math.random() - 0.5) * 0.5,
              vy: 0.4 + Math.random() * 0.6,
              size: 1.8 + Math.random() * 2.2,
              alpha: 0.65,
              decay: 0.03,
              gravity: 0.05,
              rotation: 0,
              rotationSpeed: 0,
              color: isDark ? '#FFFFFF' : '#CBD5E1',
              shape: 'dot',
            });
          }

          drawSnowballProjectile(ctx, b, isDark);

          if (b.life >= b.maxLife || b.x < 24 || b.y > height - 18) {
            spawnSnowBurst(
              Math.max(24, Math.min(width - 24, b.x)),
              Math.max(24, Math.min(height - 20, b.y))
            );
            balls.splice(i, 1);
          }
        }

        // 3. New Year / National Day soaring firework shells
        const shells = fireworksRef.current;
        for (let i = shells.length - 1; i >= 0; i--) {
          const sh = shells[i];
          sh.x += sh.vx;
          sh.y += sh.vy;
          sh.vy += 0.12;

          ctx.save();
          ctx.fillStyle = '#FEF08A';
          ctx.shadowColor = '#F59E0B';
          ctx.shadowBlur = 10;
          ctx.beginPath();
          ctx.arc(sh.x, sh.y, 3.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();

          burstRef.current.push({
            x: sh.x,
            y: sh.y,
            vx: (Math.random() - 0.5) * 0.8,
            vy: 0.4 + Math.random() * 0.8,
            size: 1.8,
            alpha: 0.72,
            decay: 0.045,
            gravity: 0.04,
            rotation: 0,
            rotationSpeed: 0,
            color: '#FBBF24',
            shape: 'dot',
          });

          if (sh.y <= sh.targetY || sh.vy >= -0.2) {
            explodeFirework(sh.x, sh.y, sh.colors, sh.starMode);
            shells.splice(i, 1);
          }
        }

        // 4. Mid-Autumn released sky lanterns
        const lanterns = lanternsRef.current;
        for (let i = lanterns.length - 1; i >= 0; i--) {
          const l = lanterns[i];
          l.phase += 0.03;
          l.x += l.vx + Math.sin(l.phase) * 0.45 + scrollWindX * 0.3;
          l.y += l.vy - scrollInertiaY * 0.25;
          if (l.y < -40) {
            lanterns.splice(i, 1);
            continue;
          }
          ctx.save();
          ctx.translate(l.x, l.y);
          ctx.globalAlpha = l.alpha;
          drawMiniSkyLantern(ctx, l.size);
          ctx.restore();
        }

        // 5. Shared interactive burst particles (coins, petals, stars, leaves, bats, sparks)
        const bursts = burstRef.current;
        for (let i = bursts.length - 1; i >= 0; i--) {
          const bp = bursts[i];
          bp.x += bp.vx;
          bp.y += bp.vy;
          bp.vy += bp.gravity;
          bp.vx *= 0.982;
          bp.rotation += bp.rotationSpeed;
          bp.alpha -= bp.decay;
          if (bp.alpha <= 0) {
            bursts.splice(i, 1);
            continue;
          }
          ctx.save();
          ctx.translate(bp.x, bp.y);
          ctx.globalAlpha = bp.alpha;
          if (bp.shape === 'coin') {
            drawGoldCoin(ctx, bp.size, bp.rotation);
          } else {
            ctx.rotate(bp.rotation);
            if (bp.shape === 'petal') {
              drawCurvedPetal(ctx, bp.size, bp.color);
            } else if (bp.shape === 'leaf') {
              drawMapleLeaf(ctx, bp.size, bp.color);
            } else if (bp.shape === 'bat') {
              drawBatSilhouette(ctx, bp.size, isDark ? '#CBD5E1' : '#1E293B');
            } else if (bp.shape === 'star') {
              ctx.fillStyle = bp.color;
              drawStar(ctx, bp.size);
            } else {
              ctx.fillStyle = bp.color;
              ctx.beginPath();
              ctx.arc(0, 0, bp.size, 0, Math.PI * 2);
              ctx.fill();
            }
          }
          ctx.restore();
        }
      }
      rafId = window.requestAnimationFrame(draw);
    };

    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('mousemove', onMouseMove, { passive: true });
    document.addEventListener('visibilitychange', onVisibility);
    rafId = window.requestAnimationFrame(draw);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('visibilitychange', onVisibility);
      ctx.clearRect(0, 0, width, height);
    };
  }, [shouldRunCanvas, activeHoliday, theme, allowAmbient]);

  if (!activeHoliday && customEffects.length === 0) return null;

  const isDark = theme === 'dark';

  return (
    <>
      {customEffects.length > 0 && <CustomEffectsOverlay effects={customEffects} />}

      {activeHoliday && shouldRunCanvas && (
        <canvas ref={canvasRef} className={styles.canvas} aria-hidden="true" />
      )}

      {activeHoliday && showSceneDecor &&
        (isChristmas ? (
          <ChristmasWinterScene
            lang={lang}
            isDark={isDark}
            displayYear={displayYear}
            onTossSnowball={handleTossSnowball}
          />
        ) : (
          <SeasonalInteractiveScene
            holidayId={activeHoliday.id as Exclude<typeof activeHoliday.id, 'christmas'>}
            lang={lang}
            isDark={isDark}
            displayYear={displayYear}
            onTriggerBurst={handleTriggerBurst}
          />
        ))}
    </>
  );
}
