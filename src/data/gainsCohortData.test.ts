import test from 'node:test';
import assert from 'node:assert/strict';
import {
  FAILED_COHORT_GAINS,
  MACRO_CYCLE_TRAJECTORY,
  PASSED_COHORT_GAINS,
  RELEASE_COHORT_TRAJECTORY,
  TACTICAL_90D_TRAJECTORY,
  applySpotPricesToCohortRecord,
  buildAuditedCohortSuggestion,
  buildBasketSyncedCohortRecord,
  buildFallbackWindowTrajectory,
  buildNiceYGridTicks,
  computeCohortAggregateSummary,
  computeCohortLiquidMetricsList,
  computeMedian,
  formatBasketUsd,
  formatPctSigned,
  formatUsdPrice,
  getCohortSyncSignature,
  getDefaultGainsCohortRecord,
  removeAssetFromCohortRecord,
  resolveCohortBaselinePrice,
  sanitizeGainsCohortRecord,
  upsertAssetInCohortRecord
} from './gainsCohortData.ts';
import { PRELOADED_AUDITS } from './preloadedAudits.ts';

test('empirical cohort asset counts and terminal trajectory invariants match spec', () => {
  assert.equal(PASSED_COHORT_GAINS.length, 14);
  assert.equal(FAILED_COHORT_GAINS.length, 13);

  const liquidPassed = PASSED_COHORT_GAINS.filter((a) => a.liquidCycle);
  const liquidFailed = FAILED_COHORT_GAINS.filter((a) => a.liquidCycle);
  assert.equal(liquidPassed.length, 12);
  assert.equal(liquidFailed.length, 13);

  assert.equal(RELEASE_COHORT_TRAJECTORY.length, 7);
  assert.equal(MACRO_CYCLE_TRAJECTORY.length, 9);
  assert.equal(TACTICAL_90D_TRAJECTORY.length, 7);
});

test('computeMedian calculates odd, even, and empty collections accurately', () => {
  assert.equal(computeMedian([]), 0);
  assert.equal(computeMedian([10]), 10);
  assert.equal(computeMedian([30, 10, 20]), 20);
  assert.equal(computeMedian([40, 10, 30, 20]), 25);
});

test('price, basket, and signed percentage formatters render clean display strings', () => {
  assert.equal(formatUsdPrice(null), '—');
  assert.equal(formatUsdPrice(75835), '$75,835');
  assert.equal(formatUsdPrice(60520.4), '$60,520.40');
  assert.equal(formatUsdPrice(12.5), '$12.50');
  assert.equal(formatUsdPrice(0.042), '$0.0420');
  assert.equal(formatUsdPrice(0.0001859), '$0.0001859');

  assert.equal(formatBasketUsd(1_420_000_000), '$1.42B');
  assert.equal(formatBasketUsd(2540000), '$2.54M');
  assert.equal(formatBasketUsd(42500), '$42.5K');
  assert.equal(formatBasketUsd(1500), '$1,500');
  assert.equal(formatBasketUsd(0.0025), '<$1');
  assert.equal(formatBasketUsd(-250), '-$250');

  assert.equal(formatPctSigned(null), '—');
  assert.equal(formatPctSigned(14_100_000), '+14.1M%');
  assert.equal(formatPctSigned(2015.4), '+2,015%');
  assert.equal(formatPctSigned(-11.74), '-11.7%');
  assert.equal(formatPctSigned(-99.9997), '-99.99%');
  assert.equal(formatPctSigned(18.5), '+18.5%');
});

test('upsertAssetInCohortRecord adds, moves, and updates cohort assets cleanly', () => {
  const base = getDefaultGainsCohortRecord();
  const added = upsertAssetInCohortRecord(base, 'FAILED', {
    ticker: '$pi',
    name: 'Pi Network',
    grade: 'F',
    auditScore: 0,
    basePrice: 1.5,
    snapshotSpot: 0.45,
    tactical90dPct: -12.4,
    note: 'Mobile FBA clicker token'
  });

  assert.equal(added.isCustomized, true);
  assert.equal(added.revision, base.revision + 1);
  assert.equal(added.failed.length, 14);
  assert.equal(added.failed[0].ticker, 'PI');
  assert.equal(added.failed[0].liquidCycle, true);

  // Moving same ticker to PASSED removes from FAILED without duplicating
  const moved = upsertAssetInCohortRecord(added, 'PASSED', {
    ticker: 'PI',
    name: 'Pi Network',
    grade: 'C',
    auditScore: 3.1,
    basePrice: 1.5,
    snapshotSpot: 2.0
  });
  assert.equal(moved.passed.some((a) => a.ticker === 'PI'), true);
  assert.equal(moved.failed.some((a) => a.ticker === 'PI'), false);

  const removed = removeAssetFromCohortRecord(moved, 'PI');
  assert.equal(removed.passed.length, 14);
  assert.equal(removed.failed.length, 13);
});

test('applySpotPricesToCohortRecord updates spots and sanitizeGainsCohortRecord guards bounds', () => {
  const base = getDefaultGainsCohortRecord();
  const { nextRecord, updatedTickers } = applySpotPricesToCohortRecord(base, {
    BTC: 91250,
    ETH: 3100,
    NONEXISTENT: 123
  });
  assert.deepEqual(updatedTickers, ['BTC', 'ETH']);
  assert.equal(nextRecord.passed.find((a) => a.ticker === 'BTC')?.snapshotSpot, 91250);
  assert.equal(nextRecord.failed.find((a) => a.ticker === 'ETH')?.snapshotSpot, 3100);

  const sanitized = sanitizeGainsCohortRecord({
    passed: [{ ticker: 'kas', name: 'Kaspa', basePrice: 0.0001859, snapshotSpot: 0.05 } as never],
    failed: []
  });
  assert.equal(sanitized.passed.length, 1);
  assert.equal(sanitized.passed[0].ticker, 'KAS');
  assert.equal(sanitized.failed.length, FAILED_COHORT_GAINS.length);
});

test('buildAuditedCohortSuggestion and computeCohortAggregateSummary derive dynamic metrics', () => {
  const suggestion = buildAuditedCohortSuggestion({
    ticker: 'PI',
    name: 'Pi Network',
    grade: 'F',
    totalScore: 0,
    consensusFamily: 'ZERO_JOULE_BFT',
    invariants: [{ id: '01', score: 0 }, { id: '02', score: 0 }]
  });
  assert.equal(suggestion?.suggestedCohort, 'FAILED');
  assert.equal(suggestion?.ticker, 'PI');

  const dynamicSummary = computeCohortAggregateSummary(
    [
      { ticker: 'BTC', cyclePct: 200, multiple: 3, tactical90dPct: 20, liquidCycle: true, isOutlier: false },
      { ticker: 'KAS', cyclePct: 1000, multiple: 11, tactical90dPct: 10, liquidCycle: true, isOutlier: false }
    ],
    [
      { ticker: 'TAO', cyclePct: 250, multiple: 3.5, tactical90dPct: 8, liquidCycle: true, isOutlier: false },
      { ticker: 'ADA', cyclePct: -50, multiple: 0.5, tactical90dPct: -5, liquidCycle: true, isOutlier: false }
    ],
    1000,
    false
  );
  // E > 0 trims its highest percentage gain (KAS +1000% -> leaves BTC +200%)
  assert.equal(dynamicSummary.passExOutlierTicker, 'KAS');
  assert.equal(dynamicSummary.passExOutlierAvg, 200);
  // E = 0 trims its highest percentage gain (TAO +250% -> leaves ADA -50%)
  assert.equal(dynamicSummary.failExOutlierTicker, 'TAO');
  assert.equal(dynamicSummary.failExOutlierAvg, -50);
  assert.equal(dynamicSummary.passEndDollars, 14000);
  assert.equal(dynamicSummary.passExEndDollars, 3000);
  assert.equal(dynamicSummary.failEndDollars, 4000);
  assert.equal(dynamicSummary.failExEndDollars, 500);
  assert.equal(dynamicSummary.portfolioVictoryMultiple, '3.5');
});

test('buildBasketSyncedCohortRecord mirrors audited baskets 1:1 and preserves persisted spots', () => {
  const syncedBase = buildBasketSyncedCohortRecord(PRELOADED_AUDITS);
  const preloadedPassCount = Object.values(PRELOADED_AUDITS).filter(
    (a) => a.totalScore > 1 && a.grade !== 'F'
  ).length;
  const preloadedFailCount = Object.values(PRELOADED_AUDITS).filter(
    (a) => a.totalScore <= 1 || a.grade === 'F'
  ).length;

  assert.equal(syncedBase.passed.length, preloadedPassCount);
  assert.equal(syncedBase.failed.length, preloadedFailCount);
  assert.equal(syncedBase.failed.some((a) => a.ticker === 'PI'), true);
  assert.equal(syncedBase.passed.some((a) => a.ticker === 'QUAI'), false);

  // Adding a new audit automatically syncs it into the matching cohort list and retains empirical prices if cataloged
  const extendedMap = {
    ...PRELOADED_AUDITS,
    QUAI: {
      ticker: 'QUAI',
      name: 'Quai Network',
      grade: 'D+',
      totalScore: 2.05,
      consensusFamily: 'LINEAR_POW',
      architecture: 'PoEM Merged Mining',
      invariants: [{ id: '01', score: 0.4 }, { id: '02', score: 0.5 }]
    },
    BELLS: {
      ticker: 'BELLS',
      name: 'Bellscoin',
      grade: 'C-',
      totalScore: 2.45,
      consensusFamily: 'LINEAR_POW',
      architecture: 'AuxPoW Scrypt',
      invariants: [{ id: '01', score: 0.7 }, { id: '02', score: 0.25 }]
    }
  };

  const persistedWithBtcLive = applySpotPricesToCohortRecord(syncedBase, { BTC: 88888 }).nextRecord;
  const syncedExtended = buildBasketSyncedCohortRecord(extendedMap, persistedWithBtcLive);

  assert.equal(syncedExtended.passed.length, preloadedPassCount + 2);
  assert.equal(syncedExtended.passed.find((a) => a.ticker === 'QUAI')?.liquidCycle, true);
  assert.equal(syncedExtended.passed.find((a) => a.ticker === 'DOGE')?.liquidCycle, false);
  assert.equal(syncedExtended.passed.find((a) => a.ticker === 'BELLS')?.liquidCycle, false);
  assert.equal(syncedExtended.failed.find((a) => a.ticker === 'PI')?.liquidCycle, true);
  assert.equal(syncedExtended.passed.find((a) => a.ticker === 'BTC')?.snapshotSpot, 88888);
  assert.notEqual(
    getCohortSyncSignature(syncedBase),
    getCohortSyncSignature(syncedExtended)
  );
});

test('resolveCohortBaselinePrice, computeCohortLiquidMetricsList, and releaseOverrides default to Since-Release baselines', () => {
  const btc = PASSED_COHORT_GAINS.find((a) => a.ticker === 'BTC')!;
  const rel = resolveCohortBaselinePrice(btc, 'RELEASE');
  const cyc = resolveCohortBaselinePrice(btc, 'CYCLE');
  assert.equal(rel.price, 0.05);
  assert.equal(cyc.price, 29455.76);

  const releaseMetrics = computeCohortLiquidMetricsList(PASSED_COHORT_GAINS, 'RELEASE', {
    BTC: 65000
  });
  const btcMetric = releaseMetrics.find((m) => m.ticker === 'BTC')!;
  assert.equal(btcMetric.multiple, 65000 / 0.05);
  assert.ok((btcMetric.cyclePct || 0) > 100_000_000);

  // Dynamic asset without catalog releasePrice gets unlocked via releaseOverrides
  const customRecord = upsertAssetInCohortRecord(getDefaultGainsCohortRecord(), 'PASSED', {
    ticker: 'DOGE',
    name: 'Dogecoin',
    grade: 'C',
    auditScore: 3.1
  });
  assert.equal(customRecord.passed.find((a) => a.ticker === 'DOGE')?.liquidCycle, false);

  const { nextRecord, updatedTickers } = applySpotPricesToCohortRecord(
    customRecord,
    { DOGE: 0.18 },
    'Live Sync',
    {
      DOGE: {
        releasePrice: 0.0005,
        releaseLabel: "$0.0005 (Dec '13)",
        price180d: 0.11,
        price1y: 0.14,
        price2y: 0.2,
        price4y: 0.08,
        yahooSymbol: 'DOGE-USD'
      }
    }
  );
  assert.deepEqual(updatedTickers, ['DOGE']);
  const doge = nextRecord.passed.find((a) => a.ticker === 'DOGE')!;
  assert.equal(doge.releasePrice, 0.0005);
  assert.equal(doge.price180d, 0.11);
  assert.equal(doge.price1y, 0.14);
  assert.equal(doge.price2y, 0.2);
  assert.equal(doge.price4y, 0.08);
  assert.equal(doge.snapshotSpot, 0.18);
  assert.equal(doge.liquidCycle, true);
});

test('180D, 1Y, 2Y, and 4Y baselines resolve accurately and exclude pre-launch assets', () => {
  const quai = PASSED_COHORT_GAINS.find((a) => a.ticker === 'QUAI')!;
  assert.ok(resolveCohortBaselinePrice(quai, 'D180').price! > 0);
  assert.ok(resolveCohortBaselinePrice(quai, 'Y1').price! > 0);
  assert.equal(resolveCohortBaselinePrice(quai, 'Y2').price, null);
  assert.equal(resolveCohortBaselinePrice(quai, 'Y4').price, null);
  assert.equal(resolveCohortBaselinePrice(quai, 'Y4').label, 'Pre-Launch / N/A');

  const y4Pass = computeCohortLiquidMetricsList(PASSED_COHORT_GAINS, 'Y4');
  assert.equal(y4Pass.some((m) => m.ticker === 'QUAI'), false);
  assert.equal(y4Pass.some((m) => m.ticker === 'BTC'), true);
  assert.equal(y4Pass.some((m) => m.ticker === 'KAS'), true);

  const y4Fail = computeCohortLiquidMetricsList(FAILED_COHORT_GAINS, 'Y4');
  assert.equal(y4Fail.some((m) => m.ticker === 'TAO'), false);
  assert.equal(y4Fail.some((m) => m.ticker === 'SUI'), false);
  assert.equal(y4Fail.some((m) => m.ticker === 'ETH'), true);

  const logTicks = buildNiceYGridTicks(0.5, 140000, true);
  assert.ok(logTicks.includes(1));
  assert.ok(logTicks.includes(1000));

  const linTicks = buildNiceYGridTicks(0.42, 1.85, false);
  assert.ok(linTicks.includes(1));
  assert.ok(linTicks.length >= 3);

  const fallbackY1 = buildFallbackWindowTrajectory('Y1', {
    passCycleAvg: 42,
    passExOutlierAvg: 18,
    failCycleAvg: -35,
    failExOutlierAvg: -22
  });
  assert.equal(fallbackY1.length, 7);
  assert.equal(fallbackY1[0].passAll, 1.0);
  assert.equal(fallbackY1[6].label, 'Now');
  assert.ok(Math.abs(fallbackY1[6].passAll - 1.42) < 0.001);
});

test('portfolioVictoryMultiple normalizes by equal capital invested when active cohort counts differ', () => {
  const unequalSummary = computeCohortAggregateSummary(
    [{ ticker: 'BTC', cyclePct: 10, multiple: 1.1, tactical90dPct: null, liquidCycle: true, isOutlier: false }],
    [
      { ticker: 'ETH', cyclePct: -20, multiple: 0.8, tactical90dPct: null, liquidCycle: true, isOutlier: false },
      { ticker: 'SOL', cyclePct: -30, multiple: 0.7, tactical90dPct: null, liquidCycle: true, isOutlier: false }
    ],
    1000,
    false
  );
  // $1,100 / $1,000 = 1.10x vs $1,500 / $2,000 = 0.75x -> 1.10 / 0.75 = 1.466... -> '1.5' (not raw 1100/1500 = '0.7')
  assert.equal(unequalSummary.passEndDollars, 1100);
  assert.equal(unequalSummary.failEndDollars, 1500);
  assert.equal(unequalSummary.portfolioVictoryMultiple, '1.5');
});

test('mergeResolvedEntriesIntoCohortRecord unlocks newly pulled custom audits so basket percentages update immediately', async () => {
  const { mergeResolvedEntriesIntoCohortRecord } = await import('./gainsCohortData.ts');
  const base = buildBasketSyncedCohortRecord(PRELOADED_AUDITS);

  const extendedAudits = {
    ...PRELOADED_AUDITS,
    DOGE: {
      ticker: 'DOGE',
      name: 'Dogecoin (AuxPoW Merged-Mined)',
      grade: 'C-',
      totalScore: 2.5,
      consensusFamily: 'LINEAR_POW',
      architecture: 'AuxPoW Scrypt',
      invariants: [{ id: '01', score: 0.7 }, { id: '02', score: 0.25 }]
    },
    TON: {
      ticker: 'TON',
      name: 'Toncoin',
      grade: 'F',
      totalScore: 0,
      consensusFamily: 'ZERO_JOULE_BFT',
      architecture: 'Catchain PoS',
      invariants: [{ id: '01', score: 0 }, { id: '02', score: 0 }]
    }
  };

  // Before live resolution, DOGE & TON have no releasePrice so basket averages are unchanged
  const beforeSync = buildBasketSyncedCohortRecord(extendedAudits, base);
  assert.equal(beforeSync.passed.find((a) => a.ticker === 'DOGE')?.liquidCycle, false);
  assert.equal(beforeSync.failed.find((a) => a.ticker === 'TON')?.liquidCycle, false);

  const beforeSummary = computeCohortAggregateSummary(
    computeCohortLiquidMetricsList(beforeSync.passed, 'RELEASE'),
    computeCohortLiquidMetricsList(beforeSync.failed, 'RELEASE'),
    1000,
    false
  );

  // After /api/gains-cohort/sync resolves DOGE & TON via extraResolvedEntries:
  const mergedPersisted = mergeResolvedEntriesIntoCohortRecord(base, {
    DOGE: {
      ticker: 'DOGE',
      name: 'Dogecoin',
      grade: 'C',
      auditScore: 3.1,
      releasePrice: 0.0005,
      releaseLabel: "$0.0005 (Dec '13)",
      price180d: 0.12,
      price1y: 0.15,
      snapshotSpot: 0.25,
      liquidCycle: true
    },
    TON: {
      ticker: 'TON',
      name: 'Toncoin',
      grade: 'F',
      auditScore: 0,
      releasePrice: 2.0,
      releaseLabel: "$2.00 (Aug '21)",
      price180d: 5.1,
      price1y: 4.8,
      snapshotSpot: 3.4,
      liquidCycle: true
    }
  });

  assert.equal(mergedPersisted.isCustomized, false);
  const afterSync = buildBasketSyncedCohortRecord(extendedAudits, mergedPersisted);
  assert.equal(afterSync.passed.find((a) => a.ticker === 'DOGE')?.liquidCycle, true);
  assert.equal(afterSync.failed.find((a) => a.ticker === 'TON')?.liquidCycle, true);

  const afterSummary = computeCohortAggregateSummary(
    computeCohortLiquidMetricsList(afterSync.passed, 'RELEASE', { DOGE: 0.25, TON: 3.4 }),
    computeCohortLiquidMetricsList(afterSync.failed, 'RELEASE', { DOGE: 0.25, TON: 3.4 }),
    1000,
    false
  );

  assert.notEqual(afterSummary.passCycleAvg, beforeSummary.passCycleAvg);
  assert.notEqual(afterSummary.failCycleAvg, beforeSummary.failCycleAvg);
});

test('resolveTimelineBaselineMode, historical resolveCohortBaselinePrice, and buildHistoricalTimelineCohortTrajectory sync with Time Machine stops', async () => {
  const {
    resolveTimelineBaselineMode,
    buildHistoricalTimelineCohortTrajectory
  } = await import('./gainsCohortData.ts');

  assert.equal(resolveTimelineBaselineMode('PRESENT', 'ALL_TIME'), 'RELEASE');
  assert.equal(resolveTimelineBaselineMode('PRESENT', 'Y1'), 'Y1');
  assert.equal(resolveTimelineBaselineMode('1913', 'ALL_TIME'), 'Y1913');
  assert.equal(resolveTimelineBaselineMode('1971', 'ALL_TIME'), 'Y1971');
  assert.equal(resolveTimelineBaselineMode('2009', 'ALL_TIME'), 'Y2009');
  assert.equal(resolveTimelineBaselineMode('2008', 'ALL_TIME'), 'Y2009');
  assert.equal(resolveTimelineBaselineMode('2020', 'ALL_TIME'), 'Y2020');
  assert.equal(resolveTimelineBaselineMode('2024', 'ALL_TIME'), 'Y2024');

  const xau = PASSED_COHORT_GAINS.find((a) => a.ticker === 'XAU')!;
  const btc = PASSED_COHORT_GAINS.find((a) => a.ticker === 'BTC')!;
  const kas = PASSED_COHORT_GAINS.find((a) => a.ticker === 'KAS')!;

  assert.equal(resolveCohortBaselinePrice(xau, 'Y1913').price, 20.67);
  assert.equal(resolveCohortBaselinePrice(xau, 'Y1971').price, 35.0);
  assert.equal(resolveCohortBaselinePrice(btc, 'Y1971').price, null);
  assert.equal(resolveCohortBaselinePrice(btc, 'Y2009').price, 0.05);
  assert.equal(resolveCohortBaselinePrice(btc, 'Y2020').price, 7200);
  assert.equal(resolveCohortBaselinePrice(kas, 'Y2020').price, null);
  assert.equal(resolveCohortBaselinePrice(kas, 'Y2024').price, 0.1118);

  const traj1971 = buildHistoricalTimelineCohortTrajectory(
    'Y1971',
    {
      passCycleAvg: 6500,
      passExOutlierAvg: 2800,
      failCycleAvg: 0,
      failExOutlierAvg: 0
    },
    false
  );
  assert.equal(traj1971.length, 7);
  assert.equal(traj1971[0].label, '1971');
  assert.equal(traj1971[0].passAll, 1.0);
  assert.equal(traj1971[6].label, 'Now');
  assert.equal(traj1971[6].failAll, 1.0);
  assert.ok(Math.abs(traj1971[6].passAll - 66.0) < 0.01);

  const { formatMultipleCompact, formatSimOutcomeUsd, KNOWN_AUDIT_COHORT_METADATA, preserveCustomCohortEntries, mergeResolvedEntriesIntoCohortRecord } = await import('./gainsCohortData.ts');
  assert.equal(formatMultipleCompact(0.000012), '<0.0001x');
  assert.equal(formatMultipleCompact(71.14), '71.1x');
  assert.equal(formatMultipleCompact(1450), '1.4Kx');
  assert.equal(formatMultipleCompact(1460), '1.5Kx');
  assert.equal(formatSimOutcomeUsd(5000 * 71.14), '$355.7K');
  assert.equal(formatSimOutcomeUsd(0.00004), '<$0.0001');

  // Verify curated symbol routing & collision guards for physical metals, custom crypto, and fiat
  assert.equal(KNOWN_AUDIT_COHORT_METADATA.CU.yahooSymbol, 'HG=F');
  assert.equal(KNOWN_AUDIT_COHORT_METADATA.HYPE.yahooSymbol, 'HYPE32196-USD');
  assert.equal(KNOWN_AUDIT_COHORT_METADATA.S.yahooSymbol, 'S32684-USD');
  assert.equal(KNOWN_AUDIT_COHORT_METADATA.EUR.yahooSymbol, 'EURUSD=X');
  assert.equal(KNOWN_AUDIT_COHORT_METADATA.NIGHT.yahooSymbol, null);
  assert.equal(KNOWN_AUDIT_COHORT_METADATA.GRAM.yahooSymbol, null);
  assert.equal(KNOWN_AUDIT_COHORT_METADATA.CC.yahooSymbol, null);
  assert.equal(KNOWN_AUDIT_COHORT_METADATA.ZKAS.yahooSymbol, null);

  // Verify preserveCustomCohortEntries retains custom basket baselines/spots across 27-item server updates
  const serverBase = getDefaultGainsCohortRecord();
  const withCustom = mergeResolvedEntriesIntoCohortRecord(serverBase, {
    DOGE: {
      ticker: 'DOGE',
      name: 'Dogecoin (AuxPoW Merged-Mined)',
      grade: 'C-',
      auditScore: 2.5,
      releasePrice: 0.0005,
      releaseLabel: "$0.0005 (Dec '13)",
      price180d: 0.14,
      price1y: 0.16,
      snapshotSpot: 0.22,
      liquidCycle: true
    },
    HYPE: {
      ticker: 'HYPE',
      name: 'Hyperliquid',
      grade: 'F',
      auditScore: 0,
      releasePrice: 3.81,
      releaseLabel: "$3.81 (Nov '24)",
      price180d: 26.5,
      price1y: 24.8,
      snapshotSpot: 28.4,
      liquidCycle: true
    }
  });
  const serverUpdated = applySpotPricesToCohortRecord(serverBase, { BTC: 99000 }).nextRecord;
  const preserved = preserveCustomCohortEntries(serverUpdated, withCustom);
  assert.equal(preserved.passed.find((a) => a.ticker === 'BTC')?.snapshotSpot, 99000);
  assert.equal(preserved.passed.find((a) => a.ticker === 'DOGE')?.releasePrice, 0.0005);
  assert.equal(preserved.passed.find((a) => a.ticker === 'DOGE')?.snapshotSpot, 0.22);
  assert.equal(preserved.failed.find((a) => a.ticker === 'HYPE')?.releasePrice, 3.81);
  assert.equal(preserved.failed.find((a) => a.ticker === 'HYPE')?.snapshotSpot, 28.4);
});
