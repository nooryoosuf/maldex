"use client";

import Link from "next/link";
import { ArrowRight, ArrowUpRight, BookOpen, Clock, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { getArticleHref, getInsightHref, useEditorial } from "@/components/providers/editorial-provider";
import { INSIGHT_CONTENT_TYPE_META } from "@/lib/editorial/types";
import { formatDate } from "@/lib/format";

export function EditorialShowcase() {
  const { publicInsights, publicArticles, getCategoryById, getAuthorById } = useEditorial();

  const leadArticle = publicArticles.find((a) => a.featured) ?? publicArticles[0];
  const topInsights = publicInsights.slice(0, 3);

  if (!leadArticle && topInsights.length === 0) return null;

  return (
    <section aria-labelledby="editorial-showcase-heading" className="surface-panel overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-3.5">
        <div>
          <p className="mono-label mb-0.5 text-accent">Research & Observations</p>
          <h2 id="editorial-showcase-heading" className="text-base font-semibold tracking-[-0.015em] text-ink">
            Economic Insights & The Maldex Journal
          </h2>
        </div>
        <div className="flex flex-wrap items-center gap-3 text-xs">
          <Link href="/insights" className="inline-flex items-center gap-1 font-medium text-muted hover:text-ink">
            All Insights <ArrowUpRight className="h-3 w-3" />
          </Link>
          <Link href="/journal" className="inline-flex items-center gap-1 font-medium text-accent hover:underline">
            Economic Journal <ArrowUpRight className="h-3 w-3" />
          </Link>
        </div>
      </div>

      <div className="grid gap-px bg-line lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
        {/* Left: Featured Journal Essay */}
        {leadArticle ? (
          <div className="flex flex-col justify-between bg-surface p-5 sm:p-6">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <BookOpen className="h-3.5 w-3.5 text-accent" />
                <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.1em] text-accent">
                  Journal Lead · {getCategoryById(leadArticle.categoryId)?.name ?? "Analysis"}
                </span>
                <span className="h-3 w-px bg-line-strong" />
                <span className="inline-flex items-center gap-1 font-mono text-[10px] text-muted">
                  <Clock className="h-3 w-3" /> {leadArticle.readingTimeMinutes} min read
                </span>
              </div>

              <h3 className="mt-2.5 text-balance text-xl font-semibold leading-snug tracking-[-0.025em] text-ink sm:text-2xl">
                <Link href={getArticleHref(leadArticle)} className="hover:text-accent transition-colors">
                  {leadArticle.title}
                </Link>
              </h3>

              <p className="mt-2 text-pretty text-xs leading-6 text-muted sm:text-[13px]">
                {leadArticle.subtitle}
              </p>

              {leadArticle.keyFigures.length > 0 ? (
                <div className="mt-4 grid grid-cols-2 gap-2.5 border-t border-line/70 pt-3.5 sm:grid-cols-4">
                  {leadArticle.keyFigures.slice(0, 4).map((fig, idx) => (
                    <div key={idx}>
                      <p className="truncate font-mono text-[9px] uppercase tracking-[0.07em] text-faint">
                        {fig.label}
                      </p>
                      <p className="num mt-0.5 font-mono text-xs font-semibold text-ink">{fig.value}</p>
                    </div>
                  ))}
                </div>
              ) : null}
            </div>

            <div className="mt-5 flex items-center justify-between border-t border-line/70 pt-3 text-xs">
              <span className="text-muted">
                {getAuthorById(leadArticle.authorId)?.name} · {formatDate(leadArticle.publishedAt)}
              </span>
              <Link
                href={getArticleHref(leadArticle)}
                className="inline-flex items-center gap-1 font-semibold text-accent hover:underline"
              >
                Read essay <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        ) : null}

        {/* Right: Latest Economic Insights */}
        <div className="bg-surface divide-y divide-line/70">
          {topInsights.map((ins) => (
            <Link
              key={ins.id}
              href={getInsightHref(ins)}
              className="group block px-5 py-4 transition-colors hover:bg-surface-2/40"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Sparkles className="h-3 w-3 text-accent" />
                  <Badge variant={INSIGHT_CONTENT_TYPE_META[ins.contentType].badgeVariant}>
                    {INSIGHT_CONTENT_TYPE_META[ins.contentType].shortLabel}
                  </Badge>
                  <span className="font-mono text-[9.5px] uppercase tracking-[0.08em] text-faint">
                    {getCategoryById(ins.categoryId)?.name}
                  </span>
                </div>
                <span className="font-mono text-[10px] text-faint">{formatDate(ins.publishedAt)}</span>
              </div>
              <h4 className="mt-1.5 text-[13.5px] font-semibold leading-snug text-ink group-hover:text-accent transition-colors">
                {ins.title}
              </h4>
              <p className="mt-1 line-clamp-2 text-xs leading-5 text-muted">{ins.mainObservation}</p>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
