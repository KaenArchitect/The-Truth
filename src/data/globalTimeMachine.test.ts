import assert from 'node:assert/strict';
import test from 'node:test';
import canonicalSeedRaw from './canonicalSecretArchiveSeed.json' with { type: 'json' };
import { PRELOADED_AUDITS } from './preloadedAudits.ts';
import {
  type AuditData,
  deriveGradeFromTotal,
  enforceEnergyArbitrageLawOnAudit,
  extractTerminalGradeFromProse,
  sortAuditTickersByGrade
} from './rubricSpec.ts';
import {
  GLOBAL_TIMELINE_STOPS,
  parseGlobalTimelineYear,
  projectAuditAtYear,
  projectAuditsCollectionAtYear,
  resolveEarliestTimelineStopForAsset
} from './globalTimeMachine.ts';

test('GLOBAL_TIMELINE_STOPS spans 1913, 1971, 2000, 2009, 2016, 2020, 2024, and Present', () => {
  assert.deepEqual(
    GLOBAL_TIMELINE_STOPS.map((s) => s.id),
    ['1913', '1971', '2000', '2009', '2016', '2020', '2024', 'PRESENT']
  );
  assert.deepEqual(
    GLOBAL_TIMELINE_STOPS.map((s) => s.buttonLabel),
    ['1913', '1971', '2000', '2009', '2016', '2020', '2024', 'Present']
  );
  for (const yr of ['1913', '1971', '2000', '2009', '2016', '2020', '2024'] as const) {
    assert.equal(parseGlobalTimelineYear(yr), yr);
  }
  assert.equal(parseGlobalTimelineYear('2008'), '2009');
  assert.equal(parseGlobalTimelineYear('1920'), '1913');
  assert.equal(parseGlobalTimelineYear('1960'), '1971');
  assert.equal(parseGlobalTimelineYear('present'), 'PRESENT');
  assert.equal(parseGlobalTimelineYear(null), 'PRESENT');
  for (const stop of GLOBAL_TIMELINE_STOPS) {
    assert.ok(stop.epochTitle.length > 10, `${stop.id} must define epochTitle`);
    assert.ok(stop.frontierSummary.length > 15, `${stop.id} must define frontierSummary`);
    assert.ok(stop.significance.length > 60, `${stop.id} must define significance`);
  }
});

test('USD transitions from Pre-Fed Specie (D in 1913) -> Bretton Woods Terminal Window (D- in 1971) -> Post-Bretton Woods Unbacked Fiat (F VOID in 2000+)', () => {
  const usd1913 = projectAuditAtYear(PRELOADED_AUDITS.USD, '1913');
  const usd1971 = projectAuditAtYear(PRELOADED_AUDITS.USD, '1971');
  const usd2000 = projectAuditAtYear(PRELOADED_AUDITS.USD, '2000');
  const usd2009 = projectAuditAtYear(PRELOADED_AUDITS.USD, '2009');
  const usdPresent = projectAuditAtYear(PRELOADED_AUDITS.USD, 'PRESENT');

  assert.ok(usd1913 && usd1971 && usd2000 && usd2009 && usdPresent);
  assert.equal(usd1913.grade, 'D');
  assert.equal(usd1913.totalScore, 1.8);
  assert.equal(usd1913.consensusFamily, 'ENERGY_ARBITRAGED_POW');

  assert.equal(usd1971.grade, 'D-');
  assert.equal(usd1971.totalScore, 1.1);
  assert.equal(usd1971.consensusFamily, 'ENERGY_ARBITRAGED_POW');

  assert.equal(usd2000.grade, 'F');
  assert.equal(usd2000.totalScore, 0);
  assert.equal(usd2000.invariants[3].status, 'VOID_UNANCHORED');

  assert.equal(usd2009.grade, 'F');
  assert.equal(usdPresent.grade, 'F');
});

test('projectAuditsCollectionAtYear filters pre-genesis assets accurately across 1913 -> Present and births Bitcoin in 2009', () => {
  const presentMap = projectAuditsCollectionAtYear(PRELOADED_AUDITS, 'PRESENT');
  assert.equal(presentMap, PRELOADED_AUDITS);

  for (const preCryptoYr of ['1913', '1971', '2000'] as const) {
    const map = projectAuditsCollectionAtYear(PRELOADED_AUDITS, preCryptoYr);
    assert.ok(map.XAU, `XAU existed in ${preCryptoYr}`);
    assert.ok(map.XAG, `XAG existed in ${preCryptoYr}`);
    assert.ok(map.USD, `USD existed in ${preCryptoYr}`);
    assert.equal(map.BTC, undefined, `BTC did not exist yet in ${preCryptoYr}`);
    assert.equal(map.ETH, undefined, `ETH did not exist yet in ${preCryptoYr}`);
  }

  const y2009 = projectAuditsCollectionAtYear(PRELOADED_AUDITS, '2009');
  assert.ok(y2009.BTC, 'BTC born in 2009');
  assert.equal(y2009.BTC.totalScore, 6.0);
  assert.equal(y2009.BTC.grade, 'A+');
  assert.equal(y2009.LTC, undefined, 'LTC did not launch until 2011');
  assert.equal(y2009.ETH, undefined, 'ETH did not launch until 2015');

  const y2016 = projectAuditsCollectionAtYear(PRELOADED_AUDITS, '2016');
  assert.ok(y2016.BTC, 'BTC existed in 2016');
  assert.ok(y2016.ETH, 'ETH existed in 2016');
  assert.ok(y2016.LTC, 'LTC existed in 2016');
  assert.ok(y2016.ZEC, 'ZEC launched Oct 2016');
  assert.equal(y2016.BCH, undefined, 'BCH did not fork until Aug 2017');
  assert.equal(y2016.SOL, undefined, 'SOL did not launch until 2020');
  assert.equal(y2016.KAS, undefined, 'KAS did not launch until Nov 2021');

  const y2020 = projectAuditsCollectionAtYear(PRELOADED_AUDITS, '2020');
  assert.ok(y2020.BCH, 'BCH existed by 2020');
  assert.ok(y2020.SOL, 'SOL launched in 2020');
  assert.ok(y2020.ADA, 'ADA existed by 2020');
  assert.equal(y2020.KAS, undefined, 'KAS did not launch until Nov 2021');
  assert.equal(y2020.SUI, undefined, 'SUI did not launch until May 2023');

  const y2024 = projectAuditsCollectionAtYear(PRELOADED_AUDITS, '2024');
  assert.ok(y2024.KAS, 'KAS existed by 2024');
  assert.ok(y2024.SUI, 'SUI existed by 2024');
  assert.ok(y2024.GEEK, 'GEEK launched in June 2024');
  assert.equal(y2024.IGRA, undefined, 'IGRA launched after 2024');
});

test('Ethereum transitions from E > 0 PoW (D in Passed) in 2016 & 2020 to E = 0 PoS (F VOID in Failed) in 2024 & Present', () => {
  const eth2016 = projectAuditAtYear(PRELOADED_AUDITS.ETH, '2016');
  const eth2020 = projectAuditAtYear(PRELOADED_AUDITS.ETH, '2020');
  const eth2024 = projectAuditAtYear(PRELOADED_AUDITS.ETH, '2024');
  const ethPresent = projectAuditAtYear(PRELOADED_AUDITS.ETH, 'PRESENT');

  assert.ok(eth2016 && eth2020 && eth2024 && ethPresent);
  assert.equal(eth2016.grade, 'D');
  assert.equal(eth2016.totalScore, 1.95);
  assert.equal(eth2016.consensusFamily, 'ENERGY_ARBITRAGED_POW');

  assert.equal(eth2020.grade, 'D');
  assert.equal(eth2020.totalScore, 1.8);
  assert.equal(eth2020.consensusFamily, 'ENERGY_ARBITRAGED_POW');

  assert.equal(eth2024.grade, 'F');
  assert.equal(eth2024.totalScore, 0);
  assert.equal(eth2024.invariants[3].status, 'VOID_UNANCHORED');
  assert.equal(ethPresent.grade, 'F');
});

test('Dynamic Pareto-Frontier leader shifts from XAU (1913/1971/2000) -> BTC (2009/2016/2020) -> KAS (2024/Present)', () => {
  const y1913 = projectAuditsCollectionAtYear(PRELOADED_AUDITS, '1913');
  const y1971 = projectAuditsCollectionAtYear(PRELOADED_AUDITS, '1971');
  const y2000 = projectAuditsCollectionAtYear(PRELOADED_AUDITS, '2000');
  const y2009 = projectAuditsCollectionAtYear(PRELOADED_AUDITS, '2009');
  const y2016 = projectAuditsCollectionAtYear(PRELOADED_AUDITS, '2016');
  const y2020 = projectAuditsCollectionAtYear(PRELOADED_AUDITS, '2020');
  const y2024 = projectAuditsCollectionAtYear(PRELOADED_AUDITS, '2024');

  assert.equal(sortAuditTickersByGrade(y1913)[0], 'XAU');
  assert.equal(y1913.XAU.totalScore, 4.55);
  assert.equal(sortAuditTickersByGrade(y1971)[0], 'XAU');
  assert.equal(y1971.XAU.totalScore, 4.45);
  assert.equal(sortAuditTickersByGrade(y2000)[0], 'XAU');
  assert.equal(y2000.XAU.totalScore, 4.4);

  assert.equal(sortAuditTickersByGrade(y2009)[0], 'BTC');
  assert.equal(y2009.BTC.totalScore, 6.0);
  assert.equal(y2009.BTC.grade, 'A+');

  assert.equal(sortAuditTickersByGrade(y2016)[0], 'BTC');
  assert.equal(y2016.BTC.totalScore, 5.25);
  assert.equal(y2016.BTC.grade, 'A-');

  assert.equal(sortAuditTickersByGrade(y2020)[0], 'BTC');
  assert.equal(y2020.BTC.totalScore, 5.0);
  assert.equal(y2020.BTC.grade, 'A-');

  assert.equal(sortAuditTickersByGrade(y2024)[0], 'KAS');
  assert.equal(y2024.KAS.totalScore, 5.7);
  assert.equal(y2024.KAS.grade, 'A');
  assert.equal(y2024.BCH.invariants[4].score, 1.0, 'BCH held 1.00 covenant topology apex in 2024');

  assert.equal(resolveEarliestTimelineStopForAsset('XAU', PRELOADED_AUDITS.XAU), '1913');
  assert.equal(resolveEarliestTimelineStopForAsset('USD', PRELOADED_AUDITS.USD), '1913');
  assert.equal(resolveEarliestTimelineStopForAsset('BTC', PRELOADED_AUDITS.BTC), '2009');
  assert.equal(resolveEarliestTimelineStopForAsset('LTC', PRELOADED_AUDITS.LTC), '2016');
  assert.equal(resolveEarliestTimelineStopForAsset('SOL', PRELOADED_AUDITS.SOL), '2020');
  assert.equal(resolveEarliestTimelineStopForAsset('KAS', PRELOADED_AUDITS.KAS), '2024');
  assert.equal(resolveEarliestTimelineStopForAsset('IGRA', PRELOADED_AUDITS.IGRA), 'PRESENT');
});

test('Genius prose strictly exceeds Normie prose across all projected assets in all 7 historical epochs', () => {
  for (const yr of ['1913', '1971', '2000', '2009', '2016', '2020', '2024'] as const) {
    const projected = projectAuditsCollectionAtYear(PRELOADED_AUDITS, yr);
    for (const [tk, audit] of Object.entries(projected)) {
      assert.equal(
        audit.geniusParagraphs?.length,
        6,
        `${tk} at ${yr} must have 6-paragraph Genius essay`
      );
      for (const inv of audit.invariants) {
        assert.ok(
          (inv.geniusParagraph?.length ?? 0) > inv.paragraph.length + 100,
          `${tk} Inv ${inv.id} at ${yr}: Genius (${inv.geniusParagraph?.length}) must exceed Normie (${inv.paragraph.length})`
        );
      }
    }
  }
});

test('Full-Matrix Rubric Compliance: all 60+ canonical assets + CHF across all 8 Time Machine stops (1913–Present) and all historicalSnapshots obey deterministic scoring, grading, and carrier subordination', () => {
  const round2 = (n: number) => Math.round(n * 100) / 100;
  const canonicalSeed = canonicalSeedRaw as unknown as Record<string, AuditData>;
  const chfBaseline: AuditData = {
    ...PRELOADED_AUDITS.USD,
    ticker: 'CHF',
    name: 'Swiss Franc (Fiat CHF)',
    architecture: 'Swiss National Bank Unbacked Sovereign Fiat Ledger',
    historicalSnapshots: undefined
  };

  const fullArchive: Record<string, AuditData> = {
    ...canonicalSeed,
    ...PRELOADED_AUDITS,
    CHF: chfBaseline
  };
  assert.ok(Object.keys(fullArchive).length >= 61, 'Must cover all 60+ canonical archive assets + CHF');

  // 1. Validate every historicalSnapshot across all archived assets
  for (const [tk, asset] of Object.entries(fullArchive)) {
    for (const snap of asset.historicalSnapshots || []) {
      const invIds = ['01', '02', '03', '04', '05', '06'] as const;
      const scores = invIds.map((id) => Number(snap.invariants[id]?.score ?? 0));
      const inv01 = scores[0];
      const inv02 = scores[1];
      const expectedTotal = inv02 <= 0 ? 0 : round2(scores.reduce((acc, v) => acc + v, 0));
      const expectedGrade = deriveGradeFromTotal(expectedTotal, inv02, inv01);
      assert.equal(
        round2(snap.totalScore),
        expectedTotal,
        `${tk} snapshot ${snap.epochId}: totalScore ${snap.totalScore} !== sum ${expectedTotal}`
      );
      assert.equal(
        snap.terminalGrade,
        expectedGrade,
        `${tk} snapshot ${snap.epochId}: terminalGrade ${snap.terminalGrade} !== derived ${expectedGrade}`
      );
    }
  }

  // 2. Validate every projected asset at every Global Time Machine stop (1913 -> PRESENT)
  const commodityTrack: Record<'XAU' | 'XAG' | 'CU', number[]> = { XAU: [], XAG: [], CU: [] };
  const btcTrack: number[] = [];

  for (const stop of GLOBAL_TIMELINE_STOPS) {
    const yr = stop.id;
    const projectedMap = projectAuditsCollectionAtYear(fullArchive, yr);

    for (const [tk, projected] of Object.entries(projectedMap)) {
      assert.equal(projected.invariants.length, 6, `${tk} @ ${yr} must have 6 invariants`);
      const scores = projected.invariants.map((inv) => round2(Number(inv.score ?? 0)));
      const inv01 = scores[0];
      const inv02 = scores[1];
      const expectedTotal = inv02 <= 0 ? 0 : round2(scores.reduce((acc, v) => acc + v, 0));
      const expectedGrade = deriveGradeFromTotal(expectedTotal, inv02, inv01);

      assert.equal(
        round2(projected.totalScore),
        expectedTotal,
        `${tk} @ ${yr}: totalScore (${projected.totalScore}) must equal deterministic sum (${expectedTotal})`
      );
      assert.equal(
        projected.grade,
        expectedGrade,
        `${tk} @ ${yr}: grade (${projected.grade}) must equal deriveGradeFromTotal (${expectedGrade})`
      );

      // Idempotence under enforceEnergyArbitrageLawOnAudit (zero hidden clamping drift!)
      const enforced = enforceEnergyArbitrageLawOnAudit(projected);
      assert.equal(
        round2(enforced.totalScore),
        round2(projected.totalScore),
        `${tk} @ ${yr}: enforceEnergyArbitrageLawOnAudit mutated totalScore (${projected.totalScore} -> ${enforced.totalScore})`
      );
      assert.equal(
        enforced.grade,
        projected.grade,
        `${tk} @ ${yr}: enforceEnergyArbitrageLawOnAudit mutated grade (${projected.grade} -> ${enforced.grade})`
      );
      assert.equal(
        enforced.consensusFamily,
        projected.consensusFamily,
        `${tk} @ ${yr}: enforceEnergyArbitrageLawOnAudit mutated consensusFamily (${projected.consensusFamily} -> ${enforced.consensusFamily})`
      );
      for (let i = 0; i < 6; i++) {
        assert.equal(
          round2(enforced.invariants[i].score),
          round2(projected.invariants[i].score),
          `${tk} @ ${yr} Inv 0${i + 1}: enforceEnergyArbitrageLawOnAudit mutated score (${projected.invariants[i].score} -> ${enforced.invariants[i].score})`
        );
      }

      // Embedded conclusion grade must agree with projected.grade when present
      const proseGrade = extractTerminalGradeFromProse(projected.conclusion || '');
      if (proseGrade) {
        assert.equal(
          proseGrade,
          projected.grade,
          `${tk} @ ${yr}: conclusion prose grade (${proseGrade}) mismatches projected.grade (${projected.grade})`
        );
      }
    }

    // 3. Physical commodity ordering & Value-Density Velocity scaling at every stop: XAU > XAG > CU
    assert.ok(projectedMap.XAU && projectedMap.XAG && projectedMap.CU, `Physical commodities must exist at ${yr}`);
    assert.ok(
      projectedMap.XAU.totalScore > projectedMap.XAG.totalScore &&
        projectedMap.XAG.totalScore > projectedMap.CU.totalScore,
      `Commodity ordering violated at ${yr}: XAU=${projectedMap.XAU.totalScore}, XAG=${projectedMap.XAG.totalScore}, CU=${projectedMap.CU.totalScore}`
    );
    const xauVel = projectedMap.XAU.invariants[5];
    const xagVel = projectedMap.XAG.invariants[5];
    const cuVel = projectedMap.CU.invariants[5];
    if (yr === 'PRESENT') {
      assert.ok(
        xauVel.score > xagVel.score && xagVel.score >= cuVel.score,
        `Present metal velocity ordering violated: XAU=${xauVel.score}, XAG=${xagVel.score}, CU=${cuVel.score}`
      );
    } else {
      assert.ok(
        xauVel.score > xagVel.score && xagVel.score > cuVel.score,
        `Historical metal velocity ordering violated at ${yr}: XAU=${xauVel.score}, XAG=${xagVel.score}, CU=${cuVel.score}`
      );
    }
    for (const [metalTk, metalInv06] of [
      ['XAU', xauVel],
      ['XAG', xagVel],
      ['CU', cuVel]
    ] as const) {
      assert.match(
        metalInv06.paragraph,
        /value|mass|ton|kilogram|ounce|bulk|heavier|denser/i,
        `${metalTk} @ ${yr} Inv 06 Normie paragraph must explain value-density / mass-per-dollar velocity`
      );
      assert.match(
        metalInv06.geniusParagraph || '',
        /value|mass|ton|kilogram|ounce|bulk|heavier|denser/i,
        `${metalTk} @ ${yr} Inv 06 Genius paragraph must explain value-density / mass-per-dollar velocity`
      );
    }
    commodityTrack.XAU.push(projectedMap.XAU.totalScore);
    commodityTrack.XAG.push(projectedMap.XAG.totalScore);
    commodityTrack.CU.push(projectedMap.CU.totalScore);

    if (projectedMap.BTC) {
      btcTrack.push(projectedMap.BTC.totalScore);
    }

    // 4. Strict Carrier Subordination at every stop where overlay & parent coexist
    const overlayPairs: Array<[string, string]> = [
      ['DOGE', 'LTC'],
      ['LN', 'BTC'],
      ['ORDI', 'BTC'],
      ['STX', 'BTC'],
      ['GEEK', 'KAS']
    ];
    for (const [overlayTk, parentTk] of overlayPairs) {
      const ov = projectedMap[overlayTk];
      const parent = projectedMap[parentTk];
      if (ov && parent && parent.totalScore > 0) {
        assert.ok(
          ov.totalScore < parent.totalScore,
          `${overlayTk} (${ov.totalScore}) must be strictly < parent ${parentTk} (${parent.totalScore}) at ${yr}`
        );
        assert.ok(
          ov.invariants[5].score < parent.invariants[5].score,
          `${overlayTk} Velocity (${ov.invariants[5].score}) must be strictly < parent ${parentTk} (${parent.invariants[5].score}) at ${yr}`
        );
      }
    }

    if (yr === '2020') {
      for (const erc20Tk of ['DAI', 'UNI'] as const) {
        const ov = projectedMap[erc20Tk];
        const eth = projectedMap.ETH;
        assert.ok(ov && eth, `${erc20Tk} and ETH must exist in 2020`);
        assert.ok(ov.totalScore > 1.0 && ov.grade === 'D-', `${erc20Tk} in 2020 must pass E > 0 as D- (${ov.totalScore})`);
        assert.ok(ov.totalScore < eth.totalScore, `${erc20Tk} (${ov.totalScore}) < 2020 ETH (${eth.totalScore})`);
        for (let i = 0; i < 6; i++) {
          assert.ok(
            ov.invariants[i].score <= eth.invariants[i].score,
            `2020 ${erc20Tk} Inv 0${i + 1} (${ov.invariants[i].score}) must not exceed 2020 ETH (${eth.invariants[i].score})`
          );
        }
      }
    }
  }

  // 5. Monotonic non-increasing frontier scores across 1913 -> PRESENT for commodities & 2009 -> PRESENT for BTC
  for (const tk of ['XAU', 'XAG', 'CU'] as const) {
    const seq = commodityTrack[tk];
    for (let i = 1; i < seq.length; i++) {
      assert.ok(
        seq[i] <= seq[i - 1],
        `${tk} score must not increase against advancing frontier: ${seq.join(' -> ')}`
      );
    }
  }
  assert.deepEqual(btcTrack, [6.0, 5.25, 5.0, 4.55, 4.4]);
});

