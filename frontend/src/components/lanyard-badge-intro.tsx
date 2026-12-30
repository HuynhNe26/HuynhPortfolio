'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { useLanguage } from '@/context/language-context';
import { useTheme } from '@/context/theme-context';
import {
  hasIntroCompletedThisLoad,
  hasSeenIntroInSession,
  markIntroCompleted,
  markIntroMetricStep,
  markIntroSlotDocked,
  markIntroStarted,
} from '@/lib/intro-badge-state';
import styles from './lanyard-badge-intro.module.css';

interface LanyardBadgeIntroProps {
  enabled?: boolean;
  name?: string;
  englishName?: string;
  roleVi?: string;
  roleEn?: string;
  avatarUrl?: string;
  gpa?: string;
  previewMode?: boolean;
  onPreviewDone?: () => void;
}

interface BoxRect {
  left: number;
  top: number;
  width: number;
  height: number;
  fontSize?: number;
  fontWeight?: string;
  letterSpacing?: string;
  lineHeight?: string;
  fontFamily?: string;
  paddingTop?: string;
  paddingBottom?: string;
  paddingRight?: string;
  backgroundImage?: string;
  color?: string;
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function LanyardBadgeIntro({
  enabled = true,
  name = 'Nguyễn Hoàng Huynh',
  englishName = 'Nguyen Hoang Huynh',
  roleVi = 'Lập trình viên Web',
  roleEn = 'Web Developer',
  avatarUrl = '/avatar.jpg',
  previewMode = false,
  onPreviewDone,
}: LanyardBadgeIntroProps) {
  const pathname = usePathname();
  const { lang } = useLanguage();
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  const vi = lang === 'vi';

  const displayName = vi ? name : englishName || name;
  const displayRole = vi ? roleVi : roleEn;
  const [firstWord, ...restWords] = displayName.trim().split(/\s+/);
  const restText = restWords.length > 0 ? restWords.join(' ') : firstWord;

  // Client-only activation (pre-paint inline script in SiteLayout keeps target slots empty on fresh tabs -> NEVER traps SSR white screen!)
  const [visible, setVisible] = useState<boolean>(previewMode);
  const [passThrough, setPassThrough] = useState(false);

  const backdropRef = useRef<HTMLDivElement | null>(null);
  const emptySlotRef = useRef<HTMLDivElement | null>(null);
  const lockFlashRef = useRef<HTMLDivElement | null>(null);
  const badgeWrapRef = useRef<HTMLDivElement | null>(null);
  const badgeCardRef = useRef<HTMLDivElement | null>(null);
  const sheenRef = useRef<HTMLDivElement | null>(null);

  const cardLogoRef = useRef<HTMLDivElement | null>(null);
  const cardPhotoRef = useRef<HTMLDivElement | null>(null);
  const cardNameFirstRef = useRef<HTMLSpanElement | null>(null);
  const cardNameRestRef = useRef<HTMLSpanElement | null>(null);
  const cardBarcodeRef = useRef<HTMLDivElement | null>(null);

  const flyLogoRef = useRef<HTMLDivElement | null>(null);
  const flyPhotoRef = useRef<HTMLDivElement | null>(null);
  const flyFirstRef = useRef<HTMLDivElement | null>(null);
  const flyRestRef = useRef<HTMLDivElement | null>(null);
  const analyzerRef = useRef<HTMLDivElement | null>(null);
  const analyzerSvgRef = useRef<SVGSVGElement | null>(null);
  const laserRef = useRef<HTMLDivElement | null>(null);

  const lanyardSvgRef = useRef<SVGSVGElement | null>(null);
  const strapLeftRef = useRef<SVGPathElement | null>(null);
  const strapRightRef = useRef<SVGPathElement | null>(null);
  const claspGroupRef = useRef<SVGGElement | null>(null);

  const startedRef = useRef(false);
  const finishedRef = useRef(false);
  const onPreviewDoneRef = useRef(onPreviewDone);
  onPreviewDoneRef.current = onPreviewDone;

  const finishIntro = useCallback(() => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    setVisible(false);
    if (previewMode) {
      onPreviewDoneRef.current?.();
    } else {
      markIntroCompleted();
    }
  }, [previewMode]);

  // Decide once on client mount whether to play the intro
  useEffect(() => {
    if (previewMode) {
      finishedRef.current = false;
      setVisible(true);
      return;
    }

    if (!enabled || pathname !== '/') {
      setVisible(false);
      if (!hasIntroCompletedThisLoad()) {
        markIntroCompleted();
      }
      return;
    }

    if (startedRef.current) {
      // Strict Mode remount while already running — ensure visible stays true
      if (!finishedRef.current) {
        markIntroStarted();
        setVisible(true);
      }
      return;
    }

    // Reloaded in same tab, jumped directly to a section hash (#projects / #contact), or scrolled deep -> DO NOT replay
    const hasTargetHash =
      Boolean(window.location.hash) &&
      window.location.hash !== '#home' &&
      window.location.hash !== '#top';
    if (hasIntroCompletedThisLoad() || hasSeenIntroInSession() || hasTargetHash || window.scrollY > 120) {
      setVisible(false);
      markIntroCompleted();
      return;
    }

    startedRef.current = true;
    finishedRef.current = false;
    markIntroStarted();
    setVisible(true);
  }, [enabled, pathname, previewMode]);

  // Run the 60fps physical choreography unconditionally whenever visible === true
  useEffect(() => {
    if (!visible) return;

    finishedRef.current = false;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const isMob = vw < 640;
    const badgeW = isMob ? 214 : 248;
    const badgeH = isMob ? 316 : 362;
    const anchorX = vw * 0.5;
    const hangY = isMob ? vh * 0.36 : vh * 0.42;
    const pullDeltaY = isMob ? 68 : 96;

    const measureTargets = () => {
      const curVw = window.innerWidth;
      const curVh = window.innerHeight;
      const mob = curVw < 768;

      const grab = (selector: string, fallback: BoxRect): BoxRect => {
        if (!previewMode) {
          const el = document.querySelector<HTMLElement>(selector);
          if (el) {
            const r = el.getBoundingClientRect();
            const cs = window.getComputedStyle(el);
            if (r.width > 6 && r.height > 6) {
              return {
                left: r.left,
                top: r.top,
                width: r.width,
                height: r.height,
                fontSize: parseFloat(cs.fontSize) || undefined,
                fontWeight: cs.fontWeight || undefined,
                letterSpacing: cs.letterSpacing || undefined,
                lineHeight: cs.lineHeight || undefined,
                fontFamily: cs.fontFamily || undefined,
                paddingTop: cs.paddingTop || undefined,
                paddingBottom: cs.paddingBottom || undefined,
                paddingRight: cs.paddingRight || undefined,
                backgroundImage: cs.backgroundImage && cs.backgroundImage !== 'none' ? cs.backgroundImage : undefined,
                color: cs.color || undefined,
              };
            }
          }
        }
        return fallback;
      };

      const logo = grab('.hh-brand-logo', {
        left: mob ? 18 : Math.max(32, (curVw - 1180) / 2),
        top: 22,
        width: 210,
        height: 28,
      });

      const photoW = mob ? Math.min(280, curVw - 56) : Math.min(370, curVw * 0.31);
      const photoH = Math.min(photoW * 1.15, curVh * 0.46);
      const photo = grab('.hh-portrait-photo', {
        left: mob ? (curVw - photoW) / 2 : curVw * 0.68 - photoW / 2,
        top: mob ? curVh * 0.36 : Math.max(110, curVh * 0.22),
        width: photoW,
        height: photoH,
      });

      const nameFirst = grab('.hh-name-first', {
        left: mob ? curVw * 0.32 : Math.max(36, (curVw - 1180) / 2),
        top: mob ? 112 : Math.max(175, curVh * 0.28),
        width: 190,
        height: 60,
        fontSize: mob ? 38 : 64,
      });

      const nameRest = grab('.hh-name-highlight', {
        left: nameFirst.left,
        top: nameFirst.top + (nameFirst.height || 60) + 6,
        width: 340,
        height: 62,
        fontSize: nameFirst.fontSize ?? (mob ? 38 : 64),
      });

      const metrics = grab('.hh-metrics-group', {
        left: mob ? 24 : Math.max(36, (curVw - 1180) / 2),
        top: curVh - 110,
        width: mob ? curVw - 48 : 480,
        height: 64,
      });

      return { logo, photo, nameFirst, nameRest, metrics };
    };

    let targets = measureTargets();

    const syncEmptySlot = () => {
      targets = measureTargets();
      if (emptySlotRef.current) {
        emptySlotRef.current.style.left = `${targets.photo.left}px`;
        emptySlotRef.current.style.top = `${targets.photo.top}px`;
        emptySlotRef.current.style.width = `${targets.photo.width}px`;
        emptySlotRef.current.style.height = `${targets.photo.height}px`;
      }
      if (lockFlashRef.current) {
        lockFlashRef.current.style.left = `${targets.photo.left}px`;
        lockFlashRef.current.style.top = `${targets.photo.top}px`;
        lockFlashRef.current.style.width = `${targets.photo.width}px`;
        lockFlashRef.current.style.height = `${targets.photo.height}px`;
      }
      // Match exact real Hero H1 font metrics & gradient on flying words for 0px-shift seamless dock
      if (flyFirstRef.current) {
        if (targets.nameFirst.fontFamily) flyFirstRef.current.style.fontFamily = targets.nameFirst.fontFamily;
        if (targets.nameFirst.fontWeight) flyFirstRef.current.style.fontWeight = targets.nameFirst.fontWeight;
        if (targets.nameFirst.letterSpacing) flyFirstRef.current.style.letterSpacing = targets.nameFirst.letterSpacing;
        if (targets.nameFirst.lineHeight) flyFirstRef.current.style.lineHeight = targets.nameFirst.lineHeight;
        if (targets.nameFirst.paddingTop) flyFirstRef.current.style.paddingTop = targets.nameFirst.paddingTop;
        if (targets.nameFirst.paddingBottom) flyFirstRef.current.style.paddingBottom = targets.nameFirst.paddingBottom;
        if (targets.nameFirst.color) flyFirstRef.current.style.color = targets.nameFirst.color;
      }
      if (flyRestRef.current) {
        if (targets.nameRest.fontFamily) flyRestRef.current.style.fontFamily = targets.nameRest.fontFamily;
        if (targets.nameRest.fontWeight) flyRestRef.current.style.fontWeight = targets.nameRest.fontWeight;
        if (targets.nameRest.letterSpacing) flyRestRef.current.style.letterSpacing = targets.nameRest.letterSpacing;
        if (targets.nameRest.lineHeight) flyRestRef.current.style.lineHeight = targets.nameRest.lineHeight;
        if (targets.nameRest.paddingTop) flyRestRef.current.style.paddingTop = targets.nameRest.paddingTop;
        if (targets.nameRest.paddingBottom) flyRestRef.current.style.paddingBottom = targets.nameRest.paddingBottom;
        if (targets.nameRest.paddingRight) flyRestRef.current.style.paddingRight = targets.nameRest.paddingRight;
        if (targets.nameRest.backgroundImage) {
          flyRestRef.current.style.backgroundImage = targets.nameRest.backgroundImage;
          flyRestRef.current.style.backgroundSize = '200% 100%';
        }
      }
    };
    syncEmptySlot();

    let originsCaptured = false;
    let origLogo: BoxRect = { left: anchorX - 70, top: hangY + pullDeltaY - 140, width: 140, height: 18 };
    let origPhoto: BoxRect = { left: anchorX - 110, top: hangY + pullDeltaY - 110, width: 220, height: 210 };
    let origFirst: BoxRect = { left: anchorX - 105, top: hangY + pullDeltaY + 100, width: 64, height: 18 };
    let origRest: BoxRect = { left: anchorX - 38, top: hangY + pullDeltaY + 100, width: 110, height: 18 };
    let origBarcode: BoxRect = { left: anchorX - 50, top: hangY + pullDeltaY + 148, width: 100, height: 18 };

    const captureBadgeOrigins = () => {
      const readBox = (el: HTMLElement | null, fb: BoxRect): BoxRect => {
        if (!el) return fb;
        const r = el.getBoundingClientRect();
        return r.width > 2 && r.height > 2
          ? { left: r.left, top: r.top, width: r.width, height: r.height }
          : fb;
      };
      origLogo = readBox(cardLogoRef.current, origLogo);
      origPhoto = readBox(cardPhotoRef.current, origPhoto);
      origFirst = readBox(cardNameFirstRef.current, origFirst);
      origRest = readBox(cardNameRestRef.current, origRest);
      origBarcode = readBox(cardBarcodeRef.current, origBarcode);
      originsCaptured = true;
    };

    const updateLanyardSvg = (
      slotX: number,
      slotY: number,
      swingDeg: number,
      tension: number,
      retractProgress: number
    ) => {
      if (!strapLeftRef.current || !strapRightRef.current || !claspGroupRef.current) return;
      const topAnchorX = window.innerWidth * 0.5;
      const retractOffset = retractProgress > 0 ? easeInOutCubic(retractProgress) * (slotY + 140) : 0;
      const effSlotY = slotY - retractOffset;
      const effSlotX = lerp(slotX, topAnchorX, retractProgress);
      const claspY = effSlotY - 12;

      const slack = (1 - tension * 0.85) * Math.sin((swingDeg * Math.PI) / 180) * 34;
      const midY = claspY * 0.52;

      strapLeftRef.current.setAttribute(
        'd',
        `M ${topAnchorX - 30} -18 Q ${lerp(topAnchorX - 24, effSlotX - 6, 0.52) - slack} ${midY} ${effSlotX - 6} ${claspY - 16}`
      );
      strapRightRef.current.setAttribute(
        'd',
        `M ${topAnchorX + 30} -18 Q ${lerp(topAnchorX + 24, effSlotX + 6, 0.52) - slack} ${midY} ${effSlotX + 6} ${claspY - 16}`
      );
      claspGroupRef.current.setAttribute(
        'transform',
        `translate(${effSlotX}, ${claspY}) rotate(${swingDeg * (1 - retractProgress)})`
      );
      if (lanyardSvgRef.current) {
        lanyardSvgRef.current.style.opacity = String(clamp01(1 - retractProgress * 1.25));
      }
    };

    // Graceful, physical, readable timeline (ms)
    const T_DROP_END = 950;
    const T_PULL_END = 1650;
    const T_LOGO_START = 1650;
    const T_LOGO_END = 2480;
    const T_PHOTO_START = 1660;
    const T_PHOTO_END = 2620;
    const T_FIRST_START = 1650;
    const T_FIRST_END = 2580;
    const T_REST_START = 2160;
    const T_REST_END = 3120;
    const T_BARCODE_IN_START = 2200;
    const T_BARCODE_IN_END = 2720;
    const T_SCAN_END = 3840;
    const T_METRICS_DEPLOY_END = 4220;
    const T_TOTAL = 4340;

    const docked = {
      logo: false,
      photo: false,
      nameFirst: false,
      nameRest: false,
      metrics: false,
      metricStep: 0,
    };

    const startMs = performance.now();
    let rafId = 0;
    // Background-tab / throttled-rAF safety net: guarantees intro NEVER hangs
    const safetyTimer = window.setTimeout(() => {
      document.body.style.overflow = prevOverflow;
      finishIntro();
    }, T_TOTAL + 1400);

    const tick = (now: number) => {
      const elapsed = now - startMs;

      if (elapsed >= T_PULL_END - 120 && elapsed <= T_PULL_END + 20) {
        syncEmptySlot();
      }

      if (elapsed < T_PULL_END) {
        let cx = anchorX;
        let cy = hangY;
        let rotZ = 0;
        let rotX = 0;
        let rotY = 0;
        let tension = 0;
        let backdropOpacity = 0.96;
        let emptySlotOpacity = 0;
        let sheenX = -45;

        if (elapsed < T_DROP_END) {
          const u = clamp01(elapsed / T_DROP_END);
          const dropSpring = 1 - Math.exp(-5.5 * u) * Math.cos(10.8 * u);
          cy = lerp(-badgeH * 0.72, hangY, dropSpring);
          rotZ = Math.exp(-3.5 * u) * Math.sin(8.5 * u + 0.5) * 13;
          rotX = Math.exp(-4.2 * u) * Math.cos(7.5 * u) * 15;
          rotY = Math.sin(u * Math.PI * 2) * 4.5;
          cx = anchorX + Math.sin((rotZ * Math.PI) / 180) * 24;
          sheenX = lerp(-60, 45, u);
        } else {
          const u = clamp01((elapsed - T_DROP_END) / (T_PULL_END - T_DROP_END));
          const pull = easeInOutCubic(u);
          cy = hangY + pull * pullDeltaY;
          rotZ = -3.2 * Math.sin(pull * Math.PI);
          rotX = -11 * Math.sin(pull * Math.PI * 0.85);
          tension = pull;
          backdropOpacity = lerp(0.96, 0, easeOutCubic(u));
          emptySlotOpacity = Math.sin(u * Math.PI * 0.85) * 0.92;
          sheenX = lerp(45, 110, u);
        }

        if (backdropRef.current) backdropRef.current.style.opacity = String(backdropOpacity);
        if (emptySlotRef.current) emptySlotRef.current.style.opacity = String(emptySlotOpacity);
        if (badgeWrapRef.current) {
          badgeWrapRef.current.style.opacity = '1';
          badgeWrapRef.current.style.width = `${badgeW}px`;
          badgeWrapRef.current.style.height = `${badgeH}px`;
          badgeWrapRef.current.style.transform = `translate3d(${cx - badgeW / 2}px, ${cy - badgeH / 2}px, 0) rotateZ(${rotZ}deg)`;
        }
        if (badgeCardRef.current) {
          badgeCardRef.current.style.transform = `rotateX(${rotX}deg) rotateY(${rotY}deg)`;
        }
        if (sheenRef.current) {
          sheenRef.current.style.transform = `translateX(${sheenX}%)`;
        }

        const rad = (rotZ * Math.PI) / 180;
        const slotOffsetY = -(badgeH / 2) + 14;
        updateLanyardSvg(
          cx - Math.sin(rad) * slotOffsetY,
          cy + Math.cos(rad) * slotOffsetY,
          rotZ,
          tension,
          0
        );
      } else {
        if (!originsCaptured) {
          syncEmptySlot();
          captureBadgeOrigins();
          setPassThrough(true);
          // Hide detached inner elements inside the card shell so pieces visibly lift OFF the badge!
          if (cardLogoRef.current) cardLogoRef.current.style.opacity = '0';
          if (cardPhotoRef.current) cardPhotoRef.current.style.opacity = '0';
          if (cardNameFirstRef.current) cardNameFirstRef.current.style.opacity = '0';
          if (cardNameRestRef.current) cardNameRestRef.current.style.opacity = '0';
          if (cardBarcodeRef.current) cardBarcodeRef.current.style.opacity = '0';
        }

        if (backdropRef.current) backdropRef.current.style.opacity = '0';

        const retractU = clamp01((elapsed - T_PULL_END) / 420);
        updateLanyardSvg(anchorX, hangY + pullDeltaY - badgeH / 2 + 14, 0, 1, retractU);

        const shellFade = clamp01(1 - (elapsed - T_PULL_END) / 260);
        if (badgeWrapRef.current) {
          badgeWrapRef.current.style.opacity = String(shellFade);
          badgeWrapRef.current.style.transform = `translate3d(${anchorX - badgeW / 2}px, ${hangY + pullDeltaY - badgeH / 2}px, 0) scale(${lerp(1, 0.94, 1 - shellFade)})`;
        }

        // 1. LOGO -> NAVBAR (.hh-brand-logo)
        if (flyLogoRef.current) {
          const u = clamp01((elapsed - T_LOGO_START) / (T_LOGO_END - T_LOGO_START));
          const fly = easeInOutCubic(u);
          const x = lerp(origLogo.left, targets.logo.left, fly);
          const y = lerp(origLogo.top, targets.logo.top, fly) - Math.sin(u * Math.PI) * 34;
          const sc = lerp(0.84, 1, fly);
          if (u >= 0.99 && !docked.logo) {
            docked.logo = true;
            if (!previewMode) markIntroSlotDocked('logo');
          }
          const postHand = clamp01((elapsed - T_LOGO_END) / 90);
          const fadeOut = previewMode
            ? elapsed < T_METRICS_DEPLOY_END
              ? 1
              : clamp01(1 - (elapsed - T_METRICS_DEPLOY_END) / 200)
            : clamp01(1 - postHand);
          flyLogoRef.current.style.opacity = String(fadeOut);
          flyLogoRef.current.style.transform = `translate3d(${x}px, ${y}px, 0) scale(${sc})`;
        }

        // 2. PORTRAIT PHOTO -> EMPTY RIGHT HERO SLOT (.hh-portrait-photo)
        if (flyPhotoRef.current) {
          const u = clamp01((elapsed - T_PHOTO_START) / (T_PHOTO_END - T_PHOTO_START));
          const fly = easeInOutCubic(u);
          const x = lerp(origPhoto.left, targets.photo.left, fly);
          const y = lerp(origPhoto.top, targets.photo.top, fly) + Math.sin(u * Math.PI) * 18;
          const w = lerp(origPhoto.width, targets.photo.width, fly);
          const h = lerp(origPhoto.height, targets.photo.height, fly);
          const rad = lerp(15, 28, fly);

          const postDock = clamp01((elapsed - T_PHOTO_END) / 220);
          const alpha = previewMode
            ? elapsed < T_METRICS_DEPLOY_END
              ? 1
              : clamp01(1 - (elapsed - T_METRICS_DEPLOY_END) / 200)
            : clamp01(1 - postDock);

          flyPhotoRef.current.style.opacity = String(alpha);
          flyPhotoRef.current.style.width = `${w}px`;
          flyPhotoRef.current.style.height = `${h}px`;
          flyPhotoRef.current.style.borderRadius = `${rad}px`;
          flyPhotoRef.current.style.transform = `translate3d(${x}px, ${y}px, 0)`;

          if (emptySlotRef.current) {
            emptySlotRef.current.style.opacity = String(clamp01((1 - u * 1.15) * 0.9));
          }

          if (u >= 0.99 && !docked.photo) {
            docked.photo = true;
            if (!previewMode) markIntroSlotDocked('photo');
          }

          if (lockFlashRef.current) {
            const flashU = clamp01((elapsed - (T_PHOTO_END - 40)) / 360);
            const flashAlpha = flashU > 0 && flashU < 1 ? Math.sin(flashU * Math.PI) * 0.8 : 0;
            lockFlashRef.current.style.opacity = String(flashAlpha);
            lockFlashRef.current.style.transform = `scale(${1 + flashU * 0.04})`;
          }
        }

        // 3. NAME PART 1: "Nguyễn" detaches immediately from badge and glides LEFT into empty line 1
        if (flyFirstRef.current) {
          const u = clamp01((elapsed - T_FIRST_START) / (T_FIRST_END - T_FIRST_START));
          const fly = easeInOutCubic(u);
          const targetFont = targets.nameFirst.fontSize ?? (isMob ? 38 : 64);
          const curFont = lerp(14, targetFont, fly);
          const x = lerp(origFirst.left, targets.nameFirst.left, fly);
          const y = lerp(origFirst.top, targets.nameFirst.top, fly) - Math.sin(u * Math.PI) * 24;

          // Zero-blink handoff: reveal real Hero word right at exact arrival, then release clone
          if (u >= 0.99 && !docked.nameFirst) {
            docked.nameFirst = true;
            if (!previewMode) markIntroSlotDocked('nameFirst');
          }
          const postHand = clamp01((elapsed - T_FIRST_END) / 90);
          const visibleAlpha = previewMode
            ? elapsed < T_METRICS_DEPLOY_END
              ? 1
              : clamp01(1 - (elapsed - T_METRICS_DEPLOY_END) / 200)
            : clamp01(1 - postHand);

          flyFirstRef.current.style.opacity = String(visibleAlpha);
          flyFirstRef.current.style.fontSize = `${curFont}px`;
          flyFirstRef.current.style.transform = `translate3d(${x}px, ${y}px, 0)`;
        }

        // 4. NAME PART 2: "Hoàng Huynh" hovers visibly where it detached while "Nguyễn" flies ahead,
        //    then glides LEFT into empty line 2 right behind it!
        if (flyRestRef.current) {
          const targetFont = targets.nameRest.fontSize ?? (isMob ? 38 : 64);
          if (elapsed < T_REST_START) {
            const hoverU = clamp01((elapsed - T_PULL_END) / (T_REST_START - T_PULL_END));
            const hoverLift = Math.sin(hoverU * Math.PI) * 4;
            flyRestRef.current.style.opacity = '1';
            flyRestRef.current.style.fontSize = `${lerp(14, 17, hoverU)}px`;
            flyRestRef.current.style.transform = `translate3d(${origRest.left}px, ${origRest.top - hoverLift}px, 0)`;
          } else {
            const u = clamp01((elapsed - T_REST_START) / (T_REST_END - T_REST_START));
            const fly = easeInOutCubic(u);
            const curFont = lerp(17, targetFont, fly);
            const x = lerp(origRest.left, targets.nameRest.left, fly);
            const y = lerp(origRest.top, targets.nameRest.top, fly) - Math.sin(u * Math.PI) * 20;

            if (u >= 0.99 && !docked.nameRest) {
              docked.nameRest = true;
              if (!previewMode) markIntroSlotDocked('nameRest');
            }
            const postHand = clamp01((elapsed - T_REST_END) / 90);
            const visibleAlpha = previewMode
              ? elapsed < T_METRICS_DEPLOY_END
                ? 1
                : clamp01(1 - (elapsed - T_METRICS_DEPLOY_END) / 200)
              : clamp01(1 - postHand);

            flyRestRef.current.style.opacity = String(visibleAlpha);
            flyRestRef.current.style.fontSize = `${curFont}px`;
            flyRestRef.current.style.transform = `translate3d(${x}px, ${y}px, 0)`;
          }
        }

        // 5. BARCODE -> FLIES DIRECTLY ONTO BOTTOM 4 METRICS (.hh-metrics-group) & LASER-DECODES THEM LEFT -> RIGHT
        if (analyzerRef.current) {
          const targetW = Math.max(220, targets.metrics.width);
          const targetH = Math.max(46, Math.min(68, targets.metrics.height));
          const targetX = targets.metrics.left;
          const targetY = targets.metrics.top + (targets.metrics.height - targetH) * 0.5;

          if (elapsed < T_BARCODE_IN_START) {
            analyzerRef.current.style.opacity = '0';
          } else if (elapsed < T_BARCODE_IN_END) {
            const u = easeOutCubic(clamp01((elapsed - T_BARCODE_IN_START) / (T_BARCODE_IN_END - T_BARCODE_IN_START)));
            const w = lerp(origBarcode.width, targetW, u);
            const h = lerp(Math.max(18, origBarcode.height), targetH, u);
            const x = lerp(origBarcode.left, targetX, u);
            const y = lerp(origBarcode.top, targetY, u) + Math.sin(u * Math.PI) * 14;
            analyzerRef.current.style.opacity = String(clamp01(u * 1.45));
            analyzerRef.current.style.width = `${w}px`;
            analyzerRef.current.style.height = `${h}px`;
            analyzerRef.current.style.transform = `translate3d(${x}px, ${y}px, 0)`;
            if (analyzerSvgRef.current) {
              analyzerSvgRef.current.style.clipPath = 'inset(0 0 0 0)';
              analyzerSvgRef.current.style.opacity = '1';
            }
            if (laserRef.current) laserRef.current.style.opacity = '0';
          } else if (elapsed < T_SCAN_END) {
            const u = clamp01((elapsed - T_BARCODE_IN_END) / (T_SCAN_END - T_BARCODE_IN_END));
            analyzerRef.current.style.opacity = '1';
            analyzerRef.current.style.width = `${targetW}px`;
            analyzerRef.current.style.height = `${targetH}px`;
            analyzerRef.current.style.transform = `translate3d(${targetX}px, ${targetY}px, 0)`;

            // Pass 1 (0 -> 0.34): rapid optical lock sweep right -> left
            // Pass 2 (0.34 -> 1.0): decode sweep left -> right erasing barcode & revealing each of the 4 metrics in place!
            if (u < 0.34) {
              const p1 = easeInOutCubic(u / 0.34);
              const laserX = lerp(targetW - 4, 0, p1);
              if (analyzerSvgRef.current) {
                analyzerSvgRef.current.style.clipPath = 'inset(0 0 0 0)';
                analyzerSvgRef.current.style.opacity = '1';
              }
              if (laserRef.current) {
                laserRef.current.style.opacity = '1';
                laserRef.current.style.transform = `translateX(${laserX}px)`;
              }
            } else {
              const p2 = easeInOutCubic((u - 0.34) / 0.66);
              const laserX = lerp(0, targetW - 3, p2);
              if (analyzerSvgRef.current) {
                analyzerSvgRef.current.style.clipPath = `inset(0 0 0 ${(p2 * 100).toFixed(2)}%)`;
                analyzerSvgRef.current.style.opacity = String(clamp01(1 - Math.max(0, p2 - 0.85) / 0.15));
              }
              if (laserRef.current) {
                laserRef.current.style.opacity = String(clamp01(1 - Math.max(0, p2 - 0.9) / 0.1));
                laserRef.current.style.transform = `translateX(${laserX}px)`;
              }

              if (!docked.metrics) {
                docked.metrics = true;
                if (!previewMode) markIntroSlotDocked('metrics');
              }

              const nextStep = p2 >= 0.8 ? 4 : p2 >= 0.56 ? 3 : p2 >= 0.31 ? 2 : p2 >= 0.08 ? 1 : 0;
              if (nextStep > docked.metricStep) {
                docked.metricStep = nextStep;
                if (!previewMode && nextStep >= 1) {
                  markIntroMetricStep(nextStep as 1 | 2 | 3 | 4);
                }
              }
            }
          } else {
            const u = clamp01((elapsed - T_SCAN_END) / (T_METRICS_DEPLOY_END - T_SCAN_END));
            if (laserRef.current) laserRef.current.style.opacity = '0';
            if (analyzerSvgRef.current) analyzerSvgRef.current.style.opacity = '0';
            analyzerRef.current.style.opacity = String(clamp01(1 - u * 2));

            if (!docked.metrics) {
              docked.metrics = true;
              if (!previewMode) markIntroSlotDocked('metrics');
            }
            if (docked.metricStep < 4) {
              docked.metricStep = 4;
              if (!previewMode) markIntroMetricStep(4);
            }
          }
        }
      }

      if (elapsed >= T_TOTAL) {
        document.body.style.overflow = prevOverflow;
        finishIntro();
        return;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    const onResize = () => syncEmptySlot();
    window.addEventListener('resize', onResize, { passive: true });
    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.clearTimeout(safetyTimer);
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      document.body.style.overflow = prevOverflow;
    };
  }, [visible, previewMode, finishIntro]);

  if (!visible) return null;

  return (
    <div
      className={`${styles.stage} ${passThrough ? styles.stagePassThrough : ''}`}
      role="presentation"
      aria-hidden={!previewMode}
    >
      <div
        ref={backdropRef}
        className={`${styles.backdrop} ${isDark ? styles.backdropDark : ''}`}
      />

      <div
        ref={emptySlotRef}
        className={`${styles.emptySlot} ${isDark ? styles.emptySlotDark : ''}`}
      />

      <div ref={lockFlashRef} className={styles.lockFlash} />

      <svg ref={lanyardSvgRef} className={styles.lanyardSvg} aria-hidden="true">
        <defs>
          <linearGradient id="hhLanyardRibbon" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#0F172A" />
            <stop offset="35%" stopColor="#1E3A8A" />
            <stop offset="50%" stopColor="#2563EB" />
            <stop offset="65%" stopColor="#1E3A8A" />
            <stop offset="100%" stopColor="#0F172A" />
          </linearGradient>
          <linearGradient id="hhClaspMetal" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#F8FAFC" />
            <stop offset="48%" stopColor="#94A3B8" />
            <stop offset="100%" stopColor="#475569" />
          </linearGradient>
        </defs>
        <path
          ref={strapLeftRef}
          fill="none"
          stroke="url(#hhLanyardRibbon)"
          strokeWidth="12"
          strokeLinecap="round"
        />
        <path
          ref={strapRightRef}
          fill="none"
          stroke="url(#hhLanyardRibbon)"
          strokeWidth="12"
          strokeLinecap="round"
        />
        <g ref={claspGroupRef} transform="translate(-999, -999)">
          <rect x="-12" y="-22" width="24" height="12" rx="3" fill="url(#hhClaspMetal)" stroke="#334155" strokeWidth="0.9" />
          <circle cx="0" cy="-6" r="5.5" fill="none" stroke="url(#hhClaspMetal)" strokeWidth="3.2" />
          <path d="M -3.5 -2 L -3.5 11 C -3.5 15 3.5 15 3.5 11 L 3.5 -2 Z" fill="url(#hhClaspMetal)" stroke="#475569" strokeWidth="0.8" />
          <rect x="-8" y="8" width="16" height="5" rx="2.5" fill="#1E293B" />
        </g>
      </svg>

      <div ref={badgeWrapRef} className={styles.badgeWrapper}>
        <div
          ref={badgeCardRef}
          className={`${styles.badgeCard} ${isDark ? styles.badgeCardDark : ''}`}
        >
          <div ref={sheenRef} className={styles.cardSheen} />

          <div className={styles.cardInner}>
            <div className={styles.cardTopHeader}>
              <div className={styles.lanyardSlot} />
              <div ref={cardLogoRef} className={styles.cardLogoRow}>
                <svg width="16" height="16" viewBox="0 0 32 32" fill="none" aria-hidden="true">
                  <path d="M6 7V25M6 16H16M16 7V25M16 16H26M26 7V25" stroke="currentColor" strokeWidth="3.1" strokeLinecap="round" />
                </svg>
                <span>{displayName}</span>
              </div>
            </div>

            <div ref={cardPhotoRef} className={styles.cardPhotoBox}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={avatarUrl || '/avatar.jpg'} alt={displayName} className={styles.photoImg} />
            </div>

            <div className={styles.cardBottomPlate}>
              <p className={styles.cardNameLine}>
                <span ref={cardNameFirstRef}>{firstWord}</span>
                {restWords.length > 0 && (
                  <span ref={cardNameRestRef} className={styles.cardNameAccent}>
                    {restText}
                  </span>
                )}
              </p>
              <p className={styles.cardRole}>{displayRole}</p>
              <div ref={cardBarcodeRef} className={styles.cardBarcodeRow}>
                <span className={styles.idCode}>#NH-2026</span>
                <svg className={styles.barcodeSvg} viewBox="0 0 96 16" fill="currentColor" aria-hidden="true">
                  <rect x="0" y="1" width="2.5" height="14" />
                  <rect x="4.5" y="1" width="1.2" height="14" />
                  <rect x="8" y="1" width="3.5" height="14" />
                  <rect x="14" y="1" width="1.8" height="14" />
                  <rect x="18" y="1" width="3" height="14" />
                  <rect x="23" y="1" width="1.2" height="14" />
                  <rect x="27" y="1" width="4" height="14" />
                  <rect x="33.5" y="1" width="1.8" height="14" />
                  <rect x="38" y="1" width="2.8" height="14" />
                  <rect x="43" y="1" width="1.5" height="14" />
                  <rect x="47" y="1" width="3.8" height="14" />
                  <rect x="53.5" y="1" width="1.5" height="14" />
                  <rect x="58" y="1" width="2.5" height="14" />
                  <rect x="63" y="1" width="3.6" height="14" />
                  <rect x="69" y="1" width="1.4" height="14" />
                  <rect x="73" y="1" width="2.8" height="14" />
                  <rect x="78.5" y="1" width="1.5" height="14" />
                  <rect x="83" y="1" width="4" height="14" />
                  <rect x="89.5" y="1" width="1.6" height="14" />
                  <rect x="93" y="1" width="3" height="14" />
                </svg>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* FLYING PIECE 1: Logo -> Navbar */}
      <div
        ref={flyLogoRef}
        className={`${styles.flyLogo} ${isDark ? styles.flyLogoDark : ''}`}
      >
        <svg width="24" height="24" viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <path d="M6 7V25M6 16H16M16 7V25M16 16H26M26 7V25" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" />
        </svg>
        <span>{displayName}</span>
      </div>

      {/* FLYING PIECE 2: Portrait Photo -> Empty Hero Box */}
      <div
        ref={flyPhotoRef}
        className={`${styles.flyPhoto} ${styles.flyPhotoMasked}`}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={avatarUrl || '/avatar.jpg'} alt="" className={styles.photoImg} />
      </div>

      {/* FLYING PIECE 3: First Word ("Nguyễn") -> Empty Hero Line 1 */}
      <div
        ref={flyFirstRef}
        className={`${styles.flyWord} ${isDark ? styles.flyWordDark : ''}`}
      >
        {firstWord}
      </div>

      {/* FLYING PIECE 4: Second Part ("Hoàng Huynh") -> Empty Hero Line 2 */}
      {restWords.length > 0 && (
        <div
          ref={flyRestRef}
          className={`${styles.flyWord} ${styles.flyWordHighlight}`}
        >
          {restText}
        </div>
      )}

      {/* FLYING PIECE 5: In-Place Barcode Optical Scanner right over the 4 Hero Metrics */}
      <div
        ref={analyzerRef}
        className={`${styles.barcodeAnalyzer} ${isDark ? styles.barcodeAnalyzerDark : ''}`}
      >
        <div className={styles.analyzerBarWrap}>
          <svg
            ref={analyzerSvgRef}
            className={styles.analyzerBarcodeSvg}
            viewBox="0 0 420 42"
            preserveAspectRatio="none"
            fill="currentColor"
            aria-hidden="true"
          >
            <rect x="2" y="3" width="5" height="36" />
            <rect x="11" y="3" width="2.5" height="36" />
            <rect x="17" y="3" width="7" height="36" />
            <rect x="29" y="3" width="3" height="36" />
            <rect x="36" y="3" width="6" height="36" />
            <rect x="46" y="3" width="2.5" height="36" />
            <rect x="53" y="3" width="8" height="36" />
            <rect x="66" y="3" width="3.5" height="36" />
            <rect x="74" y="3" width="5" height="36" />
            <rect x="83" y="3" width="2.5" height="36" />
            <rect x="90" y="3" width="7" height="36" />
            <rect x="102" y="3" width="3" height="36" />
            <rect x="109" y="3" width="6" height="36" />
            <rect x="120" y="3" width="8" height="36" />
            <rect x="133" y="3" width="2.5" height="36" />
            <rect x="140" y="3" width="5.5" height="36" />
            <rect x="150" y="3" width="3" height="36" />
            <rect x="158" y="3" width="8" height="36" />
            <rect x="171" y="3" width="3.5" height="36" />
            <rect x="179" y="3" width="6" height="36" />
            <rect x="189" y="3" width="2.5" height="36" />
            <rect x="196" y="3" width="7.5" height="36" />
            <rect x="208" y="3" width="3" height="36" />
            <rect x="216" y="3" width="6" height="36" />
            <rect x="227" y="3" width="2.5" height="36" />
            <rect x="234" y="3" width="7" height="36" />
            <rect x="246" y="3" width="3.5" height="36" />
            <rect x="254" y="3" width="5" height="36" />
            <rect x="263" y="3" width="8" height="36" />
            <rect x="276" y="3" width="2.5" height="36" />
            <rect x="283" y="3" width="6" height="36" />
            <rect x="294" y="3" width="3" height="36" />
            <rect x="302" y="3" width="7.5" height="36" />
            <rect x="314" y="3" width="2.5" height="36" />
            <rect x="321" y="3" width="5.5" height="36" />
            <rect x="331" y="3" width="8" height="36" />
            <rect x="344" y="3" width="3" height="36" />
            <rect x="352" y="3" width="6" height="36" />
            <rect x="363" y="3" width="2.5" height="36" />
            <rect x="370" y="3" width="7" height="36" />
            <rect x="382" y="3" width="3.5" height="36" />
            <rect x="390" y="3" width="5.5" height="36" />
            <rect x="400" y="3" width="3" height="36" />
            <rect x="408" y="3" width="8" height="36" />
          </svg>
          <div ref={laserRef} className={styles.laserLine} />
        </div>
      </div>
    </div>
  );
}
