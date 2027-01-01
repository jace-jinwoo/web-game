import DocPage from "../../../../components/pages/DocPage";
import { docMeta } from "../../../../components/pages/intl";

export const metadata = docMeta("ja", "about");
export default function Page() {
  return <DocPage lang="ja" doc="about" />;
}
