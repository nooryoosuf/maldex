export type PublicationStatus = "draft" | "scheduled" | "published";

export type InsightContentType = "daily" | "weekly" | "spotlight" | "explainer";

export const INSIGHT_CONTENT_TYPE_META: Record<
  InsightContentType,
  { label: string; shortLabel: string; badgeVariant: "accent" | "positive" | "warning" | "default"; description: string }
> = {
  daily: {
    label: "Daily Insight",
    shortLabel: "Daily",
    badgeVariant: "accent",
    description: "Short observation on a recent indicator, market session, or central bank release.",
  },
  weekly: {
    label: "Weekly Insight",
    shortLabel: "Weekly",
    badgeVariant: "positive",
    description: "Deeper synthesis connecting macroeconomic, fiscal, and market developments.",
  },
  spotlight: {
    label: "Data Spotlight",
    shortLabel: "Spotlight",
    badgeVariant: "warning",
    description: "One standout verified statistic unpacked with historical context.",
  },
  explainer: {
    label: "Economic Explained",
    shortLabel: "Explainer",
    badgeVariant: "default",
    description: "Plain-language guide to an economic or financial mechanism in the Maldives.",
  },
};

export type EmbeddedChartKey =
  | "hdfc-ownership-split"
  | "hdfc-funding-spread"
  | "mpao-mrps-growth"
  | "mpao-portfolio-mix"
  | "fx-reserves-compression-2026"
  | "fx-surrender-mandates-2026"
  | "mof-ytd-fiscal-2026"
  | "mse-capital-markets-mix"
  | "mma-reserves"
  | "mma-tourism"
  | "mma-tbills"
  | "mma-monetary"
  | "masix-performance"
  | "market-cap-treemap"
  | "sector-donut"
  | "fiscal-balance"
  | "external-trade"
  | "gdp-growth"
  | "inflation-cpi"
  | "bond-maturities";

export interface EmbeddedChartMeta {
  key: EmbeddedChartKey;
  label: string;
  sourceOrg: string;
  description: string;
}

export const EMBEDDED_CHARTS: EmbeddedChartMeta[] = [
  {
    key: "hdfc-ownership-split",
    label: "HDFC Pre-Acquisition Shareholder Structure (Nov. 2026)",
    sourceOrg: "BML Board Disclosure / HDFC PLC Filings",
    description: "Pre-buyout equity split between the Government of Maldives (49%) and the foreign multilateral/institutional consortium (51%: IFC, ADB, and HDFC Bank Ltd. India).",
  },
  {
    key: "hdfc-funding-spread",
    label: "Domestic Funding Benchmarks vs. HDFC Bond Coupons & Mortgage Yields",
    sourceOrg: "MMA / MSE Listed Securities / HDFC PLC",
    description: "Comparison of MMA T-bill yields (3.50%–4.60%), MSE sovereign bonds (5.80%), HDFC listed bond/Sukuk coupons (7.00%), and HDFC residential mortgage rates (10.42%–12.25%).",
  },
  {
    key: "mpao-mrps-growth",
    label: "MPAO Retirement Pension Fund (MRPS) AUM & Active Contributors",
    sourceOrg: "Maldives Pension Administration Office",
    description: "Growth of MRPS assets under management surpassing MVR 30.3 billion alongside 204,549 enrolled contributors.",
  },
  {
    key: "mpao-portfolio-mix",
    label: "MRPS Pension Portfolio Asset Allocation",
    sourceOrg: "Maldives Pension Administration Office",
    description: "Distribution of MRPS assets across Government T-Bills & Treasury Bonds, MSE Listed Domestic Equities, Corporate Bonds/Sukuk, and Bank Liquidity.",
  },
  {
    key: "fx-reserves-compression-2026",
    label: "2026 Official Reserve Compression & Import Cover",
    sourceOrg: "MMA / Parliamentary Disclosures",
    description: "Gross official reserves, usable liquidity, and months of import cover across March–September 2026 following $900M debt & swap settlements.",
  },
  {
    key: "fx-surrender-mandates-2026",
    label: "Foreign Currency Act Mandatory Conversion Tiers (Sept. 2026)",
    sourceOrg: "First Amendment to the Foreign Currency Act / MMA",
    description: "Statutory monthly gross foreign-currency conversion rates across Category A resorts, Category B establishments, and large FX earners.",
  },
  {
    key: "mof-ytd-fiscal-2026",
    label: "2026 YTD Fiscal Trajectory (Jan 1 – Nov 12, 2026)",
    sourceOrg: "Ministry of Finance Weekly Fiscal Developments",
    description: "Cumulative revenue, recurrent expenditure, administrative operations, wages, and subsidies (MVR billions) paired with YoY % growth.",
  },
  {
    key: "mse-capital-markets-mix",
    label: "MSE Fixed-Income vs. Equity Turnover & Viyana Placements",
    sourceOrg: "Maldives Stock Exchange",
    description: "Cumulative fixed-income trading (MVR 2.42B) vs. equity turnover (MVR 695.01M) and Viyana private placements (MVR 627M+).",
  },
  {
    key: "mma-reserves",
    label: "MMA Gross vs. Usable Foreign Reserves",
    sourceOrg: "Maldives Monetary Authority",
    description: "Official central bank gross reserve assets compared against net usable import buffer (US$ millions).",
  },
  {
    key: "mma-tourism",
    label: "MMA Monthly Tourist Arrivals & Occupancy",
    sourceOrg: "Maldives Monetary Authority",
    description: "Monthly visitor arrivals (bars) paired with resort and hotel bed occupancy rate (%).",
  },
  {
    key: "mma-tbills",
    label: "Sovereign Treasury Bill Yield Curve",
    sourceOrg: "Maldives Monetary Authority",
    description: "Published MVR Treasury bill auction rates across 28-day to 364-day maturities.",
  },
  {
    key: "mma-monetary",
    label: "Broad Money (M2) & Domestic Credit",
    sourceOrg: "Maldives Monetary Authority",
    description: "System money supply, total domestic credit, and private-sector credit (MVR millions).",
  },
  {
    key: "masix-performance",
    label: "MASIX Exchange Index Trajectory (1Y)",
    sourceOrg: "Maldives Stock Exchange",
    description: "Daily closing trajectory of the Maldives Stock Exchange MASIX index.",
  },
  {
    key: "market-cap-treemap",
    label: "MSE Market Capitalisation Map by Issuer",
    sourceOrg: "Maldives Stock Exchange",
    description: "Proportional treemap of listed Maldivian companies sized by official market capitalisation.",
  },
  {
    key: "sector-donut",
    label: "MSE Equity Market Cap by Sector",
    sourceOrg: "Maldives Stock Exchange",
    description: "Share of combined equity market value across banking, telecoms, trade, transport, and tourism.",
  },
  {
    key: "fiscal-balance",
    label: "Tax Revenue vs. Government Expense (% of GDP)",
    sourceOrg: "World Bank Open Data",
    description: "Grouped bar comparison of central government tax revenue and operating expenditure.",
  },
  {
    key: "external-trade",
    label: "Exports vs. Imports of Goods & Services (% of GDP)",
    sourceOrg: "World Bank Open Data",
    description: "Comparative bar series showing trade openness and external goods & services balance.",
  },
  {
    key: "gdp-growth",
    label: "Real GDP Growth (% Annual)",
    sourceOrg: "World Bank Open Data",
    description: "Long-run annual real output growth for the Maldives.",
  },
  {
    key: "inflation-cpi",
    label: "Consumer Price Inflation (% Annual)",
    sourceOrg: "World Bank Open Data",
    description: "Annual percentage change in the Maldives consumer price index.",
  },
  {
    key: "bond-maturities",
    label: "Listed Bonds & Sukuk Maturity Timeline (2027–2035)",
    sourceOrg: "Maldives Stock Exchange",
    description: "Stacked nominal redemption schedule across Sovereign bonds, Corporate bonds, and Sukuk.",
  },
];

export interface Author {
  id: string;
  name: string;
  slug: string;
  role: string;
  organisation: string;
  bio: string;
  monogram: string;
}

export interface EditorialCategory {
  id: string;
  name: string;
  slug: string;
  section: "insights" | "journal" | "both";
  description: string;
}

export interface EditorialTag {
  id: string;
  name: string;
  slug: string;
}

export interface EditorialSource {
  id: string;
  title: string;
  organisation: string;
  url: string;
  datasetSourceId?: string;
  note?: string;
}

export interface KeyStatistic {
  label: string;
  value: string;
  context?: string;
  delta?: string;
  positive?: boolean;
}

export interface Insight {
  id: string;
  slug: string;
  title: string;
  shortDescription: string;
  contentType: InsightContentType;
  mainObservation: string;
  keyStats: KeyStatistic[];
  chartKey?: EmbeddedChartKey;
  chartAnnotation?: string;
  historicalComparison?: string;
  whyItMatters: string;
  body: string;
  categoryId: string;
  tagIds: string[];
  authorId: string;
  sourceIds: string[];
  coverImage?: string;
  featured: boolean;
  status: PublicationStatus;
  publishedAt: string;
  scheduledFor?: string;
  seoTitle?: string;
  seoDescription?: string;
  updatedAt: string;
  isStaticSeed?: boolean;
}

export interface ArticleEmbeddedChart {
  chartKey: EmbeddedChartKey;
  title?: string;
  caption?: string;
}

export interface ArticleTableBlock {
  caption: string;
  headers: string[];
  rows: string[][];
}

export interface JournalArticle {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  authorId: string;
  categoryId: string;
  tagIds: string[];
  coverImage?: string;
  coverCaption?: string;
  /**
   * Structured rich-text / markdown-lite body supporting:
   * - ## Section Heading
   * - ### Subheading
   * - > Pull quote
   * - ![Caption](url)
   * - {{chart:chart-key}} inline interactive Maldex chart placement
   */
  body: string;
  keyFigures: KeyStatistic[];
  embeddedCharts: ArticleEmbeddedChart[];
  tableBlock?: ArticleTableBlock;
  tableBlocks?: ArticleTableBlock[];
  sourceIds: string[];
  readingTimeMinutes: number;
  featured: boolean;
  editorsPick: boolean;
  isMonthlyReport?: boolean;
  reportPeriod?: string;
  status: PublicationStatus;
  publishedAt: string;
  scheduledFor?: string;
  seoTitle?: string;
  seoDescription?: string;
  updatedAt: string;
  isStaticSeed?: boolean;
}

export interface EditorialStoreState {
  insights: Insight[];
  articles: JournalArticle[];
  categories: EditorialCategory[];
  tags: EditorialTag[];
  authors: Author[];
  sources: EditorialSource[];
}
