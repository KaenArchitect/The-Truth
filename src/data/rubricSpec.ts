// ============================================================================
// DETERMINISTIC 6-INVARIANT THERMODYNAMIC RUBRIC, SCHEMAS & PHYSICS GUARDRAILS
// ============================================================================

import type { WhitepaperSourceMeta } from './whitepaperAndFissionAudit.ts';

export type ConsensusFamily =
  | 'BLOCKDAG_POW'
  | 'LINEAR_POW'
  | 'PHYSICAL_COMMODITY'
  | 'ENERGY_ARBITRAGED_POW'
  | 'CARRIER_SUBORDINATED_OVERLAY'
  | 'ZERO_JOULE_BFT';

export interface GroundingSource {
  uri: string;
  title: string;
}

export type HistoricalInvariantStatus = 'ACTIVE' | 'CAPPED_ARBITRAGE' | 'VOID_UNANCHORED';

export interface HistoricalSnapshotInvariant {
  id: string;
  label: string;
  status: HistoricalInvariantStatus;
  score: number | null;
  frontierReference?: string;
  telemetry: string;
  normieParagraph?: string;
  geniusParagraph?: string;
  receipts?: string[];
}

export interface HistoricalSnapshot {
  epochId: string;
  epochLabel: string;
  scrubberLabel?: string;
  dateOrHeight: string;
  frontierContext: string;
  foundationalMassValid: boolean;
  arbitrageCapTriggered: boolean;
  totalScore: number;
  terminalGrade: string;
  verdictSummary: string;
  normieVerdictSummary?: string;
  consensusFamily?: ConsensusFamily;
  architecture?: string;
  invariants: Record<string, HistoricalSnapshotInvariant>;
}

export interface InvariantData {
  id: string;
  shortName: string;
  title?: string;
  telemetry: string;
  score: number;
  status?: HistoricalInvariantStatus;
  frontierReference?: string;
  quickSummary: string;
  paragraph: string;
  geniusParagraph?: string;
  receipts: string[];
  lastSingleAuditAt?: string;
  lastSingleAuditSource?: string;
  singleScoreDelta?: number;
}

export interface AuditData {
  ticker: string;
  name: string;
  consensusFamily: ConsensusFamily;
  architecture: string;
  grade: string;
  totalScore: number;
  certainty: string;
  conclusion: string;
  invariants: InvariantData[];
  historicalSnapshots?: HistoricalSnapshot[];
  geniusParagraphs?: string[];
  lastFreshAuditAt?: string;
  scoreDelta?: number | null;
  freshSources?: GroundingSource[];
  sources?: GroundingSource[];
  isCustom?: boolean;
  isArchived?: boolean;
  archivedAtMs?: number;
  archivedAtLabel?: string;
  archiveRevision?: number;
  queryAliases?: string[];
  originalAuthorUid?: string;
  archivedByUid?: string;
  isUpperLayerOverlayOrChannel?: boolean;
  legacyUnsubordinatedClamp?: boolean;
  usesSecretTemplate?: boolean;
  auditedAtTimelineYear?: string;
  whitepaperSource?: WhitepaperSourceMeta;
  archivedInvLogs?: Record<string, InvariantLogEntry[]>;
}

export interface InvariantLogEntry {
  id: string;
  kind: 'REAUDIT' | 'CHALLENGE' | 'BREAKDOWN';
  timestamp: string;
  verdictTag: string;
  verdictState?: 'ACCEPTED' | 'PARTIAL' | 'REJECTED';
  headline: string;
  userPrompt: string | null;
  body: string;
  sources: GroundingSource[];
}

export interface GradeAccent {
  primary: string;
  secondary: string;
  softBg: string;
  secondarySoftBg: string;
  border: string;
  secondaryBorder: string;
  glow: string;
  secondaryGlow: string;
  gradientCss: string;
  textOnAccent: string;
}

export interface RunningAuditAccent {
  auditedCount: number;
  averageScore: number | null;
  projectedTotal: number | null;
  projectedGrade: string | null;
  accent: GradeAccent;
}

export interface ScoreStyle {
  color: string;
  bg: string;
  border: string;
  status: string;
}

export interface RubricBracket {
  range: string;
  rule: string;
}

export interface RubricInvariantSpec {
  id: string;
  name: string;
  brackets: RubricBracket[];
}

export interface ScanStageSpec {
  id: string;
  shortName: string;
  title: string;
  color: string;
  softBg: string;
  glow: string;
  codeLines: string[];
}

export interface StreamProgressState {
  completedCount: number;
  completedColors: Record<number, string>;
  completedScores: Record<number, number>;
}

export const GRADING_RUBRIC_SPEC: RubricInvariantSpec[] = [
  {
    id: '01',
    name: 'Existential Sovereignty & Entity Decoupling',
    brackets: [
      {
        range: '1.00',
        rule: 'Immaculate empty-ledger Layer-1 Proof-of-Work genesis or naturally occurring cosmic element: 0 premine, 0 ICO, 0 venture allocations, 0 foundation reserve, 0% protocol tax, 0 administrative freeze keys, and 0 single-leader pool template monopoly.'
      },
      {
        range: '0.80–0.98',
        rule: 'Zero-premine, zero-tax Layer-1 Proof-of-Work fair launch tempered by single-leader mining-pool template concentration (>50% across 2–3 pools), foundation coordination, or contentious hardfork governance (0.80–0.95), OR sovereign zero-premine, zero-tax, admin-keyless Layer-2 protocols anchored to an A/A+ Proof-of-Work BlockDAG carrier along the Carrier-Grade Subordination Curve (<=0.98 on A+ Kaspa; bootstrapping via PoW-anchored archival/pruning-point snapshots does not reduce sovereignty).'
      },
      {
        range: '0.45–0.76',
        rule: 'Sovereign Layer-2 overlays subordinated to B/B+ sequential Proof-of-Work carriers along the Carrier-Grade Curve (<=0.76 on BTC, <=0.70 on LTC), zero-premine Auxiliary Proof-of-Work (AuxPoW) merged-mined chains subordinated to parent-carrier mining-pool work templates (<=0.75), zero-premint Layer-1 overlays paired with founder-administered servers/indexers, or zero-token channel networks exhibiting hub-and-spoke liquidity routing concentration and custodial user migration.'
      },
      {
        range: '0.00',
        rule: 'Any genesis premine, pre-allocated token supply, ICO, venture unlock cliff, mandatory protocol coinbase tax, permissioned validator cartel, or administrative kill-switch. Triggers the Energy-Arbitrage Cost Floor Cap (<=0.35) and caps Terminal Grade at D+ maximum.'
      }
    ]
  },
  {
    id: '02',
    name: 'Thermodynamic Cost Floor (E > 0)',
    brackets: [
      {
        range: '1.00',
        rule: '100% untaxed, zero-premine, zero-preallocation, algorithm-dominant (>90% hardware share) dedicated-ASIC Layer-1 Proof-of-Work governed by a deterministic hard supply cap with zero insider energy arbitrage.'
      },
      {
        range: '0.80–0.98',
        rule: 'Genuine physical ore extraction and smelting energy under elastic geological supply, zero-premine untaxed PRIMARY Layer-1 Proof-of-Work with bounded tail emission, primary parent-carrier work hosting AuxPoW child chains, or general-purpose rentable CPU hardware (0.80–0.95), OR sovereign zero-premine Layer-2 protocols settled 1:1 in native PoW carrier coin (without a separate 0-Joule token) bounded by the Carrier-Grade Subordination Curve (<=0.98 on A+ Kaspa, <=0.80 on B+ Bitcoin). Auxiliary merged-mined child chains NEVER qualify.'
      },
      {
        range: '0.55–0.75',
        rule: 'Zero-premine, zero-preallocation, untaxed standalone Proof-of-Work commanding a minority share (<5%) of a shared ASIC hardware fleet vulnerable to external majority hashrate swings or historical difficulty-adjustment gaming, or sovereign native-coin L2s bounded by a C+/B sequential PoW carrier curve.'
      },
      {
        range: '0.10–0.45',
        rule: 'Energy-Arbitraged PoW, Standalone Inscription Tokens & AuxPoW/Channel Overlays: Zero-premint fair-mint inscription tokens lacking 1:1 native carrier backing (<=0.45, e.g., 0.35 KRC-20/BRC-20 fee mints), off-chain bilateral payment channels anchored to L1 funding UTXOs (<=0.35), Auxiliary Proof-of-Work (AuxPoW) merged-mined chains stamping CAuxPow proofs from parent-carrier templates at 0.00 marginal Joules (0.20–0.25 when paired with uncapped perpetual linear dilution; <=0.35 max under a hard supply cap), or Proof-of-Work / L2 tokens compromised by any genesis premine, token pre-allocation, or mandatory protocol developer tax (0.15–0.35 L1; 0.10–0.20 pre-allocated/taxed L2).'
      },
      {
        range: '0.00',
        rule: 'Automatic Grade F: Zero-joule consensus architectures (PoS, DPoS, PPoS, PoH, PoA, FBA, PoX), overlays built on zero-joule Grade-F L1 carriers, single-sequencer rollups without PoW settlement, fiat ledgers, or standalone pre-printed zero-joule tokens.'
      }
    ]
  },
  {
    id: '03',
    name: 'Historical Immutability & Arrow of Time',
    brackets: [
      {
        range: '1.00',
        rule: 'Dominant cumulative Layer-1 Proof-of-Work Landauer heat barrier paired with trustless verification from Genesis (full header chain or cryptographic NiPoPoW + PoW-anchored pruning-point/archival state snapshot) and plaintext arithmetic supply auditability.'
      },
      {
        range: '0.75–0.98',
        rule: 'Sovereign Layer-2 state roots and proofs anchored directly into an A/A+ 10+ BPS Proof-of-Work BlockDAG along the Carrier-Grade Curve (<=0.98 on A+ Kaspa; optional historical archival block retention and mandatory PoW-verified archival/pruning-point snapshot sync before joining the live DAG are cryptographically anchored and NEVER penalized), nuclear binding energy stability, L1-sequenced rollups on B+ sequential PoW (<=0.80), extension-block cut-through pruning, or cumulative standalone PoW paired with opaque balance commitments.'
      },
      {
        range: '0.50–0.70',
        rule: 'Auxiliary Proof-of-Work (AuxPoW) chains relying on parent-carrier coinbase Merkle header proofs without dedicated standalone hash expenditure (<=0.60), Layer-1 Proof-of-Work inscriptions reliant on unverified off-chain state indexers or mutable cloud databases, off-chain bilateral state channels dependent on online watchtowers and dispute-window fraud proofs, minority-hash Proof-of-Work enforcing subjective rolling finality checkpoints, or chains with historical 51% reorganizations.'
      },
      {
        range: '0.25–0.45',
        rule: 'Proof-of-Work ledger compromised by silent zero-joule cryptographic circuit soundness flaws or infinite-counterfeiting bugs.'
      },
      {
        range: '0.00',
        rule: 'Zero-joule validator signatures, Weak Subjectivity social checkpoints, rolling multi-day/epoch history deletion without cumulative PoW header proofs, unanchored cloud S3 state snapshots lacking PoW commitments, or permanently missing genesis ledgers.'
      }
    ]
  },
  {
    id: '04',
    name: 'Dynamic Availability (Wartime Partition & Resplice)',
    brackets: [
      {
        range: '0.85–1.00',
        rule: 'Per-block difficulty-adjusting Proof-of-Work BlockDAG: 0% halt across arbitrary fiber partitions and 0.0% honest block destruction upon cable resplice via deterministic graph merging (1.00 native L1; up to 0.98 on sovereign Kaspa BlockDAG L2s inheriting Blue-Work merge + P2P pruning-point/archival snapshot sync; 0.85–0.92 if external multisig/staked bridge exits pause).'
      },
      {
        range: '0.55–0.75',
        rule: 'Pure Nakamoto standalone sequential Proof-of-Work (mines indefinitely across splits and reconverges, but orphans 100% of minority-hemisphere blocks on resplice), dual-boundary BlockDAG overlays where L1 transfers survive while centralized cloud APIs fail closed, or physical bearer commodities (100% offline local barter, 0.0 TPS across blockaded oceans).'
      },
      {
        range: '0.35–0.54',
        rule: 'Overlays subordinated to sequential PoW carriers along the Carrier-Grade Curve (<=0.52 on BTC, <=0.47 on LTC), Auxiliary merged-mined (AuxPoW) chains dependent on parent-carrier pool template injection and minority nChainWork reorgs (<=0.50), interactive state-channel overlays vulnerable to timelock force-close congestion (<=0.50), privacy chains where reorgs invalidate decoy rings, or rolling-checkpoint chains that permanently split during multi-hour partitions.'
      },
      {
        range: '0.15–0.34',
        rule: 'Sequential Proof-of-Work introducing hybrid Proof-of-Stake finality halt thresholds or censurable multisig exit bridges.'
      },
      {
        range: '0.00',
        rule: 'Supermajority quorum protocols (66.7%–80% stake/signer thresholds) that flatline under continental partitions, overlays on Grade-F zero-joule carriers, chains with finite slot-density divergence horizons, or networks with global mainnet blackouts.'
      }
    ]
  },
  {
    id: '05',
    name: 'State Machine Topology',
    brackets: [
      {
        range: '1.00',
        rule: 'Native Layer-1 stateless parallel Extended UTXO graph with covenants, expressive smart-contract scripting, and succinct zero-knowledge verification opcodes at sub-second BlockDAG cadence with zero MEV locks or freeze hooks.'
      },
      {
        range: '0.75–0.98',
        rule: 'Sovereign stateless UTXO, ZK-verified, or vProg/covenant Layer-2 execution topologies anchored to an A/A+ BlockDAG carrier along the Carrier-Grade Curve (<=0.98 on A+ Kaspa, pruning historical execution witness behind PoW-anchored archival/pruning-point state commitments with zero MEV or freeze keys), OR native Layer-1 covenant UTXO models constrained by a sequential block timer (0.75–0.90).'
      },
      {
        range: '0.50–0.70',
        rule: 'Clean stateless UTXO base with restricted Layer-1 scripting that pushes high-frequency commerce onto custodial/off-chain layers, covenant overlays on C+/B carriers, or high-value-density physical matter pushed into custodial paper claims.'
      },
      {
        range: '0.20–0.49',
        rule: 'Overlays bounded by sequential PoW carrier topology (<=0.48 on BTC/LTC), AuxPoW UTXO forks (<=0.45), interactive bilateral liquidity channels encumbered by inbound capacity exhaustion and hot-key watchtower risk (<=0.45), unpruneable stealth-output or nullifier state bloat, off-chain indexer inscription overlays, low-value-to-weight physical bulk, or shared-account VMs layered over Proof-of-Work.'
      },
      {
        range: '0.00',
        rule: 'Mutable zero-joule shared-account state trees subject to sequential write-lock contention, predatory MEV extraction, mandatory state-rent deposits, centralized off-chain batchers, or native freeze/clawback primitives.'
      }
    ]
  },
  {
    id: '06',
    name: 'Thermodynamic Velocity (M = 1.0)',
    brackets: [
      {
        range: '0.95–1.00',
        rule: 'Native Layer-1 >=10 BPS parallel Proof-of-Work BlockDAG incorporating 100% of honest concurrent global hash work with zero orphan waste (M = 1.0) at fiber-optic propagation limits (or up to 0.98 for sovereign single-pass L2s settling directly inside an A+ 10+ BPS BlockDAG under M_overlay <= η(G_L1)·M_L1 < 1.0). Zero-joule off-chain signature channels and AuxPoW chains NEVER qualify.'
      },
      {
        range: '0.50–0.94',
        rule: 'Native Layer-1 1–9 BPS parallel Proof-of-Work BlockDAG (M ≈ 1.0) with sub-second visibility and multi-parent work inclusion, or sovereign zk/covenant BlockDAG L2s settling batched validity proofs across multi-block sub-second windows (0.50–0.94, bounded <= η(G_L1)·M_L1).'
      },
      {
        range: '0.35–0.45',
        rule: 'High-throughput or fast-cadence native sequential Proof-of-Work (M < 1.0): elastic multi-megabyte UTXO blocks (100+ L1 TPS) with compact relay and double-spend proofs, or 15–150 second block intervals.'
      },
      {
        range: '0.20–0.30',
        rule: 'Fast sequential Proof-of-Work encumbered by multi-block wallet spend locks or heavy zero-knowledge proof/scanning overhead, 600-second sequential Proof-of-Work capped under ~10 L1 TPS, sovereign rollups on 150s Scrypt PoW (<=0.27), or two-step commit/reveal inscription overlays riding an M = 1.0 BlockDAG carrier (0.20–0.30).'
      },
      {
        range: '0.05–0.18',
        rule: 'Sequential-Carrier Overlays, Off-Chain Channels, AuxPoW Merged-Mined Chains & Physical Bullion Freight: Overlays subordinated to 600s sequential PoW carriers along the Carrier-Grade Curve (<=0.16 on BTC), zero-marginal-joule Auxiliary Proof-of-Work (AuxPoW) chains stamping blocks from parent-carrier templates (<=0.18, M_aux < M_carrier < 1.0), interactive off-chain payment/state channels (<=0.15–0.18), L2s throttled by secondary Proof-of-Stake attester committees, or physical bullion & commodity freight logistics (0.03–0.10 at Present), scaled strictly by value-to-mass density ($/kg): as a metal’s unit value falls (Gold -> Silver -> Copper), transferring equivalent economic value requires moving exponentially more physical tonnage, slowing settlement from armored air-courier parcels into multi-ton convoys, depository load-out queues, and multi-week bulk ocean shipping.'
      },
      {
        range: '0.00',
        rule: 'All standalone zero-joule consensus protocols, overlays on Grade-F zero-joule carriers, and centralized sequencers (0 Joules of accepted Proof-of-Work yields M = 0).'
      }
    ]
  }
];

export const QUICK_TICKERS: string[] = [
  'KAS',
  'BTC',
  'LTC',
  'XAU',
  'XAG',
  'BCH',
  'XMR',
  'DOGE',
  'GEEK',
  'IGRA',
  'LN',
  'ZEC',
  'ADA',
  'AVAX',
  'ALGO',
  'PI',
  'XLM',
  'SUI',
  'STX',
  'ETH',
  'SOL',
  'XRP',
  'NEAR',
  'TAO'
];

export const ALIAS_MAP: Record<string, string> = {
  KASPA: 'KAS',
  BITCOIN: 'BTC',
  LIGHTNING: 'LN',
  LIGHTNINGNETWORK: 'LN',
  BITCOINLIGHTNING: 'LN',
  BTCLN: 'LN',
  BOLT: 'LN',
  LND: 'LN',
  BITCOINCASH: 'BCH',
  BCASH: 'BCH',
  BCHN: 'BCH',
  GOLD: 'XAU',
  PHYSICALGOLD: 'XAU',
  GOLDMETAL: 'XAU',
  GOLDXAU: 'XAU',
  BULLION: 'XAU',
  AU: 'XAU',
  XAUUSD: 'XAU',
  SILVER: 'XAG',
  PHYSICALSILVER: 'XAG',
  SILVERMETAL: 'XAG',
  SILVERXAG: 'XAG',
  AG: 'XAG',
  XAGUSD: 'XAG',
  PLATINUM: 'XPT',
  PHYSICALPLATINUM: 'XPT',
  PT: 'XPT',
  PALLADIUM: 'XPD',
  PHYSICALPALLADIUM: 'XPD',
  PD: 'XPD',
  COPPER: 'CU',
  PHYSICALCOPPER: 'CU',
  COPPERCU: 'CU',
  XCU: 'CU',
  XCUUSD: 'CU',
  RHODIUM: 'RH',
  URANIUM: 'U3O8',
  YELLOWCAKE: 'U3O8',
  NICKEL: 'NI',
  ALUMINUM: 'AL',
  ALUMINIUM: 'AL',
  TITANIUM: 'TI',
  TUNGSTEN: 'W',
  WOLFRAM: 'W',
  IRIDIUM: 'IR',
  OSMIUM: 'OS',
  RUTHENIUM: 'RU',
  COBALT: 'CO',
  LITHIUM: 'LI',
  ZINC: 'ZN',
  TIN: 'SN',
  LEAD: 'PB',
  IRON: 'FE',
  STEEL: 'FE',
  CHROMIUM: 'CR',
  MERCURY: 'HG',
  GALLIUM: 'GA',
  INDIUM: 'IN',
  MOLYBDENUM: 'MO',
  TANTALUM: 'TA',
  BISMUTH: 'BI',
  ANTIMONY: 'SB',
  MAGNESIUM: 'MG',
  MANGANESE: 'MN',
  VANADIUM: 'V',
  RAREEARTH: 'REE',
  LITECOIN: 'LTC',
  GEEK: 'GEEK',
  GEEKPROTOCOL: 'GEEK',
  GEEKHQ: 'GEEK',
  PROOFOFLEARNING: 'GEEK',
  GEEKT: 'GEEK',
  IGRA: 'IGRA',
  IGRANETWORK: 'IGRA',
  IKAS: 'IGRA',
  ZCASH: 'ZEC',
  ZODL: 'ZEC',
  ALGORAND: 'ALGO',
  PINETWORK: 'PI',
  STELLAR: 'XLM',
  LUMEN: 'XLM',
  LUMENS: 'XLM',
  SUINETWORK: 'SUI',
  STACKS: 'STX',
  BLOCKSTACK: 'STX',
  SBTC: 'STX',
  ETHEREUM: 'ETH',
  SOLANA: 'SOL',
  RIPPLE: 'XRP',
  XRPL: 'XRP',
  NEARPROTOCOL: 'NEAR',
  BITTENSOR: 'TAO',
  MONERO: 'XMR',
  CARDANO: 'ADA',
  AVALANCHE: 'AVAX',
  DOGECOIN: 'DOGE',
  NAMECOIN: 'NMC',
  ELASTOS: 'ELA',
  ROOTSTOCK: 'RSK',
  SYSCOIN: 'SYS',
  FRACTALBITCOIN: 'FB',
  BELLS: 'BEL',
  BELLSCOIN: 'BEL',
  PEPECOIN: 'PEP',
  LUCKYCOIN: 'LKY',
  JUNKCOIN: 'JKC',
  CHAINLINK: 'LINK',
  POLKADOT: 'DOT',
  COSMOS: 'ATOM',
  CELESTIA: 'TIA',
  ARBITRUM: 'ARB',
  OPTIMISM: 'OP',
  POLYGON: 'POL',
  MATIC: 'POL',
  TONCOIN: 'TON',
  HEDERA: 'HBAR',
  FILECOIN: 'FIL',
  APTOS: 'APT',
  VECHAIN: 'VET',
  FANTOM: 'FTM',
  INJECTIVE: 'INJ',
  TEZOS: 'XTZ',
  ETHENA: 'ENA',
  WORLDCOIN: 'WLD',
  STARKNET: 'STRK',
  LAYERZERO: 'ZRO',
  ERGO: 'ERG',
  ALEPHIUM: 'ALPH',
  NERVOS: 'CKB',
  KADENA: 'KDA',
  RAVENCOIN: 'RVN',
  DECRED: 'DCR',
  QUANT: 'QNT',
  ARWEAVE: 'AR',
  CONFLUX: 'CFX',
  ETHEREUMCLASSIC: 'ETC',
  TETHER: 'USDT',
  USDCOIN: 'USDC',
  DOLLAR: 'USD',
  USDOLLAR: 'USD',
  UNITEDSTATESDOLLAR: 'USD',
  GREENBACK: 'USD',
  EURO: 'EUR',
  EUROZONEEURO: 'EUR',
  BRITISHPOUND: 'GBP',
  POUND: 'GBP',
  POUNDSTERLING: 'GBP',
  STERLING: 'GBP',
  JAPANESEYEN: 'JPY',
  YEN: 'JPY',
  SWISSFRANC: 'CHF',
  FRANC: 'CHF',
  CHINESEYUAN: 'CNY',
  YUAN: 'CNY',
  RENMINBI: 'CNY',
  RMB: 'CNY',
  OFFSHOREYUAN: 'CNY',
  CNH: 'CNY',
  CANADIANDOLLAR: 'CAD',
  AUSTRALIANDOLLAR: 'AUD',
  NEWZEALANDDOLLAR: 'NZD',
  INDIANRUPEE: 'INR',
  RUPEE: 'INR',
  BRAZILIANREAL: 'BRL',
  MEXICANPESO: 'MXN',
  KOREANWON: 'KRW',
  SOUTHKOREANWON: 'KRW',
  SINGAPOREDOLLAR: 'SGD',
  HONGKONGDOLLAR: 'HKD',
  TURKISHLIRA: 'TRY',
  LIRA: 'TRY',
  ARGENTINEPESO: 'ARS',
  RUSSIANRUBLE: 'RUB',
  RUBLE: 'RUB',
  ROUBLE: 'RUB',
  SOUTHAFRICANRAND: 'ZAR',
  RAND: 'ZAR',
  SWEDISHKRONA: 'SEK',
  NORWEGIANKRONE: 'NOK',
  DANISHKRONE: 'DKK',
  POLISHZLOTY: 'PLN',
  ZLOTY: 'PLN',
  THAIBAHT: 'THB',
  BAHT: 'THB',
  INDONESIANRUPIAH: 'IDR',
  RUPIAH: 'IDR',
  SAUDIRIYAL: 'SAR',
  RIYAL: 'SAR',
  UAEDIRHAM: 'AED',
  DIRHAM: 'AED',
  ISRAELISHEKEL: 'ILS',
  SHEKEL: 'ILS',
  TAIWANDOLLAR: 'TWD',
  PHILIPPINEPESO: 'PHP',
  VIETNAMESEDONG: 'VND',
  DONG: 'VND',
  EGYPTIANPOUND: 'EGP',
  NIGERIANNAIRA: 'NGN',
  NAIRA: 'NGN',
  PAKISTANIRUPEE: 'PKR',
  CZECHKORUNA: 'CZK',
  HUNGARIANFORINT: 'HUF',
  FORINT: 'HUF',
  CHILEANPESO: 'CLP',
  COLOMBIANPESO: 'COP',
  PERUVIANSOL: 'PEN',
  VENEZUELANBOLIVAR: 'VES',
  BOLIVAR: 'VES',
  ZIMBABWEANDOLLAR: 'ZWL',
  LEBANESEPOUND: 'LBP',
  UKRAINIANHRYVNIA: 'UAH',
  HRYVNIA: 'UAH',
  KENYANSHILLING: 'KES',
  IRANIANRIAL: 'IRR',
  FIATCURRENCY: 'FIAT',
  FIATMONEY: 'FIAT'
};

export function resolveCanonicalAssetTicker(rawTickerOrName: string): string {
  const cleaned = String(rawTickerOrName || '')
    .replace(/^\$/, '')
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '');
  if (!cleaned) return '';
  return ALIAS_MAP[cleaned] || cleaned;
}

export const GRADE_RANK: Record<string, number> = {
  'A+': 1,
  A: 2,
  'A-': 3,
  'B+': 4,
  B: 5,
  'B-': 6,
  'C+': 7,
  C: 8,
  'C-': 9,
  'D+': 10,
  D: 11,
  'D-': 12,
  F: 13
};

export const DEFAULT_SHORT_NAMES: string[] = [
  'Sovereignty',
  'Cost Floor',
  'Immutability',
  'Availability',
  'State Topology',
  'Velocity'
];

export const DEFAULT_TITLES: string[] = [
  'Existential Sovereignty & Entity Decoupling',
  'Thermodynamic Cost Floor (E > 0)',
  'Historical Immutability & Arrow of Time',
  'Dynamic Availability (Wartime Partition)',
  'State Machine Topology',
  'Thermodynamic Velocity (M = 1.0)'
];

export const ORBIT_ANGLES_DEG: number[] = [-90, -30, 30, 90, 150, 210];

export const CORE_SCAN_STAGES: ScanStageSpec[] = [
  {
    id: '01',
    shortName: 'Sovereignty',
    title: 'Existential Sovereignty & Entity Decoupling',
    color: '#49EACB',
    softBg: 'rgba(73, 234, 203, 0.14)',
    glow: 'rgba(73, 234, 203, 0.26)',
    codeLines: [
      'scan_genesis_alloc(block_0);',
      'assert(premine_supply == 0);',
      'check_vc_unlock_cliffs();',
      'verify_foundation_keys(null);',
      'inspect_multisig_bridges();',
      'check_freeze_authority(0x0);',
      'verify_entity_decoupling();',
      'audit_coinbase_tax(0.00%); -'
    ]
  },
  {
    id: '02',
    shortName: 'Cost Floor',
    title: 'Thermodynamic Cost Floor (E > 0)',
    color: '#4ADE80',
    softBg: 'rgba(74, 222, 128, 0.14)',
    glow: 'rgba(74, 222, 128, 0.26)',
    codeLines: [
      'measure_consensus_joules();',
      'require(energy_floor > 0.0J);',
      'check_asic_silicon_work();',
      'reject_zero_joule_staking();',
      'audit_supply_emission_cap();',
      'check_preprint_mint_events();',
      'measure_hash_joules_per_tx();',
      'verify_cantillon_yield(0); -'
    ]
  },
  {
    id: '03',
    shortName: 'Immutability',
    title: 'Historical Immutability & Arrow of Time',
    color: '#84CC16',
    softBg: 'rgba(132, 204, 22, 0.14)',
    glow: 'rgba(132, 204, 22, 0.26)',
    codeLines: [
      'calc_landauer_limit(kB*T*ln2);',
      'sum_cumulative_pow_work();',
      'check_weak_subjectivity();',
      'scan_s3_snapshot_trust();',
      'audit_node_pruning_horizon();',
      'verify_popow_genesis_proof();',
      'scan_inflation_circuit_bugs();',
      'lock_physical_arrow_time(); -'
    ]
  },
  {
    id: '04',
    shortName: 'Availability',
    title: 'Dynamic Availability (Wartime Partition)',
    color: '#FACC15',
    softBg: 'rgba(250, 204, 21, 0.14)',
    glow: 'rgba(250, 204, 21, 0.26)',
    codeLines: [
      'sim_fiber_sever(t = 60min);',
      'split_hemispheres(0.60, 0.40);',
      'test_bft_quorum_halt(0.667);',
      'track_daa_retarget_window();',
      'sim_undersea_cable_resplice();',
      'measure_minority_reorg_loss();',
      'scan_mainnet_outage_logs();',
      'verify_subdag_blue_merge(); -'
    ]
  },
  {
    id: '05',
    shortName: 'State Topology',
    title: 'State Machine Topology',
    color: '#FB923C',
    softBg: 'rgba(251, 146, 60, 0.14)',
    glow: 'rgba(251, 146, 60, 0.26)',
    codeLines: [
      'inspect_state_machine_graph();',
      'test_parallel_utxo_lanes();',
      'detect_shared_account_locks();',
      'scan_mev_sandwich_exposure();',
      'check_mandatory_state_rent();',
      'scan_clawback_hooks(L1);',
      'verify_covenant_opcodes();',
      'audit_stateless_topology(); -'
    ]
  },
  {
    id: '06',
    shortName: 'Velocity',
    title: 'Thermodynamic Velocity (M = 1.0)',
    color: '#49EACB',
    softBg: 'rgba(73, 234, 203, 0.14)',
    glow: 'rgba(73, 234, 203, 0.26)',
    codeLines: [
      'measure_block_cadence_bps();',
      'calc_orphan_waste_ratio();',
      'strip_consensus_vote_bloat();',
      'check_spend_lock_latency();',
      'compare_fiber_photon_speed();',
      'eval_parallel_work_weave();',
      'compute_velocity_index(M);',
      'finalize_grade_verdict(M); -'
    ]
  }
];

export function stripTrailingDash(val: unknown): string {
  return String(val || '')
    .replace(/\s*-\s*$/, '')
    .trim();
}

export function formatScore(val: unknown): string {
  const num = Number(val);
  if (!Number.isFinite(num)) return '0.0';
  const rounded = Math.round(num * 100) / 100;
  if (Math.abs(rounded * 10 - Math.round(rounded * 10)) > 1e-6) {
    return rounded.toFixed(2);
  }
  return rounded.toFixed(1);
}

export function formatScoreTwoDecimals(val: unknown): string {
  const num = Number(val);
  if (!Number.isFinite(num)) return '0.00';
  return (Math.round(num * 100) / 100).toFixed(2);
}

/**
 * Enforces p = m * v across historical and live protocol snapshots:
 * 1. Gate 1 (E = 0 Conservation of Energy Floor): Inv 02 <= 0 => Inv 04-06 become VOID_UNANCHORED (score: null), Total = 0.00 (Grade F).
 * 2. Gate 2 (Sovereignty-Compromise & Energy-Arbitrage Law): Inv 01 === 0 with E > 0 => Inv 02 clamped <= 0.35, Grade capped at D+.
 */
export function evaluateThermodynamicGate(snapshot: HistoricalSnapshot): HistoricalSnapshot {
  const inv01 = snapshot.invariants['01'];
  const inv02 = snapshot.invariants['02'];

  // Gate 1: Conservation of Energy Floor (E = 0)
  if (!inv02 || !inv02.score || inv02.score <= 0) {
    const voided: Record<string, HistoricalSnapshotInvariant> = { ...snapshot.invariants };
    (['04', '05', '06'] as const).forEach((key) => {
      if (voided[key]) {
        voided[key] = {
          ...voided[key],
          status: 'VOID_UNANCHORED',
          score: null
        };
      }
    });

    return {
      ...snapshot,
      foundationalMassValid: false,
      totalScore: 0.0,
      terminalGrade: 'F',
      invariants: voided
    };
  }

  // Gate 2: Sovereignty-Compromise & Energy-Arbitrage Law
  const inv01Score = inv01 && typeof inv01.score === 'number' ? inv01.score : 0;
  const inv02Score = typeof inv02.score === 'number' ? inv02.score : 0;
  const arbitrageTriggered = inv01Score === 0 && inv02Score > 0;
  const clampedInv02Score = arbitrageTriggered ? Math.min(inv02Score, 0.35) : inv02Score;

  const updatedInvariants: Record<string, HistoricalSnapshotInvariant> = {
    ...snapshot.invariants,
    '02': {
      ...inv02,
      score: clampedInv02Score,
      status: arbitrageTriggered ? 'CAPPED_ARBITRAGE' : inv02.status
    }
  };

  const rawSum = Object.values(updatedInvariants).reduce(
    (acc, inv) => acc + (inv && typeof inv.score === 'number' ? inv.score : 0),
    0
  );

  const existingRank = GRADE_RANK[snapshot.terminalGrade] ?? 99;
  const dPlusRank = GRADE_RANK['D+'];

  return {
    ...snapshot,
    foundationalMassValid: true,
    arbitrageCapTriggered: arbitrageTriggered,
    totalScore: Number(rawSum.toFixed(2)),
    terminalGrade: arbitrageTriggered && existingRank < dPlusRank ? 'D+' : snapshot.terminalGrade,
    invariants: updatedInvariants
  };
}

/**
 * Multiplicative VOID Gate (p = m * v):
 * Returns true whenever Invariant 04, 05, or 06 is unanchored because Invariant 02 fails (E = 0).
 */
export function isInvariantVoidUnanchored(
  invId: string,
  costFloorScore: number | null | undefined,
  invScore?: number | null,
  invStatus?: string
): boolean {
  if (invId !== '04' && invId !== '05' && invId !== '06') {
    return false;
  }
  if (invStatus === 'VOID_UNANCHORED' || invScore === null) {
    return true;
  }
  const numericFloor =
    typeof costFloorScore === 'number' && Number.isFinite(costFloorScore) ? costFloorScore : 0;
  return numericFloor <= 0;
}

export function formatEpochScrubberLabel(
  snapshot: HistoricalSnapshot,
  isFinalLive: boolean
): string {
  if (snapshot.scrubberLabel && snapshot.scrubberLabel.trim()) {
    return snapshot.scrubberLabel.trim();
  }
  const cleanedLabel = String(snapshot.epochLabel || '')
    .replace(/\s*\(Live\)\s*$/i, '')
    .trim();
  const idYearMatch = String(snapshot.epochId || '').match(/\b(19\d{2}|20\d{2})\b/);
  const dateYearMatch = String(snapshot.dateOrHeight || '').match(/\b(19\d{2}|20\d{2})\b/);
  const yearPrefix = dateYearMatch?.[1] || idYearMatch?.[1] || '';
  const hasPlus = isFinalLive && /Present/i.test(String(snapshot.dateOrHeight || ''));
  const prefix =
    yearPrefix && !cleanedLabel.startsWith(yearPrefix)
      ? `${yearPrefix}${hasPlus ? '+' : ''} `
      : '';
  return `${prefix}${cleanedLabel}${isFinalLive ? ' · LIVE' : ''}`.trim();
}

function snapshotChronologicalRank(snap: HistoricalSnapshot): number {
  const id = String(snap.epochId || '').toLowerCase();
  if (
    id === 'tm-present' ||
    id.endsWith('-live') ||
    id === 'kas-2026-toccata' ||
    id === 'usd-post-1971-fiat'
  ) {
    return 2026;
  }
  if (id === 'eth-2022-post-merge-pos') return 2022;
  const tmMatch = /^tm-(19\d{2}|20\d{2})$/.exec(id);
  if (tmMatch) return Number(tmMatch[1]);
  const idYear = id.match(/\b(19\d{2}|20\d{2})\b/);
  if (idYear) return Number(idYear[1]);
  const dateYear = String(snap.dateOrHeight || '').match(/\b(19\d{2}|20\d{2})\b/);
  if (dateYear) return Number(dateYear[1]);
  return 2025;
}

function mergeTwoSnapshots(
  curSnap: HistoricalSnapshot,
  refSnap: HistoricalSnapshot | undefined
): HistoricalSnapshot {
  if (!refSnap) return curSnap;

  const mergedInvariants: Record<string, HistoricalSnapshotInvariant> = {
    ...refSnap.invariants,
    ...curSnap.invariants
  };

  Object.keys(mergedInvariants).forEach((invId) => {
    const curInv = curSnap.invariants?.[invId];
    const refInv = refSnap.invariants?.[invId];
    if (!curInv && refInv) {
      mergedInvariants[invId] = refInv;
      return;
    }
    if (curInv && refInv) {
      mergedInvariants[invId] = {
        ...refInv,
        ...curInv,
        normieParagraph: curInv.normieParagraph || refInv.normieParagraph,
        geniusParagraph: curInv.geniusParagraph || refInv.geniusParagraph,
        receipts:
          curInv.receipts && curInv.receipts.length > 0 ? curInv.receipts : refInv.receipts
      };
    }
  });

  return {
    ...refSnap,
    ...curSnap,
    scrubberLabel: curSnap.scrubberLabel || refSnap.scrubberLabel,
    normieVerdictSummary: curSnap.normieVerdictSummary || refSnap.normieVerdictSummary,
    consensusFamily: curSnap.consensusFamily || refSnap.consensusFamily,
    architecture: curSnap.architecture || refSnap.architecture,
    invariants: mergedInvariants
  };
}

function isRetiredHistoricalSnapshotEpochId(epochId: unknown): boolean {
  const cleaned = String(epochId || '')
    .trim()
    .toLowerCase();
  return cleaned === 'tm-2008';
}

export function mergeHistoricalSnapshots(
  primary: HistoricalSnapshot[] | undefined,
  reference: HistoricalSnapshot[] | undefined
): HistoricalSnapshot[] | undefined {
  const cleanPrimary = Array.isArray(primary)
    ? primary.filter((s) => s && s.epochId && !isRetiredHistoricalSnapshotEpochId(s.epochId))
    : undefined;
  const cleanReference = Array.isArray(reference)
    ? reference.filter((s) => s && s.epochId && !isRetiredHistoricalSnapshotEpochId(s.epochId))
    : undefined;

  const hasPrimary = Boolean(cleanPrimary && cleanPrimary.length > 0);
  const hasReference = Boolean(cleanReference && cleanReference.length > 0);
  if (!hasPrimary && !hasReference) return undefined;
  if (!hasPrimary) return cleanReference;
  if (!hasReference) return cleanPrimary;

  const primaryById = new Map<string, HistoricalSnapshot>();
  cleanPrimary!.forEach((s) => {
    if (s && s.epochId) primaryById.set(s.epochId, s);
  });

  const seenIds = new Set<string>();
  const combined: Array<{ snap: HistoricalSnapshot; orderIdx: number }> = [];
  let seq = 0;

  // Preserve reference snapshots first (updating in-place when primary overrides same epochId)
  cleanReference!.forEach((refSnap) => {
    if (!refSnap || !refSnap.epochId || seenIds.has(refSnap.epochId)) return;
    seenIds.add(refSnap.epochId);
    const override = primaryById.get(refSnap.epochId);
    combined.push({
      snap: override ? mergeTwoSnapshots(override, refSnap) : refSnap,
      orderIdx: seq++
    });
  });

  // Union any additional snapshots from primary whose epochId was not in reference
  cleanPrimary!.forEach((curSnap) => {
    if (!curSnap || !curSnap.epochId || seenIds.has(curSnap.epochId)) return;
    seenIds.add(curSnap.epochId);
    combined.push({
      snap: curSnap,
      orderIdx: seq++
    });
  });

  combined.sort((a, b) => {
    const rankDiff = snapshotChronologicalRank(a.snap) - snapshotChronologicalRank(b.snap);
    return rankDiff !== 0 ? rankDiff : a.orderIdx - b.orderIdx;
  });

  return combined.slice(0, 16).map((item) => item.snap);
}

export function buildHistoricalEpochInvariantProse(
  audit: { ticker: string; name: string },
  snapshot: HistoricalSnapshot,
  invId: string,
  isGeniusMode: boolean
): string {
  const snapInv = snapshot.invariants[invId];
  if (!snapInv) {
    return !isGeniusMode && snapshot.normieVerdictSummary
      ? snapshot.normieVerdictSummary
      : snapshot.verdictSummary;
  }

  if (!isGeniusMode && snapInv.normieParagraph && snapInv.normieParagraph.trim()) {
    return snapInv.normieParagraph.trim();
  }
  if (isGeniusMode && snapInv.geniusParagraph && snapInv.geniusParagraph.trim()) {
    return snapInv.geniusParagraph.trim();
  }

  const costFloorScore = snapshot.invariants['02']?.score ?? 0;
  const isVoid = isInvariantVoidUnanchored(invId, costFloorScore, snapInv.score, snapInv.status);
  const numericScore =
    typeof snapInv.score === 'number' && Number.isFinite(snapInv.score) ? snapInv.score : 0;
  const scoreLabel = isVoid
    ? 'VOID · E=0 UNANCHORED'
    : `${formatScoreTwoDecimals(numericScore)} / 1.00${
        snapInv.status === 'CAPPED_ARBITRAGE' ? ' (Capped Arbitrage)' : ''
      }`;
  const frontierText = snapInv.frontierReference || snapshot.frontierContext;

  if (!isGeniusMode) {
    if (isVoid) {
      return `In ${snapshot.epochLabel}, ${audit.name} burns zero physical energy (E = 0), so ${snapInv.label} carries zero thermodynamic weight and locks to VOID · E=0 UNANCHORED.`;
    }
    if (snapInv.status === 'CAPPED_ARBITRAGE') {
      return `During ${snapshot.epochLabel}, ${audit.name} scored ${formatScoreTwoDecimals(numericScore)} / 1.00 on ${snapInv.label} because premined zero-joule genesis coins share the same supply pool as mined coins, capping the network at ${snapshot.terminalGrade} (${formatScoreTwoDecimals(snapshot.totalScore)} / 6.00).`;
    }
    return `During ${snapshot.epochLabel}, ${audit.name} earned ${formatScoreTwoDecimals(numericScore)} / 1.00 on ${snapInv.label} against the ${frontierText} benchmark toward its ${snapshot.terminalGrade} (${formatScoreTwoDecimals(snapshot.totalScore)} / 6.00) era score.`;
  }

  const leadByInv: Record<string, string> = {
    '01': `At the foundational layer of Existential Sovereignty and Entity Decoupling during ${snapshot.epochLabel} (${snapshot.dateOrHeight}, scored ${scoreLabel})`,
    '02': `At the second physical invariant—the Thermodynamic Cost Floor (E > 0) during ${snapshot.epochLabel} (${snapshot.dateOrHeight}, scored ${scoreLabel})`,
    '03': `Examining Historical Immutability and the Physical Arrow of Time across ${snapshot.epochLabel} (${snapshot.dateOrHeight}, scored ${scoreLabel}) against Landauer’s Principle (ΔQ ≥ kB·T·ln2)`,
    '04': `Under a wartime network partition and undersea cable resplice during ${snapshot.epochLabel} (Dynamic Availability, ${snapshot.dateOrHeight}, ${scoreLabel})`,
    '05': `Examining ${audit.name}’s State Machine Topology during ${snapshot.epochLabel} (${snapshot.dateOrHeight}, ${scoreLabel})`,
    '06': `On Thermodynamic Velocity during ${snapshot.epochLabel} (${snapshot.dateOrHeight}, ${scoreLabel} against frontier benchmark ${frontierText})`
  };

  const lead =
    leadByInv[invId] ||
    `Evaluating Invariant ${invId} (${snapInv.label}) during ${snapshot.epochLabel} (${snapshot.dateOrHeight}, ${scoreLabel})`;

  const gateClause = isVoid
    ? `Under the Multiplicative VOID Gate (p = m · v), failing Invariant 02 (E = 0, m = 0) collapses physical settlement momentum identically to zero while preserving unanchored consensus telemetry for forensic inspection.`
    : snapInv.status === 'CAPPED_ARBITRAGE'
    ? `Because Invariant 01 equals 0.00 alongside E > 0 Proof-of-Work, the Sovereignty-Compromise & Energy-Arbitrage Law (E_unit = ∑E_mined / (S_mined + S_zero-joule)) clamps Cost Floor credit strictly at ≤ 0.35 and enforces a D+ terminal ceiling (${formatScoreTwoDecimals(snapshot.totalScore)} / 6.00).`
    : `Normalized strictly against the contemporaneous live Pareto frontier (${frontierText}) under Dynamic Pareto-Frontier Normalization, ${audit.name} posts a ${snapshot.terminalGrade} (${formatScoreTwoDecimals(snapshot.totalScore)} / 6.00) epoch composite.`;

  return `${lead}: ${snapInv.telemetry} ${gateClause} ${snapshot.verdictSummary}`.trim();
}

export function buildHistoricalEpochGeniusEssayParagraphs(
  audit: { ticker: string; name: string; certainty?: string },
  snapshot: HistoricalSnapshot
): string[] {
  const certainty = String(audit.certainty || 'HIGH CERTAINTY').toUpperCase();
  const invBreak = ['01', '02', '03', '04', '05', '06']
    .map((id) => {
      const s = snapshot.invariants?.[id]?.score;
      return `${id}: ${formatScoreTwoDecimals(typeof s === 'number' && Number.isFinite(s) ? s : 0)}`;
    })
    .join(', ');
  const p1 = `Evaluating ${audit.name} ($${audit.ticker}) across the ${snapshot.epochLabel} hardfork epoch (${snapshot.dateOrHeight}) against the contemporaneous Pareto frontier (${snapshot.frontierContext}): ${buildHistoricalEpochInvariantProse(audit, snapshot, '01', true)}`;
  const p2 = buildHistoricalEpochInvariantProse(audit, snapshot, '02', true);
  const p3 = buildHistoricalEpochInvariantProse(audit, snapshot, '03', true);
  const p4 = buildHistoricalEpochInvariantProse(audit, snapshot, '04', true);
  const p5 = `${buildHistoricalEpochInvariantProse(audit, snapshot, '05', true)} ${buildHistoricalEpochInvariantProse(audit, snapshot, '06', true)}`;
  const syncedSummary = synchronizeConclusionProseWithBubble(snapshot.verdictSummary || '', {
    ticker: audit.ticker,
    name: audit.name,
    certainty,
    totalScore: snapshot.totalScore,
    grade: snapshot.terminalGrade,
    scores: ['01', '02', '03', '04', '05', '06'].map((id) =>
      typeof snapshot.invariants?.[id]?.score === 'number' ? Number(snapshot.invariants[id].score) : 0
    ),
    ensureTerminalBreakdown: false
  });
  const p6 = `Evaluating these historical epoch telemetry records through the GRADE evidence certainty framework yields a ${certainty} rating: ${syncedSummary} Across ${snapshot.epochLabel} (${snapshot.dateOrHeight}), ${audit.name} ($${audit.ticker}) scores ${formatScoreTwoDecimals(snapshot.totalScore)} out of 6.00 across the six thermodynamic invariants (${invBreak}), earning a terminal compliance grade of ${snapshot.terminalGrade}.`;
  return [p1, p2, p3, p4, p5, p6];
}

export function buildHistoricalEpochNormieEssayParagraphs(
  audit: { ticker: string; name: string; certainty?: string },
  snapshot: HistoricalSnapshot
): string[] {
  const certaintyTitle = formatCertaintyTitleCase(audit.certainty);
  const costFloor = Number(snapshot.invariants?.['02']?.score ?? 0);
  const scores = ['01', '02', '03', '04', '05', '06'].map((id) => {
    const raw = snapshot.invariants?.[id]?.score;
    return typeof raw === 'number' && Number.isFinite(raw) ? Number(raw) : 0;
  });
  const [s1, s2, s3, s4, s5, s6] = scores.map((v) => formatScoreTwoDecimals(v));

  const p1Body = stripInlineScoreParentheticals(
    buildHistoricalEpochInvariantProse(audit, snapshot, '01', false)
  );
  const p2Body = stripInlineScoreParentheticals(
    buildHistoricalEpochInvariantProse(audit, snapshot, '02', false)
  );
  const p3Body = stripInlineScoreParentheticals(
    buildHistoricalEpochInvariantProse(audit, snapshot, '03', false)
  );
  const p4Body = stripInlineScoreParentheticals(
    buildHistoricalEpochInvariantProse(audit, snapshot, '04', false)
  );
  const p5Body = stripNonKasContrastTail(
    stripInlineScoreParentheticals(buildHistoricalEpochInvariantProse(audit, snapshot, '05', false)),
    audit.ticker
  );
  const p6Body = stripNonKasContrastTail(
    stripInlineScoreParentheticals(buildHistoricalEpochInvariantProse(audit, snapshot, '06', false)),
    audit.ticker
  );

  const p1 = /^Evaluating\b/i.test(p1Body)
    ? p1Body
    : `Evaluating ${audit.name} (${audit.ticker}) across ${snapshot.epochLabel} (${snapshot.dateOrHeight}) against the six physical invariants of a sovereign ledger reveals its historical consensus boundary. At the foundational layer of Existential Sovereignty and Entity Decoupling, ${lowercaseLeadIfSafe(p1Body)}`;
  const p2 = /^(At the second physical invariant|This\b)/i.test(p2Body)
    ? p2Body
    : costFloor <= 0
    ? `This historical epoch operates in violation of the Thermodynamic Cost Floor (E > 0). ${p2Body}`
    : `This consensus architecture is anchored directly to the Thermodynamic Cost Floor (E > 0). ${p2Body}`;
  const p3 = /^(On|Examining|Because\b)/i.test(p3Body)
    ? p3Body
    : costFloor <= 0
    ? `Because this epoch is unanchored from ongoing physical energy expenditure, it fails Historical Immutability and the Physical Arrow of Time. ${p3Body}`
    : `Because this epoch anchors blocks to physical work under Landauer’s Principle (ΔQ ≥ kB·T·ln2), it preserves Historical Immutability and the Physical Arrow of Time. ${p3Body}`;
  const p4 = /^Under (the stress of )?a wartime/i.test(p4Body)
    ? p4Body
    : `Under the stress of a wartime network partition, ${audit.name}’s Dynamic Availability reflects its ${snapshot.epochLabel} consensus mechanics. ${p4Body}`;
  const p5PartA = /^Examining [^.]*State Machine Topology/i.test(p5Body)
    ? p5Body
    : `Examining ${audit.name}’s State Machine Topology during ${snapshot.epochLabel} exposes its execution structure. ${p5Body}`;
  const p5PartB = /^(Evaluating|On|Examining) [^.]*Thermodynamic Velocity/i.test(p6Body)
    ? p6Body
    : `Evaluating ${audit.name}’s Thermodynamic Velocity (M = 1.0) during ${snapshot.epochLabel}, ${lowercaseLeadIfSafe(p6Body)}`;
  const p5 = `${p5PartA} ${p5PartB}`.replace(/\s+/g, ' ').trim();

  const rawSummary = snapshot.normieVerdictSummary || snapshot.verdictSummary || '';
  const takeaway = extractConciseNormieVerdictTakeaway(rawSummary, {
    name: audit.name,
    ticker: audit.ticker,
    grade: snapshot.terminalGrade,
    totalScore: snapshot.totalScore,
    scores
  });
  const p6 = `Evaluating these findings through the GRADE evidence certainty framework across ${snapshot.epochLabel} (${snapshot.dateOrHeight}) yields a ${certaintyTitle} rating across verified protocol and ledger records. Across the six thermodynamic invariants, ${audit.name} scores ${s1} on Existential Sovereignty, ${s2} on Thermodynamic Cost Floor, ${s3} on Historical Immutability, ${s4} on Dynamic Availability, ${s5} on State Machine Topology, and ${s6} on Thermodynamic Velocity, yielding a total score of ${formatScoreTwoDecimals(snapshot.totalScore)} out of 6.00 and a terminal compliance grade of ${snapshot.terminalGrade}. ${takeaway}`
    .replace(/\s+/g, ' ')
    .trim();
  return [p1, p2, p3, p4, p5, p6];
}

export function getGradeAccent(grade: string): GradeAccent {
  const g = String(grade || 'F').toUpperCase();
  if (g.startsWith('A')) {
    return {
      primary: '#49EACB',
      secondary: '#34D399',
      softBg: 'rgba(73, 234, 203, 0.12)',
      secondarySoftBg: 'rgba(52, 211, 153, 0.12)',
      border: 'rgba(73, 234, 203, 0.38)',
      secondaryBorder: 'rgba(52, 211, 153, 0.36)',
      glow: 'rgba(73, 234, 203, 0.24)',
      secondaryGlow: 'rgba(52, 211, 153, 0.20)',
      gradientCss: 'linear-gradient(135deg, #49EACB 0%, #34D399 100%)',
      textOnAccent: '#041713'
    };
  }
  if (g === 'B+') {
    return {
      primary: '#4ADE80',
      secondary: '#84CC16',
      softBg: 'rgba(74, 222, 128, 0.12)',
      secondarySoftBg: 'rgba(132, 204, 22, 0.12)',
      border: 'rgba(74, 222, 128, 0.38)',
      secondaryBorder: 'rgba(132, 204, 22, 0.36)',
      glow: 'rgba(74, 222, 128, 0.22)',
      secondaryGlow: 'rgba(132, 204, 22, 0.18)',
      gradientCss: 'linear-gradient(135deg, #4ADE80 0%, #84CC16 100%)',
      textOnAccent: '#051B0D'
    };
  }
  if (g === 'B-') {
    return {
      primary: '#84CC16',
      secondary: '#EAB308',
      softBg: 'rgba(132, 204, 22, 0.12)',
      secondarySoftBg: 'rgba(234, 179, 8, 0.12)',
      border: 'rgba(132, 204, 22, 0.38)',
      secondaryBorder: 'rgba(234, 179, 8, 0.36)',
      glow: 'rgba(132, 204, 22, 0.22)',
      secondaryGlow: 'rgba(234, 179, 8, 0.18)',
      gradientCss: 'linear-gradient(135deg, #84CC16 0%, #EAB308 100%)',
      textOnAccent: '#111C03'
    };
  }
  if (g.startsWith('B')) {
    return {
      primary: '#22C55E',
      secondary: '#84CC16',
      softBg: 'rgba(34, 197, 94, 0.12)',
      secondarySoftBg: 'rgba(132, 204, 22, 0.12)',
      border: 'rgba(34, 197, 94, 0.38)',
      secondaryBorder: 'rgba(132, 204, 22, 0.36)',
      glow: 'rgba(34, 197, 94, 0.22)',
      secondaryGlow: 'rgba(132, 204, 22, 0.18)',
      gradientCss: 'linear-gradient(135deg, #22C55E 0%, #84CC16 100%)',
      textOnAccent: '#04180B'
    };
  }
  if (g === 'C+') {
    return {
      primary: '#FACC15',
      secondary: '#F59E0B',
      softBg: 'rgba(250, 204, 21, 0.12)',
      secondarySoftBg: 'rgba(245, 158, 11, 0.12)',
      border: 'rgba(250, 204, 21, 0.38)',
      secondaryBorder: 'rgba(245, 158, 11, 0.36)',
      glow: 'rgba(250, 204, 21, 0.22)',
      secondaryGlow: 'rgba(245, 158, 11, 0.18)',
      gradientCss: 'linear-gradient(135deg, #FACC15 0%, #F59E0B 100%)',
      textOnAccent: '#1F1902'
    };
  }
  if (g === 'C-') {
    return {
      primary: '#F59E0B',
      secondary: '#FB923C',
      softBg: 'rgba(245, 158, 11, 0.12)',
      secondarySoftBg: 'rgba(251, 146, 60, 0.12)',
      border: 'rgba(245, 158, 11, 0.38)',
      secondaryBorder: 'rgba(251, 146, 60, 0.36)',
      glow: 'rgba(245, 158, 11, 0.22)',
      secondaryGlow: 'rgba(251, 146, 60, 0.18)',
      gradientCss: 'linear-gradient(135deg, #F59E0B 0%, #FB923C 100%)',
      textOnAccent: '#1F1202'
    };
  }
  if (g.startsWith('C')) {
    return {
      primary: '#EAB308',
      secondary: '#F59E0B',
      softBg: 'rgba(234, 179, 8, 0.12)',
      secondarySoftBg: 'rgba(245, 158, 11, 0.12)',
      border: 'rgba(234, 179, 8, 0.38)',
      secondaryBorder: 'rgba(245, 158, 11, 0.36)',
      glow: 'rgba(234, 179, 8, 0.22)',
      secondaryGlow: 'rgba(245, 158, 11, 0.18)',
      gradientCss: 'linear-gradient(135deg, #EAB308 0%, #F59E0B 100%)',
      textOnAccent: '#1F1602'
    };
  }
  if (g === 'D-') {
    return {
      primary: '#F97316',
      secondary: '#EF4444',
      softBg: 'rgba(249, 115, 22, 0.12)',
      secondarySoftBg: 'rgba(239, 68, 68, 0.12)',
      border: 'rgba(249, 115, 22, 0.38)',
      secondaryBorder: 'rgba(239, 68, 68, 0.36)',
      glow: 'rgba(249, 115, 22, 0.22)',
      secondaryGlow: 'rgba(239, 68, 68, 0.18)',
      gradientCss: 'linear-gradient(135deg, #F97316 0%, #EF4444 100%)',
      textOnAccent: '#230B02'
    };
  }
  if (g.startsWith('D')) {
    return {
      primary: '#FB923C',
      secondary: '#F97316',
      softBg: 'rgba(251, 146, 60, 0.12)',
      secondarySoftBg: 'rgba(249, 115, 22, 0.12)',
      border: 'rgba(251, 146, 60, 0.38)',
      secondaryBorder: 'rgba(249, 115, 22, 0.36)',
      glow: 'rgba(251, 146, 60, 0.22)',
      secondaryGlow: 'rgba(249, 115, 22, 0.18)',
      gradientCss: 'linear-gradient(135deg, #FB923C 0%, #F97316 100%)',
      textOnAccent: '#230E03'
    };
  }
  return {
    primary: '#EF4444',
    secondary: '#F97316',
    softBg: 'rgba(239, 68, 68, 0.12)',
    secondarySoftBg: 'rgba(249, 115, 22, 0.12)',
    border: 'rgba(239, 68, 68, 0.38)',
    secondaryBorder: 'rgba(249, 115, 22, 0.36)',
    glow: 'rgba(239, 68, 68, 0.22)',
    secondaryGlow: 'rgba(249, 115, 22, 0.18)',
    gradientCss: 'linear-gradient(135deg, #EF4444 0%, #F97316 100%)',
    textOnAccent: '#FFFFFF'
  };
}

export function getScoreStyle(score: number): ScoreStyle {
  const s = Number(score) || 0;
  if (s >= 0.96) {
    return {
      color: '#49EACB',
      bg: 'rgba(73, 234, 203, 0.12)',
      border: 'rgba(73, 234, 203, 0.36)',
      status: 'PASS'
    };
  }
  if (s >= 0.7) {
    return {
      color: '#4ADE80',
      bg: 'rgba(74, 222, 128, 0.12)',
      border: 'rgba(74, 222, 128, 0.36)',
      status: 'PASS'
    };
  }
  if (s >= 0.4) {
    return {
      color: '#FACC15',
      bg: 'rgba(250, 204, 21, 0.12)',
      border: 'rgba(250, 204, 21, 0.36)',
      status: 'PARTIAL'
    };
  }
  if (s > 0) {
    return {
      color: '#F97316',
      bg: 'rgba(249, 115, 22, 0.12)',
      border: 'rgba(249, 115, 22, 0.36)',
      status: 'WEAK'
    };
  }
  return {
    color: '#EF4444',
    bg: 'rgba(239, 68, 68, 0.12)',
    border: 'rgba(239, 68, 68, 0.36)',
    status: 'FAIL'
  };
}

export function getHarmonizedScoreStyle(score: number, _activeAccent?: GradeAccent | null): ScoreStyle {
  return getScoreStyle(score);
}

export function deriveGradeFromTotal(
  totalScore: number,
  costFloorScore = 0,
  sovereigntyScore = 1
): string {
  if (costFloorScore <= 0 || totalScore <= 1.0) return 'F';

  // Energy-Arbitrage & Sovereignty-Compromise Penalty:
  // When Existential Sovereignty fails (0.00) via premine, pre-allocation, or protocol dev tax,
  // zero-work insiders arbitrage miners' expended electricity — capping Terminal Grade at D+ max.
  if (Number(sovereigntyScore) <= 0) {
    if (totalScore >= 2.3) return 'D+';
    if (totalScore >= 1.75) return 'D';
    return 'D-';
  }

  if (totalScore >= 5.75) return 'A+';
  if (totalScore >= 5.3) return 'A';
  if (totalScore >= 4.9) return 'A-';
  if (totalScore >= 4.4) return 'B+';
  if (totalScore >= 4.1) return 'B';
  if (totalScore >= 3.92) return 'B-';
  if (totalScore >= 3.5) return 'C+';
  if (totalScore >= 3.0) return 'C';
  if (totalScore >= 2.3) return 'C-';
  if (totalScore >= 1.9) return 'D+';
  if (totalScore >= 1.5) return 'D';
  return 'D-';
}

export function computeRunningAuditAccent(
  resolvedScores: Record<number, number> = {}
): RunningAuditAccent {
  let sum = 0;
  let auditedCount = 0;

  for (let i = 0; i < 6; i++) {
    const raw = resolvedScores[i];
    if (typeof raw === 'number' && Number.isFinite(raw)) {
      sum += Math.max(0, Math.min(1, raw));
      auditedCount += 1;
    }
  }

  if (auditedCount === 0) {
    return {
      auditedCount: 0,
      averageScore: null,
      projectedTotal: null,
      projectedGrade: null,
      accent: getGradeAccent('A+')
    };
  }

  const averageScore = Number((sum / auditedCount).toFixed(4));
  const projectedTotal = Number(((sum / auditedCount) * 6).toFixed(2));
  const rawCostFloor = resolvedScores[1];
  const rawSovereignty = resolvedScores[0];
  const costFloorParam =
    typeof rawCostFloor === 'number' && Number.isFinite(rawCostFloor)
      ? Math.max(0, Math.min(1, rawCostFloor))
      : 1;
  const sovereigntyParam =
    typeof rawSovereignty === 'number' && Number.isFinite(rawSovereignty)
      ? Math.max(0, Math.min(1, rawSovereignty))
      : 1;

  const projectedGrade = deriveGradeFromTotal(
    projectedTotal,
    costFloorParam,
    sovereigntyParam
  );

  return {
    auditedCount,
    averageScore,
    projectedTotal,
    projectedGrade,
    accent: getGradeAccent(projectedGrade)
  };
}

export function coerceDisplayText(value: unknown, fallback = ''): string {
  if (typeof value === 'string') return value;
  if (value === null || value === undefined) return fallback;
  if (typeof value === 'number') return Number.isFinite(value) ? String(value) : fallback;
  if (typeof value === 'boolean') return String(value);
  if (value instanceof Date) {
    return Number.isNaN(value.getTime())
      ? fallback
      : value.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }
  if (typeof value === 'object') {
    const obj = value as {
      toDate?: () => Date;
      seconds?: unknown;
      _seconds?: unknown;
      text?: unknown;
      label?: unknown;
    };
    if (typeof obj.toDate === 'function') {
      try {
        const d = obj.toDate();
        if (d instanceof Date && !Number.isNaN(d.getTime())) {
          return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        }
      } catch {
        // Ignore broken toDate() method
      }
    }
    const rawSeconds =
      typeof obj.seconds === 'number'
        ? obj.seconds
        : typeof obj._seconds === 'number'
        ? obj._seconds
        : null;
    if (rawSeconds !== null && Number.isFinite(rawSeconds)) {
      const d = new Date(rawSeconds * 1000);
      if (!Number.isNaN(d.getTime())) {
        return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      }
    }
    if (typeof obj.text === 'string') return obj.text;
    if (typeof obj.label === 'string') return obj.label;
  }
  return fallback;
}

export function sanitizeAuditData(auditObj: AuditData): AuditData {
  if (!auditObj || typeof auditObj !== 'object') return auditObj;

  const sanitizeSources = (list: unknown): GroundingSource[] | undefined => {
    if (!Array.isArray(list)) return undefined;
    const cleaned = list
      .map((item) => {
        if (!item || typeof item !== 'object') return null;
        const rawItem = item as Record<string, unknown>;
        const uri = coerceDisplayText(rawItem.uri).trim();
        const title = coerceDisplayText(rawItem.title, uri || 'Verified Source').trim();
        if (!uri && !title) return null;
        return { uri: uri || '#', title: title || 'Verified Source' };
      })
      .filter((x): x is GroundingSource => x !== null);
    return cleaned;
  };

  const sanitizedInvs: InvariantData[] = Array.isArray(auditObj.invariants)
    ? auditObj.invariants.map((inv, idx) => {
        const fallbackId = `0${idx + 1}`;
        const rawInv = (inv && typeof inv === 'object' ? inv : {}) as unknown as Record<string, unknown>;
        const rawScore = Number(rawInv.score);
        const rawDelta = rawInv.singleScoreDelta !== undefined ? Number(rawInv.singleScoreDelta) : undefined;
        const lastSingleAt = coerceDisplayText(rawInv.lastSingleAuditAt).trim();
        const lastSingleSource = coerceDisplayText(rawInv.lastSingleAuditSource).trim();
        const geniusP = coerceDisplayText(rawInv.geniusParagraph).trim();
        const frontierRef = coerceDisplayText(rawInv.frontierReference).trim();
        const rawStatus = coerceDisplayText(rawInv.status).trim().toUpperCase();
        const validStatus: HistoricalInvariantStatus | undefined =
          rawStatus === 'ACTIVE' ||
          rawStatus === 'CAPPED_ARBITRAGE' ||
          rawStatus === 'VOID_UNANCHORED'
            ? rawStatus
            : undefined;

        const rawParagraph = coerceDisplayText(rawInv.paragraph, '').trim();
        const shouldUnflip =
          Boolean(rawParagraph && geniusP) && rawParagraph.length > geniusP.length + 140;
        const finalNormieParagraph = shouldUnflip ? geniusP : rawParagraph;
        const finalGeniusParagraph = shouldUnflip ? rawParagraph : geniusP;

        return {
          id: coerceDisplayText(rawInv.id, fallbackId) || fallbackId,
          shortName: coerceDisplayText(rawInv.shortName, DEFAULT_SHORT_NAMES[idx] || fallbackId),
          title: coerceDisplayText(rawInv.title, DEFAULT_TITLES[idx] || fallbackId),
          telemetry: coerceDisplayText(rawInv.telemetry, ''),
          score: Number.isFinite(rawScore) ? Math.max(0, Math.min(1, rawScore)) : 0,
          ...(validStatus ? { status: validStatus } : {}),
          ...(frontierRef ? { frontierReference: frontierRef } : {}),
          quickSummary: coerceDisplayText(rawInv.quickSummary, ''),
          paragraph: finalNormieParagraph,
          ...(finalGeniusParagraph ? { geniusParagraph: finalGeniusParagraph } : {}),
          receipts: Array.isArray(rawInv.receipts)
            ? rawInv.receipts.map((r) => coerceDisplayText(r).trim()).filter(Boolean)
            : [],
          ...(lastSingleAt ? { lastSingleAuditAt: lastSingleAt } : {}),
          ...(lastSingleSource ? { lastSingleAuditSource: lastSingleSource } : {}),
          ...(rawDelta !== undefined && Number.isFinite(rawDelta) ? { singleScoreDelta: rawDelta } : {})
        };
      })
    : [];

  const cleanFreshAt = coerceDisplayText((auditObj as unknown as Record<string, unknown>).lastFreshAuditAt).trim();
  const cleanArchivedLabel = coerceDisplayText((auditObj as unknown as Record<string, unknown>).archivedAtLabel).trim();
  const cleanGeniusParas = Array.isArray(auditObj.geniusParagraphs)
    ? auditObj.geniusParagraphs.map((p) => coerceDisplayText(p).trim()).filter(Boolean)
    : undefined;
  const cleanFreshSources = sanitizeSources((auditObj as unknown as Record<string, unknown>).freshSources);
  const cleanSources = sanitizeSources((auditObj as unknown as Record<string, unknown>).sources);
  const cleanDelta =
    auditObj.scoreDelta !== null &&
    auditObj.scoreDelta !== undefined &&
    Number.isFinite(Number(auditObj.scoreDelta))
      ? Number(auditObj.scoreDelta)
      : null;

  const cleanHistoricalSnapshots: HistoricalSnapshot[] | undefined = Array.isArray(
    auditObj.historicalSnapshots
  )
    ? auditObj.historicalSnapshots
        .filter((snap): snap is HistoricalSnapshot => Boolean(snap && typeof snap === 'object' && snap.invariants))
        .map((snap) => evaluateThermodynamicGate(snap))
    : undefined;

  return {
    ...auditObj,
    ticker: coerceDisplayText(auditObj.ticker, ''),
    name: coerceDisplayText(auditObj.name, coerceDisplayText(auditObj.ticker, 'Asset')),
    architecture: coerceDisplayText(auditObj.architecture, 'Audited Protocol'),
    grade: coerceDisplayText(auditObj.grade, 'F'),
    totalScore: Number.isFinite(Number(auditObj.totalScore)) ? Number(auditObj.totalScore) : 0,
    certainty: coerceDisplayText(auditObj.certainty, 'HIGH CERTAINTY'),
    conclusion: coerceDisplayText(auditObj.conclusion, ''),
    invariants: sanitizedInvs,
    ...(cleanHistoricalSnapshots && cleanHistoricalSnapshots.length > 0
      ? { historicalSnapshots: cleanHistoricalSnapshots }
      : {}),
    ...(cleanGeniusParas && cleanGeniusParas.length > 0 ? { geniusParagraphs: cleanGeniusParas } : {}),
    lastFreshAuditAt: cleanFreshAt || undefined,
    archivedAtLabel: cleanArchivedLabel || undefined,
    scoreDelta: cleanDelta,
    ...(cleanFreshSources ? { freshSources: cleanFreshSources } : {}),
    ...(cleanSources ? { sources: cleanSources } : {}),
    ...(auditObj.usesSecretTemplate === true ? { usesSecretTemplate: true } : {})
  };
}

export function sanitizeInvLogsMap(raw: unknown): Record<string, InvariantLogEntry[]> {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const result: Record<string, InvariantLogEntry[]> = {};
  Object.entries(raw as Record<string, unknown>).forEach(([key, list]) => {
    if (!Array.isArray(list)) return;
    const cleanList: InvariantLogEntry[] = [];
    for (const item of list) {
      if (!item || typeof item !== 'object') continue;
      const entry = item as Record<string, unknown>;
      const rawKind = coerceDisplayText(entry.kind, 'BREAKDOWN').toUpperCase();
      const kind: InvariantLogEntry['kind'] =
        rawKind === 'REAUDIT' || rawKind === 'CHALLENGE' ? rawKind : 'BREAKDOWN';
      const rawState = coerceDisplayText(entry.verdictState, '').toUpperCase();
      const verdictState: InvariantLogEntry['verdictState'] =
        rawState === 'ACCEPTED' || rawState === 'PARTIAL' || rawState === 'REJECTED'
          ? rawState
          : undefined;
      const cleanSources: GroundingSource[] = Array.isArray(entry.sources)
        ? entry.sources
            .map((s) => {
              if (!s || typeof s !== 'object') return null;
              const rs = s as Record<string, unknown>;
              const uri = coerceDisplayText(rs.uri).trim();
              const title = coerceDisplayText(rs.title, uri || 'Source').trim();
              return uri || title ? { uri: uri || '#', title: title || 'Source' } : null;
            })
            .filter((x): x is GroundingSource => x !== null)
        : [];
      const userPromptText = entry.userPrompt === null ? null : coerceDisplayText(entry.userPrompt, '').trim() || null;
      cleanList.push({
        id: coerceDisplayText(entry.id, `log-${cleanList.length + 1}`),
        kind,
        timestamp: coerceDisplayText(entry.timestamp, 'Just now'),
        verdictTag: coerceDisplayText(entry.verdictTag, kind),
        ...(verdictState ? { verdictState } : {}),
        headline: coerceDisplayText(entry.headline, 'Invariant Log'),
        userPrompt: userPromptText,
        body: coerceDisplayText(entry.body, ''),
        sources: cleanSources
      });
    }
    if (cleanList.length > 0) {
      result[String(key)] = cleanList;
    }
  });
  return result;
}

const INVARIANT_PROSE_NAME_PATTERNS: readonly RegExp[] = [
  /(?:Existential\s+)?Sovereignty(?:\s*(?:&|and)\s*Entity\s*Decoupling)?/i,
  /(?:Thermodynamic\s+)?Cost\s+Floor/i,
  /(?:Historical\s+)?Immutability(?:\s*(?:&|and)\s*(?:the\s+)?(?:Physical\s+)?Arrow\s+of\s+Time)?/i,
  /(?:Dynamic\s+)?Availability/i,
  /State(?:\s+Machine)?\s+Topology/i,
  /(?:Thermodynamic\s+)?Velocity/i
];

export function extractTerminalGradeFromProse(text: string): string | null {
  const clean = String(text || '').trim();
  if (!clean) return null;
  const terminalGradeRegex =
    /(?:\b(?:(?:terminal\s+)?(?:compliance\s+)?grade\s*(?:of|:|is|=|at)|(?:terminal|compliance|compromised-sovereignty)\s+grade)|(?:—|–|-|\()\s*Grade)\s*([ABCDF][+-]?)(?=[\s.,;)'"—-]|$)/gi;
  const matches = [...clean.matchAll(terminalGradeRegex)];
  if (matches.length > 0) {
    return matches[matches.length - 1][1].toUpperCase();
  }
  const slashGradeRegex = /\b6(?:\.00?)?\s*\/\s*([ABCDF][+-]?)(?=\s+standard\b|[\s.,;)'"]|$)/gi;
  const slashMatches = [...clean.matchAll(slashGradeRegex)];
  if (slashMatches.length > 0) {
    return slashMatches[slashMatches.length - 1][1].toUpperCase();
  }
  return null;
}

export function synchronizeConclusionProseWithBubble(
  rawConclusion: string,
  meta: {
    ticker: string;
    name: string;
    certainty?: string;
    totalScore: number;
    grade: string;
    scores: number[];
    ensureTerminalBreakdown?: boolean;
  }
): string {
  const targetGrade = String(meta.grade || 'F').trim().toUpperCase() || 'F';
  const targetTotalFixed2 = (Number(meta.totalScore) || 0).toFixed(2);
  const fixedScores = Array.from({ length: 6 }, (_, idx) =>
    (Number(meta.scores?.[idx]) || 0).toFixed(2)
  );
  const ensureBreakdown = meta.ensureTerminalBreakdown !== false;

  let text = String(rawConclusion || '')
    .replace(/\s*\(Recalibrated total:\s*\d+(?:\.\d+)?\s*\/\s*6\.00?\s*—\s*Grade\s*[ABCDF][+-]?\.?\)\s*/gi, ' ')
    .trim();

  if (!text) {
    if (!ensureBreakdown) return '';
    const certainty = String(meta.certainty || 'HIGH CERTAINTY').toUpperCase();
    return `Evaluating ${meta.name || meta.ticker} ($${meta.ticker}) through the GRADE evidence certainty framework yields a ${certainty} rating across all six physical invariants (${fixedScores
      .map((s, idx) => `0${idx + 1}: ${s}`)
      .join(', ')}), resulting in a total score of ${targetTotalFixed2} out of 6.00 and a terminal compliance grade of ${targetGrade}.`;
  }

  // 1. Synchronize per-invariant scores across numeric and prose patterns
  fixedScores.forEach((sFixed, idx) => {
    const n = idx + 1;
    const id2 = `0${n}`;
    const nameSrc = INVARIANT_PROSE_NAME_PATTERNS[idx].source;

    // `01: 0.90` or `Invariant 01: 0.90` or `Invariant 01 Sovereignty to 0.00`
    text = text.replace(
      new RegExp(`\\b(${id2}:\\s*)\\d+(?:\\.\\d+)?\\b`, 'g'),
      `$1${sFixed}`
    );
    text = text.replace(
      new RegExp(
        `\\b(Invariant\\s*0?${n}(?:\\s+${nameSrc})?\\s*(?::|=|\\bscores\\b|\\bat\\b|\\bto\\b)\\s*)\\d+\\.\\d+\\b`,
        'gi'
      ),
      `$1${sFixed}`
    );
    // `01 Sovereignty = 0.90` or `(01) Sovereignty = 0.85`
    text = text.replace(
      new RegExp(`(\\(?0?${n}\\)?\\s+${nameSrc}\\s*=\\s*)\\d+\\.\\d+\\b`, 'gi'),
      `$1${sFixed}`
    );
    // `Existential Sovereignty (01) to 0.00` / `Dynamic Availability (04) scores 0.55`
    text = text.replace(
      new RegExp(
        `(\\b${nameSrc}(?:\\s*\\(0?${n}\\))?\\s+(?:scores|earns|drops\\s+to|falls\\s+to|collapses\\s+to|to|at|=)\\s+)\\d+\\.\\d+\\b`,
        'gi'
      ),
      `$1${sFixed}`
    );
    // `0.90 for Existential Sovereignty` / `0.35 in Availability` / `0.00 on Sovereignty (01)`
    text = text.replace(
      new RegExp(
        `\\b\\d+\\.\\d+(\\s+(?:on|in|for)\\s+${nameSrc}(?:\\s*\\(0?${n}\\))?)(?=\\b|\\)|[.,;])`,
        'gi'
      ),
      `${sFixed}$1`
    );
  });

  // 2. Synchronize total score out of 6 / 6.0 / 6.00 (and any adjacent percentage like "(41.7%)")
  // Never match unspaced integer ratios like "598/625" or block-reward fractions like "50/6.25".
  const targetPct = (((Number(meta.totalScore) || 0) / 6) * 100).toFixed(1);
  text = text.replace(
    /\b\d+(?:\.\d+)?(\s*(?:out\s+of\s+6(?:\.00?)?|\/\s*6\.00?|\s+\/\s*6))\b(?!\.\d)(\s*\(\d+(?:\.\d+)?%\))?/gi,
    (_full, suffix: string, pctGroup?: string) => {
      const normalizedSuffix = /6\.00/.test(suffix)
        ? suffix
        : suffix.replace(/6(?:\.0)?$/, '6.00');
      const normalizedPct = pctGroup ? ` (${targetPct}%)` : '';
      return `${targetTotalFixed2}${normalizedSuffix}${normalizedPct}`;
    }
  );

  // 3. Synchronize terminal letter grade expressions (without touching hyphenated "Grade-F carrier")
  text = text.replace(
    /\b(cap(?:ping|s|ped)?\s+(?:[A-Za-z0-9$'’-]+\s+){0,3}?(?:terminal\s+)?(?:compliance\s+)?grade\s+(?:at|of)\s*)([ABCDF][+-]?)(?=[\s.,;)'"—-]|$)/gi,
    (_m, prefix: string, oldG: string) => {
      if (String(oldG || '').toUpperCase() === targetGrade) {
        return `${prefix}${targetGrade}`;
      }
      return `resulting in a terminal compliance grade of ${targetGrade}`;
    }
  );
  text = text.replace(
    /\b((?:terminal\s+)?(?:compliance\s+)?grade\s*(?:of|:|is|=)\s*)[ABCDF][+-]?(?=[\s.,;)'"—-]|$)/gi,
    `$1${targetGrade}`
  );
  text = text.replace(
    /\b((?:terminal|compliance|compromised-sovereignty)\s+grade\s+)[ABCDF][+-]?(?=[\s.,;)'"—-]|$)/gi,
    `$1${targetGrade}`
  );
  text = text.replace(
    /((?:—|–|-|\()\s*Grade\s+)[ABCDF][+-]?(?=[.,;)'"]|\s+(?!carrier\b|L1\b|zero-joule\b|PoS\b)|$)/g,
    `$1${targetGrade}`
  );

  // 4. Guarantee an explicit, matching terminal compliance grade and total score at the bottom
  if (ensureBreakdown) {
    const extractedGrade = extractTerminalGradeFromProse(text);
    const hasOutOfSix = /\b\d+\.\d+\s*(?:out\s+of|\/)\s*6\.00\b/i.test(text);
    if (extractedGrade !== targetGrade || !hasOutOfSix) {
      const sep = /[.!?]$/.test(text) ? ' ' : '. ';
      const tkClean = String(meta.ticker || 'ASSET').toUpperCase();
      const label = meta.name ? `${meta.name} ($${tkClean})` : `$${tkClean}`;
      text = `${text}${sep}${label} scores ${targetTotalFixed2} out of 6.00 across the six physical invariants (${fixedScores
        .map((s, idx) => `0${idx + 1}: ${s}`)
        .join(', ')}), resulting in a terminal compliance grade of ${targetGrade}.`;
    }
  }

  return text.replace(/\s{2,}/g, ' ').trim();
}

function synchronizeInvariantParagraphScore(text: string | undefined, score: number): string | undefined {
  if (!text) return text;
  const fixed2 = (Number(score) || 0).toFixed(2);
  return text.replace(/\b\d+\.\d+(\s*\/\s*1\.00?)\b/g, `${fixed2} / 1.00`);
}

function synchronizeCombinedParagraphFiveScores(
  para5: string,
  score5: number,
  score6: number
): string {
  const s5 = (Number(score5) || 0).toFixed(2);
  const s6 = (Number(score6) || 0).toFixed(2);
  let out = String(para5 || '');
  out = out.replace(
    /(State(?:\s+Machine)?\s+Topology\s*\(\s*)\d+\.\d+(\s*\/\s*1\.00?)/gi,
    `$1${s5} / 1.00`
  );
  out = out.replace(
    /(Thermodynamic\s+Velocity\s*\((?:M\s*=\s*1\.0,\s*scored\s*)?)\d+\.\d+(\s*\/\s*1\.00?)/gi,
    `$1${s6} / 1.00`
  );
  return out;
}

function reconcileClampedAuditProse(
  invs: InvariantData[],
  _originalScores: number[],
  rawConclusion: string,
  _originalTotal: number,
  newTotal: number,
  newGrade: string,
  meta: {
    ticker: string;
    name: string;
    architecture: string;
    certainty: string;
    usesSecretTemplate?: boolean;
    timelineYear?: string;
    existingGeniusParagraphs?: string[];
  }
): { invariants: InvariantData[]; conclusion: string; geniusParagraphs?: string[] } {
  const updatedInvs = invs.map((inv) => {
    const newS = Number(inv.score) || 0;
    return {
      ...inv,
      paragraph: synchronizeInvariantParagraphScore(inv.paragraph, newS) || inv.paragraph,
      geniusParagraph:
        synchronizeInvariantParagraphScore(inv.geniusParagraph, newS) || inv.geniusParagraph
    };
  });

  const currentScores = updatedInvs.map((inv) => Number(inv.score) || 0);
  const patchedConclusion = synchronizeConclusionProseWithBubble(rawConclusion, {
    ticker: meta.ticker,
    name: meta.name,
    certainty: meta.certainty,
    totalScore: newTotal,
    grade: newGrade,
    scores: currentScores
  });

  const numericYear =
    meta.timelineYear && /^\d{4}$/.test(meta.timelineYear)
      ? Number(meta.timelineYear)
      : undefined;

  let rebuiltGenius: string[] | undefined;
  if (Array.isArray(meta.existingGeniusParagraphs) && meta.existingGeniusParagraphs.length === 6) {
    const hasRichInvGenius = updatedInvs.every(
      (inv) => typeof inv.geniusParagraph === 'string' && inv.geniusParagraph.trim().length >= 80
    );
    if (hasRichInvGenius) {
      rebuiltGenius = buildCanonicalGeniusParagraphs(
        {
          ticker: meta.ticker,
          name: meta.name,
          architecture: meta.architecture,
          certainty: meta.certainty,
          totalScore: newTotal,
          grade: newGrade,
          conclusion: patchedConclusion,
          invariants: updatedInvs
        },
        {
          preserveSecretGeniusProse: meta.usesSecretTemplate === true,
          maxYear: numericYear
        }
      );
    } else {
      rebuiltGenius = meta.existingGeniusParagraphs.map((para, idx) => {
        if (idx >= 0 && idx <= 3) {
          return synchronizeInvariantParagraphScore(para, currentScores[idx]) || para;
        }
        if (idx === 4) {
          return synchronizeCombinedParagraphFiveScores(para, currentScores[4], currentScores[5]);
        }
        return synchronizeConclusionProseWithBubble(para, {
          ticker: meta.ticker,
          name: meta.name,
          certainty: meta.certainty,
          totalScore: newTotal,
          grade: newGrade,
          scores: currentScores
        });
      });
    }
  }

  return {
    invariants: updatedInvs,
    conclusion: patchedConclusion,
    ...(rebuiltGenius ? { geniusParagraphs: rebuiltGenius } : {})
  };
}

export function enforceEnergyArbitrageLawOnAudit(rawAuditObj: AuditData): AuditData {
  const auditObj = sanitizeAuditData(rawAuditObj);
  if (!auditObj || !Array.isArray(auditObj.invariants) || auditObj.invariants.length < 6) {
    return auditObj;
  }
  const rawTk = String(auditObj.ticker || '')
    .toUpperCase()
    .replace(/[^A-Z0-9_-]/g, '');
  const canonicalTk = rawTk ? resolveCanonicalAssetTicker(rawTk) : '';
  const effectiveTk = canonicalTk || rawTk;
  const isPhysicalMetal = isPhysicalMetalAuditPayload(
    auditObj.name,
    auditObj.architecture,
    effectiveTk,
    auditObj.consensusFamily
  );
  const isFiatCurrency =
    !isPhysicalMetal &&
    isFiatCurrencyAuditPayload(auditObj.name, auditObj.architecture, effectiveTk);

  const mergedAliases = Array.from(
    new Set(
      [
        effectiveTk,
        rawTk,
        ...(Array.isArray(auditObj.queryAliases) ? auditObj.queryAliases : [])
      ]
        .map((s) =>
          String(s || '')
            .toUpperCase()
            .replace(/[^A-Z0-9]/g, '')
        )
        .filter(Boolean)
    )
  ).slice(0, 20);

  const invs = auditObj.invariants.map((inv) => ({ ...inv }));
  const originalScores = invs.map((inv) => Number(inv?.score) || 0);
  const originalTotal = Number(auditObj.totalScore) || 0;
  let sovScore = Number(invs[0]?.score ?? 1);
  const costScore = Number(invs[1]?.score ?? 0);

  // 2009 Satoshi Cash Genesis Frontier Law:
  // On January 3, 2009 (Genesis Block 0), Bitcoin birthed irreversible SHA-256d Proof-of-Work (E > 0)
  // with zero premine, zero VC coins, zero dev tax, zero mining pools, zero Spot ETFs, and zero faster
  // PoW/BlockDAG protocols in existence—defining the 6.00 / 6.00 (Grade A+) Dynamic Pareto Frontier.
  const isBtc2009GenesisFrontier =
    effectiveTk === 'BTC' &&
    !auditObj.whitepaperSource &&
    !/_WP\d*$/.test(String(auditObj.ticker || '').toUpperCase()) &&
    (auditObj.auditedAtTimelineYear === '2009' || auditObj.auditedAtTimelineYear === '2008');
  if (isBtc2009GenesisFrontier) {
    const frontierInvs = invs.map((inv) => ({
      ...inv,
      score: 1.0,
      status: 'ACTIVE' as const
    }));
    const reconciledFrontier = reconcileClampedAuditProse(
      frontierInvs,
      originalScores,
      auditObj.conclusion,
      originalTotal,
      6.0,
      'A+',
      {
        ticker: 'BTC',
        name: auditObj.name || 'Bitcoin',
        architecture:
          auditObj.architecture && !/ZERO[-_\s]?JOULE|PRE-GENESIS/i.test(auditObj.architecture)
            ? auditObj.architecture
            : 'Satoshi SHA-256d Proof-of-Work Cash Genesis (Jan 3, 2009 Block 0 • Sole Digital E > 0)',
        certainty: auditObj.certainty,
        usesSecretTemplate: auditObj.usesSecretTemplate,
        timelineYear: '2009',
        existingGeniusParagraphs: auditObj.geniusParagraphs
      }
    );
    return {
      ...auditObj,
      ticker: 'BTC',
      auditedAtTimelineYear: '2009',
      consensusFamily: 'LINEAR_POW',
      isUpperLayerOverlayOrChannel: false,
      ...(mergedAliases.length > 0 ? { queryAliases: mergedAliases } : {}),
      invariants: reconciledFrontier.invariants,
      conclusion: reconciledFrontier.conclusion,
      ...(reconciledFrontier.geniusParagraphs
        ? { geniusParagraphs: reconciledFrontier.geniusParagraphs }
        : {}),
      totalScore: 6.0,
      grade: 'A+'
    };
  }

  const isHistoricalSpecieEra =
    isFiatCurrency &&
    costScore > 0 &&
    (auditObj.auditedAtTimelineYear === '1913' ||
      auditObj.auditedAtTimelineYear === '1971' ||
      (auditObj.consensusFamily === 'ENERGY_ARBITRAGED_POW' &&
        /\b(1913|1971|GOLD SPECIE|GOLD STANDARD|BRETTON WOODS)\b/i.test(
          auditObj.architecture || ''
        )));

  const extraTelemetryContext = invs
    .map((inv) => `${inv?.telemetry || ''} ${inv?.quickSummary || ''}`)
    .join(' ');
  const isAuxPowOverlay =
    !isPhysicalMetal &&
    !isFiatCurrency &&
    isAuxPowMergedMinedAsset(
      auditObj.name,
      auditObj.architecture,
      effectiveTk,
      extraTelemetryContext,
      auditObj.auditedAtTimelineYear
    );
  const archAndText = `${auditObj.name || ''} ${auditObj.architecture || ''} ${extraTelemetryContext}`.toUpperCase();
  const isPrimaryCarrier =
    PRIMARY_POW_CARRIER_TICKER_SET.has(effectiveTk) ||
    ZERO_JOULE_CARRIER_TICKER_SET.has(effectiveTk);
  const isOverlay =
    !isPhysicalMetal &&
    !isPrimaryCarrier &&
    (isAuxPowOverlay ||
      auditObj.isUpperLayerOverlayOrChannel === true ||
      isOverlayArchitectureText(
        auditObj.name,
        auditObj.architecture,
        extraTelemetryContext,
        effectiveTk,
        auditObj.auditedAtTimelineYear
      ));
  const resolvedParentTk = isOverlay
    ? resolveParentCarrierTicker(auditObj, extraTelemetryContext)
    : null;
  const overlayCurve = isOverlay
    ? computeCarrierSubordinationCurve(resolvedParentTk, {
        timelineYear: auditObj.auditedAtTimelineYear,
        fallbackConsensusFamily: auditObj.consensusFamily
      })
    : null;
  const isZeroJouleCarrierOverlay = Boolean(
    overlayCurve && !isHistoricalSpecieEra && overlayCurve.retentionFactor <= 0
  );

  if (costScore <= 0 || (isFiatCurrency && !isHistoricalSpecieEra) || isZeroJouleCarrierOverlay) {
    const zeroedInvs = invs.map((i) => ({ ...i, score: 0 }));
    const reconciledZero = reconcileClampedAuditProse(
      zeroedInvs,
      originalScores,
      auditObj.conclusion,
      originalTotal,
      0,
      'F',
      {
        ticker: effectiveTk || auditObj.ticker,
        name: auditObj.name,
        architecture: auditObj.architecture,
        certainty: auditObj.certainty,
        usesSecretTemplate: auditObj.usesSecretTemplate,
        timelineYear: auditObj.auditedAtTimelineYear,
        existingGeniusParagraphs: auditObj.geniusParagraphs
      }
    );
    return {
      ...auditObj,
      ticker: effectiveTk || auditObj.ticker,
      ...(mergedAliases.length > 0 ? { queryAliases: mergedAliases } : {}),
      ...(isPhysicalMetal
        ? { consensusFamily: 'PHYSICAL_COMMODITY' as const, isUpperLayerOverlayOrChannel: false }
        : isPrimaryCarrier
        ? { isUpperLayerOverlayOrChannel: false }
        : isFiatCurrency || isZeroJouleCarrierOverlay
        ? { consensusFamily: 'ZERO_JOULE_BFT' as const, isUpperLayerOverlayOrChannel: true }
        : isAuxPowOverlay
        ? { consensusFamily: 'ZERO_JOULE_BFT' as const, isUpperLayerOverlayOrChannel: true }
        : {}),
      invariants: reconciledZero.invariants,
      conclusion: reconciledZero.conclusion,
      ...(reconciledZero.geniusParagraphs
        ? { geniusParagraphs: reconciledZero.geniusParagraphs }
        : {}),
      totalScore: 0,
      grade: 'F'
    };
  }

  if (isHistoricalSpecieEra && sovScore > 0) {
    sovScore = 0;
    invs[0] = { ...invs[0], score: 0 };
  }

  const mentionsPremineOrPrealloc =
    /\b(PREMINE|PRE-MINE|PREMINT|PRE-MINT|PREALLOCAT|PRE-ALLOCAT|ICO|VC|VENTURE|FOUNDATION RESERVE)\b/.test(
      archAndText
    );

  const wasLegacyUnsubordinatedAuxPow =
    isAuxPowOverlay &&
    (auditObj.legacyUnsubordinatedClamp === true ||
      auditObj.isUpperLayerOverlayOrChannel !== true ||
      originalScores[1] > 0.35 ||
      originalScores[2] > 0.65 ||
      originalScores[5] > 0.18);

  if (sovScore <= 0) {
    const maxAllowedCostFloor = isHistoricalSpecieEra
      ? 0.35
      : mentionsPremineOrPrealloc
      ? isOverlay
        ? 0.15
        : 0.3
      : isOverlay
      ? 0.2
      : 0.35;
    if (costScore > maxAllowedCostFloor) {
      invs[1] = {
        ...invs[1],
        score: maxAllowedCostFloor
      };
    }
  }

  if (isAuxPowOverlay) {
    const uncappedAuxPow = hasUncappedPerpetualDilution(
      auditObj.name,
      auditObj.architecture,
      effectiveTk,
      extraTelemetryContext
    );
    if (sovScore > 0) {
      sovScore = Number(Math.min(0.75, sovScore).toFixed(2));
      invs[0] = { ...invs[0], score: sovScore };
      const maxAuxCostFloor = uncappedAuxPow ? 0.25 : 0.35;
      invs[1] = {
        ...invs[1],
        score: Number(Math.min(maxAuxCostFloor, Number(invs[1]?.score) || 0).toFixed(2))
      };
    }
    invs[2] = {
      ...invs[2],
      score: Number(Math.min(0.6, Number(invs[2]?.score) || 0).toFixed(2))
    };
    invs[3] = {
      ...invs[3],
      score: Number(Math.min(0.5, Number(invs[3]?.score) || 0).toFixed(2))
    };
    invs[4] = {
      ...invs[4],
      score: Number(Math.min(0.45, Number(invs[4]?.score) || 0).toFixed(2))
    };
    invs[5] = {
      ...invs[5],
      score: Number(Math.max(0.05, Math.min(0.18, Number(invs[5]?.score) || 0)).toFixed(2))
    };
  } else if (isOverlay && overlayCurve && !isHistoricalSpecieEra) {
    const isChannel = isOffChainChannelOverlayAsset(
      auditObj.name,
      auditObj.architecture,
      effectiveTk,
      extraTelemetryContext
    );
    const isPureInscription = isPureInscriptionTokenOverlay(
      auditObj.name,
      auditObj.architecture,
      effectiveTk,
      extraTelemetryContext
    );
    const ceilings = [...overlayCurve.invariantCeilings] as [
      number,
      number,
      number,
      number,
      number,
      number
    ];
    if (isChannel) {
      ceilings[0] = Math.min(ceilings[0], 0.75);
      ceilings[1] = Math.min(ceilings[1], 0.35);
      ceilings[2] = Math.min(ceilings[2], 0.65);
      ceilings[3] = Math.min(
        ceilings[3],
        overlayCurve.carrierConsensusFamily === 'BLOCKDAG_POW' ? 0.7 : 0.5
      );
      ceilings[4] = Math.min(ceilings[4], 0.45);
      ceilings[5] = Math.max(
        0.05,
        Math.min(
          ceilings[5],
          Number((overlayCurve.carrierScores[5] - 0.05).toFixed(2)),
          overlayCurve.carrierConsensusFamily === 'BLOCKDAG_POW' ? 0.25 : 0.18
        )
      );
    } else if (isPureInscription) {
      ceilings[1] = Math.min(ceilings[1], 0.45);
      ceilings[5] = Math.min(
        ceilings[5],
        overlayCurve.carrierConsensusFamily === 'BLOCKDAG_POW' ? 0.3 : 0.18
      );
    }

    if (sovScore > 0) {
      sovScore = Number(Math.min(ceilings[0], sovScore).toFixed(2));
      invs[0] = { ...invs[0], score: sovScore };
      invs[1] = {
        ...invs[1],
        score: Number(Math.min(ceilings[1], Number(invs[1]?.score) || 0).toFixed(2))
      };
    } else {
      invs[1] = {
        ...invs[1],
        score: Number(Math.min(ceilings[1], Number(invs[1]?.score) || 0).toFixed(2))
      };
    }
    for (let k = 2; k <= 5; k++) {
      invs[k] = {
        ...invs[k],
        score: Number(Math.min(ceilings[k], Number(invs[k]?.score) || 0).toFixed(2))
      };
    }
  }

  const exactTotal = Number(
    invs.reduce((acc, item) => acc + (Number(item.score) || 0), 0).toFixed(2)
  );
  const recalibratedGrade = deriveGradeFromTotal(
    exactTotal,
    Number(invs[1]?.score) || 0,
    sovScore
  );

  // Always synchronize embedded invariant scores, total score, and terminal compliance grade
  // in conclusion & geniusParagraphs against the deterministic harmonic bubble grade/score,
  // even when scores were already clamped during initial payload normalization.
  const reconciled = reconcileClampedAuditProse(
    invs,
    originalScores,
    auditObj.conclusion,
    originalTotal,
    exactTotal,
    recalibratedGrade,
    {
      ticker: effectiveTk || auditObj.ticker,
      name: auditObj.name,
      architecture: auditObj.architecture,
      certainty: auditObj.certainty,
      usesSecretTemplate: auditObj.usesSecretTemplate,
      timelineYear: auditObj.auditedAtTimelineYear,
      existingGeniusParagraphs: auditObj.geniusParagraphs
    }
  );

  return {
    ...auditObj,
    ticker: effectiveTk || auditObj.ticker,
    ...(mergedAliases.length > 0 ? { queryAliases: mergedAliases } : {}),
    ...(isPhysicalMetal
      ? { consensusFamily: 'PHYSICAL_COMMODITY' as const, isUpperLayerOverlayOrChannel: false }
      : isAuxPowOverlay
      ? {
          consensusFamily: (sovScore <= 0 ? 'ENERGY_ARBITRAGED_POW' : 'LINEAR_POW') as ConsensusFamily,
          isUpperLayerOverlayOrChannel: true,
          ...(wasLegacyUnsubordinatedAuxPow ? { legacyUnsubordinatedClamp: true } : {})
        }
      : isOverlay && overlayCurve?.carrierConsensusFamily === 'BLOCKDAG_POW' && exactTotal > 0
      ? {
          consensusFamily: 'BLOCKDAG_POW' as const,
          isUpperLayerOverlayOrChannel: true
        }
      : {}),
    invariants: reconciled.invariants,
    conclusion: reconciled.conclusion,
    ...(reconciled.geniusParagraphs ? { geniusParagraphs: reconciled.geniusParagraphs } : {}),
    totalScore: exactTotal,
    grade: recalibratedGrade
  };
}

function scoreCanonicalCandidatePriority(item: AuditData): number {
  let score = 0;
  if (item.consensusFamily === 'PHYSICAL_COMMODITY') score += 10_000_000_000;
  if (item.isUpperLayerOverlayOrChannel !== true) score += 1_000_000_000;
  if (item.legacyUnsubordinatedClamp === true) score -= 2_000_000_000;
  score += Math.min(999, Number(item.archiveRevision) || 0) * 1_000_000;
  const ts = Number(item.archivedAtMs) || 0;
  if (ts > 0) score += Math.floor(ts / 1000) % 1_000_000;
  if (item.lastFreshAuditAt) score += 500;
  return score;
}

export function canonicalizeAuditsCollection(
  rawMap: Record<string, AuditData>
): Record<string, AuditData> {
  const result: Record<string, AuditData> = {};
  Object.entries(rawMap || {}).forEach(([k, val]) => {
    if (!val || typeof val !== 'object' || !Array.isArray(val.invariants) || val.invariants.length < 6) {
      return;
    }
    const normalized = enforceEnergyArbitrageLawOnAudit({
      ...val,
      ticker: coerceDisplayText(val.ticker, k)
        .toUpperCase()
        .replace(/[^A-Z0-9_-]/g, '')
    });
    const canonicalKey = normalized.ticker;
    if (!canonicalKey) return;

    const existing = result[canonicalKey];
    if (!existing) {
      result[canonicalKey] = normalized;
      return;
    }

    // Merge aliases and keep the cleaner / newer Layer-1 physical or higher-revision record
    const mergedAliases = Array.from(
      new Set([
        ...(existing.queryAliases || []),
        ...(normalized.queryAliases || []),
        String(k).toUpperCase().replace(/[^A-Z0-9]/g, ''),
        canonicalKey
      ].filter(Boolean))
    ).slice(0, 20);

    const winner =
      scoreCanonicalCandidatePriority(normalized) >= scoreCanonicalCandidatePriority(existing)
        ? normalized
        : existing;

    const runnerUp = winner === normalized ? existing : normalized;
    const preservedSnapshots = mergeHistoricalSnapshots(
      winner.historicalSnapshots,
      runnerUp.historicalSnapshots
    );

    result[canonicalKey] = {
      ...winner,
      ticker: canonicalKey,
      queryAliases: mergedAliases,
      ...(preservedSnapshots && preservedSnapshots.length > 0
        ? { historicalSnapshots: preservedSnapshots }
        : {})
    };
  });

  // Cross-asset Curve-Based Carrier Subordination Law:
  // 1) AuxPoW merged-mined chains stay strictly subordinated below their parent carrier (DOGE/BEL/PEP < LTC; NMC/ELA/RSK/SYS/FB < BTC).
  // 2) Sovereign & ecosystem L2 overlays dynamically scale along their live parent carrier's grade curve: M_overlay <= η(G_carrier) * M_carrier < M_carrier.
  Object.keys(result).forEach((tk) => {
    const item = result[tk];
    if (!item || item.totalScore <= 0) return;
    if (PRIMARY_POW_CARRIER_TICKER_SET.has(tk)) return;
    if (isPhysicalMetalAuditPayload(item.name, item.architecture, item.ticker, item.consensusFamily)) {
      return;
    }

    const extraText = item.invariants
      .map((inv) => `${inv?.telemetry || ''} ${inv?.quickSummary || ''}`)
      .join(' ');
    const isAuxPow = isAuxPowMergedMinedAsset(
      item.name,
      item.architecture,
      item.ticker,
      extraText,
      item.auditedAtTimelineYear
    );
    const isOverlayItem =
      isAuxPow ||
      item.isUpperLayerOverlayOrChannel === true ||
      isOverlayArchitectureText(
        item.name,
        item.architecture,
        extraText,
        item.ticker,
        item.auditedAtTimelineYear
      );
    if (!isOverlayItem) return;

    const parentTk = resolveParentCarrierTicker(item, extraText);
    const parent = parentTk ? result[parentTk] : undefined;
    if (!parent || !Array.isArray(parent.invariants) || parent.invariants.length < 6) {
      return;
    }

    const beforeScores = item.invariants.map((inv) => Number(inv.score) || 0);
    const beforeTotal = item.totalScore;

    if (parent.totalScore <= 0 || (Number(parent.invariants[1]?.score) || 0) <= 0) {
      const zeroedInvs = item.invariants.map((inv) => ({ ...inv, score: 0 }));
      const reconciledZero = reconcileClampedAuditProse(
        zeroedInvs,
        beforeScores,
        item.conclusion,
        beforeTotal,
        0,
        'F',
        {
          ticker: item.ticker,
          name: item.name,
          architecture: item.architecture,
          certainty: item.certainty,
          usesSecretTemplate: item.usesSecretTemplate,
          timelineYear: item.auditedAtTimelineYear,
          existingGeniusParagraphs: item.geniusParagraphs
        }
      );
      result[tk] = {
        ...item,
        consensusFamily: 'ZERO_JOULE_BFT',
        isUpperLayerOverlayOrChannel: true,
        invariants: reconciledZero.invariants,
        conclusion: reconciledZero.conclusion,
        ...(reconciledZero.geniusParagraphs
          ? { geniusParagraphs: reconciledZero.geniusParagraphs }
          : {}),
        totalScore: 0,
        grade: 'F'
      };
      return;
    }

    const pScores = parent.invariants.map((inv) => Number(inv.score) || 0);
    let clampedInvs: InvariantData[];

    if (isAuxPow) {
      const uncapped = hasUncappedPerpetualDilution(
        item.name,
        item.architecture,
        item.ticker,
        extraText
      );
      clampedInvs = item.invariants.map((inv, idx) => {
        let s = Number(inv.score) || 0;
        const p = pScores[idx] ?? 1;
        if (idx === 0) {
          s = s <= 0 ? 0 : Math.min(s, Math.min(0.75, Math.max(0.1, Number((p - 0.05).toFixed(2)))));
        } else if (idx === 1) {
          s = Math.min(
            s,
            Math.min(uncapped ? 0.25 : 0.35, Math.max(0.1, Number((p - 0.15).toFixed(2))))
          );
        } else if (idx === 2) {
          s = Math.min(s, Math.min(0.6, Math.max(0.25, Number((p - 0.05).toFixed(2)))));
        } else if (idx === 3) {
          s = Math.min(s, Math.min(0.5, Math.max(0.2, Number((p - 0.05).toFixed(2)))));
        } else if (idx === 4) {
          s = Math.min(s, Math.min(0.45, Math.max(0.15, Number((p - 0.05).toFixed(2)))));
        } else if (idx === 5) {
          s = Math.min(s, Math.min(0.18, Math.max(0.05, Number((p - 0.05).toFixed(2)))));
        }
        return { ...inv, score: Number(s.toFixed(2)) };
      });
    } else {
      const liveCurve = computeCarrierSubordinationCurve(parent, {
        timelineYear: item.auditedAtTimelineYear,
        fallbackConsensusFamily: parent.consensusFamily
      });
      clampedInvs = item.invariants.map((inv, idx) => {
        const cur = Number(inv.score) || 0;
        const cap = liveCurve.invariantCeilings[idx] ?? 0.98;
        const nextScore = idx === 0 && cur <= 0 ? 0 : Number(Math.min(cur, cap).toFixed(2));
        return { ...inv, score: nextScore };
      });
    }

    const newSum = Number(
      clampedInvs.reduce((acc, inv) => acc + (Number(inv.score) || 0), 0).toFixed(2)
    );
    const newGrade = deriveGradeFromTotal(newSum, clampedInvs[1].score, clampedInvs[0].score);
    const changed = clampedInvs.some(
      (inv, idx) => Math.abs((Number(inv.score) || 0) - beforeScores[idx]) >= 0.005
    );
    if (!changed) return;

    const reconciled = reconcileClampedAuditProse(
      clampedInvs,
      beforeScores,
      item.conclusion,
      beforeTotal,
      newSum,
      newGrade,
      {
        ticker: item.ticker,
        name: item.name,
        architecture: item.architecture,
        certainty: item.certainty,
        usesSecretTemplate: item.usesSecretTemplate,
        timelineYear: item.auditedAtTimelineYear,
        existingGeniusParagraphs: item.geniusParagraphs
      }
    );

    result[tk] = {
      ...item,
      isUpperLayerOverlayOrChannel: true,
      invariants: reconciled.invariants,
      conclusion: reconciled.conclusion,
      ...(reconciled.geniusParagraphs ? { geniusParagraphs: reconciled.geniusParagraphs } : {}),
      totalScore: newSum,
      grade: newGrade
    };
  });

  return result;
}

export interface SinglePhysicsFlags {
  hasGenesisPremineOrVcOrIco?: boolean;
  hasProtocolDevTaxOrKillSwitch?: boolean;
  carrierLayerOneVelocityCap?: number;
}

export function clampSingleInvariantByPhysics(
  targetAudit: AuditData,
  invIdx: number,
  rawProposedScore: number,
  flags: SinglePhysicsFlags = {}
): number {
  let proposed = Math.max(0, Math.min(1, Number(rawProposedScore) || 0));
  const currentCostFloor = Number(targetAudit?.invariants?.[1]?.score) || 0;
  const currentSovereignty = Number(targetAudit?.invariants?.[0]?.score ?? 1);

  if (invIdx !== 1 && currentCostFloor <= 0) {
    return 0;
  }
  if (invIdx === 1 && proposed <= 0) {
    return 0;
  }

  const fam =
    invIdx === 1 && currentCostFloor <= 0 && proposed > 0
      ? 'LINEAR_POW'
      : targetAudit?.consensusFamily || 'LINEAR_POW';

  const isPhysicalMetal = isPhysicalMetalAuditPayload(
    targetAudit?.name,
    targetAudit?.architecture,
    targetAudit?.ticker,
    fam
  );
  const isFiatPayload =
    !isPhysicalMetal &&
    isFiatCurrencyAuditPayload(targetAudit?.name, targetAudit?.architecture, targetAudit?.ticker);
  const isHistoricalSpecieTarget =
    isFiatPayload &&
    (targetAudit?.auditedAtTimelineYear === '1913' ||
      targetAudit?.auditedAtTimelineYear === '1971' ||
      (targetAudit?.consensusFamily === 'ENERGY_ARBITRAGED_POW' &&
        /\b(1913|1971|GOLD SPECIE|GOLD STANDARD|BRETTON WOODS)\b/i.test(
          targetAudit?.architecture || ''
        )));
  if (isFiatPayload && !isHistoricalSpecieTarget) {
    return 0;
  }
  if (isHistoricalSpecieTarget && invIdx === 0) {
    return 0;
  }
  const extraInvContext = Array.isArray(targetAudit?.invariants)
    ? targetAudit.invariants.map((i) => `${i?.telemetry || ''} ${i?.quickSummary || ''}`).join(' ')
    : '';
  const isAuxPowOverlay =
    !isPhysicalMetal &&
    !isFiatPayload &&
    isAuxPowMergedMinedAsset(
      targetAudit?.name,
      targetAudit?.architecture,
      targetAudit?.ticker,
      extraInvContext,
      targetAudit?.auditedAtTimelineYear
    );
  const canonicalTargetTk = resolveCanonicalAssetTicker(
    String(targetAudit?.ticker || '')
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, '')
  );
  const isPrimaryCarrier = PRIMARY_POW_CARRIER_TICKER_SET.has(canonicalTargetTk);
  const isOverlay =
    !isPhysicalMetal &&
    !isPrimaryCarrier &&
    (isAuxPowOverlay ||
      targetAudit?.isUpperLayerOverlayOrChannel === true ||
      isOverlayArchitectureText(
        targetAudit?.name,
        targetAudit?.architecture,
        extraInvContext,
        targetAudit?.ticker,
        targetAudit?.auditedAtTimelineYear
      ));
  const hasPremineOrPrealloc = flags.hasGenesisPremineOrVcOrIco === true;
  const hasDevTaxOrKillSwitch = flags.hasProtocolDevTaxOrKillSwitch === true;
  const isSovereigntyCompromised =
    currentSovereignty <= 0 || hasPremineOrPrealloc || hasDevTaxOrKillSwitch;

  const parentTk = isOverlay ? resolveParentCarrierTicker(targetAudit, extraInvContext) : null;
  const overlayCurve = isOverlay
    ? computeCarrierSubordinationCurve(parentTk, {
        timelineYear: targetAudit?.auditedAtTimelineYear,
        carrierLayerOneVelocityCap: flags.carrierLayerOneVelocityCap,
        fallbackConsensusFamily: fam
      })
    : null;

  if (isOverlay && overlayCurve && !isHistoricalSpecieTarget && overlayCurve.retentionFactor <= 0) {
    return 0;
  }

  const isChannelOverlay =
    isOverlay &&
    isOffChainChannelOverlayAsset(
      targetAudit?.name,
      targetAudit?.architecture,
      targetAudit?.ticker,
      extraInvContext
    );
  const isPureInscription =
    isOverlay &&
    isPureInscriptionTokenOverlay(
      targetAudit?.name,
      targetAudit?.architecture,
      targetAudit?.ticker,
      extraInvContext
    );

  if (invIdx === 0) {
    if (hasPremineOrPrealloc || hasDevTaxOrKillSwitch) {
      return 0;
    }
    if (isAuxPowOverlay || isChannelOverlay) {
      proposed = Math.min(0.75, proposed);
    }
    if (isOverlay && overlayCurve) {
      proposed = Math.min(overlayCurve.invariantCeilings[0], proposed);
    }
  } else if (invIdx === 1) {
    if (hasPremineOrPrealloc) {
      proposed = Math.min(isOverlay ? 0.15 : 0.3, proposed);
    } else if (isSovereigntyCompromised) {
      proposed = Math.min(isOverlay ? 0.2 : 0.35, proposed);
    } else if (isAuxPowOverlay) {
      const uncapped = hasUncappedPerpetualDilution(
        targetAudit?.name,
        targetAudit?.architecture,
        targetAudit?.ticker,
        extraInvContext
      );
      proposed = Math.min(uncapped ? 0.25 : 0.35, proposed);
    } else if (isChannelOverlay) {
      proposed = Math.min(0.35, proposed);
    } else if (isPureInscription) {
      proposed = Math.min(0.45, proposed);
    }
    if (isOverlay && overlayCurve) {
      proposed = Math.min(overlayCurve.invariantCeilings[1], proposed);
    }
    if (fam === 'PHYSICAL_COMMODITY') proposed = Math.min(0.95, proposed);
  } else if (invIdx === 2) {
    if (isAuxPowOverlay) proposed = Math.min(0.6, proposed);
    if (isChannelOverlay) proposed = Math.min(0.65, proposed);
    if (isOverlay && overlayCurve) {
      proposed = Math.min(overlayCurve.invariantCeilings[2], proposed);
    }
    if (fam === 'PHYSICAL_COMMODITY') proposed = Math.min(0.92, proposed);
  } else if (invIdx === 3) {
    if (isAuxPowOverlay) proposed = Math.min(0.5, proposed);
    if (isChannelOverlay) {
      proposed = Math.min(
        overlayCurve?.carrierConsensusFamily === 'BLOCKDAG_POW' ? 0.7 : 0.5,
        proposed
      );
    }
    if (isOverlay && overlayCurve) {
      proposed = Math.min(overlayCurve.invariantCeilings[3], proposed);
    } else if (fam === 'LINEAR_POW' && !isOverlay) {
      proposed = Math.min(0.75, proposed);
    }
    if (fam === 'PHYSICAL_COMMODITY') proposed = Math.max(0.45, Math.min(0.7, proposed));
  } else if (invIdx === 4) {
    if (isAuxPowOverlay || isChannelOverlay) proposed = Math.min(0.45, proposed);
    if (isOverlay && overlayCurve) {
      proposed = Math.min(overlayCurve.invariantCeilings[4], proposed);
    } else if (fam === 'LINEAR_POW' && !isOverlay) {
      proposed = Math.min(0.9, proposed);
    }
    if (fam === 'PHYSICAL_COMMODITY') proposed = Math.min(0.65, proposed);
  } else if (invIdx === 5) {
    if (isAuxPowOverlay) {
      const rawCap = Number(flags.carrierLayerOneVelocityCap);
      const defaultCap = parentTk === 'LTC' ? 0.35 : 0.2;
      const carrierCap = Number.isFinite(rawCap) && rawCap > 0 ? Math.min(0.45, rawCap) : defaultCap;
      const maxAuxVel = Math.min(
        0.18,
        Math.max(0.05, Number((carrierCap - 0.05).toFixed(2)))
      );
      proposed = Math.max(0.05, Math.min(maxAuxVel, proposed));
    } else if (isChannelOverlay && overlayCurve) {
      const rawCap = Number(flags.carrierLayerOneVelocityCap);
      const carrierVel =
        Number.isFinite(rawCap) && rawCap > 0 ? rawCap : overlayCurve.carrierScores[5];
      const maxChanVel = Math.min(
        overlayCurve.invariantCeilings[5],
        overlayCurve.carrierConsensusFamily === 'BLOCKDAG_POW' ? 0.25 : 0.18,
        Math.max(0.05, Number((carrierVel - 0.05).toFixed(2)))
      );
      proposed = Math.max(0.05, Math.min(maxChanVel, proposed));
    } else if (isOverlay && overlayCurve) {
      let maxVel = overlayCurve.invariantCeilings[5];
      if (isPureInscription) {
        maxVel = Math.min(
          maxVel,
          overlayCurve.carrierConsensusFamily === 'BLOCKDAG_POW' ? 0.3 : 0.18
        );
      }
      const rawCap = Number(flags.carrierLayerOneVelocityCap);
      if (Number.isFinite(rawCap) && rawCap > 0 && rawCap < overlayCurve.carrierScores[5]) {
        maxVel = Math.min(maxVel, Math.max(0.05, Number((rawCap - 0.02).toFixed(2))));
      }
      proposed = Math.max(0.05, Math.min(maxVel, proposed));
    } else if (fam === 'LINEAR_POW' && !isOverlay) {
      proposed = Math.max(0.15, Math.min(0.45, proposed));
    } else if (fam === 'PHYSICAL_COMMODITY') {
      proposed = Math.max(0.03, Math.min(0.1, proposed));
    }
  }

  return Number(proposed.toFixed(2));
}

export function isResponseTextTruncated(text: unknown): boolean {
  const trimmed = String(text || '').trim();
  if (!trimmed || trimmed.length < 24) return true;
  return !/[.!?…][)"'\]”’*`]*$/.test(trimmed);
}

export function safeParseAuditJson<T = Record<string, unknown>>(
  rawText: string,
  options: { strictComplete?: boolean } = {}
): T {
  const { strictComplete = false } = options;
  if (!rawText || typeof rawText !== 'string') {
    throw new Error('Empty AI audit payload returned.');
  }
  const cleaned = rawText
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();

  try {
    return JSON.parse(cleaned) as T;
  } catch {
    const firstBrace = cleaned.indexOf('{');
    const lastBrace = cleaned.lastIndexOf('}');
    if (firstBrace !== -1 && lastBrace > firstBrace) {
      const candidate = cleaned.slice(firstBrace, lastBrace + 1);
      try {
        return JSON.parse(candidate) as T;
      } catch {
        // Continue to bracket auto-repair if allowed
      }
    }

    if (strictComplete) {
      throw new Error('Truncated JSON payload returned by audit engine.');
    }

    if (firstBrace !== -1) {
      let repaired = cleaned.slice(firstBrace);
      const quoteCount = (repaired.match(/(?<!\\)"/g) || []).length;
      if (quoteCount % 2 !== 0) repaired += '"';
      const stack: string[] = [];
      let inStr = false;
      for (let i = 0; i < repaired.length; i++) {
        const ch = repaired[i];
        const prev = i > 0 ? repaired[i - 1] : '';
        if (ch === '"' && prev !== '\\') inStr = !inStr;
        if (!inStr) {
          if (ch === '{') stack.push('}');
          else if (ch === '[') stack.push(']');
          else if ((ch === '}' || ch === ']') && stack.length > 0) stack.pop();
        }
      }
      while (stack.length > 0) {
        repaired += stack.pop();
      }
      return JSON.parse(repaired) as T;
    }

    throw new Error('Malformed JSON returned by audit engine.');
  }
}

export function sortAuditTickersByGrade(auditsMap: Record<string, AuditData>): string[] {
  return Object.keys(auditsMap).sort((keyA, keyB) => {
    const a = auditsMap[keyA];
    const b = auditsMap[keyB];
    const rankA = GRADE_RANK[String(a?.grade || 'F').toUpperCase()] ?? 99;
    const rankB = GRADE_RANK[String(b?.grade || 'F').toUpperCase()] ?? 99;
    if (rankA !== rankB) return rankA - rankB;

    const scoreA = Number(a?.totalScore) || 0;
    const scoreB = Number(b?.totalScore) || 0;
    if (Math.abs(scoreB - scoreA) > 0.001) return scoreB - scoreA;

    const quickIdxA = QUICK_TICKERS.indexOf(keyA);
    const quickIdxB = QUICK_TICKERS.indexOf(keyB);
    if (quickIdxA !== -1 && quickIdxB !== -1) return quickIdxA - quickIdxB;
    if (quickIdxA !== -1) return -1;
    if (quickIdxB !== -1) return 1;
    return keyA.localeCompare(keyB);
  });
}

export function inspectStreamedAuditProgress(streamText: string): StreamProgressState {
  const completedColors: Record<number, string> = {};
  const completedScores: Record<number, number> = {};
  let completedCount = 0;

  const scoreMatches = [...streamText.matchAll(/"score"\s*:\s*(-?\d+(?:\.\d+)?)/g)].map((m) =>
    Math.max(0, Math.min(1, Number(m[1]) || 0))
  );

  for (let i = 0; i < 6; i++) {
    const idRegex = new RegExp(`"id"\\s*:\\s*"0?${i + 1}"`);
    const idMatch = idRegex.exec(streamText);
    if (!idMatch) break;

    const sliceFromId = streamText.slice(idMatch.index);
    const nextIdRegex = new RegExp(`"id"\\s*:\\s*"0?${i + 2}"`);
    const nextMatch = i < 5 ? nextIdRegex.exec(sliceFromId.slice(10)) : null;
    const blockSlice = nextMatch ? sliceFromId.slice(0, nextMatch.index + 10) : sliceFromId;

    const hasDashSeparator =
      /-\s*"\s*,\s*"receipts"/.test(blockSlice) ||
      /"\s*-\s*"\s*\]/.test(blockSlice) ||
      /"receipts"\s*:\s*\[[^\]]*\]/.test(blockSlice) ||
      Boolean(nextMatch);

    const localScoreMatch = /"score"\s*:\s*(-?\d+(?:\.\d+)?)/.exec(blockSlice);
    const resolvedScore = localScoreMatch
      ? Math.max(0, Math.min(1, Number(localScoreMatch[1]) || 0))
      : scoreMatches[i];

    if (hasDashSeparator && resolvedScore !== undefined) {
      completedScores[i] = resolvedScore;
      completedColors[i] = getScoreStyle(resolvedScore).color;
      completedCount = i + 1;
    } else {
      break;
    }
  }

  return {
    completedCount,
    completedColors,
    completedScores
  };
}

export interface RawGeminiAuditPayload {
  ticker?: string;
  name?: string;
  consensusFamily?: string;
  isUpperLayerOverlayOrChannel?: boolean;
  carrierLayerOneVelocityCap?: number;
  hasGenesisPremineOrVcOrIco?: boolean;
  hasProtocolDevTaxOrKillSwitch?: boolean;
  architecture?: string;
  grade?: string;
  totalScore?: number;
  certainty?: string;
  conclusion?: string;
  invariants?: Array<{
    id?: string;
    shortName?: string;
    title?: string;
    telemetry?: string;
    score?: number;
    quickSummary?: string;
    paragraph?: string;
    geniusParagraph?: string;
    receipts?: string[];
  }>;
}

export function isValidCompleteAuditPayload(parsed: RawGeminiAuditPayload | null | undefined): boolean {
  return Boolean(
    parsed &&
      Array.isArray(parsed.invariants) &&
      parsed.invariants.length === 6 &&
      parsed.invariants.every(
        (inv) =>
          inv &&
          Number.isFinite(Number(inv.score)) &&
          String(inv.paragraph || '').trim().length >= 80 &&
          String(inv.geniusParagraph || '').trim().length >= 320
      )
  );
}

const OVERLAY_POSITIVE_REGEX =
  /\b(KRC-20|KCC-20|BRC-20|ERC-20|ERC20|BEP-20|TRC-20|SPL-20|SRC-20|ARC-20|SPL TOKEN|SOLANA SPL|RUNES|ORDINALS|TAPROOT ASSET|LIGHTNING|STATE CHANNEL|PAYMENT CHANNEL|PAYMENT-CHANNEL|HTLC|PTLC|ZK-ROLLUP|ZK ROLLUP|ZKEVM|ZK-EVM|OPTIMISTIC ROLLUP|BASED ROLLUP|VALIDIUM|OPTIMIUM|ROLLUP|SIDECHAIN|LAYER-2|LAYER 2|L2|PARACHAIN|APPCHAIN|SUBNET TOKEN|OVERLAY|STABLECOIN|WRAPPED TOKEN|WRAPPED BITCOIN|LIQUID STAKING|RESTAKING|GOVERNANCE TOKEN|UTILITY TOKEN|MEMECOIN|MEME COIN|DEFI PROTOCOL|AUTOMATED MARKET MAKER|DEX|AMM|LENDING PROTOCOL|ORACLE NETWORK|CROSS-CHAIN BRIDGE|BRIDGE TOKEN|FIAT|FIAT CURRENCY|CENTRAL BANK|LEGAL TENDER|FRACTIONAL RESERVE|FEDERAL RESERVE|SOVEREIGN DEBT OVERLAY|FIAT OVERLAY)\b/;

const L1_HOST_MENTIONING_L2_REGEX =
  /\b(CENTRALIZED L2|FOR L2|FOR ROLLUPS|FOR PARACHAIN|SUPPORTING L2|HOSTING L2|L2 SEQUENCERS|L2 ROLLUPS|DATA AVAILABILITY[^,;()]*\b(ROLLUP|L2)\b|RELAY CHAIN[^,;()]*\bPARACHAIN\b|(?:LAYER-1|LAYER 1|\bL1\b)[^,;()]*(?:WITH|HOSTING|SUPPORTING)\s+(?:L2|ROLLUP|CHANNEL))\b/;

const EXPLICIT_OVERLAY_IDENTITY_REGEX =
  /\b(KRC-20|KCC-20|BRC-20|ERC-20|ERC20|BEP-20|TRC-20|SPL-20|SRC-20|ARC-20|SPL TOKEN|SOLANA SPL|LIGHTNING|PAYMENT-CHANNEL|PAYMENT CHANNEL|STATE CHANNEL|HTLC|PTLC|ZK-ROLLUP|ZK ROLLUP|ZKEVM|ZK-EVM|OPTIMISTIC ROLLUP|BASED ROLLUP|VALIDIUM|OPTIMIUM|SIDECHAIN|L1-SEQUENCED|OVER [A-Z0-9-]+ L1|ANCHORED TO [A-Z0-9-]+ L1|STABLECOIN|WRAPPED TOKEN|WRAPPED BITCOIN|LIQUID STAKING|RESTAKING|GOVERNANCE TOKEN|UTILITY TOKEN|MEMECOIN|MEME COIN|DEFI PROTOCOL|LENDING PROTOCOL|ORACLE NETWORK|CROSS-CHAIN BRIDGE|BRIDGE TOKEN|FIAT CURRENCY|CENTRAL BANK|LEGAL TENDER|FRACTIONAL RESERVE|FEDERAL RESERVE|SOVEREIGN DEBT OVERLAY|FIAT OVERLAY)\b/;

export const FIAT_CURRENCY_TICKER_SET = new Set<string>([
  'USD', 'EUR', 'GBP', 'JPY', 'CHF', 'CNY', 'CNH', 'RMB',
  'CAD', 'AUD', 'NZD', 'INR', 'BRL', 'MXN', 'KRW', 'SGD',
  'HKD', 'TRY', 'ARS', 'RUB', 'ZAR', 'SEK', 'NOK', 'DKK',
  'PLN', 'THB', 'IDR', 'SAR', 'AED', 'ILS', 'TWD', 'PHP',
  'VND', 'EGP', 'NGN', 'PKR', 'CZK', 'HUF', 'CLP', 'COP',
  'PEN', 'VES', 'VEF', 'ZWD', 'ZWL', 'LBP', 'UAH', 'KES',
  'IRR', 'XDR', 'FIAT'
]);

const EXPLICIT_CRYPTO_NON_FIAT_REGEX =
  /\b(STABLECOIN|ERC-20|ERC20|SPL TOKEN|BEP-20|TRC-20|USDC|USD COIN|USDT|TETHER USD|USDE|FDUSD|TUSD|PYUSD|DAI|FRAX|EURC|PAXG|XAUT|SOLANA|PROOF OF STAKE|PROOF-OF-STAKE|SMART CONTRACT)\b/;

const FIAT_NAME_OR_ARCH_REGEX =
  /\b(FIAT CURRENCY|FIAT LEDGER|FIAT MONEY|FIAT OVERLAY|CENTRAL BANK|LEGAL TENDER|FRACTIONAL RESERVE|FEDERAL RESERVE|EUROPEAN CENTRAL BANK|BANK OF JAPAN|BANK OF ENGLAND|PEOPLE'?S BANK OF CHINA|SWISS NATIONAL BANK|RESERVE BANK|FEDWIRE|CHIPS|TARGET2|SOVEREIGN FIAT|US DOLLAR|U\.S\. DOLLAR|UNITED STATES DOLLAR|BRITISH POUND|POUND STERLING|JAPANESE YEN|SWISS FRANC|CHINESE YUAN|RENMINBI|CANADIAN DOLLAR|AUSTRALIAN DOLLAR|INDIAN RUPEE|TURKISH LIRA|ARGENTINE PESO|RUSSIAN RUBLE|BRAZILIAN REAL|MEXICAN PESO|NIGERIAN NAIRA|SOUTH AFRICAN RAND)\b/;

export function isFiatCurrencyAuditPayload(
  name?: string,
  architecture?: string,
  ticker?: string,
  extraQuery?: string
): boolean {
  const cleanTicker = String(ticker || '')
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '');
  const cleanQuery = String(extraQuery || '')
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '');
  const canonicalTk = resolveCanonicalAssetTicker(cleanTicker);
  const canonicalQuery = resolveCanonicalAssetTicker(cleanQuery);

  if (
    FIAT_CURRENCY_TICKER_SET.has(cleanTicker) ||
    FIAT_CURRENCY_TICKER_SET.has(canonicalTk) ||
    FIAT_CURRENCY_TICKER_SET.has(cleanQuery) ||
    FIAT_CURRENCY_TICKER_SET.has(canonicalQuery)
  ) {
    return true;
  }

  const combined = `${name || ''} ${architecture || ''} ${extraQuery || ''}`.toUpperCase().trim();
  if (!combined) return false;
  if (EXPLICIT_CRYPTO_NON_FIAT_REGEX.test(combined)) {
    return false;
  }
  return FIAT_NAME_OR_ARCH_REGEX.test(combined);
}

const RAW_METAL_TICKER_SET = new Set<string>([
  'GOLD', 'AU', 'XAU', 'BULLION',
  'SILVER', 'AG', 'XAG',
  'COPPER', 'CU', 'XCU',
  'PLATINUM', 'PT', 'XPT',
  'PALLADIUM', 'PD', 'XPD',
  'RHODIUM', 'RH',
  'TITANIUM', 'TI',
  'TUNGSTEN', 'WOLFRAM',
  'URANIUM', 'U3O8', 'YELLOWCAKE',
  'NICKEL', 'NI',
  'ALUMINUM', 'ALUMINIUM', 'AL',
  'IRON', 'FE', 'STEEL',
  'ZINC', 'ZN',
  'TIN', 'SN',
  'LEAD', 'PB',
  'COBALT', 'CO',
  'LITHIUM', 'LI',
  'IRIDIUM', 'IR',
  'OSMIUM', 'OS',
  'RUTHENIUM', 'RU',
  'CHROMIUM', 'CR',
  'MERCURY', 'HG',
  'GALLIUM', 'GA',
  'MOLYBDENUM', 'MO',
  'TANTALUM', 'TA',
  'BISMUTH', 'BI',
  'ANTIMONY', 'SB',
  'MAGNESIUM', 'MG',
  'MANGANESE', 'MN',
  'INDIUM', 'VANADIUM', 'RAREEARTH'
]);

const METAL_NAME_REGEX =
  /\b(GOLD|SILVER|COPPER|PLATINUM|PALLADIUM|RHODIUM|TITANIUM|TUNGSTEN|URANIUM|NICKEL|ALUMINUM|ALUMINIUM|IRON|STEEL|ZINC|TIN|LEAD|COBALT|LITHIUM|IRIDIUM|OSMIUM|RUTHENIUM|CHROMIUM|MERCURY|GALLIUM|INDIUM|MOLYBDENUM|TANTALUM|BISMUTH|ANTIMONY|MAGNESIUM|MANGANESE|VANADIUM|BULLION|PHYSICAL\s+METAL|PHYSICAL\s+COMMODITY|ELEMENTAL\s+[A-Z]+)\b/;

const EXPLICIT_TOKENIZED_COMMODITY_REGEX =
  /\b(PAXG|XAUT|WBTC|ERC-20|ERC20|SPL TOKEN|BEP-20|TOKENIZED\s+(GOLD|SILVER|COPPER|PLATINUM|PALLADIUM|METAL|COMMODITY)|WRAPPED\s+(GOLD|SILVER|COPPER|PLATINUM|PALLADIUM|METAL)|STABLECOIN|ETF|ETN)\b/;

export function isPhysicalMetalAuditPayload(
  name?: string,
  architecture?: string,
  ticker?: string,
  consensusFamily?: string,
  extraQuery?: string
): boolean {
  const cleanTicker = String(ticker || '')
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '');
  const cleanQuery = String(extraQuery || '')
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '');
  const nameAndTicker = `${cleanTicker} ${String(name || '').toUpperCase()}`.trim();

  if (cleanTicker === 'PAXG' || cleanTicker === 'XAUT') {
    return false;
  }

  // Raw periodic-table / commodity tickers (e.g. CU, XCU, XAU, XAG, PT, XPT, PD, XPD, TI, RH, LI, NI, FE)
  // always represent primary Layer-1 physical elements, even if an earlier cached doc had legacy overlay phrasing.
  if (RAW_METAL_TICKER_SET.has(cleanTicker) || RAW_METAL_TICKER_SET.has(cleanQuery)) {
    return true;
  }

  if (EXPLICIT_TOKENIZED_COMMODITY_REGEX.test(nameAndTicker)) {
    return false;
  }

  if (consensusFamily === 'PHYSICAL_COMMODITY') {
    return true;
  }

  if (METAL_NAME_REGEX.test(nameAndTicker)) {
    return true;
  }

  const archText = String(architecture || '').toUpperCase();
  if (
    /\bPHYSICAL\s+(COMMODITY|METAL|ELEMENT|BULLION|BULLION\s+SUBSTRATE)\b/.test(archText) &&
    !EXPLICIT_TOKENIZED_COMMODITY_REGEX.test(nameAndTicker)
  ) {
    return true;
  }

  return false;
}

export const PRIMARY_POW_CARRIER_TICKER_SET = new Set<string>([
  'KAS',
  'BTC',
  'LTC',
  'XMR',
  'BCH',
  'ZEC',
  'ETC',
  'ERG',
  'RVN',
  'DGB',
  'DASH',
  'BSV',
  'XEC',
  'ALPH',
  'CKB',
  'KDA',
  'DNX',
  'RXD',
  'NEXA',
  'ZANO',
  'GRIN',
  'BEAM',
  'ZEN',
  'FLUX',
  'CFX',
  'QUAI',
  'AR',
  'QRL',
  'QTC'
]);

export const KNOWN_AUXPOW_AUXILIARY_TICKERS = new Set<string>([
  'DOGE',
  'NMC',
  'ELA',
  'RSK',
  'RBTC',
  'SYS',
  'FB',
  'BEL',
  'BELLS',
  'PEP',
  'PEPECOIN',
  'LKY',
  'JKC',
  'VCASH',
  'UNO',
  'VIA',
  'TRC'
]);

const AUXPOW_AUXILIARY_PHRASE_REGEX =
  /\b(AUXPOW|AUX-POW|AUXILIARY PROOF-OF-WORK|AUXILIARY POW|CAUXPOW|BLOCK_VERSION_AUXPOW|MERGE-MINED WITH|MERGED-MINED WITH|MERGED MINING WITH|MERGE MINED WITH|MERGE-MINED ON|MERGED-MINED ON|MERGE-MINED ATOP|SCRYPT AUXPOW|SHA-?256D?\s+AUXPOW)\b/;

const AUXPOW_PARENT_HOST_PHRASE_REGEX =
  /\b(HOSTING AUXPOW|ANCHORING AUXPOW|PARENT CHAIN FOR|PARENT CARRIER FOR|COUPLED TO DOGECOIN AUXPOW)\b/;

export function isAuxPowMergedMinedAsset(
  name?: string,
  architecture?: string,
  ticker?: string,
  extraText?: string,
  timelineYear?: string
): boolean {
  if (isPhysicalMetalAuditPayload(name, architecture, ticker, undefined, extraText)) {
    return false;
  }
  if (isFiatCurrencyAuditPayload(name, architecture, ticker, extraText)) {
    return false;
  }

  const rawTk = String(ticker || '')
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '');
  const canonicalTk = rawTk ? resolveCanonicalAssetTicker(rawTk) : '';
  const effectiveTk = canonicalTk || rawTk;

  if (PRIMARY_POW_CARRIER_TICKER_SET.has(effectiveTk) || PRIMARY_POW_CARRIER_TICKER_SET.has(rawTk)) {
    return false;
  }

  const numericYear =
    timelineYear && /^\d{4}$/.test(String(timelineYear).trim())
      ? Number(String(timelineYear).trim())
      : undefined;

  // Dogecoin launched Dec 6, 2013 as standalone Scrypt PoW and activated AuxPoW at Block 371,337 (Sep 2014).
  if (effectiveTk === 'DOGE' && numericYear !== undefined && numericYear <= 2013) {
    return false;
  }

  if (
    KNOWN_AUXPOW_AUXILIARY_TICKERS.has(effectiveTk) ||
    KNOWN_AUXPOW_AUXILIARY_TICKERS.has(rawTk)
  ) {
    return true;
  }

  const combined = `${name || ''} ${architecture || ''} ${extraText || ''}`.toUpperCase().trim();
  if (!combined) return false;
  if (AUXPOW_PARENT_HOST_PHRASE_REGEX.test(combined)) return false;
  return AUXPOW_AUXILIARY_PHRASE_REGEX.test(combined);
}

export function hasUncappedPerpetualDilution(
  nameOrAudit?:
    | string
    | Pick<AuditData, 'ticker' | 'name' | 'architecture'>
    | null,
  architecture?: string,
  ticker?: string,
  extraText?: string
): boolean {
  const isObj = nameOrAudit !== null && typeof nameOrAudit === 'object';
  const name = isObj ? nameOrAudit.name : nameOrAudit;
  const arch = isObj ? nameOrAudit.architecture : architecture;
  const tkInput = isObj ? nameOrAudit.ticker : ticker;
  const rawTk = String(tkInput || '')
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '');
  const canonicalTk = rawTk ? resolveCanonicalAssetTicker(rawTk) : '';
  if (canonicalTk === 'DOGE' || canonicalTk === 'PEP' || canonicalTk === 'BEL') {
    return true;
  }
  const combined = `${name || ''} ${arch || ''} ${extraText || ''}`.toUpperCase();
  return /\b(UNCAPPED|NO SUPPLY CAP|NO HARD CAP|INFINITE SUPPLY|PERPETUAL INFLATION|PERPETUAL LINEAR|10,?000 DOGE|14\.4M DOGE|5\.?2\d*B\/YR|5B\/YR|NO HALVING|ZERO HALVING)\b/.test(
    combined
  );
}

export const ZERO_JOULE_CARRIER_TICKER_SET = new Set<string>([
  'ETH',
  'SOL',
  'ADA',
  'AVAX',
  'SUI',
  'TON',
  'NEAR',
  'TRX',
  'BNB',
  'DOT',
  'ATOM',
  'TIA',
  'APT',
  'SEI',
  'ALGO',
  'XLM',
  'XRP',
  'HBAR',
  'FTM',
  'ICP',
  'INJ',
  'XTZ',
  'EOS'
]);

const KNOWN_ETH_ECOSYSTEM_OVERLAY_TICKERS = new Set<string>([
  'ARB',
  'OP',
  'BASE',
  'POL',
  'MATIC',
  'STRK',
  'ZK',
  'MNT',
  'IMX',
  'SCR',
  'LINEA',
  'BLAST',
  'METIS',
  'MANTA',
  'TAIKO',
  'MODE',
  'BOBA',
  'LRC',
  'STETH',
  'WETH',
  'CBETH',
  'RETH',
  'WEETH',
  'UNI',
  'AAVE',
  'MKR',
  'SKY',
  'CRV',
  'COMP',
  'SNX',
  'LDO',
  'RPL',
  'EIGEN',
  'ETHFI',
  'ENA',
  'SHIB',
  'PEPE',
  'ENS',
  'LINK',
  'ONDO',
  'PENDLE',
  'MORPHO'
]);

const KNOWN_SOL_ECOSYSTEM_OVERLAY_TICKERS = new Set<string>([
  'JUP',
  'RAY',
  'ORCA',
  'JTO',
  'PYTH',
  'BONK',
  'WIF',
  'PENGU',
  'TRUMP',
  'RNDR',
  'RENDER'
]);

const KASPA_CARRIER_SIGNAL_REGEX =
  /\b(KASPA|KAS|KRC-20|KCC-20|GHOSTDAG|DAGKNIGHT|KASPAD|RUSTY-KASPA|VIADUCT|SILVERSCRIPT|TOCCATA|VPROGS?|CRESCENDO|KHV|KHEAVYHASH)\b/;

export function resolveParentCarrierTicker(
  audit: Pick<AuditData, 'ticker' | 'name' | 'architecture'> | null | undefined,
  extraText?: string
): string | null {
  if (!audit) return null;
  const rawTk = String(audit.ticker || '')
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '');
  const tk = rawTk ? resolveCanonicalAssetTicker(rawTk) : '';
  if (['DOGE', 'BEL', 'BELLS', 'PEP', 'PEPECOIN', 'LKY', 'JKC', 'VIA'].includes(tk)) {
    return 'LTC';
  }
  if (
    [
      'NMC',
      'ELA',
      'RSK',
      'RBTC',
      'SYS',
      'FB',
      'UNO',
      'TRC',
      'VCASH',
      'LN',
      'STX',
      'ORDI',
      'SATS',
      'WBTC',
      'CBBTC',
      'TBTC',
      'MERL',
      'BOB'
    ].includes(tk)
  ) {
    return 'BTC';
  }
  if (['GEEK', 'IGRA', 'ZKAS', 'NACHO', 'KASPY', 'KANGO', 'ZEAL'].includes(tk)) {
    return 'KAS';
  }
  if (KNOWN_ETH_ECOSYSTEM_OVERLAY_TICKERS.has(tk)) {
    return 'ETH';
  }
  if (KNOWN_SOL_ECOSYSTEM_OVERLAY_TICKERS.has(tk)) {
    return 'SOL';
  }

  const arch = `${audit.name || ''} ${audit.architecture || ''} ${extraText || ''}`.toUpperCase();
  if (KASPA_CARRIER_SIGNAL_REGEX.test(arch)) return 'KAS';
  if (/\b(LITECOIN|SCRYPT)\b/.test(arch)) return 'LTC';
  if (/\b(BITCOIN\s+CASH|BCHN|CASHTOKENS|\bBCH\b)\b/.test(arch)) return 'BCH';
  if (/\b(MONERO|RANDOMX|\bXMR\b)\b/.test(arch)) return 'XMR';
  if (/\b(ZCASH|EQUIHASH|\bZEC\b)\b/.test(arch)) return 'ZEC';
  if (/\b(ETHEREUM\s+CLASSIC|ETCHASH|\bETC\b)\b/.test(arch)) return 'ETC';
  if (/\b(ERGO|AUTOLYKOS|\bERG\b)\b/.test(arch)) return 'ERG';
  if (/\b(ALEPHIUM|\bALPH\b)\b/.test(arch)) return 'ALPH';
  if (/\b(NERVOS|\bCKB\b)\b/.test(arch)) return 'CKB';
  if (/\b(KADENA|\bKDA\b)\b/.test(arch)) return 'KDA';
  if (/\b(RAVENCOIN|KAWPOW|\bRVN\b)\b/.test(arch)) return 'RVN';
  if (/\b(BITCOIN|SHA-?256D?|BRC-20|SRC-20|ARC-20|RUNES|TAPROOT\s+ASSET|BOLT-?11|\bBTC\b)\b/.test(arch)) {
    return 'BTC';
  }
  if (/\b(SOLANA|SPL\s+TOKEN|SPL-20|SVM\s+ROLLUP)\b/.test(arch)) return 'SOL';
  if (
    /\b(ETHEREUM(?!\s+CLASSIC)|ERC-?20|ERC20|EIP-4844|BEACON\s+CHAIN|ARBITRUM|OPTIMISM|OP\s+STACK|STARKNET|ZKSYNC|POLYGON)\b/.test(
      arch
    )
  ) {
    return 'ETH';
  }
  if (/\b(BNB\s+CHAIN|BEP-20|BINANCE\s+SMART\s+CHAIN)\b/.test(arch)) return 'BNB';
  if (/\b(TRON|TRC-20)\b/.test(arch)) return 'TRX';
  if (/\b(CARDANO|PLUTUS)\b/.test(arch)) return 'ADA';
  if (/\b(AVALANCHE\s+SUBNET|AVAX)\b/.test(arch)) return 'AVAX';
  if (/\b(POLKADOT|PARACHAIN)\b/.test(arch)) return 'DOT';
  if (/\b(COSMOS\s+SDK|IBC\s+APPCHAIN)\b/.test(arch)) return 'ATOM';
  if (/\b(CELESTIA|BLOBSTREAM)\b/.test(arch)) return 'TIA';
  return null;
}

export interface CarrierReferenceProfile {
  ticker: string;
  grade: string;
  totalScore: number;
  consensusFamily: ConsensusFamily;
  scores: [number, number, number, number, number, number];
}

export interface CarrierSubordinationCurveResult {
  carrierTicker: string;
  carrierGrade: string;
  carrierTotalScore: number;
  carrierConsensusFamily: ConsensusFamily;
  carrierNormalizedQuality: number;
  retentionFactor: number;
  carrierScores: [number, number, number, number, number, number];
  invariantCeilings: [number, number, number, number, number, number];
  maxTotalScore: number;
  maxGrade: string;
}

const CANONICAL_CARRIER_REFERENCE_PROFILES: Record<string, CarrierReferenceProfile> = {
  KAS: {
    ticker: 'KAS',
    grade: 'A+',
    totalScore: 6.0,
    consensusFamily: 'BLOCKDAG_POW',
    scores: [1.0, 1.0, 1.0, 1.0, 1.0, 1.0]
  },
  BTC: {
    ticker: 'BTC',
    grade: 'B+',
    totalScore: 4.4,
    consensusFamily: 'LINEAR_POW',
    scores: [0.95, 1.0, 1.0, 0.65, 0.6, 0.2]
  },
  LTC: {
    ticker: 'LTC',
    grade: 'B',
    totalScore: 4.17,
    consensusFamily: 'LINEAR_POW',
    scores: [0.9, 0.9, 0.8, 0.6, 0.62, 0.35]
  },
  BCH: {
    ticker: 'BCH',
    grade: 'C+',
    totalScore: 3.63,
    consensusFamily: 'LINEAR_POW',
    scores: [0.85, 0.65, 0.55, 0.4, 0.8, 0.38]
  },
  XMR: {
    ticker: 'XMR',
    grade: 'C+',
    totalScore: 3.5,
    consensusFamily: 'LINEAR_POW',
    scores: [0.9, 0.8, 0.6, 0.45, 0.5, 0.25]
  },
  ZEC: {
    ticker: 'ZEC',
    grade: 'D-',
    totalScore: 1.4,
    consensusFamily: 'ENERGY_ARBITRAGED_POW',
    scores: [0.0, 0.35, 0.25, 0.35, 0.25, 0.2]
  }
};

export function resolveParentCarrierProfile(
  carrierInput?:
    | Pick<AuditData, 'ticker' | 'grade' | 'totalScore' | 'consensusFamily' | 'invariants'>
    | CarrierReferenceProfile
    | string
    | null,
  options: {
    timelineYear?: string;
    carrierLayerOneVelocityCap?: number;
    fallbackConsensusFamily?: ConsensusFamily;
  } = {}
): CarrierReferenceProfile {
  const numericYear =
    options.timelineYear && /^\d{4}$/.test(String(options.timelineYear).trim())
      ? Number(String(options.timelineYear).trim())
      : undefined;

  if (carrierInput && typeof carrierInput === 'object') {
    if ('scores' in carrierInput && Array.isArray(carrierInput.scores) && carrierInput.scores.length === 6) {
      return carrierInput;
    }
    if ('invariants' in carrierInput && Array.isArray(carrierInput.invariants) && carrierInput.invariants.length >= 6) {
      const s = [0, 1, 2, 3, 4, 5].map((i) =>
        Math.max(0, Math.min(1, Number(carrierInput.invariants[i]?.score) || 0))
      ) as [number, number, number, number, number, number];
      const tot = Number(s.reduce((a, b) => a + b, 0).toFixed(2));
      return {
        ticker: String(carrierInput.ticker || 'CARRIER').toUpperCase(),
        grade: deriveGradeFromTotal(tot, s[1], s[0]),
        totalScore: tot,
        consensusFamily: carrierInput.consensusFamily || 'LINEAR_POW',
        scores: s
      };
    }
  }

  const tk =
    typeof carrierInput === 'string' && carrierInput.trim()
      ? resolveCanonicalAssetTicker(carrierInput)
      : '';

  if (tk === 'KAS') {
    if (numericYear !== undefined && numericYear <= 2024 && numericYear >= 2022) {
      const scores2024: [number, number, number, number, number, number] = [
        1.0, 1.0, 1.0, 1.0, 0.7, 1.0
      ];
      return {
        ticker: 'KAS',
        grade: 'A',
        totalScore: 5.7,
        consensusFamily: 'BLOCKDAG_POW',
        scores: scores2024
      };
    }
    if (numericYear !== undefined && numericYear <= 2021) {
      const scores2021: [number, number, number, number, number, number] = [
        1.0, 0.95, 0.95, 0.95, 0.7, 0.7
      ];
      return {
        ticker: 'KAS',
        grade: 'A-',
        totalScore: 5.25,
        consensusFamily: 'BLOCKDAG_POW',
        scores: scores2021
      };
    }
    return CANONICAL_CARRIER_REFERENCE_PROFILES.KAS;
  }

  if (tk === 'BTC' && numericYear !== undefined) {
    if (numericYear <= 2010) {
      return {
        ticker: 'BTC',
        grade: 'A+',
        totalScore: 6.0,
        consensusFamily: 'LINEAR_POW',
        scores: [1.0, 1.0, 1.0, 1.0, 1.0, 1.0]
      };
    }
    if (numericYear <= 2016) {
      return {
        ticker: 'BTC',
        grade: 'A-',
        totalScore: 5.25,
        consensusFamily: 'LINEAR_POW',
        scores: [0.95, 1.0, 1.0, 0.75, 0.9, 0.65]
      };
    }
    if (numericYear <= 2020) {
      return {
        ticker: 'BTC',
        grade: 'A-',
        totalScore: 5.0,
        consensusFamily: 'LINEAR_POW',
        scores: [0.95, 1.0, 1.0, 0.7, 0.75, 0.6]
      };
    }
    if (numericYear <= 2024) {
      return {
        ticker: 'BTC',
        grade: 'B+',
        totalScore: 4.55,
        consensusFamily: 'LINEAR_POW',
        scores: [0.95, 1.0, 1.0, 0.65, 0.65, 0.3]
      };
    }
  }

  if (tk === 'LTC' && numericYear !== undefined) {
    if (numericYear <= 2016) {
      return {
        ticker: 'LTC',
        grade: 'A-',
        totalScore: 4.95,
        consensusFamily: 'LINEAR_POW',
        scores: [0.9, 0.95, 0.95, 0.55, 0.85, 0.75]
      };
    }
    if (numericYear <= 2020) {
      return {
        ticker: 'LTC',
        grade: 'B+',
        totalScore: 4.7,
        consensusFamily: 'LINEAR_POW',
        scores: [0.9, 0.9, 0.95, 0.5, 0.75, 0.7]
      };
    }
    if (numericYear <= 2024) {
      return {
        ticker: 'LTC',
        grade: 'B',
        totalScore: 4.3,
        consensusFamily: 'LINEAR_POW',
        scores: [0.9, 0.9, 0.85, 0.6, 0.7, 0.35]
      };
    }
  }

  if (tk === 'ETH' && numericYear !== undefined && numericYear <= 2021) {
    if (numericYear <= 2015) {
      return {
        ticker: 'ETH',
        grade: 'D+',
        totalScore: 2.3,
        consensusFamily: 'ENERGY_ARBITRAGED_POW',
        scores: [0.0, 0.3, 0.75, 0.65, 0.25, 0.35]
      };
    }
    if (numericYear <= 2016) {
      return {
        ticker: 'ETH',
        grade: 'D',
        totalScore: 1.95,
        consensusFamily: 'ENERGY_ARBITRAGED_POW',
        scores: [0.0, 0.3, 0.4, 0.65, 0.25, 0.35]
      };
    }
    if (numericYear <= 2020) {
      return {
        ticker: 'ETH',
        grade: 'D',
        totalScore: 1.8,
        consensusFamily: 'ENERGY_ARBITRAGED_POW',
        scores: [0.0, 0.3, 0.35, 0.65, 0.15, 0.35]
      };
    }
    return {
      ticker: 'ETH',
      grade: 'D-',
      totalScore: 1.6,
      consensusFamily: 'ENERGY_ARBITRAGED_POW',
      scores: [0.0, 0.3, 0.3, 0.65, 0.1, 0.25]
    };
  }

  if (tk && CANONICAL_CARRIER_REFERENCE_PROFILES[tk]) {
    return CANONICAL_CARRIER_REFERENCE_PROFILES[tk];
  }

  if (tk && ZERO_JOULE_CARRIER_TICKER_SET.has(tk)) {
    return {
      ticker: tk,
      grade: 'F',
      totalScore: 0,
      consensusFamily: 'ZERO_JOULE_BFT',
      scores: [0, 0, 0, 0, 0, 0]
    };
  }

  if (tk && PRIMARY_POW_CARRIER_TICKER_SET.has(tk)) {
    const vel =
      Number.isFinite(Number(options.carrierLayerOneVelocityCap)) &&
      Number(options.carrierLayerOneVelocityCap) > 0
        ? Math.min(0.85, Number(options.carrierLayerOneVelocityCap))
        : 0.35;
    const s: [number, number, number, number, number, number] = [0.85, 0.75, 0.75, 0.6, 0.7, vel];
    const tot = Number(s.reduce((a, b) => a + b, 0).toFixed(2));
    return {
      ticker: tk,
      grade: deriveGradeFromTotal(tot, s[1], s[0]),
      totalScore: tot,
      consensusFamily: vel >= 0.5 ? 'BLOCKDAG_POW' : 'LINEAR_POW',
      scores: s
    };
  }

  const rawVelCap = Number(options.carrierLayerOneVelocityCap);
  if (options.fallbackConsensusFamily === 'ZERO_JOULE_BFT' || rawVelCap === 0) {
    return {
      ticker: tk || 'ZERO_L1',
      grade: 'F',
      totalScore: 0,
      consensusFamily: 'ZERO_JOULE_BFT',
      scores: [0, 0, 0, 0, 0, 0]
    };
  }

  if (
    options.fallbackConsensusFamily === 'BLOCKDAG_POW' ||
    (Number.isFinite(rawVelCap) && rawVelCap >= 0.85)
  ) {
    return CANONICAL_CARRIER_REFERENCE_PROFILES.KAS;
  }

  if (Number.isFinite(rawVelCap) && rawVelCap >= 0.5) {
    const s: [number, number, number, number, number, number] = [
      0.95,
      0.95,
      0.95,
      0.95,
      0.85,
      Number(rawVelCap.toFixed(2))
    ];
    const tot = Number(s.reduce((a, b) => a + b, 0).toFixed(2));
    return {
      ticker: tk || 'BLOCKDAG_L1',
      grade: deriveGradeFromTotal(tot, s[1], s[0]),
      totalScore: tot,
      consensusFamily: 'BLOCKDAG_POW',
      scores: s
    };
  }

  return CANONICAL_CARRIER_REFERENCE_PROFILES.BTC;
}

/**
 * Curve-Based Carrier Subordination Law:
 * Rather than punishing sovereign L2s with a flat, carrier-blind score ceiling, an overlay's
 * maximum attainable per-invariant score scales monotonically with the thermodynamic grade
 * of its underlying Layer-1 Proof-of-Work carrier:
 *   q = S_carrier / 6.00
 *   η(q) = 0 (when E_carrier = 0 or S_carrier <= 1.00), else min(0.98, 0.52 + 0.46 * q^1.6)
 *   ceiling_k = min(I_carrier[k] - 0.02, I_carrier[k] * η(q))
 * On A+ Kaspa (6.00), η = 0.98 -> ceilings = [0.98, 0.98, 0.98, 0.98, 0.98, 0.98] (5.88 A+).
 * On B+ Bitcoin (4.40), η = 0.80 -> ceilings = [0.76, 0.80, 0.80, 0.52, 0.48, 0.16] (3.52 C+).
 * On F Ethereum/Solana (0.00), η = 0.00 -> ceilings = [0, 0, 0, 0, 0, 0] (0.00 F).
 */
export function computeCarrierSubordinationCurve(
  carrierInput?:
    | Pick<AuditData, 'ticker' | 'grade' | 'totalScore' | 'consensusFamily' | 'invariants'>
    | CarrierReferenceProfile
    | string
    | null,
  options: {
    timelineYear?: string;
    carrierLayerOneVelocityCap?: number;
    fallbackConsensusFamily?: ConsensusFamily;
  } = {}
): CarrierSubordinationCurveResult {
  const profile = resolveParentCarrierProfile(carrierInput, options);
  const q = Math.max(0, Math.min(1, profile.totalScore / 6.0));

  if (profile.scores[1] <= 0 || profile.totalScore <= 1.0) {
    return {
      carrierTicker: profile.ticker,
      carrierGrade: 'F',
      carrierTotalScore: 0,
      carrierConsensusFamily: 'ZERO_JOULE_BFT',
      carrierNormalizedQuality: 0,
      retentionFactor: 0,
      carrierScores: [0, 0, 0, 0, 0, 0],
      invariantCeilings: [0, 0, 0, 0, 0, 0],
      maxTotalScore: 0,
      maxGrade: 'F'
    };
  }

  const rawEta = Math.min(0.98, 0.52 + 0.46 * Math.pow(q, 1.6));
  const retentionFactor = Number(rawEta.toFixed(4));
  const ceilings = profile.scores.map((ckRaw) => {
    const ck = Math.max(0, Math.min(1, Number(ckRaw) || 0));
    if (ck <= 0) return 0;
    if (ck <= 0.06) {
      return Number(Math.max(0.01, ck - 0.01).toFixed(2));
    }
    const strictBelowCarrier = Number((ck - 0.02).toFixed(2));
    return Number(Math.max(0.05, Math.min(strictBelowCarrier, ck * rawEta)).toFixed(2));
  }) as [number, number, number, number, number, number];

  const maxTotalScore = Number(ceilings.reduce((a, b) => a + b, 0).toFixed(2));
  const maxGrade = deriveGradeFromTotal(maxTotalScore, ceilings[1], ceilings[0]);

  return {
    carrierTicker: profile.ticker,
    carrierGrade: profile.grade,
    carrierTotalScore: profile.totalScore,
    carrierConsensusFamily: profile.consensusFamily,
    carrierNormalizedQuality: Number(q.toFixed(4)),
    retentionFactor,
    carrierScores: [...profile.scores] as [number, number, number, number, number, number],
    invariantCeilings: ceilings,
    maxTotalScore,
    maxGrade
  };
}

export function isOffChainChannelOverlayAsset(
  name?: string,
  architecture?: string,
  ticker?: string,
  extraText?: string
): boolean {
  const rawTk = String(ticker || '')
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '');
  const tk = rawTk ? resolveCanonicalAssetTicker(rawTk) : '';
  if (tk === 'LN') return true;
  if (PRIMARY_POW_CARRIER_TICKER_SET.has(tk)) return false;
  const text = `${name || ''} ${architecture || ''} ${extraText || ''}`.toUpperCase();
  if (L1_HOST_MENTIONING_L2_REGEX.test(text) && !EXPLICIT_OVERLAY_IDENTITY_REGEX.test(text)) {
    return false;
  }
  return /\b(LIGHTNING\s+NETWORK|PAYMENT\s+CHANNEL|PAYMENT-CHANNEL|STATE\s+CHANNEL|STATE-CHANNEL|HTLC|PTLC|BOLT-?11|BOLT-?12|BILATERAL\s+CHANNEL)\b/.test(
    text
  );
}

export function isPureInscriptionTokenOverlay(
  name?: string,
  architecture?: string,
  ticker?: string,
  extraText?: string
): boolean {
  const rawTk = String(ticker || '')
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '');
  const tk = rawTk ? resolveCanonicalAssetTicker(rawTk) : '';
  if (tk === 'GEEK' || tk === 'ORDI' || tk === 'SATS' || tk === 'NACHO' || tk === 'KASPY' || tk === 'KANGO' || tk === 'ZEAL') {
    return true;
  }
  if (PRIMARY_POW_CARRIER_TICKER_SET.has(tk)) return false;
  const headText = `${name || ''} ${architecture || ''}`.toUpperCase();
  if (
    /\b(ZK-?ROLLUP|ZK\s+ROLLUP|ZKEVM|ZK-EVM|BASED\s+ROLLUP|OPTIMISTIC\s+ROLLUP|VALIDIUM|VPROGS?|EXECUTION\s+LAYER|STATE\s+ROLLUP|COVENANT\s+ROLLUP)\b/.test(
      headText
    )
  ) {
    return false;
  }
  const fullText = `${headText} ${extraText || ''}`.toUpperCase();
  return /\b(KRC-20|BRC-20|SRC-20|ARC-20|DRC-20|ORDINALS\s+INSCRIPTION|RUNES\s+TOKEN|FAIR-MINT\s+ASSET|INSCRIPTION\s+TOKEN|INSCRIPTION\s+OVERLAY)\b/.test(
    fullText
  );
}

export function isOverlayArchitectureText(
  name?: string,
  architecture?: string,
  extraQuery?: string,
  ticker?: string,
  timelineYear?: string
): boolean {
  const normTk = ticker ? resolveCanonicalAssetTicker(ticker) : '';
  if (
    normTk &&
    (PRIMARY_POW_CARRIER_TICKER_SET.has(normTk) || ZERO_JOULE_CARRIER_TICKER_SET.has(normTk))
  ) {
    return false;
  }
  if (isPhysicalMetalAuditPayload(name, architecture, ticker, undefined, extraQuery)) {
    return false;
  }
  if (isAuxPowMergedMinedAsset(name, architecture, ticker, extraQuery, timelineYear)) {
    return true;
  }
  const text = `${name || ''} ${architecture || ''} ${extraQuery || ''}`.toUpperCase().trim();
  if (!text) return false;
  if (!OVERLAY_POSITIVE_REGEX.test(text)) return false;
  if (L1_HOST_MENTIONING_L2_REGEX.test(text) && !EXPLICIT_OVERLAY_IDENTITY_REGEX.test(text)) {
    return false;
  }
  return true;
}

export function normalizeAuditPayload(
  parsed: RawGeminiAuditPayload,
  rawQuery: string,
  normalizedQuery: string,
  existingBaseline: AuditData | null,
  sources: GroundingSource[] = [],
  previousScore: number | null = null,
  hasPreloadedBase = false,
  options: {
    preserveSecretGeniusProse?: boolean;
    timelineYear?: string;
    contemporaryVelocityContrast?: string;
    whitepaperSource?: WhitepaperSourceMeta;
  } = {}
): AuditData {
  const isHistoricalAudit = Boolean(options.timelineYear && options.timelineYear !== 'PRESENT');
  const numericTimelineYear =
    isHistoricalAudit && /^\d{4}$/.test(String(options.timelineYear))
      ? Number(options.timelineYear)
      : undefined;
  const earlyCandidateTk = resolveCanonicalAssetTicker(
    String(existingBaseline?.ticker || parsed.ticker || rawQuery || '')
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, '')
  );
  const isBtc2009GenesisFrontier =
    earlyCandidateTk === 'BTC' &&
    !options.whitepaperSource &&
    !existingBaseline?.whitepaperSource &&
    (options.timelineYear === '2009' || options.timelineYear === '2008');
  const invariantsInput = Array.isArray(parsed.invariants) ? parsed.invariants : [];
  const rawCostFloor = Math.max(0, Math.min(1, Number(invariantsInput[1]?.score) || 0));
  const forceZeroJoule =
    !isBtc2009GenesisFrontier &&
    (rawCostFloor <= 0 ||
      (parsed.consensusFamily === 'ZERO_JOULE_BFT' && rawCostFloor < 0.1));

  const cleanInvariants: InvariantData[] = [0, 1, 2, 3, 4, 5].map((idx) => {
    const inv = invariantsInput[idx] || {};
    // Never fall back to Present-era baseline prose/receipts when normalizing a historical epoch pull
    const baselineInv = isHistoricalAudit ? undefined : existingBaseline?.invariants?.[idx];
    const clampedScore = isBtc2009GenesisFrontier
      ? 1.0
      : forceZeroJoule
      ? 0
      : Math.max(0, Math.min(1, Number(inv.score) || 0));
    const filteredReceipts = Array.isArray(inv.receipts)
      ? inv.receipts.map((r) => stripTrailingDash(r)).filter((r) => r && r !== '-')
      : [];
    const rawGenius = stripTrailingDash(inv.geniusParagraph);
    const resolvedGenius =
      rawGenius.length >= 260
        ? rawGenius
        : baselineInv?.geniusParagraph && baselineInv.geniusParagraph.length > rawGenius.length
        ? baselineInv.geniusParagraph
        : rawGenius || stripTrailingDash(inv.paragraph);

    return {
      id: `0${idx + 1}`,
      shortName: stripTrailingDash(inv.shortName) || DEFAULT_SHORT_NAMES[idx],
      title: stripTrailingDash(inv.title) || DEFAULT_TITLES[idx],
      telemetry: stripTrailingDash(inv.telemetry) || 'Audited Protocol Telemetry',
      score: Number(clampedScore.toFixed(2)),
      quickSummary:
        stripTrailingDash(inv.quickSummary) ||
        'Evaluated against strict thermodynamic Proof-of-Work invariants.',
      paragraph:
        stripTrailingDash(inv.paragraph) ||
        'Protocol architecture evaluated against irreversible thermodynamic work and entity decoupling.',
      geniusParagraph:
        resolvedGenius ||
        'Protocol architecture evaluated against irreversible thermodynamic work and entity decoupling.',
      receipts:
        filteredReceipts.length > 0
          ? filteredReceipts.slice(0, 4)
          : baselineInv?.receipts || ['Thermodynamic Invariant Check']
    };
  });

  const validFamilies: ConsensusFamily[] = [
    'BLOCKDAG_POW',
    'LINEAR_POW',
    'PHYSICAL_COMMODITY',
    'ENERGY_ARBITRAGED_POW',
    'ZERO_JOULE_BFT'
  ];
  const candidateTicker = existingBaseline?.ticker || parsed.ticker || rawQuery;
  const isPhysicalMetal = isPhysicalMetalAuditPayload(
    parsed.name || existingBaseline?.name,
    parsed.architecture || (!isHistoricalAudit ? existingBaseline?.architecture : undefined),
    candidateTicker,
    parsed.consensusFamily || (!isHistoricalAudit ? existingBaseline?.consensusFamily : undefined),
    rawQuery
  );
  const isFiatCurrency =
    !isPhysicalMetal &&
    isFiatCurrencyAuditPayload(
      parsed.name || existingBaseline?.name,
      parsed.architecture || (!isHistoricalAudit ? existingBaseline?.architecture : undefined),
      candidateTicker,
      rawQuery
    );
  const allowHistoricalSpecieBacking =
    isFiatCurrency &&
    !forceZeroJoule &&
    rawCostFloor > 0 &&
    (options.timelineYear === '1913' || options.timelineYear === '1971');
  const effectiveForceZeroJoule = forceZeroJoule || (isFiatCurrency && !allowHistoricalSpecieBacking);
  const extraParsedTelemetry = cleanInvariants
    .map((inv) => `${inv.telemetry} ${inv.quickSummary}`)
    .join(' ');
  const isAuxPowOverlay =
    !isPhysicalMetal &&
    !isFiatCurrency &&
    isAuxPowMergedMinedAsset(
      parsed.name || existingBaseline?.name,
      parsed.architecture || (!isHistoricalAudit ? existingBaseline?.architecture : undefined),
      candidateTicker,
      `${rawQuery} ${extraParsedTelemetry}`,
      options.timelineYear
    );
  const archAndNameText = `${parsed.name || ''} ${parsed.architecture || ''} ${rawQuery} ${extraParsedTelemetry}`.toUpperCase();
  const isPrimaryCarrier = PRIMARY_POW_CARRIER_TICKER_SET.has(
    resolveCanonicalAssetTicker(String(candidateTicker || '').toUpperCase().replace(/[^A-Z0-9]/g, ''))
  );
  const isOverlay =
    !isPhysicalMetal &&
    !isPrimaryCarrier &&
    (isFiatCurrency ||
      isAuxPowOverlay ||
      parsed.isUpperLayerOverlayOrChannel === true ||
      isOverlayArchitectureText(
        parsed.name,
        parsed.architecture,
        rawQuery,
        candidateTicker,
        options.timelineYear
      ));

  const resolvedParentTk = isOverlay
    ? resolveParentCarrierTicker(
        {
          ticker: String(candidateTicker || ''),
          name: String(parsed.name || existingBaseline?.name || ''),
          architecture: String(parsed.architecture || '')
        },
        `${rawQuery} ${extraParsedTelemetry} ${parsed.conclusion || ''}`
      )
    : null;

  const isBlockDagCarrierOverlay =
    isOverlay &&
    !isAuxPowOverlay &&
    !allowHistoricalSpecieBacking &&
    (resolvedParentTk === 'KAS' ||
      KASPA_CARRIER_SIGNAL_REGEX.test(archAndNameText) ||
      (parsed.consensusFamily === 'BLOCKDAG_POW' &&
        (!resolvedParentTk || !ZERO_JOULE_CARRIER_TICKER_SET.has(resolvedParentTk))) ||
      (Number.isFinite(Number(parsed.carrierLayerOneVelocityCap)) &&
        Number(parsed.carrierLayerOneVelocityCap) >= 0.5));

  const overlayCurve =
    isOverlay && !allowHistoricalSpecieBacking && !isFiatCurrency
      ? computeCarrierSubordinationCurve(resolvedParentTk, {
          timelineYear: options.timelineYear,
          carrierLayerOneVelocityCap: parsed.carrierLayerOneVelocityCap,
          fallbackConsensusFamily: isBlockDagCarrierOverlay
            ? 'BLOCKDAG_POW'
            : (parsed.consensusFamily as ConsensusFamily | undefined)
        })
      : null;

  const isZeroJouleCarrierOverlay = Boolean(overlayCurve && overlayCurve.retentionFactor <= 0);
  const finalForceZeroJoule = effectiveForceZeroJoule || isZeroJouleCarrierOverlay;

  const isSequentialCarrierOverlay =
    isOverlay &&
    !allowHistoricalSpecieBacking &&
    !isBlockDagCarrierOverlay &&
    (isAuxPowOverlay || overlayCurve?.carrierConsensusFamily !== 'BLOCKDAG_POW');

  const detectedFamily: ConsensusFamily = isBtc2009GenesisFrontier
    ? 'LINEAR_POW'
    : finalForceZeroJoule
    ? 'ZERO_JOULE_BFT'
    : allowHistoricalSpecieBacking
    ? 'ENERGY_ARBITRAGED_POW'
    : isPhysicalMetal
    ? 'PHYSICAL_COMMODITY'
    : isBlockDagCarrierOverlay
    ? 'BLOCKDAG_POW'
    : isSequentialCarrierOverlay
    ? 'LINEAR_POW'
    : parsed.consensusFamily &&
      parsed.consensusFamily !== 'ZERO_JOULE_BFT' &&
      validFamilies.includes(parsed.consensusFamily as ConsensusFamily)
    ? (parsed.consensusFamily as ConsensusFamily)
    : !isHistoricalAudit &&
      existingBaseline?.consensusFamily &&
      existingBaseline.consensusFamily !== 'ZERO_JOULE_BFT'
    ? existingBaseline.consensusFamily
    : !isOverlay && cleanInvariants[5].score >= 0.85
    ? 'BLOCKDAG_POW'
    : 'LINEAR_POW';

  if (isBtc2009GenesisFrontier) {
    cleanInvariants.forEach((inv) => {
      inv.score = 1.0;
      inv.status = 'ACTIVE';
    });
  } else if (detectedFamily === 'ZERO_JOULE_BFT' || finalForceZeroJoule) {
    cleanInvariants.forEach((inv) => {
      inv.score = 0;
    });
  } else if (allowHistoricalSpecieBacking) {
    cleanInvariants[0].score = 0;
    cleanInvariants[1].score = Number(Math.min(0.35, cleanInvariants[1].score).toFixed(2));
    cleanInvariants[2].score = Number(Math.min(0.65, cleanInvariants[2].score).toFixed(2));
    cleanInvariants[3].score = Number(Math.min(0.65, cleanInvariants[3].score).toFixed(2));
    cleanInvariants[4].score = Number(Math.min(0.45, cleanInvariants[4].score).toFixed(2));
    cleanInvariants[5].score = Number(Math.min(0.15, cleanInvariants[5].score).toFixed(2));
  } else {
    const hasPremineOrPrealloc = !isPhysicalMetal && parsed.hasGenesisPremineOrVcOrIco === true;
    const hasDevTaxOrKillSwitch = !isPhysicalMetal && parsed.hasProtocolDevTaxOrKillSwitch === true;
    const isChannelOverlay =
      isOverlay &&
      isOffChainChannelOverlayAsset(
        parsed.name || existingBaseline?.name,
        parsed.architecture,
        candidateTicker,
        `${rawQuery} ${extraParsedTelemetry}`
      );
    const isPureInscription =
      isOverlay &&
      isPureInscriptionTokenOverlay(
        parsed.name || existingBaseline?.name,
        parsed.architecture,
        candidateTicker,
        `${rawQuery} ${extraParsedTelemetry}`
      );

    if (hasPremineOrPrealloc || hasDevTaxOrKillSwitch) {
      cleanInvariants[0].score = 0;
    } else if (isAuxPowOverlay || isChannelOverlay) {
      cleanInvariants[0].score = Number(Math.min(0.75, cleanInvariants[0].score).toFixed(2));
    }

    if (cleanInvariants[0].score <= 0) {
      const arbitrageCap = hasPremineOrPrealloc ? (isOverlay ? 0.15 : 0.3) : isOverlay ? 0.2 : 0.35;
      cleanInvariants[1].score = Number(
        Math.min(arbitrageCap, cleanInvariants[1].score).toFixed(2)
      );
    } else if (isAuxPowOverlay) {
      const uncapped = hasUncappedPerpetualDilution(
        parsed.name || existingBaseline?.name,
        parsed.architecture,
        candidateTicker,
        `${rawQuery} ${extraParsedTelemetry}`
      );
      cleanInvariants[1].score = Number(
        Math.min(uncapped ? 0.25 : 0.35, cleanInvariants[1].score).toFixed(2)
      );
    } else if (isChannelOverlay) {
      cleanInvariants[1].score = Number(Math.min(0.35, cleanInvariants[1].score).toFixed(2));
    } else if (isPureInscription) {
      cleanInvariants[1].score = Number(Math.min(0.45, cleanInvariants[1].score).toFixed(2));
    }

    if (isAuxPowOverlay) {
      const rawCarrierCap = Number(parsed.carrierLayerOneVelocityCap);
      const defaultCarrierCap = resolvedParentTk === 'LTC' ? 0.35 : 0.2;
      const effectiveCarrierCap =
        Number.isFinite(rawCarrierCap) && rawCarrierCap > 0
          ? Math.min(0.45, rawCarrierCap)
          : defaultCarrierCap;
      const maxAuxVel = Math.min(
        0.18,
        Math.max(0.05, Number((effectiveCarrierCap - 0.05).toFixed(2)))
      );
      cleanInvariants[2].score = Number(Math.min(0.6, cleanInvariants[2].score).toFixed(2));
      cleanInvariants[3].score = Number(Math.min(0.5, cleanInvariants[3].score).toFixed(2));
      cleanInvariants[4].score = Number(Math.min(0.45, cleanInvariants[4].score).toFixed(2));
      cleanInvariants[5].score = Number(
        Math.max(0.05, Math.min(maxAuxVel, cleanInvariants[5].score)).toFixed(2)
      );
    } else if (isOverlay && overlayCurve) {
      const ceilings = [...overlayCurve.invariantCeilings] as [
        number,
        number,
        number,
        number,
        number,
        number
      ];
      if (isChannelOverlay) {
        ceilings[2] = Math.min(ceilings[2], 0.65);
        ceilings[3] = Math.min(
          ceilings[3],
          overlayCurve.carrierConsensusFamily === 'BLOCKDAG_POW' ? 0.7 : 0.5
        );
        ceilings[4] = Math.min(ceilings[4], 0.45);
        const rawCarrierCap = Number(parsed.carrierLayerOneVelocityCap);
        const carrierVel =
          Number.isFinite(rawCarrierCap) && rawCarrierCap > 0
            ? rawCarrierCap
            : overlayCurve.carrierScores[5];
        ceilings[5] = Math.max(
          0.05,
          Math.min(
            ceilings[5],
            overlayCurve.carrierConsensusFamily === 'BLOCKDAG_POW' ? 0.25 : 0.18,
            Number((carrierVel - 0.05).toFixed(2))
          )
        );
      } else if (isPureInscription) {
        ceilings[5] = Math.min(
          ceilings[5],
          overlayCurve.carrierConsensusFamily === 'BLOCKDAG_POW' ? 0.3 : 0.18
        );
      } else {
        const rawCarrierCap = Number(parsed.carrierLayerOneVelocityCap);
        if (
          Number.isFinite(rawCarrierCap) &&
          rawCarrierCap > 0 &&
          rawCarrierCap < overlayCurve.carrierScores[5]
        ) {
          ceilings[5] = Math.min(
            ceilings[5],
            Math.max(0.05, Number((rawCarrierCap - 0.02).toFixed(2)))
          );
        }
      }

      if (cleanInvariants[0].score > 0) {
        cleanInvariants[0].score = Number(
          Math.min(ceilings[0], cleanInvariants[0].score).toFixed(2)
        );
      }
      cleanInvariants[1].score = Number(
        Math.min(ceilings[1], cleanInvariants[1].score).toFixed(2)
      );
      cleanInvariants[2].score = Number(
        Math.min(ceilings[2], cleanInvariants[2].score).toFixed(2)
      );
      cleanInvariants[3].score = Number(
        Math.min(ceilings[3], cleanInvariants[3].score).toFixed(2)
      );
      cleanInvariants[4].score = Number(
        Math.min(ceilings[4], cleanInvariants[4].score).toFixed(2)
      );
      cleanInvariants[5].score = Number(
        Math.max(0.05, Math.min(ceilings[5], cleanInvariants[5].score)).toFixed(2)
      );
    } else if (detectedFamily === 'LINEAR_POW' && !isOverlay) {
      cleanInvariants[3].score = Number(Math.min(0.75, cleanInvariants[3].score).toFixed(2));
      cleanInvariants[4].score = Number(Math.min(0.9, cleanInvariants[4].score).toFixed(2));
      cleanInvariants[5].score = Number(
        Math.max(0.15, Math.min(0.45, cleanInvariants[5].score)).toFixed(2)
      );
    } else if (detectedFamily === 'PHYSICAL_COMMODITY') {
      cleanInvariants[1].score = Number(Math.min(0.95, cleanInvariants[1].score).toFixed(2));
      cleanInvariants[2].score = Number(Math.min(0.92, cleanInvariants[2].score).toFixed(2));
      cleanInvariants[3].score = Number(
        Math.max(0.45, Math.min(0.7, cleanInvariants[3].score)).toFixed(2)
      );
      cleanInvariants[4].score = Number(Math.min(0.65, cleanInvariants[4].score).toFixed(2));
      cleanInvariants[5].score = Number(
        Math.max(0.03, Math.min(0.1, cleanInvariants[5].score)).toFixed(2)
      );
    }
  }

  const exactSum = Number(
    cleanInvariants.reduce((acc, item) => acc + item.score, 0).toFixed(2)
  );
  const derivedGrade = deriveGradeFromTotal(
    exactSum,
    cleanInvariants[1].score,
    cleanInvariants[0].score
  );

  const rawCandidateTicker = existingBaseline
    ? existingBaseline.ticker
    : String(parsed.ticker || rawQuery)
        .toUpperCase()
        .replace(/[^A-Z0-9]/g, '')
        .slice(0, 12) || 'ASSET';
  const cleanTicker =
    (isPhysicalMetal || isFiatCurrency
      ? resolveCanonicalAssetTicker(rawQuery) || resolveCanonicalAssetTicker(rawCandidateTicker)
      : resolveCanonicalAssetTicker(rawCandidateTicker))
      .slice(0, 8) || rawCandidateTicker.slice(0, 8) || 'ASSET';

  const resolvedName =
    stripTrailingDash(parsed.name) || existingBaseline?.name || cleanTicker;
  const resolvedArchitecture =
    stripTrailingDash(parsed.architecture) ||
    (!isHistoricalAudit ? existingBaseline?.architecture : undefined) ||
    (isHistoricalAudit ? `Audited Architecture (${options.timelineYear} Horizon)` : 'Audited Consensus Architecture');
  const resolvedCertainty = String(parsed.certainty || 'HIGH CERTAINTY').toUpperCase();

  const syncedInvariants = cleanInvariants.map((inv) => ({
    ...inv,
    paragraph: synchronizeInvariantParagraphScore(inv.paragraph, inv.score) || inv.paragraph,
    geniusParagraph:
      synchronizeInvariantParagraphScore(inv.geniusParagraph, inv.score) || inv.geniusParagraph
  }));

  const rawConclusion = stripTrailingDash(parsed.conclusion);
  const baseConclusion =
    rawConclusion.length >= 80
      ? rawConclusion
      : `Evaluating ${resolvedName} (${cleanTicker}) through the GRADE evidence certainty framework${
          isHistoricalAudit ? ` as of ${options.timelineYear}` : ''
        } yields a ${resolvedCertainty} rating across all six thermodynamic invariants (${syncedInvariants
          .map((inv) => `${inv.id}: ${inv.score.toFixed(2)}`)
          .join(', ')}), resulting in a total score of ${exactSum.toFixed(
          2
        )} out of 6.00 and a terminal compliance grade of ${derivedGrade}.`;
  const resolvedConclusion = synchronizeConclusionProseWithBubble(baseConclusion, {
    ticker: cleanTicker,
    name: resolvedName,
    certainty: resolvedCertainty,
    totalScore: exactSum,
    grade: derivedGrade,
    scores: syncedInvariants.map((inv) => inv.score)
  });

  const refreshedAtLabel = new Date().toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit'
  });
  const scoreDelta =
    previousScore !== null && Number.isFinite(previousScore)
      ? Number((exactSum - previousScore).toFixed(2))
      : null;

  const refreshedGeniusParagraphs = buildCanonicalGeniusParagraphs(
    {
      ticker: cleanTicker,
      name: resolvedName,
      architecture: resolvedArchitecture,
      certainty: resolvedCertainty,
      totalScore: exactSum,
      grade: derivedGrade,
      conclusion: resolvedConclusion,
      invariants: syncedInvariants
    },
    {
      preserveSecretGeniusProse: options.preserveSecretGeniusProse,
      maxYear: numericTimelineYear,
      contemporaryVelocityContrast: options.contemporaryVelocityContrast
    }
  );

  return {
    ticker: cleanTicker,
    name: resolvedName,
    consensusFamily: detectedFamily,
    architecture: resolvedArchitecture,
    grade: derivedGrade,
    totalScore: exactSum,
    certainty: resolvedCertainty,
    conclusion: resolvedConclusion,
    invariants: syncedInvariants,
    geniusParagraphs: refreshedGeniusParagraphs,
    lastFreshAuditAt: refreshedAtLabel,
    scoreDelta,
    freshSources: sources,
    isCustom: !hasPreloadedBase,
    isArchived: true,
    archivedAtMs: Date.now(),
    archiveRevision: (Number(existingBaseline?.archiveRevision) || 0) + 1,
    queryAliases: Array.from(
      new Set([cleanTicker, normalizedQuery, resolvedName.toUpperCase().replace(/[^A-Z0-9]/g, '')])
    ).filter(Boolean),
    ...(isOverlay ? { isUpperLayerOverlayOrChannel: true } : {}),
    ...(options.preserveSecretGeniusProse ? { usesSecretTemplate: true } : {}),
    ...(options.timelineYear
      ? { auditedAtTimelineYear: options.timelineYear === '2008' ? '2009' : options.timelineYear }
      : {}),
    ...(options.whitepaperSource || existingBaseline?.whitepaperSource
      ? { whitepaperSource: options.whitepaperSource || existingBaseline?.whitepaperSource }
      : {})
  };
}

function appendReceiptsIfAbsent(body: string, label: string, receipts: string[] | undefined): string {
  const cleanBody = String(body || '').trim();
  const list = Array.isArray(receipts) ? receipts.map((r) => String(r || '').trim()).filter(Boolean) : [];
  if (list.length === 0) return cleanBody;
  if (/Empirical telemetry confirms:|First Law of Thermodynamics:|Key immutability telemetry:|Partition and resplice records confirm:/i.test(cleanBody)) {
    return cleanBody;
  }
  const hasAnyReceipt = list.some((r) => r.length >= 6 && cleanBody.toLowerCase().includes(r.toLowerCase()));
  if (hasAnyReceipt) return cleanBody;
  const separator = /[.!?]$/.test(cleanBody) ? ' ' : '. ';
  return `${cleanBody}${separator}${label}: ${list.join(' • ')}.`;
}

export interface SecretRubricComplianceReport {
  compliant: boolean;
  issues: string[];
}

export function inspectSecretRubricCompliance(
  audit: Pick<AuditData, 'ticker' | 'name' | 'grade' | 'conclusion' | 'invariants'> | null | undefined
): SecretRubricComplianceReport {
  const issues: string[] = [];
  if (!audit || !Array.isArray(audit.invariants) || audit.invariants.length < 6) {
    return { compliant: false, issues: ['missing_6_invariants'] };
  }

  const tk = String(audit.ticker || '').trim().toUpperCase();
  if (tk === 'BTC' && /segwit/i.test(String(audit.name || ''))) {
    issues.push('btc_alias_name_drift_segwit');
  }

  const invs = audit.invariants.slice(0, 6);
  const gps = invs.map((inv) => stripTrailingDash(inv?.geniusParagraph || ''));
  const nps = invs.map((inv) => stripTrailingDash(inv?.paragraph || ''));

  invs.forEach((_, idx) => {
    const label = `inv0${idx + 1}`;
    const gp = gps[idx];
    const np = nps[idx];
    if (gp.length < 750) {
      issues.push(`${label}_genius_too_short(${gp.length})`);
    }
    if (np.length < 110) {
      issues.push(`${label}_normie_too_short(${np.length})`);
    }
    if (/\b\d+\.\d+\s*\/\s*1\.00?\b/.test(gp)) {
      issues.push(`${label}_genius_inline_score_spoiler`);
    }
    if (/\b\d+\.\d+\s*\/\s*1\.00?\b/.test(np)) {
      issues.push(`${label}_normie_inline_score_spoiler`);
    }
    if (/VOID\s*·\s*E=0/i.test(gp) || /VOID\s*·\s*E=0/i.test(np)) {
      issues.push(`${label}_legacy_void_tag`);
    }
    if (
      /Empirical telemetry confirms:|Key immutability telemetry:|Partition and resplice records confirm:/i.test(
        gp
      )
    ) {
      issues.push(`${label}_legacy_synthetic_receipt_tag`);
    }
    if (tk !== 'KAS' && /\bIn contrast,\s*Kaspa/i.test(gp)) {
      issues.push(`${label}_genius_unsolicited_kaspa_contrast`);
    }
    if (tk !== 'KAS' && /\bIn contrast,\s*Kaspa/i.test(np)) {
      issues.push(`${label}_normie_unsolicited_kaspa_contrast`);
    }
  });

  if (!/^Evaluating\b/i.test(gps[0])) {
    issues.push('inv01_missing_evaluating_opening');
  }
  if (
    !/^(?:This\b|At the second physical invariant)/i.test(gps[1]) ||
    !/Thermodynamic Cost Floor/i.test(gps[1].slice(0, 360))
  ) {
    issues.push('inv02_missing_cost_floor_bridge');
  }
  if (!/Historical Immutability/i.test(gps[2].slice(0, 360))) {
    issues.push('inv03_missing_historical_immutability_lead');
  }
  if (!/^Under (?:the stress of )?a wartime/i.test(gps[3])) {
    issues.push('inv04_missing_wartime_partition_opening');
  }
  if (!/^Examining\b/i.test(gps[4]) || !/State Machine Topology/i.test(gps[4].slice(0, 300))) {
    issues.push('inv05_missing_state_topology_opening');
  }
  if (
    !/^(?:Evaluating|Examining|Auditing|On|Turning to|Assessing|Measuring|By generalizing)\b/i.test(
      gps[5]
    ) ||
    !/Thermodynamic Velocity/i.test(gps[5].slice(0, 300))
  ) {
    issues.push('inv06_missing_thermodynamic_velocity_opening');
  }

  const conclusion = stripTrailingDash(audit.conclusion || '');
  if (
    !/^Evaluating these findings through the GRADE evidence certainty framework/i.test(conclusion)
  ) {
    issues.push('conclusion_missing_grade_certainty_opening');
  }
  if (tk !== 'KAS' && /\bIn contrast,\s*Kaspa/i.test(conclusion)) {
    issues.push('conclusion_unsolicited_kaspa_contrast');
  }
  const proseGrade = extractTerminalGradeFromProse(conclusion);
  const expectedGrade = String(audit.grade || '').trim().toUpperCase();
  if (expectedGrade && proseGrade !== expectedGrade) {
    issues.push(`conclusion_grade_mismatch(${proseGrade || 'none'}!=${expectedGrade})`);
  }

  return {
    compliant: issues.length === 0,
    issues
  };
}

function isCompleteSecretStructuredProse(
  invs: InvariantData[],
  explicitFlag?: boolean
): boolean {
  if (explicitFlag) return true;
  if (!Array.isArray(invs) || invs.length < 6) return false;
  const gp0 = stripTrailingDash(invs[0]?.geniusParagraph || '');
  const gp3 = stripTrailingDash(invs[3]?.geniusParagraph || '');
  const structuralMatch =
    /^Evaluating\b/i.test(gp0) && /^Under (?:the stress of )?a wartime/i.test(gp3);
  return (
    structuralMatch &&
    invs.every((inv) => {
      const gp = String(inv?.geniusParagraph || '').trim();
      return (
        gp.length >= 240 &&
        !/\b\d+\.\d+\s*\/\s*1\.00\b/.test(gp) &&
        !/Empirical telemetry confirms:|Key immutability telemetry:|Partition and resplice records confirm:/i.test(
          gp
        )
      );
    })
  );
}

export function buildCanonicalSingleInvariantEssayParagraph(
  auditObj: {
    ticker: string;
    name: string;
    architecture: string;
    invariants: InvariantData[];
    usesSecretTemplate?: boolean;
  },
  invIdx: number,
  options: {
    preserveSecretGeniusProse?: boolean;
    maxYear?: number;
    contemporaryVelocityContrast?: string;
  } = {}
): string {
  const invs = auditObj.invariants || [];
  const name = auditObj.name || auditObj.ticker || 'Asset';
  const ticker = String(auditObj.ticker || '').toUpperCase();
  const arch = auditObj.architecture || 'Audited Consensus Architecture';
  const preserveSecret = isCompleteSecretStructuredProse(
    invs,
    Boolean(options.preserveSecretGeniusProse || auditObj.usesSecretTemplate)
  );

  if (preserveSecret) {
    if (invIdx >= 0 && invIdx <= 3) {
      const raw = stripTrailingDash(invs[invIdx]?.geniusParagraph || invs[invIdx]?.paragraph || '');
      return synchronizeInvariantParagraphScore(raw, Number(invs[invIdx]?.score) || 0) || raw;
    }
    const raw5 = stripTrailingDash(invs[4]?.geniusParagraph || invs[4]?.paragraph || '');
    const raw6 = stripTrailingDash(invs[5]?.geniusParagraph || invs[5]?.paragraph || '');
    const p5 = synchronizeInvariantParagraphScore(raw5, Number(invs[4]?.score) || 0) || raw5;
    const p6 = synchronizeInvariantParagraphScore(raw6, Number(invs[5]?.score) || 0) || raw6;
    return [p5, p6].filter(Boolean).join(' ').trim();
  }

  if (invIdx === 0) {
    const inv = invs[0];
    const s1 = (Number(inv?.score) || 0).toFixed(2);
    const p1Raw = stripTrailingDash(inv?.geniusParagraph || inv?.paragraph || '');
    const p1 = synchronizeInvariantParagraphScore(p1Raw, Number(inv?.score) || 0) || p1Raw;
    const withReceipts = appendReceiptsIfAbsent(p1, 'Empirical telemetry confirms', inv?.receipts);
    if (/^Evaluating\b/i.test(withReceipts)) return withReceipts;
    if (/^At the foundational layer of Existential Sovereignty/i.test(withReceipts)) {
      return `Evaluating ${name} (${ticker}) against the six physical invariants of a sovereign ledger exposes the structural reality of its ${arch}. ${withReceipts}`;
    }
    return `Evaluating ${name} (${ticker}) against the six physical invariants of a sovereign ledger exposes the structural reality of its ${arch}. At the foundational layer of Existential Sovereignty and Entity Decoupling (${s1} / 1.00), ${withReceipts}`;
  }

  if (invIdx === 1) {
    const inv = invs[1];
    const s2 = (Number(inv?.score) || 0).toFixed(2);
    const p2Raw = stripTrailingDash(inv?.geniusParagraph || inv?.paragraph || '');
    const p2 = synchronizeInvariantParagraphScore(p2Raw, Number(inv?.score) || 0) || p2Raw;
    const withReceipts = appendReceiptsIfAbsent(
      p2,
      'Every unit of monetary issuance must be weighed against the First Law of Thermodynamics',
      inv?.receipts
    );
    if (
      /^(At the second physical invariant|This [^.]*Thermodynamic Cost Floor|[^\n.]+?\b(satisfies|violates|enforces) the Thermodynamic Cost Floor)/i.test(
        withReceipts
      )
    ) {
      return withReceipts;
    }
    const costLabel =
      (Number(inv?.score) || 0) <= 0 ? `E = 0 Joules, scored 0.00 / 1.00` : `E > 0, scored ${s2} / 1.00`;
    return `At the second physical invariant—the Thermodynamic Cost Floor (${costLabel})—${withReceipts}`;
  }

  if (invIdx === 2) {
    const inv = invs[2];
    const s3 = (Number(inv?.score) || 0).toFixed(2);
    const p3Raw = stripTrailingDash(inv?.geniusParagraph || inv?.paragraph || '');
    const p3 = synchronizeInvariantParagraphScore(p3Raw, Number(inv?.score) || 0) || p3Raw;
    const withReceipts = appendReceiptsIfAbsent(p3, 'Key immutability telemetry', inv?.receipts);
    if (
      /^(On Historical Immutability|Examining Historical Immutability|Because [^.]*(Historical Immutability|Landauer|irreversible heat))/i.test(
        withReceipts
      )
    ) {
      return withReceipts;
    }
    return `Examining Historical Immutability and the Physical Arrow of Time (${s3} / 1.00) against the Second Law of Thermodynamics and Landauer’s Principle (ΔQ ≥ kB·T·ln2): ${withReceipts}`;
  }

  if (invIdx === 3) {
    const inv = invs[3];
    const s4 = (Number(inv?.score) || 0).toFixed(2);
    const p4Raw = stripTrailingDash(inv?.geniusParagraph || inv?.paragraph || '');
    const p4 = synchronizeInvariantParagraphScore(p4Raw, Number(inv?.score) || 0) || p4Raw;
    const withReceipts = appendReceiptsIfAbsent(p4, 'Partition and resplice records confirm', inv?.receipts);
    if (/^(Under the stress of a wartime|Under a wartime network partition)/i.test(withReceipts)) {
      return withReceipts;
    }
    return `Under the stress of a wartime network partition and subsequent undersea fiber-optic cable resplice (Dynamic Availability, scored ${s4} / 1.00): ${withReceipts}`;
  }

  const inv5 = invs[4];
  const inv6 = invs[5];
  const s5 = (Number(inv5?.score) || 0).toFixed(2);
  const s6 = (Number(inv6?.score) || 0).toFixed(2);
  const p5Raw = stripTrailingDash(inv5?.geniusParagraph || inv5?.paragraph || '');
  const p6Raw = stripTrailingDash(inv6?.geniusParagraph || inv6?.paragraph || '');
  const p5 = synchronizeInvariantParagraphScore(p5Raw, Number(inv5?.score) || 0) || p5Raw;
  const p6 = synchronizeInvariantParagraphScore(p6Raw, Number(inv6?.score) || 0) || p6Raw;
  const hasTopicIntro5 = /^Examining [^.]*State Machine Topology/i.test(p5);
  const p5Formatted = hasTopicIntro5
    ? p5
    : `Examining ${name}’s State Machine Topology (${s5} / 1.00) and Thermodynamic Velocity (${s6} / 1.00, M = 1.0 benchmark): ${p5}`;

  const isPreCrescendoHistorical =
    typeof options.maxYear === 'number' && Number.isFinite(options.maxYear) && options.maxYear < 2025;

  let contrastTail = '';
  if (isPreCrescendoHistorical) {
    if (
      options.contemporaryVelocityContrast &&
      !/\bIn contrast,/i.test(p6)
    ) {
      contrastTail = ` ${options.contemporaryVelocityContrast.trim()}`;
    }
  } else {
    const hasKasContrast =
      ticker === 'KAS' ||
      /Kaspa[’']s stateless|Proof-of-Work BlockDAG[^\n.]*M\s*=\s*1\.0/i.test(p6);
    contrastTail = hasKasContrast
      ? ''
      : ' In contrast, Kaspa’s stateless, contention-free Proof-of-Work BlockDAG settles parallel UTXO state transitions natively on Layer 1 at 10+ blocks per second without validator blacklists, partition halts, or orphan work destruction (M = 1.0).';
  }

  return `${p5Formatted} ${p6}${contrastTail}`.trim();
}

export function buildCanonicalGeniusParagraphs(
  auditObj: {
    ticker: string;
    name: string;
    architecture: string;
    certainty?: string;
    totalScore?: number;
    grade?: string;
    conclusion?: string;
    invariants: InvariantData[];
    usesSecretTemplate?: boolean;
  },
  options: {
    preserveSecretGeniusProse?: boolean;
    maxYear?: number;
    contemporaryVelocityContrast?: string;
  } = {}
): string[] {
  const invs = auditObj.invariants || [];
  const scores = invs.map((inv) => Number(inv?.score) || 0);
  const resolvedTotal =
    typeof auditObj.totalScore === 'number' && Number.isFinite(auditObj.totalScore)
      ? auditObj.totalScore
      : Number(scores.reduce((acc, v) => acc + v, 0).toFixed(2));
  const resolvedGrade =
    auditObj.grade ||
    deriveGradeFromTotal(resolvedTotal, scores[1] ?? 0, scores[0] ?? 1);
  const topReceipts = invs
    .flatMap((i) => i.receipts || [])
    .filter(Boolean)
    .slice(0, 5)
    .join(', ');
  const conclusionText = stripTrailingDash(auditObj.conclusion || '');
  const certainty = String(auditObj.certainty || 'HIGH CERTAINTY').toUpperCase();
  const certaintyTitle = formatCertaintyTitleCase(certainty);
  const preserveSecret = isCompleteSecretStructuredProse(
    invs,
    Boolean(options.preserveSecretGeniusProse || auditObj.usesSecretTemplate)
  );
  const hasGradeIntro =
    /^(?:Evaluating\b[^.]{0,140}\bGRADE evidence certainty framework|GRADE Evidence Certainty\b)/i.test(
      conclusionText
    );

  const rawParagraph6 =
    preserveSecret && conclusionText.length > 0
      ? conclusionText
      : hasGradeIntro
      ? conclusionText
      : `Evaluating these findings through the GRADE evidence certainty framework yields a ${certaintyTitle} rating, as every architectural metric—including ${
          topReceipts || 'verified consensus constants'
        }—is empirically verifiable in official records. ${conclusionText}`.trim();

  const paragraph6 = synchronizeConclusionProseWithBubble(rawParagraph6, {
    ticker: auditObj.ticker,
    name: auditObj.name,
    certainty,
    totalScore: resolvedTotal,
    grade: resolvedGrade,
    scores
  });

  return [
    buildCanonicalSingleInvariantEssayParagraph(auditObj, 0, options),
    buildCanonicalSingleInvariantEssayParagraph(auditObj, 1, options),
    buildCanonicalSingleInvariantEssayParagraph(auditObj, 2, options),
    buildCanonicalSingleInvariantEssayParagraph(auditObj, 3, options),
    buildCanonicalSingleInvariantEssayParagraph(auditObj, 4, options),
    paragraph6
  ];
}

function formatCertaintyTitleCase(rawCertainty?: string): string {
  const upper = String(rawCertainty || 'HIGH CERTAINTY').toUpperCase();
  if (upper.includes('MODERATE')) return 'Moderate Certainty';
  if (upper.includes('LOW')) return 'Low Certainty';
  return 'High Certainty';
}

function stripInlineScoreParentheticals(raw: string): string {
  return String(raw || '')
    // "(E > 0, scored 0.35 / 1.00)" -> "(E > 0)"
    .replace(
      /\(\s*(E\s*>\s*0|E\s*=\s*0(?:\s*Joules)?|M\s*=\s*1\.0|M\s*=\s*0(?:\.00?)?)\s*,\s*[^)]*\b\d+\.\d+\s*\/\s*1\.00?[^)]*\)/gi,
      '($1)'
    )
    // Any other parenthetical containing an inline "/ 1.00" score spoiler (e.g. "(0.75 / 1.00)", "(plunging from 0.75 down to 0.30 / 1.00)")
    .replace(/\s*\([^)]*\b\d+\.\d+\s*\/\s*1\.00?\b[^)]*\)/gi, '')
    // "(locked to VOID · E=0 UNANCHORED...)" or "(both locked to VOID...)"
    .replace(/\s*\([^)]*VOID\s*·\s*E=0[^)]*\)/gi, '')
    // "scores 1.00 / 1.00 on Dynamic Availability" / "yields a 0.65 / 1.00 on Dynamic Availability" -> "addresses <Invariant>"
    .replace(
      /\b(?:scores|scored|earns|earned|receives|achieves|achieved|maintains|maintained|yields(?:\s+a)?)(?:\s+(?:just|only))?\s+\d+\.\d+\s*\/\s*1\.00?\s+(?:on|in|for)\s+/gi,
      'addresses '
    )
    // "degrades to 0.35 / 1.00 on Dynamic Availability" -> "strains Dynamic Availability"
    .replace(
      /\b(?:degrades|drops|falls|collapses|plunges|sinks)\s+(?:down\s+)?to\s+\d+\.\d+\s*\/\s*1\.00?\s+(?:on|in|for)\s+/gi,
      'strains '
    )
    // "compresses Dynamic Availability down to 0.40 / 1.00"
    .replace(/\b(Dynamic\s+Availability)\s+down\s+to\s+\d+\.\d+\s*\/\s*1\.00?\b/gi, '$1')
    // "Dynamic Availability drops to 0.35 / 1.00"
    .replace(/\b(Dynamic\s+Availability)\s+drops\s+to\s+\d+\.\d+\s*\/\s*1\.00?\b/gi, '$1 degrades')
    // "...scores 0.00 / 1.00 ..." vs "...scores 0.85 / 1.00..."
    .replace(/\bscores\s+0\.00\s*\/\s*1\.00?\b/gi, 'fails completely')
    .replace(/\bscores\s+(?:(?:just|only)\s+)?\d+\.\d+\s*\/\s*1\.00?\b/gi, 'is bounded')
    .replace(/\s*,?\s*scor(?:ed|ing)\s+\d+\.\d+\s*\/\s*1\.00?\b/gi, '')
    .replace(/\s*(?:(?:down\s+)?to|at|of|:|=)?\s*\b\d+\.\d+\s*\/\s*1\.00?\b/gi, '')
    .replace(/\s+([.,;:])/g, '$1')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

function stripNonKasContrastTail(raw: string, ticker: string): string {
  if (String(ticker || '').toUpperCase() === 'KAS') return raw;
  return String(raw || '')
    .replace(/\s*In contrast,\s*Kaspa[’']s[^.!?]*[.!?]/gi, '')
    .replace(/\s*[—–-]\s*(?:and\s+)?standing\s+(?:orders\s+of\s+magnitude\s+behind|as\s+the\s+thermodynamic\s+opposite\s+of)\s+Kaspa[’']s[^.!?]*(?=[.!?])/gi, '')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

function splitProseSentences(raw: string): string[] {
  const clean = stripTrailingDash(raw).replace(/\s+/g, ' ').trim();
  if (!clean) return [];
  return clean
    .split(/(?<!\b(?:e\.g|i\.e|vs|approx|cf|al|Fig|Eq|No|Sec))(?<=[.!?])\s+(?=[A-Z"“‘(\[])/g)
    .map((s) => s.trim())
    .filter(Boolean);
}

function stripVerboseCodePathsForNormie(raw: string): string {
  return String(raw || '')
    .replace(
      /\s*\([^)]*(?:\b(?:src|crates|pkg|internal|core|cmd|params)\/[A-Za-z0-9_./-]+|\b[A-Za-z0-9_-]+\.(?:rs|go|cpp|hpp|c|h|sol|ts|py|proto)\b)[^)]*\)/gi,
      ''
    )
    .replace(/`/g, '')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

function compactNormieProseText(raw: string, maxSentences = 2, maxWords = 58): string {
  const cleaned = stripInlineScoreParentheticals(stripVerboseCodePathsForNormie(raw));
  const sentences = splitProseSentences(cleaned);
  if (sentences.length === 0) return '';
  const picked: string[] = [];
  let wordsSoFar = 0;
  for (let i = 0; i < Math.min(sentences.length, maxSentences); i++) {
    const s = sentences[i];
    if (
      /^Empirical telemetry confirms:|^Every unit of monetary issuance must be weighed|^Key immutability telemetry:|^Partition and resplice records confirm:/i.test(
        s
      )
    ) {
      continue;
    }
    const w = s.split(/\s+/).filter(Boolean).length;
    if (picked.length > 0 && wordsSoFar + w > maxWords) break;
    picked.push(s);
    wordsSoFar += w;
  }
  return picked.join(' ').trim();
}

function lowercaseLeadIfSafe(text: string): string {
  if (!text) return text;
  if (/^(Every|While|By|Unlike|Running|Inheriting|Because|With|No|Active|Zero-joule|Fair-launch|Targeting|Forked|Under|Full|Plaintext|Once)\b/.test(text)) {
    return text.charAt(0).toLowerCase() + text.slice(1);
  }
  return text;
}

function extractSecretLeadSentence(geniusRaw: string | undefined, ticker: string): string {
  if (!geniusRaw) return '';
  const cleaned = stripNonKasContrastTail(
    stripInlineScoreParentheticals(stripVerboseCodePathsForNormie(geniusRaw)),
    ticker
  );
  const sentences = splitProseSentences(cleaned);
  return sentences[0] || '';
}

function pickNonRedundantNormieSupport(
  leadSentence: string,
  normieRaw: string | undefined,
  quickSummaryRaw: string | undefined,
  hasDistinctGeniusProse: boolean,
  ticker: string,
  maxSentences = 1,
  maxWords = 40
): string {
  const leadWords = leadSentence.split(/\s+/).filter(Boolean).length;
  if (leadWords >= 48) {
    return '';
  }

  const primarySource = hasDistinctGeniusProse ? normieRaw || quickSummaryRaw : quickSummaryRaw || normieRaw;
  const fallbackShort = quickSummaryRaw
    ? stripNonKasContrastTail(
        stripInlineScoreParentheticals(stripVerboseCodePathsForNormie(quickSummaryRaw)),
        ticker
      )
    : '';

  if (!primarySource) return '';
  const cleaned = stripNonKasContrastTail(
    stripInlineScoreParentheticals(stripVerboseCodePathsForNormie(primarySource)),
    ticker
  );
  const sentences = splitProseSentences(cleaned);
  if (sentences.length === 0) return '';

  const leadNorm = leadSentence.toLowerCase().slice(0, 44);
  const picked: string[] = [];
  let wordsSoFar = 0;
  for (const s of sentences) {
    if (leadNorm && s.toLowerCase().startsWith(leadNorm)) continue;
    if (
      /^(Evaluating|At the foundational layer|At the second physical invariant|Examining|On Historical Immutability|On Thermodynamic Velocity|Under the stress of a wartime)/i.test(
        s
      ) &&
      leadSentence.length > 0
    ) {
      continue;
    }
    const w = s.split(/\s+/).filter(Boolean).length;
    if (picked.length >= maxSentences) break;
    if (w > maxWords && fallbackShort && fallbackShort.length < s.length) {
      const fbSentence = /[.!?]$/.test(fallbackShort) ? fallbackShort : `${fallbackShort}.`;
      picked.push(fbSentence);
      break;
    }
    if (picked.length > 0 && wordsSoFar + w > maxWords) break;
    picked.push(/[.!?]$/.test(s) ? s : `${s}.`);
    wordsSoFar += w;
  }
  return picked.join(' ').trim();
}

function extractConciseNormieVerdictTakeaway(
  rawConclusion: string,
  auditObj: {
    name: string;
    ticker: string;
    grade: string;
    totalScore: number;
    scores: number[];
  }
): string {
  const cleaned = stripNonKasContrastTail(stripVerboseCodePathsForNormie(rawConclusion), auditObj.ticker);
  const sentences = splitProseSentences(cleaned);

  // Look for the closing ontological verdict sentence (matching Secret Genius Paragraph 6's final sentence)
  for (let i = sentences.length - 1; i >= 0; i--) {
    const s = sentences[i];
    if (!/^[A-Z"“‘]/.test(s)) continue;
    if (s.length < 36 || s.length > 260) continue;
    if (/GRADE evidence certainty/i.test(s)) continue;
    if (/\b(?:terminal\s+compliance\s+grade|compliance\s+grade\s+of|Total\s+Score|Across\s+the\s+six)\b/i.test(s)) continue;
    if (/\b(?:out\s+of|\/)\s*6(?:\.00?)?\b/i.test(s)) continue;
    if (/\b01\s*[:=]|\bInvariant\s*01\b/i.test(s)) continue;
    if ((s.match(/\//g) || []).length >= 2) continue;
    return /[.!?]$/.test(s) ? s : `${s}.`;
  }

  const [s1, s2, , , , s6] = auditObj.scores;
  if (s2 <= 0) {
    return 'It is not sound money or a decentralized physical ledger; it is a permissioned zero-joule settlement database operating without physical energetic cost.';
  }
  if (s1 <= 0) {
    return 'While active Proof-of-Work expends real physical energy, zero-joule insider pre-allocations or mandatory protocol taxes introduce Cantillon energy arbitrage that caps its monetary compliance.';
  }
  if (s6 >= 0.95 && auditObj.totalScore >= 5.75) {
    return 'Fair-launch Proof-of-Work combined with sub-second parallel BlockDAG settlement satisfies all six thermodynamic laws without orphan waste or corporate capture.';
  }
  return 'Real physical energy anchors the ledger above zero-joule databases, while its final grade reflects remaining single-chain, overlay, or logistical settlement constraints.';
}

export function buildCanonicalSingleInvariantNormieParagraph(
  auditObj: {
    ticker: string;
    name: string;
    architecture: string;
    invariants: InvariantData[];
  },
  invIdx: number,
  _options: {
    maxYear?: number;
    contemporaryVelocityContrast?: string;
  } = {}
): string {
  const invs = auditObj.invariants || [];
  const name = auditObj.name || auditObj.ticker || 'Asset';
  const ticker = String(auditObj.ticker || '').toUpperCase();
  const arch = auditObj.architecture || 'Audited Consensus Architecture';
  const costFloor = Number(invs[1]?.score) || 0;

  if (invIdx === 0) {
    const inv = invs[0];
    const hasDistinctGenius =
      Boolean(inv?.geniusParagraph) &&
      String(inv?.geniusParagraph || '').trim().length > String(inv?.paragraph || '').trim().length + 60;
    const geniusSentences = splitProseSentences(
      stripInlineScoreParentheticals(stripVerboseCodePathsForNormie(inv?.geniusParagraph || ''))
    );
    const evalIntro =
      geniusSentences[0] && /^Evaluating\b/i.test(geniusSentences[0])
        ? geniusSentences[0]
        : `Evaluating ${name} (${ticker}) against the six physical invariants of a sovereign ledger reveals the structural reality of its ${arch}.`;
    const rawSource = hasDistinctGenius
      ? inv?.paragraph || inv?.quickSummary || ''
      : inv?.quickSummary || inv?.paragraph || '';
    const body = compactNormieProseText(rawSource, 1, 44);
    if (/^Evaluating\b/i.test(body)) return body;
    if (/^At the foundational layer of Existential Sovereignty/i.test(body)) {
      return `${evalIntro} ${body}`.replace(/\s+/g, ' ').trim();
    }
    const cleanBody = /[.!?]$/.test(body) ? body : body ? `${body}.` : '';
    return `${evalIntro} At the foundational layer of Existential Sovereignty and Entity Decoupling, ${lowercaseLeadIfSafe(cleanBody)}`
      .replace(/\s+/g, ' ')
      .trim();
  }

  if (invIdx === 1) {
    const inv = invs[1];
    const hasDistinctGenius =
      Boolean(inv?.geniusParagraph) &&
      String(inv?.geniusParagraph || '').trim().length > String(inv?.paragraph || '').trim().length + 60;
    const secretLead = extractSecretLeadSentence(inv?.geniusParagraph, ticker);
    const hasSecretBridge = /^(This\b|At the second physical invariant)/i.test(secretLead);
    const fallbackLead =
      costFloor <= 0
        ? `This architecture rests upon a total violation of the Thermodynamic Cost Floor (E > 0), operating at strictly 0 Joules of physical consensus work.`
        : `This architecture is anchored directly to the Thermodynamic Cost Floor (E > 0) through irreversible electrical Proof-of-Work.`;
    const lead = hasSecretBridge ? secretLead : fallbackLead;
    const support = pickNonRedundantNormieSupport(
      lead,
      inv?.paragraph,
      inv?.quickSummary,
      hasDistinctGenius,
      ticker,
      1,
      40
    );
    return `${lead}${support ? ` ${support}` : ''}`.replace(/\s+/g, ' ').trim();
  }

  if (invIdx === 2) {
    const inv = invs[2];
    const hasDistinctGenius =
      Boolean(inv?.geniusParagraph) &&
      String(inv?.geniusParagraph || '').trim().length > String(inv?.paragraph || '').trim().length + 60;
    const secretLead = extractSecretLeadSentence(inv?.geniusParagraph, ticker);
    const hasSecretBridge = /^(Because\b|On Historical Immutability|Examining Historical Immutability)/i.test(
      secretLead
    );
    const fallbackLead =
      costFloor <= 0
        ? `Because ${name} is completely unanchored from physical energy expenditure, it fails Historical Immutability and the Physical Arrow of Time.`
        : `Because ${name} anchors its ledger to cumulative Proof-of-Work under Landauer’s Principle (ΔQ ≥ kB·T·ln2), it preserves Historical Immutability and the Physical Arrow of Time.`;
    const lead = hasSecretBridge ? secretLead : fallbackLead;
    const support = pickNonRedundantNormieSupport(
      lead,
      inv?.paragraph,
      inv?.quickSummary,
      hasDistinctGenius,
      ticker,
      1,
      40
    );
    return `${lead}${support ? ` ${support}` : ''}`.replace(/\s+/g, ' ').trim();
  }

  if (invIdx === 3) {
    const inv = invs[3];
    const hasDistinctGenius =
      Boolean(inv?.geniusParagraph) &&
      String(inv?.geniusParagraph || '').trim().length > String(inv?.paragraph || '').trim().length + 60;
    const secretLead = extractSecretLeadSentence(inv?.geniusParagraph, ticker);
    const hasSecretBridge = /^Under (the stress of )?a wartime/i.test(secretLead);
    const fallbackLead =
      costFloor <= 0
        ? `Under the stress of a wartime network partition, ${name}’s reliance on zero-joule quorum finality compromises its Dynamic Availability.`
        : `Under the stress of a wartime network partition, ${name}’s Proof-of-Work consensus preserves Dynamic Availability without BFT supermajority halt traps.`;
    const lead = hasSecretBridge ? secretLead : fallbackLead;
    const support = pickNonRedundantNormieSupport(
      lead,
      inv?.paragraph,
      inv?.quickSummary,
      hasDistinctGenius,
      ticker,
      1,
      42
    );
    return `${lead}${support ? ` ${support}` : ''}`.replace(/\s+/g, ' ').trim();
  }

  // Paragraph 5: Seamless narrative synthesis of Invariant 05 (State Machine Topology) + Invariant 06 (Thermodynamic Velocity M = 1.0)
  // Strictly follows the Secret Genius flow: NO inline numeric score spoilers, NO colon bullet fragments, and NO unsolicited Kaspa shills.
  const inv5 = invs[4];
  const inv6 = invs[5];
  const hasDistinctGenius5 =
    Boolean(inv5?.geniusParagraph) &&
    String(inv5?.geniusParagraph || '').trim().length > String(inv5?.paragraph || '').trim().length + 60;
  const hasDistinctGenius6 =
    Boolean(inv6?.geniusParagraph) &&
    String(inv6?.geniusParagraph || '').trim().length > String(inv6?.paragraph || '').trim().length + 60;
  const secretLead5 = extractSecretLeadSentence(inv5?.geniusParagraph, ticker);
  const lead5 = /^Examining [^.]*State Machine Topology/i.test(secretLead5)
    ? secretLead5
    : `Examining ${name}’s State Machine Topology exposes its underlying execution and state-isolation model.`;
  const support5 = pickNonRedundantNormieSupport(
    lead5,
    inv5?.paragraph,
    inv5?.quickSummary,
    hasDistinctGenius5,
    ticker,
    1,
    36
  );

  const secretLead6 = extractSecretLeadSentence(inv6?.geniusParagraph, ticker);
  const lead6 =
    /^(Evaluating|On|Examining|Auditing|Turning to|Assessing|Measuring|By generalizing) [^.]*Thermodynamic Velocity/i.test(
      secretLead6
    )
      ? secretLead6
      : `Evaluating ${name}’s Thermodynamic Velocity (M = 1.0) measures how efficiently concurrent consensus work settles across network propagation delays.`;
  const support6 = pickNonRedundantNormieSupport(
    lead6,
    inv6?.paragraph,
    inv6?.quickSummary,
    hasDistinctGenius6,
    ticker,
    1,
    38
  );

  return [lead5, support5, lead6, support6]
    .filter(Boolean)
    .join(' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function buildCanonicalNormieParagraphs(
  auditObj: {
    ticker: string;
    name: string;
    architecture: string;
    certainty?: string;
    totalScore?: number;
    grade?: string;
    conclusion?: string;
    invariants: InvariantData[];
    auditedAtTimelineYear?: string;
  },
  options: {
    maxYear?: number;
    contemporaryVelocityContrast?: string;
  } = {}
): string[] {
  const invs = auditObj.invariants || [];
  const scores = Array.from({ length: 6 }, (_, idx) => Number(invs[idx]?.score) || 0);
  const resolvedTotal =
    typeof auditObj.totalScore === 'number' && Number.isFinite(auditObj.totalScore)
      ? auditObj.totalScore
      : Number(scores.reduce((acc, v) => acc + v, 0).toFixed(2));
  const resolvedGrade =
    String(
      auditObj.grade || deriveGradeFromTotal(resolvedTotal, scores[1] ?? 0, scores[0] ?? 1)
    )
      .trim()
      .toUpperCase() || 'F';
  const certaintyTitle = formatCertaintyTitleCase(auditObj.certainty);
  const tk = String(auditObj.ticker || 'ASSET').toUpperCase();
  const name = auditObj.name || tk;

  const resolvedMaxYear =
    typeof options.maxYear === 'number'
      ? options.maxYear
      : auditObj.auditedAtTimelineYear && /^\d{4}$/.test(auditObj.auditedAtTimelineYear)
      ? Number(auditObj.auditedAtTimelineYear)
      : undefined;
  const effectiveOptions = {
    ...options,
    ...(resolvedMaxYear ? { maxYear: resolvedMaxYear } : {})
  };

  // Pick up to 3 concise verified receipts across distinct invariants for Sentence 1 of Paragraph 6
  const receiptCandidates: string[] = [];
  for (const inv of invs) {
    const cleanedReceipt = (inv?.receipts || [])
      .map((r) =>
        stripVerboseCodePathsForNormie(r)
          .split(/\s+[—–]\s+|:\s+/)[0]
          .replace(/\s+/g, ' ')
          .replace(/[.;,]+$/, '')
          .trim()
      )
      .find((r) => r.length >= 8 && r.length <= 64 && !/^Standard\s+Nakamoto\b/i.test(r));
    if (cleanedReceipt && !receiptCandidates.includes(cleanedReceipt)) {
      receiptCandidates.push(cleanedReceipt);
    }
    if (receiptCandidates.length >= 3) break;
  }
  if (receiptCandidates.length < 2) {
    for (const inv of invs) {
      const telClause = String(inv?.telemetry || '')
        .split(/[|;•]/)[0]
        .replace(/\s+/g, ' ')
        .trim();
      if (
        telClause.length >= 8 &&
        telClause.length <= 58 &&
        !receiptCandidates.includes(telClause)
      ) {
        receiptCandidates.push(telClause);
      }
      if (receiptCandidates.length >= 3) break;
    }
  }
  const conciseReceipts = receiptCandidates.slice(0, 3);
  const receiptClause =
    conciseReceipts.length > 0
      ? `, as key protocol records—including ${conciseReceipts.join(', ')}—are explicitly verifiable across official repositories and ledger telemetry`
      : ' across verified protocol repositories and mainnet ledger records';

  const [s1, s2, s3, s4, s5, s6] = scores.map((v) => v.toFixed(2));
  const takeaway = extractConciseNormieVerdictTakeaway(auditObj.conclusion || '', {
    name,
    ticker: tk,
    grade: resolvedGrade,
    totalScore: resolvedTotal,
    scores
  });
  const yearNote = resolvedMaxYear ? ` as of ${resolvedMaxYear}` : '';

  // Exact 3-sentence Secret Genius Paragraph 6 architecture:
  // 1) GRADE Evidence Certainty + Primary Verified Receipts
  // 2) Named 6-Invariant Score Rollcall -> Total Score out of 6.00 -> Terminal Compliance Grade
  // 3) Final Ontological Verdict Punchline LAST
  const paragraph6 = `Evaluating these findings through the GRADE evidence certainty framework${yearNote} yields a ${certaintyTitle} rating${receiptClause}. Across the six thermodynamic invariants, ${name} scores ${s1} on Existential Sovereignty, ${s2} on Thermodynamic Cost Floor, ${s3} on Historical Immutability, ${s4} on Dynamic Availability, ${s5} on State Machine Topology, and ${s6} on Thermodynamic Velocity, yielding a total score of ${resolvedTotal.toFixed(
    2
  )} out of 6.00 and a terminal compliance grade of ${resolvedGrade}. ${takeaway}`
    .replace(/\s+/g, ' ')
    .trim();

  return [
    buildCanonicalSingleInvariantNormieParagraph(auditObj, 0, effectiveOptions),
    buildCanonicalSingleInvariantNormieParagraph(auditObj, 1, effectiveOptions),
    buildCanonicalSingleInvariantNormieParagraph(auditObj, 2, effectiveOptions),
    buildCanonicalSingleInvariantNormieParagraph(auditObj, 3, effectiveOptions),
    buildCanonicalSingleInvariantNormieParagraph(auditObj, 4, effectiveOptions),
    paragraph6
  ];
}

