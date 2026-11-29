import type { Metadata } from "next";
import Link from "next/link";
import { BookOpen, PenSquare } from "lucide-react";
import { PageContainer } from "@/components/ui/page-container";
import { PageHeader } from "@/components/ui/page-header";
import { Badge } from "@/components/ui/badge";
import { InsightsFeed } from "@/components/insights/insights-feed";

export const metadata: Metadata = {
  title: "Economic Insights",
  description:
    "Short, data-driven observations, weekly synthesis, data spotlights, and plain-language explainers on the Maldivian economy and financial markets.",
};

export default function InsightsPage() {
  return (
    <PageContainer>
      <PageHeader
        eyebrow="Economic Insights"
        title="Concise observations from verified Maldivian data"
        description={
          <>
            Daily and weekly briefings, single-statistic spotlights, and plain-language explainers anchored directly to
            official Maldives Monetary Authority, MSE, CMDA, and World Bank datasets.
          </>
        }
        actions={
          <div className="flex items-center gap-2">
            <Link
              href="/journal"
              className="inline-flex h-9 items-center gap-2 rounded-md border border-line bg-surface px-3 text-xs font-medium text-ink transition-colors hover:bg-surface-2"
            >
              <BookOpen className="h-3.5 w-3.5 text-accent" /> Economic Journal
            </Link>
            <Link
              href="/admin?tab=insights"
              className="inline-flex h-9 items-center gap-1.5 rounded-md border border-line bg-surface px-3 text-xs font-medium text-muted transition-colors hover:bg-surface-2 hover:text-ink"
            >
              <PenSquare className="h-3.5 w-3.5" /> New Insight
            </Link>
          </div>
        }
        meta={
          <>
            <Badge variant="accent">Daily & Weekly</Badge>
            <Badge variant="warning">Data Spotlights</Badge>
            <Badge variant="outline">Economic Explained</Badge>
            <span className="h-3 w-px bg-line-strong" />
            <span>Every statistic linked to its official source</span>
          </>
        }
      />

      <div className="mt-7">
        <InsightsFeed />
      </div>
    </PageContainer>
  );
}
