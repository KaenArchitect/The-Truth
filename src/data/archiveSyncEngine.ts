// ============================================================================
// SHARED ARCHIVE SYNC ENGINE & BUILDER SANDBOX / WHITEPAPER ISOLATION
// ============================================================================
// Pure deterministic functions for synchronizing non-sandbox audits + invariant
// logs across browser localStorage, the Express backend vault, and Firestore,
// while strictly isolating Builder Sandbox & PDF Whitepaper simulations.

import {
  ALIAS_MAP,
  buildCanonicalSingleInvariantEssayParagraph,
  clampSingleInvariantByPhysics,
  deriveGradeFromTotal,
  enforceEnergyArbitrageLawOnAudit,
  formatScore,
  inspectSecretRubricCompliance,
  mergeHistoricalSnapshots,
  sanitizeInvLogsMap,
  stripTrailingDash,
  synchronizeConclusionProseWithBubble,
  type AuditData,
  type ConsensusFamily,
  type GroundingSource,
  type InvariantData,
  type InvariantLogEntry
} from './rubricSpec.ts';
import { getGeniusForensicParagraphs } from './preloadedAudits.ts';
import { isWhitepaperSandboxAudit } from './whitepaperAndFissionAudit.ts';
import { detectInstructionOverrideAttempt } from './inputGuardrails.ts';

export const MAX_ARCHIVE_SYNC_BATCH_SIZE = 250;
export const INVARIANT_IDS = ['01', '02', '03', '04', '05', '06'] as const;

export const VALID_ARCHIVE_CONSENSUS_FAMILIES: readonly ConsensusFamily[] = [
  'BLOCKDAG_POW',
  'LINEAR_POW',
  'PHYSICAL_COMMODITY',
  'ENERGY_ARBITRAGED_POW',
  'CARRIER_SUBORDINATED_OVERLAY',
  'ZERO_JOULE_BFT'
] as const;

export const VALID_ARCHIVE_GRADES = [
  'A+',
  'A',
  'A-',
  'B+',
  'B',
  'B-',
  'C+',
  'C',
  'C-',
  'D+',
  'D',
  'D-',
  'F'
] as const;

export function normalizeArchiveConsensusFamily(
  rawFamily: unknown,
  costFloorScore: number
): ConsensusFamily {
  if (costFloorScore <= 0) return 'ZERO_JOULE_BFT';
  const candidate = String(rawFamily || '').trim() as ConsensusFamily;
  if ((VALID_ARCHIVE_CONSENSUS_FAMILIES as readonly string[]).includes(candidate)) {
    return candidate === 'ZERO_JOULE_BFT' && costFloorScore > 0 ? 'LINEAR_POW' : candidate;
  }
  return 'LINEAR_POW';
}

export function normalizeArchiveGrade(
  rawGrade: unknown,
  totalScore: number,
  costFloorScore: number,
  sovereigntyScore: number
): string {
  const candidate = String(rawGrade || '').trim().toUpperCase();
  if ((VALID_ARCHIVE_GRADES as readonly string[]).includes(candidate)) {
    return candidate;
  }
  return deriveGradeFromTotal(totalScore, costFloorScore, sovereigntyScore);
}

function cleanArchiveText(raw: unknown, maxLen: number, fallback = ''): string {
  const stripped = String(raw ?? '')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .trim();
  const effective = stripped.length > 0 ? stripped : fallback;
  return effective.slice(0, maxLen);
}

export function normalizeArchiveTickerKey(raw: unknown): string {
  const cleaned = String(raw || '')
    .trim()
    .replace(/^\$/, '')
    .toUpperCase()
    .replace(/[^A-Z0-9_-]/g, '')
    .slice(0, 16);
  if (!cleaned) return '';
  if (!cleaned.includes('_') && !cleaned.includes('-') && ALIAS_MAP[cleaned]) {
    return ALIAS_MAP[cleaned].replace(/[^A-Z0-9_-]/g, '').slice(0, 16);
  }
  return cleaned;
}

/**
 * Unconditionally excludes any audit from shared backend/cloud archive sync if:
 *  - explicitSandboxFlag is true, OR
 *  - audit has whitepaperSource (imported PDF whitepapers are ALWAYS forced into Builder Sandbox), OR
 *  - ticker uses the Builder Sandbox whitepaper suffix (`_WP`), OR
 *  - audit ticker is in sandboxTickerSet (and is not a preloaded public benchmark).
 */
export function isSandboxExcludedFromSharedSync(
  audit: AuditData | null | undefined,
  options: {
    sandboxTickerSet?: ReadonlySet<string>;
    preloadedTickerSet?: ReadonlySet<string>;
    explicitSandbox?: boolean;
  } = {}
): boolean {
  if (!audit || typeof audit !== 'object') return true;
  if (options.explicitSandbox === true) return true;
  if (isWhitepaperSandboxAudit(audit)) return true;

  const tk = normalizeArchiveTickerKey(audit.ticker);
  if (!tk) return true;
  if (/_WP\d*$/.test(tk)) return true;

  const rawUpper = String(audit.ticker || '')
    .trim()
    .replace(/^\$/, '')
    .toUpperCase();
  const inSandboxSet =
    Boolean(options.sandboxTickerSet?.has(tk)) ||
    Boolean(options.sandboxTickerSet?.has(rawUpper));

  if (inSandboxSet && !options.preloadedTickerSet?.has(tk)) {
    return true;
  }
  return false;
}

function makeLogDedupeKey(entry: InvariantLogEntry): string {
  const promptNorm = String(entry.userPrompt || '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ');
  const tagNorm = String(entry.verdictTag || '').trim();
  const headNorm = String(entry.headline || '').trim();
  return `${entry.kind}|${tagNorm}|${promptNorm}|${headNorm}`;
}

export function mergeInvariantLogArrays(
  primary: InvariantLogEntry[] | undefined,
  secondary: InvariantLogEntry[] | undefined,
  maxEntries = 10
): InvariantLogEntry[] {
  const seen = new Set<string>();
  const combined: InvariantLogEntry[] = [];
  for (const list of [primary, secondary]) {
    if (!Array.isArray(list)) continue;
    for (const item of list) {
      if (!item || typeof item !== 'object') continue;
      const key = makeLogDedupeKey(item);
      if (seen.has(key)) continue;
      seen.add(key);
      combined.push(item);
      if (combined.length >= maxEntries) return combined;
    }
  }
  return combined;
}

/**
 * Extracts per-invariant ('01'..'06') logs for a single ticker by merging flat
 * `TICKER:01` entries with any embedded `audit.archivedInvLogs['01']`.
 */
export function extractTickerArchivedInvLogs(
  ticker: string,
  flatInvLogs?: Record<string, InvariantLogEntry[]> | null,
  embeddedInvLogs?: Record<string, InvariantLogEntry[]> | null
): Record<string, InvariantLogEntry[]> {
  const tk = normalizeArchiveTickerKey(ticker);
  if (!tk) return {};

  const cleanFlat = flatInvLogs ? sanitizeInvLogsMap(flatInvLogs) : {};
  const cleanEmbedded = embeddedInvLogs ? sanitizeInvLogsMap(embeddedInvLogs) : {};
  const result: Record<string, InvariantLogEntry[]> = {};

  for (const invId of INVARIANT_IDS) {
    const flatArr = cleanFlat[`${tk}:${invId}`];
    const embArr = cleanEmbedded[invId] || cleanEmbedded[`${tk}:${invId}`];
    const merged = mergeInvariantLogArrays(flatArr, embArr, 10);
    if (merged.length > 0) {
      result[invId] = merged;
    }
  }
  return result;
}

/**
 * Expands embedded `audit.archivedInvLogs` across an audits map into flat
 * `Record<'TICKER:01', InvariantLogEntry[]>` for UI state hydration.
 */
export function expandAuditsArchivedLogsToFlatMap(
  auditsMap: Record<string, AuditData>
): Record<string, InvariantLogEntry[]> {
  const out: Record<string, InvariantLogEntry[]> = {};
  Object.entries(auditsMap || {}).forEach(([rawKey, audit]) => {
    if (!audit || typeof audit !== 'object') return;
    const tk = normalizeArchiveTickerKey(audit.ticker || rawKey);
    if (!tk || !audit.archivedInvLogs) return;
    const cleanMap = sanitizeInvLogsMap(audit.archivedInvLogs);
    for (const invId of INVARIANT_IDS) {
      const logs = cleanMap[invId] || cleanMap[`${tk}:${invId}`];
      if (Array.isArray(logs) && logs.length > 0) {
        out[`${tk}:${invId}`] = logs.slice(0, 10);
      }
    }
  });
  return out;
}

export function mergeFlatInvLogsMaps(
  currentLogs: Record<string, InvariantLogEntry[]>,
  incomingLogs: Record<string, InvariantLogEntry[]>
): Record<string, InvariantLogEntry[]> {
  const cleanCurrent = sanitizeInvLogsMap(currentLogs);
  const cleanIncoming = sanitizeInvLogsMap(incomingLogs);
  const allKeys = new Set([...Object.keys(cleanCurrent), ...Object.keys(cleanIncoming)]);
  const out: Record<string, InvariantLogEntry[]> = {};
  allKeys.forEach((key) => {
    const merged = mergeInvariantLogArrays(cleanIncoming[key], cleanCurrent[key], 10);
    if (merged.length > 0) {
      out[key] = merged;
    }
  });
  return out;
}

/**
 * Strips any accidental sandbox/whitepaper metadata from a public archive copy,
 * validates against instruction-override smuggling, preserves clean physics math
 * (< and >), enforces Firestore schema bounds, and attaches deduplicated
 * `archivedInvLogs` + `queryAliases`.
 */
export function prepareAuditForSharedArchive(
  audit: AuditData,
  flatInvLogs?: Record<string, InvariantLogEntry[]> | null,
  extraAliases: string[] = [],
  existingPreloaded?: AuditData
): AuditData | null {
  if (!audit || !Array.isArray(audit.invariants) || audit.invariants.length < 6) {
    return null;
  }
  if (isWhitepaperSandboxAudit(audit)) {
    return null;
  }
  const tk = normalizeArchiveTickerKey(audit.ticker);
  if (!tk) return null;

  const fieldsToScan: string[] = [
    tk,
    audit.name,
    audit.architecture,
    audit.conclusion,
    ...audit.invariants.slice(0, 6).flatMap((inv) => [
      inv?.title || '',
      inv?.shortName || '',
      inv?.telemetry || '',
      inv?.quickSummary || '',
      inv?.paragraph || '',
      inv?.geniusParagraph || '',
      ...(Array.isArray(inv?.receipts) ? inv.receipts : [])
    ])
  ];

  for (const field of fieldsToScan) {
    if (field && detectInstructionOverrideAttempt(field)) {
      return null;
    }
  }

  const cleanedInvariants: InvariantData[] = audit.invariants.slice(0, 6).map((inv, idx) => ({
    ...inv,
    id: cleanArchiveText(inv?.id, 8, INVARIANT_IDS[idx]) as InvariantData['id'],
    shortName: cleanArchiveText(inv?.shortName, 60, `Invariant ${INVARIANT_IDS[idx]}`),
    title: cleanArchiveText(inv?.title, 120, `Invariant ${INVARIANT_IDS[idx]}`),
    score: Math.min(1, Math.max(0, Number(inv?.score) || 0)),
    telemetry: cleanArchiveText(inv?.telemetry, 360, 'Verified telemetry'),
    quickSummary: cleanArchiveText(inv?.quickSummary, 600, cleanArchiveText(inv?.telemetry, 360, 'Verified')),
    paragraph: cleanArchiveText(inv?.paragraph, 2400, 'Evaluated via thermodynamic rubric.'),
    ...(inv?.geniusParagraph
      ? { geniusParagraph: cleanArchiveText(inv.geniusParagraph, 4500) }
      : {}),
    receipts: Array.isArray(inv?.receipts)
      ? inv.receipts
          .slice(0, 8)
          .map((r) => cleanArchiveText(r, 320))
          .filter(Boolean)
      : []
  }));

  const enforced = enforceEnergyArbitrageLawOnAudit({
    ...audit,
    ticker: tk,
    name: cleanArchiveText(audit.name, 120, tk),
    architecture: cleanArchiveText(audit.architecture, 400, 'Audited Protocol'),
    certainty: cleanArchiveText(audit.certainty, 64, 'HIGH CERTAINTY'),
    conclusion: cleanArchiveText(
      audit.conclusion,
      4000,
      'Evaluated via thermodynamic invariants.'
    ),
    invariants: cleanedInvariants
  });

  const sovScore = Number(enforced.invariants[0]?.score ?? 0);
  const costScore = Number(enforced.invariants[1]?.score ?? 0);
  const clampedTotal = Math.min(6, Math.max(0, Number(enforced.totalScore) || 0));
  const normalizedFamily = normalizeArchiveConsensusFamily(enforced.consensusFamily, costScore);
  const normalizedGrade = normalizeArchiveGrade(enforced.grade, clampedTotal, costScore, sovScore);

  const mergedSnapshots = mergeHistoricalSnapshots(
    enforced.historicalSnapshots,
    existingPreloaded?.historicalSnapshots
  );
  const archivedInvLogs = extractTickerArchivedInvLogs(tk, flatInvLogs, audit.archivedInvLogs);

  const aliasList: string[] = [tk];
  const seenAliases = new Set<string>([tk]);
  for (const rawAlias of [
    enforced.name,
    ...(Array.isArray(enforced.queryAliases) ? enforced.queryAliases : []),
    ...extraAliases
  ]) {
    const cleanAlias = String(rawAlias || '')
      .toUpperCase()
      .replace(/[^A-Z0-9_-]/g, '')
      .slice(0, 32);
    if (cleanAlias && !seenAliases.has(cleanAlias)) {
      seenAliases.add(cleanAlias);
      aliasList.push(cleanAlias);
    }
    const alphaNumOnly = cleanAlias.replace(/[^A-Z0-9]/g, '');
    if (alphaNumOnly && !seenAliases.has(alphaNumOnly)) {
      seenAliases.add(alphaNumOnly);
      aliasList.push(alphaNumOnly);
    }
  }

  const rest: AuditData = { ...enforced };
  delete rest.whitepaperSource;

  return {
    ...rest,
    ticker: tk,
    consensusFamily: normalizedFamily,
    grade: normalizedGrade,
    totalScore: clampedTotal,
    invariants: rest.invariants.slice(0, 6),
    queryAliases: aliasList.slice(0, 20),
    isArchived: true,
    archivedAtMs: Math.max(1, Number(audit.archivedAtMs) || Date.now()),
    archivedAtLabel: cleanArchiveText(
      audit.archivedAtLabel,
      64,
      new Date().toLocaleString([], {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      })
    ),
    ...(Object.keys(archivedInvLogs).length > 0 ? { archivedInvLogs } : {}),
    ...(mergedSnapshots && mergedSnapshots.length > 0
      ? { historicalSnapshots: mergedSnapshots.slice(0, 16) }
      : {})
  };
}

/**
 * Determines whether a local non-sandbox audit represents custom or updated state
 * beyond the static deterministic PRELOADED_AUDITS baseline.
 */
export function hasCustomOrUpdatedArchiveState(
  audit: AuditData,
  preloadedBaseline: AuditData | undefined,
  tickerArchivedLogs: Record<string, InvariantLogEntry[]>
): boolean {
  if (!preloadedBaseline) return true;
  if (audit.isCustom) return true;
  if (audit.lastFreshAuditAt) return true;
  if (audit.archivedAtLabel) return true;
  if (Number(audit.archiveRevision) > 0) return true;
  if (Object.keys(tickerArchivedLogs).length > 0) return true;

  const localSnaps = Array.isArray(audit.historicalSnapshots) ? audit.historicalSnapshots.length : 0;
  const baseSnaps = Array.isArray(preloadedBaseline.historicalSnapshots)
    ? preloadedBaseline.historicalSnapshots.length
    : 0;
  if (localSnaps > baseSnaps) return true;

  if (Math.abs((Number(audit.totalScore) || 0) - (Number(preloadedBaseline.totalScore) || 0)) >= 0.01) {
    return true;
  }

  for (let i = 0; i < 6; i++) {
    const locInv = audit.invariants?.[i];
    const baseInv = preloadedBaseline.invariants?.[i];
    if (!locInv || !baseInv) continue;
    if (locInv.lastSingleAuditAt) return true;
    if (Math.abs((Number(locInv.score) || 0) - (Number(baseInv.score) || 0)) >= 0.01) {
      return true;
    }
  }

  return false;
}

export interface FilteredBrowserVaultResult {
  syncableAudits: Record<string, AuditData>;
  syncableFlatInvLogs: Record<string, InvariantLogEntry[]>;
  syncableTickers: string[];
  skippedSandboxTickers: string[];
}

/**
 * Collects all local browser audits eligible for shared cross-visitor backend &
 * Firestore synchronization (e.g., 60+ custom browser audits), strictly excluding
 * Builder Sandbox and PDF whitepaper imports.
 */
export function filterSyncableBrowserAudits(params: {
  localAudits: Record<string, AuditData>;
  flatInvLogs?: Record<string, InvariantLogEntry[]>;
  sandboxTickerSet?: ReadonlySet<string>;
  preloadedAudits?: Record<string, AuditData>;
}): FilteredBrowserVaultResult {
  const preloadedMap = params.preloadedAudits || {};
  const preloadedTickerSet = new Set(Object.keys(preloadedMap));
  const syncableAudits: Record<string, AuditData> = {};
  const syncableFlatInvLogs: Record<string, InvariantLogEntry[]> = {};
  const skippedSandboxSet = new Set<string>();

  Object.entries(params.localAudits || {}).forEach(([rawKey, rawAudit]) => {
    if (!rawAudit || typeof rawAudit !== 'object') return;
    const tk = normalizeArchiveTickerKey(rawAudit.ticker || rawKey);
    if (!tk) return;

    if (
      isSandboxExcludedFromSharedSync(rawAudit, {
        sandboxTickerSet: params.sandboxTickerSet,
        preloadedTickerSet
      })
    ) {
      skippedSandboxSet.add(tk);
      return;
    }

    const tickerLogs = extractTickerArchivedInvLogs(
      tk,
      params.flatInvLogs,
      rawAudit.archivedInvLogs
    );

    if (!hasCustomOrUpdatedArchiveState(rawAudit, preloadedMap[tk], tickerLogs)) {
      return;
    }

    const prepared = prepareAuditForSharedArchive(
      rawAudit,
      params.flatInvLogs,
      [tk],
      preloadedMap[tk]
    );
    if (!prepared) return;

    syncableAudits[tk] = prepared;
    Object.entries(tickerLogs).forEach(([invId, list]) => {
      if (list.length > 0) {
        syncableFlatInvLogs[`${tk}:${invId}`] = list;
      }
    });
  });

  return {
    syncableAudits,
    syncableFlatInvLogs,
    syncableTickers: Object.keys(syncableAudits).sort(),
    skippedSandboxTickers: Array.from(skippedSandboxSet).sort()
  };
}

function hashArchiveProseSignature(audit: AuditData): string {
  const pieces: string[] = [
    String(audit.name || '').trim(),
    stripTrailingDash(audit.conclusion || '')
  ];
  for (let i = 0; i < 6; i++) {
    const inv = audit.invariants?.[i];
    pieces.push(stripTrailingDash(inv?.geniusParagraph || ''));
    pieces.push(stripTrailingDash(inv?.paragraph || ''));
  }
  const joined = pieces.join('\u001F');
  let h = 0x811c9dc5;
  for (let i = 0; i < joined.length; i++) {
    h ^= joined.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0).toString(16).padStart(8, '0');
}

export function computeAuditSyncFingerprint(
  audit: AuditData | null | undefined,
  flatInvLogs?: Record<string, InvariantLogEntry[]> | null
): string {
  if (!audit) return '';
  const tk = normalizeArchiveTickerKey(audit.ticker);
  const invScores = (audit.invariants || [])
    .slice(0, 6)
    .map((inv) => `${inv.id}:${Number(inv.score || 0).toFixed(2)}:${inv.lastSingleAuditAt || ''}`)
    .join(',');
  const snapSig = Array.isArray(audit.historicalSnapshots)
    ? audit.historicalSnapshots
        .map((s) => `${s?.epochId || ''}:${Number(s?.totalScore || 0).toFixed(2)}`)
        .join(',')
    : '';
  const logs = extractTickerArchivedInvLogs(tk, flatInvLogs, audit.archivedInvLogs);
  const logSig = INVARIANT_IDS.map((id) => {
    const arr = logs[id] || [];
    return arr.length > 0 ? `${id}=${arr.length}:${arr[0]?.verdictTag || ''}` : '';
  })
    .filter(Boolean)
    .join(';');
  const proseSig = hashArchiveProseSignature(audit);
  return `${tk}|${audit.grade}|${Number(audit.totalScore || 0).toFixed(2)}|prose:${proseSig}|snaps:${snapSig}|${invScores}|logs:${logSig}`;
}

/**
 * Computes which syncable browser tickers are missing from or have newer/extra data
 * compared to the currently hydrated remote (backend/Firestore) archive.
 */
export function computeUnsyncedBrowserTickers(params: {
  syncableAudits: Record<string, AuditData>;
  remoteAudits: Record<string, AuditData>;
  flatInvLogs?: Record<string, InvariantLogEntry[]>;
}): string[] {
  const unsynced: string[] = [];

  Object.entries(params.syncableAudits || {}).forEach(([tk, localAudit]) => {
    const remote = params.remoteAudits?.[tk];
    if (!remote) {
      unsynced.push(tk);
      return;
    }

    const localFp = computeAuditSyncFingerprint(localAudit, params.flatInvLogs);
    const remoteFp = computeAuditSyncFingerprint(remote, null);
    if (localFp === remoteFp) {
      return;
    }

    const localCompliant = inspectSecretRubricCompliance(localAudit).compliant;
    const remoteCompliant = inspectSecretRubricCompliance(remote).compliant;
    if (localCompliant && !remoteCompliant) {
      unsynced.push(tk);
      return;
    }
    if (!localCompliant && remoteCompliant) {
      return;
    }

    // Check if local has newer timestamp, higher revision, more historical snapshots, or more invariant logs
    const localMs = Number(localAudit.archivedAtMs) || 0;
    const remoteMs = Number(remote.archivedAtMs) || 0;
    const localRev = Number(localAudit.archiveRevision) || 0;
    const remoteRev = Number(remote.archiveRevision) || 0;
    const localSnaps = localAudit.historicalSnapshots?.length || 0;
    const remoteSnaps = remote.historicalSnapshots?.length || 0;

    const localLogsMap = extractTickerArchivedInvLogs(
      tk,
      params.flatInvLogs,
      localAudit.archivedInvLogs
    );
    const remoteLogsMap = extractTickerArchivedInvLogs(tk, null, remote.archivedInvLogs);
    const localLogCount = Object.values(localLogsMap).reduce((s, a) => s + a.length, 0);
    const remoteLogCount = Object.values(remoteLogsMap).reduce((s, a) => s + a.length, 0);

    if (
      localLogCount > remoteLogCount ||
      localSnaps > remoteSnaps ||
      localRev > remoteRev ||
      (localMs > remoteMs && remoteRev === 0)
    ) {
      unsynced.push(tk);
    }
  });

  return unsynced.sort();
}

/**
 * Picks the fresher/richer audit record when merging incoming shared archive records
 * with existing non-sandbox records, merging historical snapshots and invariant logs.
 */
export function mergeTwoSharedAuditRecords(
  existing: AuditData | undefined,
  incoming: AuditData,
  preloadedBaseline?: AuditData
): AuditData {
  if (!existing) {
    const snaps = mergeHistoricalSnapshots(
      incoming.historicalSnapshots,
      preloadedBaseline?.historicalSnapshots
    );
    return enforceEnergyArbitrageLawOnAudit({
      ...incoming,
      isArchived: true,
      ...(snaps && snaps.length > 0 ? { historicalSnapshots: snaps } : {})
    });
  }

  const existingCompliant = inspectSecretRubricCompliance(existing).compliant;
  const incomingCompliant = inspectSecretRubricCompliance(incoming).compliant;

  const existingRev = Number(existing.archiveRevision) || 0;
  const incomingRev = Number(incoming.archiveRevision) || 0;
  const existingMs = Number(existing.archivedAtMs) || 0;
  const incomingMs = Number(incoming.archivedAtMs) || 0;

  const preferIncoming =
    incomingCompliant !== existingCompliant
      ? incomingCompliant
      : incomingRev > existingRev ||
        (incomingRev === existingRev && incomingMs >= existingMs) ||
        (!existing.lastFreshAuditAt && Boolean(incoming.lastFreshAuditAt));

  const winner = preferIncoming ? incoming : existing;
  const runnerUp = preferIncoming ? existing : incoming;

  const mergedSnaps = mergeHistoricalSnapshots(
    mergeHistoricalSnapshots(winner.historicalSnapshots, runnerUp.historicalSnapshots),
    preloadedBaseline?.historicalSnapshots
  );
  const mergedLogs = extractTickerArchivedInvLogs(
    winner.ticker,
    null,
    (() => {
      const out: Record<string, InvariantLogEntry[]> = {};
      for (const invId of INVARIANT_IDS) {
        const m = mergeInvariantLogArrays(
          winner.archivedInvLogs?.[invId],
          runnerUp.archivedInvLogs?.[invId],
          10
        );
        if (m.length > 0) out[invId] = m;
      }
      return out;
    })()
  );

  const aliasSet = new Set(
    [
      winner.ticker,
      ...(winner.queryAliases || []),
      ...(runnerUp.queryAliases || [])
    ]
      .map((s) =>
        String(s || '')
          .toUpperCase()
          .replace(/[^A-Z0-9]/g, '')
      )
      .filter(Boolean)
  );

  const cleanedWinner: AuditData = { ...winner };
  delete cleanedWinner.whitepaperSource;
  const usesSecretTemplate = Boolean(winner.usesSecretTemplate || runnerUp.usesSecretTemplate);

  return enforceEnergyArbitrageLawOnAudit({
    ...cleanedWinner,
    isArchived: true,
    ...(usesSecretTemplate ? { usesSecretTemplate: true } : {}),
    queryAliases: Array.from(aliasSet).slice(0, 20),
    ...(Object.keys(mergedLogs).length > 0 ? { archivedInvLogs: mergedLogs } : {}),
    ...(mergedSnaps && mergedSnaps.length > 0 ? { historicalSnapshots: mergedSnaps } : {})
  });
}

export interface ServerInvariantPatchInput {
  score: number;
  telemetry?: string;
  quickSummary?: string;
  paragraph?: string;
  geniusParagraph?: string;
  receipts?: string[];
  hasGenesisPremineOrVcOrIco?: boolean;
  hasProtocolDevTaxOrKillSwitch?: boolean;
  carrierLayerOneVelocityCap?: number;
}

/**
 * Pure server-side helper so non-sandbox REAUDIT, CHALLENGE, and BREAKDOWN calls
 * on `/api/invariant` immediately update `serverAuditCache` + `archivedInvLogs`
 * for all subsequent visitors (0 API credits on repeat lookups).
 */
export function buildServerUpdatedAuditFromInvariantResult(params: {
  baseAudit: AuditData;
  invId: string;
  patch: ServerInvariantPatchInput | null;
  logEntry: InvariantLogEntry;
  sources?: GroundingSource[];
  sourceLabel?: string;
  maxYear?: number;
  contemporaryVelocityContrast?: string;
  explicitSandbox?: boolean;
}): AuditData | null {
  const { baseAudit, invId, patch, logEntry } = params;
  if (params.explicitSandbox || isWhitepaperSandboxAudit(baseAudit)) {
    return null;
  }
  const tk = normalizeArchiveTickerKey(baseAudit.ticker);
  if (!tk || !Array.isArray(baseAudit.invariants) || baseAudit.invariants.length < 6) {
    return null;
  }
  const invIdx = baseAudit.invariants.findIndex((i) => i.id === invId);
  if (invIdx === -1) return null;

  const existingLogs = extractTickerArchivedInvLogs(tk, null, baseAudit.archivedInvLogs);
  const updatedInvLogs: Record<string, InvariantLogEntry[]> = {
    ...existingLogs,
    [invId]: mergeInvariantLogArrays([logEntry], existingLogs[invId], 10)
  };

  if (!patch) {
    // Log-only update (e.g., REJECTED challenge or BREAKDOWN deep-dive)
    const cleaned: AuditData = { ...baseAudit };
    delete cleaned.whitepaperSource;
    return enforceEnergyArbitrageLawOnAudit({
      ...cleaned,
      ticker: tk,
      isArchived: true,
      archivedAtMs: Date.now(),
      archiveRevision: (Number(baseAudit.archiveRevision) || 0) + 1,
      archivedInvLogs: updatedInvLogs
    });
  }

  const prevInv = baseAudit.invariants[invIdx];
  const prevInvScore = Number(prevInv.score) || 0;
  const prevTotal = Number(baseAudit.totalScore) || 0;

  const clampedScore = clampSingleInvariantByPhysics(baseAudit, invIdx, patch.score, {
    hasGenesisPremineOrVcOrIco: patch.hasGenesisPremineOrVcOrIco,
    hasProtocolDevTaxOrKillSwitch: patch.hasProtocolDevTaxOrKillSwitch,
    carrierLayerOneVelocityCap: patch.carrierLayerOneVelocityCap
  });

  const timeStamp =
    logEntry.timestamp ||
    new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const invDelta = Number((clampedScore - prevInvScore).toFixed(2));

  const cleanedReceipts = Array.isArray(patch.receipts)
    ? patch.receipts
        .map((r) => stripTrailingDash(r))
        .filter((r) => r && r !== '-')
        .slice(0, 4)
    : [];

  const updatedSingleInv: InvariantData = {
    ...prevInv,
    score: clampedScore,
    telemetry: stripTrailingDash(patch.telemetry) || prevInv.telemetry,
    quickSummary: stripTrailingDash(patch.quickSummary) || prevInv.quickSummary,
    paragraph:
      stripTrailingDash(patch.paragraph).length >= 55
        ? stripTrailingDash(patch.paragraph)
        : prevInv.paragraph,
    geniusParagraph:
      stripTrailingDash(patch.geniusParagraph).length >= 220
        ? stripTrailingDash(patch.geniusParagraph)
        : prevInv.geniusParagraph || prevInv.paragraph,
    receipts: cleanedReceipts.length > 0 ? cleanedReceipts : prevInv.receipts,
    lastSingleAuditAt: timeStamp,
    lastSingleAuditSource: params.sourceLabel || '1-Inv Re-Audit',
    singleScoreDelta: invDelta
  };

  let nextInvariants = baseAudit.invariants.map((item, i) =>
    i === invIdx ? updatedSingleInv : item
  );

  const nextSovereignty = Number(nextInvariants[0]?.score ?? 1);
  if (nextSovereignty <= 0 && Number(nextInvariants[1]?.score) > 0) {
    const maxArbFloor = patch.hasGenesisPremineOrVcOrIco === true ? 0.3 : 0.35;
    if (Number(nextInvariants[1].score) > maxArbFloor) {
      nextInvariants[1] = {
        ...nextInvariants[1],
        score: maxArbFloor
      };
    }
  }

  const nextCostFloor = Number(nextInvariants[1]?.score) || 0;
  if (nextCostFloor <= 0) {
    nextInvariants = nextInvariants.map((item) => ({ ...item, score: 0 }));
  }

  const nextTotal = Number(
    nextInvariants.reduce((sum, item) => sum + (Number(item.score) || 0), 0).toFixed(2)
  );
  const nextGrade = deriveGradeFromTotal(nextTotal, nextCostFloor, nextSovereignty);
  const nextFamily =
    nextCostFloor <= 0
      ? 'ZERO_JOULE_BFT'
      : baseAudit.consensusFamily === 'ZERO_JOULE_BFT'
      ? 'LINEAR_POW'
      : baseAudit.consensusFamily;

  const nextScores = nextInvariants.map((item) => Number(item.score) || 0);
  const nextConclusion = synchronizeConclusionProseWithBubble(baseAudit.conclusion || '', {
    ticker: tk,
    name: baseAudit.name,
    certainty: baseAudit.certainty,
    totalScore: nextTotal,
    grade: nextGrade,
    scores: nextScores
  });

  const baseParas = [...getGeniusForensicParagraphs(baseAudit)];
  if (baseParas.length === 6) {
    if (invIdx >= 0 && invIdx <= 5) {
      const targetParaIdx = invIdx === 5 ? 4 : invIdx;
      baseParas[targetParaIdx] = buildCanonicalSingleInvariantEssayParagraph(
        {
          ticker: tk,
          name: baseAudit.name,
          architecture: baseAudit.architecture,
          invariants: nextInvariants,
          usesSecretTemplate: baseAudit.usesSecretTemplate
        },
        invIdx,
        {
          preserveSecretGeniusProse: Boolean(baseAudit.usesSecretTemplate),
          ...(params.maxYear ? { maxYear: params.maxYear } : {}),
          ...(params.contemporaryVelocityContrast
            ? { contemporaryVelocityContrast: params.contemporaryVelocityContrast }
            : {})
        }
      );
    }
    baseParas[5] = synchronizeConclusionProseWithBubble(baseParas[5], {
      ticker: tk,
      name: baseAudit.name,
      certainty: baseAudit.certainty,
      totalScore: nextTotal,
      grade: nextGrade,
      scores: nextScores
    });
  }

  const mergedSources = [...(params.sources || []), ...(baseAudit.freshSources || [])].filter(
    (s, idx, arr) => s && s.uri && arr.findIndex((x) => x.uri === s.uri) === idx
  );

  const cleanedBase: AuditData = { ...baseAudit };
  delete cleanedBase.whitepaperSource;

  return enforceEnergyArbitrageLawOnAudit({
    ...cleanedBase,
    ticker: tk,
    consensusFamily: nextFamily,
    invariants: nextInvariants,
    conclusion: nextConclusion,
    totalScore: nextTotal,
    grade: nextGrade,
    geniusParagraphs: baseParas.length === 6 ? baseParas : baseAudit.geniusParagraphs,
    lastFreshAuditAt: timeStamp,
    scoreDelta: Number((nextTotal - prevTotal).toFixed(2)),
    freshSources: mergedSources.slice(0, 8),
    isArchived: true,
    archivedAtMs: Date.now(),
    archiveRevision: (Number(baseAudit.archiveRevision) || 0) + 1,
    archivedInvLogs: updatedInvLogs
  });
}
