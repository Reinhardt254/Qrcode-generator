import { TextFormatterTool } from "@/components/tools/text-formatter-tool";

export const metadata = {
  title: "Case & Text Formatter",
  description:
    "Convert text case, trim whitespace, remove empty or duplicate lines, and sort text instantly.",
};

export default function TextFormatterPage() {
  return <TextFormatterTool />;
}
