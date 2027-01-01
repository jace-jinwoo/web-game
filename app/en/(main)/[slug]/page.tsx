import { GamePage, gameMeta, slugs } from "../../../../components/pages/intl";

export const dynamicParams = false;
type P = { params: Promise<{ slug: string }> };
export const generateStaticParams = () => slugs("en");
export const generateMetadata = async ({ params }: P) => gameMeta("en", (await params).slug);
export default async function Page({ params }: P) {
  return <GamePage lang="en" slug={(await params).slug} />;
}
