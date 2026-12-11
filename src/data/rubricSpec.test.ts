import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  type AuditData,
  type InvariantData,
  buildCanonicalGeniusParagraphs,
  buildCanonicalSingleInvariantEssayParagraph,
  buildHistoricalEpochGeniusEssayParagraphs,
  buildHistoricalEpochInvariantProse,
  buildHistoricalEpochNormieEssayParagraphs,
  canonicalizeAuditsCollection,
  clampSingleInvariantByPhysics,
  coerceDisplayText,
  computeCarrierSubordinationCurve,
  computeRunningAuditAccent,
  deriveGradeFromTotal,
  enforceEnergyArbitrageLawOnAudit,
  evaluateThermodynamicGate,
  extractTerminalGradeFromProse,
  formatEpochScrubberLabel,
  getGradeAccent,
  getHarmonizedScoreStyle,
  getScoreStyle,
  inspectSecretRubricCompliance,
  inspectStreamedAuditProgress,
  hasUncappedPerpetualDilution,
  isAuxPowMergedMinedAsset,
  isInvariantVoidUnanchored,
  isResponseTextTruncated,
  mergeHistoricalSnapshots,
  normalizeAuditPayload,
  resolveCanonicalAssetTicker,
  resolveParentCarrierTicker,
  safeParseAuditJson,
  sanitizeAuditData,
  sanitizeInvLogsMap,
  sortAuditTickersByGrade,
  type HistoricalSnapshot
} from './rubricSpec.ts';
import {
  PRELOADED_AUDITS,
  getGeniusForensicParagraphs,
  getNormieForensicParagraphs
} from './preloadedAudits.ts';
import { partitionTickersByEcosystem } from './auditProvenance.ts';
import { projectAuditAtYear, type GlobalTimelineYear } from './globalTimeMachine.ts';

function makeDummyInvariants(scores: [number, number, number, number, number, number]): InvariantData[] {
  const ids = ['01', '02', '03', '04', '05', '06'];
  return ids.map((id, idx) => ({
    id,
    shortName: `Inv ${id}`,
    title: `Invariant ${id}`,
    telemetry: 'Benchmark telemetry record',
    score: scores[idx],
    quickSummary: 'Summary record.',
    paragraph:
      'Protocol architecture evaluated against irreversible thermodynamic work, physical cost floor, and entity decoupling with complete ledger verification.',
    geniusParagraph:
      'Evaluating the cryptographic and thermodynamic structure of the protocol reveals verifiable physical properties across electricity consumption, state transitions, partition resilience, and zero-rent validation dynamics over continuous cycles of mining and settlement without administrative capture.',
    receipts: ['Genesis Fair Launch Check', 'Thermodynamic Work Receipt']
  }));
}

function makeDummyAudit(
  overrides: Partial<AuditData> = {},
  scores: [number, number, number, number, number, number] = [1, 1, 1, 1, 1, 1]
): AuditData {
  const totalScore = Number(scores.reduce((a, b) => a + b, 0).toFixed(2));
  return {
    ticker: 'TEST',
    name: 'Test Protocol',
    consensusFamily: 'BLOCKDAG_POW',
    architecture: 'Pure Proof-of-Work BlockDAG',
    grade: deriveGradeFromTotal(totalScore, scores[1], scores[0]),
    totalScore,
    certainty: 'HIGH CERTAINTY',
    conclusion:
      'Evaluating Test Protocol through the GRADE evidence certainty framework yields complete compliance across all six physical invariants.',
    invariants: makeDummyInvariants(scores),
    ...overrides
  };
}

test('deriveGradeFromTotal enforces E=0 -> F and sovereignty=0 D+/D/D- caps', () => {
  assert.equal(deriveGradeFromTotal(6.0, 0, 1), 'F');
  assert.equal(deriveGradeFromTotal(0.95, 0.5, 1), 'F');

  // Sovereignty = 0 caps terminal grade at D+ even if totalScore is high
  assert.equal(deriveGradeFromTotal(4.2, 0.35, 0), 'D+');
  assert.equal(deriveGradeFromTotal(2.3, 0.35, 0), 'D+');
  assert.equal(deriveGradeFromTotal(1.85, 0.35, 0), 'D');
  assert.equal(deriveGradeFromTotal(1.2, 0.35, 0), 'D-');

  // Normal grade thresholds
  assert.equal(deriveGradeFromTotal(6.0, 1.0, 1.0), 'A+');
  assert.equal(deriveGradeFromTotal(4.4, 1.0, 1.0), 'B+');
  assert.equal(deriveGradeFromTotal(3.5, 1.0, 1.0), 'C+');
  assert.equal(deriveGradeFromTotal(1.5, 0.5, 0.5), 'D');
});

test('enforceEnergyArbitrageLawOnAudit zeroes E=0 and caps Cost Floor on Sovereignty=0', () => {
  const zeroJouleAudit = makeDummyAudit({}, [0.8, 0, 0.9, 0.8, 0.7, 0.5]);
  const enforcedZero = enforceEnergyArbitrageLawOnAudit(zeroJouleAudit);
  assert.equal(enforcedZero.grade, 'F');
  assert.equal(enforcedZero.totalScore, 0);
  assert.ok(enforcedZero.invariants.every((inv) => inv.score === 0));

  // Premine sets Cost Floor ceiling to 0.30 and caps grade at D+
  const premineAudit = makeDummyAudit(
    {
      name: 'PremineCoin',
      architecture: 'Premine PoW Chain'
    },
    [0, 0.9, 0.8, 0.7, 0.8, 0.4]
  );
  const enforcedPremine = enforceEnergyArbitrageLawOnAudit(premineAudit);
  assert.equal(enforcedPremine.invariants[1].score, 0.3);
  assert.equal(enforcedPremine.grade, 'D+');
  assert.equal(enforcedPremine.totalScore, 3.0);

  // Protocol dev tax without premine/ICO caps Cost Floor at 0.35
  const devTaxAudit = makeDummyAudit(
    {
      name: 'TaxCoin',
      architecture: 'PoW with 20% Founders Reward'
    },
    [0, 0.9, 0.8, 0.7, 0.8, 0.4]
  );
  const enforcedDevTax = enforceEnergyArbitrageLawOnAudit(devTaxAudit);
  assert.equal(enforcedDevTax.invariants[1].score, 0.35);
  assert.equal(enforcedDevTax.grade, 'D+');
  assert.equal(enforcedDevTax.totalScore, 3.05);
});

test('clampSingleInvariantByPhysics enforces carrier subordination across LN, IGRA, and Physical Commodities', () => {
  const lnAudit = makeDummyAudit(
    {
      ticker: 'LN',
      name: 'Lightning Network',
      consensusFamily: 'LINEAR_POW',
      architecture: 'Bitcoin Layer-2 Payment Channel Mesh'
    },
    [0.75, 0.35, 0.65, 0.3, 0.25, 0.05]
  );
  assert.equal(
    clampSingleInvariantByPhysics(lnAudit, 5, 0.9, { carrierLayerOneVelocityCap: 0.2 }),
    0.15
  );
  assert.equal(clampSingleInvariantByPhysics(lnAudit, 3, 0.9), 0.5);
  assert.equal(clampSingleInvariantByPhysics(lnAudit, 4, 0.9), 0.45);

  // Sovereign Kaspa L2 (01 > 0, no premine) scales along Kaspa's A+ carrier curve (η = 0.98 -> max 0.98 per invariant)
  const sovereignKaspaL2 = makeDummyAudit(
    {
      ticker: 'STATIC',
      name: 'Static Protocol',
      consensusFamily: 'BLOCKDAG_POW',
      architecture: 'Kaspa Sovereign Layer-2 Based Rollup • Mandatory PoW Archival Snapshot Sync',
      isUpperLayerOverlayOrChannel: true
    },
    [0.9, 0.88, 0.92, 0.9, 0.9, 0.88]
  );
  assert.equal(clampSingleInvariantByPhysics(sovereignKaspaL2, 5, 0.95), 0.95);
  assert.equal(clampSingleInvariantByPhysics(sovereignKaspaL2, 5, 1.0), 0.98);
  assert.equal(clampSingleInvariantByPhysics(sovereignKaspaL2, 2, 1.0), 0.98);
  assert.equal(clampSingleInvariantByPhysics(sovereignKaspaL2, 3, 1.0), 0.98);

  // Premined Kaspa L2 (IGRA: 01 = 0, genesis premine) stays tightly clamped on Cost Floor <= 0.15 and Sovereignty = 0
  const igraAudit = makeDummyAudit(
    {
      ticker: 'IGRA',
      name: 'Igra Network',
      consensusFamily: 'BLOCKDAG_POW',
      architecture: 'Kaspa Layer-2 Based EVM Rollup (10B Premine)',
      isUpperLayerOverlayOrChannel: true
    },
    [0, 0.15, 0.8, 0.75, 0.4, 0.2]
  );
  assert.equal(clampSingleInvariantByPhysics(igraAudit, 0, 0.9, { hasGenesisPremineOrVcOrIco: true }), 0);
  assert.equal(clampSingleInvariantByPhysics(igraAudit, 1, 0.9, { hasGenesisPremineOrVcOrIco: true }), 0.15);
  assert.equal(clampSingleInvariantByPhysics(igraAudit, 5, 1.0, { hasGenesisPremineOrVcOrIco: true }), 0.98);

  const goldAudit = makeDummyAudit(
    {
      ticker: 'XAU',
      name: 'Physical Gold',
      consensusFamily: 'PHYSICAL_COMMODITY',
      architecture: 'Elemental Specie'
    },
    [1.0, 0.95, 0.92, 0.6, 0.6, 0.03]
  );
  assert.equal(clampSingleInvariantByPhysics(goldAudit, 5, 0.5), 0.1);
  assert.equal(clampSingleInvariantByPhysics(goldAudit, 5, 0.0), 0.03);
  assert.equal(clampSingleInvariantByPhysics(goldAudit, 1, 1.0), 0.95);
});

test('safeParseAuditJson strips markdown fences and repairs truncated JSON only when allowed', () => {
  const fenced = '```json\n{"ticker":"KAS","totalScore":6}\n```';
  const parsedFenced = safeParseAuditJson<{ ticker: string; totalScore: number }>(fenced);
  assert.equal(parsedFenced.ticker, 'KAS');
  assert.equal(parsedFenced.totalScore, 6);

  const truncated = '{"ticker":"BCH","invariants":[{"id":"01","score":0.85';
  assert.throws(() => safeParseAuditJson(truncated, { strictComplete: true }), /Truncated JSON/);

  const repaired = safeParseAuditJson<{ ticker: string; invariants: Array<{ id: string; score: number }> }>(
    truncated,
    { strictComplete: false }
  );
  assert.equal(repaired.ticker, 'BCH');
  assert.equal(repaired.invariants[0].score, 0.85);
});

test('isResponseTextTruncated detects incomplete trailing prose', () => {
  assert.equal(isResponseTextTruncated('Too short'), true);
  assert.equal(
    isResponseTextTruncated('This sentence cuts off abruptly without ending punctuation'),
    true
  );
  assert.equal(
    isResponseTextTruncated('This analytical conclusion completes cleanly with physical certainty.'),
    false
  );
});

test('inspectStreamedAuditProgress tracks completed invariant milestones deterministically', () => {
  const partialStream = `{"ticker":"ERG","invariants":[
    {"id":"01","score":0.85,"receipts":["Fair Launch","No Premine"]},
    {"id":"02","score":0.75,"receipts":["Autolykos PoW"]},
    {"id":"03","score":0.65`;
  const progress = inspectStreamedAuditProgress(partialStream);
  assert.equal(progress.completedCount, 2);
  assert.equal(progress.completedScores[0], 0.85);
  assert.equal(progress.completedScores[1], 0.75);
});

test('normalizeAuditPayload calibrates consensus family, physics caps, and grade', () => {
  const raw = {
    ticker: 'eth',
    name: 'Ethereum',
    consensusFamily: 'ZERO_JOULE_BFT',
    architecture: 'Proof-of-Stake',
    invariants: makeDummyInvariants([0.5, 0, 0.4, 0.4, 0.3, 0.2])
  };
  const normalizedZero = normalizeAuditPayload(raw, 'ETH', 'ETH', null);
  assert.equal(normalizedZero.ticker, 'ETH');
  assert.equal(normalizedZero.grade, 'F');
  assert.equal(normalizedZero.totalScore, 0);
  assert.ok(normalizedZero.invariants.every((i) => i.score === 0));

  const powRaw = {
    ticker: 'bch',
    name: 'Bitcoin Cash',
    consensusFamily: 'LINEAR_POW',
    architecture: 'Sequential SHA-256d PoW',
    invariants: makeDummyInvariants([0.85, 0.9, 0.85, 0.95, 0.95, 0.9])
  };
  const normalizedPow = normalizeAuditPayload(powRaw, 'BCH', 'BCH', null);
  assert.equal(normalizedPow.invariants[3].score, 0.75);
  assert.equal(normalizedPow.invariants[4].score, 0.9);
  assert.equal(normalizedPow.invariants[5].score, 0.45);
  assert.equal(normalizedPow.totalScore, 4.7);
  assert.equal(normalizedPow.grade, 'B+');
});

test('sortAuditTickersByGrade ranks higher grades and scores first', () => {
  const audits: Record<string, AuditData> = {
    ETH: makeDummyAudit({ ticker: 'ETH', grade: 'F', totalScore: 0 }, [0, 0, 0, 0, 0, 0]),
    KAS: makeDummyAudit({ ticker: 'KAS', grade: 'A+', totalScore: 6.0 }, [1, 1, 1, 1, 1, 1]),
    BTC: makeDummyAudit({ ticker: 'BTC', grade: 'B+', totalScore: 4.4 }, [1, 1, 0.9, 0.65, 0.65, 0.2])
  };
  assert.deepEqual(sortAuditTickersByGrade(audits), ['KAS', 'BTC', 'ETH']);
});

test('getHarmonizedScoreStyle matches invariant score grade color instead of parent gradient step', () => {
  const btcAccent = getGradeAccent('B+');
  const igAccent = getGradeAccent('D+');

  assert.deepEqual(getHarmonizedScoreStyle(1.0, btcAccent), getScoreStyle(1.0));
  assert.equal(getHarmonizedScoreStyle(1.0, btcAccent).color, '#49EACB');
  assert.equal(getHarmonizedScoreStyle(0.95, btcAccent).color, '#4ADE80');
  assert.equal(getHarmonizedScoreStyle(0.65, btcAccent).color, '#FACC15');
  assert.equal(getHarmonizedScoreStyle(0.2, btcAccent).color, '#F97316');
  assert.equal(getHarmonizedScoreStyle(0.0, btcAccent).color, '#EF4444');
  assert.equal(getHarmonizedScoreStyle(0.9, igAccent).color, '#4ADE80');
  assert.equal(getHarmonizedScoreStyle(0.0, igAccent).color, '#EF4444');
});

test('computeRunningAuditAccent tracks running average step by step and converges to terminal grade accent', () => {
  const initial = computeRunningAuditAccent({});
  assert.equal(initial.auditedCount, 0);
  assert.equal(initial.averageScore, null);
  assert.equal(initial.projectedGrade, null);
  assert.equal(initial.accent.primary, '#49EACB');

  // Mixed scores progressing 1 invariant at a time
  // Step 1: 0.95 -> avg 0.95 -> projected 5.70 (A) -> #49EACB
  const step1 = computeRunningAuditAccent({ 0: 0.95 });
  assert.equal(step1.auditedCount, 1);
  assert.equal(step1.projectedTotal, 5.7);
  assert.equal(step1.projectedGrade, 'A');
  assert.equal(step1.accent.primary, getGradeAccent('A').primary);

  // Step 2: 0.55 -> avg 0.75 -> projected 4.50 (B+) -> #4ADE80
  const step2 = computeRunningAuditAccent({ 0: 0.95, 1: 0.55 });
  assert.equal(step2.auditedCount, 2);
  assert.equal(step2.projectedTotal, 4.5);
  assert.equal(step2.projectedGrade, 'B+');
  assert.equal(step2.accent.primary, '#4ADE80');

  // Step 3: 0.30 -> avg 0.60 -> projected 3.60 (C+) -> #FACC15
  const step3 = computeRunningAuditAccent({ 0: 0.95, 1: 0.55, 2: 0.3 });
  assert.equal(step3.projectedTotal, 3.6);
  assert.equal(step3.projectedGrade, 'C+');
  assert.equal(step3.accent.primary, '#FACC15');

  // Step 4: 0.20 -> avg 0.50 -> projected 3.00 (C) -> #EAB308
  const step4 = computeRunningAuditAccent({ 0: 0.95, 1: 0.55, 2: 0.3, 3: 0.2 });
  assert.equal(step4.projectedTotal, 3.0);
  assert.equal(step4.projectedGrade, 'C');
  assert.equal(step4.accent.primary, '#EAB308');

  // Step 5: 0.10 -> avg 0.42 -> projected 2.52 (C-) -> #F59E0B
  const step5 = computeRunningAuditAccent({ 0: 0.95, 1: 0.55, 2: 0.3, 3: 0.2, 4: 0.1 });
  assert.equal(step5.projectedTotal, 2.52);
  assert.equal(step5.projectedGrade, 'C-');
  assert.equal(step5.accent.primary, '#F59E0B');

  // Step 6: 0.12 -> total 2.22 -> projected 2.22 (D+) -> #FB923C (exact terminal grade match)
  const step6 = computeRunningAuditAccent({ 0: 0.95, 1: 0.55, 2: 0.3, 3: 0.2, 4: 0.1, 5: 0.12 });
  assert.equal(step6.auditedCount, 6);
  assert.equal(step6.projectedTotal, 2.22);
  assert.equal(step6.projectedGrade, deriveGradeFromTotal(2.22, 0.55, 0.95));
  assert.equal(step6.accent.primary, getGradeAccent('D+').primary);

  // Zero cost floor immediately triggers F (#EF4444)
  const zeroCost = computeRunningAuditAccent({ 0: 0.8, 1: 0 });
  assert.equal(zeroCost.projectedGrade, 'F');
  assert.equal(zeroCost.accent.primary, '#EF4444');

  // Sovereignty = 0 caps running projected grade at D+
  const sovZero = computeRunningAuditAccent({ 0: 0, 1: 0.35, 2: 0.9, 3: 0.9 });
  assert.equal(sovZero.projectedGrade, 'D+');
  assert.equal(sovZero.accent.primary, getGradeAccent('D+').primary);
});

test('canonicalizeAuditsCollection merges COPPER and stale overlay CU into one Layer-1 CU bubble', () => {
  assert.equal(resolveCanonicalAssetTicker('copper'), 'CU');
  assert.equal(resolveCanonicalAssetTicker('Platinum'), 'XPT');
  assert.equal(resolveCanonicalAssetTicker('Bitcoin'), 'BTC');
  assert.equal(resolveCanonicalAssetTicker('Ethereum'), 'ETH');

  const staleOverlayCu = makeDummyAudit(
    {
      ticker: 'CU',
      name: 'Copper Tokenized Derivative Overlay',
      consensusFamily: 'CARRIER_SUBORDINATED_OVERLAY',
      isUpperLayerOverlayOrChannel: true,
      grade: 'C-',
      totalScore: 2.65
    },
    [0.5, 0.5, 0.5, 0.45, 0.4, 0.3]
  );

  const l1Copper = makeDummyAudit(
    {
      ticker: 'COPPER',
      name: 'Physical Copper (COMEX)',
      consensusFamily: 'PHYSICAL_COMMODITY',
      isUpperLayerOverlayOrChannel: false,
      grade: 'C+',
      totalScore: 3.7,
      archiveRevision: 2
    },
    [0.7, 0.65, 0.65, 0.6, 0.55, 0.55]
  );

  const canonical = canonicalizeAuditsCollection({
    COPPER: l1Copper,
    CU: staleOverlayCu
  });

  assert.equal(canonical.COPPER, undefined);
  assert.ok(canonical.CU);
  assert.equal(canonical.CU.ticker, 'CU');
  assert.equal(canonical.CU.consensusFamily, 'PHYSICAL_COMMODITY');
  assert.equal(canonical.CU.isUpperLayerOverlayOrChannel, false);
  assert.equal(canonical.CU.grade, 'C+');
  assert.equal(canonical.CU.totalScore, 3.7);
  assert.ok(canonical.CU.queryAliases?.includes('COPPER'));

  const { coreTickers, ecosystemTickers } = partitionTickersByEcosystem(
    Object.keys(canonical),
    canonical
  );
  assert.deepEqual(coreTickers, ['CU']);
  assert.deepEqual(ecosystemTickers, []);
});

test('Fiat currencies enforce ZERO_JOULE_BFT, Grade F (0.0 / 6.0), and isUpperLayerOverlayOrChannel = true across normalizer and clamps', () => {
  const inflatedFiatRaw = {
    ticker: 'usdollar',
    name: 'US Dollar',
    consensusFamily: 'LINEAR_POW',
    isUpperLayerOverlayOrChannel: false,
    architecture: 'Federal Reserve Legal Tender & Fedwire Credit Overlay',
    invariants: makeDummyInvariants([0.5, 0.4, 0.7, 0.8, 0.6, 0.9])
  };
  const normalizedFiat = normalizeAuditPayload(inflatedFiatRaw, 'US Dollar', 'USDOLLAR', null);
  assert.equal(normalizedFiat.ticker, 'USD');
  assert.equal(normalizedFiat.consensusFamily, 'ZERO_JOULE_BFT');
  assert.equal(normalizedFiat.isUpperLayerOverlayOrChannel, true);
  assert.equal(normalizedFiat.grade, 'F');
  assert.equal(normalizedFiat.totalScore, 0);
  assert.ok(normalizedFiat.invariants.every((inv) => inv.score === 0));

  // Even direct single-invariant re-audit proposals cannot raise fiat above 0.00
  assert.equal(clampSingleInvariantByPhysics(normalizedFiat, 1, 0.9), 0);
  assert.equal(clampSingleInvariantByPhysics(normalizedFiat, 5, 0.8), 0);

  const euroEnforced = enforceEnergyArbitrageLawOnAudit(
    makeDummyAudit(
      {
        ticker: 'euro',
        name: 'Euro',
        consensusFamily: 'LINEAR_POW',
        isUpperLayerOverlayOrChannel: false,
        architecture: 'ECB Fractional Reserve Fiat'
      },
      [0.3, 0.3, 0.3, 0.3, 0.3, 0.3]
    )
  );
  assert.equal(euroEnforced.ticker, 'EUR');
  assert.equal(euroEnforced.consensusFamily, 'ZERO_JOULE_BFT');
  assert.equal(euroEnforced.isUpperLayerOverlayOrChannel, true);
  assert.equal(euroEnforced.grade, 'F');
  assert.equal(euroEnforced.totalScore, 0);
});

test('coerceDisplayText, sanitizeAuditData, and sanitizeInvLogsMap convert Firestore Timestamps and strip render-unsafe objects', () => {
  const tsText = coerceDisplayText({ seconds: 1700000000, nanoseconds: 123000000 });
  assert.equal(typeof tsText, 'string');
  assert.ok(tsText.length > 0);
  assert.equal(coerceDisplayText({ bad: 'object' }, 'fallback'), 'fallback');

  const dirtyAudit = makeDummyAudit(
    {
      ticker: 'USD',
      name: ({ nested: true } as unknown) as string,
      lastFreshAuditAt: ({ seconds: 1700000000, nanoseconds: 0 } as unknown) as string,
      archivedAtLabel: ({ toDate: () => new Date('2026-11-15T12:00:00Z') } as unknown) as string,
      conclusion: ({ unexpected: 1 } as unknown) as string
    },
    [0, 0, 0, 0, 0, 0]
  );
  dirtyAudit.invariants[0].telemetry = ({ obj: 'bad' } as unknown) as string;
  dirtyAudit.invariants[0].receipts = [
    'Valid',
    ({ broken: true } as unknown) as string
  ];

  const sanitized = sanitizeAuditData(dirtyAudit);
  assert.equal(typeof sanitized.name, 'string');
  assert.equal(typeof sanitized.lastFreshAuditAt, 'string');
  assert.ok((sanitized.lastFreshAuditAt || '').length > 0);
  assert.equal(typeof sanitized.archivedAtLabel, 'string');
  assert.ok((sanitized.archivedAtLabel || '').length > 0);
  assert.equal(sanitized.conclusion, '');
  assert.equal(sanitized.invariants[0].telemetry, '');
  assert.deepEqual(sanitized.invariants[0].receipts, ['Valid']);

  const canonical = canonicalizeAuditsCollection({ USD: dirtyAudit });
  assert.equal(typeof canonical.USD.lastFreshAuditAt, 'string');

  const dirtyLogs = sanitizeInvLogsMap({
    'KAS:01': [
      {
        id: 'log-1',
        kind: 'CHALLENGE',
        timestamp: { seconds: 1700000000, nanoseconds: 0 },
        verdictTag: { label: 'REJECTED' },
        verdictState: 'REJECTED',
        headline: { text: 'Preserved' },
        userPrompt: { bad: 1 },
        body: 'Evidence checked.',
        sources: [{ uri: 'https://example.com', title: { nested: 1 } }]
      }
    ],
    corruptKey: 'not-an-array'
  });

  assert.equal(dirtyLogs.corruptKey, undefined);
  assert.equal(dirtyLogs['KAS:01'].length, 1);
  assert.equal(typeof dirtyLogs['KAS:01'][0].timestamp, 'string');
  assert.equal(dirtyLogs['KAS:01'][0].verdictTag, 'REJECTED');
  assert.equal(dirtyLogs['KAS:01'][0].headline, 'Preserved');
  assert.equal(dirtyLogs['KAS:01'][0].userPrompt, null);
  assert.equal(dirtyLogs['KAS:01'][0].sources[0].title, 'https://example.com');
});

test('buildCanonicalGeniusParagraphs and normalizeAuditPayload deduplicate Secret Origin Thesis openings, receipts, and KAS contrast', () => {
  const canonicalInvs: InvariantData[] = [
    {
      id: '01',
      shortName: 'Sovereignty',
      title: 'Existential Sovereignty & Entity Decoupling',
      telemetry: 'Immaculate fair launch',
      score: 1.0,
      quickSummary: 'Immaculate fair launch.',
      paragraph: 'Immaculate empty-ledger Proof-of-Work launch with zero premine.',
      geniusParagraph:
        'At the foundational layer of Existential Sovereignty and Entity Decoupling (1.00 / 1.00), Kaspa launched as an immaculate, permissionless genesis with Fair Launch Receipt and zero admin keys.',
      receipts: ['Fair Launch Receipt', 'Zero Admin Keys']
    },
    {
      id: '02',
      shortName: 'Cost Floor',
      title: 'Thermodynamic Cost Floor (E > 0)',
      telemetry: 'kHeavyHash PoW',
      score: 1.0,
      quickSummary: 'kHeavyHash ASIC work.',
      paragraph: 'Continuous hardware Joules spent per block.',
      geniusParagraph:
        'At the second physical invariant—the Thermodynamic Cost Floor (E > 0, scored 1.00 / 1.00)—continuous megawatts of electrical energy anchor issuance under the First Law of Thermodynamics.',
      receipts: ['kHeavyHash Hardware Receipt']
    },
    {
      id: '03',
      shortName: 'Immutability',
      title: 'Historical Immutability & Arrow of Time',
      telemetry: 'Landauer heat wall',
      score: 1.0,
      quickSummary: 'Calcified work wall.',
      paragraph: 'Landauer heat asymmetry locks history.',
      geniusParagraph:
        'On Historical Immutability and the Physical Arrow of Time (1.00 / 1.00), Second Law of Thermodynamics calcifies Blue Work against rollbacks.',
      receipts: ['Rusty-Kaspa Header Receipt']
    },
    {
      id: '04',
      shortName: 'Availability',
      title: 'Dynamic Availability (Wartime Partition)',
      telemetry: 'Per-block DAA',
      score: 1.0,
      quickSummary: 'Continues mining under cut.',
      paragraph: 'Continues mining autonomously across fiber cuts.',
      geniusParagraph:
        'Under the stress of a wartime network partition, Kaspa scores 1.00 / 1.00 on Dynamic Availability and calibrates difficulty per block without staking halts.',
      receipts: ['KIP-14 Sampled DAA']
    },
    {
      id: '05',
      shortName: 'State Topology',
      title: 'State Machine Topology',
      telemetry: 'Parallel UTXO graph',
      score: 1.0,
      quickSummary: 'Stateless parallel UTXO.',
      paragraph: 'Stateless UTXO graph avoids mutex locks.',
      geniusParagraph:
        'Examining Kaspa’s State Machine Topology (1.00 / 1.00) exposes a stateless, contention-free parallel UTXO graph free of MEV and state-rent seizures.',
      receipts: ['Stateless UTXO Tree']
    },
    {
      id: '06',
      shortName: 'Velocity',
      title: 'Thermodynamic Velocity (M = 1.0)',
      telemetry: '10 BPS GHOSTDAG',
      score: 1.0,
      quickSummary: '10 BPS M = 1.0.',
      paragraph: '10 BPS GHOSTDAG BlockDAG incorporates 100% honest hash work.',
      geniusParagraph:
        'On Thermodynamic Velocity (M = 1.0, scored 1.00 / 1.00), optical-fiber GHOSTDAG weaves 10 BPS blocks natively.',
      receipts: ['Crescendo 10 BPS']
    }
  ];

  const kasParas = buildCanonicalGeniusParagraphs({
    ticker: 'KAS',
    name: 'Kaspa',
    architecture: 'GHOSTDAG Parallel Proof-of-Work BlockDAG',
    certainty: 'HIGH CERTAINTY',
    totalScore: 6.0,
    grade: 'A+',
    conclusion:
      'Evaluating these findings through the GRADE evidence certainty framework yields a HIGH CERTAINTY rating across all six invariants totaling 6.00 / 6.00 (A+).',
    invariants: canonicalInvs
  });

  assert.equal(kasParas.length, 6);
  // Should not double-prefix canonical openings or receipts already cited in prose
  assert.equal((kasParas[0].match(/At the foundational layer of Existential Sovereignty/gi) || []).length, 1);
  assert.equal((kasParas[0].match(/Empirical telemetry confirms:/gi) || []).length, 0);
  assert.equal((kasParas[1].match(/At the second physical invariant/gi) || []).length, 1);
  assert.equal((kasParas[2].match(/On Historical Immutability/gi) || []).length, 1);
  assert.equal((kasParas[3].match(/Under the stress of a wartime/gi) || []).length, 1);
  assert.equal((kasParas[4].match(/Examining Kaspa’s State Machine Topology/gi) || []).length, 1);
  assert.equal((kasParas[5].match(/Evaluating these findings through the GRADE/gi) || []).length, 1);
  // Must NEVER append "In contrast, Kaspa's..." to $KAS itself
  assert.ok(!kasParas[4].includes('In contrast, Kaspa’s'));

  // Non-KAS asset gets the single Kaspa BlockDAG contrast tail when absent
  const ltcPara5 = buildCanonicalSingleInvariantEssayParagraph(
    {
      ticker: 'LTC',
      name: 'Litecoin',
      architecture: 'Sequential Scrypt PoW',
      invariants: canonicalInvs.map((inv, idx) =>
        idx === 5 ? { ...inv, geniusParagraph: 'On Thermodynamic Velocity (0.40 / 1.00), 150s sequential blocks suffer orphan collisions.' } : inv
      )
    },
    5
  );
  assert.equal((ltcPara5.match(/In contrast, Kaspa’s stateless, contention-free Proof-of-Work BlockDAG/g) || []).length, 1);

  // Calling normalizeAuditPayload preserves canonical structure without duplicate prefixes
  const normalized = normalizeAuditPayload(
    {
      ticker: 'KAS',
      name: 'Kaspa',
      consensusFamily: 'BLOCKDAG_POW',
      architecture: 'GHOSTDAG BlockDAG',
      conclusion:
        'Evaluating these findings through the GRADE evidence certainty framework yields a HIGH CERTAINTY rating across all six invariants.',
      invariants: canonicalInvs
    },
    'KAS',
    'KAS',
    null
  );
  assert.equal(normalized.geniusParagraphs?.length, 6);
  assert.equal(
    (normalized.geniusParagraphs![1].match(/At the second physical invariant/gi) || []).length,
    1
  );

  // When pulled using the user's Secret_Genius_paragr* template, prose is preserved verbatim without injecting fallback prefixes/tails
  const secretStyledRaw = {
    ticker: 'KAS',
    name: 'Kaspa',
    consensusFamily: 'BLOCKDAG_POW',
    architecture: 'GHOSTDAG BlockDAG',
    conclusion:
      'CUSTOM SECRET CONCLUSION STRUCTURE FOR $KAS: Empirical verification across all six physical invariants yields 6.00 / 6.00 (Grade A+).',
    invariants: canonicalInvs.map((inv, idx) => ({
      ...inv,
      geniusParagraph: `CUSTOM SECRET TEMPLATE SECTION 0${idx + 1}: Verbatim lexicon wording preserved cleanly.`
    }))
  };
  const secretNormalized = normalizeAuditPayload(
    secretStyledRaw,
    'KAS',
    'KAS',
    null,
    [],
    null,
    false,
    { preserveSecretGeniusProse: true }
  );
  assert.equal(secretNormalized.usesSecretTemplate, true);
  assert.equal(
    secretNormalized.geniusParagraphs?.[0],
    'CUSTOM SECRET TEMPLATE SECTION 01: Verbatim lexicon wording preserved cleanly.'
  );
  assert.equal(
    secretNormalized.geniusParagraphs?.[1],
    'CUSTOM SECRET TEMPLATE SECTION 02: Verbatim lexicon wording preserved cleanly.'
  );
  assert.equal(
    secretNormalized.geniusParagraphs?.[4],
    'CUSTOM SECRET TEMPLATE SECTION 05: Verbatim lexicon wording preserved cleanly. CUSTOM SECRET TEMPLATE SECTION 06: Verbatim lexicon wording preserved cleanly.'
  );
  assert.equal(
    secretNormalized.geniusParagraphs?.[5],
    'CUSTOM SECRET CONCLUSION STRUCTURE FOR $KAS: Empirical verification across all six physical invariants yields 6.00 / 6.00 (Grade A+).'
  );
});

test('evaluateThermodynamicGate enforces Multiplicative VOID Gate (E=0 -> 04-06 VOID_UNANCHORED) and Energy-Arbitrage Cap (Inv01=0 -> Inv02<=0.35, D+)', () => {
  const zeroJouleSnapshot: HistoricalSnapshot = {
    epochId: 'test-pos-live',
    epochLabel: 'Post-Merge PoS (Live)',
    dateOrHeight: 'Sep 15, 2022 — Present',
    frontierContext: 'Live 10-BPS Frontier',
    foundationalMassValid: true,
    arbitrageCapTriggered: false,
    totalScore: 2.5,
    terminalGrade: 'C-',
    verdictSummary: 'Zero-joule validator consensus.',
    invariants: {
      '01': { id: '01', label: 'Sovereignty', status: 'ACTIVE', score: 0, telemetry: 'Premine' },
      '02': { id: '02', label: 'Cost Floor', status: 'ACTIVE', score: 0, telemetry: 'E = 0' },
      '03': { id: '03', label: 'Immutability', status: 'ACTIVE', score: 0, telemetry: 'Weak subj' },
      '04': { id: '04', label: 'Availability', status: 'ACTIVE', score: 0.85, telemetry: 'Multi-client' },
      '05': { id: '05', label: 'State Topology', status: 'ACTIVE', score: 0.65, telemetry: 'EVM' },
      '06': { id: '06', label: 'Velocity', status: 'ACTIVE', score: 0.9, telemetry: '12s slots' }
    }
  };

  const gatedVoid = evaluateThermodynamicGate(zeroJouleSnapshot);
  assert.equal(gatedVoid.foundationalMassValid, false);
  assert.equal(gatedVoid.totalScore, 0.0);
  assert.equal(gatedVoid.terminalGrade, 'F');
  assert.equal(gatedVoid.invariants['04'].status, 'VOID_UNANCHORED');
  assert.equal(gatedVoid.invariants['04'].score, null);
  assert.equal(gatedVoid.invariants['05'].status, 'VOID_UNANCHORED');
  assert.equal(gatedVoid.invariants['05'].score, null);
  assert.equal(gatedVoid.invariants['06'].status, 'VOID_UNANCHORED');
  assert.equal(gatedVoid.invariants['06'].score, null);
  assert.equal(gatedVoid.invariants['04'].telemetry, 'Multi-client');

  const preminePowSnapshot: HistoricalSnapshot = {
    epochId: 'test-premine-pow',
    epochLabel: 'Pre-DAO PoW',
    dateOrHeight: 'Jul 30, 2015',
    frontierContext: 'Sequential PoW Era',
    foundationalMassValid: true,
    arbitrageCapTriggered: false,
    totalScore: 5.0,
    terminalGrade: 'A-',
    verdictSummary: 'Premine PoW chain.',
    invariants: {
      '01': { id: '01', label: 'Sovereignty', status: 'ACTIVE', score: 0, telemetry: '72M premine' },
      '02': { id: '02', label: 'Cost Floor', status: 'ACTIVE', score: 0.9, telemetry: 'GPU PoW' },
      '03': { id: '03', label: 'Immutability', status: 'ACTIVE', score: 0.75, telemetry: 'PoW' },
      '04': { id: '04', label: 'Availability', status: 'ACTIVE', score: 0.65, telemetry: 'DAA' },
      '05': { id: '05', label: 'State Topology', status: 'ACTIVE', score: 0.2, telemetry: 'EVM' },
      '06': { id: '06', label: 'Velocity', status: 'ACTIVE', score: 0.35, telemetry: '14.5s' }
    }
  };

  const gatedArbitrage = evaluateThermodynamicGate(preminePowSnapshot);
  assert.equal(gatedArbitrage.foundationalMassValid, true);
  assert.equal(gatedArbitrage.arbitrageCapTriggered, true);
  assert.equal(gatedArbitrage.invariants['02'].score, 0.35);
  assert.equal(gatedArbitrage.invariants['02'].status, 'CAPPED_ARBITRAGE');
  assert.equal(gatedArbitrage.totalScore, 2.3);
  assert.equal(gatedArbitrage.terminalGrade, 'D+');
});

test('isInvariantVoidUnanchored and PRELOADED_AUDITS historicalSnapshots cover ETH, BTC, KAS, and standalone E=0 assets', () => {
  assert.equal(isInvariantVoidUnanchored('01', 0, 0), false);
  assert.equal(isInvariantVoidUnanchored('02', 0, 0), false);
  assert.equal(isInvariantVoidUnanchored('03', 0, 0), false);
  assert.equal(isInvariantVoidUnanchored('04', 0, 0), true);
  assert.equal(isInvariantVoidUnanchored('05', 0, 0), true);
  assert.equal(isInvariantVoidUnanchored('06', 0, 0), true);
  assert.equal(isInvariantVoidUnanchored('04', 0.35, 0.65, 'ACTIVE'), false);
  assert.equal(isInvariantVoidUnanchored('06', 0.35, null, 'VOID_UNANCHORED'), true);

  const ethSnaps = PRELOADED_AUDITS.ETH.historicalSnapshots || [];
  assert.equal(ethSnaps.length, 3);
  assert.deepEqual(
    ethSnaps.map((s, idx) => formatEpochScrubberLabel(s, idx === ethSnaps.length - 1)),
    ['2015 Pre-DAO PoW', '2016 Post-DAO PoW', '2022+ Post-Merge PoS · LIVE']
  );
  assert.equal(ethSnaps[0].totalScore, 2.3);
  assert.equal(ethSnaps[0].terminalGrade, 'D+');
  assert.equal(ethSnaps[0].invariants['06'].frontierReference, '13–15s Sequential PoW Frontier');
  assert.equal(ethSnaps[1].totalScore, 1.6);
  assert.equal(ethSnaps[1].terminalGrade, 'D-');
  assert.equal(ethSnaps[1].invariants['06'].frontierReference, 'KAS 1 BPS GHOSTDAG (Nov 2021+)');
  assert.equal(ethSnaps[2].totalScore, 0.0);
  assert.equal(ethSnaps[2].terminalGrade, 'F');
  assert.equal(ethSnaps[2].invariants['04'].score, null);
  assert.equal(ethSnaps[2].invariants['05'].score, null);
  assert.equal(ethSnaps[2].invariants['06'].score, null);

  const btcSnaps = PRELOADED_AUDITS.BTC.historicalSnapshots || [];
  assert.equal(btcSnaps.length, 2);
  assert.equal(btcSnaps[0].totalScore, 6.0);
  assert.equal(btcSnaps[0].terminalGrade, 'A+');
  assert.equal(btcSnaps[1].totalScore, 4.4);
  assert.equal(btcSnaps[1].terminalGrade, 'B+');

  const kasSnaps = PRELOADED_AUDITS.KAS.historicalSnapshots || [];
  assert.equal(kasSnaps.length, 3);
  assert.deepEqual(
    kasSnaps.map((s) => s.totalScore),
    [5.7, 5.8, 6.0]
  );
  assert.deepEqual(
    kasSnaps.map((s) => s.terminalGrade),
    ['A', 'A+', 'A+']
  );

  // Canonicalization preserves historicalSnapshots even if a newer record lacks them
  const staleEthWithoutSnapshots = makeDummyAudit(
    { ticker: 'ETH', archiveRevision: 5, lastFreshAuditAt: '12:00 PM' },
    [0, 0, 0, 0, 0, 0]
  );
  const merged = canonicalizeAuditsCollection({
    ETH: PRELOADED_AUDITS.ETH,
    eth_cached: staleEthWithoutSnapshots
  });
  assert.equal(merged.ETH.historicalSnapshots?.length, 3);

  // Historical long-form prose strictly enforces concise Normie < forensic Genius across all epochs & invariants
  const usdSnaps = PRELOADED_AUDITS.USD.historicalSnapshots || [];
  assert.equal(usdSnaps.length, 3);
  assert.deepEqual(
    usdSnaps.map((s, idx) => formatEpochScrubberLabel(s, idx === usdSnaps.length - 1)),
    ['1913 Pre-Fed Specie', '1971 Bretton Woods', 'Post-1971 Fiat · LIVE']
  );
  assert.deepEqual(
    usdSnaps.map((s) => s.terminalGrade),
    ['D', 'D-', 'F']
  );

  for (const tk of ['ETH', 'BTC', 'KAS', 'USD'] as const) {
    const asset = PRELOADED_AUDITS[tk];
    for (const inv of asset.invariants) {
      assert.ok(
        (inv.geniusParagraph?.length ?? 0) > inv.paragraph.length + 250,
        `${tk} Live Inv ${inv.id} Genius (${inv.geniusParagraph?.length ?? 0}) must substantially exceed Normie (${inv.paragraph.length})`
      );
    }
    for (const snap of asset.historicalSnapshots || []) {
      for (const id of ['01', '02', '03', '04', '05', '06']) {
        const normieP = buildHistoricalEpochInvariantProse(asset, snap, id, false);
        const geniusP = buildHistoricalEpochInvariantProse(asset, snap, id, true);
        assert.notEqual(normieP, geniusP);
        assert.ok(
          normieP.length >= 90 && normieP.length <= 340,
          `${tk} ${snap.epochId} Inv ${id} Normie length (${normieP.length}) should stay concise`
        );
        assert.ok(
          geniusP.length > normieP.length + 120,
          `${tk} ${snap.epochId} Inv ${id} Genius (${geniusP.length}) must strictly exceed Normie (${normieP.length})`
        );
      }
      assert.equal(buildHistoricalEpochGeniusEssayParagraphs(asset, snap).length, 6);
    }
  }

  // mergeHistoricalSnapshots enriches stale Firestore snapshots lacking normieParagraph/geniusParagraph
  const strippedSnap = {
    ...ethSnaps[0],
    invariants: Object.fromEntries(
      Object.entries(ethSnaps[0].invariants).map(([k, v]) => [
        k,
        { id: v.id, label: v.label, status: v.status, score: v.score, telemetry: v.telemetry }
      ])
    )
  };
  const enriched = mergeHistoricalSnapshots([strippedSnap], ethSnaps);
  assert.ok(enriched?.[0]?.invariants['01']?.normieParagraph);
  assert.ok(enriched?.[0]?.invariants['01']?.geniusParagraph);
  assert.ok((enriched?.[0]?.invariants['01']?.receipts?.length ?? 0) >= 3);
});

test('AuxPoW Paradox Guard: merged-mined PoW (DOGE, NMC, ELA, FB, BEL) is strictly carrier-subordinated below parent LTC/BTC, XAU, and XMR across live pulls and stale Firestore caches', () => {
  // 1. Primary parent PoW carriers NEVER get misclassified as AuxPoW even when their prose mentions AuxPoW
  assert.equal(isAuxPowMergedMinedAsset(PRELOADED_AUDITS.LTC.name, PRELOADED_AUDITS.LTC.architecture, 'LTC'), false);
  assert.equal(isAuxPowMergedMinedAsset(PRELOADED_AUDITS.BTC.name, PRELOADED_AUDITS.BTC.architecture, 'BTC'), false);
  assert.equal(isAuxPowMergedMinedAsset(PRELOADED_AUDITS.XMR.name, PRELOADED_AUDITS.XMR.architecture, 'XMR'), false);
  assert.equal(PRELOADED_AUDITS.LTC.isUpperLayerOverlayOrChannel, undefined);
  assert.equal(PRELOADED_AUDITS.BTC.isUpperLayerOverlayOrChannel, undefined);
  assert.equal(PRELOADED_AUDITS.XMR.isUpperLayerOverlayOrChannel, undefined);

  // 2. Auxiliary merged-mined chains ARE detected & resolved to their parent carrier
  assert.equal(isAuxPowMergedMinedAsset('Dogecoin', 'Scrypt AuxPoW Merged-Mined', 'DOGE'), true);
  assert.equal(isAuxPowMergedMinedAsset('Dogecoin (2013 Genesis)', 'Standalone Luckycoin Scrypt', 'DOGE', undefined, '2013'), false);
  assert.equal(isAuxPowMergedMinedAsset('Namecoin', 'SHA-256d AuxPoW', 'NMC'), true);
  assert.equal(resolveParentCarrierTicker(PRELOADED_AUDITS.DOGE), 'LTC');
  assert.equal(hasUncappedPerpetualDilution(PRELOADED_AUDITS.DOGE), true);

  // 3. Reproduce exact stale Firestore DOGE bug (4.23 B with 0.78 Cost Floor & 0.85 Immutability > challenged LTC 3.85 C+)
  const staleFirestoreDoge = makeDummyAudit(
    {
      ticker: 'DOGE',
      name: 'Dogecoin',
      consensusFamily: 'LINEAR_POW',
      isUpperLayerOverlayOrChannel: false,
      architecture: 'Scrypt AuxPoW Merged-Mined with Litecoin • 10,000 DOGE/min Uncapped Tail',
      grade: 'B',
      totalScore: 4.23,
      archiveRevision: 9,
      lastFreshAuditAt: '10:15 AM',
      conclusion:
        'Dogecoin scores 4.23 out of 6.00 (01: 0.85, 02: 0.78, 03: 0.85, 04: 0.70, 05: 0.65, 06: 0.40), earning a compliance grade of B.'
    },
    [0.85, 0.78, 0.85, 0.7, 0.65, 0.4]
  );

  const clampedDoge = enforceEnergyArbitrageLawOnAudit(staleFirestoreDoge);
  assert.equal(clampedDoge.isUpperLayerOverlayOrChannel, true);
  assert.equal(clampedDoge.legacyUnsubordinatedClamp, true);
  assert.ok(clampedDoge.invariants[0].score <= 0.75, 'Sovereignty clamped <= 0.75');
  assert.ok(clampedDoge.invariants[1].score <= 0.25, 'Uncapped AuxPoW Cost Floor clamped <= 0.25');
  assert.ok(clampedDoge.invariants[2].score <= 0.6, 'AuxPoW Immutability clamped <= 0.60');
  assert.ok(clampedDoge.invariants[3].score <= 0.5, 'AuxPoW Availability clamped <= 0.50');
  assert.ok(clampedDoge.invariants[4].score <= 0.45, 'AuxPoW State Topology clamped <= 0.45');
  assert.ok(clampedDoge.invariants[5].score <= 0.18, 'AuxPoW Velocity clamped <= 0.18');
  assert.equal(clampedDoge.grade, 'C-');
  assert.ok(clampedDoge.totalScore < 3.0);
  assert.ok(!clampedDoge.conclusion.includes('4.23'), 'Stale inline 4.23 score reconciled');
  assert.ok(!/grade of B\b/.test(clampedDoge.conclusion), 'Stale inline Grade B reconciled');

  // 4. Canonicalize full collection with challenged LTC (3.85 C+) + stale Firestore DOGE (4.23 B):
  // Clean deterministic PRELOADED_AUDITS.DOGE (2.50 C-) wins over legacyUnsubordinatedClamp doc,
  // and DOGE stays strictly below LTC (3.85), XMR (3.50), and XAU (4.10) on totalScore AND every invariant vs LTC!
  const challengedLtc = makeDummyAudit(
    {
      ...PRELOADED_AUDITS.LTC,
      grade: 'C+',
      totalScore: 3.85,
      archiveRevision: 4,
      lastFreshAuditAt: '11:00 AM'
    },
    [0.85, 0.85, 0.75, 0.55, 0.55, 0.3]
  );

  const canonical = canonicalizeAuditsCollection({
    ...PRELOADED_AUDITS,
    LTC: challengedLtc,
    DOGE_REMOTE: staleFirestoreDoge
  });

  assert.equal(canonical.DOGE.isUpperLayerOverlayOrChannel, true);
  assert.equal(canonical.DOGE.totalScore, 2.5);
  assert.equal(canonical.DOGE.grade, 'C-');
  assert.ok(canonical.DOGE.totalScore < canonical.XMR.totalScore, 'DOGE (2.50) < XMR (3.50)');
  assert.ok(canonical.DOGE.totalScore < canonical.LTC.totalScore, 'DOGE (2.50) < challenged LTC (3.85)');
  assert.ok(canonical.DOGE.totalScore < canonical.XAU.totalScore, 'DOGE (2.50) < XAU (4.10)');
  for (let i = 0; i < 6; i++) {
    assert.ok(
      canonical.DOGE.invariants[i].score < canonical.LTC.invariants[i].score,
      `DOGE Invariant 0${i + 1} (${canonical.DOGE.invariants[i].score}) must be strictly < parent LTC (${canonical.LTC.invariants[i].score})`
    );
  }

  // 5. Cross-asset subordination also clamps custom non-preloaded AuxPoW (e.g. Namecoin NMC on BTC)
  const inflatedNmc = makeDummyAudit(
    {
      ticker: 'NMC',
      name: 'Namecoin',
      consensusFamily: 'LINEAR_POW',
      architecture: 'SHA-256d AuxPoW Merged-Mined with Bitcoin (21M Cap)',
      isCustom: true
    },
    [0.9, 0.85, 0.85, 0.7, 0.65, 0.25]
  );
  const withNmc = canonicalizeAuditsCollection({
    BTC: PRELOADED_AUDITS.BTC,
    NMC: inflatedNmc
  });
  assert.equal(withNmc.NMC.isUpperLayerOverlayOrChannel, true);
  assert.ok(withNmc.NMC.invariants[1].score <= 0.35, 'Capped AuxPoW Cost Floor <= 0.35');
  assert.ok(withNmc.NMC.invariants[5].score < withNmc.BTC.invariants[5].score, 'M_NMC < M_BTC');
  assert.ok(withNmc.NMC.totalScore < withNmc.BTC.totalScore);

  // 6. Single-invariant challenge clamp rejects attempts to inflate DOGE Cost Floor or Immutability
  assert.equal(clampSingleInvariantByPhysics(canonical.DOGE, 1, 0.85), 0.25);
  assert.equal(clampSingleInvariantByPhysics(canonical.DOGE, 2, 0.85), 0.6);
  assert.equal(clampSingleInvariantByPhysics(canonical.DOGE, 5, 0.4), 0.18);
});

test('Curve-Based Carrier Subordination scales sovereign L2 ceilings by L1 grade while preserving Kaspa archival snapshot scores and sub-class caps', () => {
  // 1. Verify monotonic carrier grade curve across KAS (A+), KAS 2024 (A+), BTC (B+), LTC (B), XMR (C+), ZEC (D-), and ETH/SOL (F)
  const kasCurve = computeCarrierSubordinationCurve(PRELOADED_AUDITS.KAS);
  assert.equal(kasCurve.carrierGrade, 'A+');
  assert.equal(kasCurve.retentionFactor, 0.98);
  assert.deepEqual(kasCurve.invariantCeilings, [0.98, 0.98, 0.98, 0.98, 0.98, 0.98]);
  assert.equal(kasCurve.maxTotalScore, 5.88);
  assert.equal(kasCurve.maxGrade, 'A+');

  const kas2024Curve = computeCarrierSubordinationCurve('KAS', { timelineYear: '2024' });
  assert.equal(kas2024Curve.carrierGrade, 'A');
  assert.ok(kas2024Curve.maxTotalScore >= 5.3 && kas2024Curve.maxTotalScore < 5.7);
  assert.equal(kas2024Curve.maxGrade, 'A');

  const btcCurve = computeCarrierSubordinationCurve(PRELOADED_AUDITS.BTC);
  assert.equal(btcCurve.carrierGrade, 'B+');
  assert.ok(Math.abs(btcCurve.retentionFactor - 0.803) < 0.01);
  assert.deepEqual(btcCurve.invariantCeilings, [0.76, 0.8, 0.8, 0.52, 0.48, 0.16]);
  assert.equal(btcCurve.maxTotalScore, 3.52);
  assert.equal(btcCurve.maxGrade, 'C+');

  const ltcCurve = computeCarrierSubordinationCurve(PRELOADED_AUDITS.LTC);
  assert.equal(ltcCurve.carrierGrade, 'B');
  assert.equal(ltcCurve.maxTotalScore, 3.23);
  assert.equal(ltcCurve.maxGrade, 'C');

  const xmrCurve = computeCarrierSubordinationCurve(PRELOADED_AUDITS.XMR);
  assert.ok(xmrCurve.maxTotalScore >= 2.45 && xmrCurve.maxTotalScore <= 2.55);
  assert.equal(xmrCurve.maxGrade, 'C-');

  const zecCurve = computeCarrierSubordinationCurve(PRELOADED_AUDITS.ZEC);
  assert.ok(zecCurve.maxTotalScore < 1.0);
  assert.equal(zecCurve.maxGrade, 'F');

  const ethCurve = computeCarrierSubordinationCurve(PRELOADED_AUDITS.ETH);
  assert.equal(ethCurve.retentionFactor, 0);
  assert.deepEqual(ethCurve.invariantCeilings, [0, 0, 0, 0, 0, 0]);
  assert.equal(ethCurve.maxTotalScore, 0);
  assert.equal(ethCurve.maxGrade, 'F');

  // 2. Sovereign Kaspa L2 whitepaper ($STATIC) with mandatory PoW archival/pruning-point snapshot sync
  // is classified as BLOCKDAG_POW (never misrouted to LINEAR_POW even if "Kaspa" is in receipts/conclusion)
  // and earns Grade A (5.62 / 6.00) without unfair flat overlay penalties or archival snapshot deductions!
  const staticWhitepaperPayload = {
    ticker: '$STATIC',
    name: 'STATIC Protocol',
    consensusFamily: 'BLOCKDAG_POW',
    isUpperLayerOverlayOrChannel: true,
    hasGenesisPremineOrVcOrIco: false,
    hasProtocolDevTaxOrKillSwitch: false,
    carrierLayerOneVelocityCap: 1.0,
    architecture: 'Sovereignzk-Execution Overlay • Mandatory Archival Snapshot Sync Before DAG Sync',
    certainty: 'HIGH CERTAINTY',
    conclusion:
      'Evaluating STATIC Protocol through the GRADE evidence certainty framework yields a HIGH CERTAINTY rating anchored directly to $KAS 10 BPS Proof-of-Work BlockDAG finality.',
    invariants: makeDummyInvariants([0.95, 0.92, 0.96, 0.95, 0.94, 0.9]).map((inv, idx) => ({
      ...inv,
      telemetry:
        idx === 4
          ? 'PoW-Verified Pruning-Point Archival Snapshot Before Live Kaspa DAG Sync • <32 GB UTXO Set'
          : 'Settled on $KAS 10 BPS BlockDAG • Fair-Launch Sovereign Proof Verification',
      receipts: ['Settled on Kaspa L1 ($KAS)', 'Mandatory Cryptographic Pruning-Point Snapshot Before DAG Sync']
    }))
  };

  const normalizedStatic = normalizeAuditPayload(staticWhitepaperPayload, '$STATIC', 'STATIC', null);
  assert.equal(normalizedStatic.consensusFamily, 'BLOCKDAG_POW');
  assert.equal(normalizedStatic.isUpperLayerOverlayOrChannel, true);
  assert.equal(normalizedStatic.totalScore, 5.62);
  assert.equal(normalizedStatic.grade, 'A');
  assert.deepEqual(
    normalizedStatic.invariants.map((inv) => inv.score),
    [0.95, 0.92, 0.96, 0.95, 0.94, 0.9]
  );

  // Even if proposed at [1, 1, 1, 1, 1, 1], sovereign Kaspa L2 clamps cleanly to [0.98×6] = 5.88 (A+), strictly < KAS 6.00
  const maxedStatic = normalizeAuditPayload(
    {
      ...staticWhitepaperPayload,
      invariants: staticWhitepaperPayload.invariants.map((inv) => ({ ...inv, score: 1.0 }))
    },
    '$STATIC',
    'STATIC',
    null
  );
  assert.deepEqual(
    maxedStatic.invariants.map((inv) => inv.score),
    [0.98, 0.98, 0.98, 0.98, 0.98, 0.98]
  );
  assert.equal(maxedStatic.totalScore, 5.88);
  assert.equal(maxedStatic.grade, 'A+');
  assert.ok(maxedStatic.totalScore < PRELOADED_AUDITS.KAS.totalScore);

  // 3. Sovereign Bitcoin L2 clamps along Bitcoin's B+ curve (max 3.52 C+)
  const sovereignBtcL2 = normalizeAuditPayload(
    {
      ticker: 'CITREA',
      name: 'Citrea Sovereign BTC ZK Rollup',
      consensusFamily: 'LINEAR_POW',
      isUpperLayerOverlayOrChannel: true,
      hasGenesisPremineOrVcOrIco: false,
      hasProtocolDevTaxOrKillSwitch: false,
      carrierLayerOneVelocityCap: 0.2,
      architecture: 'Fair-Launch Sovereign ZK Rollup Settled on Bitcoin L1',
      certainty: 'MODERATE CERTAINTY',
      conclusion: 'Settled on Bitcoin SHA-256d Layer-1.',
      invariants: makeDummyInvariants([0.95, 0.95, 0.95, 0.95, 0.95, 0.95])
    },
    'CITREA',
    'CITREA',
    null
  );
  assert.deepEqual(
    sovereignBtcL2.invariants.map((inv) => inv.score),
    [0.76, 0.8, 0.8, 0.52, 0.48, 0.16]
  );
  assert.equal(sovereignBtcL2.totalScore, 3.52);
  assert.equal(sovereignBtcL2.grade, 'C+');

  // 4. Overlay on E=0 PoS carrier (ETH/SOL) zeroes out completely (0.00 F)
  const ethOverlay = normalizeAuditPayload(
    {
      ticker: 'ARB',
      name: 'Arbitrum One',
      consensusFamily: 'ZERO_JOULE_BFT',
      isUpperLayerOverlayOrChannel: true,
      architecture: 'Optimistic Rollup Settled on Ethereum PoS',
      certainty: 'HIGH CERTAINTY',
      conclusion: 'Settled on Ethereum Beacon Chain.',
      invariants: makeDummyInvariants([0.5, 0.4, 0.5, 0.5, 0.5, 0.5])
    },
    'ARB',
    'ARB',
    null
  );
  assert.equal(ethOverlay.totalScore, 0);
  assert.equal(ethOverlay.grade, 'F');

  // 5. Canonicalize full archive preserves preloaded sub-classes without regression:
  // KAS = 6.00 A+, GEEK (inscription) = 2.55 C-, DOGE (AuxPoW) = 2.50 C-, LN (channel) = 2.35 C-, IGRA (premined L2) = 2.30 D+
  const canonicalArchive = canonicalizeAuditsCollection({
    ...PRELOADED_AUDITS,
    STATIC: normalizedStatic
  });
  assert.equal(canonicalArchive.KAS.totalScore, 6.0);
  assert.equal(canonicalArchive.KAS.grade, 'A+');
  assert.equal(canonicalArchive.STATIC.totalScore, 5.62);
  assert.equal(canonicalArchive.STATIC.grade, 'A');
  assert.equal(canonicalArchive.GEEK.totalScore, 2.55);
  assert.equal(canonicalArchive.GEEK.grade, 'C-');
  assert.equal(canonicalArchive.DOGE.totalScore, 2.5);
  assert.equal(canonicalArchive.DOGE.grade, 'C-');
  assert.equal(canonicalArchive.LN.totalScore, 2.35);
  assert.equal(canonicalArchive.LN.grade, 'C-');
  assert.equal(canonicalArchive.IGRA.totalScore, 2.3);
  assert.equal(canonicalArchive.IGRA.grade, 'D+');
});

test('Normie and Genius full-audit paragraphs always match harmonic bubble grades & scores across all 25 preloaded assets and all 8 Time Machine years, and Normie follows the shorter 6-paragraph Secret structure', () => {
  const timelineYears: GlobalTimelineYear[] = [
    '1913',
    '1971',
    '2000',
    '2009',
    '2016',
    '2020',
    '2024',
    'PRESENT'
  ];

  for (const year of timelineYears) {
    for (const [tk, base] of Object.entries(PRELOADED_AUDITS)) {
      const projected = projectAuditAtYear(base, year);
      if (!projected) continue;

      const geniusParas = getGeniusForensicParagraphs(projected);
      const normieParas = getNormieForensicParagraphs(projected);

      assert.equal(geniusParas.length, 6, `${tk}@${year} Genius essay must have 6 paragraphs`);
      assert.equal(normieParas.length, 6, `${tk}@${year} Normie essay must have 6 paragraphs`);

      // Secret structure opening cadences on Normie paragraphs 1–6
      assert.match(normieParas[0], /^Evaluating\b/i, `${tk}@${year} Normie P1 opens with Evaluating`);
      assert.match(
        normieParas[1],
        /^(At the second physical invariant|This [^.]*Thermodynamic Cost Floor)/i,
        `${tk}@${year} Normie P2 opens with Cost Floor frame`
      );
      assert.match(
        normieParas[2],
        /^(Because [^.]*Historical Immutability|On Historical Immutability|Examining Historical Immutability)/i,
        `${tk}@${year} Normie P3 opens with Historical Immutability frame`
      );
      assert.match(
        normieParas[3],
        /^Under (the stress of )?a wartime/i,
        `${tk}@${year} Normie P4 opens with wartime partition frame`
      );
      assert.match(
        normieParas[4],
        /^Examining [^.]*State Machine Topology/i,
        `${tk}@${year} Normie P5 opens with combined State Machine Topology + Velocity frame`
      );
      assert.match(
        normieParas[5],
        /^Evaluating these findings through the GRADE evidence certainty framework/i,
        `${tk}@${year} Normie P6 opens with GRADE evidence certainty framework`
      );

      // Paragraphs 1-5 never leak inline "(X.XX / 1.00)" score spoilers in Normie Mode
      for (let i = 0; i < 5; i++) {
        assert.doesNotMatch(
          normieParas[i],
          /\b\d\.\d{2}\s*\/\s*1\.00\b/,
          `${tk}@${year} Normie P${i + 1} must not contain inline / 1.00 score parentheticals`
        );
      }

      // Normie P5 never injects unsolicited "In contrast, Kaspa..." shills
      assert.doesNotMatch(
        normieParas[4],
        /\bIn contrast,\s*Kaspa/i,
        `${tk}@${year} Normie P5 must not append unsolicited Kaspa contrast`
      );

      // Normie P6 follows the Secret GRADE named-invariant rollcall architecture
      assert.match(
        normieParas[5],
        /Across the six thermodynamic invariants,\s+.+scores\s+\d\.\d{2}\s+on Existential Sovereignty,\s+\d\.\d{2}\s+on Thermodynamic Cost Floor,\s+\d\.\d{2}\s+on Historical Immutability,\s+\d\.\d{2}\s+on Dynamic Availability,\s+\d\.\d{2}\s+on State Machine Topology,\s+and\s+\d\.\d{2}\s+on Thermodynamic Velocity/,
        `${tk}@${year} Normie P6 must spell out all six named invariants in the Secret prose rollcall`
      );

      if (year === 'PRESENT') {
        const geniusLen = geniusParas.join('\n\n').length;
        const normieLen = normieParas.join('\n\n').length;
        assert.ok(
          normieLen < geniusLen,
          `${tk} Normie full audit (${normieLen} chars) must be shorter than Genius full audit (${geniusLen} chars)`
        );
      }

      // Exact bottom grade and total score match against harmonic bubble in BOTH Genius and Normie
      const expectedTotal = projected.totalScore.toFixed(2);
      assert.equal(
        extractTerminalGradeFromProse(geniusParas[5]),
        projected.grade,
        `${tk}@${year} Genius P6 bottom grade must equal bubble grade ${projected.grade}`
      );
      assert.equal(
        extractTerminalGradeFromProse(normieParas[5]),
        projected.grade,
        `${tk}@${year} Normie P6 bottom grade must equal bubble grade ${projected.grade}`
      );
      assert.ok(
        geniusParas[5].includes(expectedTotal),
        `${tk}@${year} Genius P6 must state exact bubble total ${expectedTotal}`
      );
      assert.ok(
        normieParas[5].includes(expectedTotal),
        `${tk}@${year} Normie P6 must state exact bubble total ${expectedTotal}`
      );

      // Historical epoch scrubber snapshots also match in both Genius and Normie
      if (year === 'PRESENT' && Array.isArray(projected.historicalSnapshots)) {
        for (const rawSnap of projected.historicalSnapshots) {
          const snap = evaluateThermodynamicGate(rawSnap);
          const epochGenius = buildHistoricalEpochGeniusEssayParagraphs(projected, snap);
          const epochNormie = buildHistoricalEpochNormieEssayParagraphs(projected, snap);
          assert.equal(epochGenius.length, 6);
          assert.equal(epochNormie.length, 6);
          assert.equal(extractTerminalGradeFromProse(epochGenius[5]), snap.terminalGrade);
          assert.equal(extractTerminalGradeFromProse(epochNormie[5]), snap.terminalGrade);
        }
      }
    }
  }
});

test('Clamped and hallucinated LLM conclusion grades (colon Grade, prose-by-name scores, capping-at-D+ on D score, and zero-joule carrier clamps) always synchronize to the exact harmonic bubble grade', () => {
  // Case A: AuxPoW chain (QBT-style) where Gemini writes prose-by-name scores (3.80 / C+) before AuxPoW clamp (2.83 / C-)
  const clampedQbt = normalizeAuditPayload(
    {
      ticker: 'QBT',
      name: 'Qbit',
      consensusFamily: 'LINEAR_POW',
      isUpperLayerOverlayOrChannel: true,
      carrierLayerOneVelocityCap: 0.2,
      hasGenesisPremineOrVcOrIco: false,
      hasProtocolDevTaxOrKillSwitch: false,
      architecture: 'Post-Quantum SHA-256 AuxPoW Merged-Mined UTXO Ledger',
      grade: 'C+',
      totalScore: 3.8,
      certainty: 'HIGH CERTAINTY',
      conclusion:
        'Evaluating these findings through the GRADE evidence certainty framework yields a High Certainty rating across Qbit-Org/qbit. Across the six thermodynamic invariants, Qbit scores 0.90 for Existential Sovereignty, 0.55 for Thermodynamic Cost Floor, 0.75 for Historical Immutability, 0.70 for Dynamic Availability, 0.65 for State Machine Topology, and 0.25 for Thermodynamic Velocity, yielding a total score of 3.80 out of 6.00 and a compliance grade of C+. Qbit is a genuine post-quantum UTXO ledger constrained by AuxPoW template coupling.',
      invariants: makeDummyInvariants([0.9, 0.55, 0.75, 0.7, 0.65, 0.25])
    },
    'QBT',
    'QBT',
    null,
    [],
    null,
    false,
    { preserveSecretGeniusProse: true }
  );
  assert.equal(clampedQbt.grade, 'C-');
  assert.equal(clampedQbt.totalScore, 2.8);
  assert.equal(extractTerminalGradeFromProse(clampedQbt.conclusion), 'C-');
  assert.equal(extractTerminalGradeFromProse(getGeniusForensicParagraphs(clampedQbt)[5]), 'C-');
  assert.equal(extractTerminalGradeFromProse(getNormieForensicParagraphs(clampedQbt)[5]), 'C-');
  assert.ok(!clampedQbt.conclusion.includes('3.80 out of 6.00'));
  assert.ok(clampedQbt.conclusion.includes('2.80 out of 6.00'));
  assert.ok(clampedQbt.conclusion.includes('0.75 for Existential Sovereignty'));
  assert.ok(clampedQbt.conclusion.includes('0.35 for Thermodynamic Cost Floor'));

  // Case B: Dev-taxed chain (ZKAS-style) scoring 1.78 (Grade D) where Gemini mistakenly wrote "capping its terminal compliance grade at D+"
  const zkasCached = enforceEnergyArbitrageLawOnAudit(
    makeDummyAudit(
      {
        ticker: 'ZKAS',
        name: 'ZKas',
        consensusFamily: 'ENERGY_ARBITRAGED_POW',
        architecture: '1-BPS GHOSTDAG + Orchard Shielded Pool (5% Front-Loaded Dev Tax)',
        grade: 'D',
        totalScore: 1.78,
        conclusion:
          'Evaluating ZKas (ZKAS) through the GRADE evidence certainty framework yields a High Certainty rating. Its front-loaded coinbase tax triggers the Sovereignty-Compromise & Energy-Arbitrage Law (01: 0.00, 02: 0.20, 03: 0.55, 04: 0.50, 05: 0.35, 06: 0.18), scoring 1.78 out of 6.00 and capping its terminal compliance grade at D+.'
      },
      [0, 0.2, 0.55, 0.5, 0.35, 0.18]
    )
  );
  assert.equal(zkasCached.grade, 'D');
  assert.equal(extractTerminalGradeFromProse(zkasCached.conclusion), 'D');
  assert.equal(extractTerminalGradeFromProse(getGeniusForensicParagraphs(zkasCached)[5]), 'D');
  assert.equal(extractTerminalGradeFromProse(getNormieForensicParagraphs(zkasCached)[5]), 'D');
  assert.ok(!/grade at D\+/.test(zkasCached.conclusion));

  // Case C: Already-clamped cached DOGE with colon format "Terminal Compliance Grade: B." and "02 Cost Floor = 0.78"
  const colonDoge = enforceEnergyArbitrageLawOnAudit(
    makeDummyAudit(
      {
        ticker: 'DOGE',
        name: 'Dogecoin',
        consensusFamily: 'LINEAR_POW',
        isUpperLayerOverlayOrChannel: true,
        architecture: 'Scrypt AuxPoW Merged-Mined with Litecoin • 10,000 DOGE/min Uncapped Tail',
        grade: 'C-',
        totalScore: 2.63,
        conclusion:
          'Dogecoin passes as a Scrypt AuxPoW network. Individual scores: 01 Sovereignty = 0.90; 02 Cost Floor = 0.78; 03 Immutability = 0.85; 04 Availability = 0.70; 05 State Topology = 0.60; 06 Velocity = 0.40. Total Score: 2.63 / 6.00 - Terminal Compliance Grade: B.'
      },
      [0.75, 0.25, 0.5, 0.5, 0.45, 0.18]
    )
  );
  assert.equal(colonDoge.grade, 'C-');
  assert.equal(extractTerminalGradeFromProse(colonDoge.conclusion), 'C-');
  assert.equal(extractTerminalGradeFromProse(getGeniusForensicParagraphs(colonDoge)[5]), 'C-');
  assert.equal(extractTerminalGradeFromProse(getNormieForensicParagraphs(colonDoge)[5]), 'C-');
  assert.ok(colonDoge.conclusion.includes('02 Cost Floor = 0.25'));
  assert.ok(colonDoge.conclusion.includes('Terminal Compliance Grade: C-'));

  // Case D: Zero-joule L2 overlay clamped to 0.00 / F reconciles stale "1.85 out of 6.00 ... Grade D"
  const zeroJouleOverlay = enforceEnergyArbitrageLawOnAudit(
    makeDummyAudit(
      {
        ticker: 'OP',
        name: 'Optimism',
        consensusFamily: 'ZERO_JOULE_BFT',
        isUpperLayerOverlayOrChannel: true,
        architecture: 'OP Stack Rollup on Ethereum PoS',
        grade: 'D',
        totalScore: 1.85,
        conclusion:
          'Optimism scores 1.85 out of 6.00 (01: 0.00, 02: 0.00, 03: 0.45, 04: 0.50, 05: 0.45, 06: 0.45), earning a compliance grade of D.'
      },
      [0, 0, 0.45, 0.5, 0.45, 0.45]
    )
  );
  assert.equal(zeroJouleOverlay.grade, 'F');
  assert.equal(zeroJouleOverlay.totalScore, 0);
  assert.equal(extractTerminalGradeFromProse(zeroJouleOverlay.conclusion), 'F');
  assert.equal(extractTerminalGradeFromProse(getGeniusForensicParagraphs(zeroJouleOverlay)[5]), 'F');
  assert.equal(extractTerminalGradeFromProse(getNormieForensicParagraphs(zeroJouleOverlay)[5]), 'F');
  assert.ok(zeroJouleOverlay.conclusion.includes('0.00 out of 6.00'));

  // Decimal numbers (6.00, 0.85 KB) and codebase path parentheticals never split into numeric fragments in Normie essays
  for (const sample of [clampedQbt, zkasCached, colonDoge, zeroJouleOverlay]) {
    const normieParas = getNormieForensicParagraphs(sample);
    assert.equal(normieParas.length, 6);
    for (const p of normieParas) {
      assert.ok(!/\.\s+\d{2}\b/.test(p), `Unexpected decimal split fragment in Normie paragraph: ${p}`);
    }
  }

  // Case E: Secret-structured archived audit (even without explicit usesSecretTemplate flag) preserves pure Genius prose without Kaspa shills and produces shorter Secret-structured Normie prose
  const secretStyleInvs = [
    {
      id: '01',
      shortName: 'Sovereignty',
      title: 'Existential Sovereignty & Entity Decoupling',
      telemetry: '0% Premine | SHA-256 AuxPoW',
      score: 0.75,
      quickSummary: 'Zero premine and zero dev tax, tempered by parent SHA-256 pool template coupling.',
      paragraph: 'Evaluating Qbit requires examining its genesis launch. Qbit launched with zero premine and zero coinbase tax, bounded by SHA-256 merged-mining pool templates.',
      geniusParagraph:
        'Evaluating Qbit ($QBT) as a post-quantum ledger requires examining its genesis discipline and mining independence. At the foundational layer of Existential Sovereignty and Entity Decoupling, Qbit launched with an immaculate zero-premine, zero-ICO, zero-VC genesis block and enforces zero protocol developer tax across Qbit-Org/qbit consensus rules, though reliance on shared SHA-256 parent pool templates introduces external work-template coupling across large industrial mining pools without granting any foundation freeze or upgrade admin key.',
      receipts: ['Qbit-Org/qbit src/chainparams.cpp (0 Premine)', 'SHA-256 AuxPoW Template Coupling']
    },
    {
      id: '02',
      shortName: 'Cost Floor',
      title: 'Thermodynamic Cost Floor (E > 0)',
      telemetry: 'SHA-256 AuxPoW | 21M Cap',
      score: 0.35,
      quickSummary: 'Capped 21M supply backed by SHA-256 work, subordinated by zero-marginal-joule AuxPoW stamping.',
      paragraph: 'This genesis structure directly shapes its Thermodynamic Cost Floor (E > 0). Parent SHA-256 pools can stamp auxiliary headers at near-zero marginal electricity.',
      geniusParagraph:
        'This genesis discipline directly informs Qbit’s Thermodynamic Cost Floor (E > 0) under Landauer’s physical erasure bound. While Qbit enforces a hard 21,000,000 QBT supply cap with zero zero-joule insider minting, enabling auxiliary SHA-256 merged mining allows external parent pools to stamp CAuxPow headers from existing Bitcoin work templates at zero marginal electrical expenditure above baseline SHA-256 hashing, preventing Qbit from commanding an isolated algorithm-dominant ASIC energy wall.',
      receipts: ['21,000,000 QBT Hard Supply Cap', 'CAuxPow Zero-Marginal-Joule Parent Work Reuse']
    },
    {
      id: '03',
      shortName: 'Immutability',
      title: 'Historical Immutability & Arrow of Time',
      telemetry: 'P2MR Post-Quantum Hash Proofs',
      score: 0.6,
      quickSummary: 'Post-quantum hash signatures protect spent history, bounded by minority SHA-256 hash share.',
      paragraph: 'Because Qbit commits every block through cumulative SHA-256 proof-of-work, its Historical Immutability rests on hash-based signatures and parent-chain AuxPoW proofs.',
      geniusParagraph:
        'Because Qbit anchors every state transition through cumulative SHA-256 header work, its Historical Immutability and the Physical Arrow of Time combine stateless hash-based post-quantum witness commitments with full header-chain verification from genesis. This eliminates elliptic-curve Shor vulnerability on resting UTXOs, yet minority share of the global SHA-256 ASIC fleet leaves deep historical finality bounded by external majority hash economics and parent-coinbase Merkle inclusion proofs.',
      receipts: ['Stateless Hash-Based PQC Witness Commitments', 'Full Genesis Header Verification']
    },
    {
      id: '04',
      shortName: 'Availability',
      title: 'Dynamic Availability (Wartime Partition)',
      telemetry: '60s Target | Per-Window DAA',
      score: 0.5,
      quickSummary: 'Continues mining on both sides of a fiber cut without BFT halt walls, subject to nChainWork resplice.',
      paragraph: 'Under the stress of a wartime network partition, Qbit continues producing blocks across isolated shards without validator quorum halts.',
      geniusParagraph:
        'Under the stress of a wartime network partition—such as severed transoceanic fiber cables or BGP routing blackholes—Qbit’s Dynamic Availability avoids the 33.4% quorum halt wall of Proof-of-Stake BFT committees by continuing permissionless PoW block production on every isolated shard. Pre-partition UTXOs remain intact, though auxiliary template lag and sequential nChainWork chain-selection orphan lower-work partition blocks once global connectivity resplices.',
      receipts: ['Permissionless PoW Partition Liveness', 'Sequential nChainWork Resplice Rule']
    },
    {
      id: '05',
      shortName: 'State Topology',
      title: 'State Machine Topology',
      telemetry: 'P2MR UTXO | ~7.85 KB PQC Witness',
      score: 0.45,
      quickSummary: 'Clean stateless P2MR UTXO topology with post-quantum hash signatures and zero freeze keys, offset by 7.85 KB witness bloat.',
      paragraph: 'Examining Qbit’s State Machine Topology reveals a stateless P2MR UTXO model free of admin freeze keys, offset by 7.85 KB post-quantum signature payloads.',
      geniusParagraph:
        'Examining Qbit’s State Machine Topology reveals a clean stateless Pay-to-Merkle-Root (P2MR) UTXO execution model stripped of shared mutable account locks, toxic MEV ordering auctions, or protocol freeze keys. However, replacing compact elliptic-curve signatures with stateless post-quantum hash signatures expands per-input witness payloads to roughly 7.85 KB without witness discounting, constraining per-block state density across commodity node storage and bandwidth.',
      receipts: ['Stateless P2MR Post-Quantum UTXO Model', '~7.85 KB PQC Signature Payload']
    },
    {
      id: '06',
      shortName: 'Velocity',
      title: 'Thermodynamic Velocity (M = 1.0)',
      telemetry: '60s Linear Blocks | ~4 TPS',
      score: 0.15,
      quickSummary: '60-second linear blocks capped at 2 MB with no witness discount compress ~7.85 KB PQC signatures down to ~4 TPS.',
      paragraph: 'On Thermodynamic Velocity (M = 1.0), Qbit’s 60-second sequential 2 MB blocks and 7.85 KB signatures cap throughput near 4 TPS, well below the M = 1.0 parallel BlockDAG limit.',
      geniusParagraph:
        'On Thermodynamic Velocity (M = 1.0), Qbit remains structurally throttled by sequential 60-second single-chain block intervals and a rigid 2 MB block ceiling without witness discounting, compressing ~7.85 KB post-quantum transactions down to roughly 4 TPS while discarding concurrent blocks as orphans under M < 1.0 sequential propagation, leaving Qbit well below the M = 1.0 parallel BlockDAG limit.',
      receipts: ['60s Sequential 2 MB Block Cap (~4 TPS)']
    }
  ];

  const secretStyleQbt = enforceEnergyArbitrageLawOnAudit({
    ticker: 'QBT',
    name: 'Qbit',
    consensusFamily: 'LINEAR_POW',
    isUpperLayerOverlayOrChannel: true,
    architecture: 'Post-Quantum SHA-256 AuxPoW UTXO Ledger',
    grade: 'C-',
    totalScore: 2.8,
    certainty: 'HIGH CERTAINTY',
    conclusion:
      'Evaluating these findings through the GRADE evidence certainty framework yields a High Certainty rating, as every architectural parameter—including Qbit-Org/qbit chainparams, 210,000,000 QBT 598/625 stepdown schedule, 50/6.25 subsidy curve, stateless P2MR post-quantum ~7.85 KB signatures, and 60-second 2 MB block caps—is explicitly verifiable across official repositories and ledger telemetry. Across the six thermodynamic invariants, Qbit scores 0.75 on Existential Sovereignty, 0.35 on Thermodynamic Cost Floor, 0.60 on Historical Immutability, 0.50 on Dynamic Availability, 0.45 on State Machine Topology, and 0.15 on Thermodynamic Velocity, yielding a total score of 2.80 out of 6.00 and a terminal compliance grade of C-. Qbit is a genuine, unpremined post-quantum UTXO Proof-of-Work ledger, yet minority SHA-256 fleet exposure and 7.85 KB signature bloat constrain its security and throughput.',
    invariants: secretStyleInvs
  });

  const qbtGenius = getGeniusForensicParagraphs(secretStyleQbt);
  const qbtNormie = getNormieForensicParagraphs(secretStyleQbt);
  assert.equal(qbtGenius.length, 6);
  assert.equal(qbtNormie.length, 6);
  assert.ok(qbtGenius[5].includes('598/625 stepdown schedule'), '598/625 emission ratio must never be mangled by /6.00 score sync');
  assert.ok(qbtGenius[5].includes('50/6.25 subsidy curve'), '50/6.25 subsidy ratio must never be mangled by /6.00 score sync');
  assert.ok(!/Kaspa/i.test(qbtGenius.join('\n\n')), 'Secret-structured QBT Genius essay must not inject Kaspa shills');
  assert.ok(!/Kaspa/i.test(qbtNormie.join('\n\n')), 'Secret-structured QBT Normie essay must not inject Kaspa shills');
  assert.ok(
    !/\b\d\.\d{2}\s*\/\s*1\.00\b/.test(qbtNormie.slice(0, 5).join('\n\n')),
    'Secret-structured QBT Normie P1-P5 must not contain inline / 1.00 score parentheticals'
  );
  assert.ok(
    !/\(01:\s*0\.75/.test(qbtNormie[5]),
    'Secret-structured QBT Normie P6 must use named-invariant prose rollcall instead of (01: 0.75...) tuple'
  );
  assert.match(
    qbtNormie[5],
    /^Evaluating these findings through the GRADE evidence certainty framework yields a High Certainty rating[\s\S]+Across the six thermodynamic invariants, Qbit scores 0\.75 on Existential Sovereignty, 0\.35 on Thermodynamic Cost Floor, 0\.60 on Historical Immutability, 0\.50 on Dynamic Availability, 0\.45 on State Machine Topology, and 0\.15 on Thermodynamic Velocity, yielding a total score of 2\.80 out of 6\.00 and a terminal compliance grade of C-\.\s+Qbit is a genuine, unpremined post-quantum UTXO Proof-of-Work ledger/
  );
  assert.equal(extractTerminalGradeFromProse(qbtGenius[5]), 'C-');
  assert.equal(extractTerminalGradeFromProse(qbtNormie[5]), 'C-');
  assert.ok(qbtNormie.join('\n\n').length < qbtGenius.join('\n\n').length);
});

test('All 60 cached & preloaded audits in canonicalSecretArchiveSeed.json pass Secret Rubric Structure compliance and preserve grade parity', async () => {
  const {
    computeAuditSyncFingerprint,
    computeUnsyncedBrowserTickers,
    mergeTwoSharedAuditRecords
  } = await import('./archiveSyncEngine.ts');

  const seedPath = path.resolve(process.cwd(), 'src', 'data', 'canonicalSecretArchiveSeed.json');
  assert.ok(fs.existsSync(seedPath), 'canonicalSecretArchiveSeed.json must exist');
  const seedMap = JSON.parse(fs.readFileSync(seedPath, 'utf8')) as Record<string, AuditData>;
  const tickers = Object.keys(seedMap).sort();

  assert.equal(tickers.length, 60, 'Canonical archive seed must include all 60 cached + benchmark audits');

  for (const tk of tickers) {
    const audit = seedMap[tk];
    const report = inspectSecretRubricCompliance(audit);
    assert.equal(
      report.compliant,
      true,
      `$${tk} failed Secret Rubric compliance: ${report.issues.join(', ')}`
    );

    const geniusParas = getGeniusForensicParagraphs(audit);
    const normieParas = getNormieForensicParagraphs(audit);
    assert.equal(geniusParas.length, 6, `$${tk} Genius essay must have 6 paragraphs`);
    assert.equal(normieParas.length, 6, `$${tk} Normie essay must have 6 paragraphs`);

    assert.ok(
      !/\b\d+\.\d+\s*\/\s*1\.00?\b/.test(geniusParas.slice(0, 5).join('\n\n')),
      `$${tk} Genius P1-P5 must not contain inline / 1.00 score spoilers`
    );
    assert.ok(
      !/\b\d+\.\d+\s*\/\s*1\.00?\b/.test(normieParas.slice(0, 5).join('\n\n')),
      `$${tk} Normie P1-P5 must not contain inline / 1.00 score spoilers`
    );

    if (tk !== 'KAS') {
      assert.ok(
        !/\bIn contrast,\s*Kaspa/i.test(geniusParas.join('\n\n')),
        `$${tk} Genius essay must not inject unsolicited Kaspa contrast`
      );
      assert.ok(
        !/\bIn contrast,\s*Kaspa/i.test(normieParas.join('\n\n')),
        `$${tk} Normie essay must not inject unsolicited Kaspa contrast`
      );
    }

    assert.equal(
      extractTerminalGradeFromProse(geniusParas[5]),
      audit.grade,
      `$${tk} Genius P6 terminal grade must match harmonic bubble grade (${audit.grade})`
    );
    assert.equal(
      extractTerminalGradeFromProse(normieParas[5]),
      audit.grade,
      `$${tk} Normie P6 terminal grade must match harmonic bubble grade (${audit.grade})`
    );
  }

  // Primary Layer-1 chains (ETH, KAS, BTC, SOL, ADA) stay in Primary Networks (isUpperLayerOverlayOrChannel !== true)
  for (const l1Tk of ['KAS', 'BTC', 'ETH', 'SOL', 'ADA']) {
    assert.notEqual(seedMap[l1Tk].isUpperLayerOverlayOrChannel, true, `$${l1Tk} must remain a Primary L1`);
  }

  // Secret-compliant record always wins over legacy non-compliant PRELOADED_AUDITS / stale Firestore record
  const legacyEth = {
    ...PRELOADED_AUDITS.ETH,
    archiveRevision: 99,
    archivedAtMs: Date.now() + 100_000
  };
  const mergedEth = mergeTwoSharedAuditRecords(legacyEth, seedMap.ETH, PRELOADED_AUDITS.ETH);
  assert.equal(inspectSecretRubricCompliance(mergedEth).compliant, true);
  assert.notEqual(
    computeAuditSyncFingerprint(seedMap.ETH),
    computeAuditSyncFingerprint(legacyEth),
    'Prose hash in sync fingerprint must distinguish Secret-compliant prose from legacy prose'
  );
  const unsynced = computeUnsyncedBrowserTickers({
    syncableAudits: { ETH: seedMap.ETH },
    remoteAudits: { ETH: legacyEth }
  });
  assert.deepEqual(unsynced, ['ETH']);
});
