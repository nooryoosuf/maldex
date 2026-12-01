"use client";

import { useState } from "react";
import { ChevronDown, ExternalLink, FileSpreadsheet, ShieldAlert } from "lucide-react";
import {
  AUDIT_BADGE_META,
  type AuditBadgeType,
  type InstitutionalMetricCardData,
  type MethodologyMeta,
} from "@/lib/data/institutional-layers";
import { cn } from "@/lib/cn";

export function AuditBadgePill({ type, compact = false }: { type: AuditBadgeType; compact?: boolean }) {
  const meta = AUDIT_BADGE_META[type];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-xs border px-1.5 py-0.5 font-mono text-[9px] font-medium uppercase tracking-[0.07em]",
        meta.className,
      )}
    >
      <span className={cn("h-1.5 w-1.5 rounded-full", meta.dotClass)} />
      {compact ? meta.shortLabel : meta.label}
    </span>
  );
}

export function SourceMethodologyDrawer({
  methodology,
  title = "Source & Methodology",
}: {
  methodology: MethodologyMeta;
  title?: string;
}) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border-t border-line/70 pt-2">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-2 text-left font-mono text-[9.5px] uppercase tracking-[0.07em] text-faint transition-colors hover:text-ink"
      >
        <span className="inline-flex items-center gap-1.5">
          <FileSpreadsheet className="h-3 w-3 text-accent" />
          {title} · {methodology.cadence}
        </span>
        <ChevronDown className={cn("h-3 w-3 transition-transform duration-200", open && "rotate-180 text-ink")} />
      </button>

      {open ? (
        <div className="mt-2 space-y-1.5 rounded-md border border-line bg-surface-2/55 p-2.5 text-[11px] leading-4 text-muted">
          <div className="flex flex-wrap items-center justify-between gap-1">
            <span className="font-medium text-ink">{methodology.ministryOrBody}</span>
            <span className="font-mono text-[9.5px] text-faint">As of {methodology.asOf}</span>
          </div>
          <p>
            <strong className="font-mono text-[9.5px] uppercase tracking-[0.06em] text-ink">Basis:</strong>{" "}
            {methodology.accountingBasis}
          </p>
          <p className="flex items-start gap-1.5 text-ink/85">
            <ShieldAlert className="mt-0.5 h-3 w-3 shrink-0 text-warning" />
            <span>{methodology.caveats}</span>
          </p>
          <div className="pt-0.5">
            <a
              href={methodology.sourceUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 font-mono text-[9.5px] font-medium text-accent hover:underline"
            >
              Official institutional portal <ExternalLink className="h-2.5 w-2.5" />
            </a>
          </div>
        </div>
      ) : null}
    </div>
  );
}

export function MetricCardWithAuditBadge({
  item,
  highlighted = false,
  onSelectInstitution,
}: {
  item: InstitutionalMetricCardData;
  highlighted?: boolean;
  onSelectInstitution?: (institution: string) => void;
}) {
  const toneClass =
    item.deltaTone === "positive"
      ? "text-positive"
      : item.deltaTone === "negative"
        ? "text-negative"
        : item.deltaTone === "warning"
          ? "text-warning"
          : "text-muted";

  return (
    <article
      className={cn(
        "flex flex-col justify-between rounded-lg border bg-surface p-3.5 transition-all",
        highlighted
          ? "border-accent/60 ring-1 ring-accent/25 shadow-sm"
          : "border-line hover:border-line-strong",
      )}
    >
      <div>
        <div className="flex flex-wrap items-center justify-between gap-1.5">
          <AuditBadgePill type={item.auditBadge} compact />
          <button
            type="button"
            onClick={() => onSelectInstitution?.(item.institution)}
            className="rounded-xs border border-line bg-surface-2/70 px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.07em] text-muted transition-colors hover:border-accent/40 hover:text-accent"
            title={`Filter terminal by ${item.institution}`}
          >
            {item.institution}
          </button>
        </div>

        <p className="mt-2.5 font-mono text-[10px] uppercase tracking-[0.08em] text-muted">{item.label}</p>
        <div className="mt-1 flex flex-wrap items-baseline justify-between gap-2">
          <p className="num font-mono text-[22px] font-semibold leading-none tracking-[-0.03em] text-ink">
            {item.value}
          </p>
        </div>
        {item.deltaLabel ? (
          <p className={cn("mt-1.5 num font-mono text-[10.5px] font-medium", toneClass)}>{item.deltaLabel}</p>
        ) : null}
        <p className="mt-1.5 text-[11.5px] leading-[1.45] text-muted">{item.sub}</p>
      </div>

      <div className="mt-3">
        <SourceMethodologyDrawer methodology={item.methodology} />
      </div>
    </article>
  );
}
