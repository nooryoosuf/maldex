import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { BookOpen, Sparkles } from "lucide-react";
import { PageContainer } from "@/components/ui/page-container";
import { PageHeader } from "@/components/ui/page-header";
import { AdminStudio } from "@/components/admin/admin-studio";

export const metadata: Metadata = {
  title: "Editorial Studio · Admin",
  description:
    "Manage Economic Insights, Economic Journal articles, categories, tags, authors, sources, and featured curation on Maldex.",
};

export default function AdminPage() {
  return (
    <PageContainer>
      <PageHeader
        eyebrow="Editorial Studio · CMS"
        title="Publish Economic Insights & Journal Research"
        description={
          <>
            Compose, preview, schedule, and curate data-driven observations and long-form research articles with live
            embedded Maldex visualisations and verified source citations.
          </>
        }
        actions={
          <div className="flex items-center gap-2">
            <Link
              href="/insights"
              className="inline-flex h-9 items-center gap-1.5 rounded-md border border-line bg-surface px-3 text-xs font-medium text-ink transition-colors hover:bg-surface-2"
            >
              <Sparkles className="h-3.5 w-3.5 text-accent" /> Insights Feed
            </Link>
            <Link
              href="/journal"
              className="inline-flex h-9 items-center gap-1.5 rounded-md border border-line bg-surface px-3 text-xs font-medium text-ink transition-colors hover:bg-surface-2"
            >
              <BookOpen className="h-3.5 w-3.5 text-accent" /> Economic Journal
            </Link>
          </div>
        }
      />

      <div className="mt-6">
        <Suspense fallback={<div className="h-64 rounded-lg skeleton" />}>
          <AdminStudio />
        </Suspense>
      </div>
    </PageContainer>
  );
}
