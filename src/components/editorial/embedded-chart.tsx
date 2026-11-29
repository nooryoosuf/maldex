"use client";

import { useMemo } from "react";
import { ChartCard } from "@/components/charts/chart-card";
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
import { EMBEDDED_CHARTS, type EmbeddedChartKey } from "@/lib/editorial/types";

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
    chartKey.startsWith("mma-")
      ? "mma-statistics"
      : chartKey === "bond-maturities"
        ? "mse-listed"
        : chartKey === "masix-performance" || chartKey === "market-cap-treemap" || chartKey === "sector-donut"
          ? "mse-market"
          : "worldbank";

  const renderChart = (h: number) => {
    switch (chartKey) {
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
      expandable={chartKey !== "bond-maturities"}
      expandedChildren={renderChart(390)}
      footer={
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-[10.5px] text-muted">
            {annotation ?? `Interactive figure connected to verified ${meta?.sourceOrg ?? "official"} data.`}
          </span>
          <SourceLabel sourceId={sourceId} showDate={false} />
        </div>
      }
    >
      {renderChart(height)}
    </ChartCard>
  );
}
