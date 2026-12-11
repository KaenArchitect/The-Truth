/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  Component,
  Fragment,
  Suspense,
  lazy,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ErrorInfo,
  type FormEvent,
  type ReactNode
} from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  BookOpen,
  Check,
  ChevronDown,
  Clock,
  Compass,
  Copy,
  Cpu,
  Database,
  Download,
  ExternalLink,
  FileText,
  Flame,
  FlaskConical,
  Globe,
  Heart,
  Info,
  Layers,
  Lock,
  Pin,
  RefreshCw,
  Scale,
  Scissors,
  Search,
  Send,
  ShieldCheck,
  Sparkles,
  Trash2,
  TrendingUp,
  Unlock,
  Upload,
  X,
  ZoomIn,
  type LucideIcon
} from 'lucide-react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { onSnapshot, query, where } from 'firebase/firestore';
import {
  PRELOADED_AUDITS,
  getGeniusForensicParagraphs,
  getNormieForensicParagraphs
} from './data/preloadedAudits.ts';
import {
  ALIAS_MAP,
  CORE_SCAN_STAGES,
  DEFAULT_SHORT_NAMES,
  DEFAULT_TITLES,
  GRADING_RUBRIC_SPEC,
  ORBIT_ANGLES_DEG,
  buildCanonicalSingleInvariantEssayParagraph,
  buildHistoricalEpochGeniusEssayParagraphs,
  buildHistoricalEpochInvariantProse,
  buildHistoricalEpochNormieEssayParagraphs,
  canonicalizeAuditsCollection,
  clampSingleInvariantByPhysics,
  computeRunningAuditAccent,
  deriveGradeFromTotal,
  enforceEnergyArbitrageLawOnAudit,
  evaluateThermodynamicGate,
  formatEpochScrubberLabel,
  formatScore,
  formatScoreTwoDecimals,
  getGradeAccent,
  getHarmonizedScoreStyle,
  getScoreStyle,
  inspectStreamedAuditProgress,
  isInvariantVoidUnanchored,
  isResponseTextTruncated,
  mergeHistoricalSnapshots,
  resolveCanonicalAssetTicker,
  sanitizeInvLogsMap,
  sortAuditTickersByGrade,
  synchronizeConclusionProseWithBubble,
  stripTrailingDash,
  type AuditData,
  type GroundingSource,
  type HistoricalSnapshot,
  type InvariantData,
  type InvariantLogEntry
} from './data/rubricSpec.ts';
import { PRIMARY_ADMIN_EMAIL } from './data/adminAccess.ts';
import {
  OperationType,
  collection,
  deleteAuditDocumentFromFirestore,
  firebaseAuth,
  firestoreDb,
  getFirebaseIdToken,
  handleFirestoreError,
  isVerifiedAdminUser,
  persistAuditDocumentToFirestore,
  signInWithGoogleArchive,
  signOutArchive,
  testFirestoreConnection
} from './lib/firebase.ts';
import {
  computeUnsyncedBrowserTickers,
  expandAuditsArchivedLogsToFlatMap,
  extractTickerArchivedInvLogs,
  filterSyncableBrowserAudits,
  isSandboxExcludedFromSharedSync,
  mergeFlatInvLogsMaps,
  mergeTwoSharedAuditRecords,
  normalizeArchiveTickerKey,
  prepareAuditForSharedArchive
} from './data/archiveSyncEngine.ts';
import {
  DEFAULT_NUCLEUS_ECHO_D,
  DEFAULT_NUCLEUS_INNER_D,
  DEFAULT_NUCLEUS_MAIN_D,
  DEFAULT_SAT_ECHO_D,
  DEFAULT_SAT_INNER_D,
  DEFAULT_SAT_MAIN_D,
  HarmonicProjectBubble,
  NUCLEUS_LUT_ECHO,
  NUCLEUS_LUT_INNER,
  NUCLEUS_LUT_MAIN,
  PinnedOrbitalNode,
  SAT_LUT_ECHO,
  SAT_LUT_INNER,
  SAT_LUT_MAIN,
  buildFastWavePath,
  computeCollapsedDeltaLinks,
  getConstellationLayout,
  resolveDeltaFlowDirection,
  setGlobalWavePaused,
  subscribeSharedWave
} from './components/OrbitalNodes.tsx';
const WartimeSpliceSimulator = lazy(() =>
  import('./components/WartimeSpliceSimulator.tsx').then((m) => ({
    default: m.WartimeSpliceSimulator
  }))
);
const ThermodynamicGainsModal = lazy(() =>
  import('./components/ThermodynamicGainsModal.tsx').then((m) => ({
    default: m.ThermodynamicGainsModal
  }))
);
import {
  buildBasketSyncedCohortRecord,
  computeCohortAggregateSummary,
  computeCohortLiquidMetricsList,
  formatPctSigned,
  mergeResolvedEntriesIntoCohortRecord,
  preserveCustomCohortEntries,
  resolveTimelineBaselineMode,
  sanitizeGainsCohortRecord,
  type CohortAssetEntry,
  type GainsCohortRecord
} from './data/gainsCohortData.ts';
import { TutorialOverlay } from './components/TutorialOverlay.tsx';
import {
  HeroQuoteFollowThrough,
  HeroQuoteLeadInBubble,
  HeroQuoteTitleText,
  useHeroTruthQuoteReader
} from './components/TruthQuoteBubbles.tsx';
import {
  MOBILE_TUTORIAL_STEPS,
  TUTORIAL_STEPS,
  hasSeenCurrentTutorial,
  markCurrentTutorialSeen,
  buildCleanHomeUrl,
  clampTutorialStepIndex,
  isBottomChromeInAppBrowser,
  type TutorialActionId
} from './data/tutorialSteps.ts';
import { resolvePinOrientationMode } from './data/constellationOrientation.ts';
import {
  DAILY_CHALLENGE_LIMIT,
  DAILY_NEW_FULL_PULL_LIMIT,
  SIGNED_IN_DAILY_CHALLENGE_LIMIT,
  SIGNED_IN_DAILY_NEW_FULL_PULL_LIMIT,
  type QuotaStatus
} from './data/auditQuotaAndScope.ts';
import {
  DOT_CLICKS_TO_FILL,
  DOT_DISCOVERY_TARGET_COUNT,
  DOT_HOLD_ENGAGE_DELAY_MS,
  advanceDotClickCharge,
  computeDotDischargedCharge,
  computeDotHoldProgress,
  formatMysteryCounterValue,
  getDotDiscoveryCount,
  isDotPulseActive,
  isDotPulseUnlocked,
  isMysteryCounterFlashing,
  loadDotDiscoveryState,
  markDotGenesisDiscovered,
  recordDotDiscoveryInteraction,
  saveDotDiscoveryState,
  type DotDiscoveryGameState,
  type DotDiscoveryInteraction
} from './data/dotDiscoveryGame.ts';

const IDLE_LANDING_ACCENT: ReturnType<typeof getGradeAccent> = {
  primary: '#49EACB',
  secondary: '#34D399',
  softBg: 'rgba(73, 234, 203, 0.10)',
  secondarySoftBg: 'rgba(52, 211, 153, 0.10)',
  border: 'rgba(73, 234, 203, 0.32)',
  secondaryBorder: 'rgba(52, 211, 153, 0.28)',
  glow: 'rgba(73, 234, 203, 0.16)',
  secondaryGlow: 'rgba(52, 211, 153, 0.14)',
  gradientCss: 'linear-gradient(135deg, #49EACB 0%, #34D399 100%)',
  textOnAccent: '#041713'
};
import {
  CORE_REFERENCE_TICKERS,
  ECOSYSTEM_OVERLAY_TICKERS,
  classifyAuditQueryForSandbox,
  getAuditProvenance,
  getAuditRevisionAnalysis,
  isSandboxUrlEnabled
} from './data/auditProvenance.ts';
const GenesisThesisModal = lazy(() =>
  import('./components/GenesisThesisModal.tsx').then((m) => ({
    default: m.GenesisThesisModal
  }))
);
import { GeniusSearchWaveRings } from './components/GeniusSearchWaveRings.tsx';
import { AuditChaosWaveRings } from './components/AuditChaosWaveRings.tsx';
import { WhitepaperAuditPanel } from './components/WhitepaperAuditPanel.tsx';
import { GeniusUniverseBackground } from './components/GeniusUniverseBackground.tsx';
import { GlobalTimeMachineSlider } from './components/GlobalTimeMachineSlider.tsx';
import {
  DORMANT_NUCLEUS_ACCENT,
  FISSION_FUSE_DURATION_MS,
  FISSION_GATHER_SUBLINES_STANDARD,
  FISSION_GATHER_SUBLINES_WHITEPAPER,
  FISSION_PREBUBBLE_SIZE_PX,
  UNIFORM_INVARIANT_LOCK_MS,
  UNIFORM_INVARIANT_TICK_MS,
  UNIFORM_INVARIANT_TICKS,
  computeDynamicSingleStageLayout,
  computeUniformInvariantProgressPct,
  filterNonSandboxAudits,
  isWhitepaperSandboxAudit,
  partitionTickersWithSandbox,
  resolveFissionStageGeometry,
  resolveWhitepaperSandboxTicker,
  shouldTransitionFromGatheringToFusing,
  type AuditExecutionPhase,
  type WhitepaperPdfUploadPayload
} from './data/whitepaperAndFissionAudit.ts';
import {
  type GlobalTimelineYear,
  getGlobalTimelineStop,
  parseGlobalTimelineYear,
  projectAuditAtYear,
  projectAuditsCollectionAtYear,
  resolveAssetGenesisYear,
  resolveEarliestTimelineStopForAsset
} from './data/globalTimeMachine.ts';
import {
  attachHistoricalAuditToBaseline,
  getHistoricalAuditHorizon,
  hasDedicatedTimelineCoverage
} from './data/historicalAuditScope.ts';
import { ARCHIVE_PULL_STAGE_MS } from './data/auditChaosWave.ts';
import {
  answerArchiveResearchQuestion,
  buildAgentGainsReference,
  buildAgentOriginThesisReference,
  buildAgentRubricReference,
  buildArchiveComparison,
  findArchivedAudit,
  listArchivedAudits,
  parseDeepLinkSearchParams,
  summarizeArchivedAudit,
  type ArchivedAuditListFilters
} from './data/agentArchiveApi.ts';
import {
  computeCompareSidebarMaxHeightPx,
  computeConstellationScale,
  computeDisplayLayoutMetrics,
  computeSyncBreakdownAvailableWidth,
  computeSyncBreakdownSidebarClearancePx,
  computeSyncInvariantGridLayout,
  isBrowserZoomAtLeast150,
  shouldShowFloatingCornerControls,
  shouldSlideDownLandauerFooter
} from './data/displayScale.ts';
import {
  MAX_AUDIT_SEARCH_CHARS,
  MAX_CHALLENGE_INPUT_CHARS,
  clampSearchBarDraft,
  validateChallengeOrBreakdownInput,
  validateStrictSearchTickerQuery
} from './data/inputGuardrails.ts';

const PRELOADED_TICKER_SET = new Set(Object.keys(PRELOADED_AUDITS));

const INVARIANT_ICONS: Record<string, LucideIcon> = {
  '01': ShieldCheck,
  '02': Flame,
  '03': Clock,
  '04': Globe,
  '05': Cpu,
  '06': Activity
};

const LOCAL_AUDITS_STORAGE_KEY = 'truth_custom_audits_v1';
const SANDBOX_AUDITS_STORAGE_KEY = 'truth_sandbox_audits_v1';
const LOCAL_LOGS_STORAGE_KEY = 'truth_inv_logs_v1';
const LOCAL_QUOTA_CLIENT_ID_KEY = 'truth_quota_client_id_v1';

function getOrCreateClientQuotaId(): string {
  if (typeof window === 'undefined') return 'ssr-client';
  try {
    const existing = window.localStorage.getItem(LOCAL_QUOTA_CLIENT_ID_KEY);
    if (existing && existing.trim().length >= 8) return existing.trim();
    const generated =
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID()
        : `truth-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
    window.localStorage.setItem(LOCAL_QUOTA_CLIENT_ID_KEY, generated);
    return generated;
  } catch {
    return 'ephemeral-client';
  }
}

function VoidUnanchoredBadge({
  testId,
  compact = false
}: {
  testId?: string;
  compact?: boolean;
}) {
  return (
    <span
      data-testid={testId || 'void-unanchored-badge'}
      className={`${
        compact ? 'px-2 py-0.5 text-[10px]' : 'px-2.5 sm:px-3 py-1 text-[10.5px] sm:text-xs'
      } rounded-full font-mono font-bold tracking-wide leading-none inline-flex items-center gap-1 whitespace-nowrap shrink-0 tabular-nums`}
      style={{
        background:
          'linear-gradient(135deg, rgba(239, 68, 68, 0.16) 0%, rgba(245, 158, 11, 0.16) 100%)',
        color: '#FBBF24',
        border: '1px solid rgba(245, 158, 11, 0.44)',
        boxShadow: '0 0 12px rgba(239, 68, 68, 0.12)'
      }}
    >
      <span className="text-[#F87171]">VOID</span>
      <span className="text-[#F59E0B]/75" aria-hidden="true">
        &middot;
      </span>
      <span className="text-[#FBBF24]">E=0 UNANCHORED</span>
    </span>
  );
}

interface ExitingPinEntry {
  ghostId: string;
  auditObj: AuditData;
  x: number;
  y: number;
  nodeScale: number;
}

interface ArchiveToastState {
  text: string;
  tone: 'hit' | 'saved' | 'warn';
}

interface SingleInvBusyState {
  key: string;
  mode: 'REAUDIT' | 'CHALLENGE' | 'BREAKDOWN';
}

interface SingleInvNoticeState {
  type: 'warn' | 'error';
  text: string;
}

interface AuditStreamTracker {
  done: boolean;
  failed: boolean;
  outOfScope: boolean;
  outOfScopeMessage: string | null;
  error: Error | null;
  result: AuditData | null;
  quota: QuotaStatus | null;
  sandbox: boolean;
  cachedHit: boolean;
  firstChunkArrived: boolean;
  serverPhaseDetail: string | null;
  unlockedCount: number;
  colors: Record<number, string>;
  scores: Record<number, number>;
  freshSources: GroundingSource[];
}

interface AuditSseEvent {
  type: 'phase' | 'intel' | 'chunk' | 'done' | 'error';
  phase?: 'GATHERING' | 'GRADING';
  detail?: string;
  sources?: GroundingSource[];
  text?: string;
  audit?: AuditData | null;
  outOfScope?: boolean;
  sandbox?: boolean;
  maxRank?: number;
  detectedRank?: number | null;
  cachedHit?: boolean;
  message?: string;
  quota?: QuotaStatus;
}

interface SingleInvariantPatchPayload {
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

function loadLocalAuditsSnapshot(): Record<string, AuditData> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(LOCAL_AUDITS_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, AuditData>;
    if (!parsed || typeof parsed !== 'object') return {};
    const nonWhitepaperOnly: Record<string, AuditData> = {};
    Object.entries(parsed).forEach(([k, val]) => {
      if (val && !isWhitepaperSandboxAudit(val)) {
        nonWhitepaperOnly[k] = val;
      }
    });
    return canonicalizeAuditsCollection(nonWhitepaperOnly);
  } catch {
    return {};
  }
}

function loadSandboxAuditsSnapshot(): Record<string, AuditData> {
  if (typeof window === 'undefined') return {};
  try {
    const sandboxRaw = window.localStorage.getItem(SANDBOX_AUDITS_STORAGE_KEY);
    const parsedSandbox = sandboxRaw ? (JSON.parse(sandboxRaw) as Record<string, AuditData>) : {};
    const combined: Record<string, AuditData> =
      parsedSandbox && typeof parsedSandbox === 'object' ? { ...parsedSandbox } : {};

    // Also rescue any legacy whitepaper audit that was ever stored in LOCAL_AUDITS_STORAGE_KEY
    const customRaw = window.localStorage.getItem(LOCAL_AUDITS_STORAGE_KEY);
    if (customRaw) {
      const parsedCustom = JSON.parse(customRaw) as Record<string, AuditData>;
      if (parsedCustom && typeof parsedCustom === 'object') {
        Object.entries(parsedCustom).forEach(([k, val]) => {
          if (val && isWhitepaperSandboxAudit(val)) {
            combined[k] = val;
          }
        });
      }
    }
    return canonicalizeAuditsCollection(combined);
  } catch {
    return {};
  }
}

function loadLocalLogsSnapshot(): Record<string, InvariantLogEntry[]> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(LOCAL_LOGS_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    return sanitizeInvLogsMap(parsed);
  } catch {
    return {};
  }
}

function ProvenanceBadgesStrip({
  audit,
  isSandbox,
  compact = false,
  showFreshIntel = false,
  accent
}: {
  audit: AuditData;
  isSandbox: boolean;
  compact?: boolean;
  showFreshIntel?: boolean;
  accent?: ReturnType<typeof getGradeAccent>;
}) {
  const effectiveIsSandbox = isWhitepaperSandboxAudit(audit, isSandbox);
  const prov = getAuditProvenance(audit, {
    preloadedTickers: PRELOADED_TICKER_SET,
    isSandbox: effectiveIsSandbox
  });

  return (
    <div
      className={`flex flex-wrap items-center justify-center gap-1.5 ${
        compact ? 'text-[9.5px]' : 'text-[10px]'
      } font-mono`}
    >
      <span
        tabIndex={0}
        title={prov.methodologyTooltip}
        className={`group relative inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full border cursor-help ${
          prov.isDeterministicReference
            ? 'bg-[#49EACB]/10 text-[#49EACB] border-[#49EACB]/35'
            : 'bg-[#FACC15]/10 text-[#FACC15] border-[#FACC15]/35'
        }`}
      >
        <span
          className="w-1.5 h-1.5 rounded-full shrink-0"
          style={{ backgroundColor: prov.isDeterministicReference ? '#49EACB' : '#FACC15' }}
        />
        <span className="font-semibold">{prov.provenanceBadge}</span>
        <Info className="w-2.5 h-2.5 opacity-75 shrink-0" />
        <span
          role="tooltip"
          className="pointer-events-none opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity duration-150 absolute bottom-full left-1/2 -translate-x-1/2 mb-1.5 z-50 w-64 sm:w-72 p-2.5 rounded-xl bg-[#07080A] border border-white/15 text-[10px] leading-relaxed text-neutral-200 text-left shadow-[0_12px_30px_rgba(0,0,0,0.85)] font-normal"
        >
          {prov.methodologyTooltip}
        </span>
      </span>

      {prov.categoryBadge && (
        <span
          title="Ecosystem application, L2 rollup, channel overlay, or fiat currency overlay."
          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-indigo-500/12 text-indigo-300 border border-indigo-400/35 font-semibold"
        >
          <Layers className="w-2.5 h-2.5 shrink-0" />
          <span>{prov.categoryBadge}</span>
        </span>
      )}

      {audit.whitepaperSource && (
        <span
          data-testid="whitepaper-provenance-badge"
          title={`Simulated as-if-live from PDF Whitepaper "${audit.whitepaperSource.fileName}"${audit.whitepaperSource.sha256Short ? ` (sha256:${audit.whitepaperSource.sha256Short})` : ''} in Builder Sandbox so unreleased protocol designs can be stress-tested before launch.`}
          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#49EACB]/12 text-[#49EACB] border border-[#49EACB]/40 font-semibold"
        >
          <FileText className="w-2.5 h-2.5 shrink-0" />
          <span>PDF Whitepaper • Simulated Live</span>
        </span>
      )}

      {prov.isSandbox && (
        <span
          data-testid="sandbox-provenance-badge"
          title="Builder Sandbox / Local Preview audit stored strictly in browser localStorage and excluded from the public archive & Live Gains cohorts."
          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-500/12 text-amber-300 border border-amber-400/40 font-semibold"
        >
          <FlaskConical className="w-2.5 h-2.5 shrink-0" />
          <span>{audit.whitepaperSource ? 'Builder Sandbox' : 'Sandbox • Local Only'}</span>
        </span>
      )}

      {showFreshIntel && audit.lastFreshAuditAt && accent && (
        <span
          className="color-glide px-2.5 py-0.5 rounded-full inline-flex items-center gap-1 font-semibold"
          style={{
            backgroundColor: accent.secondarySoftBg,
            color: accent.secondary,
            border: `1px solid ${accent.secondaryBorder}`
          }}
        >
          <span>Fresh Intel • {audit.lastFreshAuditAt}</span>
          {audit.scoreDelta !== null && audit.scoreDelta !== undefined && (
            <span className="opacity-85">
              (
              {audit.scoreDelta === 0
                ? 'Δ 0.0'
                : audit.scoreDelta > 0
                ? `+${formatScore(audit.scoreDelta)}`
                : formatScore(audit.scoreDelta)}
              )
            </span>
          )}
        </span>
      )}
    </div>
  );
}

function ThermodynamicAuditApp() {
  const [sandboxTickers, setSandboxTickers] = useState<string[]>(() =>
    Object.keys(loadSandboxAuditsSnapshot())
  );
  const [isSandboxMode, setIsSandboxMode] = useState<boolean>(() =>
    typeof window !== 'undefined' ? isSandboxUrlEnabled(window.location.search) : false
  );
  const [audits, setAudits] = useState<Record<string, AuditData>>(() =>
    canonicalizeAuditsCollection({
      ...PRELOADED_AUDITS,
      ...loadLocalAuditsSnapshot(),
      ...loadSandboxAuditsSnapshot()
    })
  );
  const [activeKey, setActiveKey] = useState<string | null>(null);
  const [searchInput, setSearchInput] = useState('');

  // Mode Toggle: false = Normie Mode (Default), true = Genius Mode (Full 6-Paragraph Forensic Audit)
  const [isGeniusMode, setIsGeniusMode] = useState(false);
  const [timelineYear, setTimelineYear] = useState<GlobalTimelineYear>(() => {
    if (typeof window === 'undefined') return 'PRESENT';
    const params = new URLSearchParams(window.location.search);
    return parseGlobalTimelineYear(params.get('year'));
  });
  const [isRubricOpen, setIsRubricOpen] = useState(false);

  // Shared Persistent Archive & API Credit Shield State
  const [archiveUser, setArchiveUser] = useState<User | null>(null);
  const [authBusy, setAuthBusy] = useState(false);
  const [serverIsAdmin, setServerIsAdmin] = useState(false);
  const [adminActionBusy, setAdminActionBusy] = useState<string | null>(null);
  const isAdminSession = Boolean(archiveUser && (isVerifiedAdminUser(archiveUser) || serverIsAdmin));
  const [archiveStatus, setArchiveStatus] = useState<'CONNECTING' | 'SYNCED' | 'SESSION_ARCHIVE'>(
    firestoreDb ? 'CONNECTING' : 'SESSION_ARCHIVE'
  );
  const [archivedCloudCount, setArchivedCloudCount] = useState(0);
  const [zeroTokenHits, setZeroTokenHits] = useState(0);
  const [dynamicAliases, setDynamicAliases] = useState<Record<string, string>>({});
  const [strictCreditLock, setStrictCreditLock] = useState(false);
  const [dailyQuota, setDailyQuota] = useState<QuotaStatus>({
    limit: DAILY_NEW_FULL_PULL_LIMIT,
    used: 0,
    remaining: DAILY_NEW_FULL_PULL_LIMIT,
    allowed: true,
    dayKey: '',
    resetAtUtc: ''
  });
  const [dailyChallengeQuota, setDailyChallengeQuota] = useState<QuotaStatus>({
    limit: DAILY_CHALLENGE_LIMIT,
    used: 0,
    remaining: DAILY_CHALLENGE_LIMIT,
    allowed: true,
    dayKey: '',
    resetAtUtc: ''
  });
  const [confirmFullReauditKey, setConfirmFullReauditKey] = useState<string | null>(null);
  const [archiveToast, setArchiveToast] = useState<ArchiveToastState | null>(null);
  const [isArchiveModalOpen, setIsArchiveModalOpen] = useState(() => {
    if (typeof window === 'undefined') return false;
    return new URLSearchParams(window.location.search).get('archive') === '1';
  });
  const [remoteBackendAudits, setRemoteBackendAudits] = useState<Record<string, AuditData>>({});
  const [remoteFirestoreAudits, setRemoteFirestoreAudits] = useState<Record<string, AuditData>>({});
  const [backendArchiveReady, setBackendArchiveReady] = useState(false);
  const [firestoreArchiveReady, setFirestoreArchiveReady] = useState(!firestoreDb);
  const [browserSyncBusy, setBrowserSyncBusy] = useState(false);
  const [pullArchiveBusy, setPullArchiveBusy] = useState(false);
  const [browserSyncProgress, setBrowserSyncProgress] = useState<{
    done: number;
    total: number;
  } | null>(null);
  const backendArchiveRevisionRef = useRef(0);
  const remoteBackendCountRef = useRef(0);
  const browserSyncBusyRef = useRef(false);
  const autoSyncedSignatureRef = useRef('');
  const [isGainsModalOpen, setIsGainsModalOpen] = useState(() => {
    if (typeof window === 'undefined') return false;
    return new URLSearchParams(window.location.search).get('gains') === '1';
  });
  const [gainsCohortRecord, setGainsCohortRecord] = useState<GainsCohortRecord | null>(null);
  const [gainsLiveSpots, setGainsLiveSpots] = useState<Record<string, number>>({});
  const [isDonateModalOpen, setIsDonateModalOpen] = useState(false);
  const [isGenesisModalOpen, setIsGenesisModalOpen] = useState(false);
  const [dotDiscoveryState, setDotDiscoveryState] = useState<DotDiscoveryGameState>(() =>
    loadDotDiscoveryState()
  );
  const isDotBeaconPulsing = isDotPulseActive(dotDiscoveryState);
  const isDotUnlocked = isDotPulseUnlocked(dotDiscoveryState);
  const dotDiscoveryCount = getDotDiscoveryCount(dotDiscoveryState);
  const mysteryCounterText = formatMysteryCounterValue(dotDiscoveryState);
  const isMysteryCounterActiveFlash = isMysteryCounterFlashing(dotDiscoveryState);
  const [effectiveDotCharge, setEffectiveDotCharge] = useState(0);
  const [isDotActivelyHeld, setIsDotActivelyHeld] = useState(false);
  const [truthExplosionActive, setTruthExplosionActive] = useState(false);
  const truthDotRafRef = useRef<number | null>(null);
  const truthDotStartRef = useRef<number | null>(null);
  const truthDotBaseChargeRef = useRef(0);
  const truthDotLiveChargeRef = useRef(0);
  const truthDotIdleAnchorRef = useRef<{ charge: number; atMs: number }>({ charge: 0, atMs: 0 });
  const truthDotLastReleaseMsRef = useRef(0);
  const truthDotHoveredRef = useRef(false);
  const truthDotTriggeredRef = useRef(false);
  const truthExplosionTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const searchPillRef = useRef<HTMLDivElement | null>(null);

  const trackDotDiscovery = useCallback((interaction: DotDiscoveryInteraction) => {
    setDotDiscoveryState((prev) => {
      const next = recordDotDiscoveryInteraction(prev, interaction);
      if (next !== prev) {
        saveDotDiscoveryState(next);
      }
      return next;
    });
  }, []);
  const [donateConfig, setDonateConfig] = useState<{
    kasAddress?: string;
    btcAddress?: string;
    ethAddress?: string;
    solAddress?: string;
  }>({});
  const [isTutorialOpen, setIsTutorialOpen] = useState(() => {
    if (typeof window === 'undefined') return false;
    const params = new URLSearchParams(window.location.search);
    if (
      params.get('autostart') === '1' ||
      params.get('gains') === '1' ||
      params.get('archive') === '1'
    ) {
      return false;
    }
    if (parseDeepLinkSearchParams(window.location.search).hasDeepLink) return false;
    const nav = window.navigator;
    if (
      nav?.webdriver === true ||
      /HeadlessChrome|Playwright|Puppeteer|ChatGPT|GPTBot|OAI-SearchBot|ClaudeBot|PerplexityBot/i.test(
        nav?.userAgent || ''
      )
    ) {
      return false;
    }
    return !hasSeenCurrentTutorial(window.localStorage);
  });
  const [tutorialStepIndex, setTutorialStepIndex] = useState(0);
  const [showImportBox, setShowImportBox] = useState(false);
  const [importJsonText, setImportJsonText] = useState('');

  // Orbital Fission & Multi-Bubble Pinning / Constellation Formation State
  const [isArenaHovered, setIsArenaHovered] = useState(false);
  const [pinnedKeys, setPinnedKeys] = useState<string[]>([]);
  const [exitingPins, setExitingPins] = useState<ExitingPinEntry[]>([]);
  const [expandAllOrbits, setExpandAllOrbits] = useState(false);
  const [hoveredPinTicker, setHoveredPinTicker] = useState<string | null>(null);
  const arenaRef = useRef<HTMLDivElement | null>(null);
  const singleStageWrapRef = useRef<HTMLDivElement | null>(null);
  const heroDockRef = useRef<HTMLDivElement | null>(null);
  const searchDockRef = useRef<HTMLFormElement | null>(null);
  const backdropRootRef = useRef<HTMLDivElement | null>(null);
  const constellationMeasureRef = useRef<HTMLDivElement | null>(null);
  const [constellationWrapWidth, setConstellationWrapWidth] = useState(() => {
    if (typeof window === 'undefined') return 1120;
    const iw = window.innerWidth;
    if (iw < 768) return Math.max(280, iw - 24);
    const dm = computeDisplayLayoutMetrics({ width: iw, height: window.innerHeight });
    const reserve = dm.mainHorizontalPadPx ?? (iw >= 1280 ? 290 : iw >= 1024 ? 244 : 196);
    return Math.max(320, iw - reserve * 2);
  });
  const [hoveredInvId, setHoveredInvId] = useState<string | null>(null);
  const [expandedSyncInvId, setExpandedSyncInvId] = useState<string | null>(null);
  const [isScanningPulse, setIsScanningPulse] = useState(false);

  // Modal Sheet State & Card View Tabs ('INVARIANT' | 'ESSAY' | 'WARTIME_SIM')
  const [modalInvId, setModalInvId] = useState<string | null>(null);
  const [modalViewMode, setModalViewMode] = useState<'INVARIANT' | 'ESSAY' | 'WARTIME_SIM'>(
    'INVARIANT'
  );
  const [showScoreConditions, setShowScoreConditions] = useState(false);
  const [selectedEpochIdx, setSelectedEpochIdx] = useState<number | null>(null);
  const isModalOpen = Boolean(modalInvId);
  useEffect(() => {
    setShowScoreConditions(false);
  }, [isModalOpen, activeKey]);
  useEffect(() => {
    setSelectedEpochIdx(null);
  }, [activeKey]);
  const modalBodyRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    if (modalBodyRef.current) {
      modalBodyRef.current.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, [modalInvId, modalViewMode]);
  const upperArenaWrapRef = useRef<HTMLDivElement | null>(null);
  const syncComparisonAnchorRef = useRef<HTMLDivElement | null>(null);
  const syncBarRowRef = useRef<HTMLDivElement | null>(null);
  const passedSidebarRef = useRef<HTMLElement | null>(null);
  const failedSidebarRef = useRef<HTMLElement | null>(null);
  const [syncSidebarClearancePx, setSyncSidebarClearancePx] = useState(0);
  const [compareSidebarMaxHeightPx, setCompareSidebarMaxHeightPx] = useState<number | null>(null);
  const [syncMainClientWidth, setSyncMainClientWidth] = useState<number | null>(null);

  // Clipboard Feedback State
  const [copiedTarget, setCopiedTarget] = useState<string | null>(null);

  // Live Custom Audit State
  const [isAuditing, setIsAuditing] = useState(false);
  const [auditPhase, setAuditPhase] = useState<AuditExecutionPhase>('IDLE');
  const [fissionSubline, setFissionSubline] = useState('');
  const [auditStatusMsg, setAuditStatusMsg] = useState('');
  const [auditError, setAuditError] = useState<string | null>(null);
  const [scanTargetTicker, setScanTargetTicker] = useState('');
  const [scanStepIdx, setScanStepIdx] = useState(0);
  const [scanCodeTick, setScanCodeTick] = useState(0);
  const [scanProgressPct, setScanProgressPct] = useState(0);
  const [resolvedStepColors, setResolvedStepColors] = useState<Record<number, string>>({});
  const [resolvedStepScores, setResolvedStepScores] = useState<Record<number, number>>({});

  // Single-Invariant Interactive Console State (Challenge / More Breakdown / Low-Token 1-Inv Re-Audit)
  const [invPromptInputs, setInvPromptInputs] = useState<Record<string, string>>({});
  const [invLogs, setInvLogs] = useState<Record<string, InvariantLogEntry[]>>(() =>
    loadLocalLogsSnapshot()
  );
  const [singleInvBusy, setSingleInvBusy] = useState<SingleInvBusyState | null>(null);
  const [singleInvNotice, setSingleInvNotice] = useState<SingleInvNoticeState | null>(null);
  const appRootRef = useRef<HTMLDivElement | null>(null);
  const baselineDprRef = useRef<number | null>(null);
  const [viewportMetrics, setViewportMetrics] = useState(() => {
    if (typeof window === 'undefined') {
      return {
        width: 1440,
        height: 900,
        devicePixelRatio: 1,
        visualViewportScale: 1,
        screenWidth: 1440,
        isMacPlatform: false,
        isCoarsePointer: false
      };
    }
    const dpr = window.devicePixelRatio || 1;
    const screenWidth = window.screen?.width || window.innerWidth;
    const isMacPlatform = /Mac|iPhone|iPod|iPad/i.test(
      window.navigator?.platform || window.navigator?.userAgent || ''
    );
    const isCoarsePointer =
      typeof window.matchMedia === 'function'
        ? window.matchMedia('(pointer: coarse)').matches
        : false;
    if (Math.abs(dpr - 1) <= 0.06) {
      baselineDprRef.current = 1;
    } else if (
      !isCoarsePointer &&
      Math.abs(dpr - 2) <= 0.06 &&
      ((isMacPlatform && screenWidth * dpr >= 2500) || (!isMacPlatform && screenWidth * dpr >= 3400))
    ) {
      baselineDprRef.current = 2;
    } else if (isCoarsePointer) {
      baselineDprRef.current = dpr;
    }
    return {
      width: window.innerWidth,
      height: window.innerHeight,
      devicePixelRatio: dpr,
      visualViewportScale: window.visualViewport?.scale || 1,
      screenWidth,
      isMacPlatform,
      isCoarsePointer
    };
  });
  const isMobileViewport = viewportMetrics.width < 768;
  const isZoomed150Plus = isBrowserZoomAtLeast150({
    ...viewportMetrics,
    baselineDpr: baselineDprRef.current
  });
  const stackBasketsBelow = isMobileViewport || isZoomed150Plus;
  const isLgDesktop = viewportMetrics.width >= 1024;
  const isCompactHeight = !isMobileViewport && viewportMetrics.height <= 780;
  const displayMetrics = useMemo(
    () => computeDisplayLayoutMetrics({ ...viewportMetrics, stackBasketsBelow }),
    [viewportMetrics, stackBasketsBelow]
  );
  const pinOrientationMode = resolvePinOrientationMode(viewportMetrics);

  // Live header & bottom-dock measurements so single-stage bubble always gets maximum vertical room
  const headerMeasureRef = useRef<HTMLElement | null>(null);
  const bottomDockMeasureRef = useRef<HTMLDivElement | null>(null);
  const [measuredHeaderHeightPx, setMeasuredHeaderHeightPx] = useState<number | null>(null);
  const [measuredSettledDockHeightPx, setMeasuredSettledDockHeightPx] = useState<number | null>(
    null
  );
  const [measuredActiveDockHeightPx, setMeasuredActiveDockHeightPx] = useState<number | null>(null);

  // Refs for the Grade-Scaled Harmonic Wave Circle Shape (when not hovering)
  const mainWavePathRef = useRef<SVGPathElement | null>(null);
  const echoWavePathRef = useRef<SVGPathElement | null>(null);
  const innerWavePathRef = useRef<SVGPathElement | null>(null);
  const waveStateRef = useRef({ phase: 0, amp: 0 });

  // Refs for the 6 Satellite Invariant Bubbles (energy transfers here when expanded)
  const satMainWaveRefs = useRef<Array<SVGPathElement | null>>([]);
  const satEchoWaveRefs = useRef<Array<SVGPathElement | null>>([]);
  const satInnerWaveRefs = useRef<Array<SVGPathElement | null>>([]);
  const satWaveStatesRef = useRef(
    Array.from({ length: 6 }, (_, i) => ({ phase: i * 1.05, amp: 0 }))
  );

  const isAnyModalOpen = Boolean(
    modalInvId ||
      isRubricOpen ||
      isArchiveModalOpen ||
      isGainsModalOpen ||
      isDonateModalOpen ||
      isGenesisModalOpen
  );

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    let resizeRaf: number | null = null;
    let dprMql: MediaQueryList | null = null;

    const commitViewport = () => {
      resizeRaf = null;
      const nextWidth = window.innerWidth;
      const nextHeight = window.innerHeight;
      const nextDpr = window.devicePixelRatio || 1;
      const nextVvScale = window.visualViewport?.scale || 1;
      const nextScreenWidth = window.screen?.width || nextWidth;
      const isMacPlatform = /Mac|iPhone|iPod|iPad/i.test(
        window.navigator?.platform || window.navigator?.userAgent || ''
      );
      const isCoarsePointer =
        typeof window.matchMedia === 'function'
          ? window.matchMedia('(pointer: coarse)').matches
          : false;

      if (Math.abs(nextDpr - 1) <= 0.06) {
        baselineDprRef.current = 1;
      } else if (
        !isCoarsePointer &&
        Math.abs(nextDpr - 2) <= 0.06 &&
        ((isMacPlatform && nextScreenWidth * nextDpr >= 2500) ||
          (!isMacPlatform && nextScreenWidth * nextDpr >= 3400)) &&
        baselineDprRef.current === null
      ) {
        baselineDprRef.current = 2;
      } else if (isCoarsePointer && baselineDprRef.current === null) {
        baselineDprRef.current = nextDpr;
      }

      setViewportMetrics((prev) =>
        prev.width === nextWidth &&
        prev.height === nextHeight &&
        Math.abs(prev.devicePixelRatio - nextDpr) < 0.005 &&
        Math.abs(prev.visualViewportScale - nextVvScale) < 0.005 &&
        prev.screenWidth === nextScreenWidth &&
        prev.isMacPlatform === isMacPlatform &&
        prev.isCoarsePointer === isCoarsePointer
          ? prev
          : {
              width: nextWidth,
              height: nextHeight,
              devicePixelRatio: nextDpr,
              visualViewportScale: nextVvScale,
              screenWidth: nextScreenWidth,
              isMacPlatform,
              isCoarsePointer
            }
      );
    };

    const armDprListener = () => {
      if (typeof window.matchMedia !== 'function') return;
      if (dprMql) {
        if (dprMql.removeEventListener) {
          dprMql.removeEventListener('change', onDprMediaChange);
        } else {
          dprMql.removeListener(onDprMediaChange);
        }
      }
      dprMql = window.matchMedia(`(resolution: ${window.devicePixelRatio || 1}dppx)`);
      if (dprMql.addEventListener) {
        dprMql.addEventListener('change', onDprMediaChange);
      } else {
        dprMql.addListener(onDprMediaChange);
      }
    };

    const updateViewport = () => {
      if (resizeRaf !== null) return;
      resizeRaf = window.requestAnimationFrame(commitViewport);
    };

    function onDprMediaChange() {
      armDprListener();
      updateViewport();
    }

    commitViewport();
    armDprListener();
    window.addEventListener('resize', updateViewport, { passive: true });
    window.addEventListener('orientationchange', updateViewport, { passive: true });
    const vv = window.visualViewport;
    vv?.addEventListener('resize', updateViewport);
    const orientationMq =
      typeof window.matchMedia === 'function'
        ? window.matchMedia('(orientation: portrait)')
        : null;
    if (orientationMq) {
      if (orientationMq.addEventListener) {
        orientationMq.addEventListener('change', updateViewport);
      } else {
        orientationMq.addListener(updateViewport);
      }
    }
    return () => {
      if (resizeRaf !== null) window.cancelAnimationFrame(resizeRaf);
      window.removeEventListener('resize', updateViewport);
      window.removeEventListener('orientationchange', updateViewport);
      vv?.removeEventListener('resize', updateViewport);
      if (dprMql) {
        if (dprMql.removeEventListener) {
          dprMql.removeEventListener('change', onDprMediaChange);
        } else {
          dprMql.removeListener(onDprMediaChange);
        }
      }
      if (orientationMq) {
        if (orientationMq.removeEventListener) {
          orientationMq.removeEventListener('change', updateViewport);
        } else {
          orientationMq.removeListener(updateViewport);
        }
      }
    };
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const warmTimer = window.setTimeout(() => {
      void import('./components/ThermodynamicGainsModal.tsx');
      void import('./components/GenesisThesisModal.tsx');
    }, 1500);
    return () => window.clearTimeout(warmTimer);
  }, []);

  useEffect(() => {
    setGlobalWavePaused(isAnyModalOpen);
    return () => setGlobalWavePaused(false);
  }, [isAnyModalOpen]);

  // Prevent browser middle-mouse ("click and grab with mouse scroll") autoscroll pan mode
  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const preventMiddleMouseAutoscroll = (e: MouseEvent) => {
      if (e.button !== 1) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable) &&
        document.activeElement === target
      ) {
        return;
      }
      e.preventDefault();
    };
    window.addEventListener('mousedown', preventMiddleMouseAutoscroll, {
      capture: true,
      passive: false
    });
    window.addEventListener('auxclick', preventMiddleMouseAutoscroll, {
      capture: true,
      passive: false
    });
    return () => {
      window.removeEventListener('mousedown', preventMiddleMouseAutoscroll, {
        capture: true
      });
      window.removeEventListener('auxclick', preventMiddleMouseAutoscroll, {
        capture: true
      });
    };
  }, []);

  // Escape key closes open dialogs cleanly
  useEffect(() => {
    if (!isAnyModalOpen) return undefined;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (isGenesisModalOpen) setIsGenesisModalOpen(false);
        else if (isDonateModalOpen) setIsDonateModalOpen(false);
        else if (isGainsModalOpen) setIsGainsModalOpen(false);
        else if (isArchiveModalOpen) setIsArchiveModalOpen(false);
        else if (isRubricOpen) setIsRubricOpen(false);
        else if (modalInvId) setModalInvId(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    isAnyModalOpen,
    isGenesisModalOpen,
    isDonateModalOpen,
    isGainsModalOpen,
    isArchiveModalOpen,
    isRubricOpen,
    modalInvId
  ]);

  useEffect(() => {
    if (isAnyModalOpen && isTutorialOpen) {
      setIsTutorialOpen(false);
    }
  }, [isAnyModalOpen, isTutorialOpen]);

  const displayAudits = useMemo(
    () => projectAuditsCollectionAtYear(audits, timelineYear),
    [audits, timelineYear]
  );
  const sortedTickers = useMemo(() => sortAuditTickersByGrade(displayAudits), [displayAudits]);
  const archiveSortedTickers = useMemo(() => sortAuditTickersByGrade(audits), [audits]);
  const passedTickers = useMemo(
    () =>
      sortedTickers.filter((tk) => {
        const a = displayAudits[tk];
        return a && Number(a.totalScore) > 1.0 && String(a.grade || '').toUpperCase() !== 'F';
      }),
    [sortedTickers, displayAudits]
  );
  const failedTickers = useMemo(
    () =>
      sortedTickers.filter((tk) => {
        const a = displayAudits[tk];
        return a && (Number(a.totalScore) <= 1.0 || String(a.grade || '').toUpperCase() === 'F');
      }),
    [sortedTickers, displayAudits]
  );
  const sandboxTickerSet = useMemo(() => {
    const next = new Set(sandboxTickers);
    for (const [tk, item] of Object.entries(audits)) {
      if (!PRELOADED_AUDITS[tk] && isWhitepaperSandboxAudit(item)) {
        next.add(tk);
      }
    }
    return next;
  }, [sandboxTickers, audits]);

  const {
    coreTickers: corePassedTickers,
    ecosystemTickers: ecosystemPassedTickers,
    sandboxTickers: sandboxPassedTickers
  } = useMemo(
    () =>
      partitionTickersWithSandbox(
        passedTickers,
        displayAudits,
        sandboxTickerSet,
        PRELOADED_TICKER_SET
      ),
    [passedTickers, displayAudits, sandboxTickerSet]
  );
  const {
    coreTickers: coreFailedTickers,
    ecosystemTickers: ecosystemFailedTickers,
    sandboxTickers: sandboxFailedTickers
  } = useMemo(
    () =>
      partitionTickersWithSandbox(
        failedTickers,
        displayAudits,
        sandboxTickerSet,
        PRELOADED_TICKER_SET
      ),
    [failedTickers, displayAudits, sandboxTickerSet]
  );
  const {
    coreTickers: coreDirectoryTickers,
    ecosystemTickers: ecosystemDirectoryTickers,
    sandboxTickers: sandboxDirectoryTickers
  } = useMemo(
    () =>
      partitionTickersWithSandbox(
        archiveSortedTickers,
        audits,
        sandboxTickerSet,
        PRELOADED_TICKER_SET
      ),
    [archiveSortedTickers, audits, sandboxTickerSet]
  );

  const nonSandboxAudits = useMemo(
    () => filterNonSandboxAudits(audits, sandboxTickerSet, PRELOADED_TICKER_SET),
    [audits, sandboxTickerSet]
  );
  const nonSandboxDisplayAudits = useMemo(
    () => filterNonSandboxAudits(displayAudits, sandboxTickerSet, PRELOADED_TICKER_SET),
    [displayAudits, sandboxTickerSet]
  );

  const nonSandboxAuditsRef = useRef(nonSandboxAudits);
  nonSandboxAuditsRef.current = nonSandboxAudits;
  const gainsCohortRecordRef = useRef(gainsCohortRecord);
  gainsCohortRecordRef.current = gainsCohortRecord;
  const isSyncingBasketGainsRef = useRef(false);

  const syncBasketLiveGains = useCallback(async () => {
    if (isSyncingBasketGainsRef.current) return;
    isSyncingBasketGainsRef.current = true;
    try {
      const currentSynced = buildBasketSyncedCohortRecord(
        nonSandboxAuditsRef.current,
        gainsCohortRecordRef.current
      );
      const allItems = [...currentSynced.passed, ...currentSynced.failed];

      const idToken = firebaseAuth?.currentUser?.emailVerified
        ? await getFirebaseIdToken()
        : null;
      const syncHeaders: Record<string, string> = { 'Content-Type': 'application/json' };
      if (idToken) {
        syncHeaders.Authorization = `Bearer ${idToken}`;
      }

      const syncRes = await fetch('/api/gains-cohort/sync', {
        method: 'POST',
        cache: 'no-store',
        headers: syncHeaders,
        body: JSON.stringify({
          extraItems: allItems.map((it) => ({
            ticker: it.ticker,
            name: it.name,
            grade: it.grade,
            auditScore: it.auditScore,
            coinbasePair: it.coinbasePair,
            geckoId: it.geckoId,
            yahooSymbol: it.yahooSymbol
          }))
        })
      });

      if (syncRes.ok) {
        const syncJson = (await syncRes.json()) as {
          record?: Partial<GainsCohortRecord>;
          liveSpotMap?: Record<string, number>;
          extraResolvedEntries?: Record<string, CohortAssetEntry>;
        } | null;
        if (syncJson?.record) {
          const baseRec = sanitizeGainsCohortRecord(syncJson.record);
          const mergedRec = mergeResolvedEntriesIntoCohortRecord(
            baseRec,
            syncJson.extraResolvedEntries
          );
          setGainsCohortRecord((prev) => preserveCustomCohortEntries(mergedRec, prev));
        }
        if (syncJson?.liveSpotMap && Object.keys(syncJson.liveSpotMap).length > 0) {
          setGainsLiveSpots((prev) => ({ ...prev, ...syncJson.liveSpotMap }));
        }
      }
    } catch {
      // Keep canonical snapshot values on transient offline network state
    } finally {
      isSyncingBasketGainsRef.current = false;
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetch('/api/gains-cohort', { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : null))
      .then(
        (
          payload: {
            record?: Partial<GainsCohortRecord>;
            liveSpotMap?: Record<string, number>;
            extraResolvedEntries?: Record<string, CohortAssetEntry>;
          } | null
        ) => {
          if (!active) return;
          let sanitizedServerRecord: GainsCohortRecord | null = null;
          if (payload?.record) {
            sanitizedServerRecord = mergeResolvedEntriesIntoCohortRecord(
              sanitizeGainsCohortRecord(payload.record),
              payload.extraResolvedEntries
            );
            setGainsCohortRecord((prev) =>
              preserveCustomCohortEntries(sanitizedServerRecord!, prev)
            );
          }
          if (payload?.liveSpotMap && Object.keys(payload.liveSpotMap).length > 0) {
            setGainsLiveSpots((prev) => ({ ...prev, ...payload.liveSpotMap }));
          }

          // Only run an extra sync if local audits contain custom tickers missing from server cohort & extra cache
          if (sanitizedServerRecord) {
            const serverTickers = new Set(
              [...sanitizedServerRecord.passed, ...sanitizedServerRecord.failed].map(
                (a) => a.ticker
              )
            );
            const resolvedExtraSet = new Set(Object.keys(payload?.extraResolvedEntries || {}));
            const localSynced = buildBasketSyncedCohortRecord(
              nonSandboxAuditsRef.current,
              sanitizedServerRecord
            );
            const hasUnsyncedCustomTicker = [
              ...localSynced.passed,
              ...localSynced.failed
            ].some(
              (item) =>
                !serverTickers.has(item.ticker) &&
                !resolvedExtraSet.has(item.ticker) &&
                Boolean(item.yahooSymbol || item.geckoId || item.coinbasePair)
            );
            if (hasUnsyncedCustomTicker) {
              void syncBasketLiveGains();
            }
          }
        }
      )
      .catch(() => {});

    return () => {
      active = false;
    };
  }, [syncBasketLiveGains]);

  const auditBasketSyncKey = useMemo(
    () =>
      Object.entries(nonSandboxAudits)
        .map(([k, a]) => `${k}:${a?.grade || ''}:${a?.totalScore ?? ''}`)
        .sort()
        .join('|'),
    [nonSandboxAudits]
  );
  const prevAuditBasketSyncKeyRef = useRef(auditBasketSyncKey);
  useEffect(() => {
    if (prevAuditBasketSyncKeyRef.current === auditBasketSyncKey) return undefined;
    prevAuditBasketSyncKeyRef.current = auditBasketSyncKey;
    const t = window.setTimeout(() => {
      void syncBasketLiveGains();
    }, 120);
    return () => window.clearTimeout(t);
  }, [auditBasketSyncKey, syncBasketLiveGains]);

  const handleCohortSynced = useCallback(
    (record: GainsCohortRecord, spots: Record<string, number>) => {
      setGainsCohortRecord((prev) => preserveCustomCohortEntries(record, prev));
      if (spots && Object.keys(spots).length > 0) {
        setGainsLiveSpots((prev) => ({ ...prev, ...spots }));
      }
    },
    []
  );

  const basketGainsSummary = useMemo(() => {
    const synced = buildBasketSyncedCohortRecord(nonSandboxDisplayAudits, gainsCohortRecord);
    const activeBaselineMode = resolveTimelineBaselineMode(timelineYear, 'ALL_TIME');
    return computeCohortAggregateSummary(
      computeCohortLiquidMetricsList(synced.passed, activeBaselineMode, gainsLiveSpots),
      computeCohortLiquidMetricsList(synced.failed, activeBaselineMode, gainsLiveSpots),
      1000,
      false
    );
  }, [nonSandboxDisplayAudits, timelineYear, gainsCohortRecord, gainsLiveSpots]);

  const flashArchiveToast = (text: string, tone: ArchiveToastState['tone'] = 'hit') => {
    setArchiveToast({ text, tone });
  };

  useEffect(() => {
    if (!archiveToast) return undefined;
    const t = setTimeout(() => setArchiveToast(null), 3600);
    return () => clearTimeout(t);
  }, [archiveToast]);

  // Persist custom/updated audits & sandbox previews separately (debounced off hot animation frames)
  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const timer = window.setTimeout(() => {
      try {
        const customOrUpdated: Record<string, AuditData> = {};
        const sandboxSnapshot: Record<string, AuditData> = {};
        Object.entries(audits).forEach(([k, val]) => {
          if ((sandboxTickerSet.has(k) || isWhitepaperSandboxAudit(val)) && !PRELOADED_AUDITS[k]) {
            sandboxSnapshot[k] = val;
          } else if (
            !isWhitepaperSandboxAudit(val) &&
            (!PRELOADED_AUDITS[k] || val.lastFreshAuditAt || val.archivedAtLabel)
          ) {
            customOrUpdated[k] = val;
          }
        });
        window.localStorage.setItem(LOCAL_AUDITS_STORAGE_KEY, JSON.stringify(customOrUpdated));
        window.localStorage.setItem(SANDBOX_AUDITS_STORAGE_KEY, JSON.stringify(sandboxSnapshot));
      } catch {
        // Ignore storage quota errors
      }
    }, 260);
    return () => window.clearTimeout(timer);
  }, [audits, sandboxTickerSet]);

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const timer = window.setTimeout(() => {
      try {
        window.localStorage.setItem(LOCAL_LOGS_STORAGE_KEY, JSON.stringify(invLogs));
      } catch {
        // Ignore storage quota errors
      }
    }, 260);
    return () => window.clearTimeout(timer);
  }, [invLogs]);

  const syncServerConfigAndQuota = useCallback(async (userOverride?: User | null) => {
    const clientId = getOrCreateClientQuotaId();
    const idToken =
      userOverride === null
        ? null
        : userOverride
        ? await userOverride.getIdToken().catch(() => null)
        : await getFirebaseIdToken();
    const activeUserId = userOverride === null ? null : userOverride?.uid || firebaseAuth?.currentUser?.uid || null;
    try {
      const res = await fetch('/api/config', {
        headers: {
          'x-truth-client-id': clientId,
          ...(activeUserId ? { 'x-truth-user-id': activeUserId } : {}),
          ...(idToken ? { Authorization: `Bearer ${idToken}` } : {})
        }
      });
      if (!res.ok) return;
      const cfg = (await res.json()) as {
        strictCreditLock?: boolean;
        isAdmin?: boolean;
        dailyQuota?: QuotaStatus;
        dailyChallengeQuota?: QuotaStatus;
        donate?: {
          kasAddress?: string;
          btcAddress?: string;
          ethAddress?: string;
          solAddress?: string;
        };
      } | null;
      if (!cfg) return;
      setServerIsAdmin(Boolean(cfg.isAdmin));
      setStrictCreditLock(Boolean(cfg.strictCreditLock));
      if (cfg.dailyQuota) {
        setDailyQuota(cfg.dailyQuota);
      }
      if (cfg.dailyChallengeQuota) {
        setDailyChallengeQuota(cfg.dailyChallengeQuota);
      }
      if (cfg.donate) {
        setDonateConfig(cfg.donate);
      }
    } catch {
      // Ignore transient offline config fetch failure
    }
  }, []);

  // Hydrate shared backend archive (/api/archive) for EVERY visitor (0 API credits)
  const syncSharedBackendArchive = useCallback(
    async (
      forceFull = false,
      forceFirestoreRefresh = false
    ): Promise<Record<string, AuditData>> => {
      try {
        const queryParams = new URLSearchParams();
        if (forceFirestoreRefresh) {
          queryParams.set('refresh', '1');
        } else if (!forceFull && backendArchiveRevisionRef.current > 0) {
          queryParams.set('sinceRevision', String(backendArchiveRevisionRef.current));
          queryParams.set('knownCount', String(remoteBackendCountRef.current));
        }
        const qs = queryParams.toString();
        const res = await fetch(`/api/archive${qs ? `?${qs}` : ''}`, { cache: 'no-store' });
        if (!res.ok) {
          setBackendArchiveReady(true);
          return {};
        }
        const payload = (await res.json()) as {
          ok?: boolean;
          upToDate?: boolean;
          revision?: number;
          audits?: Record<string, AuditData>;
          invLogs?: Record<string, InvariantLogEntry[]>;
          aliases?: Record<string, string>;
        } | null;

        setBackendArchiveReady(true);
        if (!payload) return {};
        if (typeof payload.revision === 'number' && payload.revision > 0) {
          backendArchiveRevisionRef.current = payload.revision;
        }
        if (payload.upToDate || !payload.audits) {
          setArchiveStatus((prev) => (prev === 'CONNECTING' ? 'SYNCED' : prev));
          return {};
        }

        const serverAudits: Record<string, AuditData> = {};
        const serverAliases: Record<string, string> = {
          ...(payload.aliases || {})
        };

        Object.entries(payload.audits).forEach(([tk, item]) => {
          if (
            item &&
            !isWhitepaperSandboxAudit(item) &&
            Array.isArray(item.invariants) &&
            item.invariants.length >= 6
          ) {
            const cleanTk = normalizeArchiveTickerKey(item.ticker || tk);
            if (!cleanTk) return;
            serverAudits[cleanTk] = mergeTwoSharedAuditRecords(
              undefined,
              { ...item, ticker: cleanTk, isArchived: true },
              PRELOADED_AUDITS[cleanTk]
            );
            if (Array.isArray(item.queryAliases)) {
              item.queryAliases.forEach((al) => {
                const norm = String(al || '')
                  .toUpperCase()
                  .replace(/[^A-Z0-9]/g, '');
                if (norm) serverAliases[norm] = cleanTk;
              });
            }
          }
        });

        const incomingLogs = {
          ...expandAuditsArchivedLogsToFlatMap(serverAudits),
          ...(payload.invLogs ? sanitizeInvLogsMap(payload.invLogs) : {})
        };

        setRemoteBackendAudits((prev) => {
          const next = { ...prev, ...serverAudits };
          remoteBackendCountRef.current = Object.keys(next).length;
          return next;
        });
        if (Object.keys(serverAliases).length > 0) {
          setDynamicAliases((prev) => ({ ...prev, ...serverAliases }));
        }
        if (Object.keys(serverAudits).length > 0) {
          setAudits((prev) => {
            const localSandboxSaved = loadSandboxAuditsSnapshot();
            const mergedNext: Record<string, AuditData> = {
              ...PRELOADED_AUDITS,
              ...prev
            };
            Object.entries(serverAudits).forEach(([tk, incomingAudit]) => {
              if (!localSandboxSaved[tk] && !isWhitepaperSandboxAudit(prev[tk])) {
                mergedNext[tk] = mergeTwoSharedAuditRecords(
                  prev[tk],
                  incomingAudit,
                  PRELOADED_AUDITS[tk]
                );
              }
            });
            return canonicalizeAuditsCollection({
              ...mergedNext,
              ...localSandboxSaved
            });
          });
        }
        if (Object.keys(incomingLogs).length > 0) {
          setInvLogs((prev) => mergeFlatInvLogsMaps(prev, incomingLogs));
        }
        setArchiveStatus('SYNCED');
        return serverAudits;
      } catch {
        setBackendArchiveReady(true);
        return {};
      }
    },
    []
  );

  const handleManualPullSharedArchive = useCallback(async () => {
    if (pullArchiveBusy) return;
    setPullArchiveBusy(true);
    try {
      const pulled = await syncSharedBackendArchive(true, true);
      const pulledCount = Object.keys(pulled).length;
      flashArchiveToast(
        pulledCount > 0
          ? `Pulled ${pulledCount} cached audit${pulledCount === 1 ? '' : 's'} from Shared Backend Archive • 0 API Credits Used`
          : 'Shared Backend Archive checked — all cached audits are already loaded in your session',
        'hit'
      );
    } finally {
      setPullArchiveBusy(false);
    }
  }, [pullArchiveBusy, syncSharedBackendArchive]);

  // Hydrate server config (STRICT_CREDIT_LOCK, admin capability, daily quota) and shared backend vault (/api/archive)
  useEffect(() => {
    void syncServerConfigAndQuota(firebaseAuth?.currentUser || undefined);
    void syncSharedBackendArchive(true, true);

    if (typeof document === 'undefined') return undefined;
    const onVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        void syncSharedBackendArchive(false, false);
      }
    };
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => {
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, [syncServerConfigAndQuota, syncSharedBackendArchive]);

  useEffect(() => {
    if (isArchiveModalOpen) {
      void syncSharedBackendArchive(false, true);
    }
  }, [isArchiveModalOpen, syncSharedBackendArchive]);

  // Observe Google Auth state for verified Firestore Cloud Archive writes & admin / daily pull quota
  useEffect(() => {
    if (!firebaseAuth) return undefined;
    const unsub = onAuthStateChanged(firebaseAuth, (u) => {
      setArchiveUser(u);
      if (!u) {
        setServerIsAdmin(false);
        autoSyncedSignatureRef.current = '';
      }
      void syncServerConfigAndQuota(u);
    });
    return () => unsub();
  }, [syncServerConfigAndQuota]);

  // Public 0-Credit Firestore Archive Listener + Reachability Check
  useEffect(() => {
    if (!firestoreDb) {
      setFirestoreArchiveReady(true);
      setArchiveStatus((prev) => (prev === 'CONNECTING' ? 'SESSION_ARCHIVE' : prev));
      return undefined;
    }

    let active = true;
    testFirestoreConnection().then((ok) => {
      if (active && !ok) {
        setFirestoreArchiveReady(true);
        setArchiveStatus((prev) => (prev === 'CONNECTING' ? 'SESSION_ARCHIVE' : prev));
      }
    });

    const archiveColRef = collection(firestoreDb, 'archived_audits');
    const archiveQuery = query(archiveColRef, where('isArchived', '==', true));

    const unsubSnapshot = onSnapshot(
      archiveQuery,
      (snapshot) => {
        const remoteAudits: Record<string, AuditData> = {};
        const remoteLogs: Record<string, InvariantLogEntry[]> = {};
        const remoteAliases: Record<string, string> = {};

        snapshot.forEach((docSnap) => {
          const data = docSnap.data() as Record<string, unknown>;
          if (
            !data ||
            !data.ticker ||
            !Array.isArray(data.invariants) ||
            data.invariants.length < 6
          ) {
            return;
          }
          const tk = normalizeArchiveTickerKey(data.ticker);
          if (!tk) return;

          const candidateRaw = data as unknown as AuditData;
          if (isWhitepaperSandboxAudit(candidateRaw)) {
            return;
          }

          const archivedInvLogs = data.archivedInvLogs as
            | Record<string, InvariantLogEntry[]>
            | undefined;
          const docSources = Array.isArray(data.sources)
            ? (data.sources as GroundingSource[])
            : undefined;

          const mergedRemoteSnaps = mergeHistoricalSnapshots(
            (data.historicalSnapshots as AuditData['historicalSnapshots']) || undefined,
            PRELOADED_AUDITS[tk]?.historicalSnapshots
          );

          const candidateAudit: AuditData = {
            ...candidateRaw,
            ticker: tk,
            freshSources: docSources || (data.freshSources as GroundingSource[] | undefined),
            isArchived: true,
            ...(archivedInvLogs && typeof archivedInvLogs === 'object'
              ? { archivedInvLogs: sanitizeInvLogsMap(archivedInvLogs) }
              : {}),
            ...(mergedRemoteSnaps && mergedRemoteSnaps.length > 0
              ? { historicalSnapshots: mergedRemoteSnaps }
              : {})
          };

          remoteAudits[tk] = enforceEnergyArbitrageLawOnAudit(candidateAudit);

          if (archivedInvLogs && typeof archivedInvLogs === 'object') {
            const cleanedMap = sanitizeInvLogsMap(archivedInvLogs);
            Object.entries(cleanedMap).forEach(([invId, logsArr]) => {
              if (Array.isArray(logsArr) && logsArr.length > 0) {
                remoteLogs[`${tk}:${invId}`] = logsArr;
              }
            });
          }

          if (Array.isArray(data.queryAliases)) {
            data.queryAliases.forEach((al) => {
              const norm = String(al || '')
                .toUpperCase()
                .replace(/[^A-Z0-9]/g, '');
              if (norm) remoteAliases[norm] = tk;
            });
          }
        });

        setRemoteFirestoreAudits(remoteAudits);
        setFirestoreArchiveReady(true);
        setDynamicAliases((prev) => ({ ...prev, ...remoteAliases }));
        setAudits((prev) => {
          const localSandboxSaved = loadSandboxAuditsSnapshot();
          const mergedNext: Record<string, AuditData> = {
            ...PRELOADED_AUDITS,
            ...prev
          };
          Object.entries(remoteAudits).forEach(([tk, incomingAudit]) => {
            if (!localSandboxSaved[tk] && !isWhitepaperSandboxAudit(prev[tk])) {
              mergedNext[tk] = mergeTwoSharedAuditRecords(
                prev[tk],
                incomingAudit,
                PRELOADED_AUDITS[tk]
              );
            }
          });
          return canonicalizeAuditsCollection({
            ...mergedNext,
            ...localSandboxSaved
          });
        });
        if (Object.keys(remoteLogs).length > 0) {
          setInvLogs((prev) => mergeFlatInvLogsMaps(prev, remoteLogs));
        }
        setArchiveStatus('SYNCED');
      },
      (err) => {
        handleFirestoreError(err, OperationType.LIST, 'archived_audits');
        setFirestoreArchiveReady(true);
        setArchiveStatus((prev) => (prev === 'CONNECTING' ? 'SESSION_ARCHIVE' : prev));
      }
    );

    return () => {
      active = false;
      unsubSnapshot();
    };
  }, []);

  useEffect(() => {
    remoteBackendCountRef.current = Object.keys(remoteBackendAudits).length;
    const unionKeys = new Set<string>([
      ...Object.keys(remoteFirestoreAudits),
      ...Object.keys(remoteBackendAudits)
    ]);
    setArchivedCloudCount(unionKeys.size);
  }, [remoteFirestoreAudits, remoteBackendAudits]);

  const browserVaultSyncSummary = useMemo(() => {
    const filtered = filterSyncableBrowserAudits({
      localAudits: audits,
      flatInvLogs: invLogs,
      sandboxTickerSet,
      preloadedAudits: PRELOADED_AUDITS
    });
    const combinedRemote: Record<string, AuditData> = {
      ...remoteBackendAudits,
      ...remoteFirestoreAudits
    };
    const unsyncedTickers = computeUnsyncedBrowserTickers({
      syncableAudits: filtered.syncableAudits,
      remoteAudits: combinedRemote,
      flatInvLogs: invLogs
    });
    const missingOnBackendTickers = computeUnsyncedBrowserTickers({
      syncableAudits: filtered.syncableAudits,
      remoteAudits: remoteBackendAudits,
      flatInvLogs: invLogs
    });
    const missingOnFirestoreTickers = firestoreDb
      ? computeUnsyncedBrowserTickers({
          syncableAudits: filtered.syncableAudits,
          remoteAudits: remoteFirestoreAudits,
          flatInvLogs: invLogs
        })
      : [];
    const pendingTickers = Array.from(
      new Set([...unsyncedTickers, ...missingOnBackendTickers, ...missingOnFirestoreTickers])
    ).sort();
    return {
      ...filtered,
      unsyncedTickers: pendingTickers
    };
  }, [audits, invLogs, sandboxTickerSet, remoteBackendAudits, remoteFirestoreAudits]);

  // Writes an audited or contested asset + its invariant logs into shared backend vault + verified Firestore archive
  const persistAuditToArchive = async (
    auditToSave: AuditData,
    logsStateOverride: Record<string, InvariantLogEntry[]> | null = null,
    extraAliases: string[] = []
  ): Promise<boolean> => {
    if (!auditToSave || !auditToSave.ticker) return false;
    if (
      isSandboxExcludedFromSharedSync(auditToSave, {
        sandboxTickerSet,
        preloadedTickerSet: PRELOADED_TICKER_SET,
        explicitSandbox: isSandboxMode
      })
    ) {
      return false;
    }

    const tk = normalizeArchiveTickerKey(auditToSave.ticker);
    if (!tk) return false;

    const activeLogsSource = logsStateOverride || invLogs;
    const prepared = prepareAuditForSharedArchive(
      auditToSave,
      activeLogsSource,
      extraAliases,
      PRELOADED_AUDITS[tk]
    );
    if (!prepared) return false;

    const archivedInvLogs = extractTickerArchivedInvLogs(
      tk,
      activeLogsSource,
      prepared.archivedInvLogs
    );
    const mergedAliases = prepared.queryAliases || [tk];

    setDynamicAliases((prev) => {
      const next = { ...prev };
      mergedAliases.forEach((al) => {
        next[al] = tk;
      });
      return next;
    });

    let backendSaved = false;
    const idToken = await getFirebaseIdToken();
    if (idToken) {
      try {
        const syncRes = await fetch('/api/archive/sync', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${idToken}`
          },
          body: JSON.stringify({
            audits: { [tk]: prepared },
            invLogs: expandAuditsArchivedLogsToFlatMap({ [tk]: prepared })
          })
        });
        if (syncRes.ok) {
          const syncPayload = (await syncRes.json().catch(() => null)) as {
            revision?: number;
          } | null;
          if (syncPayload?.revision) {
            backendArchiveRevisionRef.current = syncPayload.revision;
          }
          setRemoteBackendAudits((prev) => {
            const next = { ...prev, [tk]: prepared };
            remoteBackendCountRef.current = Object.keys(next).length;
            return next;
          });
          backendSaved = true;
        }
      } catch {
        // Firestore persistence still proceeds below
      }
    }

    const firestoreSaved = await persistAuditDocumentToFirestore(
      prepared,
      archivedInvLogs,
      mergedAliases
    );
    if (firestoreSaved) {
      setRemoteFirestoreAudits((prev) => ({ ...prev, [tk]: prepared }));
    }
    return backendSaved || firestoreSaved;
  };

  // Batch-syncs all non-sandbox browser audits (e.g., 60+ local audits) to Shared Backend + Firestore
  const handleSyncBrowserVaultToBackend = useCallback(
    async (options: { forceAll?: boolean; isAuto?: boolean } = {}) => {
      if (browserSyncBusyRef.current) return;

      const targetTickers = options.forceAll
        ? browserVaultSyncSummary.syncableTickers
        : browserVaultSyncSummary.unsyncedTickers;

      if (targetTickers.length === 0) {
        if (!options.isAuto) {
          await syncSharedBackendArchive(true, true);
          flashArchiveToast(
            `All ${browserVaultSyncSummary.syncableTickers.length} non-sandbox browser audits are synced with the Shared Vault`,
            'hit'
          );
        }
        return;
      }

      let activeUser = firebaseAuth?.currentUser || archiveUser;
      if (!activeUser && !options.isAuto) {
        try {
          setAuthBusy(true);
          const signedIn = await signInWithGoogleArchive();
          if (signedIn) {
            activeUser = signedIn;
            await syncServerConfigAndQuota(signedIn);
          }
        } catch (err) {
          flashArchiveToast(
            err instanceof Error ? err.message : 'Google sign-in cancelled.',
            'warn'
          );
          return;
        } finally {
          setAuthBusy(false);
        }
      }

      if (!activeUser?.emailVerified) {
        if (!options.isAuto) {
          flashArchiveToast(
            'Sign in with a verified Google account to publish browser audits to the shared backend vault.',
            'warn'
          );
        }
        return;
      }

      const idToken = await activeUser.getIdToken().catch(() => null);
      if (!idToken) return;

      browserSyncBusyRef.current = true;
      setBrowserSyncBusy(true);
      setBrowserSyncProgress({ done: 0, total: targetTickers.length });

      try {
        const batchAudits: Record<string, AuditData> = {};
        targetTickers.forEach((tk) => {
          const item = browserVaultSyncSummary.syncableAudits[tk];
          if (item && !isWhitepaperSandboxAudit(item)) {
            batchAudits[tk] = item;
          }
        });

        let backendSyncedCount = 0;
        const backendRes = await fetch('/api/archive/sync', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${idToken}`
          },
          body: JSON.stringify({
            audits: batchAudits,
            invLogs: browserVaultSyncSummary.syncableFlatInvLogs
          })
        });

        if (backendRes.ok) {
          const backendPayload = (await backendRes.json().catch(() => null)) as {
            syncedCount?: number;
            revision?: number;
          } | null;
          backendSyncedCount =
            Number(backendPayload?.syncedCount) || Object.keys(batchAudits).length;
          if (backendPayload?.revision) {
            backendArchiveRevisionRef.current = backendPayload.revision;
          }
          setRemoteBackendAudits((prev) => {
            const next = { ...prev, ...batchAudits };
            remoteBackendCountRef.current = Object.keys(next).length;
            return next;
          });
        } else {
          const errPayload = (await backendRes.json().catch(() => null)) as {
            error?: string;
          } | null;
          if (!options.isAuto) {
            throw new Error(errPayload?.error || `Backend sync failed (HTTP ${backendRes.status}).`);
          }
        }

        // Persist to Firestore Cloud Vault in quota-friendly chunks of 5 (skipping unchanged docs)
        let firestoreSyncedCount = 0;
        let firestoreFailedCount = 0;
        const succeededFirestoreMap: Record<string, AuditData> = {};

        if (firestoreDb) {
          let completed = 0;
          const chunkSize = 5;
          for (let i = 0; i < targetTickers.length; i += chunkSize) {
            const slice = targetTickers.slice(i, i + chunkSize);
            await Promise.all(
              slice.map(async (tk) => {
                const prepared = batchAudits[tk];
                if (!prepared) return;
                const ok = await persistAuditDocumentToFirestore(
                  prepared,
                  prepared.archivedInvLogs || {},
                  prepared.queryAliases || [tk],
                  { skipIfUnchanged: !options.forceAll }
                );
                if (ok) {
                  firestoreSyncedCount++;
                  succeededFirestoreMap[tk] = prepared;
                } else {
                  firestoreFailedCount++;
                }
              })
            );
            completed += slice.length;
            setBrowserSyncProgress({
              done: Math.min(completed, targetTickers.length),
              total: targetTickers.length
            });
          }
          if (Object.keys(succeededFirestoreMap).length > 0) {
            setRemoteFirestoreAudits((prev) => ({ ...prev, ...succeededFirestoreMap }));
          }
        } else {
          setBrowserSyncProgress({ done: targetTickers.length, total: targetTickers.length });
        }

        if (firestoreDb && firestoreFailedCount > 0) {
          autoSyncedSignatureRef.current = '';
          flashArchiveToast(
            `Synced ${backendSyncedCount} to Backend & ${firestoreSyncedCount}/${targetTickers.length} to Cloud Vault (${firestoreFailedCount} pending retry)`,
            'warn'
          );
        } else {
          const syncedTotal = Math.max(
            backendSyncedCount,
            firestoreSyncedCount,
            Object.keys(batchAudits).length
          );
          flashArchiveToast(
            `Synced ${syncedTotal} browser audit${syncedTotal === 1 ? '' : 's'} to Shared Backend & Cloud Vault — 0 API credits for all visitors`,
            'saved'
          );
        }
      } catch (err) {
        autoSyncedSignatureRef.current = '';
        if (!options.isAuto) {
          flashArchiveToast(
            err instanceof Error
              ? err.message
              : 'Failed to sync browser audits to shared backend.',
            'warn'
          );
        }
      } finally {
        browserSyncBusyRef.current = false;
        setBrowserSyncBusy(false);
        setBrowserSyncProgress(null);
      }
    },
    [archiveUser, browserVaultSyncSummary, syncServerConfigAndQuota, syncSharedBackendArchive]
  );

  // Automatically sync unsynced local non-sandbox browser audits (e.g., 60 existing browser audits) once signed in
  useEffect(() => {
    if (!archiveUser?.emailVerified) return undefined;
    if (!backendArchiveReady || !firestoreArchiveReady) return undefined;
    if (browserSyncBusyRef.current || isAuditing) return undefined;
    if (browserVaultSyncSummary.unsyncedTickers.length === 0) return undefined;

    const sig = `${archiveUser.uid}:${browserVaultSyncSummary.unsyncedTickers.join(',')}`;
    if (autoSyncedSignatureRef.current === sig) return undefined;
    autoSyncedSignatureRef.current = sig;

    const timer = window.setTimeout(() => {
      void handleSyncBrowserVaultToBackend({ forceAll: false, isAuto: true });
    }, 350);
    return () => window.clearTimeout(timer);
  }, [
    archiveUser,
    backendArchiveReady,
    firestoreArchiveReady,
    isAuditing,
    browserVaultSyncSummary.unsyncedTickers,
    handleSyncBrowserVaultToBackend
  ]);

  const handleGoogleArchiveAuth = async () => {
    if (authBusy) return;
    setAuthBusy(true);
    try {
      if (archiveUser) {
        await signOutArchive();
        setServerIsAdmin(false);
        await syncServerConfigAndQuota(null);
        flashArchiveToast('Signed out of Cloud Archive Sync (Public Read-Only active)', 'hit');
      } else {
        const signedIn = await signInWithGoogleArchive();
        if (signedIn) {
          setAuditError(null);
          await syncServerConfigAndQuota(signedIn);
          if (isVerifiedAdminUser(signedIn)) {
            flashArchiveToast(
              `Admin Access Active (${signedIn.email}) • Unlimited Pulls Unlocked`,
              'saved'
            );
          } else {
            flashArchiveToast(
              `Google Sync Active (${signedIn.email || 'Verified'}) • ${SIGNED_IN_DAILY_NEW_FULL_PULL_LIMIT} Audits & ${SIGNED_IN_DAILY_CHALLENGE_LIMIT} Challenges/Day Unlocked`,
              'saved'
            );
          }
        }
      }
    } catch (err) {
      flashArchiveToast(
        err instanceof Error ? err.message : 'Google authentication cancelled or blocked.',
        'warn'
      );
    } finally {
      setAuthBusy(false);
    }
  };

  const handleAdminClearQuota = async () => {
    if (!isAdminSession || adminActionBusy) return;
    setAdminActionBusy('clear-quota');
    try {
      const idToken = await getFirebaseIdToken(true);
      if (!idToken) throw new Error('Verified Google Admin session required.');
      const res = await fetch('/api/admin/clear-quota', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${idToken}`
        }
      });
      const payload = (await res.json().catch(() => null)) as {
        dailyQuota?: QuotaStatus;
        dailyChallengeQuota?: QuotaStatus;
        error?: string;
      } | null;
      if (!res.ok) throw new Error(payload?.error || `HTTP ${res.status}`);
      if (payload?.dailyQuota) setDailyQuota(payload.dailyQuota);
      if (payload?.dailyChallengeQuota) setDailyChallengeQuota(payload.dailyChallengeQuota);
      flashArchiveToast('Admin: Daily quota ledger & IP rate limits cleared', 'saved');
    } catch (err) {
      flashArchiveToast(
        err instanceof Error ? err.message : 'Failed to clear server quotas.',
        'warn'
      );
    } finally {
      setAdminActionBusy(null);
    }
  };

  const handleAdminPurgeCache = async () => {
    if (!isAdminSession || adminActionBusy) return;
    setAdminActionBusy('purge-cache');
    try {
      const idToken = await getFirebaseIdToken(true);
      if (!idToken) throw new Error('Verified Google Admin session required.');
      const res = await fetch('/api/admin/purge-cache', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${idToken}`
        }
      });
      const payload = (await res.json().catch(() => null)) as {
        cachedCount?: number;
        error?: string;
      } | null;
      if (!res.ok) throw new Error(payload?.error || `HTTP ${res.status}`);
      flashArchiveToast(
        `Admin: Server vault re-synced (${payload?.cachedCount ?? sortedTickers.length} assets)`,
        'saved'
      );
    } catch (err) {
      flashArchiveToast(
        err instanceof Error ? err.message : 'Failed to re-sync server cache.',
        'warn'
      );
    } finally {
      setAdminActionBusy(null);
    }
  };

  const handleAdminDeleteAudit = async (ticker: string) => {
    if (!isAdminSession || adminActionBusy) return;
    const cleanTk = String(ticker || '')
      .toUpperCase()
      .replace(/[^A-Z0-9_-]/g, '');
    if (!cleanTk) return;

    setAdminActionBusy(`delete:${cleanTk}`);
    try {
      const idToken = await getFirebaseIdToken(true);
      if (!idToken) throw new Error('Verified Google Admin session required.');
      const res = await fetch('/api/admin/delete-audit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${idToken}`
        },
        body: JSON.stringify({ ticker: cleanTk })
      });
      const payload = (await res.json().catch(() => null)) as {
        restoredBaseline?: boolean;
        error?: string;
      } | null;
      if (!res.ok) throw new Error(payload?.error || `HTTP ${res.status}`);

      await deleteAuditDocumentFromFirestore(cleanTk);

      setAudits((prev) => {
        const next = { ...prev };
        if (PRELOADED_AUDITS[cleanTk]) {
          next[cleanTk] = PRELOADED_AUDITS[cleanTk];
        } else {
          delete next[cleanTk];
        }
        return canonicalizeAuditsCollection(next);
      });
      if (!PRELOADED_AUDITS[cleanTk]) {
        setPinnedKeys((prev) => prev.filter((k) => k !== cleanTk));
        setActiveKey((prev) => (prev === cleanTk ? null : prev));
      }
      flashArchiveToast(
        PRELOADED_AUDITS[cleanTk]
          ? `Admin: Reset $${cleanTk} to deterministic baseline`
          : `Admin: Deleted $${cleanTk} from Vault`,
        'saved'
      );
    } catch (err) {
      flashArchiveToast(
        err instanceof Error ? err.message : `Failed to delete $${cleanTk}.`,
        'warn'
      );
    } finally {
      setAdminActionBusy(null);
    }
  };

  const handleDeleteLocalSandboxAudit = (ticker: string) => {
    const cleanTk = String(ticker || '')
      .toUpperCase()
      .replace(/[^A-Z0-9_-]/g, '');
    if (!cleanTk || PRELOADED_AUDITS[cleanTk]) return;

    setSandboxTickers((prev) => prev.filter((k) => k !== cleanTk));
    setAudits((prev) => {
      const next = { ...prev };
      delete next[cleanTk];
      return canonicalizeAuditsCollection(next);
    });
    setPinnedKeys((prev) => prev.filter((k) => k !== cleanTk));
    setActiveKey((prev) => (prev === cleanTk ? null : prev));
    flashArchiveToast(`Removed $${cleanTk} from local Builder Sandbox`, 'warn');
  };

  const handleImportArchiveSnapshot = async () => {
    const raw = importJsonText.trim();
    if (!raw) return;
    try {
      const parsed = JSON.parse(raw) as {
        audits?: Record<string, AuditData>;
        invLogs?: Record<string, InvariantLogEntry[]>;
      } & Record<string, unknown>;
      const mapCandidate =
        parsed.audits && typeof parsed.audits === 'object' ? parsed.audits : parsed;
      const importedAudits: Record<string, AuditData> = {};
      let importedCount = 0;

      Object.entries(mapCandidate).forEach(([k, val]) => {
        const candidate = val as AuditData | undefined;
        if (
          candidate &&
          typeof candidate === 'object' &&
          Array.isArray(candidate.invariants) &&
          candidate.invariants.length === 6
        ) {
          const tk = String(candidate.ticker || k)
            .toUpperCase()
            .replace(/[^A-Z0-9_-]/g, '');
          if (tk) {
            importedAudits[tk] = enforceEnergyArbitrageLawOnAudit({
              ...candidate,
              ticker: tk,
              isArchived: true
            });
            importedCount++;
          }
        }
      });

      if (importedCount === 0) {
        flashArchiveToast('No valid 6-invariant audits found in JSON.', 'warn');
        return;
      }

      const importedPublic: Record<string, AuditData> = {};
      const importedSandboxKeys: string[] = [];
      Object.entries(importedAudits).forEach(([tk, item]) => {
        if (isWhitepaperSandboxAudit(item)) {
          importedSandboxKeys.push(tk);
        } else {
          importedPublic[tk] = item;
        }
      });

      if (importedSandboxKeys.length > 0) {
        setSandboxTickers((prev) => Array.from(new Set([...prev, ...importedSandboxKeys])));
      }
      setAudits((prev) => canonicalizeAuditsCollection({ ...prev, ...importedAudits }));
      const cleanedImportedLogs =
        parsed.invLogs && typeof parsed.invLogs === 'object'
          ? sanitizeInvLogsMap(parsed.invLogs)
          : {};
      const nextLogsMap =
        Object.keys(cleanedImportedLogs).length > 0
          ? mergeFlatInvLogsMaps(invLogs, cleanedImportedLogs)
          : invLogs;
      if (Object.keys(cleanedImportedLogs).length > 0) {
        setInvLogs(nextLogsMap);
      }

      if (archiveUser?.emailVerified && Object.keys(importedPublic).length > 0) {
        const idToken = await getFirebaseIdToken();
        if (idToken) {
          await fetch('/api/archive/sync', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${idToken}`
            },
            body: JSON.stringify({
              audits: importedPublic,
              invLogs: nextLogsMap
            })
          }).catch(() => {});
        }
        if (firestoreDb) {
          for (const tk of Object.keys(importedPublic)) {
            await persistAuditToArchive(importedPublic[tk], nextLogsMap, [tk]);
          }
        }
      }

      setImportJsonText('');
      setShowImportBox(false);
      flashArchiveToast(`Imported & archived ${importedCount} token audits (0 API credits).`, 'saved');
    } catch {
      flashArchiveToast('Invalid JSON snapshot format.', 'warn');
    }
  };

  const validPinnedKeys = useMemo(
    () => pinnedKeys.filter((k) => Boolean(displayAudits[k])),
    [pinnedKeys, displayAudits]
  );
  const hasActiveAudit = Boolean(activeKey && displayAudits[activeKey]);
  const isPinned = Boolean(hasActiveAudit && activeKey && validPinnedKeys.includes(activeKey));
  const stageTickers: string[] = useMemo(() => {
    if (isAuditing) {
      return hasActiveAudit && activeKey ? [activeKey] : [];
    }
    if (validPinnedKeys.length > 0) {
      if (hasActiveAudit && activeKey && !validPinnedKeys.includes(activeKey)) {
        return validPinnedKeys.length < 4
          ? [...validPinnedKeys, activeKey]
          : [...validPinnedKeys.slice(0, 3), activeKey];
      }
      return validPinnedKeys.slice(0, 4);
    }
    return hasActiveAudit && activeKey ? [activeKey] : [];
  }, [isAuditing, hasActiveAudit, activeKey, validPinnedKeys]);
  const isMultiStage = !isAuditing && stageTickers.length > 1;
  const isLandingIdle = !isAuditing && !hasActiveAudit && validPinnedKeys.length === 0;
  const pinnedStageSet = useMemo(
    () => new Set(isMultiStage ? stageTickers : validPinnedKeys),
    [isMultiStage, stageTickers, validPinnedKeys]
  );

  const prevIsLandingIdleRef = useRef(isLandingIdle);
  useEffect(() => {
    if (prevIsLandingIdleRef.current && !isLandingIdle && window.scrollY > 24) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    prevIsLandingIdleRef.current = isLandingIdle;
  }, [isLandingIdle]);

  const prevIsMultiStageRef = useRef(false);
  useEffect(() => {
    if (isMultiStage && !prevIsMultiStageRef.current) {
      setExpandAllOrbits(false);
      setExpandedSyncInvId(null);
      setHoveredInvId(null);
      setHoveredPinTicker(null);
      setIsArenaHovered(false);
    } else if (!isMultiStage && prevIsMultiStageRef.current) {
      setExpandAllOrbits(false);
      if (expandedSyncInvId) {
        setExpandedSyncInvId(null);
      }
      setHoveredInvId(null);
      setHoveredPinTicker(null);
      setIsArenaHovered(false);
    }
    prevIsMultiStageRef.current = isMultiStage;
  }, [isMultiStage, expandedSyncInvId]);

  useEffect(() => {
    if (!isMultiStage) {
      const iw = viewportMetrics.width;
      const reserve = stackBasketsBelow
        ? iw < 768
          ? 12
          : 16
        : displayMetrics.mainHorizontalPadPx ?? (iw >= 1280 ? 290 : iw >= 1024 ? 244 : 196);
      const fallbackW = Math.max(iw < 768 ? 280 : 320, Math.floor(iw - reserve * 2));
      setConstellationWrapWidth((prev) => (prev === fallbackW ? prev : fallbackW));
      return undefined;
    }
    const el = constellationMeasureRef.current;
    if (!el) return undefined;

    let measureRaf: number | null = null;
    const commitWidth = () => {
      measureRaf = null;
      const w = el.getBoundingClientRect().width;
      if (w > 180) {
        const nextW = Math.floor(w);
        setConstellationWrapWidth((prev) => (prev === nextW ? prev : nextW));
      }
    };
    const updateWidth = () => {
      if (measureRaf !== null) return;
      measureRaf = window.requestAnimationFrame(commitWidth);
    };

    commitWidth();
    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(updateWidth);
      ro.observe(el);
      return () => {
        if (measureRaf !== null) window.cancelAnimationFrame(measureRaf);
        ro.disconnect();
      };
    }
    window.addEventListener('resize', updateWidth, { passive: true });
    return () => {
      if (measureRaf !== null) window.cancelAnimationFrame(measureRaf);
      window.removeEventListener('resize', updateWidth);
    };
  }, [
    isMultiStage,
    stageTickers.length,
    stackBasketsBelow,
    viewportMetrics.width,
    displayMetrics.mainHorizontalPadPx
  ]);

  useLayoutEffect(() => {
    if (!isMultiStage || typeof window === 'undefined') {
      setSyncSidebarClearancePx((prev) => (prev === 0 ? prev : 0));
      setCompareSidebarMaxHeightPx((prev) => (prev === null ? prev : null));
      setSyncMainClientWidth(null);
      return undefined;
    }

    let rafId: number | null = null;
    const measureSyncGeometry = () => {
      rafId = null;
      const anchorEl = syncComparisonAnchorRef.current || appRootRef.current;
      if (anchorEl) {
        const measuredW = Math.floor(anchorEl.getBoundingClientRect().width);
        if (measuredW > 200) {
          setSyncMainClientWidth((prev) => (prev === measuredW ? prev : measuredW));
        }
      }

      if (stackBasketsBelow) {
        setSyncSidebarClearancePx((prev) => (prev === 0 ? prev : 0));
        setCompareSidebarMaxHeightPx((prev) => (prev === null ? prev : null));
        return;
      }

      const scrollY = window.scrollY || window.pageYOffset || 0;
      const passedRect = passedSidebarRef.current?.getBoundingClientRect();
      const failedRect = failedSidebarRef.current?.getBoundingClientRect();
      const constellationEl = constellationMeasureRef.current;
      const constellationRect = constellationEl?.getBoundingClientRect();
      const upperArenaRect = upperArenaWrapRef.current?.getBoundingClientRect() || constellationRect;
      const syncRowRect = syncBarRowRef.current?.getBoundingClientRect();

      const sidebarTopDocY = viewportMetrics.width < 1024 ? 152 : 126;
      const targetConstellationH =
        constellationEl && Number(constellationEl.dataset.targetHeight) > 0
          ? Number(constellationEl.dataset.targetHeight)
          : constellationRect?.height || 0;

      const upperArenaBottomDocY =
        constellationRect && targetConstellationH > 0
          ? Math.round(constellationRect.top + scrollY + targetConstellationH)
          : upperArenaRect && upperArenaRect.height > 0
          ? Math.round(upperArenaRect.bottom + scrollY)
          : 0;
      const syncBarHeightPx =
        syncRowRect && syncRowRect.height > 0 ? Math.ceil(syncRowRect.height) : 46;
      const baseGapPx = isCompactHeight ? 10 : 12;

      const nextSidebarMaxH = computeCompareSidebarMaxHeightPx({
        isMultiStage: true,
        stackBasketsBelow,
        viewportWidth: viewportMetrics.width,
        viewportHeight: viewportMetrics.height,
        isCompactHeight,
        upperArenaBottomDocY,
        syncBarHeightPx,
        sidebarTopDocY,
        baseArenaToSyncGapPx: baseGapPx,
        basketToSyncGapPx: 10,
        syncToFooterGapPx: 10
      });
      setCompareSidebarMaxHeightPx((prev) =>
        prev !== null && nextSidebarMaxH !== null && Math.abs(prev - nextSidebarMaxH) <= 1
          ? prev
          : prev === nextSidebarMaxH
          ? prev
          : nextSidebarMaxH
      );

      const passedBottomDocY =
        passedRect && passedRect.height > 0 ? Math.round(passedRect.bottom + scrollY) : 0;
      const failedBottomDocY =
        failedRect && failedRect.height > 0 ? Math.round(failedRect.bottom + scrollY) : 0;
      const rawMaxSidebarBottomDocY = Math.max(passedBottomDocY, failedBottomDocY);
      const effectiveMaxSidebarBottomDocY =
        nextSidebarMaxH && rawMaxSidebarBottomDocY > 0
          ? Math.min(rawMaxSidebarBottomDocY, sidebarTopDocY + nextSidebarMaxH)
          : rawMaxSidebarBottomDocY;

      const nextClearance = computeSyncBreakdownSidebarClearancePx({
        stackBasketsBelow,
        maxSidebarBottomDocY: effectiveMaxSidebarBottomDocY,
        syncBarBottomDocY: upperArenaBottomDocY,
        baseGapPx,
        minSidebarBufferPx: 10
      });
      setSyncSidebarClearancePx((prev) =>
        Math.abs(prev - nextClearance) <= 1 ? prev : nextClearance
      );
    };

    const scheduleMeasure = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(measureSyncGeometry);
    };

    measureSyncGeometry();

    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(scheduleMeasure);
      if (appRootRef.current) ro.observe(appRootRef.current);
      if (syncBarRowRef.current) ro.observe(syncBarRowRef.current);
      window.addEventListener('resize', scheduleMeasure, { passive: true });
      return () => {
        if (rafId !== null) window.cancelAnimationFrame(rafId);
        ro.disconnect();
        window.removeEventListener('resize', scheduleMeasure);
      };
    }

    window.addEventListener('resize', scheduleMeasure, { passive: true });
    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', scheduleMeasure);
    };
  }, [
    isMultiStage,
    isCompactHeight,
    expandAllOrbits,
    expandedSyncInvId,
    pinOrientationMode,
    constellationWrapWidth,
    stageTickers.length,
    stackBasketsBelow,
    viewportMetrics.width,
    viewportMetrics.height,
    timelineYear,
    isGeniusMode,
    passedTickers.length,
    failedTickers.length
  ]);

  const lastLayoutSyncRef = useRef<{
    heroY: number;
    heroWidth: number;
    wrapPt: number;
    wrapMt: number;
  }>({
    heroY: -1,
    heroWidth: -1,
    wrapPt: -1,
    wrapMt: 9999
  });

  useLayoutEffect(() => {
    let queuedSyncRaf: number | null = null;

    const syncForegroundCenterToBackdrop = () => {
      queuedSyncRaf = null;

      // Phase 1: Batch all DOM geometry & computed-style READS before touching .style
      const prev = lastLayoutSyncRef.current;
      const currentWinW = window.innerWidth;
      const docScrollY = window.scrollY || window.pageYOffset || 0;
      const isTouchOrMobile = viewportMetrics.isCoarsePointer || currentWinW < 768;
      const root = backdropRootRef.current;
      const rootRect = root ? root.getBoundingClientRect() : null;
      const backdropCenterY =
        rootRect && rootRect.height > 0 ? rootRect.top + rootRect.height / 2 : window.innerHeight * 0.5;

      const heroEl = heroDockRef.current;
      const searchEl = searchDockRef.current;
      const pillEl = searchPillRef.current || searchEl;
      let nextHeroY: number | null = null;
      let nextHeroWidth = prev.heroWidth;

      if (!isLandingIdle) {
        prev.heroY = -1;
        prev.heroWidth = -1;
      } else if (heroEl && searchEl) {
        const shouldKeepStaticOnTouch =
          isTouchOrMobile && prev.heroY >= 0 && Math.abs(prev.heroWidth - currentWinW) <= 2;

        if (!shouldKeepStaticOnTouch) {
          const m = new DOMMatrixReadOnly(window.getComputedStyle(heroEl).transform);
          const currentTy = Number.isFinite(m.m42) ? m.m42 : 0;
          const heroRect = heroEl.getBoundingClientRect();
          const searchRect = searchEl.getBoundingClientRect();
          if (searchRect.height > 0) {
            const heroTopAtTy0 = heroRect.top + docScrollY - currentTy;
            const minSafeHeroTopDocY = currentWinW >= 768 ? 58 : 16;
            const minSafeHeroY = Math.max(0, minSafeHeroTopDocY - heroTopAtTy0);
            const searchCenterAtTy0 =
              searchRect.top + docScrollY + searchRect.height / 2 - currentTy;
            const desiredSearchCenterY =
              rootRect && rootRect.height > 0
                ? rootRect.top + rootRect.height * 0.55
                : window.innerHeight * 0.55;
            nextHeroY = Math.max(minSafeHeroY, desiredSearchCenterY - searchCenterAtTy0);
            nextHeroWidth = currentWinW;
          }
        }
      }

      const wrapEl = singleStageWrapRef.current;
      const arenaEl = arenaRef.current;
      let nextWrapPt: number | null = null;
      let nextWrapMt: number | null = null;
      if (isLandingIdle || isMultiStage) {
        prev.wrapPt = -1;
        prev.wrapMt = 9999;
      } else if (wrapEl && arenaEl) {
        if (currentWinW < 768) {
          nextWrapPt = 0;
          nextWrapMt = 0;
        } else {
          const wrapStyle = window.getComputedStyle(wrapEl);
          const currentPt = Number.parseFloat(wrapStyle.paddingTop) || 0;
          const currentMt = Number.parseFloat(wrapStyle.marginTop) || 0;
          const wrapTransform = wrapStyle.transform;
          const wrapMatrix =
            wrapTransform && wrapTransform !== 'none' ? new DOMMatrixReadOnly(wrapTransform) : null;
          const currentWrapTy =
            wrapMatrix && Number.isFinite(wrapMatrix.m42) ? wrapMatrix.m42 : 0;

          // Subtract any in-flight heroDockRef CSS transition translateY so frame-0 coordinates
          // match the final resting header position without pulling controls up mid-transition.
          const heroTransform = heroEl ? window.getComputedStyle(heroEl).transform : 'none';
          const heroMatrix =
            heroTransform && heroTransform !== 'none' ? new DOMMatrixReadOnly(heroTransform) : null;
          const currentHeroTy =
            heroMatrix && Number.isFinite(heroMatrix.m42) ? heroMatrix.m42 : 0;

          const arenaBoxEl = (arenaEl.parentElement as HTMLElement | null) || arenaEl;
          const wrapRect = wrapEl.getBoundingClientRect();
          const arenaLayoutHeight = arenaBoxEl.offsetHeight;
          const wrapLayoutHeightWithoutPt = Math.max(0, wrapEl.offsetHeight - currentPt);
          const pillRect = pillEl ? pillEl.getBoundingClientRect() : null;
          const searchClearancePx = isGeniusMode ? (isCompactHeight ? 12 : 20) : 6;
          const minArenaTopDocY =
            pillRect && pillRect.height > 0
              ? pillRect.bottom + docScrollY - currentHeroTy + searchClearancePx
              : 0;
          if (arenaLayoutHeight > 0) {
            const arenaTopBaseDocY = wrapRect.top + docScrollY - currentMt - currentWrapTy;
            const arenaCenterBaseDocY = arenaTopBaseDocY + arenaLayoutHeight / 2;
            const desiredPt = backdropCenterY - arenaCenterBaseDocY;
            const minSafePt = Math.max(0, minArenaTopDocY - arenaTopBaseDocY);
            const wrapBottomBaseDocY = arenaTopBaseDocY + wrapLayoutHeightWithoutPt;
            const persistentFooterReservePx = 62;
            const rawMaxSafePt =
              window.innerHeight - persistentFooterReservePx - wrapBottomBaseDocY;
            nextWrapPt = stackBasketsBelow
              ? minSafePt
              : Math.max(0, Math.min(Math.max(minSafePt, desiredPt), Math.max(0, rawMaxSafePt)));
            nextWrapMt = 0;
          }
        }
      }

      // Phase 2: Commit DOM style WRITES only when values meaningfully change
      if (heroEl && nextHeroY !== null) {
        prev.heroWidth = nextHeroWidth;
        if (Math.abs(nextHeroY - prev.heroY) >= 0.25) {
          prev.heroY = nextHeroY;
          const nextHeroYCss = `${nextHeroY.toFixed(2)}px`;
          heroEl.style.setProperty('--hero-landing-y', nextHeroYCss);
          appRootRef.current?.style.setProperty('--hero-landing-y', nextHeroYCss);
        }
      }
      if (
        wrapEl &&
        nextWrapPt !== null &&
        nextWrapMt !== null &&
        (Math.abs(nextWrapPt - prev.wrapPt) >= 0.25 || Math.abs(nextWrapMt - prev.wrapMt) >= 0.25)
      ) {
        prev.wrapPt = nextWrapPt;
        prev.wrapMt = nextWrapMt;
        wrapEl.style.paddingTop = `${nextWrapPt.toFixed(2)}px`;
        wrapEl.style.marginTop = `${nextWrapMt.toFixed(2)}px`;
      }
    };

    const scheduleSync = () => {
      if (queuedSyncRaf !== null) return;
      queuedSyncRaf = window.requestAnimationFrame(syncForegroundCenterToBackdrop);
    };

    syncForegroundCenterToBackdrop();
    const rafId = window.requestAnimationFrame(syncForegroundCenterToBackdrop);
    const settleTimer = window.setTimeout(scheduleSync, 420);
    const postEnterTimer = window.setTimeout(scheduleSync, 540);
    const postTransitionTimer = window.setTimeout(scheduleSync, 780);
    const heroElForTransition = heroDockRef.current;
    const onHeroTransitionEnd = (e: TransitionEvent) => {
      if (e.propertyName === 'transform') scheduleSync();
    };
    heroElForTransition?.addEventListener('transitionend', onHeroTransitionEnd);
    window.addEventListener('resize', scheduleSync, { passive: true });

    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(scheduleSync);
      if (document.body) ro.observe(document.body);
    }

    return () => {
      window.cancelAnimationFrame(rafId);
      if (queuedSyncRaf !== null) window.cancelAnimationFrame(queuedSyncRaf);
      window.clearTimeout(settleTimer);
      window.clearTimeout(postEnterTimer);
      window.clearTimeout(postTransitionTimer);
      heroElForTransition?.removeEventListener('transitionend', onHeroTransitionEnd);
      window.removeEventListener('resize', scheduleSync);
      if (ro) ro.disconnect();
    };
  }, [
    isLandingIdle,
    isMultiStage,
    hasActiveAudit,
    isAuditing,
    isMobileViewport,
    stackBasketsBelow,
    isCompactHeight,
    isGeniusMode,
    viewportMetrics.width,
    viewportMetrics.height,
    displayMetrics.stageSizePx,
    activeKey,
    timelineYear
  ]);

  const currentAudit =
    hasActiveAudit && activeKey
      ? displayAudits[activeKey]
      : displayAudits.KAS || displayAudits.BTC || audits.KAS;
  const baseAccent = hasActiveAudit
    ? getGradeAccent(currentAudit.grade)
    : IDLE_LANDING_ACCENT;
  const activeScanStage = CORE_SCAN_STAGES[scanStepIdx] || CORE_SCAN_STAGES[0];
  const runningAuditState = isAuditing ? computeRunningAuditAccent(resolvedStepScores) : null;
  const accent = isAuditing
    ? auditPhase === 'GATHERING'
      ? DORMANT_NUCLEUS_ACCENT
      : runningAuditState
      ? runningAuditState.accent
      : baseAccent
    : baseAccent;

  const activeTutorialSteps = isMobileViewport ? MOBILE_TUTORIAL_STEPS : TUTORIAL_STEPS;
  const activeTutorialStep =
    activeTutorialSteps[clampTutorialStepIndex(tutorialStepIndex, activeTutorialSteps.length)];

  const isSplitOpen =
    !isAuditing &&
    hasActiveAudit &&
    (isArenaHovered ||
      Boolean(hoveredInvId) ||
      Boolean(modalInvId) ||
      (isTutorialOpen && activeTutorialStep?.targetId === 'center-arena'));

  const activeHoveredInvariant =
    currentAudit.invariants.find((i) => i.id === hoveredInvId) || null;
  const activeModalInvariant =
    currentAudit.invariants.find((i) => i.id === modalInvId) || currentAudit.invariants[0];

  useEffect(() => {
    if (typeof window === 'undefined' || typeof ResizeObserver === 'undefined') return undefined;
    const headerEl = headerMeasureRef.current;
    const dockEl = bottomDockMeasureRef.current;

    const syncHeights = () => {
      if (headerEl) {
        const h = Math.round(headerEl.getBoundingClientRect().height);
        if (h > 40) {
          setMeasuredHeaderHeightPx((prev) => (prev !== null && Math.abs(prev - h) < 2 ? prev : h));
        }
      }
      if (dockEl) {
        const d = Math.round(dockEl.getBoundingClientRect().height);
        if (d > 20) {
          setMeasuredActiveDockHeightPx((prev) =>
            prev !== null && Math.abs(prev - d) < 2 ? prev : d
          );
          if (!isAuditing && !activeHoveredInvariant) {
            setMeasuredSettledDockHeightPx((prev) =>
              prev !== null && Math.abs(prev - d) < 2 ? prev : d
            );
          }
        }
      }
    };

    syncHeights();
    const ro = new ResizeObserver(() => syncHeights());
    if (headerEl) ro.observe(headerEl);
    if (dockEl) ro.observe(dockEl);
    return () => ro.disconnect();
  }, [isLandingIdle, isMultiStage, isAuditing, activeHoveredInvariant, currentAudit.ticker]);
  const currentGeniusParagraphs = useMemo(
    () => getGeniusForensicParagraphs(currentAudit),
    [currentAudit]
  );
  const currentNormieParagraphs = useMemo(
    () => getNormieForensicParagraphs(currentAudit),
    [currentAudit]
  );

  const liveCostFloorScore = Number(currentAudit.invariants?.[1]?.score ?? 0);
  const rawHistoricalSnapshots = useMemo(
    () =>
      mergeHistoricalSnapshots(
        currentAudit.historicalSnapshots,
        PRELOADED_AUDITS[currentAudit.ticker]?.historicalSnapshots
      ),
    [currentAudit.historicalSnapshots, currentAudit.ticker]
  );

  const evaluatedSnapshots = useMemo<HistoricalSnapshot[]>(
    () =>
      Array.isArray(rawHistoricalSnapshots) && rawHistoricalSnapshots.length > 0
        ? rawHistoricalSnapshots.map((snap) => evaluateThermodynamicGate(snap))
        : [],
    [rawHistoricalSnapshots]
  );

  const hasEpochTimeMachine =
    timelineYear === 'PRESENT' &&
    evaluatedSnapshots.length >= 2 &&
    (!currentAudit.auditedAtTimelineYear || currentAudit.auditedAtTimelineYear === 'PRESENT');
  const effectiveEpochIdx = hasEpochTimeMachine
    ? selectedEpochIdx !== null &&
      selectedEpochIdx >= 0 &&
      selectedEpochIdx < evaluatedSnapshots.length
      ? selectedEpochIdx
      : evaluatedSnapshots.length - 1
    : -1;
  const activeEpochSnapshot: HistoricalSnapshot | null =
    hasEpochTimeMachine && effectiveEpochIdx >= 0 ? evaluatedSnapshots[effectiveEpochIdx] : null;
  const isFinalLiveEpoch =
    !hasEpochTimeMachine || effectiveEpochIdx === evaluatedSnapshots.length - 1;

  const scorecardGrade =
    !isFinalLiveEpoch && activeEpochSnapshot
      ? activeEpochSnapshot.terminalGrade
      : currentAudit.grade;
  const scorecardTotalScore =
    !isFinalLiveEpoch && activeEpochSnapshot
      ? activeEpochSnapshot.totalScore
      : currentAudit.totalScore;
  const scorecardAccent = getGradeAccent(scorecardGrade);
  const scorecardCostFloorScore =
    !isFinalLiveEpoch && activeEpochSnapshot
      ? activeEpochSnapshot.invariants['02']?.score ?? 0
      : liveCostFloorScore;

  const scorecardRows = useMemo(
    () =>
      currentAudit.invariants.map((baseInv, idx) => {
        const id = baseInv.id || `0${idx + 1}`;
        const snapInv = activeEpochSnapshot?.invariants?.[id];
        const useHistoricalSnap = !isFinalLiveEpoch && Boolean(snapInv);
        const rawScore = useHistoricalSnap && snapInv ? snapInv.score : baseInv.score;
        const numericScore =
          typeof rawScore === 'number' && Number.isFinite(rawScore) ? rawScore : 0;
        const status = useHistoricalSnap
          ? snapInv?.status || baseInv.status || 'ACTIVE'
          : baseInv.status || snapInv?.status || 'ACTIVE';
        const isVoid = isInvariantVoidUnanchored(id, scorecardCostFloorScore, rawScore, status);
        return {
          id,
          shortName: baseInv.shortName,
          label:
            useHistoricalSnap && snapInv?.label
              ? snapInv.label
              : baseInv.title || DEFAULT_TITLES[idx] || baseInv.shortName,
          title: baseInv.title || snapInv?.label || DEFAULT_TITLES[idx] || baseInv.shortName,
          rawScore,
          numericScore,
          status,
          isVoid,
          frontierReference: useHistoricalSnap
            ? snapInv?.frontierReference
            : baseInv.frontierReference || snapInv?.frontierReference,
          telemetry:
            useHistoricalSnap && snapInv
              ? snapInv.telemetry
              : baseInv.telemetry || snapInv?.telemetry || '',
          baseInv
        };
      }),
    [currentAudit.invariants, activeEpochSnapshot, isFinalLiveEpoch, scorecardCostFloorScore]
  );

  const activeScorecardRow =
    scorecardRows.find((r) => r.id === activeModalInvariant.id) || scorecardRows[0];

  const showFloatingCornerControls = shouldShowFloatingCornerControls({
    isAnyModalOpen,
    isTutorialOpen,
    isLandingIdle,
    isMultiStage,
    isAuditing,
    hasActiveHoveredInvariant: Boolean(activeHoveredInvariant)
  });

  const isLandauerFooterSlidDown = shouldSlideDownLandauerFooter({
    stackBasketsBelow,
    isLandingIdle,
    isMultiStage,
    isAuditing,
    hasActiveHoveredInvariant: Boolean(activeHoveredInvariant)
  });

  const heroQuoteReader = useHeroTruthQuoteReader(
    isLandingIdle && !isAnyModalOpen && !isTutorialOpen
  );

  // Drives the harmonic wave perimeter (+25% amplitude upgrade) on the center nucleus when collapsed,
  // and transfers that wave energy into the 6 invariant bubbles when expanded (isSplitOpen).
  // Any 0.0 score (Grade F or 0.0 invariant) remains completely flat (amplitude = 0).
  useEffect(() => {
    if ((!hasActiveAudit && !isAuditing) || isMultiStage) return undefined;
    const rawScore = Math.max(0, Math.min(6, Number(currentAudit?.totalScore) || 0));
    const isZeroFlat = rawScore === 0;

    // +25% harmonic wave amplitude upgrade (1.25x crest multiplier); E=0 remains flatlined (0)
    const targetCenterAmp =
      isSplitOpen || isAuditing || isZeroFlat
        ? 0
        : 1.25 * (3.5 + Math.pow(rawScore / 6.0, 1.12) * 14.5);

    const invList = currentAudit?.invariants || [];
    const targetSatAmps = Array.from({ length: 6 }, (_, idx) => {
      const invScore = Math.max(0, Math.min(1, Number(invList[idx]?.score) || 0));
      if (!isSplitOpen || isAuditing || invScore <= 0) return 0;
      return 1.25 * (1.8 + Math.pow(invScore, 1.12) * 6.8);
    });

    let centerSettledZero = false;
    const satSettledZero = [false, false, false, false, false, false];

    const stepCenterAndSats = (dt = 1) => {
      let keepAnimating = false;

      // 1. Update Center Nucleus Wave
      const st = waveStateRef.current;
      st.amp += (targetCenterAmp - st.amp) * 0.16;
      if (Math.abs(targetCenterAmp - st.amp) < 0.04) {
        st.amp = targetCenterAmp;
      }

      const centerSpeed = (0.018 + (rawScore / 6.0) * 0.028) * 1.3 * Math.min(1.6, dt);
      if (st.amp > 0.01) {
        st.phase += centerSpeed;
      }

      if (st.amp > 0.01 || targetCenterAmp > 0.01 || !centerSettledZero) {
        if (mainWavePathRef.current) {
          mainWavePathRef.current.setAttribute(
            'd',
            buildFastWavePath(NUCLEUS_LUT_MAIN, 140, 140, 102, st.amp, st.phase, 0.82, 1.35)
          );
        }
        if (echoWavePathRef.current) {
          echoWavePathRef.current.setAttribute(
            'd',
            buildFastWavePath(NUCLEUS_LUT_ECHO, 140, 140, 106, st.amp * 0.78, -st.phase * 0.9, 0.82, 1.35)
          );
        }
        if (innerWavePathRef.current) {
          innerWavePathRef.current.setAttribute(
            'd',
            buildFastWavePath(NUCLEUS_LUT_INNER, 140, 140, 90, st.amp * 0.45, st.phase * 1.25, 0.82, 1.35)
          );
        }
        centerSettledZero = st.amp <= 0.01 && targetCenterAmp <= 0.01;
      }

      if (st.amp > 0.01 || Math.abs(targetCenterAmp - st.amp) > 0.01) {
        keepAnimating = true;
      }

      // 2. Update 6 Satellite Invariant Bubble Waves (only when expanded or settling back to 0)
      for (let idx = 0; idx < 6; idx++) {
        const satSt = satWaveStatesRef.current[idx];
        const tAmp = targetSatAmps[idx];
        const invScore = Math.max(0, Math.min(1, Number(invList[idx]?.score) || 0));

        satSt.amp += (tAmp - satSt.amp) * 0.16;
        if (Math.abs(tAmp - satSt.amp) < 0.03) {
          satSt.amp = tAmp;
        }

        const satSpeed = (0.02 + invScore * 0.032) * 1.3 * Math.min(1.6, dt);
        if (satSt.amp > 0.01) {
          satSt.phase += satSpeed;
        }

        if (satSt.amp > 0.01 || tAmp > 0.01 || !satSettledZero[idx]) {
          const mainEl = satMainWaveRefs.current[idx];
          const echoEl = satEchoWaveRefs.current[idx];
          const innerEl = satInnerWaveRefs.current[idx];

          if (mainEl) {
            mainEl.setAttribute(
              'd',
              buildFastWavePath(SAT_LUT_MAIN, 70, 70, 45, satSt.amp, satSt.phase, 0.82, 1.35)
            );
          }
          if (echoEl) {
            echoEl.setAttribute(
              'd',
              buildFastWavePath(SAT_LUT_ECHO, 70, 70, 47.5, satSt.amp * 0.76, -satSt.phase * 0.88, 0.82, 1.35)
            );
          }
          if (innerEl) {
            innerEl.setAttribute(
              'd',
              buildFastWavePath(SAT_LUT_INNER, 70, 70, 39, satSt.amp * 0.44, satSt.phase * 1.22, 0.82, 1.35)
            );
          }
          satSettledZero[idx] = satSt.amp <= 0.01 && tAmp <= 0.01;
        }

        if (satSt.amp > 0.01 || Math.abs(tAmp - satSt.amp) > 0.01) {
          keepAnimating = true;
        }
      }

      return keepAnimating;
    };

    if (!stepCenterAndSats(1)) return undefined;
    let unsub: (() => void) | null = null;
    unsub = subscribeSharedWave((dt) => {
      if (!stepCenterAndSats(dt) && unsub) {
        unsub();
        unsub = null;
      }
    }, 24);

    return () => {
      if (unsub) unsub();
    };
  }, [currentAudit, hasActiveAudit, isSplitOpen, isAuditing, isMultiStage]);

  const getActiveInvariantParagraph = (invObj: InvariantData | undefined): string => {
    if (!invObj) return '';
    if (!isGeniusMode) return invObj.paragraph;
    if (invObj.geniusParagraph) return invObj.geniusParagraph;
    return invObj.paragraph;
  };

  const triggerScanPulse = () => {
    setIsScanningPulse(true);
    setTimeout(() => setIsScanningPulse(false), 380);
  };

  const selectCachedAuditRef = useRef<(key: string) => void>(() => {});
  const togglePinTickerRef = useRef<(key: string) => void>(() => {});

  const selectCachedAudit = (key: string) => {
    if (isAuditing) return;
    let resolvedItem = displayAudits[key];
    if (!resolvedItem && audits[key]) {
      const earliestStop = resolveEarliestTimelineStopForAsset(key, audits[key]);
      setTimelineYear(earliestStop);
      resolvedItem = projectAuditAtYear(audits[key], earliestStop) || audits[key];
      flashArchiveToast(
        `$${key} was pre-genesis in ${timelineYear} — Time Machine advanced to ${
          getGlobalTimelineStop(earliestStop).buttonLabel
        }`,
        'hit'
      );
    }
    if (!resolvedItem) return;
    trackDotDiscovery('inspect_asset');
    setAuditError(null);
    setConfirmFullReauditKey(null);
    setHoveredInvId(null);
    setZeroTokenHits((c) => c + 1);

    if (validPinnedKeys.length > 0) {
      if (validPinnedKeys.includes(key)) {
        if (stageTickers.length > 2) {
          const curLayout = getConstellationLayout(
            stageTickers.length,
            pinOrientationMode,
            {
              wrapWidth: constellationWrapWidth,
              viewportHeight: viewportMetrics.height,
              pinMaxScale: displayMetrics.pinMaxScale
            }
          );
          const idx = stageTickers.indexOf(key);
          if (idx !== -1 && curLayout.positions[idx] && resolvedItem) {
            const ghostId = `${key}-${Date.now()}`;
            const ghostEntry: ExitingPinEntry = {
              ghostId,
              auditObj: resolvedItem,
              x: curLayout.positions[idx].x,
              y: curLayout.positions[idx].y,
              nodeScale: curLayout.nodeScale
            };
            setExitingPins((prev) => [...prev, ghostEntry]);
            setTimeout(() => {
              setExitingPins((prev) => prev.filter((g) => g.ghostId !== ghostId));
            }, 340);
          }
        }
        const nextPinned = validPinnedKeys.filter((k) => k !== key);
        setPinnedKeys(nextPinned);
        if (activeKey === key && nextPinned.length > 0) {
          setActiveKey(nextPinned[nextPinned.length - 1]);
        } else if (nextPinned.length === 0) {
          setActiveKey(key);
        }
        triggerScanPulse();
        return;
      }

      const nextPinned =
        validPinnedKeys.length < 4
          ? [...validPinnedKeys, key]
          : [...validPinnedKeys.slice(0, 3), key];
      setPinnedKeys(nextPinned);
      setActiveKey(key);
      if (window.innerWidth < 1024 && window.scrollY > 24) {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
      triggerScanPulse();
      return;
    }

    setActiveKey(key);
    if (window.innerWidth < 1024 && window.scrollY > 24) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    triggerScanPulse();
  };

  const togglePinTicker = (key: string) => {
    const resolvedItem = displayAudits[key];
    if (!resolvedItem || isAuditing) return;
    trackDotDiscovery('pin_constellation');
    setHoveredInvId(null);

    if (validPinnedKeys.includes(key)) {
      if (stageTickers.length > 2) {
        const curLayout = getConstellationLayout(
          stageTickers.length,
          pinOrientationMode,
          {
            wrapWidth: constellationWrapWidth,
            viewportHeight: viewportMetrics.height,
            pinMaxScale: displayMetrics.pinMaxScale
          }
        );
        const idx = stageTickers.indexOf(key);
        if (idx !== -1 && curLayout.positions[idx] && resolvedItem) {
          const ghostId = `${key}-${Date.now()}`;
          const ghostEntry: ExitingPinEntry = {
            ghostId,
            auditObj: resolvedItem,
            x: curLayout.positions[idx].x,
            y: curLayout.positions[idx].y,
            nodeScale: curLayout.nodeScale
          };
          setExitingPins((prev) => [...prev, ghostEntry]);
          setTimeout(() => {
            setExitingPins((prev) => prev.filter((g) => g.ghostId !== ghostId));
          }, 340);
        }
      }
      const nextPinned = validPinnedKeys.filter((k) => k !== key);
      setPinnedKeys(nextPinned);
      if (activeKey === key && nextPinned.length > 0) {
        setActiveKey(nextPinned[nextPinned.length - 1]);
      }
      return;
    }

    if (
      validPinnedKeys.length === 0 &&
      activeKey &&
      key !== activeKey &&
      displayAudits[activeKey]
    ) {
      setPinnedKeys([activeKey, key]);
      setActiveKey(key);
      triggerScanPulse();
      return;
    }

    const nextPinned =
      validPinnedKeys.length < 4
        ? [...validPinnedKeys, key]
        : [...validPinnedKeys.slice(0, 3), key];
    setPinnedKeys(nextPinned);
    setActiveKey(key);
    triggerScanPulse();
  };

  selectCachedAuditRef.current = selectCachedAudit;
  togglePinTickerRef.current = togglePinTicker;

  const stableSelectTicker = useCallback((tk: string) => {
    selectCachedAuditRef.current(tk);
  }, []);

  const stableTogglePin = useCallback((tk: string) => {
    togglePinTickerRef.current(tk);
  }, []);

  const unpinFromConstellation = (key: string) => {
    if (isAuditing) return;
    setHoveredInvId(null);
    if (stageTickers.length > 2) {
      const curLayout = getConstellationLayout(
        stageTickers.length,
        pinOrientationMode,
        {
          wrapWidth: constellationWrapWidth,
          viewportHeight: viewportMetrics.height,
          pinMaxScale: displayMetrics.pinMaxScale
        }
      );
      const idx = stageTickers.indexOf(key);
      if (idx !== -1 && curLayout.positions[idx] && displayAudits[key]) {
        const ghostId = `${key}-${Date.now()}`;
        const ghostEntry: ExitingPinEntry = {
          ghostId,
          auditObj: displayAudits[key],
          x: curLayout.positions[idx].x,
          y: curLayout.positions[idx].y,
          nodeScale: curLayout.nodeScale
        };
        setExitingPins((prev) => [...prev, ghostEntry]);
        setTimeout(() => {
          setExitingPins((prev) => prev.filter((g) => g.ghostId !== ghostId));
        }, 340);
      }
    }
    const nextPinned = stageTickers.filter((k) => k !== key);
    setPinnedKeys(nextPinned);
    if (activeKey === key && nextPinned.length > 0) {
      setActiveKey(nextPinned[nextPinned.length - 1]);
    }
  };

  const copyTextToClipboard = (text: string, label: string) => {
    trackDotDiscovery('hands_on_tool');
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      setCopiedTarget(label);
      setTimeout(() => setCopiedTarget(null), 2200);
    } catch {
      if (navigator.clipboard) {
        navigator.clipboard.writeText(text);
        setCopiedTarget(label);
        setTimeout(() => setCopiedTarget(null), 2200);
      }
    }
  };

  const formatXLongPost = (auditObj: AuditData, epochOverride?: HistoricalSnapshot | null): string => {
    if (epochOverride) {
      return (
        isGeniusMode
          ? buildHistoricalEpochGeniusEssayParagraphs(auditObj, epochOverride)
          : buildHistoricalEpochNormieEssayParagraphs(auditObj, epochOverride)
      ).join('\n\n');
    }

    return (
      isGeniusMode
        ? getGeniusForensicParagraphs(auditObj)
        : getNormieForensicParagraphs(auditObj)
    ).join('\n\n');
  };

  const formatSyncInvariantComparison = (invId: string): string => {
    const invIdx = Math.max(0, Number(invId) - 1);
    const title = DEFAULT_TITLES[invIdx] || `Invariant ${invId}`;
    const modeLabel = isGeniusMode ? 'GENIUS FORENSIC' : 'NORMIE';
    const blocks = stageTickers
      .map((tk) => {
        const item = displayAudits[tk];
        const inv = item?.invariants?.find((i) => i.id === invId);
        if (!item || !inv) return null;
        const body = getActiveInvariantParagraph(inv);
        const rcpts = (inv.receipts || []).join(' • ');
        return `$${item.ticker} (${item.name} — Grade ${item.grade}, Total ${formatScore(
          item.totalScore
        )}/6.0)\n[${inv.id} ${inv.shortName}: ${formatScore(inv.score)}/1.0] • ${inv.telemetry}\n${body}${
          rcpts ? `\nReceipts: ${rcpts}` : ''
        }`;
      })
      .filter(Boolean)
      .join('\n\n---\n\n');

    return `THE TRUTH — thermodynamic audit // SYNCED INVARIANT ${invId}: ${title.toUpperCase()} (${modeLabel})\nCompared Assets: ${stageTickers
      .map((t) => `$${t}`)
      .join(' vs ')}\n\n${blocks}`;
  };

  // Replays a deterministic 6-second chaotic-to-harmonic reveal animation when pulling from the Archive (0 API credits)
  const performArchivePullAudit = async (cachedKey: string, auditOverride?: AuditData) => {
    const baseAudit = auditOverride || audits[cachedKey];
    if (!baseAudit || isAuditing) return;

    let effectiveStop = timelineYear;
    let targetAudit =
      displayAudits[cachedKey] ||
      (auditOverride ? projectAuditAtYear(auditOverride, timelineYear) : null);
    if (!targetAudit) {
      effectiveStop = resolveEarliestTimelineStopForAsset(cachedKey, baseAudit);
      setTimelineYear(effectiveStop);
      targetAudit = projectAuditAtYear(baseAudit, effectiveStop) || baseAudit;
    }

    setSearchInput('');
    setHoveredInvId(null);
    setAuditError(null);
    setConfirmFullReauditKey(null);
    setModalInvId(null);

    setIsAuditing(true);
    setAuditPhase('GRADING');
    setFissionSubline('');
    setScanTargetTicker(targetAudit.ticker);
    setScanStepIdx(0);
    setScanCodeTick(0);
    setScanProgressPct(3);
    setResolvedStepColors({});
    setResolvedStepScores({});
    setAuditStatusMsg(
      `[ARCHIVE // 0 CREDITS] Pulling verified proof for $${targetAudit.ticker}...`
    );

    try {
      const pullStartMs = Date.now();
      const ticksPerStage = 8;

      for (let step = 0; step < 6; step++) {
        const stage = CORE_SCAN_STAGES[step];
        const inv = targetAudit.invariants[step];
        const stageEndMs = pullStartMs + (step + 1) * ARCHIVE_PULL_STAGE_MS;
        setScanStepIdx(step);
        setAuditStatusMsg(
          `[${stage.id}/06] Retrieving ${stage.title} for $${targetAudit.ticker} from Vault...`
        );

        for (let tick = 0; tick < ticksPerStage; tick++) {
          setScanCodeTick(tick);
          const pct = Math.min(
            99,
            Math.max(4, Math.round(((step + (tick + 1) / ticksPerStage) / 6) * 100))
          );
          setScanProgressPct(pct);
          const targetTickEndMs =
            pullStartMs +
            step * ARCHIVE_PULL_STAGE_MS +
            Math.round(((tick + 1) / ticksPerStage) * ARCHIVE_PULL_STAGE_MS);
          const waitMs = targetTickEndMs - Date.now();
          if (waitMs > 4) {
            await new Promise((r) => setTimeout(r, waitMs));
          }
        }

        const remainMs = stageEndMs - Date.now();
        if (remainMs > 4) {
          await new Promise((r) => setTimeout(r, remainMs));
        }

        const stepScore = inv ? Number(inv.score) : undefined;
        const stepColor =
          stepScore !== undefined && Number.isFinite(stepScore)
            ? getScoreStyle(stepScore).color
            : stage.color;

        setResolvedStepColors((prev) => ({ ...prev, [step]: stepColor }));
        if (typeof stepScore === 'number' && Number.isFinite(stepScore)) {
          setResolvedStepScores((prev) => ({ ...prev, [step]: stepScore }));
        }
        setScanProgressPct(Math.round(((step + 1) / 6) * 100));
      }

      setZeroTokenHits((c) => c + 1);
      if (validPinnedKeys.length > 0 && !validPinnedKeys.includes(cachedKey)) {
        const nextPinned =
          validPinnedKeys.length < 4
            ? [...validPinnedKeys, cachedKey]
            : [...validPinnedKeys.slice(0, 3), cachedKey];
        setPinnedKeys(nextPinned);
      }
      setActiveKey(cachedKey);
      triggerScanPulse();
      flashArchiveToast(
        `Archive Hit: Pulled $${targetAudit.ticker} (${targetAudit.grade}) from Vault • 0 API Credits Used`,
        'hit'
      );
    } finally {
      setIsAuditing(false);
      setAuditPhase('IDLE');
      setFissionSubline('');
      setAuditStatusMsg('');
    }
  };

  // Executes SSE-streamed 6-invariant grounded audit via server.ts (/api/audit -> gemini-4-hydrogen)
  const performLiveGroundedAudit = async (
    rawQuery: string,
    existingBaseline: AuditData | null = null,
    requestedYear: GlobalTimelineYear = timelineYear,
    whitepaperPdf: WhitepaperPdfUploadPayload | null = null,
    explicitSandboxOverride?: boolean
  ) => {
    if ((!rawQuery && !whitepaperPdf) || isAuditing) return;

    if (!whitepaperPdf || rawQuery.trim().length > 0) {
      const searchGuardrail = validateStrictSearchTickerQuery(rawQuery);
      if (!searchGuardrail.ok) {
        setAuditError(
          searchGuardrail.error ||
            `Search is limited to tickers or short asset names (${MAX_AUDIT_SEARCH_CHARS} characters max).`
        );
        return;
      }
      rawQuery = searchGuardrail.sanitizedQuery;
    }

    const sandboxDecision = classifyAuditQueryForSandbox(
      rawQuery,
      typeof window !== 'undefined' ? window.location.search : '',
      isSandboxMode,
      PRELOADED_TICKER_SET
    );
    const effectiveSandbox =
      Boolean(whitepaperPdf) ||
      (explicitSandboxOverride !== undefined
        ? explicitSandboxOverride
        : existingBaseline
        ? isSandboxMode || sandboxTickerSet.has(existingBaseline.ticker)
        : sandboxDecision.isSandbox);

    const normalized = rawQuery
      .replace(/^\$/, '')
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, '');
    const canonicalGuess = resolveCanonicalAssetTicker(normalized);
    const displayTarget = existingBaseline
      ? resolveCanonicalAssetTicker(existingBaseline.ticker) || existingBaseline.ticker
      : canonicalGuess.slice(0, 8) || normalized.slice(0, 8) || 'PDF';

    // If the user is on a historical stop before a known asset's genesis (e.g. searching BTC on 1971),
    // advance to the asset's earliest valid Time Machine stop so we audit a real epoch.
    const knownGenesisYear = resolveAssetGenesisYear(
      canonicalGuess || normalized,
      existingBaseline || undefined
    );
    const effectiveTimelineYear: GlobalTimelineYear =
      requestedYear !== 'PRESENT' && knownGenesisYear > getGlobalTimelineStop(requestedYear).numericYear
        ? resolveEarliestTimelineStopForAsset(
            canonicalGuess || normalized,
            existingBaseline || undefined
          )
        : requestedYear;
    if (effectiveTimelineYear !== timelineYear) {
      setTimelineYear(effectiveTimelineYear);
    }

    const initialSubline = whitepaperPdf
      ? `Ingesting "${whitepaperPdf.fileName}" & simulating live consensus in Builder Sandbox...`
      : effectiveTimelineYear !== 'PRESENT'
      ? `Pulling <= ${effectiveTimelineYear} historical statutes & consensus receipts...`
      : `Pulling live consensus, supply & codebase receipts for ${rawQuery.toUpperCase()}...`;

    setIsAuditing(true);
    setAuditPhase('GATHERING');
    setFissionSubline(initialSubline);
    setSearchInput('');
    setHoveredInvId(null);
    setAuditError(null);
    setScanTargetTicker(displayTarget);
    setScanStepIdx(0);
    setScanCodeTick(0);
    setScanProgressPct(0);
    setResolvedStepColors({});
    setResolvedStepScores({});
    setAuditStatusMsg(`Gathering & Organizing Information — ${initialSubline}`);

    const tracker: AuditStreamTracker = {
      done: false,
      failed: false,
      outOfScope: false,
      outOfScopeMessage: null,
      error: null,
      result: null,
      quota: null,
      sandbox: effectiveSandbox,
      cachedHit: false,
      firstChunkArrived: false,
      serverPhaseDetail: null,
      unlockedCount: 0,
      colors: {},
      scores: {},
      freshSources: []
    };

    let accumulatedJson = '';
    const clientId = getOrCreateClientQuotaId();

    const streamPromise = (async () => {
      const idToken = await getFirebaseIdToken();
      const response = await fetch('/api/audit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-truth-client-id': clientId,
          ...(archiveUser?.uid ? { 'x-truth-user-id': archiveUser.uid } : {}),
          ...(idToken ? { Authorization: `Bearer ${idToken}` } : {})
        },
        body: JSON.stringify({
          query: rawQuery,
          existingBaseline,
          bypassCache: Boolean(existingBaseline) || Boolean(whitepaperPdf),
          timelineYear: effectiveTimelineYear,
          sandbox: effectiveSandbox,
          clientId,
          userId: archiveUser?.uid || null,
          ...(whitepaperPdf ? { whitepaperPdf } : {})
        })
      });

      if (!response.ok) {
        const errPayload = (await response.json().catch(() => null)) as {
          error?: string;
          quota?: QuotaStatus;
        } | null;
        if (errPayload?.quota) {
          tracker.quota = errPayload.quota;
          setDailyQuota(errPayload.quota);
        }
        throw new Error(errPayload?.error || `Audit request failed (HTTP ${response.status}).`);
      }

      if (!response.body) {
        throw new Error('Streaming response body unavailable from audit server.');
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });

        let splitIdx = buffer.indexOf('\n\n');
        while (splitIdx !== -1) {
          const frame = buffer.slice(0, splitIdx);
          buffer = buffer.slice(splitIdx + 2);

          const dataLine = frame
            .split('\n')
            .filter((line) => line.startsWith('data:'))
            .map((line) => line.slice(5).trim())
            .join('');

          if (dataLine) {
            try {
              const evt = JSON.parse(dataLine) as AuditSseEvent;
              if (evt.quota) {
                tracker.quota = evt.quota;
                setDailyQuota(evt.quota);
              }
              if (evt.type === 'phase' && evt.detail) {
                tracker.serverPhaseDetail = evt.detail;
                setFissionSubline(evt.detail);
                setAuditStatusMsg(`Gathering & Organizing Information — ${evt.detail}`);
              } else if (evt.type === 'intel' && Array.isArray(evt.sources)) {
                tracker.freshSources = evt.sources;
              } else if (evt.type === 'chunk' && evt.text) {
                tracker.firstChunkArrived = true;
                accumulatedJson += evt.text;
                const progress = inspectStreamedAuditProgress(accumulatedJson);
                tracker.unlockedCount = Math.max(tracker.unlockedCount, progress.completedCount);
                tracker.colors = { ...tracker.colors, ...progress.completedColors };
                tracker.scores = { ...tracker.scores, ...progress.completedScores };
              } else if (evt.type === 'done' && (evt.outOfScope || evt.audit === null)) {
                tracker.outOfScope = true;
                tracker.outOfScopeMessage =
                  evt.message ||
                  `Returned null: "${rawQuery}" could not be resolved to a valid asset or physical commodity.`;
                tracker.firstChunkArrived = true;
                tracker.done = true;
              } else if (evt.type === 'done' && evt.audit) {
                if (evt.cachedHit) {
                  tracker.cachedHit = true;
                }
                if (typeof evt.sandbox === 'boolean') {
                  tracker.sandbox = tracker.sandbox || evt.sandbox;
                }
                const enforced = enforceEnergyArbitrageLawOnAudit({
                  ...evt.audit,
                  freshSources: evt.sources || evt.audit.freshSources || tracker.freshSources
                });
                const displayForSteps =
                  effectiveTimelineYear !== 'PRESENT'
                    ? projectAuditAtYear(enforced, effectiveTimelineYear) || enforced
                    : enforced;
                tracker.result = enforced;
                tracker.freshSources = evt.sources || enforced.freshSources || tracker.freshSources;
                if (enforced.ticker) {
                  setScanTargetTicker(enforced.ticker);
                }
                for (let k = 0; k < 6; k++) {
                  const inv = displayForSteps.invariants[k];
                  if (inv) {
                    tracker.scores[k] = inv.score;
                    tracker.colors[k] = getScoreStyle(inv.score).color;
                  }
                }
                tracker.firstChunkArrived = true;
                tracker.unlockedCount = 6;
                tracker.done = true;
              } else if (evt.type === 'error') {
                throw new Error(evt.message || 'Live audit failed.');
              }
            } catch (evtErr) {
              if (evtErr instanceof Error && evtErr.message !== 'Unexpected end of JSON input') {
                throw evtErr;
              }
            }
          }

          splitIdx = buffer.indexOf('\n\n');
        }
      }

      if (!tracker.done && !tracker.failed) {
        throw new Error('Audit stream ended before delivering a complete 6-invariant verdict.');
      }
    })().catch((err: unknown) => {
      tracker.failed = true;
      tracker.error = err instanceof Error ? err : new Error(String(err));
    });

    const scanLoopPromise = (async () => {
      const gatherStartMs = Date.now();
      const gatherLines = whitepaperPdf
        ? FISSION_GATHER_SUBLINES_WHITEPAPER
        : FISSION_GATHER_SUBLINES_STANDARD;
      let gatherTick = 0;

      // Stage A: Hold Dormant Grey Main Bubble + Upper Chaotic 6-Wave Radial Fission Bubble
      // while server gathers web/PDF evidence and completes initial reasoning.
      while (
        !shouldTransitionFromGatheringToFusing({
          elapsedGatherMs: Date.now() - gatherStartMs,
          firstChunkArrived: tracker.firstChunkArrived,
          done: tracker.done,
          failed: tracker.failed,
          outOfScope: tracker.outOfScope
        })
      ) {
        if (!tracker.serverPhaseDetail) {
          const line = gatherLines[Math.floor(gatherTick / 6) % gatherLines.length];
          setFissionSubline(line);
          setAuditStatusMsg(`Gathering & Organizing Information — ${line}`);
        }
        gatherTick++;
        await new Promise((r) => setTimeout(r, 140));
      }

      if (tracker.failed || tracker.outOfScope) return;

      // Stage B: Radial Fission Bubble plunges into the grey main bubble, transferring chaos wave energy
      // (Skipped when server returns an instant 0-credit cached archive hit)
      if (!tracker.cachedHit) {
        setAuditPhase('FUSING');
        setAuditStatusMsg(`Transferring radial fission chaos energy into $${displayTarget}...`);
        await new Promise((r) => setTimeout(r, FISSION_FUSE_DURATION_MS));
      }

      if (tracker.failed || tracker.outOfScope) return;

      // Stage C: Ignite Main Bubble & Grade 01 -> 06 at a uniform, equal cadence
      setAuditPhase('GRADING');
      triggerScanPulse();

      for (let step = 0; step < 6; step++) {
        if (tracker.failed || tracker.outOfScope) break;
        const stage = CORE_SCAN_STAGES[step];
        setScanStepIdx(step);
        setAuditStatusMsg(
          effectiveTimelineYear !== 'PRESENT'
            ? `[${stage.id}/06] Auditing <= ${effectiveTimelineYear} ${stage.title} on $${displayTarget}...`
            : `[${stage.id}/06] Auditing ${stage.title} on $${displayTarget}...`
        );

        let tick = 0;
        while (!tracker.failed && !tracker.outOfScope) {
          setScanCodeTick(tick);
          const nextPct = computeUniformInvariantProgressPct(step, tick, UNIFORM_INVARIANT_TICKS);
          setScanProgressPct((prev) => Math.max(prev, nextPct));
          tick++;

          const ready = tracker.done || tracker.unlockedCount > step;
          if (ready && tick >= UNIFORM_INVARIANT_TICKS) break;
          await new Promise((r) => setTimeout(r, UNIFORM_INVARIANT_TICK_MS));
        }

        if (tracker.failed || tracker.outOfScope) break;

        const stepColor = tracker.colors[step] || stage.color;
        const stepScore = tracker.scores[step];
        setResolvedStepColors((prev) => ({ ...prev, [step]: stepColor }));
        if (typeof stepScore === 'number' && Number.isFinite(stepScore)) {
          setResolvedStepScores((prev) => ({ ...prev, [step]: stepScore }));
        }
        setScanProgressPct(Math.round(((step + 1) / 6) * 100));
        setAuditStatusMsg(
          stepScore !== undefined
            ? `[${stage.id}/06] ${stage.shortName} Complete (-) -> ${formatScore(stepScore)}/1.0`
            : `[${stage.id}/06] ${stage.shortName} Locked (-)`
        );
        await new Promise((r) => setTimeout(r, UNIFORM_INVARIANT_LOCK_MS));
      }
    })();

    try {
      await Promise.all([streamPromise, scanLoopPromise]);
      if (tracker.outOfScope) {
        setAuditError(
          tracker.outOfScopeMessage ||
            `Returned null: "${rawQuery}" could not be resolved to a valid asset or physical commodity.`
        );
        return;
      }
      if (tracker.failed || !tracker.result) {
        throw tracker.error || new Error('Incomplete 6-invariant payload returned.');
      }

      const resolvedTicker = whitepaperPdf
        ? resolveWhitepaperSandboxTicker(tracker.result.ticker, PRELOADED_TICKER_SET)
        : tracker.result.ticker;
      const priorSandboxAudit =
        whitepaperPdf && audits[resolvedTicker] && !PRELOADED_AUDITS[resolvedTicker]
          ? audits[resolvedTicker]
          : null;
      const builtAudit: AuditData = {
        ...tracker.result,
        ticker: resolvedTicker,
        ...(priorSandboxAudit
          ? {
              scoreDelta: Number(
                (Number(tracker.result.totalScore) - Number(priorSandboxAudit.totalScore)).toFixed(2)
              )
            }
          : {})
      };
      const cleanTicker = builtAudit.ticker;
      const mergedForArchive = hasDedicatedTimelineCoverage(builtAudit, effectiveTimelineYear)
        ? attachHistoricalAuditToBaseline(
            audits[cleanTicker] || existingBaseline,
            projectAuditAtYear(builtAudit, effectiveTimelineYear) || builtAudit,
            effectiveTimelineYear
          )
        : attachHistoricalAuditToBaseline(
            audits[cleanTicker] || existingBaseline,
            builtAudit,
            effectiveTimelineYear
          );

      if ((tracker.sandbox || Boolean(whitepaperPdf)) && !PRELOADED_AUDITS[cleanTicker]) {
        setSandboxTickers((prev) => (prev.includes(cleanTicker) ? prev : [...prev, cleanTicker]));
      }
      setScanTargetTicker(cleanTicker);
      setAudits((prev) => {
        const localExisting = prev[cleanTicker] || existingBaseline;
        const incomingForYear =
          effectiveTimelineYear !== 'PRESENT'
            ? projectAuditAtYear(builtAudit, effectiveTimelineYear) || builtAudit
            : builtAudit;
        return canonicalizeAuditsCollection({
          ...prev,
          [cleanTicker]: attachHistoricalAuditToBaseline(
            localExisting,
            incomingForYear,
            effectiveTimelineYear
          )
        });
      });
      if (!projectAuditAtYear(mergedForArchive, effectiveTimelineYear)) {
        setTimelineYear(resolveEarliestTimelineStopForAsset(cleanTicker, mergedForArchive));
      }
      setPinnedKeys((prev) => {
        const cleanPrev = prev.filter(Boolean);
        if (cleanPrev.length === 0 || cleanPrev.includes(cleanTicker)) return cleanPrev;
        return cleanPrev.length < 4
          ? [...cleanPrev, cleanTicker]
          : [...cleanPrev.slice(0, 3), cleanTicker];
      });
      setActiveKey(cleanTicker);
      setConfirmFullReauditKey(null);
      setHoveredInvId(null);
      setSearchInput('');
      triggerScanPulse();
      if (!tracker.sandbox && !whitepaperPdf) {
        void syncBasketLiveGains();
      }

      const quotaSuffix =
        tracker.quota?.unlimited || isAdminSession
          ? ' • ∞ Admin Unlimited Pulls'
          : tracker.quota
          ? ` • ${tracker.quota.remaining}/${tracker.quota.limit} daily pulls left`
          : '';
      const yearBadge =
        effectiveTimelineYear !== 'PRESENT' ? ` (<= ${effectiveTimelineYear} Horizon)` : '';

      if (whitepaperPdf) {
        flashArchiveToast(
          `Builder Sandbox ($${cleanTicker}${yearBadge}) simulated as-if-live — ready to stress-test & tighten invariants${quotaSuffix}`,
          'saved'
        );
      } else if (tracker.sandbox) {
        flashArchiveToast(
          `Sandbox Preview ($${cleanTicker}${yearBadge}) saved locally in browser only — excluded from public archive${quotaSuffix}`,
          'warn'
        );
      } else if (tracker.cachedHit) {
        setZeroTokenHits((c) => c + 1);
        setRemoteBackendAudits((prev) => {
          const next = { ...prev, [cleanTicker]: mergedForArchive };
          remoteBackendCountRef.current = Object.keys(next).length;
          return next;
        });
        flashArchiveToast(
          `Archive Hit: Pulled $${cleanTicker}${yearBadge} (${mergedForArchive.grade}) from Shared Backend Vault • 0 API Credits Used`,
          'hit'
        );
      } else {
        const savedRemotely = await persistAuditToArchive(mergedForArchive, invLogs, [
          rawQuery,
          normalized
        ]);
        flashArchiveToast(
          savedRemotely
            ? `Archived $${cleanTicker}${yearBadge} to Shared Vault — future lookups cost 0 credits${quotaSuffix}`
            : `Archived $${cleanTicker}${yearBadge} in Session Vault — future lookups cost 0 credits${quotaSuffix}`,
          'saved'
        );
      }
    } catch (err) {
      setAuditError(
        `Unable to complete fresh grounded audit for "${rawQuery}" (${
          err instanceof Error ? err.message : 'Check ticker and retry'
        }).`
      );
    } finally {
      setIsAuditing(false);
      setAuditPhase('IDLE');
      setFissionSubline('');
      setAuditStatusMsg('');
    }
  };

  const handleFreshReaudit = async (targetKey: string | null = activeKey, bypassConfirm = false) => {
    const rawRootObj =
      (targetKey && audits[targetKey]) || audits[currentAudit.ticker] || currentAudit;
    if (!rawRootObj || isAuditing || singleInvBusy) return;

    if (strictCreditLock && !isAdminSession) {
      flashArchiveToast(
        'Strict Credit Shield is LOCKED — unlock in Archive menu to run full 6-invariant refreshes.',
        'warn'
      );
      return;
    }

    const alreadyCoversYear = hasDedicatedTimelineCoverage(rawRootObj, timelineYear);
    if (alreadyCoversYear && !bypassConfirm && confirmFullReauditKey !== rawRootObj.ticker) {
      setConfirmFullReauditKey(rawRootObj.ticker);
      return;
    }

    setConfirmFullReauditKey(null);
    if (modalInvId) setModalInvId(null);
    await performLiveGroundedAudit(rawRootObj.ticker, rawRootObj, timelineYear);
  };

  // Surgically updates one invariant on an asset while preserving all other 5 locked-in invariants & essays
  const applySingleInvariantPatch = (
    targetAudit: AuditData,
    invIdx: number,
    patch: SingleInvariantPatchPayload,
    sources: GroundingSource[] = [],
    sourceLabel = '1-Inv Re-Audit'
  ) => {
    const prevInv = targetAudit.invariants[invIdx];
    const prevInvScore = Number(prevInv.score) || 0;
    const prevTotal = Number(targetAudit.totalScore) || 0;

    const clampedScore = clampSingleInvariantByPhysics(targetAudit, invIdx, patch.score, {
      hasGenesisPremineOrVcOrIco: patch.hasGenesisPremineOrVcOrIco,
      hasProtocolDevTaxOrKillSwitch: patch.hasProtocolDevTaxOrKillSwitch,
      carrierLayerOneVelocityCap: patch.carrierLayerOneVelocityCap
    });

    const timeStamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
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
      lastSingleAuditSource: sourceLabel,
      singleScoreDelta: invDelta
    };

    let nextInvariants = targetAudit.invariants.map((item, i) =>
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
        : targetAudit.consensusFamily === 'ZERO_JOULE_BFT'
        ? 'LINEAR_POW'
        : targetAudit.consensusFamily;

    const activeHorizon = getHistoricalAuditHorizon(timelineYear);
    const nextScores = nextInvariants.map((item) => Number(item.score) || 0);
    const nextConclusion = synchronizeConclusionProseWithBubble(targetAudit.conclusion || '', {
      ticker: targetAudit.ticker,
      name: targetAudit.name,
      certainty: targetAudit.certainty,
      totalScore: nextTotal,
      grade: nextGrade,
      scores: nextScores
    });
    const baseParas = [...getGeniusForensicParagraphs(targetAudit)];
    if (baseParas.length === 6) {
      if (invIdx >= 0 && invIdx <= 5) {
        const targetParaIdx = invIdx === 5 ? 4 : invIdx;
        baseParas[targetParaIdx] = buildCanonicalSingleInvariantEssayParagraph(
          {
            ticker: targetAudit.ticker,
            name: targetAudit.name,
            architecture: targetAudit.architecture,
            invariants: nextInvariants,
            usesSecretTemplate: targetAudit.usesSecretTemplate
          },
          invIdx,
          {
            preserveSecretGeniusProse: Boolean(targetAudit.usesSecretTemplate),
            maxYear: activeHorizon.numericYear,
            contemporaryVelocityContrast: activeHorizon.contemporaryVelocityContrast
          }
        );
      }
      baseParas[5] = synchronizeConclusionProseWithBubble(baseParas[5], {
        ticker: targetAudit.ticker,
        name: targetAudit.name,
        certainty: targetAudit.certainty,
        totalScore: nextTotal,
        grade: nextGrade,
        scores: nextScores
      });
    }

    const mergedSources = [...sources, ...(targetAudit.freshSources || [])].filter(
      (s, idx, arr) => s && s.uri && arr.findIndex((x) => x.uri === s.uri) === idx
    );

    const updatedEpochAudit: AuditData = {
      ...targetAudit,
      consensusFamily: nextFamily,
      invariants: nextInvariants,
      conclusion: nextConclusion,
      totalScore: nextTotal,
      grade: nextGrade,
      geniusParagraphs: baseParas.length === 6 ? baseParas : targetAudit.geniusParagraphs,
      lastFreshAuditAt: timeStamp,
      scoreDelta: Number((nextTotal - prevTotal).toFixed(2)),
      freshSources: mergedSources.slice(0, 8),
      isArchived: true,
      archivedAtMs: Date.now(),
      archiveRevision: (Number(targetAudit.archiveRevision) || 0) + 1
    };

    const mergedRootAudit = attachHistoricalAuditToBaseline(
      audits[targetAudit.ticker] || targetAudit,
      updatedEpochAudit,
      timelineYear
    );

    setAudits((prev) =>
      canonicalizeAuditsCollection({
        ...prev,
        [targetAudit.ticker]: attachHistoricalAuditToBaseline(
          prev[targetAudit.ticker] || targetAudit,
          updatedEpochAudit,
          timelineYear
        )
      })
    );
    void syncBasketLiveGains();
    return {
      updatedAudit: mergedRootAudit,
      updatedSingleInv,
      prevInvScore,
      clampedScore,
      invDelta,
      nextTotal,
      nextGrade,
      timeStamp
    };
  };

  // ACTION 1: Low-Token Single-Invariant Fresh Re-Audit (POST /api/invariant mode=REAUDIT -> gemini-4-hydrogen)
  const handleSingleInvariantReaudit = async (invId: string) => {
    if (isAuditing || singleInvBusy) return;
    trackDotDiscovery('hands_on_tool');
    if (strictCreditLock && !isAdminSession) {
      setSingleInvNotice({
        type: 'warn',
        text: 'Strict Credit Shield is active — unlock in the Archive menu to run live fresh pulls.'
      });
      return;
    }
    const invIdx = currentAudit.invariants.findIndex((i) => i.id === invId);
    if (invIdx === -1) return;

    const targetAudit = currentAudit;
    const targetInv = targetAudit.invariants[invIdx];
    const logKey = `${targetAudit.ticker}:${invId}`;

    setSingleInvNotice(null);
    setSingleInvBusy({ key: logKey, mode: 'REAUDIT' });

    try {
      const idToken = await getFirebaseIdToken();
      const response = await fetch('/api/invariant', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(idToken ? { Authorization: `Bearer ${idToken}` } : {})
        },
        body: JSON.stringify({
          mode: 'REAUDIT',
          targetAudit,
          invId,
          isGeniusMode,
          timelineYear,
          sandbox: Boolean(
            isSandboxMode ||
              sandboxTickerSet.has(targetAudit.ticker) ||
              isWhitepaperSandboxAudit(targetAudit)
          )
        })
      });

      const payload = (await response.json().catch(() => null)) as {
        parsed?: SingleInvariantPatchPayload & { verdictNote?: string };
        sources?: GroundingSource[];
        error?: string;
      } | null;

      if (!response.ok || !payload?.parsed) {
        throw new Error(payload?.error || `Re-audit failed (HTTP ${response.status}).`);
      }

      const parsed = payload.parsed;
      const freshSources = Array.isArray(payload.sources) ? payload.sources : [];

      const outcome = applySingleInvariantPatch(
        targetAudit,
        invIdx,
        parsed,
        freshSources,
        'Low-Token 1-Inv Re-Audit'
      );

      const entry: InvariantLogEntry = {
        id: `${Date.now()}-reaudit`,
        kind: 'REAUDIT',
        timestamp: outcome.timeStamp,
        headline:
          outcome.invDelta === 0
            ? `Invariant ${invId} Confirmed at ${formatScore(outcome.clampedScore)} / 1.0`
            : `Invariant ${invId} Recalibrated: ${formatScore(outcome.prevInvScore)} → ${formatScore(
                outcome.clampedScore
              )} (${
                outcome.invDelta > 0
                  ? `+${formatScore(outcome.invDelta)}`
                  : formatScore(outcome.invDelta)
              })`,
        verdictTag: outcome.invDelta === 0 ? 'CONFIRMED' : 'RECALIBRATED',
        userPrompt: null,
        body:
          parsed.verdictNote ||
          `Fresh single-invariant intelligence pull completed for $${targetAudit.ticker} on ${targetInv.title}.`,
        sources: freshSources
      };

      const filteredPrior = (invLogs[logKey] || []).filter(
        (item) => !(item.kind === 'REAUDIT' && isResponseTextTruncated(item.body))
      );
      const nextLogsMap: Record<string, InvariantLogEntry[]> = {
        ...invLogs,
        [logKey]: [entry, ...filteredPrior]
      };
      setInvLogs(nextLogsMap);
      if (!isSandboxMode && !sandboxTickerSet.has(targetAudit.ticker)) {
        await persistAuditToArchive(outcome.updatedAudit, nextLogsMap);
        flashArchiveToast(`Archived updated #${invId} on $${targetAudit.ticker}`, 'saved');
      } else {
        flashArchiveToast(`Sandbox updated #${invId} locally (not saved to public vault)`, 'warn');
      }
    } catch (err) {
      setSingleInvNotice({
        type: 'error',
        text: `Single-invariant re-audit failed (${
          err instanceof Error ? err.message : 'Please retry'
        }).`
      });
    } finally {
      setSingleInvBusy(null);
    }
  };

  // ACTION 2: Challenge Invariant Score (POST /api/invariant mode=CHALLENGE -> gemini-4-carbon)
  const handleInvariantChallenge = async (invId: string, overrideClaim: string | null = null) => {
    if (isAuditing || singleInvBusy) return;
    trackDotDiscovery('hands_on_tool');
    const invIdx = currentAudit.invariants.findIndex((i) => i.id === invId);
    if (invIdx === -1) return;

    const targetAudit = currentAudit;
    const targetInv = targetAudit.invariants[invIdx];
    const logKey = `${targetAudit.ticker}:${invId}`;
    const rawClaim = String(
      overrideClaim !== null ? overrideClaim : invPromptInputs[logKey] || ''
    ).trim();

    if (!rawClaim) {
      setSingleInvNotice({
        type: 'warn',
        text: `Type your counter-evidence, GitHub commit/PR, or technical challenge into the box first — or click the #${invId} symbol next to the title for an automatic fresh pull.`
      });
      return;
    }

    const challengeGuardrail = validateChallengeOrBreakdownInput(rawClaim, 'CHALLENGE');
    if (!challengeGuardrail.ok) {
      setSingleInvNotice({
        type: 'error',
        text:
          challengeGuardrail.error ||
          'Custom instructions outside the 6-invariant rubric are disabled. Submit verifiable technical evidence only.'
      });
      return;
    }

    const normalizedClaim = rawClaim.toLowerCase().replace(/\s+/g, ' ');
    const currentFormattedInvScore = formatScore(targetInv.score);
    const existingChallengeHit =
      overrideClaim !== null
        ? null
        : (invLogs[logKey] || []).find(
            (item) =>
              item.kind === 'CHALLENGE' &&
              !isResponseTextTruncated(item.body) &&
              String(item.verdictTag || '').includes(currentFormattedInvScore) &&
              String(item.userPrompt || '')
                .toLowerCase()
                .replace(/\s+/g, ' ') === normalizedClaim
          );
    if (existingChallengeHit) {
      setZeroTokenHits((c) => c + 1);
      setSingleInvNotice({
        type: 'warn',
        text: `0-Credit Archive Hit: This exact challenge was already adjudicated below (${existingChallengeHit.verdictTag}).`
      });
      return;
    }

    if (strictCreditLock && !isAdminSession) {
      setSingleInvNotice({
        type: 'warn',
        text: 'Strict Credit Shield is active — unlock in the Archive menu to adjudicate new challenges.'
      });
      return;
    }

    setSingleInvNotice(null);
    setSingleInvBusy({ key: logKey, mode: 'CHALLENGE' });
    const clientId = getOrCreateClientQuotaId();

    try {
      const idToken = await getFirebaseIdToken();
      const response = await fetch('/api/invariant', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-truth-client-id': clientId,
          ...(idToken ? { Authorization: `Bearer ${idToken}` } : {})
        },
        body: JSON.stringify({
          mode: 'CHALLENGE',
          targetAudit,
          invId,
          userInput: rawClaim,
          isGeniusMode,
          timelineYear,
          clientId,
          sandbox: Boolean(
            isSandboxMode ||
              sandboxTickerSet.has(targetAudit.ticker) ||
              isWhitepaperSandboxAudit(targetAudit)
          )
        })
      });

      const payload = (await response.json().catch(() => null)) as {
        parsed?: {
          verdict?: 'ACCEPTED' | 'PARTIAL' | 'REJECTED';
          scoreChanged?: boolean;
          updatedScore?: number;
          updatedTelemetry?: string;
          updatedQuickSummary?: string;
          updatedParagraph?: string;
          updatedGeniusParagraph?: string;
          updatedReceipts?: string[];
          verdictHeadline?: string;
          rebuttalOrAnalysis?: string;
          hasGenesisPremineOrVcOrIco?: boolean;
          hasProtocolDevTaxOrKillSwitch?: boolean;
          carrierLayerOneVelocityCap?: number;
        };
        sources?: GroundingSource[];
        challengeQuota?: QuotaStatus;
        error?: string;
      } | null;

      if (payload?.challengeQuota) {
        setDailyChallengeQuota(payload.challengeQuota);
      }

      if (!response.ok || !payload?.parsed) {
        throw new Error(payload?.error || `Challenge adjudication failed (HTTP ${response.status}).`);
      }

      const parsed = payload.parsed;
      const freshSources = Array.isArray(payload.sources) ? payload.sources : [];

      const clampedTargetScore = clampSingleInvariantByPhysics(
        targetAudit,
        invIdx,
        parsed.scoreChanged ? Number(parsed.updatedScore ?? targetInv.score) : targetInv.score,
        {
          hasGenesisPremineOrVcOrIco: parsed.hasGenesisPremineOrVcOrIco,
          hasProtocolDevTaxOrKillSwitch: parsed.hasProtocolDevTaxOrKillSwitch,
          carrierLayerOneVelocityCap: parsed.carrierLayerOneVelocityCap
        }
      );

      const prevScore = Number(targetInv.score) || 0;
      const didActuallyChangeScore = Math.abs(clampedTargetScore - prevScore) >= 0.01;
      const shouldPatchInvariant =
        didActuallyChangeScore || parsed.verdict === 'ACCEPTED' || parsed.verdict === 'PARTIAL';

      let timeStamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      let resultingAuditForArchive = targetAudit;
      if (shouldPatchInvariant) {
        const patchOutcome = applySingleInvariantPatch(
          targetAudit,
          invIdx,
          {
            score: clampedTargetScore,
            telemetry: parsed.updatedTelemetry || targetInv.telemetry,
            quickSummary: parsed.updatedQuickSummary || targetInv.quickSummary,
            paragraph: parsed.updatedParagraph || targetInv.paragraph,
            geniusParagraph:
              parsed.updatedGeniusParagraph || targetInv.geniusParagraph || targetInv.paragraph,
            receipts: parsed.updatedReceipts || targetInv.receipts,
            hasGenesisPremineOrVcOrIco: parsed.hasGenesisPremineOrVcOrIco,
            hasProtocolDevTaxOrKillSwitch: parsed.hasProtocolDevTaxOrKillSwitch,
            carrierLayerOneVelocityCap: parsed.carrierLayerOneVelocityCap
          },
          freshSources,
          'Challenge Adjudication'
        );
        timeStamp = patchOutcome.timeStamp;
        resultingAuditForArchive = patchOutcome.updatedAudit;
      }

      const effectiveVerdict: 'ACCEPTED' | 'PARTIAL' | 'REJECTED' =
        !didActuallyChangeScore && parsed.verdict === 'ACCEPTED' && parsed.scoreChanged
          ? 'REJECTED'
          : parsed.verdict || 'REJECTED';

      const entry: InvariantLogEntry = {
        id: `${Date.now()}-challenge`,
        kind: 'CHALLENGE',
        timestamp: timeStamp,
        verdictTag:
          effectiveVerdict === 'ACCEPTED'
            ? didActuallyChangeScore
              ? `ACCEPTED (${formatScore(prevScore)} → ${formatScore(clampedTargetScore)})`
              : 'ACCEPTED • EVIDENCE LOGGED'
            : effectiveVerdict === 'PARTIAL'
            ? didActuallyChangeScore
              ? `PARTIAL (${formatScore(prevScore)} → ${formatScore(clampedTargetScore)})`
              : `PARTIAL • SCORE ${formatScore(clampedTargetScore)} UPHELD`
            : `REJECTED • ${formatScore(prevScore)}/1.0 UPHELD`,
        verdictState: effectiveVerdict,
        headline:
          parsed.verdictHeadline ||
          (effectiveVerdict === 'REJECTED'
            ? `Challenge Rejected — Score ${formatScore(prevScore)}/1.0 Upheld`
            : `Challenge Evaluated — Score ${formatScore(clampedTargetScore)}/1.0`),
        userPrompt: rawClaim,
        body:
          parsed.rebuttalOrAnalysis ||
          'Challenge evaluated against the canonical 6-invariant thermodynamic rubric.',
        sources: freshSources
      };

      const filteredPrior = (invLogs[logKey] || []).filter(
        (item) =>
          !(
            item.kind === 'CHALLENGE' &&
            String(item.userPrompt || '')
              .toLowerCase()
              .replace(/\s+/g, ' ') === normalizedClaim &&
            (overrideClaim !== null || isResponseTextTruncated(item.body))
          )
      );

      const nextLogsMap: Record<string, InvariantLogEntry[]> = {
        ...invLogs,
        [logKey]: [entry, ...filteredPrior]
      };
      setInvLogs(nextLogsMap);
      if (overrideClaim === null) {
        setInvPromptInputs((prev) => ({ ...prev, [logKey]: '' }));
      }
      if (!isSandboxMode && !sandboxTickerSet.has(targetAudit.ticker)) {
        await persistAuditToArchive(resultingAuditForArchive, nextLogsMap);
        flashArchiveToast(`Contest verdict archived for $${targetAudit.ticker} #${invId}`, 'saved');
      } else {
        flashArchiveToast(`Sandbox contest logged locally for $${targetAudit.ticker} #${invId}`, 'warn');
      }
    } catch (err) {
      setSingleInvNotice({
        type: 'error',
        text: `Unable to adjudicate challenge (${
          err instanceof Error ? err.message : 'Please retry'
        }).`
      });
    } finally {
      setSingleInvBusy(null);
    }
  };

  // ACTION 3: Single-Invariant Deeper Breakdown (POST /api/invariant mode=BREAKDOWN -> gemini-4-hydrogen)
  const handleInvariantBreakdown = async (invId: string, overrideQuestion: string | null = null) => {
    if (isAuditing || singleInvBusy) return;
    trackDotDiscovery('hands_on_tool');
    const invIdx = currentAudit.invariants.findIndex((i) => i.id === invId);
    if (invIdx === -1) return;

    const targetAudit = currentAudit;
    const targetInv = targetAudit.invariants[invIdx];
    const logKey = `${targetAudit.ticker}:${invId}`;
    const userQuestion = String(
      overrideQuestion !== null ? overrideQuestion : invPromptInputs[logKey] || ''
    ).trim();
    if (userQuestion) {
      const breakdownGuardrail = validateChallengeOrBreakdownInput(userQuestion, 'BREAKDOWN');
      if (!breakdownGuardrail.ok) {
        setSingleInvNotice({
          type: 'error',
          text:
            breakdownGuardrail.error ||
            'Custom instructions outside the 6-invariant rubric are disabled.'
        });
        return;
      }
    }
    const expectedTag = isGeniusMode ? 'GENIUS DEEP-DIVE' : 'NORMIE BREAKDOWN';

    const existingBreakdown =
      overrideQuestion !== null
        ? null
        : (invLogs[logKey] || []).find(
            (item) =>
              item.kind === 'BREAKDOWN' &&
              !isResponseTextTruncated(item.body) &&
              item.verdictTag === expectedTag &&
              String(item.userPrompt || '')
                .trim()
                .toLowerCase() === userQuestion.toLowerCase()
          );
    if (existingBreakdown) {
      setZeroTokenHits((c) => c + 1);
      setSingleInvNotice({
        type: 'warn',
        text: `0-Credit Archive Hit: ${expectedTag} is already archived below. Type a new specific sub-question if you want a custom breakdown.`
      });
      return;
    }

    if (strictCreditLock && !isAdminSession) {
      setSingleInvNotice({
        type: 'warn',
        text: 'Strict Credit Shield is active — unlock in the Archive menu to generate new AI breakdowns.'
      });
      return;
    }

    setSingleInvNotice(null);
    setSingleInvBusy({ key: logKey, mode: 'BREAKDOWN' });

    try {
      const idToken = await getFirebaseIdToken();
      const response = await fetch('/api/invariant', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(idToken ? { Authorization: `Bearer ${idToken}` } : {})
        },
        body: JSON.stringify({
          mode: 'BREAKDOWN',
          targetAudit,
          invId,
          userInput: userQuestion,
          isGeniusMode,
          timelineYear,
          sandbox: Boolean(
            isSandboxMode ||
              sandboxTickerSet.has(targetAudit.ticker) ||
              isWhitepaperSandboxAudit(targetAudit)
          )
        })
      });

      const payload = (await response.json().catch(() => null)) as {
        bodyText?: string;
        sources?: GroundingSource[];
        error?: string;
      } | null;

      if (!response.ok || !payload?.bodyText) {
        throw new Error(payload?.error || `Breakdown failed (HTTP ${response.status}).`);
      }

      const timeStamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      const entry: InvariantLogEntry = {
        id: `${Date.now()}-breakdown`,
        kind: 'BREAKDOWN',
        timestamp: timeStamp,
        verdictTag: expectedTag,
        headline: userQuestion
          ? `Deep-Dive Breakdown // ${targetInv.id} ${targetInv.shortName}`
          : `Expanded Forensic Mechanics // ${targetInv.id} ${targetInv.shortName}`,
        userPrompt: userQuestion || null,
        body: payload.bodyText,
        sources: Array.isArray(payload.sources) ? payload.sources : []
      };

      const filteredPrior = (invLogs[logKey] || []).filter(
        (item) =>
          !(
            item.kind === 'BREAKDOWN' &&
            item.verdictTag === expectedTag &&
            String(item.userPrompt || '')
              .trim()
              .toLowerCase() === userQuestion.toLowerCase() &&
            (overrideQuestion !== null || isResponseTextTruncated(item.body))
          )
      );

      const nextLogsMap: Record<string, InvariantLogEntry[]> = {
        ...invLogs,
        [logKey]: [entry, ...filteredPrior]
      };
      setInvLogs(nextLogsMap);
      if (userQuestion && overrideQuestion === null) {
        setInvPromptInputs((prev) => ({ ...prev, [logKey]: '' }));
      }
      if (!isSandboxMode && !sandboxTickerSet.has(targetAudit.ticker)) {
        await persistAuditToArchive(targetAudit, nextLogsMap);
      }
    } catch (err) {
      setSingleInvNotice({
        type: 'error',
        text: `Unable to generate breakdown (${
          err instanceof Error ? err.message : 'Please retry'
        }).`
      });
    } finally {
      setSingleInvBusy(null);
    }
  };

  const handleSearchSubmit = async (e?: FormEvent<HTMLFormElement>) => {
    if (e) e.preventDefault();
    const rawDraft = searchInput.trim();
    if (!rawDraft || isAuditing) return;
    trackDotDiscovery('hands_on_tool');

    const queryGuardrail = validateStrictSearchTickerQuery(rawDraft);
    if (!queryGuardrail.ok) {
      setAuditError(
        queryGuardrail.error ||
          `Search is limited to tickers or short asset names (${MAX_AUDIT_SEARCH_CHARS} characters max).`
      );
      return;
    }
    const rawQuery = queryGuardrail.sanitizedQuery;

    const normalized = rawQuery
      .replace(/^\$/, '')
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, '');

    const canonicalTarget = resolveCanonicalAssetTicker(normalized);
    const cachedKey = audits[normalized]
      ? normalized
      : canonicalTarget && audits[canonicalTarget]
      ? canonicalTarget
      : ALIAS_MAP[normalized] && audits[ALIAS_MAP[normalized]]
      ? ALIAS_MAP[normalized]
      : dynamicAliases[normalized] && audits[dynamicAliases[normalized]]
      ? dynamicAliases[normalized]
      : Object.keys(audits).find((k) => {
          const cand = audits[k];
          if (!cand) return false;
          if (cand.name.toUpperCase().replace(/[^A-Z0-9]/g, '') === normalized) return true;
          return Array.isArray(cand.queryAliases) && cand.queryAliases.includes(normalized);
        });

    if (cachedKey) {
      trackDotDiscovery('inspect_asset');
      const cachedRoot = audits[cachedKey];
      const existedAtSelectedYear =
        timelineYear === 'PRESENT' ||
        resolveAssetGenesisYear(cachedKey, cachedRoot) <=
          getGlobalTimelineStop(timelineYear).numericYear;
      if (
        cachedRoot &&
        existedAtSelectedYear &&
        !hasDedicatedTimelineCoverage(cachedRoot, timelineYear) &&
        (!strictCreditLock || isAdminSession)
      ) {
        await performLiveGroundedAudit(cachedKey, cachedRoot, timelineYear);
        return;
      }
      await performArchivePullAudit(cachedKey);
      return;
    }

    // Refresh shared backend + Cloud Firestore archive right before consuming a live audit slot
    // so if another visitor or browser synced this ticker, we pull it at 0 API credits
    const freshServerAudits = await syncSharedBackendArchive(true, true);
    const lateServerHit =
      freshServerAudits[normalized] ||
      (canonicalTarget && freshServerAudits[canonicalTarget]) ||
      Object.values(freshServerAudits).find(
        (cand) =>
          cand.name.toUpperCase().replace(/[^A-Z0-9]/g, '') === normalized ||
          (Array.isArray(cand.queryAliases) && cand.queryAliases.includes(normalized))
      );
    if (lateServerHit && hasDedicatedTimelineCoverage(lateServerHit, timelineYear)) {
      await performArchivePullAudit(lateServerHit.ticker, lateServerHit);
      return;
    }

    if (strictCreditLock && !isAdminSession) {
      setAuditError(
        `Credit Shield Lock is ON: "${rawQuery}" is not in the archive yet. Unlock in the Archive menu to audit new unarchived tokens.`
      );
      return;
    }

    await performLiveGroundedAudit(rawQuery, null, timelineYear);
  };

  const openWartimeSimTab = useCallback(() => {
    trackDotDiscovery('hands_on_tool');
    trackDotDiscovery('open_vault_or_charts');
    setModalInvId((prev) => prev || '04');
    setModalViewMode('WARTIME_SIM');
  }, [trackDotDiscovery]);

  const scrollToSyncComparison = useCallback(() => {
    if (typeof window === 'undefined') return;
    window.requestAnimationFrame(() => {
      setTimeout(() => {
        if (syncComparisonAnchorRef.current) {
          syncComparisonAnchorRef.current.scrollIntoView({
            behavior: 'smooth',
            block: 'nearest'
          });
        }
      }, 70);
    });
  }, []);

  const closeTutorial = useCallback(
    (markSeen = true, options?: { resetToHome?: boolean }) => {
      if (markSeen && typeof window !== 'undefined') {
        markCurrentTutorialSeen(window.localStorage);
      }
      setIsTutorialOpen(false);

      if (options?.resetToHome !== false) {
        pendingDeepLinkRef.current = null;
        setActiveKey(null);
        setPinnedKeys([]);
        setExitingPins([]);
        setHoveredInvId(null);
        setHoveredPinTicker(null);
        setIsArenaHovered(false);
        setExpandAllOrbits(false);
        setExpandedSyncInvId(null);
        setConfirmFullReauditKey(null);
        setSelectedEpochIdx(null);
        setAuditError(null);
        setSearchInput('');
        setIsGeniusMode(false);
        setTimelineYear('PRESENT');
        setModalInvId(null);
        setIsRubricOpen(false);
        setIsArchiveModalOpen(false);
        setIsGainsModalOpen(false);
        setIsDonateModalOpen(false);
        setIsGenesisModalOpen(false);

        if (typeof window !== 'undefined') {
          document.title = 'The Truth — Thermodynamic Audit';
          const cleanUrl = buildCleanHomeUrl(window.location.pathname, window.location.search);
          if (`${window.location.pathname}${window.location.search}` !== cleanUrl) {
            window.history.replaceState(null, '', cleanUrl);
          }
          if (window.scrollY > 0) {
            window.scrollTo({ top: 0, behavior: 'auto' });
          }
        }
      }
    },
    []
  );

  const handleTutorialStepChange = useCallback(
    (nextRawIdx: number) => {
      const stepsForMode = isMobileViewport ? MOBILE_TUTORIAL_STEPS : TUTORIAL_STEPS;
      const nextIdx = clampTutorialStepIndex(nextRawIdx, stepsForMode.length);
      const nextStep = stepsForMode[nextIdx];
      setTutorialStepIndex(nextIdx);

      if (!nextStep || isAuditing) return;

      if (nextStep.targetId === 'center-arena') {
        if (!activeKey && validPinnedKeys.length === 0) {
          setActiveKey('BTC');
        } else if (isMultiStage && validPinnedKeys.length > 0 && !activeKey) {
          setActiveKey(validPinnedKeys[0]);
        }
        if (isMultiStage) {
          setPinnedKeys([]);
          setActiveKey(activeKey || 'BTC');
        }
        setIsArenaHovered(true);
      } else if (nextStep.targetId === 'pin-compare') {
        if (!isMultiStage && !activeKey) {
          setActiveKey('BTC');
        }
      }
    },
    [activeKey, isAuditing, isMobileViewport, isMultiStage, validPinnedKeys]
  );

  const startTutorial = useCallback(() => {
    setModalInvId(null);
    setIsRubricOpen(false);
    setIsArchiveModalOpen(false);
    setIsGainsModalOpen(false);
    setIsDonateModalOpen(false);
    setTutorialStepIndex(0);
    setIsTutorialOpen(true);
  }, []);

  const handleTutorialAction = useCallback(
    (actionId: TutorialActionId) => {
      switch (actionId) {
        case 'focus-search': {
          const searchEl = document.getElementById('truth-audit-search') as HTMLInputElement | null;
          searchEl?.focus();
          break;
        }
        case 'load-btc-fission': {
          trackDotDiscovery('inspect_asset');
          setPinnedKeys([]);
          setActiveKey('BTC');
          setHoveredInvId(null);
          setIsArenaHovered(true);
          break;
        }
        case 'toggle-genius': {
          trackDotDiscovery('switch_depth');
          setIsGeniusMode(true);
          break;
        }
        case 'demo-time-machine': {
          trackDotDiscovery('use_time_machine');
          setSelectedEpochIdx(null);
          setTimelineYear((prev) => (prev === '2016' ? 'PRESENT' : '2016'));
          break;
        }
        case 'demo-constellation': {
          trackDotDiscovery('pin_constellation');
          setPinnedKeys(['BTC', 'ETH']);
          setActiveKey('BTC');
          setExpandAllOrbits(false);
          setExpandedSyncInvId(null);
          setHoveredInvId(null);
          break;
        }
        case 'open-gains-modal': {
          trackDotDiscovery('open_vault_or_charts');
          closeTutorial(true);
          setIsGainsModalOpen(true);
          break;
        }
        case 'open-wartime-sim': {
          trackDotDiscovery('hands_on_tool');
          closeTutorial(true, { resetToHome: false });
          if (!activeKey) setActiveKey('BTC');
          openWartimeSimTab();
          break;
        }
      }
    },
    [activeKey, closeTutorial, openWartimeSimTab, trackDotDiscovery]
  );

  // =========================================================================
  // 5-SECOND TRUTH DOT HOLD -> RADIAL SUPERNOVA EXPLOSION -> GENESIS THESIS
  // =========================================================================
  const triggerTruthSupernova = useCallback(() => {
    if (truthDotRafRef.current !== null && typeof window !== 'undefined') {
      window.cancelAnimationFrame(truthDotRafRef.current);
      truthDotRafRef.current = null;
    }
    truthDotStartRef.current = null;
    truthDotBaseChargeRef.current = 0;
    truthDotLiveChargeRef.current = 0;
    truthDotIdleAnchorRef.current = { charge: 0, atMs: 0 };
    setIsDotActivelyHeld(false);
    setEffectiveDotCharge(0);
    heroQuoteReader.setHovered(truthDotHoveredRef.current);
    truthDotTriggeredRef.current = true;
    setDotDiscoveryState((prev) => {
      const next = markDotGenesisDiscovered(prev);
      if (next !== prev) {
        saveDotDiscoveryState(next);
      }
      return next;
    });
    setTruthExplosionActive(true);
    if (truthExplosionTimerRef.current) clearTimeout(truthExplosionTimerRef.current);
    setTimeout(() => {
      setIsGenesisModalOpen(true);
    }, 340);
    truthExplosionTimerRef.current = setTimeout(() => {
      setTruthExplosionActive(false);
      truthDotTriggeredRef.current = false;
    }, 820);
  }, [heroQuoteReader]);

  const ensureDotPhysicsLoop = useCallback(() => {
    if (typeof window === 'undefined' || truthDotRafRef.current !== null) return;
    let lastCommitMs = 0;

    const tick = (now: number) => {
      truthDotRafRef.current = null;

      if (truthDotStartRef.current !== null) {
        const elapsed = now - truthDotStartRef.current;
        const nextCharge = computeDotHoldProgress(truthDotBaseChargeRef.current, elapsed);
        truthDotLiveChargeRef.current = nextCharge;
        if (now - lastCommitMs >= 32 || nextCharge >= 1) {
          lastCommitMs = now;
          setEffectiveDotCharge(nextCharge);
        }
        if (nextCharge >= 1) {
          triggerTruthSupernova();
          return;
        }
        truthDotRafRef.current = window.requestAnimationFrame(tick);
        return;
      }

      // No energy is being put into the dot — discharge stored energy back to 0
      const anchor = truthDotIdleAnchorRef.current;
      if (anchor.charge <= 0) {
        truthDotLiveChargeRef.current = 0;
        setEffectiveDotCharge(0);
        return;
      }

      const nextCharge = computeDotDischargedCharge(anchor.charge, now - anchor.atMs);
      truthDotLiveChargeRef.current = nextCharge;
      if (nextCharge <= 0) {
        truthDotIdleAnchorRef.current = { charge: 0, atMs: now };
        setEffectiveDotCharge(0);
        return;
      }

      if (now - lastCommitMs >= 32) {
        lastCommitMs = now;
        setEffectiveDotCharge(nextCharge);
      }
      truthDotRafRef.current = window.requestAnimationFrame(tick);
    };

    truthDotRafRef.current = window.requestAnimationFrame(tick);
  }, [triggerTruthSupernova]);

  const cancelTruthDotHold = useCallback(
    (commitClickImpulse = false) => {
      if (truthDotStartRef.current === null) {
        return;
      }
      const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
      const heldElapsed = Math.max(0, now - truthDotStartRef.current);
      const baseCharge = truthDotBaseChargeRef.current;
      truthDotStartRef.current = null;
      setIsDotActivelyHeld(false);
      heroQuoteReader.setHovered(truthDotHoveredRef.current);

      if (truthDotTriggeredRef.current) {
        return;
      }

      let peakCharge = computeDotHoldProgress(baseCharge, heldElapsed);
      if (commitClickImpulse) {
        truthDotLastReleaseMsRef.current = now;
        if (heldElapsed < DOT_HOLD_ENGAGE_DELAY_MS) {
          const step = advanceDotClickCharge(baseCharge);
          if (step.triggered) {
            triggerTruthSupernova();
            return;
          }
          peakCharge = step.nextCharge;
        } else if (peakCharge >= 1) {
          triggerTruthSupernova();
          return;
        }
      }

      truthDotLiveChargeRef.current = peakCharge;
      truthDotIdleAnchorRef.current = { charge: peakCharge, atMs: now };
      setEffectiveDotCharge(peakCharge);
      ensureDotPhysicsLoop();
    },
    [ensureDotPhysicsLoop, heroQuoteReader, triggerTruthSupernova]
  );

  const bankSyntheticDotClick = useCallback(() => {
    if (isGenesisModalOpen || truthExplosionActive || truthDotTriggeredRef.current) return;
    if (truthDotStartRef.current !== null) return;
    const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
    if (now - truthDotLastReleaseMsRef.current <= 90) return;
    truthDotLastReleaseMsRef.current = now;

    const currentCharge =
      truthDotIdleAnchorRef.current.charge > 0
        ? computeDotDischargedCharge(
            truthDotIdleAnchorRef.current.charge,
            now - truthDotIdleAnchorRef.current.atMs
          )
        : truthDotLiveChargeRef.current;

    const { nextCharge, triggered } = advanceDotClickCharge(currentCharge);
    if (triggered) {
      triggerTruthSupernova();
      return;
    }
    truthDotLiveChargeRef.current = nextCharge;
    truthDotIdleAnchorRef.current = { charge: nextCharge, atMs: now };
    setEffectiveDotCharge(nextCharge);
    ensureDotPhysicsLoop();
  }, [ensureDotPhysicsLoop, isGenesisModalOpen, triggerTruthSupernova, truthExplosionActive]);

  const startTruthDotHold = useCallback(() => {
    if (typeof window === 'undefined' || isGenesisModalOpen || truthExplosionActive) return;
    if (truthDotStartRef.current !== null) {
      cancelTruthDotHold(false);
    }
    truthDotTriggeredRef.current = false;
    const now = performance.now();
    const liveCharge =
      truthDotIdleAnchorRef.current.charge > 0
        ? computeDotDischargedCharge(
            truthDotIdleAnchorRef.current.charge,
            now - truthDotIdleAnchorRef.current.atMs
          )
        : truthDotLiveChargeRef.current;

    truthDotBaseChargeRef.current = liveCharge;
    truthDotLiveChargeRef.current = liveCharge;
    truthDotStartRef.current = now;
    setIsDotActivelyHeld(true);
    setEffectiveDotCharge(liveCharge);
    heroQuoteReader.setHovered(true);
    ensureDotPhysicsLoop();
  }, [
    cancelTruthDotHold,
    ensureDotPhysicsLoop,
    heroQuoteReader,
    isGenesisModalOpen,
    truthExplosionActive
  ]);

  useEffect(() => {
    return () => {
      if (truthDotRafRef.current !== null && typeof window !== 'undefined') {
        window.cancelAnimationFrame(truthDotRafRef.current);
      }
      if (truthExplosionTimerRef.current) clearTimeout(truthExplosionTimerRef.current);
    };
  }, []);

  // =========================================================================
  // URL DEEP-LINK INITIALIZATION (?compare=, ?asset=, ?mode=, ?lab=, ?genesis=)
  // =========================================================================
  const pendingDeepLinkRef = useRef<ReturnType<typeof parseDeepLinkSearchParams> | null>(
    typeof window !== 'undefined' ? parseDeepLinkSearchParams(window.location.search) : null
  );
  const deepLinkFlagsAppliedRef = useRef(false);

  useEffect(() => {
    const dl = pendingDeepLinkRef.current;
    if (!dl || !dl.hasDeepLink) return;

    if (!deepLinkFlagsAppliedRef.current) {
      deepLinkFlagsAppliedRef.current = true;
      if (dl.mode === 'NORMIE') setIsGeniusMode(false);
      else if (dl.mode === 'GENIUS' || dl.compareTickers.length > 0 || dl.assetTicker) {
        setIsGeniusMode(true);
      }
      if (dl.openArchiveModal) setIsArchiveModalOpen(true);
      if (dl.openGainsModal) setIsGainsModalOpen(true);
      if (dl.openRubricModal) setIsRubricOpen(true);
      if (dl.openGenesisModal) setIsGenesisModalOpen(true);
    }

    if (dl.compareTickers.length >= 2) {
      const resolved = dl.compareTickers
        .map((tk) => findArchivedAudit(audits, tk, dynamicAliases)?.ticker || null)
        .filter((t): t is string => Boolean(t));
      if (resolved.length === dl.compareTickers.length) {
        setPinnedKeys(resolved);
        setActiveKey(resolved[0]);
        setIsTutorialOpen(false);
        pendingDeepLinkRef.current = null;
        return;
      }
    }

    if (dl.assetTicker) {
      const hit = findArchivedAudit(audits, dl.assetTicker, dynamicAliases);
      if (hit) {
        setPinnedKeys([]);
        setActiveKey(hit.ticker);
        setIsTutorialOpen(false);
        if (dl.openWartimeLab) {
          setModalInvId('04');
          setModalViewMode('WARTIME_SIM');
        } else if (dl.invariantId) {
          setModalViewMode('INVARIANT');
          setModalInvId(dl.invariantId);
        }
        pendingDeepLinkRef.current = null;
      }
    }
  }, [audits, dynamicAliases]);

  // =========================================================================
  // GLOBAL ARCHIVE-ONLY BROWSER AGENT HOOK & WEBMCP TOOL REGISTRATION
  // =========================================================================
  const agentSnapshotRef = useRef({
    audits,
    dynamicAliases,
    isGeniusMode,
    activeKey,
    validPinnedKeys,
    isAnyModalOpen
  });
  agentSnapshotRef.current = {
    audits,
    dynamicAliases,
    isGeniusMode,
    activeKey,
    validPinnedKeys,
    isAnyModalOpen
  };

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const preloadedSet = PRELOADED_TICKER_SET;

    const openAgentModal = (
      kind: 'RUBRIC' | 'ARCHIVE' | 'GAINS' | 'GENESIS_EASTER_EGG' | 'WARTIME_LAB' | null
    ) => {
      setModalInvId(null);
      setIsRubricOpen(false);
      setIsArchiveModalOpen(false);
      setIsGainsModalOpen(false);
      setIsDonateModalOpen(false);
      setIsGenesisModalOpen(false);
      if (kind === 'RUBRIC') setIsRubricOpen(true);
      else if (kind === 'ARCHIVE') setIsArchiveModalOpen(true);
      else if (kind === 'GAINS') setIsGainsModalOpen(true);
      else if (kind === 'GENESIS_EASTER_EGG') setIsGenesisModalOpen(true);
      else if (kind === 'WARTIME_LAB') {
        const snap = agentSnapshotRef.current;
        if (!snap.activeKey) setActiveKey('KAS');
        setModalInvId('04');
        setModalViewMode('WARTIME_SIM');
      }
      return { ok: true, archiveOnly: true, opened: kind };
    };

    const agentApi = {
      isArchiveOnly: true as const,
      version: '1.0.0',
      getState: () => {
        const snap = agentSnapshotRef.current;
        return {
          archiveOnly: true as const,
          creditsUsed: 0,
          activeTicker: snap.activeKey,
          pinnedTickers: snap.validPinnedKeys,
          mode: snap.isGeniusMode ? ('GENIUS' as const) : ('NORMIE' as const),
          archivedCount: Object.keys(snap.audits).length,
          isModalOpen: snap.isAnyModalOpen
        };
      },
      listArchived: (filters: ArchivedAuditListFilters = {}) => {
        const snap = agentSnapshotRef.current;
        const list = listArchivedAudits(snap.audits, filters, preloadedSet);
        return {
          ok: true,
          archiveOnly: true as const,
          creditsUsed: 0,
          count: list.length,
          audits: list
        };
      },
      getAudit: (ticker: string) => {
        const snap = agentSnapshotRef.current;
        const hit = findArchivedAudit(snap.audits, ticker, snap.dynamicAliases);
        if (!hit) {
          return {
            ok: false,
            archiveOnly: true as const,
            archived: false,
            creditsUsed: 0,
            error: `Asset "${ticker}" is not in the Archive. Strictly archive-only hook never calls Gemini.`
          };
        }
        return {
          ok: true,
          archiveOnly: true as const,
          archived: true,
          creditsUsed: 0,
          summary: summarizeArchivedAudit(hit, preloadedSet),
          audit: hit
        };
      },
      selectAsset: (
        ticker: string,
        opts: { mode?: 'NORMIE' | 'GENIUS'; lab?: 'wartime'; invId?: string } = {}
      ) => {
        const snap = agentSnapshotRef.current;
        const hit = findArchivedAudit(snap.audits, ticker, snap.dynamicAliases);
        if (!hit) {
          return {
            ok: false,
            archiveOnly: true as const,
            archived: false,
            creditsUsed: 0,
            error: `Asset "${ticker}" is not archived.`
          };
        }
        setIsTutorialOpen(false);
        setPinnedKeys([]);
        setActiveKey(hit.ticker);
        setHoveredInvId(null);
        setModalInvId(null);
        if (opts.mode === 'NORMIE') setIsGeniusMode(false);
        else setIsGeniusMode(true);
        if (opts.lab === 'wartime') {
          setModalInvId('04');
          setModalViewMode('WARTIME_SIM');
        } else if (opts.invId && /^0?[1-6]$/.test(opts.invId)) {
          setModalViewMode('INVARIANT');
          setModalInvId(opts.invId.padStart(2, '0'));
        }
        return {
          ok: true,
          archiveOnly: true as const,
          creditsUsed: 0,
          selectedTicker: hit.ticker,
          summary: summarizeArchivedAudit(hit, preloadedSet),
          audit: hit
        };
      },
      compareArchived: (
        tickers: string[],
        mode?: 'NORMIE' | 'GENIUS'
      ) => {
        const snap = agentSnapshotRef.current;
        const resolvedMode = mode === 'NORMIE' ? 'NORMIE' : 'GENIUS';
        const comp = buildArchiveComparison(snap.audits, tickers, {
          mode: resolvedMode,
          dynamicAliases: snap.dynamicAliases,
          preloadedTickers: preloadedSet
        });
        if (comp.ok) {
          setIsTutorialOpen(false);
          setModalInvId(null);
          setIsRubricOpen(false);
          setIsArchiveModalOpen(false);
          setIsGainsModalOpen(false);
          setIsGenesisModalOpen(false);
          setIsGeniusMode(resolvedMode === 'GENIUS');
          setPinnedKeys(comp.tickers);
          setActiveKey(comp.tickers[0]);
          setHoveredInvId(null);
        }
        return comp;
      },
      researchArchive: (
        question: string,
        opts: { mode?: 'NORMIE' | 'GENIUS'; syncUi?: boolean } = {}
      ) => {
        const snap = agentSnapshotRef.current;
        const resolvedMode = opts.mode === 'NORMIE' ? 'NORMIE' : 'GENIUS';
        const result = answerArchiveResearchQuestion(snap.audits, question, {
          mode: resolvedMode,
          dynamicAliases: snap.dynamicAliases,
          preloadedTickers: preloadedSet
        });
        if (opts.syncUi !== false && result.ok && result.matchedTickers.length > 0) {
          setIsTutorialOpen(false);
          setIsGeniusMode(resolvedMode === 'GENIUS');
          if (result.matchedTickers.length >= 2) {
            setPinnedKeys(result.matchedTickers);
            setActiveKey(result.matchedTickers[0]);
          } else {
            setPinnedKeys([]);
            setActiveKey(result.matchedTickers[0]);
          }
        }
        return result;
      },
      clearSelection: () => {
        setPinnedKeys([]);
        setActiveKey(null);
        setHoveredInvId(null);
        setExpandedSyncInvId(null);
        setModalInvId(null);
        return { ok: true, archiveOnly: true as const };
      },
      setDepthMode: (mode: 'NORMIE' | 'GENIUS') => {
        setIsGeniusMode(mode === 'GENIUS');
        return { ok: true, mode: mode === 'GENIUS' ? 'GENIUS' : 'NORMIE' };
      },
      getRubric: () => buildAgentRubricReference(agentSnapshotRef.current.audits),
      getGains: () => buildAgentGainsReference(agentSnapshotRef.current.audits),
      getOriginThesis: (mode: 'NORMIE' | 'GENIUS' = 'GENIUS') =>
        buildAgentOriginThesisReference(mode),
      openModal: openAgentModal
    };

    const win = window as unknown as {
      __THE_TRUTH_AGENT__?: typeof agentApi;
    };
    win.__THE_TRUTH_AGENT__ = agentApi;

    const onMessage = (event: MessageEvent) => {
      const data = event?.data as
        | { type?: string; id?: string | number; action?: string; payload?: Record<string, unknown> }
        | undefined;
      if (!data || data.type !== 'THE_TRUTH_AGENT_COMMAND') return;
      let result: unknown = { ok: false, error: 'Unsupported command.' };
      const p = data.payload || {};
      if (data.action === 'getState') result = agentApi.getState();
      else if (data.action === 'listArchived')
        result = agentApi.listArchived(p as ArchivedAuditListFilters);
      else if (data.action === 'getAudit') result = agentApi.getAudit(String(p.ticker || ''));
      else if (data.action === 'getRubric') result = agentApi.getRubric();
      else if (data.action === 'getGains') result = agentApi.getGains();
      else if (data.action === 'getOriginThesis')
        result = agentApi.getOriginThesis(String(p.mode || 'GENIUS') as never);
      else if (data.action === 'selectAsset')
        result = agentApi.selectAsset(String(p.ticker || ''), p as never);
      else if (data.action === 'compareArchived')
        result = agentApi.compareArchived(
          Array.isArray(p.tickers) ? p.tickers.map(String) : [],
          p.mode as never
        );
      else if (data.action === 'researchArchive')
        result = agentApi.researchArchive(String(p.question || ''), p as never);
      else if (data.action === 'clearSelection') result = agentApi.clearSelection();
      else if (data.action === 'setDepthMode')
        result = agentApi.setDepthMode(String(p.mode || 'NORMIE') as never);
      else if (data.action === 'openModal')
        result = agentApi.openModal((p.kind as never) || null);

      if (event.source && typeof (event.source as Window).postMessage === 'function') {
        (event.source as Window).postMessage(
          { type: 'THE_TRUTH_AGENT_RESPONSE', id: data.id ?? null, result },
          event.origin && event.origin !== 'null' ? event.origin : '*'
        );
      }
    };
    window.addEventListener('message', onMessage);

    // Optional W3C WebMCP navigator.modelContext tool registration (strictly archive-only)
    const navWithMcp = navigator as Navigator & {
      modelContext?: {
        registerTool?: (tool: {
          name: string;
          description: string;
          inputSchema: Record<string, unknown>;
          execute: (args: Record<string, unknown>) => Promise<unknown> | unknown;
        }) => void;
        unregisterTool?: (name: string) => void;
      };
    };
    const registeredWebMcpNames: string[] = [];
    if (navWithMcp.modelContext?.registerTool) {
      const webMcpDefs = [
        {
          name: 'truth_list_archived',
          description:
            'List verified archived crypto & physical commodity audits in The Truth (0 AI credits).',
          inputSchema: {
            type: 'object',
            properties: {
              basket: { type: 'string', enum: ['ALL', 'PASSED', 'FAILED'] },
              q: { type: 'string' }
            }
          },
          execute: (args: Record<string, unknown>) =>
            agentApi.listArchived(args as ArchivedAuditListFilters)
        },
        {
          name: 'truth_compare_archived',
          description:
            'Compare 2–4 archived assets side-by-side inside the UI constellation (strictly archive-only).',
          inputSchema: {
            type: 'object',
            required: ['tickers'],
            properties: {
              tickers: { type: 'array', items: { type: 'string' }, minItems: 2, maxItems: 4 },
              mode: { type: 'string', enum: ['NORMIE', 'GENIUS'] }
            }
          },
          execute: (args: Record<string, unknown>) =>
            agentApi.compareArchived(
              Array.isArray(args.tickers) ? args.tickers.map(String) : [],
              args.mode as never
            )
        },
        {
          name: 'truth_get_rubric',
          description:
            'Pillar 2: Fetch deterministic 6-invariant quantitative grading brackets, curves, and 100% mathematical consistency verification.',
          inputSchema: { type: 'object', properties: {} },
          execute: () => agentApi.getRubric()
        },
        {
          name: 'truth_get_live_gains',
          description:
            'Pillar 3: Fetch Passed (E > 0) vs Failed (E = 0) cohort returns and KAS, BTC, Gold, S&P 500 vs FRED US M2 money supply.',
          inputSchema: { type: 'object', properties: {} },
          execute: () => agentApi.getGains()
        },
        {
          name: 'truth_get_origin_thesis',
          description:
            'Pillar 4: Fetch the 23-axiom First-Principles Origin Thesis ("Physics Over Consensus") and equations.',
          inputSchema: {
            type: 'object',
            properties: { mode: { type: 'string', enum: ['NORMIE', 'GENIUS'] } }
          },
          execute: (args: Record<string, unknown>) =>
            agentApi.getOriginThesis(String(args?.mode || 'GENIUS') as never)
        },
        {
          name: 'truth_research_archive',
          description:
            'Answer cryptocurrency comparison, grading consistency, M2 gains, origin thesis, or Proof-of-Stake vs Proof-of-Work questions strictly from archived reference data.',
          inputSchema: {
            type: 'object',
            required: ['question'],
            properties: {
              question: { type: 'string' },
              mode: { type: 'string', enum: ['NORMIE', 'GENIUS'] }
            }
          },
          execute: (args: Record<string, unknown>) =>
            agentApi.researchArchive(String(args.question || ''), { mode: args.mode as never })
        }
      ];
      for (const toolDef of webMcpDefs) {
        try {
          navWithMcp.modelContext.registerTool(toolDef);
          registeredWebMcpNames.push(toolDef.name);
        } catch {
          // Ignore browser WebMCP differences
        }
      }
    }

    return () => {
      window.removeEventListener('message', onMessage);
      delete win.__THE_TRUTH_AGENT__;
      if (navWithMcp.modelContext?.unregisterTool) {
        for (const tName of registeredWebMcpNames) {
          try {
            navWithMcp.modelContext.unregisterTool(tName);
          } catch {
            // Ignore cleanup errors
          }
        }
      }
    };
  }, []);

  const passedSidebarInnerNode = useMemo(
    () => (
      <>
        <div className="w-full shrink-0 flex items-center justify-between pb-2.5 border-b border-white/[0.06] font-mono text-[10px] uppercase tracking-widest">
          <span className="flex items-center gap-1.5 text-[#49EACB] font-semibold">
            <span className="w-2 h-2 rounded-full bg-[#49EACB] shadow-[0_0_8px_#49EACB]" />
            <span>Passed // E &gt; 0</span>
          </span>
          <span className="text-neutral-500 hidden xl:inline">{passedTickers.length} Harmonic</span>
          <span className="text-neutral-500 xl:hidden">{passedTickers.length}</span>
        </div>

        <button
          type="button"
          onClick={() => setIsGainsModalOpen(true)}
          title="Open Live Thermodynamic Gains & Cohort Divergence Chart"
          className="w-full shrink-0 py-1.5 mb-1 border-b border-white/[0.05] flex items-center justify-between gap-1 font-mono text-[9.5px] text-[#49EACB]/85 hover:text-[#49EACB] transition-colors text-left cursor-pointer group"
        >
          <span className="truncate group-hover:underline underline-offset-2 font-semibold tabular-nums">
            {formatPctSigned(basketGainsSummary.passCycleAvg)}
          </span>
          <span className="shrink-0 opacity-75 group-hover:translate-x-0.5 transition-transform">
            →
          </span>
        </button>

        <div className="-mx-2.5 w-[calc(100%+20px)] overflow-y-auto no-scrollbar px-3.5 py-3.5 xl:py-4 space-y-2.5">
          <div className="flex flex-wrap items-center justify-center gap-2 lg:gap-3 xl:gap-3.5">
            {corePassedTickers.map((tk, idx) => (
              <HarmonicProjectBubble
                key={tk}
                item={displayAudits[tk]}
                isSelected={activeKey === tk}
                isPinnedItem={pinnedStageSet.has(tk)}
                onSelectTicker={stableSelectTicker}
                onTogglePin={stableTogglePin}
                seedIndex={idx}
                sizePx={displayMetrics.sidebarBubbleSizePx}
              />
            ))}
          </div>
          {ecosystemPassedTickers.length > 0 && (
            <div className="pt-2 border-t border-white/[0.06] space-y-2">
              <div className="font-mono text-[9px] uppercase tracking-widest text-indigo-300/80 text-center">
                Ecosystem / Overlays ({ecosystemPassedTickers.length})
              </div>
              <div className="flex flex-wrap items-center justify-center gap-2 lg:gap-3">
                {ecosystemPassedTickers.map((tk, idx) => (
                  <HarmonicProjectBubble
                    key={tk}
                    item={displayAudits[tk]}
                    isSelected={activeKey === tk}
                    isPinnedItem={pinnedStageSet.has(tk)}
                    onSelectTicker={stableSelectTicker}
                    onTogglePin={stableTogglePin}
                    seedIndex={idx + 30}
                    sizePx={displayMetrics.sidebarBubbleSizePx}
                  />
                ))}
              </div>
            </div>
          )}
          {sandboxPassedTickers.length > 0 && (
            <div
              data-testid="passed-builder-sandbox-section"
              className="pt-2 border-t border-amber-400/20 space-y-2"
            >
              <div className="font-mono text-[9px] uppercase tracking-widest text-amber-300/90 text-center flex items-center justify-center gap-1">
                <FlaskConical className="w-2.5 h-2.5 shrink-0" />
                <span>Builder Sandbox ({sandboxPassedTickers.length})</span>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-2 lg:gap-3">
                {sandboxPassedTickers.map((tk, idx) => (
                  <HarmonicProjectBubble
                    key={tk}
                    item={displayAudits[tk]}
                    isSelected={activeKey === tk}
                    isPinnedItem={pinnedStageSet.has(tk)}
                    onSelectTicker={stableSelectTicker}
                    onTogglePin={stableTogglePin}
                    seedIndex={idx + 42}
                    sizePx={displayMetrics.sidebarBubbleSizePx}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      </>
    ),
    [
      displayMetrics.sidebarBubbleSizePx,
      passedTickers.length,
      basketGainsSummary.passCycleAvg,
      corePassedTickers,
      ecosystemPassedTickers,
      sandboxPassedTickers,
      displayAudits,
      activeKey,
      pinnedStageSet,
      stableSelectTicker,
      stableTogglePin
    ]
  );

  const failedSidebarInnerNode = useMemo(
    () => (
      <>
        <div className="w-full shrink-0 flex items-center justify-between pb-2.5 border-b border-white/[0.06] font-mono text-[10px] uppercase tracking-widest">
          <span className="flex items-center gap-1.5 text-[#EF4444] font-semibold">
            <span className="w-2 h-2 rounded-full bg-[#EF4444] shadow-[0_0_8px_#EF4444]" />
            <span>Failed // E = 0</span>
          </span>
          <span className="text-neutral-500 hidden xl:inline">{failedTickers.length} Flatlined</span>
          <span className="text-neutral-500 xl:hidden">{failedTickers.length}</span>
        </div>

        <button
          type="button"
          onClick={() => setIsGainsModalOpen(true)}
          title="Open Live Thermodynamic Gains & Cohort Divergence Chart"
          className="w-full shrink-0 py-1.5 mb-1 border-b border-white/[0.05] flex items-center justify-between gap-1 font-mono text-[9.5px] text-[#EF4444]/85 hover:text-[#EF4444] transition-colors text-left cursor-pointer group"
        >
          <span className="truncate group-hover:underline underline-offset-2 font-semibold tabular-nums">
            {formatPctSigned(basketGainsSummary.failCycleAvg)}
          </span>
          <span className="shrink-0 opacity-75 group-hover:translate-x-0.5 transition-transform">
            →
          </span>
        </button>

        <div className="-mx-2.5 w-[calc(100%+20px)] overflow-y-auto no-scrollbar px-3.5 py-3.5 xl:py-4 space-y-2.5">
          {failedTickers.length === 0 && (
            <div className="py-2.5 px-1 text-center font-mono text-[9.5px] leading-relaxed text-neutral-500">
              Zero E = 0 assets in {timelineYear} &middot; Pre-Aug 15, 1971 Severance
            </div>
          )}
          {coreFailedTickers.length > 0 && (
            <div className="flex flex-wrap items-center justify-center gap-2 lg:gap-3 xl:gap-3.5">
              {coreFailedTickers.map((tk, idx) => (
                <HarmonicProjectBubble
                  key={tk}
                  item={displayAudits[tk]}
                  isSelected={activeKey === tk}
                  isPinnedItem={pinnedStageSet.has(tk)}
                  onSelectTicker={stableSelectTicker}
                  onTogglePin={stableTogglePin}
                  seedIndex={idx + 50}
                  sizePx={displayMetrics.sidebarBubbleSizePx}
                />
              ))}
            </div>
          )}
          {ecosystemFailedTickers.length > 0 && (
            <div
              className={`${
                coreFailedTickers.length > 0 ? 'pt-2 border-t border-white/[0.06] ' : ''
              }space-y-2`}
            >
              <div className="font-mono text-[9px] uppercase tracking-widest text-indigo-300/80 text-center">
                Ecosystem / Overlays ({ecosystemFailedTickers.length})
              </div>
              <div className="flex flex-wrap items-center justify-center gap-2 lg:gap-3">
                {ecosystemFailedTickers.map((tk, idx) => (
                  <HarmonicProjectBubble
                    key={tk}
                    item={displayAudits[tk]}
                    isSelected={activeKey === tk}
                    isPinnedItem={pinnedStageSet.has(tk)}
                    onSelectTicker={stableSelectTicker}
                    onTogglePin={stableTogglePin}
                    seedIndex={idx + 80}
                    sizePx={displayMetrics.sidebarBubbleSizePx}
                  />
                ))}
              </div>
            </div>
          )}
          {sandboxFailedTickers.length > 0 && (
            <div
              data-testid="failed-builder-sandbox-section"
              className={`${
                coreFailedTickers.length > 0 || ecosystemFailedTickers.length > 0
                  ? 'pt-2 border-t border-amber-400/20 '
                  : ''
              }space-y-2`}
            >
              <div className="font-mono text-[9px] uppercase tracking-widest text-amber-300/90 text-center flex items-center justify-center gap-1">
                <FlaskConical className="w-2.5 h-2.5 shrink-0" />
                <span>Builder Sandbox ({sandboxFailedTickers.length})</span>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-2 lg:gap-3">
                {sandboxFailedTickers.map((tk, idx) => (
                  <HarmonicProjectBubble
                    key={tk}
                    item={displayAudits[tk]}
                    isSelected={activeKey === tk}
                    isPinnedItem={pinnedStageSet.has(tk)}
                    onSelectTicker={stableSelectTicker}
                    onTogglePin={stableTogglePin}
                    seedIndex={idx + 92}
                    sizePx={displayMetrics.sidebarBubbleSizePx}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      </>
    ),
    [
      displayMetrics.sidebarBubbleSizePx,
      failedTickers.length,
      timelineYear,
      basketGainsSummary.failCycleAvg,
      coreFailedTickers,
      ecosystemFailedTickers,
      sandboxFailedTickers,
      displayAudits,
      activeKey,
      pinnedStageSet,
      stableSelectTicker,
      stableTogglePin
    ]
  );

  const desktopSidebarsNode = useMemo(
    () => (
      <>
        <aside
          ref={passedSidebarRef}
          data-tutorial-id="passed-sidebar"
          style={{
            ...(displayMetrics.sidebarWidthPx ? { width: `${displayMetrics.sidebarWidthPx}px` } : {}),
            ...(isMultiStage && compareSidebarMaxHeightPx
              ? { maxHeight: `${compareSidebarMaxHeightPx}px` }
              : {}),
            contain: 'layout style'
          }}
          className={`hidden md:flex md:absolute md:left-3 lg:left-4 xl:left-6 md:top-[152px] lg:top-[126px] md:w-[176px] lg:w-[212px] xl:w-[250px] ${
            isMultiStage
              ? 'md:max-h-[calc(100vh-278px)] lg:max-h-[calc(100vh-252px)]'
              : 'md:max-h-[calc(100vh-232px)] lg:max-h-[calc(100vh-204px)]'
          } z-30 rounded-3xl bg-[#121418]/[0.92] border border-white/[0.06] p-3 lg:p-3.5 xl:p-4 flex-col items-center shadow-[0_14px_36px_rgba(0,0,0,0.5)]`}
        >
          {passedSidebarInnerNode}
        </aside>

        <aside
          ref={failedSidebarRef}
          data-tutorial-id="failed-sidebar"
          style={{
            ...(displayMetrics.sidebarWidthPx ? { width: `${displayMetrics.sidebarWidthPx}px` } : {}),
            ...(isMultiStage && compareSidebarMaxHeightPx
              ? { maxHeight: `${compareSidebarMaxHeightPx}px` }
              : {}),
            contain: 'layout style'
          }}
          className={`hidden md:flex md:absolute md:right-3 lg:right-4 xl:right-6 md:top-[152px] lg:top-[126px] md:w-[176px] lg:w-[212px] xl:w-[250px] ${
            isMultiStage
              ? 'md:max-h-[calc(100vh-278px)] lg:max-h-[calc(100vh-252px)]'
              : 'md:max-h-[calc(100vh-232px)] lg:max-h-[calc(100vh-204px)]'
          } z-30 rounded-3xl bg-[#121418]/[0.92] border border-white/[0.06] p-3 lg:p-3.5 xl:p-4 flex-col items-center shadow-[0_14px_36px_rgba(0,0,0,0.5)]`}
        >
          {failedSidebarInnerNode}
        </aside>
      </>
    ),
    [
      isMultiStage,
      compareSidebarMaxHeightPx,
      displayMetrics.sidebarWidthPx,
      passedSidebarInnerNode,
      failedSidebarInnerNode
    ]
  );

  const mobileSidebarsNode = useMemo(
    () => (
      <div
        data-testid="stacked-bottom-baskets"
        className="w-full max-w-5xl mx-auto grid grid-cols-1 sm:grid-cols-2 items-start gap-4 mt-2 pt-6"
      >
        <aside
          data-tutorial-id="passed-sidebar"
          className="w-full rounded-3xl bg-[#121418]/90 border border-white/[0.06] p-4 flex flex-col items-center"
        >
          <div className="w-full flex items-center justify-between pb-2.5 border-b border-white/[0.06] font-mono text-[10px] uppercase tracking-widest">
            <span className="flex items-center gap-1.5 text-[#49EACB] font-semibold">
              <span className="w-2 h-2 rounded-full bg-[#49EACB] shadow-[0_0_8px_#49EACB]" />
              <span>Passed // E &gt; 0</span>
            </span>
            <span className="text-neutral-500">{passedTickers.length} Harmonic</span>
          </div>

          <button
            type="button"
            onClick={() => setIsGainsModalOpen(true)}
            title="Open Live Thermodynamic Gains & Cohort Divergence Chart"
            className="w-full py-1.5 mb-2.5 border-b border-white/[0.05] flex items-center justify-between gap-1 font-mono text-[10px] text-[#49EACB]/85 hover:text-[#49EACB] transition-colors text-left cursor-pointer group"
          >
            <span className="truncate group-hover:underline underline-offset-2 font-semibold tabular-nums">
              {formatPctSigned(basketGainsSummary.passCycleAvg)}
            </span>
            <span className="shrink-0 opacity-75 group-hover:translate-x-0.5 transition-transform">
              →
            </span>
          </button>

          <div className="w-full space-y-2.5 py-1">
            <div className="flex flex-wrap items-center justify-center gap-3">
              {corePassedTickers.map((tk, idx) => (
                <HarmonicProjectBubble
                  key={tk}
                  item={displayAudits[tk]}
                  isSelected={activeKey === tk}
                  isPinnedItem={pinnedStageSet.has(tk)}
                  onSelectTicker={stableSelectTicker}
                  onTogglePin={stableTogglePin}
                  seedIndex={idx}
                />
              ))}
            </div>
            {ecosystemPassedTickers.length > 0 && (
              <div className="pt-2 border-t border-white/[0.06] space-y-2">
                <div className="font-mono text-[9.5px] uppercase tracking-widest text-indigo-300/80 text-center">
                  Ecosystem / Overlays ({ecosystemPassedTickers.length})
                </div>
                <div className="flex flex-wrap items-center justify-center gap-3">
                  {ecosystemPassedTickers.map((tk, idx) => (
                    <HarmonicProjectBubble
                      key={tk}
                      item={displayAudits[tk]}
                      isSelected={activeKey === tk}
                      isPinnedItem={pinnedStageSet.has(tk)}
                      onSelectTicker={stableSelectTicker}
                      onTogglePin={stableTogglePin}
                      seedIndex={idx + 30}
                    />
                  ))}
                </div>
              </div>
            )}
            {sandboxPassedTickers.length > 0 && (
              <div className="pt-2 border-t border-amber-400/20 space-y-2">
                <div className="font-mono text-[9.5px] uppercase tracking-widest text-amber-300/90 text-center flex items-center justify-center gap-1">
                  <FlaskConical className="w-3 h-3 shrink-0" />
                  <span>Builder Sandbox ({sandboxPassedTickers.length})</span>
                </div>
                <div className="flex flex-wrap items-center justify-center gap-3">
                  {sandboxPassedTickers.map((tk, idx) => (
                    <HarmonicProjectBubble
                      key={tk}
                      item={displayAudits[tk]}
                      isSelected={activeKey === tk}
                      isPinnedItem={pinnedStageSet.has(tk)}
                      onSelectTicker={stableSelectTicker}
                      onTogglePin={stableTogglePin}
                      seedIndex={idx + 42}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        </aside>

        <aside
          data-tutorial-id="failed-sidebar"
          className="w-full rounded-3xl bg-[#121418]/90 border border-white/[0.06] p-4 flex flex-col items-center"
        >
          <div className="w-full flex items-center justify-between pb-2.5 border-b border-white/[0.06] font-mono text-[10px] uppercase tracking-widest">
            <span className="flex items-center gap-1.5 text-[#EF4444] font-semibold">
              <span className="w-2 h-2 rounded-full bg-[#EF4444] shadow-[0_0_8px_#EF4444]" />
              <span>Failed // E = 0</span>
            </span>
            <span className="text-neutral-500">{failedTickers.length} Flatlined</span>
          </div>

          <button
            type="button"
            onClick={() => setIsGainsModalOpen(true)}
            title="Open Live Thermodynamic Gains & Cohort Divergence Chart"
            className="w-full py-1.5 mb-2.5 border-b border-white/[0.05] flex items-center justify-between gap-1 font-mono text-[10px] text-[#EF4444]/85 hover:text-[#EF4444] transition-colors text-left cursor-pointer group"
          >
            <span className="truncate group-hover:underline underline-offset-2 font-semibold tabular-nums">
              {formatPctSigned(basketGainsSummary.failCycleAvg)}
            </span>
            <span className="shrink-0 opacity-75 group-hover:translate-x-0.5 transition-transform">
              →
            </span>
          </button>

          <div className="w-full space-y-2.5 py-1">
            {failedTickers.length === 0 && (
              <div className="py-2 px-1 text-center font-mono text-[10px] leading-relaxed text-neutral-500">
                Zero E = 0 assets in {timelineYear} &middot; Pre-Aug 15, 1971 Severance
              </div>
            )}
            {coreFailedTickers.length > 0 && (
              <div className="flex flex-wrap items-center justify-center gap-3">
                {coreFailedTickers.map((tk, idx) => (
                  <HarmonicProjectBubble
                    key={tk}
                    item={displayAudits[tk]}
                    isSelected={activeKey === tk}
                    isPinnedItem={pinnedStageSet.has(tk)}
                    onSelectTicker={stableSelectTicker}
                    onTogglePin={stableTogglePin}
                    seedIndex={idx + 50}
                  />
                ))}
              </div>
            )}
            {ecosystemFailedTickers.length > 0 && (
              <div
                className={`${
                  coreFailedTickers.length > 0 ? 'pt-2 border-t border-white/[0.06] ' : ''
                }space-y-2`}
              >
                <div className="font-mono text-[9.5px] uppercase tracking-widest text-indigo-300/80 text-center">
                  Ecosystem / Overlays ({ecosystemFailedTickers.length})
                </div>
                <div className="flex flex-wrap items-center justify-center gap-3">
                  {ecosystemFailedTickers.map((tk, idx) => (
                    <HarmonicProjectBubble
                      key={tk}
                      item={displayAudits[tk]}
                      isSelected={activeKey === tk}
                      isPinnedItem={pinnedStageSet.has(tk)}
                      onSelectTicker={stableSelectTicker}
                      onTogglePin={stableTogglePin}
                      seedIndex={idx + 80}
                    />
                  ))}
                </div>
              </div>
            )}
            {sandboxFailedTickers.length > 0 && (
              <div
                className={`${
                  coreFailedTickers.length > 0 || ecosystemFailedTickers.length > 0
                    ? 'pt-2 border-t border-amber-400/20 '
                    : ''
                }space-y-2`}
              >
                <div className="font-mono text-[9.5px] uppercase tracking-widest text-amber-300/90 text-center flex items-center justify-center gap-1">
                  <FlaskConical className="w-3 h-3 shrink-0" />
                  <span>Builder Sandbox ({sandboxFailedTickers.length})</span>
                </div>
                <div className="flex flex-wrap items-center justify-center gap-3">
                  {sandboxFailedTickers.map((tk, idx) => (
                    <HarmonicProjectBubble
                      key={tk}
                      item={displayAudits[tk]}
                      isSelected={activeKey === tk}
                      isPinnedItem={pinnedStageSet.has(tk)}
                      onSelectTicker={stableSelectTicker}
                      onTogglePin={stableTogglePin}
                      seedIndex={idx + 92}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        </aside>
      </div>
    ),
    [
      passedTickers.length,
      failedTickers.length,
      timelineYear,
      basketGainsSummary.passCycleAvg,
      basketGainsSummary.failCycleAvg,
      corePassedTickers,
      ecosystemPassedTickers,
      sandboxPassedTickers,
      coreFailedTickers,
      ecosystemFailedTickers,
      sandboxFailedTickers,
      displayAudits,
      activeKey,
      pinnedStageSet,
      stableSelectTicker,
      stableTogglePin
    ]
  );

  const stageSize = 440;
  const centerCoord = stageSize / 2;
  const orbitRadius = 152;

  return (
    <div
      ref={appRootRef}
      data-baskets-layout={stackBasketsBelow ? 'stacked-below' : 'sidebars'}
      onMouseDown={(e) => {
        if (e.button === 1) e.preventDefault();
      }}
      onAuxClick={(e) => {
        if (e.button === 1) e.preventDefault();
      }}
      className={`min-h-screen ${
        !stackBasketsBelow && !isMultiStage && viewportMetrics.height >= 680
          ? 'md:h-screen md:max-h-screen md:overflow-hidden'
          : ''
      } bg-[#0B0C0E] text-[#F3F4F6] flex flex-col justify-between relative overflow-x-clip selection:bg-[#49EACB]/25 selection:text-[#49EACB] font-sans`}
    >
      {/* Zero-Blur GPU-Composited Pulsing Gradient (NORMIE) <-> Swirling Universe + Physics Laws (GENIUS) */}
      {(() => {
        const activeBackdropScore = isAuditing && runningAuditState
          ? runningAuditState.projectedTotal ?? 4.0
          : hasActiveAudit
          ? Number(currentAudit?.totalScore) || 0
          : 4.0;
        const activeBackdropGrade = isAuditing && runningAuditState
          ? runningAuditState.projectedGrade || 'IDLE'
          : hasActiveAudit
          ? String(currentAudit?.grade || 'F')
          : 'IDLE';
        const scoreRatio = Math.max(0, Math.min(1, activeBackdropScore / 6));
        const pulseDur = isAuditing
          ? `${(3.1 - scoreRatio * 1.25).toFixed(2)}s`
          : isLandingIdle
          ? '4.4s'
          : `${(6.2 - scoreRatio * 3.0).toFixed(2)}s`;
        const coreBaseOpacity = isAuditing
          ? 0.3 + scoreRatio * 0.12
          : isLandingIdle
          ? 0.27
          : 0.16 + scoreRatio * 0.22;

        return (
          <div ref={backdropRootRef} className="pointer-events-none fixed inset-0 overflow-hidden z-0">
            <div
              data-testid="normie-pulse-bg"
              data-grade={activeBackdropGrade}
              data-pulse-dur={pulseDur}
              className={`pointer-events-none fixed inset-0 overflow-hidden z-0 transition-opacity duration-700 ${
                isGeniusMode ? 'opacity-0 invisible bg-anim-paused' : 'opacity-100 visible'
              } ${isAnyModalOpen || isTutorialOpen ? 'bg-anim-paused' : ''}`}
              style={{
                ['--bg-pulse-dur' as string]: pulseDur,
                contain: 'strict'
              }}
            >
              <div
                className="bg-field-pulse absolute inset-0"
                style={{
                  background: `radial-gradient(circle at 50% 50%, ${accent.primary}29 0%, ${accent.secondary}14 42%, rgba(11, 12, 14, 0) 74%)`
                }}
              />

              <div
                className="absolute inset-0"
                style={{
                  opacity: coreBaseOpacity,
                  transition: 'opacity 500ms ease'
                }}
              >
                <div
                  className="bg-core-breath absolute left-1/2 top-1/2 w-[680px] h-[680px] sm:w-[980px] sm:h-[980px] rounded-full"
                  style={{
                    background: `radial-gradient(circle, ${accent.primary}58 0%, ${accent.secondary}2E 32%, ${accent.secondary}0F 54%, rgba(11, 12, 14, 0) 72%)`
                  }}
                />
                <div
                  className={`bg-halo-wave absolute left-1/2 top-1/2 w-[620px] h-[620px] sm:w-[900px] sm:h-[900px] rounded-full ${
                    !isAuditing ? 'bg-anim-paused opacity-0' : ''
                  }`}
                  style={{
                    background: `radial-gradient(circle, rgba(11, 12, 14, 0) 16%, ${accent.secondary}3B 42%, ${accent.primary}14 58%, rgba(11, 12, 14, 0) 72%)`
                  }}
                />
              </div>
            </div>

            <GeniusUniverseBackground
              active={isGeniusMode}
              isAuditing={isAuditing}
              hasActiveAudit={hasActiveAudit}
              grade={activeBackdropGrade}
              totalScore={activeBackdropScore}
              scanProgressPct={scanProgressPct}
              paused={isAnyModalOpen || isTutorialOpen}
              primaryColor={accent.primary}
              secondaryColor={accent.secondary}
            />
          </div>
        );
      })()}

      <nav
        aria-label="Canonical Reference Pillars"
        data-testid="agent-reference-pillars"
        className="sr-only"
      >
        <a href="/compendium">
          Complete All-in-One Plain-Text Compendium (All 23 Thesis Axioms, Rubric, Gains &amp; Multi-Year Genius Audits 1913–Present)
        </a>
        <a href="/?archive=1">Pillar 1: Complete Thermodynamic Audit Archive</a>
        <a href="/?rubric=1">Pillar 2: Deterministic 6-Invariant Grading Rubric and Consistency Proof</a>
        <a href="/?gains=1">Pillar 3: Live Thermodynamic Gains and US M2 Money Supply Benchmark</a>
        <a href="/?genesis=1">Pillar 4: First-Principles Origin Thesis (Physics Over Consensus)</a>
      </nav>

      {/* =====================================================================
          1. EDITORIAL HEADER: Centered Google-Style on Open -> Slides Up on Audit
         ===================================================================== */}
      <header
        ref={headerMeasureRef}
        className={`relative z-30 w-full px-3 sm:px-4 lg:px-4 xl:px-6 flex flex-col items-center ${
          !isLandingIdle && isCompactHeight
            ? 'pt-2 md:pt-2.5 pb-0.5'
            : !isLandingIdle
            ? 'pt-3 md:pt-3.5 pb-0.5'
            : 'pt-3.5 md:pt-5 pb-2'
        }`}
      >
        <div className="hidden md:flex relative z-30 w-full flex-wrap items-center justify-between gap-3 pointer-events-none">
          <div className="pointer-events-auto flex flex-wrap items-center justify-start gap-2 w-auto">
            <button
              type="button"
              data-tutorial-id="rubric-button"
              onClick={() => {
                trackDotDiscovery('open_vault_or_charts');
                setIsRubricOpen(true);
              }}
              className="color-glide h-8 px-3 rounded-full bg-[#121418] hover:bg-[#191D24] border border-white/10 font-mono text-[11px] text-neutral-300 hover:text-white flex items-center gap-1.5 shadow-sm"
              title="View Deterministic 6-Invariant Grading Rubric"
            >
              <BookOpen className="w-3.5 h-3.5 color-glide" style={{ color: accent.primary }} />
              <span>Rubric</span>
            </button>

            <button
              type="button"
              onClick={() => {
                trackDotDiscovery('open_vault_or_charts');
                setIsArchiveModalOpen(true);
              }}
              className="color-glide h-8 px-3 rounded-full bg-[#121418] hover:bg-[#191D24] border border-white/10 font-mono text-[11px] text-neutral-300 hover:text-white flex items-center gap-1.5 shadow-sm"
              title="Thermodynamic Archive & API Credit Shield — Pulls cached & community-audited tokens at 0 API credits"
            >
              {strictCreditLock && !isAdminSession ? (
                <Lock className="w-3.5 h-3.5 color-glide" style={{ color: accent.secondary }} />
              ) : (
                <Database className="w-3.5 h-3.5 color-glide" style={{ color: accent.secondary }} />
              )}
              <span>Archive ({sortedTickers.length})</span>
              {isAdminSession && (
                <span
                  data-testid="header-admin-badge"
                  className="animate-card-fade px-1.5 py-0.2 rounded-full text-[9.5px] font-bold bg-[#49EACB]/15 text-[#49EACB] border border-[#49EACB]/45"
                  title={`Admin Access Active (${archiveUser?.email || PRIMARY_ADMIN_EMAIL}) — Unlimited Audit Pulls`}
                >
                  ADMIN ∞
                </span>
              )}
              {zeroTokenHits > 0 && (
                <span
                  className="animate-card-fade color-glide px-1.5 py-0.2 rounded-full text-[9.5px] font-bold"
                  style={{
                    backgroundColor: accent.secondarySoftBg,
                    color: accent.secondary,
                    border: `1px solid ${accent.secondaryBorder}`
                  }}
                >
                  {zeroTokenHits} Free
                </span>
              )}
            </button>
          </div>

          <div className="pointer-events-auto flex flex-wrap items-center justify-end gap-2 w-auto">
            <button
              type="button"
              data-tutorial-id="gains-archive"
              onClick={() => {
                trackDotDiscovery('open_vault_or_charts');
                setIsGainsModalOpen(true);
              }}
              title="Open Live Thermodynamic Gains Chart — Passed (E > 0) vs. Failed (E = 0)"
              className="color-glide h-8 px-3 rounded-full bg-[#121418] hover:bg-[#191D24] border border-white/10 font-mono text-[11px] font-semibold text-neutral-200 hover:text-white flex items-center gap-1.5 shadow-[0_6px_20px_rgba(0,0,0,0.35)]"
            >
              <TrendingUp className="w-3.5 h-3.5 color-glide" style={{ color: accent.primary }} />
              <span>Live Gains</span>
              <span
                className="color-glide px-1.5 py-0.2 rounded-full text-[9.5px] font-bold"
                style={{
                  backgroundColor: accent.softBg,
                  color: accent.primary,
                  border: `1px solid ${accent.border}`
                }}
              >
                {basketGainsSummary.portfolioVictoryMultiple}x E&gt;0
              </span>
            </button>

            {hasActiveAudit && (
              <button
                type="button"
                onClick={() =>
                  copyTextToClipboard(
                    formatXLongPost(currentAudit, !isFinalLiveEpoch ? activeEpochSnapshot : null),
                    'header-x'
                  )
                }
                className="animate-card-fade color-glide h-8 px-3 rounded-full font-mono text-[11px] font-semibold flex items-center gap-1.5 shadow-sm hover:brightness-110"
                style={{
                  backgroundColor: accent.softBg,
                  color: accent.primary,
                  border: `1px solid ${accent.border}`
                }}
              >
                {copiedTarget === 'header-x' ? (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    <span>Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>{isGeniusMode ? 'Copy Genius Audit' : 'Copy Normie Audit'}</span>
                  </>
                )}
              </button>
            )}
          </div>
        </div>

        {/* HERO LOCKUP + SPOKEN QUOTE STAGE + SEARCH BAR */}
        <div
          ref={heroDockRef}
          className="hero-search-dock relative z-[25] w-full flex flex-col items-center gap-2 mt-1 md:mt-3 lg:-mt-7 pointer-events-none"
          style={{
            transform: isLandingIdle
              ? 'translate3d(0, var(--hero-landing-y, 12vh), 0)'
              : 'translate3d(0, 0px, 0)'
          }}
        >
          <div className="hero-title-scale pointer-events-auto flex flex-col items-center justify-center text-center select-none bg-transparent scale-100">
            {isLandingIdle && (
              <HeroQuoteLeadInBubble
                reader={heroQuoteReader}
                accent={accent}
                compact={isCompactHeight}
              />
            )}

            <div
              data-tutorial-id="mystery-beacon"
              className="relative inline-flex items-center justify-center"
            >
              <span
                data-testid="truth-mystery-counter"
                data-counter-value={mysteryCounterText}
                data-counter-flashing={isMysteryCounterActiveFlash ? 'true' : 'false'}
                aria-label={mysteryCounterText}
                className={`absolute right-[calc(100%+32px)] top-1/2 -translate-y-1/2 font-mono text-[11px] font-semibold tracking-wider tabular-nums leading-none px-1.5 py-0.5 rounded border pointer-events-none select-none whitespace-nowrap transition-colors duration-300 ${
                  isMysteryCounterActiveFlash
                    ? 'truth-mystery-counter-flash'
                    : dotDiscoveryState.genesisDiscoveredAtMs !== null
                    ? 'opacity-60'
                    : 'text-neutral-400/85 bg-white/[0.03] border-white/15'
                }`}
                style={
                  isMysteryCounterActiveFlash
                    ? {
                        color: '#ffffff',
                        backgroundColor: accent.softBg,
                        borderColor: accent.primary,
                        boxShadow: `0 0 16px ${accent.primary}, 0 0 28px ${accent.secondary}, inset 0 0 8px ${accent.primary}44`,
                        textShadow: `0 0 8px ${accent.primary}`
                      }
                    : dotDiscoveryState.genesisDiscoveredAtMs !== null
                    ? {
                        color: accent.primary,
                        borderColor: accent.border,
                        backgroundColor: 'transparent'
                      }
                    : undefined
                }
              >
                {mysteryCounterText}
              </span>

              <button
                type="button"
                data-testid="truth-dot-trigger"
                data-dot-unlocked={isDotUnlocked ? 'true' : 'false'}
                data-dot-pulse={isDotBeaconPulsing ? 'active' : 'idle'}
                data-dot-progress={`${dotDiscoveryCount}/${DOT_DISCOVERY_TARGET_COUNT}`}
                data-dot-charge={effectiveDotCharge.toFixed(4)}
                data-dot-discharging={
                  effectiveDotCharge > 0 && !isDotActivelyHeld ? 'true' : 'false'
                }
                data-dot-clicks-target={String(DOT_CLICKS_TO_FILL)}
                data-dot-genesis-found={dotDiscoveryState.genesisDiscoveredAtMs !== null ? 'true' : 'false'}
                aria-label={
                  isDotBeaconPulsing
                    ? 'The Truth dot is pulsing — hold for 5 seconds (or click repeatedly) to reveal the origin thesis'
                    : 'Hold The Truth dot for 5 seconds (or click repeatedly) to reveal the origin thesis'
                }
                onPointerEnter={() => {
                  truthDotHoveredRef.current = true;
                  heroQuoteReader.setHovered(true);
                }}
                onPointerDown={(e) => {
                  if (e.button === 0 || e.pointerType !== 'mouse') {
                    try {
                      e.currentTarget.setPointerCapture?.(e.pointerId);
                    } catch {
                      // Ignore synthetic events without active pointerId
                    }
                    startTruthDotHold();
                  }
                }}
                onPointerUp={(e) => {
                  try {
                    e.currentTarget.releasePointerCapture?.(e.pointerId);
                  } catch {
                    // Ignore
                  }
                  if (!truthDotTriggeredRef.current) cancelTruthDotHold(true);
                }}
                onPointerLeave={() => {
                  truthDotHoveredRef.current = false;
                  if (truthDotStartRef.current === null) {
                    heroQuoteReader.setHovered(false);
                  }
                }}
                onPointerCancel={() => {
                  if (!truthDotTriggeredRef.current) cancelTruthDotHold(false);
                }}
                onClick={() => {
                  bankSyntheticDotClick();
                }}
                onKeyDown={(e) => {
                  if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) {
                    e.preventDefault();
                    startTruthDotHold();
                  }
                }}
                onKeyUp={(e) => {
                  if (e.key === ' ' || e.key === 'Enter') {
                    if (!truthDotTriggeredRef.current) cancelTruthDotHold(true);
                  }
                }}
                className="absolute -left-[29px] top-1/2 -translate-y-1/2 w-7 h-7 rounded-full flex items-center justify-center bg-transparent focus:outline-none cursor-pointer touch-none overflow-visible"
              >
                {isDotBeaconPulsing && effectiveDotCharge === 0 && !truthExplosionActive && (
                  <span
                    data-testid="truth-dot-pulse-rings"
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 overflow-visible"
                  >
                    <span
                      className="truth-dot-sonar-ring absolute left-1/2 top-1/2 w-3.5 h-3.5 rounded-full border-2"
                      style={{
                        borderColor: accent.primary,
                        boxShadow: `0 0 16px ${accent.primary}, 0 0 28px ${accent.primary}99`
                      }}
                    />
                    <span
                      className="truth-dot-sonar-ring-delayed absolute left-1/2 top-1/2 w-3.5 h-3.5 rounded-full border-[1.5px]"
                      style={{
                        borderColor: accent.secondary,
                        boxShadow: `0 0 14px ${accent.secondary}`
                      }}
                    />
                  </span>
                )}

                {effectiveDotCharge > 0 && (
                  <svg
                    data-testid="truth-dot-charge-ring"
                    viewBox="0 0 28 28"
                    className="absolute inset-0 w-7 h-7 -rotate-90 pointer-events-none"
                  >
                    <circle
                      cx="14"
                      cy="14"
                      r="11"
                      fill="none"
                      stroke="rgba(255,255,255,0.16)"
                      strokeWidth="2"
                    />
                    <circle
                      cx="14"
                      cy="14"
                      r="11"
                      fill="none"
                      stroke={accent.primary}
                      strokeWidth="2.4"
                      strokeLinecap="round"
                      strokeDasharray={2 * Math.PI * 11}
                      strokeDashoffset={
                        2 *
                        Math.PI *
                        11 *
                        (1 - Math.min(1, 0.012 + effectiveDotCharge * 0.988))
                      }
                    />
                  </svg>
                )}

                {truthExplosionActive && (
                  <div
                    data-testid="truth-dot-explosion"
                    className="pointer-events-none absolute inset-0 overflow-visible z-50"
                  >
                    <span
                      className="truth-shockwave-ring absolute left-1/2 top-1/2 w-5 h-5 rounded-full border-2"
                      style={{
                        borderColor: accent.primary,
                        boxShadow: `0 0 28px ${accent.primary}, inset 0 0 14px ${accent.secondary}`
                      }}
                    />
                    <span
                      className="truth-shockwave-ring absolute left-1/2 top-1/2 w-3.5 h-3.5 rounded-full"
                      style={{
                        background: `radial-gradient(circle, ${accent.primary}AA 0%, transparent 72%)`,
                        animationDelay: '45ms'
                      }}
                    />
                    {Array.from({ length: 14 }, (_, idx) => (
                      <span
                        key={idx}
                        className="truth-spark-ray absolute left-1/2 top-1/2 w-2.5 h-1 rounded-full"
                        style={{
                          ['--spark-angle' as string]: `${idx * (360 / 14)}deg`,
                          backgroundColor: idx % 2 === 0 ? accent.primary : accent.secondary,
                          boxShadow: `0 0 10px ${accent.primary}`
                        }}
                      />
                    ))}
                  </div>
                )}

                <span
                  className={`color-glide w-2.5 h-2.5 rounded-full block ${
                    isDotBeaconPulsing && effectiveDotCharge === 0
                      ? 'truth-dot-beacon-core'
                      : ''
                  }`}
                  style={{
                    backgroundColor: accent.primary,
                    transform:
                      effectiveDotCharge > 0
                        ? `scale(${(1 + effectiveDotCharge * 0.55).toFixed(2)})`
                        : undefined,
                    boxShadow:
                      effectiveDotCharge > 0
                        ? `0 0 ${Math.round(12 + effectiveDotCharge * 22)}px ${accent.primary}`
                        : isDotBeaconPulsing
                        ? `0 0 22px ${accent.primary}, 0 0 40px ${accent.secondary}`
                        : `0 0 12px ${accent.primary}`
                  }}
                />
              </button>

              <button
                type="button"
                onClick={() => {
                  if (isLandingIdle) {
                    heroQuoteReader.nextQuote();
                  } else if (!isAuditing) {
                    setActiveKey(null);
                    setPinnedKeys([]);
                    setHoveredInvId(null);
                    setExpandedSyncInvId(null);
                    setConfirmFullReauditKey(null);
                  }
                }}
                title={
                  isLandingIdle
                    ? 'Click for next quote'
                    : !isAuditing
                    ? 'Return to centered search'
                    : undefined
                }
                className={`bg-transparent focus:outline-none ${
                  isLandingIdle || !isAuditing ? 'cursor-pointer' : 'cursor-default'
                }`}
              >
                <HeroQuoteTitleText
                  isLandingIdle={isLandingIdle}
                  reader={heroQuoteReader}
                  accent={accent}
                />
              </button>
            </div>

            {isLandingIdle && (
              <HeroQuoteFollowThrough
                reader={heroQuoteReader}
                accent={accent}
                compact={isCompactHeight}
              />
            )}

            <button
              type="button"
              onClick={() => {
                if (!isLandingIdle && !isAuditing) {
                  setActiveKey(null);
                  setPinnedKeys([]);
                  setHoveredInvId(null);
                  setExpandedSyncInvId(null);
                  setConfirmFullReauditKey(null);
                }
              }}
              className={`color-glide mt-2 font-mono text-[11px] sm:text-xs lowercase tracking-[0.24em] font-medium bg-transparent focus:outline-none ${
                !isLandingIdle && !isAuditing ? 'cursor-pointer' : 'cursor-default'
              }`}
              style={{
                color: accent.secondary,
                textShadow: `0 0 16px ${accent.glow}`
              }}
            >
              thermodynamic audit
            </button>
          </div>

          <div
            className={`pointer-events-auto flex flex-wrap items-center justify-center gap-2 ${
              isLandingIdle ? 'mt-0' : '-mt-0.5'
            }`}
          >
            <div
              data-tutorial-id="mode-controls"
              className="h-7 p-0.5 rounded-full bg-[#121418] border border-white/10 inline-flex items-center font-mono text-[10.5px] leading-none shadow-[0_6px_20px_rgba(0,0,0,0.35)]"
              role="group"
              aria-label="Audit Depth Mode Switch"
            >
              <button
                type="button"
                onClick={() => {
                  trackDotDiscovery('switch_depth');
                  setIsGeniusMode(false);
                }}
                className={`color-glide h-full px-3 rounded-full inline-flex items-center justify-center gap-1.5 border border-transparent leading-none ${
                  !isGeniusMode
                    ? 'bg-[#1D212A] text-white font-semibold shadow-sm'
                    : 'text-neutral-400 hover:text-neutral-200'
                }`}
              >
                <span>NORMIE</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  trackDotDiscovery('switch_depth');
                  setIsGeniusMode(true);
                }}
                className={`color-glide h-full px-3 rounded-full inline-flex items-center justify-center gap-1.5 leading-none ${
                  isGeniusMode ? 'font-bold shadow-sm' : 'text-neutral-400 hover:text-neutral-200'
                }`}
                style={
                  isGeniusMode
                    ? {
                        backgroundColor: accent.softBg,
                        color: accent.primary,
                        border: `1px solid ${accent.border}`
                      }
                    : { border: '1px solid transparent' }
                }
              >
                <Sparkles className="w-3 h-3 shrink-0" />
                <span>GENIUS</span>
              </button>
            </div>

            <button
              type="button"
              data-testid="sandbox-toggle-btn"
              onClick={() => {
                trackDotDiscovery('hands_on_tool');
                setIsSandboxMode((prev) => !prev);
              }}
              aria-pressed={isSandboxMode}
              title="Sandbox / Local Preview: stores test & unverified lookups strictly in your browser localStorage instead of persisting them to the shared public archive."
              className={`color-glide h-7 px-3 rounded-full border font-mono text-[10.5px] leading-none inline-flex items-center justify-center gap-1.5 shadow-[0_6px_20px_rgba(0,0,0,0.35)] ${
                isSandboxMode
                  ? 'bg-amber-500/15 text-amber-300 border-amber-400/50 font-semibold'
                  : 'bg-[#121418] text-neutral-400 hover:text-neutral-200 border-white/10'
              }`}
            >
              <FlaskConical className="w-3 h-3 shrink-0" />
              <span>{isSandboxMode ? 'Sandbox: Local Preview' : 'Sandbox Preview'}</span>
            </button>
          </div>

          <div
            className={`relative z-40 ${
              isLandingIdle ? 'mt-2 sm:mt-2.5' : 'mt-1.5 sm:mt-2'
            } flex justify-center w-full px-4 sm:px-0`}
          >
            <GlobalTimeMachineSlider
              value={timelineYear}
              onInteract={() => {
                trackDotDiscovery('use_time_machine');
              }}
              onChange={(nextYear) => {
                trackDotDiscovery('use_time_machine');
                setSelectedEpochIdx(null);
                setTimelineYear(nextYear);
              }}
              accent={accent}
              disabled={isAuditing}
            />
          </div>

          <div
            className={`relative z-10 w-full max-w-xl md:max-w-[356px] lg:max-w-[500px] xl:max-w-xl px-4 sm:px-0 flex flex-col items-center ${
              isLandingIdle
                ? isCompactHeight
                  ? 'mt-2 sm:mt-2.5'
                  : 'mt-2.5 sm:mt-3'
                : isCompactHeight
                ? 'mt-1.5 sm:mt-2'
                : 'mt-2 sm:mt-2.5'
            }`}
          >
            <form
              ref={searchDockRef}
              data-tutorial-id="search-dock"
              onSubmit={handleSearchSubmit}
              className="pointer-events-auto w-full transition-all duration-700 relative"
            >
              <GeniusSearchWaveRings
                active={isGeniusMode && !isTutorialOpen && !isAnyModalOpen}
                isAuditing={isAuditing}
                targetRef={searchPillRef}
                compact={!isLandingIdle && isCompactHeight}
              />

              <div
                ref={searchPillRef}
                className="color-glide relative z-10 flex items-center rounded-full bg-[#121418]/[0.96] px-4 py-2.5 shadow-[0_12px_36px_rgba(0,0,0,0.55)]"
                style={{
                  border: `1px solid ${
                    isAuditing
                      ? accent.primary
                      : isGeniusMode
                      ? 'rgba(73, 234, 203, 0.35)'
                      : 'rgba(255,255,255,0.1)'
                  }`
                }}
              >
                <Search className="w-4 h-4 text-neutral-400 shrink-0 mr-3" />
                <label htmlFor="truth-audit-search" className="sr-only">
                  Search asset ticker, physical metal, or fiat currency to audit
                </label>
                <input
                  id="truth-audit-search"
                  name="truth-audit-query"
                  type="text"
                  maxLength={MAX_AUDIT_SEARCH_CHARS}
                  autoComplete="off"
                  autoCorrect="off"
                  autoCapitalize="characters"
                  spellCheck={false}
                  value={searchInput}
                  onChange={(e) => {
                    if (auditError) setAuditError(null);
                    setSearchInput(clampSearchBarDraft(e.target.value));
                  }}
                  placeholder="Enter ticker (max 20 chars — e.g., $KAS, BTC, XAU, USD)..."
                  className="w-full appearance-none bg-transparent text-sm text-white placeholder-neutral-500 focus:outline-none font-mono"
                />
                {searchInput.length > 0 && !isAuditing && (
                  <span
                    aria-hidden="true"
                    className="font-mono text-[10px] tabular-nums text-neutral-500 mr-2 shrink-0 select-none"
                  >
                    {searchInput.length}/{MAX_AUDIT_SEARCH_CHARS}
                  </span>
                )}
                {isAuditing ? (
                  <span
                    className="color-glide px-3 py-1 rounded-full text-xs font-mono flex items-center gap-1.5 shrink-0"
                    style={{ color: accent.primary }}
                  >
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    <span>Auditing</span>
                  </span>
                ) : (
                  <button
                    type="submit"
                    className="color-glide px-3.5 py-1 rounded-full text-xs font-mono font-semibold shrink-0 hover:brightness-110 flex items-center gap-1"
                    style={{
                      backgroundImage: accent.gradientCss,
                      color: accent.textOnAccent
                    }}
                  >
                    <Sparkles className="w-3 h-3" />
                    <span>Audit / Pull</span>
                  </button>
                )}
              </div>
            </form>

            {((archiveToast && !isAuditing) || auditError) && (
              <div
                className={`pointer-events-none absolute top-full left-0 right-0 z-30 flex flex-col items-center gap-2 ${
                  isGeniusMode ? (isCompactHeight ? 'mt-4 sm:mt-5' : 'mt-8 sm:mt-11') : 'mt-2'
                }`}
              >
                {archiveToast && !isAuditing && (
                  <div
                    className="pointer-events-auto animate-card-fade color-glide max-w-full px-4 py-1.5 rounded-full font-mono text-[11px] flex items-center justify-center gap-2 text-center bg-[#121418]/95 shadow-[0_10px_28px_rgba(0,0,0,0.68)]"
                    style={{
                      border: `1px solid ${
                        archiveToast.tone === 'warn' ? accent.secondaryBorder : accent.border
                      }`,
                      color: archiveToast.tone === 'warn' ? accent.secondary : accent.primary
                    }}
                  >
                    <Database className="w-3.5 h-3.5 shrink-0" />
                    <span>{archiveToast.text}</span>
                  </div>
                )}

                {auditError && (
                  <div className="pointer-events-auto animate-card-fade w-full">
                    <div
                      className="px-4 py-2.5 rounded-2xl bg-[#121418]/[0.96] text-xs font-mono flex flex-wrap items-center justify-between gap-3 shadow-[0_12px_32px_rgba(0,0,0,0.65)]"
                      style={{
                        border: `1px solid ${accent.secondaryBorder}`,
                        color: accent.secondary
                      }}
                    >
                      <div className="flex items-center gap-2 min-w-0 flex-1">
                        <AlertTriangle className="w-4 h-4 shrink-0" style={{ color: accent.primary }} />
                        <span>{auditError}</span>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        {firebaseAuth && !archiveUser && /Daily limit|Authentication required/i.test(auditError) && (
                          <button
                            type="button"
                            disabled={authBusy}
                            onClick={handleGoogleArchiveAuth}
                            className="px-2.5 py-1 rounded-full bg-[#49EACB]/15 text-[#49EACB] border border-[#49EACB]/45 hover:bg-[#49EACB]/25 text-[10.5px] font-bold transition disabled:opacity-50"
                          >
                            {authBusy ? 'Signing In...' : `Google Sign-In (${SIGNED_IN_DAILY_NEW_FULL_PULL_LIMIT}/day)`}
                          </button>
                        )}
                        <button
                          type="button"
                          aria-label="Dismiss audit error"
                          onClick={() => setAuditError(null)}
                          className="text-neutral-400 hover:text-white"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </header>

      {/* =====================================================================
          2. STATIC LEFT (PASSED // E > 0) & STATIC RIGHT (FAILED // E = 0) COLUMNS
         ===================================================================== */}
      {!stackBasketsBelow && desktopSidebarsNode}

      {/* =====================================================================
          2B. CENTER ARENA (BLANK GOOGLE-STYLE LANDING, SINGLE SPHERE, OR 2–4 CONSTELLATIONS)
         ===================================================================== */}
      <main
        style={{
          ...(!stackBasketsBelow && !isMultiStage && displayMetrics.mainHorizontalPadPx
            ? {
                paddingLeft: `${displayMetrics.mainHorizontalPadPx}px`,
                paddingRight: `${displayMetrics.mainHorizontalPadPx}px`
              }
            : {}),
          ...(!stackBasketsBelow && !isLandingIdle && !isMultiStage
            ? {
                paddingBottom: `${isCompactHeight ? 54 : 64}px`
              }
            : {})
        }}
        className={`relative z-10 flex-1 w-full ${
          stackBasketsBelow
            ? 'px-4 sm:px-6 pb-3 sm:pb-4'
            : isMultiStage
            ? `px-0 ${expandedSyncInvId ? 'pb-4 md:pb-24' : 'pb-4 md:pb-14'}`
            : viewportMetrics.height < 680
            ? 'px-4 md:pl-[196px] md:pr-[196px] lg:pl-[244px] lg:pr-[244px] xl:pl-[290px] xl:pr-[290px] pb-4 md:pb-16'
            : 'px-4 md:pl-[196px] md:pr-[196px] lg:pl-[244px] lg:pr-[244px] xl:pl-[290px] xl:pr-[290px] pb-1 md:pb-0'
        } flex flex-col items-center justify-start ${
          !isLandingIdle && !isMultiStage
            ? 'pt-0.5 sm:pt-1'
            : isMultiStage
            ? isCompactHeight
              ? 'pt-1.5 sm:pt-2'
              : 'pt-2 sm:pt-2.5'
            : 'pt-7 sm:pt-8'
        }`}
      >
        {isLandingIdle ? (
          <div
            data-testid="landing-baskets-spacer"
            style={
              stackBasketsBelow && !isMobileViewport
                ? { minHeight: 'calc(var(--hero-landing-y, 12vh) + 44px)' }
                : undefined
            }
            className={`w-full pointer-events-none ${
              stackBasketsBelow ? (isMobileViewport ? 'min-h-[44vh]' : '') : 'min-h-0'
            }`}
            aria-hidden="true"
          />
        ) : isMultiStage ? (
          (() => {
            const count = stageTickers.length;
            const sideReserve = stackBasketsBelow
              ? viewportMetrics.width < 768
                ? 12
                : 16
              : displayMetrics.mainHorizontalPadPx ??
                (viewportMetrics.width >= 1280
                  ? 290
                  : viewportMetrics.width >= 1024
                  ? 244
                  : 196);
            const maxCenterWrapW = Math.max(
              viewportMetrics.width < 768 ? 280 : 320,
              Math.floor(viewportMetrics.width - sideReserve * 2)
            );
            const effectiveWrapWidth = Math.min(constellationWrapWidth, maxCenterWrapW);
            const layout = getConstellationLayout(
              count,
              pinOrientationMode,
              {
                wrapWidth: effectiveWrapWidth,
                viewportHeight: viewportMetrics.height,
                pinMaxScale: displayMetrics.pinMaxScale
              }
            );
            const responsiveScale = computeConstellationScale({
              layoutWidth: layout.width,
              layoutHeight: layout.height,
              layoutNodeScale: layout.nodeScale,
              wrapWidth: effectiveWrapWidth,
              viewportHeight: viewportMetrics.height,
              pinMaxScale: displayMetrics.pinMaxScale,
              orientationMode: pinOrientationMode
            });
            const scaledArenaHeight = Math.round(layout.height * responsiveScale);
            const fullCompareAvailableWidth = computeSyncBreakdownAvailableWidth({
              viewportWidth:
                !stackBasketsBelow && syncMainClientWidth
                  ? syncMainClientWidth
                  : viewportMetrics.width,
              stackBasketsBelow
            });
            const syncInvariantGrid = computeSyncInvariantGridLayout({
              availableWidth: fullCompareAvailableWidth,
              count
            });
            const multiCenterPadStyle =
              !stackBasketsBelow && displayMetrics.mainHorizontalPadPx
                ? {
                    paddingLeft: `${displayMetrics.mainHorizontalPadPx}px`,
                    paddingRight: `${displayMetrics.mainHorizontalPadPx}px`
                  }
                : undefined;
            const multiCenterPadClass = stackBasketsBelow
              ? ''
              : 'px-4 md:pl-[196px] md:pr-[196px] lg:pl-[244px] lg:pr-[244px] xl:pl-[290px] xl:pr-[290px]';
            const effectiveHoveredInv = hoveredInvId || expandedSyncInvId || modalInvId;
            const isConstellationOrbitsOpen = expandAllOrbits || Boolean(expandedSyncInvId);
            const showCollapsedDeltas = !expandAllOrbits && !effectiveHoveredInv;
            const deltaLinks = computeCollapsedDeltaLinks(layout);
            const allowDeltaMotion =
              typeof window === 'undefined' ||
              !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

            const baseSyncTopGapPx = isCompactHeight ? 10 : 12;

            return (
              <div
                key="multi-stage"
                className="animate-stage-enter w-full flex flex-col items-center"
              >
                <div
                  ref={upperArenaWrapRef}
                  style={multiCenterPadStyle}
                  className={`w-full ${multiCenterPadClass} flex flex-col items-center ${
                    isCompactHeight ? 'gap-2 md:gap-2.5' : 'gap-2.5 md:gap-3'
                  }`}
                >
                <div
                  data-tutorial-id="pin-compare"
                  className={`w-full max-w-5xl rounded-2xl bg-[#121418]/90 border border-white/10 px-3.5 ${
                    isCompactHeight ? 'py-1.5' : 'py-2.5'
                  } flex flex-wrap items-center justify-center md:justify-between gap-2 shadow-[0_12px_32px_rgba(0,0,0,0.45)]`}
                >
                  <div className="flex flex-wrap items-center justify-center md:justify-start gap-1.5">
                    <span className="font-mono text-[10px] uppercase tracking-widest text-neutral-400 mr-1">
                      Pinned ({count}/4):
                    </span>
                    {stageTickers.map((tk) => {
                      const item = displayAudits[tk];
                      if (!item) return null;
                      const itemAcc = getGradeAccent(item.grade);
                      const isCurr = activeKey === tk;
                      return (
                        <div
                          key={tk}
                          className="animate-card-fade color-glide inline-flex items-center rounded-full font-mono text-[11px]"
                          style={{
                            backgroundColor: isCurr ? itemAcc.softBg : '#0B0C0E',
                            border: `1px solid ${isCurr ? itemAcc.border : 'rgba(255,255,255,0.1)'}`,
                            color: itemAcc.primary,
                            boxShadow: isCurr ? `0 0 12px ${itemAcc.glow}` : 'none'
                          }}
                        >
                          <button
                            type="button"
                            onClick={() => setActiveKey(tk)}
                            className="pl-2.5 pr-1.5 py-0.5 font-semibold hover:brightness-110 transition"
                          >
                            ${item.ticker} {item.grade}
                          </button>
                          <button
                            type="button"
                            aria-label={`Remove $${item.ticker} from comparison`}
                            onClick={() => unpinFromConstellation(tk)}
                            title={`Remove $${item.ticker}`}
                            className="pr-2 pl-0.5 py-0.5 text-neutral-400 hover:text-white transition-colors"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </div>
                      );
                    })}
                  </div>

                  <div className="flex flex-wrap items-center justify-center md:justify-end gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        trackDotDiscovery('pin_constellation');
                        if (isConstellationOrbitsOpen) {
                          setExpandAllOrbits(false);
                          setExpandedSyncInvId(null);
                          setHoveredInvId(null);
                          setHoveredPinTicker(null);
                        } else {
                          setExpandAllOrbits(true);
                        }
                      }}
                      className="px-2.5 py-1 rounded-full bg-[#0B0C0E] hover:bg-[#181C24] border border-white/10 font-mono text-[10.5px] text-neutral-300 hover:text-white transition"
                    >
                      {isConstellationOrbitsOpen ? '6-Inv Orbits: Open' : 'Harmonic Waves'}
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setPinnedKeys([]);
                        setHoveredInvId(null);
                        setExpandedSyncInvId(null);
                        setHoveredPinTicker(null);
                      }}
                      className="color-glide px-2.5 py-1 rounded-full bg-[#0B0C0E] hover:bg-[#181C24] font-mono text-[10.5px] hover:text-white transition flex items-center gap-1"
                      style={{
                        border: `1px solid ${accent.secondaryBorder}`,
                        color: accent.secondary
                      }}
                    >
                      <X className="w-3 h-3" />
                      <span>Clear Pins</span>
                    </button>
                  </div>
                </div>

                <div
                  ref={constellationMeasureRef}
                  data-orientation-mode={pinOrientationMode}
                  data-target-height={scaledArenaHeight}
                  onDragStart={(e) => e.preventDefault()}
                  className="w-full flex justify-center transition-[height] duration-500 ease-out"
                  style={{
                    height: `${scaledArenaHeight}px`,
                    overflow: 'clip',
                    overflowClipMargin: `${Math.max(
                      28,
                      Math.ceil(32 * layout.nodeScale * responsiveScale)
                    )}px`
                  }}
                >
                  <div
                    className="relative shrink-0 transition-[width,height] duration-500 ease-out"
                    style={{
                      width: `${layout.width}px`,
                      height: `${layout.height}px`,
                      transform: `scale(${responsiveScale})`,
                      transformOrigin: 'top center'
                    }}
                  >
                    <div
                      data-testid="collapsed-delta-overlay"
                      data-visible={showCollapsedDeltas ? 'true' : 'false'}
                      aria-hidden="true"
                      className="color-glide absolute inset-0 pointer-events-none z-10"
                      style={{
                        opacity: showCollapsedDeltas ? 1 : 0,
                        transform: showCollapsedDeltas ? 'scale(1)' : 'scale(0.96)',
                        transformOrigin: 'center center',
                        willChange: showCollapsedDeltas && allowDeltaMotion ? 'transform' : undefined
                      }}
                    >
                      <svg
                        width={layout.width}
                        height={layout.height}
                        viewBox={`0 0 ${layout.width} ${layout.height}`}
                        className="absolute inset-0 pointer-events-none overflow-visible"
                      >
                        <defs>
                          {deltaLinks.map((link) => {
                            const tkA = stageTickers[link.fromIdx];
                            const tkB = stageTickers[link.toIdx];
                            const itemA = displayAudits[tkA];
                            const itemB = displayAudits[tkB];
                            if (!itemA || !itemB) return null;
                            const accA = getGradeAccent(itemA.grade);
                            const accB = getGradeAccent(itemB.grade);
                            const lineGradId = `collapsedDeltaLine-${link.id}-${tkA}-${tkB}`;

                            return (
                              <linearGradient
                                key={`defs-${link.id}`}
                                id={lineGradId}
                                gradientUnits="userSpaceOnUse"
                                x1={link.x1}
                                y1={link.y1}
                                x2={link.x2}
                                y2={link.y2}
                              >
                                <stop offset="0%" stopColor={accA.primary} />
                                <stop offset="36%" stopColor={accA.secondary} />
                                <stop offset="64%" stopColor={accB.secondary} />
                                <stop offset="100%" stopColor={accB.primary} />
                              </linearGradient>
                            );
                          })}
                        </defs>

                        {deltaLinks.map((link) => {
                          const tkA = stageTickers[link.fromIdx];
                          const tkB = stageTickers[link.toIdx];
                          const itemA = displayAudits[tkA];
                          const itemB = displayAudits[tkB];
                          if (!itemA || !itemB) return null;

                          const isIncidentFocused = activeKey === tkA || activeKey === tkB;
                          const isIncidentLocallySplit =
                            hoveredPinTicker === tkA || hoveredPinTicker === tkB;
                          const lineOpacity = isIncidentLocallySplit
                            ? 0.16
                            : link.isDiagonal
                            ? isIncidentFocused
                              ? 0.9
                              : 0.68
                            : isIncidentFocused
                            ? 1
                            : 0.88;

                          const lineGradId = `collapsedDeltaLine-${link.id}-${tkA}-${tkB}`;
                          const flowDir = resolveDeltaFlowDirection(itemA, itemB);
                          const flowTarget =
                            flowDir === 'toA' ? tkA : flowDir === 'toB' ? tkB : 'tie';
                          const dashPattern = link.isDiagonal ? '6 6' : '7 5';
                          const primaryStrokeW = isIncidentFocused
                            ? link.strokeWidth * 1.16
                            : link.strokeWidth;
                          const primaryOpacity = link.isDiagonal ? 0.84 : 0.92;

                          return (
                            <g
                              key={link.id}
                              style={{
                                opacity: lineOpacity,
                                transition: 'opacity 320ms ease'
                              }}
                            >
                              {/* Soft chromatic aura under the delta bridge */}
                              <line
                                x1={link.x1}
                                y1={link.y1}
                                x2={link.x2}
                                y2={link.y2}
                                stroke={`url(#${lineGradId})`}
                                strokeWidth={link.strokeWidth * 3.1}
                                strokeOpacity={
                                  link.isDiagonal ? 0.16 : isIncidentFocused ? 0.25 : 0.16
                                }
                                strokeLinecap="round"
                              />

                              {/* Primary color-transitioning harmonic bridge flowing toward the better-graded network */}
                              {flowDir === 'tie' ? (
                                <>
                                  <line
                                    x1={link.pillX}
                                    y1={link.pillY}
                                    x2={link.x1}
                                    y2={link.y1}
                                    stroke={`url(#${lineGradId})`}
                                    strokeWidth={primaryStrokeW}
                                    strokeOpacity={primaryOpacity}
                                    strokeDasharray={dashPattern}
                                    strokeLinecap="round"
                                    data-delta-link={link.id}
                                    data-flow-dir="tie"
                                    data-flow-target="tie"
                                    className={allowDeltaMotion ? 'sim-flow-line' : ''}
                                  />
                                  <line
                                    x1={link.pillX}
                                    y1={link.pillY}
                                    x2={link.x2}
                                    y2={link.y2}
                                    stroke={`url(#${lineGradId})`}
                                    strokeWidth={primaryStrokeW}
                                    strokeOpacity={primaryOpacity}
                                    strokeDasharray={dashPattern}
                                    strokeLinecap="round"
                                    data-delta-link={link.id}
                                    data-flow-dir="tie"
                                    data-flow-target="tie"
                                    className={allowDeltaMotion ? 'sim-flow-line' : ''}
                                  />
                                </>
                              ) : (
                                <line
                                  x1={link.x1}
                                  y1={link.y1}
                                  x2={link.x2}
                                  y2={link.y2}
                                  stroke={`url(#${lineGradId})`}
                                  strokeWidth={primaryStrokeW}
                                  strokeOpacity={primaryOpacity}
                                  strokeDasharray={dashPattern}
                                  strokeLinecap="round"
                                  data-delta-link={link.id}
                                  data-flow-dir={flowDir}
                                  data-flow-target={flowTarget}
                                  className={
                                    allowDeltaMotion
                                      ? flowDir === 'toA'
                                        ? 'sim-flow-line-reverse'
                                        : 'sim-flow-line'
                                      : ''
                                  }
                                />
                              )}
                            </g>
                          );
                        })}
                      </svg>

                      {deltaLinks.map((link) => {
                        const tkA = stageTickers[link.fromIdx];
                        const tkB = stageTickers[link.toIdx];
                        const itemA = displayAudits[tkA];
                        const itemB = displayAudits[tkB];
                        if (!itemA || !itemB) return null;

                        const delta = Math.abs(
                          (Number(itemA.totalScore) || 0) - (Number(itemB.totalScore) || 0)
                        );
                        const accA = getGradeAccent(itemA.grade);
                        const accB = getGradeAccent(itemB.grade);
                        const posA = layout.positions[link.fromIdx];
                        const posB = layout.positions[link.toIdx];
                        const aIsFirst =
                          posA && posB
                            ? Math.abs(posA.x - posB.x) > 8
                              ? posA.x <= posB.x
                              : posA.y <= posB.y
                            : true;
                        const leftAcc = aIsFirst ? accA : accB;
                        const rightAcc = aIsFirst ? accB : accA;
                        const forwardGradient = `linear-gradient(90deg, ${leftAcc.primary} 0%, ${leftAcc.secondary} 32%, ${rightAcc.secondary} 68%, ${rightAcc.primary} 100%)`;
                        const reverseGradient = `linear-gradient(90deg, ${rightAcc.primary} 0%, ${rightAcc.secondary} 34%, ${leftAcc.secondary} 66%, ${leftAcc.primary} 100%)`;

                        const isIncidentFocused = activeKey === tkA || activeKey === tkB;
                        const isIncidentLocallySplit =
                          hoveredPinTicker === tkA || hoveredPinTicker === tkB;
                        const pillOpacity = isIncidentLocallySplit
                          ? 0.16
                          : link.isDiagonal
                          ? isIncidentFocused
                            ? 0.95
                            : 0.82
                          : 1;

                        return (
                          <div
                            key={`pill-${link.id}`}
                            data-testid="collapsed-delta-pill"
                            className="color-glide absolute rounded-full p-[1.75px]"
                            style={{
                              left: `${link.pillX}px`,
                              top: `${link.pillY}px`,
                              width: `${link.pillWidth}px`,
                              height: `${link.pillHeight}px`,
                              opacity: pillOpacity,
                              backgroundImage: forwardGradient,
                              transform: `translate(-50%, -50%) scale(${
                                isIncidentFocused ? 1.06 : 1
                              })`,
                              boxShadow: isIncidentFocused
                                ? `0 8px 24px rgba(0,0,0,0.85), 0 0 18px ${leftAcc.glow}, 0 0 18px ${rightAcc.glow}`
                                : `0 6px 18px rgba(0,0,0,0.78), 0 0 12px ${leftAcc.secondaryGlow}`
                            }}
                          >
                            {allowDeltaMotion && (
                              <div
                                className="delta-tint-shift absolute inset-0 rounded-full p-[1.75px] pointer-events-none"
                                style={{ backgroundImage: reverseGradient }}
                              />
                            )}
                            <div
                              className="w-full h-full rounded-full flex items-center justify-center relative overflow-hidden"
                              style={{ backgroundColor: '#0B0D12' }}
                            >
                              <div
                                className="color-glide absolute inset-0 rounded-full pointer-events-none"
                                style={{
                                  backgroundImage: forwardGradient,
                                  opacity: isIncidentFocused ? 0.2 : 0.13
                                }}
                              />
                              <span
                                className="color-glide relative z-10 font-mono font-bold tracking-[0.03em] leading-none whitespace-nowrap"
                                style={{
                                  fontSize: `${link.fontSize}px`,
                                  backgroundImage: forwardGradient,
                                  backgroundClip: 'text',
                                  WebkitBackgroundClip: 'text',
                                  WebkitTextFillColor: 'transparent',
                                  color: leftAcc.primary
                                }}
                              >
                                Δ {formatScore(delta)}
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {exitingPins.map((ghost) => (
                      <PinnedOrbitalNode
                        key={ghost.ghostId}
                        auditObj={ghost.auditObj}
                        x={ghost.x}
                        y={ghost.y}
                        nodeScale={ghost.nodeScale}
                        isFocused={false}
                        isExiting
                        expandOrbits={expandAllOrbits}
                        hoveredInvId={null}
                        onHoverInv={() => {}}
                        onFocusBubble={() => {}}
                        onUnpin={() => {}}
                        onOpenInvariantModal={() => {}}
                        seedOffset={0}
                      />
                    ))}

                    {stageTickers.map((tk, idx) => {
                      const item = displayAudits[tk];
                      const pos = layout.positions[idx] || {
                        x: layout.width / 2,
                        y: layout.height / 2
                      };
                      if (!item) return null;

                      return (
                        <PinnedOrbitalNode
                          key={tk}
                          auditObj={item}
                          x={pos.x}
                          y={pos.y}
                          nodeScale={layout.nodeScale}
                          isFocused={activeKey === tk}
                          expandOrbits={expandAllOrbits}
                          hoveredInvId={effectiveHoveredInv}
                          onHoverInv={setHoveredInvId}
                          onHoverChange={(hovered) => {
                            setHoveredPinTicker((prev) =>
                              hovered ? tk : prev === tk ? null : prev
                            );
                          }}
                          onFocusBubble={() => setActiveKey(tk)}
                          onUnpin={() => {
                            setHoveredPinTicker((prev) => (prev === tk ? null : prev));
                            unpinFromConstellation(tk);
                          }}
                          onOpenInvariantModal={(invId) => {
                            trackDotDiscovery('explore_invariant');
                            setActiveKey(tk);
                            setModalViewMode('INVARIANT');
                            setHoveredInvId(invId);
                            setExpandedSyncInvId(invId);
                            scrollToSyncComparison();
                          }}
                          seedOffset={idx * 1.7}
                        />
                      );
                    })}
                  </div>
                </div>
                </div>

                {/* Synchronized Cross-Bubble Invariant Matrix Bar (safely below baskets on desktop) */}
                <div
                  ref={syncComparisonAnchorRef}
                  style={{
                    marginTop: `${
                      baseSyncTopGapPx + (!stackBasketsBelow ? syncSidebarClearancePx : 0)
                    }px`
                  }}
                  className={`w-full ${
                    stackBasketsBelow ? '' : 'px-4 md:px-3 lg:px-4 xl:px-6'
                  } flex flex-col items-center scroll-mt-4 scroll-mb-20 pt-0.5`}
                >
                  <div
                    ref={syncBarRowRef}
                    onMouseLeave={() => {
                      setHoveredInvId(expandedSyncInvId || null);
                    }}
                    className="w-full flex flex-col items-center gap-1.5 text-center"
                  >
                    <span className="font-mono text-[10px] uppercase tracking-widest text-neutral-500 w-full text-center">
                      Sync Invariant:
                    </span>
                    <div
                      data-testid="sync-invariant-row"
                      className="w-full flex flex-nowrap items-center justify-center gap-1 md:gap-1.5 lg:gap-2"
                    >
                      {DEFAULT_SHORT_NAMES.map((sName, idx) => {
                        const idStr = `0${idx + 1}`;
                        const isExpanded = expandedSyncInvId === idStr;
                        const isHov = hoveredInvId === idStr;
                        return (
                          <button
                            key={idStr}
                            type="button"
                            aria-label={`${idStr} ${sName}`}
                            onMouseEnter={() => setHoveredInvId(idStr)}
                            onClick={() => {
                              trackDotDiscovery('explore_invariant');
                              const nextId = expandedSyncInvId === idStr ? null : idStr;
                              setExpandedSyncInvId(nextId);
                              setHoveredInvId(nextId);
                              if (nextId) {
                                scrollToSyncComparison();
                              }
                            }}
                            title={
                              isExpanded
                                ? `Click to collapse ${sName} pinned comparison`
                                : `Click to pin ${sName} comparison below`
                            }
                            className={`color-glide flex-1 basis-0 min-w-0 max-w-[54px] md:flex-none md:basis-auto md:max-w-none md:shrink-0 px-1 sm:px-2 md:px-2 lg:px-3 xl:px-3.5 py-1 rounded-full font-mono text-[10px] lg:text-[10.5px] xl:text-[11px] inline-flex items-center justify-center gap-0.5 md:gap-1 xl:gap-1.5 whitespace-nowrap ${
                              isExpanded || isHov
                                ? 'font-bold'
                                : 'bg-[#121418] text-neutral-400 hover:text-white border border-white/[0.08]'
                            }`}
                            style={
                              isExpanded
                                ? {
                                    backgroundColor: accent.softBg,
                                    color: accent.primary,
                                    border: `1px solid ${accent.border}`,
                                    boxShadow: `0 0 16px ${accent.glow}`
                                  }
                                : isHov
                                ? {
                                    backgroundColor: accent.secondarySoftBg,
                                    color: accent.secondary,
                                    border: `1px solid ${accent.secondaryBorder}`
                                  }
                                : undefined
                            }
                          >
                            <span>{idStr}</span>
                            <span className="hidden md:inline">{sName}</span>
                            <ChevronDown
                              className={`w-2.5 h-2.5 lg:w-3 lg:h-3 shrink-0 transition-transform duration-300 ${
                                isExpanded
                                  ? 'rotate-180 opacity-100'
                                  : isHov
                                  ? 'opacity-80'
                                  : 'opacity-40'
                              }`}
                            />
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {expandedSyncInvId ? (
                    (() => {
                      const expandedIdx = Math.max(0, Number(expandedSyncInvId) - 1);
                      const expandedTitle =
                        DEFAULT_TITLES[expandedIdx] || `Invariant ${expandedSyncInvId}`;
                      const ExpandedIcon = INVARIANT_ICONS[expandedSyncInvId] || ShieldCheck;
                      const copyKey = `sync-full-${expandedSyncInvId}`;

                      return (
                        <div className="w-full mt-3 flex justify-center">
                          <div
                            key={`sync-expanded-${expandedSyncInvId}`}
                            data-testid="sync-expanded-breakdown"
                            style={{ maxWidth: `${syncInvariantGrid.containerMaxWidthPx}px` }}
                            className="animate-sync-expand-down w-full rounded-3xl bg-[#121418]/[0.96] border border-[#49EACB]/30 p-4 sm:p-5 space-y-4 shadow-[0_22px_55px_rgba(0,0,0,0.72)]"
                          >
                          <div className="flex flex-wrap items-center justify-between gap-3 pb-3.5 border-b border-white/[0.08]">
                            <div className="flex items-center gap-2.5 min-w-0">
                              <div className="w-9 h-9 rounded-xl bg-[#49EACB]/12 border border-[#49EACB]/35 flex items-center justify-center shrink-0">
                                <ExpandedIcon className="w-4 h-4 text-[#49EACB]" />
                              </div>
                              <div className="min-w-0">
                                <div className="font-mono text-[10px] uppercase tracking-widest text-[#49EACB]">
                                  SYNCED FULL BREAKDOWN // {count} PINNED ASSETS •{' '}
                                  {isGeniusMode ? 'GENIUS FORENSIC' : 'NORMIE'}
                                </div>
                                <h3 className="font-display text-base sm:text-lg font-bold text-white truncate">
                                  {expandedSyncInvId} // {expandedTitle}
                                </h3>
                              </div>
                            </div>

                            <div className="w-full sm:w-auto flex flex-nowrap items-center justify-between sm:justify-end gap-1.5 sm:gap-2">
                              <div className="h-7 p-0.5 rounded-full bg-[#0B0C0E] border border-white/10 inline-flex items-center font-mono text-[10px] sm:text-[10.5px] leading-none shrink-0">
                                <button
                                  type="button"
                                  onClick={() => {
                                    trackDotDiscovery('switch_depth');
                                    setIsGeniusMode(false);
                                  }}
                                  className={`h-full px-2.5 sm:px-3 rounded-full transition inline-flex items-center justify-center border border-transparent leading-none ${
                                    !isGeniusMode
                                      ? 'bg-[#1D212A] text-white font-semibold'
                                      : 'text-neutral-400 hover:text-neutral-200'
                                  }`}
                                >
                                  NORMIE
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    trackDotDiscovery('switch_depth');
                                    setIsGeniusMode(true);
                                  }}
                                  className={`h-full px-2.5 sm:px-3 rounded-full transition inline-flex items-center justify-center gap-1 border leading-none ${
                                    isGeniusMode
                                      ? 'bg-[#49EACB]/15 text-[#49EACB] border-[#49EACB]/40 font-bold'
                                      : 'border-transparent text-neutral-400 hover:text-neutral-200'
                                  }`}
                                >
                                  <Sparkles className="w-2.5 h-2.5 shrink-0" />
                                  <span>GENIUS</span>
                                </button>
                              </div>

                              <div className="flex items-center gap-1 sm:gap-2 shrink-0">
                                <button
                                  type="button"
                                  onClick={() =>
                                    copyTextToClipboard(
                                      formatSyncInvariantComparison(expandedSyncInvId),
                                      copyKey
                                    )
                                  }
                                  className="px-2 sm:px-3 py-1 sm:py-1.5 rounded-full bg-[#0B0C0E] hover:bg-[#181C24] border border-white/10 font-mono text-[10px] sm:text-[11px] text-neutral-200 hover:text-white transition flex items-center gap-1 sm:gap-1.5 whitespace-nowrap"
                                >
                                  {copiedTarget === copyKey ? (
                                    <>
                                      <Check className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-[#49EACB] shrink-0" />
                                      <span className="text-[#49EACB]">Copied!</span>
                                    </>
                                  ) : (
                                    <>
                                      <Copy className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-[#49EACB] shrink-0" />
                                      <span>
                                        Copy #{expandedSyncInvId}
                                        <span className="hidden sm:inline"> Compare</span>
                                      </span>
                                    </>
                                  )}
                                </button>

                                <button
                                  type="button"
                                  onClick={() => {
                                    setExpandedSyncInvId(null);
                                    setHoveredInvId(null);
                                  }}
                                  className="px-2 sm:px-3 py-1 sm:py-1.5 rounded-full bg-[#0B0C0E] hover:bg-[#191E27] border border-white/10 font-mono text-[10px] sm:text-[11px] text-neutral-300 hover:text-white transition flex items-center gap-1 whitespace-nowrap"
                                >
                                  <ChevronDown className="w-3 h-3 sm:w-3.5 sm:h-3.5 rotate-180 text-[#49EACB] shrink-0" />
                                  <span>Collapse</span>
                                </button>
                              </div>
                            </div>
                          </div>

                          <div
                            data-testid="sync-invariant-cards-grid"
                            data-sync-columns={syncInvariantGrid.columns}
                            className="grid gap-3.5"
                            style={{
                              gridTemplateColumns: `repeat(${syncInvariantGrid.columns}, minmax(0, 1fr))`
                            }}
                          >
                            {stageTickers.map((tk) => {
                              const item = displayAudits[tk];
                              const inv = item?.invariants?.find(
                                (i) => i.id === expandedSyncInvId
                              );
                              if (!item || !inv) return null;

                              const itemAcc = getGradeAccent(item.grade);
                              const itemCostFloor = Number(item.invariants?.[1]?.score ?? 0);
                              const isItemInvVoid = isInvariantVoidUnanchored(
                                inv.id,
                                itemCostFloor,
                                inv.score,
                                inv.status
                              );
                              const sStyle = getScoreStyle(inv.score);
                              const fullParagraph = getActiveInvariantParagraph(inv);
                              const savedLogsCount = (
                                invLogs[`${item.ticker}:${inv.id}`] || []
                              ).length;

                              return (
                                <div
                                  key={tk}
                                  className={`color-glide rounded-2xl bg-[#0B0C0E] ${
                                    syncInvariantGrid.columns >= 3 ? 'p-3.5 xl:p-4' : 'p-4 sm:p-5'
                                  } flex flex-col justify-between gap-3.5 min-w-0`}
                                  style={{
                                    border: `1px solid ${
                                      isItemInvVoid ? 'rgba(245, 158, 11, 0.36)' : sStyle.border
                                    }`
                                  }}
                                >
                                  <div className="space-y-3">
                                    <div className="flex flex-wrap items-start justify-between gap-2">
                                      <div className="min-w-0">
                                        <div className="flex items-center gap-2">
                                          <span className="font-mono text-sm font-bold text-white">
                                            ${item.ticker}
                                          </span>
                                          <span
                                            className="px-2 py-0.5 rounded-full font-mono text-[10px] font-bold"
                                            style={{
                                              color: itemAcc.primary,
                                              backgroundColor: itemAcc.softBg,
                                              border: `1px solid ${itemAcc.border}`
                                            }}
                                          >
                                            Grade {item.grade} ({formatScore(item.totalScore)}/6.0)
                                          </span>
                                        </div>
                                        <div className="font-mono text-[11px] text-neutral-400 truncate mt-0.5">
                                          {item.name}
                                        </div>
                                        <div className="mt-1.5 flex justify-start">
                                          <ProvenanceBadgesStrip
                                            audit={item}
                                            isSandbox={sandboxTickerSet.has(item.ticker)}
                                            compact
                                          />
                                        </div>
                                      </div>

                                      {isItemInvVoid ? (
                                        <VoidUnanchoredBadge
                                          compact
                                          testId={`sync-void-badge-${item.ticker}-${inv.id}`}
                                        />
                                      ) : (
                                        <span
                                          className="px-2.5 py-1 rounded-full font-mono text-xs font-bold shrink-0 tabular-nums"
                                          style={{
                                            color: sStyle.color,
                                            backgroundColor: sStyle.bg,
                                            border: `1px solid ${sStyle.border}`
                                          }}
                                        >
                                          {formatScoreTwoDecimals(inv.score)} / 1.00 • {sStyle.status}
                                        </span>
                                      )}
                                    </div>

                                    <div className="w-full h-1.5 rounded-full bg-white/[0.06] overflow-hidden">
                                      <div
                                        className="h-full rounded-full transition-all duration-500"
                                        style={{
                                          width: `${Math.max(
                                            2,
                                            Math.round((Number(inv.score) || 0) * 100)
                                          )}%`,
                                          backgroundColor: isItemInvVoid ? '#F59E0B' : sStyle.color,
                                          boxShadow:
                                            Number(inv.score) > 0
                                              ? `0 0 10px ${sStyle.color}`
                                              : 'none'
                                        }}
                                      />
                                    </div>

                                    <div className="font-mono text-[11px] text-neutral-400 bg-[#121418] border border-white/[0.06] rounded-xl px-3 py-1.5 space-y-0.5">
                                      {inv.frontierReference && (
                                        <div className="text-[10px] text-[#49EACB]/90">
                                          Frontier: {inv.frontierReference}
                                        </div>
                                      )}
                                      <div>{inv.telemetry}</div>
                                    </div>

                                    <div
                                      className="pl-3 py-0.5 text-xs text-neutral-300 leading-relaxed"
                                      style={{ borderLeft: `2px solid ${sStyle.color}` }}
                                    >
                                      {inv.quickSummary}
                                    </div>

                                    <p className="text-xs sm:text-[13.5px] text-neutral-200 leading-[1.76]">
                                      {fullParagraph}
                                    </p>

                                    {inv.receipts?.length > 0 && (
                                      <div className="space-y-1.5 pt-1">
                                        <div className="font-mono text-[9.5px] uppercase tracking-widest text-neutral-500">
                                          Verified Codebase &amp; Mainnet Receipts
                                        </div>
                                        <div className="flex flex-wrap gap-1.5">
                                          {inv.receipts.map((rcpt, rIdx) => (
                                            <span
                                              key={rIdx}
                                              className="px-2.5 py-0.5 rounded-full bg-[#121418] font-mono text-[10.5px]"
                                              style={{
                                                color: sStyle.color,
                                                border: `1px solid ${sStyle.border}`
                                              }}
                                            >
                                              {rcpt}
                                            </span>
                                          ))}
                                        </div>
                                      </div>
                                    )}
                                  </div>

                                  <div className="pt-2.5 border-t border-white/[0.06] flex flex-wrap items-center justify-between gap-2">
                                    <span className="font-mono text-[10px] text-neutral-500">
                                      {savedLogsCount > 0
                                        ? `${savedLogsCount} Contest / Breakdown Log${
                                            savedLogsCount > 1 ? 's' : ''
                                          }`
                                        : `Inv #${inv.id} • Archived`}
                                    </span>

                                    <div className="flex items-center gap-2">
                                      {inv.id === '04' && (
                                        <button
                                          type="button"
                                          onClick={() => {
                                            setActiveKey(tk);
                                            openWartimeSimTab();
                                          }}
                                          className="px-2.5 py-1 rounded-full bg-[#121418] hover:bg-[#191D24] border border-white/10 font-mono text-[10.5px] text-neutral-300 hover:text-white transition flex items-center gap-1"
                                        >
                                          <Scissors className="w-3 h-3 text-[#EF4444]" />
                                          <span>Wartime Sim</span>
                                        </button>
                                      )}

                                      <button
                                        type="button"
                                        onClick={() => {
                                          setActiveKey(tk);
                                          setModalViewMode('INVARIANT');
                                          setModalInvId(inv.id);
                                        }}
                                        className="px-2.5 py-1 rounded-full bg-[#121418] hover:bg-[#191D24] border border-white/10 font-mono text-[10.5px] font-semibold transition flex items-center gap-1"
                                        style={{ color: sStyle.color }}
                                      >
                                        <Scale className="w-3 h-3" />
                                        <span>Contest / Deep Exam</span>
                                        <ArrowRight className="w-3 h-3" />
                                      </button>
                                    </div>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                          </div>
                        </div>
                      );
                    })()
                  ) : null}
                </div>
              </div>
            );
          })()
        ) : (
          (() => {
            const singleStageLayout = computeDynamicSingleStageLayout({
              viewportWidth: viewportMetrics.width,
              viewportHeight: viewportMetrics.height,
              stackBasketsBelow,
              isLgDesktop,
              isCompactHeight,
              isSplitOpen,
              isAuditing,
              displayArenaScale: displayMetrics.arenaScale,
              measuredHeaderHeightPx,
              measuredSettledDockHeightPx,
              measuredActiveDockHeightPx,
              stageBasePx: stageSize
            });
            const { effectiveScale, wrapperPx, compactBottomDock } = singleStageLayout;
            const fissionGeometry = resolveFissionStageGeometry({
              isAuditing,
              auditPhase,
              isSplitOpen,
              orbitRadius
            });

            return (
              <div
                key="single-stage"
                ref={singleStageWrapRef}
                onDragStart={(e) => e.preventDefault()}
                className={`w-full flex flex-col items-center min-w-0 ${
                  stackBasketsBelow ? 'justify-start' : 'flex-1 justify-between'
                }`}
              >
                <div
                  className={`w-full flex items-center justify-center min-w-0 ${
                    stackBasketsBelow ? '' : 'flex-1 py-1.5'
                  }`}
                >
                  <div
                    key={`sphere-visual-${currentAudit.ticker}`}
                    className="animate-select-fade flex items-center justify-center shrink-0"
                    style={{
                      width: `${wrapperPx}px`,
                      height: `${wrapperPx}px`,
                      overflow: 'clip',
                      overflowClipMargin: isAuditing ? '48px' : '24px'
                    }}
                  >
                  <div
                    ref={arenaRef}
                    data-tutorial-id="center-arena"
                    onMouseLeave={() => {
                      setIsArenaHovered(false);
                      setHoveredInvId(null);
                    }}
                    className="relative shrink-0 flex items-center justify-center select-none"
                    style={{
                      width: `${stageSize}px`,
                      height: `${stageSize}px`,
                      transformOrigin: 'center center',
                      transform: effectiveScale !== 1 ? `scale(${effectiveScale})` : undefined,
                      willChange:
                        Number(currentAudit?.totalScore) > 0 || isAuditing ? 'transform' : undefined
                    }}
                  >
              <svg
                width={stageSize}
                height={stageSize}
                viewBox={`0 0 ${stageSize} ${stageSize}`}
                className="absolute inset-0 pointer-events-none"
              >
                <circle
                  cx={centerCoord}
                  cy={centerCoord}
                  r={isSplitOpen ? orbitRadius : 76}
                  fill="none"
                  stroke={accent.secondary}
                  strokeOpacity={isSplitOpen ? 0.16 : 0.07}
                  strokeDasharray="3 6"
                  style={{ transition: 'all 460ms cubic-bezier(0.20, 1.22, 0.32, 1)' }}
                />

                {currentAudit.invariants.map((inv, idx) => {
                  const rad = (ORBIT_ANGLES_DEG[idx] * Math.PI) / 180;
                  const targetX = centerCoord + (isSplitOpen ? Math.cos(rad) * orbitRadius : 0);
                  const targetY = centerCoord + (isSplitOpen ? Math.sin(rad) * orbitRadius : 0);
                  const invStyle = getHarmonizedScoreStyle(inv.score, accent);
                  const isHighlighted = hoveredInvId === inv.id;

                  return (
                    <line
                      key={inv.id}
                      x1={centerCoord}
                      y1={centerCoord}
                      x2={targetX}
                      y2={targetY}
                      stroke={isHighlighted ? invStyle.color : accent.primary}
                      strokeWidth={isHighlighted ? 2.2 : 1.15}
                      strokeOpacity={isSplitOpen ? (isHighlighted ? 0.92 : 0.28) : 0}
                      style={{
                        transition:
                          'x2 460ms cubic-bezier(0.20, 1.22, 0.32, 1), y2 460ms cubic-bezier(0.20, 1.22, 0.32, 1), stroke 460ms ease, stroke-opacity 240ms ease'
                      }}
                    />
                  );
                })}
              </svg>

              {/* 6 Radial Invariant Satellite Bubbles */}
              {currentAudit.invariants.map((inv, idx) => {
                const rad = (ORBIT_ANGLES_DEG[idx] * Math.PI) / 180;
                const dx = isSplitOpen ? Math.cos(rad) * orbitRadius : 0;
                const dy = isSplitOpen ? Math.sin(rad) * orbitRadius : 0;
                const invStyle = getHarmonizedScoreStyle(inv.score, accent);
                const isHovered = hoveredInvId === inv.id;
                const hasEnergy = Number(inv.score) > 0;

                return (
                  <button
                    key={inv.id}
                    type="button"
                    onMouseEnter={() => setHoveredInvId(inv.id)}
                    onFocus={() => setHoveredInvId(inv.id)}
                    onClick={(e) => {
                      e.stopPropagation();
                      trackDotDiscovery('explore_invariant');
                      setModalViewMode('INVARIANT');
                      setModalInvId(inv.id);
                    }}
                    aria-label={`${inv.id} ${inv.title}`}
                    className="spring-orbit absolute w-[92px] h-[92px] rounded-full bg-transparent overflow-visible flex flex-col items-center justify-center text-center px-1.5 cursor-pointer focus:outline-none"
                    style={{
                      left: `${centerCoord - 46}px`,
                      top: `${centerCoord - 46}px`,
                      transform: `translate(${dx}px, ${dy}px) scale(${
                        isSplitOpen ? (isHovered ? 1.12 : 1) : 0.35
                      })`,
                      opacity: isSplitOpen ? 1 : 0,
                      pointerEvents: isSplitOpen ? 'auto' : 'none',
                      zIndex: isHovered ? 30 : 20
                    }}
                  >
                    <span
                      className="pointer-events-none absolute inset-[8px] rounded-full transition-shadow duration-300"
                      style={{
                        boxShadow: isHovered
                          ? `0 12px 26px rgba(0,0,0,0.85), 0 0 18px ${invStyle.color}66`
                          : `0 8px 20px rgba(0,0,0,0.72), 0 0 10px ${invStyle.bg}`
                      }}
                    />

                    <svg
                      viewBox="0 0 140 140"
                      className="absolute inset-[-24px] w-[calc(100%+48px)] h-[calc(100%+48px)] pointer-events-none overflow-visible"
                    >
                      <defs>
                        <radialGradient id={`satWaveGrad-${inv.id}`} cx="50%" cy="50%" r="50%">
                          <stop offset="0%" stopColor="#121418" />
                          <stop offset="70%" stopColor="#121418" />
                          <stop
                            offset="100%"
                            stopColor={invStyle.color}
                            stopOpacity={isHovered ? '0.28' : hasEnergy ? '0.18' : '0.08'}
                          />
                        </radialGradient>
                      </defs>

                      <path
                        ref={(el) => {
                          satEchoWaveRefs.current[idx] = el;
                        }}
                        d={DEFAULT_SAT_ECHO_D}
                        fill="none"
                        stroke={invStyle.color}
                        strokeWidth="1.05"
                        strokeOpacity={isSplitOpen && hasEnergy ? (isHovered ? 0.55 : 0.34) : 0}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />

                      <path
                        ref={(el) => {
                          satMainWaveRefs.current[idx] = el;
                        }}
                        d={DEFAULT_SAT_MAIN_D}
                        fill={`url(#satWaveGrad-${inv.id})`}
                        stroke={invStyle.color}
                        strokeOpacity={isHovered ? 1 : hasEnergy ? 0.92 : 0.48}
                        strokeWidth={isHovered ? '2.2' : '1.65'}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />

                      <path
                        ref={(el) => {
                          satInnerWaveRefs.current[idx] = el;
                        }}
                        d={DEFAULT_SAT_INNER_D}
                        fill="none"
                        stroke={invStyle.color}
                        strokeWidth="0.85"
                        strokeDasharray="3 3"
                        strokeOpacity={isSplitOpen && hasEnergy ? 0.25 : 0.09}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>

                    <div
                      key={`sat-${currentAudit.ticker}-${inv.id}`}
                      className="animate-select-fade relative z-10 flex flex-col items-center justify-center"
                    >
                      <span className="font-mono text-[10px] tracking-widest text-neutral-400">
                        {inv.id}
                      </span>
                      <span className="text-[11px] font-medium text-neutral-100 leading-tight line-clamp-1 mt-0.5">
                        {inv.shortName}
                      </span>
                      {isInvariantVoidUnanchored(
                        inv.id,
                        liveCostFloorScore,
                        inv.score,
                        inv.status
                      ) ? (
                        <span
                          className="color-glide font-mono text-[10px] font-bold mt-1 px-1.5 py-0.2 rounded-full tracking-wider"
                          style={{
                            color: '#FBBF24',
                            background:
                              'linear-gradient(135deg, rgba(239, 68, 68, 0.16) 0%, rgba(245, 158, 11, 0.16) 100%)',
                            border: '1px solid rgba(245, 158, 11, 0.4)'
                          }}
                        >
                          VOID
                        </span>
                      ) : (
                        <span
                          className="color-glide font-mono text-[11px] font-bold mt-1 px-1.5 py-0.2 rounded-full tabular-nums"
                          style={{
                            color: invStyle.color,
                            backgroundColor: invStyle.bg
                          }}
                        >
                          {formatScore(inv.score)}/1.0
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}

              {isScanningPulse && (
                <div
                  className="animate-scan-pulse absolute inset-0 m-auto w-48 h-48 rounded-full pointer-events-none"
                  style={{
                    border: `2px solid ${accent.primary}`
                  }}
                />
              )}

              {isAuditing && (() => {
                const isPreGrading = auditPhase === 'GATHERING' || auditPhase === 'FUSING';
                const orbitRingR = fissionGeometry.orbitalNodeRingRadiusPx;
                const innerDashR = orbitRingR - 9;

                return (
                  <svg
                    width={stageSize}
                    height={stageSize}
                    viewBox={`0 0 ${stageSize} ${stageSize}`}
                    className="absolute inset-0 pointer-events-none z-20"
                  >
                    {/* Regular-Fission Dashed Orbit Ring & 12-O'Clock Tether (collapses on FUSING) */}
                    {isPreGrading && (
                      <>
                        <circle
                          cx={centerCoord}
                          cy={centerCoord}
                          r={fissionGeometry.dashedOrbitRadiusPx}
                          fill="none"
                          stroke="#49EACB"
                          strokeOpacity={auditPhase === 'GATHERING' ? 0.16 : 0.06}
                          strokeDasharray="3 6"
                          style={{ transition: 'all 460ms cubic-bezier(0.20, 1.22, 0.32, 1)' }}
                        />
                        <line
                          x1={centerCoord}
                          y1={centerCoord}
                          x2={centerCoord}
                          y2={centerCoord - fissionGeometry.tetherLengthPx}
                          stroke="#49EACB"
                          strokeWidth="1.35"
                          strokeOpacity={auditPhase === 'GATHERING' ? 0.36 : 0}
                          style={{
                            transition:
                              'x2 460ms cubic-bezier(0.20, 1.22, 0.32, 1), y2 460ms cubic-bezier(0.20, 1.22, 0.32, 1), stroke-opacity 240ms ease'
                          }}
                        />
                      </>
                    )}

                    <circle
                      cx={centerCoord}
                      cy={centerCoord}
                      r={orbitRingR}
                      fill="none"
                      stroke={isPreGrading ? 'rgba(75,85,99,0.24)' : 'rgba(255,255,255,0.08)'}
                      strokeWidth="2.1"
                      style={{
                        transition:
                          'r 460ms cubic-bezier(0.20, 1.22, 0.32, 1), stroke 240ms ease'
                      }}
                    />
                    {!isPreGrading && (
                      <circle
                        cx={centerCoord}
                        cy={centerCoord}
                        r={orbitRingR}
                        fill="none"
                        stroke={accent.primary}
                        strokeWidth="2.8"
                        strokeLinecap="round"
                        strokeDasharray={2 * Math.PI * orbitRingR}
                        strokeDashoffset={2 * Math.PI * orbitRingR * (1 - scanProgressPct / 100)}
                        transform={`rotate(-90 ${centerCoord} ${centerCoord})`}
                        style={{ transition: 'stroke-dashoffset 220ms ease, stroke 220ms ease' }}
                      />
                    )}
                    <circle
                      cx={centerCoord}
                      cy={centerCoord}
                      r={innerDashR}
                      fill="none"
                      stroke={isPreGrading ? '#374151' : accent.primary}
                      strokeWidth="1.15"
                      strokeOpacity={isPreGrading ? 0.16 : 0.25}
                      strokeDasharray="8 22"
                      className={isPreGrading ? '' : 'spin-ccw'}
                      style={{ transition: 'r 460ms cubic-bezier(0.20, 1.22, 0.32, 1)' }}
                    />

                    {CORE_SCAN_STAGES.map((stg, idx) => {
                      const rad = (ORBIT_ANGLES_DEG[idx] * Math.PI) / 180;
                      const nx = centerCoord + Math.cos(rad) * orbitRingR;
                      const ny = centerCoord + Math.sin(rad) * orbitRingR;
                      const isDone = !isPreGrading && resolvedStepColors[idx] !== undefined;
                      const isCurrent = !isPreGrading && idx === scanStepIdx;
                      const nodeColor = isPreGrading
                        ? '#2A303C'
                        : resolvedStepColors[idx] || (isCurrent ? accent.primary : '#374151');

                      return (
                        <g
                          key={stg.id}
                          data-testid={`audit-orbital-node-${stg.id}`}
                          data-lit={isCurrent || isDone ? 'true' : 'false'}
                        >
                          <circle
                            cx={nx}
                            cy={ny}
                            r={isCurrent ? 11 : isPreGrading ? 7 : 8}
                            fill="#0B0C0E"
                            stroke={nodeColor}
                            strokeWidth={isCurrent ? 2.4 : 1.5}
                            style={{
                              transition:
                                'cx 460ms cubic-bezier(0.20, 1.22, 0.32, 1), cy 460ms cubic-bezier(0.20, 1.22, 0.32, 1), stroke 240ms ease, r 240ms ease'
                            }}
                          />
                          <text
                            x={nx}
                            y={ny + 2.8}
                            textAnchor="middle"
                            fill={isPreGrading ? '#4B5563' : isCurrent || isDone ? nodeColor : '#6B7280'}
                            fontSize={isPreGrading ? '7' : '7.5'}
                            fontFamily="JetBrains Mono, monospace"
                            fontWeight="700"
                            style={{
                              transition:
                                'x 460ms cubic-bezier(0.20, 1.22, 0.32, 1), y 460ms cubic-bezier(0.20, 1.22, 0.32, 1), fill 240ms ease'
                            }}
                          >
                            {stg.id}
                          </text>
                        </g>
                      );
                    })}
                  </svg>
                );
              })()}

              {/* Upper Radial Fission Pre-Bubble (Matches Regular Satellite Size & Collapses via .spring-orbit) */}
              {isAuditing && (auditPhase === 'GATHERING' || auditPhase === 'FUSING') && (
                <div
                  data-testid="radial-fission-prebubble"
                  data-phase={auditPhase}
                  aria-live="polite"
                  className="spring-orbit pointer-events-none absolute z-[28] rounded-full bg-[#0E1117] border border-white/20 flex flex-col items-center justify-center text-center px-1.5 select-none"
                  style={{
                    width: `${FISSION_PREBUBBLE_SIZE_PX}px`,
                    height: `${FISSION_PREBUBBLE_SIZE_PX}px`,
                    left: `${centerCoord - FISSION_PREBUBBLE_SIZE_PX / 2}px`,
                    top: `${centerCoord - FISSION_PREBUBBLE_SIZE_PX / 2}px`,
                    transform: `translate(0px, ${fissionGeometry.prebubbleOffsetY}px) scale(${fissionGeometry.prebubbleScale})`,
                    opacity: fissionGeometry.prebubbleOpacity,
                    boxShadow:
                      '0 10px 26px rgba(0,0,0,0.85), 0 0 22px rgba(73, 234, 203, 0.22), inset 0 0 14px rgba(250, 204, 21, 0.08)'
                  }}
                >
                  <AuditChaosWaveRings
                    active={true}
                    progressPct={0}
                    projectedGrade="A+"
                    projectedTotal={6.0}
                    canvasSize={144}
                    sphereRadius={FISSION_PREBUBBLE_SIZE_PX / 2}
                    strokeScale={0.82}
                    testId="fission-prebubble-chaos-waves"
                  />

                  <div className="relative z-10 flex flex-col items-center justify-center gap-0.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#49EACB] animate-ping mb-0.5" />
                    <span className="font-mono text-[8px] leading-[1.2] font-bold uppercase tracking-wider text-neutral-100">
                      {'Gathering & '}
                      <br />
                      {'Organizing '}
                      <br />
                      {'Information'}
                    </span>
                  </div>
                </div>
              )}

              <AuditChaosWaveRings
                active={fissionGeometry.mainChaosWavesActive}
                progressPct={scanProgressPct}
                projectedGrade={runningAuditState?.projectedGrade || 'A+'}
                projectedTotal={runningAuditState?.projectedTotal ?? null}
              />

              {/* Central Grade Nucleus Sphere (150px expanded-orbit size during GATHERING -> 236px on collapse) */}
              <button
                type="button"
                data-testid="central-nucleus-sphere"
                data-audit-phase={isAuditing ? auditPhase : 'IDLE'}
                onMouseEnter={() => setIsArenaHovered(true)}
                onClick={() => {
                  if (!isAuditing && hasActiveAudit && activeKey) togglePinTicker(activeKey);
                }}
                aria-label="Toggle Pin 6-Invariant Orbital Breakdown"
                className={`spring-orbit absolute inset-0 m-auto z-[25] rounded-full flex flex-col items-center justify-center text-center cursor-pointer focus:outline-none ${
                  isAuditing
                    ? auditPhase === 'GATHERING'
                      ? 'bg-[#111318] overflow-hidden grayscale'
                      : 'bg-[#121418] overflow-hidden'
                    : 'bg-transparent overflow-visible'
                }`}
                style={{
                  width: `${fissionGeometry.nucleusSizePx}px`,
                  height: `${fissionGeometry.nucleusSizePx}px`,
                  border: isAuditing
                    ? auditPhase === 'GATHERING'
                      ? '1.75px solid #374151'
                      : `2px solid ${accent.primary}`
                    : 'none',
                  boxShadow: isAuditing
                    ? auditPhase === 'GATHERING'
                      ? '0 14px 32px rgba(0,0,0,0.82), inset 0 0 20px rgba(0,0,0,0.65)'
                      : `0 18px 50px rgba(0,0,0,0.82), 0 0 48px ${accent.glow}, inset 0 0 32px ${accent.softBg}`
                    : 'none',
                  transition:
                    'width 460ms cubic-bezier(0.20, 1.22, 0.32, 1), height 460ms cubic-bezier(0.20, 1.22, 0.32, 1), border-color 280ms ease, box-shadow 280ms ease'
                }}
              >
                {!isAuditing && (
                  <>
                    <span
                      className="pointer-events-none absolute inset-[6px] rounded-full transition-shadow duration-500"
                      style={{
                        boxShadow: `0 18px 36px rgba(0,0,0,0.82), 0 0 26px ${accent.glow}`
                      }}
                    />
                    <svg
                      viewBox="0 0 280 280"
                      className="absolute inset-[-34px] w-[calc(100%+68px)] h-[calc(100%+68px)] pointer-events-none overflow-visible"
                    >
                      <defs>
                        <radialGradient id="nucleusWaveGrad" cx="50%" cy="50%" r="50%">
                          <stop offset="0%" stopColor="#121418" />
                          <stop offset="72%" stopColor="#121418" />
                          <stop offset="88%" stopColor={accent.primary} stopOpacity="0.14" />
                          <stop offset="100%" stopColor={accent.secondary} stopOpacity="0.24" />
                        </radialGradient>
                        <linearGradient id="nucleusRingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                          <stop offset="0%" stopColor={accent.primary} />
                          <stop offset="100%" stopColor={accent.secondary} />
                        </linearGradient>
                      </defs>

                      <path
                        ref={echoWavePathRef}
                        d={DEFAULT_NUCLEUS_ECHO_D}
                        fill="none"
                        stroke={accent.secondary}
                        strokeWidth="1.2"
                        strokeOpacity={
                          !isSplitOpen && Number(currentAudit.totalScore) > 0 ? 0.38 : 0
                        }
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />

                      <path
                        ref={mainWavePathRef}
                        d={DEFAULT_NUCLEUS_MAIN_D}
                        fill="url(#nucleusWaveGrad)"
                        stroke="url(#nucleusRingGrad)"
                        strokeWidth="2.3"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />

                      <path
                        ref={innerWavePathRef}
                        d={DEFAULT_NUCLEUS_INNER_D}
                        fill="none"
                        stroke={accent.secondary}
                        strokeWidth="1"
                        strokeDasharray="4 4"
                        strokeOpacity={
                          !isSplitOpen && Number(currentAudit.totalScore) > 0 ? 0.24 : 0.11
                        }
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </>
                )}

                {isAuditing ? (
                  auditPhase !== 'GRADING' ? (
                    <div
                      data-testid="dormant-nucleus-content"
                      className="w-full h-full px-3 py-3 flex flex-col items-center justify-center gap-1.5 relative"
                    >
                      <div className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-neutral-500 font-semibold">
                        ${scanTargetTicker}
                      </div>

                      <div className="font-display text-3xl font-bold leading-none text-neutral-600 select-none">
                        --
                      </div>

                      <div className="font-mono text-[8.5px] uppercase tracking-wider text-neutral-500 leading-tight">
                        {auditPhase === 'FUSING' ? 'Receiving Fission' : 'Dormant Nucleus'}
                      </div>

                      <div className="flex items-center justify-center gap-1 mt-0.5">
                        {CORE_SCAN_STAGES.map((stg) => (
                          <span
                            key={stg.id}
                            className="h-1.5 w-1.5 rounded-full bg-[#272B33]"
                          />
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div className="w-full h-full px-5 py-4 flex flex-col items-center justify-between relative">
                      <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-widest text-neutral-300">
                        <span
                          className="w-2 h-2 rounded-full animate-ping"
                          style={{ backgroundColor: accent.primary }}
                        />
                        <span>AUDIT // ${scanTargetTicker}</span>
                      </div>

                      <div className="my-0.5">
                        <div
                          className="font-mono text-xs font-bold tracking-wider uppercase transition-colors duration-200"
                          style={{ color: accent.primary }}
                        >
                          INV {activeScanStage.id} // {activeScanStage.shortName}
                        </div>
                        <div className="font-mono text-[9.5px] text-neutral-400 truncate max-w-[185px]">
                          {activeScanStage.title}
                        </div>
                      </div>

                      <div
                        className="w-full rounded-xl bg-[#07080A]/90 px-2.5 py-2 text-left font-mono text-[9.5px] leading-[1.45] space-y-0.5 shadow-inner"
                        style={{ border: `1px solid ${accent.primary}44` }}
                      >
                        {[0, 1, 2, 3].map((lineOffset) => {
                          const lineIdx =
                            (scanCodeTick + lineOffset) % activeScanStage.codeLines.length;
                          const codeLine = activeScanStage.codeLines[lineIdx];
                          const isActiveLine = lineOffset === 3;
                          return (
                            <div
                              key={lineOffset}
                              className="truncate transition-colors duration-150"
                              style={{
                                color: isActiveLine ? accent.primary : '#9CA3AF',
                                fontWeight: isActiveLine ? 700 : 400
                              }}
                            >
                              <span className="opacity-50 mr-1">&gt;</span>
                              {codeLine}
                            </div>
                          );
                        })}
                      </div>

                      <div className="w-full px-3 space-y-1">
                        <div className="w-full h-1.5 rounded-full bg-white/[0.08] overflow-hidden">
                          <div
                            className="h-full rounded-full transition-all duration-200"
                            style={{
                              width: `${scanProgressPct}%`,
                              backgroundColor: accent.primary,
                              boxShadow: `0 0 8px ${accent.primary}`
                            }}
                          />
                        </div>
                        <div className="flex items-center justify-center gap-1.5">
                          {CORE_SCAN_STAGES.map((stg, idx) => {
                            const dotColor =
                              resolvedStepColors[idx] ||
                              (idx === scanStepIdx ? accent.primary : 'rgba(255,255,255,0.14)');
                            return (
                              <span
                                key={stg.id}
                                className="h-1.5 rounded-full transition-all duration-200"
                                style={{
                                  width: idx === scanStepIdx ? '14px' : '6px',
                                  backgroundColor: dotColor,
                                  boxShadow: idx === scanStepIdx ? `0 0 8px ${dotColor}` : 'none'
                                }}
                              />
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  )
                ) : (
                  <div
                    key={`nucleus-${currentAudit.ticker}`}
                    className="animate-select-fade relative z-10 flex flex-col items-center justify-center px-4"
                  >
                    <div className="flex items-center justify-center font-mono text-xs uppercase tracking-[0.18em] text-neutral-300">
                      <span className="mr-[-0.18em]">${currentAudit.ticker}</span>
                      {isPinned && (
                        <Pin
                          className="w-3 h-3 ml-1.5 color-glide"
                          style={{ color: accent.secondary }}
                        />
                      )}
                    </div>

                    <div
                      className={`color-glide font-display font-bold leading-none tracking-tight my-1.5 px-1 ${
                        isSplitOpen ? 'text-5xl' : 'text-7xl'
                      }`}
                      style={{
                        backgroundImage: accent.gradientCss,
                        backgroundClip: 'text',
                        WebkitBackgroundClip: 'text',
                        WebkitTextFillColor: 'transparent',
                        color: accent.primary
                      }}
                    >
                      {currentAudit.grade}
                    </div>

                    <div className="font-mono text-xs text-neutral-300 font-semibold">
                      {formatScore(currentAudit.totalScore)}{' '}
                      <span className="text-neutral-500">/ 6.0</span>
                    </div>

                    {!isSplitOpen && (
                      <div className="mt-2.5 px-3 py-0.5 rounded-full bg-white/[0.035] border border-white/[0.08] font-mono text-[10px] text-neutral-400 max-w-[148px] truncate transition-opacity duration-300">
                        {currentAudit.name}
                      </div>
                    )}
                  </div>
                )}
              </button>
                </div>
              </div>
            </div>

            {/* DYNAMIC BOTTOM DOCK: ANCHORED ABOVE FOOTER TO GIVE CENTER BUBBLE MAXIMUM ROOM */}
            <div
              ref={bottomDockMeasureRef}
              style={{
                overflowAnchor: 'none',
                ...(!stackBasketsBelow && !isAuditing && activeHoveredInvariant
                  ? {
                      height: `${measuredSettledDockHeightPx || (isCompactHeight ? 80 : 88)}px`
                    }
                  : {}),
                transform:
                  !stackBasketsBelow && isSplitOpen && !activeHoveredInvariant
                    ? 'translateY(3px)'
                    : 'translateY(0px)'
              }}
              className={`w-full max-w-3xl flex flex-col items-center shrink-0 transition-transform duration-200 ease-out ${
                stackBasketsBelow
                  ? 'mt-2 justify-start'
                  : !isAuditing && activeHoveredInvariant
                  ? 'mt-auto pt-1 justify-start overflow-visible'
                  : 'mt-auto pt-1 justify-end'
              }`}
            >
              {isAuditing ? (
                <div
                  data-testid="audit-progress-toast"
                  className="animate-card-fade w-full flex flex-col items-center space-y-1.5"
                >
                  {auditStatusMsg && (
                    <div
                      className="w-full px-4 py-2.5 rounded-2xl bg-[#121418]/[0.96] text-xs font-mono space-y-1.5 shadow-[0_12px_32px_rgba(0,0,0,0.65)]"
                      style={{ border: `1px solid ${accent.border}`, color: accent.primary }}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 truncate">
                          <RefreshCw className="w-3.5 h-3.5 animate-spin shrink-0" />
                          <span className="truncate">{auditStatusMsg}</span>
                        </div>
                        <span className="text-[11px] font-bold shrink-0">{scanProgressPct}%</span>
                      </div>
                      <div className="w-full h-1.5 rounded-full bg-white/[0.07] overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-200"
                          style={{
                            width: `${scanProgressPct}%`,
                            backgroundImage: accent.gradientCss,
                            boxShadow: `0 0 10px ${accent.primary}`
                          }}
                        />
                      </div>
                    </div>
                  )}

                  <div className="text-center space-y-1 font-mono text-xs text-neutral-400">
                    {auditPhase !== 'GRADING' ? (
                      <>
                        <div>
                          Gathering &amp; organizing primary evidence for{' '}
                          <span className="font-bold text-white">${scanTargetTicker}</span>...
                        </div>
                        <div className="text-[11px] text-neutral-500">
                          {auditPhase === 'FUSING'
                            ? 'Injecting radial fission chaos energy into nucleus...'
                            : 'Pre-Stage — Radial Fission Information Synthesis (6 Invariants Queued)'}
                        </div>
                      </>
                    ) : (
                      <>
                        <div>
                          Executing deterministic 6-invariant scan on{' '}
                          <span className="font-bold text-white">${scanTargetTicker}</span>...
                        </div>
                        <div className="text-[11px] text-neutral-500">
                          Stage {activeScanStage.id}/06 — {activeScanStage.title}
                        </div>
                      </>
                    )}
                    {auditPhase === 'GRADING' &&
                      runningAuditState &&
                      runningAuditState.auditedCount > 0 &&
                      runningAuditState.projectedTotal !== null && (
                        <div
                          className="text-[11px] font-semibold transition-colors duration-200"
                          style={{ color: accent.primary }}
                        >
                          Running Avg ({runningAuditState.auditedCount}/6):{' '}
                          {formatScore(runningAuditState.projectedTotal)} / 6.00 (
                          {runningAuditState.projectedGrade})
                        </div>
                      )}
                  </div>
                </div>
              ) : activeHoveredInvariant ? (
                (() => {
                  const sStyle = getHarmonizedScoreStyle(activeHoveredInvariant.score, accent);
                  const isHoveredVoid = isInvariantVoidUnanchored(
                    activeHoveredInvariant.id,
                    liveCostFloorScore,
                    activeHoveredInvariant.score,
                    activeHoveredInvariant.status
                  );
                  const InvIcon = INVARIANT_ICONS[activeHoveredInvariant.id] || ShieldCheck;
                  return (
                    <button
                      key={`hover-card-${currentAudit.ticker}`}
                      data-testid="invariant-hover-card"
                      type="button"
                      onClick={() => {
                        setModalViewMode('INVARIANT');
                        setModalInvId(activeHoveredInvariant.id);
                      }}
                      className={`animate-card-fade color-glide text-left w-full rounded-2xl bg-[#121418]/[0.96] ${
                        !stackBasketsBelow ? '-mt-4 ' : ''
                      }${
                        isCompactHeight
                          ? 'px-3.5 py-2'
                          : viewportMetrics.height < 1040
                          ? 'px-4 py-2.5'
                          : 'px-4 py-3'
                      } cursor-pointer shadow-[0_16px_40px_rgba(0,0,0,0.65)] hover:brightness-105`}
                      style={{
                        border: `1px solid ${
                          isHoveredVoid ? 'rgba(245, 158, 11, 0.4)' : sStyle.border
                        }`
                      }}
                    >
                      <div className="flex items-center justify-between gap-2 mb-1.5">
                        <div className="flex items-center gap-2 min-w-0">
                          <InvIcon
                            className="w-4 h-4 shrink-0 color-glide"
                            style={{ color: isHoveredVoid ? '#FBBF24' : sStyle.color }}
                          />
                          <span className="font-mono text-xs font-bold text-white truncate">
                            {activeHoveredInvariant.id} // {activeHoveredInvariant.title}
                          </span>
                        </div>
                        {isHoveredVoid ? (
                          <VoidUnanchoredBadge compact testId="hover-card-void-badge" />
                        ) : (
                          <span
                            className="color-glide font-mono text-xs font-bold px-2 py-0.5 rounded-full shrink-0 tabular-nums"
                            style={{
                              color: sStyle.color,
                              backgroundColor: sStyle.bg,
                              border: `1px solid ${sStyle.border}`
                            }}
                          >
                            {formatScoreTwoDecimals(activeHoveredInvariant.score)} / 1.00 •{' '}
                            {sStyle.status}
                          </span>
                        )}
                      </div>

                      <p className="text-xs sm:text-[13.5px] text-neutral-300 leading-relaxed">
                        {activeHoveredInvariant.quickSummary}
                      </p>

                      <div className="mt-2 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 font-mono text-[11px]">
                        <span className="text-neutral-400 leading-snug">
                          {activeHoveredInvariant.telemetry}
                        </span>
                        <span
                          className="color-glide flex items-center gap-1 font-semibold shrink-0 ml-auto"
                          style={{ color: isHoveredVoid ? '#FBBF24' : sStyle.color }}
                        >
                          <span>Click bubble for full paragraph &amp; receipts</span>
                          <ArrowRight className="w-3 h-3" />
                        </span>
                      </div>
                    </button>
                  );
                })()
              ) : (
                <div
                  data-testid="stage-bottom-controls"
                  className={`text-center transition-all duration-300 ${
                    compactBottomDock ? 'space-y-1.5' : 'space-y-2'
                  }`}
                >
                  <ProvenanceBadgesStrip
                    audit={currentAudit}
                    isSandbox={sandboxTickerSet.has(currentAudit.ticker)}
                    compact={compactBottomDock}
                    showFreshIntel={true}
                    accent={accent}
                  />

                  <p
                    className={`font-mono ${
                      compactBottomDock ? 'text-[11px]' : 'text-xs'
                    } text-neutral-400 transition-opacity duration-300`}
                  >
                    {isPinned
                      ? `Pinned $${currentAudit.ticker} (1/4) — click up to 3 more bubbles in Passed or Failed to compare automatically`
                      : isSplitOpen
                      ? 'Hover any invariant bubble for quick physics verdict • Click center sphere to pin & compare up to 4 bubbles'
                      : 'Hover center sphere (or tap to pin & compare up to 4 bubbles) to trigger 6-invariant radial fission'}
                  </p>

                  <div
                    data-testid="stage-bottom-buttons"
                    className="flex flex-wrap items-center justify-center gap-2 pt-0.5"
                  >
                    <button
                      type="button"
                      data-tutorial-id="pin-compare"
                      disabled={isAuditing}
                      onClick={() => activeKey && togglePinTicker(activeKey)}
                      className="color-glide px-3.5 py-1.5 rounded-full border font-mono text-[11px] flex items-center gap-1.5 disabled:opacity-50"
                      style={
                        isPinned
                          ? {
                              backgroundColor: accent.softBg,
                              color: accent.primary,
                              borderColor: accent.border,
                              boxShadow: `0 0 14px ${accent.glow}`
                            }
                          : {
                              backgroundColor: '#121418',
                              color: '#E5E7EB',
                              borderColor: 'rgba(255,255,255,0.1)'
                            }
                      }
                    >
                      <Pin className="w-3.5 h-3.5 color-glide" style={{ color: accent.primary }} />
                      <span>
                        {isPinned
                          ? `Pinned $${currentAudit.ticker} (Pick 2nd Bubble)`
                          : `Pin $${currentAudit.ticker} to Compare`}
                      </span>
                    </button>

                    {confirmFullReauditKey === currentAudit.ticker ? (
                      <div
                        className="animate-card-fade flex flex-wrap items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#121418] font-mono text-[10.5px]"
                        style={{
                          border: `1px solid ${accent.secondaryBorder}`,
                          color: accent.secondary
                        }}
                      >
                        <span>
                          {timelineYear === 'PRESENT'
                            ? 'Archived copy active (0 credits). Spend credits on full refresh?'
                            : `${timelineYear} snapshot active (0 credits). Spend credits to re-pull <= ${timelineYear} intel?`}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleFreshReaudit(activeKey, true)}
                          className="px-2.5 py-0.5 rounded-full font-bold hover:brightness-110 transition"
                          style={{
                            backgroundImage: accent.gradientCss,
                            color: accent.textOnAccent
                          }}
                        >
                          Confirm Refresh
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setConfirmFullReauditKey(null);
                            setModalViewMode('INVARIANT');
                            setModalInvId('01');
                          }}
                          className="px-2 py-0.5 rounded-full bg-[#0B0C0E] hover:brightness-110 transition"
                          style={{
                            color: accent.primary,
                            border: `1px solid ${accent.border}`
                          }}
                        >
                          Contest 1-Inv (~85% Less)
                        </button>
                        <button
                          type="button"
                          aria-label="Cancel full refresh prompt"
                          onClick={() => setConfirmFullReauditKey(null)}
                          className="text-neutral-400 hover:text-white px-1"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        disabled={isAuditing || Boolean(singleInvBusy)}
                        onClick={() => handleFreshReaudit(activeKey, false)}
                        className="color-glide px-3.5 py-1.5 rounded-full bg-[#121418] hover:bg-[#191D24] border border-white/10 font-mono text-[11px] text-neutral-200 hover:text-white flex items-center gap-1.5 disabled:opacity-50"
                      >
                        <RefreshCw
                          className={`w-3.5 h-3.5 color-glide ${isAuditing ? 'animate-spin' : ''}`}
                          style={{ color: accent.secondary }}
                        />
                        <span>
                          {!hasDedicatedTimelineCoverage(
                            (activeKey && audits[activeKey]) ||
                              audits[currentAudit.ticker] ||
                              currentAudit,
                            timelineYear
                          )
                            ? `Pull ${timelineYear === 'PRESENT' ? 'Live' : timelineYear} Intel ($${currentAudit.ticker})`
                            : timelineYear === 'PRESENT'
                            ? `Update Intel ($${currentAudit.ticker})`
                            : `Update ${timelineYear} Intel ($${currentAudit.ticker})`}
                        </span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={openWartimeSimTab}
                      className="px-3.5 py-1.5 rounded-full bg-[#121418] hover:bg-[#191D24] border border-white/10 font-mono text-[11px] text-neutral-300 hover:text-white transition flex items-center gap-1.5"
                    >
                      <Scissors className="w-3.5 h-3.5 color-glide" style={{ color: accent.secondary }} />
                      <span>Contest / Wartime Sim</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
            );
          })()
        )}

        {/* Mobile (< 768px) or 150%+ Browser Zoom Stacked Pass / Fail Baskets */}
        {stackBasketsBelow && mobileSidebarsNode}
      </main>

      {/* =====================================================================
          3. MINIMAL THERMODYNAMIC FOOTER (BALANCED MOBILE DOCK + DESKTOP FOOTER)
         ===================================================================== */}
      <footer
        data-testid="landauer-footer"
        data-slid-down={isLandauerFooterSlidDown ? 'true' : 'false'}
        aria-hidden={isLandauerFooterSlidDown || undefined}
        className={`${
          !stackBasketsBelow
            ? `relative md:fixed md:bottom-0 md:inset-x-0 md:bg-[#0B0C0E]/[0.96] pt-3.5 pb-36 md:pt-0 md:pb-0 ${
                isCompactHeight ? 'md:h-12' : 'md:h-14'
              } md:flex md:items-center md:justify-center md:transition-[transform,opacity] md:duration-200 md:ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:md:transition-none ${
                isLandauerFooterSlidDown
                  ? 'md:translate-y-full md:opacity-0 md:pointer-events-none'
                  : 'md:translate-y-0 md:opacity-100'
              }`
            : 'relative pt-3.5 pb-36'
        } z-30 w-full px-3 sm:px-4 lg:px-4 xl:px-6 border-t border-white/[0.05] text-[11px] font-mono text-neutral-500`}
      >
        {/* Mobile balanced matched-size bottom button dock */}
        <div
          data-testid="mobile-footer-actions"
          className="md:hidden w-full max-w-md mx-auto flex flex-col items-center gap-3 pb-1"
        >
          <div className="w-full grid grid-cols-2 gap-2">
            <button
              type="button"
              data-tutorial-id="rubric-button"
              onClick={() => {
                trackDotDiscovery('open_vault_or_charts');
                setIsRubricOpen(true);
              }}
              className="color-glide w-full h-9 px-2.5 rounded-full bg-[#121418] hover:bg-[#191D24] border border-white/10 font-mono text-[10.5px] font-medium text-neutral-200 hover:text-white flex items-center justify-center gap-1.5 shadow-sm whitespace-nowrap"
              title="View Deterministic 6-Invariant Grading Rubric"
            >
              <BookOpen className="w-3.5 h-3.5 shrink-0 color-glide" style={{ color: accent.primary }} />
              <span>Rubric</span>
            </button>

            <button
              type="button"
              onClick={() => {
                trackDotDiscovery('open_vault_or_charts');
                setIsArchiveModalOpen(true);
              }}
              className="color-glide w-full h-9 px-2 rounded-full bg-[#121418] hover:bg-[#191D24] border border-white/10 font-mono text-[10.5px] font-medium text-neutral-200 hover:text-white flex items-center justify-center gap-1 shadow-sm whitespace-nowrap"
              title="Thermodynamic Archive & API Credit Shield — Pulls cached & community-audited tokens at 0 API credits"
            >
              {strictCreditLock && !isAdminSession ? (
                <Lock className="w-3.5 h-3.5 shrink-0 color-glide" style={{ color: accent.secondary }} />
              ) : (
                <Database className="w-3.5 h-3.5 shrink-0 color-glide" style={{ color: accent.secondary }} />
              )}
              <span className="truncate">Archive ({sortedTickers.length})</span>
              {isAdminSession && (
                <span
                  data-testid="header-admin-badge"
                  className="animate-card-fade px-1 py-0.2 rounded-full text-[9px] font-bold bg-[#49EACB]/15 text-[#49EACB] border border-[#49EACB]/45 shrink-0"
                  title={`Admin Access Active (${archiveUser?.email || PRIMARY_ADMIN_EMAIL}) — Unlimited Audit Pulls`}
                >
                  <span className="sm:hidden">∞</span>
                  <span className="hidden sm:inline">ADMIN ∞</span>
                </span>
              )}
              {zeroTokenHits > 0 && (
                <span
                  className="animate-card-fade color-glide px-1 py-0.2 rounded-full text-[9px] font-bold shrink-0"
                  style={{
                    backgroundColor: accent.secondarySoftBg,
                    color: accent.secondary,
                    border: `1px solid ${accent.secondaryBorder}`
                  }}
                >
                  <span className="sm:hidden">{zeroTokenHits}F</span>
                  <span className="hidden sm:inline">{zeroTokenHits} Free</span>
                </span>
              )}
            </button>

            <button
              type="button"
              data-tutorial-id="gains-archive"
              onClick={() => {
                trackDotDiscovery('open_vault_or_charts');
                setIsGainsModalOpen(true);
              }}
              title="Open Live Thermodynamic Gains Chart — Passed (E > 0) vs. Failed (E = 0)"
              className={`color-glide h-9 px-2 rounded-full bg-[#121418] hover:bg-[#191D24] border border-white/10 font-mono text-[10.5px] font-semibold text-neutral-200 hover:text-white flex items-center justify-center gap-1 shadow-[0_6px_20px_rgba(0,0,0,0.35)] whitespace-nowrap ${
                hasActiveAudit ? 'w-full' : 'col-span-2 w-[calc(50%-0.25rem)] justify-self-center order-last'
              }`}
            >
              <TrendingUp className="w-3.5 h-3.5 shrink-0 color-glide" style={{ color: accent.primary }} />
              <span>Live Gains</span>
              <span
                className="color-glide px-1 py-0.2 rounded-full text-[9px] font-bold shrink-0"
                style={{
                  backgroundColor: accent.softBg,
                  color: accent.primary,
                  border: `1px solid ${accent.border}`
                }}
              >
                {basketGainsSummary.portfolioVictoryMultiple}x E&gt;0
              </span>
            </button>

            {hasActiveAudit && (
              <button
                type="button"
                onClick={() =>
                  copyTextToClipboard(
                    formatXLongPost(currentAudit, !isFinalLiveEpoch ? activeEpochSnapshot : null),
                    'header-x'
                  )
                }
                className="animate-card-fade color-glide w-full h-9 px-2 rounded-full font-mono text-[10.5px] font-semibold flex items-center justify-center gap-1 shadow-sm hover:brightness-110 whitespace-nowrap"
                style={{
                  backgroundColor: accent.softBg,
                  color: accent.primary,
                  border: `1px solid ${accent.border}`
                }}
              >
                {copiedTarget === 'header-x' ? (
                  <>
                    <Check className="w-3.5 h-3.5 shrink-0" />
                    <span>Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">
                      {isGeniusMode ? 'Copy Genius Audit' : 'Copy Normie Audit'}
                    </span>
                  </>
                )}
              </button>
            )}
          </div>

          <div className="flex flex-col items-center gap-1 text-center text-[10px] leading-relaxed text-neutral-500 px-1 pt-0.5">
            <span>Landauer’s Principle: ΔQ ≥ kB·T·ln2 • E = 0 Forces Terminal Grade F</span>
            <span>
              Carrier Subordination Curve: M_overlay ≤ η(G_L1)·M_L1 &lt; M_L1 • {sortedTickers.length} Assets Audited
            </span>
          </div>
        </div>

        {/* Desktop centered footer (Tutorial & Donate sit vertically centered in bottom corners) */}
        <div className="hidden md:flex w-full h-full items-center justify-center md:px-28 lg:px-36">
          <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-0.5 text-center px-2 leading-none">
            <span>Landauer’s Principle: ΔQ ≥ kB·T·ln2 • E = 0 Forces Terminal Grade F</span>
            <span className="hidden lg:inline text-white/15" aria-hidden="true">
              •
            </span>
            <span>
              Carrier Subordination Curve: M_overlay ≤ η(G_L1)·M_L1 &lt; M_L1 • {sortedTickers.length} Assets Audited
            </span>
          </div>
        </div>
      </footer>

      {/* Persistent Floating Corner Controls (Tutorial bottom-left, Donate bottom-right) */}
      <button
        type="button"
        data-testid="floating-tutorial-btn"
        onClick={startTutorial}
        tabIndex={showFloatingCornerControls ? 0 : -1}
        aria-hidden={!showFloatingCornerControls}
        className={`fixed ${
          typeof navigator !== 'undefined' && isBottomChromeInAppBrowser(navigator.userAgent)
            ? 'bottom-28 sm:bottom-4'
            : 'bottom-[max(0.875rem,calc(env(safe-area-inset-bottom,0px)+0.5rem))] sm:bottom-4'
        } ${
          !stackBasketsBelow ? (isCompactHeight ? 'md:bottom-[6px]' : 'md:bottom-[10px]') : ''
        } left-3 sm:left-4 xl:left-6 z-40 h-9 px-3.5 rounded-full bg-[#121418]/[0.96] hover:bg-[#191D24] border border-white/12 font-mono text-[11px] font-medium leading-none text-neutral-200 hover:text-white flex items-center justify-center gap-1.5 shadow-[0_10px_28px_rgba(0,0,0,0.65)] transition-[opacity,transform,background-color,border-color,color,box-shadow] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#49EACB] ${
          showFloatingCornerControls
            ? 'opacity-100 translate-y-0 pointer-events-auto'
            : 'opacity-0 translate-y-12 pointer-events-none'
        }`}
        title="Launch Interactive Step-by-Step Tutorial"
      >
        <Compass className="w-3.5 h-3.5 shrink-0 color-glide" style={{ color: accent.primary }} />
        <span>Tutorial</span>
      </button>

      <button
        type="button"
        data-testid="floating-donate-btn"
        onClick={() => setIsDonateModalOpen(true)}
        tabIndex={showFloatingCornerControls ? 0 : -1}
        aria-hidden={!showFloatingCornerControls}
        className={`fixed ${
          typeof navigator !== 'undefined' && isBottomChromeInAppBrowser(navigator.userAgent)
            ? 'bottom-28 sm:bottom-4'
            : 'bottom-[max(0.875rem,calc(env(safe-area-inset-bottom,0px)+0.5rem))] sm:bottom-4'
        } ${
          !stackBasketsBelow ? (isCompactHeight ? 'md:bottom-[6px]' : 'md:bottom-[10px]') : ''
        } right-3 sm:right-4 xl:right-6 z-40 h-9 px-3.5 rounded-full bg-[#121418]/[0.96] hover:bg-[#191D24] border font-mono text-[11px] font-medium leading-none text-neutral-200 hover:text-white flex items-center justify-center gap-1.5 shadow-[0_10px_28px_rgba(0,0,0,0.65)] transition-[opacity,transform,background-color,border-color,color,box-shadow] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#49EACB] ${
          showFloatingCornerControls
            ? 'opacity-100 translate-y-0 pointer-events-auto'
            : 'opacity-0 translate-y-12 pointer-events-none'
        }`}
        style={{
          borderColor: accent.border
        }}
        title="Support Open-Access Thermodynamic Audits"
      >
        <Heart className="w-3.5 h-3.5 shrink-0 color-glide" style={{ color: accent.primary }} />
        <span>Donate</span>
      </button>

      {/* =====================================================================
          4. EXPANDED EXAMINATION, INTERROGATION & WARTIME SIMULATOR MODAL
         ===================================================================== */}
      {modalInvId && hasActiveAudit && (
        <div
          onClick={() => setModalInvId(null)}
          className="animate-modal-backdrop fixed inset-0 z-50 bg-black/84 backdrop-blur-[2px] flex items-center justify-center p-3 sm:p-5"
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Invariant Examination & Wartime Simulator"
            onClick={(e) => e.stopPropagation()}
            className="animate-modal-sheet w-full max-w-4xl max-h-[92vh] rounded-3xl bg-[#121418] border border-white/15 flex flex-col overflow-hidden shadow-[0_28px_80px_rgba(0,0,0,0.88)]"
          >
            <div className="relative shrink-0 px-3.5 sm:px-7 py-2.5 sm:py-3.5 bg-[#0B0C0E]/90 border-b border-white/[0.08] flex flex-col gap-2 sm:gap-2.5">
              <button
                type="button"
                aria-label="Close Invariant Modal"
                onClick={() => setModalInvId(null)}
                className="absolute top-2.5 right-3 sm:top-3.5 sm:right-5 w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-[#121418] hover:bg-neutral-800 border border-white/10 flex items-center justify-center text-neutral-400 hover:text-white transition z-10"
              >
                <X className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              </button>

              <div className="w-full flex flex-col items-center text-center gap-1.5 px-9 sm:px-11 min-w-0">
                <div className="w-full min-w-0">
                  <div className="font-display text-sm sm:text-lg font-bold text-white truncate">
                    {currentAudit.name}
                  </div>
                  <div className="font-mono text-[10px] sm:text-[11px] text-neutral-400 truncate">
                    {!isFinalLiveEpoch && activeEpochSnapshot
                      ? `${activeEpochSnapshot.epochLabel} • ${activeEpochSnapshot.dateOrHeight}`
                      : currentAudit.architecture}
                  </div>
                </div>

                <span
                  data-testid="scorecard-grade-pill"
                  className="px-2.5 sm:px-3 py-0.5 sm:py-1 rounded-full font-mono text-[11px] sm:text-xs font-bold shrink-0 tabular-nums transition-colors duration-150"
                  style={{
                    backgroundColor: scorecardAccent.softBg,
                    color: scorecardAccent.primary,
                    border: `1px solid ${scorecardAccent.border}`
                  }}
                >
                  ${currentAudit.ticker} • {scorecardGrade} (
                  {!isFinalLiveEpoch && activeEpochSnapshot
                    ? `${formatScoreTwoDecimals(scorecardTotalScore)}/6.00`
                    : `${formatScore(scorecardTotalScore)}/6.0`}
                  )
                </span>

                <ProvenanceBadgesStrip
                  audit={currentAudit}
                  isSandbox={sandboxTickerSet.has(currentAudit.ticker)}
                  compact
                />
              </div>

              {hasEpochTimeMachine ? (
                <div
                  role="tablist"
                  aria-label="Thermodynamic Time Machine Epoch Scrubber"
                  data-testid="epoch-time-machine-bar"
                  className="w-full flex items-center justify-start sm:justify-center gap-1 sm:gap-1.5 overflow-x-auto no-scrollbar py-0.5"
                >
                  {evaluatedSnapshots.map((snap, idx) => {
                    const isSelectedEpoch = idx === effectiveEpochIdx;
                    const isFinal = idx === evaluatedSnapshots.length - 1;
                    const snapAccent = getGradeAccent(snap.terminalGrade);
                    const pillText = formatEpochScrubberLabel(snap, isFinal);
                    return (
                      <Fragment key={snap.epochId}>
                        {idx > 0 && (
                          <span
                            aria-hidden="true"
                            className="font-mono text-[10px] text-neutral-500 shrink-0 select-none"
                          >
                            &rarr;
                          </span>
                        )}
                        <button
                          type="button"
                          role="tab"
                          data-testid={`epoch-pill-${snap.epochId}`}
                          aria-selected={isSelectedEpoch}
                          onClick={() => {
                            trackDotDiscovery('use_time_machine');
                            setSelectedEpochIdx(idx);
                          }}
                          className={`h-6 sm:h-7 px-2.5 sm:px-3 rounded-full font-mono text-[10px] sm:text-[10.5px] leading-none transition-colors duration-150 inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 tabular-nums cursor-pointer ${
                            isSelectedEpoch
                              ? 'font-bold shadow-sm'
                              : 'bg-[#121418] text-neutral-400 hover:text-neutral-100 border border-white/10'
                          }`}
                          style={
                            isSelectedEpoch
                              ? {
                                  backgroundColor: snapAccent.softBg,
                                  color: snapAccent.primary,
                                  border: `1px solid ${snapAccent.border}`
                                }
                              : undefined
                          }
                        >
                          <span>{pillText}</span>
                        </button>
                      </Fragment>
                    );
                  })}
                </div>
              ) : timelineYear !== 'PRESENT' ? (
                <div
                  data-testid="modal-global-timeline-banner"
                  className="w-full flex items-center justify-center gap-2 py-0.5 font-mono text-[10.5px] text-neutral-300"
                >
                  <span className="tabular-nums">
                    Time Machine: <strong style={{ color: scorecardAccent.primary }}>{timelineYear}</strong>
                  </span>
                  <span aria-hidden="true" className="text-neutral-600">
                    &middot;
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      trackDotDiscovery('use_time_machine');
                      setTimelineYear('PRESENT');
                    }}
                    className="font-semibold hover:underline whitespace-nowrap cursor-pointer"
                    style={{ color: scorecardAccent.primary }}
                  >
                    Return to Present &rarr;
                  </button>
                </div>
              ) : null}

              <div className="w-full flex flex-nowrap items-center justify-between gap-2">
                <div className="h-7 p-0.5 rounded-full bg-[#121418] border border-white/10 inline-flex items-center font-mono text-[10px] sm:text-[10.5px] leading-none shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      trackDotDiscovery('switch_depth');
                      setIsGeniusMode(false);
                    }}
                    className={`h-full px-2.5 sm:px-3 rounded-full transition inline-flex items-center justify-center border border-transparent leading-none ${
                      !isGeniusMode
                        ? 'bg-[#1D212A] text-white font-semibold'
                        : 'text-neutral-400 hover:text-neutral-200'
                    }`}
                  >
                    NORMIE
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      trackDotDiscovery('switch_depth');
                      setIsGeniusMode(true);
                    }}
                    className={`h-full px-2.5 sm:px-3 rounded-full transition inline-flex items-center justify-center gap-1 leading-none ${
                      isGeniusMode ? 'font-bold' : 'text-neutral-400 hover:text-neutral-200'
                    }`}
                    style={
                      isGeniusMode
                        ? {
                            backgroundColor: scorecardAccent.softBg,
                            color: scorecardAccent.primary,
                            border: `1px solid ${scorecardAccent.border}`
                          }
                        : { border: '1px solid transparent' }
                    }
                  >
                    <Sparkles className="w-2.5 h-2.5 shrink-0" />
                    <span>GENIUS</span>
                  </button>
                </div>

                <div
                  role="tablist"
                  aria-label="Audit Card View Tabs"
                  className="flex items-center gap-1.5 shrink-0"
                >
                  <button
                    type="button"
                    role="tab"
                    data-testid="card-tab-essay"
                    aria-selected={modalViewMode === 'ESSAY'}
                    onClick={() => {
                      trackDotDiscovery('explore_invariant');
                      setModalViewMode((prev) => (prev === 'ESSAY' ? 'INVARIANT' : 'ESSAY'));
                    }}
                    className={`h-7 px-2 sm:px-3 rounded-full font-mono text-[10px] sm:text-[10.5px] leading-none transition inline-flex items-center justify-center gap-1 whitespace-nowrap shrink-0 ${
                      modalViewMode === 'ESSAY'
                        ? 'font-bold shadow-sm'
                        : 'bg-[#0B0C0E] text-neutral-300 hover:text-white border border-white/10'
                    }`}
                    style={
                      modalViewMode === 'ESSAY'
                        ? {
                            backgroundColor: scorecardAccent.softBg,
                            color: scorecardAccent.primary,
                            border: `1px solid ${scorecardAccent.border}`
                          }
                        : { border: '1px solid rgba(255,255,255,0.1)' }
                    }
                  >
                    <Layers className="w-2.5 h-2.5 sm:w-3 sm:h-3 shrink-0" />
                    <span className="sm:hidden">Essay</span>
                    <span className="hidden sm:inline">6-Paragraph Essay</span>
                  </button>

                  <button
                    type="button"
                    role="tab"
                    data-testid="card-tab-wartime-sim"
                    aria-selected={modalViewMode === 'WARTIME_SIM'}
                    onPointerEnter={() => {
                      void import('./components/WartimeSpliceSimulator.tsx');
                    }}
                    onFocus={() => {
                      void import('./components/WartimeSpliceSimulator.tsx');
                    }}
                    onClick={() => {
                      trackDotDiscovery('hands_on_tool');
                      trackDotDiscovery('open_vault_or_charts');
                      setModalViewMode((prev) =>
                        prev === 'WARTIME_SIM' ? 'INVARIANT' : 'WARTIME_SIM'
                      );
                    }}
                    className={`h-7 px-2 sm:px-3 rounded-full font-mono text-[10px] sm:text-[10.5px] leading-none transition inline-flex items-center justify-center gap-1 whitespace-nowrap shrink-0 ${
                      modalViewMode === 'WARTIME_SIM'
                        ? 'font-bold shadow-sm'
                        : 'bg-[#0B0C0E] text-neutral-300 hover:text-white border border-white/10'
                    }`}
                    style={
                      modalViewMode === 'WARTIME_SIM'
                        ? {
                            backgroundColor: scorecardAccent.softBg,
                            color: scorecardAccent.primary,
                            border: `1px solid ${scorecardAccent.border}`
                          }
                        : { border: '1px solid rgba(255,255,255,0.1)' }
                    }
                  >
                    <Scissors
                      className="w-2.5 h-2.5 sm:w-3 sm:h-3 shrink-0"
                      style={{
                        color:
                          modalViewMode === 'WARTIME_SIM'
                            ? scorecardAccent.primary
                            : scorecardAccent.secondary
                      }}
                    />
                    <span>Wartime Sim</span>
                  </button>
                </div>
              </div>
            </div>

            <div
              role="tablist"
              aria-label="Invariant Breakdown Tabs"
              className="shrink-0 px-3 sm:px-7 py-1.5 sm:py-2.5 bg-[#0E1014] border-b border-white/[0.07] flex flex-nowrap items-center justify-between sm:justify-start gap-1 sm:gap-1.5 overflow-x-auto no-scrollbar"
            >
              {scorecardRows.map((row) => {
                const st = getHarmonizedScoreStyle(row.numericScore, scorecardAccent);
                const tabColor = row.isVoid ? '#FBBF24' : st.color;
                const isSelectedTab =
                  modalViewMode === 'INVARIANT' && activeModalInvariant.id === row.id;
                return (
                  <button
                    key={row.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelectedTab}
                    aria-label={`${row.id} ${row.shortName} ${
                      row.isVoid ? 'VOID E=0 UNANCHORED' : formatScoreTwoDecimals(row.numericScore)
                    }`}
                    title={`${row.id} ${row.shortName} — ${
                      row.isVoid ? 'VOID · E=0' : formatScore(row.numericScore)
                    }`}
                    onClick={() => {
                      trackDotDiscovery('explore_invariant');
                      setModalViewMode('INVARIANT');
                      setModalInvId(row.id);
                    }}
                    className={`px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-full font-mono text-[10px] sm:text-[11px] transition-colors duration-150 flex items-center gap-1 sm:gap-1.5 shrink-0 whitespace-nowrap tabular-nums ${
                      isSelectedTab
                        ? 'bg-[#191D25] text-white font-bold border border-white/20 shadow-sm'
                        : 'bg-[#0B0C0E] text-neutral-400 hover:text-neutral-200 hover:border-white/[0.14] border border-white/[0.06]'
                    }`}
                  >
                    <span style={{ color: tabColor }}>{row.id}</span>
                    {isSelectedTab ? (
                      <span>{row.shortName}</span>
                    ) : (
                      <span aria-hidden="true" className="text-neutral-600">
                        ·
                      </span>
                    )}
                    <span
                      className="text-[9.5px] sm:text-[10px] opacity-90"
                      style={{ color: row.isVoid ? '#F87171' : tabColor }}
                    >
                      {row.isVoid ? 'VOID' : formatScore(row.numericScore)}
                    </span>
                  </button>
                );
              })}
            </div>

            <div ref={modalBodyRef} className="flex-1 min-h-0 p-3.5 sm:p-7 overflow-y-auto space-y-5 sm:space-y-6">
              {modalViewMode === 'WARTIME_SIM' ? (
                <div
                  key={`modal-wartime-sim-${currentAudit.ticker}`}
                  data-testid="modal-wartime-sim-panel"
                  className="animate-card-fade"
                >
                  <Suspense
                    fallback={
                      <div
                        data-testid="wartime-sim-loading"
                        className="rounded-2xl bg-[#0B0C0E] border border-white/[0.08] p-8 sm:p-12 flex flex-col items-center justify-center gap-3 text-center"
                      >
                        <RefreshCw
                          className="w-5 h-5 animate-spin"
                          style={{ color: scorecardAccent.primary }}
                        />
                        <div className="font-mono text-xs text-neutral-300">
                          Loading Wartime Partition &amp; Cable Resplice Lab...
                        </div>
                      </div>
                    }
                  >
                    <WartimeSpliceSimulator
                      activeAudit={currentAudit}
                      kasAudit={PRELOADED_AUDITS.KAS}
                      accent={scorecardAccent}
                    />
                  </Suspense>
                </div>
              ) : modalViewMode === 'INVARIANT' ? (
                (() => {
                  const sStyle = getHarmonizedScoreStyle(
                    activeScorecardRow.numericScore,
                    scorecardAccent
                  );
                  const InvIcon = INVARIANT_ICONS[activeModalInvariant.id] || ShieldCheck;
                  const currentIdx = Math.max(
                    0,
                    currentAudit.invariants.findIndex((i) => i.id === activeModalInvariant.id)
                  );
                  const nextInv =
                    currentAudit.invariants[(currentIdx + 1) % currentAudit.invariants.length];

                  const isThisInvPulling =
                    singleInvBusy?.key === `${currentAudit.ticker}:${activeModalInvariant.id}` &&
                    singleInvBusy?.mode === 'REAUDIT';
                  const isPullDisabled = isAuditing || Boolean(singleInvBusy) || !isFinalLiveEpoch;

                  return (
                    <div
                      key={`modal-inv-${currentAudit.ticker}-${activeModalInvariant.id}-${isGeniusMode}-${effectiveEpochIdx}`}
                      className="animate-card-fade space-y-4"
                    >
                      <div className="border-b border-white/[0.07] pb-3.5">
                        <div className="flex items-start gap-2.5 min-w-0">
                          <button
                            type="button"
                            data-testid="invariant-symbol-refresh-btn"
                            disabled={isPullDisabled}
                            onClick={() => handleSingleInvariantReaudit(activeModalInvariant.id)}
                            aria-label={`Fresh 1-Inv Pull (#${activeModalInvariant.id})`}
                            title={
                              !isFinalLiveEpoch
                                ? 'Switch to the LIVE epoch pill to run a fresh 1-Invariant pull'
                                : isThisInvPulling
                                ? `Pulling fresh 1-Inv intel for #${activeModalInvariant.id}...`
                                : `Fresh 1-Inv Pull (#${activeModalInvariant.id}) — pull fresh Google Search & GitHub intel ONLY for Invariant ${activeModalInvariant.id} (~85% fewer tokens)`
                            }
                            className="group relative w-9 h-9 rounded-xl flex items-center justify-center shrink-0 mt-0.5 cursor-pointer transition-all hover:brightness-125 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/30 disabled:opacity-55 disabled:cursor-not-allowed"
                            style={{
                              backgroundColor: activeScorecardRow.isVoid
                                ? 'rgba(245, 158, 11, 0.12)'
                                : sStyle.bg,
                              border: `1px solid ${
                                activeScorecardRow.isVoid
                                  ? 'rgba(245, 158, 11, 0.4)'
                                  : sStyle.border
                              }`
                            }}
                          >
                            <InvIcon
                              className={`w-4 h-4 transition-all duration-150 ${
                                isThisInvPulling
                                  ? 'opacity-0 scale-75'
                                  : isPullDisabled
                                  ? 'opacity-100 scale-100'
                                  : 'opacity-100 scale-100 group-hover:opacity-0 group-hover:scale-75 group-focus-visible:opacity-0 group-focus-visible:scale-75'
                              }`}
                              style={{
                                color: activeScorecardRow.isVoid ? '#FBBF24' : sStyle.color
                              }}
                            />
                            <RefreshCw
                              className={`w-4 h-4 absolute transition-all duration-150 ${
                                isThisInvPulling
                                  ? 'opacity-100 scale-100 animate-spin'
                                  : isPullDisabled
                                  ? 'opacity-0 scale-75'
                                  : 'opacity-0 scale-75 group-hover:opacity-100 group-hover:scale-100 group-focus-visible:opacity-100 group-focus-visible:scale-100'
                              }`}
                              style={{
                                color: activeScorecardRow.isVoid ? '#FBBF24' : sStyle.color
                              }}
                            />
                          </button>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between gap-2.5 sm:gap-3">
                              <div className="min-w-0">
                                <h2 className="font-display text-lg sm:text-xl font-bold text-white leading-snug min-w-0">
                                  {activeScorecardRow.id} // {activeScorecardRow.title}
                                </h2>
                                {activeScorecardRow.frontierReference && (
                                  <div
                                    data-testid="invariant-frontier-reference"
                                    className="font-mono text-[11px] text-[#49EACB]/90 mt-0.5"
                                  >
                                    Frontier Benchmark: {activeScorecardRow.frontierReference}
                                  </div>
                                )}
                              </div>
                              {activeScorecardRow.isVoid ? (
                                <VoidUnanchoredBadge testId="invariant-modal-score-badge" />
                              ) : (
                                <span
                                  data-testid="invariant-modal-score-badge"
                                  className="px-2 sm:px-3 py-1 rounded-full font-mono text-[10.5px] sm:text-xs font-bold leading-none inline-flex items-center justify-center whitespace-nowrap shrink-0 mt-0.5 tabular-nums"
                                  style={{
                                    backgroundColor: sStyle.bg,
                                    color: sStyle.color,
                                    border: `1px solid ${sStyle.border}`
                                  }}
                                >
                                  {!isFinalLiveEpoch
                                    ? `${formatScoreTwoDecimals(
                                        activeScorecardRow.numericScore
                                      )} / 1.00 ${
                                        activeScorecardRow.status === 'CAPPED_ARBITRAGE'
                                          ? 'CAPPED'
                                          : sStyle.status
                                      }`
                                    : `${formatScore(activeScorecardRow.numericScore)} / 1.0 ${
                                        sStyle.status
                                      }`}
                                </span>
                              )}
                            </div>
                            <div
                              data-testid="invariant-modal-telemetry"
                              className="font-mono text-xs text-neutral-400 mt-1 leading-relaxed"
                            >
                              {activeScorecardRow.telemetry}
                            </div>
                          </div>
                        </div>
                      </div>

                      {isFinalLiveEpoch ? (
                        <>
                          <div className="p-5 rounded-2xl bg-[#0B0C0E] border border-white/[0.07] space-y-2.5">
                            {activeModalInvariant.lastSingleAuditAt && (
                              <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-white/[0.06] font-mono text-[10px]">
                                <span style={{ color: sStyle.color }}>
                                  {activeModalInvariant.lastSingleAuditSource ||
                                    'Single-Invariant Update'}{' '}
                                  • {activeModalInvariant.lastSingleAuditAt}
                                </span>
                                {activeModalInvariant.singleScoreDelta !== undefined && (
                                  <span className="text-neutral-400">
                                    {activeModalInvariant.singleScoreDelta === 0
                                      ? 'Score Confirmed (Δ 0.0)'
                                      : `Score Delta: ${
                                          activeModalInvariant.singleScoreDelta > 0
                                            ? `+${formatScore(activeModalInvariant.singleScoreDelta)}`
                                            : formatScore(activeModalInvariant.singleScoreDelta)
                                        }`}
                                  </span>
                                )}
                              </div>
                            )}
                            <p className="text-sm sm:text-[15.5px] text-neutral-200 leading-[1.78]">
                              {getActiveInvariantParagraph(activeModalInvariant)}
                            </p>
                          </div>

                      {activeModalInvariant.receipts?.length > 0 && (
                        <div className="space-y-2">
                          <div className="font-mono text-[10px] uppercase tracking-widest text-neutral-500">
                            Verified Codebase &amp; Mainnet Receipts
                          </div>
                          <div className="flex flex-wrap gap-2">
                            {activeModalInvariant.receipts.map((rcpt, idx) => (
                              <span
                                key={idx}
                                className="px-3 py-1 rounded-full bg-[#0B0C0E] font-mono text-xs"
                                style={{
                                  color: sStyle.color,
                                  border: `1px solid ${sStyle.border}`
                                }}
                              >
                                {rcpt}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                      {activeModalInvariant.id === '04' && (
                        <button
                          type="button"
                          data-testid="inv04-wartime-sim-cta"
                          onPointerEnter={() => {
                            void import('./components/WartimeSpliceSimulator.tsx');
                          }}
                          onFocus={() => {
                            void import('./components/WartimeSpliceSimulator.tsx');
                          }}
                          onClick={openWartimeSimTab}
                          className="group w-full text-left rounded-2xl bg-[#0B0C0E] hover:bg-[#10131A] p-4 sm:px-5 sm:py-4 transition-colors duration-150 flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-white/30"
                          style={{
                            border: `1px solid ${sStyle.border}`
                          }}
                        >
                          <div className="flex items-start sm:items-center gap-3 min-w-0">
                            <span
                              className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 mt-0.5 sm:mt-0 transition-transform duration-150 group-hover:scale-105"
                              style={{
                                backgroundColor: sStyle.bg,
                                border: `1px solid ${sStyle.border}`
                              }}
                            >
                              <Scissors className="w-4 h-4" style={{ color: sStyle.color }} />
                            </span>
                            <div className="min-w-0">
                              <div className="font-display text-sm sm:text-[15px] font-bold text-white leading-snug">
                                Stress-Test ${currentAudit.ticker} in the Wartime Partition Lab
                              </div>
                              <div className="text-xs text-neutral-400 leading-relaxed mt-0.5">
                                Cut undersea fiber cables across 50/50 to 82/18 continent splits and
                                inspect live shard liveness &amp; cable-resplice convergence.
                              </div>
                            </div>
                          </div>

                          <span
                            className="px-4 py-2 rounded-full font-mono text-xs font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 transition-all duration-150 group-hover:brightness-110"
                            style={{
                              backgroundImage: accent.gradientCss,
                              color: accent.textOnAccent
                            }}
                          >
                            <span>Launch Wartime Sim</span>
                            <ArrowRight className="w-3.5 h-3.5 shrink-0 transition-transform duration-150 group-hover:translate-x-0.5" />
                          </span>
                        </button>
                      )}

                      {(() => {
                        const invKey = `${currentAudit.ticker}:${activeModalInvariant.id}`;
                        const draftVal = invPromptInputs[invKey] || '';
                        const logsForInv = invLogs[invKey] || [];
                        const isThisBusy = singleInvBusy?.key === invKey;

                        return (
                          <div className="rounded-2xl bg-[#0B0C0E] border border-white/[0.08] p-4 sm:p-5 space-y-3.5">
                            <div>
                              <div className="font-mono text-[10px] uppercase tracking-widest text-neutral-500">
                                INVARIANT {activeModalInvariant.id} INTERROGATION // 1-INVARIANT
                                TOKEN SCOPE
                              </div>
                              <h3 className="font-display text-sm sm:text-base font-bold text-white mt-0.5">
                                Challenge This Score or Ask for a Deeper Breakdown
                              </h3>
                            </div>

                            <div className="rounded-xl bg-[#121418] border border-white/10 focus-within:border-white/25 transition p-3 space-y-2.5">
                              <label htmlFor={`inv-input-${invKey}`} className="sr-only">
                                Challenge evidence or breakdown question
                              </label>
                              <textarea
                                id={`inv-input-${invKey}`}
                                rows={2}
                                maxLength={MAX_CHALLENGE_INPUT_CHARS}
                                value={draftVal}
                                disabled={Boolean(singleInvBusy)}
                                onChange={(e) => {
                                  if (singleInvNotice) setSingleInvNotice(null);
                                  setInvPromptInputs((prev) => ({
                                    ...prev,
                                    [invKey]: e.target.value.slice(0, MAX_CHALLENGE_INPUT_CHARS)
                                  }));
                                }}
                                placeholder={`Paste new evidence, GitHub PRs/commits, or counter-arguments to challenge $${currentAudit.ticker}'s ${activeModalInvariant.shortName} score — or ask a question for a deeper breakdown...`}
                                className="w-full bg-transparent text-xs sm:text-sm text-white placeholder-neutral-500 focus:outline-none font-sans resize-y leading-relaxed"
                              />

                              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-white/[0.06]">
                                <span className="font-mono text-[10px] text-neutral-500 flex flex-wrap items-center gap-1.5">
                                  <span>
                                    Mode:{' '}
                                    <strong style={{ color: accent.primary }}>
                                      {isGeniusMode ? 'GENIUS' : 'NORMIE'}
                                    </strong>{' '}
                                    • Evaluates only Inv #{activeModalInvariant.id} (~85% fewer tokens)
                                  </span>
                                  <span
                                    data-testid="challenge-console-quota-badge"
                                    className="px-2 py-0.5 rounded-full bg-white/[0.04] border border-white/10 font-semibold tabular-nums"
                                    style={{
                                      color:
                                        dailyChallengeQuota.unlimited ||
                                        isAdminSession ||
                                        dailyChallengeQuota.remaining > 0
                                          ? accent.primary
                                          : '#FACC15'
                                    }}
                                  >
                                    {dailyChallengeQuota.unlimited || isAdminSession
                                      ? 'Challenges: ∞'
                                      : `Challenges: ${dailyChallengeQuota.remaining} / ${dailyChallengeQuota.limit}`}
                                  </span>
                                </span>

                                <div className="w-full sm:w-auto grid grid-cols-2 sm:flex sm:items-center gap-2">
                                  <button
                                    type="button"
                                    disabled={isAuditing || Boolean(singleInvBusy)}
                                    onClick={() =>
                                      handleInvariantBreakdown(activeModalInvariant.id)
                                    }
                                    className="px-3 sm:px-3.5 py-1.5 rounded-full bg-[#181C24] hover:bg-[#202631] border border-white/15 font-mono text-[11px] sm:text-xs text-neutral-100 transition flex items-center justify-center gap-1.5 whitespace-nowrap disabled:opacity-50"
                                  >
                                    {isThisBusy && singleInvBusy?.mode === 'BREAKDOWN' ? (
                                      <>
                                        <RefreshCw
                                          className="w-3.5 h-3.5 animate-spin"
                                          style={{ color: accent.secondary }}
                                        />
                                        <span>Breaking Down...</span>
                                      </>
                                    ) : (
                                      <>
                                        <ZoomIn
                                          className="w-3.5 h-3.5"
                                          style={{ color: accent.secondary }}
                                        />
                                        <span>Breakdown</span>
                                        <Send className="w-3 h-3 opacity-70" />
                                      </>
                                    )}
                                  </button>

                                  <button
                                    type="button"
                                    disabled={isAuditing || Boolean(singleInvBusy)}
                                    onClick={() =>
                                      handleInvariantChallenge(activeModalInvariant.id)
                                    }
                                    className="px-3 sm:px-3.5 py-1.5 rounded-full font-mono text-[11px] sm:text-xs font-semibold transition flex items-center justify-center gap-1.5 whitespace-nowrap hover:brightness-110 disabled:opacity-50"
                                    style={{
                                      backgroundImage: accent.gradientCss,
                                      color: accent.textOnAccent
                                    }}
                                  >
                                    {isThisBusy && singleInvBusy?.mode === 'CHALLENGE' ? (
                                      <>
                                        <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                                        <span>Fact-Checking...</span>
                                      </>
                                    ) : (
                                      <>
                                        <Scale className="w-3.5 h-3.5" />
                                        <span>Challenge</span>
                                        <Send className="w-3 h-3" />
                                      </>
                                    )}
                                  </button>
                                </div>
                              </div>
                            </div>

                            {singleInvNotice && (
                              <div
                                className="px-3.5 py-2 rounded-xl bg-[#121418] font-mono text-xs flex flex-wrap items-center justify-between gap-2"
                                style={{
                                  border: `1px solid ${accent.secondaryBorder}`,
                                  color: accent.secondary
                                }}
                              >
                                <span className="flex-1 min-w-0">{singleInvNotice.text}</span>
                                <div className="flex items-center gap-2 shrink-0">
                                  {firebaseAuth &&
                                    !archiveUser &&
                                    /Daily challenge limit|Sign in with Google/i.test(
                                      singleInvNotice.text
                                    ) && (
                                      <button
                                        type="button"
                                        disabled={authBusy}
                                        onClick={handleGoogleArchiveAuth}
                                        className="px-2.5 py-1 rounded-full bg-[#49EACB]/15 text-[#49EACB] border border-[#49EACB]/45 hover:bg-[#49EACB]/25 text-[10.5px] font-bold transition disabled:opacity-50"
                                      >
                                        {authBusy
                                          ? 'Signing In...'
                                          : `Google Sign-In (${SIGNED_IN_DAILY_CHALLENGE_LIMIT}/day)`}
                                      </button>
                                    )}
                                  <button
                                    type="button"
                                    aria-label="Dismiss notice"
                                    onClick={() => setSingleInvNotice(null)}
                                    className="text-neutral-400 hover:text-white"
                                  >
                                    <X className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </div>
                            )}

                            {logsForInv.length > 0 && (
                              <div className="space-y-3 pt-1">
                                {logsForInv.map((entry) => {
                                  const badgeColor =
                                    entry.kind === 'CHALLENGE' &&
                                    entry.verdictState === 'REJECTED'
                                      ? accent.primary
                                      : accent.secondary;

                                  return (
                                    <div
                                      key={entry.id}
                                      className="rounded-xl bg-[#121418] border border-white/[0.08] p-4 space-y-2.5"
                                    >
                                      <div className="flex flex-wrap items-center justify-between gap-2">
                                        <div className="flex flex-wrap items-center gap-2">
                                          <span
                                            className="px-2.5 py-0.5 rounded-full font-mono text-[10px] font-bold"
                                            style={{
                                              color: badgeColor,
                                              backgroundColor: `${badgeColor}18`,
                                              border: `1px solid ${badgeColor}50`
                                            }}
                                          >
                                            {entry.verdictTag}
                                          </span>
                                          <span className="font-mono text-xs font-bold text-white">
                                            {entry.headline}
                                          </span>
                                        </div>

                                        <div className="flex items-center gap-2 font-mono text-[10px] text-neutral-500">
                                          <span>{entry.timestamp}</span>
                                          {isResponseTextTruncated(entry.body) && (
                                            <button
                                              type="button"
                                              disabled={isAuditing || Boolean(singleInvBusy)}
                                              onClick={() => {
                                                if (
                                                  entry.kind === 'CHALLENGE' &&
                                                  entry.userPrompt
                                                ) {
                                                  handleInvariantChallenge(
                                                    activeModalInvariant.id,
                                                    entry.userPrompt
                                                  );
                                                } else if (entry.kind === 'BREAKDOWN') {
                                                  handleInvariantBreakdown(
                                                    activeModalInvariant.id,
                                                    entry.userPrompt || ''
                                                  );
                                                } else {
                                                  handleSingleInvariantReaudit(
                                                    activeModalInvariant.id
                                                  );
                                                }
                                              }}
                                              className="px-2 py-0.5 rounded-full bg-[#0B0C0E] hover:brightness-110 flex items-center gap-1 transition disabled:opacity-50"
                                              style={{
                                                color: accent.secondary,
                                                border: `1px solid ${accent.secondaryBorder}`
                                              }}
                                              title="Re-run and replace this cut-off response"
                                            >
                                              <RefreshCw className="w-2.5 h-2.5" />
                                              <span>Repair Cut-Off</span>
                                            </button>
                                          )}
                                          <button
                                            type="button"
                                            onClick={() =>
                                              copyTextToClipboard(
                                                `${entry.headline}\n\n${entry.body}`,
                                                entry.id
                                              )
                                            }
                                            className="px-2 py-0.5 rounded-full bg-[#0B0C0E] hover:bg-neutral-800 border border-white/10 text-neutral-300 flex items-center gap-1 transition"
                                          >
                                            {copiedTarget === entry.id ? (
                                              <>
                                                <Check
                                                  className="w-3 h-3"
                                                  style={{ color: accent.primary }}
                                                />
                                                <span style={{ color: accent.primary }}>Copied</span>
                                              </>
                                            ) : (
                                              <>
                                                <Copy className="w-3 h-3" />
                                                <span>Copy</span>
                                              </>
                                            )}
                                          </button>
                                        </div>
                                      </div>

                                      {entry.userPrompt && (
                                        <div className="px-3 py-2 rounded-lg bg-[#0B0C0E] border-l-2 border-white/20 font-mono text-[11px] text-neutral-400">
                                          &ldquo;{entry.userPrompt}&rdquo;
                                        </div>
                                      )}

                                      <div className="text-xs sm:text-sm text-neutral-200 leading-[1.75] whitespace-pre-line">
                                        {entry.body}
                                      </div>

                                      {entry.sources?.length > 0 && (
                                        <div className="flex flex-wrap gap-1.5 pt-1">
                                          {entry.sources.map((src, sIdx) => (
                                            <a
                                              key={sIdx}
                                              href={src.uri}
                                              target="_blank"
                                              rel="noopener noreferrer"
                                              className="px-2.5 py-0.5 rounded-full bg-[#0B0C0E] hover:bg-[#191D24] border border-white/10 font-mono text-[10px] text-neutral-300 hover:text-white inline-flex items-center gap-1 max-w-[240px]"
                                            >
                                              <span className="truncate">{src.title}</span>
                                              <ExternalLink
                                                className="w-2.5 h-2.5 shrink-0"
                                                style={{ color: badgeColor }}
                                              />
                                            </a>
                                          ))}
                                        </div>
                                      )}
                                    </div>
                                  );
                                })}
                              </div>
                            )}
                          </div>
                        );
                      })()}
                        </>
                      ) : activeEpochSnapshot ? (
                        <>
                          <div className="p-5 rounded-2xl bg-[#0B0C0E] border border-white/[0.07] space-y-3">
                            <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-white/[0.06] font-mono text-[10.5px]">
                              <span className="text-neutral-400">
                                Historical Hardfork Epoch &middot;{' '}
                                <strong className="text-white">
                                  {activeEpochSnapshot.epochLabel}
                                </strong>{' '}
                                &middot; Frontier:{' '}
                                <span style={{ color: scorecardAccent.primary }}>
                                  {activeEpochSnapshot.frontierContext}
                                </span>
                              </span>
                              <button
                                type="button"
                                data-testid="return-to-live-epoch-btn"
                                onClick={() => setSelectedEpochIdx(evaluatedSnapshots.length - 1)}
                                className="font-semibold hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                                style={{ color: scorecardAccent.primary }}
                              >
                                Return to Live &rarr;
                              </button>
                            </div>
                            <p
                              data-testid="historical-invariant-longform-prose"
                              className="text-sm sm:text-[15.5px] text-neutral-200 leading-[1.78]"
                            >
                              {buildHistoricalEpochInvariantProse(
                                currentAudit,
                                activeEpochSnapshot,
                                activeModalInvariant.id,
                                isGeniusMode
                              )}
                            </p>
                          </div>

                          {(activeEpochSnapshot.invariants[activeModalInvariant.id]?.receipts
                            ?.length ?? 0) > 0 && (
                            <div className="space-y-2">
                              <div className="font-mono text-[10px] uppercase tracking-widest text-neutral-500">
                                Verified Historical Codebase &amp; Mainnet Receipts
                              </div>
                              <div className="flex flex-wrap gap-2">
                                {activeEpochSnapshot.invariants[
                                  activeModalInvariant.id
                                ]?.receipts?.map((rcpt, idx) => (
                                  <span
                                    key={idx}
                                    className="px-3 py-1 rounded-full bg-[#0B0C0E] font-mono text-xs"
                                    style={{
                                      color: activeScorecardRow.isVoid ? '#FBBF24' : sStyle.color,
                                      border: `1px solid ${
                                        activeScorecardRow.isVoid
                                          ? 'rgba(245, 158, 11, 0.35)'
                                          : sStyle.border
                                      }`
                                    }}
                                  >
                                    {rcpt}
                                  </span>
                                ))}
                              </div>
                            </div>
                          )}
                        </>
                      ) : null}

                      <div
                        className={`pt-1 ${
                          activeModalInvariant.id === '04' && isFinalLiveEpoch
                            ? 'flex items-center justify-end'
                            : 'grid grid-cols-2 sm:flex sm:items-center sm:justify-between gap-2'
                        }`}
                      >
                        {(activeModalInvariant.id !== '04' || !isFinalLiveEpoch) && (
                          <button
                            type="button"
                            onClick={openWartimeSimTab}
                            className="px-2.5 sm:px-0 py-1.5 sm:py-0 rounded-full sm:rounded-none bg-[#121418] sm:bg-transparent border border-white/[0.08] sm:border-0 font-mono text-[10.5px] sm:text-xs text-neutral-300 sm:text-neutral-400 hover:text-white flex items-center justify-center sm:justify-start gap-1.5 transition min-w-0"
                          >
                            <Scissors
                              className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0"
                              style={{ color: scorecardAccent.secondary }}
                            />
                            <span className="truncate sm:hidden">Wartime Sim &rarr;</span>
                            <span className="hidden sm:inline">
                              Open ${currentAudit.ticker} in Wartime Sim &rarr;
                            </span>
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => {
                            setModalViewMode('INVARIANT');
                            setModalInvId(nextInv.id);
                          }}
                          className="px-2.5 sm:px-0 py-1.5 sm:py-0 rounded-full sm:rounded-none bg-[#121418] sm:bg-transparent border border-white/[0.08] sm:border-0 font-mono text-[10.5px] sm:text-xs text-neutral-300 sm:text-neutral-400 hover:text-white flex items-center justify-center sm:justify-end gap-1.5 transition min-w-0"
                        >
                          <span className="truncate">
                            Next: {nextInv.id} // {nextInv.shortName}
                          </span>
                          <ArrowRight className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0" />
                        </button>
                      </div>
                    </div>
                  );
                })()
              ) : (
                <div
                  key={`modal-essay-${currentAudit.ticker}-${isGeniusMode}-${effectiveEpochIdx}`}
                  className="animate-card-fade space-y-5"
                >
                  <div className="border-b border-white/[0.07] pb-3 flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <div className="font-mono text-xs uppercase tracking-wider text-neutral-400">
                        THE TRUTH — {isGeniusMode ? 'GENIUS FORENSIC AUDIT' : 'NORMIE AUDIT'} //{' '}
                        {!isFinalLiveEpoch && activeEpochSnapshot
                          ? `${activeEpochSnapshot.epochLabel} (${activeEpochSnapshot.dateOrHeight})`
                          : currentAudit.architecture}
                      </div>
                      <h2 className="font-display text-xl font-bold text-white mt-1 tabular-nums">
                        {currentAudit.name} (${currentAudit.ticker}) — Terminal Grade{' '}
                        <span style={{ color: scorecardAccent.primary }}>{scorecardGrade}</span> (
                        {!isFinalLiveEpoch && activeEpochSnapshot
                          ? `${formatScoreTwoDecimals(scorecardTotalScore)} / 6.00`
                          : `${formatScore(scorecardTotalScore)} / 6.0`}
                        )
                      </h2>
                    </div>
                  </div>

                  <div className="p-5 sm:p-6 rounded-2xl bg-[#0B0C0E] border border-white/[0.08] space-y-5">
                    {(!isFinalLiveEpoch && activeEpochSnapshot
                      ? isGeniusMode
                        ? buildHistoricalEpochGeniusEssayParagraphs(
                            currentAudit,
                            activeEpochSnapshot
                          )
                        : buildHistoricalEpochNormieEssayParagraphs(
                            currentAudit,
                            activeEpochSnapshot
                          )
                      : isGeniusMode
                      ? currentGeniusParagraphs
                      : currentNormieParagraphs
                    ).map((para, idx) => (
                      <p
                        key={idx}
                        className="text-sm sm:text-[15px] text-neutral-200 leading-[1.82] text-justify"
                      >
                        {para}
                      </p>
                    ))}
                  </div>
                </div>
              )}

              {modalViewMode !== 'WARTIME_SIM' &&
                (() => {
                  const prov = getAuditProvenance(currentAudit, {
                    preloadedTickers: PRELOADED_TICKER_SET,
                    isSandbox: sandboxTickerSet.has(currentAudit.ticker)
                  });
                  const revision = getAuditRevisionAnalysis(
                    currentAudit,
                    prov.isDeterministicReference
                  );
                  return (
                    <div className="rounded-2xl bg-[#0B0C0E] border border-white/[0.07] overflow-hidden">
                      <button
                        type="button"
                        data-testid="score-conditions-toggle"
                        aria-expanded={showScoreConditions}
                        onClick={() => setShowScoreConditions((prev) => !prev)}
                        className="w-full px-4 py-3 flex items-center justify-between gap-2 text-left hover:bg-[#11141B] transition"
                      >
                        <div className="flex flex-wrap items-center gap-2 min-w-0">
                          <Scale
                            className="w-3.5 h-3.5 shrink-0"
                            style={{ color: accent.primary }}
                          />
                          <span className="font-mono text-[11px] sm:text-xs font-bold text-white uppercase tracking-wider">
                            Score Conditions &amp; Rubric Brackets
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded-full font-mono text-[9.5px] font-semibold border ${
                              prov.isDeterministicReference
                                ? 'bg-[#49EACB]/10 text-[#49EACB] border-[#49EACB]/30'
                                : 'bg-[#FACC15]/10 text-[#FACC15] border-[#FACC15]/30'
                            }`}
                          >
                            {revision.provenanceMode}
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0 font-mono text-[10px] text-neutral-400">
                          <span className="hidden sm:inline">
                            {showScoreConditions ? 'Hide Details' : 'What Changes This Score'}
                          </span>
                          <ChevronDown
                            className={`w-3.5 h-3.5 transition-transform duration-200 ${
                              showScoreConditions ? 'rotate-180 text-white' : ''
                            }`}
                          />
                        </div>
                      </button>

                      {showScoreConditions && (
                        <div
                          data-testid="score-conditions-panel"
                          className="px-4 pb-4 pt-2 border-t border-white/[0.06] space-y-3.5 bg-[#08090B]"
                        >
                          <p className="text-[11.5px] text-neutral-400 leading-relaxed">
                            {revision.methodologySummary}
                          </p>

                          <div className="space-y-1.5">
                            <div className="font-mono text-[9.5px] uppercase tracking-widest text-neutral-500">
                              Mainnet Score Revision &amp; Re-Audit Triggers
                            </div>
                            <div className="space-y-1.5">
                              {revision.triggers.map((trig, idx) => {
                                const badgeColor =
                                  trig.direction === 'UPGRADE'
                                    ? '#4ADE80'
                                    : trig.direction === 'DOWNGRADE'
                                    ? '#F87171'
                                    : '#FACC15';
                                return (
                                  <div
                                    key={`${trig.invariantId}-${idx}`}
                                    className="rounded-xl bg-[#0D0F13] border border-white/[0.06] px-3 py-2 flex items-start gap-2"
                                  >
                                    <span
                                      className="font-mono text-[9px] font-bold px-1.5 py-0.5 rounded-full shrink-0 mt-0.5"
                                      style={{
                                        color: badgeColor,
                                        backgroundColor: `${badgeColor}18`,
                                        border: `1px solid ${badgeColor}40`
                                      }}
                                    >
                                      #{trig.invariantId} {trig.direction}
                                    </span>
                                    <p className="text-[11.5px] text-neutral-300 leading-relaxed">
                                      {trig.condition}
                                    </p>
                                  </div>
                                );
                              })}
                            </div>
                          </div>

                          <div className="space-y-1.5">
                            <div className="font-mono text-[9.5px] uppercase tracking-widest text-neutral-500">
                              Matched 6-Invariant Rubric Brackets
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                              {revision.brackets.map((b) => {
                                const bStyle = getHarmonizedScoreStyle(b.score, scorecardAccent);
                                const isBracketVoid = isInvariantVoidUnanchored(
                                  b.id,
                                  liveCostFloorScore,
                                  b.score
                                );
                                return (
                                  <div
                                    key={b.id}
                                    className="rounded-xl bg-[#0D0F13] border border-white/[0.06] p-2.5 space-y-1"
                                  >
                                    <div className="flex items-center justify-between gap-1.5 font-mono text-[10px]">
                                      <span className="font-bold text-white truncate">
                                        {b.id} {b.shortName}
                                      </span>
                                      {isBracketVoid ? (
                                        <VoidUnanchoredBadge
                                          compact
                                          testId={`bracket-void-badge-${b.id}`}
                                        />
                                      ) : (
                                        <span
                                          className="px-1.5 py-0.5 rounded-full font-bold shrink-0 tabular-nums"
                                          style={{
                                            color: bStyle.color,
                                            backgroundColor: bStyle.bg,
                                            border: `1px solid ${bStyle.border}`
                                          }}
                                        >
                                          {formatScoreTwoDecimals(b.score)} [{b.bracketRange}]
                                        </span>
                                      )}
                                    </div>
                                    <p className="text-[10.5px] text-neutral-400 leading-snug">
                                      {b.bracketSummary}
                                    </p>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })()}

              {modalViewMode !== 'WARTIME_SIM' &&
                currentAudit.freshSources &&
                currentAudit.freshSources.length > 0 && (
                  <div className="p-4 rounded-2xl bg-[#0B0C0E] border border-white/[0.07] space-y-2.5">
                    <div className="flex items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-widest">
                      <span style={{ color: accent.primary }}>
                        Live Google Search Grounding Sources ({currentAudit.lastFreshAuditAt})
                      </span>
                      <span className="text-neutral-500">
                        {currentAudit.freshSources.length} Verified Web Links
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {currentAudit.freshSources.map((src, idx) => (
                        <a
                          key={idx}
                          href={src.uri}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-3 py-1 rounded-full bg-[#121418] hover:bg-[#191D24] border border-white/10 font-mono text-[11px] text-neutral-200 hover:text-white transition inline-flex items-center gap-1.5 max-w-xs"
                        >
                          <span className="truncate">{src.title}</span>
                          <ExternalLink
                            className="w-3 h-3 shrink-0"
                            style={{ color: accent.primary }}
                          />
                        </a>
                      ))}
                    </div>
                  </div>
                )}
            </div>

            <div className="shrink-0 px-3 sm:px-7 py-2 sm:py-3.5 bg-[#0B0C0E]/85 border-t border-white/[0.07] flex items-center justify-between gap-2 sm:gap-3">
              {modalViewMode === 'INVARIANT' ? (
                <button
                  type="button"
                  onClick={() =>
                    copyTextToClipboard(
                      `THE TRUTH — thermodynamic audit // $${currentAudit.ticker} [${scorecardGrade}]\n${
                        activeScorecardRow.id
                      } // ${activeScorecardRow.title} [${
                        activeScorecardRow.isVoid
                          ? 'VOID · E=0 UNANCHORED'
                          : `${formatScore(activeScorecardRow.numericScore)}/1.0`
                      }]:\n\n${
                        !isFinalLiveEpoch && activeEpochSnapshot
                          ? buildHistoricalEpochInvariantProse(
                              currentAudit,
                              activeEpochSnapshot,
                              activeModalInvariant.id,
                              isGeniusMode
                            )
                          : getActiveInvariantParagraph(activeModalInvariant)
                      }`,
                      'modal-single'
                    )
                  }
                  className="px-2.5 sm:px-4 py-1 sm:py-2 rounded-full bg-[#121418] hover:bg-[#181B22] border border-white/10 font-mono text-[10px] sm:text-xs text-neutral-200 transition flex items-center gap-1 sm:gap-1.5 whitespace-nowrap"
                >
                  {copiedTarget === 'modal-single' ? (
                    <>
                      <Check className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0" style={{ color: accent.primary }} />
                      <span style={{ color: accent.primary }}>Copied Invariant!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-neutral-400 shrink-0" />
                      <span>Copy Single Invariant</span>
                    </>
                  )}
                </button>
              ) : modalViewMode === 'WARTIME_SIM' ? (
                <button
                  type="button"
                  onClick={() => setModalViewMode('INVARIANT')}
                  className="px-2.5 sm:px-4 py-1 sm:py-2 rounded-full bg-[#121418] hover:bg-[#181B22] border border-white/10 font-mono text-[10px] sm:text-xs text-neutral-200 transition flex items-center gap-1 sm:gap-1.5 whitespace-nowrap"
                >
                  <span>
                    &larr; Back to {activeModalInvariant.id} // {activeModalInvariant.shortName}
                  </span>
                </button>
              ) : (
                <span className="font-mono text-[10px] sm:text-xs text-neutral-500 truncate">
                  {formatXLongPost(
                    currentAudit,
                    !isFinalLiveEpoch ? activeEpochSnapshot : null
                  ).length.toLocaleString()}{' '}
                  chars • X Ready
                </span>
              )}

              <button
                type="button"
                onClick={() =>
                  copyTextToClipboard(
                    formatXLongPost(currentAudit, !isFinalLiveEpoch ? activeEpochSnapshot : null),
                    'modal-full'
                  )
                }
                className="px-2.5 sm:px-4 py-1 sm:py-2 rounded-full font-mono text-[10px] sm:text-xs font-semibold transition flex items-center gap-1 sm:gap-1.5 hover:brightness-110 whitespace-nowrap"
                style={{
                  backgroundColor: scorecardAccent.primary,
                  color: scorecardAccent.textOnAccent
                }}
              >
                {copiedTarget === 'modal-full' ? (
                  <>
                    <Check className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0" />
                    <span>Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0" />
                    <span>{isGeniusMode ? 'Copy Genius Audit' : 'Copy Normie Audit'}</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          5. DETERMINISTIC 6-INVARIANT GRADING RUBRIC MODAL
         ===================================================================== */}
      {isRubricOpen && (
        <div
          onClick={() => setIsRubricOpen(false)}
          className="animate-modal-backdrop fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5"
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Deterministic 6-Invariant Thermodynamic Grading Rubric"
            onClick={(e) => e.stopPropagation()}
            className="animate-modal-sheet w-full max-w-4xl max-h-[90vh] rounded-3xl bg-[#121418] border border-white/15 flex flex-col overflow-hidden shadow-[0_28px_80px_rgba(0,0,0,0.88)]"
          >
            <div className="px-5 sm:px-7 py-4 bg-[#0B0C0E]/90 border-b border-white/[0.08] flex items-center justify-between gap-3">
              <div>
                <div className="font-mono text-[10px] uppercase tracking-widest text-[#49EACB]">
                  CANONICAL SCORING LAW // ZERO SUBJECTIVE DRIFT
                </div>
                <h2 className="font-display text-lg sm:text-xl font-bold text-white mt-0.5">
                  Deterministic 6-Invariant Thermodynamic Grading Rubric
                </h2>
              </div>
              <button
                type="button"
                aria-label="Close Rubric Modal"
                onClick={() => setIsRubricOpen(false)}
                className="w-8 h-8 rounded-full bg-[#121418] hover:bg-neutral-800 border border-white/10 flex items-center justify-center text-neutral-400 hover:text-white transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 sm:p-7 overflow-y-auto space-y-5">
              <div className="p-4 rounded-2xl bg-[#0B0C0E] border border-white/[0.07] space-y-2.5">
                <div className="font-mono text-[10px] uppercase tracking-widest text-neutral-400">
                  Deterministic Physics Curve (6.00 = Ideal Carnot/Light-Speed Limit • ≤1.00 or E = 0
                  Forces Grade F)
                </div>
                <div className="flex flex-wrap gap-2 font-mono text-xs">
                  {[
                    ['A+', '5.75–6.00', '#49EACB'],
                    ['A / A-', '4.90–5.74', '#49EACB'],
                    ['B+', '4.40–4.89', '#4ADE80'],
                    ['B / B-', '3.92–4.39', '#22C55E'],
                    ['C+', '3.50–3.91', '#FACC15'],
                    ['C / C-', '2.30–3.49', '#F59E0B'],
                    ['D+ / D / D-', '1.01–2.29', '#F97316'],
                    ['F', '0.00–1.00 (or E = 0)', '#EF4444']
                  ].map(([g, rng, col]) => (
                    <span
                      key={g}
                      className="px-2.5 py-1 rounded-full bg-[#121418]"
                      style={{ color: col, border: `1px solid ${col}50` }}
                    >
                      <strong>{g}</strong>: {rng}
                    </span>
                  ))}
                </div>
                <div className="pt-2 border-t border-white/[0.06] text-[11.5px] leading-relaxed text-neutral-300">
                  <span className="font-mono font-bold text-[#F97316] mr-1.5">
                    [SOVEREIGNTY-COMPROMISE &amp; ENERGY-ARBITRAGE CAP — MAX GRADE D+]:
                  </span>
                  Any genesis premine, pre-allocated token supply, ICO/VC unlock, or mandatory
                  protocol developer tax (<span className="font-mono text-white">01 = 0.00</span>)
                  creates an energy arbitrage within the Cost Floor where zero-work insiders dilute
                  unit joule density and extract value from miners’ expended electricity—capping{' '}
                  <span className="font-mono text-white">02 Cost Floor ≤ 0.35</span> and capping
                  Terminal Grade at <span className="font-mono text-[#F97316] font-bold">D+</span>{' '}
                  (
                  <span className="font-mono text-neutral-400">
                    ≥2.30 = D+ • 1.75–2.29 = D • 1.01–1.74 = D-
                  </span>
                  ).
                </div>
                <div className="pt-2 border-t border-white/[0.06] text-[11.5px] leading-relaxed text-neutral-300">
                  <span className="font-mono font-bold text-[#FBBF24] mr-1.5">
                    [MULTIPLICATIVE VOID GATE — p = m &middot; v (E = 0 UNANCHORED)]:
                  </span>
                  Whenever an asset or epoch fails Invariant{' '}
                  <span className="font-mono text-white">02 Cost Floor = 0.00</span> (
                  <span className="font-mono text-white">E = 0</span>), foundational thermodynamic
                  mass drops to zero (<span className="font-mono text-white">m = 0</span>):
                  Invariants <span className="font-mono text-white">04–06</span> lock to{' '}
                  <span className="font-mono text-[#F87171] font-bold">VOID</span>{' '}
                  <span className="font-mono text-[#FBBF24] font-bold">
                    &middot; E=0 UNANCHORED
                  </span>{' '}
                  and Terminal Grade locks to{' '}
                  <span className="font-mono text-[#EF4444] font-bold">F (0.00 / 6.00)</span> while
                  retaining forensic operational telemetry below each row.
                </div>
                <div className="pt-2 border-t border-white/[0.06] text-[11.5px] leading-relaxed text-neutral-300">
                  <span className="font-mono font-bold text-[#49EACB] mr-1.5">
                    [CURVE-BASED CARRIER SUBORDINATION &amp; KASPA ARCHIVAL SNAPSHOT LAW — M_overlay
                    &le; &eta;(G_L1)&middot;M_L1]:
                  </span>
                  Sovereign Layer-2 protocols (<span className="font-mono text-white">01 &gt; 0</span>
                  , zero premine, zero dev tax) are never hit with a flat non-L1 penalty—their
                  per-invariant ceiling scales monotonically with the grade of their base Layer-1
                  carrier (
                  <span className="font-mono text-[#49EACB]">
                    KAS A+ &eta;=0.98 &rarr; up to 5.88 A+
                  </span>{' '}
                  &bull;{' '}
                  <span className="font-mono text-[#4ADE80]">
                    BTC B+ &eta;=0.80 &rarr; up to 3.52 C+
                  </span>{' '}
                  &bull;{' '}
                  <span className="font-mono text-[#22C55E]">
                    LTC B &eta;=0.78 &rarr; up to 3.23 C
                  </span>{' '}
                  &bull;{' '}
                  <span className="font-mono text-[#EF4444]">
                    ETH/SOL F &eta;=0.00 &rarr; 0.00 F
                  </span>
                  ), while zero-marginal-joule AuxPoW chains and interactive payment channels remain
                  strictly bounded by sub-class physics. On 10+ BPS Kaspa and Kaspa L2s, historical
                  archival block retention is optional by design: bootstrapping nodes via a
                  PoW-anchored archival/pruning-point state snapshot prior to DAG sync is
                  cryptographically verified and never reduces scores.
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {GRADING_RUBRIC_SPEC.map((spec) => (
                  <div
                    key={spec.id}
                    className="p-4 rounded-2xl bg-[#0B0C0E] border border-white/[0.07] space-y-2.5"
                  >
                    <div className="font-mono text-xs font-bold text-white">
                      <span className="text-[#49EACB]">{spec.id}</span> // {spec.name}
                    </div>
                    <div className="space-y-1.5">
                      {spec.brackets.map((b, i) => (
                        <div key={i} className="text-xs leading-relaxed text-neutral-300">
                          <span className="font-mono font-bold text-white mr-1.5">
                            [{b.range}]
                          </span>
                          <span>{b.rule}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          6. THERMODYNAMIC ARCHIVE VAULT & API CREDIT SHIELD MODAL
         ===================================================================== */}
      {isArchiveModalOpen && (
        <div
          onClick={() => setIsArchiveModalOpen(false)}
          className="animate-modal-backdrop fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5"
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Thermodynamic Archive & API Credit Shield"
            onClick={(e) => e.stopPropagation()}
            className="animate-modal-sheet w-full max-w-4xl max-h-[90vh] rounded-3xl bg-[#121418] border border-white/15 flex flex-col overflow-hidden shadow-[0_28px_80px_rgba(0,0,0,0.88)]"
          >
            <div className="px-5 sm:px-7 py-4 bg-[#0B0C0E]/90 border-b border-white/[0.08] flex items-center justify-between gap-3">
              <div>
                <div className="font-mono text-[10px] uppercase tracking-widest text-[#49EACB]">
                  SHARED PERSISTENT VAULT // 0-CREDIT CACHE ARCHITECTURE
                </div>
                <h2 className="font-display text-lg sm:text-xl font-bold text-white mt-0.5">
                  Thermodynamic Archive &amp; API Credit Shield
                </h2>
              </div>
              <button
                type="button"
                aria-label="Close Archive Modal"
                onClick={() => setIsArchiveModalOpen(false)}
                className="w-8 h-8 rounded-full bg-[#121418] hover:bg-neutral-800 border border-white/10 flex items-center justify-center text-neutral-400 hover:text-white transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 sm:p-7 overflow-y-auto space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                <div className="p-3.5 rounded-2xl bg-[#0B0C0E] border border-white/[0.07]">
                  <div className="font-mono text-[10px] uppercase tracking-wider text-neutral-500">
                    Total Archived Assets
                  </div>
                  <div className="font-display text-2xl font-bold text-white mt-1">
                    {sortedTickers.length}
                  </div>
                  <div className="font-mono text-[10px] text-[#49EACB] mt-0.5">
                    {CORE_REFERENCE_TICKERS.size} Core + {ECOSYSTEM_OVERLAY_TICKERS.size} Ecosystem +{' '}
                    {Math.max(
                      0,
                      sortedTickers.length -
                        CORE_REFERENCE_TICKERS.size -
                        ECOSYSTEM_OVERLAY_TICKERS.size
                    )}{' '}
                    Custom ({archivedCloudCount} Cloud)
                  </div>
                </div>

                <div className="p-3.5 rounded-2xl bg-[#0B0C0E] border border-white/[0.07]">
                  <div className="font-mono text-[10px] uppercase tracking-wider text-neutral-500">
                    0-Credit Archive Reads
                  </div>
                  <div className="font-display text-2xl font-bold text-[#49EACB] mt-1">
                    {zeroTokenHits}
                  </div>
                  <div className="font-mono text-[10px] text-neutral-400 mt-0.5">
                    Instant pulls with 0 Gemini tokens
                  </div>
                </div>

                <div
                  data-testid="archive-daily-audits-counter"
                  className="p-3.5 rounded-2xl bg-[#0B0C0E] border border-white/[0.07]"
                >
                  <div className="font-mono text-[10px] uppercase tracking-wider text-neutral-500">
                    Daily New Full Pulls
                  </div>
                  <div
                    className="font-display text-2xl font-bold mt-1 tabular-nums"
                    style={{
                      color:
                        dailyQuota.unlimited || isAdminSession || dailyQuota.remaining > 0
                          ? '#49EACB'
                          : '#FACC15'
                    }}
                  >
                    {dailyQuota.unlimited || isAdminSession
                      ? '∞ UNLIMITED'
                      : `${dailyQuota.remaining} / ${dailyQuota.limit}`}
                  </div>
                  <div className="font-mono text-[10px] text-neutral-400 mt-0.5">
                    {dailyQuota.unlimited || isAdminSession
                      ? `Admin Provision (${archiveUser?.email || PRIMARY_ADMIN_EMAIL})`
                      : `${DAILY_NEW_FULL_PULL_LIMIT} guest • ${SIGNED_IN_DAILY_NEW_FULL_PULL_LIMIT} signed in • 00:00 UTC`}
                  </div>
                </div>

                <div
                  data-testid="archive-daily-challenges-counter"
                  className="p-3.5 rounded-2xl bg-[#0B0C0E] border border-white/[0.07]"
                >
                  <div className="font-mono text-[10px] uppercase tracking-wider text-neutral-500">
                    Daily Challenges
                  </div>
                  <div
                    className="font-display text-2xl font-bold mt-1 tabular-nums"
                    style={{
                      color:
                        dailyChallengeQuota.unlimited ||
                        isAdminSession ||
                        dailyChallengeQuota.remaining > 0
                          ? '#49EACB'
                          : '#FACC15'
                    }}
                  >
                    {dailyChallengeQuota.unlimited || isAdminSession
                      ? '∞ UNLIMITED'
                      : `${dailyChallengeQuota.remaining} / ${dailyChallengeQuota.limit}`}
                  </div>
                  <div className="font-mono text-[10px] text-neutral-400 mt-0.5">
                    {dailyChallengeQuota.unlimited || isAdminSession
                      ? `Admin Provision (${archiveUser?.email || PRIMARY_ADMIN_EMAIL})`
                      : `${DAILY_CHALLENGE_LIMIT} guest • ${SIGNED_IN_DAILY_CHALLENGE_LIMIT} signed in • 00:00 UTC`}
                  </div>
                </div>

                <div className="p-3.5 rounded-2xl bg-[#0B0C0E] border border-white/[0.07]">
                  <div className="font-mono text-[10px] uppercase tracking-wider text-neutral-500">
                    Vault Sync Status
                  </div>
                  <div className="font-mono text-sm font-bold text-white mt-1.5 flex items-center gap-2">
                    <span
                      className="w-2 h-2 rounded-full"
                      style={{
                        backgroundColor: archiveStatus === 'SYNCED' ? '#49EACB' : '#FACC15',
                        boxShadow: `0 0 8px ${
                          archiveStatus === 'SYNCED' ? '#49EACB' : '#FACC15'
                        }`
                      }}
                    />
                    <span>
                      {archiveStatus === 'SYNCED'
                        ? 'SHARED CLOUD SYNCED'
                        : archiveStatus === 'CONNECTING'
                        ? 'CONNECTING VAULT...'
                        : 'SESSION + JSON EXPORT'}
                    </span>
                  </div>
                  <div className="font-mono text-[10px] text-neutral-400 mt-1">
                    Public reads 0 credits • Google Auth writes
                  </div>
                </div>
              </div>

              {/* Verified Google Cloud Archive Sync Control */}
              {firebaseAuth && (
                <div
                  className={`p-4 rounded-2xl bg-[#0B0C0E] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border ${
                    isAdminSession ? 'border-[#49EACB]/35' : 'border-white/[0.08]'
                  }`}
                >
                  <div className="space-y-1">
                    <div className="font-mono text-xs font-bold text-white flex flex-wrap items-center gap-2">
                      <span>
                        {isAdminSession
                          ? `Verified Admin: ${archiveUser?.email || PRIMARY_ADMIN_EMAIL}`
                          : archiveUser
                          ? `Verified Writer: ${archiveUser.email || archiveUser.uid}`
                          : 'Public Cloud Vault (Read-Only Until Signed In)'}
                      </span>
                      {isAdminSession && (
                        <span className="px-2 py-0.5 rounded-full bg-[#49EACB]/15 text-[#49EACB] border border-[#49EACB]/45 text-[10px] font-bold">
                          ADMIN • UNLIMITED PULLS
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-neutral-400 leading-relaxed">
                      {isAdminSession
                        ? `Admin session active: daily ${SIGNED_IN_DAILY_NEW_FULL_PULL_LIMIT}-pull and ${SIGNED_IN_DAILY_CHALLENGE_LIMIT}-challenge limits, IP rate limits, and server credit locks are bypassed. All new audits auto-publish to Firestore and Vault moderation controls are unlocked below.`
                        : archiveUser
                        ? `Signed-in Google session active: ${SIGNED_IN_DAILY_NEW_FULL_PULL_LIMIT} daily new full-pull audits and ${SIGNED_IN_DAILY_CHALLENGE_LIMIT} daily challenges unlocked, and new custom audits, contest verdicts, and imported snapshots automatically publish to the shared Firestore Archive.`
                        : `Sign in with a verified Google account to unlock ${SIGNED_IN_DAILY_NEW_FULL_PULL_LIMIT} daily new full-pull audits (up from ${DAILY_NEW_FULL_PULL_LIMIT}) and ${SIGNED_IN_DAILY_CHALLENGE_LIMIT} daily challenges (up from ${DAILY_CHALLENGE_LIMIT}), and publish new audits into the shared Firestore Vault.`}
                    </p>
                  </div>

                  <button
                    type="button"
                    disabled={authBusy}
                    onClick={handleGoogleArchiveAuth}
                    className={`px-4 py-2 rounded-full font-mono text-xs font-bold shrink-0 transition border disabled:opacity-50 ${
                      archiveUser
                        ? 'bg-[#121418] text-neutral-200 border-white/15 hover:bg-[#1A1E26]'
                        : 'bg-[#49EACB]/15 text-[#49EACB] border-[#49EACB]/45 hover:bg-[#49EACB]/25'
                    }`}
                  >
                    {authBusy
                      ? 'Authenticating...'
                      : archiveUser
                      ? 'Sign Out Cloud Sync'
                      : 'Sign In Google Sync'}
                  </button>
                </div>
              )}

              {/* Shared Cross-Visitor Backend & Browser Vault Sync Card */}
              <div
                data-testid="browser-backend-sync-panel"
                className="p-4 rounded-2xl bg-[#0B0C0E] border border-[#49EACB]/25 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3.5"
              >
                <div className="space-y-1">
                  <div className="font-mono text-xs font-bold text-white flex flex-wrap items-center gap-2">
                    <Database className="w-3.5 h-3.5 text-[#49EACB] shrink-0" />
                    <span>Shared Cross-Visitor Backend &amp; Browser Vault Sync</span>
                    <span
                      data-testid="shared-vault-cached-badge"
                      className="px-2 py-0.5 rounded-full bg-[#49EACB]/12 text-[#49EACB] border border-[#49EACB]/35 text-[10px] font-bold tabular-nums"
                    >
                      {archivedCloudCount} Shared Vault Cached
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-white/[0.06] text-neutral-200 border border-white/15 text-[10px] font-bold tabular-nums">
                      {browserVaultSyncSummary.syncableTickers.length} Browser Custom/Updated
                    </span>
                    {browserVaultSyncSummary.unsyncedTickers.length > 0 ? (
                      <span className="px-2 py-0.5 rounded-full bg-[#FACC15]/12 text-[#FACC15] border border-[#FACC15]/35 text-[10px] font-bold tabular-nums">
                        {browserVaultSyncSummary.unsyncedTickers.length} Pending Shared Sync
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 rounded-full bg-[#49EACB]/10 text-[#49EACB] border border-[#49EACB]/30 text-[10px] font-bold">
                        All Synced
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-neutral-400 leading-relaxed">
                    Every non-sandbox audit, single-invariant pull, challenge verdict, and breakdown
                    syncs across all visitors via the shared backend and Cloud Vault to eliminate
                    duplicate API calls.{' '}
                    <strong className="text-amber-300/90">
                      Builder Sandbox &amp; imported PDF whitepaper simulations (
                      {browserVaultSyncSummary.skippedSandboxTickers.length} local) are strictly
                      isolated and never synced publicly.
                    </strong>
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    data-testid="pull-shared-archive-button"
                    disabled={pullArchiveBusy || browserSyncBusy}
                    onClick={() => void handleManualPullSharedArchive()}
                    className="px-3.5 py-2 rounded-full font-mono text-xs font-bold shrink-0 transition border flex items-center gap-1.5 bg-[#121418] text-neutral-200 border-white/15 hover:bg-[#1A1E26] disabled:opacity-45"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${pullArchiveBusy ? 'animate-spin' : ''}`} />
                    <span>{pullArchiveBusy ? 'Pulling...' : 'Pull Shared Archive'}</span>
                  </button>

                  <button
                    type="button"
                    data-testid="sync-browser-vault-button"
                    disabled={
                      browserSyncBusy ||
                      authBusy ||
                      browserVaultSyncSummary.syncableTickers.length === 0
                    }
                    onClick={() =>
                      void handleSyncBrowserVaultToBackend({
                        forceAll: browserVaultSyncSummary.unsyncedTickers.length === 0,
                        isAuto: false
                      })
                    }
                    className="px-4 py-2 rounded-full font-mono text-xs font-bold shrink-0 transition border flex items-center gap-1.5 bg-[#49EACB]/15 text-[#49EACB] border-[#49EACB]/45 hover:bg-[#49EACB]/25 disabled:opacity-45"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${browserSyncBusy ? 'animate-spin' : ''}`} />
                    <span>
                      {browserSyncBusy && browserSyncProgress
                        ? `Syncing ${browserSyncProgress.done}/${browserSyncProgress.total}...`
                        : browserSyncBusy
                        ? 'Syncing Vault...'
                        : !archiveUser && browserVaultSyncSummary.syncableTickers.length > 0
                        ? `Sign In & Sync ${browserVaultSyncSummary.syncableTickers.length} Browser Audits`
                        : browserVaultSyncSummary.unsyncedTickers.length > 0
                        ? `Sync ${browserVaultSyncSummary.unsyncedTickers.length} Browser Audits`
                        : browserVaultSyncSummary.syncableTickers.length > 0
                        ? `Re-Sync ${browserVaultSyncSummary.syncableTickers.length} Browser Audits`
                        : '0 Local Browser Audits'}
                    </span>
                  </button>
                </div>
              </div>

              {/* Signed-In Member Builder Sandbox PDF Whitepaper Audit Panel */}
              <WhitepaperAuditPanel
                isAuthenticated={Boolean(archiveUser)}
                userEmail={archiveUser?.email || null}
                isAdminSession={isAdminSession}
                authBusy={authBusy}
                isAuditing={isAuditing}
                strictCreditLock={strictCreditLock}
                dailyQuotaRemaining={dailyQuota.remaining}
                dailyQuotaUnlimited={Boolean(dailyQuota.unlimited)}
                onSignIn={handleGoogleArchiveAuth}
                onLaunchWhitepaperAudit={({ query: wpQuery, whitepaperPdf }) => {
                  setIsArchiveModalOpen(false);
                  void performLiveGroundedAudit(wpQuery, null, timelineYear, whitepaperPdf, true);
                }}
              />

              {sandboxDirectoryTickers.length > 0 && (
                <div
                  data-testid="archive-builder-sandbox-directory"
                  className="p-4 rounded-2xl bg-[#0B0C0E] border border-amber-400/30 space-y-2.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="font-mono text-[10.5px] uppercase tracking-widest text-amber-300 font-bold flex items-center gap-1.5">
                      <FlaskConical className="w-3.5 h-3.5 shrink-0" />
                      <span>
                        Builder Sandbox — Pre-Release Whitepapers &amp; Local Previews (
                        {sandboxDirectoryTickers.length})
                      </span>
                    </div>
                    <span className="font-mono text-[10px] text-neutral-400">
                      Local browser sandbox • Excluded from public vault &amp; Live Gains
                    </span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
                    {sandboxDirectoryTickers.map((tk) => {
                      const item = audits[tk];
                      if (!item) return null;
                      const itemAcc = getGradeAccent(item.grade);
                      return (
                        <div
                          key={tk}
                          className="p-2.5 rounded-xl bg-[#121418] hover:bg-[#191D26] border border-amber-400/25 transition flex items-start justify-between gap-1.5"
                        >
                          <button
                            type="button"
                            onClick={() => {
                              setIsArchiveModalOpen(false);
                              void performArchivePullAudit(tk);
                            }}
                            className="flex-1 min-w-0 text-left flex flex-col justify-between gap-1"
                          >
                            <div className="flex items-center justify-between gap-1">
                              <span className="font-mono text-xs font-bold text-white truncate">
                                ${item.ticker}
                              </span>
                              <span
                                className="font-mono text-xs font-bold shrink-0"
                                style={{ color: itemAcc.primary }}
                              >
                                {item.grade} ({formatScore(item.totalScore)})
                              </span>
                            </div>
                            <div className="font-mono text-[9.5px] text-amber-300/85 truncate">
                              {item.whitepaperSource
                                ? `PDF Sim • ${item.whitepaperSource.fileName}`
                                : 'Sandbox • Local Only'}
                            </div>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteLocalSandboxAudit(tk)}
                            title={`Remove $${item.ticker} from local Builder Sandbox`}
                            aria-label={`Remove $${item.ticker} from Builder Sandbox`}
                            className="shrink-0 p-1 rounded-lg text-neutral-500 hover:text-red-400 hover:bg-red-500/10 transition"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Verified Admin Vault Moderation Controls */}
              {isAdminSession && (
                <div
                  data-testid="admin-controls-panel"
                  className="p-4 rounded-2xl bg-[#0B0C0E] border border-[#49EACB]/30 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <div className="font-mono text-xs font-bold text-[#49EACB] flex items-center gap-1.5">
                        <ShieldCheck className="w-4 h-4" />
                        <span>Admin Vault &amp; Quota Controls</span>
                      </div>
                      <div className="font-mono text-[11px] text-neutral-400 mt-0.5">
                        Verified Bearer session for {archiveUser?.email || PRIMARY_ADMIN_EMAIL}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        disabled={Boolean(adminActionBusy)}
                        onClick={handleAdminClearQuota}
                        className="px-3 py-1.5 rounded-full bg-[#121418] hover:bg-[#191D24] border border-white/15 font-mono text-xs text-neutral-200 transition disabled:opacity-50"
                      >
                        {adminActionBusy === 'clear-quota' ? 'Clearing...' : 'Reset Daily Quotas'}
                      </button>
                      <button
                        type="button"
                        disabled={Boolean(adminActionBusy)}
                        onClick={handleAdminPurgeCache}
                        className="px-3 py-1.5 rounded-full bg-[#121418] hover:bg-[#191D24] border border-white/15 font-mono text-xs text-[#49EACB] transition disabled:opacity-50"
                      >
                        {adminActionBusy === 'purge-cache' ? 'Re-syncing...' : 'Re-Sync Server Cache'}
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Strict Credit Lock Toggle */}
              <div className="p-4 rounded-2xl bg-[#0B0C0E] border border-white/[0.08] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="font-mono text-xs font-bold text-white flex items-center gap-2">
                    {strictCreditLock && !isAdminSession ? (
                      <Lock className="w-4 h-4 text-[#FACC15]" />
                    ) : (
                      <Unlock className="w-4 h-4 text-[#49EACB]" />
                    )}
                    <span>
                      {strictCreditLock && !isAdminSession
                        ? 'Strict Credit Lock: ON (0 API Credits Allowed)'
                        : isAdminSession
                        ? 'Archive-First Shield: ADMIN UNLIMITED BYPASS'
                        : 'Archive-First Shield: ACTIVE (Default)'}
                    </span>
                  </div>
                  <p className="text-xs text-neutral-400 leading-relaxed">
                    Every searched token checks the Preloaded + Shared Cloud Archive first (0
                    credits). Live uncached full pulls are{' '}
                    <strong className="text-neutral-200">
                      {isAdminSession
                        ? 'unlimited for your admin account'
                        : `limited to ${dailyQuota.limit} audits and ${dailyChallengeQuota.limit} challenges per user/day`}
                    </strong>{' '}
                    across all physical metals, fiat currencies, Layer-1 networks, L2s, and overlays
                    (zero CMC rank cutoffs). Toggle <strong className="text-neutral-200">Strict Lock</strong> during
                    traffic spikes or enable <strong className="text-neutral-200">Sandbox Preview</strong>{' '}
                    to isolate test queries strictly in local browser storage.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setStrictCreditLock((prev) => !prev)}
                  className={`px-4 py-2 rounded-full font-mono text-xs font-bold shrink-0 transition border ${
                    strictCreditLock && !isAdminSession
                      ? 'bg-[#FACC15]/15 text-[#FACC15] border-[#FACC15]/50 hover:bg-[#FACC15]/25'
                      : 'bg-[#121418] text-neutral-200 border-white/15 hover:bg-[#1A1E26]'
                  }`}
                >
                  {strictCreditLock ? 'Unlock Live Audits' : 'Enable Strict 0-Credit Lock'}
                </button>
              </div>

              {/* Portable JSON Backup & Import */}
              <div className="p-4 rounded-2xl bg-[#0B0C0E] border border-white/[0.08] space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="font-mono text-xs font-bold text-white">
                      Portable Archive Snapshot (Backup or Bake Into Static Code)
                    </div>
                    <div className="font-mono text-[11px] text-neutral-400">
                      Export all archived audits + contest logs as JSON, or import a saved snapshot.
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        copyTextToClipboard(
                          JSON.stringify({ audits: nonSandboxAudits, invLogs }, null, 2),
                          'archive-json'
                        )
                      }
                      className="px-3 py-1.5 rounded-full bg-[#121418] hover:bg-[#191D24] border border-white/15 font-mono text-xs text-[#49EACB] flex items-center gap-1.5 transition"
                    >
                      {copiedTarget === 'archive-json' ? (
                        <>
                          <Check className="w-3.5 h-3.5" />
                          <span>Copied Snapshot!</span>
                        </>
                      ) : (
                        <>
                          <Download className="w-3.5 h-3.5" />
                          <span>Copy Archive JSON</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => setShowImportBox((p) => !p)}
                      className="px-3 py-1.5 rounded-full bg-[#121418] hover:bg-[#191D24] border border-white/15 font-mono text-xs text-neutral-200 flex items-center gap-1.5 transition"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      <span>Import JSON</span>
                    </button>
                  </div>
                </div>

                {showImportBox && (
                  <div className="space-y-2 pt-2 border-t border-white/[0.06]">
                    <label htmlFor="archive-import-json" className="sr-only">
                      Paste archive JSON snapshot
                    </label>
                    <textarea
                      id="archive-import-json"
                      rows={3}
                      value={importJsonText}
                      onChange={(e) => setImportJsonText(e.target.value)}
                      placeholder="Paste exported Archive JSON snapshot here to restore or sync into the vault..."
                      className="w-full rounded-xl bg-[#121418] border border-white/10 p-3 font-mono text-xs text-neutral-200 placeholder-neutral-500 focus:outline-none"
                    />
                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={handleImportArchiveSnapshot}
                        className="px-4 py-1.5 rounded-full bg-[#49EACB] text-[#041713] font-mono text-xs font-bold hover:brightness-110 transition"
                      >
                        Restore Snapshot Into Archive
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Directory of All Archived Assets */}
              <div className="space-y-3">
                <div className="font-mono text-[10px] uppercase tracking-widest text-neutral-500">
                  Core Sovereign &amp; Physical Commodity Benchmarks (0-Credit Instant Load)
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2 max-h-52 overflow-y-auto pr-1">
                  {coreDirectoryTickers.map((tk) => {
                    const item = audits[tk];
                    if (!item) return null;
                    const itemAcc = getGradeAccent(item.grade);
                    const isSandboxItem = sandboxTickerSet.has(tk);
                    const isCustomOrUpdated =
                      Boolean(item.isCustom) ||
                      Boolean(item.archivedAtLabel) ||
                      Boolean(item.lastFreshAuditAt);
                    return (
                      <div
                        key={tk}
                        className="p-2.5 rounded-xl bg-[#0B0C0E] hover:bg-[#161922] border border-white/[0.07] transition flex items-start justify-between gap-1.5"
                      >
                        <button
                          type="button"
                          onClick={() => {
                            setIsArchiveModalOpen(false);
                            void performArchivePullAudit(tk);
                          }}
                          className="flex-1 min-w-0 text-left flex flex-col justify-between gap-1"
                        >
                          <div className="flex items-center justify-between gap-1">
                            <span className="font-mono text-xs font-bold text-white truncate">
                              ${item.ticker}
                            </span>
                            <span
                              className="font-mono text-xs font-bold shrink-0"
                              style={{ color: itemAcc.primary }}
                            >
                              {item.grade} ({formatScore(item.totalScore)})
                            </span>
                          </div>
                          <div className="font-mono text-[9.5px] text-neutral-500 truncate">
                            {item.whitepaperSource
                              ? `PDF Whitepaper • ${item.whitepaperSource.fileName}`
                              : isSandboxItem
                              ? 'Sandbox • Local Only'
                              : isCustomOrUpdated
                              ? `Live AI • ${item.archivedAtLabel || item.lastFreshAuditAt || 'Vault'}`
                              : 'Deterministic Reference'}
                          </div>
                        </button>
                        {isAdminSession && isCustomOrUpdated && !isSandboxItem && (
                          <button
                            type="button"
                            disabled={adminActionBusy === `delete:${tk}`}
                            onClick={() => void handleAdminDeleteAudit(tk)}
                            title={
                              PRELOADED_AUDITS[tk]
                                ? `Reset $${item.ticker} to baseline`
                                : `Delete $${item.ticker} from Vault`
                            }
                            aria-label={`Delete $${item.ticker} from archive`}
                            className="shrink-0 p-1 rounded-lg text-neutral-500 hover:text-red-400 hover:bg-red-500/10 transition disabled:opacity-50"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>

                {ecosystemDirectoryTickers.length > 0 && (
                  <div className="space-y-2 pt-2 border-t border-white/[0.07]">
                    <div className="font-mono text-[10px] uppercase tracking-widest text-indigo-300">
                      Ecosystem / Overlays ({ecosystemDirectoryTickers.length})
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
                      {ecosystemDirectoryTickers.map((tk) => {
                        const item = audits[tk];
                        if (!item) return null;
                        const itemAcc = getGradeAccent(item.grade);
                        const isSandboxItem = sandboxTickerSet.has(tk);
                        const isCustomOrUpdated =
                          Boolean(item.isCustom) ||
                          Boolean(item.archivedAtLabel) ||
                          Boolean(item.lastFreshAuditAt);
                        return (
                          <div
                            key={tk}
                            className="p-2.5 rounded-xl bg-[#0B0C0E] hover:bg-[#161922] border border-indigo-400/20 transition flex items-start justify-between gap-1.5"
                          >
                            <button
                              type="button"
                              onClick={() => {
                                setIsArchiveModalOpen(false);
                                void performArchivePullAudit(tk);
                              }}
                              className="flex-1 min-w-0 text-left flex flex-col justify-between gap-1"
                            >
                              <div className="flex items-center justify-between gap-1">
                                <span className="font-mono text-xs font-bold text-white truncate">
                                  ${item.ticker}
                                </span>
                                <span
                                  className="font-mono text-xs font-bold shrink-0"
                                  style={{ color: itemAcc.primary }}
                                >
                                  {item.grade} ({formatScore(item.totalScore)})
                                </span>
                              </div>
                              <div className="font-mono text-[9.5px] text-indigo-300/80 truncate">
                                {item.whitepaperSource
                                  ? `PDF Whitepaper • ${item.whitepaperSource.fileName}`
                                  : 'Ecosystem / Overlays'}
                              </div>
                            </button>
                            {isAdminSession && isCustomOrUpdated && !isSandboxItem && (
                              <button
                                type="button"
                                disabled={adminActionBusy === `delete:${tk}`}
                                onClick={() => void handleAdminDeleteAudit(tk)}
                                title={
                                  PRELOADED_AUDITS[tk]
                                    ? `Reset $${item.ticker} to baseline`
                                    : `Delete $${item.ticker} from Vault`
                                }
                                aria-label={`Delete $${item.ticker} from archive`}
                                className="shrink-0 p-1 rounded-lg text-neutral-500 hover:text-red-400 hover:bg-red-500/10 transition disabled:opacity-50"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          7. LIVE THERMODYNAMIC GAINS & COHORT DIVERGENCE MODAL
         ===================================================================== */}
      {isGainsModalOpen && (
        <Suspense fallback={null}>
          <ThermodynamicGainsModal
            onClose={() => setIsGainsModalOpen(false)}
            auditsMap={nonSandboxDisplayAudits}
            fullAuditsMap={nonSandboxAudits}
            timelineYear={timelineYear}
            onChangeTimelineYear={(nextYr) => {
              setSelectedEpochIdx(null);
              setTimelineYear(nextYr);
            }}
            onInteractTimeMachine={() => {
              trackDotDiscovery('use_time_machine');
            }}
            onSelectOrAuditTicker={(tk) => {
              setIsGainsModalOpen(false);
              if (audits[tk]) {
                selectCachedAudit(tk);
              } else if (!strictCreditLock && !isAuditing) {
                performLiveGroundedAudit(tk, null);
              } else {
                setSearchInput(tk);
              }
            }}
            onCopyReport={copyTextToClipboard}
            copiedTarget={copiedTarget}
            initialCohortRecord={gainsCohortRecord}
            initialLiveSpots={gainsLiveSpots}
            onCohortSynced={handleCohortSynced}
          />
        </Suspense>
      )}

      {/* =====================================================================
          8. SUPPORT & DONATE MODAL
         ===================================================================== */}
      {isDonateModalOpen && (
        <div
          onClick={() => setIsDonateModalOpen(false)}
          className="animate-modal-backdrop fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5"
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Support Thermodynamic Audits"
            onClick={(e) => e.stopPropagation()}
            className="animate-modal-sheet w-full max-w-lg rounded-3xl bg-[#121418] border border-white/15 overflow-hidden shadow-[0_28px_80px_rgba(0,0,0,0.88)]"
          >
            <div className="px-5 sm:px-6 py-4 bg-[#0B0C0E]/90 border-b border-white/[0.08] flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <Heart className="w-4 h-4 shrink-0" style={{ color: accent.primary }} />
                <h2 className="font-display text-base sm:text-lg font-bold text-white truncate">
                  Support Open Thermodynamic Audits
                </h2>
              </div>
              <button
                type="button"
                aria-label="Close donate dialog"
                onClick={() => setIsDonateModalOpen(false)}
                className="w-9 h-9 rounded-full bg-white/[0.05] hover:bg-white/[0.12] flex items-center justify-center text-neutral-400 hover:text-white transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 sm:p-6 space-y-4 text-sm text-neutral-300 max-h-[82vh] overflow-y-auto">
              <p className="text-[13.5px] leading-relaxed text-neutral-300">
                Preloaded and archived audits run at zero API credit cost, while live Gemini 4 +
                Google Search protocol verifications consume real compute and electrical energy.
              </p>

              {(donateConfig.kasAddress ||
                donateConfig.btcAddress ||
                donateConfig.ethAddress ||
                donateConfig.solAddress) ? (
                <div className="space-y-2.5">
                  {donateConfig.kasAddress && (
                    <div className="rounded-2xl bg-[#0B0C0E] border border-white/10 p-3.5 space-y-2">
                      <div className="flex items-center justify-between gap-2 font-mono text-[11px]">
                        <span className="font-bold" style={{ color: accent.primary }}>
                          Kaspa ($KAS) Treasury
                        </span>
                        <button
                          type="button"
                          onClick={() => copyTextToClipboard(donateConfig.kasAddress!, 'donate-kas')}
                          className="px-2.5 py-1 rounded-full bg-[#171A21] hover:bg-[#1F242D] border border-white/10 text-neutral-200 inline-flex items-center gap-1"
                        >
                          {copiedTarget === 'donate-kas' ? (
                            <>
                              <Check className="w-3 h-3" />
                              <span>Copied</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3 h-3" />
                              <span>Copy</span>
                            </>
                          )}
                        </button>
                      </div>
                      <div className="font-mono text-xs text-neutral-400 break-all">
                        {donateConfig.kasAddress}
                      </div>
                    </div>
                  )}

                  {donateConfig.btcAddress && (
                    <div className="rounded-2xl bg-[#0B0C0E] border border-white/10 p-3.5 space-y-2">
                      <div className="flex items-center justify-between gap-2 font-mono text-[11px]">
                        <span className="font-bold text-amber-300">Bitcoin ($BTC) Treasury</span>
                        <button
                          type="button"
                          onClick={() => copyTextToClipboard(donateConfig.btcAddress!, 'donate-btc')}
                          className="px-2.5 py-1 rounded-full bg-[#171A21] hover:bg-[#1F242D] border border-white/10 text-neutral-200 inline-flex items-center gap-1"
                        >
                          {copiedTarget === 'donate-btc' ? (
                            <>
                              <Check className="w-3 h-3" />
                              <span>Copied</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3 h-3" />
                              <span>Copy</span>
                            </>
                          )}
                        </button>
                      </div>
                      <div className="font-mono text-xs text-neutral-400 break-all">
                        {donateConfig.btcAddress}
                      </div>
                    </div>
                  )}

                  {donateConfig.ethAddress && (
                    <div className="rounded-2xl bg-[#0B0C0E] border border-white/10 p-3.5 space-y-2">
                      <div className="flex items-center justify-between gap-2 font-mono text-[11px]">
                        <span className="font-bold text-indigo-300">Ethereum ($ETH) Address</span>
                        <button
                          type="button"
                          onClick={() => copyTextToClipboard(donateConfig.ethAddress!, 'donate-eth')}
                          className="px-2.5 py-1 rounded-full bg-[#171A21] hover:bg-[#1F242D] border border-white/10 text-neutral-200 inline-flex items-center gap-1"
                        >
                          {copiedTarget === 'donate-eth' ? (
                            <>
                              <Check className="w-3 h-3" />
                              <span>Copied</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3 h-3" />
                              <span>Copy</span>
                            </>
                          )}
                        </button>
                      </div>
                      <div className="font-mono text-xs text-neutral-400 break-all">
                        {donateConfig.ethAddress}
                      </div>
                    </div>
                  )}

                  {donateConfig.solAddress && (
                    <div className="rounded-2xl bg-[#0B0C0E] border border-white/10 p-3.5 space-y-2">
                      <div className="flex items-center justify-between gap-2 font-mono text-[11px]">
                        <span className="font-bold text-violet-300">Solana ($SOL) Address</span>
                        <button
                          type="button"
                          onClick={() => copyTextToClipboard(donateConfig.solAddress!, 'donate-sol')}
                          className="px-2.5 py-1 rounded-full bg-[#171A21] hover:bg-[#1F242D] border border-white/10 text-neutral-200 inline-flex items-center gap-1"
                        >
                          {copiedTarget === 'donate-sol' ? (
                            <>
                              <Check className="w-3 h-3" />
                              <span>Copied</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3 h-3" />
                              <span>Copy</span>
                            </>
                          )}
                        </button>
                      </div>
                      <div className="font-mono text-xs text-neutral-400 break-all">
                        {donateConfig.solAddress}
                      </div>
                    </div>
                  )}

                </div>
              ) : (
                <div className="rounded-2xl bg-[#0B0C0E] border border-white/[0.08] p-4 space-y-2 font-mono text-xs">
                  <div className="text-neutral-200 font-semibold">
                    No direct tip address configured yet
                  </div>
                  <p className="text-neutral-400 leading-relaxed font-sans text-[12.5px]">
                    Operators can enable direct crypto tips by setting{' '}
                    <code className="text-neutral-200">DONATE_KAS_ADDRESS</code>,{' '}
                    <code className="text-neutral-200">DONATE_BTC_ADDRESS</code>,{' '}
                    <code className="text-neutral-200">DONATE_ETH_ADDRESS</code>, or{' '}
                    <code className="text-neutral-200">DONATE_SOL_ADDRESS</code> in environment secrets.
                  </p>
                </div>
              )}

              <div className="pt-2 border-t border-white/[0.08] flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => {
                    if (typeof window !== 'undefined') {
                      copyTextToClipboard(window.location.origin, 'donate-share-url');
                    }
                  }}
                  className="min-h-[38px] px-3.5 py-1.5 rounded-full bg-[#171A21] hover:bg-[#1F242D] border border-white/10 font-mono text-xs text-neutral-200 inline-flex items-center gap-1.5 transition"
                >
                  {copiedTarget === 'donate-share-url' ? (
                    <>
                      <Check className="w-3.5 h-3.5" style={{ color: accent.primary }} />
                      <span>Link Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" style={{ color: accent.primary }} />
                      <span>Share App Link</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setIsDonateModalOpen(false);
                    setIsArchiveModalOpen(true);
                  }}
                  className="min-h-[38px] px-3.5 py-1.5 rounded-full bg-[#171A21] hover:bg-[#1F242D] border border-white/10 font-mono text-xs text-neutral-200 inline-flex items-center gap-1.5 transition"
                >
                  <Database className="w-3.5 h-3.5" style={{ color: accent.secondary }} />
                  <span>Contribute via Archive Vault</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          9. GENESIS THESIS EASTER EGG MODAL (5-SECOND TRUTH DOT HOLD)
         ===================================================================== */}
      {isGenesisModalOpen && (
        <Suspense fallback={null}>
          <GenesisThesisModal
            isOpen={isGenesisModalOpen}
            onClose={() => setIsGenesisModalOpen(false)}
            accent={accent}
            isGeniusMode={isGeniusMode}
            onSetGeniusMode={setIsGeniusMode}
            onCopyFullThesis={(fullText) => copyTextToClipboard(fullText, 'genesis-thesis')}
            copiedTarget={copiedTarget}
          />
        </Suspense>
      )}

      {/* =====================================================================
          10. INTERACTIVE INTRODUCTORY TUTORIAL OVERLAY
         ===================================================================== */}
      <TutorialOverlay
        isOpen={isTutorialOpen}
        stepIndex={tutorialStepIndex}
        steps={activeTutorialSteps}
        accent={accent}
        mysteryCounterText={mysteryCounterText}
        isEasterEggFound={dotDiscoveryState.genesisDiscoveredAtMs !== null}
        onChangeStep={handleTutorialStepChange}
        onExecuteAction={handleTutorialAction}
        onClose={closeTutorial}
      />
    </div>
  );
}

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
  resetKey: number;
}

class AuditErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, errorMessage: '', resetKey: 0 };
  }

  static getDerivedStateFromError(error: Error): Partial<ErrorBoundaryState> {
    return {
      hasError: true,
      errorMessage: error?.message || 'Unexpected rendering exception.'
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('Thermodynamic Audit UI caught an error:', error, info);
  }

  private handleResetAndResume = () => {
    try {
      if (typeof window !== 'undefined') {
        window.localStorage.removeItem(LOCAL_AUDITS_STORAGE_KEY);
        window.localStorage.removeItem(SANDBOX_AUDITS_STORAGE_KEY);
        window.localStorage.removeItem(LOCAL_LOGS_STORAGE_KEY);
      }
    } catch {
      // Ignore storage access failures
    }
    this.setState((prev) => ({
      hasError: false,
      errorMessage: '',
      resetKey: prev.resetKey + 1
    }));
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#0B0C0E] text-white flex items-center justify-center p-6 font-mono">
          <div className="max-w-md w-full rounded-3xl bg-[#121418] border border-[#EF4444]/40 p-6 space-y-4 text-center shadow-2xl">
            <div className="text-xs uppercase tracking-widest text-[#EF4444] font-bold">
              Renderer Safeguard Triggered
            </div>
            <p className="text-xs text-neutral-300 leading-relaxed break-words">
              {this.state.errorMessage}
            </p>
            <button
              type="button"
              onClick={this.handleResetAndResume}
              className="px-4 py-2 rounded-full bg-[#49EACB] text-[#041713] text-xs font-bold hover:brightness-110 transition"
            >
              Reset Stage &amp; Resume
            </button>
          </div>
        </div>
      );
    }
    return <div key={this.state.resetKey}>{this.props.children}</div>;
  }
}

export default function App() {
  return (
    <AuditErrorBoundary>
      <ThermodynamicAuditApp />
    </AuditErrorBoundary>
  );
}
