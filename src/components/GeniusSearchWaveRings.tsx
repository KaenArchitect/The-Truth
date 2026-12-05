import { memo, useEffect, useMemo, useRef, useState } from 'react';
import {
  GENIUS_SEARCH_WAVE_SPECS,
  buildStadiumPerimeterSamples,
  type GradeWaveSpec,
  type StadiumSamplePoint
} from '../data/searchWaveRing.ts';
import { subscribeSharedWave } from './OrbitalNodes.tsx';

interface GeniusSearchWaveRingsProps {
  active: boolean;
  isAuditing: boolean;
  targetRef: { current: HTMLDivElement | null };
  compact?: boolean;
}

const WAVE_SVG_PAD = 46;

interface FastStadiumCanvasLut {
  n: number;
  sinMain: Float64Array;
  cosMain: Float64Array;
  cosSub: Float64Array;
  sinSub: Float64Array;
  sinHarm: Float64Array;
  cosHarm: Float64Array;
  i0: Int32Array;
  i2: Int32Array;
  i3: Int32Array;
  xs: Float64Array;
  ys: Float64Array;
}

function buildCanvasSpecLut(samples: StadiumSamplePoint[], spec: GradeWaveSpec): FastStadiumCanvasLut {
  const n = samples.length;
  const sinMain = new Float64Array(n);
  const cosMain = new Float64Array(n);
  const cosSub = new Float64Array(n);
  const sinSub = new Float64Array(n);
  const sinHarm = new Float64Array(n);
  const cosHarm = new Float64Array(n);
  const i0 = new Int32Array(n);
  const i2 = new Int32Array(n);
  const i3 = new Int32Array(n);

  for (let i = 0; i < n; i++) {
    const theta = samples[i].t * Math.PI * 2;
    sinMain[i] = Math.sin(spec.cyclesMain * theta);
    cosMain[i] = Math.cos(spec.cyclesMain * theta);
    cosSub[i] = Math.cos(spec.cyclesSub * theta);
    sinSub[i] = Math.sin(spec.cyclesSub * theta);
    sinHarm[i] = Math.sin(spec.cyclesHarmonic * theta);
    cosHarm[i] = Math.cos(spec.cyclesHarmonic * theta);
    i0[i] = (i - 1 + n) % n;
    i2[i] = (i + 1) % n;
    i3[i] = (i + 2) % n;
  }

  return {
    n,
    sinMain,
    cosMain,
    cosSub,
    sinSub,
    sinHarm,
    cosHarm,
    i0,
    i2,
    i3,
    xs: new Float64Array(n),
    ys: new Float64Array(n)
  };
}

function strokeStadiumWaveOnCanvas(
  ctx: CanvasRenderingContext2D,
  samples: StadiumSamplePoint[],
  lut: FastStadiumCanvasLut,
  spec: GradeWaveSpec,
  phase: number,
  ampMultiplier: number,
  offsetScale: number,
  strokeAlpha: number
): void {
  const { n, sinMain, cosMain, cosSub, sinSub, sinHarm, cosHarm, i0, i2, i3, xs, ys } = lut;
  if (n < 3) return;

  const p1 = phase * spec.phaseDir;
  const p2 = -p1 * 0.85;
  const p3 = p1 * 1.3;
  const cP1 = Math.cos(p1);
  const sP1 = Math.sin(p1);
  const cP2 = Math.cos(p2);
  const sP2 = Math.sin(p2);
  const cP3 = Math.cos(p3);
  const sP3 = Math.sin(p3);

  const baseOff = spec.outwardOffset;
  const ampScale = spec.amplitude * ampMultiplier * offsetScale;

  for (let i = 0; i < n; i++) {
    const pt = samples[i];
    const carrier = 0.5 + 0.5 * (sinMain[i] * cP1 + cosMain[i] * sP1);
    const subWave = 0.5 + 0.5 * (cosSub[i] * cP2 - sinSub[i] * sP2);
    const harmonicRipple = 0.5 + 0.5 * (sinHarm[i] * cP3 + cosHarm[i] * sP3);
    const wave = carrier * (0.58 + 0.28 * subWave + 0.14 * harmonicRipple);
    const offset = baseOff + ampScale * wave;
    xs[i] = pt.x + pt.nx * offset;
    ys[i] = pt.y + pt.ny * offset;
  }

  ctx.strokeStyle = spec.color;
  ctx.lineWidth = spec.strokeWidth;
  ctx.globalAlpha = strokeAlpha;
  ctx.beginPath();
  ctx.moveTo(xs[0], ys[0]);

  const k = 1 / 6;
  for (let i = 0; i < n; i++) {
    const idx0 = i0[i];
    const idx2 = i2[i];
    const idx3 = i3[i];

    const x1 = xs[i];
    const y1 = ys[i];
    const x2 = xs[idx2];
    const y2 = ys[idx2];

    ctx.bezierCurveTo(
      x1 + (x2 - xs[idx0]) * k,
      y1 + (y2 - ys[idx0]) * k,
      x2 - (xs[idx3] - x1) * k,
      y2 - (ys[idx3] - y1) * k,
      x2,
      y2
    );
  }

  ctx.closePath();
  ctx.stroke();
}

export const GeniusSearchWaveRings = memo(function GeniusSearchWaveRings({
  active,
  isAuditing,
  targetRef,
  compact = false
}: GeniusSearchWaveRingsProps) {
  const [boxSize, setBoxSize] = useState<{ width: number; height: number }>({
    width: 576,
    height: 46
  });
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const phasesRef = useRef<number[]>(GENIUS_SEARCH_WAVE_SPECS.map((_, idx) => idx * 0.85));

  useEffect(() => {
    if (!active) return undefined;
    const el = targetRef.current;
    if (!el) return undefined;

    const updateSize = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 40 && rect.height > 20) {
        const w = Math.round(rect.width);
        const h = Math.round(rect.height);
        setBoxSize((prev) =>
          prev.width === w && prev.height === h ? prev : { width: w, height: h }
        );
      }
    };

    updateSize();
    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(updateSize);
      ro.observe(el);
      return () => ro.disconnect();
    }
    window.addEventListener('resize', updateSize);
    return () => window.removeEventListener('resize', updateSize);
  }, [active, targetRef]);

  const samples = useMemo(
    () => buildStadiumPerimeterSamples(boxSize.width, boxSize.height, WAVE_SVG_PAD, 48),
    [boxSize.width, boxSize.height]
  );

  const specLuts = useMemo(
    () => GENIUS_SEARCH_WAVE_SPECS.map((spec) => buildCanvasSpecLut(samples, spec)),
    [samples]
  );

  const radialScale = boxSize.width < 430 ? 0.5 : compact ? 0.54 : 1;
  const cssWidth = boxSize.width + WAVE_SVG_PAD * 2;
  const cssHeight = boxSize.height + WAVE_SVG_PAD * 2;

  useEffect(() => {
    if (!active) return undefined;
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    const dpr = 1;
    const pxW = Math.max(1, Math.round(cssWidth * dpr));
    const pxH = Math.max(1, Math.round(cssHeight * dpr));
    if (canvas.width !== pxW || canvas.height !== pxH) {
      canvas.width = pxW;
      canvas.height = pxH;
    }

    const targetFps = 24;
    const baseRateScale = (isAuditing ? 24 : 20) / targetFps;
    const speedMul = (isAuditing ? 1.85 : 1) * baseRateScale;
    const ampMul = isAuditing ? 1.15 : 1;

    const renderAll = (dt = 0) => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, cssWidth, cssHeight);
      ctx.lineCap = 'butt';
      ctx.lineJoin = 'round';

      for (let i = 0; i < GENIUS_SEARCH_WAVE_SPECS.length; i++) {
        const spec = GENIUS_SEARCH_WAVE_SPECS[i];
        if (dt > 0) {
          phasesRef.current[i] =
            (phasesRef.current[i] || 0) + spec.speed * speedMul * Math.min(1.8, dt);
        }
        const alpha = isAuditing ? Math.min(1, spec.opacity + 0.12) : spec.opacity;
        strokeStadiumWaveOnCanvas(
          ctx,
          samples,
          specLuts[i],
          spec,
          phasesRef.current[i] || 0,
          ampMul,
          radialScale,
          alpha
        );
      }
      ctx.globalAlpha = 1;
    };

    renderAll(0);
    return subscribeSharedWave((dt) => renderAll(dt), targetFps);
  }, [active, isAuditing, samples, specLuts, radialScale, cssWidth, cssHeight]);

  if (!active) return null;

  return (
    <canvas
      ref={canvasRef}
      data-testid="genius-search-harmonic-wave"
      aria-hidden="true"
      style={{
        left: `-${WAVE_SVG_PAD}px`,
        top: `-${WAVE_SVG_PAD}px`,
        width: `${cssWidth}px`,
        height: `${cssHeight}px`
      }}
      className="pointer-events-none absolute z-0 block"
    />
  );
});
