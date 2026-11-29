"use client";

import { useState } from "react";
import { ExternalLink, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { slugifyText, useEditorial } from "@/components/providers/editorial-provider";

const inputClass =
  "h-8 w-full rounded-md border border-line bg-surface px-2.5 text-xs text-ink placeholder:text-faint focus:border-line-strong focus:outline-none focus:ring-2 focus:ring-accent/15";

export function CategoriesManager() {
  const { state, saveCategory, deleteCategory } = useEditorial();
  const [name, setName] = useState("");
  const [section, setSection] = useState<"insights" | "journal" | "both">("both");
  const [description, setDescription] = useState("");

  const addCategory = () => {
    if (!name.trim()) return;
    const slug = slugifyText(name);
    saveCategory({
      id: `cat-${slug}-${Date.now().toString(36)}`,
      name: name.trim(),
      slug,
      section,
      description: description.trim() || `${name.trim()} publications and observations.`,
    });
    setName("");
    setDescription("");
  };

  return (
    <div className="grid gap-5 lg:grid-cols-[320px_minmax(0,1fr)]">
      <section className="surface-panel space-y-3 p-4 self-start">
        <p className="mono-label">Add Category</p>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Category name (e.g. Fisheries)"
          className={inputClass}
        />
        <select
          value={section}
          onChange={(e) => setSection(e.target.value as "insights" | "journal" | "both")}
          className={inputClass}
        >
          <option value="both">Insights & Journal</option>
          <option value="insights">Economic Insights only</option>
          <option value="journal">Economic Journal only</option>
        </select>
        <textarea
          rows={2}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Short desk description…"
          className="w-full rounded-md border border-line bg-surface px-2.5 py-2 text-xs text-ink placeholder:text-faint focus:border-line-strong focus:outline-none"
        />
        <Button size="sm" variant="primary" onClick={addCategory} className="w-full justify-center">
          <Plus className="h-3.5 w-3.5" /> Create Category
        </Button>
      </section>

      <section className="surface-panel divide-y divide-line/70 overflow-hidden">
        {state.categories.map((cat) => (
          <div key={cat.id} className="flex items-center justify-between gap-3 px-4 py-3">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-ink">{cat.name}</span>
                <Badge variant="outline">{cat.section}</Badge>
                <span className="font-mono text-[10px] text-faint">/{cat.slug}</span>
              </div>
              <p className="mt-0.5 text-xs text-muted">{cat.description}</p>
            </div>
            <button
              type="button"
              onClick={() => deleteCategory(cat.id)}
              aria-label={`Delete ${cat.name}`}
              className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-muted hover:bg-surface-2 hover:text-negative"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}
      </section>
    </div>
  );
}

export function TagsManager() {
  const { state, saveTag, deleteTag } = useEditorial();
  const [name, setName] = useState("");

  const addTag = () => {
    if (!name.trim()) return;
    const slug = slugifyText(name);
    saveTag({
      id: `tag-${slug}-${Date.now().toString(36)}`,
      name: name.trim(),
      slug,
    });
    setName("");
  };

  return (
    <div className="space-y-4">
      <section className="surface-panel flex flex-wrap items-center gap-2 p-4">
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              addTag();
            }
          }}
          placeholder="New topic tag (e.g. Sovereign Rating, Green Tax)…"
          className="h-8 flex-1 min-w-[220px] rounded-md border border-line bg-surface px-3 text-xs text-ink placeholder:text-faint focus:border-line-strong focus:outline-none"
        />
        <Button size="sm" variant="primary" onClick={addTag}>
          <Plus className="h-3.5 w-3.5" /> Add Tag
        </Button>
      </section>

      <section className="surface-panel p-4">
        <p className="mono-label mb-3">{state.tags.length} Active Tags</p>
        <div className="flex flex-wrap gap-2">
          {state.tags.map((tag) => (
            <span
              key={tag.id}
              className="inline-flex items-center gap-1.5 rounded-md border border-line bg-surface-2/50 px-2.5 py-1 text-xs text-ink"
            >
              <span className="font-mono text-[11px]">#{tag.name}</span>
              <button
                type="button"
                onClick={() => deleteTag(tag.id)}
                aria-label={`Remove ${tag.name}`}
                className="text-faint hover:text-negative"
              >
                <Trash2 className="h-3 w-3" />
              </button>
            </span>
          ))}
        </div>
      </section>
    </div>
  );
}

export function AuthorsManager() {
  const { state, saveAuthor, deleteAuthor } = useEditorial();
  const [name, setName] = useState("");
  const [role, setRole] = useState("");
  const [organisation, setOrganisation] = useState("Maldex Editorial");
  const [bio, setBio] = useState("");

  const addAuthor = () => {
    if (!name.trim()) return;
    const initials = name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase() ?? "")
      .join("");
    saveAuthor({
      id: `author-${slugifyText(name)}-${Date.now().toString(36)}`,
      name: name.trim(),
      slug: slugifyText(name),
      role: role.trim() || "Economic Contributor",
      organisation: organisation.trim() || "Maldex",
      bio: bio.trim() || "Contributor to Maldex Economic Insights and Journal.",
      monogram: initials || "MX",
    });
    setName("");
    setRole("");
    setBio("");
  };

  return (
    <div className="grid gap-5 lg:grid-cols-[320px_minmax(0,1fr)]">
      <section className="surface-panel space-y-3 p-4 self-start">
        <p className="mono-label">Add Author / Desk</p>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Author or research desk name"
          className={inputClass}
        />
        <input
          type="text"
          value={role}
          onChange={(e) => setRole(e.target.value)}
          placeholder="Role / beat (e.g. Fiscal Economist)"
          className={inputClass}
        />
        <input
          type="text"
          value={organisation}
          onChange={(e) => setOrganisation(e.target.value)}
          placeholder="Organisation"
          className={inputClass}
        />
        <textarea
          rows={3}
          value={bio}
          onChange={(e) => setBio(e.target.value)}
          placeholder="Short biographical note…"
          className="w-full rounded-md border border-line bg-surface px-2.5 py-2 text-xs text-ink placeholder:text-faint focus:border-line-strong focus:outline-none"
        />
        <Button size="sm" variant="primary" onClick={addAuthor} className="w-full justify-center">
          <Plus className="h-3.5 w-3.5" /> Add Author
        </Button>
      </section>

      <section className="surface-panel divide-y divide-line/70 overflow-hidden">
        {state.authors.map((author) => (
          <div key={author.id} className="flex items-start justify-between gap-3 px-4 py-3.5">
            <div className="flex items-start gap-3">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-line bg-surface-2 font-mono text-xs font-semibold text-ink">
                {author.monogram}
              </span>
              <div>
                <p className="text-xs font-semibold text-ink">
                  {author.name} <span className="font-normal text-muted">· {author.role}</span>
                </p>
                <p className="font-mono text-[10px] text-faint">{author.organisation}</p>
                <p className="mt-1 text-xs leading-5 text-muted">{author.bio}</p>
              </div>
            </div>
            {state.authors.length > 1 ? (
              <button
                type="button"
                onClick={() => deleteAuthor(author.id)}
                aria-label={`Remove ${author.name}`}
                className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-muted hover:bg-surface-2 hover:text-negative"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            ) : null}
          </div>
        ))}
      </section>
    </div>
  );
}

export function SourcesManager() {
  const { state, saveSource, deleteSource } = useEditorial();
  const [title, setTitle] = useState("");
  const [organisation, setOrganisation] = useState("");
  const [url, setUrl] = useState("");
  const [note, setNote] = useState("");

  const addSource = () => {
    if (!title.trim() || !organisation.trim() || !url.trim()) return;
    saveSource({
      id: `src-${slugifyText(title)}-${Date.now().toString(36)}`,
      title: title.trim(),
      organisation: organisation.trim(),
      url: url.trim(),
      note: note.trim() || undefined,
    });
    setTitle("");
    setOrganisation("");
    setUrl("");
    setNote("");
  };

  return (
    <div className="grid gap-5 lg:grid-cols-[330px_minmax(0,1fr)]">
      <section className="surface-panel space-y-3 p-4 self-start">
        <p className="mono-label">Register Verified Source</p>
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Publication / dataset title *"
          className={inputClass}
        />
        <input
          type="text"
          value={organisation}
          onChange={(e) => setOrganisation(e.target.value)}
          placeholder="Institution (e.g. Ministry of Finance) *"
          className={inputClass}
        />
        <input
          type="url"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="https://... *"
          className={inputClass}
        />
        <textarea
          rows={2}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Scope or methodology note…"
          className="w-full rounded-md border border-line bg-surface px-2.5 py-2 text-xs text-ink placeholder:text-faint focus:border-line-strong focus:outline-none"
        />
        <Button size="sm" variant="primary" onClick={addSource} className="w-full justify-center">
          <Plus className="h-3.5 w-3.5" /> Add Verified Source
        </Button>
      </section>

      <section className="surface-panel divide-y divide-line/70 overflow-hidden">
        {state.sources.map((src) => (
          <div key={src.id} className="flex items-start justify-between gap-3 px-4 py-3.5">
            <div className="min-w-0">
              <p className="text-xs font-semibold text-ink">{src.title}</p>
              <p className="font-mono text-[10px] text-accent">{src.organisation}</p>
              {src.note ? <p className="mt-1 text-xs text-muted">{src.note}</p> : null}
              <a
                href={src.url}
                target="_blank"
                rel="noreferrer"
                className="mt-1 inline-flex items-center gap-1 font-mono text-[10px] text-muted hover:text-ink"
              >
                {src.url} <ExternalLink className="h-2.5 w-2.5" />
              </a>
            </div>
            {state.sources.length > 1 ? (
              <button
                type="button"
                onClick={() => deleteSource(src.id)}
                aria-label={`Delete ${src.title}`}
                className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-muted hover:bg-surface-2 hover:text-negative"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            ) : null}
          </div>
        ))}
      </section>
    </div>
  );
}
