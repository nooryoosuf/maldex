"use client";

import { useState } from "react";
import { Check, Eye, ImagePlus, PenLine, Plus, ShieldCheck, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { SegmentedControl } from "@/components/ui/segmented";
import { EmbeddedMaldexChart } from "@/components/editorial/embedded-chart";
import { EditorialRichBody } from "@/components/editorial/rich-content";
import { slugifyText, useEditorial } from "@/components/providers/editorial-provider";
import {
  EMBEDDED_CHARTS,
  INSIGHT_CONTENT_TYPE_META,
  type EmbeddedChartKey,
  type Insight,
  type InsightContentType,
  type KeyStatistic,
  type PublicationStatus,
} from "@/lib/editorial/types";
import { formatDate } from "@/lib/format";
import { cn } from "@/lib/cn";

function readImageFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const rawUrl = String(reader.result ?? "");
      const img = new Image();
      img.onload = () => {
        const maxW = 1400;
        const scale = img.width > maxW ? maxW / img.width : 1;
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(rawUrl);
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", 0.82));
      };
      img.onerror = () => resolve(rawUrl);
      img.src = rawUrl;
    };
    reader.onerror = () => reject(new Error("Could not read image file."));
    reader.readAsDataURL(file);
  });
}

export function InsightEditor({
  initial,
  onSaved,
  onCancel,
}: {
  initial?: Insight | null;
  onSaved: (insight: Insight) => void;
  onCancel: () => void;
}) {
  const { state } = useEditorial();
  const today = new Date().toISOString().slice(0, 10);

  const [mode, setMode] = useState<"write" | "preview">("write");
  const [title, setTitle] = useState(initial?.title ?? "");
  const [slug, setSlug] = useState(initial?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(Boolean(initial?.slug));
  const [contentType, setContentType] = useState<InsightContentType>(initial?.contentType ?? "daily");
  const [shortDescription, setShortDescription] = useState(initial?.shortDescription ?? "");
  const [mainObservation, setMainObservation] = useState(initial?.mainObservation ?? "");
  const [whyItMatters, setWhyItMatters] = useState(initial?.whyItMatters ?? "");
  const [historicalComparison, setHistoricalComparison] = useState(initial?.historicalComparison ?? "");
  const [body, setBody] = useState(initial?.body ?? "");
  const [chartKey, setChartKey] = useState<EmbeddedChartKey | "">(initial?.chartKey ?? "mma-reserves");
  const [chartAnnotation, setChartAnnotation] = useState(initial?.chartAnnotation ?? "");
  const [keyStats, setKeyStats] = useState<KeyStatistic[]>(
    initial?.keyStats?.length ? initial.keyStats : [{ label: "", value: "", context: "" }],
  );
  const [categoryId, setCategoryId] = useState(initial?.categoryId ?? state.categories[0]?.id ?? "cat-economy");
  const [authorId, setAuthorId] = useState(initial?.authorId ?? state.authors[0]?.id ?? "author-research-desk");
  const [tagIds, setTagIds] = useState<string[]>(initial?.tagIds ?? []);
  const [sourceIds, setSourceIds] = useState<string[]>(
    initial?.sourceIds?.length ? initial.sourceIds : [state.sources[0]?.id ?? "src-mma-stats"],
  );
  const [coverImage, setCoverImage] = useState(initial?.coverImage ?? "");
  const [featured, setFeatured] = useState(initial?.featured ?? false);
  const [status, setStatus] = useState<PublicationStatus>(initial?.status ?? "draft");
  const [publishedAt, setPublishedAt] = useState(initial?.publishedAt ?? today);
  const [scheduledFor, setScheduledFor] = useState(initial?.scheduledFor ?? "");
  const [seoTitle, setSeoTitle] = useState(initial?.seoTitle ?? "");
  const [seoDescription, setSeoDescription] = useState(initial?.seoDescription ?? "");
  const [error, setError] = useState<string | null>(null);

  const handleTitleChange = (val: string) => {
    setTitle(val);
    if (!slugTouched) setSlug(slugifyText(val));
  };

  const toggleItem = (list: string[], id: string, setter: (next: string[]) => void) => {
    setter(list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);
  };

  const handleCoverUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const dataUrl = await readImageFileAsDataUrl(file);
    setCoverImage(dataUrl);
  };

  const submitWithStatus = (targetStatus: PublicationStatus) => {
    if (!title.trim()) {
      setError("Please enter a title for the insight.");
      return;
    }
    if (!mainObservation.trim()) {
      setError("Please provide the main observation or finding.");
      return;
    }
    if (sourceIds.length === 0) {
      setError("Select at least one verified official data source before saving.");
      return;
    }
    if (targetStatus === "scheduled" && !scheduledFor) {
      setError("Choose a scheduled publication date and time.");
      return;
    }

    const finalSlug = slugifyText(slug || title) || `insight-${Date.now()}`;
    const cleanedStats = keyStats.filter((s) => s.label.trim() && s.value.trim());

    const record: Insight = {
      id: initial?.id ?? `insight-${Date.now()}`,
      slug: finalSlug,
      title: title.trim(),
      shortDescription: shortDescription.trim() || mainObservation.trim(),
      contentType,
      mainObservation: mainObservation.trim(),
      keyStats: cleanedStats,
      chartKey: chartKey || undefined,
      chartAnnotation: chartAnnotation.trim() || undefined,
      historicalComparison: historicalComparison.trim() || undefined,
      whyItMatters: whyItMatters.trim(),
      body: body.trim(),
      categoryId,
      tagIds,
      authorId,
      sourceIds,
      coverImage: coverImage.trim() || undefined,
      featured,
      status: targetStatus,
      publishedAt: publishedAt || today,
      scheduledFor: targetStatus === "scheduled" ? scheduledFor : undefined,
      seoTitle: seoTitle.trim() || undefined,
      seoDescription: seoDescription.trim() || undefined,
      updatedAt: new Date().toISOString(),
      isStaticSeed: initial?.isStaticSeed,
    };

    onSaved(record);
  };

  const inputClass =
    "w-full rounded-md border border-line bg-surface px-3 py-2 text-xs text-ink placeholder:text-faint focus:border-line-strong focus:outline-none focus:ring-2 focus:ring-accent/15";

  return (
    <div className="space-y-5">
      {/* Top Studio Bar */}
      <div className="surface-panel flex flex-wrap items-center justify-between gap-3 p-4">
        <div>
          <p className="mono-label text-accent">{initial ? "Edit Economic Insight" : "New Economic Insight"}</p>
          <h2 className="mt-0.5 text-base font-semibold text-ink">
            {title.trim() || "Untitled Observation"}
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <SegmentedControl
            options={[
              { value: "write", label: <><PenLine className="h-3 w-3" /> Compose</> },
              { value: "preview", label: <><Eye className="h-3 w-3" /> Preview</> },
            ]}
            value={mode}
            onChange={(v) => setMode(v as "write" | "preview")}
            ariaLabel="Editor view mode"
            size="sm"
          />
          <Button size="sm" variant="ghost" onClick={onCancel}>
            <X className="h-3.5 w-3.5" /> Cancel
          </Button>
          <Button size="sm" variant="outline" onClick={() => submitWithStatus("draft")}>
            {initial?.status === "published" ? "Move to Drafts" : "Save Draft"}
          </Button>
          {status === "scheduled" || scheduledFor ? (
            <Button size="sm" variant="subtle" onClick={() => submitWithStatus("scheduled")}>
              Schedule
            </Button>
          ) : null}
          <Button size="sm" variant="primary" onClick={() => submitWithStatus("published")}>
            <Check className="h-3.5 w-3.5" /> {initial?.status === "published" ? "Save Changes" : "Publish Now"}
          </Button>
        </div>
      </div>

      {/* Verification Guardrail Notice */}
      <div className="flex items-center gap-2.5 rounded-lg border border-accent/20 bg-accent-soft/40 px-4 py-2.5 text-xs text-muted">
        <ShieldCheck className="h-4 w-4 shrink-0 text-accent" />
        <span>
          <strong className="font-medium text-ink">Verification standard:</strong> Every figure and claim must trace to an official Maldivian or multilateral source (MMA, MSE, CMDA, or World Bank). Never publish unverified or fabricated statistics.
        </span>
      </div>

      {error ? (
        <div className="rounded-md border border-negative/30 bg-negative/10 px-4 py-2.5 text-xs text-negative">
          {error}
        </div>
      ) : null}

      {mode === "preview" ? (
        /* Live Editorial Preview */
        <div className="surface-panel space-y-6 p-6">
          <div className="flex flex-wrap items-center gap-2 border-b border-line pb-4">
            <Badge variant={INSIGHT_CONTENT_TYPE_META[contentType].badgeVariant}>
              {INSIGHT_CONTENT_TYPE_META[contentType].label}
            </Badge>
            <span className="font-mono text-[10.5px] text-muted">{formatDate(publishedAt, "long")}</span>
            {featured ? <Badge variant="accent">Featured</Badge> : null}
          </div>

          <div>
            <h1 className="text-2xl font-semibold tracking-[-0.03em] text-ink md:text-3xl">
              {title || "Untitled Economic Insight"}
            </h1>
            {shortDescription ? <p className="mt-2 text-sm leading-6 text-muted">{shortDescription}</p> : null}
          </div>

          {mainObservation ? (
            <div className="rounded-lg border border-accent/25 bg-accent-soft/45 p-4">
              <p className="mono-label text-accent">Main Observation</p>
              <p className="mt-1 text-sm font-medium leading-6 text-ink">{mainObservation}</p>
            </div>
          ) : null}

          {keyStats.some((s) => s.label && s.value) ? (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {keyStats
                .filter((s) => s.label && s.value)
                .map((s, idx) => (
                  <div key={idx} className="rounded-md border border-line bg-surface p-3">
                    <p className="font-mono text-[9.5px] uppercase text-faint">{s.label}</p>
                    <p className="num mt-1 font-mono text-lg font-semibold text-ink">{s.value}</p>
                    {s.context ? <p className="mt-0.5 font-mono text-[10px] text-muted">{s.context}</p> : null}
                  </div>
                ))}
            </div>
          ) : null}

          {coverImage ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={coverImage} alt={title} className="max-h-72 w-full rounded-lg border border-line object-cover" />
          ) : null}

          {chartKey ? (
            <EmbeddedMaldexChart chartKey={chartKey} annotation={chartAnnotation} height={260} />
          ) : null}

          {whyItMatters ? (
            <div className="rounded-lg border border-line bg-surface-2/35 p-4">
              <p className="mono-label mb-1">Why this matters</p>
              <p className="text-sm leading-6 text-ink/85">{whyItMatters}</p>
            </div>
          ) : null}

          {body ? <EditorialRichBody body={body} /> : null}
        </div>
      ) : (
        /* Structured Compose Form */
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
          <div className="space-y-5">
            <section className="surface-panel space-y-4 p-5">
              <div className="grid gap-4 sm:grid-cols-[1fr_200px]">
                <label className="block">
                  <span className="mono-label mb-1 block">Title *</span>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => handleTitleChange(e.target.value)}
                    placeholder="e.g., Usable reserves climb to US$ 174.6M in Q3"
                    className={inputClass}
                  />
                </label>

                <label className="block">
                  <span className="mono-label mb-1 block">Insight Format</span>
                  <select
                    value={contentType}
                    onChange={(e) => setContentType(e.target.value as InsightContentType)}
                    className={inputClass}
                  >
                    <option value="daily">Daily Insight</option>
                    <option value="weekly">Weekly Insight</option>
                    <option value="spotlight">Data Spotlight</option>
                    <option value="explainer">Economic Explained</option>
                  </select>
                </label>
              </div>

              <label className="block">
                <span className="mono-label mb-1 block">URL Slug</span>
                <input
                  type="text"
                  value={slug}
                  onChange={(e) => {
                    setSlugTouched(true);
                    setSlug(e.target.value);
                  }}
                  placeholder="auto-generated-from-title"
                  className={cn(inputClass, "font-mono text-[11px]")}
                />
              </label>

              <label className="block">
                <span className="mono-label mb-1 block">Short Description / Deck</span>
                <textarea
                  rows={2}
                  value={shortDescription}
                  onChange={(e) => setShortDescription(e.target.value)}
                  placeholder="1–2 sentence summary shown in the insights feed…"
                  className={inputClass}
                />
              </label>

              <label className="block">
                <span className="mono-label mb-1 block">Main Observation / Finding *</span>
                <textarea
                  rows={2}
                  value={mainObservation}
                  onChange={(e) => setMainObservation(e.target.value)}
                  placeholder="State the core verified data finding clearly…"
                  className={inputClass}
                />
              </label>

              <label className="block">
                <span className="mono-label mb-1 block">Why This Matters</span>
                <textarea
                  rows={3}
                  value={whyItMatters}
                  onChange={(e) => setWhyItMatters(e.target.value)}
                  placeholder="Explain in plain language why citizens, businesses, or analysts should care…"
                  className={inputClass}
                />
              </label>

              <label className="block">
                <span className="mono-label mb-1 block">Historical Comparison (Optional)</span>
                <textarea
                  rows={2}
                  value={historicalComparison}
                  onChange={(e) => setHistoricalComparison(e.target.value)}
                  placeholder="Compare against prior years, monsoon troughs, or pre-2020 baselines…"
                  className={inputClass}
                />
              </label>

              <label className="block">
                <span className="mono-label mb-1 block">Extended Analysis Body (Supports ## Headings & &gt; Quotes)</span>
                <textarea
                  rows={6}
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                  placeholder="Add deeper context and analytical paragraphs…"
                  className={cn(inputClass, "leading-6")}
                />
              </label>
            </section>

            {/* Key Statistics Builder */}
            <section className="surface-panel space-y-3 p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="mono-label">Supporting Figures</p>
                  <h3 className="text-xs font-semibold text-ink">Key Verified Statistics</h3>
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setKeyStats((prev) => [...prev, { label: "", value: "", context: "" }])}
                >
                  <Plus className="h-3 w-3" /> Add Figure
                </Button>
              </div>

              <div className="space-y-2">
                {keyStats.map((stat, idx) => (
                  <div key={idx} className="grid gap-2 sm:grid-cols-[1fr_130px_1fr_32px] sm:items-center">
                    <input
                      type="text"
                      value={stat.label}
                      onChange={(e) =>
                        setKeyStats((prev) =>
                          prev.map((s, i) => (i === idx ? { ...s, label: e.target.value } : s)),
                        )
                      }
                      placeholder="Label (e.g. Usable Reserves)"
                      className={inputClass}
                    />
                    <input
                      type="text"
                      value={stat.value}
                      onChange={(e) =>
                        setKeyStats((prev) =>
                          prev.map((s, i) => (i === idx ? { ...s, value: e.target.value } : s)),
                        )
                      }
                      placeholder="Value (US$ 174.6M)"
                      className={cn(inputClass, "font-mono")}
                    />
                    <input
                      type="text"
                      value={stat.context ?? ""}
                      onChange={(e) =>
                        setKeyStats((prev) =>
                          prev.map((s, i) => (i === idx ? { ...s, context: e.target.value } : s)),
                        )
                      }
                      placeholder="Context / period"
                      className={inputClass}
                    />
                    <button
                      type="button"
                      onClick={() => setKeyStats((prev) => prev.filter((_, i) => i !== idx))}
                      aria-label="Remove figure"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-md text-muted hover:bg-surface-2 hover:text-negative"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* Right Column: Chart Embed, Publishing, Cover, Taxonomy & SEO */}
          <div className="space-y-5">
            {/* Embedded Maldex Chart Selector */}
            <section className="surface-panel space-y-3 p-4">
              <p className="mono-label">Data Visualisation</p>
              <label className="block">
                <span className="mb-1 block text-xs font-medium text-ink">Connected Maldex Chart</span>
                <select
                  value={chartKey}
                  onChange={(e) => setChartKey(e.target.value as EmbeddedChartKey | "")}
                  className={inputClass}
                >
                  <option value="">No embedded chart</option>
                  {EMBEDDED_CHARTS.map((c) => (
                    <option key={c.key} value={c.key}>
                      {c.label} ({c.sourceOrg})
                    </option>
                  ))}
                </select>
              </label>

              {chartKey ? (
                <label className="block">
                  <span className="mb-1 block text-xs text-muted">Chart Annotation / Takeaway</span>
                  <input
                    type="text"
                    value={chartAnnotation}
                    onChange={(e) => setChartAnnotation(e.target.value)}
                    placeholder="Concise takeaway shown beneath the chart…"
                    className={inputClass}
                  />
                </label>
              ) : null}
            </section>

            {/* Publishing & Schedule */}
            <section className="surface-panel space-y-3 p-4">
              <p className="mono-label">Publishing & Schedule</p>

              <label className="block">
                <span className="mb-1 block text-xs text-muted">Publication Status</span>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as PublicationStatus)}
                  className={inputClass}
                >
                  <option value="draft">Draft (hidden from public)</option>
                  <option value="scheduled">Scheduled publication</option>
                  <option value="published">Published</option>
                </select>
              </label>

              <label className="block">
                <span className="mb-1 block text-xs text-muted">Display Date</span>
                <input
                  type="date"
                  value={publishedAt}
                  onChange={(e) => setPublishedAt(e.target.value)}
                  className={cn(inputClass, "font-mono")}
                />
              </label>

              {status === "scheduled" ? (
                <label className="block">
                  <span className="mb-1 block text-xs text-muted">Schedule Release Date & Time</span>
                  <input
                    type="datetime-local"
                    value={scheduledFor}
                    onChange={(e) => setScheduledFor(e.target.value)}
                    className={cn(inputClass, "font-mono")}
                  />
                </label>
              ) : null}

              <label className="flex items-center gap-2 pt-1 text-xs text-ink cursor-pointer">
                <input
                  type="checkbox"
                  checked={featured}
                  onChange={(e) => setFeatured(e.target.checked)}
                  className="rounded border-line accent-accent"
                />
                <span>Mark as Featured Insight on `/insights`</span>
              </label>
            </section>

            {/* Taxonomy & Author */}
            <section className="surface-panel space-y-3 p-4">
              <p className="mono-label">Classification & Sources</p>

              <label className="block">
                <span className="mb-1 block text-xs text-muted">Category</span>
                <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)} className={inputClass}>
                  {state.categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block">
                <span className="mb-1 block text-xs text-muted">Author</span>
                <select value={authorId} onChange={(e) => setAuthorId(e.target.value)} className={inputClass}>
                  {state.authors.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.name}
                    </option>
                  ))}
                </select>
              </label>

              <div>
                <span className="mb-1.5 block text-xs text-muted">Tags</span>
                <div className="flex flex-wrap gap-1.5">
                  {state.tags.map((t) => {
                    const selected = tagIds.includes(t.id);
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => toggleItem(tagIds, t.id, setTagIds)}
                        className={cn(
                          "rounded-xs border px-2 py-0.5 font-mono text-[10px] transition-colors",
                          selected
                            ? "border-accent bg-accent-soft text-accent"
                            : "border-line bg-surface text-muted hover:text-ink",
                        )}
                      >
                        #{t.name}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <span className="mb-1.5 block text-xs text-muted">Verified Sources *</span>
                <div className="space-y-1.5 max-h-40 overflow-y-auto scrollbar-thin">
                  {state.sources.map((s) => {
                    const selected = sourceIds.includes(s.id);
                    return (
                      <label
                        key={s.id}
                        className="flex items-start gap-2 rounded-md border border-line bg-surface-2/30 px-2.5 py-1.5 text-xs cursor-pointer"
                      >
                        <input
                          type="checkbox"
                          checked={selected}
                          onChange={() => toggleItem(sourceIds, s.id, setSourceIds)}
                          className="mt-0.5 accent-accent"
                        />
                        <span className="min-w-0">
                          <span className="block font-medium text-ink">{s.title}</span>
                          <span className="block font-mono text-[9.5px] text-faint">{s.organisation}</span>
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>
            </section>

            {/* Cover Image Upload & SEO */}
            <section className="surface-panel space-y-3 p-4">
              <p className="mono-label">Cover Image & SEO</p>

              <div className="space-y-2">
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-line bg-surface-2/60 px-3 py-1.5 text-xs font-medium text-ink hover:bg-surface-2">
                  <ImagePlus className="h-3.5 w-3.5 text-accent" />
                  <span>Upload Cover Image</span>
                  <input type="file" accept="image/*" onChange={handleCoverUpload} className="hidden" />
                </label>
                <input
                  type="url"
                  value={coverImage}
                  onChange={(e) => setCoverImage(e.target.value)}
                  placeholder="Or paste image URL…"
                  className={inputClass}
                />
                {coverImage ? (
                  <div className="relative overflow-hidden rounded-md border border-line">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={coverImage} alt="Cover preview" className="h-28 w-full object-cover" />
                    <button
                      type="button"
                      onClick={() => setCoverImage("")}
                      className="absolute right-1.5 top-1.5 rounded bg-ink/80 px-1.5 py-0.5 font-mono text-[9px] text-bg"
                    >
                      Remove
                    </button>
                  </div>
                ) : null}
              </div>

              <label className="block">
                <span className="mb-1 block text-xs text-muted">SEO Title</span>
                <input
                  type="text"
                  value={seoTitle}
                  onChange={(e) => setSeoTitle(e.target.value)}
                  placeholder={title || "Optional custom meta title"}
                  className={inputClass}
                />
              </label>

              <label className="block">
                <span className="mb-1 block text-xs text-muted">SEO Description</span>
                <textarea
                  rows={2}
                  value={seoDescription}
                  onChange={(e) => setSeoDescription(e.target.value)}
                  placeholder="Optional search engine summary…"
                  className={inputClass}
                />
              </label>
            </section>
          </div>
        </div>
      )}
    </div>
  );
}
