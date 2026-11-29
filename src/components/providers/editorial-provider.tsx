"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import {
  SEED_EDITORIAL_STATE,
  STATIC_ARTICLE_SLUGS,
  STATIC_INSIGHT_SLUGS,
} from "@/lib/editorial/seed";
import type {
  Author,
  EditorialCategory,
  EditorialSource,
  EditorialStoreState,
  EditorialTag,
  Insight,
  JournalArticle,
  PublicationStatus,
} from "@/lib/editorial/types";

const STORAGE_KEY = "maldex.editorial.cms.v1";
const RECOVERY_KEY = "maldex.editorial.recovery.nov29.v1";
const TARGET_NOV29_ARTICLE_ID = "journal-40-pct-tourism-dollar-rule-reserves";
const TARGET_NOV29_INSIGHT_ID = "insight-40-percent-fx-rule-reserves-548m";

export function slugifyText(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export function estimateReadingTime(body: string, chartCount = 0): number {
  const words = body.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(2, Math.round(words / 210 + chartCount * 0.6));
}

export function isPubliclyVisible(status: PublicationStatus, scheduledFor?: string): boolean {
  if (status === "published") return true;
  if (status === "scheduled" && scheduledFor) {
    const ts = new Date(scheduledFor).getTime();
    return Number.isFinite(ts) && ts <= Date.now();
  }
  return false;
}

export function getInsightHref(insight: Pick<Insight, "slug">): string {
  return STATIC_INSIGHT_SLUGS.has(insight.slug)
    ? `/insights/${insight.slug}`
    : `/insights/read?slug=${encodeURIComponent(insight.slug)}`;
}

export function getArticleHref(article: Pick<JournalArticle, "slug">): string {
  return STATIC_ARTICLE_SLUGS.has(article.slug)
    ? `/journal/${article.slug}`
    : `/journal/read?slug=${encodeURIComponent(article.slug)}`;
}

interface EditorialContextValue {
  state: EditorialStoreState;
  hydrated: boolean;
  publicInsights: Insight[];
  publicArticles: JournalArticle[];
  getCategoryById: (id: string) => EditorialCategory | undefined;
  getTagById: (id: string) => EditorialTag | undefined;
  getAuthorById: (id: string) => Author | undefined;
  getSourceById: (id: string) => EditorialSource | undefined;
  saveInsight: (insight: Insight) => void;
  deleteInsight: (id: string) => void;
  setFeaturedInsight: (id: string) => void;
  saveArticle: (article: JournalArticle) => void;
  deleteArticle: (id: string) => void;
  setFeaturedArticle: (id: string) => void;
  toggleEditorsPick: (id: string) => void;
  saveCategory: (category: EditorialCategory) => void;
  deleteCategory: (id: string) => void;
  saveTag: (tag: EditorialTag) => void;
  deleteTag: (id: string) => void;
  saveAuthor: (author: Author) => void;
  deleteAuthor: (id: string) => void;
  saveSource: (source: EditorialSource) => void;
  deleteSource: (id: string) => void;
  exportJson: () => string;
  importJson: (raw: string) => { ok: boolean; error?: string };
  resetToSeed: () => void;
}

const EditorialContext = createContext<EditorialContextValue | null>(null);

function mergeById<T extends { id: string; featured?: boolean }>(seed: T[], stored?: T[]): T[] {
  if (!Array.isArray(stored)) return seed;
  const storedIds = new Set(stored.map((item) => item.id));
  const newSeeds = seed.filter((item) => !storedIds.has(item.id));
  if (newSeeds.length === 0) return stored;
  const newSeedHasFeatured = newSeeds.some((item) => item.featured);
  const adjustedStored = newSeedHasFeatured
    ? stored.map((item) => ({ ...item, featured: false }))
    : stored;
  return [...newSeeds, ...adjustedStored];
}

export function EditorialProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<EditorialStoreState>(SEED_EDITORIAL_STATE);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<EditorialStoreState>;
        let mergedArticles = mergeById(SEED_EDITORIAL_STATE.articles, parsed.articles);
        let mergedInsights = mergeById(SEED_EDITORIAL_STATE.insights, parsed.insights);

        // One-time recovery: ensure the Nov 29 article & insight are present and published
        // while preserving any text/image edits the user made in the studio.
        const alreadyRecovered = window.localStorage.getItem(RECOVERY_KEY);
        if (!alreadyRecovered) {
          const seedNov29Article = SEED_EDITORIAL_STATE.articles.find(
            (a) => a.id === TARGET_NOV29_ARTICLE_ID,
          );
          const existingIdx = mergedArticles.findIndex((a) => a.id === TARGET_NOV29_ARTICLE_ID);
          if (existingIdx >= 0) {
            mergedArticles = mergedArticles.map((a, idx) =>
              idx === existingIdx
                ? { ...a, status: "published" as const, featured: true }
                : { ...a, featured: false },
            );
          } else if (seedNov29Article) {
            mergedArticles = [
              { ...seedNov29Article, status: "published" as const, featured: true },
              ...mergedArticles.map((a) => ({ ...a, featured: false })),
            ];
          }

          const seedNov29Insight = SEED_EDITORIAL_STATE.insights.find(
            (i) => i.id === TARGET_NOV29_INSIGHT_ID,
          );
          const existingInsIdx = mergedInsights.findIndex((i) => i.id === TARGET_NOV29_INSIGHT_ID);
          if (existingInsIdx >= 0) {
            mergedInsights = mergedInsights.map((i, idx) =>
              idx === existingInsIdx ? { ...i, status: "published" as const } : i,
            );
          } else if (seedNov29Insight) {
            mergedInsights = [seedNov29Insight, ...mergedInsights];
          }

          const recoveredState: EditorialStoreState = {
            insights: mergedInsights,
            articles: mergedArticles,
            categories: mergeById(SEED_EDITORIAL_STATE.categories, parsed.categories),
            tags: mergeById(SEED_EDITORIAL_STATE.tags, parsed.tags),
            authors: mergeById(SEED_EDITORIAL_STATE.authors, parsed.authors),
            sources: mergeById(SEED_EDITORIAL_STATE.sources, parsed.sources),
          };
          window.localStorage.setItem(STORAGE_KEY, JSON.stringify(recoveredState));
          window.localStorage.setItem(RECOVERY_KEY, "done");
          setState(recoveredState);
          return;
        }

        setState({
          insights: mergedInsights,
          articles: mergedArticles,
          categories: mergeById(SEED_EDITORIAL_STATE.categories, parsed.categories),
          tags: mergeById(SEED_EDITORIAL_STATE.tags, parsed.tags),
          authors: mergeById(SEED_EDITORIAL_STATE.authors, parsed.authors),
          sources: mergeById(SEED_EDITORIAL_STATE.sources, parsed.sources),
        });
      }
    } catch {
      // Keep clean seed state if localStorage is unavailable or malformed
    } finally {
      setHydrated(true);
    }
  }, []);

  const persist = useCallback((updater: (prev: EditorialStoreState) => EditorialStoreState) => {
    setState((prev) => {
      const next = updater(prev);
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore quota errors gracefully
      }
      return next;
    });
  }, []);

  const publicInsights = useMemo(
    () =>
      state.insights
        .filter((item) => isPubliclyVisible(item.status, item.scheduledFor))
        .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt)),
    [state.insights],
  );

  const publicArticles = useMemo(
    () =>
      state.articles
        .filter((item) => isPubliclyVisible(item.status, item.scheduledFor))
        .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt)),
    [state.articles],
  );

  const categoryMap = useMemo(() => new Map(state.categories.map((c) => [c.id, c])), [state.categories]);
  const tagMap = useMemo(() => new Map(state.tags.map((t) => [t.id, t])), [state.tags]);
  const authorMap = useMemo(() => new Map(state.authors.map((a) => [a.id, a])), [state.authors]);
  const sourceMap = useMemo(() => new Map(state.sources.map((s) => [s.id, s])), [state.sources]);

  const getCategoryById = useCallback((id: string) => categoryMap.get(id), [categoryMap]);
  const getTagById = useCallback((id: string) => tagMap.get(id), [tagMap]);
  const getAuthorById = useCallback((id: string) => authorMap.get(id), [authorMap]);
  const getSourceById = useCallback((id: string) => sourceMap.get(id), [sourceMap]);

  const saveInsight = useCallback(
    (insight: Insight) => {
      persist((prev) => {
        const exists = prev.insights.some((i) => i.id === insight.id);
        let list = exists
          ? prev.insights.map((i) => (i.id === insight.id ? insight : i))
          : [insight, ...prev.insights];
        if (insight.featured) {
          list = list.map((i) => (i.id === insight.id ? i : { ...i, featured: false }));
        }
        return { ...prev, insights: list };
      });
    },
    [persist],
  );

  const deleteInsight = useCallback(
    (id: string) => {
      persist((prev) => ({
        ...prev,
        insights: prev.insights.filter((i) => i.id !== id),
      }));
    },
    [persist],
  );

  const setFeaturedInsight = useCallback(
    (id: string) => {
      persist((prev) => ({
        ...prev,
        insights: prev.insights.map((i) => ({ ...i, featured: i.id === id })),
      }));
    },
    [persist],
  );

  const saveArticle = useCallback(
    (article: JournalArticle) => {
      persist((prev) => {
        const exists = prev.articles.some((a) => a.id === article.id);
        let list = exists
          ? prev.articles.map((a) => (a.id === article.id ? article : a))
          : [article, ...prev.articles];
        if (article.featured) {
          list = list.map((a) => (a.id === article.id ? a : { ...a, featured: false }));
        }
        return { ...prev, articles: list };
      });
    },
    [persist],
  );

  const deleteArticle = useCallback(
    (id: string) => {
      persist((prev) => ({
        ...prev,
        articles: prev.articles.filter((a) => a.id !== id),
      }));
    },
    [persist],
  );

  const setFeaturedArticle = useCallback(
    (id: string) => {
      persist((prev) => ({
        ...prev,
        articles: prev.articles.map((a) => ({ ...a, featured: a.id === id })),
      }));
    },
    [persist],
  );

  const toggleEditorsPick = useCallback(
    (id: string) => {
      persist((prev) => ({
        ...prev,
        articles: prev.articles.map((a) =>
          a.id === id ? { ...a, editorsPick: !a.editorsPick } : a,
        ),
      }));
    },
    [persist],
  );

  const saveCategory = useCallback(
    (category: EditorialCategory) => {
      persist((prev) => {
        const exists = prev.categories.some((c) => c.id === category.id);
        return {
          ...prev,
          categories: exists
            ? prev.categories.map((c) => (c.id === category.id ? category : c))
            : [...prev.categories, category],
        };
      });
    },
    [persist],
  );

  const deleteCategory = useCallback(
    (id: string) => {
      persist((prev) => ({
        ...prev,
        categories: prev.categories.filter((c) => c.id !== id),
      }));
    },
    [persist],
  );

  const saveTag = useCallback(
    (tag: EditorialTag) => {
      persist((prev) => {
        const exists = prev.tags.some((t) => t.id === tag.id);
        return {
          ...prev,
          tags: exists ? prev.tags.map((t) => (t.id === tag.id ? tag : t)) : [...prev.tags, tag],
        };
      });
    },
    [persist],
  );

  const deleteTag = useCallback(
    (id: string) => {
      persist((prev) => ({
        ...prev,
        tags: prev.tags.filter((t) => t.id !== id),
      }));
    },
    [persist],
  );

  const saveAuthor = useCallback(
    (author: Author) => {
      persist((prev) => {
        const exists = prev.authors.some((a) => a.id === author.id);
        return {
          ...prev,
          authors: exists ? prev.authors.map((a) => (a.id === author.id ? author : a)) : [...prev.authors, author],
        };
      });
    },
    [persist],
  );

  const deleteAuthor = useCallback(
    (id: string) => {
      persist((prev) => ({
        ...prev,
        authors: prev.authors.filter((a) => a.id !== id),
      }));
    },
    [persist],
  );

  const saveSource = useCallback(
    (source: EditorialSource) => {
      persist((prev) => {
        const exists = prev.sources.some((s) => s.id === source.id);
        return {
          ...prev,
          sources: exists ? prev.sources.map((s) => (s.id === source.id ? source : s)) : [...prev.sources, source],
        };
      });
    },
    [persist],
  );

  const deleteSource = useCallback(
    (id: string) => {
      persist((prev) => ({
        ...prev,
        sources: prev.sources.filter((s) => s.id !== id),
      }));
    },
    [persist],
  );

  const exportJson = useCallback(() => JSON.stringify(state, null, 2), [state]);

  const importJson = useCallback(
    (raw: string): { ok: boolean; error?: string } => {
      try {
        const parsed = JSON.parse(raw) as EditorialStoreState;
        if (!Array.isArray(parsed.insights) || !Array.isArray(parsed.articles)) {
          return { ok: false, error: "Invalid editorial JSON payload." };
        }
        persist(() => ({
          insights: parsed.insights,
          articles: parsed.articles,
          categories: Array.isArray(parsed.categories) ? parsed.categories : SEED_EDITORIAL_STATE.categories,
          tags: Array.isArray(parsed.tags) ? parsed.tags : SEED_EDITORIAL_STATE.tags,
          authors: Array.isArray(parsed.authors) ? parsed.authors : SEED_EDITORIAL_STATE.authors,
          sources: Array.isArray(parsed.sources) ? parsed.sources : SEED_EDITORIAL_STATE.sources,
        }));
        return { ok: true };
      } catch (err) {
        return { ok: false, error: err instanceof Error ? err.message : "Could not parse JSON." };
      }
    },
    [persist],
  );

  const resetToSeed = useCallback(() => {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
    setState(SEED_EDITORIAL_STATE);
  }, []);

  const value = useMemo<EditorialContextValue>(
    () => ({
      state,
      hydrated,
      publicInsights,
      publicArticles,
      getCategoryById,
      getTagById,
      getAuthorById,
      getSourceById,
      saveInsight,
      deleteInsight,
      setFeaturedInsight,
      saveArticle,
      deleteArticle,
      setFeaturedArticle,
      toggleEditorsPick,
      saveCategory,
      deleteCategory,
      saveTag,
      deleteTag,
      saveAuthor,
      deleteAuthor,
      saveSource,
      deleteSource,
      exportJson,
      importJson,
      resetToSeed,
    }),
    [
      state,
      hydrated,
      publicInsights,
      publicArticles,
      getCategoryById,
      getTagById,
      getAuthorById,
      getSourceById,
      saveInsight,
      deleteInsight,
      setFeaturedInsight,
      saveArticle,
      deleteArticle,
      setFeaturedArticle,
      toggleEditorsPick,
      saveCategory,
      deleteCategory,
      saveTag,
      deleteTag,
      saveAuthor,
      deleteAuthor,
      saveSource,
      deleteSource,
      exportJson,
      importJson,
      resetToSeed,
    ],
  );

  return <EditorialContext.Provider value={value}>{children}</EditorialContext.Provider>;
}

export function useEditorial(): EditorialContextValue {
  const ctx = useContext(EditorialContext);
  if (!ctx) throw new Error("useEditorial must be used within EditorialProvider");
  return ctx;
}
