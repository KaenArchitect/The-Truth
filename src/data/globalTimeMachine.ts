import {
  type AuditData,
  type ConsensusFamily,
  type HistoricalSnapshot,
  type InvariantData,
  DEFAULT_SHORT_NAMES,
  DEFAULT_TITLES,
  buildCanonicalGeniusParagraphs,
  deriveGradeFromTotal,
  enforceEnergyArbitrageLawOnAudit,
  evaluateThermodynamicGate,
  mergeHistoricalSnapshots,
  synchronizeConclusionProseWithBubble
} from './rubricSpec.ts';
import { PRELOADED_AUDITS } from './preloadedAudits.ts';

export type GlobalTimelineYear =
  | '1913'
  | '1971'
  | '2000'
  | '2009'
  | '2016'
  | '2020'
  | '2024'
  | 'PRESENT';

export interface GlobalTimelineStop {
  id: GlobalTimelineYear;
  numericYear: number;
  buttonLabel: string;
  epochTitle: string;
  frontierSummary: string;
  significance: string;
}

export const GLOBAL_TIMELINE_STOPS: readonly GlobalTimelineStop[] = [
  {
    id: '1913',
    numericYear: 1913,
    buttonLabel: '1913',
    epochTitle: 'Pre-Federal Reserve Classical Gold Standard',
    frontierSummary: '1913 Fed Act Inflection · $20.67/oz Gold Specie · XAU 4.55 (B+) · USD (D)',
    significance:
      'Prior to the December 23, 1913 Federal Reserve Act chartering a 40% fractional-reserve central bank, commerce ran on cosmic bearer bullion (XAU, XAG) and $20.67/oz Gold Certificates redeemable on demand for physical gold coin—keeping USD anchored above E = 0 at Grade D (1.80).'
  },
  {
    id: '1971',
    numericYear: 1971,
    buttonLabel: '1971',
    epochTitle: 'Bretton Woods Collapse & Gold Severance',
    frontierSummary: 'Aug 15 Nixon Shock · Terminal $35/oz Window · XAU 4.45 (B+) · USD (D-)',
    significance:
      'Entering 1971, citizens remained barred from gold since 1933 while foreign central banks drained Fort Knox below $10B at $35/oz—compressing USD to a terminal 1.10 (Grade D-) right before Nixon slammed the gold window shut on August 15, 1971 and severed fiat to E = 0.'
  },
  {
    id: '2000',
    numericYear: 2000,
    buttonLabel: '2000',
    epochTitle: 'Post-Bretton Woods Unbacked Fiat Era',
    frontierSummary: 'After 1971 Gold Severance · Unbacked Fiat (USD = F · VOID) · XAU 4.40 (B+)',
    significance:
      'Following the August 15, 1971 Bretton Woods gold severance, global sovereign currencies (USD, EUR) operated at strictly 0.00 Joules of physical backing—locking USD in Failed (Grade F · VOID) while Physical Gold (XAU) and Silver (XAG) stood alone as Earth’s non-digital E > 0 anchors.'
  },
  {
    id: '2009',
    numericYear: 2009,
    buttonLabel: '2009',
    epochTitle: 'Genesis Block 0, QE1 & The Birth of Bitcoin',
    frontierSummary: 'Jan 3, 2009 Block 0 · Live SHA-256d PoW Genesis · BTC 6.00 (A+) · USD (F)',
    significance:
      'On January 3, 2009—amid GFC bank bailouts and the Fed’s $1.75T QE1 money-printing expansion—Satoshi Nakamoto mined Bitcoin Genesis Block 0 (“Chancellor on brink of second bailout for banks”), launching irreversible SHA-256d Proof-of-Work (E > 0) at 6.00 / 6.00 (Grade A+) as humanity’s sole digital thermodynamic currency.'
  },
  {
    id: '2016',
    numericYear: 2016,
    buttonLabel: '2016',
    epochTitle: 'Sequential PoW & DAO Bailout Era',
    frontierSummary: 'Sequential PoW Frontier · Post-DAO ETH PoW (D, 1.95) · BTC 5.25 (A-)',
    significance:
      'Before parallel BlockDAGs, UTXO covenants, or Wall Street Spot ETFs existed, Bitcoin led at 5.25 (A-). Ethereum still burned real Ethash GPU joules (E > 0), keeping ETH in Passed at Grade D (1.95) under its 72M premine and Block 1,920,000 DAO bailout cap.'
  },
  {
    id: '2020',
    numericYear: 2020,
    buttonLabel: '2020',
    epochTitle: 'DeFi Congestion & Pre-BlockDAG Era',
    frontierSummary: 'DeFi & VC PoS Wave · Pre-Merge ETH PoW (D, 1.80) · BTC 5.00 (A-)',
    significance:
      '1 MB base-layer fee spikes and DeFi gas auctions tested sequential PoW chains as VC-backed Proof-of-Stake networks (SOL, ADA, AVAX, NEAR, ALGO) launched at E = 0 (Grade F). Pre-Merge Ethereum remained Proof-of-Work in Passed at Grade D (1.80).'
  },
  {
    id: '2024',
    numericYear: 2024,
    buttonLabel: '2024',
    epochTitle: 'Post-Merge PoS & 1-BPS BlockDAG Era',
    frontierSummary: '1-BPS BlockDAG + CashTokens Era · Post-Merge ETH (F) · KAS 5.70 (A)',
    significance:
      'Ethereum’s EIP-3675 Merge eliminated mining work (E = 0), collapsing ETH into Failed (Grade F · VOID). Kaspa’s fair-launched 1-BPS GHOSTDAG took #1 at 5.70 (A), while Bitcoin Cash held the 1.00 State Topology frontier via native CashTokens covenants.'
  },
  {
    id: 'PRESENT',
    numericYear: 2026,
    buttonLabel: 'Present',
    epochTitle: 'Live 10-BPS Crescendo & Covenant Frontier',
    frontierSummary: 'Live 10-BPS Crescendo + Toccata Covenant Frontier · KAS 6.00 (A+)',
    significance:
      'Kaspa’s 10-BPS Crescendo Rust engine (100ms blocks) and Toccata native L1 covenants establish the live 6.00 / 6.00 (A+) Pareto frontier, recalibrating slower sequential PoW, ETF-custodied, and upper-layer carrier protocols against real-time physics.'
  }
] as const;

export function parseGlobalTimelineYear(raw: string | null | undefined): GlobalTimelineYear {
  const cleaned = String(raw || '')
    .trim()
    .toUpperCase();
  if (cleaned === '1913' || cleaned === '1920') return '1913';
  if (cleaned === '1971' || cleaned === '1960') return '1971';
  if (cleaned === '2000') return '2000';
  if (cleaned === '2009' || cleaned === '2008') return '2009';
  if (cleaned === '2016') return '2016';
  if (cleaned === '2020') return '2020';
  if (cleaned === '2024') return '2024';
  return 'PRESENT';
}

export function getGlobalTimelineStopIndex(year: GlobalTimelineYear): number {
  const idx = GLOBAL_TIMELINE_STOPS.findIndex((s) => s.id === year);
  return idx >= 0 ? idx : GLOBAL_TIMELINE_STOPS.length - 1;
}

export function getGlobalTimelineStop(year: GlobalTimelineYear): GlobalTimelineStop {
  return GLOBAL_TIMELINE_STOPS[getGlobalTimelineStopIndex(year)];
}

/**
 * Verified historical mainnet / physical commodity / sovereign currency genesis years.
 * Assets with genesisYear > stop.numericYear did not exist yet at that historical stop.
 */
const KNOWN_ASSET_GENESIS_YEARS: Record<string, number> = {
  // Cosmic physical elements & historical sovereign currencies
  XAU: 0,
  GOLD: 0,
  XAG: 0,
  SILVER: 0,
  XPT: 0,
  XPD: 0,
  CU: 0,
  COPPER: 0,
  TI: 0,
  U3O8: 0,
  GBP: 1694,
  USD: 1792,
  CHF: 1850,
  CAD: 1858,
  JPY: 1871,
  INR: 1935,
  CNY: 1948,
  AUD: 1966,
  RUB: 1992,
  EUR: 1999,

  // 2009: Birth of Live Bitcoin Mainnet (Jan 3, 2009 Satoshi Genesis Block 0)
  BTC: 2009,

  // 2011–2016 Mainnet Cohort
  NMC: 2011,
  LTC: 2011,
  PPC: 2012,
  XRP: 2012,
  DOGE: 2013,
  DGB: 2014,
  DASH: 2014,
  XMR: 2014,
  XLM: 2014,
  USDT: 2014,
  XEM: 2015,
  ETH: 2015,
  DCR: 2016,
  ETC: 2016,
  ZEC: 2016,
  WAVES: 2016,

  // 2017–2020 Mainnet Cohort
  BCH: 2017,
  ADA: 2017,
  TRX: 2017,
  BNB: 2017,
  LINK: 2017,
  DAI: 2017,
  RENDER: 2017,
  FIL_ICO: 2017,
  EOS: 2018,
  XTZ: 2018,
  BSV: 2018,
  RVN: 2018,
  LN: 2018,
  QNT: 2018,
  QRL: 2018,
  USDC: 2018,
  WBTC: 2019,
  ATOM: 2019,
  ALGO: 2019,
  HBAR: 2019,
  ERG: 2019,
  STX: 2019,
  SOL: 2020,
  DOT: 2020,
  AVAX: 2020,
  NEAR: 2020,
  FIL: 2020,
  UNI: 2020,
  AAVE: 2020,
  AXS: 2020,
  SHIB: 2020,
  FLOW: 2020,
  EGLD: 2020,
  INJ: 2020,

  // 2021–2024 Mainnet Cohort
  KAS: 2021,
  ICP: 2021,
  TON: 2021,
  PI: 2021,
  MINA: 2021,
  ALPH: 2021,
  FLR: 2022,
  APT: 2022,
  OP: 2022,
  APE: 2022,
  STRK: 2022,
  NEXA: 2022,
  RXD: 2022,
  SUI: 2023,
  ARB: 2023,
  TIA: 2023,
  SEI: 2023,
  TAO: 2023,
  ZEPH: 2023,
  AERO: 2023,
  KOMMS: 2023,
  ORDI: 2023,
  GEEK: 2024,
  NACHO: 2024,
  KANGO: 2024,
  WLF: 2024,
  CC: 2024,
  GRAM: 2024,
  HYPE: 2024,
  S: 2024,
  ZRO: 2024,

  // 2025–2026 Mainnet Cohort
  QUAI: 2025,
  IGRA: 2025,
  MONAD: 2025,
  BERA: 2025,
  NIGHT: 2025,
  PIEVERSE: 2025,
  PROS: 2025,
  KSD: 2026,
  KUSDT: 2026,
  QBT: 2026,
  QTC: 2026,
  ZKAS: 2026
};

export function resolveAssetGenesisYear(ticker: string, audit?: AuditData | null): number {
  const clean = String(ticker || audit?.ticker || '')
    .trim()
    .toUpperCase();
  if (clean && KNOWN_ASSET_GENESIS_YEARS[clean] !== undefined) {
    return KNOWN_ASSET_GENESIS_YEARS[clean];
  }
  if (audit?.consensusFamily === 'PHYSICAL_COMMODITY') {
    return 0;
  }
  if (audit) {
    const corpus = `${audit.conclusion || ''} ${audit.invariants?.[0]?.paragraph || ''} ${
      audit.invariants?.[0]?.geniusParagraph || ''
    } ${audit.invariants?.[0]?.telemetry || ''}`;
    const launchMatch = corpus.match(
      /\b(?:launched|genesis|mainnet|forked|created|founded|minted|chartered)\b[^.]{0,48}?\b(1[789]\d{2}|200[0-9]|201[0-9]|202[0-6])\b/i
    );
    if (launchMatch) {
      return Number(launchMatch[1]);
    }
    const anyYearMatches = corpus.match(/\b(200[89]|201[0-9]|202[0-6])\b/g);
    if (anyYearMatches && anyYearMatches.length > 0) {
      const years = anyYearMatches.map((y) => Number(y)).filter((n) => n >= 2008 && n <= 2026);
      if (years.length > 0) {
        return Math.min(...years);
      }
    }
  }
  return 2025;
}

export function resolveEarliestTimelineStopForAsset(
  ticker: string,
  audit?: AuditData | null
): GlobalTimelineYear {
  const genesisYear = resolveAssetGenesisYear(ticker, audit);
  if (genesisYear <= 1913) return '1913';
  if (genesisYear <= 1971) return '1971';
  if (genesisYear <= 2000) return '2000';
  if (genesisYear <= 2009) return '2009';
  if (genesisYear <= 2016) return '2016';
  if (genesisYear <= 2020) return '2020';
  if (genesisYear <= 2024) return '2024';
  return 'PRESENT';
}

interface HistoricalYearOverrideSpec {
  architecture?: string;
  consensusFamily?: ConsensusFamily;
  conclusion: string;
  scores: [number, number, number, number, number, number];
  frontierRefs?: Partial<Record<'01' | '02' | '03' | '04' | '05' | '06', string>>;
  telemetry?: Partial<Record<'01' | '02' | '03' | '04' | '05' | '06', string>>;
  quickSummaries?: Partial<Record<'01' | '02' | '03' | '04' | '05' | '06', string>>;
  normieNotes?: Partial<Record<'01' | '02' | '03' | '04' | '05' | '06', string>>;
  geniusNotes?: Partial<Record<'01' | '02' | '03' | '04' | '05' | '06', string>>;
  receipts?: Partial<Record<'01' | '02' | '03' | '04' | '05' | '06', string[]>>;
}

type HistoricalYearKey = '1913' | '1971' | '2000' | '2009' | '2016' | '2020' | '2024';

const HISTORICAL_ASSET_OVERRIDES: Record<
  HistoricalYearKey,
  Partial<Record<string, HistoricalYearOverrideSpec>>
> = {
  '1913': {
    XAU: {
      architecture: 'Cosmic r-Process Atomic Bullion (Au-79 • 1913 Pre-Fed Classical Gold Standard)',
      conclusion:
        'In 1913—at the culmination of the Classical Gold Standard prior to Federal Reserve elastic note expansion, 1933 domestic confiscation, or digital Proof-of-Work—Physical Gold stood as the undisputed #1 monetary anchor on Earth at 4.55 / 6.00 (Grade B+).',
      scores: [1.0, 0.95, 0.9, 0.75, 0.7, 0.25],
      frontierRefs: {
        '05': 'Direct $20 Saint-Gaudens Bearer Coinage (Pre-Fed 1913)',
        '06': '1913 Armored Rail & Steamship Specie Clearing'
      },
      telemetry: {
        '04': '100% offline bearer coinage prior to 1914 WWI gold embargoes and 1933 Executive Order 6102 domestic seizure.',
        '05': 'Circulated directly as $10/$20 US gold coins alongside 100%-backed Gold Certificates prior to Federal Reserve fractional notes and 1971 COMEX paper leverage.',
        '06': 'Highest $/kg value density of any 1913 money: settles large sums in compact armored express boxes, outpacing bulkier silver and multi-ton copper freight.'
      },
      normieNotes: {
        '04': 'In 1913, before the Federal Reserve and 1933 gold confiscation, citizens freely carried physical gold coins for offline trade, though cross-ocean settlement stopped at naval blockades.',
        '05': 'Before central-bank fractional notes, 100:1 LBMA paper gold, and ETFs existed, gold circulated directly as everyday $20 coins—losing points only to physical weight and vaulting.',
        '06': 'With zero digital networks in 1913, gold’s high value per kilogram made armored rail and steamship specie boxes the fastest way on Earth to settle real energetic wealth—moving far less tonnage per dollar than silver or copper.'
      }
    },
    XAG: {
      architecture: 'Cosmic Supernova Bullion (Ag-47 • 1913 Morgan/Barber Silver Coinage Era)',
      conclusion:
        'In 1913, circulating directly in everyday pockets as 90%-silver Morgan and Barber coinage alongside 1-to-1 Silver Certificates, Physical Silver scored 4.10 / 6.00 (Grade B).',
      scores: [1.0, 0.85, 0.85, 0.65, 0.55, 0.2],
      frontierRefs: {
        '05': '1913 Circulating Silver Dollar & Certificate Coinage',
        '06': '1913 Value-Density Bullion Freight Benchmark'
      },
      telemetry: {
        '06': '~35x heavier per dollar than gold in 1913: transferring equivalent value requires multi-crate railcars and longer counting/assay handling.'
      },
      normieNotes: {
        '05': 'In 1913, 90%-silver coins and 1-to-1 Silver Certificates served as everyday pocket money before 1965 base-metal clad coinage and COMEX paper futures took over.',
        '06': 'Because silver held roughly ~35x less value per pound than gold in 1913, settling large balances required hauling dozens of heavy coin crates by rail and steamship, slowing value transfer below gold.'
      }
    },
    CU: {
      architecture: 'Elemental Base Metal Bullion (Cu-29 • 1913 Circulating Bronze Penny & Industrial Barter)',
      conclusion:
        'In 1913, backed by cosmic nucleosynthesis and coal-smelted ore extraction while trailing Gold and Silver in value-to-weight density, Physical Copper scored 3.85 / 6.00 (Grade C+).',
      scores: [1.0, 0.9, 0.85, 0.55, 0.38, 0.17],
      telemetry: {
        '06': 'Low base-metal value density (~$0.15/lb in 1913): moving institutional purchasing power requires entire freight trains and bulk colliers.'
      },
      normieNotes: {
        '06': 'As a base metal worth pennies per pound in 1913, transferring large economic value in physical copper required loading entire railcars and cargo steamers, making settlement noticeably slower than silver or gold.'
      }
    },
    CHF: {
      architecture: 'Latin Monetary Union / Swiss National Bank Gold-Backed Franc (1913)',
      consensusFamily: 'ENERGY_ARBITRAGED_POW',
      conclusion:
        'In 1913, redeemable for gold coin under Latin Monetary Union specie parity at the Swiss National Bank, the Swiss Franc operated as an energy-arbitraged gold certificate overlay at 1.75 / 6.00 (Grade D).',
      scores: [0.0, 0.35, 0.5, 0.45, 0.3, 0.15]
    },
    GBP: {
      architecture: 'Classical Gold Sovereign Standard Pound Sterling (1913 Pre-WWI Apex)',
      consensusFamily: 'ENERGY_ARBITRAGED_POW',
      conclusion:
        'In 1913—one year before Britain suspended citizen gold Sovereign redemptions at the outbreak of WWI in August 1914—Pound Sterling operated as a gold-redeemable Bank of England note overlay at 1.75 / 6.00 (Grade D).',
      scores: [0.0, 0.35, 0.5, 0.45, 0.3, 0.15]
    },
    CAD: {
      architecture: '1910 Currency Act $20.67/oz Gold Sovereign Standard Canadian Dollar (1913 Pre-WWI)',
      consensusFamily: 'ENERGY_ARBITRAGED_POW',
      conclusion:
        'In 1913—prior to Canada’s August 1914 Finance Act wartime suspension of gold convertibility—Dominion notes were redeemable on demand for physical gold coin at $20.67/oz alongside Ottawa Royal Mint Gold Sovereigns, scoring 1.75 / 6.00 (Grade D).',
      scores: [0.0, 0.35, 0.5, 0.45, 0.3, 0.15]
    }
  },
  '1971': {
    XAU: {
      architecture: 'Cosmic r-Process Atomic Bullion (Au-79 • 1971 Bretton Woods Rupture)',
      conclusion:
        'In 1971—as European central banks redeemed dying $35/oz paper dollars for physical bullion and forced Nixon’s August 15 gold severance—Physical Gold proved its cosmic sovereignty at 4.45 / 6.00 (Grade B+).',
      scores: [1.0, 0.95, 0.9, 0.7, 0.68, 0.22],
      frontierRefs: {
        '05': '1971 Sovereign Bullion Repatriation (Pre-COMEX Futures Launch)',
        '06': '1971 Naval & Cargo Jet Bullion Settlement'
      },
      telemetry: {
        '04': 'Domestic US citizen ownership still barred under EO 6102 (until Dec 1974), while European central banks airlifted and shipped physical bars out of NY Fed.',
        '05': 'Post-1968 London Gold Pool collapse exposed paper $35/oz suppression right before COMEX gold futures launched in 1974.',
        '06': 'High value density lets European central banks airlift 400-oz NY Fed bullion bars via jet/warship faster per dollar than bulkier silver or copper.'
      },
      normieNotes: {
        '04': 'Even while US citizens were still barred from holding bullion under 1933 rules, European central banks rushed to pull physical gold out of New York in 1971.',
        '05': 'In 1971, physical bullion demand broke the $35/oz Bretton Woods paper cap—proving vaulted metal always outlasts unbacked paper promises.',
        '06': 'Gold’s compact value per kilogram allowed European central banks to airlift and ship sovereign reserves out of New York far faster per dollar than bulkier silver or multi-ton copper.'
      }
    },
    XAG: {
      architecture: 'Cosmic Supernova Bullion (Ag-47 • 1971 Post-Coinage-Act Bullion Transition)',
      conclusion:
        'In 1971—after the 1965 Coinage Act and 1968 termination of US Silver Certificate redemptions drove Gresham’s Law hoarding of pre-1965 90% silver—Physical Silver scored 4.00 / 6.00 (Grade B-).',
      scores: [1.0, 0.85, 0.85, 0.62, 0.5, 0.18],
      telemetry: {
        '06': '~25–30x more mass per dollar than gold in 1971: wholesale settlement requires heavy armored trucking and multi-day bar assay queues.'
      },
      normieNotes: {
        '05': 'By 1971, citizens had hoarded nearly every pre-1965 90% silver coin out of circulation under Gresham’s Law after Washington replaced silver coinage with copper-nickel tokens.',
        '06': 'Because silver carried ~25–30x less value per kilogram than gold in 1971, moving equivalent purchasing power required hauling tons of 1,000-oz bars rather than compact air-cargo parcels.'
      }
    },
    CU: {
      architecture: 'Elemental Base Metal Bullion (Cu-29 • 1971 Pre-1982 95%-Copper Cent Era)',
      conclusion:
        'In 1971—while US Lincoln cents still contained 95% solid copper prior to 1982 zinc debasement—Physical Copper scored 3.80 / 6.00 (Grade C+), constrained strictly by industrial bulk mass.',
      scores: [1.0, 0.9, 0.85, 0.55, 0.36, 0.14],
      telemetry: {
        '06': 'Industrial base-metal mass (~$0.50/lb in 1971): settling institutional sums requires thousands of tonnes on slow maritime bulk freighters.'
      },
      normieNotes: {
        '06': 'As unit value drops from gold to silver to ~$0.50/lb copper in 1971, transferring equivalent economic value requires moving thousands of tons via warehouse cranes and ocean freighters.'
      }
    },
    CHF: {
      architecture: 'Swiss National Bank Constitutional 40% Gold-Backed Franc (1971)',
      consensusFamily: 'ENERGY_ARBITRAGED_POW',
      conclusion:
        'In 1971, backed by Switzerland’s constitutional 40% physical gold reserve mandate (and actively redeeming US Dollars for Treasury gold ahead of Aug 15), the Swiss Franc scored 1.50 / 6.00 (Grade D-).',
      scores: [0.0, 0.3, 0.45, 0.4, 0.25, 0.1]
    },
    GBP: {
      architecture: 'Bretton Woods $2.40 Devalued Pound Sterling (1971 Terminal Peg)',
      consensusFamily: 'ENERGY_ARBITRAGED_POW',
      conclusion:
        'In 1971, following its 1967 devaluation to $2.40 and Britain’s August 1971 request for US gold cover right before Nixon closed the window, Pound Sterling scored 1.05 / 6.00 (Grade D-).',
      scores: [0.0, 0.15, 0.25, 0.35, 0.2, 0.1]
    }
  },
  '2000': {
    XAU: {
      architecture: 'Cosmic r-Process Atomic Bullion (Au-79 • 2000 Post-Bretton Woods Sole Anchor)',
      conclusion:
        'In 2000—twenty-nine years after the 1971 Bretton Woods severance unanchored every fiat currency on Earth and nine years before Bitcoin mainnet—Physical Gold stood alone at #1 with 4.40 / 6.00 (Grade B+).',
      scores: [1.0, 0.95, 0.9, 0.7, 0.65, 0.2],
      frontierRefs: {
        '05': 'Allocated Physical Bullion (Post-1974 Citizen Re-Legalization)',
        '06': 'Pre-Bitcoin Physical Bullion Settlement Ceiling (2000)'
      },
      telemetry: {
        '06': 'Fastest physical E > 0 value transfer per kg via armored jet cargo, prior to digital Proof-of-Work.'
      },
      normieNotes: {
        '01': 'In 2000, with every government currency on Earth completely unbacked since 1971 and Bitcoin not yet invented, Physical Gold was humanity’s sole sovereign monetary standard.',
        '06': 'Before Satoshi launched Proof-of-Work in 2009, no E > 0 digital money existed—making high-value-density armored gold flights faster per dollar settled than multi-ton silver or copper freight.'
      }
    },
    XAG: {
      architecture: 'Cosmic Supernova Bullion (Ag-47 • 2000 Post-Bretton Woods Benchmark)',
      conclusion:
        'In 2000, alongside Gold in a world of 100% unbacked post-Bretton Woods fiat currencies, Physical Silver scored 3.95 / 6.00 (Grade B-).',
      scores: [1.0, 0.85, 0.85, 0.6, 0.48, 0.17],
      telemetry: {
        '06': '~55x lower value density than gold in 2000: moving equivalent dollar value requires ~55x more physical bar tonnage.'
      },
      normieNotes: {
        '06': 'Trading ~55x cheaper per ounce than gold in 2000, physical silver required hauling ~55x more metallic weight to settle the same dollar transfer, slowing logistics from air courier parcels to heavy freight.'
      }
    },
    CU: {
      architecture: 'Elemental Base Metal Bullion (Cu-29 • 2000 Physical Commodity Benchmark)',
      conclusion:
        'In 2000, anchored by unforgeable smelting joules in an era of 100% unbacked sovereign fiat, Physical Copper scored 3.78 / 6.00 (Grade C+), trailing Silver and Gold on bulk transport friction.',
      scores: [1.0, 0.9, 0.85, 0.55, 0.36, 0.12],
      telemetry: {
        '06': 'Low ~$1,800/tonne value density in 2000: settling large sums requires multi-week LME/COMEX warehouse load-outs and ocean container shipping.'
      },
      normieNotes: {
        '06': 'At ~$1,800 per metric ton in 2000, settling just $10M in physical copper meant loading and shipping over 5,500 metric tons of cathode across ports and container vessels.'
      }
    }
  },
  '2009': {
    XAU: {
      architecture: 'Cosmic r-Process Atomic Bullion (Au-79 • 2009 QE1 Safe-Haven Benchmark)',
      conclusion:
        'In 2009—as the Federal Reserve unleashed $1.75T in QE1 zero-joule money printing and Satoshi Nakamoto launched live Bitcoin Proof-of-Work—Physical Gold scored 4.38 / 6.00 (Grade B), newly surpassed on digital velocity by Bitcoin.',
      scores: [1.0, 0.95, 0.88, 0.7, 0.65, 0.2],
      frontierRefs: {
        '06': 'BTC 600s Proof-of-Work Mainnet Genesis (Jan 3, 2009 Block 0)'
      },
      telemetry: {
        '06': 'Top physical $/kg air-freight velocity among metals, yet newly eclipsed by 10-minute digital SHA-256d Proof-of-Work.'
      },
      normieNotes: {
        '06': 'In January 2009, Bitcoin’s Genesis Block 0 dematerialized energetic scarcity onto the internet—outpacing even high-density air-freighted gold, which still outran heavier silver and copper.'
      }
    },
    XAG: {
      architecture: 'Cosmic Supernova Bullion (Ag-47 • 2009 QE1 Benchmark)',
      conclusion:
        'In 2009, providing zero-counterparty physical refuge during QE1 monetary expansion while trailing newly launched digital Proof-of-Work velocity, Physical Silver scored 3.92 / 6.00 (Grade B-).',
      scores: [1.0, 0.85, 0.85, 0.6, 0.47, 0.15],
      telemetry: {
        '06': '~65x more physical mass per dollar than gold in 2009, compounding armored freight and assay delays behind digital PoW.'
      },
      normieNotes: {
        '06': 'At a ~65:1 gold-to-silver ratio in 2009, transferring equivalent value in physical silver meant shipping ~65x more metallic weight than gold—and took weeks compared to 10-minute Bitcoin blocks.'
      }
    },
    CU: {
      architecture: 'Elemental Base Metal Bullion (Cu-29 • 2009 QE1 Industrial Commodity Benchmark)',
      conclusion:
        'In 2009, anchored by open-pit extraction and electrolytic refining energy while newly outpaced by digital Proof-of-Work settlement, Physical Copper scored 3.76 / 6.00 (Grade C+).',
      scores: [1.0, 0.9, 0.85, 0.55, 0.36, 0.1],
      telemetry: {
        '06': 'Thousands of tonnes per $10M transferred: 4–8 week maritime cathode freight trails silver, gold, and 600s Bitcoin PoW.'
      },
      normieNotes: {
        '06': 'Because copper’s value per kilogram sits thousands of times below gold, physical value transfer requires multi-week ocean cargo shipping and port crane load-outs.'
      }
    }
  },
  '2016': {
    BTC: {
      architecture: 'SHA-256d Sequential PoW • Pre-SegWit / Pre-ETF Era (2016 Frontier Leader)',
      conclusion:
        'In 2016—before parallel Proof-of-Work BlockDAGs, Layer-1 UTXO covenants, or Wall Street Spot ETFs existed—Bitcoin stood as the #1 sovereign monetary protocol on Earth at 5.25 / 6.00 (Grade A-).',
      scores: [0.95, 1.0, 1.0, 0.75, 0.9, 0.65],
      frontierRefs: {
        '04': 'Per-Block PoW DAA (DigiShield / CryptoNote)',
        '05': 'BTC Stateless UTXO (Pre-Covenant Era)',
        '06': '120s–150s Fair-Launch Sequential PoW (XMR / LTC)'
      },
      telemetry: {
        '01': '0 premine, 0 tax, 0 Wall Street ETF custody; mild Bitmain/AntPool/F2Pool ASIC pool concentration during Blocksize War.',
        '04': '2,016-block (~14-day) difficulty epoch trails per-block PoW retargeting under severe partition stress.',
        '05': 'Stateless UTXO cash model avoids Ethereum’s 2016 DAO reentrancy catastrophe; 1 MB blocks beginning to fill.',
        '06': '600s sequential PoW trails 120s–150s Scrypt/CryptoNight PoW chains prior to parallel BlockDAG invention.'
      },
      normieNotes: {
        '01': 'In 2016, Bitcoin had zero premine, zero VC coins, and zero Wall Street ETF custodians—losing 0.05 only to rising ASIC mining-pool concentration.',
        '04': 'Bitcoin stayed live across global splits without Proof-of-Stake halts, trailing only newer PoW coins that adjusted difficulty every block instead of every 2,016 blocks.',
        '05': 'While Ethereum’s shared smart-contract state suffered the 2016 DAO hack, Bitcoin’s stateless UTXO model remained rock-solid as blocks began approaching the 1 MB cap.',
        '06': 'Before 1-second or 100ms BlockDAGs existed, 10-minute Bitcoin blocks trailed only 2-to-2.5-minute sequential PoW peers like Monero and Litecoin.'
      }
    },
    LTC: {
      architecture: 'Scrypt ASIC Sequential PoW • 150s Fair-Launch Cash Rail (2016)',
      conclusion:
        'In 2016, Litecoin’s fair-launched 2.5-minute Scrypt Proof-of-Work chain scored 4.95 / 6.00 (Grade A-)—delivering 4x faster on-chain confirmation than Bitcoin with sub-cent UTXO fees before parallel BlockDAGs existed.',
      scores: [0.9, 0.95, 0.95, 0.55, 0.85, 0.75],
      frontierRefs: {
        '06': 'Fast Fair-Launch Sequential PoW Frontier (2016)'
      },
      telemetry: {
        '03': 'Plaintext UTXO chain (~8 GB full ledger in 2016, prior to 2022 MWEB extension blocks).',
        '06': '150s Scrypt PoW confirmation runs 4x faster than Bitcoin with sub-cent cash fees.'
      },
      normieNotes: {
        '03': 'Before adding MWEB privacy extension blocks in 2022, Litecoin’s entire 2016 UTXO history fit in ~8 GB and verified cleanly from Genesis on any laptop.',
        '06': 'Against the 2016 Proof-of-Work field, 2.5-minute Litecoin blocks settled 4x faster than Bitcoin at sub-cent fees.'
      }
    },
    XAU: {
      architecture: 'Cosmic r-Process Atomic Bullion (Au-79 • 2016 Pre-BlockDAG Benchmark)',
      conclusion:
        'In 2016, Physical Gold scored 4.35 / 6.00 (Grade B)—combining immaculate cosmic sovereignty and thermodynamic extraction cost with zero digital wire velocity.',
      scores: [1.0, 0.9, 0.85, 0.7, 0.7, 0.2],
      frontierRefs: {
        '06': '2016 Sequential PoW Settlement (120s–600s)'
      },
      telemetry: {
        '06': 'Highest $/kg bullion air-cargo velocity, yet 2013–2017 Bundesbank repatriation took 4 years vs 2.5–10m PoW blocks.'
      },
      normieNotes: {
        '06': 'Gold transfers value faster than silver or copper because millions of dollars fit into an armored air-cargo crate, yet multi-year central-bank repatriations could not compete with 2.5-to-10-minute Proof-of-Work chains.'
      }
    },
    XMR: {
      architecture: 'CryptoNight PoW • Ring Signatures + Per-Block DAA (2016)',
      conclusion:
        'In 2016, Monero scored 4.25 / 6.00 (Grade B)—pairing fair-launched CryptoNight Proof-of-Work and per-block difficulty adjustment with early ring-signature privacy.',
      scores: [0.9, 0.85, 0.8, 0.65, 0.45, 0.6],
      frontierRefs: {
        '04': 'Per-Block CryptoNote DAA',
        '06': '120s Sequential PoW Cadence'
      }
    },
    XAG: {
      architecture: 'Cosmic Supernova Bullion (Ag-47 • 2016 Pre-BlockDAG Benchmark)',
      conclusion:
        'In 2016, Physical Silver scored 3.90 / 6.00 (Grade C+)—anchored by cosmic genesis purity and industrial ore extraction energy, tempered by bulk physical settlement friction.',
      scores: [1.0, 0.8, 0.85, 0.6, 0.5, 0.15],
      telemetry: {
        '06': '~75x more physical bar weight per dollar than gold in 2016, slowing cross-border clearing into multi-ton freight.'
      },
      normieNotes: {
        '06': 'Because silver held ~75x less value per kilogram than gold in 2016, settling equivalent value required moving ~75x more physical tonnage through armored trucks, customs, and assays.'
      }
    },
    CU: {
      architecture: 'Elemental Base Metal Bullion (Cu-29 • 2016 Sequential PoW Era Benchmark)',
      conclusion:
        'In 2016, Physical Copper scored 3.74 / 6.00 (Grade C+)—combining cosmic genesis purity and smelting joule density with multi-ton cargo shipping friction against sequential Proof-of-Work.',
      scores: [1.0, 0.9, 0.85, 0.55, 0.35, 0.09],
      telemetry: {
        '06': '~$4,800/tonne density in 2016: >2,000 metric tons of cathode required per $10M settled via 4–8 week maritime freight.'
      },
      normieNotes: {
        '06': 'At ~$4,800 per metric ton in 2016, moving $10M of value in physical copper required shipping over 2,000 tons of metal across ocean container lanes—far slower than compact gold bars or digital PoW.'
      }
    },
    ZEC: {
      architecture: 'Equihash GPU PoW • Sprout Ceremony + 20% Founders’ Tax (Oct 2016 Launch)',
      consensusFamily: 'ENERGY_ARBITRAGED_POW',
      conclusion:
        'Launching October 28, 2016 with a mandatory 20% Founders’ Reward coinbase tax and trusted-setup Sprout circuit, Zcash triggered the Sovereignty-Compromise & Energy-Arbitrage cap from Block 0 (1.60 / 6.00, Grade D-).',
      scores: [0.0, 0.25, 0.35, 0.55, 0.2, 0.25],
      telemetry: {
        '01': 'Mandatory 20% Founders’ Reward coinbase tax + Electric Coin Company trademark governance (0.00 Capped).',
        '02': 'Equihash GPU PoW diluted by mandatory zero-work insider coinbase extraction (clamped at 0.25).',
        '03': '6-party Sprout trusted-setup toxic-waste ceremony (containing dormant CVE-2019-7167 soundness flaw).'
      }
    },
    DOGE: {
      architecture: 'Carrier-Subordinated Scrypt AuxPoW Over Litecoin • 10k/min Uncapped Tail (2016)',
      conclusion:
        'By 2016—following Block 371,337 AuxPoW merged mining with Litecoin (September 2014) and Block 600,000 transition (2015) to uncapped 10,000 DOGE/min perpetual inflation—Dogecoin calibrated at 2.63 / 6.00 (Grade C-) under Carrier Subordination.',
      scores: [0.75, 0.25, 0.55, 0.45, 0.45, 0.18],
      telemetry: {
        '02': '0.00-marginal-Joule CAuxPow piggyback on Litecoin Scrypt templates + 10,000 DOGE/min uncapped tail since Block 600,000.',
        '05': 'Legacy non-SegWit P2PKH/P2SH UTXO fork of Litecoin (~1 MB 60s blocks) with zero L1 covenants.',
        '06': 'Carrier-subordinated 60s CAuxPow headers strictly capped at ≤ 0.18 below parent Litecoin (M_DOGE < M_LTC < 1.0).'
      },
      normieNotes: {
        '05': 'In 2016, Dogecoin ran a clean, freeze-free UTXO ledger forked from Litecoin, but lacked native smart-contract covenants and retained legacy scriptSig transaction malleability.',
        '06': 'Although Dogecoin produced 60-second blocks in 2016, Carrier Subordination caps zero-marginal-joule AuxPoW chains at ≤ 0.18 strictly below their parent Litecoin Scrypt carrier.'
      },
      geniusNotes: {
        '05': '[2016 Mainnet Pareto-Frontier Calibration — Score 0.45 / 1.00]: Examining Dogecoin’s State Machine Topology in 2016 (`dogecoin/dogecoin` `v1.10.x`) reveals a stateless `P2PKH`/`P2SH` UTXO fork (`MAX_BLOCK_SIZE = 1,000,000` bytes per 60s interval) free of Ethereum’s 2016 DAO shared-account reentrancy locks or protocol freeze keys, yet lagging parent Litecoin upgrade paths with unfixed legacy `scriptSig` transaction malleability and zero native Layer-1 covenant opcodes.',
        '06': '[2016 Mainnet Pareto-Frontier Calibration — Score 0.18 / 1.00]: On Thermodynamic Velocity (`M_DOGE < M_LTC < 1.0`), Dogecoin’s 60-second `CAuxPow` headers (`nPowTargetSpacing = 60s`) were stamped as zero-marginal-joule byproducts from parent Litecoin Scrypt pool work templates (`ΔE_marginal = 0`) while incurring elevated single-chain stale/orphan rates—clamping Dogecoin at the rubric’s `0.18` AuxPoW velocity ceiling strictly below standalone 150-second Litecoin (`0.75`) and 600-second Bitcoin (`0.65`).'
      }
    }
  },
  '2020': {
    BTC: {
      architecture: 'SHA-256d Sequential PoW • SegWit Active / Pre-ETF Era (2020 Frontier Leader)',
      conclusion:
        'In 2020—prior to Wall Street ETFs and Kaspa’s parallel BlockDAG launch—Bitcoin led all monetary networks at 5.00 / 6.00 (Grade A-), even as 1 MB base-layer fee spikes pushed retail users toward custodial wallets and early Lightning hubs.',
      scores: [0.95, 1.0, 1.0, 0.7, 0.75, 0.6],
      frontierRefs: {
        '04': 'ASERT / Per-Block PoW DAA (2020)',
        '05': 'Stateless UTXO Base (1 MB Congestion Era)',
        '06': 'Fast Sequential PoW Frontier (Pre-BlockDAG 2020)'
      },
      telemetry: {
        '01': 'Immaculate L1 rules, 0 ETF custody in 2020; Chinese/global ASIC pool template concentration (>60% top 4 pools).',
        '05': 'SegWit UTXO base clean, but recurring $10–$30 mempool fee spikes push small transfers off Layer 1.',
        '06': '600s sequential PoW (~5–7 TPS) prior to November 2021 parallel BlockDAG launch.'
      }
    },
    LTC: {
      architecture: 'Scrypt Merge-Mined ASIC PoW • SegWit Cash Rail (2020)',
      conclusion:
        'In 2020, Litecoin scored 4.70 / 6.00 (Grade B+)—maintaining reliable Scrypt Proof-of-Work uptime and fast 150-second UTXO transfers ahead of MWEB activation and BlockDAG competition.',
      scores: [0.9, 0.9, 0.95, 0.5, 0.75, 0.7]
    },
    XAU: {
      architecture: 'Cosmic r-Process Atomic Bullion (Au-79 • 2020 Pandemic Flight Stress)',
      conclusion:
        'During 2020’s pandemic flight lockdowns, Physical Gold scored 4.30 / 6.00 (Grade B)—proving zero counterparty default risk while air-cargo bottlenecks widened physical-to-COMEX delivery spreads.',
      scores: [1.0, 0.9, 0.85, 0.7, 0.7, 0.15],
      telemetry: {
        '06': 'Compact air-cargo value density beat bulk metals in 2020, though grounded commercial flights blew out London-to-COMEX EFP delivery spreads.'
      },
      normieNotes: {
        '06': 'Even when 2020 commercial flight groundings disrupted London-to-New-York bullion airlifts, gold’s high value per kilogram allowed chartered air deliveries that multi-ton silver and copper cargoes could not match.'
      }
    },
    XMR: {
      architecture: 'RandomX CPU PoW • Bulletproofs + Dynamic Blocks (2020)',
      conclusion:
        'Following its November 2019 RandomX CPU Proof-of-Work upgrade and Bulletproofs range proofs, Monero scored 4.10 / 6.00 (Grade B) against the 2020 pre-BlockDAG frontier.',
      scores: [0.9, 0.85, 0.8, 0.6, 0.4, 0.55]
    },
    BCH: {
      architecture: 'SHA-256d Minority PoW • 32 MB UTXO + ASERT Per-Block DAA (2020)',
      conclusion:
        'By late 2020—after activating ASERT per-block difficulty adjustment and resolving the BSV/BCHN splits—Bitcoin Cash scored 4.05 / 6.00 (Grade B-) with sub-cent UTXO cash settlement on minority SHA-256 hashpower.',
      scores: [0.85, 0.65, 0.65, 0.55, 0.8, 0.55]
    },
    XAG: {
      architecture: 'Cosmic Supernova Bullion (Ag-47 • 2020 Pre-BlockDAG Benchmark)',
      conclusion:
        'In 2020, Physical Silver scored 3.85 / 6.00 (Grade C+)—combining immaculate elemental scarcity and mining energy cost with heavy physical transport friction.',
      scores: [1.0, 0.8, 0.85, 0.6, 0.48, 0.12],
      telemetry: {
        '06': '~80–100x heavier per dollar than gold during 2020 lockdowns: multi-ton bar deliveries faced severe armoured-freight and refinery backlogs.'
      },
      normieNotes: {
        '06': 'When the gold-to-silver ratio spiked near ~100:1 in 2020, transferring the same dollar value in physical silver required moving nearly 100x more metal weight through pandemic-congested freight lines.'
      }
    },
    CU: {
      architecture: 'Elemental Base Metal Bullion (Cu-29 • 2020 Supply-Chain Lockdown Benchmark)',
      conclusion:
        'In 2020, amid pandemic maritime port bottlenecks, Physical Copper scored 3.73 / 6.00 (Grade C+)—preserving physical smelting costliness while penalized by industrial cargo mass.',
      scores: [1.0, 0.9, 0.85, 0.55, 0.35, 0.08],
      telemetry: {
        '06': 'Bulk ocean container tonnage stalled for weeks across 2020 pandemic port quarantines and LME/COMEX load-out queues.'
      },
      normieNotes: {
        '06': 'Because copper requires thousands of metric tons to transfer institutional value, 2020 maritime port lockdowns and container shortages trapped physical copper settlement in multi-week shipping queues.'
      }
    },
    LN: {
      architecture: 'Bitcoin HTLC Payment-Channel Mesh • Pre-Custodial Concentration Era (2020)',
      conclusion:
        'In 2020, two years after mainnet beta, Lightning Network scored 2.57 / 6.00 (Grade C-)—inheriting Bitcoin’s 2020 PoW carrier anchor while bounded by interactive channel velocity (≤ 0.18) and watchtower liquidity constraints.',
      scores: [0.72, 0.35, 0.55, 0.42, 0.35, 0.18]
    },
    ZEC: {
      architecture: 'Equihash PoW • Blossom 75s Cadence + Canopy Dev-Tax Renewal (2020)',
      consensusFamily: 'ENERGY_ARBITRAGED_POW',
      conclusion:
        'In 2020—following disclosure of the Sprout CVE-2019-7167 counterfeiting flaw and renewal of mandatory 20% coinbase dev-fund taxation via Canopy—Zcash scored 1.45 / 6.00 (Grade D-).',
      scores: [0.0, 0.25, 0.3, 0.5, 0.2, 0.2]
    },
    DOGE: {
      architecture: 'Carrier-Subordinated Scrypt AuxPoW Over Litecoin • Pre-DRC-20 Era (2020)',
      conclusion:
        'In 2020, stamping zero-marginal-joule CAuxPow headers from parent Litecoin Scrypt pools while issuing 5.256B uncapped DOGE per year without SegWit, Dogecoin scored 2.58 / 6.00 (Grade C-) under Carrier Subordination.',
      scores: [0.7, 0.25, 0.55, 0.45, 0.45, 0.18],
      normieNotes: {
        '05': 'By 2020, while Bitcoin and Litecoin had activated SegWit, Dogecoin remained on a legacy non-SegWit UTXO codebase with unfixed scriptSig malleability and zero L1 covenants.',
        '06': 'Even at 60-second intervals, Dogecoin’s zero-marginal-joule AuxPoW blocks remained strictly subordinated below parent Litecoin’s standalone Scrypt velocity in 2020.'
      },
      geniusNotes: {
        '05': '[2020 Mainnet Pareto-Frontier Calibration — Score 0.45 / 1.00]: Examining Dogecoin’s State Machine Topology in 2020 (`dogecoin/dogecoin` `v1.14.2`) highlights widening technical stagnation relative to its parent carrier: whereas Bitcoin and Litecoin deployed `SegWit` (`BIP-141`) in 2017 to eliminate third-party `scriptSig` malleability, Dogecoin remained a legacy non-SegWit `P2PKH`/`P2SH` UTXO chain (`1 MB` per 60s) lacking trustless channel anchors or native Layer-1 covenants.',
        '06': '[2020 Mainnet Pareto-Frontier Calibration — Score 0.18 / 1.00]: Governed by Carrier Subordination (`M_DOGE < M_LTC < 1.0`) on the 2020 pre-BlockDAG frontier, Dogecoin’s 60-second `CAuxPow` blocks burned `0.00` marginal Joules beyond parent Litecoin Scrypt pool templates (`ViaBTC`, `F2Pool`, `Poolin`), suffered sequential single-chain stale collisions, and required 40+ exchange confirmations—scoring `0.18` strictly below parent Litecoin (`0.70`).'
      }
    }
  },
  '2024': {
    BTC: {
      architecture: 'SHA-256d PoW • Post-Spot ETF Launch / Normalized vs 1-BPS BlockDAG (2024)',
      conclusion:
        'In 2024—following US Spot ETF concentration (~84% Coinbase Custody) and live 1-BPS Kaspa + BCH CashTokens mainnet proofs—Bitcoin recalibrated to 4.55 / 6.00 (Grade B+).',
      scores: [0.95, 1.0, 1.0, 0.65, 0.65, 0.3],
      frontierRefs: {
        '04': 'KAS 2,641-Block Sampled Per-Block DAA',
        '05': 'BCH CashTokens L1 UTXO Covenants (Block 792,772)',
        '06': 'KAS 1 BPS / 1,000ms GHOSTDAG (M = 1.0)'
      }
    },
    LTC: {
      architecture: 'Scrypt Merge-Mined ASIC PoW • MWEB Active / 1-BPS Normalized (2024)',
      conclusion:
        'In 2024, with MWEB extension blocks active and velocity normalized against 1-BPS GHOSTDAG, Litecoin scored 4.30 / 6.00 (Grade B).',
      scores: [0.9, 0.9, 0.85, 0.6, 0.7, 0.35]
    },
    XAU: {
      architecture: 'Cosmic r-Process Atomic Bullion (Au-79 • 2024 Central Bank Accumulation)',
      conclusion:
        'In 2024, amid record sovereign central-bank bullion accumulation and normalized against 1-BPS BlockDAG settlement, Physical Gold scored 4.15 / 6.00 (Grade B).',
      scores: [1.0, 0.9, 0.85, 0.65, 0.65, 0.1],
      telemetry: {
        '06': 'Fastest physical bullion settlement per dollar via armored air cargo, yet days-to-weeks slower than 1,000ms GHOSTDAG.'
      },
      normieNotes: {
        '06': 'Against Kaspa’s live 1-second BlockDAG in 2024, even high-value-density air-freighted gold dropped to 0.10—still ahead of silver and copper because far less physical mass is needed per dollar settled.'
      }
    },
    BCH: {
      architecture: 'SHA-256d Minority PoW • Live CashTokens L1 UTXO Covenants (2024)',
      conclusion:
        'In 2024—having shipped native Layer-1 CashTokens UTXO covenants at Block 792,772 ahead of Kaspa’s 2026 Toccata upgrade—Bitcoin Cash held the 1.00 State Topology Pareto frontier and scored 3.95 / 6.00 (Grade B-).',
      scores: [0.85, 0.6, 0.6, 0.5, 1.0, 0.4],
      frontierRefs: {
        '05': 'BCH CashTokens Native L1 UTXO Covenants (1.00 Apex in 2024)',
        '06': 'KAS 1 BPS / 1,000ms GHOSTDAG'
      },
      telemetry: {
        '05': '2024 PARETO APEX (1.00): Native CashTokens UTXO introspection & covenants live at Block 792,772 with zero shared-state locks.'
      },
      normieNotes: {
        '05': 'In 2024, Bitcoin Cash held a perfect 1.00 on State Topology because its May 2023 CashTokens upgrade delivered live, parallel Layer-1 UTXO smart contracts before Kaspa’s Toccata fork.'
      }
    },
    XAG: {
      architecture: 'Cosmic Supernova Bullion (Ag-47 • 2024 Benchmark)',
      conclusion:
        'In 2024, Physical Silver scored 3.78 / 6.00 (Grade C+)—backed by physical mining joules and zero issuer risk, constrained by physical vault and shipping latency relative to 1-BPS BlockDAG settlement.',
      scores: [1.0, 0.85, 0.85, 0.6, 0.41, 0.07],
      telemetry: {
        '06': '~85x heavier per dollar than gold in 2024: multi-ton armored freight and depository queues trail gold (0.10) and 1-BPS PoW (1.00).'
      },
      normieNotes: {
        '06': 'Because silver requires moving ~85x more physical weight per dollar than gold, wholesale physical transfers rely on multi-ton freight and vault queues—scoring 0.07 behind gold’s 0.10 in 2024.'
      }
    },
    CU: {
      architecture: 'Elemental Base Metal Bullion (Cu-29 • 2024 Benchmark)',
      conclusion:
        'In 2024, normalized against 1-BPS BlockDAG settlement, Physical Copper scored 3.71 / 6.00 (Grade C+)—anchored by physical extraction costliness and limited by low value-to-mass density.',
      scores: [1.0, 0.9, 0.85, 0.55, 0.35, 0.06],
      telemetry: {
        '06': '~$9,000/tonne density in 2024: >1,100 tonnes per $10M settled via warehouse load-out queues and 4–8 week ocean container freight.'
      },
      normieNotes: {
        '06': 'Transferring $10M in physical copper in 2024 meant hauling over 1,100 metric tons out of warehouse queues onto slow ocean freighters—scoring 0.06 behind higher-density silver (0.07) and gold (0.10).'
      }
    },
    XMR: {
      architecture: 'RandomX CPU PoW • 0.6 XMR Tail Emission / 1-BPS Normalized (2024)',
      conclusion:
        'In 2024, operating on perpetual 0.6 XMR tail emission and normalized against 1-BPS GHOSTDAG velocity, Monero scored 3.65 / 6.00 (Grade C+).',
      scores: [0.85, 0.85, 0.8, 0.5, 0.35, 0.3]
    },
    GEEK: {
      architecture: 'Kaspa KRC-20 Fair-Mint Inscription Overlay (1-BPS Carrier • 2024)',
      conclusion:
        'Launching via zero-premint KRC-20 inscriptions on 1-BPS Kaspa in June 2024, Geek Protocol scored 2.50 / 6.00 (Grade C-) under Carrier Subordination (M_overlay < M_L1).',
      scores: [0.65, 0.35, 0.55, 0.45, 0.25, 0.25]
    },
    ORDI: {
      architecture: 'BRC-20 Metaprotocol Inscription Overlay over Bitcoin L1 SHA-256d PoW (2024)',
      conclusion:
        'In 2024, operating as a fair-minted BRC-20 JSON inscription token dependent on off-chain indexers and 600-second Bitcoin carrier blocks, ORDI scored 2.45 / 6.00 (Grade C-) under Carrier Subordination.',
      scores: [0.55, 0.35, 0.55, 0.5, 0.35, 0.15]
    },
    LN: {
      architecture: 'Bitcoin Payment-Channel Overlay • Hub-and-Spoke Liquidity Era (2024)',
      conclusion:
        'By 2024, rising custodial wallet usage and hub-and-spoke channel concentration compressed Lightning Network to 2.45 / 6.00 (Grade C-) under Bitcoin’s 2024 Carrier-Subordination curve.',
      scores: [0.7, 0.35, 0.52, 0.38, 0.32, 0.18]
    },
    ZEC: {
      architecture: 'Equihash PoW • NU6 Deferred Dev-Fund Lockbox + Orchard Halo 2 (2024)',
      consensusFamily: 'ENERGY_ARBITRAGED_POW',
      conclusion:
        'In 2024—extending mandatory 20% coinbase miner extraction into the NU6 Deferred Dev Fund Lockbox and ZCG treasury at Block 2,726,400 alongside unpruneable Orchard nullifier bloat—Zcash scored 1.42 / 6.00 (Grade D-).',
      scores: [0.0, 0.25, 0.35, 0.32, 0.25, 0.25]
    },
    DOGE: {
      architecture: 'Carrier-Subordinated Scrypt AuxPoW Over Litecoin • Post-DRC-20 Bloat (2024)',
      conclusion:
        'In 2024—piggybacking on parent Litecoin Scrypt templates at 0.00 marginal Joules with 10,000 DOGE/min uncapped dilution and heavy May 2023 DRC-20 UTXO dust bloat—Dogecoin scored 2.50 / 6.00 (Grade C-).',
      scores: [0.7, 0.25, 0.55, 0.45, 0.4, 0.15],
      geniusNotes: {
        '06': '[2024 Mainnet Pareto-Frontier Calibration — Score 0.15 / 1.00]: On Thermodynamic Velocity (`M_DOGE < M_LTC < 1.0`), Dogecoin’s 60-second `CAuxPow` blocks remained zero-marginal-joule byproducts stamped from parent Litecoin Scrypt pool templates (`ΔE_marginal = 0`) with sequential orphan waste and 40–60-minute exchange finality lag—subordinated strictly below parent Litecoin (`0.35`) and normalized against live 1-BPS Kaspa GHOSTDAG (`M ≈ 1.0`) in 2024.'
      }
    }
  }
};

function convertSnapshotToAuditData(
  baseAudit: AuditData,
  rawSnapshot: HistoricalSnapshot,
  yearLabel: string,
  consensusOverride?: ConsensusFamily,
  architectureOverride?: string
): AuditData {
  const snap = evaluateThermodynamicGate(rawSnapshot);
  const costScore = Number(snap.invariants['02']?.score ?? 0);
  const isZeroJoule = !snap.foundationalMassValid || costScore <= 0;

  const invariants: InvariantData[] = baseAudit.invariants.map((baseInv, idx) => {
    const id = baseInv.id || `0${idx + 1}`;
    const sInv = snap.invariants[id];
    const numericScore =
      !isZeroJoule && sInv && typeof sInv.score === 'number' ? Number(sInv.score) : 0;
    const status = isZeroJoule
      ? Number(id) >= 4
        ? 'VOID_UNANCHORED'
        : sInv?.status || 'VOID_UNANCHORED'
      : sInv?.status || 'ACTIVE';

    const normieParagraph = sInv?.normieParagraph || baseInv.paragraph;
    const baseGenius = sInv?.geniusParagraph || baseInv.geniusParagraph || baseInv.paragraph;
    const geniusParagraph =
      baseGenius.length > normieParagraph.length + 120
        ? baseGenius
        : `${baseGenius} [${yearLabel} Historical Audit Context (${snap.dateOrHeight} • Frontier: ${snap.frontierContext})]: ${snap.verdictSummary}`;

    return {
      ...baseInv,
      id,
      shortName: baseInv.shortName || DEFAULT_SHORT_NAMES[idx],
      title: sInv?.label || baseInv.title || DEFAULT_TITLES[idx],
      score: numericScore,
      status,
      frontierReference: sInv?.frontierReference || baseInv.frontierReference,
      telemetry: sInv?.telemetry || baseInv.telemetry,
      quickSummary: sInv?.normieParagraph || sInv?.telemetry || baseInv.quickSummary,
      paragraph: normieParagraph,
      geniusParagraph,
      receipts:
        Array.isArray(sInv?.receipts) && sInv.receipts.length > 0
          ? sInv.receipts
          : baseInv.receipts
    };
  });

  const projectedTotal = isZeroJoule ? 0 : snap.totalScore;
  const syncedConclusion = synchronizeConclusionProseWithBubble(
    snap.normieVerdictSummary || snap.verdictSummary || baseAudit.conclusion,
    {
      ticker: baseAudit.ticker,
      name: baseAudit.name,
      certainty: baseAudit.certainty,
      totalScore: projectedTotal,
      grade: snap.terminalGrade,
      scores: invariants.map((inv) => Number(inv.score) || 0)
    }
  );

  const projectedBase: AuditData = {
    ...baseAudit,
    auditedAtTimelineYear: yearLabel,
    consensusFamily:
      consensusOverride ||
      snap.consensusFamily ||
      (isZeroJoule ? 'ZERO_JOULE_BFT' : baseAudit.consensusFamily),
    architecture:
      architectureOverride ||
      snap.architecture ||
      `${snap.epochLabel} (${snap.dateOrHeight})`,
    grade: snap.terminalGrade,
    totalScore: projectedTotal,
    conclusion: syncedConclusion,
    invariants
  };

  const enforcedProjected = enforceEnergyArbitrageLawOnAudit(projectedBase);
  const numericMaxYear = /^\d{4}$/.test(yearLabel) ? Number(yearLabel) : undefined;
  return {
    ...enforcedProjected,
    geniusParagraphs: buildCanonicalGeniusParagraphs(enforcedProjected, {
      maxYear: numericMaxYear
    })
  };
}

function applyYearOverrideSpec(
  baseAudit: AuditData,
  year: HistoricalYearKey,
  spec: HistoricalYearOverrideSpec
): AuditData {
  const sovScore = spec.scores[0];
  const rawCostScore = spec.scores[1];
  const isZeroJoule = rawCostScore <= 0;
  const clampedCostScore =
    !isZeroJoule && sovScore <= 0 ? Math.min(rawCostScore, 0.35) : rawCostScore;

  const finalScores: [number, number, number, number, number, number] = isZeroJoule
    ? [0, 0, 0, 0, 0, 0]
    : [
        spec.scores[0],
        clampedCostScore,
        spec.scores[2],
        spec.scores[3],
        spec.scores[4],
        spec.scores[5]
      ];

  const totalScore = isZeroJoule
    ? 0
    : Number(finalScores.reduce((acc, v) => acc + v, 0).toFixed(2));
  const grade = deriveGradeFromTotal(totalScore, finalScores[1], finalScores[0]);

  const invariants: InvariantData[] = baseAudit.invariants.map((baseInv, idx) => {
    const id = (baseInv.id || `0${idx + 1}`) as '01' | '02' | '03' | '04' | '05' | '06';
    const score = finalScores[idx];
    const status = isZeroJoule
      ? idx >= 3
        ? 'VOID_UNANCHORED'
        : 'ACTIVE'
      : sovScore <= 0 && idx <= 1
      ? 'CAPPED_ARBITRAGE'
      : 'ACTIVE';

    const normieNote = spec.normieNotes?.[id];
    const normieParagraph = normieNote || baseInv.paragraph;
    const rawGenius =
      spec.geniusNotes?.[id] || baseInv.geniusParagraph || baseInv.paragraph;
    const geniusPrefix = `[${year} Mainnet Pareto-Frontier Calibration — Score ${score.toFixed(
      2
    )} / 1.00]: `;
    const candidateGenius = spec.geniusNotes?.[id]
      ? rawGenius
      : `${geniusPrefix}${spec.telemetry?.[id] ? `${spec.telemetry[id]} ` : ''}${rawGenius}`;
    const geniusParagraph =
      candidateGenius.length > normieParagraph.length + 130
        ? candidateGenius
        : `${candidateGenius} Under Dynamic Pareto-Frontier Normalization as of ${year}, ${baseAudit.name} (${baseAudit.ticker}) calibrated at ${totalScore.toFixed(2)} / 6.00 (Grade ${grade}).`;

    return {
      ...baseInv,
      score,
      status,
      frontierReference: spec.frontierRefs?.[id] ?? baseInv.frontierReference,
      telemetry: spec.telemetry?.[id] || baseInv.telemetry,
      quickSummary:
        normieNote || spec.quickSummaries?.[id] || spec.telemetry?.[id] || baseInv.quickSummary,
      paragraph: normieParagraph,
      geniusParagraph,
      receipts: spec.receipts?.[id] || baseInv.receipts
    };
  });

  const syncedSpecConclusion = synchronizeConclusionProseWithBubble(spec.conclusion, {
    ticker: baseAudit.ticker,
    name: baseAudit.name,
    certainty: baseAudit.certainty,
    totalScore,
    grade,
    scores: [...finalScores]
  });

  const projectedBase: AuditData = {
    ...baseAudit,
    auditedAtTimelineYear: year,
    consensusFamily: spec.consensusFamily || baseAudit.consensusFamily,
    architecture: spec.architecture || `${baseAudit.architecture} (${year} State)`,
    grade,
    totalScore,
    conclusion: syncedSpecConclusion,
    invariants
  };

  const enforcedOverride = enforceEnergyArbitrageLawOnAudit(projectedBase);
  return {
    ...enforcedOverride,
    geniusParagraphs: buildCanonicalGeniusParagraphs(enforcedOverride, {
      maxYear: Number(year)
    })
  };
}

export function hasCuratedTimelineOverride(
  ticker: string,
  year: GlobalTimelineYear
): boolean {
  if (year === 'PRESENT') return true;
  const tk = String(ticker || '').toUpperCase();
  if (!tk) return false;
  if (tk === 'USD') return true;
  if (tk === 'BTC' && year === '2009') return true;
  if (tk === 'ETH' && (year === '2016' || year === '2020' || year === '2024')) return true;
  if (tk === 'KAS' && year === '2024') return true;
  return Boolean(HISTORICAL_ASSET_OVERRIDES[year]?.[tk]);
}

/**
 * Projects a single AuditData record to its historical physical state at `year`.
 * Returns `null` if the asset had not yet launched by `year`.
 */
export function projectAuditAtYear(
  audit: AuditData,
  year: GlobalTimelineYear
): AuditData | null {
  if (!audit) return null;
  if (year === 'PRESENT') return audit;

  const stop = getGlobalTimelineStop(year);
  const ticker = String(audit.ticker || '').toUpperCase();
  const genesisYear = resolveAssetGenesisYear(ticker, audit);
  if (genesisYear > stop.numericYear) {
    return null;
  }

  // 0. Dedicated year-scoped Time Machine snapshot (`tm-<year>`) pulled via Search / Update Intel
  const dedicatedEpochId = `tm-${year}`;
  const dedicatedSnap = Array.isArray(audit.historicalSnapshots)
    ? audit.historicalSnapshots.find((s) => s && s.epochId === dedicatedEpochId)
    : undefined;
  const isPoisonedZeroJouleBtc2009Snap =
    ticker === 'BTC' &&
    year === '2009' &&
    Boolean(
      dedicatedSnap && (!dedicatedSnap.foundationalMassValid || Number(dedicatedSnap.totalScore) <= 0)
    );
  if (dedicatedSnap && !isPoisonedZeroJouleBtc2009Snap) {
    return convertSnapshotToAuditData(
      audit,
      dedicatedSnap,
      year,
      dedicatedSnap.consensusFamily,
      dedicatedSnap.architecture
    );
  }

  // 1. Exact USD Monetary Phase Transitions:
  //    1913 Pre-Fed Gold Specie (1.80 / D) -> 1971 Bretton Woods Terminal $35/oz Window (1.10 / D-) -> 2000+ Unbacked Fiat (0.00 / F VOID)
  if (ticker === 'USD') {
    const mergedUsdSnaps = mergeHistoricalSnapshots(
      audit.historicalSnapshots,
      PRELOADED_AUDITS.USD?.historicalSnapshots
    );
    const goldSpecie1913 = mergedUsdSnaps?.find((s) => s.epochId === 'usd-1913-gold-specie');
    const brettonWoods1971 = mergedUsdSnaps?.find((s) => s.epochId === 'usd-1971-bretton-woods');
    const postNixonFiat = mergedUsdSnaps?.find((s) => s.epochId === 'usd-post-1971-fiat');

    if (year === '1913' && goldSpecie1913) {
      return convertSnapshotToAuditData(
        audit,
        goldSpecie1913,
        '1913',
        'ENERGY_ARBITRAGED_POW',
        'Pre-Fed $20.67/oz Classical Gold Specie Standard • Citizen Coin Redeemability (1913)'
      );
    }

    if (year === '1971' && brettonWoods1971) {
      return convertSnapshotToAuditData(
        audit,
        brettonWoods1971,
        '1971',
        'ENERGY_ARBITRAGED_POW',
        'Bretton Woods $35/oz Terminal Window • Eve of Aug 15, 1971 Gold Severance'
      );
    }

    if (postNixonFiat) {
      const postBrettonDateMap: Partial<Record<HistoricalYearKey, string>> = {
        '2000': '2000 (Post-Bretton Woods Unbacked Petrodollar Credit • E = 0)',
        '2009': '2009 (Post-GFC Bank Bailouts • $1.75T Fed QE1 Zero-Joule Monetization)',
        '2016': '2016 (Post-QE3 ZIRP Fiat Credit Expansion • E = 0)',
        '2020': '2020 (Pandemic Unlimited QE & 0.0% Bank Reserve Requirement • E = 0)',
        '2024': '2024 ($21T+ M2 Post-Bretton Woods Fiat Credit Ledger • E = 0)'
      };
      return convertSnapshotToAuditData(
        audit,
        {
          ...postNixonFiat,
          dateOrHeight: postBrettonDateMap[year] || postNixonFiat.dateOrHeight
        },
        year,
        'ZERO_JOULE_BFT',
        `Federal Reserve Unbacked Fiat Credit Ledger (${year} Post-Bretton Woods • E = 0)`
      );
    }
  }

  // 2. Exact 2009 Birth of Bitcoin Mainnet Snapshot (6.00 / A+ Satoshi Cash Frontier)
  if (ticker === 'BTC' && year === '2009') {
    const mergedBtcSnaps = mergeHistoricalSnapshots(
      audit.historicalSnapshots,
      PRELOADED_AUDITS.BTC?.historicalSnapshots
    );
    const satoshiGenesisSnap = mergedBtcSnaps?.find(
      (s) => s.epochId === 'btc-2010-satoshi-frontier'
    );
    if (satoshiGenesisSnap) {
      return convertSnapshotToAuditData(
        audit,
        {
          ...satoshiGenesisSnap,
          dateOrHeight: 'Jan 3, 2009 Block 0 — Dec 31, 2009 (Blocks 0 — 32,489 • Satoshi Cash Genesis)'
        },
        '2009',
        'LINEAR_POW',
        'Satoshi SHA-256d Proof-of-Work Cash Genesis (Jan 3, 2009 Block 0 • Sole Digital E > 0)'
      );
    }
  }

  // 3. Exact ETH Historical Phase Transitions (PoW D in 2016 & 2020 -> PoS F VOID in 2024)
  if (ticker === 'ETH') {
    const mergedSnaps = mergeHistoricalSnapshots(
      audit.historicalSnapshots,
      PRELOADED_AUDITS.ETH?.historicalSnapshots
    );
    const postDaoSnap = mergedSnaps?.find((s) => s.epochId === 'eth-2016-post-dao-pow');
    const postMergeSnap = mergedSnaps?.find((s) => s.epochId === 'eth-2022-post-merge-pos');

    if (year === '2016' && postDaoSnap) {
      const eth2016Snap: HistoricalSnapshot = {
        ...postDaoSnap,
        dateOrHeight: 'Dec 2016 (Post-DAO Block 1,920,000 & Spurious Dragon)',
        totalScore: 1.95,
        terminalGrade: 'D',
        normieVerdictSummary:
          'Following the July 2016 Block 1,920,000 DAO bailout fork and Autumn 2016 Shanghai DoS forks, Ethereum continued burning real GPU electricity on Ethash Proof-of-Work—scoring 1.95 / 6.00 (Grade D) under its 72M genesis premine cap.',
        verdictSummary:
          'As of December 2016, Ethereum actively mined blocks via Ethash GPU Proof-of-Work while carrying its 72,009,990.5 ETH zero-joule genesis premine and July 20, 2016 Block 1,920,000 irregular DAO bailout sweep—calibrating at 1.95 / 6.00 (Grade D).',
        invariants: {
          ...postDaoSnap.invariants,
          '02': {
            ...postDaoSnap.invariants['02'],
            score: 0.3
          },
          '03': {
            ...postDaoSnap.invariants['03'],
            score: 0.4,
            telemetry:
              'Block 1,920,000 irregular DAO balance sweep breached immutability precedent; EIP-150/EIP-161 Shanghai DoS forks active.'
          },
          '05': {
            ...postDaoSnap.invariants['05'],
            score: 0.25,
            telemetry:
              'Shared global EVM account trie exposed by June 2016 DAO reentrancy drain and Autumn 2016 Shanghai opcode DoS attacks.'
          },
          '06': {
            ...postDaoSnap.invariants['06'],
            score: 0.35,
            frontierReference: '14s–15s Sequential PoW Frontier (2016)',
            telemetry:
              '~14.4s Ethash GPU blocks (~15 TPS) prior to parallel BlockDAG invention; uncle transactions discarded (M < 1.0).'
          }
        }
      };
      return convertSnapshotToAuditData(
        audit,
        eth2016Snap,
        '2016',
        'ENERGY_ARBITRAGED_POW',
        'Ethash GPU PoW • Post-DAO Bailout Era (72M Premine Cap • 2016)'
      );
    }

    if (year === '2020' && postDaoSnap) {
      const eth2020Snap: HistoricalSnapshot = {
        ...postDaoSnap,
        dateOrHeight: 'Dec 2020 (DeFi Summer Ethash PoW • Pre-BlockDAG / Pre-Merge)',
        frontierContext: 'Pre-BlockDAG Sequential PoW Era (2020)',
        totalScore: 1.8,
        terminalGrade: 'D',
        normieVerdictSummary:
          'During 2020 DeFi Summer—prior to Kaspa’s November 2021 BlockDAG launch and September 2022 Proof-of-Stake Merge—Ethereum still burned real GPU/ASIC electricity on Ethash Proof-of-Work, calibrating at 1.80 / 6.00 (Grade D) under DeFi gas wars and its 72M genesis premine.',
        verdictSummary:
          'As of December 2020, prior to parallel BlockDAG mainnet launch (Nov 2021) and EIP-3675 PoS Merge (Sep 2022), Ethereum operated on Ethash Proof-of-Work (2 ETH Constantinople subsidy, 12.5M gas cap) encumbered by its 72M zero-joule premine, post-DAO precedent, and DeFi Priority Gas Auctions—scoring 1.80 / 6.00 (Grade D).',
        invariants: {
          ...postDaoSnap.invariants,
          '02': {
            ...postDaoSnap.invariants['02'],
            score: 0.3
          },
          '03': {
            ...postDaoSnap.invariants['03'],
            score: 0.35,
            telemetry:
              'Post-DAO rollback precedent compounded by multi-terabyte DeFi archive state growth centralizing verification behind Infura RPCs.'
          },
          '05': {
            ...postDaoSnap.invariants['05'],
            score: 0.15,
            telemetry:
              'Shared sequential EVM account trie saturated by 2020 DeFi Summer Priority Gas Auctions and early MEV sandwich extraction.'
          },
          '06': {
            ...postDaoSnap.invariants['06'],
            score: 0.35,
            frontierReference: '13s–15s Sequential PoW Frontier (Pre-BlockDAG 2020)',
            telemetry:
              '~13.3s sequential Ethash PoW blocks (12.5M gas cap, ~15–35 TPS) prior to November 2021 parallel BlockDAG launch; uncle work discarded (M < 1.0).'
          }
        }
      };
      return convertSnapshotToAuditData(
        audit,
        eth2020Snap,
        '2020',
        'ENERGY_ARBITRAGED_POW',
        'Ethash GPU/ASIC PoW • DeFi Gas Auction & Pre-Merge Era (2020)'
      );
    }

    if (year === '2024' && postMergeSnap) {
      return convertSnapshotToAuditData(
        audit,
        {
          ...postMergeSnap,
          dateOrHeight: '2024 (Post-Merge Gasper PoS + EIP-4844 Dencun Blobs)'
        },
        '2024',
        'ZERO_JOULE_BFT',
        'Gasper PoS • Zero-Joule Validator Quorum + EIP-4844 Blobs (2024)'
      );
    }
  }

  // 4. Exact KAS 2024 1-BPS Pre-Covenant Snapshot (5.70 / A)
  if (ticker === 'KAS' && year === '2024') {
    const mergedSnaps = mergeHistoricalSnapshots(
      audit.historicalSnapshots,
      PRELOADED_AUDITS.KAS?.historicalSnapshots
    );
    const kas1BpsSnap = mergedSnaps?.find((s) => s.epochId === 'kas-2024-1bps');
    if (kas1BpsSnap) {
      return convertSnapshotToAuditData(
        audit,
        kas1BpsSnap,
        '2024',
        'BLOCKDAG_POW',
        'GHOSTDAG 1-BPS PoW BlockDAG (kHeavyHash • Pre-Crescendo / Pre-Toccata • 2024)'
      );
    }
  }

  // 5. Dedicated curated historical specs for preloaded PoW/Commodity/Fiat/Overlay assets
  const overrideSpec = HISTORICAL_ASSET_OVERRIDES[year]?.[ticker];
  if (overrideSpec) {
    return applyYearOverrideSpec(audit, year, overrideSpec);
  }

  // 6. Zero-Joule (E = 0) protocols & post-1971 fiat ledgers that existed at `year` remain 0.00 / F with VOID 04–06
  const baseCostFloor = Number(audit.invariants?.[1]?.score ?? 0);
  if (baseCostFloor <= 0 || audit.grade === 'F') {
    const voidedInvariants: InvariantData[] = audit.invariants.map((inv, idx) => {
      const baseGenius = inv.geniusParagraph || inv.paragraph;
      const geniusParagraph =
        baseGenius.length > inv.paragraph.length + 120
          ? baseGenius
          : `[${year} Cohort — Conservation of Energy Floor (E = 0)]: ${baseGenius} Under p = m · v, zero-joule issuance supplies strictly zero physical thermodynamic mass (m = 0), locking ${audit.name} (${audit.ticker}) to 0.00 / 6.00 (Grade F) during the ${year} audit window.`;
      return {
        ...inv,
        score: 0,
        status: idx >= 3 ? 'VOID_UNANCHORED' : inv.status || 'VOID_UNANCHORED',
        geniusParagraph
      };
    });
    const syncedZeroConclusion = synchronizeConclusionProseWithBubble(audit.conclusion, {
      ticker: audit.ticker,
      name: audit.name,
      certainty: audit.certainty,
      totalScore: 0,
      grade: 'F',
      scores: [0, 0, 0, 0, 0, 0]
    });
    const projectedZero: AuditData = {
      ...audit,
      auditedAtTimelineYear: year,
      grade: 'F',
      totalScore: 0,
      conclusion: syncedZeroConclusion,
      architecture: `${audit.architecture} (${year} Cohort)`,
      invariants: voidedInvariants
    };
    return {
      ...projectedZero,
      geniusParagraphs: buildCanonicalGeniusParagraphs(projectedZero, {
        maxYear: stop.numericYear
      })
    };
  }

  // 7. Generic custom/archived E > 0 PoW or physical commodity asset that existed in `year`:
  // Recalibrate Velocity (06) relative to the historical settlement frontier at `year`
  const velocityBoostByYear: Record<HistoricalYearKey, number> = {
    '1913': 0.25,
    '1971': 0.22,
    '2000': 0.2,
    '2009': 0.2,
    '2016': 0.25,
    '2020': 0.2,
    '2024': 0.08
  };
  const velocityBoost = velocityBoostByYear[year];
  const sovScore = Number(audit.invariants[0]?.score ?? 1);
  const boostedVel = Math.min(
    0.9,
    Number(((Number(audit.invariants[5]?.score) || 0) + velocityBoost).toFixed(2))
  );
  const genericScores: [number, number, number, number, number, number] = [
    Number(audit.invariants[0]?.score) || 0,
    Number(audit.invariants[1]?.score) || 0,
    Number(audit.invariants[2]?.score) || 0,
    Number(audit.invariants[3]?.score) || 0,
    Number(audit.invariants[4]?.score) || 0,
    boostedVel
  ];

  return applyYearOverrideSpec(audit, year, {
    architecture: `${audit.architecture} (${year} Calibration)`,
    conclusion: `${audit.conclusion} (Calibrated against the ${year} live Pareto frontier, Grade ${deriveGradeFromTotal(
      Number(genericScores.reduce((a, b) => a + b, 0).toFixed(2)),
      genericScores[1],
      sovScore
    )}.)`,
    scores: genericScores
  });
}

/**
 * Projects an entire `audits` record to `year`.
 * Returns the exact input reference when `year === 'PRESENT'` for zero-allocation live rendering.
 */
export function projectAuditsCollectionAtYear(
  audits: Record<string, AuditData>,
  year: GlobalTimelineYear
): Record<string, AuditData> {
  if (year === 'PRESENT') return audits;

  const projected: Record<string, AuditData> = {};
  for (const [key, item] of Object.entries(audits)) {
    if (!item) continue;
    const itemAtYear = projectAuditAtYear(item, year);
    if (itemAtYear) {
      projected[key] = itemAtYear;
    }
  }
  return projected;
}
