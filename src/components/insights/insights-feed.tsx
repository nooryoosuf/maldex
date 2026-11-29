"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Calendar, Search, SlidersHorizontal, Sparkles, Tag, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { SegmentedControl } from "@/components/ui/segmented";
import { EmptyState } from "@/components/ui/empty-state";
import { Button } from "@/components/ui/button";
import { EmbeddedMaldexChart } from "@/components/editorial/embedded-chart";
import { getInsightHref, useEditorial } from "@/components/providers/editorial-provider";
import { INSIGHT_CONTENT_TYPE_META, type InsightContentType } from "@/lib/editorial/types";
import { formatDate } from "@/lib/format";
import { cn } from "@/lib/cn";

const TYPE_OPTIONS: { value: "all" | InsightContentType; label: string }[] = [
  { value: "all", label: "All Insights" },
  { value: "daily", label: "Daily Insight" },
  { value: "weekly", label: "Weekly Insight" },
  { value: "spotlight", label: "Data Spotlight" },
  { value: "explainer", label: "Economic Explained" },
];

export function InsightsFeed() {
  const { publicInsights, state, getCategoryById, getTagById, getAuthorById } = useEditorial();
  const [contentType, setContentType] = useState<"all" | InsightContentType>("all");
  const [categoryId, setCategoryId] = useState("all");
  const [tagId, setTagId] = useState("all");
  const [monthFilter, setMonthFilter] = useState("all");
  const [query, setQuery] = useState("");

  const availableCategories = useMemo(
    () => state.categories.filter((c) => c.section === "insights" || c.section === "both"),
    [state.categories],
  );

  const availableMonths = useMemo(() => {
    const months = Array.from(new Set(publicInsights.map((i) => i.publishedAt.slice(0, 7))))
      .filter(Boolean)
      .sort()
      .reverse();
    return months;
  }, [publicInsights]);

  const featuredInsight = useMemo(
    () => publicInsights.find((i) => i.featured) ?? publicInsights[0] ?? null,
    [publicInsights],
  );

  const hasActiveFilters =
    contentType !== "all" || categoryId !== "all" || tagId !== "all" || monthFilter !== "all" || query.trim() !== "";

  const filteredInsights = useMemo(() => {
    const q = query.trim().toLowerCase();
    return publicInsights.filter((item) => {
      if (contentType !== "all" && item.contentType !== contentType) return false;
      if (categoryId !== "all" && item.categoryId !== categoryId) return false;
      if (tagId !== "all" && !item.tagIds.includes(tagId)) return false;
      if (monthFilter !== "all" && !item.publishedAt.startsWith(monthFilter)) return false;
      if (q) {
        const cat = getCategoryById(item.categoryId)?.name ?? "";
        const tags = item.tagIds.map((t) => getTagById(t)?.name ?? "").join(" ");
        const haystack = `${item.title} ${item.shortDescription} ${item.mainObservation} ${cat} ${tags}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [publicInsights, contentType, categoryId, tagId, monthFilter, query, getCategoryById, getTagById]);

  const listItems = useMemo(() => {
    if (hasActiveFilters) return filteredInsights;
    return filteredInsights.filter((item) => item.id !== featuredInsight?.id);
  }, [filteredInsights, featuredInsight, hasActiveFilters]);

  const clearFilters = () => {
    setContentType("all");
    setCategoryId("all");
    setTagId("all");
    setMonthFilter("all");
    setQuery("");
  };

  return (
    <div className="space-y-8">
      {/* Featured Insight Lead Showcase (shown when unfiltered) */}
      {!hasActiveFilters && featuredInsight ? (
        <section aria-labelledby="featured-insight-heading" className="surface-panel overflow-hidden">
          <div className="border-b border-line bg-surface-2/40 px-5 py-2.5 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Sparkles className="h-3.5 w-3.5 text-accent" />
              <span className="mono-label text-accent">Featured Insight</span>
              <span className="h-3 w-px bg-line-strong" />
              <Badge variant={INSIGHT_CONTENT_TYPE_META[featuredInsight.contentType].badgeVariant}>
                {INSIGHT_CONTENT_TYPE_META[featuredInsight.contentType].label}
              </Badge>
            </div>
            <span className="font-mono text-[10.5px] text-muted">
              {formatDate(featuredInsight.publishedAt, "long")}
            </span>
          </div>

          <div className="grid gap-6 p-5 sm:p-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:items-center">
            <div className="flex flex-col justify-between">
              <div>
                <div className="flex flex-wrap items-center gap-2 text-xs text-muted">
                  <span className="font-mono text-[10px] uppercase tracking-[0.09em] text-accent">
                    {getCategoryById(featuredInsight.categoryId)?.name ?? "Economy"}
                  </span>
                  {getAuthorById(featuredInsight.authorId) ? (
                    <>
                      <span>·</span>
                      <span>{getAuthorById(featuredInsight.authorId)!.name}</span>
                    </>
                  ) : null}
                </div>

                <h2
                  id="featured-insight-heading"
                  className="mt-2 text-balance text-2xl font-semibold leading-tight tracking-[-0.03em] text-ink sm:text-[27px]"
                >
                  <Link href={getInsightHref(featuredInsight)} className="hover:text-accent transition-colors">
                    {featuredInsight.title}
                  </Link>
                </h2>

                <p className="mt-2.5 text-sm leading-6 text-muted">
                  {featuredInsight.shortDescription}
                </p>

                {/* Main Finding Callout */}
                <div className="mt-4 border-l-2 border-accent bg-surface-2/50 py-2.5 pl-3.5 pr-3 text-xs leading-5 text-ink">
                  <span className="mono-label block text-[9px] text-accent mb-0.5">Key Observation</span>
                  {featuredInsight.mainObservation}
                </div>

                {/* Key Statistics Row */}
                {featuredInsight.keyStats.length > 0 ? (
                  <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                    {featuredInsight.keyStats.slice(0, 4).map((stat, idx) => (
                      <div key={idx} className="rounded-md border border-line bg-surface px-3 py-2">
                        <p className="truncate font-mono text-[9px] uppercase tracking-[0.07em] text-faint">
                          {stat.label}
                        </p>
                        <p className="num mt-0.5 font-mono text-sm font-semibold text-ink">{stat.value}</p>
                        {stat.delta || stat.context ? (
                          <p
                            className={cn(
                              "mt-0.5 truncate font-mono text-[9px]",
                              stat.positive ? "text-positive" : "text-muted",
                            )}
                          >
                            {stat.delta ?? stat.context}
                          </p>
                        ) : null}
                      </div>
                    ))}
                  </div>
                ) : null}
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-line/70 pt-3.5">
                <div className="flex flex-wrap gap-1.5">
                  {featuredInsight.tagIds.map((tid) => {
                    const tag = getTagById(tid);
                    if (!tag) return null;
                    return (
                      <button
                        key={tid}
                        type="button"
                        onClick={() => setTagId(tid)}
                        className="rounded-xs border border-line bg-surface-2/60 px-2 py-0.5 font-mono text-[9.5px] text-muted transition-colors hover:border-line-strong hover:text-ink"
                      >
                        #{tag.name}
                      </button>
                    );
                  })}
                </div>
                <Link
                  href={getInsightHref(featuredInsight)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-accent hover:underline"
                >
                  Read full insight <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>

            <div>
              {featuredInsight.coverImage ? (
                <div className="overflow-hidden rounded-lg border border-line bg-surface-2">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={featuredInsight.coverImage}
                    alt={featuredInsight.title}
                    className="h-[270px] w-full object-cover"
                  />
                </div>
              ) : featuredInsight.chartKey ? (
                <EmbeddedMaldexChart
                  chartKey={featuredInsight.chartKey}
                  annotation={featuredInsight.chartAnnotation}
                  height={230}
                  compact
                />
              ) : null}
            </div>
          </div>
        </section>
      ) : null}

      {/* Filter, Search & Date-Archive Bar */}
      <section aria-label="Filter insights" className="surface-panel p-3.5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="overflow-x-auto no-scrollbar">
            <SegmentedControl
              options={TYPE_OPTIONS}
              value={contentType}
              onChange={(v) => setContentType(v as "all" | InsightContentType)}
              ariaLabel="Filter by insight format"
              size="sm"
            />
          </div>

          <div className="relative flex w-full items-center sm:w-64">
            <Search className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-faint" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search observations, figures…"
              aria-label="Search economic insights"
              className="h-8 w-full rounded-md border border-line bg-surface pl-8 pr-7 text-xs text-ink placeholder:text-faint focus:border-line-strong focus:outline-none focus:ring-2 focus:ring-accent/15 [&::-webkit-search-cancel-button]:hidden"
            />
            {query ? (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Clear search"
                className="absolute right-1.5 inline-flex h-5 w-5 items-center justify-center text-faint hover:text-ink"
              >
                <X className="h-3 w-3" />
              </button>
            ) : null}
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-line/60 pt-3">
          <div className="flex flex-wrap items-center gap-2">
            <SlidersHorizontal className="hidden h-3.5 w-3.5 text-faint sm:inline" />
            <select
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              aria-label="Filter by category"
              className="h-7 rounded-md border border-line bg-surface px-2.5 text-[11.5px] text-ink focus:border-line-strong focus:outline-none"
            >
              <option value="all">All categories</option>
              {availableCategories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>

            <div className="inline-flex items-center gap-1">
              <Tag className="hidden h-3 w-3 text-faint sm:inline" />
              <select
                value={tagId}
                onChange={(e) => setTagId(e.target.value)}
                aria-label="Filter by topic tag"
                className="h-7 rounded-md border border-line bg-surface px-2.5 text-[11.5px] text-ink focus:border-line-strong focus:outline-none"
              >
                <option value="all">All topics</option>
                {state.tags.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="inline-flex items-center gap-1">
              <Calendar className="hidden h-3 w-3 text-faint sm:inline" />
              <select
                value={monthFilter}
                onChange={(e) => setMonthFilter(e.target.value)}
                aria-label="Browse by publication month"
                className="h-7 rounded-md border border-line bg-surface px-2.5 font-mono text-[11px] text-ink focus:border-line-strong focus:outline-none"
              >
                <option value="all">All dates</option>
                {availableMonths.map((m) => (
                  <option key={m} value={m}>
                    {formatDate(`${m}-01`, "month")}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="font-mono text-[10px] text-faint">
              {filteredInsights.length} insight{filteredInsights.length === 1 ? "" : "s"}
            </span>
            {hasActiveFilters ? (
              <Button size="sm" variant="ghost" onClick={clearFilters} className="h-7 px-2 text-[11px]">
                <X className="h-3 w-3" /> Reset filters
              </Button>
            ) : null}
          </div>
        </div>
      </section>

      {/* Editorial Stream of Insights */}
      {filteredInsights.length === 0 ? (
        <div className="surface-panel">
          <EmptyState
            icon={<Sparkles className="h-4 w-4" />}
            title="No insights match your current filters"
            description="Try clearing the search query or selecting another category or date period."
            action={
              <Button size="sm" variant="outline" onClick={clearFilters}>
                Show all insights
              </Button>
            }
          />
        </div>
      ) : (
        <section aria-label="Insights stream">
          <div className="mb-3 flex items-center justify-between border-b border-line pb-2">
            <p className="mono-label">
              {hasActiveFilters ? "Filtered Observations" : "Recent Insights & Briefings"}
            </p>
            <span className="font-mono text-[10px] text-faint">Verified data · Traceable sources</span>
          </div>

          <div className="divide-y divide-line border-b border-line">
            {(listItems.length > 0 ? listItems : filteredInsights).map((insight) => {
              const typeMeta = INSIGHT_CONTENT_TYPE_META[insight.contentType];
              const category = getCategoryById(insight.categoryId);
              const primaryStat = insight.keyStats[0];

              return (
                <article
                  key={insight.id}
                  className="group grid gap-4 py-6 transition-colors md:grid-cols-[150px_minmax(0,1fr)_210px] md:items-start"
                >
                  {/* Date & Format Column */}
                  <div className="flex flex-wrap items-center gap-2 md:flex-col md:items-start md:gap-1.5">
                    <time
                      dateTime={insight.publishedAt}
                      className="num font-mono text-xs font-medium text-muted"
                    >
                      {formatDate(insight.publishedAt)}
                    </time>
                    <Badge variant={typeMeta.badgeVariant}>{typeMeta.label}</Badge>
                    {category ? (
                      <span className="font-mono text-[9.5px] uppercase tracking-[0.08em] text-faint">
                        {category.name}
                      </span>
                    ) : null}
                  </div>

                  {/* Editorial Narrative Column */}
                  <div className="min-w-0">
                    <h3 className="text-balance text-lg font-semibold leading-snug tracking-[-0.02em] text-ink transition-colors group-hover:text-accent">
                      <Link href={getInsightHref(insight)}>{insight.title}</Link>
                    </h3>
                    <p className="mt-1.5 text-xs leading-5 text-muted">{insight.shortDescription}</p>
                    <p className="mt-2.5 text-[12.5px] leading-5 text-ink/85">
                      <strong className="font-medium text-ink">Finding:</strong> {insight.mainObservation}
                    </p>
                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      {insight.tagIds.map((tid) => {
                        const tag = getTagById(tid);
                        if (!tag) return null;
                        return (
                          <button
                            key={tid}
                            type="button"
                            onClick={() => setTagId(tid)}
                            className="font-mono text-[10px] text-faint transition-colors hover:text-accent"
                          >
                            #{tag.name}
                          </button>
                        );
                      })}
                      <Link
                        href={getInsightHref(insight)}
                        className="ml-auto inline-flex items-center gap-1 text-xs font-medium text-accent hover:underline md:ml-2"
                      >
                        Explore chart & context <ArrowRight className="h-3 w-3" />
                      </Link>
                    </div>
                  </div>

                  {/* Highlight Figure Box */}
                  {primaryStat ? (
                    <Link
                      href={getInsightHref(insight)}
                      className="flex flex-col justify-between rounded-lg border border-line bg-surface p-3.5 transition-colors group-hover:border-line-strong"
                    >
                      <span className="font-mono text-[9.5px] uppercase tracking-[0.08em] text-faint">
                        {primaryStat.label}
                      </span>
                      <span className="num mt-1.5 font-mono text-xl font-semibold tracking-[-0.025em] text-ink">
                        {primaryStat.value}
                      </span>
                      {primaryStat.delta || primaryStat.context ? (
                        <span
                          className={cn(
                            "mt-1 font-mono text-[10px]",
                            primaryStat.positive ? "text-positive" : "text-muted",
                          )}
                        >
                          {primaryStat.delta ?? primaryStat.context}
                        </span>
                      ) : null}
                    </Link>
                  ) : null}
                </article>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
