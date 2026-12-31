import type { Metadata } from "next";
import CategoryPage, { groupKeys } from "../../../../components/pages/CategoryPage";
import type { Group } from "../../../../lib/catalog/types";
import { CATEGORY_SEO } from "../../../../lib/categories";
import { pageMetadata } from "../../../../lib/seo";

export const dynamicParams = false;
type P = { params: Promise<{ group: string }> };
export const generateStaticParams = () => groupKeys("ko").map((group) => ({ group }));
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { group } = await params;
  const seo = CATEGORY_SEO[group as Group];
  return seo ? pageMetadata(`/category/${group}`, seo.seoTitle, seo.description) : {};
}
export default async function Page({ params }: P) {
  return <CategoryPage group={(await params).group} />;
}
