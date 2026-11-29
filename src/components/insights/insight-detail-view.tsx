"use client";

import { useMemo } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ExternalLink, History, Lightbulb, PenSquare, ShieldCheck } from "lucide-react";
import { PageContainer } from "@/components/ui/page-container";
import { Badge } from "@/components/ui/badge";
import { DataBadge } from "@/components/ui/data-badge";
import { EmptyState } from "@/components/ui/empty-state";
import { EmbeddedMaldexChart } from "@/components/editorial/embedded-chart";
import { EditorialRichBody } from "@/components/editorial/rich-content";
import { getInsightHref, useEditorial } from "@/components/providers/editorial-provider";
import { SEED_INSIGHTS } from "@/lib/editorial/seed";
import { INSIGHT_CONTENT_TYPE_META } from "@/lib/editorial/types";
import { formatDate } from "@/lib/format";
import { cn } from "@/lib/cn";

export function InsightDetailView({ slug }: { slug: string }) {
  const { state, publicInsights, getCategoryById, getTagById, getAuthorById, getSourceById } = useEditorial();

  const insight = useMemo(() => {
    const bySlug = state.insights.find((item) => item.slug === slug);
    if (bySlug) return bySlug;
    const seedMatch = SEED_INSIGHTS.find((s) => s.slug === slug);
    return seedMatch ? state.insights.find((item) => item.id === seedMatch.id) ?? null : null;
  }, [state.insights, slug]);

  const related = useMemo(() => {
    if (!insight) return [];
    return publicInsights
      .filter((item) => item.id !== insight.id)
      .sort((a, b) => {
        const aScore = (a.categoryId === insight.categoryId ? 2 : 0) + a.tagIds.filter((t) => insight.tagIds.includes(t)).length;
        const bScore = (b.categoryId === insight.categoryId ? 2 : 0) + b.tagIds.filter((t) => insight.tagIds.includes(t)).length;
        return bScore - aScore || b.publishedAt.localeCompare(a.publishedAt);
      })
      .slice(0, 3);
  }, [insight, publicInsights]);

  if (!insight) {
    return (
      <PageContainer className="py-12">
        <div className="surface-panel">
          <EmptyState
            title="Insight not found"
            description="This insight may have been moved or is not yet published."
            action={
              <Link href="/insights" className="text-xs font-medium text-accent hover:underline">
                ← Back to Economic Insights
              </Link>
            }
          />
        </div>
      </PageContainer>
    );
  }

  const typeMeta = INSIGHT_CONTENT_TYPE_META[insight.contentType];
  const category = getCategoryById(insight.categoryId);
  const author = getAuthorById(insight.authorId);
  const sources = insight.sourceIds.map((id) => getSourceById(id)).filter(Boolean);

  return (
    <PageContainer>
      <div className="flex flex-wrap items-center justify-between gap-2 pt-5">
        <Link
          href="/insights"
          className="inline-flex items-center gap-1.5 text-xs text-muted transition-colors hover:text-ink"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Economic Insights
        </Link>
        {insight.status !== "published" ? (
          <Badge variant="warning">{insight.status.toUpperCase()} PREVIEW</Badge>
        ) : null}
      </div>

      {/* Editorial Header */}
      <header className="mt-5 border-b border-line pb-6">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant={typeMeta.badgeVariant}>{typeMeta.label}</Badge>
          {category ? (
            <span className="font-mono text-[10.5px] uppercase tracking-[0.09em] text-accent">
              {category.name}
            </span>
          ) : null}
          <span className="h-3 w-px bg-line-strong" />
          <time dateTime={insight.publishedAt} className="font-mono text-[11px] text-muted">
            {formatDate(insight.publishedAt, "long")}
          </time>
          <span className="h-3 w-px bg-line-strong" />
          <DataBadge status="official-reported" label="Verified Data" />
        </div>

        <h1 className="mt-3.5 max-w-4xl text-balance text-3xl font-semibold leading-[1.12] tracking-[-0.035em] text-ink md:text-4xl">
          {insight.title}
        </h1>

        <p className="mt-3 max-w-3xl text-pretty text-base leading-7 text-muted">
          {insight.shortDescription}
        </p>

        {author ? (
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="flex h-7 w-7 items-center justify-center rounded-full border border-line bg-surface-2 font-mono text-[10px] font-semibold text-ink">
                {author.monogram}
              </span>
              <div className="text-xs">
                <span className="font-medium text-ink">{author.name}</span>
                <span className="text-muted"> · {author.role}</span>
              </div>
            </div>
            <Link
              href={`/admin?editInsight=${encodeURIComponent(insight.id)}`}
              className="inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-[0.08em] text-faint transition-colors hover:text-ink"
            >
              <PenSquare className="h-3 w-3" /> Edit in Studio
            </Link>
          </div>
        ) : null}
      </header>

      {/* Main Finding & Key Figures */}
      <div className="mt-7 grid gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <div className="space-y-6">
          {/* Core Observation Banner */}
          <section className="rounded-lg border border-accent/25 bg-accent-soft/45 p-5">
            <p className="mono-label text-accent">Main Observation</p>
            <p className="mt-1.5 text-[15.5px] font-medium leading-7 text-ink">
              {insight.mainObservation}
            </p>
          </section>

          {/* Cover Image if uploaded */}
          {insight.coverImage ? (
            <figure className="overflow-hidden rounded-lg border border-line bg-surface">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={insight.coverImage} alt={insight.title} className="max-h-[380px] w-full object-cover" />
            </figure>
          ) : null}

          {/* Embedded Interactive Maldex Chart */}
          {insight.chartKey ? (
            <EmbeddedMaldexChart
              chartKey={insight.chartKey}
              annotation={insight.chartAnnotation}
              height={285}
            />
          ) : null}

          {/* Why This Matters */}
          <section className="surface-panel p-5">
            <div className="flex items-center gap-2">
              <Lightbulb className="h-4 w-4 text-accent" />
              <h2 className="text-sm font-semibold tracking-[-0.01em] text-ink">Why this matters</h2>
            </div>
            <p className="mt-2 text-[14.5px] leading-7 text-ink/85">{insight.whyItMatters}</p>
          </section>

          {/* Historical Comparison */}
          {insight.historicalComparison ? (
            <section className="rounded-lg border border-line bg-surface-2/40 p-5">
              <div className="flex items-center gap-2">
                <History className="h-4 w-4 text-muted" />
                <h2 className="text-sm font-semibold tracking-[-0.01em] text-ink">Historical comparison</h2>
              </div>
              <p className="mt-2 text-sm leading-6 text-muted">{insight.historicalComparison}</p>
            </section>
          ) : null}

          {/* Detailed Narrative Body */}
          {insight.body ? (
            <section className="pt-2">
              <EditorialRichBody body={insight.body} />
            </section>
          ) : null}
        </div>

        {/* Right Sidebar: Key Figures, Sources & Tags */}
        <aside className="space-y-5">
          {insight.keyStats.length > 0 ? (
            <section className="surface-panel overflow-hidden">
              <div className="border-b border-line px-4 py-3">
                <p className="mono-label">Key Statistics</p>
                <h2 className="mt-0.5 text-sm font-semibold text-ink">Supporting Figures</h2>
              </div>
              <div className="divide-y divide-line/70">
                {insight.keyStats.map((stat, idx) => (
                  <div key={idx} className="px-4 py-3">
                    <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-muted">{stat.label}</p>
                    <p className="num mt-1 font-mono text-xl font-semibold tracking-[-0.025em] text-ink">
                      {stat.value}
                    </p>
                    {stat.delta || stat.context ? (
                      <p
                        className={cn(
                          "mt-0.5 font-mono text-[10.5px]",
                          stat.positive ? "text-positive" : "text-faint",
                        )}
                      >
                        {stat.delta ?? stat.context}
                      </p>
                    ) : null}
                  </div>
                ))}
              </div>
            </section>
          ) : null}

          <section className="surface-panel overflow-hidden">
            <div className="border-b border-line px-4 py-3">
              <div className="flex items-center gap-1.5">
                <ShieldCheck className="h-3.5 w-3.5 text-accent" />
                <p className="mono-label">Data Provenance</p>
              </div>
              <h2 className="mt-0.5 text-sm font-semibold text-ink">Sources & References</h2>
            </div>
            <div className="divide-y divide-line/70">
              {sources.map((src) =>
                src ? (
                  <div key={src.id} className="px-4 py-3 text-xs">
                    <p className="font-medium text-ink">{src.title}</p>
                    <p className="mt-0.5 font-mono text-[10px] text-muted">{src.organisation}</p>
                    {src.note ? <p className="mt-1 text-[11px] leading-4 text-faint">{src.note}</p> : null}
                    <a
                      href={src.url}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-2 inline-flex items-center gap-1 font-mono text-[10px] font-medium text-accent hover:underline"
                    >
                      Open official source <ExternalLink className="h-2.5 w-2.5" />
                    </a>
                  </div>
                ) : null,
              )}
            </div>
          </section>

          {insight.tagIds.length > 0 ? (
            <section className="surface-panel p-4">
              <p className="mono-label mb-2">Topics</p>
              <div className="flex flex-wrap gap-1.5">
                {insight.tagIds.map((tid) => {
                  const tag = getTagById(tid);
                  if (!tag) return null;
                  return (
                    <Badge key={tid} variant="outline" className="normal-case">
                      #{tag.name}
                    </Badge>
                  );
                })}
              </div>
            </section>
          ) : null}
        </aside>
      </div>

      {/* Related Insights */}
      {related.length > 0 ? (
        <section className="mt-12 border-t border-line pt-8">
          <div className="mb-4 flex items-end justify-between">
            <div>
              <p className="mono-label mb-1">Continue Exploring</p>
              <h2 className="text-lg font-semibold tracking-[-0.015em] text-ink">Related Economic Insights</h2>
            </div>
            <Link href="/insights" className="inline-flex items-center gap-1 text-xs font-medium text-accent hover:underline">
              All insights <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            {related.map((item) => (
              <Link
                key={item.id}
                href={getInsightHref(item)}
                className="surface-interactive flex flex-col justify-between p-4"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <Badge variant={INSIGHT_CONTENT_TYPE_META[item.contentType].badgeVariant}>
                      {INSIGHT_CONTENT_TYPE_META[item.contentType].shortLabel}
                    </Badge>
                    <span className="font-mono text-[10px] text-faint">{formatDate(item.publishedAt)}</span>
                  </div>
                  <h3 className="mt-2.5 text-sm font-semibold leading-snug text-ink">{item.title}</h3>
                  <p className="mt-1.5 line-clamp-2 text-xs leading-5 text-muted">{item.shortDescription}</p>
                </div>
                {item.keyStats[0] ? (
                  <div className="mt-3 border-t border-line/60 pt-2.5 flex items-baseline justify-between">
                    <span className="font-mono text-[9.5px] text-faint">{item.keyStats[0].label}</span>
                    <span className="num font-mono text-xs font-semibold text-ink">{item.keyStats[0].value}</span>
                  </div>
                ) : null}
              </Link>
            ))}
          </div>
        </section>
      ) : null}
    </PageContainer>
  );
}
