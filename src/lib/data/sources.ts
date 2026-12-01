import masixData from "@/data/mse/masix.json";
import disclosureData from "@/data/cmda/disclosures.json";
import worldBankData from "@/data/worldbank/indicators.json";
import mmaData from "@/data/mma/indicators.json";
import mpaoData from "@/data/mpao/indicators.json";
import type { SourceRef } from "@/lib/types";

export const SOURCES: Record<string, SourceRef> = {
  "mse-market": {
    id: "mse-market",
    name: "MSE Insights — market data",
    organisation: "Maldives Stock Exchange",
    url: "https://stockexchange.mv/insights",
    retrievedAt: masixData.meta.retrievedAt,
    verification: "official-reported",
    description:
      "Official MASIX index, market capitalisation and trade history retrieved from the exchange's public CSV export. Prices are a snapshot, not a live feed.",
    updateCadence: "Trading days; snapshot retrieved from official exchange files",
  },
  "cmda-disclosures": {
    id: "cmda-disclosures",
    name: "InformInvestor disclosures",
    organisation: "Capital Market Development Authority",
    url: disclosureData.meta.sourceUrl,
    retrievedAt: disclosureData.meta.retrievedAt,
    verification: "official-reported",
    description:
      "Public disclosure headlines and official document links published by CMDA. Maldex indexes the metadata and links directly to official audited annual and quarterly filings.",
    updateCadence: "As published by listed issuers",
  },
  "mma-statistics": {
    id: "mma-statistics",
    name: "MMA Monthly Statistics & Database",
    organisation: "Maldives Monetary Authority",
    url: "https://statistics.mma.gov.mv/",
    retrievedAt: mmaData.meta.retrievedAt,
    verification: "official-reported",
    description:
      "Official central bank reserves, usable reserves, MVR exchange rates, Treasury bill yields, broad money (M2) and domestic credit from the Maldives Monetary Authority.",
    updateCadence: "Monthly official releases and continuous statistical series",
  },
  "mpao-statistics": {
    id: "mpao-statistics",
    name: "MRPS Pension Fund & Scheme Statistics",
    organisation: "Maldives Pension Administration Office",
    url: "https://pension.gov.mv/",
    retrievedAt: mpaoData.meta.retrievedAt,
    verification: "official-reported",
    description:
      "Maldives Retirement Pension Scheme (MRPS) assets under management, active enrolled contributors, Strategic Asset Allocation parameters, and statutory pension scheme disclosures.",
    updateCadence: "Periodic MPAO statistical releases & annual reports",
  },
  "mse-listed": {
    id: "mse-listed",
    name: "Listed securities directory",
    organisation: "Maldives Stock Exchange",
    url: "https://stockexchange.mv/listedcompanies",
    retrievedAt: "2026-11-24T14:40:00.000Z",
    verification: "official-reported",
    description:
      "Issuer names, security codes, ISINs and published debt-instrument terms from the MSE listed-securities directory.",
    updateCadence: "As updated by the exchange",
  },
  "worldbank": {
    id: "worldbank",
    name: "World Bank Open Data — Maldives",
    organisation: "World Bank",
    url: "https://data.worldbank.org/country/maldives",
    retrievedAt: worldBankData.meta.retrievedAt,
    verification: "official-reported",
    description:
      "Annual macroeconomic indicators for the Maldives from the World Bank Open Data API. Latest available year varies by indicator and can lag current conditions.",
    updateCadence: "Annual / irregular official releases",
  },
  "mof-fiscal": {
    id: "mof-fiscal",
    name: "Weekly Fiscal Developments & State Budget",
    organisation: "Ministry of Finance and Public Enterprises",
    url: "https://www.finance.gov.mv/",
    retrievedAt: "2026-12-01T08:00:00.000Z",
    verification: "official-reported",
    description:
      "Weekly Public Bank Account cash revenue, recurrent and PSIP expenditure, Sovereign Development Fund (SDF) inflows, and 2027 State Budget projections.",
    updateCadence: "Weekly official fiscal releases & annual budget books",
  },
  "mira-customs": {
    id: "mira-customs",
    name: "Tax Receivables & Merchandise Trade Statistics",
    organisation: "MIRA & Maldives Customs Service",
    url: "https://www.mira.gov.mv/",
    retrievedAt: "2026-12-01T08:00:00.000Z",
    verification: "official-reported",
    description:
      "Monthly tax and tourism land-rent collections, enforcement arrears reports, CIF mineral fuel imports, and marine fish export declarations.",
    updateCadence: "Monthly / quarterly revenue and customs releases",
  },
  "ago-audits": {
    id: "ago-audits",
    name: "Public Finance Audits & Parliamentary Testimony",
    organisation: "Auditor General’s Office & People’s Majlis",
    url: "https://www.audit.gov.mv/",
    retrievedAt: "2026-12-01T08:00:00.000Z",
    verification: "official-reported",
    description:
      "Independent compliance audits, unpaid contractor bill verifications, SDF/SOE loan deferral findings, and parliamentary Public Accounts / Budget Committee reviews.",
    updateCadence: "Statutory audit reports & budget committee sessions",
  },
  "imf-adb-dsa": {
    id: "imf-adb-dsa",
    name: "Debt Sustainability Analysis & Macro Assessments",
    organisation: "IMF, World Bank & Asian Development Bank",
    url: "https://www.imf.org/en/Countries/MDV",
    retrievedAt: "2026-12-01T08:00:00.000Z",
    verification: "official-reported",
    description:
      "Joint IMF/World Bank Debt Sustainability Analysis (DSA), Maldives Development Update (MDU), Public & Publicly Guaranteed (PPG) debt ratios, and bank sovereign-nexus diagnostics.",
    updateCadence: "Semi-annual / Article IV multilateral reviews",
  },
  "maldex-derived": {
    id: "maldex-derived",
    name: "Maldex derived metrics",
    organisation: "Maldex",
    url: "/sources",
    retrievedAt: "2026-11-25T00:00:00.000Z",
    verification: "calculated",
    description:
      "Metrics calculated by Maldex from published inputs (for example percentage changes, yields, shares outstanding or nominal issue values). The calculation basis is shown with each metric.",
    updateCadence: "Recalculated on each data refresh",
  },
};

export const SOURCE_LIST = Object.values(SOURCES);

export function getSource(id: string): SourceRef {
  return SOURCES[id] ?? SOURCES["maldex-derived"];
}

export const DATA_STATUS = {
  market: "official-reported" as const,
  monetary: "official-reported" as const,
  economic: "official-reported" as const,
  disclosures: "official-reported" as const,
  debt: "official-reported" as const,
  derived: "calculated" as const,
};
