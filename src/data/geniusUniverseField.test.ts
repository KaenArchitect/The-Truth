import test from 'node:test';
import assert from 'node:assert/strict';
import {
  GRADE_STAR_SPECTRUM,
  PHYSICS_EQUATION_SPRITES,
  computeUniverseTelemetryForGrade,
  createUniverseStars,
  projectGalaxyPoint
} from './geniusUniverseField.ts';

test('PHYSICS_EQUATION_SPRITES includes core thermodynamic and cosmic equations with safe background opacity', () => {
  assert.ok(PHYSICS_EQUATION_SPRITES.length >= 12);
  const formulas = PHYSICS_EQUATION_SPRITES.map((s) => s.formula);
  assert.ok(formulas.some((f) => /ΔQ/.test(f) && /ln 2/.test(f)));
  assert.ok(formulas.some((f) => /G_μν/.test(f)));
  assert.ok(formulas.some((f) => /ΔS_total/.test(f)));
  assert.ok(formulas.some((f) => /M_overlay/.test(f)));

  for (const sprite of PHYSICS_EQUATION_SPRITES) {
    assert.ok(sprite.opacity > 0.08 && sprite.opacity <= 0.3, `Expected light background opacity for ${sprite.id}`);
    assert.ok(sprite.xPct > 5 && sprite.xPct < 95);
    assert.ok(sprite.yPct > 5 && sprite.yPct < 95);
    assert.ok(sprite.durationSec >= 18);
  }
});

test('createUniverseStars includes all thermodynamic grade colors and deterministic differential rotation', () => {
  const stars = createUniverseStars(360, 20261115);
  const copy = createUniverseStars(360, 20261115);
  assert.equal(stars.length, 360);
  assert.deepEqual(stars, copy);

  // Every grade tier in GRADE_STAR_SPECTRUM appears in the pre-audit starfield
  const presentTiers = new Set(stars.map((s) => s.gradeTier));
  for (const spec of GRADE_STAR_SPECTRUM) {
    assert.ok(presentTiers.has(spec.grade), `Expected grade color tier ${spec.grade} in star pool`);
    assert.equal(spec.rgbTuple.length, 3);
  }
  assert.ok(GRADE_STAR_SPECTRUM.some((s) => s.grade === 'A+'));
  assert.ok(GRADE_STAR_SPECTRUM.some((s) => s.grade === 'B+'));
  assert.ok(GRADE_STAR_SPECTRUM.some((s) => s.grade === 'C+'));
  assert.ok(GRADE_STAR_SPECTRUM.some((s) => s.grade === 'D-'));
  assert.ok(GRADE_STAR_SPECTRUM.some((s) => s.grade === 'F'));

  const inner = stars.find((s) => !s.isDeepField && s.radiusNorm < 0.25)!;
  assert.ok(inner);
  const p0 = projectGalaxyPoint(inner, 0, 1440, 900, 1);
  const p1 = projectGalaxyPoint(inner, 4, 1440, 900, 1);
  assert.ok(Number.isFinite(p0.x) && Number.isFinite(p0.y));
  assert.notEqual(Math.round(p0.x * 100), Math.round(p1.x * 100));

  const pFast = projectGalaxyPoint(inner, 4, 1440, 900, 1.8);
  assert.notEqual(Math.round(pFast.x * 100), Math.round(p1.x * 100));

  const pStopped = projectGalaxyPoint(inner, 4, 1440, 900, 1, 0);
  assert.equal(pStopped.tailLength, 0);
});

test('computeUniverseTelemetryForGrade enforces zero stars & zero movement on F grade and correlates star count & motion to non-F grades', () => {
  const preAuditDesktop = computeUniverseTelemetryForGrade({
    hasActiveAudit: false,
    isAuditing: false,
    isMobile: false
  });
  assert.equal(preAuditDesktop.useMultiGradeStarColors, true);
  assert.equal(preAuditDesktop.starCount, 220);
  assert.equal(preAuditDesktop.motionSpeed, 1.0);
  assert.equal(preAuditDesktop.isZeroMotion, false);

  const preAuditMobile = computeUniverseTelemetryForGrade({
    hasActiveAudit: false,
    isAuditing: false,
    isMobile: true
  });
  assert.equal(preAuditMobile.useMultiGradeStarColors, true);
  assert.equal(preAuditMobile.starCount, 140);

  const gradeF = computeUniverseTelemetryForGrade({ hasActiveAudit: true, isAuditing: false, grade: 'F', totalScore: 0 });
  const gradeD = computeUniverseTelemetryForGrade({ hasActiveAudit: true, isAuditing: false, grade: 'D-', totalScore: 1.4 });
  const gradeC = computeUniverseTelemetryForGrade({ hasActiveAudit: true, isAuditing: false, grade: 'C+', totalScore: 3.7 });
  const gradeB = computeUniverseTelemetryForGrade({ hasActiveAudit: true, isAuditing: false, grade: 'B+', totalScore: 4.4 });
  const gradeA = computeUniverseTelemetryForGrade({ hasActiveAudit: true, isAuditing: false, grade: 'A+', totalScore: 6.0 });

  // Grade F strictly enforces ZERO stars and ZERO movement
  assert.equal(gradeF.starCount, 0);
  assert.equal(gradeF.motionSpeed, 0);
  assert.equal(gradeF.vortexDurationSec, 0);
  assert.equal(gradeF.equationSpeedMult, 0);
  assert.equal(gradeF.isZeroMotion, true);
  assert.equal(gradeF.useMultiGradeStarColors, false);

  assert.equal(gradeA.useMultiGradeStarColors, false);
  assert.equal(gradeA.isZeroMotion, false);

  // Star density strictly correlates upward with grade
  assert.ok(gradeF.starCount < gradeD.starCount);
  assert.ok(gradeD.starCount < gradeC.starCount);
  assert.ok(gradeC.starCount < gradeB.starCount);
  assert.ok(gradeB.starCount < gradeA.starCount);
  assert.equal(gradeA.starCount, 360);

  // Orbital motion speed & equation drift speed strictly correlate upward with grade
  assert.ok(gradeF.motionSpeed < gradeD.motionSpeed);
  assert.ok(gradeD.motionSpeed < gradeC.motionSpeed);
  assert.ok(gradeC.motionSpeed < gradeB.motionSpeed);
  assert.ok(gradeB.motionSpeed < gradeA.motionSpeed);
  assert.ok(gradeF.equationSpeedMult < gradeA.equationSpeedMult);

  // Vortex rotation duration shrinks (faster spin) for higher non-F grades
  assert.ok(gradeD.vortexDurationSec > gradeC.vortexDurationSec);
  assert.ok(gradeC.vortexDurationSec > gradeA.vortexDurationSec);
});

test('projectStarFast matches projectGalaxyPoint coordinates, alpha, and tangent streak vector with zero heap allocation', async () => {
  const {
    SPIRAL_ARM_BASE_LUT,
    evaluatePhysicsEquationPose,
    projectStarFast
  } = await import('./geniusUniverseField.ts');

  const stars = createUniverseStars(60, 20261115);
  const width = 1440;
  const height = 900;
  const cx = width * 0.5;
  const cy = height * 0.5;
  const maxRadius = Math.hypot(width, height) * 0.52;
  const elapsedSec = 7.4;
  const speedMult = 1.35;
  const streakScale = 1.35;
  const twinkleRate = 0.85 + Math.min(1.6, Math.max(0, streakScale) * 0.55);
  const sinTwinkle = Math.sin(elapsedSec * twinkleRate);
  const cosTwinkle = Math.cos(elapsedSec * twinkleRate);

  const scratch = {
    x: 0,
    y: 0,
    size: 0,
    alpha: 0,
    tailX0: 0,
    tailY0: 0,
    hasTail: false
  };

  for (const star of stars) {
    const ref = projectGalaxyPoint(star, elapsedSec, width, height, speedMult, streakScale, cx, cy);
    projectStarFast(
      star,
      elapsedSec,
      maxRadius,
      speedMult,
      streakScale,
      sinTwinkle,
      cosTwinkle,
      cx,
      cy,
      1,
      scratch
    );
    assert.ok(Math.abs(scratch.x - ref.x) < 1e-6);
    assert.ok(Math.abs(scratch.y - ref.y) < 1e-6);
    assert.ok(Math.abs(scratch.alpha - ref.alpha) < 1e-6);

    if (scratch.hasTail) {
      const refX0 = ref.x - Math.cos(ref.angleRad) * ref.tailLength;
      const refY0 = ref.y - Math.sin(ref.angleRad) * ref.tailLength;
      assert.ok(Math.abs(scratch.tailX0 - refX0) < 1e-5);
      assert.ok(Math.abs(scratch.tailY0 - refY0) < 1e-5);
    }
  }

  assert.equal(SPIRAL_ARM_BASE_LUT.arms, 3);
  assert.equal(SPIRAL_ARM_BASE_LUT.ux.length, 3 * (SPIRAL_ARM_BASE_LUT.steps + 1));

  const eq = PHYSICS_EQUATION_SPRITES[0];
  const poseRest = evaluatePhysicsEquationPose(eq, 0, width, height, true, 0.14);
  assert.equal(poseRest.rotRad, 0);
  assert.equal(poseRest.alpha, 0.14);

  const poseMoving = evaluatePhysicsEquationPose(
    eq,
    eq.delaySec + eq.durationSec * 0.5,
    width,
    height,
    false,
    1.0
  );
  assert.ok(Math.abs(poseMoving.x - ((eq.xPct / 100) * width + eq.driftX)) < 1e-6);
  assert.ok(Math.abs(poseMoving.y - ((eq.yPct / 100) * height + eq.driftY)) < 1e-6);
});

