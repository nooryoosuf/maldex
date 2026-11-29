import type { Metadata } from "next";
import { SEED_INSIGHTS } from "@/lib/editorial/seed";
import { InsightDetailView } from "@/components/insights/insight-detail-view";

export function generateStaticParams() {
  return SEED_INSIGHTS.map((insight) => ({ slug: insight.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const item = SEED_INSIGHTS.find((entry) => entry.slug === slug);
  if (!item) {
    return { title: "Economic Insight" };
  }
  return {
    title: item.seoTitle || item.title,
    description: item.seoDescription || item.shortDescription,
  };
}

export default async function InsightSlugPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <InsightDetailView slug={slug} />;
}
