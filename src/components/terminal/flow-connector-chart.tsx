"use client";

import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { formatNumber } from "@/lib/format";
import { cn } from "@/lib/cn";

export interface FlowNodeItem {
  id: string;
  stage: number; // 0 = Inflows, 1 = Conversion/Allocation, 2 = Outflows/Drains, 3 = Resulting Buffer/Spread
  label: string;
  sub: string;
  valueUsdM: number;
  tone: "inflow" | "outflow" | "warning" | "neutral";
}

const STAGE_HEADERS = [
  "1. FX Inflow Engines",
  "2. Surrender vs. Retention",
  "3. Sovereign & Import Drains",
  "4. Reserve & Rate Outcome",
];

export function FlowConnectorChart({
  nodes,
  mode,
}: {
  nodes: FlowNodeItem[];
  mode: "official" | "usable";
}) {
  const [hoveredStage, setHoveredStage] = useState<number | null>(null);

  const stages = [0, 1, 2, 3].map((s) => nodes.filter((n) => n.stage === s));
  const maxVal = Math.max(...nodes.map((n) => n.valueUsdM), 1);

  const toneStyles: Record<
    FlowNodeItem["tone"],
    { bar: string; badge: string; border: string; text: string }
  > = {
    inflow: {
      bar: "bg-positive",
      badge: "bg-positive-soft text-positive border-positive/30",
      border: "border-positive/30",
      text: "text-positive",
    },
    outflow: {
      bar: "bg-negative",
      badge: "bg-negative-soft text-negative border-negative/30",
      border: "border-negative/30",
      text: "text-negative",
    },
    warning: {
      bar: "bg-warning",
      badge: "bg-warning-soft text-warning border-warning/35",
      border: "border-warning/35",
      text: "text-warning",
    },
    neutral: {
      bar: "bg-accent",
      badge: "bg-accent-soft text-accent border-accent/30",
      border: "border-accent/30",
      text: "text-accent",
    },
  };

  return (
    <div className="space-y-3">
      {/* Proportional SVG Flow Ribbon (Desktop / Tablet) */}
      <div className="hidden rounded-lg border border-line bg-surface-2/35 px-3 py-2.5 lg:block">
        <svg viewBox="0 0 920 86" className="h-[74px] w-full overflow-visible" aria-hidden="true">
          <defs>
            <linearGradient id="fxInflowToMid" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="rgb(var(--positive))" stopOpacity="0.42" />
              <stop offset="100%" stopColor="rgb(var(--accent))" stopOpacity="0.28" />
            </linearGradient>
            <linearGradient id="fxLeakageRibbon" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="rgb(var(--positive))" stopOpacity="0.30" />
              <stop offset="100%" stopColor="rgb(var(--warning))" stopOpacity="0.40" />
            </linearGradient>
            <linearGradient id="fxMidToOut" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="rgb(var(--accent))" stopOpacity="0.32" />
              <stop offset="100%" stopColor="rgb(var(--negative))" stopOpacity="0.42" />
            </linearGradient>
            <linearGradient id="fxOutToSpread" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="rgb(var(--negative))" stopOpacity="0.38" />
              <stop offset="100%" stopColor={mode === "usable" ? "rgb(var(--negative))" : "rgb(var(--accent))"} stopOpacity="0.45" />
            </linearGradient>
          </defs>

          {/* Sankey Bézier ribbons connecting the 4 stages */}
          <path d="M 30 24 C 130 24, 175 20, 275 20 L 275 40 C 175 40, 130 46, 30 46 Z" fill="url(#fxInflowToMid)" />
          <path d="M 30 48 C 130 48, 175 50, 275 50 L 275 72 C 175 72, 130 68, 30 68 Z" fill="url(#fxLeakageRibbon)" />
          <path d="M 315 22 C 425 22, 470 18, 580 18 L 580 44 C 470 44, 425 42, 315 42 Z" fill="url(#fxMidToOut)" />
          <path d="M 315 52 C 425 52, 470 50, 580 50 L 580 72 C 470 72, 425 70, 315 70 Z" fill="url(#fxLeakageRibbon)" />
          <path d="M 620 22 C 725 22, 775 30, 890 30 L 890 60 C 775 60, 725 68, 620 68 Z" fill="url(#fxOutToSpread)" />

          {/* Stage node pillars */}
          <rect x="16" y="18" width="14" height="52" rx="3" fill="rgb(var(--positive))" />
          <rect x="275" y="16" width="14" height="26" rx="3" fill="rgb(var(--accent))" />
          <rect x="275" y="48" width="14" height="26" rx="3" fill="rgb(var(--warning))" />
          <rect x="580" y="16" width="14" height="58" rx="3" fill="rgb(var(--negative))" />
          <rect
            x="890"
            y="26"
            width="14"
            height="38"
            rx="3"
            fill={mode === "usable" ? "rgb(var(--negative))" : "rgb(var(--accent))"}
          />

          {/* Flow labels inside SVG */}
          <text x="150" y="13" textAnchor="middle" className="fill-muted font-mono text-[9px] uppercase tracking-[0.08em]">
            {mode === "official" ? "40% Statutory Surrender vs. 60% Retained" : "Onshore Conversion vs. Encumbered Swaps"}
          </text>
          <text x="448" y="13" textAnchor="middle" className="fill-muted font-mono text-[9px] uppercase tracking-[0.08em]">
            {mode === "official" ? "Essential Imports ($3.55B) + Debt ($1.70B)" : "Fuel/Staple Drain + $1.0B Remaining Debt"}
          </text>
          <text x="755" y="18" textAnchor="middle" className="fill-muted font-mono text-[9px] uppercase tracking-[0.08em]">
            {mode === "official" ? "Gross Buffer ($547.8M)" : "Parallel Spread (MVR 20/$)"}
          </text>
        </svg>
      </div>

      {/* 4-Stage Interactive Node Grid */}
      <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-4">
        {stages.map((stageNodes, sIdx) => (
          <div
            key={sIdx}
            onMouseEnter={() => setHoveredStage(sIdx)}
            onMouseLeave={() => setHoveredStage(null)}
            className={cn(
              "rounded-lg border bg-surface p-3 transition-colors",
              hoveredStage === sIdx ? "border-accent/50 bg-surface-2/35" : "border-line",
            )}
          >
            <div className="mb-2.5 flex items-center justify-between gap-1 border-b border-line/70 pb-1.5">
              <span className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.08em] text-muted">
                {STAGE_HEADERS[sIdx]}
              </span>
              {sIdx < 3 ? <ArrowRight className="h-3 w-3 text-faint lg:hidden" /> : null}
            </div>

            <div className="space-y-2.5">
              {stageNodes.map((node) => {
                const style = toneStyles[node.tone];
                const barPct = Math.max(8, Math.min(100, (node.valueUsdM / maxVal) * 100));
                return (
                  <div
                    key={node.id}
                    className={cn("rounded-md border bg-surface-2/30 p-2.5", style.border)}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-[11.5px] font-semibold leading-4 text-ink">{node.label}</span>
                      <span
                        className={cn(
                          "shrink-0 rounded-xs border px-1.5 py-0.5 num font-mono text-[10px] font-semibold",
                          style.badge,
                        )}
                      >
                        {node.id === "end-parallel"
                          ? "+29.7%"
                          : `US$ ${node.valueUsdM >= 1000 ? `${(node.valueUsdM / 1000).toFixed(2)}B` : `${formatNumber(node.valueUsdM, 1)}M`}`}
                      </span>
                    </div>
                    <p className="mt-1 text-[10.5px] leading-4 text-muted">{node.sub}</p>
                    <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-surface-3">
                      <div className={cn("h-full rounded-full transition-all duration-300", style.bar)} style={{ width: `${barPct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
