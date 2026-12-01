"use client";

import { useState } from "react";
import { BarChart3, Check, Clock, Eye, Heading2, ImagePlus, PenLine, Plus, Quote, ShieldCheck, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { SegmentedControl } from "@/components/ui/segmented";
import { EditorialRichBody } from "@/components/editorial/rich-content";
import { estimateReadingTime, slugifyText, useEditorial } from "@/components/providers/editorial-provider";
import {
  EMBEDDED_CHARTS,
  type ArticleEmbeddedChart,
  type EmbeddedChartKey,
  type JournalArticle,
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

export function ArticleEditor({
  initial,
  onSaved,
  onCancel,
}: {
  initial?: JournalArticle | null;
  onSaved: (article: JournalArticle) => void;
  onCancel: () => void;
}) {
  const { state, getCategoryById, getAuthorById } = useEditorial();
  const today = new Date().toISOString().slice(0, 10);

  const [mode, setMode] = useState<"write" | "preview">("write");
  const [title, setTitle] = useState(initial?.title ?? "");
  const [slug, setSlug] = useState(initial?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(Boolean(initial?.slug));
  const [subtitle, setSubtitle] = useState(initial?.subtitle ?? "");
  const [body, setBody] = useState(initial?.body ?? "");
  const [categoryId, setCategoryId] = useState(initial?.categoryId ?? "cat-economy");
  const [authorId, setAuthorId] = useState(initial?.authorId ?? state.authors[0]?.id ?? "author-research-desk");
  const [tagIds, setTagIds] = useState<string[]>(initial?.tagIds ?? []);
  const [sourceIds, setSourceIds] = useState<string[]>(
    initial?.sourceIds?.length ? initial.sourceIds : [state.sources[0]?.id ?? "src-mma-stats"],
  );
  const [keyFigures, setKeyFigures] = useState<KeyStatistic[]>(
    initial?.keyFigures?.length ? initial.keyFigures : [{ label: "", value: "", context: "" }],
  );
  const [embeddedCharts, setEmbeddedCharts] = useState<ArticleEmbeddedChart[]>(initial?.embeddedCharts ?? []);
  const [chartToInsert, setChartToInsert] = useState<EmbeddedChartKey>("mma-reserves");
  const [coverImage, setCoverImage] = useState(initial?.coverImage ?? "");
  const [coverCaption, setCoverCaption] = useState(initial?.coverCaption ?? "");
  const [featured, setFeatured] = useState(initial?.featured ?? false);
  const [editorsPick, setEditorsPick] = useState(initial?.editorsPick ?? false);
  const [isMonthlyReport, setIsMonthlyReport] = useState(initial?.isMonthlyReport ?? false);
  const [reportPeriod, setReportPeriod] = useState(initial?.reportPeriod ?? "");
  const [status, setStatus] = useState<PublicationStatus>(initial?.status ?? "draft");
  const [publishedAt, setPublishedAt] = useState(initial?.publishedAt ?? today);
  const [scheduledFor, setScheduledFor] = useState(initial?.scheduledFor ?? "");
  const [seoTitle, setSeoTitle] = useState(initial?.seoTitle ?? "");
  const [seoDescription, setSeoDescription] = useState(initial?.seoDescription ?? "");
  const [error, setError] = useState<string | null>(null);

  const readingTime = estimateReadingTime(body, embeddedCharts.length);

  const handleTitleChange = (val: string) => {
    setTitle(val);
    if (!slugTouched) setSlug(slugifyText(val));
  };

  const toggleItem = (list: string[], id: string, setter: (next: string[]) => void) => {
    setter(list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);
  };

  const appendBlock = (snippet: string) => {
    setBody((prev) => `${prev.trimEnd()}\n\n${snippet}\n`);
  };

  const insertInteractiveChart = () => {
    const meta = EMBEDDED_CHARTS.find((c) => c.key === chartToInsert);
    appendBlock(`{{chart:${chartToInsert}}}`);
    if (!embeddedCharts.some((c) => c.chartKey === chartToInsert)) {
      setEmbeddedCharts((prev) => [
        ...prev,
        { chartKey: chartToInsert, title: meta?.label, caption: `Source: ${meta?.sourceOrg}` },
      ]);
    }
  };

  const handleCoverUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const dataUrl = await readImageFileAsDataUrl(file);
    setCoverImage(dataUrl);
  };

  const submitWithStatus = (targetStatus: PublicationStatus) => {
    if (!title.trim()) {
      setError("Please enter an article title.");
      return;
    }
    if (!subtitle.trim()) {
      setError("Please enter a subtitle / introduction.");
      return;
    }
    if (!body.trim()) {
      setError("Article body cannot be empty.");
      return;
    }
    if (sourceIds.length === 0) {
      setError("Select at least one official source citation before saving.");
      return;
    }
    if (targetStatus === "scheduled" && !scheduledFor) {
      setError("Choose a scheduled release date and time.");
      return;
    }

    const finalSlug = slugifyText(slug || title) || `article-${Date.now()}`;
    const cleanedFigures = keyFigures.filter((f) => f.label.trim() && f.value.trim());

    const record: JournalArticle = {
      id: initial?.id ?? `journal-${Date.now()}`,
      slug: finalSlug,
      title: title.trim(),
      subtitle: subtitle.trim(),
      authorId,
      categoryId,
      tagIds,
      coverImage: coverImage.trim() || undefined,
      coverCaption: coverCaption.trim() || undefined,
      body: body.trim(),
      keyFigures: cleanedFigures,
      embeddedCharts,
      tableBlock: initial?.tableBlock,
      tableBlocks: initial?.tableBlocks,
      sourceIds,
      readingTimeMinutes: readingTime,
      featured,
      editorsPick,
      isMonthlyReport,
      reportPeriod: isMonthlyReport ? reportPeriod.trim() || undefined : undefined,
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
      {/* Top Studio Action Bar */}
      <div className="surface-panel flex flex-wrap items-center justify-between gap-3 p-4">
        <div>
          <p className="mono-label text-accent">{initial ? "Edit Journal Article" : "New Journal Article"}</p>
          <div className="mt-0.5 flex items-center gap-2">
            <h2 className="text-base font-semibold text-ink">{title.trim() || "Untitled Research Essay"}</h2>
            <span className="inline-flex items-center gap-1 font-mono text-[10px] text-faint">
              <Clock className="h-3 w-3" /> ~{readingTime} min read
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <SegmentedControl
            options={[
              { value: "write", label: <><PenLine className="h-3 w-3" /> Write</> },
              { value: "preview", label: <><Eye className="h-3 w-3" /> Preview</> },
            ]}
            value={mode}
            onChange={(v) => setMode(v as "write" | "preview")}
            ariaLabel="Article editor mode"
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
            <Check className="h-3.5 w-3.5" /> {initial?.status === "published" ? "Save Changes" : "Publish Article"}
          </Button>
        </div>
      </div>

      {/* Editorial Standard Notice */}
      <div className="flex items-center gap-2.5 rounded-lg border border-accent/20 bg-accent-soft/40 px-4 py-2.5 text-xs text-muted">
        <ShieldCheck className="h-4 w-4 shrink-0 text-accent" />
        <span>
          <strong className="font-medium text-ink">Journal editorial rule:</strong> Embed live verified Maldex charts via the toolbar and cite primary sources. Never fabricate economic figures.
        </span>
      </div>

      {error ? (
        <div className="rounded-md border border-negative/30 bg-negative/10 px-4 py-2.5 text-xs text-negative">
          {error}
        </div>
      ) : null}

      {mode === "preview" ? (
        /* Magazine Article Preview */
        <div className="surface-panel p-6 sm:p-8">
          <div className="mx-auto max-w-[68ch]">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.12em] text-accent">
                {getCategoryById(categoryId)?.name ?? "Journal"}
              </span>
              {isMonthlyReport ? <Badge variant="outline">Monthly Briefing</Badge> : null}
              <span>·</span>
              <span className="font-mono text-[10.5px] text-muted">{formatDate(publishedAt, "long")}</span>
              <span>·</span>
              <span className="font-mono text-[10.5px] text-muted">{readingTime} min read</span>
            </div>

            <h1 className="mt-3 text-balance text-3xl font-semibold leading-tight tracking-[-0.035em] text-ink">
              {title || "Untitled Article"}
            </h1>
            <p className="mt-3 text-base leading-7 text-muted">{subtitle}</p>

            <p className="mt-4 border-b border-line pb-4 text-xs text-muted">
              By <strong className="font-medium text-ink">{getAuthorById(authorId)?.name ?? "Maldex Editorial"}</strong>
            </p>

            {coverImage ? (
              <figure className="my-6 overflow-hidden rounded-lg border border-line">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={coverImage} alt={title} className="max-h-80 w-full object-cover" />
                {coverCaption ? (
                  <figcaption className="border-t border-line bg-surface-2/40 px-3 py-1.5 font-mono text-[10px] text-muted">
                    {coverCaption}
                  </figcaption>
                ) : null}
              </figure>
            ) : null}

            <div className="mt-6">
              <EditorialRichBody
                body={body}
                embeddedCharts={embeddedCharts}
                tableBlock={initial?.tableBlock}
                tableBlocks={initial?.tableBlocks}
              />
            </div>
          </div>
        </div>
      ) : (
        /* Two-Column Writing & Metadata Studio */
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1.65fr)_minmax(0,1fr)]">
          <div className="space-y-5">
            <section className="surface-panel space-y-4 p-5">
              <label className="block">
                <span className="mono-label mb-1 block">Headline *</span>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => handleTitleChange(e.target.value)}
                  placeholder="Enter research essay or report headline…"
                  className={cn(inputClass, "text-sm font-medium")}
                />
              </label>

              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block">
                  <span className="mono-label mb-1 block">URL Slug</span>
                  <input
                    type="text"
                    value={slug}
                    onChange={(e) => {
                      setSlugTouched(true);
                      setSlug(e.target.value);
                    }}
                    className={cn(inputClass, "font-mono text-[11px]")}
                  />
                </label>

                <label className="block">
                  <span className="mono-label mb-1 block">Publication Desk / Category</span>
                  <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)} className={inputClass}>
                    {state.categories
                      .filter((c) => c.section === "journal" || c.section === "both")
                      .map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                  </select>
                </label>
              </div>

              <label className="block">
                <span className="mono-label mb-1 block">Subtitle / Standfirst *</span>
                <textarea
                  rows={2}
                  value={subtitle}
                  onChange={(e) => setSubtitle(e.target.value)}
                  placeholder="Concise deck framing the central question and analytical scope…"
                  className={inputClass}
                />
              </label>

              {/* Editorial Formatting & Live Chart Insertion Toolbar */}
              <div className="rounded-md border border-line bg-surface-2/50 p-2.5">
                <div className="flex flex-wrap items-center gap-1.5">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => appendBlock("## Section Heading")}
                    className="h-7 px-2 text-[11px]"
                  >
                    <Heading2 className="h-3.5 w-3.5" /> Heading
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => appendBlock("> Key analytical pull-quote highlighted in the margin.")}
                    className="h-7 px-2 text-[11px]"
                  >
                    <Quote className="h-3.5 w-3.5" /> Pull Quote
                  </Button>

                  <div className="ml-auto flex flex-wrap items-center gap-1.5">
                    <select
                      value={chartToInsert}
                      onChange={(e) => setChartToInsert(e.target.value as EmbeddedChartKey)}
                      aria-label="Choose Maldex chart to embed"
                      className="h-7 rounded-md border border-line bg-surface px-2 text-[11px] text-ink"
                    >
                      {EMBEDDED_CHARTS.map((c) => (
                        <option key={c.key} value={c.key}>
                          {c.label}
                        </option>
                      ))}
                    </select>
                    <Button size="sm" variant="accent" onClick={insertInteractiveChart} className="h-7 px-2.5 text-[11px]">
                      <BarChart3 className="h-3 w-3" /> Embed Chart
                    </Button>
                  </div>
                </div>
              </div>

              <label className="block">
                <span className="mono-label mb-1 block">
                  Article Body * (Use `## ` for headings, `&gt; ` for quotes, `**bold**`, and `{"{{chart:key}}"}`)
                </span>
                <textarea
                  rows={16}
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                  placeholder="Write your article in clean paragraphs…"
                  className={cn(inputClass, "font-sans text-[13px] leading-6")}
                />
              </label>
            </section>

            {/* Key Figures Strip Builder */}
            <section className="surface-panel space-y-3 p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="mono-label">Summary Strip</p>
                  <h3 className="text-xs font-semibold text-ink">Headline Figures (Optional)</h3>
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setKeyFigures((prev) => [...prev, { label: "", value: "", context: "" }])}
                >
                  <Plus className="h-3 w-3" /> Add Figure
                </Button>
              </div>
              <div className="space-y-2">
                {keyFigures.map((fig, idx) => (
                  <div key={idx} className="grid gap-2 sm:grid-cols-[1fr_130px_1fr_32px] sm:items-center">
                    <input
                      type="text"
                      value={fig.label}
                      onChange={(e) =>
                        setKeyFigures((prev) =>
                          prev.map((f, i) => (i === idx ? { ...f, label: e.target.value } : f)),
                        )
                      }
                      placeholder="Metric label"
                      className={inputClass}
                    />
                    <input
                      type="text"
                      value={fig.value}
                      onChange={(e) =>
                        setKeyFigures((prev) =>
                          prev.map((f, i) => (i === idx ? { ...f, value: e.target.value } : f)),
                        )
                      }
                      placeholder="15.42 MVR"
                      className={cn(inputClass, "font-mono")}
                    />
                    <input
                      type="text"
                      value={fig.context ?? ""}
                      onChange={(e) =>
                        setKeyFigures((prev) =>
                          prev.map((f, i) => (i === idx ? { ...f, context: e.target.value } : f)),
                        )
                      }
                      placeholder="Source / period note"
                      className={inputClass}
                    />
                    <button
                      type="button"
                      onClick={() => setKeyFigures((prev) => prev.filter((_, i) => i !== idx))}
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

          {/* Right Rail: Publication, Author, Cover, Citations & SEO */}
          <div className="space-y-5">
            <section className="surface-panel space-y-3 p-4">
              <p className="mono-label">Publishing & Curation</p>

              <label className="block">
                <span className="mb-1 block text-xs text-muted">Status</span>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as PublicationStatus)}
                  className={inputClass}
                >
                  <option value="draft">Draft</option>
                  <option value="scheduled">Scheduled</option>
                  <option value="published">Published</option>
                </select>
              </label>

              <label className="block">
                <span className="mb-1 block text-xs text-muted">Publication Date</span>
                <input
                  type="date"
                  value={publishedAt}
                  onChange={(e) => setPublishedAt(e.target.value)}
                  className={cn(inputClass, "font-mono")}
                />
              </label>

              {status === "scheduled" ? (
                <label className="block">
                  <span className="mb-1 block text-xs text-muted">Scheduled For</span>
                  <input
                    type="datetime-local"
                    value={scheduledFor}
                    onChange={(e) => setScheduledFor(e.target.value)}
                    className={cn(inputClass, "font-mono")}
                  />
                </label>
              ) : null}

              <div className="space-y-2 border-t border-line/60 pt-2.5 text-xs">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={featured}
                    onChange={(e) => setFeatured(e.target.checked)}
                    className="accent-accent"
                  />
                  <span>Lead Featured Essay on `/journal`</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editorsPick}
                    onChange={(e) => setEditorsPick(e.target.checked)}
                    className="accent-accent"
                  />
                  <span>Include in Editor’s Picks</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isMonthlyReport}
                    onChange={(e) => setIsMonthlyReport(e.target.checked)}
                    className="accent-accent"
                  />
                  <span>Monthly Briefing / Research Report</span>
                </label>
                {isMonthlyReport ? (
                  <input
                    type="text"
                    value={reportPeriod}
                    onChange={(e) => setReportPeriod(e.target.value)}
                    placeholder="Edition (e.g. December 2026)"
                    className={inputClass}
                  />
                ) : null}
              </div>
            </section>

            <section className="surface-panel space-y-3 p-4">
              <p className="mono-label">Author, Tags & Citations</p>

              <label className="block">
                <span className="mb-1 block text-xs text-muted">Author</span>
                <select value={authorId} onChange={(e) => setAuthorId(e.target.value)} className={inputClass}>
                  {state.authors.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.name} ({a.role})
                    </option>
                  ))}
                </select>
              </label>

              <div>
                <span className="mb-1.5 block text-xs text-muted">Article Tags</span>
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
                <span className="mb-1.5 block text-xs text-muted">Source Citations *</span>
                <div className="space-y-1.5 max-h-40 overflow-y-auto scrollbar-thin">
                  {state.sources.map((s) => (
                    <label
                      key={s.id}
                      className="flex items-start gap-2 rounded-md border border-line bg-surface-2/30 px-2.5 py-1.5 text-xs cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={sourceIds.includes(s.id)}
                        onChange={() => toggleItem(sourceIds, s.id, setSourceIds)}
                        className="mt-0.5 accent-accent"
                      />
                      <span className="min-w-0">
                        <span className="block font-medium text-ink">{s.title}</span>
                        <span className="block font-mono text-[9.5px] text-faint">{s.organisation}</span>
                      </span>
                    </label>
                  ))}
                </div>
              </div>
            </section>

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
                  placeholder="Or paste cover image URL…"
                  className={inputClass}
                />
                <input
                  type="text"
                  value={coverCaption}
                  onChange={(e) => setCoverCaption(e.target.value)}
                  placeholder="Cover caption / credit…"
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
                  placeholder={title || "Custom meta title"}
                  className={inputClass}
                />
              </label>
              <label className="block">
                <span className="mb-1 block text-xs text-muted">SEO Description</span>
                <textarea
                  rows={2}
                  value={seoDescription}
                  onChange={(e) => setSeoDescription(e.target.value)}
                  placeholder="Search engine description…"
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
