"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  BookOpen,
  Download,
  ExternalLink,
  FolderTree,
  LayoutDashboard,
  PenSquare,
  Plus,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Star,
  Tags,
  Trash2,
  Upload,
  Users,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Stat, StatGrid } from "@/components/ui/stat";
import { SegmentedControl } from "@/components/ui/segmented";
import { InsightEditor } from "@/components/admin/insight-editor";
import { ArticleEditor } from "@/components/admin/article-editor";
import {
  AuthorsManager,
  CategoriesManager,
  SourcesManager,
  TagsManager,
} from "@/components/admin/taxonomy-managers";
import {
  getArticleHref,
  getInsightHref,
  useEditorial,
} from "@/components/providers/editorial-provider";
import {
  INSIGHT_CONTENT_TYPE_META,
  type Insight,
  type JournalArticle,
  type PublicationStatus,
} from "@/lib/editorial/types";
import { formatDate } from "@/lib/format";
import { cn } from "@/lib/cn";

type StudioTab =
  | "overview"
  | "insights"
  | "articles"
  | "categories"
  | "tags"
  | "authors"
  | "sources";

function statusVariant(status: PublicationStatus): "positive" | "warning" | "default" {
  if (status === "published") return "positive";
  if (status === "scheduled") return "warning";
  return "default";
}

export function AdminStudio() {
  const searchParams = useSearchParams();
  const {
    state,
    getCategoryById,
    getAuthorById,
    saveInsight,
    deleteInsight,
    setFeaturedInsight,
    saveArticle,
    deleteArticle,
    setFeaturedArticle,
    toggleEditorsPick,
    exportJson,
    importJson,
    resetToSeed,
  } = useEditorial();

  const [tab, setTab] = useState<StudioTab>("overview");
  const [statusFilter, setStatusFilter] = useState<"all" | PublicationStatus>("all");
  const [editingInsight, setEditingInsight] = useState<Insight | "new" | null>(null);
  const [editingArticle, setEditingArticle] = useState<JournalArticle | "new" | null>(null);
  const [noticeMessage, setNoticeMessage] = useState<string | null>(null);

  useEffect(() => {
    const qTab = searchParams.get("tab") as StudioTab | null;
    const editInsightId = searchParams.get("editInsight");
    const editArticleId = searchParams.get("editArticle");

    if (editInsightId) {
      const found = state.insights.find((i) => i.id === editInsightId);
      if (found) {
        setTab("insights");
        setEditingInsight(found);
      }
    } else if (editArticleId) {
      const found = state.articles.find((a) => a.id === editArticleId);
      if (found) {
        setTab("articles");
        setEditingArticle(found);
      }
    } else if (qTab) {
      setTab(qTab);
    }
  }, [searchParams, state.insights, state.articles]);

  const counts = useMemo(() => {
    const publishedInsights = state.insights.filter((i) => i.status === "published").length;
    const publishedArticles = state.articles.filter((a) => a.status === "published").length;
    const drafts =
      state.insights.filter((i) => i.status === "draft").length +
      state.articles.filter((a) => a.status === "draft").length;
    const scheduled =
      state.insights.filter((i) => i.status === "scheduled").length +
      state.articles.filter((a) => a.status === "scheduled").length;
    return { publishedInsights, publishedArticles, drafts, scheduled };
  }, [state.insights, state.articles]);

  const handleExportBackup = () => {
    const blob = new Blob([exportJson()], { type: "application/json;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `maldex-editorial-backup-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleImportBackup = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const res = importJson(text);
    setNoticeMessage(res.ok ? "Editorial workspace imported." : res.error ?? "Import failed.");
  };

  const navItems: { id: StudioTab; label: string; icon: React.ReactNode; count?: number }[] = [
    { id: "overview", label: "Overview & Featured", icon: <LayoutDashboard className="h-3.5 w-3.5" /> },
    { id: "insights", label: "Economic Insights", icon: <Sparkles className="h-3.5 w-3.5" />, count: state.insights.length },
    { id: "articles", label: "Journal Articles", icon: <BookOpen className="h-3.5 w-3.5" />, count: state.articles.length },
    { id: "categories", label: "Categories", icon: <FolderTree className="h-3.5 w-3.5" />, count: state.categories.length },
    { id: "tags", label: "Tags", icon: <Tags className="h-3.5 w-3.5" />, count: state.tags.length },
    { id: "authors", label: "Authors", icon: <Users className="h-3.5 w-3.5" />, count: state.authors.length },
    { id: "sources", label: "Sources", icon: <ShieldCheck className="h-3.5 w-3.5" />, count: state.sources.length },
  ];

  // Active full-screen composer views
  if (editingInsight !== null) {
    return (
      <InsightEditor
        initial={editingInsight === "new" ? null : editingInsight}
        onCancel={() => setEditingInsight(null)}
        onSaved={(saved) => {
          saveInsight(saved);
          setEditingInsight(null);
          setNoticeMessage(`Saved insight "${saved.title}" (${saved.status}).`);
        }}
      />
    );
  }

  if (editingArticle !== null) {
    return (
      <ArticleEditor
        initial={editingArticle === "new" ? null : editingArticle}
        onCancel={() => setEditingArticle(null)}
        onSaved={(saved) => {
          saveArticle(saved);
          setEditingArticle(null);
          setNoticeMessage(`Saved article "${saved.title}" (${saved.status}).`);
        }}
      />
    );
  }

  const filteredInsights = state.insights.filter(
    (i) => statusFilter === "all" || i.status === statusFilter,
  );
  const filteredArticles = state.articles.filter(
    (a) => statusFilter === "all" || a.status === statusFilter,
  );

  return (
    <div className="space-y-6">
      {/* Studio Navigation & Quick Create Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-3">
        <div className="no-scrollbar flex items-center gap-1 overflow-x-auto">
          {navItems.map((item) => {
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={cn(
                  "inline-flex shrink-0 items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors",
                  active
                    ? "bg-ink text-bg"
                    : "text-muted hover:bg-surface-2 hover:text-ink",
                )}
              >
                {item.icon}
                <span>{item.label}</span>
                {typeof item.count === "number" ? (
                  <span
                    className={cn(
                      "rounded-xs px-1 font-mono text-[9.5px]",
                      active ? "bg-white/15 text-bg" : "bg-surface-2 text-faint",
                    )}
                  >
                    {item.count}
                  </span>
                ) : null}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant="outline"
            onClick={() => {
              setTab("insights");
              setEditingInsight("new");
            }}
          >
            <Plus className="h-3.5 w-3.5" /> New Insight
          </Button>
          <Button
            size="sm"
            variant="primary"
            onClick={() => {
              setTab("articles");
              setEditingArticle("new");
            }}
          >
            <PenSquare className="h-3.5 w-3.5" /> New Journal Article
          </Button>
        </div>
      </div>

      {noticeMessage ? (
        <div className="flex items-center justify-between rounded-md border border-accent/25 bg-accent-soft/50 px-4 py-2 text-xs text-ink">
          <span>{noticeMessage}</span>
          <button
            type="button"
            onClick={() => setNoticeMessage(null)}
            className="font-mono text-[10px] text-muted hover:text-ink"
          >
            Dismiss
          </button>
        </div>
      ) : null}

      {/* 1. OVERVIEW & FEATURED CURATION */}
      {tab === "overview" ? (
        <div className="space-y-6">
          <StatGrid columns="grid-cols-2 lg:grid-cols-4">
            <Stat
              label="Published Insights"
              value={counts.publishedInsights}
              sub={`${state.insights.length} total insights`}
            />
            <Stat
              label="Published Articles"
              value={counts.publishedArticles}
              sub={`${state.articles.length} total journal essays`}
            />
            <Stat
              label="Drafts"
              value={counts.drafts}
              sub="Saved in editorial studio"
            />
            <Stat
              label="Scheduled"
              value={counts.scheduled}
              sub="Queued for release"
            />
          </StatGrid>

          <div className="grid gap-5 lg:grid-cols-2">
            {/* Featured Insight Picker */}
            <section className="surface-panel overflow-hidden">
              <div className="flex items-center justify-between border-b border-line px-4 py-3">
                <div>
                  <p className="mono-label">Insights Lead</p>
                  <h3 className="text-sm font-semibold text-ink">Featured Economic Insight</h3>
                </div>
                <Link href="/insights" className="text-xs font-medium text-accent hover:underline">
                  View `/insights` →
                </Link>
              </div>
              <div className="divide-y divide-line/70">
                {state.insights.map((ins) => (
                  <div key={ins.id} className="flex items-center justify-between gap-3 px-4 py-2.5 text-xs">
                    <div className="min-w-0">
                      <p className="truncate font-medium text-ink">{ins.title}</p>
                      <p className="font-mono text-[10px] text-faint">
                        {INSIGHT_CONTENT_TYPE_META[ins.contentType].label} · {ins.status}
                      </p>
                    </div>
                    <Button
                      size="sm"
                      variant={ins.featured ? "accent" : "outline"}
                      onClick={() => setFeaturedInsight(ins.id)}
                      className="h-7 px-2.5 text-[11px]"
                    >
                      <Star className="h-3 w-3" /> {ins.featured ? "Featured" : "Set Featured"}
                    </Button>
                  </div>
                ))}
              </div>
            </section>

            {/* Featured Journal Lead & Editor's Picks */}
            <section className="surface-panel overflow-hidden">
              <div className="flex items-center justify-between border-b border-line px-4 py-3">
                <div>
                  <p className="mono-label">Journal Curation</p>
                  <h3 className="text-sm font-semibold text-ink">Lead Essay & Editor’s Picks</h3>
                </div>
                <Link href="/journal" className="text-xs font-medium text-accent hover:underline">
                  View `/journal` →
                </Link>
              </div>
              <div className="divide-y divide-line/70">
                {state.articles.map((art) => (
                  <div key={art.id} className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 text-xs">
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium text-ink">{art.title}</p>
                      <p className="font-mono text-[10px] text-faint">
                        {getCategoryById(art.categoryId)?.name} · {art.status}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Button
                        size="sm"
                        variant={art.editorsPick ? "subtle" : "ghost"}
                        onClick={() => toggleEditorsPick(art.id)}
                        className="h-7 px-2 text-[10.5px]"
                      >
                        {art.editorsPick ? "✓ Pick" : "+ Pick"}
                      </Button>
                      <Button
                        size="sm"
                        variant={art.featured ? "accent" : "outline"}
                        onClick={() => setFeaturedArticle(art.id)}
                        className="h-7 px-2.5 text-[10.5px]"
                      >
                        {art.featured ? "Lead Essay" : "Set Lead"}
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* Workspace Persistence & Portable Backup */}
          <section className="surface-panel flex flex-wrap items-center justify-between gap-3 p-4">
            <div>
              <p className="mono-label">Frontend CMS Storage</p>
              <p className="mt-0.5 text-xs text-muted">
                Changes save immediately in your browser studio and structure 1:1 for a future database connection. Export a JSON snapshot anytime to back up or transfer drafts.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Button size="sm" variant="outline" onClick={handleExportBackup}>
                <Download className="h-3.5 w-3.5" /> Export JSON
              </Button>
              <label className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-sm border border-line bg-surface px-2.5 text-xs font-medium text-ink hover:bg-surface-2">
                <Upload className="h-3.5 w-3.5" /> Import JSON
                <input type="file" accept="application/json" onChange={handleImportBackup} className="hidden" />
              </label>
              <Button size="sm" variant="ghost" onClick={resetToSeed}>
                <RotateCcw className="h-3.5 w-3.5" /> Reset Defaults
              </Button>
            </div>
          </section>
        </div>
      ) : null}

      {/* 2. ECONOMIC INSIGHTS MANAGEMENT */}
      {tab === "insights" ? (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <SegmentedControl
              options={[
                { value: "all", label: "All" },
                { value: "published", label: "Published" },
                { value: "draft", label: "Drafts" },
                { value: "scheduled", label: "Scheduled" },
              ]}
              value={statusFilter}
              onChange={(v) => setStatusFilter(v as "all" | PublicationStatus)}
              ariaLabel="Filter insights by status"
              size="sm"
            />
            <Button size="sm" variant="primary" onClick={() => setEditingInsight("new")}>
              <Plus className="h-3.5 w-3.5" /> Create Insight
            </Button>
          </div>

          <div className="surface-panel divide-y divide-line/70 overflow-hidden">
            {filteredInsights.map((ins) => (
              <div key={ins.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5 hover:bg-surface-2/35">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant={statusVariant(ins.status)}>{ins.status}</Badge>
                    <Badge variant={INSIGHT_CONTENT_TYPE_META[ins.contentType].badgeVariant}>
                      {INSIGHT_CONTENT_TYPE_META[ins.contentType].label}
                    </Badge>
                    {ins.featured ? <Badge variant="accent">Featured</Badge> : null}
                    <span className="font-mono text-[10px] text-faint">{formatDate(ins.publishedAt)}</span>
                  </div>
                  <p className="mt-1 text-sm font-semibold text-ink">{ins.title}</p>
                  <p className="mt-0.5 truncate text-xs text-muted">{ins.mainObservation}</p>
                </div>

                <div className="flex items-center gap-1.5">
                  <Link
                    href={getInsightHref(ins)}
                    className="inline-flex h-8 items-center gap-1 rounded-md border border-line bg-surface px-2.5 text-xs text-muted hover:text-ink"
                  >
                    View <ExternalLink className="h-3 w-3" />
                  </Link>
                  {ins.status !== "published" ? (
                    <Button
                      size="sm"
                      variant="accent"
                      onClick={() => {
                        saveInsight({ ...ins, status: "published" });
                        setNoticeMessage(`Published insight "${ins.title}".`);
                      }}
                    >
                      Publish
                    </Button>
                  ) : null}
                  <Button size="sm" variant="outline" onClick={() => setEditingInsight(ins)}>
                    Edit
                  </Button>
                  <button
                    type="button"
                    onClick={() => {
                      if (window.confirm(`Delete insight "${ins.title}"?`)) {
                        deleteInsight(ins.id);
                      }
                    }}
                    aria-label={`Delete ${ins.title}`}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-md text-muted hover:bg-surface-2 hover:text-negative"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : null}

      {/* 3. JOURNAL ARTICLES MANAGEMENT */}
      {tab === "articles" ? (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <SegmentedControl
              options={[
                { value: "all", label: "All" },
                { value: "published", label: "Published" },
                { value: "draft", label: "Drafts" },
                { value: "scheduled", label: "Scheduled" },
              ]}
              value={statusFilter}
              onChange={(v) => setStatusFilter(v as "all" | PublicationStatus)}
              ariaLabel="Filter articles by status"
              size="sm"
            />
            <Button size="sm" variant="primary" onClick={() => setEditingArticle("new")}>
              <Plus className="h-3.5 w-3.5" /> Write New Article
            </Button>
          </div>

          <div className="surface-panel divide-y divide-line/70 overflow-hidden">
            {filteredArticles.map((art) => (
              <div key={art.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5 hover:bg-surface-2/35">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant={statusVariant(art.status)}>{art.status}</Badge>
                    <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-accent">
                      {getCategoryById(art.categoryId)?.name}
                    </span>
                    {art.featured ? <Badge variant="accent">Lead Essay</Badge> : null}
                    {art.editorsPick ? <Badge variant="outline">Editor’s Pick</Badge> : null}
                    <span className="font-mono text-[10px] text-faint">
                      {formatDate(art.publishedAt)} · {getAuthorById(art.authorId)?.name} · {art.readingTimeMinutes} min
                    </span>
                  </div>
                  <p className="mt-1 text-sm font-semibold text-ink">{art.title}</p>
                  <p className="mt-0.5 truncate text-xs text-muted">{art.subtitle}</p>
                </div>

                <div className="flex items-center gap-1.5">
                  <Link
                    href={getArticleHref(art)}
                    className="inline-flex h-8 items-center gap-1 rounded-md border border-line bg-surface px-2.5 text-xs text-muted hover:text-ink"
                  >
                    Read <ExternalLink className="h-3 w-3" />
                  </Link>
                  {art.status !== "published" ? (
                    <Button
                      size="sm"
                      variant="accent"
                      onClick={() => {
                        saveArticle({ ...art, status: "published" });
                        setNoticeMessage(`Published article "${art.title}".`);
                      }}
                    >
                      Publish
                    </Button>
                  ) : null}
                  <Button size="sm" variant="outline" onClick={() => setEditingArticle(art)}>
                    Edit
                  </Button>
                  <button
                    type="button"
                    onClick={() => {
                      if (window.confirm(`Delete article "${art.title}"?`)) {
                        deleteArticle(art.id);
                      }
                    }}
                    aria-label={`Delete ${art.title}`}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-md text-muted hover:bg-surface-2 hover:text-negative"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : null}

      {tab === "categories" ? <CategoriesManager /> : null}
      {tab === "tags" ? <TagsManager /> : null}
      {tab === "authors" ? <AuthorsManager /> : null}
      {tab === "sources" ? <SourcesManager /> : null}
    </div>
  );
}
