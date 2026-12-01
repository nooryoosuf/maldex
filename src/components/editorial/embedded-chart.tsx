"use client";

import { useMemo } from "react";
import { ChartCard, type ChartTableColumn } from "@/components/charts/chart-card";
import { TimeSeriesChart } from "@/components/charts/time-series-chart";
import { DonutChart } from "@/components/charts/donut-chart";
import { CompositionTreemap } from "@/components/charts/treemap-chart";
import { MaturityTimeline } from "@/components/charts/maturity-timeline";
import { SourceLabel } from "@/components/ui/source-label";
import { BONDS } from "@/lib/data/bonds";
import { COMPANIES } from "@/lib/data/companies";
import { getIndicator } from "@/lib/data/economy";
import { getCompanyMarketRows, getIndexSeries } from "@/lib/data/market";
import {
  MMA_MONETARY_AGGREGATES,
  MMA_MONTHLY_TOURISM,
  MMA_TREASURY_BILLS,
  getReserveSeries,
} from "@/lib/data/mma";
import { MPAO_AUM_SERIES, MPAO_PORTFOLIO_ALLOCATION } from "@/lib/data/mpao";
import { EMBEDDED_CHARTS, type EmbeddedChartKey } from "@/lib/editorial/types";

const HDFC_OWNERSHIP_SPLIT = [
  { name: "Foreign Consortium (IFC, ADB, HDFC India)", value: 51.0, color: "rgb(var(--chart-1))" },
  { name: "Government of Maldives", value: 49.0, color: "rgb(var(--chart-2))" },
];

const HDFC_FUNDING_SPREAD_DATA = [
  { benchmark: "28d T-Bill", ratePct: 3.5, category: "MMA Sovereign Short-Term" },
  { benchmark: "364d T-Bill", ratePct: 4.6, category: "MMA Sovereign Benchmark" },
  { benchmark: "Gov. Bond (GOVTB6)", ratePct: 5.8, category: "MSE Sovereign Long-Term" },
  { benchmark: "HDFC Bond (HDFCB2/S3)", ratePct: 7.0, category: "HDFC Wholesale Debt Cost" },
  { benchmark: "HDFC Mortgage Floor", ratePct: 10.42, category: "Residential Lending Yield" },
  { benchmark: "HDFC Mortgage Ceiling", ratePct: 12.25, category: "Residential Lending Yield" },
];

const RESERVE_COMPRESSION_2026 = [
  { period: "Mar 2026 (Pre-Settlement)", gross: 1300.0, usable: 340.0, importMonths: 2.6 },
  { period: "Apr 2026 (Post-$900M Debt/Swap)", gross: 717.9, usable: 215.0, importMonths: 1.4 },
  { period: "Sep 2026 (Latest Verified)", gross: 547.8, usable: 170.0, importMonths: 0.85 },
];

const FX_SURRENDER_TIERS_2026 = [
  { tier: "Cat. A Resorts", mandatedPct: 40, note: "Replaced $500/guest flat option" },
  { tier: "FX Earners ≥$15M", mandatedPct: 40, priorPct: 20, note: "Raised from 20%" },
  { tier: "Cat. B Guesthouses", mandatedPct: 20, note: "20% of sales or $25/tourist" },
  { tier: "100% Local ≥$15M", mandatedPct: 7, priorPct: 20, note: "Concessional local rate" },
];

const MOF_YTD_FISCAL_2026 = [
  { category: "Revenue & Grants", mvrBillions: 35.99, yoyGrowthPct: 8.0 },
  { category: "Total Spend", mvrBillions: 39.81, yoyGrowthPct: 14.9 },
  { category: "Recurrent Spend", mvrBillions: 34.34, yoyGrowthPct: 15.6 },
  { category: "Admin & Ops", mvrBillions: 20.86, yoyGrowthPct: 18.4 },
  { category: "Salaries & Pensions", mvrBillions: 13.4, yoyGrowthPct: 10.7 },
  { category: "Subsidies", mvrBillions: 4.59, yoyGrowthPct: 51.2 },
];

const MSE_CAPITAL_MARKETS_MIX = [
  { segment: "Fixed-Income Turnover", mvrMillions: 2420.0 },
  { segment: "Equity Turnover", mvrMillions: 695.01 },
  { segment: "Viyana Placements", mvrMillions: 627.0 },
];

function mergeYears(keys: string[]): Record<string, unknown>[] {
  const map = new Map<string, Record<string, unknown>>();
  for (const key of keys) {
    const ind = getIndicator(key);
    if (!ind) continue;
    for (const obs of ind.observations) {
      const entry = map.get(obs.period) ?? { period: obs.period };
      entry[key] = obs.value;
      map.set(obs.period, entry);
    }
  }
  return [...map.values()].sort((a, b) => String(a.period).localeCompare(String(b.period)));
}

export function EmbeddedMaldexChart({
  chartKey,
  title,
  caption,
  annotation,
  height = 245,
  compact = false,
}: {
  chartKey: EmbeddedChartKey;
  title?: string;
  caption?: string;
  annotation?: string;
  height?: number;
  compact?: boolean;
}) {
  const meta = EMBEDDED_CHARTS.find((c) => c.key === chartKey);

  const marketRows = useMemo(() => getCompanyMarketRows(), []);
  const treemapItems = useMemo(
    () =>
      marketRows
        .filter((r) => (r.marketCap ?? 0) > 0)
        .map((r) => ({
          code: r.code,
          name: r.company,
          sector: r.sector,
          slug: r.slug,
          marketCap: r.marketCap ?? 0,
          price: r.price,
          changePct: r.changePct,
        })),
    [marketRows],
  );

  const sectorSlices = useMemo(() => {
    const totals = COMPANIES.reduce<Record<string, number>>((acc, c) => {
      const row = marketRows.find((r) => r.code === c.code);
      acc[c.sectorGroup] = (acc[c.sectorGroup] ?? 0) + (row?.marketCap ?? 0);
      return acc;
    }, {});
    return Object.entries(totals)
      .filter(([, v]) => v > 0)
      .sort((a, b) => b[1] - a[1])
      .map(([name, value]) => ({ name, value }));
  }, [marketRows]);

  const sourceId =
    chartKey.startsWith("mpao-")
      ? "mpao-statistics"
      : chartKey.startsWith("mma-") || chartKey === "fx-reserves-compression-2026" || chartKey === "fx-surrender-mandates-2026"
        ? "mma-statistics"
        : chartKey === "bond-maturities" || chartKey === "hdfc-funding-spread"
          ? "mse-listed"
          : chartKey === "hdfc-ownership-split"
            ? "cmda-disclosures"
            : chartKey === "masix-performance" ||
                chartKey === "market-cap-treemap" ||
                chartKey === "sector-donut" ||
                chartKey === "mse-capital-markets-mix"
              ? "mse-market"
              : "worldbank";

  const tableConfig = useMemo<{
    data?: Record<string, unknown>[];
    columns?: ChartTableColumn[];
    csv?: string;
  }>(() => {
    switch (chartKey) {
      case "hdfc-ownership-split":
        return {
          data: HDFC_OWNERSHIP_SPLIT as unknown as Record<string, unknown>[],
          columns: [
            { key: "name", label: "Shareholder Block" },
            { key: "value", label: "Pre-Deal Equity Share (%)", format: "percent", digits: 1 },
          ],
          csv: "maldex-hdfc-pre-deal-ownership.csv",
        };
      case "hdfc-funding-spread":
        return {
          data: HDFC_FUNDING_SPREAD_DATA as unknown as Record<string, unknown>[],
          columns: [
            { key: "benchmark", label: "Instrument / Tier" },
            { key: "category", label: "Segment" },
            { key: "ratePct", label: "Annual Rate (%)", format: "percent", digits: 2 },
          ],
          csv: "maldex-hdfc-funding-vs-mortgage-spread.csv",
        };
      case "mpao-mrps-growth":
        return {
          data: MPAO_AUM_SERIES as unknown as Record<string, unknown>[],
          columns: [
            { key: "period", label: "Period" },
            { key: "aumBillions", label: "MRPS AUM (MVR bn)", format: "number", digits: 1 },
            { key: "activeContributors", label: "Active Contributors", format: "number", digits: 0 },
          ],
          csv: "maldex-mpao-mrps-aum-growth.csv",
        };
      case "mpao-portfolio-mix":
        return {
          data: MPAO_PORTFOLIO_ALLOCATION as unknown as Record<string, unknown>[],
          columns: [
            { key: "assetClass", label: "Asset Class" },
            { key: "portfolioTier", label: "SAA Tier" },
            { key: "sharePct", label: "Allocation (%)", format: "percent", digits: 1 },
            { key: "estimatedMvrBillions", label: "Est. Value (MVR bn)", format: "number", digits: 2 },
          ],
          csv: "maldex-mpao-portfolio-allocation.csv",
        };
      case "fx-reserves-compression-2026":
        return {
          data: RESERVE_COMPRESSION_2026 as unknown as Record<string, unknown>[],
          columns: [
            { key: "period", label: "Milestone" },
            { key: "gross", label: "Gross Reserves (US$ m)", format: "usdMillions", digits: 1 },
            { key: "usable", label: "Usable Reserves (US$ m)", format: "usdMillions", digits: 1 },
            { key: "importMonths", label: "Import Cover (mos)", format: "number", digits: 2 },
          ],
          csv: "maldex-2026-reserve-compression.csv",
        };
      case "fx-surrender-mandates-2026":
        return {
          data: FX_SURRENDER_TIERS_2026 as unknown as Record<string, unknown>[],
          columns: [
            { key: "tier", label: "Statutory Category" },
            { key: "mandatedPct", label: "Sept 2026 Mandate (%)", format: "percent", digits: 0 },
          ],
          csv: "maldex-fx-conversion-tiers-2026.csv",
        };
      case "mof-ytd-fiscal-2026":
        return {
          data: MOF_YTD_FISCAL_2026 as unknown as Record<string, unknown>[],
          columns: [
            { key: "category", label: "Budget Line" },
            { key: "mvrBillions", label: "Amount (MVR bn)", format: "number", digits: 2 },
            { key: "yoyGrowthPct", label: "YoY Change (%)", format: "percent", digits: 1 },
          ],
          csv: "maldex-ytd-fiscal-nov-2026.csv",
        };
      case "mse-capital-markets-mix":
        return {
          data: MSE_CAPITAL_MARKETS_MIX as unknown as Record<string, unknown>[],
          columns: [
            { key: "segment", label: "Market Segment" },
            { key: "mvrMillions", label: "Cumulative Value (MVR m)", format: "number", digits: 2 },
          ],
          csv: "maldex-mse-fixed-income-vs-equity.csv",
        };
      default:
        return {};
    }
  }, [chartKey]);

  const renderChart = (h: number) => {
    switch (chartKey) {
      case "hdfc-ownership-split":
        return (
          <DonutChart
            data={HDFC_OWNERSHIP_SPLIT}
            format="percent"
            centerLabel="Pre-Deal"
            height={h}
          />
        );
      case "hdfc-funding-spread":
        return (
          <TimeSeriesChart
            data={HDFC_FUNDING_SPREAD_DATA as unknown as Record<string, unknown>[]}
            xKey="benchmark"
            series={[
              {
                key: "ratePct",
                label: "Published Rate / Yield (% p.a.)",
                color: "rgb(var(--chart-1))",
              },
            ]}
            kind="bar"
            format="percent"
            labelType="category"
            height={h}
            yWidth={46}
            digits={2}
            showLegend={false}
          />
        );
      case "mpao-mrps-growth":
        return (
          <TimeSeriesChart
            data={MPAO_AUM_SERIES as unknown as Record<string, unknown>[]}
            xKey="period"
            series={[
              {
                key: "aumBillions",
                label: "MRPS Fund AUM (MVR bn)",
                type: "bar",
                yAxisId: "left",
                format: "number",
                color: "rgb(var(--chart-2))",
              },
              {
                key: "activeContributors",
                label: "Active Contributors",
                type: "line",
                yAxisId: "right",
                format: "number",
                color: "rgb(var(--chart-1))",
              },
            ]}
            kind="mixed"
            format="number"
            rightFormat="number"
            labelType="category"
            height={h}
            yWidth={42}
            rightYWidth={52}
            digits={1}
          />
        );
      case "mpao-portfolio-mix":
        return (
          <DonutChart
            data={MPAO_PORTFOLIO_ALLOCATION.map((item) => ({
              name: item.assetClass,
              value: Math.round(item.estimatedMvrBillions * 1e9),
            }))}
            format="compactCurrency"
            centerLabel="MRPS AUM"
            height={h}
          />
        );
      case "fx-reserves-compression-2026":
        return (
          <TimeSeriesChart
            data={RESERVE_COMPRESSION_2026 as unknown as Record<string, unknown>[]}
            xKey="period"
            series={[
              {
                key: "gross",
                label: "Gross Official Reserves (US$ m)",
                type: "bar",
                yAxisId: "left",
                format: "usdMillions",
                color: "rgb(var(--chart-1))",
              },
              {
                key: "usable",
                label: "Usable Liquidity (US$ m)",
                type: "bar",
                yAxisId: "left",
                format: "usdMillions",
                color: "rgb(var(--chart-6))",
              },
              {
                key: "importMonths",
                label: "Import Cover (months)",
                type: "line",
                yAxisId: "right",
                format: "number",
                color: "rgb(var(--chart-3))",
              },
            ]}
            kind="mixed"
            format="usdMillions"
            rightFormat="number"
            labelType="category"
            height={h}
            yWidth={54}
            rightYWidth={36}
            digits={1}
          />
        );
      case "fx-surrender-mandates-2026":
        return (
          <TimeSeriesChart
            data={FX_SURRENDER_TIERS_2026 as unknown as Record<string, unknown>[]}
            xKey="tier"
            series={[
              { key: "mandatedPct", label: "Mandated Conversion (% of Gross FX Sales)", color: "rgb(var(--chart-1))" },
            ]}
            kind="bar"
            format="percent"
            labelType="category"
            height={h}
            yWidth={44}
            digits={0}
            showLegend={false}
          />
        );
      case "mof-ytd-fiscal-2026":
        return (
          <TimeSeriesChart
            data={MOF_YTD_FISCAL_2026 as unknown as Record<string, unknown>[]}
            xKey="category"
            series={[
              {
                key: "mvrBillions",
                label: "YTD Outturn (MVR bn)",
                type: "bar",
                yAxisId: "left",
                format: "number",
                color: "rgb(var(--chart-1))",
              },
              {
                key: "yoyGrowthPct",
                label: "YoY Growth (%)",
                type: "line",
                yAxisId: "right",
                format: "percent",
                color: "rgb(var(--chart-6))",
              },
            ]}
            kind="mixed"
            format="number"
            rightFormat="percent"
            labelType="category"
            height={h}
            yWidth={44}
            rightYWidth={44}
            digits={2}
          />
        );
      case "mse-capital-markets-mix":
        return (
          <TimeSeriesChart
            data={MSE_CAPITAL_MARKETS_MIX as unknown as Record<string, unknown>[]}
            xKey="segment"
            series={[
              { key: "mvrMillions", label: "Cumulative Activity (MVR millions)", color: "rgb(var(--chart-2))" },
            ]}
            kind="bar"
            format="number"
            labelType="category"
            height={h}
            yWidth={52}
            digits={1}
            showLegend={false}
          />
        );
      case "mma-reserves": {
        const data = getReserveSeries();
        return (
          <TimeSeriesChart
            data={data as unknown as Record<string, unknown>[]}
            xKey="period"
            series={[
              { key: "gross", label: "Gross Reserves (US$ m)", color: "rgb(var(--chart-1))" },
              { key: "usable", label: "Usable Reserves (US$ m)", color: "rgb(var(--chart-2))" },
            ]}
            kind="area"
            format="usdMillions"
            labelType="category"
            height={h}
            yWidth={52}
            digits={1}
          />
        );
      }
      case "mma-tourism":
        return (
          <TimeSeriesChart
            data={MMA_MONTHLY_TOURISM as unknown as Record<string, unknown>[]}
            xKey="period"
            series={[
              {
                key: "arrivals",
                label: "Monthly Arrivals",
                type: "bar",
                yAxisId: "left",
                format: "number",
                color: "rgb(var(--chart-5))",
              },
              {
                key: "occupancyRate",
                label: "Occupancy (%)",
                type: "line",
                yAxisId: "right",
                format: "percent",
                color: "rgb(var(--chart-3))",
              },
            ]}
            kind="mixed"
            format="number"
            rightFormat="percent"
            labelType="category"
            height={h}
            yWidth={46}
            rightYWidth={40}
          />
        );
      case "mma-tbills":
        return (
          <TimeSeriesChart
            data={MMA_TREASURY_BILLS as unknown as Record<string, unknown>[]}
            xKey="tenor"
            series={[{ key: "rate", label: "Yield (% p.a.)", color: "rgb(var(--chart-2))" }]}
            kind="bar"
            format="percent"
            labelType="category"
            height={h}
            yWidth={44}
            digits={2}
            showLegend={false}
          />
        );
      case "mma-monetary":
        return (
          <TimeSeriesChart
            data={MMA_MONETARY_AGGREGATES as unknown as Record<string, unknown>[]}
            xKey="period"
            series={[
              { key: "domesticCredit", label: "Domestic Credit (MVR m)", color: "rgb(var(--chart-1))" },
              { key: "broadMoneyM2", label: "Broad Money M2 (MVR m)", color: "rgb(var(--chart-2))" },
              { key: "privateCredit", label: "Private Credit (MVR m)", color: "rgb(var(--chart-4))" },
            ]}
            kind="line"
            format="number"
            labelType="category"
            height={h}
            yWidth={50}
          />
        );
      case "masix-performance": {
        const series = getIndexSeries("1Y");
        return (
          <TimeSeriesChart
            data={series as unknown as Record<string, unknown>[]}
            xKey="date"
            series={[{ key: "value", label: "MASIX Close", color: "rgb(var(--chart-1))" }]}
            kind="area"
            format="index"
            range="1Y"
            height={h}
            yWidth={46}
            digits={2}
          />
        );
      }
      case "market-cap-treemap":
        return <CompositionTreemap items={treemapItems} height={h} />;
      case "sector-donut":
        return <DonutChart data={sectorSlices} format="compactCurrency" centerLabel="Total Cap" height={h} />;
      case "fiscal-balance": {
        const rows = mergeYears(["taxRevenue", "govExpense"]).slice(-14);
        return (
          <TimeSeriesChart
            data={rows}
            xKey="period"
            series={[
              { key: "taxRevenue", label: "Tax Revenue (% GDP)", color: "rgb(var(--chart-2))" },
              { key: "govExpense", label: "Gov Expense (% GDP)", color: "rgb(var(--chart-6))" },
            ]}
            kind="bar"
            format="percent"
            labelType="year"
            height={h}
            yWidth={46}
            digits={1}
          />
        );
      }
      case "external-trade": {
        const rows = mergeYears(["exports", "imports"]).slice(-16);
        return (
          <TimeSeriesChart
            data={rows}
            xKey="period"
            series={[
              { key: "exports", label: "Exports (% GDP)", color: "rgb(var(--chart-1))" },
              { key: "imports", label: "Imports (% GDP)", color: "rgb(var(--chart-4))" },
            ]}
            kind="bar"
            format="percent"
            labelType="year"
            height={h}
            yWidth={46}
            digits={1}
          />
        );
      }
      case "gdp-growth": {
        const ind = getIndicator("gdpGrowth");
        return (
          <TimeSeriesChart
            data={(ind?.observations ?? []) as unknown as Record<string, unknown>[]}
            xKey="period"
            series={[{ key: "value", label: "Real GDP Growth (%)", color: "rgb(var(--chart-1))" }]}
            kind="line"
            format="percent"
            labelType="year"
            zeroLine
            height={h}
            yWidth={46}
            digits={1}
          />
        );
      }
      case "inflation-cpi": {
        const ind = getIndicator("inflation");
        return (
          <TimeSeriesChart
            data={(ind?.observations ?? []) as unknown as Record<string, unknown>[]}
            xKey="period"
            series={[{ key: "value", label: "CPI Inflation (%)", color: "rgb(var(--chart-3))" }]}
            kind="line"
            format="percent"
            labelType="year"
            zeroLine
            height={h}
            yWidth={46}
            digits={1}
          />
        );
      }
      case "bond-maturities":
        return <MaturityTimeline bonds={BONDS} />;
    }
  };

  if (compact) {
    return (
      <div className="rounded-lg border border-line bg-surface p-3.5">
        <div className="mb-2.5 flex items-center justify-between gap-2">
          <span className="mono-label text-[9.5px]">{title ?? meta?.label}</span>
          <SourceLabel sourceId={sourceId} showDate={false} />
        </div>
        {renderChart(height)}
        {annotation ? (
          <p className="mt-2.5 border-t border-line/60 pt-2 text-[11px] leading-4 text-muted">{annotation}</p>
        ) : null}
      </div>
    );
  }

  return (
    <ChartCard
      eyebrow="Embedded Maldex Data"
      title={title ?? meta?.label ?? "Data Visualisation"}
      description={caption ?? meta?.description}
      tableData={tableConfig.data}
      tableColumns={tableConfig.columns}
      csvFilename={tableConfig.csv}
      expandable={chartKey !== "bond-maturities"}
      expandedChildren={renderChart(390)}
      footer={
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-[10.5px] text-muted">
            {annotation ?? `Source: ${meta?.sourceOrg ?? "Official disclosures"}.`}
          </span>
          <SourceLabel sourceId={sourceId} showDate={false} />
        </div>
      }
    >
      {renderChart(height)}
    </ChartCard>
  );
}
