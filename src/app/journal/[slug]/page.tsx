import type { Metadata } from "next";
import { SEED_ARTICLES } from "@/lib/editorial/seed";
import { JournalArticleView } from "@/components/journal/journal-article-view";

export function generateStaticParams() {
  return SEED_ARTICLES.map((article) => ({ slug: article.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const item = SEED_ARTICLES.find((entry) => entry.slug === slug);
  if (!item) {
    return { title: "Economic Journal" };
  }
  return {
    title: item.seoTitle || item.title,
    description: item.seoDescription || item.subtitle,
  };
}

export default async function JournalSlugPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <JournalArticleView slug={slug} />;
}
