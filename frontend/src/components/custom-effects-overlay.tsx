'use client';

import { useEffect, useMemo, useRef } from 'react';
import { useTheme } from '@/context/theme-context';
import { sanitizeCustomEffects, type CustomEffectId } from '@/lib/custom-effects';
import styles from './custom-effects-overlay.module.css';

interface CustomEffectsOverlayProps {
  effects?: readonly string[];
}

const CANVAS_EFFECT_IDS = new Set<CustomEffectId>([
  'rain-glass',
  'sakura-breeze',
  'autumn-maple',
  'fireflies-glow',
  'ocean-bubbles',
  'starfield-3d',
  'shooting-stars',
  'sunbeam-dust',
  'bokeh-lights',
  'cursor-sparkle',
  'click-ripple',
  'click-confetti',
  'constellation-net',
  'matrix-code',
  'floating-lanterns',
  'fireworks-ambient',
  'prism-waves',
]);

/* --- Geometry helpers --- */
function drawSakuraPetal(ctx: CanvasRenderingContext2D, r: number, color: string) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, r * 0.9);
  ctx.bezierCurveTo(-r * 0.92, r * 0.3, -r * 0.92, -r * 0.65, -r * 0.2, -r * 0.9);
  ctx.lineTo(0, -r * 0.52);
  ctx.lineTo(r * 0.2, -r * 0.9);
  ctx.bezierCurveTo(r * 0.92, -r * 0.65, r * 0.92, r * 0.3, 0, r * 0.9);
  ctx.closePath();
  ctx.fill();
}

function drawMapleLeaf(ctx: CanvasRenderingContext2D, r: number, color: string) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, -r);
  ctx.lineTo(r * 0.22, -r * 0.38);
  ctx.lineTo(r * 0.84, -r * 0.44);
  ctx.lineTo(r * 0.44, 0.04 * r);
  ctx.lineTo(r * 0.72, r * 0.48);
  ctx.lineTo(r * 0.16, r * 0.34);
  ctx.lineTo(0, r * 0.92);
  ctx.lineTo(-r * 0.16, r * 0.34);
  ctx.lineTo(-r * 0.72, r * 0.48);
  ctx.lineTo(-r * 0.44, 0.04 * r);
  ctx.lineTo(-r * 0.84, -r * 0.44);
  ctx.lineTo(-r * 0.22, -r * 0.38);
  ctx.closePath();
  ctx.fill();
}

function drawFourPointStar(ctx: CanvasRenderingContext2D, r: number) {
  ctx.beginPath();
  ctx.moveTo(0, -r);
  ctx.quadraticCurveTo(0, 0, r, 0);
  ctx.quadraticCurveTo(0, 0, 0, r);
  ctx.quadraticCurveTo(0, 0, -r, 0);
  ctx.quadraticCurveTo(0, 0, 0, -r);
  ctx.closePath();
  ctx.fill();
}

function drawSkyLantern(ctx: CanvasRenderingContext2D, size: number, phase: number, isDark: boolean) {
  const flicker = 0.85 + Math.sin(phase * 3.2) * 0.15;
  const glow = ctx.createRadialGradient(0, size * 0.25, 1, 0, 0, size * 2.1);
  glow.addColorStop(0, `rgba(254, 240, 138, ${(isDark ? 0.55 : 0.38) * flicker})`);
  glow.addColorStop(0.5, `rgba(249, 115, 22, ${(isDark ? 0.22 : 0.14) * flicker})`);
  glow.addColorStop(1, 'rgba(249, 115, 22, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(0, 0, size * 2.1, 0, Math.PI * 2);
  ctx.fill();

  const bodyGrad = ctx.createLinearGradient(0, -size, 0, size * 0.85);
  bodyGrad.addColorStop(0, '#EA580C');
  bodyGrad.addColorStop(0.55, '#F59E0B');
  bodyGrad.addColorStop(1, '#FEF08A');
  ctx.fillStyle = bodyGrad;
  ctx.beginPath();
  ctx.moveTo(-size * 0.56, -size * 0.78);
  ctx.quadraticCurveTo(0, -size * 1.02, size * 0.56, -size * 0.78);
  ctx.quadraticCurveTo(size * 0.76, -size * 0.1, size * 0.38, size * 0.78);
  ctx.lineTo(-size * 0.38, size * 0.78);
  ctx.quadraticCurveTo(-size * 0.76, -size * 0.1, -size * 0.56, -size * 0.78);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#FFFBEB';
  ctx.beginPath();
  ctx.arc(0, size * 0.56, size * 0.18 * flicker, 0, Math.PI * 2);
  ctx.fill();
}

export function CustomEffectsOverlay({ effects }: CustomEffectsOverlayProps) {
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  const activeList = useMemo(() => sanitizeCustomEffects(effects), [effects]);
  const activeKey = activeList.join(',');
  const activeSet = useMemo(() => new Set<CustomEffectId>(activeList), [activeList]);

  const hasAurora = activeSet.has('aurora-veil');
  const hasSunbeam = activeSet.has('sunbeam-dust');
  const hasSpotlight = activeSet.has('cursor-spotlight');
  const hasScrollBar = activeSet.has('scroll-progress-glow');
  const hasCanvas = useMemo(
    () => activeList.some((id) => CANVAS_EFFECT_IDS.has(id)),
    [activeList]
  );

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const spotlightRef = useRef<HTMLDivElement | null>(null);
  const scrollFillRef = useRef<HTMLDivElement | null>(null);

  // 15. Scroll Progress Glow Bar
  useEffect(() => {
    if (!hasScrollBar) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const fill = scrollFillRef.current;
      if (!fill) return;
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const ratio = Math.min(1, Math.max(0, window.scrollY / maxScroll));
      fill.style.transform = `scaleX(${ratio})`;
    };
    const schedule = () => {
      if (!raf) raf = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });
    return () => {
      if (raf) window.cancelAnimationFrame(raf);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, [hasScrollBar]);

  // 11. Cursor Spotlight (smooth spring follower)
  useEffect(() => {
    if (!hasSpotlight) return;
    let targetX = -500;
    let targetY = -500;
    let curX = -500;
    let curY = -500;
    let visible = false;
    let raf = 0;

    const onMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      targetX = e.clientX;
      targetY = e.clientY;
      if (!visible) {
        curX = targetX;
        curY = targetY;
        visible = true;
        if (spotlightRef.current) spotlightRef.current.style.opacity = '1';
      }
    };
    const onLeave = () => {
      visible = false;
      if (spotlightRef.current) spotlightRef.current.style.opacity = '0';
    };

    const tick = () => {
      if (visible && spotlightRef.current) {
        curX += (targetX - curX) * 0.14;
        curY += (targetY - curY) * 0.14;
        spotlightRef.current.style.transform = `translate3d(${curX}px, ${curY}px, 0)`;
      }
      raf = window.requestAnimationFrame(tick);
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerleave', onLeave, { passive: true });
    raf = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerleave', onLeave);
    };
  }, [hasSpotlight]);

  // Unified high-performance 60fps Canvas loop for all active Canvas effects
  useEffect(() => {
    if (!hasCanvas) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const enabled = new Set<CustomEffectId>(
      activeKey ? (activeKey.split(',') as CustomEffectId[]) : []
    );

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let hidden = document.hidden;
    const isMobile = width < 640;
    const scale = isMobile ? 0.55 : 1;

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    // Shared reactive inputs
    let lastScrollY = window.scrollY;
    let scrollVel = 0;
    let mouseX = -9999;
    let mouseY = -9999;
    let lastSparkX = -9999;
    let lastSparkY = -9999;
    let tickCount = 0;

    // 1. Rain drops + bottom splash ripples
    const rainDrops = enabled.has('rain-glass')
      ? Array.from({ length: Math.round(72 * scale) }, () => ({
          x: Math.random() * (width + 160) - 80,
          y: Math.random() * height,
          len: 12 + Math.random() * 18,
          speed: 9 + Math.random() * 7,
          alpha: 0.16 + Math.random() * 0.24,
        }))
      : [];
    const rainRipples: { x: number; y: number; r: number; maxR: number; alpha: number }[] = [];

    // 2. Sakura petals
    const sakuraColors = isDark
      ? ['#F9A8D4', '#F472B6', '#FBCFE8', '#FDA4AF']
      : ['#F472B6', '#EC4899', '#FB7185', '#F9A8D4'];
    const sakura = enabled.has('sakura-breeze')
      ? Array.from({ length: Math.round(36 * scale) }, () => ({
          x: Math.random() * width,
          y: Math.random() * height,
          depth: 0.35 + Math.random() * 0.65,
          size: 4.5 + Math.random() * 5,
          speedY: 0.55 + Math.random() * 0.85,
          speedX: 0.3 + Math.random() * 0.55,
          rot: Math.random() * Math.PI * 2,
          rotSpeed: (Math.random() - 0.5) * 0.035,
          phase: Math.random() * Math.PI * 2,
          color: sakuraColors[Math.floor(Math.random() * sakuraColors.length)],
        }))
      : [];

    // 3. Autumn maple leaves
    const mapleColors = ['#EA580C', '#D97706', '#DC2626', '#F59E0B', '#B45309'];
    const maples = enabled.has('autumn-maple')
      ? Array.from({ length: Math.round(28 * scale) }, () => ({
          x: Math.random() * width,
          y: Math.random() * height,
          depth: 0.35 + Math.random() * 0.65,
          size: 6 + Math.random() * 6.5,
          speedY: 0.5 + Math.random() * 0.75,
          speedX: (Math.random() - 0.35) * 0.7,
          rot: Math.random() * Math.PI * 2,
          rotSpeed: (Math.random() - 0.5) * 0.03,
          phase: Math.random() * Math.PI * 2,
          color: mapleColors[Math.floor(Math.random() * mapleColors.length)],
        }))
      : [];

    // 4. Fireflies
    const fireflies = enabled.has('fireflies-glow')
      ? Array.from({ length: Math.round(34 * scale) }, () => ({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * 0.55,
          vy: (Math.random() - 0.5) * 0.45,
          size: 2.2 + Math.random() * 2.8,
          phase: Math.random() * Math.PI * 2,
          pulseSpeed: 0.02 + Math.random() * 0.03,
        }))
      : [];

    // 5. Ocean soap bubbles
    const bubbles = enabled.has('ocean-bubbles')
      ? Array.from({ length: Math.round(26 * scale) }, () => ({
          x: Math.random() * width,
          y: Math.random() * height,
          r: 7 + Math.random() * 16,
          speedY: 0.45 + Math.random() * 0.75,
          phase: Math.random() * Math.PI * 2,
          hue: 185 + Math.random() * 90,
        }))
      : [];

    // 7. 3D Starfield
    const stars = enabled.has('starfield-3d')
      ? Array.from({ length: Math.round(92 * scale) }, () => ({
          x: Math.random() * width,
          y: Math.random() * height,
          depth: 0.2 + Math.random() * 0.8,
          r: 1 + Math.random() * 2.1,
          phase: Math.random() * Math.PI * 2,
          twinkle: 0.02 + Math.random() * 0.04,
          fourPoint: Math.random() > 0.76,
        }))
      : [];

    // 8. Shooting stars
    const meteors: { x: number; y: number; vx: number; vy: number; len: number; alpha: number }[] = [];
    let meteorCooldown = 35;

    // 9. Sunbeam dust motes
    const dustMotes = enabled.has('sunbeam-dust')
      ? Array.from({ length: Math.round(38 * scale) }, () => ({
          x: width * 0.25 + Math.random() * width * 0.75,
          y: Math.random() * height * 0.85,
          r: 1.2 + Math.random() * 2.4,
          vx: -0.18 - Math.random() * 0.22,
          vy: 0.1 + Math.random() * 0.24,
          phase: Math.random() * Math.PI * 2,
        }))
      : [];

    // 10. Bokeh cinematic lights
    const bokehPalette = isDark
      ? ['rgba(56,189,248,', 'rgba(251,191,36,', 'rgba(168,85,247,', 'rgba(52,211,153,']
      : ['rgba(59,130,246,', 'rgba(245,158,11,', 'rgba(168,85,247,', 'rgba(14,165,233,'];
    const bokehs = enabled.has('bokeh-lights')
      ? Array.from({ length: Math.round(20 * scale) }, () => ({
          x: Math.random() * width,
          y: Math.random() * height,
          r: 22 + Math.random() * 44,
          vx: (Math.random() - 0.5) * 0.28,
          vy: -0.15 - Math.random() * 0.22,
          alpha: (isDark ? 0.12 : 0.11) + Math.random() * 0.1,
          phase: Math.random() * Math.PI * 2,
          color: bokehPalette[Math.floor(Math.random() * bokehPalette.length)],
        }))
      : [];

    // 12. Cursor sparkles
    const sparkles: {
      x: number;
      y: number;
      vx: number;
      vy: number;
      size: number;
      alpha: number;
      color: string;
    }[] = [];

    // 13. Click ripples
    const ripples: { x: number; y: number; r: number; maxR: number; alpha: number; delay: number }[] = [];

    // 14. Click confetti
    const confettiColors = ['#2563EB', '#F59E0B', '#EC4899', '#10B981', '#8B5CF6', '#06B6D4'];
    const confettis: {
      x: number;
      y: number;
      vx: number;
      vy: number;
      size: number;
      rot: number;
      rotSpeed: number;
      alpha: number;
      color: string;
    }[] = [];

    // 16. Constellation network
    const nodes = enabled.has('constellation-net')
      ? Array.from({ length: Math.round(48 * scale) }, () => ({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * 0.45,
          vy: (Math.random() - 0.5) * 0.45,
          r: 1.8 + Math.random() * 1.4,
        }))
      : [];

    // 17. Matrix code streams (edge margins only so center content stays clean)
    const codeGlyphs = '01{}[]<>/*+=;λΣ$#'.split('');
    const matrixCols: { x: number; y: number; speed: number; chars: string[] }[] = [];
    if (enabled.has('matrix-code')) {
      const colStep = isMobile ? 28 : 24;
      const sideWidth = Math.max(48, Math.min(180, width * 0.14));
      for (let x = 10; x < sideWidth; x += colStep) {
        matrixCols.push({
          x,
          y: Math.random() * height,
          speed: 1.4 + Math.random() * 1.8,
          chars: Array.from({ length: 10 }, () => codeGlyphs[Math.floor(Math.random() * codeGlyphs.length)]),
        });
      }
      for (let x = width - sideWidth + 10; x < width - 8; x += colStep) {
        matrixCols.push({
          x,
          y: Math.random() * height,
          speed: 1.4 + Math.random() * 1.8,
          chars: Array.from({ length: 10 }, () => codeGlyphs[Math.floor(Math.random() * codeGlyphs.length)]),
        });
      }
    }

    // 18. Floating sky lanterns
    const lanterns = enabled.has('floating-lanterns')
      ? Array.from({ length: Math.round(14 * scale) }, () => ({
          x: Math.random() * width,
          y: Math.random() * height,
          size: 8 + Math.random() * 7,
          speedY: 0.35 + Math.random() * 0.42,
          phase: Math.random() * Math.PI * 2,
          alpha: 0.72 + Math.random() * 0.24,
        }))
      : [];

    // 19. Ambient fireworks
    const fwShells: { x: number; y: number; vx: number; vy: number; targetY: number; colors: string[] }[] = [];
    const fwSparks: {
      x: number;
      y: number;
      vx: number;
      vy: number;
      alpha: number;
      decay: number;
      color: string;
      size: number;
    }[] = [];
    let fwCooldown = 28;
    const fwPalettes = [
      ['#F59E0B', '#FDE047', '#FB923C'],
      ['#38BDF8', '#60A5FA', '#A5F3FC'],
      ['#F472B6', '#FB7185', '#FDE68A'],
      ['#34D399', '#2DD4BF', '#FEF08A'],
    ];

    // 20. Prism wave phase
    let wavePhase = 0;

    const onScroll = () => {
      const curr = window.scrollY;
      scrollVel = Math.max(-28, Math.min(28, curr - lastScrollY));
      lastScrollY = curr;
    };

    const onPointerMove = (e: PointerEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      if (enabled.has('cursor-sparkle')) {
        const dx = mouseX - lastSparkX;
        const dy = mouseY - lastSparkY;
        if (dx * dx + dy * dy > 196) {
          lastSparkX = mouseX;
          lastSparkY = mouseY;
          const sparkPalette = isDark
            ? ['#38BDF8', '#FDE047', '#C084FC', '#FFFFFF']
            : ['#2563EB', '#0EA5E9', '#8B5CF6', '#F59E0B'];
          for (let i = 0; i < 2; i++) {
            sparkles.push({
              x: mouseX + (Math.random() - 0.5) * 10,
              y: mouseY + (Math.random() - 0.5) * 10,
              vx: (Math.random() - 0.5) * 1.4,
              vy: (Math.random() - 0.5) * 1.4 + 0.3,
              size: 3 + Math.random() * 4,
              alpha: 0.9,
              color: sparkPalette[Math.floor(Math.random() * sparkPalette.length)],
            });
          }
          if (sparkles.length > 90) sparkles.splice(0, sparkles.length - 90);
        }
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      if (enabled.has('click-ripple')) {
        ripples.push(
          { x: e.clientX, y: e.clientY, r: 4, maxR: 72, alpha: 0.62, delay: 0 },
          { x: e.clientX, y: e.clientY, r: 2, maxR: 52, alpha: 0.45, delay: 6 }
        );
        if (ripples.length > 24) ripples.splice(0, ripples.length - 24);
      }
      if (enabled.has('click-confetti')) {
        for (let i = 0; i < 18; i++) {
          const angle = Math.random() * Math.PI * 2;
          const spd = 2.4 + Math.random() * 4.8;
          confettis.push({
            x: e.clientX,
            y: e.clientY,
            vx: Math.cos(angle) * spd,
            vy: Math.sin(angle) * spd - 2.2,
            size: 3.5 + Math.random() * 3.5,
            rot: Math.random() * Math.PI * 2,
            rotSpeed: (Math.random() - 0.5) * 0.25,
            alpha: 1,
            color: confettiColors[Math.floor(Math.random() * confettiColors.length)],
          });
        }
        if (confettis.length > 160) confettis.splice(0, confettis.length - 160);
      }
      if (enabled.has('ocean-bubbles')) {
        for (let i = bubbles.length - 1; i >= 0; i--) {
          const b = bubbles[i];
          const dx = e.clientX - b.x;
          const dy = e.clientY - b.y;
          if (dx * dx + dy * dy <= (b.r + 14) * (b.r + 14)) {
            ripples.push({ x: b.x, y: b.y, r: b.r * 0.6, maxR: b.r * 2.2, alpha: 0.5, delay: 0 });
            b.y = height + b.r + 20;
            b.x = Math.random() * width;
          }
        }
      }
    };

    const onVisibility = () => {
      hidden = document.hidden;
    };

    let rafId = 0;
    const draw = () => {
      if (!hidden) {
        tickCount += 1;
        scrollVel *= 0.88;
        ctx.clearRect(0, 0, width, height);

        // 20. Prism Silk Waves (bottom viewport)
        if (enabled.has('prism-waves')) {
          wavePhase += 0.018 + Math.min(0.06, Math.abs(scrollVel) * 0.0025);
          const waveSpecs = isDark
            ? [
                { amp: 18, freq: 0.0038, base: 54, speed: 1, color: 'rgba(56, 189, 248, 0.11)' },
                { amp: 14, freq: 0.0052, base: 38, speed: -1.3, color: 'rgba(139, 92, 246, 0.11)' },
                { amp: 10, freq: 0.0068, base: 24, speed: 1.7, color: 'rgba(52, 211, 153, 0.09)' },
              ]
            : [
                { amp: 18, freq: 0.0038, base: 54, speed: 1, color: 'rgba(37, 99, 235, 0.08)' },
                { amp: 14, freq: 0.0052, base: 38, speed: -1.3, color: 'rgba(14, 165, 233, 0.08)' },
                { amp: 10, freq: 0.0068, base: 24, speed: 1.7, color: 'rgba(139, 92, 246, 0.06)' },
              ];
          for (const w of waveSpecs) {
            ctx.beginPath();
            ctx.moveTo(0, height);
            for (let x = 0; x <= width + 24; x += 24) {
              const y = height - w.base + Math.sin(x * w.freq + wavePhase * w.speed) * w.amp;
              ctx.lineTo(x, y);
            }
            ctx.lineTo(width, height);
            ctx.closePath();
            ctx.fillStyle = w.color;
            ctx.fill();
          }
        }

        // 10. Bokeh lights
        for (const b of bokehs) {
          b.phase += 0.012;
          b.x += b.vx + Math.sin(b.phase) * 0.18;
          b.y += b.vy - scrollVel * 0.08;
          if (b.y < -b.r * 2) {
            b.y = height + b.r * 2;
            b.x = Math.random() * width;
          } else if (b.y > height + b.r * 2) {
            b.y = -b.r * 2;
          }
          const grad = ctx.createRadialGradient(b.x, b.y, b.r * 0.1, b.x, b.y, b.r);
          grad.addColorStop(0, `${b.color}${b.alpha})`);
          grad.addColorStop(0.65, `${b.color}${b.alpha * 0.45})`);
          grad.addColorStop(1, `${b.color}0)`);
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
          ctx.fill();
        }

        // 7. 3D Starfield
        for (const s of stars) {
          s.phase += s.twinkle;
          s.y -= scrollVel * s.depth * 0.28;
          s.x += s.depth * 0.06;
          if (s.y < -8) s.y = height + 8;
          if (s.y > height + 8) s.y = -8;
          if (s.x > width + 8) s.x = -8;
          const alpha = (0.28 + Math.sin(s.phase) * 0.32) * (0.45 + s.depth * 0.55);
          ctx.save();
          ctx.translate(s.x, s.y);
          ctx.globalAlpha = Math.max(0.08, alpha);
          ctx.fillStyle = isDark ? '#E0F2FE' : '#4F46E5';
          if (s.fourPoint) {
            drawFourPointStar(ctx, s.r * 2.1);
          } else {
            ctx.beginPath();
            ctx.arc(0, 0, s.r, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        }

        // 8. Shooting stars
        if (enabled.has('shooting-stars')) {
          meteorCooldown -= 1;
          if (meteorCooldown <= 0) {
            meteorCooldown = 75 + Math.floor(Math.random() * 95);
            const fromRight = Math.random() > 0.35;
            meteors.push({
              x: fromRight ? width * (0.45 + Math.random() * 0.55) : width * Math.random() * 0.4,
              y: Math.random() * height * 0.32,
              vx: fromRight ? -(9 + Math.random() * 5) : 9 + Math.random() * 5,
              vy: 4.2 + Math.random() * 3.2,
              len: 65 + Math.random() * 55,
              alpha: 0.95,
            });
          }
          for (let i = meteors.length - 1; i >= 0; i--) {
            const m = meteors[i];
            m.x += m.vx;
            m.y += m.vy;
            m.alpha -= 0.017;
            if (m.alpha <= 0) {
              meteors.splice(i, 1);
              continue;
            }
            const mag = Math.hypot(m.vx, m.vy) || 1;
            const tailX = m.x - (m.vx / mag) * m.len;
            const tailY = m.y - (m.vy / mag) * m.len;
            const grad = ctx.createLinearGradient(m.x, m.y, tailX, tailY);
            grad.addColorStop(0, isDark ? `rgba(255,255,255,${m.alpha})` : `rgba(37,99,235,${m.alpha})`);
            grad.addColorStop(0.4, isDark ? `rgba(125,211,252,${m.alpha * 0.55})` : `rgba(56,189,248,${m.alpha * 0.45})`);
            grad.addColorStop(1, 'rgba(56,189,248,0)');
            ctx.strokeStyle = grad;
            ctx.lineWidth = 2;
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.moveTo(m.x, m.y);
            ctx.lineTo(tailX, tailY);
            ctx.stroke();

            ctx.fillStyle = isDark ? `rgba(255,255,255,${m.alpha})` : `rgba(37,99,235,${m.alpha})`;
            ctx.beginPath();
            ctx.arc(m.x, m.y, 2.2, 0, Math.PI * 2);
            ctx.fill();
          }
        }

        // 16. Constellation network
        if (nodes.length > 0) {
          const lineRgb = isDark ? '125, 211, 252' : '37, 99, 235';
          for (const n of nodes) {
            n.x += n.vx;
            n.y += n.vy;
            if (n.x < 0 || n.x > width) n.vx *= -1;
            if (n.y < 0 || n.y > height) n.vy *= -1;
          }
          for (let i = 0; i < nodes.length; i++) {
            const a = nodes[i];
            for (let j = i + 1; j < nodes.length; j++) {
              const b = nodes[j];
              const d = Math.hypot(a.x - b.x, a.y - b.y);
              if (d < 126) {
                ctx.strokeStyle = `rgba(${lineRgb}, ${(1 - d / 126) * (isDark ? 0.24 : 0.16)})`;
                ctx.lineWidth = 1;
                ctx.beginPath();
                ctx.moveTo(a.x, a.y);
                ctx.lineTo(b.x, b.y);
                ctx.stroke();
              }
            }
            const md = Math.hypot(a.x - mouseX, a.y - mouseY);
            if (md < 165) {
              ctx.strokeStyle = `rgba(${lineRgb}, ${(1 - md / 165) * (isDark ? 0.42 : 0.3)})`;
              ctx.lineWidth = 1.15;
              ctx.beginPath();
              ctx.moveTo(a.x, a.y);
              ctx.lineTo(mouseX, mouseY);
              ctx.stroke();
            }
            ctx.fillStyle = `rgba(${lineRgb}, ${isDark ? 0.55 : 0.36})`;
            ctx.beginPath();
            ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
            ctx.fill();
          }
        }

        // 17. Matrix code streams (subtle edge margins)
        if (matrixCols.length > 0) {
          ctx.font = '600 12px var(--font-mono, ui-monospace, SFMono-Regular, monospace)';
          for (const col of matrixCols) {
            col.y += col.speed;
            if (tickCount % 7 === 0) {
              const idx = Math.floor(Math.random() * col.chars.length);
              col.chars[idx] = codeGlyphs[Math.floor(Math.random() * codeGlyphs.length)];
            }
            if (col.y - col.chars.length * 16 > height) {
              col.y = -20;
            }
            for (let i = 0; i < col.chars.length; i++) {
              const cy = col.y - i * 16;
              if (cy < -16 || cy > height + 16) continue;
              const fade = 1 - i / col.chars.length;
              ctx.fillStyle =
                i === 0
                  ? isDark
                    ? 'rgba(56, 189, 248, 0.55)'
                    : 'rgba(37, 99, 235, 0.36)'
                  : isDark
                    ? `rgba(16, 185, 129, ${fade * 0.28})`
                    : `rgba(14, 116, 144, ${fade * 0.2})`;
              ctx.fillText(col.chars[i], col.x, cy);
            }
          }
        }

        // 1. Rain drops & bottom splash ripples
        if (rainDrops.length > 0) {
          ctx.lineWidth = 1.15;
          ctx.lineCap = 'round';
          for (const r of rainDrops) {
            r.x -= r.speed * 0.22;
            r.y += r.speed;
            if (r.y > height) {
              if (Math.random() < 0.28 && rainRipples.length < 22) {
                rainRipples.push({ x: r.x, y: height - 8 - Math.random() * 14, r: 1, maxR: 12 + Math.random() * 10, alpha: 0.32 });
              }
              r.y = -24;
              r.x = Math.random() * (width + 180);
            }
            ctx.strokeStyle = isDark
              ? `rgba(186, 230, 253, ${r.alpha})`
              : `rgba(59, 130, 246, ${r.alpha * 0.85})`;
            ctx.beginPath();
            ctx.moveTo(r.x, r.y);
            ctx.lineTo(r.x - r.len * 0.22, r.y + r.len);
            ctx.stroke();
          }
          for (let i = rainRipples.length - 1; i >= 0; i--) {
            const rp = rainRipples[i];
            rp.r += 0.65;
            rp.alpha *= 0.93;
            if (rp.r >= rp.maxR || rp.alpha < 0.02) {
              rainRipples.splice(i, 1);
              continue;
            }
            ctx.strokeStyle = isDark ? `rgba(186,230,253,${rp.alpha})` : `rgba(59,130,246,${rp.alpha})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.ellipse(rp.x, rp.y, rp.r, rp.r * 0.36, 0, 0, Math.PI * 2);
            ctx.stroke();
          }
        }

        // 2. Sakura petals
        for (const p of sakura) {
          p.phase += 0.024;
          p.rot += p.rotSpeed;
          p.x += p.speedX + Math.sin(p.phase) * 0.65 + scrollVel * 0.04;
          p.y += p.speedY - scrollVel * p.depth * 0.14;
          if (p.y > height + 20) {
            p.y = -20;
            p.x = Math.random() * width;
          } else if (p.y < -25) {
            p.y = height + 18;
          }
          if (p.x > width + 20) p.x = -20;
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.scale(1, 0.45 + Math.abs(Math.cos(p.phase * 1.4)) * 0.55);
          ctx.globalAlpha = 0.42 + p.depth * 0.44;
          drawSakuraPetal(ctx, p.size, p.color);
          ctx.restore();
        }

        // 3. Autumn maple leaves
        for (const m of maples) {
          m.phase += 0.02;
          m.rot += m.rotSpeed;
          m.x += m.speedX + Math.sin(m.phase) * 0.75;
          m.y += m.speedY - scrollVel * m.depth * 0.14;
          if (m.y > height + 24) {
            m.y = -24;
            m.x = Math.random() * width;
          } else if (m.y < -28) {
            m.y = height + 20;
          }
          if (m.x > width + 24) m.x = -24;
          if (m.x < -24) m.x = width + 24;
          ctx.save();
          ctx.translate(m.x, m.y);
          ctx.rotate(m.rot);
          ctx.scale(1, 0.5 + Math.abs(Math.sin(m.phase * 1.2)) * 0.5);
          ctx.globalAlpha = 0.45 + m.depth * 0.42;
          drawMapleLeaf(ctx, m.size, m.color);
          ctx.restore();
        }

        // 4. Fireflies glow
        for (const f of fireflies) {
          f.phase += f.pulseSpeed;
          f.vx += (Math.random() - 0.5) * 0.04;
          f.vy += (Math.random() - 0.5) * 0.04;
          f.vx = Math.max(-0.75, Math.min(0.75, f.vx));
          f.vy = Math.max(-0.75, Math.min(0.75, f.vy));
          f.x += f.vx;
          f.y += f.vy;
          if (f.x < -20) f.x = width + 20;
          if (f.x > width + 20) f.x = -20;
          if (f.y < -20) f.y = height + 20;
          if (f.y > height + 20) f.y = -20;
          const pulse = 0.22 + (Math.sin(f.phase) * 0.5 + 0.5) * 0.78;
          const halo = ctx.createRadialGradient(f.x, f.y, 0.5, f.x, f.y, f.size * 5.2);
          if (isDark) {
            halo.addColorStop(0, `rgba(254, 240, 138, ${pulse})`);
            halo.addColorStop(0.4, `rgba(250, 204, 21, ${pulse * 0.42})`);
            halo.addColorStop(1, 'rgba(250, 204, 21, 0)');
          } else {
            halo.addColorStop(0, `rgba(217, 119, 6, ${pulse * 0.85})`);
            halo.addColorStop(0.45, `rgba(245, 158, 11, ${pulse * 0.34})`);
            halo.addColorStop(1, 'rgba(245, 158, 11, 0)');
          }
          ctx.fillStyle = halo;
          ctx.beginPath();
          ctx.arc(f.x, f.y, f.size * 5.2, 0, Math.PI * 2);
          ctx.fill();
        }

        // 5. Ocean soap bubbles
        for (const b of bubbles) {
          b.phase += 0.022;
          b.y -= b.speedY;
          b.x += Math.sin(b.phase) * 0.48;
          if (b.y < -b.r - 12) {
            b.y = height + b.r + 12;
            b.x = Math.random() * width;
          }
          ctx.save();
          const rim = ctx.createRadialGradient(b.x - b.r * 0.3, b.y - b.r * 0.3, b.r * 0.1, b.x, b.y, b.r);
          rim.addColorStop(0, 'rgba(255, 255, 255, 0.08)');
          rim.addColorStop(0.75, `hsla(${b.hue}, 88%, ${isDark ? 72 : 55}%, 0.14)`);
          rim.addColorStop(1, `hsla(${(b.hue + 45) % 360}, 92%, ${isDark ? 78 : 52}%, 0.42)`);
          ctx.fillStyle = rim;
          ctx.beginPath();
          ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
          ctx.fill();

          ctx.strokeStyle = `hsla(${b.hue}, 85%, ${isDark ? 80 : 58}%, 0.34)`;
          ctx.lineWidth = 1;
          ctx.stroke();

          ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
          ctx.beginPath();
          ctx.ellipse(b.x - b.r * 0.35, b.y - b.r * 0.35, b.r * 0.24, b.r * 0.12, -Math.PI / 4, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        // 9. Sunbeam dust motes
        for (const d of dustMotes) {
          d.phase += 0.02;
          d.x += d.vx + Math.sin(d.phase) * 0.12;
          d.y += d.vy;
          if (d.x < width * 0.1 || d.y > height * 0.92) {
            d.x = width * (0.45 + Math.random() * 0.55);
            d.y = Math.random() * height * 0.35;
          }
          const alpha = 0.2 + (Math.sin(d.phase) * 0.5 + 0.5) * 0.48;
          ctx.fillStyle = isDark ? `rgba(254, 240, 138, ${alpha})` : `rgba(217, 119, 6, ${alpha * 0.75})`;
          ctx.beginPath();
          ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
          ctx.fill();
        }

        // 18. Floating sky lanterns
        for (const l of lanterns) {
          l.phase += 0.022;
          l.y -= l.speedY;
          l.x += Math.sin(l.phase) * 0.4;
          if (l.y < -l.size * 3) {
            l.y = height + l.size * 3;
            l.x = Math.random() * width;
          }
          ctx.save();
          ctx.translate(l.x, l.y);
          ctx.rotate(Math.sin(l.phase) * 0.07);
          ctx.globalAlpha = l.alpha;
          drawSkyLantern(ctx, l.size, l.phase, isDark);
          ctx.restore();
        }

        // 19. Ambient fireworks
        if (enabled.has('fireworks-ambient')) {
          fwCooldown -= 1;
          if (fwCooldown <= 0) {
            fwCooldown = 68 + Math.floor(Math.random() * 64);
            const leftSide = Math.random() > 0.5;
            const sx = leftSide ? width * (0.08 + Math.random() * 0.22) : width * (0.7 + Math.random() * 0.22);
            fwShells.push({
              x: sx,
              y: height + 10,
              vx: (Math.random() - 0.5) * 1.4,
              vy: -(8.5 + Math.random() * 3.2),
              targetY: height * (0.14 + Math.random() * 0.28),
              colors: fwPalettes[Math.floor(Math.random() * fwPalettes.length)],
            });
          }
          for (let i = fwShells.length - 1; i >= 0; i--) {
            const sh = fwShells[i];
            sh.x += sh.vx;
            sh.y += sh.vy;
            sh.vy += 0.11;
            ctx.fillStyle = '#FDE047';
            ctx.beginPath();
            ctx.arc(sh.x, sh.y, 2.5, 0, Math.PI * 2);
            ctx.fill();
            if (sh.y <= sh.targetY || sh.vy >= -0.4) {
              const count = isMobile ? 22 : 34;
              for (let k = 0; k < count; k++) {
                const ang = (Math.PI * 2 * k) / count + Math.random() * 0.14;
                const spd = 1.6 + Math.random() * 3.8;
                fwSparks.push({
                  x: sh.x,
                  y: sh.y,
                  vx: Math.cos(ang) * spd,
                  vy: Math.sin(ang) * spd,
                  alpha: 1,
                  decay: 0.015 + Math.random() * 0.014,
                  color: sh.colors[Math.floor(Math.random() * sh.colors.length)],
                  size: 1.8 + Math.random() * 1.6,
                });
              }
              fwShells.splice(i, 1);
            }
          }
          for (let i = fwSparks.length - 1; i >= 0; i--) {
            const sp = fwSparks[i];
            sp.x += sp.vx;
            sp.y += sp.vy;
            sp.vx *= 0.975;
            sp.vy = sp.vy * 0.975 + 0.055;
            sp.alpha -= sp.decay;
            if (sp.alpha <= 0) {
              fwSparks.splice(i, 1);
              continue;
            }
            ctx.save();
            ctx.globalAlpha = sp.alpha;
            ctx.fillStyle = sp.color;
            ctx.beginPath();
            ctx.arc(sp.x, sp.y, sp.size, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          }
        }

        // 12. Cursor sparkles
        for (let i = sparkles.length - 1; i >= 0; i--) {
          const sp = sparkles[i];
          sp.x += sp.vx;
          sp.y += sp.vy;
          sp.alpha -= 0.028;
          if (sp.alpha <= 0) {
            sparkles.splice(i, 1);
            continue;
          }
          ctx.save();
          ctx.translate(sp.x, sp.y);
          ctx.globalAlpha = sp.alpha;
          ctx.fillStyle = sp.color;
          drawFourPointStar(ctx, sp.size * sp.alpha + 1.5);
          ctx.restore();
        }

        // 13. Click ripples
        for (let i = ripples.length - 1; i >= 0; i--) {
          const rp = ripples[i];
          if (rp.delay > 0) {
            rp.delay -= 1;
            continue;
          }
          rp.r += (rp.maxR - rp.r) * 0.11 + 0.8;
          rp.alpha *= 0.935;
          if (rp.r >= rp.maxR || rp.alpha < 0.02) {
            ripples.splice(i, 1);
            continue;
          }
          ctx.strokeStyle = isDark
            ? `rgba(56, 189, 248, ${rp.alpha})`
            : `rgba(37, 99, 235, ${rp.alpha})`;
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
          ctx.stroke();
        }

        // 14. Click confetti
        for (let i = confettis.length - 1; i >= 0; i--) {
          const cf = confettis[i];
          cf.x += cf.vx;
          cf.y += cf.vy;
          cf.vx *= 0.975;
          cf.vy += 0.16;
          cf.rot += cf.rotSpeed;
          cf.alpha -= 0.018;
          if (cf.alpha <= 0) {
            confettis.splice(i, 1);
            continue;
          }
          ctx.save();
          ctx.translate(cf.x, cf.y);
          ctx.rotate(cf.rot);
          ctx.scale(Math.max(0.25, Math.abs(Math.cos(cf.rot * 1.8))), 1);
          ctx.globalAlpha = cf.alpha;
          ctx.fillStyle = cf.color;
          ctx.fillRect(-cf.size, -cf.size * 0.45, cf.size * 2, cf.size * 0.9);
          ctx.restore();
        }
      }
      rafId = window.requestAnimationFrame(draw);
    };

    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    document.addEventListener('visibilitychange', onVisibility);
    rafId = window.requestAnimationFrame(draw);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('visibilitychange', onVisibility);
      ctx.clearRect(0, 0, width, height);
    };
  }, [hasCanvas, activeKey, isDark]);

  if (activeList.length === 0) return null;

  return (
    <>
      {hasAurora && (
        <div className={`${styles.auroraWrap} ${isDark ? styles.auroraDark : ''}`} aria-hidden="true">
          <div className={styles.auroraBandA} />
          <div className={styles.auroraBandB} />
        </div>
      )}

      {hasSunbeam && (
        <div className={`${styles.sunbeamWrap} ${isDark ? styles.sunbeamDark : ''}`} aria-hidden="true">
          <div className={styles.sunbeamRay} />
        </div>
      )}

      {hasSpotlight && (
        <div
          ref={spotlightRef}
          className={`${styles.spotlight} ${isDark ? styles.spotlightDark : ''}`}
          aria-hidden="true"
        />
      )}

      {hasCanvas && <canvas ref={canvasRef} className={styles.canvas} aria-hidden="true" />}

      {hasScrollBar && (
        <div className={styles.scrollBarTrack} aria-hidden="true">
          <div ref={scrollFillRef} className={styles.scrollBarFill} />
        </div>
      )}
    </>
  );
}
