import CategoryPage, { groupKeys } from "../../../../../components/pages/CategoryPage";
import { categoryMeta } from "../../../../../components/pages/intl";

export const dynamicParams = false;
type P = { params: Promise<{ group: string }> };
export const generateStaticParams = () => groupKeys("en").map((group) => ({ group }));
export const generateMetadata = async ({ params }: P) => categoryMeta("en", (await params).group);
export default async function Page({ params }: P) {
  return <CategoryPage lang="en" group={(await params).group} />;
}
