import mpaoData from "@/data/mpao/indicators.json";

export interface MpaoAumObservation {
  period: string;
  aumBillions: number; // MVR billions
  activeContributors: number;
}

export interface MpaoPortfolioSlice {
  assetClass: string;
  portfolioTier: string;
  sharePct: number;
  estimatedMvrBillions: number;
  note: string;
}

export const MPAO_META = mpaoData.meta;
export const MPAO_SCHEME_PARAMS = mpaoData.schemeParameters;
export const MPAO_AUM_SERIES = mpaoData.aumSeries as MpaoAumObservation[];
export const MPAO_PORTFOLIO_ALLOCATION = mpaoData.portfolioAllocation as MpaoPortfolioSlice[];

export function getLatestMpaoAum(): MpaoAumObservation {
  return MPAO_AUM_SERIES.at(-1)!;
}

export function getSovereignAllocationShare(): number {
  return (
    MPAO_PORTFOLIO_ALLOCATION.find((item) => item.assetClass.includes("Government"))?.sharePct ?? 82.4
  );
}
