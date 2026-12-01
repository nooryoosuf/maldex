"use client";

import { useMemo } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Clock, ExternalLink, ListTree, PenSquare, ShieldCheck } from "lucide-react";
import { PageContainer } from "@/components/ui/page-container";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { EditorialRichBody, extractHeadings } from "@/components/editorial/rich-content";
import { getArticleHref, useEditorial } from "@/components/providers/editorial-provider";
import { SEED_ARTICLES } from "@/lib/editorial/seed";
import { formatDate } from "@/lib/format";

export function JournalArticleView({ slug }: { slug: string }) {
  const { state, publicArticles, getCategoryById, getTagById, getAuthorById, getSourceById } = useEditorial();

  const article = useMemo(() => {
    const bySlug = state.articles.find((item) => item.slug === slug);
    if (bySlug) return bySlug;
    const seedMatch = SEED_ARTICLES.find((s) => s.slug === slug);
    return seedMatch ? state.articles.find((item) => item.id === seedMatch.id) ?? null : null;
  }, [state.articles, slug]);

  const headings = useMemo(() => (article ? extractHeadings(article.body) : []), [article]);

  const related = useMemo(() => {
    if (!article) return [];
    return publicArticles
      .filter((item) => item.id !== article.id)
      .sort((a, b) => {
        const aScore = (a.categoryId === article.categoryId ? 2 : 0) + a.tagIds.filter((t) => article.tagIds.includes(t)).length;
        const bScore = (b.categoryId === article.categoryId ? 2 : 0) + b.tagIds.filter((t) => article.tagIds.includes(t)).length;
        return bScore - aScore || b.publishedAt.localeCompare(a.publishedAt);
      })
      .slice(0, 3);
  }, [article, publicArticles]);

  if (!article) {
    return (
      <PageContainer className="py-12">
        <div className="surface-panel">
          <EmptyState
            title="Article not found"
            description="This journal publication may have been moved or is saved as an unpublished draft."
            action={
              <Link href="/journal" className="text-xs font-medium text-accent hover:underline">
                ← Back to Economic Journal
              </Link>
            }
          />
        </div>
      </PageContainer>
    );
  }

  const category = getCategoryById(article.categoryId);
  const author = getAuthorById(article.authorId);
  const sources = article.sourceIds.map((id) => getSourceById(id)).filter(Boolean);

  return (
    <PageContainer>
      {/* Top Breadcrumb */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-5">
        <Link
          href="/journal"
          className="inline-flex items-center gap-1.5 text-xs text-muted transition-colors hover:text-ink"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Economic Journal
        </Link>
        <div className="flex items-center gap-2">
          {article.status !== "published" ? (
            <Badge variant="warning">{article.status.toUpperCase()} PREVIEW</Badge>
          ) : null}
          <Link
            href={`/admin?editArticle=${encodeURIComponent(article.id)}`}
            className="inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-[0.08em] text-faint transition-colors hover:text-ink"
          >
            <PenSquare className="h-3 w-3" /> Edit in Studio
          </Link>
        </div>
      </div>

      {/* Editorial Publication Header */}
      <header className="mt-6 border-b border-line pb-7">
        <div className="flex flex-wrap items-center gap-2.5 text-xs">
          <span className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.12em] text-accent">
            {category?.name ?? "Economic Journal"}
          </span>
          {article.isMonthlyReport ? <Badge variant="outline">Monthly Briefing</Badge> : null}
          <span className="h-3 w-px bg-line-strong" />
          <time dateTime={article.publishedAt} className="font-mono text-[11px] text-muted">
            {formatDate(article.publishedAt, "long")}
          </time>
          <span className="h-3 w-px bg-line-strong" />
          <span className="inline-flex items-center gap-1 font-mono text-[11px] text-muted">
            <Clock className="h-3 w-3" /> {article.readingTimeMinutes} min read
          </span>
        </div>

        <h1 className="mt-3.5 max-w-4xl text-balance text-3xl font-semibold leading-[1.1] tracking-[-0.038em] text-ink sm:text-4xl md:text-[42px]">
          {article.title}
        </h1>

        <p className="mt-4 max-w-3xl text-pretty text-md leading-7 text-muted md:text-lg md:leading-8">
          {article.subtitle}
        </p>

        {/* Byline */}
        {author ? (
          <div className="mt-6 flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-full border border-line bg-surface-2 font-mono text-xs font-semibold text-ink">
              {author.monogram}
            </span>
            <div>
              <p className="text-xs font-semibold text-ink">{author.name}</p>
              <p className="font-mono text-[10px] text-muted">
                {author.role} · {author.organisation}
              </p>
            </div>
          </div>
        ) : null}
      </header>

      {/* Cover Image (if uploaded) */}
      {article.coverImage ? (
        <figure className="mt-7 overflow-hidden rounded-lg border border-line bg-surface">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={article.coverImage} alt={article.title} className="max-h-[440px] w-full object-cover" />
          {article.coverCaption ? (
            <figcaption className="border-t border-line bg-surface-2/40 px-4 py-2 font-mono text-[10.5px] text-muted">
              {article.coverCaption}
            </figcaption>
          ) : null}
        </figure>
      ) : null}

      {/* Key Figures Summary Strip */}
      {article.keyFigures.length > 0 ? (
        <div className="mt-7 grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-line bg-line md:grid-cols-4">
          {article.keyFigures.map((fig, idx) => (
            <div key={idx} className="bg-surface px-4 py-3">
              <p className="font-mono text-[9.5px] uppercase tracking-[0.08em] text-muted">{fig.label}</p>
              <p className="num mt-1 font-mono text-lg font-semibold tracking-[-0.02em] text-ink">{fig.value}</p>
              {fig.context ? <p className="mt-0.5 font-mono text-[10px] text-faint">{fig.context}</p> : null}
            </div>
          ))}
        </div>
      ) : null}

      {/* Long-Form Reading Body + Sticky Editorial Sidebar */}
      <div className="mt-9 grid gap-10 lg:grid-cols-[minmax(0,68ch)_280px] lg:justify-between">
        <article className="min-w-0">
          <EditorialRichBody
            body={article.body}
            embeddedCharts={article.embeddedCharts}
            tableBlock={article.tableBlock}
            tableBlocks={article.tableBlocks}
          />

          {/* Citations & Official References */}
          {sources.length > 0 ? (
            <section className="mt-10 border-t border-line pt-6">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-accent" />
                <h2 className="mono-label text-ink">References & Official Data Sources</h2>
              </div>
              <ol className="mt-3 space-y-2.5 text-xs">
                {sources.map((src, idx) =>
                  src ? (
                    <li key={src.id} className="flex items-start justify-between gap-4 rounded-md border border-line bg-surface px-3.5 py-2.5">
                      <div>
                        <span className="font-mono text-[10px] text-accent mr-2">[{idx + 1}]</span>
                        <span className="font-medium text-ink">{src.title}</span>
                        <span className="text-muted"> — {src.organisation}</span>
                        {src.note ? <p className="mt-0.5 text-[11px] text-faint">{src.note}</p> : null}
                      </div>
                      <a
                        href={src.url}
                        target="_blank"
                        rel="noreferrer"
                        className="shrink-0 inline-flex items-center gap-1 font-mono text-[10px] font-medium text-accent hover:underline"
                      >
                        Source <ExternalLink className="h-2.5 w-2.5" />
                      </a>
                    </li>
                  ) : null,
                )}
              </ol>
            </section>
          ) : null}

          {/* Author Bio Footer */}
          {author ? (
            <section className="mt-8 rounded-lg border border-line bg-surface-2/35 p-4">
              <p className="mono-label mb-1">About the Author</p>
              <p className="text-xs font-semibold text-ink">
                {author.name} · <span className="font-normal text-muted">{author.role}</span>
              </p>
              <p className="mt-1 text-xs leading-5 text-muted">{author.bio}</p>
            </section>
          ) : null}
        </article>

        {/* Sticky Right Rail: Table of Contents & Topics */}
        <aside className="space-y-6 lg:sticky lg:top-20 lg:self-start">
          {headings.length > 0 ? (
            <nav aria-label="Table of contents" className="border-l border-line pl-4">
              <div className="flex items-center gap-1.5 mb-2.5">
                <ListTree className="h-3.5 w-3.5 text-faint" />
                <p className="mono-label">In this article</p>
              </div>
              <ul className="space-y-2 text-xs">
                {headings.map((h) => (
                  <li key={h.id} className={h.level === 3 ? "pl-3" : ""}>
                    <a
                      href={`#${h.id}`}
                      className="block leading-snug text-muted transition-colors hover:text-ink"
                    >
                      {h.text}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          ) : null}

          {article.tagIds.length > 0 ? (
            <div className="border-l border-line pl-4">
              <p className="mono-label mb-2">Filed Under</p>
              <div className="flex flex-wrap gap-1.5">
                {article.tagIds.map((tid) => {
                  const tag = getTagById(tid);
                  if (!tag) return null;
                  return (
                    <Badge key={tid} variant="outline" className="normal-case">
                      #{tag.name}
                    </Badge>
                  );
                })}
              </div>
            </div>
          ) : null}
        </aside>
      </div>

      {/* Related Journal Articles */}
      {related.length > 0 ? (
        <section className="mt-12 border-t border-line pt-8">
          <div className="mb-4 flex items-end justify-between">
            <div>
              <p className="mono-label mb-1">Further Reading</p>
              <h2 className="text-lg font-semibold tracking-[-0.015em] text-ink">Related Journal Publications</h2>
            </div>
            <Link href="/journal" className="inline-flex items-center gap-1 text-xs font-medium text-accent hover:underline">
              All publications <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="grid gap-5 md:grid-cols-3">
            {related.map((item) => (
              <Link
                key={item.id}
                href={getArticleHref(item)}
                className="group flex flex-col justify-between border-t border-line pt-3.5"
              >
                <div>
                  <span className="font-mono text-[9.5px] uppercase tracking-[0.09em] text-accent">
                    {getCategoryById(item.categoryId)?.name ?? "Journal"}
                  </span>
                  <h3 className="mt-1.5 text-[15px] font-semibold leading-snug text-ink transition-colors group-hover:text-accent">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 line-clamp-2 text-xs leading-5 text-muted">{item.subtitle}</p>
                </div>
                <p className="mt-3 font-mono text-[10px] text-faint">
                  {formatDate(item.publishedAt)} · {item.readingTimeMinutes} min read
                </p>
              </Link>
            ))}
          </div>
        </section>
      ) : null}
    </PageContainer>
  );
}
