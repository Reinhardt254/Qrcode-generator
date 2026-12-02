import { UrlCleanerTool } from "@/components/tools/url-cleaner-tool";

export const metadata = {
  title: "Slug & URL Cleaner",
  description:
    "Strip UTM and ad tracking parameters from URLs or create clean SEO-friendly URL slugs.",
};

export default function UrlCleanerPage() {
  return <UrlCleanerTool />;
}
