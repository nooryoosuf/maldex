"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, ChevronDown, Download, FileJson } from "lucide-react";
import { CompanyMark } from "@/components/ui/company-mark";
import { Badge } from "@/components/ui/badge";
import { Trend } from "@/components/ui/trend";
import { SourceMethodologyDrawer } from "@/components/terminal/metric-card-audit";
import {
  CAPITAL_PIPELINE,
  getEquityMicrostructureRows,
  type EquityMicrostructureRow,
} from "@/lib/data/institutional-layers";
import { downloadCsv, downloadJson, formatMvr, formatNumber, formatPercent, toCsv } from "@/lib/format";
import { cn } from "@/lib/cn";

function spreadTone(spreadPct: number | null): string {
  if (spreadPct === null) return "bg-surface-2 text-faint border-line";
  if (spreadPct < 3) return "bg-positive-soft text-positive border-positive/30";
  if (spreadPct <= 10) return "bg-warning-soft text-warning border-warning/35";
  return "bg-negative-soft text-negative border-negative/35";
}

export function OrderBookTable({
  highlightCode,
  showPipeline = true,
}: {
  highlightCode?: string;
  showPipeline?: boolean;
}) {
  const rows = useMemo(() => getEquityMicrostructureRows(), []);
  const [expandedTicker, setExpandedTicker] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState<"marketCap" | "spreadPct" | "velocityPct">("marketCap");

  const sorted = useMemo(() => {
    const copy = [...rows];
    if (sortBy === "marketCap") return copy.sort((a, b) => b.marketCap - a.marketCap);
    if (sortBy === "velocityPct") return copy.sort((a, b) => b.velocityPct - a.velocityPct);
    return copy.sort((a, b) => (a.spreadPct ?? 999) - (b.spreadPct ?? 999));
  }, [rows, sortBy]);

  const exportRows = useMemo(
    () =>
      sorted.map((r) => ({
        code: r.code,
        company: r.company,
        sector: r.sector,
        marketCapMvr: r.marketCap,
        weightPct: Number(r.weightPct.toFixed(2)),
        lastPriceMvr: r.lastPrice,
        bestBidMvr: r.bestBid,
        bestBidQty: r.bestBidQty,
        bestAskMvr: r.bestAsk,
        bestAskQty: r.bestAskQty,
        bidAskSpreadPct: r.spreadPct !== null ? Number(r.spreadPct.toFixed(2)) : null,
        turnover1YMvr: Number(r.turnover1Y.toFixed(2)),
        turnoverVelocityPct: Number(r.velocityPct.toFixed(3)),
        liquidityRegime: r.liquidityRegime,
      })),
    [sorted],
  );

  const handleCsv = () => {
    const cols = [
      { key: "code", label: "Ticker" },
      { key: "company", label: "Issuer" },
      { key: "marketCapMvr", label: "Market Cap (MVR)" },
      { key: "weightPct", label: "Cap Weight (%)" },
      { key: "lastPriceMvr", label: "Last Price (MVR)" },
      { key: "bestBidMvr", label: "Best Bid (MVR)" },
      { key: "bestAskMvr", label: "Best Ask (MVR)" },
      { key: "bidAskSpreadPct", label: "Bid-Ask Spread (%)" },
      { key: "turnover1YMvr", label: "1Y Equity Turnover (MVR)" },
      { key: "turnoverVelocityPct", label: "Turnover Velocity (%)" },
      { key: "liquidityRegime", label: "Liquidity Regime" },
    ];
    downloadCsv("maldex-mse-microstructure-screener.csv", toCsv(cols, exportRows));
  };

  const handleJson = () => {
    downloadJson("maldex-mse-microstructure-screener.json", {
      dataset: "MSE Equity Order Book Microstructure & Turnover Velocity",
      exportedAt: new Date().toISOString(),
      rows: exportRows,
    });
  };

  return (
    <div className="space-y-5">
      {/* Screener Card */}
      <div className="overflow-hidden rounded-lg border border-line bg-surface">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-4 py-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <p className="mono-label text-accent">MSE Order Book & Liquidity Heatmap</p>
              <Badge variant="outline">All 9 Listed Equities</Badge>
            </div>
            <h3 className="mt-0.5 text-sm font-semibold tracking-[-0.015em] text-ink">
              Market Cap Weight, Best Bid/Ask Spread % & Turnover Velocity
            </h3>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <div className="inline-flex items-center rounded-md border border-line bg-surface-2/80 p-0.5 font-mono text-[9.5px]">
              {(
                [
                  { id: "marketCap", label: "By Cap Weight" },
                  { id: "spreadPct", label: "Tightest Spread" },
                  { id: "velocityPct", label: "Velocity" },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setSortBy(tab.id)}
                  className={cn(
                    "rounded-xs px-2 py-1 transition-colors",
                    sortBy === tab.id ? "bg-surface font-medium text-ink shadow-xs" : "text-muted hover:text-ink",
                  )}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={handleCsv}
              className="inline-flex h-7 items-center gap-1 rounded-md border border-line bg-surface px-2 font-mono text-[9.5px] font-medium text-muted hover:border-line-strong hover:text-ink"
            >
              <Download className="h-3 w-3" /> CSV
            </button>
            <button
              type="button"
              onClick={handleJson}
              className="inline-flex h-7 items-center gap-1 rounded-md border border-line bg-surface px-2 font-mono text-[9.5px] font-medium text-muted hover:border-line-strong hover:text-ink"
            >
              <FileJson className="h-3 w-3" /> JSON
            </button>
          </div>
        </div>

        <div className="overflow-x-auto scrollbar-thin">
          <table className="w-full border-collapse text-xs">
            <thead>
              <tr className="border-b border-line bg-surface-2/50 font-mono text-[9.5px] uppercase tracking-[0.07em] text-muted">
                <th className="px-3.5 py-2.5 text-left">Issuer</th>
                <th className="px-3 py-2.5 text-right">Cap Weight</th>
                <th className="px-3 py-2.5 text-right">Last Price</th>
                <th className="px-3 py-2.5 text-right">Best Bid (Qty)</th>
                <th className="px-3 py-2.5 text-right">Best Ask (Qty)</th>
                <th className="px-3 py-2.5 text-right">Bid-Ask Spread</th>
                <th className="px-3 py-2.5 text-right">1Y Velocity</th>
                <th className="px-3 py-2.5 text-right">Depth</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line/60">
              {sorted.map((row: EquityMicrostructureRow) => {
                const isExpanded = expandedTicker === row.code;
                const isHighlighted = highlightCode === row.code;
                return (
                  <RowWithLadder
                    key={row.code}
                    row={row}
                    isExpanded={isExpanded}
                    isHighlighted={isHighlighted}
                    onToggle={() => setExpandedTicker(isExpanded ? null : row.code)}
                  />
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="border-t border-line bg-surface-2/35 px-4 py-2.5">
          <SourceMethodologyDrawer
            title="MSE Microstructure & Order Book Methodology"
            methodology={{
              ministryOrBody: "Maldives Stock Exchange (MSE) & Maldives Securities Depository (MSD)",
              cadence: "Daily",
              accountingBasis:
                "Mid-point Bid-Ask Spread % = (Best Ask − Best Bid) ÷ ((Best Ask + Best Bid) / 2); 1Y Velocity = Trailing 365d Equity Turnover ÷ Market Cap",
              caveats:
                "Wide equity bid-ask spreads (4.1% on BML up to 26.5% on MTCC, plus offer-only books on CPLC and MTDC) explain why MSE cumulative fixed-income turnover (MVR 2.42B) outpaces equity turnover (MVR 695.01M) by 3.48x.",
              sourceUrl: "https://stockexchange.mv/insights",
              asOf: "Latest MSE Snapshot",
            }}
          />
        </div>
      </div>

      {/* Upcoming Corporate Actions & Capital Pipeline Watchlist */}
      {showPipeline ? (
        <div className="rounded-lg border border-line bg-surface p-4">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-line/70 pb-2.5">
            <div>
              <p className="mono-label text-accent">Upcoming Pipeline Watchlist</p>
              <h3 className="text-sm font-semibold tracking-[-0.015em] text-ink">
                Corporate Actions, Planned IPOs, Viyana Placements & Debt Yields
              </h3>
            </div>
            <Badge variant="accent">2026–2027 Watchlist</Badge>
          </div>

          <div className="grid gap-3 md:grid-cols-2">
            {CAPITAL_PIPELINE.map((item) => (
              <Link
                key={item.id}
                href={item.href}
                className="group flex flex-col justify-between rounded-md border border-line bg-surface-2/30 p-3 transition-colors hover:border-accent/50 hover:bg-surface-2/60"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="rounded-xs border border-accent/25 bg-accent-soft px-1.5 py-0.5 font-mono text-[9px] font-medium uppercase tracking-[0.07em] text-accent">
                      {item.stage}
                    </span>
                    <span className="num font-mono text-[10.5px] font-semibold text-ink">{item.sizeLabel}</span>
                  </div>
                  <h4 className="mt-2 text-xs font-semibold text-ink group-hover:text-accent">
                    {item.title}
                  </h4>
                  <p className="mt-1 text-[11px] leading-[1.45] text-muted">{item.impact}</p>
                </div>
                <div className="mt-2.5 flex items-center justify-between border-t border-line/60 pt-2 font-mono text-[9.5px] text-faint">
                  <span>{item.issuer}</span>
                  <span className="inline-flex items-center gap-0.5 text-accent">
                    Inspect <ArrowUpRight className="h-2.5 w-2.5" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}

function RowWithLadder({
  row,
  isExpanded,
  isHighlighted,
  onToggle,
}: {
  row: EquityMicrostructureRow;
  isExpanded: boolean;
  isHighlighted: boolean;
  onToggle: () => void;
}) {
  return (
    <>
      <tr
        className={cn(
          "transition-colors hover:bg-surface-2/40",
          isHighlighted && "bg-accent-soft/35",
        )}
      >
        <td className="px-3.5 py-2.5">
          <div className="flex items-center gap-2.5">
            <CompanyMark code={row.code} size="xs" />
            <div>
              <Link href={`/companies/${row.slug}`} className="font-semibold text-ink hover:text-accent">
                {row.code}
              </Link>
              <p className="max-w-[140px] truncate text-[10.5px] text-muted">{row.company}</p>
            </div>
          </div>
        </td>

        <td className="px-3 py-2.5 text-right">
          <div className="inline-flex flex-col items-end">
            <span className="num font-mono font-medium text-ink">{formatPercent(row.weightPct, 1)}</span>
            <span className="num font-mono text-[9.5px] text-faint">{formatMvr(row.marketCap, { compact: true })}</span>
          </div>
        </td>

        <td className="px-3 py-2.5 text-right">
          <div className="inline-flex flex-col items-end">
            <span className="num font-mono font-semibold text-ink">
              {row.lastPrice !== null ? `MVR ${formatNumber(row.lastPrice, 2)}` : "—"}
            </span>
            <Trend value={row.changePct} size="sm" />
          </div>
        </td>

        <td className="px-3 py-2.5 text-right num font-mono">
          {row.bestBid !== null ? (
            <div>
              <span className="font-medium text-positive">{formatNumber(row.bestBid, 2)}</span>
              <span className="block text-[9.5px] text-faint">{formatNumber(row.bestBidQty)} sh</span>
            </div>
          ) : (
            <span className="text-[10px] text-faint">No bid</span>
          )}
        </td>

        <td className="px-3 py-2.5 text-right num font-mono">
          {row.bestAsk !== null ? (
            <div>
              <span className="font-medium text-negative">{formatNumber(row.bestAsk, 2)}</span>
              <span className="block text-[9.5px] text-faint">{formatNumber(row.bestAskQty)} sh</span>
            </div>
          ) : (
            <span className="text-[10px] text-faint">No ask</span>
          )}
        </td>

        <td className="px-3 py-2.5 text-right">
          <span
            className={cn(
              "inline-flex items-center rounded-xs border px-1.5 py-0.5 num font-mono text-[10.5px] font-semibold",
              spreadTone(row.spreadPct),
            )}
          >
            {row.spreadPct !== null ? formatPercent(row.spreadPct, 2) : "Offer-only"}
          </span>
        </td>

        <td className="px-3 py-2.5 text-right">
          <div className="inline-flex flex-col items-end num font-mono">
            <span className="text-ink">{formatPercent(row.velocityPct, 3)}</span>
            <span className="text-[9.5px] text-faint">{row.trades1Y} trades/1Y</span>
          </div>
        </td>

        <td className="px-3 py-2.5 text-right">
          <button
            type="button"
            onClick={onToggle}
            aria-expanded={isExpanded}
            className="inline-flex items-center gap-1 rounded-xs border border-line bg-surface-2/60 px-2 py-1 font-mono text-[9.5px] text-muted hover:border-line-strong hover:text-ink"
          >
            {row.bookOrders.length}
            <ChevronDown className={cn("h-3 w-3 transition-transform", isExpanded && "rotate-180")} />
          </button>
        </td>
      </tr>

      {isExpanded ? (
        <tr className="bg-surface-2/35">
          <td colSpan={8} className="px-4 py-3">
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-md border border-line bg-surface p-2.5">
                <p className="mono-label mb-1.5 text-positive">Buy Orders ({row.code} Bids)</p>
                {row.bookOrders.filter((o) => o.side === "BUY").length > 0 ? (
                  <div className="space-y-1 font-mono text-[11px]">
                    {row.bookOrders
                      .filter((o) => o.side === "BUY")
                      .sort((a, b) => b.price - a.price)
                      .map((o, i) => (
                        <div key={i} className="flex justify-between">
                          <span className="text-positive">MVR {formatNumber(o.price, 2)}</span>
                          <span className="text-muted">{formatNumber(o.quantity)} units</span>
                        </div>
                      ))}
                  </div>
                ) : (
                  <p className="text-[11px] text-faint">Zero resting BUY limit orders on MSE snapshot.</p>
                )}
              </div>

              <div className="rounded-md border border-line bg-surface p-2.5">
                <p className="mono-label mb-1.5 text-negative">Sell Orders ({row.code} Offers)</p>
                {row.bookOrders.filter((o) => o.side === "SELL").length > 0 ? (
                  <div className="space-y-1 font-mono text-[11px]">
                    {row.bookOrders
                      .filter((o) => o.side === "SELL")
                      .sort((a, b) => a.price - b.price)
                      .map((o, i) => (
                        <div key={i} className="flex justify-between">
                          <span className="text-negative">MVR {formatNumber(o.price, 2)}</span>
                          <span className="text-muted">{formatNumber(o.quantity)} units</span>
                        </div>
                      ))}
                  </div>
                ) : (
                  <p className="text-[11px] text-faint">Zero resting SELL limit orders on MSE snapshot.</p>
                )}
              </div>
            </div>
          </td>
        </tr>
      ) : null}
    </>
  );
}
