"use client";

import React from "react";
import { EmbeddedMaldexChart } from "@/components/editorial/embedded-chart";
import { EMBEDDED_CHARTS, type ArticleEmbeddedChart, type ArticleTableBlock, type EmbeddedChartKey } from "@/lib/editorial/types";
import { slugifyText } from "@/components/providers/editorial-provider";
import { cn } from "@/lib/cn";

export interface TocHeading {
  id: string;
  text: string;
  level: 2 | 3;
}

export function extractHeadings(body: string): TocHeading[] {
  const headings: TocHeading[] = [];
  for (const rawLine of body.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (line.startsWith("### ")) {
      const text = line.slice(4).trim();
      if (text) headings.push({ id: slugifyText(text), text, level: 3 });
    } else if (line.startsWith("## ")) {
      const text = line.slice(3).trim();
      if (text) headings.push({ id: slugifyText(text), text, level: 2 });
    }
  }
  return headings;
}

function renderInline(text: string): React.ReactNode[] {
  // Supports **bold** and `inline code`
  const tokens = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return tokens.map((token, idx) => {
    if (token.startsWith("**") && token.endsWith("**")) {
      return (
        <strong key={idx} className="font-semibold text-ink">
          {token.slice(2, -2)}
        </strong>
      );
    }
    if (token.startsWith("`") && token.endsWith("`")) {
      return (
        <code
          key={idx}
          className="rounded-xs border border-line bg-surface-2 px-1 py-0.5 font-mono text-[0.86em] text-ink"
        >
          {token.slice(1, -1)}
        </code>
      );
    }
    return <React.Fragment key={idx}>{token}</React.Fragment>;
  });
}

const VALID_CHART_KEYS = new Set<string>(EMBEDDED_CHARTS.map((c) => c.key));

function DataTableFigure({ table }: { table: ArticleTableBlock }) {
  if (!table || table.headers.length === 0) return null;
  return (
    <div className="my-7 overflow-hidden rounded-lg border border-line bg-surface">
      <div className="border-b border-line bg-surface-2/50 px-4 py-2.5">
        <p className="mono-label text-[10px]">{table.caption}</p>
      </div>
      <div className="overflow-x-auto scrollbar-thin">
        <table className="w-full border-collapse text-xs">
          <thead>
            <tr className="border-b border-line bg-surface-2/30">
              {table.headers.map((h, i) => (
                <th
                  key={i}
                  className="px-3.5 py-2 text-left font-mono text-[9.5px] uppercase tracking-[0.08em] text-muted"
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {table.rows.map((row, rIdx) => (
              <tr key={rIdx} className="border-b border-line/50 last:border-0 hover:bg-surface-2/35">
                {row.map((cell, cIdx) => (
                  <td
                    key={cIdx}
                    className={cn(
                      "px-3.5 py-2.5 align-top leading-5",
                      cIdx === 0 ? "font-medium text-ink" : "text-muted",
                      /\d/.test(cell) && cIdx === 1 && cell.length < 38 && "num font-mono text-ink",
                    )}
                  >
                    {renderInline(cell)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function EditorialRichBody({
  body,
  embeddedCharts = [],
  tableBlock,
  tableBlocks = [],
  className,
}: {
  body: string;
  embeddedCharts?: ArticleEmbeddedChart[];
  tableBlock?: ArticleTableBlock;
  tableBlocks?: ArticleTableBlock[];
  className?: string;
}) {
  const blocks = body
    .split(/\n\s*\n/)
    .map((b) => b.trim())
    .filter(Boolean);

  const allTables = tableBlocks.length > 0 ? tableBlocks : tableBlock ? [tableBlock] : [];
  const renderedChartKeys = new Set<string>();
  const renderedTableIndices = new Set<number>();

  return (
    <div className={cn("space-y-5 text-[15px] leading-[1.78] text-ink/90", className)}>
      {blocks.map((block, idx) => {
        if (block.startsWith("### ")) {
          const text = block.slice(4).trim();
          return (
            <h3
              key={idx}
              id={slugifyText(text)}
              className="pt-3 text-[16.5px] font-semibold tracking-[-0.015em] text-ink scroll-mt-24"
            >
              {text}
            </h3>
          );
        }

        if (block.startsWith("## ")) {
          const text = block.slice(3).trim();
          return (
            <h2
              key={idx}
              id={slugifyText(text)}
              className="border-t border-line/70 pt-6 text-[20px] font-semibold tracking-[-0.025em] text-ink scroll-mt-24 first:border-t-0 first:pt-0"
            >
              {text}
            </h2>
          );
        }

        if (block.startsWith("> ")) {
          const quote = block
            .split(/\r?\n/)
            .map((l) => l.replace(/^>\s?/, ""))
            .join(" ");
          return (
            <blockquote
              key={idx}
              className="my-6 border-l-2 border-accent bg-surface-2/45 py-3 pl-4 pr-4 text-[15.5px] font-medium leading-7 tracking-[-0.01em] text-ink"
            >
              {renderInline(quote)}
            </blockquote>
          );
        }

        const tableMatch = block.match(/^\{\{table:(\d+)\}\}$/i);
        if (tableMatch) {
          const tIdx = Number(tableMatch[1]);
          const tbl = allTables[tIdx];
          if (tbl) {
            renderedTableIndices.add(tIdx);
            return <DataTableFigure key={idx} table={tbl} />;
          }
          return null;
        }

        const chartMatch = block.match(/^\{\{chart:([a-z0-9-]+)\}\}$/i);
        if (chartMatch && VALID_CHART_KEYS.has(chartMatch[1])) {
          const key = chartMatch[1] as EmbeddedChartKey;
          renderedChartKeys.add(key);
          const custom = embeddedCharts.find((c) => c.chartKey === key);
          return (
            <figure key={idx} className="my-7">
              <EmbeddedMaldexChart
                chartKey={key}
                title={custom?.title}
                caption={custom?.caption}
                height={255}
              />
            </figure>
          );
        }

        const imageMatch = block.match(/^!\[([^\]]*)\]\(([^)]+)\)$/);
        if (imageMatch) {
          const [, caption, src] = imageMatch;
          return (
            <figure key={idx} className="my-6 overflow-hidden rounded-lg border border-line bg-surface">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={src} alt={caption || "Editorial illustration"} className="max-h-[420px] w-full object-cover" />
              {caption ? (
                <figcaption className="border-t border-line bg-surface-2/40 px-3.5 py-2 font-mono text-[10.5px] text-muted">
                  {caption}
                </figcaption>
              ) : null}
            </figure>
          );
        }

        return (
          <p key={idx} className="text-pretty text-[15px] leading-[1.8] text-ink/85 dark:text-ink/90">
            {renderInline(block)}
          </p>
        );
      })}

      {/* Render any configured embeddedCharts that were not placed inline via {{chart:...}} */}
      {embeddedCharts
        .filter((c) => !renderedChartKeys.has(c.chartKey))
        .map((c) => (
          <figure key={c.chartKey} className="my-7">
            <EmbeddedMaldexChart chartKey={c.chartKey} title={c.title} caption={c.caption} height={255} />
          </figure>
        ))}

      {/* Render any tables that were not placed inline via {{table:N}} */}
      {allTables.map((tbl, tIdx) =>
        renderedTableIndices.has(tIdx) ? null : <DataTableFigure key={`tbl-${tIdx}`} table={tbl} />,
      )}
    </div>
  );
}
