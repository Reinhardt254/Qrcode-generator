import { PdfToolsTool } from "@/components/tools/pdf-tools-tool";

export const metadata = {
  title: "Image to PDF & Merge PDFs",
  description:
    "Combine images into a PDF or merge multiple PDF documents completely in your browser.",
};

export default function PdfToolsPage() {
  return <PdfToolsTool />;
}
