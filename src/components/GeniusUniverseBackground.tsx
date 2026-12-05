import { memo, useEffect, useMemo, useRef, useState } from 'react';
import {
  GRADE_STAR_SPECTRUM,
  PHYSICS_EQUATION_SPRITES,
  SPIRAL_ARM_BASE_LUT,
  computeUniverseTelemetryForGrade,
  createUniverseStars,
  projectStarFast,
  type FastProjectedStar
} from '../data/geniusUniverseField.ts';

interface GeniusUniverseBackgroundProps {
  active: boolean;
  isAuditing: boolean;
  hasActiveAudit: boolean;
  grade: string;
  totalScore: number;
  scanProgressPct?: number;
  paused: boolean;
  primaryColor: string;
  secondaryColor: string;
}

const HEX_BYTE_LUT: string[] = Array.from({ length: 256 }, (_, i) =>
  i.toString(16).padStart(2, '0')
);

function rgbToHexFast(r: number, g: number, b: number): string {
  const cr = r < 0 ? 0 : r > 255 ? 255 : r | 0;
  const cg = g < 0 ? 0 : g > 255 ? 255 : g | 0;
  const cb = b < 0 ? 0 : b > 255 ? 255 : b | 0;
  return `#${HEX_BYTE_LUT[cr]}${HEX_BYTE_LUT[cg]}${HEX_BYTE_LUT[cb]}`;
}

function hexToRgbTuple(hex: string): [number, number, number] {
  const clean = String(hex || '').replace('#', '').trim();
  if (clean.length === 6) {
    const r = Number.parseInt(clean.slice(0, 2), 16);
    const g = Number.parseInt(clean.slice(2, 4), 16);
    const b = Number.parseInt(clean.slice(4, 6), 16);
    if (Number.isFinite(r) && Number.isFinite(g) && Number.isFinite(b)) {
      return [r, g, b];
    }
  }
  return [73, 234, 203];
}

interface SmoothUniverseState {
  pR: number;
  pG: number;
  pB: number;
  sR: number;
  sG: number;
  sB: number;
  speedMult: number;
  starCountFloat: number;
  nebulaMult: number;
  multiGradeMix: number;
}

const MAX_PALETTE_SLOTS = 34;
const ALPHA_TIERS = [0.27, 0.56, 0.88] as const;
const TAU = Math.PI * 2;

function bakeStaticBackdropCanvas(
  backdropCanvas: HTMLCanvasElement,
  pxWidth: number,
  pxHeight: number,
  cssWidth: number,
  cssHeight: number,
  dpr: number,
  pR: number,
  pG: number,
  pB: number,
  sR: number,
  sG: number,
  sB: number,
  mix: number,
  nebulaMult: number,
  showVortexWash: boolean
): void {
  if (backdropCanvas.width !== pxWidth || backdropCanvas.height !== pxHeight) {
    backdropCanvas.width = pxWidth;
    backdropCanvas.height = pxHeight;
  }
  const bCtx = backdropCanvas.getContext('2d', { alpha: false });
  if (!bCtx) return;

  bCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  bCtx.globalCompositeOperation = 'source-over';
  bCtx.globalAlpha = 1;
  bCtx.fillStyle = '#0b0c0e';
  bCtx.fillRect(0, 0, cssWidth, cssHeight);

  const cx = cssWidth * 0.5;
  const cy = cssHeight * 0.5;
  const coreR = Math.min(cssWidth, cssHeight) * 0.44;

  const c0R = Math.round(pR + (73 - pR) * mix);
  const c0G = Math.round(pG + (234 - pG) * mix);
  const c0B = Math.round(pB + (203 - pB) * mix);
  const c1R = Math.round(sR + (250 - sR) * mix);
  const c1G = Math.round(sG + (204 - sG) * mix);
  const c1B = Math.round(sB + (21 - sB) * mix);

  const coreGrad = bCtx.createRadialGradient(cx, cy, 4, cx, cy, coreR);
  coreGrad.addColorStop(0, `rgba(${c0R}, ${c0G}, ${c0B}, ${(0.14 * nebulaMult).toFixed(3)})`);
  coreGrad.addColorStop(0.34, `rgba(${c1R}, ${c1G}, ${c1B}, ${(0.075 * nebulaMult).toFixed(3)})`);
  coreGrad.addColorStop(
    0.68,
    mix > 0.05
      ? `rgba(239, 68, 68, ${(0.036 * mix * nebulaMult).toFixed(3)})`
      : 'rgba(20, 32, 48, 0.04)'
  );
  coreGrad.addColorStop(1, 'rgba(11, 12, 14, 0)');
  bCtx.fillStyle = coreGrad;
  bCtx.fillRect(cx - coreR, cy - coreR, coreR * 2, coreR * 2);

  if (showVortexWash && typeof bCtx.createConicGradient === 'function') {
    const vortexR = Math.min(Math.max(cssWidth, cssHeight) * 0.42, 580);
    const conicAlpha = Math.min(0.38, 0.2 * nebulaMult + 0.06);
    const conic = bCtx.createConicGradient(-Math.PI * 0.35, cx, cy);
    if (mix > 0.5) {
      conic.addColorStop(0, 'rgba(73, 234, 203, 0)');
      conic.addColorStop(42 / 360, `rgba(73, 234, 203, ${(0.095 * conicAlpha).toFixed(3)})`);
      conic.addColorStop(96 / 360, `rgba(74, 222, 128, ${(0.078 * conicAlpha).toFixed(3)})`);
      conic.addColorStop(156 / 360, `rgba(250, 204, 21, ${(0.086 * conicAlpha).toFixed(3)})`);
      conic.addColorStop(218 / 360, `rgba(251, 146, 60, ${(0.078 * conicAlpha).toFixed(3)})`);
      conic.addColorStop(282 / 360, `rgba(239, 68, 68, ${(0.086 * conicAlpha).toFixed(3)})`);
      conic.addColorStop(330 / 360, `rgba(52, 211, 153, ${(0.078 * conicAlpha).toFixed(3)})`);
      conic.addColorStop(1, 'rgba(73, 234, 203, 0)');
    } else {
      conic.addColorStop(0, `rgba(${pR}, ${pG}, ${pB}, 0)`);
      conic.addColorStop(48 / 360, `rgba(${pR}, ${pG}, ${pB}, ${(0.09 * conicAlpha).toFixed(3)})`);
      conic.addColorStop(120 / 360, `rgba(${pR}, ${pG}, ${pB}, 0)`);
      conic.addColorStop(185 / 360, `rgba(${sR}, ${sG}, ${sB}, ${(0.08 * conicAlpha).toFixed(3)})`);
      conic.addColorStop(250 / 360, `rgba(${sR}, ${sG}, ${sB}, 0)`);
      conic.addColorStop(315 / 360, `rgba(${pR}, ${pG}, ${pB}, ${(0.07 * conicAlpha).toFixed(3)})`);
      conic.addColorStop(1, `rgba(${pR}, ${pG}, ${pB}, 0)`);
    }
    bCtx.save();
    bCtx.beginPath();
    bCtx.arc(cx, cy, vortexR, 0, TAU);
    bCtx.clip();
    bCtx.fillStyle = conic;
    bCtx.fillRect(cx - vortexR, cy - vortexR, vortexR * 2, vortexR * 2);
    bCtx.restore();
  }
}

export const GeniusUniverseBackground = memo(function GeniusUniverseBackground({
  active,
  isAuditing,
  hasActiveAudit,
  grade,
  totalScore,
  scanProgressPct = 0,
  paused,
  primaryColor,
  secondaryColor
}: GeniusUniverseBackgroundProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const orbitalClockRef = useRef(0);
  const equationClockRef = useRef(0);
  const lastTimeRef = useRef<number | null>(null);
  const wakeLoopRef = useRef<(() => void) | null>(null);
  const [viewportIsMobile, setViewportIsMobile] = useState<boolean>(() =>
    typeof window !== 'undefined' ? (window.innerWidth || 1440) < 768 : false
  );

  // Full deterministic 360-star cosmic pool with precomputed orbital velocities & twinkle trig pairs
  const stars = useMemo(() => createUniverseStars(360, 20261115), []);

  const telemetry = useMemo(
    () =>
      computeUniverseTelemetryForGrade({
        hasActiveAudit,
        isAuditing,
        totalScore,
        grade,
        scanProgressPct,
        isMobile: viewportIsMobile
      }),
    [hasActiveAudit, isAuditing, totalScore, grade, scanProgressPct, viewportIsMobile]
  );

  const initialPrimary = hexToRgbTuple(primaryColor);
  const initialSecondary = hexToRgbTuple(secondaryColor);

  const smoothRef = useRef<SmoothUniverseState>({
    pR: initialPrimary[0],
    pG: initialPrimary[1],
    pB: initialPrimary[2],
    sR: initialSecondary[0],
    sG: initialSecondary[1],
    sB: initialSecondary[2],
    speedMult: telemetry.motionSpeed,
    starCountFloat: telemetry.starCount,
    nebulaMult: telemetry.nebulaIntensity,
    multiGradeMix: telemetry.useMultiGradeStarColors ? 1 : 0
  });

  const targetRef = useRef({
    hasActiveAudit,
    isAuditing,
    totalScore,
    grade,
    scanProgressPct,
    primaryRgb: initialPrimary,
    secondaryRgb: initialSecondary
  });

  targetRef.current = {
    hasActiveAudit,
    isAuditing,
    totalScore,
    grade,
    scanProgressPct,
    primaryRgb: hexToRgbTuple(primaryColor),
    secondaryRgb: hexToRgbTuple(secondaryColor)
  };

  // Wake sleeping Grade-F loop immediately whenever target audit/grade/palette props change
  useEffect(() => {
    wakeLoopRef.current?.();
  }, [hasActiveAudit, isAuditing, totalScore, grade, scanProgressPct, primaryColor, secondaryColor]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!active) {
      if (canvas && (canvas.width > 1 || canvas.height > 1)) {
        canvas.width = 1;
        canvas.height = 1;
      }
      return undefined;
    }
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return undefined;

    const motionMql =
      typeof window !== 'undefined' && typeof window.matchMedia === 'function'
        ? window.matchMedia('(prefers-reduced-motion: reduce)')
        : null;
    let prefersReducedMotion = Boolean(motionMql?.matches);

    // Preallocated zero-GC typed buffers for bucketed star & tail batching
    const projX = new Float32Array(stars.length);
    const projY = new Float32Array(stars.length);
    const projSize = new Float32Array(stars.length);
    const projTailX0 = new Float32Array(stars.length);
    const projTailY0 = new Float32Array(stars.length);
    const nextInStarBucket = new Int16Array(stars.length);
    const nextInTailBucket = new Int16Array(stars.length);
    const starBucketHeads = new Int16Array(MAX_PALETTE_SLOTS * ALPHA_TIERS.length);
    const tailBucketHeads = new Int16Array(MAX_PALETTE_SLOTS);
    const slotHexColors = new Array<string>(MAX_PALETTE_SLOTS).fill('#49eacb');
    const armHexColors: [string, string, string] = ['#49eacb', '#facc15', '#ef4444'];
    const projScratch: FastProjectedStar = {
      x: 0,
      y: 0,
      size: 0,
      alpha: 0,
      tailX0: 0,
      tailY0: 0,
      hasTail: false
    };

    const staticBackdropCanvas = document.createElement('canvas');
    let cachedBackdropKey = '';
    let cachedPaletteKey = '';
    let cachedEqSpriteKey = '';

    interface BakedEquationSprite {
      canvas: HTMLCanvasElement;
      pxW: number;
      pxH: number;
    }
    const bakedEquationSprites: BakedEquationSprite[] = PHYSICS_EQUATION_SPRITES.map(() => ({
      canvas: document.createElement('canvas'),
      pxW: 1,
      pxH: 1
    }));

    // Constant O(1) pixel fill budget across 1080p, 1440p, 2560x1080, and 3440x1440 ultra-wide displays
    const MAX_BACKING_PIXELS = 820_000;
    let width = window.innerWidth || 1440;
    let height = window.innerHeight || 900;
    let dpr = 1;
    let pxWidth = 1;
    let pxHeight = 1;
    let resizeRafId = 0;

    const syncSize = () => {
      width = window.innerWidth || 1440;
      height = window.innerHeight || 900;
      const nativeDpr = Math.min(1.0, window.devicePixelRatio || 1);
      const maxDprForBudget = Math.sqrt(MAX_BACKING_PIXELS / Math.max(1, width * height));
      dpr = Math.max(0.45, Math.min(nativeDpr, maxDprForBudget));
      const nextMobile = width < 768;
      setViewportIsMobile((prev) => (prev === nextMobile ? prev : nextMobile));
      pxWidth = Math.max(1, Math.round(width * dpr));
      pxHeight = Math.max(1, Math.round(height * dpr));
      if (canvas.width !== pxWidth || canvas.height !== pxHeight) {
        canvas.width = pxWidth;
        canvas.height = pxHeight;
        cachedBackdropKey = '';
        cachedEqSpriteKey = '';
      }
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
    };

    const updateCachedPaletteAndBackdrop = (
      pR: number,
      pG: number,
      pB: number,
      sR: number,
      sG: number,
      sB: number,
      mix: number,
      nebulaMult: number,
      showVortexWash: boolean,
      isMobileNow: boolean
    ) => {
      const mixQ20 = Math.round(mix * 20);
      const paletteKey = `${pR >> 2}:${pG >> 2}:${pB >> 2}:${sR >> 2}:${sG >> 2}:${sB >> 2}:${mixQ20}`;
      if (paletteKey !== cachedPaletteKey) {
        cachedPaletteKey = paletteKey;
        const mixClamped = mixQ20 / 20;

        for (let toneIdx = 0; toneIdx < 3; toneIdx++) {
          const baseR = toneIdx === 0 ? pR : toneIdx === 1 ? sR : 226;
          const baseG = toneIdx === 0 ? pG : toneIdx === 1 ? sG : 232;
          const baseB = toneIdx === 0 ? pB : toneIdx === 1 ? sB : 240;
          for (let gIdx = 0; gIdx < 11; gIdx++) {
            const specTuple = GRADE_STAR_SPECTRUM[gIdx].rgbTuple;
            const r = Math.round(baseR + (specTuple[0] - baseR) * mixClamped);
            const g = Math.round(baseG + (specTuple[1] - baseG) * mixClamped);
            const b = Math.round(baseB + (specTuple[2] - baseB) * mixClamped);
            slotHexColors[toneIdx * 11 + gIdx] = rgbToHexFast(r, g, b);
          }
        }
        slotHexColors[33] = '#e2e8f0';

        const armTargets: readonly [
          readonly [number, number, number],
          readonly [number, number, number],
          readonly [number, number, number]
        ] = [
          [73, 234, 203],
          [250, 204, 21],
          [239, 68, 68]
        ];
        for (let arm = 0; arm < 3; arm++) {
          const bR = arm % 2 === 0 ? pR : sR;
          const bG = arm % 2 === 0 ? pG : sG;
          const bB = arm % 2 === 0 ? pB : sB;
          const tRgb = armTargets[arm];
          armHexColors[arm] = rgbToHexFast(
            Math.round(bR + (tRgb[0] - bR) * mixClamped),
            Math.round(bG + (tRgb[1] - bG) * mixClamped),
            Math.round(bB + (tRgb[2] - bB) * mixClamped)
          );
        }
      }

      const eqKey = `${paletteKey}:${isMobileNow ? 1 : 0}:${Math.round(dpr * 40)}`;
      if (eqKey !== cachedEqSpriteKey) {
        cachedEqSpriteKey = eqKey;
        const mixClamped = mixQ20 / 20;
        const baseFontPx = isMobileNow ? 11 : 12.8;
        const primaryHex = rgbToHexFast(pR, pG, pB);
        const secondaryHex = rgbToHexFast(sR, sG, sB);

        for (let i = 0; i < PHYSICS_EQUATION_SPRITES.length; i++) {
          const spec = PHYSICS_EQUATION_SPRITES[i];
          const baked = bakedEquationSprites[i];
          const fontPx = baseFontPx * spec.scale;
          const fontStr = `italic 500 ${fontPx.toFixed(1)}px "JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace`;

          const sCtx = baked.canvas.getContext('2d');
          if (!sCtx) continue;
          sCtx.font = fontStr;
          const measuredW = Math.max(16, Math.ceil(sCtx.measureText(spec.formula).width));
          const padX = 6;
          const padY = 4;
          const cssW = measuredW + padX * 2;
          const cssH = Math.ceil(fontPx * 1.45) + padY * 2;
          const bw = Math.max(1, Math.ceil(cssW * dpr));
          const bh = Math.max(1, Math.ceil(cssH * dpr));
          if (baked.canvas.width !== bw || baked.canvas.height !== bh) {
            baked.canvas.width = bw;
            baked.canvas.height = bh;
          }
          baked.pxW = bw;
          baked.pxH = bh;

          const gradeSpec = GRADE_STAR_SPECTRUM[spec.gradeTierIndex % GRADE_STAR_SPECTRUM.length];
          const singleRgb =
            spec.tone === 'primary'
              ? [pR, pG, pB]
              : spec.tone === 'secondary'
              ? [sR, sG, sB]
              : [229, 231, 235];
          const eqColor =
            mixClamped >= 0.98
              ? gradeSpec?.hex || primaryHex
              : mixClamped <= 0.02
              ? spec.tone === 'primary'
                ? primaryHex
                : spec.tone === 'secondary'
                ? secondaryHex
                : '#e5e7eb'
              : rgbToHexFast(
                  Math.round(singleRgb[0] + ((gradeSpec?.rgbTuple[0] ?? pR) - singleRgb[0]) * mixClamped),
                  Math.round(singleRgb[1] + ((gradeSpec?.rgbTuple[1] ?? pG) - singleRgb[1]) * mixClamped),
                  Math.round(singleRgb[2] + ((gradeSpec?.rgbTuple[2] ?? pB) - singleRgb[2]) * mixClamped)
                );

          sCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
          sCtx.clearRect(0, 0, cssW, cssH);
          sCtx.font = fontStr;
          sCtx.textBaseline = 'middle';
          sCtx.fillStyle = eqColor;
          sCtx.fillText(spec.formula, padX, cssH * 0.5);
        }
      }

      const nebQ = Math.round(nebulaMult * 4);
      const backdropKey = `${pxWidth}x${pxHeight}:${pR >> 3}:${pG >> 3}:${pB >> 3}:${sR >> 3}:${sG >> 3}:${sB >> 3}:${Math.round(
        mix * 6
      )}:${nebQ}:${showVortexWash ? 1 : 0}`;
      if (backdropKey !== cachedBackdropKey) {
        cachedBackdropKey = backdropKey;
        bakeStaticBackdropCanvas(
          staticBackdropCanvas,
          pxWidth,
          pxHeight,
          width,
          height,
          dpr,
          pR,
          pG,
          pB,
          sR,
          sG,
          sB,
          mix,
          nebulaMult,
          showVortexWash
        );
      }
    };

    const drawFrame = (
      dtSec: number,
      precomputedTelemetry?: ReturnType<typeof computeUniverseTelemetryForGrade>
    ) => {
      const isMobileNow = width < 768;
      const tgt = targetRef.current;
      const tgtTelemetry =
        precomputedTelemetry ??
        computeUniverseTelemetryForGrade({
          hasActiveAudit: tgt.hasActiveAudit,
          isAuditing: tgt.isAuditing,
          totalScore: tgt.totalScore,
          grade: tgt.grade,
          scanProgressPct: tgt.scanProgressPct,
          isMobile: isMobileNow
        });

      const sm = smoothRef.current;
      const k = dtSec > 0 ? 1 - Math.exp(-dtSec * 4.2) : 1;

      sm.pR += (tgt.primaryRgb[0] - sm.pR) * k;
      sm.pG += (tgt.primaryRgb[1] - sm.pG) * k;
      sm.pB += (tgt.primaryRgb[2] - sm.pB) * k;
      sm.sR += (tgt.secondaryRgb[0] - sm.sR) * k;
      sm.sG += (tgt.secondaryRgb[1] - sm.sG) * k;
      sm.sB += (tgt.secondaryRgb[2] - sm.sB) * k;
      sm.speedMult += (tgtTelemetry.motionSpeed - sm.speedMult) * k;
      sm.starCountFloat += (tgtTelemetry.starCount - sm.starCountFloat) * k;
      sm.nebulaMult += (tgtTelemetry.nebulaIntensity - sm.nebulaMult) * k;
      const targetMultiMix = tgtTelemetry.useMultiGradeStarColors ? 1 : 0;
      sm.multiGradeMix += (targetMultiMix - sm.multiGradeMix) * k;

      if (dtSec > 0 && sm.speedMult > 0.002) {
        orbitalClockRef.current += dtSec * sm.speedMult;
      }
      if (dtSec > 0 && !tgtTelemetry.isZeroMotion) {
        equationClockRef.current += dtSec * Math.max(0.35, tgtTelemetry.equationSpeedMult);
      }

      const pR = Math.round(sm.pR);
      const pG = Math.round(sm.pG);
      const pB = Math.round(sm.pB);
      const sR = Math.round(sm.sR);
      const sG = Math.round(sm.sG);
      const sB = Math.round(sm.sB);
      const mix = Math.max(0, Math.min(1, sm.multiGradeMix));
      const nebulaMult = Math.max(0.08, sm.nebulaMult);
      const visibleCount = Math.min(stars.length, Math.ceil(sm.starCountFloat));
      const ringVisibility = Math.min(1, visibleCount / 40);

      updateCachedPaletteAndBackdrop(
        pR,
        pG,
        pB,
        sR,
        sG,
        sB,
        mix,
        nebulaMult,
        !tgtTelemetry.isZeroMotion || ringVisibility > 0.05,
        isMobileNow
      );

      // Pass 1: 1:1 unscaled opaque memcpy blit of cached obsidian + nebula + conic wash (zero per-frame scaling or alpha overdraw)
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.globalCompositeOperation = 'copy';
      ctx.globalAlpha = 1;
      ctx.drawImage(staticBackdropCanvas, 0, 0);
      ctx.globalCompositeOperation = 'source-over';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const cx = width * 0.5;
      const cy = height * 0.5;

      // Pass 2: Precomputed 3-arm logarithmic spiral wave guides (1 sin/cos pair per frame)
      if (ringVisibility > 0.02) {
        const diag = Math.hypot(width, height);
        const rotAng = orbitalClockRef.current * 0.045;
        const cosRot = Math.cos(rotAng) * diag;
        const sinRot = Math.sin(rotAng) * diag;
        const armStride = SPIRAL_ARM_BASE_LUT.steps + 1;
        const uxArr = SPIRAL_ARM_BASE_LUT.ux;
        const uyArr = SPIRAL_ARM_BASE_LUT.uy;

        ctx.lineWidth = 1.4;
        ctx.globalAlpha = Math.min(1, 0.052 * nebulaMult * ringVisibility);

        for (let arm = 0; arm < 3; arm++) {
          ctx.strokeStyle = armHexColors[arm];
          ctx.beginPath();
          const baseIdx = arm * armStride;
          for (let step = 0; step <= SPIRAL_ARM_BASE_LUT.steps; step++) {
            const ux = uxArr[baseIdx + step];
            const uy = uyArr[baseIdx + step];
            const lx = ux * cosRot - uy * sinRot;
            const ly = (ux * sinRot + uy * cosRot) * 0.58;
            const x = cx + lx * 0.97 + ly * 0.24;
            const y = cy - lx * 0.24 + ly * 0.97;
            if (step === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.stroke();
        }
      }

      // Pass 3: Zero-allocation color-bucketed starfield + orbital streaks
      if (sm.starCountFloat > 0.2) {
        starBucketHeads.fill(-1);
        tailBucketHeads.fill(-1);

        const maxRadius = Math.hypot(width, height) * 0.52;
        const elapsed = orbitalClockRef.current;
        const streakScale = sm.speedMult;
        const twinkleRate = 0.85 + Math.min(1.6, Math.max(0, streakScale) * 0.55);
        const twinkleArg = elapsed * twinkleRate;
        const sinTwinkle = Math.sin(twinkleArg);
        const cosTwinkle = Math.cos(twinkleArg);
        const alphaBoost = 1 + 0.12 * mix;

        const collapseMulti = mix >= 0.98;
        const collapseSingle = mix <= 0.02;

        for (let i = 0; i < visibleCount; i++) {
          const starVisibility = Math.max(0, Math.min(1, sm.starCountFloat - i));
          if (starVisibility <= 0.02) continue;

          const star = stars[i];
          projectStarFast(
            star,
            elapsed,
            maxRadius,
            1,
            streakScale,
            sinTwinkle,
            cosTwinkle,
            cx,
            cy,
            starVisibility,
            projScratch
          );

          const sx = projScratch.x;
          const sy = projScratch.y;
          if (sx < -16 || sx > width + 16 || sy < -16 || sy > height + 16) {
            continue;
          }

          projX[i] = sx;
          projY[i] = sy;
          projSize[i] = projScratch.size;

          const slot = collapseMulti
            ? star.gradeSpectrumIndex === 11
              ? 33
              : star.gradeSpectrumIndex
            : collapseSingle
            ? star.toneIndex * 11
            : star.paletteSlot;

          if (projScratch.hasTail) {
            projTailX0[i] = projScratch.tailX0;
            projTailY0[i] = projScratch.tailY0;
            nextInTailBucket[i] = tailBucketHeads[slot];
            tailBucketHeads[slot] = i;
          }

          const starAlpha = Math.min(0.95, projScratch.alpha * alphaBoost * starVisibility);
          const tier = starAlpha < 0.39 ? 0 : starAlpha < 0.7 ? 1 : 2;
          const headIdx = slot * 3 + tier;
          nextInStarBucket[i] = starBucketHeads[headIdx];
          starBucketHeads[headIdx] = i;
        }

        const fadeGlobalScale = Math.min(1, sm.starCountFloat / 12);

        ctx.lineWidth = 1.05;
        for (let slot = 0; slot < MAX_PALETTE_SLOTS; slot++) {
          const tHead = tailBucketHeads[slot];
          const s0 = starBucketHeads[slot * 3];
          const s1 = starBucketHeads[slot * 3 + 1];
          const s2 = starBucketHeads[slot * 3 + 2];
          if (tHead === -1 && s0 === -1 && s1 === -1 && s2 === -1) continue;

          const hex = slotHexColors[slot];

          if (tHead !== -1) {
            ctx.strokeStyle = hex;
            ctx.globalAlpha = 0.24 * fadeGlobalScale;
            ctx.beginPath();
            let cur = tHead;
            while (cur !== -1) {
              ctx.moveTo(projTailX0[cur], projTailY0[cur]);
              ctx.lineTo(projX[cur], projY[cur]);
              cur = nextInTailBucket[cur];
            }
            ctx.stroke();
          }

          ctx.fillStyle = hex;
          for (let tier = 0; tier < 3; tier++) {
            let cur = starBucketHeads[slot * 3 + tier];
            if (cur === -1) continue;
            ctx.globalAlpha = ALPHA_TIERS[tier] * fadeGlobalScale;
            ctx.beginPath();
            while (cur !== -1) {
              const sz = projSize[cur];
              const sx = projX[cur];
              const sy = projY[cur];
              if (sz <= 1.65) {
                const d = sz * 1.85;
                const half = d * 0.5;
                ctx.rect(sx - half, sy - half, d, d);
              } else {
                ctx.moveTo(sx + sz, sy);
                ctx.arc(sx, sy, sz, 0, TAU);
              }
              cur = nextInStarBucket[cur];
            }
            ctx.fill();
          }
        }
      }

      // Pass 4: 1:1 integer-aligned stamp of pre-baked physics formula glyph sprites (zero resampling, 0 extra compositor layers)
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      const eqElapsed = equationClockRef.current;
      const zeroEqMotion = tgtTelemetry.isZeroMotion;
      for (let i = 0; i < PHYSICS_EQUATION_SPRITES.length; i++) {
        const spec = PHYSICS_EQUATION_SPRITES[i];
        if (isMobileNow && !spec.showOnMobile) continue;
        const baked = bakedEquationSprites[i];
        const wave = zeroEqMotion
          ? 0
          : 0.5 - 0.5 * Math.cos(((eqElapsed + spec.delaySec) / spec.durationSec) * TAU);
        const pxX = Math.round((spec.xPct * 0.01 * width + spec.driftX * wave) * dpr - baked.pxW * 0.5);
        const pxY = Math.round((spec.yPct * 0.01 * height + spec.driftY * wave) * dpr - baked.pxH * 0.5);
        ctx.globalAlpha = zeroEqMotion
          ? 0.14
          : Math.max(0.11, Math.min(0.28, spec.opacity * (0.68 + nebulaMult * 0.34)));
        ctx.drawImage(baked.canvas, pxX, pxY);
      }

      ctx.globalAlpha = 1;
    };

    const onWindowResize = () => {
      if (resizeRafId) return;
      resizeRafId = window.requestAnimationFrame(() => {
        resizeRafId = 0;
        syncSize();
        drawFrame(0);
      });
    };

    syncSize();
    drawFrame(0);

    let disposed = false;
    if (typeof document !== 'undefined' && document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (!disposed) {
          cachedEqSpriteKey = '';
          drawFrame(0);
        }
      });
    }
    let rafId = 0;
    let lastDrawMs = 0;
    let lastRafVisitMs = 0;
    let emaRafGapMs = 16.7;
    let emaDrawCostMs = 0.5;
    let settledZeroDrawn = false;

    const tick = (nowMs: number) => {
      rafId = 0;
      if (disposed || paused || prefersReducedMotion) return;

      if (document.hidden) {
        lastTimeRef.current = nowMs;
        lastRafVisitMs = 0;
        return;
      }

      if (lastRafVisitMs > 0) {
        const rafGap = Math.min(100, Math.max(4, nowMs - lastRafVisitMs));
        emaRafGapMs = emaRafGapMs * 0.85 + rafGap * 0.15;
      }
      lastRafVisitMs = nowMs;

      // Adaptive VSync governor: 60fps on fast GPUs, 30fps under moderate load, dynamic backoff under heavy software/ultra-wide raster load
      const minFrameIntervalMs =
        emaRafGapMs > 30
          ? Math.min(84, emaRafGapMs * 1.25)
          : emaRafGapMs > 21.5 || emaDrawCostMs > 2.2
          ? 30.2
          : 15.2;

      if (lastDrawMs > 0 && nowMs - lastDrawMs < minFrameIntervalMs) {
        rafId = window.requestAnimationFrame(tick);
        return;
      }
      lastDrawMs = nowMs;

      const prev = lastTimeRef.current ?? nowMs;
      const dt = Math.min(0.065, Math.max(0, (nowMs - prev) / 1000));
      lastTimeRef.current = nowMs;

      const tgt = targetRef.current;
      const tgtTel = computeUniverseTelemetryForGrade({
        hasActiveAudit: tgt.hasActiveAudit,
        isAuditing: tgt.isAuditing,
        totalScore: tgt.totalScore,
        grade: tgt.grade,
        scanProgressPct: tgt.scanProgressPct,
        isMobile: width < 768
      });
      const sm = smoothRef.current;
      const atZeroRest =
        tgtTel.isZeroMotion &&
        sm.starCountFloat < 0.15 &&
        sm.speedMult < 0.005 &&
        Math.abs(tgt.primaryRgb[0] - sm.pR) < 1 &&
        Math.abs(tgt.secondaryRgb[0] - sm.sR) < 1;

      if (atZeroRest) {
        sm.starCountFloat = 0;
        sm.speedMult = 0;
        if (!settledZeroDrawn) {
          settledZeroDrawn = true;
          drawFrame(0, tgtTel);
        }
        // Complete 0-wakeup sleep once Grade F heat-death frame has settled
        return;
      }

      settledZeroDrawn = false;
      const t0 = performance.now();
      drawFrame(dt, tgtTel);
      const drawElapsed = performance.now() - t0;
      emaDrawCostMs = emaDrawCostMs * 0.88 + drawElapsed * 0.12;

      rafId = window.requestAnimationFrame(tick);
    };

    const ensureLoopRunning = () => {
      if (disposed || paused || prefersReducedMotion || document.hidden) return;
      if (rafId === 0) {
        settledZeroDrawn = false;
        lastRafVisitMs = 0;
        lastTimeRef.current = performance.now();
        rafId = window.requestAnimationFrame(tick);
      }
    };

    wakeLoopRef.current = ensureLoopRunning;

    const onVisibilityChange = () => {
      if (document.hidden) {
        if (rafId) {
          window.cancelAnimationFrame(rafId);
          rafId = 0;
        }
      } else {
        ensureLoopRunning();
      }
    };

    const onMotionPrefChange = (e: MediaQueryListEvent) => {
      prefersReducedMotion = e.matches;
      if (prefersReducedMotion && rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
        drawFrame(0);
      } else if (!prefersReducedMotion) {
        ensureLoopRunning();
      }
    };

    if (motionMql) {
      if (motionMql.addEventListener) motionMql.addEventListener('change', onMotionPrefChange);
      else if (motionMql.addListener) motionMql.addListener(onMotionPrefChange);
    }
    document.addEventListener('visibilitychange', onVisibilityChange);
    window.addEventListener('resize', onWindowResize, { passive: true });

    ensureLoopRunning();

    return () => {
      disposed = true;
      wakeLoopRef.current = null;
      if (rafId) window.cancelAnimationFrame(rafId);
      if (resizeRafId) window.cancelAnimationFrame(resizeRafId);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('resize', onWindowResize);
      if (motionMql) {
        if (motionMql.removeEventListener)
          motionMql.removeEventListener('change', onMotionPrefChange);
        else if (motionMql.removeListener) motionMql.removeListener(onMotionPrefChange);
      }
    };
  }, [active, paused, stars]);

  const isZeroMotion = telemetry.isZeroMotion;

  return (
    <div
      data-testid="genius-universe-bg"
      data-star-count={telemetry.starCount}
      data-motion-speed={telemetry.motionSpeed.toFixed(2)}
      data-vortex-dur={`${telemetry.vortexDurationSec}s`}
      data-star-palette={telemetry.useMultiGradeStarColors ? 'all-grades' : 'grade-locked'}
      data-grade={grade}
      data-zero-motion={isZeroMotion ? 'true' : 'false'}
      aria-hidden="true"
      style={{ contain: 'strict' }}
      className={`pointer-events-none fixed inset-0 overflow-hidden z-0 transition-opacity duration-700 ${
        active ? 'opacity-100 visible' : 'opacity-0 invisible'
      }`}
    >
      {/* Single opaque 2D cosmic canvas: nebula/conic LUT + 3-arm spiral + batched 360-star field + pre-baked physics formula sprites */}
      <canvas
        ref={canvasRef}
        data-testid="genius-universe-canvas"
        className="absolute inset-0 w-full h-full block"
      />

      {/* Semantic formula manifest (zero paint/compositor layers; visuals rendered via pre-baked glyph sprites on genius-universe-canvas) */}
      <div data-testid="genius-physics-equations" className="sr-only">
        {active &&
          PHYSICS_EQUATION_SPRITES.map((sprite) => (
            <span key={sprite.id}>{sprite.formula}</span>
          ))}
      </div>
    </div>
  );
});
