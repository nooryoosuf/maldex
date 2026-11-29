"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { PageContainer } from "@/components/ui/page-container";
import { JournalArticleView } from "@/components/journal/journal-article-view";

function JournalReaderInner() {
  const params = useSearchParams();
  const slug = params.get("slug") ?? "";
  return <JournalArticleView slug={slug} />;
}

export default function JournalReadPage() {
  return (
    <Suspense
      fallback={
        <PageContainer className="py-12">
          <div className="h-56 rounded-lg skeleton" />
        </PageContainer>
      }
    >
      <JournalReaderInner />
    </Suspense>
  );
}
