import { BONDS, getMaturityCalendar, nominalIssueValue } from "@/lib/data/bonds";
import { COMPANIES } from "@/lib/data/companies";
import { getDisclosureStats } from "@/lib/data/disclosures";
import { getIndicator } from "@/lib/data/economy";
import { getCompanyMarketRows, getMarketSnapshot } from "@/lib/data/market";
import {
  MMA_MONETARY_AGGREGATES,
  MMA_MONTHLY_TOURISM,
  MMA_TREASURY_BILLS,
  MMA_USABLE_RESERVES,
  getLatestGrossReserves,
  getLatestUsableReserves,
} from "@/lib/data/mma";
import { formatCompact, formatMvr, formatNumber, formatPercent } from "@/lib/format";
import type {
  Author,
  EditorialCategory,
  EditorialSource,
  EditorialStoreState,
  EditorialTag,
  Insight,
  JournalArticle,
} from "@/lib/editorial/types";

export const SEED_AUTHORS: Author[] = [
  {
    id: "author-research-desk",
    name: "Maldex Research Desk",
    slug: "maldex-research-desk",
    role: "Macroeconomic & Market Intelligence",
    organisation: "Maldex",
    bio: "Synthesises official statistical releases from the Maldives Monetary Authority, Maldives Stock Exchange, CMDA, and World Bank Open Data into plain-language research.",
    monogram: "MR",
  },
  {
    id: "author-monetary-unit",
    name: "Monetary & Fiscal Policy Unit",
    slug: "monetary-fiscal-unit",
    role: "Sovereign Debt, Reserves & Banking",
    organisation: "Maldex Editorial",
    bio: "Covers central bank balance sheets, foreign currency liquidity, sovereign Treasury bill auctions, and fixed-income capital markets in the Maldives.",
    monogram: "MF",
  },
  {
    id: "author-capital-markets",
    name: "Capital Markets & Issuers Desk",
    slug: "capital-markets-desk",
    role: "Listed Equities & Corporate Filings",
    organisation: "Maldex Editorial",
    bio: "Tracks MSE trading liquidity, issuer concentration, listed corporate bonds and Sukuk, and CMDA InformInvestor regulatory disclosures.",
    monogram: "CM",
  },
];

export const SEED_CATEGORIES: EditorialCategory[] = [
  {
    id: "cat-economy",
    name: "Economy",
    slug: "economy",
    section: "both",
    description: "Output, national income, inflation, employment, and structural macroeconomic trends.",
  },
  {
    id: "cat-tourism",
    name: "Tourism",
    slug: "tourism",
    section: "both",
    description: "International visitor arrivals, bed occupancy, resort capacity, and foreign-exchange inflows.",
  },
  {
    id: "cat-public-finance",
    name: "Public Finance",
    slug: "public-finance",
    section: "both",
    description: "Tax revenue, government expenditure, Treasury bill borrowing, and sovereign debt sustainability.",
  },
  {
    id: "cat-banking-finance",
    name: "Banking & Finance",
    slug: "banking-and-finance",
    section: "both",
    description: "Central bank reserves, broad money M2, domestic credit allocation, and the MVR currency peg.",
  },
  {
    id: "cat-trade-investment",
    name: "Trade & Investment",
    slug: "trade-and-investment",
    section: "both",
    description: "Exports, essential imports, current account balances, and foreign direct investment.",
  },
  {
    id: "cat-markets",
    name: "Markets",
    slug: "markets",
    section: "both",
    description: "MASIX equity performance, issuer valuation, market liquidity, listed bonds, and Sukuk.",
  },
  {
    id: "cat-economic-analysis",
    name: "Economic Analysis",
    slug: "economic-analysis",
    section: "journal",
    description: "Cross-cutting research essays connecting monetary, fiscal, and external sector dynamics.",
  },
  {
    id: "cat-explainers",
    name: "Explainers",
    slug: "explainers",
    section: "both",
    description: "Accessible, foundational guides to how Maldivian economic and financial institutions operate.",
  },
  {
    id: "cat-reports-research",
    name: "Reports & Research",
    slug: "reports-and-research",
    section: "journal",
    description: "Periodic economic briefings, monthly market digests, and data-backed reference reports.",
  },
];

export const SEED_TAGS: EditorialTag[] = [
  { id: "tag-reserves", name: "Foreign Reserves", slug: "foreign-reserves" },
  { id: "tag-mvr-peg", name: "MVR Currency Peg", slug: "mvr-peg" },
  { id: "tag-masix", name: "MASIX Index", slug: "masix" },
  { id: "tag-tbills", name: "Treasury Bills", slug: "treasury-bills" },
  { id: "tag-tourism", name: "Visitor Arrivals", slug: "visitor-arrivals" },
  { id: "tag-bonds", name: "Bonds & Sukuk", slug: "bonds-sukuk" },
  { id: "tag-fiscal", name: "Fiscal Balance", slug: "fiscal-balance" },
  { id: "tag-liquidity", name: "Market Liquidity", slug: "market-liquidity" },
  { id: "tag-credit", name: "Domestic Credit", slug: "domestic-credit" },
  { id: "tag-disclosures", name: "CMDA Filings", slug: "cmda-filings" },
  { id: "tag-fx-act", name: "Foreign Currency Act", slug: "foreign-currency-act" },
  { id: "tag-pension", name: "MRPS Pension Fund", slug: "mrps-pension-fund" },
  { id: "tag-housing", name: "Housing Finance", slug: "housing-finance" },
  { id: "tag-ipo", name: "IPO & M&A", slug: "ipo-and-ma" },
];

export const SEED_SOURCES: EditorialSource[] = [
  {
    id: "src-bml-hdfc-disclosure-2026",
    title: "Board Approval Announcement: Acquisition of HDFC Shares & Planned 2027 MSE IPO (Nov. 30, 2026)",
    organisation: "Bank of Maldives PLC / Maldives Stock Exchange",
    url: "https://www.bankofmaldives.com.mv/",
    datasetSourceId: "cmda-disclosures",
    note: "BML board approval to acquire the Government of Maldives (49%) and foreign institutional (51%: IFC, ADB, HDFC Bank Ltd. India) stakes in HDFC ahead of a planned 2027 MSE public float.",
  },
  {
    id: "src-hdfc-financials-2026",
    title: "HDFC PLC Audited FY2025 & Unaudited Q2 2026 Financial Statements",
    organisation: "Housing Development Finance Corporation PLC / CMDA InformInvestor",
    url: "https://www.hdfc.com.mv/",
    datasetSourceId: "cmda-disclosures",
    note: "Total assets (MVR 2.13B in Q2 2026), net loan portfolio (MVR 1.63B), FY2025 net profit (MVR 98.2M; EPS MVR 6.16), Q2 2026 net profit (MVR 26.14M, +26.8% QoQ), and share capital (MVR 159.38M).",
  },
  {
    id: "src-mpao-mrps",
    title: "Maldives Retirement Pension Scheme (MRPS) Fund & SAA Disclosures",
    organisation: "Maldives Pension Administration Office",
    url: "https://pension.gov.mv/",
    datasetSourceId: "mpao-statistics",
    note: "MRPS total AUM surpassing MVR 30.3 billion across 204,549 enrolled contributors, 14% mandatory contribution rate, and Strategic Asset Allocation across T-bills, bonds, and MSE equities.",
  },
  {
    id: "src-mma-stats",
    title: "MMA Monthly Statistics & Statistical Database",
    organisation: "Maldives Monetary Authority",
    url: "https://statistics.mma.gov.mv/",
    datasetSourceId: "mma-statistics",
    note: "Official reserves, usable reserves, MVR exchange peg, T-bill rates, M2 money supply, and monthly tourism.",
  },
  {
    id: "src-fx-act-2026",
    title: "First Amendment to the Foreign Currency Act (Effective Sept. 1, 2026)",
    organisation: "People’s Majlis / Maldives Monetary Authority",
    url: "https://www.mma.gov.mv/",
    datasetSourceId: "mma-statistics",
    note: "Statutory 40% Category A resort conversion mandate, Category B & large earner tiers, and MVR 5M compliance penalties.",
  },
  {
    id: "src-mof-fiscal-2026",
    title: "Weekly Fiscal Developments (Nov. 12, 2026) & Proposed 2027 State Budget",
    organisation: "Ministry of Finance",
    url: "https://www.finance.gov.mv/",
    note: "YTD revenue & grants (MVR 35.99B), total expenditure (MVR 39.81B), recurrent spending, PSIP outturns, and MVR 59.7B 2027 budget.",
  },
  {
    id: "src-wb-mdu-june-2026",
    title: "Maldives Development Update (June 2026)",
    organisation: "World Bank",
    url: "https://www.worldbank.org/en/country/maldives",
    datasetSourceId: "worldbank",
    note: "Public & publicly guaranteed debt (129.7% of GDP at end-2025), $1.7B 2026 external debt service, and bank sovereign exposure (~40% of assets).",
  },
  {
    id: "src-parliament-market-reports",
    title: "Parliamentary Budget Committee Testimony & Reserve Disclosures (Nov. 2026)",
    organisation: "People’s Majlis / Atoll Times & SunOnline",
    url: "https://atolltimes.mv/",
    note: "MMA Governor Ahmed Munawar testimony (Nov. 11, 2026), end-September gross ($547.8M) and usable ($170.0M) reserves, and parallel FX market reporting.",
  },
  {
    id: "src-mse-insights",
    title: "MSE Insights — Public Market Exports",
    organisation: "Maldives Stock Exchange",
    url: "https://stockexchange.mv/insights",
    datasetSourceId: "mse-market",
    note: "Official MASIX closing index, per-security market capitalisation, trade history, and order book.",
  },
  {
    id: "src-mse-listed",
    title: "MSE Listed Securities Directory",
    organisation: "Maldives Stock Exchange",
    url: "https://stockexchange.mv/listedcompanies",
    datasetSourceId: "mse-listed",
    note: "Contractual coupon rates, face values, issue units, and maturity dates for listed bonds and Sukuk.",
  },
  {
    id: "src-cmda-inform",
    title: "InformInvestor Corporate Disclosure Registry",
    organisation: "Capital Market Development Authority",
    url: "https://informinvestor.cmda.gov.mv/disclosures",
    datasetSourceId: "cmda-disclosures",
    note: "Official issuer filings, audited annual statements, quarterly reports, and governance announcements.",
  },
  {
    id: "src-worldbank-mdv",
    title: "World Bank Open Data — Maldives (MDV)",
    organisation: "World Bank",
    url: "https://data.worldbank.org/country/maldives",
    datasetSourceId: "worldbank",
    note: "Standardized annual national accounts, inflation, fiscal ratios, and external balance indicators.",
  },
];

function buildVerifiedSeedContent(): { insights: Insight[]; articles: JournalArticle[] } {
  const snapshot = getMarketSnapshot();
  const marketRows = getCompanyMarketRows();
  const withCap = marketRows.filter((r) => (r.marketCap ?? 0) > 0).sort((a, b) => (b.marketCap ?? 0) - (a.marketCap ?? 0));
  const totalCap = withCap.reduce((s, r) => s + (r.marketCap ?? 0), 0);
  const topTwoCap = (withCap[0]?.marketCap ?? 0) + (withCap[1]?.marketCap ?? 0);
  const topTwoShare = totalCap > 0 ? (topTwoCap / totalCap) * 100 : 0;
  const topThreeCap = topTwoCap + (withCap[2]?.marketCap ?? 0);
  const topThreeShare = totalCap > 0 ? (topThreeCap / totalCap) * 100 : 0;

  const gross = getLatestGrossReserves();
  const usable = getLatestUsableReserves();
  const usable2024 = MMA_USABLE_RESERVES.find((r) => r.period === "2024")?.value ?? 73.1;
  const usableRatio = gross.value > 0 ? (usable.value / gross.value) * 100 : 0;

  const latestTourism = MMA_MONTHLY_TOURISM.at(-1)!;
  const lowSeasonTourism = MMA_MONTHLY_TOURISM.find((m) => m.period === "2025-06") ?? MMA_MONTHLY_TOURISM[0];

  const latestMonetary = MMA_MONETARY_AGGREGATES.at(-1)!;
  const tbill28 = MMA_TREASURY_BILLS[0];
  const tbill364 = MMA_TREASURY_BILLS.at(-1)!;

  const totalBondNominal = BONDS.reduce((sum, b) => sum + nominalIssueValue(b), 0);
  const maturityYears = getMaturityCalendar();
  const peakMaturityYear = [...maturityYears].sort((a, b) => b.nominalValue - a.nominalValue)[0];
  const disclosureStats = getDisclosureStats();

  const gdp = getIndicator("gdpGrowth");
  const inflation = getIndicator("inflation");
  const exportsInd = getIndicator("exports");
  const importsInd = getIndicator("imports");
  const taxRev = getIndicator("taxRevenue");
  const govExp = getIndicator("govExpense");

  const insights: Insight[] = [
    {
      id: "insight-mpao-30b-pension-milestone",
      slug: "mpao-mrps-pension-fund-surpasses-30-billion-mvr",
      title: "Maldives Retirement Pension Fund surpasses MVR 30.3B across 204,549 contributors",
      shortDescription:
        "Compounding 14% mandatory payroll contributions have made the Maldives Pension Administration Office (MPAO) the single largest domestic institutional buyer of sovereign T-bills, corporate debt, and MSE equities.",
      contentType: "spotlight",
      mainObservation:
        "MRPS assets under management reached MVR 30.3 billion in Q3 2026—up from MVR 19.6 billion in 2022—with over four-fifths anchored in Government T-bills and Treasury bonds and a 5-year strategic target of MVR 60 billion.",
      keyStats: [
        { label: "MRPS Total AUM", value: "MVR 30.3B", delta: "Up from MVR 19.6B in 2022", positive: true },
        { label: "Active Contributors", value: "204,549", context: "Ages 16–65 · Public & private" },
        { label: "Statutory Rate", value: "14.0%", context: "7% employee + 7% employer" },
        { label: "Sovereign Debt Share", value: "82.4%", context: "T-bills & Treasury bonds" },
      ],
      chartKey: "mpao-mrps-growth",
      chartAnnotation:
        "MRPS fund assets nearly doubled between 2020 (MVR 15.4B) and Q3 2026 (MVR 30.3B), creating the primary domestic institutional pool for sovereign bonds and future MSE IPOs.",
      historicalComparison:
        "Under MPAO’s Strategic Asset Allocation, at least 60% of the MRPS Investment Fund (and 86% of Conservative funds) must remain in Core Fixed Income, while up to 40% can target domestic equities, corporate bonds, and Sukuk.",
      whyItMatters:
        "Because cross-border capital conversion is constrained by tight USD reserves, expanding domestic issuers—such as Bank of Maldives’ planned 2027 IPO of HDFC on the Maldives Stock Exchange—rely heavily on MPAO’s growing local-currency balance sheet as an institutional anchor.",
      body: `Established under the Maldives Pension Act (8/2009), the Maldives Pension Administration Office (MPAO) administers both the non-contributory MVR 5,000 Old-Age Basic Pension (65+) and the funded defined-contribution Maldives Retirement Pension Scheme (MRPS).\n\nBeyond sovereign debt financing—including the MVR 2.4 billion T-bill-to-bond conversion executed in 2026—MRPS directly connects to the housing market through Retirement Savings Account (RSA) collateralization, allowing members to pledge regulated pension balances toward down payments on licensed home mortgages at HDFC, BML, and MIB.`,
      categoryId: "cat-banking-finance",
      tagIds: ["tag-pension", "tag-tbills", "tag-bonds", "tag-housing"],
      authorId: "author-capital-markets",
      sourceIds: ["src-mpao-mrps", "src-mma-stats", "src-mse-listed"],
      featured: true,
      status: "published",
      publishedAt: "2026-12-01",
      updatedAt: "2026-12-01T10:15:00.000Z",
      isStaticSeed: true,
    },
    {
      id: "insight-40-percent-fx-rule-reserves-548m",
      slug: "maldives-40-percent-tourism-fx-rule-and-548m-reserves",
      title: "40% resort dollar-conversion rule faces acid test as gross reserves dip to US$ 547.8M",
      shortDescription:
        "Mandatory conversion of 40% of Category A resort foreign-currency sales took effect in September 2026, yet $900M in external settlements and a widening fiscal deficit keep usable liquidity tight at $170M.",
      contentType: "daily",
      mainObservation:
        "Gross official reserves slid from US$ 1.30B in March 2026 to US$ 547.8M at end-September—leaving US$ 170.0M in usable reserves (<1 month of imports) alongside an unofficial parallel exchange rate near MVR 20 per dollar.",
      keyStats: [
        { label: "Gross Reserves (End-Sept)", value: "US$ 547.8M", delta: "Down from US$ 1.30B in Mar", positive: false },
        { label: "Usable Reserves", value: "US$ 170.0M", context: "< 1 month import cover" },
        { label: "Category A FX Mandate", value: "40%", context: "Of monthly gross FX sales" },
        { label: "YTD Fiscal Deficit", value: "MVR 3.83B", context: "Jan 1 – Nov 12, 2026" },
      ],
      chartKey: "fx-reserves-compression-2026",
      chartAnnotation:
        "April 2026 settlements of a $500M sovereign Sukuk and $400M currency swap compressed gross reserves from $1.30B to $717.9M before sliding to $547.8M in September.",
      historicalComparison:
        "Despite record 2025 tourist arrivals of 2.25 million (+6.3% real GDP growth), arrival drops in March (-20.7%) and April (-24.4%) 2026 combined with $1.7B in annual external debt service eroded central bank buffers.",
      whyItMatters:
        "Routing 40% of resort revenue into rufiyaa raises formal bank FX inflows on paper, but recurrent state spending (+14.9% YoY) and subsidies (+51.2% YoY) continue to inject MVR demand that pressures both official reserves and the parallel market.",
      body: `Read our full November 29 Market Analysis in the Economic Journal for a complete breakdown of the First Amendment to the Foreign Currency Act, the Ministry of Finance’s YTD fiscal trajectory through November 12, and the MVR 59.7 billion 2027 state budget.`,
      categoryId: "cat-banking-finance",
      tagIds: ["tag-fx-act", "tag-reserves", "tag-mvr-peg", "tag-fiscal"],
      authorId: "author-monetary-unit",
      sourceIds: ["src-fx-act-2026", "src-mof-fiscal-2026", "src-wb-mdu-june-2026", "src-parliament-market-reports"],
      featured: false,
      status: "published",
      publishedAt: "2026-11-29",
      updatedAt: "2026-11-29T10:55:00.000Z",
      isStaticSeed: true,
    },
    {
      id: "insight-usable-reserves-buffer",
      slug: "usable-reserves-vs-gross-official-assets",
      title: `Usable reserves stand at US$ ${formatNumber(usable.value, 1)}M — ${formatPercent(usableRatio, 1)} of gross official reserves`,
      shortDescription:
        "Why the gap between headline gross reserves and net usable foreign currency liquidity is the single most watched central bank indicator in the Maldives.",
      contentType: "weekly",
      mainObservation: `In ${usable.period}, gross official reserves reached US$ ${formatNumber(gross.value, 1)}M, while immediately usable reserves stood at US$ ${formatNumber(usable.value, 1)}M—recovering from US$ ${formatNumber(usable2024, 1)}M in 2024.`,
      keyStats: [
        {
          label: `Usable Reserves (${usable.period})`,
          value: `US$ ${formatNumber(usable.value, 1)}M`,
          delta: `Up from US$ ${formatNumber(usable2024, 1)}M in 2024`,
          positive: true,
        },
        {
          label: `Gross Reserves (${gross.period})`,
          value: `US$ ${formatNumber(gross.value, 1)}M`,
          context: "Total central bank external assets",
        },
        {
          label: "Usable Share of Gross",
          value: formatPercent(usableRatio, 1),
          context: "Net of short-term FX drains",
        },
        {
          label: "Official USD Peg",
          value: "15.42 MVR",
          context: "Central parity maintained by MMA",
        },
      ],
      chartKey: "mma-reserves",
      chartAnnotation:
        "Notice how gross reserves can remain above US$ 600M even when usable reserves compress sharply due to short-term foreign currency liabilities and predetermined drains.",
      historicalComparison: `In 2021, usable reserves stood at US$ 386.1M—nearly half of the US$ 805.8M gross reserve stock. By 2024, usable liquidity compressed to US$ ${formatNumber(usable2024, 1)}M before rebuilding to US$ ${formatNumber(usable.value, 1)}M by ${usable.period}.`,
      whyItMatters:
        "For an import-dependent island economy that buys fuel, staple food, medicine, and construction materials abroad in foreign currency, usable reserves measure the actual cushion available to finance essential imports and service external debt while defending the 15.42 MVR/USD peg.",
      body: `Headline foreign reserve announcements frequently cite Gross Official Reserves, which reflect total foreign currency assets held on the Maldives Monetary Authority (MMA) balance sheet. However, part of those gross assets isencumbered by short-term foreign currency liabilities, commercial bank foreign-currency reserve requirements, and bilateral swap commitments.\n\nSubtracting predetermined short-term drains yields Usable Reserves—the net liquid foreign exchange immediately deployable for essential import cover (such as State Trading Organization fuel and food shipments) and sovereign external obligations.\n\nTracking both lines side by side provides a far clearer reading of external liquidity conditions than either figure in isolation.`,
      categoryId: "cat-banking-finance",
      tagIds: ["tag-reserves", "tag-mvr-peg"],
      authorId: "author-monetary-unit",
      sourceIds: ["src-mma-stats"],
      featured: false,
      status: "published",
      publishedAt: "2026-11-26",
      updatedAt: "2026-11-26T09:00:00.000Z",
      isStaticSeed: true,
    },
    {
      id: "insight-peak-season-tourism-occupancy",
      slug: "winter-peak-arrivals-lift-bed-occupancy",
      title: `Peak-season arrivals hit ${formatNumber(latestTourism.arrivals)} in ${latestTourism.period} as occupancy reaches ${formatPercent(latestTourism.occupancyRate, 1)}`,
      shortDescription:
        "Monthly MMA visitor data highlights the sharp seasonal swing between mid-year monsoon troughs and northern-winter resort demand.",
      contentType: "daily",
      mainObservation: `Monthly arrivals climbed to ${formatNumber(latestTourism.arrivals)} in ${latestTourism.period} with ${formatPercent(latestTourism.occupancyRate, 1)} bed occupancy—nearly double the ${formatPercent(lowSeasonTourism.occupancyRate, 1)} occupancy recorded in ${lowSeasonTourism.period}.`,
      keyStats: [
        {
          label: `Arrivals (${latestTourism.period})`,
          value: formatNumber(latestTourism.arrivals),
          positive: true,
          delta: `vs ${formatNumber(lowSeasonTourism.arrivals)} in ${lowSeasonTourism.period}`,
        },
        {
          label: `Bed Occupancy (${latestTourism.period})`,
          value: formatPercent(latestTourism.occupancyRate, 1),
          positive: true,
          context: "Resort & hotel utilisation",
        },
        {
          label: `Off-Peak Trough (${lowSeasonTourism.period})`,
          value: formatPercent(lowSeasonTourism.occupancyRate, 1),
          context: `${formatNumber(lowSeasonTourism.arrivals)} arrivals`,
        },
      ],
      chartKey: "mma-tourism",
      chartAnnotation:
        "Arrivals (bars) and bed occupancy (line) peak between December and February, generating the bulk of annual TGST collections and foreign-currency inflows.",
      historicalComparison: `Comparing ${latestTourism.period} (${formatNumber(latestTourism.arrivals)} arrivals, ${formatPercent(latestTourism.occupancyRate, 1)} occupancy) with ${MMA_MONTHLY_TOURISM[0].period} (${formatNumber(MMA_MONTHLY_TOURISM[0].arrivals)} arrivals, ${formatPercent(MMA_MONTHLY_TOURISM[0].occupancyRate, 1)} occupancy) shows stronger capacity absorption year-on-year.`,
      whyItMatters:
        "Because tourism receipts supply the majority of US dollar inflows into the domestic banking system and fund Tourism Goods and Services Tax (TGST), high-occupancy winter months are when foreign-currency liquidity and fiscal cash flow replenish.",
      body: `Annual arrival totals can mask dramatic intra-year seasonality in the Maldivian economy. During the southwest monsoon months of May and June, monthly arrivals dip toward 120,000–130,000 and bed occupancy falls near 50%.\n\nDuring the December–March peak window, European and Asian long-haul demand pushes resort utilisation above 80%, lifting nightly room yields, service-charge payouts to resort staff, and foreign-exchange inflows into local banks.`,
      categoryId: "cat-tourism",
      tagIds: ["tag-tourism", "tag-reserves"],
      authorId: "author-research-desk",
      sourceIds: ["src-mma-stats"],
      featured: false,
      status: "published",
      publishedAt: "2026-11-25",
      updatedAt: "2026-11-25T12:00:00.000Z",
      isStaticSeed: true,
    },
    {
      id: "insight-mse-concentration-spotlight",
      slug: "three-issuers-anchor-mse-market-cap",
      title: `Top three listed companies represent ${formatPercent(topThreeShare, 1)} of MSE equity capitalisation`,
      shortDescription:
        "A structural look at issuer concentration on the Maldives Stock Exchange and what it means when reading the MASIX index.",
      contentType: "spotlight",
      mainObservation: `Out of ${COMPANIES.length} tracked equity issuers with combined capitalisation of ${formatMvr(totalCap, { compact: true })}, the top three (${withCap.slice(0, 3).map((r) => r.code).join(", ")}) account for ${formatPercent(topThreeShare, 1)} of total market value.`,
      keyStats: [
        {
          label: "Combined Market Cap",
          value: formatMvr(totalCap, { compact: true }),
          context: `${COMPANIES.length} listed equity issuers`,
        },
        {
          label: "Top 2 Issuers Share",
          value: formatPercent(topTwoShare, 1),
          context: `${withCap[0]?.code ?? "—"} & ${withCap[1]?.code ?? "—"}`,
        },
        {
          label: "Top 3 Issuers Share",
          value: formatPercent(topThreeShare, 1),
          context: `${withCap.slice(0, 3).map((r) => r.code).join(", ")}`,
        },
        {
          label: "MASIX Benchmark",
          value: formatNumber(snapshot.index, 2),
          context: `Snapshot ${snapshot.indexDate ?? "—"}`,
        },
      ],
      chartKey: "market-cap-treemap",
      chartAnnotation:
        "Proportional tile area illustrates how telecommunications and banking heavyweights dominate aggregate exchange valuation.",
      historicalComparison:
        "High concentration has been a defining feature of the Maldives Stock Exchange since inception, reflecting the scale of national banking and telecom franchises relative to smaller maritime and insurance listings.",
      whyItMatters:
        "Because MASIX is capitalisation-weighted, a small percentage move in a heavyweight telecom or banking stock shifts the headline index far more than a double-digit move in a smaller issuer—and thin daily volume means small trades can reprice large market-cap blocks.",
      body: `When reading headline MASIX movements, investors and citizens should always check which underlying security traded and on what volume.\n\nIn a concentrated, thinly traded market, an unchanged index can coexist with sharp price adjustments in smaller issuers, while a single small parcel traded in one of the three largest stocks can move total exchange capitalisation by tens of millions of Rufiyaa.`,
      categoryId: "cat-markets",
      tagIds: ["tag-masix", "tag-liquidity"],
      authorId: "author-capital-markets",
      sourceIds: ["src-mse-insights"],
      featured: false,
      status: "published",
      publishedAt: "2026-11-24",
      updatedAt: "2026-11-24T15:00:00.000Z",
      isStaticSeed: true,
    },
    {
      id: "insight-tbill-yield-curve-explained",
      slug: "how-maldives-treasury-bills-work",
      title: `How Government Treasury Bills work — and why the 364-day rate sits at ${formatPercent(tbill364.rate, 2)}`,
      shortDescription:
        "An everyday guide to how the Ministry of Finance and MMA auction short-term MVR debt and establish domestic benchmark interest rates.",
      contentType: "explainer",
      mainObservation: `Government MVR Treasury bill yields step cleanly from ${formatPercent(tbill28.rate, 2)} for 28 days up to ${formatPercent(tbill364.rate, 2)} for 364 days, forming the anchor for domestic money-market returns.`,
      keyStats: [
        {
          label: "28-Day T-Bill",
          value: formatPercent(tbill28.rate, 2),
          context: "Shortest sovereign tenor",
        },
        {
          label: "182-Day T-Bill",
          value: formatPercent(MMA_TREASURY_BILLS[2]?.rate ?? 4.23, 2),
          context: "6-month benchmark",
        },
        {
          label: "364-Day T-Bill",
          value: formatPercent(tbill364.rate, 2),
          context: "1-year sovereign benchmark",
        },
        {
          label: "Broad Money (M2)",
          value: `MVR ${formatCompact(latestMonetary.broadMoneyM2, 1)}M`,
          context: `System liquidity (${latestMonetary.period})`,
        },
      ],
      chartKey: "mma-tbills",
      chartAnnotation:
        "Sovereign MVR T-bill rates sit below listed corporate bond coupons (6.5%–9.0%), reflecting sovereign Rufiyaa status and short maturities.",
      historicalComparison: `Across MSE listed corporate and housing bonds, published coupons average above 7%, offering a significant term and credit spread over the ${formatPercent(tbill364.rate, 2)} 364-day Treasury bill benchmark.`,
      whyItMatters:
        "Commercial banks, pension funds, and state institutions place substantial Rufiyaa liquidity into Treasury bills. The T-bill curve influences how much it costs the government to roll over domestic debt—and sets the hurdle rate that corporate bond issuers must beat to attract investors.",
      body: `A Treasury bill (T-bill) is a short-term debt obligation issued by the Ministry of Finance through the Maldives Monetary Authority with maturities of 28, 91, 182, or 364 days. Instead of paying periodic coupons, T-bills are typically issued at a discount and redeemed at full face value upon maturity.\n\nBecause commercial banks can earn a predictable ${formatPercent(tbill364.rate, 2)} annualised return on 364-day sovereign MVR paper, private companies raising capital on the Maldives Stock Exchange—such as healthcare, utility, or leasing issuers—price longer-dated corporate bonds and Sukuk at higher rates (typically 6.5% to 9.0%) to compensate investors for longer lock-ups and corporate credit risk.`,
      categoryId: "cat-explainers",
      tagIds: ["tag-tbills", "tag-bonds", "tag-fiscal"],
      authorId: "author-monetary-unit",
      sourceIds: ["src-mma-stats", "src-mse-listed"],
      featured: false,
      status: "published",
      publishedAt: "2026-11-22",
      updatedAt: "2026-11-22T10:00:00.000Z",
      isStaticSeed: true,
    },
  ];

  const articles: JournalArticle[] = [
    {
      id: "journal-bml-hdfc-acquisition-2027-ipo",
      slug: "bml-acquisition-and-planned-2027-ipo-of-hdfc-analysis",
      title: "Consolidating Credit, Monetizing State Assets: A Critical Analysis of Bank of Maldives’ Acquisition and Planned 2027 IPO of HDFC",
      subtitle:
        "Behind Bank of Maldives’ buyout of the state and multilateral stakes in the country’s sole specialized mortgage lender lies a sovereign fiscal cash-raising mechanism, a foreign exit vehicle, and a funding-spread play ahead of a 2027 Maldives Stock Exchange float.",
      authorId: "author-capital-markets",
      categoryId: "cat-banking-finance",
      tagIds: ["tag-ipo", "tag-housing", "tag-credit", "tag-fiscal", "tag-liquidity", "tag-pension", "tag-reserves"],
      keyFigures: [
        { label: "HDFC Total Assets (Q2 2026)", value: "MVR 2.13B", context: "MVR 1.63B net mortgage book" },
        { label: "FY2025 Net Profit", value: "MVR 98.2M", context: "EPS: MVR 6.16 · Q2 +26.8% QoQ" },
        { label: "Pre-Deal Ownership", value: "49% / 51%", context: "Govt vs. IFC, ADB & HDFC India" },
        { label: "Planned MSE Float", value: "2027 IPO", context: "Expands equity board to 10 issuers" },
      ],
      body: `**MALÉ, Dec. 1 (Financial Sector & Capital Markets Analysis)** — On November 30, 2026, Bank of Maldives (BML) announced that its Board of Directors had approved the acquisition of all shares held by the Government of Maldives and foreign institutional investors in the Housing Development Finance Corporation PLC (HDFC), followed by a planned Initial Public Offering (IPO) on the Maldives Stock Exchange (MSE) in 2027.

While officially framed as a strategic step to expand affordable homeownership under the administration’s "Housing for All" policy and broaden retail share ownership, a rigorous financial and macroeconomic examination reveals deeper structural drivers. The transaction functions simultaneously as a sovereign fiscal liquidity mechanism, a balance-sheet consolidation play, and an exit vehicle for multilateral development lenders—carrying substantial implications for mortgage competition, bank capital concentration, and domestic capital market liquidity.

## 1. Anatomy of the Transaction and Target Fundamentals

Established in 2004 and privatized in 2008, HDFC is the Maldives’ sole specialized mortgage financing institution. Prior to BML's board approval, ownership was split between the Government of Maldives (**49%**) and a consortium of three foreign shareholders (**51%**): the International Finance Corporation (IFC), the Asian Development Bank (ADB), and HDFC Bank Ltd. of India (following its merger with former HDFC Investments Ltd.).

{{table:0}}

{{chart:hdfc-ownership-split}}

## 2. Why Now? Four Underlying Economic & Strategic Drivers

Evaluating the timing of this buyout—coming just weeks after Parliament reviewed a **MVR 59.7 billion** 2027 state budget and amidst acute sovereign reserve compression—points to four distinct motivations:

### A. Sovereign Fiscal Cash-Raising Without Direct Market Borrowing
The Maldivian state faces a projected **MVR 9.4 billion** fiscal deficit in 2027 and relies on domestic sources for **MVR 15.6 billion** of its financing gap. Because BML itself is **62.2%** owned by the Government of Maldives (plus **4.1%** via state-owned enterprises), transferring the state's direct 49% stake in HDFC to BML acts as an immediate asset monetization mechanism. The Treasury receives non-tax privatization cash inflows to plug budget deficits while retaining indirect majority control over HDFC through BML.

### B. Foreign Shareholder Exit & Repatriation Pressures
For nearly two decades, IFC, ADB, and HDFC India anchored HDFC’s corporate governance and international funding lines. However, sovereign credit downgrades, foreign exchange convertibility bottlenecks (where usable reserves dipped to **$170 million** in late 2026), and currency repatriation frictions have diminished the attractiveness of holding illiquid, MVR-denominated equity in a small frontier mortgage lender. BML provides a clean, negotiated institutional exit for all three foreign shareholders simultaneously—though settling the 51% foreign buyout requires deploying scarce USD liquidity.

### C. Ring-Fencing the State’s "Housing for All" Mandate
BML explicitly linked the acquisition to operationalizing the government’s new "Help-to-Buy" and "Help-to-Build" schemes under the National Home Ownership Program. Historically, commercial banks have been cautious about underwriting low-equity, long-tenor social housing loans due to collateral enforcement risks in the atolls. By acquiring HDFC—which already administers six government social housing funds—BML gains a dedicated subsidiary to warehouse subsidized housing credit without diluting its core commercial banking risk profile.

### D. Capturing Funding Arbitrage (Low-Cost Deposits vs. High-Yield Mortgages)
HDFC’s primary structural constraint has always been its cost of funds: lacking a retail current/savings account (CASA) deposit base, HDFC relies on expensive corporate bonds, Sukuk, and institutional term borrowings to fund mortgages priced at **10.42% to 12.25%**. BML, by contrast, commands the lowest-cost retail deposit base in the Maldives. Integrating HDFC into BML’s ecosystem allows the group to refinance HDFC’s portfolio with cheap retail liquidity, substantially widening net interest margins ahead of a 2027 valuation mark-up.

{{chart:hdfc-funding-spread}}

## 3. Critical Risk Assessment & Potential Outcomes (2027 and Beyond)

While the acquisition and subsequent 2027 IPO offer compelling financial engineering for BML and the Treasury, they introduce four significant market and regulatory risks:

{{table:1}}

{{chart:mse-capital-markets-mix}}

## The "Buy-Side / Sell-Side" IPO Dynamic in 2027

Investors evaluating the planned 2027 public float should watch the acquisition-to-IPO valuation spread closely:

If BML acquires the government and foreign stakes at a negotiated book-value discount (justified by FX exit liquidity for foreign shareholders and fiscal urgency for the state) and subsequently floats a minority tranche on the MSE at a higher price-to-earnings multiple (e.g., **10x–12x** FY2026 earnings of **~MVR 100 million**, implying a **~MVR 1.0–1.2 billion** valuation), BML will lock in an immediate capital gain while retaining operational control.

Conversely, if BML is compelled to absorb non-performing social housing schemes under the "Housing for All" mandate prior to listing, HDFC’s asset quality—historically prized for prudent underwriting—could deteriorate, turning a high-margin mortgage lender into a quasi-fiscal policy vehicle.

{{chart:mpao-mrps-growth}}

> Ultimately, BML’s takeover of HDFC reflects a broader trend in Maldivian state capitalism: consolidating profitable financial intermediaries under the umbrella of the nation's largest state-controlled bank to fund sovereign policy priorities today, while using the domestic stock exchange to recycle equity capital from retail and pension investors tomorrow.`,
      embeddedCharts: [
        {
          chartKey: "hdfc-ownership-split",
          title: "HDFC PLC Pre-Acquisition Shareholder Structure (Nov. 2026)",
          caption: "Sources: BML Board Announcement & HDFC PLC Corporate Filings. BML (62.2% govt-owned + 4.1% SOEs) is absorbing 100% ahead of a partial 2027 MSE float.",
        },
        {
          chartKey: "hdfc-funding-spread",
          title: "The Funding Arbitrage: Sovereign & Wholesale Debt Rates vs. HDFC Mortgage Yields (% p.a.)",
          caption: "Sources: MMA Treasury Bill Auctions, MSE Listed Bond Directory (HDFCB2/HDFCS3 at 7.0%), and HDFC Mortgage Pricing Schedule (10.42%–12.25%).",
        },
        {
          chartKey: "mse-capital-markets-mix",
          title: "MSE Liquidity Context: Fixed-Income Turnover (MVR 2.42B) vs. Equity Turnover (MVR 695M)",
          caption: "Source: Maldives Stock Exchange. Thin secondary equity turnover raises crowding-out questions for a large 2027 IPO.",
        },
        {
          chartKey: "mpao-mrps-growth",
          title: "Institutional Buyer Base: MPAO Retirement Pension Fund (MRPS) Surpassing MVR 30.3B",
          caption: "Source: Maldives Pension Administration Office (MPAO). MRPS serves as the primary institutional capital pool for domestic bonds and MSE equity floats.",
        },
      ],
      tableBlocks: [
        {
          caption: "Table 1 — HDFC Financial & Operational Fundamentals (FY2025 / Q2 2026)",
          headers: ["HDFC Financial & Operational Metric", "Verified Figure (FY2025 / Q2 2026)", "Strategic Significance"],
          rows: [
            [
              "Total Assets",
              "MVR 2.13 billion (Q2 2026)",
              "Represents a concentrated, high-yielding residential mortgage book.",
            ],
            [
              "Net Loan / Financing Portfolio",
              "MVR 1.63 billion (Q2 2026)",
              "Over 24,000 housing units funded across 6,000+ homeowners.",
            ],
            [
              "Annual Net Profit (FY2025)",
              "MVR 98.2 million (EPS: MVR 6.16)",
              "Consistent profitability driven by 10.4%–12.25% mortgage spreads.",
            ],
            [
              "Quarterly Net Profit (Q2 2026)",
              "MVR 26.14 million (+26.8% QoQ)",
              "Strong earnings momentum prior to acquisition.",
            ],
            [
              "Share Capital",
              "MVR 159.38 million",
              "Compact equity base, making valuation multiples sensitive to IPO pricing.",
            ],
            [
              "Pre-Deal Ownership Split",
              "49% Govt / 51% Foreign (IFC, ADB, HDFC India)",
              "BML (62.2% govt-owned) is absorbing 100% before a 2027 partial float.",
            ],
          ],
        },
        {
          caption: "Table 2 — Critical Risk & Outcome Matrix (2027 and Beyond)",
          headers: ["Dimension", "Potential Positive Outcome", "Critical Economic & Governance Risk"],
          rows: [
            [
              "1. Mortgage Market Competition",
              "Lower funding costs could theoretically allow HDFC to reduce mortgage rates below 10% and streamline approvals.",
              "**Duopoly / Monopoly Concentration:** BML already dominates commercial banking; absorbing the sole specialized mortgage lender eliminates independent price competition.",
            ],
            [
              "2. Corporate Governance & Risk",
              "BML’s core banking infrastructure and 55-branch network can scale HDFC’s atoll reach.",
              "**Loss of Multilateral Oversight:** Replacing IFC and ADB board seats with state-linked BML governance removes external checks against politically directed, under-collateralized lending.",
            ],
            [
              "3. Maldives Stock Exchange (MSE)",
              "Listing HDFC in 2027 would expand the MSE equity board from 9 to 10 companies, offering retail investors a profitable dividend stock.",
              "**Liquidity Crowding-Out:** MSE equity turnover is just MVR 695M (vs. MVR 2.42B in debt), and BML + MIB already represent 34.6% of market cap. A large IPO could drain liquidity from existing listings.",
            ],
            [
              "4. External FX & Capital Adequacy",
              "Stronger consolidated group earnings (BML posted MVR 647M net profit in Q2 2026 alone).",
              "**USD Outflow for Foreign Buyout:** Paying out IFC, ADB, and HDFC India in foreign currency places additional near-term strain on BML’s tight USD liquidity.",
            ],
          ],
        },
      ],
      sourceIds: [
        "src-bml-hdfc-disclosure-2026",
        "src-hdfc-financials-2026",
        "src-mof-fiscal-2026",
        "src-mma-stats",
        "src-mse-insights",
        "src-mse-listed",
        "src-mpao-mrps",
      ],
      readingTimeMinutes: 9,
      featured: true,
      editorsPick: true,
      status: "published",
      publishedAt: "2026-12-01",
      updatedAt: "2026-12-01T10:25:00.000Z",
      isStaticSeed: true,
    },
    {
      id: "journal-40-pct-tourism-dollar-rule-reserves",
      slug: "maldives-40-percent-tourism-dollar-rule-tests-banks-reserves",
      title: "Maldives’ 40% Tourism Dollar Rule Tests Banks as Reserves Dip to $548 Million",
      subtitle:
        "Tightened enforcement of mandatory foreign-exchange conversion rules on luxury resorts meets compressed central bank liquidity, surging recurrent spending, and an MVR 59.7 billion state budget blueprint for 2027.",
      authorId: "author-monetary-unit",
      categoryId: "cat-economic-analysis",
      tagIds: ["tag-fx-act", "tag-reserves", "tag-mvr-peg", "tag-fiscal", "tag-tourism", "tag-bonds"],
      keyFigures: [
        { label: "Gross Reserves (End-Sept)", value: "US$ 547.8M", context: "Down from US$ 1.30B in Mar 2026" },
        { label: "Usable Reserves", value: "US$ 170.0M", context: "< 1 month of import cover" },
        { label: "Category A FX Mandate", value: "40% of Sales", context: "Effective Sept. 1, 2026" },
        { label: "2027 Proposed Budget", value: "MVR 59.7B", context: "MVR 9.4B deficit (7.3% of GDP)" },
      ],
      body: `**MALÉ, Nov. 29 (Market Analysis)** — The Maldives is tightening enforcement of mandatory foreign-exchange conversion rules on its flagship tourism industry after gross official reserves slid to **$547.8 million** and usable liquidity narrowed to **$170 million**, underscoring the currency pressures facing the Indian Ocean archipelago as it prepares a **59.7 billion rufiyaa ($3.87 billion)** state budget for 2027.

At the center of the policy shift is the **First Amendment to the Foreign Currency Act**, which took effect on September 1, 2026. The legislation strips luxury resorts of their previous option to surrender a flat $500 per tourist, requiring all Category A tourism establishments to convert **40% of monthly gross foreign-currency sales** into Maldivian rufiyaa (MVR) through licensed domestic banks. Non-compliance and parallel-market currency trading now carry corporate fines of up to **MVR 5 million** and potential criminal liability.

Yet as Parliament’s Budget Committee reviews next year’s fiscal blueprint, central bank disclosures and multilateral data show that regulatory enforcement alone has not resolved the underlying mismatch between sovereign cash demands and private-sector liquidity.

## The Currency Bottleneck: High Inflows, Low Usable Reserves

On paper, the Maldives generates ample hard currency. Tourist arrivals reached a record **2.25 million** in 2025, lifting real GDP growth to **6.3%**. However, airspace closures tied to Middle East hostilities triggered sharp year-on-year arrival drops in March (**-20.7%**) and April (**-24.4%**) of 2026, while heavy external debt maturities drained central bank buffers.

In April 2026, the government settled a maturing **$500 million** sovereign Sukuk and repaid a **$400 million** currency swap. While those payments averted default, they compressed gross official reserves from **$1.3 billion** (2.6 months of imports) in March to **$717.9 million** (1.4 months) in April, and further down to **$547.8 million**—with just **$170 million** in usable reserves—by the end of September.

{{chart:fx-reserves-compression-2026}}

> In parliamentary testimony on November 11, Maldives Monetary Authority (MMA) Governor Ahmed Munawar acknowledged that the majority of tourism dollars still circulate outside the formal banking system, feeding a parallel exchange market where the rufiyaa has traded near MVR 20 per dollar against the central bank’s official reference rate of MVR 15.42.

## How the Amended Foreign Currency Act Reshapes Corporate Cash Flows

Under the revised statutory regime enforced since September 2026, businesses earning foreign currency face tiered surrender mandates designed to route hard currency directly into local bank balance sheets:

### Category A (Resorts & Integrated Tourist Facilities)
Must deposit foreign currency into MMA-licensed banks and convert **40% of monthly gross sales** into rufiyaa, eliminating the prior $500-per-guest flat option.

### Category B (Guesthouses & Tourist Vessels)
Must convert either **$25 per tourist** or **20% of monthly gross foreign-currency sales**.

### Non-Tourism Foreign Currency Earners
Entities generating at least **$15 million** annually in foreign currency face a **40% conversion mandate** (up from 20%), though 100% Maldivian-owned enterprises qualify for a reduced **7% rate**.

{{chart:fx-surrender-mandates-2026}}

For resort operators whose debt service, imported food supplies, and expatriate payrolls are denominated in U.S. dollars, converting 40% of top-line revenue creates an immediate treasury management challenge: accumulating surplus rufiyaa liquidity in a small domestic financial system with limited MVR investment outlets.

## The Fiscal Link: Recurrent Spending Absorbs Budget Room

Economists and multilateral lenders note that the foreign-exchange squeeze is directly linked to domestic fiscal expansion. Through November 12, 2026, cumulative state expenditure rose **14.9%** year-on-year to **MVR 39.81 billion**, outpacing an **8.0%** gain in revenue and grants (**MVR 35.99 billion**) and widening the year-to-date deficit nearly threefold to **MVR 3.83 billion**.

Recurrent operations absorbed **MVR 34.34 billion** (86% of total spending), driven by administrative and operational outlays of **MVR 20.86 billion** (+18.4%), salaries and pensions of **MVR 13.40 billion** (+10.7%), and subsidies jumping **51.2%** to **MVR 4.59 billion**.

{{chart:mof-ytd-fiscal-2026}}

Meanwhile, capital spending under the Public Sector Investment Programme (PSIP) fell **23%** over the same period—following a **48.9%** cash compression in 2025 that the World Bank warned had generated unpaid expenditure arrears.

For 2027, the Finance Ministry has proposed an **MVR 59.7 billion** total budget (including debt repayments), projecting **MVR 52.6 billion** in expenditure against **MVR 43.2 billion** in revenue and grants—leaving an overall deficit of **MVR 9.4 billion**, or **7.3% of GDP**.

## Capital Market Implications: Fixed-Income Dominance Over Thin Equities

With domestic banks and the central bank already holding roughly **40% of their total assets** in government and state-owned enterprise debt, corporate borrowers and institutional investors have increasingly turned to the Maldives Stock Exchange (MSE) for yield.

{{chart:mse-capital-markets-mix}}

Exchange figures show that cumulative fixed-income trading (**MVR 2.42 billion**) outpaces cumulative equity turnover (**MVR 695.01 million**) by nearly **3.5 to 1**, while private companies have raised more than **MVR 627 million** via the MSE’s Viyana placement platform.

{{chart:market-cap-treemap}}

Even so, equity market capitalization of **MVR 41.44 billion** remains concentrated across just nine listed issuers—dominated by telecommunications and banking blue chips—underscoring the structural gap between the Maldives’ dollar-generating tourism economy and its local-currency capital markets.

## Bottom Line for Markets

> Until fiscal deficits narrow and the MVR 4.59 billion–MVR 5.98 billion subsidy and administrative wage bills are reined in, sovereign borrowing and import demand will continue to absorb official reserves.

The 40% conversion mandate increases formal banking-channel dollar inflows on paper, but without fiscal consolidation, sovereign cash requirements and import demand will keep sustained pressure on both the parallel exchange rate and domestic bank liquidity.`,
      embeddedCharts: [
        {
          chartKey: "fx-reserves-compression-2026",
          title: "2026 Official Reserve Compression & Import Cover (March – September 2026)",
          caption: "Sources: Maldives Monetary Authority & Parliamentary Disclosures (Nov. 2026). Reflects April $500M Sukuk and $400M swap settlements.",
        },
        {
          chartKey: "fx-surrender-mandates-2026",
          title: "Statutory Foreign-Currency Conversion Mandates (Effective Sept. 1, 2026)",
          caption: "Source: First Amendment to the Foreign Currency Act. Category B establishments may opt for $25 per tourist or 20% of monthly gross FX sales.",
        },
        {
          chartKey: "mof-ytd-fiscal-2026",
          title: "2026 Year-to-Date Fiscal Trajectory (Jan 1 – Nov 12, 2026)",
          caption: "Source: Ministry of Finance Weekly Fiscal Developments (Nov. 17, 2026). Bars show MVR billions; line shows YoY % change.",
        },
        {
          chartKey: "mse-capital-markets-mix",
          title: "Maldives Stock Exchange Cumulative Turnover & Viyana Placements (MVR millions)",
          caption: "Source: Maldives Stock Exchange. Fixed-income turnover exceeds equity trading by nearly 3.5 to 1.",
        },
        {
          chartKey: "market-cap-treemap",
          title: "MSE Equity Market Capitalisation Concentration Across Nine Listed Issuers",
          caption: "Source: Maldives Stock Exchange official market capitalisation snapshot.",
        },
      ],
      tableBlock: {
        caption: "Key External & Monetary Indicators (2025–2026)",
        headers: ["Metric", "Latest Verified Figure", "Benchmark / Prior Comparison", "Source"],
        rows: [
          [
            "Official Reference Rate",
            "MVR 15.42 / USD (Nov. 25, 2026)",
            "Unofficial parallel rate ~MVR 20.00 / USD",
            "MMA / Market Reports",
          ],
          [
            "Gross Official Reserves",
            "$547.8 million (End-Sept. 2026)",
            "Down from $1.30 billion in March 2026",
            "MMA / Atoll Times",
          ],
          [
            "Usable Reserves",
            "$170.0 million (End-Sept. 2026)",
            "Covers less than 1 month of import needs",
            "Atoll Times / Parliamentary Disclosures",
          ],
          [
            "2026 External Debt Service",
            "$1.7 billion total annual obligation",
            "~$1.0 billion remained after April settlements",
            "World Bank (June 2026)",
          ],
          [
            "Public & Guaranteed Debt",
            "129.7% of GDP (End-2025)",
            "Domestic banks/MMA hold ~40% of assets in SOE/govt debt",
            "World Bank (June 2026)",
          ],
        ],
      },
      sourceIds: [
        "src-fx-act-2026",
        "src-mof-fiscal-2026",
        "src-wb-mdu-june-2026",
        "src-parliament-market-reports",
        "src-mma-stats",
        "src-mse-insights",
      ],
      readingTimeMinutes: 8,
      featured: false,
      editorsPick: true,
      status: "published",
      publishedAt: "2026-11-29",
      updatedAt: "2026-11-29T10:55:00.000Z",
      isStaticSeed: true,
    },
    {
      id: "journal-peg-reserves-tourism-architecture",
      slug: "dollar-peg-reserves-and-tourism-seasonality",
      title: "The Architecture of the Rufiyaa Peg: Foreign Reserves, Import Cover, and Tourism Seasonality",
      subtitle:
        "How visitor inflows, essential import demand, and central bank reserve management interact under the Maldives’ 15.42 MVR per US dollar exchange-rate regime.",
      authorId: "author-monetary-unit",
      categoryId: "cat-banking-finance",
      tagIds: ["tag-reserves", "tag-mvr-peg", "tag-tourism"],
      keyFigures: [
        { label: "Official USD Peg", value: "15.42 MVR", context: "Central parity rate" },
        { label: `Gross Reserves (${gross.period})`, value: `US$ ${formatNumber(gross.value, 1)}M`, context: "MMA official reserve assets" },
        { label: `Usable Reserves (${usable.period})`, value: `US$ ${formatNumber(usable.value, 1)}M`, context: "Net deployable FX buffer" },
        { label: `Peak Occupancy (${latestTourism.period})`, value: formatPercent(latestTourism.occupancyRate, 1), context: `${formatNumber(latestTourism.arrivals)} monthly arrivals` },
      ],
      body: `Few macroeconomic numbers shape everyday life in the Maldives as directly as the exchange rate between the Maldivian Rufiyaa (MVR) and the United States dollar. Because the country imports fuel, staple foods, pharmaceuticals, machinery, and construction materials from abroad, maintaining exchange-rate stability anchors domestic import prices for households and businesses alike.

## Why Small Island Economies Anchor Their Currency

In a highly open island economy where imports and service exports each represent large shares of gross domestic product${importsInd?.latest ? `—with imports recorded at ${formatPercent(importsInd.latest.value, 1)} of GDP in ${importsInd.latest.period}` : ""}—allowing a thin domestic currency to float freely would transmit every seasonal swing in tourist arrivals directly into domestic fuel and food prices.

> A fixed exchange-rate peg does not eliminate external imbalances; rather, it shifts adjustment onto foreign-exchange reserves and fiscal discipline.

Under the Maldives Monetary Authority’s pegged band centered at **15.42 MVR per US dollar**, exchange-rate stability rests on two foundations: steady foreign-currency inflows from the resort economy and prudent management of domestic Rufiyaa liquidity.

{{chart:mma-reserves}}

## Gross Official Assets vs. Net Usable Liquidity

Analysts distinguish carefully between **Gross Official Reserves** and **Usable Reserves**. Gross reserves—standing at **US$ ${formatNumber(gross.value, 1)}M** in ${gross.period}—capture total foreign-exchange assets on the central bank’s balance sheet, including commercial banks’ minimum foreign-currency reserve deposits held at MMA and short-term bilateral swap funds.

Usable reserves—standing at **US$ ${formatNumber(usable.value, 1)}M** in ${usable.period} after recovering from **US$ ${formatNumber(usable2024, 1)}M** in 2024—measure the unencumbered portion immediately available to finance essential imports and sovereign foreign-currency obligations.

## The Seasonal Rhythm of Foreign-Exchange Supply

Foreign-currency supply in the Maldives follows the monsoon calendar. High-spending northern-winter arrivals between December and March push resort bed occupancy above 80%—reaching **${formatPercent(latestTourism.occupancyRate, 1)}** on **${formatNumber(latestTourism.arrivals)}** arrivals in ${latestTourism.period}—generating peak US dollar tax receipts and banking-system inflows.

{{chart:mma-tourism}}

During the May–July low season, arrivals moderate while fuel and construction import bills continue uninterrupted. Building reserve buffers during peak tourism quarters is therefore essential to smooth foreign-currency liquidity across the calendar year.`,
      embeddedCharts: [
        {
          chartKey: "mma-reserves",
          title: "MMA Gross vs. Usable Foreign Reserves (US$ millions)",
          caption: "Source: Maldives Monetary Authority. Usable reserves exclude short-term foreign currency drains.",
        },
        {
          chartKey: "mma-tourism",
          title: "Monthly Tourist Arrivals & Bed Occupancy Rate",
          caption: "Source: Maldives Monetary Authority Monthly Statistics.",
        },
      ],
      tableBlock: {
        caption: "Selected Reserve & Monetary Indicators (MMA)",
        headers: ["Indicator", "Latest Period", "Reported Figure", "Analytical Role"],
        rows: [
          ["Gross Official Reserves", gross.period, `US$ ${formatNumber(gross.value, 1)}M`, "Headline central bank external assets"],
          ["Usable Reserves", usable.period, `US$ ${formatNumber(usable.value, 1)}M`, "Net buffer for essential imports & debt service"],
          ["Official Exchange Rate", "Current", "15.42 MVR / USD", "Nominal price anchor for tradable goods"],
          ["Broad Money (M2)", latestMonetary.period, `MVR ${formatNumber(latestMonetary.broadMoneyM2)}M`, "Domestic banking system liquidity"],
        ],
      },
      sourceIds: ["src-mma-stats", "src-worldbank-mdv"],
      readingTimeMinutes: 6,
      featured: false,
      editorsPick: true,
      status: "published",
      publishedAt: "2026-11-27",
      updatedAt: "2026-11-27T08:30:00.000Z",
      isStaticSeed: true,
    },
    {
      id: "journal-sovereign-corporate-debt-maturity-wall",
      slug: "mapping-maldives-listed-debt-and-sukuk-horizon",
      title: "Mapping the Listed Fixed-Income Horizon: Sovereign Bonds, Corporate Issuers, and Sukuk Through 2035",
      subtitle:
        "An examination of the 24 fixed-income securities listed on the Maldives Stock Exchange—comparing coupon structures, maturity clusters, and domestic borrowing benchmarks.",
      authorId: "author-capital-markets",
      categoryId: "cat-public-finance",
      tagIds: ["tag-bonds", "tag-tbills", "tag-fiscal"],
      keyFigures: [
        { label: "Listed Debt Issues", value: `${BONDS.length}`, context: "Sovereign bonds, corporate bonds & Sukuk" },
        { label: "Total Nominal Par", value: formatMvr(totalBondNominal, { compact: true }), context: "Calculated as units × face value" },
        {
          label: "Largest Maturity Year",
          value: peakMaturityYear ? `${peakMaturityYear.year}` : "—",
          context: peakMaturityYear ? `${formatMvr(peakMaturityYear.nominalValue, { compact: true })} across ${peakMaturityYear.count} issues` : "—",
        },
        { label: "364d T-Bill Yield", value: formatPercent(tbill364.rate, 2), context: "Short-term sovereign anchor" },
      ],
      body: `While public attention often centers on the nine equity issuers traded on the Maldives Stock Exchange (MSE), the exchange’s listed fixed-income directory provides an instructive window into how the Maldivian state, housing-finance institutions, utilities, and private corporations raise medium- to long-term capital.

Across **${BONDS.length} listed bonds and Sukuk**, contractual nominal issuance totals **${formatMvr(totalBondNominal, { compact: true })}** (measured at par as published units multiplied by face value).

## Sovereign Anchors vs. Corporate Credit Spreads

Listed fixed-income instruments divide into three distinct tiers:

### 1. Government of Maldives Treasury Bonds
Seven listed sovereign bonds (\`GOVTB1\` through \`GOVTB7\`) carry semi-annual coupons between **5.10% and 5.80%**, with maturities stretching from 2027 to 2033. These sit roughly 90 to 120 basis points above the **${formatPercent(tbill364.rate, 2)}** 364-day Treasury bill rate.

### 2. Housing, Port & Utility Issuers
Quasi-sovereign and financial issuers—including Housing Development Finance Corporation (\`HDFC\`), Maldives Ports Limited (\`MPLB1\` at 7.0%), Maldives Finance and Leasing Company (\`MFLCB1\` at 6.5%), and Malé Water and Sewerage Company (\`MWSCB1\` at 7.5%)—bridge medium-term infrastructure and mortgage funding.

### 3. Private Healthcare, Construction & Sukuk Issues
Private corporate borrowers in healthcare, education, retail, and construction—alongside Shariah-compliant Sukuk such as Reefside (\`REEFS1\` at 8.5%)—offer published rates between **7.5% and 9.0%** to attract institutional and retail capital.

{{chart:bond-maturities}}

## Reading Contractual Terms vs. Secondary Liquidity

> A bond’s published coupon rate measures contractual cash flow on face value—not secondary-market yield, which requires active price discovery.

Unlike Treasury bills rolled over weekly at MMA auctions, listed MSE debt securities trade infrequently on the secondary order book, meaning most institutional subscribers hold positions to contractual redemption.

{{chart:fiscal-balance}}

Understanding when principal redemptions cluster—such as **${peakMaturityYear?.year ?? 2029}** with **${formatMvr(peakMaturityYear?.nominalValue ?? 0, { compact: true })}** coming due—helps analysts evaluate domestic refinancing capacity alongside broader fiscal revenue and expenditure trends.`,
      embeddedCharts: [
        {
          chartKey: "bond-maturities",
          title: "MSE Listed Bonds & Sukuk Maturity Schedule (2027–2035)",
          caption: "Source: MSE Listed Securities Directory. Nominal par = issue units × face value.",
        },
        {
          chartKey: "fiscal-balance",
          title: "Central Government Tax Revenue vs. Operating Expense (% of GDP)",
          caption: "Source: World Bank Open Data.",
        },
      ],
      sourceIds: ["src-mse-listed", "src-mma-stats", "src-worldbank-mdv"],
      readingTimeMinutes: 7,
      featured: false,
      editorsPick: true,
      status: "published",
      publishedAt: "2026-11-24",
      updatedAt: "2026-11-24T14:00:00.000Z",
      isStaticSeed: true,
    },
    {
      id: "journal-thin-trading-price-discovery-mse",
      slug: "price-discovery-in-a-concentrated-island-exchange",
      title: "Price Discovery in a Thinly Traded Market: How to Read MASIX, Market Cap, and Corporate Filings",
      subtitle:
        "Why liquidity, trade frequency, and CMDA regulatory disclosures matter just as much as last-traded share prices when analysing Maldivian equities.",
      authorId: "author-capital-markets",
      categoryId: "cat-markets",
      tagIds: ["tag-masix", "tag-liquidity", "tag-disclosures"],
      keyFigures: [
        { label: "MASIX Index", value: formatNumber(snapshot.index, 2), context: `Close as of ${snapshot.indexDate ?? "—"}` },
        { label: "Equity Market Cap", value: formatMvr(snapshot.marketCap, { compact: true }), context: `${COMPANIES.length} tracked equity issuers` },
        { label: "Top 3 Concentration", value: formatPercent(topThreeShare, 1), context: "Share of total market cap" },
        { label: "CMDA Filings Indexed", value: formatNumber(disclosureStats.total), context: `${disclosureStats.reports} financial & annual reports` },
      ],
      body: `Stock market indices in large global financial centers aggregate thousands of continuous trades every second. On a compact island exchange like the Maldives Stock Exchange (MSE), trading occurs intermittently, ownership is concentrated among long-term institutional and state shareholders, and days can pass without a single share changing hands in smaller counters.

Interpreting Maldivian equity data accurately requires understanding three structural mechanics.

## 1. Non-Trading Days Are Not Zero-Value Days

When a listed company records no trades on a given Tuesday, its share price did not fall to zero, nor did liquidity necessarily vanish—buyers and sellers on the limit order book simply did not cross at a matching price. Plotting missing trading sessions as zero distorts turnover charts, which is why Maldex separates active trading sessions from calendar gaps.

{{chart:masix-performance}}

## 2. Sector Weighting Shapes Headline Index Moves

Combined MSE equity capitalisation stands at **${formatMvr(totalCap, { compact: true })}**, led by telecommunications and banking franchises. Because the top three issuers represent **${formatPercent(topThreeShare, 1)}** of total equity value, MASIX primarily reflects valuation shifts in banking and telecoms.

{{chart:sector-donut}}

## 3. Primary Fundamentals Live in CMDA Filings

> In an episodic secondary market, audited annual reports and quarterly CMDA disclosures carry more analytical weight than small-lot daily price ticks.

Across **${formatNumber(disclosureStats.total)}** corporate disclosures indexed from CMDA InformInvestor—including **${formatNumber(disclosureStats.reports)}** financial and annual reports—issuers publish audited income statements, dividend declarations, and governance updates directly to shareholders.`,
      embeddedCharts: [
        {
          chartKey: "masix-performance",
          title: "MASIX Benchmark Closing Trajectory",
          caption: "Source: Maldives Stock Exchange official CSV exports.",
        },
        {
          chartKey: "sector-donut",
          title: "MSE Equity Market Capitalisation by Sector",
          caption: "Source: Maldives Stock Exchange per-security capitalisation.",
        },
      ],
      sourceIds: ["src-mse-insights", "src-cmda-inform"],
      readingTimeMinutes: 5,
      featured: false,
      editorsPick: true,
      status: "published",
      publishedAt: "2026-11-20",
      updatedAt: "2026-11-20T11:00:00.000Z",
      isStaticSeed: true,
    },
    {
      id: "journal-trade-openness-service-exports",
      slug: "structural-trade-balance-service-exports-goods-imports",
      title: "Service Exports, Merchandise Imports, and the Structural External Balance of the Maldives",
      subtitle:
        "Unpacking how high-value tourism exports offset near-complete reliance on imported fuel, food, and capital goods in national accounts.",
      authorId: "author-research-desk",
      categoryId: "cat-trade-investment",
      tagIds: ["tag-tourism", "tag-reserves", "tag-economy" as string].filter((id) => id !== "tag-economy"),
      keyFigures: [
        {
          label: "Exports (% of GDP)",
          value: exportsInd?.latest ? formatPercent(exportsInd.latest.value, 1) : "—",
          context: `Goods & services (${exportsInd?.latest?.period ?? "latest"})`,
        },
        {
          label: "Imports (% of GDP)",
          value: importsInd?.latest ? formatPercent(importsInd.latest.value, 1) : "—",
          context: `Goods & services (${importsInd?.latest?.period ?? "latest"})`,
        },
        {
          label: "Real GDP Growth",
          value: gdp?.latest ? formatPercent(gdp.latest.value, 1) : "—",
          context: `Annual real growth (${gdp?.latest?.period ?? "latest"})`,
        },
        {
          label: "CPI Inflation",
          value: inflation?.latest ? formatPercent(inflation.latest.value, 1) : "—",
          context: `Annual average (${inflation?.latest?.period ?? "latest"})`,
        },
      ],
      body: `At first glance, merchandise trade statistics for the Maldives show a vast deficit: physical goods imports—from marine diesel and aviation fuel to rice, flour, pharmaceuticals, and resort construction materials—dwarf physical merchandise exports (primarily skipjack and yellowfin tuna).

Yet looking at physical goods alone misses the core engine of the Maldivian balance of payments: **international tourism is recorded in national accounts as a service export**.

{{chart:external-trade}}

## Why Trade Openness Exceeds Domestic Output

When foreign visitors pay for resort accommodation, seaplane transfers, and diving excursions, those receipts enter the external accounts as service exports. Combined exports and imports routinely exceed 130%–150% of GDP, placing the Maldives among the most trade-open economies in South Asia.

## Growth Shocks and Recovery Elasticity

{{chart:gdp-growth}}

Because export earnings are concentrated in visitor arrivals, external shocks produce steep output swings—most visibly during the 2020 border closure—followed by rapid rebounds whenever international air connectivity expands. At the same time, capital-intensive resort development and public infrastructure projects pull in imported machinery, steel, and fuel, keeping the current account sensitive to domestic investment cycles.`,
      embeddedCharts: [
        {
          chartKey: "external-trade",
          title: "Exports vs. Imports of Goods & Services (% of GDP)",
          caption: "Source: World Bank Open Data.",
        },
        {
          chartKey: "gdp-growth",
          title: "Real GDP Growth (% Annual)",
          caption: "Source: World Bank Open Data.",
        },
      ],
      sourceIds: ["src-worldbank-mdv", "src-mma-stats"],
      readingTimeMinutes: 5,
      featured: false,
      editorsPick: false,
      status: "published",
      publishedAt: "2026-11-16",
      updatedAt: "2026-11-16T09:00:00.000Z",
      isStaticSeed: true,
    },
    {
      id: "journal-monthly-economic-briefing-nov-2026",
      slug: "maldives-economic-and-market-briefing-november-2026",
      title: "Maldex Economic & Market Briefing — November 2026",
      subtitle:
        "Monthly synthesis of Maldives Monetary Authority reserve positions, domestic credit expansion, MSE equity activity, and corporate filings.",
      authorId: "author-research-desk",
      categoryId: "cat-reports-research",
      tagIds: ["tag-reserves", "tag-masix", "tag-credit", "tag-disclosures"],
      isMonthlyReport: true,
      reportPeriod: "November 2026",
      keyFigures: [
        { label: "MASIX Close", value: formatNumber(snapshot.index, 2), context: `Snapshot ${snapshot.indexDate ?? "—"}` },
        { label: "Usable Reserves", value: `US$ ${formatNumber(usable.value, 1)}M`, context: `MMA (${usable.period})` },
        { label: "Domestic Credit", value: `MVR ${formatCompact(latestMonetary.domesticCredit, 1)}M`, context: `Private: MVR ${formatCompact(latestMonetary.privateCredit, 1)}M` },
        { label: "Fiscal Tax / Expense", value: taxRev?.latest && govExp?.latest ? `${formatPercent(taxRev.latest.value, 1)} / ${formatPercent(govExp.latest.value, 1)}` : "—", context: "Share of GDP (World Bank)" },
      ],
      body: `This monthly research briefing compiles the latest verified readings across monetary aggregates, foreign reserves, stock-exchange trading, and corporate disclosures connected to Maldex.

## 1. Monetary & Reserve Position

Gross official reserves stand at **US$ ${formatNumber(gross.value, 1)}M** (${gross.period}), with net usable reserves at **US$ ${formatNumber(usable.value, 1)}M**. In the domestic banking system, Broad Money (M2) reached **MVR ${formatNumber(latestMonetary.broadMoneyM2)}M** in ${latestMonetary.period}, while total domestic credit stood at **MVR ${formatNumber(latestMonetary.domesticCredit)}M** (including **MVR ${formatNumber(latestMonetary.privateCredit)}M** extended to the private sector).

{{chart:mma-monetary}}

## 2. Equity & Fixed-Income Markets

On the Maldives Stock Exchange, MASIX closed at **${formatNumber(snapshot.index, 2)}** with total equity market capitalisation at **${formatMvr(snapshot.marketCap, { compact: true })}**. Latest session trading recorded **${formatNumber(snapshot.sessionTrades)}** trades totalling **${formatMvr(snapshot.sessionValue, { compact: true })}** across **${formatNumber(snapshot.sessionVolume)}** shares.

## 3. Regulatory Disclosures

Issuers published **${formatNumber(disclosureStats.currentYear)}** filings in the latest calendar year across **${formatNumber(disclosureStats.companies)}** reporting companies, bringing the connected CMDA InformInvestor index to **${formatNumber(disclosureStats.total)}** traceable announcements.`,
      embeddedCharts: [
        {
          chartKey: "mma-monetary",
          title: "Broad Money (M2) & Domestic Credit Expansion (MVR millions)",
          caption: "Source: Maldives Monetary Authority.",
        },
      ],
      tableBlock: {
        caption: "Cross-Domain Snapshot Summary",
        headers: ["Domain", "Metric", "Latest Reading", "Primary Source"],
        rows: [
          ["Exchange", "MASIX Index", formatNumber(snapshot.index, 2), "Maldives Stock Exchange"],
          ["Exchange", "Combined Equity Cap", formatMvr(snapshot.marketCap, { compact: true }), "Maldives Stock Exchange"],
          ["Central Bank", "Usable Foreign Reserves", `US$ ${formatNumber(usable.value, 1)}M (${usable.period})`, "Maldives Monetary Authority"],
          ["Money Market", "364-Day Treasury Bill", formatPercent(tbill364.rate, 2), "Maldives Monetary Authority"],
          ["Disclosures", "Indexed Corporate Filings", formatNumber(disclosureStats.total), "CMDA InformInvestor"],
        ],
      },
      sourceIds: ["src-mma-stats", "src-mse-insights", "src-cmda-inform", "src-worldbank-mdv"],
      readingTimeMinutes: 4,
      featured: false,
      editorsPick: false,
      status: "published",
      publishedAt: "2026-11-28",
      updatedAt: "2026-11-28T10:00:00.000Z",
      isStaticSeed: true,
    },
  ];

  return { insights, articles };
}

const { insights: INITIAL_INSIGHTS, articles: INITIAL_ARTICLES } = buildVerifiedSeedContent();

export const SEED_INSIGHTS: Insight[] = INITIAL_INSIGHTS;
export const SEED_ARTICLES: JournalArticle[] = INITIAL_ARTICLES;

export const SEED_EDITORIAL_STATE: EditorialStoreState = {
  insights: SEED_INSIGHTS,
  articles: SEED_ARTICLES,
  categories: SEED_CATEGORIES,
  tags: SEED_TAGS,
  authors: SEED_AUTHORS,
  sources: SEED_SOURCES,
};

export const STATIC_INSIGHT_SLUGS = new Set(SEED_INSIGHTS.map((i) => i.slug));
export const STATIC_ARTICLE_SLUGS = new Set(SEED_ARTICLES.map((a) => a.slug));
