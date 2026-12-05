import test from 'node:test';
import assert from 'node:assert/strict';
import {
  AUDITING_NUCLEUS_SIZE_PX,
  COLLAPSED_NUCLEUS_SIZE_PX,
  DORMANT_UNLIT_RING_RADIUS_PX,
  EXPANDED_ORBIT_NUCLEUS_SIZE_PX,
  FISSION_FUSE_DURATION_MS,
  FISSION_ORBIT_RADIUS_PX,
  GRADING_ORBIT_RING_RADIUS_PX,
  MAX_WHITEPAPER_PDF_BYTES,
  MIN_FISSION_GATHER_MS,
  UNIFORM_INVARIANT_TICKS,
  buildWhitepaperBuilderSimulationBlock,
  computeDynamicSingleStageLayout,
  computeUniformInvariantProgressPct,
  deriveAuditQueryFromWhitepaper,
  filterNonSandboxAudits,
  formatPdfByteSize,
  isWhitepaperSandboxAudit,
  partitionTickersWithSandbox,
  resolveFissionStageGeometry,
  resolveWhitepaperSandboxTicker,
  sanitizePdfFileName,
  sanitizeWhitepaperSourceMeta,
  shouldTransitionFromGatheringToFusing,
  validateWhitepaperPdfPayload
} from './whitepaperAndFissionAudit.ts';
import { buildGeminiSystemPrompt } from '../server/geminiSchemas.ts';
import type { AuditData } from './rubricSpec.ts';

function makeValidPdfBase64(bodyText = '1 0 obj << /Type /Catalog >> endobj'): string {
  const rawPdf = `%PDF-1.7\n${bodyText}\n%%EOF`;
  return Buffer.from(rawPdf, 'utf8').toString('base64');
}

test('validateWhitepaperPdfPayload accepts valid PDF and strips data URI prefix', () => {
  const rawB64 = makeValidPdfBase64('Kaspa PHANTOM GHOSTDAG whitepaper content');
  const res = validateWhitepaperPdfPayload({
    fileName: 'kaspa-ghostdag-whitepaper.pdf',
    mimeType: 'application/pdf',
    base64Data: `data:application/pdf;base64,${rawB64}`
  });

  assert.equal(res.ok, true);
  if (res.ok) {
    assert.equal(res.cleanBase64, rawB64);
    assert.equal(res.sanitizedFileName, 'kaspa-ghostdag-whitepaper.pdf');
    assert.ok(res.estimatedBytes > 10);
  }
});

test('validateWhitepaperPdfPayload rejects non-PDF extensions, missing %PDF- header, and >15 MB files', () => {
  const nonPdf = validateWhitepaperPdfPayload({
    fileName: 'tokenomics.docx',
    mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    base64Data: makeValidPdfBase64()
  });
  assert.equal(nonPdf.ok, false);

  const fakeHeaderB64 = Buffer.from('<html>not a pdf</html>', 'utf8').toString('base64');
  const badMagic = validateWhitepaperPdfPayload({
    fileName: 'fake.pdf',
    mimeType: 'application/pdf',
    base64Data: fakeHeaderB64
  });
  assert.equal(badMagic.ok, false);
  if (!badMagic.ok) {
    assert.match(badMagic.error, /%PDF-/);
  }

  const oversized = validateWhitepaperPdfPayload({
    fileName: 'huge-whitepaper.pdf',
    mimeType: 'application/pdf',
    sizeBytes: MAX_WHITEPAPER_PDF_BYTES + 1024,
    base64Data: makeValidPdfBase64()
  });
  assert.equal(oversized.ok, false);
  if (!oversized.ok) {
    assert.match(oversized.error, /15\.0 MB/);
  }
});

test('deriveAuditQueryFromWhitepaper prefers explicit manual query and cleans PDF filenames', () => {
  assert.equal(
    deriveAuditQueryFromWhitepaper('  $NEXA  ', 'nexa_whitepaper_v2_2024.pdf'),
    '$NEXA'
  );
  assert.equal(
    deriveAuditQueryFromWhitepaper('', 'quai-network-whitepaper-v2-2024-final.pdf'),
    'quai network'
  );
  assert.equal(
    deriveAuditQueryFromWhitepaper('', 'whitepaper_final_v1.pdf'),
    'whitepaper final'
  );
});

test('sanitizeWhitepaperSourceMeta enforces strict Firestore blueprint bounds', () => {
  const valid = sanitizeWhitepaperSourceMeta({
    fileName: sanitizePdfFileName('satoshi-bitcoin-2008.pdf'),
    sizeBytes: 184292,
    sha256Short: 'A1B2C3D4E5F60718',
    uploadedAtLabel: 'Nov 29, 09:00 AM'
  });
  assert.deepEqual(valid, {
    fileName: 'satoshi-bitcoin-2008.pdf',
    sizeBytes: 184292,
    sha256Short: 'a1b2c3d4e5f60718',
    uploadedAtLabel: 'Nov 29, 09:00 AM'
  });

  assert.equal(
    sanitizeWhitepaperSourceMeta({
      fileName: 'bad-hash.pdf',
      sizeBytes: 1000,
      sha256Short: 'not-hex',
      uploadedAtLabel: 'Nov 29'
    }),
    undefined
  );
});

test('shouldTransitionFromGatheringToFusing waits for both firstChunkArrived and minGatherMs', () => {
  assert.equal(
    shouldTransitionFromGatheringToFusing({
      elapsedGatherMs: 2500,
      firstChunkArrived: false,
      done: false,
      failed: false,
      outOfScope: false
    }),
    false
  );

  assert.equal(
    shouldTransitionFromGatheringToFusing({
      elapsedGatherMs: 400,
      firstChunkArrived: true,
      done: false,
      failed: false,
      outOfScope: false
    }),
    false
  );

  assert.equal(
    shouldTransitionFromGatheringToFusing({
      elapsedGatherMs: MIN_FISSION_GATHER_MS,
      firstChunkArrived: true,
      done: false,
      failed: false,
      outOfScope: false
    }),
    true
  );

  // Immediate exit on failure or out-of-scope so errors surface without unnecessary wait
  assert.equal(
    shouldTransitionFromGatheringToFusing({
      elapsedGatherMs: 120,
      firstChunkArrived: false,
      done: true,
      failed: true,
      outOfScope: false
    }),
    true
  );
});

test('computeUniformInvariantProgressPct advances monotonically and evenly across all 6 invariants', () => {
  let prev = 0;
  const endOfStepPcts: number[] = [];
  for (let step = 0; step < 6; step++) {
    for (let tick = 0; tick < UNIFORM_INVARIANT_TICKS; tick++) {
      const pct = computeUniformInvariantProgressPct(step, tick, UNIFORM_INVARIANT_TICKS);
      assert.ok(pct >= prev, `Expected monotonic progress at step ${step} tick ${tick}`);
      prev = pct;
    }
    endOfStepPcts.push(prev);
  }
  // Verify spacing between consecutive invariant completions is ~16-17% each (no front-loaded stall)
  for (let i = 1; i < endOfStepPcts.length; i++) {
    const delta = endOfStepPcts[i] - endOfStepPcts[i - 1];
    assert.ok(delta >= 15 && delta <= 18, `Expected uniform ~16.7% delta per step, got ${delta}`);
  }
  assert.equal(formatPdfByteSize(512 * 1024), '512 KB');
  assert.equal(formatPdfByteSize(2.5 * 1024 * 1024), '2.50 MB');
});

test('resolveFissionStageGeometry shrinks dormant center bubble to expanded-orbit size (150px) and collapses prebubble like regular fission', () => {
  assert.equal(FISSION_FUSE_DURATION_MS, 460);

  const idleExpanded = resolveFissionStageGeometry({
    isAuditing: false,
    auditPhase: 'IDLE',
    isSplitOpen: true
  });
  const idleCollapsed = resolveFissionStageGeometry({
    isAuditing: false,
    auditPhase: 'IDLE',
    isSplitOpen: false
  });
  assert.equal(idleExpanded.nucleusSizePx, EXPANDED_ORBIT_NUCLEUS_SIZE_PX);
  assert.equal(idleCollapsed.nucleusSizePx, COLLAPSED_NUCLEUS_SIZE_PX);

  const gathering = resolveFissionStageGeometry({
    isAuditing: true,
    auditPhase: 'GATHERING',
    isSplitOpen: false
  });
  assert.equal(gathering.nucleusSizePx, EXPANDED_ORBIT_NUCLEUS_SIZE_PX);
  assert.equal(gathering.prebubbleOffsetY, -FISSION_ORBIT_RADIUS_PX);
  assert.equal(gathering.prebubbleScale, 1);
  assert.equal(gathering.prebubbleOpacity, 1);
  assert.equal(gathering.orbitalNodeRingRadiusPx, DORMANT_UNLIT_RING_RADIUS_PX);
  assert.equal(gathering.mainChaosWavesActive, false);

  const fusing = resolveFissionStageGeometry({
    isAuditing: true,
    auditPhase: 'FUSING',
    isSplitOpen: false
  });
  assert.equal(fusing.nucleusSizePx, AUDITING_NUCLEUS_SIZE_PX);
  assert.equal(fusing.prebubbleOffsetY, 0);
  assert.equal(fusing.prebubbleScale, 0.35);
  assert.equal(fusing.prebubbleOpacity, 0);
  assert.equal(fusing.tetherLengthPx, 0);
  assert.equal(fusing.orbitalNodeRingRadiusPx, GRADING_ORBIT_RING_RADIUS_PX);

  const grading = resolveFissionStageGeometry({
    isAuditing: true,
    auditPhase: 'GRADING',
    isSplitOpen: false
  });
  assert.equal(grading.nucleusSizePx, AUDITING_NUCLEUS_SIZE_PX);
  assert.equal(grading.mainChaosWavesActive, true);
});

test('computeDynamicSingleStageLayout maximizes bubble room dynamically and keeps scale stable on hover', () => {
  const fhd90Dock = computeDynamicSingleStageLayout({
    viewportWidth: 1920,
    viewportHeight: 1080,
    stackBasketsBelow: false,
    isLgDesktop: true,
    isCompactHeight: false,
    isSplitOpen: false,
    isAuditing: false,
    displayArenaScale: 1.48,
    measuredHeaderHeightPx: 190,
    measuredSettledDockHeightPx: 88,
    measuredActiveDockHeightPx: 88
  });
  assert.equal(fhd90Dock.effectiveScale, 1.48);
  assert.equal(fhd90Dock.wrapperPx, 651);

  // When hovering an invariant (activeDockPx grows to 136px), wrapperPx must NOT jump under cursor
  const fhdHoveringInvariant = computeDynamicSingleStageLayout({
    viewportWidth: 1920,
    viewportHeight: 1080,
    stackBasketsBelow: false,
    isLgDesktop: true,
    isCompactHeight: false,
    isSplitOpen: true,
    isAuditing: false,
    displayArenaScale: 1.48,
    measuredHeaderHeightPx: 190,
    measuredSettledDockHeightPx: 88,
    measuredActiveDockHeightPx: 136
  });
  assert.equal(fhdHoveringInvariant.wrapperPx, fhd90Dock.wrapperPx);
  assert.equal(fhdHoveringInvariant.compactBottomDock, true);

  // On 1440x900 laptop, dynamic measurement gives significantly more room than old hardcoded 536px reserve (365px)
  const laptop900 = computeDynamicSingleStageLayout({
    viewportWidth: 1440,
    viewportHeight: 900,
    stackBasketsBelow: false,
    isLgDesktop: true,
    isCompactHeight: false,
    isSplitOpen: false,
    isAuditing: false,
    displayArenaScale: 1.22,
    measuredHeaderHeightPx: 186,
    measuredSettledDockHeightPx: 86,
    measuredActiveDockHeightPx: 86
  });
  assert.ok(
    laptop900.wrapperPx >= 490,
    `Expected 1440x900 dynamic wrapperPx >= 490px (was 365px), got ${laptop900.wrapperPx}`
  );
  assert.ok(
    186 + laptop900.wrapperPx + 86 + laptop900.desktopMainBottomPadPx <= 900,
    'Total height must fit cleanly inside 900px viewport without overflowing footer'
  );
});

test('PDF whitepaper audits route automatically to Builder Sandbox, isolate Live Gains, and simulate as-if-live', () => {
  const preloaded = new Set(['KAS', 'BTC', 'DOGE']);
  assert.equal(resolveWhitepaperSandboxTicker('$static', preloaded), 'STATIC');
  assert.equal(resolveWhitepaperSandboxTicker('KAS', preloaded), 'KAS-WP');
  assert.equal(resolveWhitepaperSandboxTicker('', preloaded), 'WP-SIM');

  const wpMeta = {
    fileName: 'static-protocol-v2.pdf',
    sizeBytes: 245000,
    sha256Short: '0123456789abcdef',
    uploadedAtLabel: 'Nov 29, 10:15 AM'
  };
  assert.equal(isWhitepaperSandboxAudit({ whitepaperSource: wpMeta }, false), true);
  assert.equal(isWhitepaperSandboxAudit({}, false), false);
  assert.equal(isWhitepaperSandboxAudit({}, true), true);

  const mockAudits: Record<string, AuditData> = {
    KAS: {
      ticker: 'KAS',
      name: 'Kaspa',
      architecture: 'BlockDAG PoW',
      consensusFamily: 'BLOCKDAG_POW',
      grade: 'A+',
      totalScore: 6.0,
      certainty: 'HIGH',
      conclusion: '',
      invariants: []
    },
    DOGE: {
      ticker: 'DOGE',
      name: 'Dogecoin',
      architecture: 'AuxPoW Merged-Mined Scrypt',
      consensusFamily: 'LINEAR_POW',
      isUpperLayerOverlayOrChannel: true,
      grade: 'C-',
      totalScore: 2.5,
      certainty: 'HIGH',
      conclusion: '',
      invariants: []
    },
    STATIC: {
      ticker: 'STATIC',
      name: 'STATIC Protocol',
      architecture: 'Stateless PoW UTXO (Whitepaper Spec)',
      consensusFamily: 'LINEAR_POW',
      grade: 'B',
      totalScore: 4.15,
      certainty: 'MODERATE',
      conclusion: '',
      invariants: [],
      whitepaperSource: wpMeta
    },
    LOCALTEST: {
      ticker: 'LOCALTEST',
      name: 'Local Sandbox Chain',
      architecture: 'Linear PoW',
      consensusFamily: 'LINEAR_POW',
      grade: 'C',
      totalScore: 3.1,
      certainty: 'MODERATE',
      conclusion: '',
      invariants: []
    }
  };

  const sandboxSet = new Set(['LOCALTEST']);
  const partitioned = partitionTickersWithSandbox(
    ['KAS', 'DOGE', 'STATIC', 'LOCALTEST'],
    mockAudits,
    sandboxSet,
    preloaded
  );
  assert.deepEqual(partitioned.coreTickers, ['KAS']);
  assert.deepEqual(partitioned.ecosystemTickers, ['DOGE']);
  assert.deepEqual(partitioned.sandboxTickers, ['STATIC', 'LOCALTEST']);

  const nonSandbox = filterNonSandboxAudits(mockAudits, sandboxSet, preloaded);
  assert.deepEqual(Object.keys(nonSandbox).sort(), ['DOGE', 'KAS']);

  // Verify system & user prompts instruct Gemini to simulate whitepapers AS IF LIVE & RUNNING without anti-vaporware penalties
  const simPrompt = buildWhitepaperBuilderSimulationBlock('STATIC', wpMeta);
  assert.match(simPrompt, /AUDIT THE IDEA AS IF IT IS ALIVE AND RUNNING/);
  assert.match(simPrompt, /NEVER zero out, penalize, or fail this protocol merely because it is unreleased/);
  assert.doesNotMatch(simPrompt, /STRICT ANTI-VAPORWARE REALITY CHECK/);

  const simSystemPrompt = buildGeminiSystemPrompt({}, 'PRESENT', { isWhitepaperSimulation: true });
  assert.match(simSystemPrompt, /CRITICAL WHITEPAPER BUILDER SANDBOX SIMULATION LAW/);
  assert.doesNotMatch(simSystemPrompt, /CRITICAL ACTIVE-MAINNET VS\. PROPOSED-ROADMAP LAW/);
  assert.match(simSystemPrompt, /CRITICAL ENERGY-ARBITRAGE & SOVEREIGNTY-COMPROMISE LAW/);
});


