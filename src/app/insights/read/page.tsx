"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { PageContainer } from "@/components/ui/page-container";
import { InsightDetailView } from "@/components/insights/insight-detail-view";

function InsightReaderInner() {
  const params = useSearchParams();
  const slug = params.get("slug") ?? "";
  return <InsightDetailView slug={slug} />;
}

export default function InsightReadPage() {
  return (
    <Suspense
      fallback={
        <PageContainer className="py-12">
          <div className="h-48 rounded-lg skeleton" />
        </PageContainer>
      }
    >
      <InsightReaderInner />
    </Suspense>
  );
}
