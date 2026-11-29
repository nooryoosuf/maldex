import type { Metadata } from "next";
import Link from "next/link";
import { PenSquare, Sparkles } from "lucide-react";
import { PageContainer } from "@/components/ui/page-container";
import { PageHeader } from "@/components/ui/page-header";
import { JournalHome } from "@/components/journal/journal-home";

export const metadata: Metadata = {
  title: "Economic Journal",
  description:
    "Independent research essays, policy analysis, explainers, and monthly briefings on the Maldivian economy, public finance, tourism, banking, and capital markets.",
};

export default function JournalPage() {
  return (
    <PageContainer>
      <PageHeader
        eyebrow="Maldex Economic Journal"
        title="Research & analysis on the Maldivian economy"
        description={
          <>
            Long-form essays, structural explainers, and monthly economic briefings integrating official central bank,
            exchange, fiscal, and multilateral datasets directly into the narrative.
          </>
        }
        actions={
          <div className="flex items-center gap-2">
            <Link
              href="/insights"
              className="inline-flex h-9 items-center gap-2 rounded-md border border-line bg-surface px-3 text-xs font-medium text-ink transition-colors hover:bg-surface-2"
            >
              <Sparkles className="h-3.5 w-3.5 text-accent" /> Economic Insights
            </Link>
            <Link
              href="/admin?tab=articles"
              className="inline-flex h-9 items-center gap-1.5 rounded-md border border-line bg-surface px-3 text-xs font-medium text-muted transition-colors hover:bg-surface-2 hover:text-ink"
            >
              <PenSquare className="h-3.5 w-3.5" /> Write Article
            </Link>
          </div>
        }
        meta={
          <>
            <span className="font-mono text-[10.5px] uppercase tracking-[0.09em]">9 Research Desks</span>
            <span className="h-3 w-px bg-line-strong" />
            <span>Interactive embedded Maldex charts</span>
            <span className="h-3 w-px bg-line-strong" />
            <span>Traceable citations</span>
          </>
        }
      />

      <div className="mt-7">
        <JournalHome />
      </div>
    </PageContainer>
  );
}
