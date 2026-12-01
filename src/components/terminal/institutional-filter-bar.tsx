"use client";

import { Filter, Layers, RotateCcw } from "lucide-react";
import {
  INSTITUTIONAL_LAYERS,
  INSTITUTION_CHIPS,
  MACRO_THEMES,
  type InstitutionalLayerId,
  type MacroThemeId,
} from "@/lib/data/institutional-layers";
import { cn } from "@/lib/cn";

export function InstitutionalFilterBar({
  activeLayer,
  onLayerChange,
  activeTheme,
  onThemeChange,
  activeInstitution,
  onInstitutionChange,
  onReset,
}: {
  activeLayer: InstitutionalLayerId;
  onLayerChange: (layer: InstitutionalLayerId) => void;
  activeTheme: MacroThemeId;
  onThemeChange: (theme: MacroThemeId) => void;
  activeInstitution: string;
  onInstitutionChange: (inst: string) => void;
  onReset: () => void;
}) {
  const hasActiveFilter = activeLayer !== "all" || activeTheme !== "all" || activeInstitution !== "All";
  const selectedLayerObj = INSTITUTIONAL_LAYERS.find((l) => l.id === activeLayer);

  return (
    <div className="rounded-lg border border-line bg-surface p-3.5 shadow-[0_1px_3px_rgba(15,23,32,0.03)]">
      {/* Row 1: 5-Layer Institutional Architecture Selector */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line/70 pb-3">
        <div className="flex items-center gap-2">
          <Layers className="h-3.5 w-3.5 text-accent" />
          <span className="mono-label text-ink">5-Layer Institutional Architecture</span>
          <span className="hidden font-mono text-[9.5px] text-faint sm:inline">
            · April 2026 Maldives Cabinet & Regulatory Map
          </span>
        </div>

        {hasActiveFilter ? (
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1 rounded-xs border border-accent/35 bg-accent-soft px-2 py-0.5 font-mono text-[9.5px] font-medium uppercase tracking-[0.07em] text-accent transition-colors hover:bg-accent/15"
          >
            <RotateCcw className="h-2.5 w-2.5" /> Reset cross-filters
          </button>
        ) : null}
      </div>

      <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-6">
        <button
          type="button"
          onClick={() => onLayerChange("all")}
          className={cn(
            "rounded-md border px-3 py-2 text-left transition-all",
            activeLayer === "all"
              ? "border-accent bg-accent-soft/65 text-ink shadow-xs"
              : "border-line bg-surface-2/30 text-muted hover:border-line-strong hover:text-ink",
          )}
        >
          <p className="font-mono text-[9px] uppercase tracking-[0.09em] text-accent">All 5 Layers</p>
          <p className="mt-0.5 text-xs font-semibold text-ink">Full System View</p>
          <p className="mt-0.5 truncate font-mono text-[9.5px] text-faint">13 ministries & agencies</p>
        </button>

        {INSTITUTIONAL_LAYERS.map((layer) => {
          const isSelected = activeLayer === layer.id;
          return (
            <button
              key={layer.id}
              type="button"
              onClick={() => onLayerChange(isSelected ? "all" : layer.id)}
              className={cn(
                "rounded-md border px-3 py-2 text-left transition-all",
                isSelected
                  ? "border-accent bg-accent-soft/65 text-ink shadow-xs"
                  : "border-line bg-surface-2/30 text-muted hover:border-line-strong hover:text-ink",
              )}
            >
              <p className="font-mono text-[9px] uppercase tracking-[0.09em] text-accent">Layer {layer.number}</p>
              <p className="mt-0.5 truncate text-xs font-semibold text-ink">{layer.shortTitle}</p>
              <p className="mt-0.5 truncate font-mono text-[9.5px] text-faint">
                {layer.institutions.join(" · ")}
              </p>
            </button>
          );
        })}
      </div>

      {selectedLayerObj ? (
        <div className="mt-2.5 rounded-md border border-accent/25 bg-accent-soft/35 px-3 py-2 text-xs text-muted">
          <strong className="font-semibold text-ink">{selectedLayerObj.title}:</strong> {selectedLayerObj.subtitle}
        </div>
      ) : null}

      {/* Row 2: Macro Theme & Institution Cross-Filters */}
      <div className="mt-3 flex flex-col gap-2.5 border-t border-line/70 pt-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="mr-1 inline-flex items-center gap-1 font-mono text-[9.5px] uppercase tracking-[0.08em] text-faint">
            <Filter className="h-3 w-3" /> Theme:
          </span>
          {MACRO_THEMES.map((theme) => (
            <button
              key={theme.id}
              type="button"
              onClick={() => onThemeChange(theme.id)}
              className={cn(
                "rounded-xs border px-2 py-1 font-mono text-[9.5px] font-medium uppercase tracking-[0.06em] transition-colors",
                activeTheme === theme.id
                  ? "border-ink bg-ink text-bg"
                  : "border-line bg-surface text-muted hover:border-line-strong hover:text-ink",
              )}
            >
              {theme.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-1">
          <span className="mr-1 font-mono text-[9.5px] uppercase tracking-[0.08em] text-faint">Body:</span>
          {INSTITUTION_CHIPS.map((inst) => (
            <button
              key={inst}
              type="button"
              onClick={() => onInstitutionChange(inst)}
              className={cn(
                "rounded-xs border px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.06em] transition-colors",
                activeInstitution === inst
                  ? "border-accent bg-accent text-white"
                  : "border-line bg-surface-2/50 text-muted hover:border-line-strong hover:text-ink",
              )}
            >
              {inst}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
