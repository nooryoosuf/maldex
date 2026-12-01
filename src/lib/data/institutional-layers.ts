import matrixData from "@/data/system/institutional-matrix.json";
import { COMPANIES } from "@/lib/data/companies";
import {
  MARKET_CAP_SERIES,
  ORDER_BOOK,
  TRADES,
  getCompanyMarketRows,
} from "@/lib/data/market";

export type AuditBadgeType =
  | "official-cash-basis"
  | "ago-audited"
  | "multilateral-verified"
  | "exchange-reported"
  | "market-observed";

export type InstitutionalLayerId =
  | "all"
  | "layer-1-monetary"
  | "layer-2-fiscal"
  | "layer-3-real-economy"
  | "layer-4-watchdog"
  | "layer-5-multilateral";

export type MacroThemeId =
  | "all"
  | "fx-liquidity"
  | "public-debt"
  | "audit-gap"
  | "capital-markets"
  | "real-economy";

export interface MethodologyMeta {
  ministryOrBody: string;
  cadence: "Daily" | "Weekly" | "Monthly" | "Quarterly" | "Annual" | "Periodic Audit";
  accountingBasis: string;
  caveats: string;
  sourceUrl: string;
  asOf: string;
}

export interface InstitutionalMetricCardData {
  id: string;
  label: string;
  value: string;
  deltaLabel?: string;
  deltaTone?: "positive" | "negative" | "warning" | "neutral";
  sub: string;
  auditBadge: AuditBadgeType;
  layerId: Exclude<InstitutionalLayerId, "all">;
  institution: string;
  themes: Exclude<MacroThemeId, "all">[];
  methodology: MethodologyMeta;
}

export interface EquityMicrostructureRow {
  code: string;
  company: string;
  slug: string;
  sector: string;
  lastPrice: number | null;
  changePct: number | null;
  marketCap: number;
  weightPct: number;
  bestBid: number | null;
  bestBidQty: number;
  bestAsk: number | null;
  bestAskQty: number;
  midPrice: number | null;
  spreadAbs: number | null;
  spreadPct: number | null;
  turnover1Y: number;
  trades1Y: number;
  velocityPct: number;
  liquidityRegime: "Tight (<3%)" | "Moderate (3–10%)" | "Wide (>10%)" | "One-Sided Book";
  bookOrders: { side: "BUY" | "SELL"; price: number; quantity: number }[];
}

export const AUDIT_BADGE_META: Record<
  AuditBadgeType,
  { label: string; shortLabel: string; className: string; dotClass: string }
> = {
  "official-cash-basis": {
    label: "Official Cash Basis",
    shortLabel: "Official Cash Basis",
    className: "border-accent/30 bg-accent-soft text-accent",
    dotClass: "bg-accent",
  },
  "ago-audited": {
    label: "AGO Audited / Majlis",
    shortLabel: "AGO Audited",
    className: "border-warning/35 bg-warning-soft text-warning",
    dotClass: "bg-warning",
  },
  "multilateral-verified": {
    label: "World Bank / IMF Verified",
    shortLabel: "WB / IMF Verified",
    className: "border-positive/30 bg-positive-soft text-positive",
    dotClass: "bg-positive",
  },
  "exchange-reported": {
    label: "MSE / CMDA Official",
    shortLabel: "Exchange Reported",
    className: "border-line-strong bg-surface-2 text-ink",
    dotClass: "bg-ink",
  },
  "market-observed": {
    label: "Parallel / Market Observed",
    shortLabel: "Street / Market Rate",
    className: "border-negative/35 bg-negative-soft text-negative",
    dotClass: "bg-negative",
  },
};

export const INSTITUTIONAL_LAYERS = matrixData.layers as {
  id: Exclude<InstitutionalLayerId, "all">;
  number: number;
  shortTitle: string;
  title: string;
  subtitle: string;
  institutions: string[];
  primaryThemes: Exclude<MacroThemeId, "all">[];
}[];

export const MACRO_THEMES: { id: MacroThemeId; label: string }[] = [
  { id: "all", label: "All Systems" },
  { id: "fx-liquidity", label: "FX Liquidity & Reserves" },
  { id: "public-debt", label: "Public Debt & Bank Nexus" },
  { id: "audit-gap", label: "Cash vs. Audit Reality" },
  { id: "capital-markets", label: "Capital Markets & MSE" },
  { id: "real-economy", label: "Real Economy & SOEs" },
];

export const INSTITUTION_CHIPS = [
  "All",
  "MMA",
  "MoF & Treasury",
  "MIRA & Customs",
  "MSE & MSD",
  "MPAO",
  "PCB",
  "AGO & Majlis",
  "World Bank / IMF / ADB",
] as const;

export const FX_FLOW_MODEL = matrixData.fxFlowModel;
export const SOVEREIGN_BANK_NEXUS = matrixData.sovereignBankNexus;
export const AUDIT_VS_CASH_DIVERGENCE = matrixData.auditVsCashDivergence;
export const SOE_OVERSIGHT_ROWS = matrixData.soeOversight as {
  code: string;
  name: string;
  stateSharePct: number;
  status: string;
  headlineMetric: string;
  fiscalLink: string;
  auditBadge: AuditBadgeType;
}[];
export const MULTILATERAL_BENCHMARKS = matrixData.multilateralBenchmarks;
export const CAPITAL_PIPELINE = matrixData.capitalPipeline;

export const FIVE_LAYER_KPIS: InstitutionalMetricCardData[] = [
  {
    id: "kpi-usable-reserves",
    label: "MMA Usable Reserves",
    value: "US$ 170.0M",
    deltaLabel: "0.85 mos import cover (Gross: $547.8M)",
    deltaTone: "negative",
    sub: "Net unencumbered FX liquidity after short-term swaps & bank FX reserve deposits.",
    auditBadge: "official-cash-basis",
    layerId: "layer-1-monetary",
    institution: "MMA",
    themes: ["fx-liquidity"],
    methodology: {
      ministryOrBody: "Maldives Monetary Authority (MMA) & Parliamentary Disclosures",
      cadence: "Monthly",
      accountingBasis: "Gross Official Reserve Assets less short-term foreign currency drains",
      caveats: "Headline gross reserves ($547.8M end-Sept 2026) include commercial banks' minimum USD reserve requirements held at MMA.",
      sourceUrl: "https://statistics.mma.gov.mv/",
      asOf: "End-September 2026",
    },
  },
  {
    id: "kpi-parallel-spread",
    label: "Parallel FX Spread",
    value: "MVR 20.00",
    deltaLabel: "+29.7% vs. 15.42 Official Peg",
    deltaTone: "negative",
    sub: "Unofficial street exchange rate persistence despite 40% resort conversion rule.",
    auditBadge: "market-observed",
    layerId: "layer-1-monetary",
    institution: "MMA",
    themes: ["fx-liquidity", "real-economy"],
    methodology: {
      ministryOrBody: "MMA Parliamentary Testimony (Nov. 11, 2026) & Market Quotes",
      cadence: "Daily",
      accountingBasis: "Spot clearing rate in informal MVR/USD corporate & retail market vs. 15.42 central parity",
      caveats: "Reflects rationing of formal bank USD (e.g., $250/mo MVR debit e-commerce caps) while majority of tourism dollars circulate outside domestic banks.",
      sourceUrl: "https://www.mma.gov.mv/",
      asOf: "November 2026",
    },
  },
  {
    id: "kpi-ytd-cash-deficit",
    label: "YTD Headline Cash Deficit",
    value: "MVR 3.83B",
    deltaLabel: "2027 Budget: MVR 9.40B (7.3% GDP)",
    deltaTone: "warning",
    sub: "MVR 35.99B revenue (+8.0%) vs. MVR 39.81B expenditure (+14.9% YoY).",
    auditBadge: "official-cash-basis",
    layerId: "layer-2-fiscal",
    institution: "MoF & Treasury",
    themes: ["public-debt", "audit-gap"],
    methodology: {
      ministryOrBody: "Ministry of Finance and Public Enterprises — Weekly Fiscal Developments",
      cadence: "Weekly",
      accountingBasis: "Modified Cash Basis (records expenditure only when cash leaves the Public Bank Account)",
      caveats: "Excludes ~MVR 7.0B in unpaid contractor/SOE invoices awaiting disbursement; PSIP capital cash outlay compressed −23% YTD.",
      sourceUrl: "https://www.finance.gov.mv/",
      asOf: "12 November 2026",
    },
  },
  {
    id: "kpi-ago-unpaid-bills",
    label: "Unpaid Contractor & SOE Bills",
    value: "~MVR 7.00B",
    deltaLabel: "Excluded from cash deficit",
    deltaTone: "warning",
    sub: "Accumulated accounts payable owed to private suppliers, contractors, and SOEs.",
    auditBadge: "ago-audited",
    layerId: "layer-4-watchdog",
    institution: "AGO & Majlis",
    themes: ["audit-gap", "public-debt", "real-economy"],
    methodology: {
      ministryOrBody: "Auditor General’s Office (AGO) Testimony to People's Majlis Budget Committee",
      cadence: "Periodic Audit",
      accountingBasis: "Accrual Payables Verification (verified pending invoices & payment vouchers)",
      caveats: "Delayed state bill settlement directly impairs private-sector tax compliance, prompting tax-against-payable offset arrangements.",
      sourceUrl: "https://www.audit.gov.mv/",
      asOf: "Q4 2026 Budget Review",
    },
  },
  {
    id: "kpi-mira-arrears",
    label: "Uncollected Tax & Resort Rent",
    value: "MVR 14.0B+",
    deltaLabel: "Up to MVR 22B incl. fines (AGO)",
    deltaTone: "warning",
    sub: "Overdue tourism land rent and tax receivables vs. MVR 15.6B 2027 domestic borrowing.",
    auditBadge: "ago-audited",
    layerId: "layer-2-fiscal",
    institution: "MIRA & Customs",
    themes: ["public-debt", "audit-gap"],
    methodology: {
      ministryOrBody: "Maldives Inland Revenue Authority (MIRA) & Auditor General Enforcement Audits",
      cadence: "Quarterly",
      accountingBasis: "Billed statutory tax, TGST, corporate income tax, and resort lease rent receivables",
      caveats: "Over MVR 600M recovered in 9M 2026, yet legacy stalled-island lease arrears and penalty waivers keep gross receivables near annual borrowing needs.",
      sourceUrl: "https://www.mira.gov.mv/",
      asOf: "Q3 2026",
    },
  },
  {
    id: "kpi-ppg-debt-dsa",
    label: "Public & Guaranteed Debt",
    value: "129.7% GDP",
    deltaLabel: "DSA: High Risk of Debt Distress",
    deltaTone: "negative",
    sub: "Includes central government debt plus guaranteed SOE borrowings; ~40% of bank assets.",
    auditBadge: "multilateral-verified",
    layerId: "layer-5-multilateral",
    institution: "World Bank / IMF / ADB",
    themes: ["public-debt", "audit-gap"],
    methodology: {
      ministryOrBody: "World Bank Maldives Development Update (June 2026) & IMF Article IV DSA",
      cadence: "Annual",
      accountingBasis: "Total Public and Publicly Guaranteed (PPG) external and domestic debt stock (% of nominal GDP)",
      caveats: "Exceeds domestic direct-budget debt ratios by incorporating contingent liabilities of HDC, Fenaka, STO, and MACL.",
      sourceUrl: "https://www.worldbank.org/en/country/maldives",
      asOf: "End-2025 / June 2026 MDU",
    },
  },
  {
    id: "kpi-mpao-mrps-aum",
    label: "MPAO Pension Fund (MRPS)",
    value: "MVR 30.3B",
    deltaLabel: "82.4% in T-Bills & Gov Bonds",
    deltaTone: "positive",
    sub: "204,549 active contributors (14% payroll rate); MVR 2.4B converted into long bonds.",
    auditBadge: "exchange-reported",
    layerId: "layer-1-monetary",
    institution: "MPAO",
    themes: ["public-debt", "capital-markets"],
    methodology: {
      ministryOrBody: "Maldives Pension Administration Office (MPAO)",
      cadence: "Quarterly",
      accountingBasis: "Mark-to-market / amortized Net Asset Value across MRPS Investment & Shariah Funds",
      caveats: "Capital controls concentrate >80% of retirement savings in domestic sovereign debt, making MRPS the anchor buyer for MSE debt & IPOs.",
      sourceUrl: "https://pension.gov.mv/",
      asOf: "Q3 2026",
    },
  },
  {
    id: "kpi-fuel-subsidy-engine",
    label: "Fuel Import & Subsidy Drain",
    value: "US$ 713M",
    deltaLabel: "Subsidies MVR 4.59B YTD (+51.2%)",
    deltaTone: "negative",
    sub: "Annual mineral fuel imports (~MVR 11B) vs. US$ 140M marine fish export inflows.",
    auditBadge: "official-cash-basis",
    layerId: "layer-3-real-economy",
    institution: "MIRA & Customs",
    themes: ["real-economy", "fx-liquidity", "public-debt"],
    methodology: {
      ministryOrBody: "Maldives Customs Service, Ministry of Environment & Energy, and MoF",
      cadence: "Monthly",
      accountingBasis: "CIF merchandise import declarations & Treasury blanket fuel/electricity subsidy transfers",
      caveats: "Diesel electricity generation across dispersed atolls links global oil prices directly to both STO USD demand and Fenaka fiscal transfers.",
      sourceUrl: "https://www.customs.gov.mv/",
      asOf: "FY2025 / Nov 2026 YTD",
    },
  },
];

export function getEquityMicrostructureRows(): EquityMicrostructureRow[] {
  const baseRows = getCompanyMarketRows();
  const totalCap = MARKET_CAP_SERIES.at(-1)?.total ?? baseRows.reduce((s, r) => s + (r.marketCap ?? 0), 0);

  // Compute trailing 1Y trade value per equity code
  const latestTradeDate = TRADES.at(-1)?.date ?? "2026-11-24";
  const cutoffDate = (() => {
    const d = new Date(`${latestTradeDate}T00:00:00Z`);
    d.setUTCDate(d.getUTCDate() - 365);
    return d.toISOString().slice(0, 10);
  })();

  const turnoverMap = new Map<string, { value: number; trades: number }>();
  for (const t of TRADES) {
    if (t.date < cutoffDate) continue;
    const prev = turnoverMap.get(t.code) ?? { value: 0, trades: 0 };
    prev.value += t.value;
    prev.trades += 1;
    turnoverMap.set(t.code, prev);
  }

  return COMPANIES.map((company) => {
    const marketRow = baseRows.find((r) => r.code === company.code);
    const marketCap = marketRow?.marketCap ?? 0;
    const weightPct = totalCap > 0 ? (marketCap / totalCap) * 100 : 0;

    const companyOrders = ORDER_BOOK.filter((o) => o.code === company.code);
    const buys = companyOrders.filter((o) => o.side === "BUY").sort((a, b) => b.price - a.price);
    const sells = companyOrders.filter((o) => o.side === "SELL").sort((a, b) => a.price - b.price);

    const bestBid = buys[0]?.price ?? null;
    const bestBidQty = buys.reduce((s, b) => (b.price === bestBid ? s + b.quantity : s), 0);
    const bestAsk = sells[0]?.price ?? null;
    const bestAskQty = sells.reduce((s, a) => (a.price === bestAsk ? s + a.quantity : s), 0);

    const midPrice = bestBid !== null && bestAsk !== null ? (bestBid + bestAsk) / 2 : null;
    const spreadAbs = bestBid !== null && bestAsk !== null ? bestAsk - bestBid : null;
    const spreadPct = spreadAbs !== null && midPrice && midPrice > 0 ? (spreadAbs / midPrice) * 100 : null;

    const tStats = turnoverMap.get(company.code) ?? { value: 0, trades: 0 };
    const velocityPct = marketCap > 0 ? (tStats.value / marketCap) * 100 : 0;

    const liquidityRegime: EquityMicrostructureRow["liquidityRegime"] =
      spreadPct === null
        ? "One-Sided Book"
        : spreadPct < 3
          ? "Tight (<3%)"
          : spreadPct <= 10
            ? "Moderate (3–10%)"
            : "Wide (>10%)";

    return {
      code: company.code,
      company: company.shortName,
      slug: company.slug,
      sector: company.sector,
      lastPrice: marketRow?.price ?? null,
      changePct: marketRow?.changePct ?? null,
      marketCap,
      weightPct,
      bestBid,
      bestBidQty,
      bestAsk,
      bestAskQty,
      midPrice,
      spreadAbs,
      spreadPct,
      turnover1Y: tStats.value,
      trades1Y: tStats.trades,
      velocityPct,
      liquidityRegime,
      bookOrders: companyOrders,
    };
  }).sort((a, b) => b.marketCap - a.marketCap);
}
