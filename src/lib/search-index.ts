import { BONDS } from "@/lib/data/bonds";
import { COMPANIES } from "@/lib/data/companies";
import { DISCLOSURES } from "@/lib/data/disclosures";
import { ECONOMIC_INDICATORS } from "@/lib/data/economy";
import { getCompanyMarketCap, getLatestPrice } from "@/lib/data/market";

export interface SearchItem {
  id: string;
  title: string;
  subtitle: string;
  href: string;
  category: "Company" | "Security" | "Disclosure" | "Report" | "Economy" | "Page" | "Bond" | "Insight" | "Journal";
  keywords: string;
}

const pageItems: SearchItem[] = [
  { id: "page-overview", title: "Overview", subtitle: "Maldives economic overview", href: "/", category: "Page", keywords: "home economy snapshot dashboard" },
  { id: "page-market", title: "Market", subtitle: "Prices, trades, turnover and order book", href: "/market", category: "Page", keywords: "masix index price trading volume equity" },
  { id: "page-companies", title: "Companies", subtitle: "Listed company directory and comparison", href: "/companies", category: "Page", keywords: "issuers listed equities compare" },
  { id: "page-bonds", title: "Bonds & Sukuk", subtitle: "Debt instruments, maturities and cash flows", href: "/bonds", category: "Page", keywords: "debt sukuk coupon yield maturity" },
  { id: "page-economy", title: "Economy, MMA & Pension Office", subtitle: "Inflation, tourism, reserves, central bank and MRPS pension fund", href: "/economy", category: "Page", keywords: "gdp inflation tourism reserves fiscal trade mma mpao pension mrps" },
  { id: "mpao-pension-office", title: "Maldives Pension Administration Office (MPAO)", subtitle: "MRPS MVR 30.3B AUM · 204,549 contributors · 14% statutory pension", href: "/economy#mpao", category: "Economy", keywords: "pension office mpao mrps retirement savings aum treasury bills housing collateralization" },
  { id: "dataset-mpao-aum", title: "MRPS Pension Fund AUM & Asset Allocation", subtitle: "Data Explorer · Official MPAO pension series & CSV export", href: "/data-explorer?dataset=mpao-mrps-aum", category: "Economy", keywords: "mpao mrps pension dataset csv allocation equities bonds" },
  { id: "terminal-5-layer", title: "5-Layer Connect-the-Dots System Terminal", subtitle: "FX Reserve Loop · Sovereign-Bank Nexus · Audit Lens · MSE Order Book", href: "/#intelligence-terminal", category: "Page", keywords: "terminal sankey fx loop parallel rate mira arrears ago unpaid bills pcb soe fenaka hdc dsa" },
  { id: "mse-microstructure", title: "MSE Order Book Bid-Ask Spreads & Pipeline Watchlist", subtitle: "All 9 listed equities · Spreads, velocity & planned 2027 HDFC IPO", href: "/market#microstructure", category: "Security", keywords: "order book bid ask spread liquidity velocity hdfc ipo viyana bml mib dhr ompl sto" },
  { id: "dataset-soe-pcb", title: "PCB State-Owned Enterprise (SOE) Fiscal & Debt Matrix", subtitle: "BML, STO, HDC, Fenaka, MACL, MTCC · Subsidies & SDF deferrals", href: "/data-explorer?dataset=pcb-soe-oversight", category: "Economy", keywords: "pcb soe fenaka hdc macl sto bml mtcc subsidies sdf auditor general" },
  { id: "page-insights", title: "Economic Insights", subtitle: "Daily & weekly observations, spotlights and explainers", href: "/insights", category: "Page", keywords: "insights daily weekly spotlight explainer observations" },
  { id: "page-journal", title: "Economic Journal", subtitle: "Research essays, policy analysis and monthly briefings", href: "/journal", category: "Page", keywords: "journal articles research publications magazine analysis" },
  { id: "page-disclosures", title: "Disclosures", subtitle: "Official corporate filings and financial reports", href: "/disclosures", category: "Page", keywords: "cmda reports annual quarterly agm dividend" },
  { id: "page-explorer", title: "Data Explorer", subtitle: "Datasets, tables and CSV export", href: "/data-explorer", category: "Page", keywords: "data csv table download api" },
  { id: "page-sources", title: "Data sources", subtitle: "Provenance, verification and refresh status", href: "/sources", category: "Page", keywords: "source provenance verification methodology" },
  { id: "page-admin", title: "Editorial Studio", subtitle: "Publish and manage Economic Insights and Journal articles", href: "/admin", category: "Page", keywords: "admin cms editor publish draft schedule" },
];

const companyItems: SearchItem[] = COMPANIES.map((company) => {
  const price = getLatestPrice(company.code);
  const cap = getCompanyMarketCap(company.code);
  return {
    id: `company-${company.code}`,
    title: company.shortName,
    subtitle: `${company.code} · ${company.sector}${price ? ` · MVR ${price.toLocaleString("en-GB")}` : ""}${cap ? ` · ${(cap / 1e9).toFixed(2)}bn market cap` : ""}`,
    href: `/companies/${company.slug}`,
    category: "Company",
    keywords: `${company.name} ${company.code} ${company.sector} ${company.summary}`,
  };
});

const disclosureItems: SearchItem[] = DISCLOSURES.filter((item) => item.publishedAt >= "2025-01-01").map(
  (item) => ({
    id: `disclosure-${item.id}`,
    title: item.title,
    subtitle: `${item.company} · ${item.publishedAt} · ${item.type}`,
    href: `/disclosures/${item.id}`,
    category: item.type === "Financial report" || item.type === "Annual report" ? "Report" : "Disclosure",
    keywords: `${item.company} ${item.code ?? ""} ${item.type} ${item.title} ${item.publishedAt}`,
  }),
);

const bondItems: SearchItem[] = BONDS.map((bond) => ({
  id: `bond-${bond.id}`,
  title: `${bond.code} — ${bond.issuerShort}`,
  subtitle: `${bond.instrumentType} · ${bond.returnRate !== null ? `${bond.returnRate}%` : "return not published"} · matures ${bond.maturityDate}`,
  href: `/bonds/${bond.id}`,
  category: "Bond",
  keywords: `${bond.issuer} ${bond.code} ${bond.isin ?? ""} ${bond.instrumentType} ${bond.sector} bond sukuk debt`,
}));

const economyItems: SearchItem[] = ECONOMIC_INDICATORS.map((indicator) => ({
  id: `indicator-${indicator.key}`,
  title: indicator.name,
  subtitle: `${indicator.latest?.period ?? "—"} · ${indicator.latest?.value ?? "—"} ${indicator.unit}`,
  href: `/economy#${indicator.key}`,
  category: "Economy",
  keywords: `${indicator.name} ${indicator.description} ${indicator.unit} ${indicator.id}`,
}));

export const SEARCH_INDEX: SearchItem[] = [
  ...pageItems,
  ...companyItems,
  ...bondItems,
  ...economyItems,
  ...disclosureItems,
];

export function searchItems(query: string, limit = 40): SearchItem[] {
  const q = query.trim().toLowerCase();
  if (!q) return SEARCH_INDEX.slice(0, limit);
  const terms = q.split(/\s+/).filter(Boolean);
  return SEARCH_INDEX.filter((item) => {
    const haystack = `${item.title} ${item.subtitle} ${item.keywords} ${item.category}`.toLowerCase();
    return terms.every((term) => haystack.includes(term));
  }).slice(0, limit);
}
