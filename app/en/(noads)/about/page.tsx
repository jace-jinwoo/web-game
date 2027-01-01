import DocPage from "../../../../components/pages/DocPage";
import { docMeta } from "../../../../components/pages/intl";

export const metadata = docMeta("en", "about");
export default function Page() {
  return <DocPage lang="en" doc="about" />;
}
