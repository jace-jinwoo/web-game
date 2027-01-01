import { GamePage, gameMeta, slugs } from "../../../../components/pages/intl";

export const dynamicParams = false;
type P = { params: Promise<{ slug: string }> };
export const generateStaticParams = () => slugs("ja");
export const generateMetadata = async ({ params }: P) => gameMeta("ja", (await params).slug);
export default async function Page({ params }: P) {
  return <GamePage lang="ja" slug={(await params).slug} />;
}
