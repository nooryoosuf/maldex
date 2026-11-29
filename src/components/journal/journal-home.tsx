"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, BookOpen, Clock, FileSpreadsheet, Search, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { Button } from "@/components/ui/button";
import { EmbeddedMaldexChart } from "@/components/editorial/embedded-chart";
import { getArticleHref, useEditorial } from "@/components/providers/editorial-provider";
import { formatDate } from "@/lib/format";
import { cn } from "@/lib/cn";

export function JournalHome() {
  const { publicArticles, state, getCategoryById, getTagById, getAuthorById } = useEditorial();
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedTag, setSelectedTag] = useState("all");
  const [query, setQuery] = useState("");

  const categories = useMemo(
    () => state.categories.filter((c) => c.section === "journal" || c.section === "both"),
    [state.categories],
  );

  const leadArticle = useMemo(
    () => publicArticles.find((a) => a.featured) ?? publicArticles[0] ?? null,
    [publicArticles],
  );

  const editorsPicks = useMemo(
    () => publicArticles.filter((a) => a.editorsPick).slice(0, 4),
    [publicArticles],
  );

  const monthlyReports = useMemo(
    () =>
      publicArticles.filter(
        (a) => a.isMonthlyReport || a.categoryId === "cat-reports-research",
      ),
    [publicArticles],
  );

  const isFiltered = selectedCategory !== "all" || selectedTag !== "all" || query.trim() !== "";

  const filteredArticles = useMemo(() => {
    const q = query.trim().toLowerCase();
    return publicArticles.filter((art) => {
      if (selectedCategory !== "all" && art.categoryId !== selectedCategory) return false;
      if (selectedTag !== "all" && !art.tagIds.includes(selectedTag)) return false;
      if (q) {
        const cat = getCategoryById(art.categoryId)?.name ?? "";
        const author = getAuthorById(art.authorId)?.name ?? "";
        const haystack = `${art.title} ${art.subtitle} ${cat} ${author}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [publicArticles, selectedCategory, selectedTag, query, getCategoryById, getAuthorById]);

  const streamArticles = useMemo(() => {
    if (isFiltered) return filteredArticles;
    return filteredArticles.filter((a) => a.id !== leadArticle?.id);
  }, [filteredArticles, leadArticle, isFiltered]);

  const clearFilters = () => {
    setSelectedCategory("all");
    setSelectedTag("all");
    setQuery("");
  };

  return (
    <div className="space-y-10">
      {/* Editorial Category Strip & Search */}
      <div className="flex flex-col gap-3 border-b border-line pb-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="no-scrollbar flex items-center gap-1 overflow-x-auto">
          <button
            type="button"
            onClick={() => setSelectedCategory("all")}
            className={cn(
              "shrink-0 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors",
              selectedCategory === "all"
                ? "bg-ink text-bg"
                : "text-muted hover:bg-surface-2 hover:text-ink",
            )}
          >
            All Desks
          </button>
          {categories.map((cat) => {
            const active = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.id)}
                className={cn(
                  "shrink-0 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors",
                  active
                    ? "bg-ink text-bg"
                    : "text-muted hover:bg-surface-2 hover:text-ink",
                )}
              >
                {cat.name}
              </button>
            );
          })}
        </div>

        <div className="relative flex w-full shrink-0 items-center lg:w-64">
          <Search className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-faint" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search essays & reports…"
            aria-label="Search Economic Journal"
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

      {/* Prominent Featured Lead Essay (Unfiltered View) */}
      {!isFiltered && leadArticle ? (
        <section aria-labelledby="journal-lead-heading" className="border-b border-line pb-10">
          <div className="grid gap-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:items-center">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-accent">
                  Lead Essay · {getCategoryById(leadArticle.categoryId)?.name ?? "Analysis"}
                </span>
                <span className="h-3 w-px bg-line-strong" />
                <span className="inline-flex items-center gap-1 font-mono text-[10.5px] text-muted">
                  <Clock className="h-3 w-3" /> {leadArticle.readingTimeMinutes} min read
                </span>
              </div>

              <h2
                id="journal-lead-heading"
                className="mt-3 text-balance text-[28px] font-semibold leading-[1.12] tracking-[-0.035em] text-ink sm:text-3xl md:text-[34px]"
              >
                <Link href={getArticleHref(leadArticle)} className="transition-colors hover:text-accent">
                  {leadArticle.title}
                </Link>
              </h2>

              <p className="mt-3 text-pretty text-[15px] leading-7 text-muted">
                {leadArticle.subtitle}
              </p>

              {/* Key Figures Strip */}
              {leadArticle.keyFigures.length > 0 ? (
                <div className="mt-5 grid grid-cols-2 gap-3 border-y border-line py-3.5 sm:grid-cols-4">
                  {leadArticle.keyFigures.slice(0, 4).map((fig, idx) => (
                    <div key={idx}>
                      <p className="truncate font-mono text-[9px] uppercase tracking-[0.08em] text-faint">
                        {fig.label}
                      </p>
                      <p className="num mt-0.5 font-mono text-sm font-semibold text-ink">{fig.value}</p>
                    </div>
                  ))}
                </div>
              ) : null}

              <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                <div className="text-xs text-muted">
                  <span className="font-medium text-ink">
                    {getAuthorById(leadArticle.authorId)?.name ?? "Maldex Editorial"}
                  </span>{" "}
                  · <time dateTime={leadArticle.publishedAt}>{formatDate(leadArticle.publishedAt, "long")}</time>
                </div>
                <Link
                  href={getArticleHref(leadArticle)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-accent hover:underline"
                >
                  Read essay <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>

            <div>
              {leadArticle.coverImage ? (
                <figure className="overflow-hidden rounded-lg border border-line bg-surface">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={leadArticle.coverImage}
                    alt={leadArticle.title}
                    className="h-[300px] w-full object-cover"
                  />
                  {leadArticle.coverCaption ? (
                    <figcaption className="border-t border-line bg-surface-2/40 px-3 py-1.5 font-mono text-[10px] text-muted">
                      {leadArticle.coverCaption}
                    </figcaption>
                  ) : null}
                </figure>
              ) : leadArticle.embeddedCharts[0] ? (
                <EmbeddedMaldexChart
                  chartKey={leadArticle.embeddedCharts[0].chartKey}
                  title={leadArticle.embeddedCharts[0].title}
                  annotation={leadArticle.embeddedCharts[0].caption}
                  height={245}
                  compact
                />
              ) : null}
            </div>
          </div>
        </section>
      ) : null}

      {/* Main Two-Column Publication Layout */}
      <div className="grid gap-10 lg:grid-cols-[minmax(0,1.55fr)_320px]">
        {/* Left Column: Latest Publications & Analysis */}
        <div>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-line pb-2.5">
            <p className="mono-label">
              {isFiltered
                ? `Showing ${filteredArticles.length} publication${filteredArticles.length === 1 ? "" : "s"}`
                : "Latest Publications & Economic Analysis"}
            </p>
            {isFiltered ? (
              <Button size="sm" variant="ghost" onClick={clearFilters} className="h-6 px-2 text-[11px]">
                <X className="h-3 w-3" /> Clear filters
              </Button>
            ) : null}
          </div>

          {filteredArticles.length === 0 ? (
            <div className="surface-panel">
              <EmptyState
                icon={<BookOpen className="h-4 w-4" />}
                title="No journal articles match these filters"
                description="Select All Desks or clear your search query to browse all published research."
                action={
                  <Button size="sm" variant="outline" onClick={clearFilters}>
                    Reset filters
                  </Button>
                }
              />
            </div>
          ) : (
            <div className="divide-y divide-line">
              {(streamArticles.length > 0 ? streamArticles : filteredArticles).map((article) => {
                const cat = getCategoryById(article.categoryId);
                const author = getAuthorById(article.authorId);
                return (
                  <article key={article.id} className="group py-6 first:pt-2">
                    <div className="flex flex-wrap items-center gap-2 text-[11px] text-muted">
                      <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.09em] text-accent">
                        {cat?.name ?? "Journal"}
                      </span>
                      {article.isMonthlyReport ? <Badge variant="outline">Monthly Briefing</Badge> : null}
                      <span>·</span>
                      <time dateTime={article.publishedAt} className="font-mono text-[10.5px]">
                        {formatDate(article.publishedAt)}
                      </time>
                      <span>·</span>
                      <span className="font-mono text-[10.5px] text-faint">
                        {article.readingTimeMinutes} min read
                      </span>
                    </div>

                    <h3 className="mt-2 text-balance text-xl font-semibold leading-snug tracking-[-0.025em] text-ink transition-colors group-hover:text-accent">
                      <Link href={getArticleHref(article)}>{article.title}</Link>
                    </h3>

                    <p className="mt-2 text-pretty text-[13.5px] leading-6 text-muted">
                      {article.subtitle}
                    </p>

                    {article.keyFigures.length > 0 ? (
                      <div className="mt-3.5 flex flex-wrap gap-x-5 gap-y-1.5 border-l-2 border-line-strong pl-3">
                        {article.keyFigures.slice(0, 3).map((fig, idx) => (
                          <div key={idx} className="text-xs">
                            <span className="font-mono text-[9.5px] uppercase tracking-[0.06em] text-faint">
                              {fig.label}:{" "}
                            </span>
                            <span className="num font-mono font-semibold text-ink">{fig.value}</span>
                          </div>
                        ))}
                      </div>
                    ) : null}

                    <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs text-muted">
                        By <strong className="font-medium text-ink">{author?.name ?? "Maldex Editorial"}</strong>
                      </span>
                      <Link
                        href={getArticleHref(article)}
                        className="inline-flex items-center gap-1 text-xs font-medium text-accent hover:underline"
                      >
                        Read article <ArrowRight className="h-3 w-3" />
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>

        {/* Right Editorial Rail: Editor's Picks, Monthly Reports & Topics */}
        <aside className="space-y-8 lg:border-l lg:border-line lg:pl-7">
          {/* Editor's Picks */}
          {editorsPicks.length > 0 ? (
            <section aria-labelledby="editors-picks-heading">
              <p className="mono-label mb-3 text-ink" id="editors-picks-heading">
                Editor’s Picks
              </p>
              <div className="divide-y divide-line/70 border-t border-line">
                {editorsPicks.map((pick, idx) => (
                  <Link
                    key={pick.id}
                    href={getArticleHref(pick)}
                    className="group grid grid-cols-[24px_1fr] gap-2.5 py-3.5"
                  >
                    <span className="pt-0.5 font-mono text-[10.5px] font-semibold text-accent">
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                    <div className="min-w-0">
                      <p className="text-[13px] font-semibold leading-snug text-ink transition-colors group-hover:text-accent">
                        {pick.title}
                      </p>
                      <p className="mt-1 font-mono text-[9.5px] uppercase tracking-[0.07em] text-faint">
                        {getCategoryById(pick.categoryId)?.name} · {pick.readingTimeMinutes} min
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          ) : null}

          {/* Monthly Reports & Briefings */}
          {monthlyReports.length > 0 ? (
            <section aria-labelledby="monthly-reports-heading" className="rounded-lg border border-line bg-surface p-4">
              <div className="flex items-center gap-2">
                <FileSpreadsheet className="h-3.5 w-3.5 text-accent" />
                <p className="mono-label" id="monthly-reports-heading">
                  Reports & Briefings
                </p>
              </div>
              <div className="mt-3 divide-y divide-line/70">
                {monthlyReports.map((rep) => (
                  <Link key={rep.id} href={getArticleHref(rep)} className="group block py-2.5 first:pt-0 last:pb-0">
                    <span className="font-mono text-[9.5px] uppercase tracking-[0.08em] text-accent">
                      {rep.reportPeriod ?? formatDate(rep.publishedAt, "month")}
                    </span>
                    <p className="mt-0.5 text-xs font-semibold leading-snug text-ink group-hover:text-accent">
                      {rep.title}
                    </p>
                  </Link>
                ))}
              </div>
            </section>
          ) : null}

          {/* Browse by Desk Description */}
          <section>
            <p className="mono-label mb-2.5">Research Desks</p>
            <div className="space-y-1.5">
              {categories.map((cat) => {
                const count = publicArticles.filter((a) => a.categoryId === cat.id).length;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setSelectedCategory(selectedCategory === cat.id ? "all" : cat.id)}
                    className={cn(
                      "flex w-full items-center justify-between rounded-md px-2.5 py-1.5 text-left text-xs transition-colors",
                      selectedCategory === cat.id
                        ? "bg-accent-soft text-accent font-medium"
                        : "text-muted hover:bg-surface-2 hover:text-ink",
                    )}
                  >
                    <span>{cat.name}</span>
                    <span className="num font-mono text-[10px] text-faint">{count}</span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Topic Tags */}
          <section>
            <p className="mono-label mb-2.5">Topics</p>
            <div className="flex flex-wrap gap-1.5">
              {state.tags.map((tag) => {
                const active = selectedTag === tag.id;
                return (
                  <button
                    key={tag.id}
                    type="button"
                    onClick={() => setSelectedTag(active ? "all" : tag.id)}
                    className={cn(
                      "rounded-xs border px-2 py-0.5 font-mono text-[10px] transition-colors",
                      active
                        ? "border-accent bg-accent-soft text-accent"
                        : "border-line bg-surface text-muted hover:border-line-strong hover:text-ink",
                    )}
                  >
                    #{tag.name}
                  </button>
                );
              })}
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}
